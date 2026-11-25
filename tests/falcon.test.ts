import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { heroStats, pieceHP, resources } from "../src/game/cards.js";
import {
  abilityOptions,
  allyLimit,
  cardCost,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { card } from "../src/game/card-definitions.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { paymentSources } from "../src/game/payment.js";
import { rulesCode } from "../src/game/rules-code.js";
import { falconPlayRestriction, falconTopFaceup } from "../src/game/falcon.js";
import { seatView } from "../src/game/team.js";
import {
  command,
  choose,
  finish,
  native,
  play,
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const FALCON = "53001a";
const SAM = "53001b";
const REDWING = "53002";
const PREY = "53003";
const VIEW = "53004";
const UUA = "53005";
const FLOCK = "53006";
const SOUP = "53007";
const EVACUATION = "53008";
const RECON = "53009";
const AWARENESS = "53010";
const DRAW_FIRE = "53011";
const TALON = "53012";
const MICROWEAVE = "53013";
const ADAM = "53014";
const AERO = "53015";
const CLOUD = "53016";
const HUGIN = "53017";
const SPECTRUM = "53018";
const DIVERSITY = "53019";
const SQUADRON = "53020";
const RESERVE = "53021";
const TRISKELION = "53022";
const CAPTAIN = "53023";
const WINGMAN = "53024";
const POWER_OF_FLIGHT = "53028";
const HARLEM = "53029";
const VIPER = "53030";
const SOLUTIONS = "53031";
const SOLDIER = "53032";
const ADDER = "53033";
const SHIELD = "53034";
const WINTER = "53035";
const MISTY = "53036";
const OPS = "53037";
const SHOCKER = "01103";
const MERCENARY = "01101";
const KEEP_DOWN = "01104";
const CONVERTER = "01118";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "falcon",
    aspect: "leadership",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 53001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "falcon", aspect: "leadership" as const },
            { heroId: "spider_man", aspect: "justice" as const },
          ],
        }
      : {}),
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  // Hard to Keep Down has no boost icon; the encounter deck is otherwise
  // inert.
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
/** An encounter card placed on top of the encounter deck. */
function topCard(s: GameState, code: string) {
  const p = makePiece(s, code);
  delete p.ownerId;
  s.encounter.deck.unshift(p);
  return p;
}
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const yes = (s: GameState) => s.prompt?.options.find((o) => o.id === "yes")?.id;
const titled = (s: GameState, re: RegExp) =>
  !!s.prompt && re.test(s.prompt.title);
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action });
const accept = (s: GameState, re: RegExp) =>
  choose(
    until(s, (v) => !!yes(v) && titled(v, re)),
    "yes",
  );
const pick = (s: GameState, re: RegExp) => {
  s = until(s, (v) => !!labelled(v, re));
  return choose(s, labelled(s, re)!);
};
const inPlay = (s: GameState, id: string) =>
  s.player.inPlay.some((p) => p.id === id);
const discarded = (s: GameState, id: string) =>
  s.player.discard.some((p) => p.id === id);

describe("Falcon original source contract", () => {
  it("installs the pack's 38 hero, player and encounter faces and his original 40-card Leadership starter", () => {
    const faces = raw.filter(
      (c) => c.pack_code === "falcon" && (c.set_code || "") !== "techno",
    );
    expect(faces).toHaveLength(38);
    for (const c of faces)
      if (!["53001b"].includes(c.code))
        expect(hasExecutableScript(c.code), c.code).toBe(true);
    const starter = heroStarterCodes("falcon");
    expect(starter).toHaveLength(40);
    expect(starter).not.toContain(SHIELD);
    expect(deckErrors("falcon", "leadership", starter)).toEqual([]);
    expect(
      deckErrors("falcon", "leadership", [...starter, SHIELD]),
    ).not.toEqual([]);
    const s = base();
    expect(s.player.setAside?.map((p) => p.code)).toEqual([SHIELD]);
    expect(
      [...s.encounter.deck, ...s.encounter.discard].length,
    ).toBeGreaterThan(0);
  });

  it("resolves Adam Warlock, Cloud 9, The Power of Flight, The Triskelion and the basic resources as their originals", () => {
    expect(rulesCode(ADAM)).toBe("17011");
    expect(rulesCode(CLOUD)).toBe("29014");
    expect(rulesCode(POWER_OF_FLIGHT)).toBe("42022");
    expect(rulesCode(TRISKELION)).toBe("01073");
    expect(rulesCode("53025")).toBe("01088");
    expect(rulesCode("53026")).toBe("01089");
    expect(rulesCode("53027")).toBe("01090");
    // The Power of Flight doubles only for an Aerial card.
    expect(resources(card(POWER_OF_FLIGHT), card(AERO))).toEqual([
      "energy",
      "energy",
    ]);
    expect(resources(card(POWER_OF_FLIGHT), card(SOUP))).toEqual(["energy"]);
    const s = base();
    const limit = allyLimit(s);
    put(s, TRISKELION);
    expect(allyLimit(s)).toBe(limit + 1);
  });
});

