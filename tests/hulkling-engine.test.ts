import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { aerial, deckCodes, heroStats, maxHP } from "../src/game/cards.js";
import {
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { paymentSources } from "../src/game/payment.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { seatView } from "../src/game/team.js";
import {
  command,
  choose,
  finish,
  native,
  play,
  pay,
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const WICCAN = "56030";
const RESIDENCE = "56031";
const WINGED = "56032";
const HULK = "56033";
const ARMORED = "56034";
const IMITATION = "56035";
const PHYSIOLOGY = "56036";
const STRIKE = "56037";
const ARMORED_DEFENSE = "56038";
const IMPERSONATION = "56039";
const SHAPESHIFTER = "56040";
const PATRIOT = "56041";
const VOODOO = "56042";
const HIDDEN_BASE = "56043";
const NIGHT_NURSE = "56044";
const EXCELSIOR = "56045";
const CONDITIONING = "56046";
const ALL_DAY = "56047";
const TAUNT = "56048";
const CUTS = "56050";
const PRESERVATION = "56051";
const IRON_LAD = "56052";
const ASSESS = "56053";
const LINEAGE = "56054";
const SUPER_SKRULL = "56055";
const SKRULL_BUSINESS = "56056";
const FANTASTIC = "56057";
const COMING = "56058";
const SHOCKER = "01103";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "hulkling",
    aspect: "protection",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 56029,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "hulkling", aspect: "protection" as const },
            { heroId: "spider_man", aspect: "justice" as const },
          ],
        }
      : {}),
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter) s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  // Hard to Keep Down: no boost icons, so attacks deal exactly their ATK.
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, "01104"));
  s.encounter.discard = [];
  return s;
}
const attack = (s: GameState, id = s.villain.id, playerId = s.activePlayerId) =>
  native(s, { type: "enemyAttack", id, actorId: playerId });
const takeIt = (v: GameState) =>
  v.prompt?.options.find((o) => /take|no defender|undefended/i.test(o.label))
    ?.id;
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
/** Play a defense event in the window as an enemy attacks. */
function defend(s: GameState, event: Piece, resources: Piece[]) {
  const id = `cwh-defense:${event.id}`;
  s = until(s, (v) => offered(v, id));
  s = choose(s, id);
  return pay(s, resources);
}
/** Play an event, then use one Shapeshift upgrade's response after it. */
function afterEvent(s: GameState, shape: Piece, prefer?: string) {
  return finish(s, (v) =>
    offered(v, `cwh-shape:${shape.id}`)
      ? `cwh-shape:${shape.id}`
      : prefer && offered(v, prefer)
        ? prefer
        : // Shapeshifter's own search comes first.
          v.prompt?.title === "Shapeshifter"
          ? v.prompt.options[0].id
          : undefined,
  );
}
/** Simultaneous forced responses resolve in the listed order. */
const ordered = (v: GameState) =>
  v.prompt?.title === "Forced responses" ? v.prompt.options[0].id : undefined;

describe("Hulkling original source contract", () => {
  it("installs Hulkling's 31 faces and his original 40-card Protection starter", () => {
    const faces = raw.filter(
      (c) =>
        ["hulkling", "hulkling_nemesis"].includes(c.set_code || "") ||
        (c.pack_code === "cw" &&
          ["protection", "basic"].includes(c.faction_code || "") &&
          Number(c.code.slice(0, 5)) >= 56041 &&
          Number(c.code.slice(0, 5)) <= 56053),
    );
    expect(faces).toHaveLength(31);
    expect(
      faces.filter((c) => !hasExecutableScript(c.code)).map((c) => c.code),
    ).toEqual([]);
    const codes = heroStarterCodes("hulkling");
    expect(codes).toHaveLength(40);
    expect(deckCodes("hulkling", "protection")).toEqual(codes);
    expect(deckErrors("hulkling", "protection", codes)).toEqual([]);
  });
  it.each([
    "aggression",
    "justice",
    "leadership",
    "protection",
    "pool",
  ] as const)("constructs a supported %s deck", (aspect) => {
    expect(
      deckErrors("hulkling", aspect, deckCodes("hulkling", aspect)),
    ).toEqual([]);
  });
});

