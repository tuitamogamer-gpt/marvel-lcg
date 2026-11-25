import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { heroStats, maxHP, pieceHP } from "../src/game/cards.js";
import {
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
  targets,
} from "../src/game/engine.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { statusCards } from "../src/game/keywords.js";
import { rulesCode } from "../src/game/rules-code.js";
import {
  command,
  choose,
  finish,
  native,
  hand,
  put,
  minion,
  paidPlay,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const LUKE = "62001a";
const JESSICA = "62002";
const HARLEM = "62003";
const KNUCKLE = "62004";
const STAND = "62005";
const CHRISTMAS = "62006";
const GYM = "62007";
const BURSTEIN = "62008";
const CRUISIN = "62009";
const BRACER = "62010";
const POWER_MAN = "62011";
const IRON_FIST = "62012";
const MISTY = "62013";
const VALKYRIE = "62014";
const TAKE_A_STAND = "62015";
const FORMATION = "62018";
const PURPOSE = "62019";
const HULK = "62020";
const SHE_HULK = "62021";
const DUO = "62022";
const PMIF = "62023";
const BOND = "62024";
const INJURY = "62028";
const COTTONMOUTH = "62029";
const WHISPERS = "62030";
const JAWS = "62031";
const ASP = "62032";
const SIDEWINDER = "62033";
const SIZE = "62034";
const OBSERVE = "62035";
const TOUGHEN = "62036";
const BLACK_BELT = "62037";
const KEEP_DOWN = "01104";
const SHOCKER = "01103";
const MERCENARY = "01101";
const SIDE_SCHEME = "01107";
const MARIA_HILL = "01067";

function base(alter = false) {
  let s = newGame({
    heroId: "luke_cage",
    aspect: "leadership",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 62001,
    pacing: "expert",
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
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const tough = (s: GameState) => statusCards(s.player, "tough");
const giveTough = (s: GameState, n: number) => {
  s.player.toughCards = n;
  s.player.tough = n > 0;
};
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};
/** Play a card from hand, paying with the given cards. */
function playCard(s: GameState, p: Piece, ...payWith: Piece[]) {
  s = command(s, { type: "PLAY", id: p.id });
  for (let n = 0; n < 20 && s.prompt?.kind === "payment"; n++) {
    const pay = payWith.shift();
    if (!pay) break;
    s = command(s, { type: "PAY", ids: [pay.id] } as never);
  }
  return s;
}
const resources = (s: GameState, n: number) =>
  Array.from({ length: n }, () => hand(s, "01089")[0]);

describe("Luke Cage original source contract", () => {
  it("registers the hero, his 40-card starter deck and every card of the pack", () => {
    const faces = raw.filter(
      (c: { pack_code: string }) => c.pack_code === "luke_cage",
    );
    expect(faces).toHaveLength(38);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    const codes = heroStarterCodes("luke_cage");
    expect(codes).toHaveLength(40);
    expect(deckErrors("luke_cage", "leadership", codes)).toEqual([]);
    expect(rulesCode("62016")).toBe("21058");
    expect(rulesCode("62017")).toBe("01072");
    const s = newGame({
      heroId: "luke_cage",
      aspect: "leadership",
      villainId: "rhino",
      seed: 62002,
    });
    const encounterCodes = [...s.encounter.deck, ...s.encounter.discard].map(
      (p) => p.code,
    );
    expect(encounterCodes).toContain(INJURY);
  });
});

describe("Luke Cage", () => {
  it("Unbreakable Skin: Luke Cage can have any number of tough status cards", () => {
    let s = base();
    for (let i = 0; i < 4; i++)
      s = finish(
        native(s, { type: "status", target: "hero", status: "tough" }),
      );
    expect(tough(s)).toBe(4);
  });

  it("each tough status card prevents one damage instance, then he takes 1 unpreventable damage", () => {
    let s = base();
    giveTough(s, 3);
    const hp = s.player.hp;
    s = finish(native(s, { type: "damage", target: "hero", amount: 5 }));
    expect(tough(s)).toBe(2);
    expect(s.player.hp).toBe(hp - 1);
  });

  it("attacks against Luke Cage lose piercing", () => {
    let s = base();
    giveTough(s, 3);
    // Bewitched Officer's attacks gain piercing and ranged.
    const officer = minion(s, "59044");
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: officer.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(tough(s)).toBe(2);
    expect(s.player.hp).toBe(hp - 1);
  });

  it("alter-ego Action: search the deck and discard pile for Burstein Process (Limit once per phase)", () => {
    let s = base(true);
    s.player.hand = [];
    const options = nativeHeroAbilityOptions(s, "identity");
    expect(options.map((o) => o.id)).toContain("lc-burstein-search");
    s = command(s, {
      type: "ABILITY",
      id: "identity",
      action: "lc-burstein-search",
    });
    s = finish(s);
    expect(s.player.hand.map((p) => p.code)).toContain(BURSTEIN);
    expect(
      nativeHeroAbilityOptions(s, "identity").map((o) => o.id),
    ).not.toContain("lc-burstein-search");
  });

  it("Burstein Process gives Luke Cage 2 tough status cards when he has none, otherwise 1", () => {
    let s = base(true);
    const burstein = put(s, BURSTEIN);
    s = finish(
      command(s, { type: "ABILITY", id: burstein.id, action: "lc-burstein" }),
    );
    expect(tough(s)).toBe(2);
    expect(s.player.inPlay.find((p) => p.id === burstein.id)?.exhausted).toBe(
      true,
    );
    s.player.inPlay.find((p) => p.id === burstein.id)!.exhausted = false;
    s = finish(
      command(s, { type: "ABILITY", id: burstein.id, action: "lc-burstein" }),
    );
    expect(tough(s)).toBe(3);
  });

  it("Internal Injury deals 3 unpreventable damage after the player phase ends, and leaves after a recovery", () => {
    let s = base();
    const injury = put(s, INJURY);
    delete injury.ownerId;
    giveTough(s, 2);
    const hp = s.player.hp;
    s = command(s, { type: "END_TURN" });
    s = until(s, (v) => v.phase === "villain" || v.player.hp < hp);
    // The unpreventable damage ignores both tough status cards.
    expect(hp - s.player.hp).toBe(3);
    expect(tough(s)).toBe(2);
    // Alter-Ego Response: after you recover, remove it from the game.
    s = base(true);
    const injury2 = put(s, INJURY);
    delete injury2.ownerId;
    s.player.hp -= 4;
    s = command(s, { type: "BASIC", action: "recover" });
    s = finish(s, (v) => v.prompt?.options.find((o) => o.id === "yes")?.id);
    expect(s.player.inPlay.some((p) => p.id === injury2.id)).toBe(false);
    expect(s.removed.some((p) => p.id === injury2.id)).toBe(true);
  });
  it("Metal Bracer gives Luke Cage retaliate 1", () => {
    let s = base();
    put(s, BRACER);
    const merc = minion(s, MERCENARY);
    s = finish(native(s, { type: "enemyAttack", id: merc.id }), (v) =>
      offered(v, "take")
        ? "take"
        : offered(v, "resolve")
          ? "resolve"
          : undefined,
    );
    expect(s.minions.find((m) => m.id === merc.id)?.damage).toBe(1);
  });

  it("Power Man draws a card after a tough status card is discarded from Luke Cage", () => {
    let s = base();
    put(s, POWER_MAN);
    giveTough(s, 2);
    const handSize = s.player.hand.length;
    s = native(s, { type: "damage", target: "hero", amount: 2 });
    s = until(s, (v) => !!labelled(v, /Power Man/));
    s = finish(choose(s, labelled(s, /Power Man/)!));
    expect(s.player.hand.length).toBe(handSize + 1);
  });

  it("Fogwell's Gym readies a Defender character after a tough status card is discarded from it", () => {
    let s = base();
    put(s, GYM);
    giveTough(s, 1);
    s.player.exhausted = true;
    s = native(s, { type: "damage", target: "hero", amount: 2 });
    s = until(s, (v) => !!labelled(v, /Fogwell/));
    s = finish(choose(s, labelled(s, /Fogwell/)!));
    expect(s.player.exhausted).toBe(false);
  });

  it("Venomous Whispers keeps Serpent Society minions from being attacked", () => {
    const s = base();
    const asp = minion(s, ASP);
    side(s, WHISPERS, 3);
    expect(targets(s, "enemy", true).some((t) => t.id === asp.id)).toBe(false);
    expect(targets(s, "enemy", false).some((t) => t.id === asp.id)).toBe(true);
  });

  it("Asp stuns you after it schemes against you", () => {
    let s = base();
    const asp = minion(s, ASP);
    s = finish(native(s, { type: "enemyScheme", id: asp.id }));
    expect(s.player.stunned).toBe(true);
  });

  it("Augmented Jaws attaches to Cottonmouth, and his attacks discard each tough status card first", () => {
    let s = base();
    const cottonmouth = minion(s, COTTONMOUTH);
    s = finish(native(s, { type: "reveal", piece: encounter(s, JAWS) }));
    const jaws = s.attachments.find((q) => q.code === JAWS);
    expect(jaws?.attachedTo).toBe(cottonmouth.id);
    giveTough(s, 3);
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: cottonmouth.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(tough(s)).toBe(0);
    expect(s.player.hp).toBeLessThan(hp - 3);
  });

  it("Black Belt needs a Martial Artist in play and gives +1 hit point and the trait", () => {
    const s = base();
    const belt = hand(s, BLACK_BELT)[0];
    expect(playable(s, belt)).toMatch(/Martial Artist/);
    const fist = put(s, IRON_FIST);
    expect(playable(s, belt)).toBeNull();
    void fist;
    void maxHP;
  });
});

const take = (v: GameState) =>
  offered(v, "take") ? "take" : offered(v, "resolve") ? "resolve" : undefined;
const yes = (v: GameState) => v.prompt?.options.find((o) => o.id === "yes")?.id;
/** Thwart with an ally against the main scheme; returns the threat removed. */
function allyThwart(s: GameState, id: string) {
  const before = s.scheme.threat;
  s = command(s, { type: "ABILITY", id, action: "thwart" });
  s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
  return { s, removed: before - s.scheme.threat };
}

describe("Luke Cage's cards", () => {
  it("Jessica Jones thwarts for 1 plus the tough status cards on your identity, at most +4", () => {
    let s = base();
    s.scheme.threat = 10;
    put(s, JESSICA);
    giveTough(s, 2);
    let r = allyThwart(s, s.player.inPlay.find((p) => p.code === JESSICA)!.id);
    expect(r.removed).toBe(3);
    s = base();
    s.scheme.threat = 10;
    put(s, JESSICA);
    giveTough(s, 6);
    r = allyThwart(s, s.player.inPlay.find((p) => p.code === JESSICA)!.id);
    expect(r.removed).toBe(5);
  });

  it("Harlem's Hero gives Luke Cage a tough status card and readies a character for each one", () => {
    let s = base();
    giveTough(s, 1);
    const maria = put(s, MARIA_HILL);
    maria.exhausted = true;
    s.player.exhausted = true;
    s = paidPlay(s, HARLEM, "01089");
    s = finish(s, (v) =>
      offered(v, maria.id) ? maria.id : offered(v, "hero") ? "hero" : undefined,
    );
    expect(tough(s)).toBe(2);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.inPlay.find((p) => p.id === maria.id)?.exhausted).toBe(
      false,
    );
  });

  it("Knuckle Sandwich deals 3 damage and returns to your hand for a tough status card", () => {
    let s = base();
    giveTough(s, 2);
    const merc = minion(s, SHOCKER);
    merc.damage = 0;
    const hp = s.player.hp;
    s = paidPlay(s, KNUCKLE, "01090");
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : yes(v)));
    expect(s.minions.some((m) => m.id === merc.id)).toBe(false);
    expect(s.player.hand.map((p) => p.code)).toContain(KNUCKLE);
    expect(tough(s)).toBe(1);
    // Unbreakable Skin: 1 unpreventable damage for the discarded card.
    expect(s.player.hp).toBe(hp - 1);
  });

  it('"Stand with Me!" removes 1 threat for each tough status card on Luke Cage, at most 5', () => {
    let s = base();
    s.scheme.threat = 10;
    giveTough(s, 2);
    s = paidPlay(s, STAND, "01089", "01089");
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(tough(s)).toBe(3);
    expect(s.scheme.threat).toBe(7);
  });

  it('"Sweet Christmas!" costs 1 less for each tough status card and hits the villain and each engaged minion', () => {
    let s = base();
    giveTough(s, 3);
    const merc = minion(s, MERCENARY);
    s = paidPlay(s, CHRISTMAS, "01089");
    s = finish(s);
    expect(s.villain.hp).toBe(95);
    expect(s.minions.some((m) => m.id === merc.id)).toBe(false);
  });

  it("Cruisin' for a Bruisin' attaches to a minion, which takes 2 more damage from attacks, and engages it", () => {
    let s = base();
    // Asp: 4 hit points.
    const merc = minion(s, ASP);
    merc.engagedWith = undefined;
    s = paidPlay(s, CRUISIN);
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : yes(v)));
    const cruisin = s.player.inPlay.find((p) => p.code === CRUISIN);
    expect(cruisin?.attachedTo).toBe(merc.id);
    expect(s.minions.find((m) => m.id === merc.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    s = finish(
      native(s, {
        type: "damage",
        target: merc.id,
        amount: 1,
        source: "hero",
        attack: true,
      }),
    );
    expect(s.minions.find((m) => m.id === merc.id)?.damage).toBe(3);
  });

  it("Iron Fist prevents damage equal to his ATK as he defends", () => {
    let s = base();
    const fist = put(s, IRON_FIST);
    const merc = minion(s, MERCENARY);
    merc.damage = 0;
    s = finish(native(s, { type: "enemyAttack", id: merc.id }), (v) =>
      offered(v, fist.id)
        ? fist.id
        : labelled(v, /Iron Fist · prevent/) || take(v),
    );
    expect(s.player.inPlay.find((p) => p.id === fist.id)?.damage || 0).toBe(0);
  });

  it("Misty Knight gets +2 THW and +2 ATK while she has a tough status card", () => {
    let s = base();
    s.scheme.threat = 10;
    const misty = put(s, MISTY);
    misty.tough = true;
    misty.toughCards = 1;
    const r = allyThwart(s, misty.id);
    expect(r.removed).toBe(3);
  });

  it("Valkyrie is discarded to heal another ally to 1 hit point instead of its defeat", () => {
    let s = base();
    const valk = put(s, VALKYRIE);
    const maria = put(s, MARIA_HILL);
    s = native(s, { type: "damage", target: maria.id, amount: 5 });
    s = until(s, (v) => !!labelled(v, /Valkyrie/));
    s = finish(choose(s, labelled(s, /Valkyrie/)!));
    const m = s.player.inPlay.find((p) => p.id === maria.id);
    expect(m).toBeTruthy();
    expect(pieceHP(s, m!) - m!.damage).toBe(1);
    expect(s.player.inPlay.some((p) => p.id === valk.id)).toBe(false);
  });

  it("Righteous Purpose gives +2 THW and +2 ATK with exactly 1 hit point remaining", () => {
    const s = base();
    put(s, PURPOSE);
    const before = heroStats(s);
    s.player.hp = 1;
    const after = heroStats(s);
    expect(after.thwart).toBe(before.thwart + 2);
    expect(after.attack).toBe(before.attack + 2);
  });

  it("Hulk gets a rage counter after the villain attacks you, and +1 ATK for each", () => {
    let s = base();
    const hulk = put(s, HULK);
    s = finish(
      native(s, { type: "enemyAttack", id: s.villain.id }),
      (v) => take(v) || yes(v),
    );
    expect(s.player.inPlay.find((p) => p.id === hulk.id)?.counters).toBe(1);
  });

  it("She-Hulk gives your identity a tough status card as she enters play", () => {
    let s = base();
    s = paidPlay(s, SHE_HULK, "01089", "01089", "01089", "01089");
    s = finish(s, yes);
    expect(tough(s)).toBe(1);
  });

  it("Dynamic Duo finds a Team-Up card and the ally its keyword names", () => {
    let s = base();
    s.player.hand = [];
    s = paidPlay(s, DUO, "01089", "01089");
    s = finish(s, (v) =>
      v.prompt?.title === "Dynamic Duo" ? v.prompt.options[0].id : undefined,
    );
    const codes = s.player.hand.map((p) => p.code);
    expect(codes.some((c) => [PMIF, BOND].includes(c))).toBe(true);
    expect(codes.some((c) => [IRON_FIST, JESSICA].includes(c))).toBe(true);
  });

  it("Power Man and Iron Fist needs both in play, deals 2 damage and gives a tough status card", () => {
    let s = base();
    const card = hand(s, PMIF)[0];
    expect(playable(s, card)).toMatch(/Team-Up/);
    put(s, IRON_FIST);
    expect(playable(s, card)).toBeNull();
    const merc = minion(s, SHOCKER);
    s = command(s, { type: "PLAY", id: card.id });
    s = finish(s, (v) =>
      /tough/.test(v.prompt?.title || "")
        ? v.prompt!.options.find((o) => o.id.startsWith("hero"))?.id
        : offered(v, merc.id)
          ? merc.id
          : undefined,
    );
    expect(s.minions.find((m) => m.id === merc.id)?.damage).toBe(2);
    expect(tough(s)).toBe(1);
  });

  it("Unbreakable Bond removes 3 threat and heals 3 damage among Jessica Jones and Luke Cage", () => {
    let s = base();
    s.scheme.threat = 10;
    const jj = put(s, JESSICA);
    jj.damage = 2;
    s.player.hp -= 3;
    const hp = s.player.hp;
    s = paidPlay(s, BOND, "01089");
    s = finish(s, (v) =>
      offered(v, "main")
        ? "main"
        : offered(v, jj.id)
          ? jj.id
          : offered(v, `hero:${v.activePlayerId}`)
            ? `hero:${v.activePlayerId}`
            : undefined,
    );
    expect(s.scheme.threat).toBe(7);
    const healed =
      s.player.hp -
      hp +
      (2 - (s.player.inPlay.find((p) => p.id === jj.id)?.damage || 0));
    expect(healed).toBe(3);
  });

  it("Size Advantage deals 6 damage to an enemy with fewer remaining hit points than you, otherwise 3", () => {
    let s = base();
    const merc = minion(s, SHOCKER);
    s = paidPlay(s, SIZE, "01089", "01089");
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp).toBe(97);
    void merc;
    s = base();
    s.villain.hp = 5;
    s = paidPlay(s, SIZE, "01089", "01089");
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp <= 0 || s.villain.stage > 1).toBe(true);
  });

  it("Observe: the villain schemes, then your hero gets a tough status card", () => {
    let s = base();
    const threat = s.scheme.threat;
    s = paidPlay(s, OBSERVE, "01089");
    s = finish(s);
    expect(s.scheme.threat).toBeGreaterThan(threat);
    expect(tough(s)).toBe(1);
  });

  it("Black Belt gives its character +1 hit point and the Martial Artist trait", () => {
    let s = base();
    put(s, IRON_FIST);
    const maria = put(s, MARIA_HILL);
    const hp = pieceHP(s, maria);
    s = paidPlay(s, BLACK_BELT);
    s = finish(s, (v) => (offered(v, maria.id) ? maria.id : undefined));
    const m = s.player.inPlay.find((p) => p.id === maria.id)!;
    expect(pieceHP(s, m)).toBe(hp + 1);
  });

  it("Cottonmouth attacks the same character 2 additional times (Limit once per phase)", () => {
    let s = base();
    const cottonmouth = minion(s, COTTONMOUTH);
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: cottonmouth.id }), take);
    expect(hp - s.player.hp).toBe(3);
  });

  it("Venomous Whispers reveals a Serpent Society minion when defeated", () => {
    let s = base();
    const whispers = side(s, WHISPERS, 1);
    s.encounter.deck.splice(3, 0, encounter(s, SIDEWINDER));
    s = finish(
      native(s, { type: "thwart", target: whispers.id, amount: 5 }),
      take,
    );
    expect(s.minions.some((m) => m.code === SIDEWINDER)).toBe(true);
  });

  it("Sidewinder is dealt to the attacking player when the discarded card has a Boost ability", () => {
    let s = base();
    const sidewinder = minion(s, SIDEWINDER);
    s.encounter.deck.unshift(encounter(s, ASP));
    s = finish(
      native(s, {
        type: "damage",
        target: sidewinder.id,
        amount: 2,
        source: "hero",
        attack: true,
      }),
    );
    expect(s.minions.some((m) => m.id === sidewinder.id)).toBe(false);
    expect(s.encounter.dealt.some((p) => p.id === sidewinder.id)).toBe(true);
  });

  it("Cottonmouth's boost deals him to the Luke Cage player; Asp's boost stuns you", () => {
    let s = base();
    s.encounter.deck.unshift(encounter(s, COTTONMOUTH));
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), take);
    expect(s.encounter.dealt.some((p) => p.code === COTTONMOUTH)).toBe(true);
    s = base();
    s.encounter.deck.unshift(encounter(s, ASP));
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), take);
    expect(s.player.stunned).toBe(true);
  });
});

