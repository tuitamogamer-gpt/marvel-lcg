import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Broadcast,
  Check,
  Copy,
  LinkSimple,
  Users,
  X,
} from "@phosphor-icons/react";
import { HEROES, VILLAINS, imageFor } from "./game/cards";
import type { Pacing } from "./game/types";
import type { SetupDraft } from "./saved-setups";
import type { OnlineRoom } from "./useOnlineRoom";
import {
  displayRoomCode,
  inviteFromHash,
  inviteLink,
  roomFinished,
  type RoomView,
} from "./online-room";
import "./online-table.css";

const findHero = (id: string) => HEROES.find((h) => h.id === id)!;
const findVillain = (id: string) => VILLAINS.find((v) => v.id === id)!;

function Lineup({
  heroes,
  room,
}: {
  heroes: { heroId: string; aspect: string }[];
  room?: RoomView;
}) {
  return (
    <ol className="co-op-seats">
      {heroes.map((player, index) => {
        const hero = findHero(player.heroId);
        return (
          <li key={player.heroId}>
            <img src={imageFor(hero.code)} alt="" />
            <div>
              <strong>{hero.name}</strong>
              <span>{player.aspect}</span>
            </div>
            <b>
              {room
                ? index === room.seat
                  ? "You"
                  : room.occupied[index]
                    ? "Joined"
                    : "Open"
                : index === 0
                  ? "You"
                  : `Guest ${index}`}
            </b>
          </li>
        );
      })}
    </ol>
  );
}

function Invite({ room }: { room: RoomView }) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [manual, setManual] = useState<"code" | "link" | null>(null);
  const link = inviteLink(window.location.href, room.code);
  const code = displayRoomCode(room.code);
  const copy = async (kind: "code" | "link") => {
    setManual(null);
    setCopied(null);
    try {
      await navigator.clipboard.writeText(kind === "code" ? code : link);
      setCopied(kind);
    } catch {
      setManual(kind);
    }
  };
  return (
    <div className="co-op-invite">
      <span>Private invite code</span>
      <strong>{code}</strong>
      <button
        type="button"
        onClick={() => copy("link")}
        className="primary-button"
      >
        {copied === "link" ? <Check size={18} /> : <LinkSimple size={18} />}{" "}
        Copy invite link
      </button>
      <button
        type="button"
        onClick={() => copy("code")}
        className="secondary-button"
      >
        {copied === "code" ? <Check size={18} /> : <Copy size={18} />} Copy code
      </button>
      {copied && (
        <span role="status">
          {copied === "link" ? "Invite link copied" : "Code copied"}
        </span>
      )}
      {manual && (
        <label className="co-op-manual">
          Copy this {manual} manually
          <input
            autoFocus
            readOnly
            value={manual === "link" ? link : code}
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </label>
      )}
      <p>
        Send the link privately. Teammates choose Join room to take the next
        open hero. They can also enter the code in Online co-op.
      </p>
      {["localhost", "127.0.0.1", "[::1]"].includes(
        window.location.hostname,
      ) && (
        <p className="co-op-loopback">
          This address works on this device only. To play on another device,
          open the same server using its network address and share the code.
        </p>
      )}
    </div>
  );
}

function JoinForm({ online }: { online: OnlineRoom }) {
  const [code, setCode] = useState(() => displayRoomCode(online.invitation));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        online.join(code);
      }}
    >
      <h2>Join a table</h2>
      <label htmlFor="co-op-code">Invite code</label>
      <input
        id="co-op-code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        onPaste={(event) => {
          // Accept a pasted link to this site without navigating to any URL.
          try {
            const url = new URL(event.clipboardData.getData("text"));
            if (
              url.origin !== window.location.origin ||
              url.pathname !== window.location.pathname
            )
              return;
            const invitation = inviteFromHash(url.hash);
            if (!invitation) return;
            event.preventDefault();
            setCode(displayRoomCode(invitation));
          } catch {
            /* Plain codes use the regular paste behavior. */
          }
        }}
        placeholder="XXXX-XXXX-XXXX"
        autoCapitalize="characters"
        spellCheck={false}
        autoComplete="off"
        maxLength={24}
        required
      />
      <button
        disabled={online.busy}
        className={online.invitation ? "primary-button" : "secondary-button"}
        type="submit"
      >
        Join room
      </button>
      <p>
        You’ll take the next open hero. Only share invite codes with your group.
      </p>
      {online.invitation && (
        <button
          type="button"
          disabled={online.busy}
          className="co-op-back"
          onClick={() => {
            online.dismissInvitation();
            online.dismiss();
          }}
        >
          Other room options
        </button>
      )}
    </form>
  );
}

