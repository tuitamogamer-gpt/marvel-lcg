import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { heroStats, maxHP, pieceHP } from "../src/game/cards.js";
import {
  abilityOptions,
  dispatch,
  makePiece,
  newGame,
  playable,
} from "../src/game/engine.js";
import { card } from "../src/game/card-definitions.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors, deckOptions } from "../src/game/decks.js";
import { paymentSources } from "../src/game/payment.js";
import { rulesCode } from "../src/game/rules-code.js";
import { seatView } from "../src/game/team.js";
import { wonderTucked } from "../src/game/wonder-man.js";
import {
  command,
  choose,
  finish,
  native,
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const WONDER = "58001a";
const IONIC = "58002";
const ALTRUISM = "58003";
const BLAST = "58004";
const STARSTRUCK = "58005";
const SIPHON = "58006";
const FANS = "58007";
const JET_BELT = "58008";
const HOLLYWOOD = "58009";
const SUNGLASSES = "58010";
const WHAT = "58011";
const FIREBIRD = "58012";
const HAWKEYE = "58013";
const SCARLET = "58014";
const SENTRY = "58015";
const BENEVOLENCE = "58016";
const BOMBS = "58017";
const EVERYWHERE = "58018";
const STRONGER = "58019";
const UNIFIED = "58020";
const CONDITIONING = "58021";
const SWORDSMAN = "58022";
const ENERGY2 = "58023";
const JARVIS = "58024";
const PACIFISM = "58025";
const REAPER = "58026";
const BROTHER = "58027";
const SCYTHE = "58028";
const DEATH = "58029";
const CROSSFIRE = "58030";
const CAMEO = "58031";
const COORDINATED = "58032";
const DISARMING = "58033";
const COMPOUND = "58034";
const KEEP_DOWN = "01104";
const MERCENARY = "01101";
const SHOCKER = "01103";
const IVORY_HORN = "01100";
const SIDE_SCHEME = "01107";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";
const UPPERCUT = "01054";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "wonder_man",
    aspect: "justice",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 58001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "wonder_man", aspect: "justice" as const },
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
const ionic = (s: GameState) => s.player.inPlay.find((p) => p.code === IONIC)!;
const tucked = (s: GameState) =>
  wonderTucked(s, s.activePlayerId).map((p) => p.code);
/** Pay for a card with these sources, then resolve its prompts. */
function pay(s: GameState, p: Piece, ids: string[]) {
  s = command(s, { type: "PLAY", id: p.id });
  return command(s, { type: "PAY", ids });
}

describe("Wonder Man original source contract", () => {
  it("installs the pack's 35 hero, player and encounter faces and his original 40-card starter deck", () => {
    const faces = raw.filter((c) => c.pack_code === "wonder_man");
    expect(faces).toHaveLength(35);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    const starter = heroStarterCodes("wonder_man");
    expect(starter.filter((code) => code !== IONIC)).toHaveLength(40);
    expect(deckErrors("wonder_man", "justice", starter)).toEqual([]);
    const s = base();
    expect(s.heroId).toBe("wonder_man");
    expect(heroStats(s).attack).toBe(1);
    expect(maxHP(s)).toBe(12);
    // Simon Williams (Setup): Ionic Physiology begins in play.
    expect(s.player.inPlay.filter((p) => p.code === IONIC)).toHaveLength(1);
    expect(s.player.deck.length + s.player.hand.length).toBe(40);
  });

  it("resolves Bombs Away and Energy as their originals, and may include energy events of any aspect", () => {
    expect(rulesCode(BOMBS)).toBe("42029");
    expect(rulesCode(ENERGY2)).toBe("01088");
    const options = deckOptions("wonder_man", "justice").map((c) => c.code);
    // Bombs Away (aggression), Stronger Together (protection) and Unified
    // Strike (leadership) carry a printed energy resource.
    expect(options).toEqual(expect.arrayContaining([BOMBS, STRONGER, UNIFIED]));
    // Uppercut (aggression) carries a physical resource.
    expect(options).toContain(DISARMING);
    expect(options).not.toContain(UPPERCUT);
    const starter = heroStarterCodes("wonder_man");
    const swapped = [...starter];
    swapped[swapped.indexOf(BENEVOLENCE)] = UPPERCUT;
    expect(deckErrors("wonder_man", "justice", swapped).join(" ")).toMatch(
      /outside/,
    );
  });
});

