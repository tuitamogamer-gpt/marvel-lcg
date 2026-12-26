import { useCallback, useEffect, useRef, useState } from "react";
import type { Command, Pacing } from "./game/types";
import type { SetupDraft } from "./saved-setups";
import { readStorage, writeStorage } from "./browser-storage";
import { upgradeSave } from "./game/team";
import {
  controlsCommand,
  inviteFromHash,
  roomCode,
  validRoomCode,
  validSeatToken,
  type RoomSeat,
  type RoomView,
} from "./online-room";

const SEAT_KEY = "champions.private-room.v1";

function readSeat(): RoomSeat | null {
  try {
    const saved = JSON.parse(readStorage(SEAT_KEY) ?? "null");
    if (validRoomCode(saved?.code) && validSeatToken(saved?.token))
      return { code: saved.code, token: saved.token };
  } catch {
    /* The rest of the app remains usable with blocked storage. */
  }
  return null;
}

function newToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request(action: string, data: object) {
  const response = await fetch("/api/account", {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    headers: { "Content-Type": "application/json", "X-Champions-Client": "1" },
    body: JSON.stringify({ action: "room." + action, ...data }),
    signal: AbortSignal.timeout(14000),
  });
  const result = await response.json();
  if (!response.ok)
    throw new RequestError(
      response.status,
      response.status === 503
        ? "Online rooms need shared storage. This server can’t reach it right now. You can still play locally."
        : result.error || "The table is unavailable. Please try again.",
    );
  return result;
}

