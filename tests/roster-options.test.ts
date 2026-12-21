import { describe, expect, it } from "vitest";
import { HEROES } from "../src/game/cards";
import {
  parseFavoriteIds,
  rosterChoices,
  statLabels,
} from "../src/roster-options";

describe("playable hero roster", () => {
  const favorites = new Set(["spider_man_morales", "black_panther_shuri"]);

  it("keeps favorites distinct by alter ego and combines them with search", () => {
    expect(
      rosterChoices("spiderman", "favorites", "name", favorites).map(
        ({ hero }) => hero.identity,
      ),
    ).toEqual(["Miles Morales"]);
    expect(
      rosterChoices("panther", "favorites", "name", favorites).map(
        ({ hero }) => hero.identity,
      ),
    ).toEqual(["Shuri"]);
    expect(
      rosterChoices("Peter Parker", "favorites", "name", favorites),
    ).toHaveLength(0);
  });

  it("recovers valid saved identities and ignores malformed or outdated preferences", () => {
    expect(parseFavoriteIds(null)).toEqual(new Set());
    expect(parseFavoriteIds("[broken")).toEqual(new Set());
    expect(parseFavoriteIds("{}")).toEqual(new Set());
    expect(
      parseFavoriteIds(JSON.stringify(["spdr", "missing", null, {}, "spdr"])),
    ).toEqual(new Set(["spdr"]));
  });

  it("supports both identity codes and keeps the default order after sorting", () => {
    const byName = rosterChoices("spiderman", "all", "name", favorites);
    expect(byName.map(({ hero }) => hero.identity)).toEqual([
      "Miles Morales",
      "Peter Parker",
    ]);
    for (const code of ["#01001a", "#01001b"]) {
      expect(
        rosterChoices(code, "core", "roster", favorites).map(
          ({ hero }) => hero.id,
        ),
      ).toEqual(["spider_man"]);
    }
    expect(
      rosterChoices("", "all", "roster", favorites).map(({ hero }) => hero),
    ).toEqual(HEROES);
  });

  it.each(Object.keys(statLabels) as (keyof typeof statLabels)[])(
    "orders by descending printed %s without hiding zeroes",
    (stat) => {
      const values = rosterChoices("", "all", stat, favorites).map(
        ({ face }) => face[stat],
      );
      expect(values).toHaveLength(HEROES.length);
      expect(values).toEqual([...values].sort((a, b) => (b ?? -1) - (a ?? -1)));
      if (stat !== "health") expect(values).toContain(0);
    },
  );
});