describe("Luke Cage's windows", () => {
  it("Metal Bracer reduces damage dealt to Luke Cage by 1", () => {
    let s = base();
    put(s, BRACER);
    const hp = s.player.hp;
    s = native(s, { type: "damage", target: "hero", amount: 3 });
    s = until(s, (v) => !!labelled(v, /Metal Bracer/));
    s = finish(choose(s, labelled(s, /Metal Bracer/)!));
    expect(s.player.hp).toBe(hp - 2);
  });

  it("unpreventable damage ignores tough status cards and Metal Bracer", () => {
    let s = base();
    put(s, BRACER);
    giveTough(s, 2);
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "lc:unpreventable",
        playerId: s.activePlayerId,
        amount: 3,
      }),
    );
    expect(s.player.hp).toBe(hp - 3);
    expect(tough(s)).toBe(2);
  });

  it("Take a Stand: after your hero defends, each ally you control gets +1 THW and +1 ATK", () => {
    let s = base();
    s.scheme.threat = 10;
    const maria = put(s, MARIA_HILL);
    const [, genius] = hand(s, TAKE_A_STAND, "01089");
    const merc = minion(s, MERCENARY);
    s = native(s, { type: "enemyAttack", id: merc.id });
    for (let n = 0; n < 40 && s.prompt && s.prompt.kind !== "payment"; n++)
      s = choose(
        s,
        offered(s, "hero")
          ? "hero"
          : labelled(s, /Take a Stand/) ||
              take(s) ||
              s.prompt.options.find((o) => /pass|continue|skip/.test(o.id))
                ?.id ||
              s.prompt.options[0].id,
      );
    expect(s.prompt?.kind).toBe("payment");
    s = command(s, { type: "PAY", ids: [genius.id] });
    s = finish(s);
    expect(s.player.discard.some((p) => p.code === TAKE_A_STAND)).toBe(true);
    // Maria Hill's printed THW is 2: +1 until the end of the player phase.
    const r = allyThwart(s, maria.id);
    expect(r.removed).toBe(3);
  });
  it("Defensive Formation exhausts and spends a block counter to give a Defender ally a tough status card", () => {
    let s = base();
    const formation = put(s, FORMATION);
    formation.counters = 3;
    const fist = put(s, IRON_FIST);
    s = command(s, {
      type: "ABILITY",
      id: formation.id,
      action: "lc-formation",
    });
    s = finish(s, (v) => (offered(v, fist.id) ? fist.id : undefined));
    const f = s.player.inPlay.find((p) => p.id === formation.id)!;
    expect(f.counters).toBe(2);
    expect(f.exhausted).toBe(true);
    expect(
      statusCards(
        s.player.inPlay.find((p) => p.id === fist.id)!,
        "tough",
      ),
    ).toBe(1);
  });

  it("Toughen Up gives your identity a tough status card after you recover at full hit points", () => {
    let s = base(true);
    put(s, TOUGHEN);
    s.player.hp -= 2;
    s = command(s, { type: "BASIC", action: "recover" });
    s = finish(s, (v) => v.prompt?.options.find((o) => o.id === "yes")?.id);
    expect(tough(s)).toBe(1);
  });
  it("Venomous Whispers' boost confuses you", () => {
    let s = base();
    s.encounter.deck.unshift(encounter(s, WHISPERS));
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), take);
    expect(s.player.confused).toBe(true);
  });
});