describe("Hulkling and Teddy Altman", () => {
  it("Chosen Shape: a Shapeshift upgrade entering play discards the other one and readies Hulkling", () => {
    let s = base();
    const winged = put(s, WINGED);
    s.player.exhausted = true;
    const [hulk, r1, r2] = hand(s, HULK, STRENGTH, STRENGTH);
    s = finish(play(s, hulk, [r1, r2]));
    expect(s.player.inPlay.some((p) => p.id === hulk.id)).toBe(true);
    expect(s.player.discard.some((p) => p.id === winged.id)).toBe(true);
    expect(s.player.exhausted).toBe(false);
  });
  it("Teddy Altman cannot have more than 1 Shapeshift upgrade in play", () => {
    const s = base(true);
    put(s, WINGED);
    const [hulk] = hand(s, HULK, STRENGTH, STRENGTH);
    expect(playable(s, hulk)).toMatch(/more than 1 Shapeshift/);
    s.player.inPlay = s.player.inPlay.filter((p) => p.code !== WINGED);
    expect(playable(s, hulk)).toBeNull();
  });
  it("Shape-Changer finds a Shapeshift upgrade in the deck or discard pile, once per round", () => {
    let s = base(true);
    const shape = s.player.deck.find((p) => p.code === ARMORED)!;
    expect(nativeHeroAbilityOptions(s).map((o) => o.id)).toContain(
      "shape-changer",
    );
    s = command(s, {
      type: "ABILITY",
      id: "identity",
      action: "shape-changer",
    });
    s = choose(s, shape.id);
    s = finish(s);
    expect(s.player.hand.some((p) => p.id === shape.id)).toBe(true);
    expect(nativeHeroAbilityOptions(s).map((o) => o.id)).not.toContain(
      "shape-changer",
    );
  });
  it("each Shapeshift upgrade gives Hulkling its stats; Winged Shape gives the Aerial trait and Armored Shape retaliate", () => {
    const s = base();
    const printed = heroStats(s);
    const cases: [string, number, number, number][] = [
      [WINGED, 1, 1, 1],
      [HULK, 2, 0, 1],
      [ARMORED, 1, 0, 2],
      [IMITATION, 0, 2, 0],
    ];
    for (const [code, atk, thw, def] of cases) {
      const shape = put(s, code);
      expect(heroStats(s)).toMatchObject({
        attack: printed.attack + atk,
        thwart: printed.thwart + thw,
        defense: printed.defense + def,
      });
      expect(aerial(s)).toBe(code === WINGED);
      s.player.inPlay = s.player.inPlay.filter((p) => p.id !== shape.id);
    }
  });
});

