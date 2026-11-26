import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { handSize, heroStats, maxHP } from "../src/game/cards.js";
import { makePiece, newGame } from "../src/game/engine.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { statusCards } from "../src/game/keywords.js";
import {
  rorsCampaignAcceleration,
  rorsCampaignOutcome,
  type RorsCampaignSetup,
} from "../src/game/rors-campaign.js";
import { seatView } from "../src/game/team.js";
import {
  command,
  choose,
  finish,
  hand,
  minion,
  native,
  pay as payWith,
  side,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const STIMS = "04155";
const SCANNER = "04156";
const TELEPORTER = "04157";
const CANNON = "04158";
const THWART_UP = "04159a";
const THWART_UP_B = "04159b";
const ATTACK_UP = "04160a";
const ATTACK_UP_B = "04160b";
const DEFENSE_UP = "04161a";
const DEFENSE_UP_B = "04161b";
const RECOVERY_UP = "04162a";
const RECOVERY_UP_B = "04162b";
const ZOLA = "04163";
const MEDICAL = "04164";
const MARTIAL = "04165";
const PROPAGANDA = "04166";
const MOON_KNIGHT = "04097";
const LASER_RIFLE = "04072";
const KEEP_DOWN = "01104";
const ENERGY = "01088";
const MENTAL = "01089";
const PHYSICAL = "01090";
const WILD = "01044";

const setup = (
  seat: Partial<RorsCampaignSetup["seats"][number]> = {},
  extra: Partial<RorsCampaignSetup> = {},
): RorsCampaignSetup => ({
  campaign: "rors",
  expert: false,
  seats: [{ cards: [], obligations: [], ...seat }],
  experimental: [],
  mainSchemeThreat: 0,
  dealEncounter: [],
  ...extra,
});
function game(
  campaign: RorsCampaignSetup,
  villainId = "absorbing_man",
  heroId = "spider_man",
) {
  return newGame({
    heroId,
    aspect: "justice",
    villainId,
    seed: 4155,
    pacing: "expert",
    campaign,
  });
}
/** A started game: hands confirmed, hero form, a quiet encounter deck. */
function started(
  campaign: RorsCampaignSetup,
  alter = false,
  villainId = "rhino",
) {
  let s = game(campaign, villainId);
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  // A wounded villain: Hard to Keep Down heals him instead of surging.
  s.villain.maxHp = 100;
  s.villain.hp = 60;
  s.scheme.threat = 3;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const inPlay = (s: GameState, code: string) =>
  s.player.inPlay.find((p) => p.code === code);
const everywhere = (s: GameState) => [
  ...s.player.deck,
  ...s.player.hand,
  ...s.player.inPlay,
];
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action } as never);
const resource = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  p.ownerId = s.activePlayerId;
  s.player.hand.push(p);
  return p;
};
const pay = (s: GameState, ...cards: Piece[]) =>
  command(s, { type: "PAY", ids: cards.map((p) => p.id) } as never);