describe("Falcon and Sam Wilson", () => {
  it("plays with the top encounter card faceup during the player phase in hero form", () => {
    let s = base();
    expect(falconTopFaceup(s)?.id).toBe(s.encounter.deck[0].id);
    s = base(true);
    expect(falconTopFaceup(s)).toBeUndefined();
  });

  it("Eagle-Eyed discards the top encounter card after an Aerial card is played, and Talon Line turns its icons into a ready and a stun", () => {
    let s = base();
    const talon = put(s, TALON);
    s.player.exhausted = true;
    const shocker = topCard(s, SHOCKER);
    const [flock, energy, strength] = hand(s, FLOCK, ENERGY, STRENGTH);
    s = play(s, flock, [energy, strength]);
    s = accept(s, /Eagle-Eyed/);
    expect(s.encounter.discard.some((p) => p.id === shocker.id)).toBe(true);
    s = accept(s, /Talon Line/);
    s = choose(s, `stun:${s.villain.id}`);
    s = choose(s, `ready:hero:${s.activePlayerId}`);
    s = finish(s);
    expect(s.villain.stunned).toBe(true);
    expect(s.player.exhausted).toBe(false);
    expect(discarded(s, talon.id)).toBe(true);
  });

  it("Sam Wilson discards a card to find a Bird card, once per round", () => {
    let s = base(true);
    const [energy] = hand(s, ENERGY);
    const redwing = s.player.deck.find((p) => p.code === REDWING)!;
    expect(
      nativeHeroAbilityOptions(s).some((o) => o.id === "falcon-birds"),
    ).toBe(true);
    s = ability(s, "identity", "falcon-birds");
    s = choose(s, energy.id);
    s = choose(s, redwing.id);
    s = finish(s);
    expect(s.player.hand.map((p) => p.id)).toContain(redwing.id);
    expect(discarded(s, energy.id)).toBe(true);
    expect(
      nativeHeroAbilityOptions(s).some((o) => o.id === "falcon-birds"),
    ).toBe(false);
  });
});

