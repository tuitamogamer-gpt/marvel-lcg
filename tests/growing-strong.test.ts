import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { MODULES, pieceHP } from "../src/game/cards.js";
import { makePiece, newGame } from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  growingStrongBoost,
  growingStrongVillainPhaseEnded,
} from "../src/game/growing-strong.js";
import { command, finish, minion, native, side } from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const ATLAS = "52035";
const GROW_INVULNERABLE = "52036";
const GROWING_STRONG = "52037";
const TITANIC = "52038";
const KEEP_DOWN = "01104";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    module: "growing_strong",
    seed: 52035,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "spider_man", aspect: "justice" as const },
            { heroId: "captain_marvel", aspect: "leadership" as const },
          ],
        }
      : {}),
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const atlasOf = (s: GameState) => s.minions.find((m) => m.code === ATLAS);

describe("Growing Strong original source contract", () => {
  it("registers the set's four faces and its six original cards as a modular set", () => {
    const faces = raw.filter((c) => c.set_code === "growing_strong");
    expect(faces.map((c) => [c.code, c.quantity])).toEqual([
      [ATLAS, 1],
      [GROW_INVULNERABLE, 1],
      [GROWING_STRONG, 2],
      [TITANIC, 2],
    ]);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(MODULES.map((m) => m.id)).toContain("growing_strong");
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "growing_strong",
      seed: 52036,
    });
    const encounter = [...s.encounter.deck, ...s.encounter.discard].filter(
      (p) => ["52035", "52036", "52037", "52038"].includes(p.code),
    );
    expect(encounter.map((p) => p.code).sort()).toEqual([
      ATLAS,
      GROW_INVULNERABLE,
      GROWING_STRONG,
      GROWING_STRONG,
      TITANIC,
      TITANIC,
    ]);
  });
});

describe("Growing Strong", () => {
  it("Atlas gets +2 hit points per growth counter and gains one after the villain phase", () => {
    let s = base();
    const atlas = minion(s, ATLAS);
    expect(pieceHP(s, atlas)).toBe(18);
    expect(growingStrongVillainPhaseEnded(s)).toHaveLength(1);
    s = native(s, ...growingStrongVillainPhaseEnded(s));
    expect(atlasOf(s)?.counters).toBe(1);
    expect(pieceHP(s, atlasOf(s)!)).toBe(20);
  });

  it("Atlas goes to the victory display when defeated", () => {
    let s = base();
    const atlas = minion(s, ATLAS);
    s = finish(
      native(s, {
        type: "damage",
        target: atlas.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.victoryDisplay?.some((p) => p.id === atlas.id)).toBe(true);
  });

  it("Grow Invulnerable places 1 threat per growth counter, and 10 growth counters defeat the players", () => {
    let s = base();
    const atlas = minion(s, ATLAS);
    atlas.counters = 9;
    const scheme = makePiece(s, GROW_INVULNERABLE);
    s = finish(native(s, { type: "reveal", piece: scheme }));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(14);
    expect(s.phase).not.toBe("lost");
    s = native(s, ...growingStrongVillainPhaseEnded(s));
    expect(s.phase).toBe("lost");
  });

  it("Growing Strong finds Atlas, who enters play engaged with you and attacks", () => {
    let s = base();
    const atlas = makePiece(s, ATLAS);
    s.encounter.deck.splice(5, 0, atlas);
    const hp = s.player.hp;
    const card = makePiece(s, GROWING_STRONG);
    s = finish(native(s, { type: "reveal", piece: card }));
    expect(atlasOf(s)?.id).toBe(atlas.id);
    expect(atlasOf(s)?.engagedWith).toBe(s.activePlayerId);
    expect(s.player.hp).toBeLessThan(hp);
  });

  it("Growing Strong gains surge when Atlas cannot activate", () => {
    let s = base();
    const deck = s.encounter.deck.length;
    const card = makePiece(s, GROWING_STRONG);
    s = finish(native(s, { type: "reveal", piece: card }));
    expect(atlasOf(s)).toBeUndefined();
    expect(s.encounter.deck.length).toBe(deck - 1);
  });

  it("Growing Strong's boost gives the activating enemy a tough status card", () => {
    const s = base();
    s.attack = {
      attacker: s.villain.id,
      base: 2,
      boostCodes: [],
      boostEffects: [],
      defense: 0,
      prevented: 0,
      damage: 0,
      overkill: false,
      isVillain: true,
    };
    expect(growingStrongBoost(s, makePiece(s, GROWING_STRONG))).toEqual([
      expect.objectContaining({ type: "gs:tough", id: s.villain.id }),
    ]);
  });

  it("Titanic Proportions deals X indirect damage, surges when X is under 3, and its boost grows Atlas", () => {
    let s = base();
    const atlas = minion(s, ATLAS);
    atlas.counters = 3;
    const hp = s.player.hp;
    const deck = s.encounter.deck.length;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, TITANIC) }));
    expect(s.player.hp).toBe(hp - 3);
    expect(s.encounter.deck.length).toBe(deck);
    const boost = growingStrongBoost(s, makePiece(s, TITANIC))!;
    s = native(s, ...boost);
    expect(atlasOf(s)?.counters).toBe(4);
  });

  it("Titanic Proportions gains surge with fewer than 3 growth counters", () => {
    let s = base();
    minion(s, ATLAS).counters = 1;
    const deck = s.encounter.deck.length;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, TITANIC) }));
    expect(s.encounter.deck.length).toBe(deck - 1);
  });
});

void side;