describe("The Rise of Red Skull campaign cards", () => {
  it("registers all sixteen campaign faces", () => {
    const faces = raw.filter((c: { set_code?: string }) =>
      ["hydra_camp", "expcamp"].includes(c.set_code || ""),
    );
    expect(faces).toHaveLength(16);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
  });

  it("setup: Setup cards begin in play, other campaign cards join the deck", () => {
    const s = game(
      setup({ cards: [SCANNER, DEFENSE_UP, MOON_KNIGHT], obligations: [ZOLA] }),
    );
    expect(s.player.inPlay.map((p) => p.code)).toEqual(
      expect.arrayContaining([SCANNER, DEFENSE_UP]),
    );
    const codes = everywhere(s).map((p) => p.code);
    expect(codes.filter((c) => c === MOON_KNIGHT)).toHaveLength(1);
    expect(codes.filter((c) => c === ZOLA)).toHaveLength(1);
    expect(s.player.deck.map((p) => p.code)).not.toContain(SCANNER);
    // Spider-Man's 10 hit points and the Basic Defense Upgrade's 3.
    expect(maxHP(s)).toBe(13);
    expect(s.player.hp).toBe(13);
    expect(s.rorsCampaign?.expert).toBe(false);
    expect(s.rorsCampaign?.removed).toEqual([]);
    expect(s.rorsCampaign?.setup?.seats[0].cards).toEqual([
      SCANNER,
      DEFENSE_UP,
      MOON_KNIGHT,
    ]);
  });

  it("expert setup: the recorded hit points, Experimental Weapons and Red Skull's threat", () => {
    const s = game(
      setup(
        { cards: [THWART_UP], hp: 7 },
        { expert: true, experimental: [LASER_RIFLE], mainSchemeThreat: 4 },
      ),
      "red_skull",
    );
    expect(maxHP(s)).toBe(12);
    expect(s.player.hp).toBe(7);
    expect(s.encounter.deck.map((p) => p.code)).toContain(LASER_RIFLE);
    const fresh = game(setup(), "red_skull");
    expect(s.scheme.threat).toBe(fresh.scheme.threat + 4);
  });

  it("expert Red Skull: a player recorded as engaged is dealt an encounter card", () => {
    const plain = game(setup({}, { expert: true }), "red_skull");
    const dealt = game(
      setup({}, { expert: true, dealEncounter: [0] }),
      "red_skull",
    );
    expect(dealt.encounter.dealt.length).toBe(plain.encounter.dealt.length + 1);
  });

  it("an expert obligation drawn from the deck enters play and no card replaces it", () => {
    let s = started(setup({ obligations: [MEDICAL] }));
    const obligation = everywhere(s).find((p) => p.code === MEDICAL)!;
    s.player.inPlay = s.player.inPlay.filter((p) => p.id !== obligation.id);
    s.player.deck = s.player.deck.filter((p) => p.id !== obligation.id);
    s.player.deck.unshift(obligation);
    const before = s.player.hand.length;
    s = finish(native(s, { type: "draw", amount: 2 }));
    expect(inPlay(s, MEDICAL)).toBeDefined();
    expect(s.player.hand.length).toBe(before + 1);
  });

  it("Condition upgrades and Anti-Hero Propaganda change the hero's stats", () => {
    const s = started(setup({ cards: [THWART_UP, ATTACK_UP, RECOVERY_UP] }));
    const base = started(setup());
    const up = heroStats(s);
    const plain = heroStats(base);
    expect(up.thwart).toBe(plain.thwart + 1);
    expect(up.attack).toBe(plain.attack + 1);
    expect(up.recover).toBe(plain.recover + 1);
    expect(maxHP(s)).toBe(maxHP(base) + 2 + 1 + 4);
    const propaganda = makePiece(s, PROPAGANDA);
    s.player.inPlay.push(propaganda);
    const down = heroStats(s);
    expect([down.thwart, down.attack, down.defense]).toEqual([
      plain.thwart,
      plain.attack,
      plain.defense - 1,
    ]);
  });

  it("Martial Law reduces the hand size; Zola's Algorithm is an acceleration icon", () => {
    const s = started(setup());
    const size = handSize(s);
    s.player.inPlay.push(makePiece(s, MARTIAL));
    expect(handSize(s)).toBe(size - 1);
    expect(rorsCampaignAcceleration(s)).toBe(0);
    s.player.inPlay.push(makePiece(s, ZOLA));
    expect(rorsCampaignAcceleration(s)).toBe(1);
  });
});

const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const yes = (s: GameState) => choose(s, "yes");
/** A campaign card in this seat's play area. */
const campaignCard = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  p.ownerId = s.activePlayerId;
  s.player.inPlay.push(p);
  return p;
};