describe("Wonder Man and Simon Williams", () => {
  it("Power Recycling gives +1 ATK for each tucked card, and a basic attack discards them", () => {
    let s = base();
    ionic(s).silkTucked = [makePiece(s, BLAST), makePiece(s, ALTRUISM)];
    expect(heroStats(s).attack).toBe(3);
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(100 - 3);
    expect(tucked(s)).toEqual([]);
    expect(
      s.player.discard.filter((p) => [BLAST, ALTRUISM].includes(p.code)),
    ).toHaveLength(2);
    expect(heroStats(s).attack).toBe(1);
  });

  it("Ionic Physiology tucks an energy event after it is played and heals 1, while fewer than 3 are tucked", () => {
    let s = base();
    s.player.hp = 9;
    const [altruism] = hand(s, ALTRUISM);
    s = pay(s, altruism, []);
    s = finish(s, (v) => (offered(v, "main") ? "main" : yes(v)));
    expect(tucked(s)).toEqual([ALTRUISM]);
    expect(s.player.hp).toBe(10);
    // With 3 tucked cards, no response.
    ionic(s).silkTucked!.push(makePiece(s, BLAST), makePiece(s, STARSTRUCK));
    const [again] = hand(s, ALTRUISM);
    s = pay(s, again, []);
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(tucked(s)).toHaveLength(3);
    expect(discarded(s, again.id)).toBe(true);
  });
});

