import { afterEach, describe, expect, it, vi } from "vitest";
import { advise } from "../src/game/advisor";
import { dispatch, newGame } from "../src/game/engine";
import { activateSeat } from "../src/game/team";
import {
  planTeammateMove,
  rememberTeammates,
  rememberTeammateSpeed,
  teammateActive,
  teammateDelay,
  teammateSpeed,
  teammatesFor,
} from "../src/teammate";

function table() {
  const s = newGame({
    heroId: "nova",
    villainId: "rhino",
    aspect: "aggression",
    seed: 54,
    pacing: "guided",
    heroes: [
      { heroId: "nova", aspect: "aggression" },
      { heroId: "captain_marvel", aspect: "aggression" },
    ],
  });
  activateSeat(s, s.players[1].id);
  s.turnPlayerId = s.activePlayerId;
  s.phase = "player";
  s.prompt = null;
  s.review = null;
  s.queue = [];
  return s;
}

describe("AI move previews", () => {
  it("plans the advisor's legal move without changing the live table", () => {
    const s = table();
    const before = structuredClone(s);
    const plan = planTeammateMove(s, [1]);
    expect(plan?.command).toEqual(advise(s)?.command);
    expect(plan?.label).toBeTruthy();
    expect(s).toEqual(before);
    expect(dispatch(s, plan!.command).error).toBeUndefined();
  });

  it("keeps private search labels out of the next move", () => {
    const s = table();
    s.prompt = {
      kind: "choice",
      title: "Search a deck",
      text: "",
      options: [{ id: "private-id", label: "Hidden card name", effects: [] }],
    };
    expect(advise(s)?.title).toBe("Hidden card name");
    const plan = planTeammateMove(s, [1]);
    expect(plan?.command).toEqual({ type: "CHOOSE", id: "private-id" });
    expect(plan?.label).toBe("Choose a response");
  });

  it.each([true, false])(
    "leaves teammates' resources to their owners (Alliance %s)",
    (alliance) => {
      const s = table();
      const owner = s.players[0].player;
      owner.form = "alter";
      owner.hand = [{ ...owner.hand[0], id: "owner-card", code: "28019" }];
      s.player.hand = [];
      s.player.form = "hero";
      s.prompt = {
        kind: "payment",
        title: "Pay",
        text: "",
        options: [],
        cost: 1,
        alliance,
      };
      expect(advise(s)?.command).toMatchObject({
        type: "PAY",
        ids: [expect.stringContaining("owner-card")],
      });
      expect(planTeammateMove(s, [1])).toBeUndefined();
      expect(owner.hand.length).toBe(1);
    },
  );

  it("hands unsupported or impossible decisions back without ending the turn", () => {
    const s = table();
    s.prompt = {
      kind: "payment",
      title: "Pay",
      text: "",
      options: [],
      cost: 100,
      cancelable: true,
    };
    expect(advise(s)?.command.type).toBe("CANCEL");
    expect(planTeammateMove(s, [1])).toBeUndefined();
    s.prompt = { kind: "choice", title: "Unknown", text: "", options: [] };
    expect(planTeammateMove(s, [1])).toBeUndefined();
  });

  it("never automates seat one, eliminated seats, other teams or finished missions", () => {
    const s = table();
    expect(teammateActive(s, [1])).toBe(true);
    expect(teammateActive(s, [])).toBe(false);
    expect(teammateActive({ ...s, phase: "won" }, [1])).toBe(false);
    expect(teammateActive({ ...s, phase: "lost" }, [1])).toBe(false);
    s.prompt = {
      kind: "choice",
      title: "Opponent",
      text: "",
      options: [],
      enemyTeam: true,
    };
    expect(teammateActive(s, [1])).toBe(false);
    s.prompt = null;
    s.players[1].eliminated = true;
    expect(teammateActive(s, [1])).toBe(false);
    activateSeat(s, s.players[0].id);
    expect(teammateActive(s, [0, 1])).toBe(false);
  });
});

describe("Local AI preferences", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the speed across missions and only restores seats for their mission", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: store.get.bind(store),
      setItem: store.set.bind(store),
    });
    expect(teammateSpeed()).toBe("Normal");
    rememberTeammateSpeed("Relaxed");
    rememberTeammates("A", [0, 1, 2, 9, 1]);
    expect(teammatesFor("A")).toEqual([1, 2]);
    expect(teammatesFor("B")).toEqual([]);
    rememberTeammates("B", [2]);
    expect(teammateSpeed()).toBe("Relaxed");
    for (const review of [false, true]) {
      expect(teammateDelay("Relaxed", review)).toBeGreaterThan(
        teammateDelay("Normal", review),
      );
      expect(teammateDelay("Normal", review)).toBeGreaterThan(
        teammateDelay("Fast", review),
      );
    }
  });

  it("defaults safely if storage is invalid or blocked", () => {
    vi.stubGlobal("localStorage", { getItem: () => "broken" });
    expect(teammateSpeed()).toBe("Normal");
    expect(teammatesFor("A")).toEqual([]);
    vi.stubGlobal("localStorage", undefined);
    rememberTeammateSpeed("Fast");
    expect(teammateSpeed()).toBe("Normal");
  });
});
