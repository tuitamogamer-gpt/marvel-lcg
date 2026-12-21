import type { Command, GameState } from "./game/types";

/** Only keep snapshots in memory for this session. A redo restores the
 * resolved state so an already answered prompt never runs twice. */
export type TurnHistory = { past: GameState[]; future: GameState[] };
export const emptyHistory: TurnHistory = { past: [], future: [] };

export function recordTurn(
  history: TurnHistory,
  before: GameState,
  after: GameState,
  command: Command["type"],
): TurnHistory {
  if (after.error) return history;
  if (
    before.phase !== "player" ||
    after.phase !== "player" ||
    before.hiddenInfo !== after.hiddenInfo ||
    command === "LOOK_UP_RULE"
  )
    return emptyHistory;
  if (command === "SET_PACING") return history;
  // Proceed acknowledges a step. Keep the whole action as one undo.
  if (command === "PROCEED") return { past: history.past, future: [] };
  return { past: [...history.past.slice(-19), before], future: [] };
}

export function restoreTurn(
  history: TurnHistory,
  current: GameState,
  direction: "undo" | "redo",
) {
  const undo = direction === "undo";
  const { past, future } = history;
  const target = (undo ? past : future).at(-1);
  if (
    !target ||
    current.phase !== "player" ||
    target.hiddenInfo !== current.hiddenInfo
  )
    return;
  return {
    game: { ...target, pacing: current.pacing },
    history: undo
      ? { past: past.slice(0, -1), future: [...future, current] }
      : { past: [...past, current], future: future.slice(0, -1) },
  };
}