describe("Falcon's signature cards", () => {
  it("Redwing returns to your hand and turns the discarded card's icons into damage", () => {
    let s = base();
    const redwing = put(s, REDWING);
    topCard(s, SHOCKER);
    expect(
      abilityOptions(s, redwing).some((o) => o.id === "falcon-redwing"),
    ).toBe(true);
    s = ability(s, redwing.id, "falcon-redwing");
    s = choose(s, "falcon-redwing-damage");
    s = finish(s);
    expect(s.player.hand.some((p) => p.id === redwing.id)).toBe(true);
    expect(s.villain.hp).toBe(100 - 2);
  });

  it("Bird of Prey deals 4 damage, and discarding the top card adds its icons", () => {
    let s = base();
    topCard(s, CONVERTER);
    const [prey, energy, strength] = hand(s, PREY, ENERGY);
    s = play(s, prey, [energy]);
    s = until(s, (v) => offered(v, "falcon-discard"));
    s = choose(s, "falcon-discard");
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 4 - 3);
    void strength;
  });

  it("Bird's-Eye View removes 3 threat, and discarding the top card adds its icons", () => {
    let s = base();
    topCard(s, SHOCKER);
    const [view, genius] = hand(s, VIEW, GENIUS);
    s = play(s, view, [genius]);
    s = until(s, (v) => offered(v, "falcon-discard"));
    s = finish(choose(s, "falcon-discard"));
    expect(s.scheme.threat).toBe(0);
    s = base();
    s.scheme.threat = 8;
    const [view2, genius2] = hand(s, VIEW, GENIUS);
    s = play(s, view2, [genius2]);
    s = until(s, (v) => offered(v, "falcon-keep"));
    s = finish(choose(s, "falcon-keep"));
    expect(s.scheme.threat).toBe(8 - 3);
  });

  it("Up, Up, and Away looks at the facedown boost card and the top card, swaps them and draws for the boost card's icons", () => {
    let s = base();
    const converter = topCard(s, CONVERTER);
    hand(s, UUA);
    const hp = s.player.hp;
    const deck = s.player.deck.length;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /Up, Up, and Away/));
    s = choose(s, labelled(s, /Up, Up, and Away/)!);
    s = until(s, (v) => offered(v, "falcon-uua-swap"));
    s = choose(s, "falcon-uua-swap");
    s = finish(s);
    // Hard to Keep Down replaced the Sonic Converter: no icon, no card.
    expect(s.encounter.deck[0].id).toBe(converter.id);
    expect(s.player.hp).toBe(hp - 2);
    expect(s.player.deck.length).toBe(deck);
    // Keeping a 3-icon boost card draws 3 cards.
    s = base();
    topCard(s, CONVERTER);
    hand(s, UUA);
    const before = s.player.deck.length;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /Up, Up, and Away/));
    s = choose(s, labelled(s, /Up, Up, and Away/)!);
    s = until(s, (v) => offered(v, "falcon-uua-keep"));
    s = finish(choose(s, "falcon-uua-keep"));
    expect(s.player.deck.length).toBe(before - 3);
  });

  it("Falcon's Flock pays an energy resource for an Aerial card with a bird counter", () => {
    let s = base();
    const flock = put(s, FLOCK);
    flock.counters = 5;
    const [aero, energy, genius] = hand(s, AERO, ENERGY, GENIUS);
    expect(
      paymentSources(s, aero.id, AERO).some((p) => p.id === flock.id),
    ).toBe(true);
    expect(
      paymentSources(s, undefined, SOUP).some((p) => p.id === flock.id),
    ).toBe(false);
    s = command(s, { type: "PLAY", id: aero.id });
    s = command(s, { type: "PAY", ids: [flock.id, energy.id, genius.id] });
    s = finish(s);
    expect(inPlay(s, aero.id)).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === flock.id)?.counters).toBe(4);
  });

  it("Soup Kitchen heals Sam Wilson's REC and makes the next ally or support cost 2 less", () => {
    let s = base(true);
    const soup = put(s, SOUP);
    s.player.hp -= 4;
    const hp = s.player.hp;
    s = ability(s, soup.id, "falcon-soup");
    s = finish(s);
    expect(s.player.hp).toBe(hp + 3);
    expect(s.player.exhausted).toBe(true);
    const [aero] = hand(s, AERO);
    expect(cardCost(s, card(aero), aero)).toBe(1);
    expect(cardCost(s, card(PREY))).toBe(2);
  });

  it("Aerial Evacuation prevents all damage to another friendly character and changes Falcon to alter-ego form", () => {
    let s = base();
    const evacuation = put(s, EVACUATION);
    const redwing = put(s, REDWING);
    s = native(s, { type: "damage", target: redwing.id, amount: 2 });
    s = until(s, (v) => offered(v, `falcon-evacuation:${evacuation.id}`));
    s = finish(choose(s, `falcon-evacuation:${evacuation.id}`));
    expect(s.player.inPlay.find((p) => p.id === redwing.id)?.damage).toBe(0);
    expect(s.player.form).toBe("alter");
    expect(discarded(s, evacuation.id)).toBe(true);
  });

  it("Aerial Evacuation saves a teammate's hero: both identities change to alter-ego form", () => {
    let s = base(false, true);
    const evacuation = put(s, EVACUATION);
    const falconSeat = s.activePlayerId;
    const spider = s.players.find((seat) => seat.id !== falconSeat)!.id;
    seatView(s, spider).player.form = "hero";
    const hp = seatView(s, spider).player.hp;
    s = native(s, {
      type: "damage",
      target: "hero",
      amount: 3,
      actorId: spider,
    });
    s = until(s, (v) => offered(v, `falcon-evacuation:${evacuation.id}`));
    s = finish(choose(s, `falcon-evacuation:${evacuation.id}`));
    expect(seatView(s, spider).player.hp).toBe(hp);
    expect(seatView(s, spider).player.form).toBe("alter");
    expect(seatView(s, falconSeat).player.form).toBe("alter");
  });

  it("Aerial Recon deals a facedown encounter card for a recon counter, then removes a counter instead of a card being dealt", () => {
    let s = base();
    const recon = put(s, RECON);
    s = ability(s, recon.id, "falcon-recon");
    s = finish(s);
    expect(s.encounter.dealt).toHaveLength(1);
    expect(s.player.inPlay.find((p) => p.id === recon.id)?.counters).toBe(1);
    s.encounter.dealt = [];
    s = native(s, { type: "dealEncounter", playerId: s.activePlayerId });
    s = until(s, (v) => offered(v, "falcon-recon-prevent"));
    s = finish(choose(s, "falcon-recon-prevent"));
    expect(s.encounter.dealt).toHaveLength(0);
    expect(s.player.inPlay.find((p) => p.id === recon.id)?.counters).toBe(0);
  });

  it("Battlefield Awareness adds the discarded card's icons to Falcon's basic attack", () => {
    let s = base();
    const awareness = put(s, AWARENESS);
    topCard(s, SHOCKER);
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, `falcon-awareness:${awareness.id}`));
    s = finish(choose(s, `falcon-awareness:${awareness.id}`));
    expect(s.villain.hp).toBe(100 - 2 - 2);
    expect(s.player.inPlay.find((p) => p.id === awareness.id)?.exhausted).toBe(
      true,
    );
  });

  it("Battlefield Awareness adds the icons to Falcon's basic defense", () => {
    let s = base();
    put(s, AWARENESS);
    // The Sonic Converter is Rhino's boost card; Shocker is discarded.
    topCard(s, SHOCKER);
    topCard(s, KEEP_DOWN);
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => offered(v, "hero") && titled(v, / attacks/));
    s = choose(s, "hero");
    s = until(s, (v) => !!labelled(v, /Battlefield Awareness/));
    s = finish(choose(s, labelled(s, /Battlefield Awareness/)!));
    // Rhino's 2 ATK against Falcon's 2 DEF + 2.
    expect(s.player.hp).toBe(hp);
  });

  it("Vibranium Microweave gives Falcon +1 DEF and prevents 1 damage to deal 1 to an enemy", () => {
    let s = base();
    const def = heroStats(s).defense;
    const weave = put(s, MICROWEAVE);
    expect(heroStats(s).defense).toBe(def + 1);
    const hp = s.player.hp;
    s = native(s, { type: "damage", target: "hero", amount: 3 });
    s = until(s, (v) => offered(v, `falcon-microweave:${weave.id}`));
    s = finish(choose(s, `falcon-microweave:${weave.id}`));
    expect(s.player.hp).toBe(hp - 2);
    expect(s.villain.hp).toBe(100 - 1);
  });

  it("Draw Their Fire lets Falcon defend without exhausting this villain phase", () => {
    let s = base();
    put(s, DRAW_FIRE);
    // Hard to Keep Down gains surge only while Rhino is undamaged.
    s.villain.hp = 50;
    s = command(s, { type: "END_TURN" });
    s = accept(s, /Draw Their Fire/);
    s = until(s, (v) => offered(v, "hero") && titled(v, / attacks/));
    s = choose(s, "hero");
    s = finish(s);
    expect(s.player.exhausted).toBe(false);
  });
});

