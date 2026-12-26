import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Pause,
  Play,
  Robot,
  SkipForward,
  Speedometer,
} from "@phosphor-icons/react";
import type { Command, GameState } from "./game/types";
import { HEROES } from "./game/cards";
import {
  planTeammateMove,
  rememberTeammateSpeed,
  teammateActive,
  teammateDelay,
  teammateSpeed,
  teammateSpeeds,
  teammatesFor,
  rememberTeammates,
} from "./teammate";
import "./teammates.css";

const nameFor = (id: string) => HEROES.find((h) => h.id === id)?.name || id;
export function TeammateControls({
  team,
  seats,
  onChange,
}: {
  team: { heroId: string }[];
  seats: number[];
  onChange: (seats: number[]) => void;
}) {
  if (team.length <= 1) return null;
  return (
    <div className="bot-setup" role="group" aria-label="Local AI teammates">
      <span>
        <Robot size={21} weight="fill" aria-hidden /> AI teammates
      </span>
      {team.map(
        (member, i) =>
          i > 0 && (
            <button
              type="button"
              key={i}
              aria-pressed={seats.includes(i)}
              onClick={() =>
                onChange(
                  seats.includes(i)
                    ? seats.filter((s) => s !== i)
                    : [...seats, i],
                )
              }
            >
              {nameFor(member.heroId)} · {seats.includes(i) ? "AI" : "Manual"}
            </button>
          ),
      )}
      <small>
        Local missions only. You control seat one and can pause AI at any time.
      </small>
    </div>
  );
}

// Dialogs trap keyboard focus. Keep Pause and Step inside the current
// decision's heading and suspend automation under unrelated dialogs.
function currentDialog() {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      '.modal-backdrop:not([hidden]) > [role="dialog"]',
    ),
  ).at(-1);
}

function controlHost(dialog?: HTMLElement) {
  if (
    dialog?.matches(".review-focus") &&
    !dialog.querySelector("[data-proceed]")
  )
    return;
  if (
    dialog?.matches(
      ".review-focus, .hand-selection, .action-decision, .payment-modal",
    )
  )
    return dialog.querySelector<HTMLElement>(".modal-heading");
}

function useTableDialog(active: boolean) {
  const [dialog, setDialog] = useState<HTMLElement>();
  useLayoutEffect(() => {
    if (!active) {
      setDialog(undefined);
      return;
    }
    const check = () => setDialog(currentDialog());
    check();
    const observer = new MutationObserver(check);
    // Modal portals mount directly under the body, so table repaints and
    // changes inside a decision never restart the timer.
    observer.observe(document.body, { childList: true });
    return () => observer.disconnect();
  }, [active]);
  return dialog;
}

