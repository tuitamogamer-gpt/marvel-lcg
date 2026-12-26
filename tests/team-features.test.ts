import { describe, it, expect } from "vitest";
import { drawOdds } from "../src/draw-odds";
import {
  achievementProgress,
  breakdown,
  challenges,
  completedChallenge,
} from "../src/record-insights";
import type { MissionResult } from "../src/mission-records";
import { validMissionSetup } from "../src/mission-history";
import { dispatch, newGame } from "../src/game/engine";
import { nextTeammateMove, teammateActive } from "../src/teammate";
import { advise } from "../src/game/advisor";
import { parseLocalPack } from "../src/local-library";

it("keeps user reference cards separate from built-in codes and strips formatting", () => {
  const data = {
    name: "Sample",
    cards: [{ code: "A01", name: "My card", text: "<b>One</b><br>Two" }],
  };
  expect(parseLocalPack(data, new Set())).toMatchObject([
    { code: "a01", pack: "Sample", text: "One\nTwo" },
  ]);
  expect(() => parseLocalPack(data, new Set(["a01"]))).toThrow(/Duplicate/);
  expect(() =>
    parseLocalPack([...data.cards, ...data.cards], new Set()),
  ).toThrow(/Duplicate/);
  expect(() =>
    parseLocalPack([{ code: "../a", name: "Test" }], new Set()),
  ).toThrow();
});

describe("Draw probability", () => {
  it("counts combinations without replacement", () => {
    expect(drawOdds(40, 1, 6)).toBeCloseTo(0.15);
    expect(drawOdds(40, 3, 6)).toBeCloseTo(
      1 - (34 * 33 * 32) / (40 * 39 * 38),
      9,
    );
    expect(drawOdds(5, 3, 3, 2)).toBeCloseTo(0.7);
    expect(drawOdds(40, 3, 40, 3)).toBe(1);
    expect(drawOdds(20, 0, 5)).toBe(0);
    expect(drawOdds(20, 5, 1, 2)).toBe(0);
    expect(() => drawOdds(5, 2, 6)).toThrow();
  });
});
const win: MissionResult = {
  id: "1",
  date: new Date(2026, 11, 26, 13).toISOString(),
  heroes: [
    { heroId: "spider_man", aspect: "justice" },
    { heroId: "iron_man", aspect: "justice" },
  ],
  villainId: "rhino",
  round: 4,
  outcome: "won",
  difficulty: "standard",
};
const lost: MissionResult = {
  ...win,
  id: "2",
  heroes: win.heroes.slice(0, 1),
  round: 8,
  outcome: "lost",
  difficulty: "expert",
};
describe("Records and challenges", () => {
  it("counts a result once for each shared aspect, including the second hero", () => {
    expect(breakdown([win, lost], "Hero").map((r) => [r.id, r.rate])).toEqual([
      ["iron_man", 100],
      ["spider_man", 50],
    ]);
    expect(breakdown([win, lost], "Aspect")).toMatchObject([
      { name: "Justice", count: 2, rounds: 6, rate: 50 },
    ]);
    expect(breakdown([win, lost], "Difficulty")).toHaveLength(2);
    expect(breakdown([win, lost], "Villain")[0].name).toBe("Rhino");
    expect(
      achievementProgress([win, lost, win, win]).find((a) => a.id === "streak")
        ?.value,
    ).toBe(2);
  });
  it("sets local Monday and midnight boundaries and checks outcomes", () => {
    const [day, week] = challenges(new Date(2026, 11, 26, 12));
    const [nextDay, sameWeek] = challenges(new Date(2026, 11, 27, 12));
    expect(day.setup.seedText).not.toBe(nextDay.setup.seedText);
    expect(week).toEqual(sameWeek);
    expect(week.start.getDay()).toBe(1);
    expect(day.end.getHours()).toBe(0);
    const m = { ...win, ...day.setup };
    expect(completedChallenge(m, day)).toBe(true);
    expect(completedChallenge({ ...m, outcome: "lost" }, day)).toBe(false);
    expect(completedChallenge({ ...m, date: day.end.toISOString() }, day)).toBe(
      false,
    );
    expect(
      completedChallenge({ ...m, heroes: [...m.heroes, ...win.heroes] }, day),
    ).toBe(false);
  });
  it("produces legal setups across a calendar year", () => {
    for (let i = 0; i < 366; i++)
      for (const c of challenges(new Date(2026, 0, 1 + i)))
        expect(validMissionSetup(c.setup), c.setup.seedText).toBe(true);
  });
});

describe("Local teammates", () => {
  for (const pacing of ["guided", "expert"] as const)
    it("returns decisions to the human in " + pacing, () => {
      let game = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: "rhino",
        module: "bomb_scare",
        seed: 54,
        guided: true,
        pacing,
        heroes: [
          { heroId: "spider_man", aspect: "justice" },
          { heroId: "captain_marvel", aspect: "aggression" },
        ],
      });
      const moves: string[] = [];
      for (let i = 0; i < 220 && game.round < 2; i++) {
        const bot = teammateActive(game, [1]);
        const move = nextTeammateMove(game, [1]);
        if (!bot) expect(move).toBeUndefined();
        else {
          expect(move, game.prompt?.title).toBeDefined();
          moves.push(move!.type);
        }
        game = dispatch(
          game,
          move || advise(game)?.command || { type: "END_TURN" },
        );
        expect(game.error).toBeFalsy();
      }
      expect(moves).toContain("MULLIGAN");
      expect(moves).toContain("END_TURN");
      expect(game.round).toBe(2);
    });
});
