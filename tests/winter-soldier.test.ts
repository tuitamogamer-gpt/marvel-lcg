import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { heroStats, maxHP, pieceHP } from "../src/game/cards.js";
import {
  abilityOptions,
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
import { winterHasTrait } from "../src/game/winter-soldier.js";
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

const WINTER = "54001a";
const BUCKY = "54001b";
const ARM = "54002";
const WIDOW = "54003";
const ARM_BLOCK = "54004";
const PUNCH = "54005";
const DISCHARGE = "54006";
const SAFE_HOUSE = "54007";
const INFILTRATION = "54008";
const ARMOR = "54009";
const MASK = "54010";
const RIFLE = "54011";
const CAPTAIN = "54012";
const DEATHLOK = "54013";
const FIREPOWER = "54014";
const ONE_BY_ONE = "54015";
const SPOILING = "54016";
const STANCE = "54017";
const BAMBINO = "54018";
const WALL = "54019";
const SIDEARM = "54020";
const NICK_SR = "54021";
const SUPER_SOLDIERS = "54022";
const WWSS = "54023";
const RED_ROOM = "54027";
const CROSSBONES = "54028";
const HIT_SQUAD = "54029";
const ARMAMENT = "54030";
const HYDRA_MERC = "54031";
const WHITE_WIDOW = "54032";
const DEPUTY = "54033";
const KEEP_DOWN = "01104";
const MERCENARY = "01101";
const SHOCKER = "01103";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";
const MARIA_HILL = "01067";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "winter_soldier",
    aspect: "aggression",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 54001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "winter_soldier", aspect: "aggression" as const },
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
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};

describe("Winter Soldier original source contract", () => {
  it("installs the pack's 34 hero, player and encounter faces and his original 40-card Aggression starter", () => {
    const faces = raw.filter(
      (c) => c.pack_code === "winter" && (c.set_code || "") !== "whiteout",
    );
    expect(faces).toHaveLength(34);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    const starter = heroStarterCodes("winter_soldier");
    expect(starter).toHaveLength(40);
    expect(deckErrors("winter_soldier", "aggression", starter)).toEqual([]);
    const s = base();
    expect(s.heroId).toBe("winter_soldier");
    expect(heroStats(s).attack).toBe(2);
    expect(maxHP(s)).toBe(11);
  });

  it("resolves One by One, Nick Fury, Sr. and the basic resources as their originals", () => {
    expect(rulesCode(ONE_BY_ONE)).toBe("28014");
    expect(rulesCode(NICK_SR)).toBe("50054");
    expect(rulesCode("54024")).toBe("01088");
    expect(rulesCode("54025")).toBe("01089");
    expect(rulesCode("54026")).toBe("01090");
  });
});

describe("Winter Soldier and Bucky Barnes", () => {
  it("Lethal Protector removes 2 threat after Winter Soldier attacks and defeats an enemy", () => {
    let s = base();
    const merc = minion(s, MERCENARY);
    merc.damage = 2;
    // Hydra Mercenary's guard: Winter Soldier attacks him.
    s = command(s, { type: "BASIC", action: "attack" });
    s = accept(s, /Lethal Protector/);
    s = finish(s);
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.scheme.threat).toBe(5 - 2);
  });

  it("Bucky Barnes spends 1 resource to find Cybernetic Arm and put it into play", () => {
    let s = base(true);
    const arm = s.player.deck.find((p) => p.code === ARM)!;
    s.player.deck = s.player.deck.filter((p) => p.id !== arm.id);
    s.player.discard.push(arm);
    const [energy] = hand(s, ENERGY);
    const options = nativeHeroAbilityOptions(s).map((o) => o.id);
    expect(options).toContain("winter-arm");
    s = command(s, { type: "ABILITY", id: "hero", action: "winter-arm" });
    s = command(s, { type: "PAY", ids: [energy.id] });
    s = finish(s);
    expect(inPlay(s, arm.id)).toBe(true);
    expect(discarded(s, energy.id)).toBe(true);
  });
});

