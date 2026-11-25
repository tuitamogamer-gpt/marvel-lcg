import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { MODULES } from "../src/game/cards.js";
import { makePiece, newGame } from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  command,
  finish,
  minion,
  native,
  put,
  side,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const AVA = "59041";
const HECATE = "59042";
const KYKNOS = "59043";
const OFFICER = "59044";
const MOBS = "59045";
const KEEP_DOWN = "01104";
const MERCENARY = "01101";
const MARIA_HILL = "01067";
const CAPTAINS_SHIELD = "53034";

function base(seed = 59041) {
  let s = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    module: "all_versus_all",
    seed,
    pacing: "expert",
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (s.player.form !== "hero") s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 3;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const scheme = (s: GameState, p: Piece) =>
  s.sideSchemes.find((q) => q.id === p.id);
/** All Versus All enters play with 2 threat and Hinder 2 per player. */
const entering = (s: GameState) => 2 + 2 * s.playerCount;
/** Take the attacks undefended and resolve simultaneous triggers in order. */
const undefended = (v: GameState) =>
  offered(v, "take")
    ? "take"
    : v.prompt?.options.length && v.prompt.options.length > 1
      ? v.prompt.options[0].id
      : undefined;

describe("All Versus All original source contract", () => {
  it("registers the set's five original cards as a modular set", () => {
    const faces = raw.filter((c) => c.set_code === "all_versus_all");
    expect(faces.map((c) => [c.code, c.quantity])).toEqual([
      [AVA, 1],
      [HECATE, 1],
      [KYKNOS, 1],
      [OFFICER, 1],
      [MOBS, 1],
    ]);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(MODULES.map((m) => m.id)).toContain("all_versus_all");
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "all_versus_all",
      seed: 59042,
    });
    expect(
      [...s.encounter.deck, ...s.encounter.discard]
        .filter((p) => [AVA, HECATE, KYKNOS, OFFICER, MOBS].includes(p.code))
        .map((p) => p.code)
        .sort(),
    ).toEqual([AVA, HECATE, KYKNOS, OFFICER, MOBS]);
  });
});

