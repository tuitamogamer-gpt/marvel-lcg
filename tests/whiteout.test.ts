import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { MODULES } from "../src/game/cards.js";
import { makePiece, newGame, targets } from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  command,
  choose,
  finish,
  minion,
  native,
  play,
  put,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const BLIZZARD = "54034";
const ICE = "54035";
const SLIPPERY = "54036";
const WHITEOUT = "54037";
const KEEP_DOWN = "01104";
const MERCENARY = "01101";
const MARIA_HILL = "01067";

function base() {
  let s = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    module: "whiteout",
    seed: 54034,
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
const blizzardOf = (s: GameState) => s.minions.find((m) => m.code === BLIZZARD);
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};
const iceOn = (s: GameState, host: string) =>
  s.attachments.find((a) => a.code === ICE && a.attachedTo === host);

describe("Whiteout original source contract", () => {
  it("registers the set's four faces and its six original cards as a modular set", () => {
    const faces = raw.filter((c) => c.set_code === "whiteout");
    expect(faces.map((c) => [c.code, c.quantity])).toEqual([
      [BLIZZARD, 1],
      [ICE, 2],
      [SLIPPERY, 1],
      [WHITEOUT, 2],
    ]);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(MODULES.map((m) => m.id)).toContain("whiteout");
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "whiteout",
      seed: 54035,
    });
    expect(
      [...s.encounter.deck, ...s.encounter.discard]
        .filter((p) => [BLIZZARD, ICE, SLIPPERY, WHITEOUT].includes(p.code))
        .map((p) => p.code)
        .sort(),
    ).toEqual([BLIZZARD, ICE, ICE, SLIPPERY, WHITEOUT, WHITEOUT]);
  });
});