describe("Winter Soldier's signature cards", () => {
  it("Cybernetic Arm pays a wild resource only for an Attack event, which deals 1 additional damage, and Metal Punch gains overkill", () => {
    let s = base();
    const arm = put(s, ARM);
    const [punch, energy, strength] = hand(s, PUNCH, ENERGY, STRENGTH);
    const sources = paymentSources(s, punch.id, PUNCH).map((p) => p.id);
    expect(sources).toContain(arm.id);
    expect(paymentSources(s, undefined, ARMOR).map((p) => p.id)).not.toContain(
      arm.id,
    );
    const merc = minion(s, MERCENARY);
    s = command(s, { type: "PLAY", id: punch.id });
    s = command(s, { type: "PAY", ids: [arm.id, energy.id, strength.id] });
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : undefined));
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    // 7 + 1 damage to a 3-hit-point minion: 5 excess with overkill.
    expect(s.villain.hp).toBe(100 - 5);
    expect(s.player.inPlay.find((p) => p.id === arm.id)?.exhausted).toBe(true);
  });

  it("Metal Punch has no overkill when Cybernetic Arm did not pay for it", () => {
    let s = base();
    const [punch, energy, strength, genius] = hand(
      s,
      PUNCH,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    const merc = minion(s, MERCENARY);
    s = command(s, { type: "PLAY", id: punch.id });
    s = command(s, { type: "PAY", ids: [energy.id, strength.id, genius.id] });
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : undefined));
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.villain.hp).toBe(100);
  });

  it("Arm Block deals 3 damage to the attacking enemy, and prevents all of its attack's damage when Cybernetic Arm pays", () => {
    let s = base();
    const arm = put(s, ARM);
    const [block] = hand(s, ARM_BLOCK);
    const hp = s.player.hp;
    s.player.tough = false;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /Arm Block/));
    s = choose(s, labelled(s, /Arm Block/)!);
    s = command(s, { type: "PAY", ids: [arm.id] });
    s = finish(s);
    // 3 + 1 damage from Cybernetic Arm; the attack deals no damage.
    expect(s.villain.hp).toBe(100 - 4);
    expect(s.player.hp).toBe(hp);
    expect(discarded(s, block.id)).toBe(true);
  });

  it("Arm Block without Cybernetic Arm deals 3 damage and the attack resolves", () => {
    let s = base();
    const [block, genius] = hand(s, ARM_BLOCK, GENIUS);
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /Arm Block/));
    s = choose(s, labelled(s, /Arm Block/)!);
    s = command(s, { type: "PAY", ids: [genius.id] });
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 3);
    expect(discarded(s, block.id)).toBe(true);
    expect(playable(s, makePiece(s, ARM_BLOCK))).toMatch(/enemy attacks/);
  });

  it("Electrical Discharge stuns the enemy when an energy resource paid for it", () => {
    let s = base();
    const [discharge, energy, strength] = hand(s, DISCHARGE, ENERGY, STRENGTH);
    s = play(s, discharge, [energy, strength]);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 4);
    expect(s.villain.stunned).toBe(true);
    s = base();
    const [discharge2, genius, strength2] = hand(
      s,
      DISCHARGE,
      GENIUS,
      STRENGTH,
    );
    s = play(s, discharge2, [genius, strength2]);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 4);
    expect(s.villain.stunned).toBe(false);
  });

  it("Black Widow returns an Attack event from your discard pile after you play her from your hand", () => {
    let s = base();
    const punch = makePiece(s, PUNCH);
    s.player.discard.push(punch);
    const [widow, energy, strength, genius] = hand(
      s,
      WIDOW,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    s = play(s, widow, [energy, strength, genius]);
    s = accept(s, /Black Widow/);
    s = finish(s, (v) => (offered(v, punch.id) ? punch.id : undefined));
    expect(s.player.hand.some((p) => p.id === punch.id)).toBe(true);
    expect(inPlay(s, widow.id)).toBe(true);
  });

  it("Safe House #30 puts a minion from the encounter deck into play engaged with you, then you draw 1 card", () => {
    let s = base(true);
    const house = put(s, SAFE_HOUSE);
    const merc = encounter(s, MERCENARY);
    s.encounter.deck.splice(7, 0, merc);
    const handSize = s.player.hand.length;
    s = command(s, {
      type: "ABILITY",
      id: house.id,
      action: "winter-safe-house",
    });
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : undefined));
    expect(s.minions.find((p) => p.id === merc.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    expect(s.player.hand.length).toBe(handSize + 1);
    expect(s.player.inPlay.find((p) => p.id === house.id)?.exhausted).toBe(
      true,
    );
  });

  it("Silent Infiltration readies your hero and confuses an enemy after you attack and defeat an enemy", () => {
    let s = base();
    const infiltration = put(s, INFILTRATION);
    const merc = minion(s, MERCENARY);
    merc.damage = 2;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) =>
      titled(v, /Silent Infiltration/) && yes(v)
        ? "yes"
        : offered(v, s.villain.id) && titled(v, /Silent Infiltration/)
          ? s.villain.id
          : undefined,
    );
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(discarded(s, infiltration.id)).toBe(true);
    expect(s.player.exhausted).toBe(false);
    expect(s.villain.confused).toBe(true);
  });

  it("Winter Armor gives +3 hit points and steady", () => {
    let s = base();
    const hp = maxHP(s);
    const current = s.player.hp;
    const [armor, energy, strength] = hand(s, ARMOR, ENERGY, STRENGTH);
    s = play(s, armor, [energy, strength]);
    s = finish(s);
    expect(maxHP(s)).toBe(hp + 3);
    // Its hit points raise the identity's as it enters play.
    expect(s.player.hp).toBe(current + 3);
    s = native(s, { type: "status", target: "hero", status: "stunned" });
    expect(s.player.stunned).toBe(false);
    s = native(s, { type: "status", target: "hero", status: "stunned" });
    expect(s.player.stunned).toBe(true);
  });

  it("Winter Mask gives you the Spy trait and draws 1 card after you attack and defeat an enemy", () => {
    let s = base();
    const mask = put(s, MASK);
    expect(winterHasTrait(s, "hero", "Spy")).toBe(true);
    const merc = minion(s, MERCENARY);
    merc.damage = 2;
    const handSize = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) =>
      titled(v, /Winter Mask/) && yes(v) ? "yes" : undefined,
    );
    expect(s.player.hand.length).toBe(handSize + 1);
    expect(s.player.inPlay.find((p) => p.id === mask.id)?.exhausted).toBe(true);
  });

  it("Winter Rifle gives Winter Soldier's basic attack +2 ATK, piercing and ranged", () => {
    let s = base();
    const rifle = put(s, RIFLE);
    s.villain.tough = true;
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, `winter-rifle:${rifle.id}`));
    s = finish(choose(s, `winter-rifle:${rifle.id}`));
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(100 - 4);
    expect(s.player.inPlay.find((p) => p.id === rifle.id)?.exhausted).toBe(
      true,
    );
  });
});