export function OnlineTable({
  online,
  setup,
  pacing,
  onHome,
  onTeamSize,
  children,
}: {
  online: OnlineRoom;
  setup: SetupDraft;
  pacing: Pacing;
  onHome: () => void;
  onTeamSize: (count: number) => void;
  children: (view: RoomView, myTurn: boolean) => ReactNode;
}) {
  const { room, busy, seat, offline, error, invitation } = online;
  const home = (
    <button className="co-op-back" onClick={onHome}>
      <ArrowLeft size={18} /> Mission setup
    </button>
  );
  const warning = (error ||
    offline ||
    (!online.saved && seat) ||
    (seat && invitation && seat.code !== invitation)) && (
    <div role="alert" className="co-op-alert">
      {offline
        ? "Connection interrupted. Reconnecting…"
        : error ||
          (!online.saved
            ? "Keep this tab open. Your browser could not save your seat."
            : "You already have a seat at another table. Your invitation will be ready after you leave this room.")}
      {offline ? (
        <button onClick={() => void online.sync()}>Retry now</button>
      ) : error ? (
        <button aria-label="Dismiss online message" onClick={online.dismiss}>
          <X size={17} />
        </button>
      ) : (
        online.saved && (
          <button onClick={online.dismissInvitation}>Dismiss invite</button>
        )
      )}
    </div>
  );
  if (!room)
    return (
      <main id="main-content" className="co-op-hub">
        {home}
        <div
          className={`co-op-panel${invitation && !seat ? " co-op-invited" : ""}`}
        >
          <header>
            <span>
              <Broadcast size={17} /> Online co-op
            </span>
            <h1>
              {seat
                ? "Reconnecting…"
                : invitation
                  ? "You’re invited"
                  : "Play together"}
            </h1>
            <p>
              {seat
                ? "Restoring your hero and the latest move."
                : invitation
                  ? "Confirm the invite code to take your seat."
                  : "Two or three players. One hero per device. No sign-in required."}
            </p>
          </header>
          {warning}
          {seat ? (
            <div className="co-op-note">
              <button
                className="secondary-button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Forget this seat on this device? You will lose access to this room.",
                    )
                  )
                    online.clear();
                }}
              >
                Forget this seat
              </button>
            </div>
          ) : (
            <>
              <div className="co-op-grid">
                {!invitation && (
                  <section>
                    <h2>Host a table</h2>
                    <p>
                      {findVillain(setup.villainId).name} ·{" "}
                      {setup.difficulty === "expert" ? "Expert" : "Standard"}
                    </p>
                    <Lineup heroes={setup.heroes} />
                    {setup.heroes.length === 1 ? (
                      <button
                        className="primary-button"
                        onClick={() => onTeamSize(2)}
                      >
                        <Users size={17} /> Add a second hero
                      </button>
                    ) : (
                      <button
                        disabled={busy}
                        className="primary-button"
                        onClick={() => online.create(setup, pacing)}
                      >
                        <Broadcast size={17} /> Create room
                      </button>
                    )}
                    <p>
                      Change your lineup, decks and scenario in Mission setup.
                    </p>
                  </section>
                )}
                <JoinForm online={online} key={invitation} />
              </div>
              <p className="co-op-note">
                The room saves your game for 24 hours. Return on the same
                browser to reconnect. Everyone shares the full board, including
                hands and decks. Local and account missions stay separate.
              </p>
            </>
          )}
        </div>
      </main>
    );

  const { game } = room;
  const host = room.seat === 0;
  const done = roomFinished(game);
  const me = game.players[room.seat];
  const myTurn = me.id === game.activePlayerId;
  const leave = (
    <button
      className="co-op-leave"
      disabled={busy}
      onClick={() => {
        const confirmation = host
          ? "Close this room for everyone? The shared mission will be deleted."
          : "Release your hero? Another player with the invite code can take this seat.";
        if (window.confirm(confirmation)) online.leave();
      }}
    >
      {host ? "Close room" : "Leave room"}
    </button>
  );
  if (!room.occupied.every(Boolean) || done)
    return (
      <main id="main-content" className="co-op-hub">
        {home}
        <div className="co-op-panel">
          <header>
            <span>
              <Broadcast size={17} /> {findVillain(game.villainId).name} · Round{" "}
              {game.round}
            </span>
            <h1>
              {done
                ? game.phase === "won"
                  ? "Victory"
                  : "Defeat"
                : "Waiting for teammates"}
            </h1>
            <p>
              {done ? game.result : "Play begins when all heroes are claimed."}
            </p>
          </header>
          {warning}
          <div className="co-op-grid">
            <section>
              <h2>Hero seats</h2>
              <Lineup heroes={game.players} room={room} />
            </section>
            {done ? (
              <section>
                <h2>Mission report</h2>
                <p>
                  {game.stats?.damageDealt ?? 0} damage dealt ·{" "}
                  {game.stats?.threatRemoved ?? 0} threat removed
                </p>
                <p>
                  {game.stats?.cardsPlayed ?? 0} cards played ·{" "}
                  {game.stats?.enemiesDefeated ?? 0} enemies defeated
                </p>
              </section>
            ) : (
              <Invite room={room} />
            )}
          </div>
          <div className="co-op-note">
            <span>
              Room expires{" "}
              <time dateTime={new Date(room.expires).toISOString()}>
                {new Date(room.expires).toLocaleString(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
              . Reconnect in this browser.
            </span>
            {leave}
          </div>
        </div>
      </main>
    );

  return (
    <>
      <div className="co-op-strip">
        <Broadcast size={17} aria-hidden />
        <strong>{findHero(me.heroId).name}</strong>
        <span role="status">
          {offline
            ? "Reconnecting…"
            : busy
              ? "Sending…"
              : myTurn
                ? "Your move"
                : `Waiting for ${findHero(game.heroId).name}`}
        </span>
        {leave}
      </div>
      {warning}
      {children(room, myTurn)}
    </>
  );
}

export function OnlineWaiting({ room }: { room: RoomView }) {
  const { game } = room;
  return (
    <section
      className="co-op-watch"
      id="table-director"
      tabIndex={-1}
      aria-label="Teammate’s action"
    >
      <small>{findHero(game.heroId).name} is playing</small>
      <h3>
        {game.review?.title ||
          game.prompt?.title ||
          (game.phase === "mulligan"
            ? "Choosing an opening hand"
            : "Hero turn")}
      </h3>
      <p>
        {game.prompt?.text ||
          game.review?.messages.at(-1) ||
          (game.phase === "player"
            ? "You can use Actions from your own hero while the team is playing."
            : "Your table updates automatically.")}
      </p>
    </section>
  );
}