describe("Whiteout", () => {
  it("Blizzard goes to the victory display when defeated", () => {
    let s = base();
    const blizzard = minion(s, BLIZZARD);
    s = finish(
      native(s, {
        type: "damage",
        target: blizzard.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.victoryDisplay?.some((p) => p.id === blizzard.id)).toBe(true);
  });

  it("Encased in Ice attaches to your identity, which can attack only it, and any player can attack it", () => {
    let s = base();
    const merc = minion(s, MERCENARY);
    const ice = encounter(s, ICE);
    s = finish(native(s, { type: "reveal", piece: ice }));
    const host = `hero:${s.activePlayerId}`;
    expect(iceOn(s, host)?.id).toBe(ice.id);
    expect(
      targets(s, "enemy", true, true, "hero", true).map((t) => t.id),
    ).toEqual([ice.id]);
    expect(targets(s, "enemy", false).map((t) => t.id)).toContain(merc.id);
    // An ally without Encased in Ice can attack it too, or any enemy.
    const maria = put(s, MARIA_HILL);
    s = command(s, { type: "ABILITY", id: maria.id, action: "attack" });
    s = until(s, (v) => offered(v, ice.id));
    expect(offered(s, merc.id)).toBe(true);
    s = finish(choose(s, ice.id));
    expect(s.attachments.find((p) => p.id === ice.id)?.damage).toBe(1);
  });

  it("Encased in Ice breaks with 3 or more damage, moving the damage above 3 to the attached character", () => {
    let s = base();
    const ice = encounter(s, ICE);
    s = finish(native(s, { type: "reveal", piece: ice }));
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "damage",
        target: ice.id,
        amount: 5,
        attack: true,
        basic: true,
      }),
    );
    expect(s.attachments.some((p) => p.id === ice.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === ice.id)).toBe(true);
    expect(s.player.hp).toBe(hp - 2);
  });

  it("Blizzard attaches Encased in Ice to the character he attacks, otherwise stuns it", () => {
    let s = base();
    const blizzard = minion(s, BLIZZARD);
    const ice = encounter(s, ICE);
    s.encounter.deck.splice(6, 0, ice);
    s.player.tough = true;
    s = finish(native(s, { type: "enemyAttack", id: blizzard.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(iceOn(s, `hero:${s.activePlayerId}`)?.id).toBe(ice.id);
    s = base();
    const blizzard2 = minion(s, BLIZZARD);
    s.player.tough = true;
    s = finish(native(s, { type: "enemyAttack", id: blizzard2.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(s.player.stunned).toBe(true);
  });

  it("Slippery Conditions exhausts each ally that enters play", () => {
    let s = base();
    side(s, SLIPPERY, 3);
    s.player.deck.push(...s.player.hand.splice(0));
    const maria = makePiece(s, MARIA_HILL);
    const energy = makePiece(s, "01088");
    const genius = makePiece(s, "01089");
    s.player.hand.push(maria, energy, genius);
    s = play(s, maria, [energy, genius]);
    s = finish(s);
    expect(s.player.inPlay.find((p) => p.id === maria.id)?.exhausted).toBe(
      true,
    );
  });

  it("Whiteout finds Blizzard, who activates against you; without him, it gains surge", () => {
    let s = base();
    const deck = s.encounter.deck.length;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, WHITEOUT) }),
      (v) => (offered(v, "resolve") ? "resolve" : undefined),
    );
    expect(blizzardOf(s)).toBeUndefined();
    expect(s.encounter.deck.length).toBe(deck - 1);
    const blizzard = encounter(s, BLIZZARD);
    s.encounter.deck.splice(4, 0, blizzard);
    const hp = s.player.hp;
    s.player.tough = false;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, WHITEOUT) }),
      (v) =>
        offered(v, "resolve")
          ? "resolve"
          : offered(v, "take")
            ? "take"
            : undefined,
    );
    expect(blizzardOf(s)?.id).toBe(blizzard.id);
    expect(blizzardOf(s)?.engagedWith).toBe(s.activePlayerId);
    expect(s.player.hp).toBeLessThan(hp);
  });

  it("Whiteout's boost stuns you, or deals 1 damage when you were already stunned", () => {
    let s = base();
    s.encounter.deck.unshift(encounter(s, WHITEOUT));
    s.player.tough = true;
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(s.player.stunned).toBe(true);
  });

  it("Encased in Ice on an ally: that ally can attack only it", () => {
    let s = base();
    const merc = minion(s, MERCENARY);
    const maria = put(s, MARIA_HILL);
    const ice = encounter(s, ICE);
    ice.attachedTo = maria.id;
    s.attachments.push(ice);
    s = command(s, { type: "ABILITY", id: maria.id, action: "attack" });
    s = until(s, (v) => offered(v, ice.id) || !v.prompt);
    expect(offered(s, merc.id)).toBe(false);
    s = finish(s, (v) => (offered(v, ice.id) ? ice.id : undefined));
    expect(s.attachments.find((p) => p.id === ice.id)?.damage).toBe(1);
    // The identity is free to attack any enemy.
    expect(
      targets(s, "enemy", true, true, "hero", true).map((t) => t.id),
    ).toEqual(expect.arrayContaining([merc.id, ice.id]));
  });

  it("Whiteout's boost deals 1 damage when you are already stunned", () => {
    let s = base();
    s.player.stunned = true;
    s.player.stunCards = 1;
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "whiteout:boost",
        playerId: s.activePlayerId,
        id: "boost",
      }),
    );
    expect(s.player.hp).toBe(hp - 1);
  });

  it("Breaking Encased in Ice defeats no enemy: Lethal Protector does not answer it", () => {
    let s = newGame({
      heroId: "winter_soldier",
      aspect: "aggression",
      villainId: "rhino",
      module: "whiteout",
      seed: 54036,
      pacing: "expert",
    });
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s);
    if (s.player.form !== "hero") s = finish(command(s, { type: "FLIP" }));
    s.player.flipped = false;
    s.scheme.threat = 5;
    s.encounter.deck = Array.from({ length: 24 }, () =>
      makePiece(s, KEEP_DOWN),
    );
    const ice = encounter(s, ICE);
    ice.attachedTo = `hero:${s.activePlayerId}`;
    ice.damage = 1;
    s.attachments.push(ice);
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => {
      expect(v.prompt?.title).not.toMatch(/Lethal Protector/);
      return undefined;
    });
    expect(s.attachments.some((p) => p.id === ice.id)).toBe(false);
    expect(s.scheme.threat).toBe(5);
  });
});