export function useTeammates(
  game: GameState | null,
  atTable: boolean,
  blocked: boolean,
  send: (c: Command) => void,
) {
  const [setupSeats, setSetupSeats] = useState<number[]>([]);
  const [paused, pause] = useState(false);
  const [speed, setSpeed] = useState(teammateSpeed);
  const steps = useRef(0);
  const id = game?.accountMission?.id;
  const [assigned, setAssigned] = useState(() => ({
    id,
    seats: teammatesFor(id),
  }));
  useLayoutEffect(() => {
    if (assigned.id !== id) {
      setAssigned({ id, seats: teammatesFor(id) });
      pause(false);
      steps.current = 0;
    }
  }, [id, assigned.id]);
  const count = game?.players.length ?? 0;
  const seats = useMemo(
    () =>
      assigned.id === id
        ? assigned.seats.filter((i) => i > 0 && i < count)
        : [],
    [assigned, id, count],
  );
  const active = !!game && atTable && teammateActive(game, seats);
  const plan = useMemo(
    () => (active && game ? planTeammateMove(game, seats) : undefined),
    [active, game, seats],
  );
  const needsHelp = active && !plan;
  const playing = active && !paused && !needsHelp;
  const dialog = useTableDialog(active);
  const host = controlHost(dialog);
  const covered = blocked || (!!dialog && !host);
  const command = useRef(send);
  useLayoutEffect(() => {
    command.current = send;
  }, [send]);

  function start(id: string, count: number, replay: boolean) {
    const next = (replay ? seats : setupSeats).filter(
      (i) => i > 0 && i < count,
    );
    rememberTeammates(id, next);
    setAssigned({ id, seats: next });
    pause(false);
    steps.current = 0;
  }

  useLayoutEffect(() => {
    steps.current = 0;
  }, [active, id, game?.activePlayerId, game?.round, paused]);

  useLayoutEffect(() => {
    if (needsHelp || (active && document.hidden)) pause(true);
  }, [needsHelp, active]);

  useEffect(() => {
    if (!atTable || !seats.length) return;
    const visibility = () => {
      if (document.hidden) pause(true);
    };
    const leave = () => pause(true);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", leave);
    };
  }, [atTable, seats]);
  useLayoutEffect(() => {
    if (!atTable && seats.length) pause(true);
  }, [atTable, seats]);

  function runMove() {
    if (!plan || covered || document.hidden || currentDialog() !== dialog)
      return;
    try {
      command.current(plan.command);
    } catch {
      pause(true);
    }
  }

  // Cancel synchronously on undo, a new seat, a new game or a speed change.
  // The preview, Step and the timer all refer to this same validated plan.
  useLayoutEffect(() => {
    if (!playing || covered || !game || !plan) return;
    const timer = setTimeout(
      () => {
        if (++steps.current > 80) pause(true);
        else runMove();
      },
      teammateDelay(speed, !!game.review),
    );
    return () => clearTimeout(timer);
  }, [playing, covered, game, plan, speed, dialog]);

  const nextSpeed =
    teammateSpeeds[(teammateSpeeds.indexOf(speed) + 1) % teammateSpeeds.length];
  const waiting = seats.length > 1 ? "AI teammates" : "AI teammate";
  const status = active && game ? nameFor(game.heroId) : waiting;
  const state = paused || needsHelp ? " · Paused" : active ? " · Playing" : "";
  const detail = needsHelp
    ? "Choose this move manually"
    : plan
      ? "Next · " + plan.label
      : game && seats.map((i) => nameFor(game.players[i].heroId)).join(", ");
  const controls =
    game &&
    atTable &&
    seats.length > 0 &&
    !["won", "lost"].includes(game.phase) ? (
      <div
        className={
          "bot-controls" +
          (playing ? " acting" : "") +
          (active && !covered && !host ? " floating" : "")
        }
        role="group"
        aria-label="AI teammate controls"
      >
        <div className="bot-status" role="status" aria-atomic="true">
          <Robot weight="fill" aria-hidden size={21} />
          <div>
            <b>
              {status}
              {state}
            </b>
            <span>{detail}</span>
          </div>
        </div>
        <div className="bot-actions">
          <button
            type="button"
            aria-label={`AI speed: ${speed}. Change to ${nextSpeed}`}
            title={`AI speed: ${speed}. Change to ${nextSpeed}`}
            onClick={() => {
              rememberTeammateSpeed(nextSpeed);
              setSpeed(nextSpeed);
            }}
          >
            <Speedometer size={17} weight="bold" aria-hidden /> {speed}
          </button>
          {active && paused && plan && (
            <button
              type="button"
              disabled={covered}
              title="Play one AI move and stay paused"
              aria-description="Play one AI move and stay paused"
              onKeyDown={(e) => {
                if (e.repeat && (e.key === "Enter" || e.key === " "))
                  e.preventDefault();
              }}
              onClick={runMove}
            >
              <SkipForward weight="fill" aria-hidden size={15} /> Step
            </button>
          )}
          <button
            type="button"
            className="bot-toggle"
            disabled={needsHelp || (paused && covered)}
            onClick={() => pause(!paused)}
          >
            {paused || needsHelp ? (
              <Play weight="fill" aria-hidden size={15} />
            ) : (
              <Pause weight="fill" aria-hidden size={15} />
            )}
            {paused || needsHelp ? "Resume AI" : "Pause AI"}
          </button>
        </div>
      </div>
    ) : null;
  const bar = host && active ? createPortal(controls, host) : controls;
  return {
    playing,
    seats,
    paused,
    bar,
    start,
    setupSeats,
    setSetupSeats,
    stop: () => {
      if (seats.length) pause(true);
    },
  };
}