export function useOnlineRoom(open: boolean, onInvite?: () => void) {
  const [seat, setSeat] = useState<RoomSeat | null>(readSeat);
  const [invitation, setInvitation] = useState("");
  const [room, setRoom] = useState<RoomView | null>(null);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(true);
  const seatRef = useRef(seat);
  const roomRef = useRef(room);
  const writing = useRef(false);
  const pendingJoin = useRef<RoomSeat | null>(null);
  const inviteHandler = useRef(onInvite);
  inviteHandler.current = onInvite;

  useEffect(() => {
    const readInvite = () => {
      const code = inviteFromHash(window.location.hash);
      if (!code) return;
      // Remove the invitation from this history entry without dropping
      // unrelated query parameters or triggering a navigation.
      try {
        const url = new URL(window.location.href);
        url.hash = "";
        window.history.replaceState(window.history.state, "", url.href);
      } catch {
        // Sandboxed browsers can disallow history edits. Joining is still manual.
      }
      setError("");
      setInvitation(code);
      inviteHandler.current?.();
    };
    readInvite();
    window.addEventListener("hashchange", readInvite);
    return () => window.removeEventListener("hashchange", readInvite);
  }, []);

  useEffect(() => {
    // An invite to your existing table only reconnects your own seat.
    if (room && invitation === room.code) setInvitation("");
  }, [invitation, room]);

  const clear = useCallback(() => {
    if (seatRef.current && readSeat()?.token === seatRef.current.token)
      writeStorage(SEAT_KEY, "null");
    setSeat((seatRef.current = null));
    setRoom((roomRef.current = null));
    setOffline(false);
    setError("");
  }, []);

  // Tabs in one browser share one saved seat. Never let a lobby opened
  // earlier overwrite the host credential another tab has just reserved.
  const restoreSeat = useCallback(() => {
    const stored = readSeat();
    if (!stored || seatRef.current || writing.current) return false;
    setSeat((seatRef.current = stored));
    setSaved(true);
    setError("");
    return true;
  }, []);

  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key !== SEAT_KEY && event.key !== null) return;
      if (seatRef.current) {
        setSaved(readSeat()?.token === seatRef.current.token);
      } else restoreSeat();
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [restoreSeat]);

  const accept = useCallback((view: RoomView) => {
    setOffline(false);
    // A poll can finish after a newer move. Never regress, reset a decision's
    // UI while idle, or apply a late response from a previous table.
    if (roomRef.current && view.revision <= roomRef.current.revision) return;
    const value = { ...view, game: upgradeSave(view.game) };
    setRoom((roomRef.current = value));
  }, []);

  const sync = useCallback(async () => {
    const current = seatRef.current;
    if (!current || writing.current) return;
    const revision = roomRef.current?.revision;
    try {
      const update = await request("sync", { ...current, revision });
      if (seatRef.current !== current) return;
      if (!update.unchanged) accept(update);
      else setOffline(false);
    } catch (e) {
      if (seatRef.current !== current || roomRef.current?.revision !== revision)
        return;
      if (e instanceof RequestError && [403, 404].includes(e.status)) {
        clear();
        setError(e.message);
      } else setOffline(true);
    }
  }, [accept, clear]);

  useEffect(() => {
    if (!open || !seat) return;
    let finished = false;
    let timer: ReturnType<typeof setTimeout>;
    let checking = false;
    const poll = async () => {
      if (finished || checking) return;
      clearTimeout(timer);
      checking = true;
      await sync();
      checking = false;
      if (!finished)
        timer = setTimeout(
          poll,
          document.hidden ? 12000 : offline ? 5000 : 1800,
        );
    };
    void poll();
    window.addEventListener("online", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      finished = true;
      clearTimeout(timer);
      window.removeEventListener("online", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [seat, open, offline, sync]);

  const write = async <Data extends { token: string }>(
    action: "join" | "create" | "move" | "leave",
    data: Data,
  ) => {
    if (writing.current) return;
    const entering = action === "join" || action === "create";
    const previous = seatRef.current;
    if (entering ? previous || restoreSeat() : previous?.token !== data.token)
      return;
    writing.current = true;
    setBusy(true);
    setError("");
    let refresh = false;
    try {
      const result = await request(action, data);
      if (seatRef.current !== previous) return;
      if (action === "leave") return clear();
      if (entering) {
        const current = { code: result.code, token: data.token };
        setSaved(
          !readSeat() && writeStorage(SEAT_KEY, JSON.stringify(current)),
        );
        setSeat((seatRef.current = current));
        pendingJoin.current = null;
      }
      accept(result);
    } catch (e) {
      if (seatRef.current !== previous) return;
      if (e instanceof RequestError) {
        if (!entering && e.status === 404) clear();
        if (!entering && [403, 409].includes(e.status)) refresh = true;
        setError(e.message);
      } else if (entering) {
        setError(
          "Could not reach the table. Check your connection and try again.",
        );
      } else {
        // A move may have committed before its response was lost. Resync
        // instead of replaying it or assuming it failed.
        setOffline(true);
        refresh = true;
      }
    } finally {
      writing.current = false;
      setBusy(false);
      if (refresh) void sync();
    }
  };

  const send = (command: Command) => {
    if (!seat || !room || offline || writing.current) return;
    if (!controlsCommand(room.game, room.seat, command)) {
      setError("Only that hero’s player can take this action.");
      return;
    }
    void write("move", { ...seat, revision: room.revision, command });
  };

  return {
    room,
    seat,
    invitation,
    dismissInvitation: () => setInvitation(""),
    busy,
    offline,
    error,
    saved,
    send,
    clear,
    sync,
    dismiss: () => setError(""),
    leave: () => seat && void write("leave", seat),
    create: (setup: SetupDraft, pacing: Pacing) =>
      void write("create", { setup, pacing, token: newToken() }),
    join: (text: string) => {
      const code = roomCode(text);
      if (!validRoomCode(code)) {
        setError("Enter all twelve characters of your invite code.");
        return;
      }
      if (pendingJoin.current?.code !== code)
        pendingJoin.current = { code, token: newToken() };
      void write("join", pendingJoin.current);
    },
  };
}
export type OnlineRoom = ReturnType<typeof useOnlineRoom>;