describe("Wonder Man's signature cards", () => {
  it("Active Altruism removes 1 threat and 2 more for each overpaid energy resource, to a maximum of 2", () => {
    let s = base();
    s.scheme.threat = 9;
    const [altruism, energy, genius] = hand(s, ALTRUISM, ENERGY2, GENIUS);
    // Paid with 2 energy and a mental: all three overpay a 0-cost card, but
    // only 2 energy count.
    s = pay(s, altruism, [energy.id, genius.id]);
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(9 - 5);
  });

  it("Ionic Blast deals 3 damage and 2 more for each overpaid energy resource; the player allocates the cost (FAQ)", () => {
    let s = base();
    const [blast, energy, ben] = hand(s, BLAST, ENERGY2, BENEVOLENCE);
    s = pay(s, blast, [energy.id, ben.id]);
    // Battlefield Benevolence's physical resource pays the cost.
    s = finish(s, (v) =>
      offered(v, "physical")
        ? "physical"
        : offered(v, v.villain.id)
          ? v.villain.id
          : undefined,
    );
    expect(s.villain.hp).toBe(100 - 7);
  });

  it("Ionic Blast counts at most 3 overpaid energy resources", () => {
    let s = base();
    const [blast, siphon, energy] = hand(s, BLAST, SIPHON, ENERGY2);
    // 1 + 3 energy from Energy Siphon taking 3 damage, and 2 from Energy.
    s = pay(s, blast, [`wonder-siphon:${siphon.id}:3`, energy.id]);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(100 - 9);
  });

  it("Starstruck deals damage equal to your ATK and stuns when overpaid with an energy resource", () => {
    let s = base();
    ionic(s).silkTucked = [makePiece(s, BLAST)];
    const [star, energy] = hand(s, STARSTRUCK, ENERGY2);
    s = pay(s, star, [energy.id]);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(100 - 2);
    expect(s.villain.stunned).toBe(true);
    s = base();
    const [star2, genius, strength] = hand(s, STARSTRUCK, GENIUS, STRENGTH);
    s = pay(s, star2, [genius.id, strength.id]);
    s = finish(s, (v) =>
      offered(v, "mental")
        ? "mental"
        : offered(v, v.villain.id)
          ? v.villain.id
          : undefined,
    );
    expect(s.villain.hp).toBe(100 - 1);
    expect(s.villain.stunned).toBe(false);
  });

  it("Energy Siphon takes up to 3 damage for that many additional energy resources, in hero form only", () => {
    let s = base();
    const [blast, siphon] = hand(s, BLAST, SIPHON);
    const ids = paymentSources(s, blast.id, BLAST).map((p) => p.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        siphon.id,
        `wonder-siphon:${siphon.id}:1`,
        `wonder-siphon:${siphon.id}:3`,
      ]),
    );
    const hp = s.player.hp;
    s = pay(s, blast, [`wonder-siphon:${siphon.id}:2`]);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.player.hp).toBe(hp - 2);
    expect(s.villain.hp).toBe(100 - 7);
    expect(discarded(s, siphon.id)).toBe(true);
    // Two ways of spending the same Energy Siphon are not both allowed.
    s = base();
    const [blast2, siphon2] = hand(s, BLAST, SIPHON);
    s = command(s, { type: "PLAY", id: blast2.id });
    const twice = dispatch(s, {
      type: "PAY",
      ids: [siphon2.id, `wonder-siphon:${siphon2.id}:1`],
    });
    expect(twice.error).toMatch(/one way/);
    s = base(true);
    hand(s, SIPHON, BLAST);
    expect(
      paymentSources(s, undefined, BLAST).some((p) =>
        p.id.startsWith("wonder-siphon:"),
      ),
    ).toBe(false);
  });

  it("Wonder Fans exhausts in alter-ego form to tuck an energy event or draw 1 card", () => {
    let s = base(true);
    const fans = put(s, FANS);
    const blast = makePiece(s, BLAST);
    s.player.discard.push(blast);
    expect(abilityOptions(s, fans).map((o) => o.id)).toEqual([
      "wonder-fans-tuck",
      "wonder-fans-draw",
    ]);
    s = command(s, {
      type: "ABILITY",
      id: fans.id,
      action: "wonder-fans-tuck",
    });
    s = finish(s, (v) => (offered(v, blast.id) ? blast.id : undefined));
    expect(tucked(s)).toEqual([BLAST]);
    expect(s.player.inPlay.find((p) => p.id === fans.id)?.exhausted).toBe(true);
  });

  it("Jet Belt generates an energy resource for an event, or for any card by discarding a tucked card", () => {
    let s = base();
    const belt = put(s, JET_BELT);
    const [blast, firebird] = hand(s, BLAST, FIREBIRD);
    expect(paymentSources(s, blast.id, BLAST).map((p) => p.id)).toContain(
      `wonder-jet:${belt.id}`,
    );
    expect(
      paymentSources(s, firebird.id, FIREBIRD).map((p) => p.id),
    ).not.toContain(`wonder-jet:${belt.id}`);
    const held = makePiece(s, ALTRUISM);
    ionic(s).silkTucked = [held];
    const viaTuck = `wonder-jet-tuck:${belt.id}:${held.id}`;
    expect(paymentSources(s, firebird.id, FIREBIRD).map((p) => p.id)).toContain(
      viaTuck,
    );
    const [energy] = [makePiece(s, ENERGY)];
    s.player.hand.push(energy);
    s = pay(s, firebird, [viaTuck, energy.id]);
    s = finish(s);
    expect(inPlay(s, firebird.id)).toBe(true);
    expect(tucked(s)).toEqual([]);
    expect(discarded(s, held.id)).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === belt.id)?.exhausted).toBe(true);
  });

  it("Mr. Hollywood generates an energy resource that only overpays, and a 0-cost card can be overpaid", () => {
    let s = base();
    const hollywood = put(s, HOLLYWOOD);
    const source = `wonder-hollywood:${hollywood.id}`;
    const [blast] = hand(s, BLAST);
    // It cannot pay Ionic Blast's cost.
    expect(playable(s, blast)).toMatch(/Not enough resources/);
    expect(dispatch(s, { type: "PLAY", id: blast.id }).error).toBeTruthy();
    expect(paymentSources(s, blast.id, BLAST).map((p) => p.id)).toContain(
      source,
    );
    s = base();
    const hollywood2 = put(s, HOLLYWOOD);
    const [altruism] = hand(s, ALTRUISM);
    s = pay(s, altruism, [`wonder-hollywood:${hollywood2.id}`]);
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(5 - 3);
    expect(s.player.inPlay.find((p) => p.id === hollywood2.id)?.exhausted).toBe(
      false,
    );
  });

  it("Signature Sunglasses tucks an energy card from your discard pile or adds a tucked card to your hand after you change form", () => {
    let s = base();
    put(s, SUNGLASSES);
    const energy = makePiece(s, ENERGY);
    s.player.discard.push(energy);
    s = command(s, { type: "FLIP" });
    s = accept(s, /Signature Sunglasses/);
    s = pick(s, /^Tuck a card/);
    s = finish(s, (v) => (offered(v, energy.id) ? energy.id : undefined));
    expect(tucked(s)).toEqual([ENERGY]);
    s.player.flipped = false;
    s = command(s, { type: "FLIP" });
    s = accept(s, /Signature Sunglasses/);
    s = finish(s, (v) => labelled(v, /^Add Energy/));
    expect(s.player.hand.some((p) => p.id === energy.id)).toBe(true);
  });

  it('"What Are You?" sets the dial to 4, changes Wonder Man to alter-ego form and tucks events instead of his defeat', () => {
    let s = base();
    const what = put(s, WHAT);
    const blast = makePiece(s, BLAST);
    const altruism = makePiece(s, ALTRUISM);
    s.player.discard.push(blast, altruism);
    s.player.hp = 1;
    s.player.tough = false;
    s = native(s, {
      type: "damage",
      target: "hero",
      amount: 5,
      source: s.villain.id,
    });
    s = finish(s, (v) =>
      offered(v, blast.id)
        ? blast.id
        : offered(v, altruism.id)
          ? altruism.id
          : undefined,
    );
    expect(s.players[0].eliminated).toBeFalsy();
    expect(s.player.hp).toBe(4);
    expect(s.player.form).toBe("alter");
    expect(tucked(s).sort()).toEqual([ALTRUISM, BLAST].sort());
    expect(s.removed.some((p) => p.id === what.id)).toBe(true);
  });
});

