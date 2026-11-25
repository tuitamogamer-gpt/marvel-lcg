import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { MODULES } from "../src/game/cards.js";
import { abilityOptions, makePiece, newGame } from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { technoEnemyAttack, technoHasTrait } from "../src/game/techno.js";
import {
  command,
  choose,
  finish,
  minion,
  native,
  put,
  until,
} from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const FIXER = "53038";
const JET_PACK = "53039";
const TECH_PAC = "53040";
const INNOVATION = "53041";
const TECHNO = "53042";
const TRUNCHEON = "51040";
const KEEP_DOWN = "01104";
const SHOCKER = "01103";

function base() {
  let s = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    module: "techno",
    seed: 53038,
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
const fixerOf = (s: GameState) => s.minions.find((m) => m.code === FIXER);
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};

describe("Techno original source contract", () => {
  it("registers the set's five faces and its six original cards as a modular set", () => {
    const faces = raw.filter((c) => c.set_code === "techno");
    expect(faces.map((c) => [c.code, c.quantity])).toEqual([
      [FIXER, 1],
      [JET_PACK, 1],
      [TECH_PAC, 1],
      [INNOVATION, 1],
      [TECHNO, 2],
    ]);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(MODULES.map((m) => m.id)).toContain("techno");
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "techno",
      seed: 53039,
    });
    expect(
      [...s.encounter.deck, ...s.encounter.discard]
        .filter((p) =>
          [FIXER, JET_PACK, TECH_PAC, INNOVATION, TECHNO].includes(p.code),
        )
        .map((p) => p.code)
        .sort(),
    ).toEqual([FIXER, JET_PACK, TECH_PAC, INNOVATION, TECHNO, TECHNO]);
  });
});

describe("Techno", () => {
  it("Fixer goes to the victory display when defeated", () => {
    let s = base();
    const fixer = minion(s, FIXER);
    s = finish(
      native(s, {
        type: "damage",
        target: fixer.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.victoryDisplay?.some((p) => p.id === fixer.id)).toBe(true);
  });

  it("Jet Pack attaches to Fixer, makes him Aerial and prevents 3 or more damage once", () => {
    let s = base();
    const fixer = minion(s, FIXER);
    const pack = encounter(s, JET_PACK);
    s = finish(native(s, { type: "reveal", piece: pack }));
    expect(s.attachments.find((p) => p.id === pack.id)?.attachedTo).toBe(
      fixer.id,
    );
    expect(technoHasTrait(s, fixer.id, "Aerial")).toBe(true);
    s = finish(native(s, { type: "damage", target: fixer.id, amount: 2 }));
    expect(fixerOf(s)?.damage).toBe(2);
    s = finish(native(s, { type: "damage", target: fixer.id, amount: 4 }));
    expect(fixerOf(s)?.damage).toBe(2);
    expect(s.attachments.some((p) => p.id === pack.id)).toBe(false);
    s = finish(native(s, { type: "damage", target: fixer.id, amount: 4 }));
    expect(fixerOf(s)?.damage).toBe(6);
  });

  it("Jet Pack attaches to the villain without Fixer", () => {
    let s = base();
    const pack = encounter(s, JET_PACK);
    s = finish(native(s, { type: "reveal", piece: pack }));
    expect(s.attachments.find((p) => p.id === pack.id)?.attachedTo).toBe(
      s.villain.id,
    );
  });

  it("Fixer takes a non-scenario-specific Tech attachment that would attach to the villain", () => {
    let s = base();
    const fixer = minion(s, FIXER);
    const truncheon = encounter(s, TRUNCHEON);
    s = finish(native(s, { type: "reveal", piece: truncheon }));
    expect(s.attachments.find((p) => p.id === truncheon.id)?.attachedTo).toBe(
      fixer.id,
    );
  });

  it("Tech-Pac gives +1 ATK for each other Tech attachment, and its Hero Action exhausts characters with more THW than the enemy's SCH", () => {
    let s = base();
    const fixer = minion(s, FIXER);
    const pac = encounter(s, TECH_PAC);
    s = finish(native(s, { type: "reveal", piece: pac }));
    const pack = encounter(s, JET_PACK);
    s = finish(native(s, { type: "reveal", piece: pack }));
    expect(technoEnemyAttack(s, fixerOf(s)!)).toBe(1);
    // Fixer's SCH 2 + Tech-Pac's 1: Spider-Man's THW 1 and Maria Hill's 2
    // are not enough; Hellcat's 2 more are.
    const ally = put(s, "01067");
    put(s, "01020");
    const attached = s.attachments.find((p) => p.id === pac.id)!;
    expect(abilityOptions(s, attached).map((o) => o.id)).toContain(
      "techno-pac",
    );
    s = command(s, { type: "ABILITY", id: pac.id, action: "techno-pac" });
    s = choose(s, `hero:${s.activePlayerId}`);
    s = until(s, (v) => offered(v, ally.id));
    s = choose(s, ally.id);
    // 1 + 2 is not greater than 3: one more character.
    expect(s.attachments.some((p) => p.id === pac.id)).toBe(true);
    const hellcat = s.player.inPlay.find((p) => p.code === "01020")!;
    s = finish(choose(s, hellcat.id));
    expect(s.attachments.some((p) => p.id === pac.id)).toBe(false);
    expect(s.player.exhausted).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === ally.id)?.exhausted).toBe(true);
    void fixer;
  });

  it("Technological Innovation reveals a Tech attachment and places 1 more threat for each Tech card in play", () => {
    let s = base();
    const fixer = minion(s, FIXER);
    const pack = encounter(s, JET_PACK);
    s.encounter.deck.splice(5, 0, pack);
    const innovation = encounter(s, INNOVATION);
    s = finish(native(s, { type: "reveal", piece: innovation }));
    expect(s.attachments.find((p) => p.id === pack.id)?.attachedTo).toBe(
      fixer.id,
    );
    const scheme = s.sideSchemes.find((p) => p.id === innovation.id)!;
    // 4 printed threat; Jet Pack is the only Tech card in play.
    expect(scheme.counters).toBe(4 + 1);
  });

  it("Techno finds Fixer, who activates against you; without him, it gains surge", () => {
    let s = base();
    const deck = s.encounter.deck.length;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, TECHNO) }),
      (v) => (offered(v, "resolve") ? "resolve" : undefined),
    );
    expect(fixerOf(s)).toBeUndefined();
    expect(s.encounter.deck.length).toBe(deck - 1);
    const fixer = encounter(s, FIXER);
    s.encounter.deck.splice(4, 0, fixer);
    const hp = s.player.hp;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, TECHNO) }),
      (v) => (offered(v, "resolve") ? "resolve" : undefined),
    );
    expect(fixerOf(s)?.id).toBe(fixer.id);
    expect(fixerOf(s)?.engagedWith).toBe(s.activePlayerId);
    expect(s.player.hp).toBeLessThan(hp);
  });

  it("Techno's boost gives the attack piercing", () => {
    let s = base();
    s.encounter.deck.unshift(encounter(s, TECHNO));
    s.player.tough = true;
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    expect(s.player.tough).toBe(false);
    void SHOCKER;
  });
});
