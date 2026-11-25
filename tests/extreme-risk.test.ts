import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { MODULES, handSize } from "../src/game/cards.js";
import {
  abilityOptions,
  enemyStats,
  makePiece,
  newGame,
} from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  command,
  choose,
  finish,
  minion,
  native,
  until,
} from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const JOYSTICK = "51039";
const TRUNCHEON = "51040";
const KEEPS = "51041";
const RISK = "51042";
const KEEP_DOWN = "01104";
const SHOCKER = "01103";

function base(alter = false) {
  let s = newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: "rhino",
    module: "extreme_risk",
    seed: 51039,
    pacing: "expert",
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 3;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const joystickOf = (s: GameState) => s.minions.find((m) => m.code === JOYSTICK);
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const titled = (s: GameState, re: RegExp) =>
  !!s.prompt && re.test(s.prompt.title);

describe("Extreme Risk original source contract", () => {
  it("registers the set's four faces and its six original cards as a modular set", () => {
    const faces = raw.filter((c) => c.set_code === "extreme_risk");
    expect(faces.map((c) => [c.code, c.quantity])).toEqual([
      [JOYSTICK, 1],
      [TRUNCHEON, 2],
      [KEEPS, 1],
      [RISK, 2],
    ]);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(MODULES.map((m) => m.id)).toContain("extreme_risk");
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      module: "extreme_risk",
      seed: 51040,
    });
    expect(
      [...s.encounter.deck, ...s.encounter.discard]
        .filter((p) => [JOYSTICK, TRUNCHEON, KEEPS, RISK].includes(p.code))
        .map((p) => p.code)
        .sort(),
    ).toEqual([JOYSTICK, TRUNCHEON, TRUNCHEON, KEEPS, RISK, RISK]);
  });
});

describe("Extreme Risk", () => {
  it("Joystick activating against you: 1 more boost card and a card for you, or a tough status card", () => {
    let s = base();
    const joystick = minion(s, JOYSTICK);
    const hand = s.player.hand.length;
    s = native(s, { type: "enemyAttack", id: joystick.id });
    s = until(s, (v) => offered(v, "er-joystick-boost"));
    s = choose(s, "er-joystick-boost");
    s = until(s, (v) => titled(v, / attacks/));
    // Villainous: 1 boost card, and 1 more from her choice.
    expect(s.attack?.pendingBoosts).toHaveLength(2);
    expect(s.player.hand.length).toBe(hand + 1);
    s = finish(s);
    s = native(s, { type: "enemyAttack", id: joystick.id });
    s = until(s, (v) => offered(v, "er-joystick-tough"));
    s = finish(choose(s, "er-joystick-tough"));
    expect(joystickOf(s)?.tough).toBe(true);
  });

  it("Joystick goes to the victory display when defeated", () => {
    let s = base();
    const joystick = minion(s, JOYSTICK);
    s = finish(
      native(s, {
        type: "damage",
        target: joystick.id,
        amount: 30,
        source: "hero",
      }),
    );
    expect(s.victoryDisplay?.some((p) => p.id === joystick.id)).toBe(true);
  });

  it("Energy Truncheon attaches to Joystick, gives her +1 ATK and piercing, and its Hero Action has her attack you", () => {
    let s = base();
    const joystick = minion(s, JOYSTICK);
    const truncheon = makePiece(s, TRUNCHEON);
    s = finish(native(s, { type: "reveal", piece: truncheon }));
    expect(s.attachments.find((p) => p.id === truncheon.id)?.attachedTo).toBe(
      joystick.id,
    );
    expect(
      abilityOptions(
        s,
        s.attachments.find((p) => p.id === truncheon.id)!,
      ).map((o) => o.id),
    ).toContain("er-truncheon");
    s.player.tough = true;
    const hand = s.player.hand.length;
    s = command(s, {
      type: "ABILITY",
      id: truncheon.id,
      action: "er-truncheon",
    });
    s = finish(s, (v) =>
      offered(v, "er-joystick-tough") ? "er-joystick-tough" : undefined,
    );
    // Piercing removed the tough status card before the damage.
    expect(s.player.tough).toBe(false);
    expect(s.attachments.some((p) => p.id === truncheon.id)).toBe(false);
    expect(s.player.hand.length).toBe(hand + 1);
  });

  it("Energy Truncheon attaches to the villain without Joystick", () => {
    let s = base();
    const truncheon = makePiece(s, TRUNCHEON);
    s = finish(native(s, { type: "reveal", piece: truncheon }));
    expect(s.attachments.find((p) => p.id === truncheon.id)?.attachedTo).toBe(
      s.villain.id,
    );
  });

  it("Playing for Keeps gives each identity +1 hand size and each enemy activation a boost card", () => {
    let s = base();
    const size = handSize(s);
    s = finish(native(s, { type: "reveal", piece: makePiece(s, KEEPS) }));
    expect(handSize(s)).toBe(size + 1);
    const shocker = minion(s, SHOCKER);
    s = native(s, { type: "enemyAttack", id: shocker.id });
    s = until(s, (v) => titled(v, / attacks/));
    expect(s.attack?.pendingBoosts).toHaveLength(1);
  });

  it("Extreme Risk finds Joystick, who activates against you; without her, it gains surge", () => {
    let s = base();
    const deck = s.encounter.deck.length;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, RISK) }));
    expect(joystickOf(s)).toBeUndefined();
    expect(s.encounter.deck.length).toBe(deck - 1);
    const joystick = makePiece(s, JOYSTICK);
    s.encounter.deck.splice(4, 0, joystick);
    const hp = s.player.hp;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, RISK) }), (v) =>
      offered(v, "er-joystick-tough") ? "er-joystick-tough" : undefined,
    );
    expect(joystickOf(s)?.id).toBe(joystick.id);
    expect(joystickOf(s)?.engagedWith).toBe(s.activePlayerId);
    expect(s.player.hp).toBeLessThan(hp);
  });

  it("Joystick scheming against an alter-ego gets the extra boost card too", () => {
    let s = base(true);
    const joystick = minion(s, JOYSTICK);
    const deck = s.encounter.deck.length;
    const hand = s.player.hand.length;
    s = native(s, { type: "enemyScheme", id: joystick.id });
    s = until(s, (v) => offered(v, "er-joystick-boost"));
    s = finish(choose(s, "er-joystick-boost"));
    // Villainous: 1 boost card, and 1 more from her choice.
    expect(s.encounter.deck.length).toBe(deck - 2);
    expect(s.player.hand.length).toBe(hand + 1);
  });

  it("Extreme Risk's boost can give the activating enemy another boost card for a card", () => {
    let s = base();
    s.encounter.deck.unshift(makePiece(s, RISK));
    const deck = s.encounter.deck.length;
    const hand = s.player.hand.length;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(s, (v) =>
      v.prompt?.title === "Extreme Risk" ? "yes" : undefined,
    );
    expect(s.encounter.deck.length).toBe(deck - 2);
    // Spider-Sense draws 1 as the villain attacks, Extreme Risk 1 more.
    expect(s.player.hand.length).toBe(hand + 2);
  });

  it("Energy Truncheon gives the attached enemy +1 ATK", () => {
    let s = base();
    const joystick = minion(s, JOYSTICK);
    const atk = enemyStats(s, joystick).attack;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, TRUNCHEON) }));
    expect(enemyStats(s, joystickOf(s)!).attack).toBe(atk + 1);
  });
});