describe("Hulkling's signature cards", () => {
  it("Winged Shape removes 2 threat after you play an event", () => {
    let s = base();
    const winged = put(s, WINGED);
    const [shift] = hand(s, SHAPESHIFTER);
    s = play(s, shift);
    s = afterEvent(s, winged);
    expect(s.scheme.threat).toBe(3);
    expect(s.player.inPlay.find((p) => p.id === winged.id)?.exhausted).toBe(
      true,
    );
  });
  it("Hulk Shape deals 2 damage to an enemy after you play an event", () => {
    let s = base();
    const hulk = put(s, HULK);
    const [shift] = hand(s, SHAPESHIFTER);
    s = play(s, shift);
    s = afterEvent(s, hulk, s.villain.id);
    expect(s.villain.hp).toBe(98);
  });
  it("Armored Shape heals 2 damage from Hulkling after you play an event, and retaliates", () => {
    let s = base();
    const armored = put(s, ARMORED);
    s.player.hp -= 4;
    const [shift] = hand(s, SHAPESHIFTER);
    s = play(s, shift);
    s = afterEvent(s, armored);
    expect(s.player.hp).toBe(maxHP(s) - 2);
    const hp = s.player.hp;
    s = finish(attack(s), takeIt);
    // Rhino's 2 ATK; Armored Shape's retaliate 1.
    expect(s.player.hp).toBe(hp - 2);
    expect(s.villain.hp).toBe(99);
  });
  it("Imitation Shape draws 1 card after you play an event; an enemy that would attack you schemes instead", () => {
    let s = base();
    const imitation = put(s, IMITATION);
    const [shift] = hand(s, SHAPESHIFTER);
    s = play(s, shift);
    const before = s.player.hand.length;
    s = afterEvent(s, imitation);
    expect(s.player.hand.length).toBeGreaterThanOrEqual(before + 1);
    const hp = s.player.hp;
    s = finish(attack(s));
    expect(s.player.hp).toBe(hp);
    // Rhino's 1 SCH, instead of his attack.
    expect(s.scheme.threat).toBe(6);
  });
  it("The Crazy Gang deals a minion back once per phase, so Imitation Shape cannot loop Executioner", () => {
    let s = base();
    put(s, IMITATION);
    side(s, "48033", 3);
    const executioner = minion(s, "48036");
    s = native(s, {
      type: "nightcrawler-encounter:gang",
      id: executioner.id,
      playerId: s.activePlayerId,
    });
    expect(s.minions.some((m) => m.id === executioner.id)).toBe(false);
    // Revealed again in the same phase, its attack becomes a scheme again.
    const again = s.encounter.dealt.find((p) => p.id === executioner.id)!;
    s.encounter.dealt = s.encounter.dealt.filter(
      (p) => p.id !== executioner.id,
    );
    const threat = s.scheme.threat;
    s = finish(
      native(s, { type: "reveal", piece: again, actorId: s.activePlayerId }),
    );
    expect(s.minions.some((m) => m.id === executioner.id)).toBe(true);
    expect(s.scheme.threat).toBeGreaterThanOrEqual(threat);
  });
  it("Alien Physiology generates a wild resource, two for a Hulkling card", () => {
    const s = base();
    const physiology = put(s, PHYSIOLOGY);
    expect(
      paymentSources(s).find((p) => p.id === physiology.id)?.resources,
    ).toEqual(["wild"]);
    expect(
      paymentSources(s, undefined, STRIKE).find((p) => p.id === physiology.id)
        ?.resources,
    ).toEqual(["wild", "wild"]);
  });
  it("Wiccan finds an identity-specific event after you play him from your hand", () => {
    let s = base();
    const strike = s.player.deck.find((p) => p.code === STRIKE)!;
    const [wiccan, r1, r2] = hand(s, WICCAN, GENIUS, ENERGY);
    s = play(s, wiccan, [r1, r2]);
    s = finish(s, (v) =>
      v.prompt?.title === "Wiccan"
        ? v.prompt.options.find((o) => o.id === strike.id)?.id || "yes"
        : undefined,
    );
    expect(s.player.hand.some((p) => p.id === strike.id)).toBe(true);
  });
  it("Altman Residence heals Teddy Altman and shuffles a Hulkling card from the discard pile into the deck", () => {
    let s = base(true);
    const residence = put(s, RESIDENCE);
    const strike = s.player.deck.find((p) => p.code === STRIKE)!;
    s.player.deck = s.player.deck.filter((p) => p.id !== strike.id);
    s.player.discard.push(strike);
    s.player.hp -= 3;
    s = command(s, { type: "ABILITY", id: residence.id, action: "residence" });
    s = finish(s);
    expect(s.player.hp).toBe(maxHP(s) - 1);
    expect(s.player.deck.some((p) => p.id === strike.id)).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === residence.id)?.exhausted).toBe(
      true,
    );
  });
  it("Shapeshifter Strike deals 5 damage and readies your Shapeshift upgrade", () => {
    let s = base();
    const hulk = put(s, HULK);
    hulk.exhausted = true;
    const [strike, r1] = hand(s, STRIKE, ENERGY);
    s = play(s, strike, [r1]);
    s = finish(s, (v) =>
      offered(v, v.villain.id)
        ? v.villain.id
        : offered(v, `cwh-shape:${hulk.id}`)
          ? "pass"
          : undefined,
    );
    expect(s.villain.hp).toBe(95);
    expect(s.player.inPlay.find((p) => p.id === hulk.id)?.exhausted).toBe(
      false,
    );
  });
  it("Armored Defense deals damage equal to your DEF to the attacker; Hulkling gains a tough status card after the attack", () => {
    let s = base();
    put(s, ARMORED);
    const [armoredDefense, r1] = hand(s, ARMORED_DEFENSE, STRENGTH);
    const def = heroStats(s).defense;
    s = attack(s);
    s = defend(s, armoredDefense, [r1]);
    s = finish(s, ordered);
    // DEF 3 to Rhino; Armored Shape's retaliate 1 after his attack.
    expect(s.villain.hp).toBe(100 - def - 1);
    expect(s.player.tough).toBe(true);
    expect(s.player.discard.some((p) => p.id === armoredDefense.id)).toBe(true);
  });
  it("Impersonation removes 4 threat and, removing the last threat, may change Hulkling to alter-ego form", () => {
    let s = base();
    const scheme = side(s, "01107", 3);
    const [impersonation, r1, r2] = hand(s, IMPERSONATION, GENIUS, GENIUS);
    s = play(s, impersonation, [r1, r2]);
    s = finish(s, (v) =>
      offered(v, scheme.id)
        ? scheme.id
        : offered(v, "flip")
          ? "flip"
          : undefined,
    );
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(false);
    expect(s.player.form).toBe("alter");
  });
  it("Shapeshifter finds a Shapeshift upgrade", () => {
    let s = base();
    const shape = s.player.deck.find((p) => p.code === IMITATION)!;
    const [shift] = hand(s, SHAPESHIFTER);
    s = play(s, shift);
    s = finish(s, (v) => (offered(v, shape.id) ? shape.id : undefined));
    expect(s.player.hand.some((p) => p.id === shape.id)).toBe(true);
  });
});