describe("All Versus All", () => {
  it("All Versus All enters with 2 threat plus Hinder 2 per player and gains 2 threat after each character is defeated", () => {
    let s = base();
    const ava = encounter(s, AVA);
    s = finish(native(s, { type: "reveal", piece: ava }));
    expect(scheme(s, ava)?.counters).toBe(entering(s));
    const merc = minion(s, MERCENARY);
    s = finish(
      native(s, {
        type: "damage",
        target: merc.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(scheme(s, ava)?.counters).toBe(entering(s) + 2);
    const maria = put(s, MARIA_HILL);
    s = finish(native(s, { type: "damage", target: maria.id, amount: 30 }));
    expect(s.player.inPlay.some((p) => p.id === maria.id)).toBe(false);
    expect(scheme(s, ava)?.counters).toBe(entering(s) + 4);
  });

  it("All Versus All gains 2 threat after a villain stage is defeated", () => {
    let s = base();
    const ava = side(s, AVA, 4);
    s = finish(
      native(s, {
        type: "damage",
        target: s.villain.id,
        amount: 200,
        source: "hero",
      }),
      undefended,
    );
    expect(s.villain.stage).toBe(2);
    expect(scheme(s, ava)?.counters).toBe(6);
  });

  it("All Versus All gains 2 threat after a hero is defeated", () => {
    let s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "all_versus_all",
      seed: 59043,
      pacing: "expert",
      heroes: [
        { heroId: "spider_man", aspect: "justice" },
        { heroId: "captain_marvel", aspect: "aggression" },
      ],
    });
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s);
    s.encounter.deck = Array.from({ length: 24 }, () =>
      makePiece(s, KEEP_DOWN),
    );
    s.encounter.discard = [];
    const ava = side(s, AVA, 4);
    const second = s.players.find((p) => p.id !== s.activePlayerId)!;
    second.player.form = "hero";
    second.player.hp = 1;
    s = finish(
      native(s, { type: "damage", target: `hero:${second.id}`, amount: 5 }),
      undefended,
    );
    expect(s.players.find((p) => p.id === second.id)?.eliminated).toBe(true);
    expect(scheme(s, ava)?.counters).toBe(6);
  });

  it("All Versus All is set aside when defeated, and Hecate's When Defeated finds it there", () => {
    let s = base();
    const ava = side(s, AVA, 4);
    s = finish(native(s, { type: "thwart", target: ava.id, amount: 30 }));
    expect(scheme(s, ava)).toBeUndefined();
    expect(s.encounter.discard.some((p) => p.id === ava.id)).toBe(false);
    expect(s.player.setAside?.some((p) => p.id === ava.id)).toBe(true);
    const hecate = minion(s, HECATE);
    s = finish(
      native(s, {
        type: "damage",
        target: hecate.id,
        amount: 30,
        source: "hero",
      }),
      undefended,
    );
    expect(s.minions.some((p) => p.id === hecate.id)).toBe(false);
    expect(s.player.setAside?.some((p) => p.id === ava.id)).toBe(false);
    // All Versus All was not in play as Hecate was defeated.
    expect(scheme(s, ava)?.counters).toBe(entering(s));
  });

  it("Hecate's When Revealed finds All Versus All in the encounter deck and reveals it", () => {
    let s = base();
    const ava = encounter(s, AVA);
    s.encounter.deck.splice(7, 0, ava);
    const hecate = encounter(s, HECATE);
    const deck = s.encounter.deck.length;
    s = finish(native(s, { type: "reveal", piece: hecate }), undefended);
    expect(s.minions.find((p) => p.id === hecate.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    expect(scheme(s, ava)?.counters).toBe(entering(s));
    expect(s.encounter.deck.some((p) => p.id === ava.id)).toBe(false);
    expect(s.encounter.deck).toHaveLength(deck - 1);
  });

  it("Hecate leaves an All Versus All in play as it is, and fails to find one that is not anywhere", () => {
    let s = base();
    const ava = side(s, AVA, 5);
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, HECATE) }),
      undefended,
    );
    expect(scheme(s, ava)?.counters).toBe(5);
    expect(s.sideSchemes).toHaveLength(1);
    s = base();
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, HECATE) }),
      undefended,
    );
    expect(s.sideSchemes).toHaveLength(0);
    expect(s.log.some((l) => l.text.includes("cannot be found"))).toBe(true);
  });

  it("after Hecate schemes or attacks, 2 threat go on All Versus All", () => {
    let s = base();
    const ava = side(s, AVA, 4);
    const hecate = minion(s, HECATE);
    s = finish(native(s, { type: "enemyScheme", id: hecate.id }), undefended);
    expect(s.scheme.threat).toBe(3 + 2);
    expect(scheme(s, ava)?.counters).toBe(6);
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: hecate.id }), undefended);
    expect(s.player.hp).toBe(hp);
    expect(scheme(s, ava)?.counters).toBe(8);
  });

  it("a stunned Hecate does not activate", () => {
    let s = base();
    const ava = side(s, AVA, 4);
    const hecate = minion(s, HECATE);
    hecate.stunned = true;
    hecate.stunCards = 1;
    s = finish(native(s, { type: "enemyAttack", id: hecate.id }), undefended);
    expect(scheme(s, ava)?.counters).toBe(4);
  });

  it("after Kyknos activates, 2 threat go on All Versus All, otherwise 1 on the main scheme", () => {
    let s = base();
    const kyknos = encounter(s, KYKNOS);
    s = finish(native(s, { type: "reveal", piece: kyknos }), undefended);
    const k = s.minions.find((p) => p.id === kyknos.id)!;
    expect(k.tough).toBe(true);
    s.player.tough = false;
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: k.id }), undefended);
    expect(s.player.hp).toBe(hp - 3);
    expect(s.scheme.threat).toBe(3 + 1);
    const ava = side(s, AVA, 4);
    s = finish(native(s, { type: "enemyScheme", id: k.id }), undefended);
    expect(s.scheme.threat).toBe(3 + 1);
    expect(scheme(s, ava)?.counters).toBe(6);
  });

  it("Kyknos has retaliate 1 and goes to the victory display when defeated", () => {
    let s = base();
    const kyknos = minion(s, KYKNOS);
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "damage",
        target: kyknos.id,
        amount: 2,
        source: "hero",
        attack: true,
      }),
    );
    expect(s.player.hp).toBe(hp - 1);
    s = finish(
      native(s, {
        type: "damage",
        target: kyknos.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.victoryDisplay?.some((p) => p.id === kyknos.id)).toBe(true);
    expect(s.encounter.discard.some((p) => p.id === kyknos.id)).toBe(false);
  });

  it("Bewitched Officer's attacks gain piercing and ranged", () => {
    let s = base();
    put(s, CAPTAINS_SHIELD);
    const merc = minion(s, MERCENARY);
    s = finish(native(s, { type: "enemyAttack", id: merc.id }), undefended);
    // Captain America's Shield's retaliate answers an ordinary attack.
    expect(s.minions.find((p) => p.id === merc.id)?.damage).toBe(1);
    const officer = minion(s, OFFICER);
    s.player.tough = true;
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: officer.id }), undefended);
    expect(s.player.tough).toBe(false);
    expect(s.player.hp).toBe(hp - 3);
    expect(s.minions.find((p) => p.id === officer.id)?.damage).toBe(0);
  });

  it("Roving Mobs goes to the victory display and finds All Versus All in the discard pile", () => {
    let s = base();
    const ava = encounter(s, AVA);
    s.encounter.discard.push(ava);
    const mobs = side(s, MOBS, 3);
    s = finish(
      native(s, { type: "thwart", target: mobs.id, amount: 30 }),
      undefended,
    );
    expect(s.victoryDisplay?.some((p) => p.id === mobs.id)).toBe(true);
    expect(scheme(s, ava)?.counters).toBe(entering(s));
    expect(s.encounter.discard.some((p) => p.id === ava.id)).toBe(false);
  });
});
