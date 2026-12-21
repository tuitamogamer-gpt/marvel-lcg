import { describe, expect, it } from "vitest";
import { newGame, dispatch } from "../src/game/engine";
import { emptyHistory, recordTurn, restoreTurn } from "../src/turn-history";

function start() {
  const initial = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    seed: 42,
  });
  const first = dispatch(initial, { type: "MULLIGAN", ids: [] });
  const second = dispatch(first, { type: "FLIP" });
  expect(second.player.form).toBe("hero");
  const actions = recordTurn(emptyHistory, first, second, "FLIP");
  return { first, second, actions };
}

describe("Turn history", () => {
  it("restores the actual public state, preserving a newer tempo preference", () => {
    const { first, second, actions } = start();
    const result = restoreTurn(actions, second, "undo")!;
    expect(result.game).toEqual(first);
    expect(restoreTurn(result.history, first, "undo")).toBeUndefined();
    const redo = restoreTurn(
      result.history,
      { ...first, pacing: "brisk" },
      "redo",
    )!;
    expect(redo.game).toEqual({ ...second, pacing: "brisk" });
    expect(redo.history.future).toHaveLength(0);
    expect(redo.history.past).toHaveLength(1);
  });
  it("discards both stacks across hidden information, a new phase, or a lookup penalty", () => {
    const { first, second, actions } = start();
    const both = { ...actions, future: [second] };
    const reveal = { ...second, hiddenInfo: (second.hiddenInfo || 0) + 1 };
    expect(recordTurn(both, second, reveal, "PROCEED")).toEqual(emptyHistory);
    expect(restoreTurn(both, reveal, "redo")).toBeUndefined();
    expect(
      recordTurn(both, second, { ...first, phase: "villain" }, "END_TURN"),
    ).toEqual(emptyHistory);
    expect(recordTurn(both, first, second, "LOOK_UP_RULE")).toEqual(
      emptyHistory,
    );
  });
  it("invalid input does not consume redo, but choosing a new action does", () => {
    const { first, second, actions } = start();
    const { history } = restoreTurn(actions, second, "undo")!;
    expect(
      recordTurn(history, first, { ...first, error: "Invalid" }, "PLAY"),
    ).toEqual(history);
    expect(recordTurn(history, first, first, "SET_PACING")).toEqual(history);
    expect(recordTurn(history, first, second, "PLAY").future).toHaveLength(0);
  });
  it("keeps up to twenty snapshots and does not record acknowledgments", () => {
    const { first, second } = start();
    let history = emptyHistory;
    for (let n = 0; n < 24; n++)
      history = recordTurn(history, first, second, "BASIC");
    expect(history.past).toHaveLength(20);
    expect(recordTurn(history, first, second, "PROCEED")).toEqual(history);
    expect(emptyHistory.past).toHaveLength(0);
  });
});
