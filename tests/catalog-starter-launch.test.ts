import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContentBrowser } from "../src/ContentBrowser.js";
import { CATALOG_HEROES, catalogDeckCodes } from "../src/game/catalog.js";
import { newGame } from "../src/game/engine.js";
import { heroStarterAspects } from "../src/game/hero-runtime.js";

describe("source starter decks in the hero catalog", () => {
  it.each(CATALOG_HEROES.filter((hero) => hero.automated))(
    "offers the exact source list for $name",
    (hero) => {
      const markup = renderToStaticMarkup(
        createElement(ContentBrowser, {
          initialHeroCode: hero.code,
          assignedHeroIds: [],
          onChooseHero: () => {},
          onInspect: () => {},
        }),
      );
      expect(markup).toContain(`Choose ${hero.name} for mission`);
      expect(markup).toContain("card source preconstructed list.");
    },
  );

  it.each([
    ["wonder_man", "58002"],
    ["jessica_jones", "61002"],
  ])(
    "starts %s with exactly one permanent outside the draw deck",
    (id, permanent) => {
      const hero = CATALOG_HEROES.find((h) => h.id === id)!;
      const deck = hero.decks.find(
        (d) => d.sourceType === "source-preconstructed",
      )!;
      const deckCards = catalogDeckCodes(deck);
      const [aspect] = heroStarterAspects(id);
      expect(aspect).toBe("justice");
      const { player } = newGame({
        heroId: id,
        aspect,
        heroes: [{ heroId: id, aspect, deckCards }],
        villainId: "rhino",
        module: "bomb_scare",
        seed: 811,
      });
      expect(player.inPlay.filter((p) => p.code === permanent)).toHaveLength(1);
      const drawCards = [...player.deck, ...player.hand].map((p) => p.code);
      expect(drawCards).toHaveLength(40);
      expect(drawCards).not.toContain(permanent);
      expect([...drawCards, permanent].sort()).toEqual([...deckCards].sort());
    },
  );
});
