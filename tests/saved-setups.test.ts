import { afterEach, describe, expect, it, vi } from "vitest";
import { deckCodes } from "../src/game/cards";
import {
  readSetups,
  SETUP_KEY,
  writeSetups,
  type SavedSetup,
} from "../src/saved-setups";

const starter: SavedSetup = {
  id: "setup-1",
  name: "Evening shift",
  seedText: "007",
  heroes: [{ heroId: "spider_man", aspect: "justice" }],
  villainId: "rhino",
  modules: ["bomb_scare"],
  heroic: 0,
  difficulty: "standard",
};
function storage(items: unknown[] = []) {
  const values = new Map([
    [SETUP_KEY, JSON.stringify(items)],
    ["champions.save.v1", "unchanged"],
  ]);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
  return values;
}
afterEach(() => vi.unstubAllGlobals());

describe("Saved team and mission setups", () => {
  it("keeps custom deck order and text seeds without modifying the active table", () => {
    const values = storage();
    const team: SavedSetup = {
      ...starter,
      heroes: [
        {
          ...starter.heroes[0],
          deckName: "Favorite deck",
          deckCards: [...deckCodes("spider_man", "justice")].reverse(),
        },
      ],
    };
    expect(writeSetups(readSetups(), [team])).toBeNull();
    expect(readSetups().items).toEqual([team]);
    expect(values.get("champions.save.v1")).toBe("unchanged");
  });
  it("preserves zero damage, automatic inputs and original daily text", () => {
    const special: SavedSetup = {
      ...starter,
      villainId: "sabretooth",
      senatorDamage: 0,
      heroes: [...starter.heroes, { heroId: "iron_man", aspect: "aggression" }],
      modules: ["mystique", "bomb_scare"],
      seedText: "daily-2026-01-05",
      standardIII: true,
    };
    const auto: SavedSetup = {
      ...starter,
      id: "auto",
      name: "Automatic",
      villainId: "project_wideawake",
      modules: ["sentinels"],
      seedText: "",
      captureInputs: [""],
      captureAllocation: [1],
    };
    storage([special, auto]);
    expect(readSetups().items).toEqual([special, auto]);
  });
  it("loads the intact records around malformed entries and preserves unknown versions", () => {
    const skipped = [
      { ...starter, heroes: [...starter.heroes, ...starter.heroes] },
      { ...starter, modules: ["unknown"] },
      null,
      { ...starter, heroes: [{ ...starter.heroes[0], deckCards: ["?"] }] },
    ];
    storage([...skipped, starter]);
    const library = readSetups();
    expect(library.items).toEqual([starter]);
    expect(writeSetups(library, [])).toBeNull();
    expect(readSetups().skipped).toEqual(skipped);
  });
  it("never overwrites a newer edit from another tab, damaged storage or a failed write", () => {
    const values = storage();
    const stale = readSetups();
    values.set(SETUP_KEY, JSON.stringify([starter]));
    expect(writeSetups(stale, [])).toMatch(/another tab/);
    values.set(SETUP_KEY, "broken");
    expect(writeSetups(readSetups(), [])).toMatch(/could not be read/);
    expect(values.get(SETUP_KEY)).toBe("broken");
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    });
    expect(writeSetups(readSetups(), [starter])).toMatch(/Could not save/);
  });
});