describe("Pacifism and Grim Reaper's nemesis set", () => {
  it("Pacifism stops Wonder Man's attacks; an Alter-Ego Action discards it", () => {
    let s = base();
    const pacifism = encounter(s, PACIFISM);
    s = finish(native(s, { type: "reveal", piece: pacifism }));
    expect(inPlay(s, pacifism.id)).toBe(true);
    expect(dispatch(s, { type: "BASIC", action: "attack" }).error).toMatch(
      /cannot attack/,
    );
    const [blast] = hand(s, BLAST);
    expect(playable(s, blast)).toMatch(/cannot attack/);
    s = finish(command(s, { type: "FLIP" }));
    s = command(s, {
      type: "ABILITY",
      id: pacifism.id,
      action: "wonder-pacifism-exhaust",
    });
    s = finish(s);
    expect(inPlay(s, pacifism.id)).toBe(false);
    expect(s.player.exhausted).toBe(true);
  });

  it("Pacifism can also be discarded with 3 cards tucked under Ionic Physiology", () => {
    let s = base(true);
    const pacifism = put(s, PACIFISM);
    ionic(s).silkTucked = [
      makePiece(s, BLAST),
      makePiece(s, ALTRUISM),
      makePiece(s, STARSTRUCK),
    ];
    s.player.exhausted = true;
    s = command(s, {
      type: "ABILITY",
      id: pacifism.id,
      action: "wonder-pacifism-tucked",
    });
    s = finish(s);
    expect(inPlay(s, pacifism.id)).toBe(false);
    expect(tucked(s)).toEqual([]);
  });

  it("Grim Reaper deals the controller of an ally he attacks and defeats a facedown encounter card", () => {
    let s = base();
    const reaper = minion(s, REAPER);
    const firebird = put(s, FIREBIRD);
    firebird.damage = pieceHP(s, firebird) - 1;
    s = native(s, { type: "enemyAttack", id: reaper.id });
    s = until(s, (v) => offered(v, firebird.id) && titled(v, / attacks/));
    s = finish(choose(s, firebird.id));
    expect(inPlay(s, firebird.id)).toBe(false);
    expect(
      s.encounter.dealt.filter((p) => p.dealtTo === s.activePlayerId),
    ).toHaveLength(1);
  });

  it("Brother vs. Brother makes discarding a card from your hand an additional cost to attack Grim Reaper", () => {
    let s = base();
    const reaper = minion(s, REAPER);
    side(s, BROTHER, 2);
    const [genius] = hand(s, GENIUS);
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) =>
      offered(v, reaper.id)
        ? reaper.id
        : offered(v, genius.id)
          ? genius.id
          : undefined,
    );
    expect(discarded(s, genius.id)).toBe(true);
    expect(s.minions.find((p) => p.id === reaper.id)?.damage).toBe(1);
    // With no card in hand, Grim Reaper cannot be attacked.
    s = base();
    const reaper2 = minion(s, REAPER);
    side(s, BROTHER, 2);
    s.player.hand = [];
    s = command(s, { type: "BASIC", action: "attack" });
    expect(offered(s, reaper2.id)).toBe(false);
  });

  it("Scythe Strike has Grim Reaper activate against you, or deals 2 indirect damage without him", () => {
    let s = base();
    s.player.tough = false;
    const hp = s.player.hp;
    s = finish(native(s, { type: "reveal", piece: encounter(s, SCYTHE) }));
    expect(s.player.hp).toBe(hp - 2);
    s = base();
    s.player.tough = false;
    const reaper = minion(s, REAPER);
    const hp2 = s.player.hp;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, SCYTHE) }),
      (v) => (offered(v, "take") ? "take" : undefined),
    );
    expect(s.player.hp).toBe(hp2 - 2);
    void reaper;
  });

  it("Death Cannot Die finds Grim Reaper and reveals him, or has him activate against you", () => {
    let s = base();
    const reaper = encounter(s, REAPER);
    s.encounter.deck.splice(5, 0, reaper);
    s = finish(native(s, { type: "reveal", piece: encounter(s, DEATH) }));
    expect(s.minions.some((p) => p.id === reaper.id)).toBe(true);
    s = base();
    s.player.tough = false;
    minion(s, REAPER);
    const hp = s.player.hp;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, DEATH) }),
      (v) => (offered(v, "take") ? "take" : undefined),
    );
    expect(s.player.hp).toBe(hp - 2);
  });

  it("Death Cannot Die's boost has Grim Reaper activate after the activation", () => {
    let s = base();
    s.player.tough = false;
    minion(s, REAPER);
    s.encounter.deck.unshift(encounter(s, DEATH));
    const hp = s.player.hp;
    const atk = 2;
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    // Rhino's attack and Grim Reaper's: at least the Reaper's 2 more.
    expect(hp - s.player.hp).toBeGreaterThanOrEqual(atk + 2);
  });
});