describe("The Rise of Red Skull Tech upgrades", () => {
  it("Adrenal Stims readies the hero and heals 5, leaving the campaign log", () => {
    let s = started(setup({ cards: [STIMS] }));
    const stims = inPlay(s, STIMS)!;
    s.player.hp = 3;
    s.player.exhausted = true;
    s = finish(ability(s, stims.id, "rors-tech"));
    expect(s.player.hp).toBe(8);
    expect(s.player.exhausted).toBe(false);
    expect(inPlay(s, STIMS)).toBeUndefined();
    expect(s.player.discard.map((p) => p.code)).toContain(STIMS);
    expect(s.rorsCampaign?.removed).toEqual([
      { playerId: s.activePlayerId, code: STIMS },
    ]);
  });

  it("Tactical Scanner draws 5 cards", () => {
    let s = started(setup({ cards: [SCANNER] }));
    const before = s.player.hand.length;
    s = finish(ability(s, inPlay(s, SCANNER)!.id, "rors-tech"));
    expect(s.player.hand.length).toBe(before + 5);
  });

  it("Emergency Teleporter puts an ally from the discard pile into play with a tough status card", () => {
    let s = started(setup({ cards: [TELEPORTER] }));
    const ally = makePiece(s, "01002");
    s.player.discard.push(ally);
    s = ability(s, inPlay(s, TELEPORTER)!.id, "rors-tech");
    s = finish(choose(s, ally.id));
    const entered = s.player.inPlay.find((p) => p.id === ally.id)!;
    expect(entered).toBeDefined();
    expect(statusCards(entered, "tough")).toBeGreaterThan(0);
  });

  it("Laser Cannon deals 5 damage to the villain and each enemy engaged with you", () => {
    let s = started(setup({ cards: [CANNON] }));
    const m = minion(s, "01103");
    s = finish(ability(s, inPlay(s, CANNON)!.id, "rors-tech"));
    expect(s.villain.hp).toBe(55);
    expect(s.minions.find((x) => x.id === m.id)).toBeUndefined();
  });

  it("Tech upgrades are Hero Actions", () => {
    const s = started(setup({ cards: [SCANNER] }), true);
    expect(() => ability(s, inPlay(s, SCANNER)!.id, "rors-tech")).toThrow();
  });
});

describe("The Rise of Red Skull expert campaign obligations", () => {
  it("Zola's Algorithm: exhaust your alter-ego and spend a mental resource to discard it", () => {
    let s = started(setup(), true);
    const zola = campaignCard(s, ZOLA);
    const r = resource(s, MENTAL);
    s = ability(s, zola.id, "rors-obligation");
    s = finish(payWith(s, [r]));
    expect(s.player.exhausted).toBe(true);
    expect(inPlay(s, ZOLA)).toBeUndefined();
    expect(s.encounter.discard.map((p) => p.code)).toContain(ZOLA);
  });

  it("Medical Emergency: discard the top 5 cards and spend a physical resource", () => {
    let s = started(setup(), true);
    const medical = campaignCard(s, MEDICAL);
    const r = resource(s, PHYSICAL);
    const deck = s.player.deck.length;
    s = ability(s, medical.id, "rors-obligation");
    s = finish(payWith(s, [r]));
    expect(s.player.deck.length).toBe(deck - 5);
    expect(s.encounter.discard.map((p) => p.code)).toContain(MEDICAL);
  });

  it("Medical Emergency deals 1 damage at the end of the turn in hero form", () => {
    let s = started(setup());
    campaignCard(s, MEDICAL);
    const hp = s.player.hp;
    // The damage resolves as the turn ends, before the villain attacks.
    s = command(s, { type: "END_TURN" });
    expect(s.player.hp).toBe(hp - 1);
    const alter = started(setup(), true);
    campaignCard(alter, MEDICAL);
    const alterHP = alter.player.hp;
    const after = command(alter, { type: "END_TURN" });
    expect(after.player.hp).toBe(alterHP);
  });

  it("Martial Law: deal yourself an encounter card and spend an energy resource", () => {
    let s = started(setup(), true);
    const law = campaignCard(s, MARTIAL);
    const r = resource(s, ENERGY);
    const dealt = s.encounter.dealt.length;
    s = ability(s, law.id, "rors-obligation");
    s = finish(payWith(s, [r]));
    expect(s.encounter.dealt.length).toBe(dealt + 1);
    expect(inPlay(s, MARTIAL)).toBeUndefined();
  });

  it("Anti-Hero Propaganda: take 2 damage and spend a wild resource", () => {
    let s = started(setup(), true);
    const propaganda = campaignCard(s, PROPAGANDA);
    const r = resource(s, WILD);
    const hp = s.player.hp;
    s = ability(s, propaganda.id, "rors-obligation");
    s = finish(payWith(s, [r]));
    expect(s.player.hp).toBe(hp - 2);
    expect(inPlay(s, PROPAGANDA)).toBeUndefined();
  });

  it("only an alter-ego can use the obligations' actions", () => {
    const s = started(setup());
    const zola = campaignCard(s, ZOLA);
    resource(s, MENTAL);
    expect(() => ability(s, zola.id, "rors-obligation")).toThrow();
  });

  it("revealed from the encounter deck, an obligation enters the player's play area", () => {
    let s = started(setup());
    const zola = makePiece(s, ZOLA);
    s.encounter.deck.unshift(zola);
    s = finish(native(s, { type: "revealNext", actorId: s.activePlayerId }));
    expect(s.player.inPlay.some((p) => p.id === zola.id)).toBe(true);
  });
});