describe("Harlem's Protector and Viper's nemesis set", () => {
  it("Harlem's Protector stays in Sam Wilson's area with 3 emergency counters and leaves at the last one", () => {
    let s = base(true);
    const harlem = makePiece(s, HARLEM);
    delete harlem.ownerId;
    s = finish(native(s, { type: "reveal", piece: harlem }));
    const p = s.player.inPlay.find((q) => q.id === harlem.id)!;
    expect(p.counters).toBe(3);
    p.counters = 1;
    const [energy] = hand(s, ENERGY);
    s = ability(s, harlem.id, "falcon-harlem");
    s = command(s, { type: "PAY", ids: [energy.id] });
    s = finish(s);
    expect(inPlay(s, harlem.id)).toBe(false);
    expect(s.victoryDisplay?.some((q) => q.id === harlem.id)).toBe(true);
  });

  it("Harlem's Protector's hazard icon deals 1 more encounter card in the villain phase", () => {
    let s = base(true);
    const harlem = makePiece(s, HARLEM);
    delete harlem.ownerId;
    harlem.counters = 3;
    s.player.inPlay.push(harlem);
    // Hard to Keep Down heals Rhino without surge while he is damaged.
    s.villain.hp = 50;
    const deck = s.encounter.deck.length;
    s = finish(native(s, { type: "dealEncounters" }));
    expect(s.encounter.deck.length).toBe(deck - 2);
  });

  it("Viper discards the top 5 encounter cards after she activates; Serpent Solutions deals a discarded Serpent Society minion to the first player", () => {
    let s = base();
    const viper = minion(s, VIPER);
    const solutions = makePiece(s, SOLUTIONS);
    solutions.counters = 6;
    s.sideSchemes.push(solutions);
    const soldier = topCard(s, SOLDIER);
    const deck = s.encounter.deck.length;
    s = native(s, { type: "enemyAttack", id: viper.id });
    s = finish(s);
    expect(s.encounter.deck.length).toBe(deck - 5);
    expect(s.encounter.dealt.map((p) => p.id)).toContain(soldier.id);
    expect(s.encounter.dealt.find((p) => p.id === soldier.id)?.dealtTo).toBe(
      s.firstPlayerId,
    );
  });

  it("Serpent Soldier's boost gives the activating enemy an additional boost card", () => {
    let s = base();
    topCard(s, SHOCKER);
    topCard(s, SOLDIER);
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    // Rhino's 2 ATK, Serpent Soldier's no icon, Shocker's 2.
    expect(s.player.hp).toBe(hp - 4);
  });

  it("Adder-tisement shuffles each Serpent Society minion from the encounter discard pile into the deck", () => {
    let s = base();
    const soldier = makePiece(s, SOLDIER);
    delete soldier.ownerId;
    s.encounter.discard.push(soldier);
    const adder = makePiece(s, ADDER);
    delete adder.ownerId;
    s = finish(native(s, { type: "reveal", piece: adder }), (v) =>
      offered(v, "text") ? "text" : undefined,
    );
    expect(s.encounter.deck.some((p) => p.id === soldier.id)).toBe(true);
  });
});