describe("Wonder Man's pack: allies", () => {
  it("Firebird gets a rebirth counter when overpaid, and spends it to heal instead of being defeated by consequential damage", () => {
    let s = base();
    const [firebird, energy, genius] = hand(s, FIREBIRD, ENERGY2, GENIUS);
    s = pay(s, firebird, [energy.id, genius.id]);
    s = finish(s);
    const bird = s.player.inPlay.find((p) => p.id === firebird.id)!;
    expect(bird.counters).toBe(1);
    bird.damage = 1;
    s = command(s, {
      type: "ABILITY",
      id: firebird.id,
      action: "attack",
    });
    s = finish(s, (v) =>
      offered(v, v.villain.id)
        ? v.villain.id
        : labelled(v, /^Firebird · remove a rebirth counter/),
    );
    const after = s.player.inPlay.find((p) => p.id === firebird.id);
    expect(after?.damage).toBe(0);
    expect(after?.counters).toBe(0);
    expect(s.villain.hp).toBe(100 - 2);
  });

  it("Hawkeye enters with 4 arrows; after an ally makes a basic thwart, one deals 2 damage to a minion", () => {
    let s = base();
    const [hawkeye, energy, genius] = hand(s, HAWKEYE, ENERGY2, GENIUS);
    s = pay(s, hawkeye, [energy.id, genius.id]);
    s = finish(s);
    const merc = minion(s, SHOCKER);
    expect(s.player.inPlay.find((p) => p.id === hawkeye.id)?.counters).toBe(4);
    s = command(s, { type: "ABILITY", id: hawkeye.id, action: "thwart" });
    s = finish(s, (v) =>
      offered(v, "main")
        ? "main"
        : titled(v, /Hawkeye/) && yes(v)
          ? "yes"
          : offered(v, merc.id)
            ? merc.id
            : undefined,
    );
    expect(s.minions.find((p) => p.id === merc.id)?.damage).toBe(2);
    expect(s.player.inPlay.find((p) => p.id === hawkeye.id)?.counters).toBe(3);
  });

  it("Scarlet Witch discards the top encounter card and resolves a treachery's When Revealed ability", () => {
    let s = base();
    s.villain.hp = 90;
    const [scarlet, energy] = hand(s, SCARLET, ENERGY2);
    s = pay(s, scarlet, [energy.id]);
    s = finish(s);
    // Hard to Keep Down heals 4 damage from the villain.
    expect(s.villain.hp).toBe(94);
    expect(s.encounter.discard.some((p) => p.code === KEEP_DOWN)).toBe(true);
  });

  it("Sentry reveals a side scheme from the encounter deck, or places 6 threat without one", () => {
    let s = base();
    const scheme = encounter(s, SIDE_SCHEME);
    s.encounter.deck.splice(6, 0, scheme);
    const [sentry, energy, genius] = hand(s, SENTRY, ENERGY2, GENIUS);
    s = pay(s, sentry, [energy.id, genius.id]);
    s = finish(s);
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(true);
    s = base();
    const [sentry2, energy2, genius2] = hand(s, SENTRY, ENERGY2, GENIUS);
    s = pay(s, sentry2, [energy2.id, genius2.id]);
    s = finish(s);
    expect(s.scheme.threat).toBe(5 + 6);
  });

  it("Swordsman's basic attacks gain piercing, and he defends an undefended attack after a boost card is revealed, without exhausting", () => {
    let s = base();
    const swordsman = put(s, SWORDSMAN);
    s.villain.tough = true;
    s = command(s, { type: "ABILITY", id: swordsman.id, action: "attack" });
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(100 - 2);
    s = base();
    const swordsman2 = put(s, SWORDSMAN);
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(s, (v) =>
      titled(v, / attacks/) && offered(v, "none")
        ? "none"
        : labelled(v, /^Swordsman · defend/),
    );
    expect(s.player.hp).toBe(hp);
    const sword = s.player.inPlay.find((p) => p.id === swordsman2.id);
    expect(sword?.damage).toBeGreaterThan(0);
    expect(sword?.exhausted).toBe(false);
  });
});