describe("Complicated Lineage and Super Skrull's nemesis set", () => {
  it("Complicated Lineage: flip and exhaust Teddy Altman to remove it, or discard each Shapeshift upgrade", () => {
    let s = base();
    const p = makePiece(s, LINEAGE);
    s = native(s, { type: "reveal", piece: p, actorId: s.activePlayerId });
    s = choose(s, "flip");
    s = choose(s, "resolve");
    s = finish(s);
    expect(s.removed.some((q) => q.id === p.id)).toBe(true);
    expect(s.player.form).toBe("alter");
    expect(s.player.exhausted).toBe(true);
    let t = base();
    const winged = put(t, WINGED);
    const q = makePiece(t, LINEAGE);
    t = native(t, { type: "reveal", piece: q, actorId: t.activePlayerId });
    t = choose(t, "stay");
    t = choose(t, "discard");
    t = finish(t);
    expect(t.player.discard.some((x) => x.id === winged.id)).toBe(true);
    expect(t.encounter.discard.some((x) => x.id === q.id)).toBe(true);
    expect(t.player.form).toBe("hero");
  });
  it("Complicated Lineage goes to the Teddy Altman player when a teammate reveals it", () => {
    let s = base(true, true);
    const hulkling = s.players.find((p) => p.heroId === "hulkling")!.id;
    const other = s.players.find((p) => p.heroId !== "hulkling")!.id;
    const q = makePiece(s, LINEAGE);
    s = native(s, { type: "reveal", piece: q, actorId: other });
    expect(s.prompt?.title).toBe("Complicated Lineage");
    expect(s.activePlayerId).toBe(hulkling);
    s = finish(choose(s, "resolve"));
    expect(s.removed.some((x) => x.id === q.id)).toBe(true);
    expect(seatView(s, hulkling).player.exhausted).toBe(true);
    expect(seatView(s, other).player.exhausted).toBe(false);
  });
  it("Super Skrull discards the top card of your deck as he attacks you; its resource decides", () => {
    // Energy: +2 ATK for this attack.
    let s = base();
    const skrull = minion(s, SUPER_SKRULL);
    s.player.deck.unshift(makePiece(s, ENERGY));
    let hp = s.player.hp;
    s = finish(attack(s, skrull.id), takeIt);
    expect(s.player.hp).toBe(hp - 3);
    // Physical: a tough status card for Super Skrull.
    s.player.deck.unshift(makePiece(s, STRENGTH));
    s = finish(attack(s, skrull.id), takeIt);
    expect(s.minions.find((m) => m.id === skrull.id)?.tough).toBe(true);
    // Mental: discard 1 card from your hand.
    s.player.deck.unshift(makePiece(s, GENIUS));
    const [kept] = hand(s, SHOCKER);
    s = finish(attack(s, skrull.id), takeIt);
    expect(s.player.discard.some((p) => p.id === kept.id)).toBe(true);
    // Wild: discard an upgrade you control.
    const winged = put(s, WINGED);
    s.player.deck.unshift(makePiece(s, SHAPESHIFTER));
    hp = s.player.hp;
    s = finish(attack(s, skrull.id), takeIt);
    expect(s.player.discard.some((p) => p.id === winged.id)).toBe(true);
  });
  it("Skrull Business takes the cards discarded from the top of your deck", () => {
    let s = base();
    const business = side(s, SKRULL_BUSINESS, 5);
    const top = s.player.deck.slice(0, 3).map((p) => p.id);
    s = finish(native(s, { type: "cwh:coming", playerId: s.activePlayerId }));
    expect(
      s.sideSchemes
        .find((p) => p.id === business.id)
        ?.storedCards?.map((p) => p.id),
    ).toEqual(top);
    expect(s.player.discard.some((p) => top.includes(p.id))).toBe(false);
  });
  it("Fantastic Powers finds Super Skrull, attaches to him (+3 hit points, retaliate 1) and he attacks you in hero form", () => {
    let s = base();
    const skrull = makePiece(s, SUPER_SKRULL);
    s.encounter.discard.push(skrull);
    const powers = makePiece(s, FANTASTIC);
    const hp = s.player.hp;
    s = finish(
      native(s, { type: "reveal", piece: powers, actorId: s.activePlayerId }),
      takeIt,
    );
    const live = s.minions.find((m) => m.id === skrull.id)!;
    expect(live.engagedWith).toBe(s.activePlayerId);
    expect(s.attachments.find((p) => p.id === powers.id)?.attachedTo).toBe(
      skrull.id,
    );
    // Super Skrull's 1 ATK and Fantastic Powers' printed +1 ATK.
    expect(s.player.hp).toBe(hp - 2);
    s = native(s, {
      type: "damage",
      target: skrull.id,
      amount: 6,
      source: "hero",
    });
    expect(s.minions.some((m) => m.id === skrull.id)).toBe(true);
  });
  it("You're Coming With Me! deals 1 damage per resource type to a hero, or places that much threat against an alter-ego", () => {
    let s = base();
    s.player.deck.unshift(
      makePiece(s, ENERGY),
      makePiece(s, GENIUS),
      makePiece(s, GENIUS),
    );
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "reveal",
        piece: makePiece(s, COMING),
        actorId: s.activePlayerId,
      }),
    );
    expect(s.player.hp).toBe(hp - 2);
    let t = base(true);
    t.player.deck.unshift(
      makePiece(t, ENERGY),
      makePiece(t, STRENGTH),
      makePiece(t, SHAPESHIFTER),
    );
    t = finish(
      native(t, {
        type: "reveal",
        piece: makePiece(t, COMING),
        actorId: t.activePlayerId,
      }),
    );
    expect(t.scheme.threat).toBe(8);
  });
});