describe("Falcon's leadership and basic cards", () => {
  it("Aero gives a player's Aerial characters +1 ATK until the end of the phase", () => {
    let s = base();
    const aero = put(s, AERO);
    const atk = heroStats(s).attack;
    s = ability(s, aero.id, "falcon-aero");
    s = finish(s);
    expect(heroStats(s).attack).toBe(atk + 1);
  });

  it("Adam Warlock (a reprint) discards a random card after he attacks: a physical resource removes 3 threat", () => {
    let s = base();
    const adam = put(s, ADAM);
    hand(s, STRENGTH);
    s = command(s, { type: "ABILITY", id: adam.id, action: "attack" });
    s = finish(s, (v) =>
      yes(v) && titled(v, /Adam Warlock/)
        ? "yes"
        : offered(v, v.villain.id)
          ? v.villain.id
          : undefined,
    );
    expect(s.villain.hp).toBe(100 - 1);
    expect(s.scheme.threat).toBe(5 - 3);
  });

  it("Cloud 9 (a reprint) gives a player's Aerial characters +1 THW", () => {
    let s = base();
    const cloud = put(s, CLOUD);
    const thw = heroStats(s).thwart;
    expect(abilityOptions(s, cloud).some((o) => o.id === "cloud")).toBe(true);
    s = ability(s, cloud.id, "cloud");
    s = finish(s);
    expect(heroStats(s).thwart).toBe(thw + 1);
  });

  it("Hugin & Munin put a minion from the top 10 encounter cards into play engaged with you and ready a character for each of its icons", () => {
    let s = base();
    const shocker = makePiece(s, SHOCKER);
    delete shocker.ownerId;
    s.encounter.deck.splice(4, 0, shocker);
    s.player.exhausted = true;
    const [hugin, energy, genius] = hand(s, HUGIN, ENERGY, GENIUS);
    void genius;
    s = play(s, hugin, [energy]);
    s = accept(s, /Hugin & Munin/);
    s = choose(s, shocker.id);
    s = until(s, (v) => offered(v, `hero:${v.activePlayerId}`));
    s = choose(s, `hero:${s.activePlayerId}`);
    s = finish(s);
    expect(s.minions.find((p) => p.id === shocker.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    expect(s.player.exhausted).toBe(false);
  });

  it("Spectrum tucks a card used to pay for her: energy gives her +2 hit points", () => {
    let s = base();
    const [spectrum, energy, strength, genius] = hand(
      s,
      SPECTRUM,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    const extra = makePiece(s, "01091");
    s.player.hand.push(extra);
    s = command(s, { type: "PLAY", id: spectrum.id });
    s = command(s, {
      type: "PAY",
      ids: [energy.id, strength.id, extra.id],
    });
    s = accept(s, /Spectrum/);
    s = choose(s, energy.id);
    s = finish(s);
    const p = s.player.inPlay.find((q) => q.id === spectrum.id)!;
    expect(p.silkTucked?.map((q) => q.id)).toEqual([energy.id]);
    expect(pieceHP(s, p)).toBe(3 + 2);
    void genius;
  });

  it("the cards tucked under Spectrum and Resource Reserve go to their owner's discard pile when they leave play", () => {
    let s = base();
    const spectrum = put(s, SPECTRUM);
    const reserve = put(s, RESERVE);
    const genius = makePiece(s, GENIUS);
    const energy = makePiece(s, ENERGY);
    spectrum.silkTucked = [genius];
    reserve.silkTucked = [energy];
    s = finish(
      native(
        s,
        { type: "discardPiece", id: spectrum.id },
        { type: "discardPiece", id: reserve.id },
      ),
    );
    expect(discarded(s, genius.id)).toBe(true);
    expect(discarded(s, energy.id)).toBe(true);
    expect(
      s.encounter.discard.some((p) => [genius.id, energy.id].includes(p.id)),
    ).toBe(false);
  });

  it("Strength in Diversity counts the different traits on friendly characters", () => {
    let s = base();
    put(s, REDWING);
    s.scheme.threat = 9;
    const [diversity, energy, genius] = hand(s, DIVERSITY, ENERGY, GENIUS);
    s = play(s, diversity, [energy]);
    for (let i = 0; i < 3; i++) {
      s = until(s, (v) => offered(v, "falcon-diversity-thwart"));
      s = choose(s, "falcon-diversity-thwart");
    }
    s = finish(s);
    // Aerial, Avenger and Bird.
    expect(s.scheme.threat).toBe(9 - 3);
    void genius;
  });

  it("Flight Squadron needs an Aerial identity, raises the ally limit with only Aerial allies and readies an ally after an Aerial card", () => {
    let s = base(true);
    const [squadron] = hand(s, SQUADRON);
    expect(playable(s, squadron)).toMatch(/Aerial/);
    s = base();
    const limit = allyLimit(s);
    const card2 = put(s, SQUADRON);
    expect(allyLimit(s)).toBe(limit + 1);
    const redwing = put(s, REDWING);
    redwing.exhausted = true;
    const [prey, energy] = hand(s, PREY, ENERGY);
    s = play(s, prey, [energy]);
    s = until(s, (v) => offered(v, "falcon-keep"));
    s = choose(s, "falcon-keep");
    s = until(s, (v) => !!yes(v) && titled(v, /Flight Squadron/));
    s = choose(s, "yes");
    s = finish(s, (v) => (offered(v, redwing.id) ? redwing.id : undefined));
    expect(s.player.inPlay.find((p) => p.id === redwing.id)?.exhausted).toBe(
      false,
    );
    expect(s.player.inPlay.find((p) => p.id === card2.id)?.exhausted).toBe(
      true,
    );
  });

  it("Resource Reserve tucks a resource card that any player may spend", () => {
    let s = base(false, true);
    const reserve = put(s, RESERVE);
    const [energy] = hand(s, ENERGY);
    s = ability(s, reserve.id, "falcon-reserve");
    s = finish(choose(s, energy.id));
    expect(
      s.player.inPlay.find((p) => p.id === reserve.id)?.silkTucked?.[0]?.id,
    ).toBe(energy.id);
    const spider = s.players.find((seat) => seat.id !== s.activePlayerId)!.id;
    const view = seatView(s, spider);
    expect(
      paymentSources(view, undefined, "01003").some(
        (p) => p.id === `falcon-reserve:${energy.id}`,
      ),
    ).toBe(true);
    const [second] = hand(s, RESERVE);
    expect(playable(s, second)).toMatch(/Max 1/);
  });

  it("Captain America finds his Shield; the Shield gives +1 DEF and retaliate 1, and returning it from play deals 4 damage", () => {
    let s = base();
    const captain = put(s, CAPTAIN);
    const [strength] = hand(s, STRENGTH);
    s = ability(s, captain.id, "falcon-captain");
    s = command(s, { type: "PAY", ids: [strength.id] });
    s = finish(s);
    const shield = s.player.hand.find((p) => p.code === SHIELD)!;
    expect(shield).toBeTruthy();
    const def = heroStats(s).defense;
    s.player.hand.splice(s.player.hand.indexOf(shield), 1);
    s.player.inPlay.push(shield);
    expect(heroStats(s).defense).toBe(def + 1);
    s.player.inPlay.find((p) => p.id === captain.id)!.exhausted = false;
    const [strength2] = hand(s, STRENGTH);
    s = ability(s, captain.id, "falcon-captain");
    s = command(s, { type: "PAY", ids: [strength2.id] });
    s = finish(s);
    expect(s.player.hand.some((p) => p.id === shield.id)).toBe(true);
    expect(s.villain.hp).toBe(100 - 4);
  });

  it("Captain America is played only by the Sam Wilson or Bucky Barnes player", () => {
    let s = base(false, true);
    const spider = s.players.find((seat) => seat.id !== s.activePlayerId)!.id;
    const view = seatView(s, spider);
    const captain = makePiece(view, CAPTAIN);
    captain.ownerId = spider;
    view.player.hand.push(captain);
    expect(falconPlayRestriction(view, captain, () => false)).toMatch(
      /Sam Wilson/,
    );
    expect(falconPlayRestriction(s, captain, () => false)).toBeUndefined();
  });

  it("Wingman prevents 1 consequential damage to another Aerial ally by exhausting its ally", () => {
    let s = base();
    const redwing = put(s, REDWING);
    const aero = put(s, AERO);
    const wingman = makePiece(s, WINGMAN);
    wingman.attachedTo = aero.id;
    s.player.inPlay.push(wingman);
    s = command(s, { type: "ABILITY", id: redwing.id, action: "attack" });
    s = finish(s, (v) =>
      offered(v, `falcon-wingman:${wingman.id}`)
        ? `falcon-wingman:${wingman.id}`
        : offered(v, s.villain.id)
          ? s.villain.id
          : undefined,
    );
    expect(s.player.inPlay.find((p) => p.id === redwing.id)?.damage).toBe(0);
    expect(s.player.inPlay.find((p) => p.id === aero.id)?.exhausted).toBe(true);
  });

  it("Winter Soldier removes 2 threat after he attacks and defeats an enemy", () => {
    let s = base();
    const winter = put(s, WINTER);
    const merc = minion(s, MERCENARY);
    merc.damage = 2;
    s = command(s, { type: "ABILITY", id: winter.id, action: "attack" });
    s = finish(s, (v) =>
      offered(v, merc.id)
        ? merc.id
        : yes(v) && titled(v, /Winter Soldier/)
          ? "yes"
          : undefined,
    );
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.scheme.threat).toBe(5 - 2);
  });

  it("Misty Knight discards 1 of the top 2 encounter cards for +1 THW per icon", () => {
    let s = base();
    const misty = put(s, MISTY);
    s.scheme.threat = 8;
    topCard(s, SHOCKER);
    s = command(s, { type: "ABILITY", id: misty.id, action: "thwart" });
    s = until(s, (v) => offered(v, "falcon-misty"));
    s = choose(s, "falcon-misty");
    s = pick(s, /Discard Shocker/);
    s = finish(s);
    expect(s.scheme.threat).toBe(8 - 1 - 2);
  });

  it("Ops Room prevents 1 damage to a defending character and removes 1 threat", () => {
    let s = base();
    const ops = put(s, OPS);
    ops.counters = 3;
    s.scheme.threat = 6;
    const hp = s.player.hp;
    topCard(s, CONVERTER);
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => offered(v, "hero") && titled(v, / attacks/));
    s = choose(s, "hero");
    s = until(s, (v) => offered(v, `falcon-ops:${ops.id}`));
    s = finish(choose(s, `falcon-ops:${ops.id}`));
    // Rhino's 2 ATK + 3 boost against DEF 2, then 1 prevented.
    expect(s.player.hp).toBe(hp - 2);
    expect(s.scheme.threat).toBe(6 - 1);
    expect(s.player.inPlay.find((p) => p.id === ops.id)?.counters).toBe(2);
  });
});

void SAM;
void side;
void ({} as Piece);