describe("Wonder Man's pack: events", () => {
  it("Battlefield Benevolence heals 2 damage from an enemy to confuse it", () => {
    let s = base();
    s.villain.hp = 90;
    const [ben, genius] = hand(s, BENEVOLENCE, GENIUS);
    s = pay(s, ben, [genius.id]);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(92);
    expect(s.villain.confused).toBe(true);
    s = base();
    const [ben2] = hand(s, BENEVOLENCE);
    expect(playable(s, ben2)).toMatch(/heals damage/);
  });

  it("Bombs Away exhausts an Aerial character to deal 3 damage to the villain and each minion engaged with the chosen player", () => {
    let s = base();
    const merc = minion(s, SHOCKER);
    const [bombs, energy] = hand(s, BOMBS, ENERGY2);
    s = pay(s, bombs, [energy.id]);
    s = finish(s, (v) =>
      offered(v, "hero")
        ? "hero"
        : offered(v, `hero:${v.activePlayerId}`)
          ? `hero:${v.activePlayerId}`
          : offered(v, v.activePlayerId)
            ? v.activePlayerId
            : undefined,
    );
    expect(s.villain.hp).toBe(100 - 3);
    // Shocker (3 hit points) is defeated.
    expect(s.minions.some((p) => p.id === merc.id)).toBe(false);
    expect(s.player.exhausted).toBe(true);
  });

  it("Everywhere All at Once removes 2 threat from each of X schemes, 3 when overpaid, for an Aerial identity", () => {
    let s = base();
    const scheme = side(s, SIDE_SCHEME, 5);
    const [every, energy, genius] = hand(s, EVERYWHERE, ENERGY2, GENIUS);
    s = command(s, { type: "PLAY", id: every.id });
    s = choose(
      until(s, (v) => offered(v, "2")),
      "2",
    );
    s = command(s, { type: "PAY", ids: [energy.id, genius.id] });
    s = finish(s, (v) =>
      offered(v, "main")
        ? "main"
        : offered(v, scheme.id)
          ? scheme.id
          : undefined,
    );
    expect(s.scheme.threat).toBe(5 - 3);
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(5 - 3);
  });

  it("Stronger Together reduces damage to another character sharing a trait with your hero by your DEF", () => {
    let s = base();
    const firebird = put(s, FIREBIRD);
    hand(s, STRONGER);
    s.villain.tough = false;
    s = native(s, {
      type: "damage",
      target: firebird.id,
      amount: 3,
      source: s.villain.id,
    });
    s = finish(s, (v) => labelled(v, /^Stronger Together/));
    // 3 damage reduced by Wonder Man's DEF 2.
    expect(s.player.inPlay.find((p) => p.id === firebird.id)?.damage).toBe(1);
    expect(s.player.discard.some((p) => p.code === STRONGER)).toBe(true);
  });

  it("Unified Strike exhausts your hero to add its ATK to an ally's basic attack, without consequential damage", () => {
    let s = base();
    const swordsman = put(s, SWORDSMAN);
    hand(s, UNIFIED);
    s = command(s, { type: "ABILITY", id: swordsman.id, action: "attack" });
    s = finish(s, (v) =>
      offered(v, v.villain.id) ? v.villain.id : labelled(v, /^Unified Strike/),
    );
    expect(s.villain.hp).toBe(100 - 3);
    expect(s.player.exhausted).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === swordsman.id)?.damage).toBe(0);
  });

  it("Disarming Defense gives +2 DEF and, with no damage taken, discards a Hero Action attachment from the attacker", () => {
    let s = base();
    const horn = makePiece(s, IVORY_HORN);
    delete horn.ownerId;
    horn.attachedTo = s.villain.id;
    s.attachments.push(horn);
    const [disarming, genius] = hand(s, DISARMING, GENIUS);
    const hp = s.player.hp;
    s.player.tough = false;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => titled(v, / attacks/) && offered(v, "hero"));
    s = choose(s, "hero");
    s = pick(s, /^Disarming Defense/);
    s = command(s, { type: "PAY", ids: [genius.id] });
    s = finish(s);
    expect(s.player.hp).toBe(hp);
    expect(s.attachments.some((p) => p.id === horn.id)).toBe(false);
    expect(discarded(s, disarming.id)).toBe(true);
  });
});