describe("Winter Soldier's pack cards", () => {
  it("Captain America readies a S.H.I.E.L.D. character after he enters play", () => {
    let s = base();
    s.player.exhausted = true;
    const [captain, energy, strength, genius, mental] = hand(
      s,
      CAPTAIN,
      ENERGY,
      STRENGTH,
      GENIUS,
      "01089",
    );
    s = play(s, captain, [energy, strength, genius, mental]);
    s = finish(s, (v) =>
      offered(v, `hero:${s.activePlayerId}`)
        ? `hero:${s.activePlayerId}`
        : undefined,
    );
    expect(s.player.exhausted).toBe(false);
    expect(s.player.inPlay.find((p) => p.id === captain.id)?.tough).toBe(true);
  });

  it("Deathlok attaches a S.H.I.E.L.D. Sidearm from your deck to himself after he enters play", () => {
    let s = base();
    const sidearm = s.player.deck.find((p) => p.code === SIDEARM)!;
    const [deathlok, energy, strength, genius] = hand(
      s,
      DEATHLOK,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    s = play(s, deathlok, [energy, strength, genius]);
    s = pick(s, /Search your deck for S.H.I.E.L.D. Sidearm/);
    s = finish(s);
    const attached = s.player.inPlay.find((p) => p.id === sidearm.id);
    expect(attached?.attachedTo).toBe(deathlok.id);
    expect(attached?.counters).toBe(3);
  });

  it("Firepower exhausts Weapon upgrades for 3 ranged damage each", () => {
    let s = base();
    const rifle = put(s, RIFLE);
    const bambino = put(s, BAMBINO);
    bambino.attachedTo = `hero:${s.activePlayerId}`;
    bambino.counters = 3;
    const [firepower, energy] = hand(s, FIREPOWER, ENERGY);
    s = play(s, firepower, [energy]);
    s = until(s, (v) => offered(v, rifle.id));
    s = choose(s, rifle.id);
    s = until(s, (v) => offered(v, bambino.id));
    s = choose(s, bambino.id);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 6);
    expect(s.player.inPlay.find((p) => p.id === rifle.id)?.exhausted).toBe(
      true,
    );
    expect(s.player.inPlay.find((p) => p.id === bambino.id)?.exhausted).toBe(
      true,
    );
  });

  it("One by One deals 2 damage, and 2 more after it defeats that enemy", () => {
    let s = base();
    const merc = minion(s, MERCENARY);
    merc.damage = 1;
    const [one, energy] = hand(s, ONE_BY_ONE, ENERGY);
    s = play(s, one, [energy]);
    s = finish(s, (v) =>
      offered(v, merc.id)
        ? merc.id
        : offered(v, s.villain.id)
          ? s.villain.id
          : undefined,
    );
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.villain.hp).toBe(100 - 2);
  });

  it("Spoiling for a Fight discards until a minion, which engages you, and readies your hero", () => {
    let s = base();
    s.player.exhausted = true;
    const merc = encounter(s, MERCENARY);
    s.encounter.deck.splice(2, 0, merc);
    const [spoiling] = hand(s, SPOILING);
    s = play(s, spoiling, []);
    s = finish(s);
    expect(s.minions.find((p) => p.id === merc.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    expect(s.encounter.discard).toHaveLength(2);
    expect(s.player.exhausted).toBe(false);
  });

  it("Aggressive Stance searches your deck for an Attack event after you engage a minion", () => {
    let s = base();
    const stance = put(s, STANCE);
    const punch = s.player.deck.find((p) => p.code === PUNCH)!;
    s.player.exhausted = true;
    const merc = encounter(s, MERCENARY);
    s.encounter.deck.splice(0, 0, merc);
    const [spoiling] = hand(s, SPOILING);
    s = play(s, spoiling, []);
    s = accept(s, /Aggressive Stance/);
    s = finish(s, (v) => (offered(v, punch.id) ? punch.id : undefined));
    expect(discarded(s, stance.id)).toBe(true);
    expect(s.player.hand.some((p) => p.id === punch.id)).toBe(true);
  });

  it("Bambino attached to an identity is restricted, and removes an ammo counter for 3 additional damage and overkill on a basic attack", () => {
    let s = base();
    const [bambino, energy, strength, genius] = hand(
      s,
      BAMBINO,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    s = play(s, bambino, [energy, strength, genius]);
    s = finish(s);
    const attached = s.player.inPlay.find((p) => p.id === bambino.id)!;
    expect(attached.attachedTo).toBe(`hero:${s.activePlayerId}`);
    expect(attached.counters).toBe(3);
    const merc = minion(s, MERCENARY);
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, `winter-bambino:${bambino.id}`));
    s = finish(choose(s, `winter-bambino:${bambino.id}`), (v) =>
      titled(v, /Lethal Protector/) ? "skip" : undefined,
    );
    // 2 ATK + 3 to a 3-hit-point minion: 2 excess with overkill.
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.villain.hp).toBe(100 - 2);
    expect(s.player.inPlay.find((p) => p.id === bambino.id)?.counters).toBe(2);
  });

  it("Man on the Wall needs a Soldier identity and makes the next card cost 1 less for each minion engaged with you", () => {
    let s = base();
    const wall = put(s, WALL);
    minion(s, MERCENARY);
    minion(s, SHOCKER);
    s = command(s, { type: "ABILITY", id: wall.id, action: "winter-wall" });
    s = finish(s);
    const [punch] = hand(s, PUNCH);
    expect(cardCost(s, card(PUNCH), punch)).toBe(3 - 2);
    const [energy] = hand(s, ENERGY);
    s.player.hand.push(punch);
    s = play(s, punch, [energy]);
    s = finish(s, (v) => v.prompt?.options[0]?.id);
    expect(discarded(s, punch.id)).toBe(true);
    expect(cardCost(s, card(PUNCH), makePiece(s, PUNCH))).toBe(3);
  });

  it("S.H.I.E.L.D. Sidearm on an ally deals 1 damage to an enemy as that ally attacks, spending an ammo counter", () => {
    let s = base();
    const maria = put(s, MARIA_HILL);
    const sidearm = put(s, SIDEARM);
    sidearm.attachedTo = maria.id;
    sidearm.counters = 3;
    // Sidearm's 1 damage and Maria Hill's 1 ATK defeat the damaged minion.
    const merc = minion(s, MERCENARY);
    merc.damage = 1;
    s = command(s, { type: "ABILITY", id: maria.id, action: "attack" });
    s = until(
      s,
      (v) => offered(v, `winter-sidearm:${sidearm.id}`) || offered(v, merc.id),
    );
    if (offered(s, merc.id)) s = choose(s, merc.id);
    s = until(s, (v) => offered(v, `winter-sidearm:${sidearm.id}`));
    s = choose(s, `winter-sidearm:${sidearm.id}`);
    s = finish(s, (v) => (offered(v, merc.id) ? merc.id : undefined));
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    const after = s.player.inPlay.find((p) => p.id === sidearm.id);
    expect(after?.counters).toBe(2);
    expect(after?.exhausted).toBe(true);
  });

  it("Nick Fury, Sr. resolves as the original: a forced response, then he is discarded at the end of the round", () => {
    let s = base();
    const [nick, energy, strength, genius, mental] = hand(
      s,
      NICK_SR,
      ENERGY,
      STRENGTH,
      GENIUS,
      "01089",
    );
    const handBefore = s.player.hand.length;
    s = play(s, nick, [energy, strength, genius, mental]);
    s = finish(s, (v) => (offered(v, "draw") ? "draw" : undefined));
    // 5 cards left the hand; 2 were drawn.
    expect(s.player.hand.length).toBe(handBefore - 5 + 2);
    expect(inPlay(s, nick.id)).toBe(true);
  });

  it("Super-Soldiers needs Captain America and Winter Soldier, deals 6 damage and gives each a tough status card", () => {
    let s = base();
    const [soldiers, energy, strength, genius] = hand(
      s,
      SUPER_SOLDIERS,
      ENERGY,
      STRENGTH,
      GENIUS,
    );
    expect(playable(s, soldiers)).toMatch(/Team-Up/);
    const captain = put(s, CAPTAIN);
    captain.tough = false;
    s.player.tough = false;
    expect(playable(s, soldiers)).toBeNull();
    s = play(s, soldiers, [energy, strength, genius]);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 6);
    expect(s.player.tough).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === captain.id)?.tough).toBe(true);
  });

  it("Winter, Widow, Soldier, Spy puts a Preparation upgrade from your discard pile into play and deals 4 damage", () => {
    let s = base();
    put(s, WIDOW);
    const stance = makePiece(s, STANCE);
    s.player.discard.push(stance);
    const [wwss, energy, strength] = hand(s, WWSS, ENERGY, STRENGTH);
    s = play(s, wwss, [energy, strength]);
    s = finish(s, (v) => (offered(v, stance.id) ? stance.id : undefined));
    expect(inPlay(s, stance.id)).toBe(true);
    expect(s.villain.hp).toBe(100 - 4);
  });

  it("White Widow heals damage equal to the printed cost of a Preparation card you resolve", () => {
    let s = base();
    const widow = put(s, WHITE_WIDOW);
    widow.damage = 2;
    put(s, INFILTRATION);
    const merc = minion(s, MERCENARY);
    merc.damage = 2;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) =>
      titled(v, /Silent Infiltration|White Widow/) && yes(v)
        ? "yes"
        : offered(v, s.villain.id)
          ? s.villain.id
          : undefined,
    );
    expect(s.player.inPlay.find((p) => p.id === widow.id)?.damage).toBe(0);
  });

  it("S.H.I.E.L.D. Deputy needs a S.H.I.E.L.D. identity and gives the attached character +1 hit point and the S.H.I.E.L.D. trait", () => {
    let s = base();
    const hellcat = put(s, "01020");
    const hp = pieceHP(s, hellcat);
    const [deputy] = hand(s, DEPUTY);
    expect(playable(s, deputy)).toBeNull();
    s = play(s, deputy, []);
    s = finish(s, (v) => (offered(v, hellcat.id) ? hellcat.id : undefined));
    expect(s.player.inPlay.find((p) => p.id === deputy.id)?.attachedTo).toBe(
      hellcat.id,
    );
    expect(pieceHP(s, hellcat)).toBe(hp + 1);
    expect(winterHasTrait(s, hellcat.id, "S.H.I.E.L.D.")).toBe(true);
    // Spider-Man is not S.H.I.E.L.D.
    const t = base(false, true);
    const other = t.players.find((p) => p.id !== t.activePlayerId)!;
    const view = { ...seatView(t, other.id), turnPlayerId: other.id };
    const card2 = makePiece(view, DEPUTY);
    expect(playable(view, card2)).toMatch(/S\.H\.I\.E\.L\.D\./);
  });
});