describe("Hulkling's protection and basic cards", () => {
  it("Patriot gains a tough status card after you engage a minion", () => {
    let s = base();
    const patriot = put(s, PATRIOT);
    const shocker = makePiece(s, SHOCKER);
    s.encounter.discard.push(shocker);
    s = native(s, {
      type: "cwh:moon-knight-take",
      id: shocker.id,
      playerId: s.activePlayerId,
    });
    s = finish(s, (v) => (v.prompt?.title === "Patriot" ? "yes" : undefined));
    expect(s.player.inPlay.find((p) => p.id === patriot.id)?.tough).toBe(true);
  });
  it("Hidden Base gives a tough status card after you change to alter-ego form, and is discarded with its last counter", () => {
    let s = base();
    const [hidden, r1] = hand(s, HIDDEN_BASE, ENERGY);
    s = finish(play(s, hidden, [r1]));
    expect(s.player.inPlay.find((p) => p.id === hidden.id)?.counters).toBe(3);
    s = command(s, { type: "FLIP" });
    s = finish(s, (v) =>
      v.prompt?.title === "Hidden Base" ? "yes" : undefined,
    );
    expect(s.player.tough).toBe(true);
    const base_ = s.player.inPlay.find((p) => p.id === hidden.id)!;
    expect(base_.counters).toBe(2);
    expect(base_.exhausted).toBe(true);
    base_.counters = 1;
    base_.exhausted = false;
    s.player.tough = false;
    s.player.form = "hero";
    s.player.flipped = false;
    s = command(s, { type: "FLIP" });
    s = finish(s, (v) =>
      v.prompt?.title === "Hidden Base" ? "yes" : undefined,
    );
    expect(s.player.discard.some((p) => p.id === hidden.id)).toBe(true);
  });
  it("Excelsior deals 2 damage for an energy resource after your hero defends", () => {
    let s = base();
    put(s, EXCELSIOR);
    const [energy] = hand(s, ENERGY);
    s = attack(s);
    s = until(
      s,
      (v) => !!v.prompt?.options?.some((o) => /Hulkling/.test(o.label)),
    );
    const defend_ = s.prompt!.options.find((o) => /Hulkling/.test(o.label))!;
    s = choose(s, defend_.id);
    s = until(s, (v) => v.prompt?.title === "Excelsior");
    s = choose(s, "yes");
    s = pay(s, [energy]);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(98);
  });
  it("Defensive Conditioning: +3 hit points and +1 DEF", () => {
    let s = base();
    const before = {
      hp: s.player.hp,
      max: maxHP(s),
      def: heroStats(s).defense,
    };
    const [conditioning, a, b] = hand(s, CONDITIONING, ENERGY, STRENGTH);
    s = finish(play(s, conditioning, [a, b]));
    expect(maxHP(s)).toBe(before.max + 3);
    expect(s.player.hp).toBe(before.hp + 3);
    expect(heroStats(s).defense).toBe(before.def + 1);
  });
  it('"I Can Do This All Day" makes your hero the defender without exhausting them', () => {
    let s = base();
    const [day, r1] = hand(s, ALL_DAY, GENIUS);
    const hp = s.player.hp;
    s = attack(s);
    s = defend(s, day, [r1]);
    s = finish(s);
    // Rhino's 2 ATK, less Hulkling's 1 DEF.
    expect(s.player.hp).toBe(hp - 1);
    expect(s.player.exhausted).toBe(false);
  });
  it("Cuts Both Ways gives you retaliate 1 until the end of the phase", () => {
    let s = base();
    const [cuts, r1] = hand(s, CUTS, ENERGY);
    s = attack(s);
    s = defend(s, cuts, [r1]);
    s = finish(s);
    expect(s.villain.hp).toBe(99);
    s = finish(attack(s), takeIt);
    expect(s.villain.hp).toBe(98);
  });
  it("Iron Lad exhausts another Avenger ally to add its matching power", () => {
    let s = base();
    const lad = put(s, IRON_LAD);
    const patriot = put(s, PATRIOT);
    s = command(s, { type: "ABILITY", id: lad.id, action: "attack" });
    s = choose(s, patriot.id);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    // Iron Lad's 1 ATK and Patriot's 2.
    expect(s.villain.hp).toBe(97);
    expect(s.player.inPlay.find((p) => p.id === patriot.id)?.exhausted).toBe(
      true,
    );
  });
  it("the reprints Brother Voodoo, The Night Nurse, Taunt, Preservation and Assess the Situation resolve through their native rules", () => {
    let s = base();
    const event = s.player.deck.find((p) => p.code === STRIKE)!;
    s.player.deck = [event, ...s.player.deck.filter((p) => p.id !== event.id)];
    const [voodoo, a, b, c] = hand(s, VOODOO, ENERGY, GENIUS, STRENGTH);
    s = play(s, voodoo, [a, b, c]);
    s = until(s, (v) => v.prompt?.title === "Brother Voodoo");
    if (s.prompt?.kind === "choice") s = choose(s, "yes");
    expect(s.prompt?.kind).toBe("select");
    s = finish(command(s, { type: "SELECT", ids: [event.id] }));
    expect(s.player.hand.some((p) => p.id === event.id)).toBe(true);
    const [nurse, n1] = hand(s, NIGHT_NURSE, GENIUS);
    s = finish(play(s, nurse, [n1]));
    expect(s.player.inPlay.find((p) => p.id === nurse.id)?.counters).toBe(3);
    const [taunt, t1] = hand(s, TAUNT, STRENGTH);
    const before = s.player.hand.length;
    s = finish(play(s, taunt, [t1]), takeIt);
    // Taunt draws 3 cards after the villain's attack.
    expect(s.player.hand.length).toBe(before - 2 + 3);
    const [assess] = hand(s, ASSESS);
    expect(playable(s, assess)).toBeNull();
    s.player.hp -= 2;
    const [shift, preservation] = hand(s, SHAPESHIFTER, PRESERVATION);
    void shift;
    expect(paymentSources(s).some((p) => p.id === preservation.id)).toBe(true);
  });
});