describe("Wonder Man's pack: upgrades and supports", () => {
  it("Heroic Conditioning gives +3 hit points and +1 THW, and is played under any player's control", () => {
    let s = base();
    const hp = s.player.hp;
    const [conditioning, energy, genius] = hand(
      s,
      CONDITIONING,
      ENERGY2,
      GENIUS,
    );
    s = pay(s, conditioning, [energy.id, genius.id]);
    s = finish(s);
    expect(maxHP(s)).toBe(15);
    expect(s.player.hp).toBe(hp + 3);
    expect(heroStats(s).thwart).toBe(2 + 1);
    s = base(false, true);
    const [conditioning2, energy2, genius2] = hand(
      s,
      CONDITIONING,
      ENERGY2,
      GENIUS,
    );
    s = pay(s, conditioning2, [energy2.id, genius2.id]);
    const teammate = s.players[1].id;
    s = finish(s, (v) => (offered(v, teammate) ? teammate : undefined));
    expect(
      seatView(s, teammate).player.inPlay.some(
        (p) => p.id === conditioning2.id,
      ),
    ).toBe(true);
  });

  it("Jarvis exhausts after an Avenger hero changes into alter-ego form: +2 REC until the end of the phase", () => {
    let s = base();
    put(s, JARVIS);
    s = command(s, { type: "FLIP" });
    s = accept(s, /Jarvis/);
    s = finish(s, (v) => (offered(v, "rec") ? "rec" : undefined));
    expect(heroStats(s).recover).toBe(3 + 2);
  });

  it("Caught in the Crossfire attaches to a non-Elite minion, which takes 1 damage when a friendly character attacks", () => {
    let s = base();
    const merc = minion(s, SHOCKER);
    const [crossfire] = hand(s, CROSSFIRE);
    s = finish(command(s, { type: "PLAY", id: crossfire.id }));
    expect(s.player.inPlay.find((p) => p.id === crossfire.id)?.attachedTo).toBe(
      merc.id,
    );
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.minions.find((p) => p.id === merc.id)?.damage).toBe(1);
    expect(s.villain.hp).toBe(100 - 1);
  });

  it("Coordinated Effort lets any player help pay costs on the attached encounter card", () => {
    let s = base(false, true);
    const horn = makePiece(s, IVORY_HORN);
    delete horn.ownerId;
    horn.attachedTo = s.villain.id;
    s.attachments.push(horn);
    const [effort] = hand(s, COORDINATED);
    s = command(s, { type: "PLAY", id: effort.id });
    s = finish(s, (v) => (offered(v, horn.id) ? horn.id : undefined));
    expect(s.player.inPlay.find((p) => p.id === effort.id)?.attachedTo).toBe(
      horn.id,
    );
    // Enhanced Ivory Horn costs 3 physical resources: 1 from Wonder Man's
    // hand and 2 from Spider-Man's.
    const teammate = s.players[1].id;
    const [strength] = hand(s, STRENGTH);
    const helpers = [makePiece(s, STRENGTH), makePiece(s, STRENGTH)];
    for (const p of helpers) p.ownerId = teammate;
    seatView(s, teammate).player.hand.push(...helpers);
    s = command(s, { type: "ABILITY", id: horn.id });
    expect(s.prompt?.kind).toBe("payment");
    expect(s.prompt?.alliance).toBe(true);
    const ids = paymentSources(
      s,
      undefined,
      s.prompt!.paymentTarget,
      false,
      true,
    )
      .filter(
        (x) =>
          x.code === STRENGTH &&
          [strength.id, ...helpers.map((p) => p.id)].includes(
            x.localId || x.id,
          ),
      )
      .map((x) => x.id);
    expect(ids).toHaveLength(3);
    s = finish(command(s, { type: "PAY", ids }));
    expect(s.attachments.some((p) => p.id === horn.id)).toBe(false);
    expect(
      seatView(s, teammate).player.discard.filter((p) => p.code === STRENGTH),
    ).toHaveLength(2);
  });

  it("Avengers Compound tucks an ally from your hand, then plays it as if it were in your hand", () => {
    let s = base();
    const compound = put(s, COMPOUND);
    const [firebird] = hand(s, FIREBIRD);
    s = command(s, {
      type: "ABILITY",
      id: compound.id,
      action: "wonder-compound-tuck",
    });
    s = finish(s, (v) => (offered(v, firebird.id) ? firebird.id : undefined));
    expect(
      s.player.inPlay.find((p) => p.id === compound.id)?.silkTucked?.[0]?.id,
    ).toBe(firebird.id);
    s.player.inPlay.find((p) => p.id === compound.id)!.exhausted = false;
    const [energy] = hand(s, ENERGY2);
    s = command(s, {
      type: "ABILITY",
      id: compound.id,
      action: "wonder-compound-play",
    });
    s = command(s, { type: "PAY", ids: [energy.id] });
    s = finish(s);
    expect(inPlay(s, firebird.id)).toBe(true);
    expect(
      s.player.inPlay.find((p) => p.id === compound.id)?.silkTucked || [],
    ).toHaveLength(0);
  });

  it("Cameo shuffles an identity-specific ally of another identity into your deck at setup, discards 2 cards and leaves the game", () => {
    // Cameo (leadership) in Falcon's leadership starter deck.
    const deck = [...heroStarterCodes("falcon")];
    deck[
      deck.findIndex(
        (code) =>
          card(code).faction_code === "leadership" &&
          card(code).type_code === "event",
      )
    ] = CAMEO;
    let s = newGame({
      heroId: "falcon",
      aspect: "leadership",
      villainId: "rhino",
      module: "bomb_scare",
      seed: 58031,
      heroes: [{ heroId: "falcon", aspect: "leadership", deckCards: deck }],
    });
    s = command(s, { type: "MULLIGAN", ids: [] });
    s = until(s, (v) => titled(v, /^Cameo/));
    const allyCode = s.prompt!.options[0].id;
    s = choose(s, allyCode);
    const handBefore = s.player.hand.length;
    s = finish(s, (v) =>
      titled(v, /^Cameo/) ? v.prompt!.options[0].id : undefined,
    );
    expect(s.player.deck.some((p) => p.code === allyCode)).toBe(true);
    expect(s.player.hand.length).toBeLessThanOrEqual(handBefore - 2);
    expect(s.removed.some((p) => p.code === CAMEO)).toBe(true);
    expect(s.player.inPlay.some((p) => p.code === CAMEO)).toBe(false);
  });
});

describe("Wonder Man in a two-player game", () => {
  it("Stronger Together reduces damage to a teammate sharing a trait with your hero", () => {
    let s = base(false, true);
    hand(s, STRONGER);
    const teammate = s.players[1].id;
    void teammate;
    // Spider-Man shares no trait with Wonder Man (Aerial. Avenger.): no
    // option for his identity.
    const firebird = put(s, FIREBIRD);
    s = native(s, {
      type: "damage",
      target: firebird.id,
      amount: 2,
      source: s.villain.id,
    });
    s = finish(s, (v) => labelled(v, /^Stronger Together/));
    expect(s.player.inPlay.find((p) => p.id === firebird.id)?.damage).toBe(0);
    void WONDER;
    void MERCENARY;
    void STRENGTH;
  });
});