describe("The Rise of Red Skull Improved Condition upgrades", () => {
  it("Improved Thwart Upgrade draws a card after you defeat a side scheme", () => {
    let s = started(setup({ cards: [THWART_UP_B] }));
    const scheme = side(s, "01107", 1);
    const before = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s, (v) => (offered(v, "yes") ? "yes" : undefined));
    expect(s.player.hand.length).toBe(before + 1);
    expect(inPlay(s, THWART_UP_B)!.exhausted).toBe(true);
  });

  it("Improved Attack Upgrade draws a card after you defeat a minion", () => {
    let s = started(setup({ cards: [ATTACK_UP_B] }));
    const m = minion(s, "01103");
    const before = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(s, m.id);
    s = finish(s, (v) => (offered(v, "yes") ? "yes" : undefined));
    expect(s.player.hand.length).toBe(before + 1);
    expect(inPlay(s, ATTACK_UP_B)!.exhausted).toBe(true);
  });

  it("Improved Defense Upgrade draws a card after you defend", () => {
    let s = started(setup({ cards: [DEFENSE_UP_B] }));
    const before = s.player.hand.length;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(
      s,
      (v) =>
        (offered(v, "yes") ? "yes" : undefined) ??
        v.prompt?.options.find((o) => /defend/i.test(o.label) && o.id !== "no")
          ?.id ??
        (offered(v, "hero") ? "hero" : undefined),
    );
    expect(s.player.hand.length).toBeGreaterThanOrEqual(before + 1);
    expect(inPlay(s, DEFENSE_UP_B)!.exhausted).toBe(true);
  });

  it("Improved Recovery Upgrade draws a card after you use your REC", () => {
    let s = started(setup({ cards: [RECOVERY_UP_B] }), true);
    s.player.hp = 5;
    const before = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "recover" });
    s = finish(s, (v) => (offered(v, "yes") ? "yes" : undefined));
    expect(s.player.hand.length).toBe(before + 1);
    expect(inPlay(s, RECOVERY_UP_B)!.exhausted).toBe(true);
  });
});

describe("The Rise of Red Skull victory facts", () => {
  it("records the Experimental attachments that entered Crossbones's game", () => {
    const s = game(setup(), "crossbones");
    // Attack on Mount Athena's setup puts the first one into play.
    const entered = rorsCampaignOutcome(s).experimental;
    expect(entered).toHaveLength(4 - s.crossbones!.weaponDeck.length);
    const weapon = s.crossbones!.weaponDeck.shift()!;
    expect(rorsCampaignOutcome(s).experimental).toEqual(
      expect.arrayContaining([...entered, weapon.code]),
    );
    expect(rorsCampaignOutcome(s).experimental).toHaveLength(
      entered.length + 1,
    );
  });

  it("records delay counters, rescued allies, engagement, Hydra Prison, hit points and removed cards", () => {
    const s = game(setup(), "absorbing_man");
    s.absorbingMan!.delay = 3;
    const ally = makePiece(s, MOON_KNIGHT);
    ally.ownerId = s.activePlayerId;
    s.player.hand.push(ally);
    const prison = makePiece(s, "04122");
    const captive = makePiece(s, "01002");
    captive.ownerId = s.activePlayerId;
    prison.captured = [captive];
    s.sideSchemes.push(prison);
    minion(s, "01103");
    s.player.hp = 6;
    s.rorsCampaign!.removed.push({ playerId: s.activePlayerId, code: SCANNER });
    const outcome = rorsCampaignOutcome(s);
    expect(outcome.delay).toBe(3);
    expect(outcome.rescued).toEqual([[MOON_KNIGHT]]);
    expect(outcome.engaged).toEqual([true]);
    expect(outcome.prisonInPlay).toBe(true);
    expect(outcome.prisoners).toEqual([{ code: "01002", seat: 0 }]);
    expect(outcome.remainingHP).toEqual([6]);
    expect(outcome.defeated).toEqual([false]);
    expect(outcome.removed).toEqual([[SCANNER]]);
    expect(seatView(s, s.activePlayerId).heroId).toBe("spider_man");
  });
});
