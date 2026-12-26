import { createHash, randomBytes } from "node:crypto";
import { newGame, dispatch } from "../src/game/engine.js";
import { parseSeed } from "../src/game/seed.js";
import { validMissionSetup } from "../src/mission-history.js";
import {
  controlsCommand,
  roomFinished,
  validRoomCode,
  validSeatToken,
  type RoomView,
} from "../src/online-room.js";
import type { Command, GameState } from "../src/game/types.js";
import type { Store } from "./storage.js";

const ROOM_SECONDS = 24 * 60 * 60;
type Room = {
  revision: number;
  expires: number;
  seats: (string | null)[];
  game: GameState;
};

export class RoomError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function check(ok: unknown, message: string, status = 400): asserts ok {
  if (!ok) throw new RoomError(status, message);
}

const codes = (value: unknown) =>
  Array.isArray(value) &&
  value.length <= 160 &&
  value.every(
    (id) => typeof id === "string" && id.length > 0 && id.length <= 180,
  );

// Only setup options cross the trust boundary. Never accept a caller's
// board, queue, flags, hero state, competitive effects or campaign rewards.
function createGame(input: any, pacing: unknown): GameState {
  const message = "Choose a valid two- or three-hero mission in Play.";
  check(
    input &&
      Array.isArray(input.heroes) &&
      input.heroes.length >= 2 &&
      input.heroes.length <= 3 &&
      input.heroes.every(
        (h: any) => h && (h.deckCards === undefined || codes(h.deckCards)),
      ) &&
      Array.isArray(input.modules) &&
      typeof input.seedText === "string" &&
      input.seedText.length <= 40,
    message,
  );
  check(
    pacing === "guided" || pacing === "brisk" || pacing === "expert",
    "Invalid tempo.",
  );
  try {
    const seed = parseSeed(input.seedText);
    check(validMissionSetup(input), message);
    const {
      heroes,
      villainId,
      difficulty,
      modules,
      heroic,
      senatorDamage,
      captureAllocation,
      standardII,
      expertII,
      standardIII,
      executiveBoard,
      underling,
      cwStageOne,
      cwStageTwo,
    } = input;
    return newGame({
      heroId: heroes[0].heroId,
      aspect: heroes[0].aspect,
      heroes: heroes.map(({ heroId, aspect, deckCards, deckAspects }) => ({
        heroId,
        aspect,
        deckCards,
        deckAspects,
      })),
      villainId,
      difficulty,
      heroic,
      modules,
      module: modules?.[0] ?? "",
      senatorDamage,
      captureAllocation,
      standardII,
      expertII,
      standardIII,
      executiveBoard,
      underling,
      cwStageOne,
      cwStageTwo,
      seed,
      guided: true,
      pacing,
    });
  } catch {
    throw new RoomError(400, message);
  }
}

function validCommand(c: any): c is Command {
  if (!c || typeof c !== "object" || Array.isArray(c)) return false;
  const text = (v: unknown) => typeof v === "string" && v.length <= 180;
  switch (c.type) {
    case "CHOOSE":
      return text(c.id);
    case "ABILITY":
    case "PLAY":
      return (
        text(c.id) &&
        (c.playerId === undefined || text(c.playerId)) &&
        (c.action === undefined || text(c.action))
      );
    case "MULLIGAN":
    case "SELECT":
      return codes(c.ids);
    case "END_TURN":
      return c.discard === undefined || codes(c.discard);
    case "PAY":
      return (
        codes(c.ids) &&
        (c.wildAs === undefined ||
          ["energy", "physical", "mental", "wild"].includes(c.wildAs))
      );
    case "FLIP":
      return (
        c.target === undefined ||
        ["alter", "tiny", "giant", "angel", "archangel"].includes(c.target)
      );
    case "BASIC":
      return ["attack", "thwart", "recover"].includes(c.action);
    case "SET_PACING":
      return ["guided", "brisk", "expert"].includes(c.pacing);
    case "PROCEED":
    case "CANCEL":
    case "LOOK_UP_RULE":
      return true;
    default:
      return false;
  }
}

function view(room: Room, code: string, seat: number): RoomView {
  return {
    code,
    seat,
    occupied: room.seats.map(Boolean),
    revision: room.revision,
    expires: room.expires,
    game: room.game,
  };
}

const expired =
  "That room has closed or expired. Start a new table or check the invite code.";
const stale = "The table changed. Check the latest position and try again.";

/** Revisions serialize actions from multiple seats and reconnecting tabs.
 * An invite grants a vacant seat, never an occupied seat or the host role.
 * Room members share the full cooperative board, including all hands. */
export async function roomRequest(store: Store, body: Record<string, unknown>) {
  check(validSeatToken(body.token), "Invalid seat credential.", 403);
  const digest = createHash("sha256").update(body.token).digest("hex");
  if (body.action === "room.create") {
    const game = createGame(body.setup, body.pacing);
    const room: Room = {
      revision: 1,
      game,
      expires: Date.now() + ROOM_SECONDS * 1000,
      seats: game.players.map((_, i) => (i === 0 ? digest : null)),
    };
    const code = randomBytes(6).toString("hex").toUpperCase();
    check(
      await store.create("room:" + code, JSON.stringify(room), ROOM_SECONDS),
      "Could not reserve an invite code. Try again.",
      409,
    );
    return view(room, code, 0);
  }
  const code = body.code;
  check(validRoomCode(code), "Enter the twelve characters of the invite code.");
  const key = "room:" + code;
  for (let attempt = 0; attempt < 3; attempt++) {
    const previous = await store.get(key);
    check(previous, expired, 404);
    const room = JSON.parse(previous) as Room;
    check(room.expires > Date.now(), expired, 404);
    let seat = room.seats.indexOf(digest);
    if (body.action === "room.join") {
      if (seat !== -1) return view(room, code, seat);
      check(!roomFinished(room.game), "This mission has ended.", 409);
      seat = room.seats.indexOf(null);
      check(seat > 0, "All hero seats are taken.", 409);
      room.seats[seat] = digest;
    } else {
      check(
        seat >= 0,
        "Your seat has been released. Use the invite code to join again.",
        403,
      );
      if (body.action === "room.sync") {
        return body.revision === room.revision
          ? { unchanged: true }
          : view(room, code, seat);
      }
      if (body.action === "room.leave") {
        if (seat === 0) {
          // Close atomically so a pending move cannot restore the room.
          if (!(await store.swap(key, previous, '{"expires":0}'))) continue;
          await store.remove(key);
          return { left: true };
        }
        room.seats[seat] = null;
      } else if (body.action === "room.move") {
        check(body.revision === room.revision, stale, 409);
        check(
          room.seats.every(Boolean),
          "Wait until all hero seats are filled.",
          409,
        );
        check(!roomFinished(room.game), "This mission has ended.", 409);
        check(validCommand(body.command), "Invalid move.");
        check(
          controlsCommand(room.game, seat, body.command),
          "That hero belongs to another player.",
          403,
        );
        const next = dispatch(room.game, body.command);
        check(!next.error, next.error || "Invalid move.");
        room.game = next;
      } else throw new RoomError(400, "Unknown table action.");
    }
    room.revision++;
    if (await store.swap(key, previous, JSON.stringify(room)))
      return body.action === "room.leave"
        ? { left: true }
        : view(room, code, seat);
  }
  throw new RoomError(409, stale);
}
