import { describe, expect, it } from "vitest";
import { hasTotals, type GuestRecord } from "../src/mission-history";
import {
  missionResults,
  matchResults,
  noFilters,
  recordSummary,
} from "../src/mission-records";
import type { AccountSession, MissionRecord } from "../src/account/types";

const sample: GuestRecord = {
  id: "a",
  date: "2026-01-02T10:20:30Z",
  round: 4,
  outcome: "won",
  seed: 162,
  heroes: [
    { heroId: "spider_man", aspect: "justice" },
    { heroId: "iron_man", aspect: "aggression" },
  ],
  villainId: "rhino",
  heroic: 0,
  difficulty: "expert",
};
const local: GuestRecord[] = [
  sample,
  {
    ...sample,
    id: "b",
    date: "2026-01-03T00:00:00Z",
    outcome: "lost",
    round: 1,
    difficulty: "standard",
    villainId: "klaw",
  },
  {
    ...sample,
    id: "c",
    date: "2026-01-04T00:00:00Z",
    heroes: [sample.heroes[0]],
    round: 6,
  },
  { ...sample, id: "d", date: "2026-01-01T00:00:00Z", round: 3 },
];
describe("Mission records", () => {
  it("counts missions once, orders by completion and excludes losses from fastest win", () => {
    const records = missionResults(null, local);
    expect(records.map((m) => m.id)).toEqual(["c", "b", "a", "d"]);
    expect(records[2].replay).toBe(sample);
    expect(recordSummary(records)).toEqual({
      wins: 3,
      losses: 1,
      best: 2,
      rate: 75,
      fastest: 3,
    });
    expect(local[0].id).toBe("a");
  });
  it("finds teammates, applies all filters, and avoids phantom records with no wins", () => {
    const records = missionResults(null, local);
    const selected = matchResults(records, {
      hero: "iron_man",
      villain: "rhino",
      difficulty: "expert",
    });
    expect(selected.map((m) => m.id)).toEqual(["a", "d"]);
    expect(recordSummary(selected).rate).toBe(100);
    const lost = matchResults(records, { ...noFilters, villain: "klaw" });
    expect(recordSummary(lost)).toEqual({
      wins: 0,
      losses: 1,
      best: 0,
      rate: 0,
      fastest: undefined,
    });
    expect(recordSummary([]).rate).toBeUndefined();
  });
  it("keeps device records out of the signed-in view and excludes active games", () => {
    const mission: MissionRecord = {
      ...sample,
      id: "signed",
      module: "bomb_scare",
      revision: 2,
      startedAt: sample.date,
      updatedAt: sample.date,
    };
    const session: AccountSession = {
      user: {
        id: "1",
        username: "unit",
        displayName: "Unit",
        createdAt: sample.date,
      },
      library: {
        missions: [{ ...mission, id: "active", outcome: "active" }, mission],
        decks: [],
      },
      storage: "local",
    };
    const results = missionResults(session, local);
    expect(results.map((m) => m.id)).toEqual(["signed"]);
    expect(results[0].replay).toBeUndefined();
    session.library.missions = [];
    expect(missionResults(session, local)).toEqual([]);
  });
  it("accepts real zeroes but omits unavailable or damaged reports", () => {
    const totals = {
      damageDealt: 12,
      damageTaken: 0,
      threatPlaced: 2,
      threatRemoved: 1,
      cardsPlayed: 6,
      enemiesDefeated: 0,
    };
    expect(hasTotals(totals)).toBe(true);
    expect(hasTotals(undefined)).toBe(false);
    expect(hasTotals({ ...totals, damageTaken: -1 })).toBe(false);
    expect(hasTotals({ ...totals, cardsPlayed: NaN })).toBe(false);
  });
});