describe("Red Room Programming and Crossbones' nemesis set", () => {
  it("Red Room Programming: flip to Bucky Barnes and exhaust him to remove it from the game", () => {
    let s = base();
    const red = encounter(s, RED_ROOM);
    s = native(s, { type: "reveal", piece: red });
    s = pick(s, /Flip to Bucky Barnes/);
    s = pick(s, /Exhaust Bucky Barnes/);
    s = finish(s);
    expect(s.player.form).toBe("alter");
    expect(s.player.exhausted).toBe(true);
    expect(s.removed.some((p) => p.id === red.id)).toBe(true);
    expect(s.encounter.discard.some((p) => p.id === red.id)).toBe(false);
  });

  it("Red Room Programming: discard the highest printed cost card from your hand and take indirect damage equal to its cost", () => {
    let s = base();
    const [punch, energy] = hand(s, PUNCH, ENERGY);
    const hp = s.player.hp;
    const red = encounter(s, RED_ROOM);
    s = native(s, { type: "reveal", piece: red });
    s = pick(s, /Stay in hero form/);
    s = pick(s, /highest printed cost/);
    s = finish(s, (v) => (offered(v, "hero") ? "hero" : undefined));
    expect(discarded(s, punch.id)).toBe(true);
    expect(s.player.hand.some((p) => p.id === energy.id)).toBe(true);
    expect(s.player.hp).toBe(hp - 3);
    expect(s.encounter.discard.some((p) => p.id === red.id)).toBe(true);
  });

  it("Crossbones places 2 threat on the main scheme after he attacks and defeats an ally", () => {
    let s = base();
    const crossbones = minion(s, CROSSBONES);
    const maria = put(s, MARIA_HILL);
    maria.damage = pieceHP(s, maria) - 1;
    s = native(s, { type: "enemyAttack", id: crossbones.id });
    s = until(s, (v) => offered(v, maria.id) && titled(v, / attacks/));
    s = finish(choose(s, maria.id));
    expect(inPlay(s, maria.id)).toBe(false);
    expect(s.scheme.threat).toBe(5 + 2);
  });

  it("Hydra Hit Squad gives Hydra minions +1 ATK and +2 hit points, and its defeat reveals a Hydra minion", () => {
    let s = base();
    const merc = minion(s, HYDRA_MERC);
    const hp = pieceHP(s, merc);
    const squad = side(s, HIT_SQUAD, 1);
    expect(pieceHP(s, merc)).toBe(hp + 2);
    const crossbones = encounter(s, CROSSBONES);
    s.encounter.deck.splice(9, 0, crossbones);
    s = native(s, { type: "thwart", target: squad.id, amount: 1 });
    s = finish(s, (v) =>
      offered(v, crossbones.id) ? crossbones.id : undefined,
    );
    expect(s.sideSchemes.some((p) => p.id === squad.id)).toBe(false);
    expect(s.minions.some((p) => p.id === crossbones.id)).toBe(true);
  });

  it("High-Tech Armament attaches to Crossbones, who activates against you, and a Hero Action discards it", () => {
    let s = base();
    const crossbones = minion(s, CROSSBONES);
    const hp = s.player.hp;
    s.player.tough = false;
    const armament = encounter(s, ARMAMENT);
    s = native(s, { type: "reveal", piece: armament });
    s = finish(s, (v) => (offered(v, "none") ? "none" : undefined));
    const attached = s.attachments.find((p) => p.id === armament.id);
    expect(attached?.attachedTo).toBe(crossbones.id);
    // Crossbones attacks undefended: 2 ATK + 1.
    expect(s.player.hp).toBe(hp - 3);
    s.player.exhausted = false;
    expect(abilityOptions(s, attached!).map((o) => o.id)).toContain(
      "winter-armament",
    );
    s = command(s, {
      type: "ABILITY",
      id: armament.id,
      action: "winter-armament",
    });
    s = finish(choose(s, `hero:${s.activePlayerId}`));
    expect(s.attachments.some((p) => p.id === armament.id)).toBe(false);
    expect(s.player.exhausted).toBe(true);
  });

  it("High-Tech Armament attaches to the villain without Crossbones", () => {
    let s = base(true);
    const armament = encounter(s, ARMAMENT);
    s = native(s, { type: "reveal", piece: armament });
    s = finish(s);
    expect(s.attachments.find((p) => p.id === armament.id)?.attachedTo).toBe(
      s.villain.id,
    );
  });
});
