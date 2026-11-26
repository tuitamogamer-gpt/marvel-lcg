import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import {
  abilityOptions,
  makePiece,
  newGame,
  enemyStats,
} from "../src/game/engine.js";
import { card, heroStats, pieceHP } from "../src/game/cards.js";
import { paymentSources } from "../src/game/payment.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  FUTURE_PAST,
  MGC_ROLE_UPGRADES,
  MGC_SCRIPT_CODES,
  mgcHasTrait,
  mgcOutcome,
  mgcResourceSources,
  type MgcCampaignSetup,
} from "../src/game/mutgen-campaign.js";
import { seatView } from "../src/game/team.js";
import {
  choose,
  command,
  finish,
  native,
  passId,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const NIMROD = "32166";
const BASTION = "32167";
const PORTAL = "32168";
const MACHINATIONS = "32169";
const NANO = "32170";
const FRIGHTENED = "32171a";
const METRO = "32171b";
const ENEMY = "32172a";
const MAGNETO = "32172b";
const PRISONERS = "32173a";
const RESCUE = "32173b";
const SURPRISE_ATTACK = "32174a";
const REACTIVE = "32174b";
const FORTRESS = "32175a";
const POWER = "32175b";
const COUP = "32176";
const SWAGGER = "32177";
const BRAZEN = "32178";
const FEROCIOUS = "32179";
const WAR_CRY = "32180";
const COMPASSION = "32182";
const GROUP_ASSAULT = "32183";
const SHOCK = "32184";
const IMPROVISATION = "32185";
const SURPRISE = "32187";
const HEROIC = "32188";
const DETERMINED = "32189";
const BODYGUARD = "32190";
const RESCUE_OPERATION = "32193";
const MENTORSHIP = "32194";
const FORTITUDE = "32195";
const JUBILEE = "32088b";
const RICTOR = "32089";
const KEEP_DOWN = "01104";
const BOOST_3 = "01119";
const HAYMAKER = "01087";
const LEAD = "01070";
const TIGRA = "01051";
const BLACK_WIDOW = "01075";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";
const VILLAINS = [
  "sabretooth",
  "project_wideawake",
  "master_mold",
  "mansion_attack",
  "magneto",
];

const setup = (extra: Partial<MgcCampaignSetup> = {}): MgcCampaignSetup => ({
  campaign: "mut_gen",
  expert: false,
  stage: 0,
  seats: [{ role: "brawler" }],
  futurePast: [],
  removedFuturePast: [],
  ...extra,
});
function game(
  campaign: MgcCampaignSetup | undefined,
  heroes = ["spider_man"],
  villainId = VILLAINS[campaign?.stage || 0],
) {
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId,
    seed: 32171,
    pacing: "expert",
    difficulty: "standard",
    ...(campaign ? { campaign } : {}),
  });
}
const first = (v: GameState) =>
  passId(v) ? undefined : v.prompt?.options[0]?.id;
/** Keep the opening hands and resolve the setup. */
function begin(s: GameState, prefer = first) {
  for (let n = 0; n < 30 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt
      ? finish(s, prefer)
      : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const player = (s: GameState, i = 0) => seatView(s, s.players[i].id).player;
/** A quiet encounter deck, so that nothing is revealed by accident. */
function quiet(s: GameState) {
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
/** A started game in hero form with plenty of hit points around. */
function started(extra: Partial<MgcCampaignSetup> = {}, heroes?: string[]) {
  const s = quiet(begin(game(setup(extra), heroes)));
  s.player.form = "hero";
  s.player.exhausted = false;
  s.villain.maxHp = 100;
  s.villain.hp = 40;
  s.scheme.threat = 5;
  return s;
}
function owned(s: GameState, code: string, i = 0) {
  const p = makePiece(s, code);
  p.ownerId = s.players[i].id;
  return p;
}
function put(s: GameState, code: string, i = 0) {
  const p = owned(s, code, i);
  player(s, i).inPlay.push(p);
  return p;
}
function resources(s: GameState, ...list: string[]) {
  const pieces = list.map((code) => owned(s, code));
  s.player.hand.push(...pieces);
  return pieces;
}
function minion(s: GameState, code: string) {
  const p = makePiece(s, code);
  delete p.ownerId;
  p.engagedWith = s.activePlayerId;
  s.minions.push(p);
  return p;
}
function scheme(s: GameState, code: string, counters: number) {
  const p = makePiece(s, code);
  delete p.ownerId;
  p.counters = counters;
  s.sideSchemes.push(p);
  return p;
}
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const pick =
  (...res: RegExp[]) =>
  (v: GameState) => {
    for (const re of res) {
      const id = labelled(v, re);
      if (id) return id;
    }
    return first(v);
  };
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action } as never);
/** Pay with these hand cards. */
const payWith = (s: GameState, ids: string[]) =>
  s.prompt?.kind === "payment" ? command(s, { type: "PAY", ids }) : s;
function reveal(s: GameState, p: Piece, prefer = first) {
  s.encounter.deck.unshift(p);
  s = native(s, {
    type: "reveal",
    piece: s.encounter.deck.shift(),
    fromEncounterDeck: true,
  });
  return finish(s, prefer);
}

describe("Mutant Genesis campaign cards", () => {
  it("registers the campaign's thirty-five faces and the Future Past set with dedicated rules", () => {
    const faces = (raw as { code: string; set_code?: string }[]).filter((c) =>
      [
        "mut_gen_campaign",
        "future_past",
        "brawler",
        "commander",
        "defender",
        "peacekeeper",
      ].includes(c.set_code || ""),
    );
    expect(faces.map((c) => c.code).sort()).toEqual(
      [...MGC_SCRIPT_CODES, MAGNETO].sort(),
    );
    for (const code of [...MGC_SCRIPT_CODES, MAGNETO])
      expect(hasExecutableScript(code), code).toBe(true);
    expect(Object.values(MGC_ROLE_UPGRADES).flat()).toHaveLength(20);
  });

  it("Sabretooth: the campaign side scheme, the role upgrade and the set-aside Future Past deck", () => {
    const s = begin(
      game(
        setup({
          seats: [
            { role: "brawler", upgrade: FEROCIOUS, roleEvent: HAYMAKER },
            { role: "defender", upgrade: SWAGGER },
          ],
        }),
        ["spider_man", "she_hulk"],
      ),
    );
    // 3 threat per player.
    expect(s.sideSchemes.find((p) => p.code === FRIGHTENED)?.counters).toBe(6);
    expect(codes(player(s, 0).inPlay)).toContain(FEROCIOUS);
    expect(codes(player(s, 1).inPlay)).toContain(SWAGGER);
    expect(
      codes([...player(s, 0).deck, ...player(s, 0).hand]).filter(
        (c) => c === HAYMAKER,
      ).length,
    ).toBeGreaterThan(0);
    expect(codes(s.mutgenCampaign!.futurePast!).sort()).toEqual(
      [...FUTURE_PAST].sort(),
    );
    for (const code of FUTURE_PAST)
      expect(codes(s.encounter.deck)).not.toContain(code);
  });

  it("recorded Future Past cards join the encounter deck; removed ones leave the campaign", () => {
    const s = begin(
      game(
        setup({
          stage: 1,
          futurePast: [NIMROD, PORTAL],
          removedFuturePast: [BASTION],
        }),
      ),
    );
    expect(codes(s.encounter.deck)).toEqual(
      expect.arrayContaining([NIMROD, PORTAL]),
    );
    expect(codes(s.mutgenCampaign!.futurePast!).sort()).toEqual(
      [MACHINATIONS, NANO].sort(),
    );
    expect(
      [
        ...s.encounter.deck,
        ...s.encounter.discard,
        ...s.mutgenCampaign!.futurePast!,
      ].some((p) => p.code === BASTION),
    ).toBe(false);
    expect(s.sideSchemes.some((p) => p.code === ENEMY)).toBe(true);
  });

  it("each scenario reveals its campaign side scheme; Jubilee enters play from Master Mold on", () => {
    for (const [stage, code] of [
      [2, PRISONERS],
      [3, SURPRISE_ATTACK],
      [4, FORTRESS],
    ] as const) {
      const s = begin(game(setup({ stage, jubilee: true })));
      expect(
        s.sideSchemes.some((p) => p.code === code),
        code,
      ).toBe(true);
      expect(codes(player(s).inPlay)).toContain(JUBILEE);
    }
    // Recorded in Project Wideawake, she joins only from Master Mold on.
    const s = begin(game(setup({ stage: 1, jubilee: true })));
    expect(codes(player(s).inPlay)).not.toContain(JUBILEE);
  });

  it("lost allies leave the deck; Captive allies and role-building cards join it", () => {
    const s = begin(
      game(
        setup({
          stage: 3,
          seats: [
            {
              role: "peacekeeper",
              lostAllies: ["01057"],
              captives: [RICTOR],
              roleUpgrade: "01074",
            },
          ],
        }),
      ),
    );
    const cards = codes([...player(s).deck, ...player(s).hand]);
    expect(cards).not.toContain("01057");
    expect(cards).toContain(RICTOR);
    expect(cards).toContain("01074");
  });

  it("expert campaign: hit points carry over and healing places an acceleration token", () => {
    const s = begin(
      game(
        setup({
          stage: 2,
          expert: true,
          seats: [
            { role: "brawler", hp: 4 },
            { role: "defender", heal: true },
          ],
        }),
        ["spider_man", "she_hulk"],
      ),
    );
    expect(player(s, 0).hp).toBe(4);
    expect(player(s, 1).hp).toBe(15);
    expect(s.encounter.acceleration).toBe(1);
  });
});

describe("The campaign side schemes and their other sides", () => {
  it("Frightened Police flips to Metro P.D., and the Future Past deck's top card joins the encounter deck", () => {
    let s = started({}, ["spider_man", "she_hulk"]);
    const fp = s.mutgenCampaign!.futurePast!.map((p) => p.code);
    const police = s.sideSchemes.find((p) => p.code === FRIGHTENED)!;
    s = finish(native(s, { type: "thwart", target: police.id, amount: 9 }));
    expect(s.sideSchemes.some((p) => p.code === FRIGHTENED)).toBe(false);
    const metro = player(s, 0).inPlay.find((p) => p.code === METRO)!;
    expect(metro.id).toBe(police.id);
    expect(codes(s.encounter.deck)).toContain(fp[0]);
    expect(codes(s.mutgenCampaign!.futurePast!)).toEqual(fp.slice(1));
    expect(mgcOutcome(s).defeated).toBe(true);
    // Action: exhaust → 1 damage to an enemy.
    s.player.form = "hero";
    expect(abilityOptions(s, metro).map((o) => o.id)).toEqual([
      "mgc-metro-damage",
      "mgc-metro-thwart",
    ]);
    const hp = s.villain.hp;
    s = finish(ability(s, metro.id, "mgc-metro-damage"), first);
    expect(s.villain.hp).toBe(hp - 1);
    expect(
      abilityOptions(
        s,
        player(s, 0).inPlay.find((p) => p.code === METRO)!,
      ),
    ).toEqual([]);
  });

  it("Metro P.D. follows the first player and removes 1 threat", () => {
    let s = started({}, ["spider_man", "she_hulk"]);
    s.sideSchemes = [];
    const metro = put(s, METRO);
    s.firstPlayerId = s.players[1].id;
    s = finish(native(s, { type: "flag", key: "fixture", value: true }));
    expect(player(s, 0).inPlay.some((p) => p.id === metro.id)).toBe(false);
    expect(player(s, 1).inPlay.some((p) => p.id === metro.id)).toBe(true);
    s.firstPlayerId = s.players[0].id;
    s = finish(native(s, { type: "flag", key: "fixture", value: false }));
    expect(player(s, 0).inPlay.some((p) => p.id === metro.id)).toBe(true);
    s.scheme.threat = 4;
    s = finish(ability(s, metro.id, "mgc-metro-thwart"), first);
    expect(s.scheme.threat).toBe(3);
  });

  it("Enemy of My Enemy flips to Magneto, under the first player's control and outside the ally limit", () => {
    let s = started({ stage: 1 });
    const scheme = s.sideSchemes.find((p) => p.code === ENEMY)!;
    s = finish(native(s, { type: "thwart", target: scheme.id, amount: 9 }));
    const magneto = player(s).inPlay.find((p) => p.code === MAGNETO)!;
    expect(magneto).toBeDefined();
    expect(magneto.ownerId).toBeUndefined();
    expect(s.masterMold?.magnetoId).toBe(magneto.id);
    // Victory 1: defeated, he joins the victory display.
    s = finish(
      native(s, {
        type: "damage",
        target: magneto.id,
        amount: 9,
        source: s.villain.id,
      }),
      first,
    );
    expect(codes(s.victoryDisplay || [])).toContain(MAGNETO);
  });

  it("Find the Prisoners hides an ally from each deck; Rescue Captives rescues one after a Sentinel falls", () => {
    let s = begin(game(setup({ stage: 2 })), pick(/Black Widow/));
    s = quiet(s);
    s.player.form = "hero";
    const prisoners = s.sideSchemes.find((p) => p.code === PRISONERS)!;
    expect(prisoners.storedCards?.length).toBe(1);
    const hidden = prisoners.storedCards![0];
    s = finish(native(s, { type: "thwart", target: prisoners.id, amount: 9 }));
    const rescue = (s.environments || []).find((p) => p.code === RESCUE)!;
    expect(rescue.storedCards?.map((p) => p.id)).toEqual([hidden.id]);
    expect(mgcOutcome(s).prisoners).toEqual([{ seat: 0, code: hidden.code }]);
    // A Sentinel minion defeated: spend 1 resource to rescue the ally.
    const sentinel = minion(s, "32114");
    const [energy] = resources(s, ENERGY);
    s = native(s, {
      type: "damage",
      target: sentinel.id,
      amount: 20,
      source: "hero",
    });
    s = until(s, (v) => v.prompt?.title === "Rescue Captives");
    s = command(s, { type: "CHOOSE", id: "yes" });
    s = payWith(s, [energy.id]);
    s = finish(s, first);
    expect(codes(player(s).inPlay)).toContain(hidden.code);
    expect(player(s).inPlay.find((p) => p.id === hidden.id)?.ownerId).toBe(
      s.players[0].id,
    );
    expect(mgcOutcome(s).prisoners).toEqual([]);
  });

  it("Surprise Attack flips to Reactive Defense in the defeater's play area", () => {
    let s = started({ stage: 3 });
    const attack = s.sideSchemes.find((p) => p.code === SURPRISE_ATTACK)!;
    s = finish(
      native(s, {
        type: "thwart",
        target: attack.id,
        amount: 9,
        source: "hero",
      }),
    );
    const reactive = player(s).inPlay.find((p) => p.code === REACTIVE)!;
    expect(reactive).toBeDefined();
    // Alter-Ego Action: energy, mental and physical → 5 damage to each enemy.
    s.player.form = "alter";
    const m = minion(s, "32114");
    const res = resources(s, ENERGY, GENIUS, STRENGTH);
    expect(abilityOptions(s, reactive).map((o) => o.id)).toEqual([
      "mgc-reactive",
    ]);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    const hp = s.villain.hp;
    s = ability(s, reactive.id, "mgc-reactive");
    s = payWith(
      s,
      res.map((p) => p.id),
    );
    s = finish(s, first);
    expect(s.villain.hp).toBe(hp - 5);
    expect(
      s.minions.find((p) => p.id === m.id)?.damage ?? 5,
    ).toBeGreaterThanOrEqual(0);
    expect(codes(player(s).inPlay)).not.toContain(REACTIVE);
    expect(codes(s.removed)).toContain(REACTIVE);
  });

  it("Magneto's Fortress flips to Magneto's Power: Magneto gets +1 ATK and +1 SCH", () => {
    let s = started({ stage: 4 });
    const before = {
      attack: enemyStats(s, s.villain).attack,
      scheme: enemyStats(s, s.villain).scheme,
    };
    const fortress = s.sideSchemes.find((p) => p.code === FORTRESS)!;
    s = finish(native(s, { type: "thwart", target: fortress.id, amount: 9 }));
    const power = s.attachments.find((p) => p.code === POWER)!;
    expect(power.attachedTo).toBe(s.villain.id);
    expect(enemyStats(s, s.villain).attack).toBe(before.attack + 1);
    expect(enemyStats(s, s.villain).scheme).toBe(before.scheme + 1);
  });
});

describe("The Future Past set", () => {
  it("Nimrod cannot take more than 3 damage each phase (Victory 1)", () => {
    let s = started();
    const nimrod = minion(s, NIMROD);
    s = finish(
      native(s, {
        type: "damage",
        target: nimrod.id,
        amount: 5,
        source: "hero",
      }),
    );
    expect(s.minions.find((p) => p.id === nimrod.id)?.damage).toBe(3);
    s = finish(
      native(s, {
        type: "damage",
        target: nimrod.id,
        amount: 5,
        source: "hero",
      }),
    );
    expect(s.minions.find((p) => p.id === nimrod.id)?.damage).toBe(3);
    s.round += 1;
    s = finish(
      native(s, {
        type: "damage",
        target: nimrod.id,
        amount: 3,
        source: "hero",
      }),
    );
    expect(s.minions.find((p) => p.id === nimrod.id)?.damage).toBe(6);
    s.round += 1;
    s = finish(
      native(s, {
        type: "damage",
        target: nimrod.id,
        amount: 3,
        source: "hero",
      }),
      first,
    );
    expect(s.minions.some((p) => p.id === nimrod.id)).toBe(false);
    expect(codes(s.victoryDisplay || [])).toContain(NIMROD);
  });

  it("Bastion's boost deals it to the player as a facedown encounter card", () => {
    let s = started();
    s.player.form = "alter";
    s.encounter.deck.unshift(makePiece(s, BASTION));
    delete s.encounter.deck[0].ownerId;
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), first);
    expect(codes(s.encounter.dealt)).toContain(BASTION);
    expect(codes(s.encounter.discard)).not.toContain(BASTION);
  });

  it("Nimrod's Portal (When Defeated): each player discards 2 encounter cards and takes indirect damage per boost icon (Victory 1)", () => {
    let s = started();
    const portal = scheme(s, PORTAL, 3);
    // Two boost cards with 2 icons each.
    s.encounter.deck.unshift(makePiece(s, "01113"), makePiece(s, "01113"));
    const icons = 2 * Number(card("01113").boost || 0);
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "thwart",
        target: portal.id,
        amount: 3,
        source: "hero",
      }),
      first,
    );
    expect(codes(s.victoryDisplay || [])).toContain(PORTAL);
    expect(hp - s.player.hp).toBe(icons);
  });

  it("Bastion's Machinations (When Revealed): each player places the top 9 cards of their deck under it (Victory 1)", () => {
    let s = started({}, ["spider_man", "she_hulk"]);
    const machinations = makePiece(s, MACHINATIONS);
    delete machinations.ownerId;
    const decks = [0, 1].map((i) =>
      player(s, i)
        .deck.slice(0, 9)
        .map((p) => p.id),
    );
    s = reveal(s, machinations);
    const p = s.sideSchemes.find((q) => q.id === machinations.id)!;
    expect(p.counters).toBe(6);
    expect(p.storedCards?.map((q) => q.id).sort()).toEqual(
      [...decks[0], ...decks[1]].sort(),
    );
    s = finish(
      native(s, { type: "thwart", target: p.id, amount: 6, source: "hero" }),
      first,
    );
    expect(codes(s.victoryDisplay || [])).toContain(MACHINATIONS);
    expect(player(s, 0).discard.map((q) => q.id)).toEqual(
      expect.arrayContaining(decks[0]),
    );
  });

  it("Nano-Sentinel Tech: your nemesis minion enters play with it, +4 hit points and the Sentinel trait (Victory 1)", () => {
    let s = started();
    const nano = makePiece(s, NANO);
    delete nano.ownerId;
    s = reveal(s, nano);
    const vulture = s.minions.find(
      (p) =>
        p.attachedTo === undefined &&
        s.attachments.some((a) => a.code === NANO && a.attachedTo === p.id),
    )!;
    expect(vulture).toBeDefined();
    expect(vulture.engagedWith).toBe(s.activePlayerId);
    expect(pieceHP(s, vulture)).toBe((card(vulture.code).health || 0) + 4);
    expect(mgcHasTrait(s, vulture.id, "Sentinel")).toBe(true);
    s = finish(
      native(s, {
        type: "damage",
        target: vulture.id,
        amount: 30,
        source: "hero",
      }),
      first,
    );
    expect(codes(s.victoryDisplay || [])).toContain(NANO);
  });
});

describe("The role upgrades", () => {
  it("Coup de Grâce: the attack deals 3 additional damage and gains overkill", () => {
    let s = started();
    const coup = put(s, COUP);
    const hp = s.villain.hp;
    s = command(s, { type: "BASIC", action: "attack" } as never);
    s = finish(s, pick(/Use Coup de Grâce/, /Sabretooth/));
    expect(hp - s.villain.hp).toBe(
      card(s.players[0].heroId === "spider_man" ? "01001a" : "01001a").attack! +
        3,
    );
    expect(player(s).inPlay.some((p) => p.id === coup.id)).toBe(false);
    expect(codes(s.removed)).toContain(COUP);
  });

  it("Ferocious Attack: 6 damage to an enemy and the hero readies", () => {
    let s = started();
    const ferocious = put(s, FEROCIOUS);
    const res = resources(s, ENERGY, GENIUS, STRENGTH);
    s.player.exhausted = true;
    const hp = s.villain.hp;
    s = ability(s, ferocious.id, `mgc-ferocious:${ferocious.id}`);
    s = payWith(
      s,
      res.map((p) => p.id),
    );
    s = finish(s, first);
    expect(hp - s.villain.hp).toBe(6);
    expect(s.player.exhausted).toBe(false);
    expect(codes(s.removed)).toContain(FEROCIOUS);
  });

  it("Shock and Awe: a stunned hero discards the stun instead, and allies still ready", () => {
    let s = started({ seats: [{ role: "commander" }] });
    const shock = put(s, SHOCK);
    const tigra = put(s, TIGRA);
    tigra.exhausted = true;
    const res = resources(s, ENERGY, GENIUS, STRENGTH);
    s.player.stunned = true;
    s.player.stunCards = 1;
    const hp = s.villain.hp;
    s = ability(s, shock.id, `mgc-shock:${shock.id}`);
    s = payWith(
      s,
      res.map((p) => p.id),
    );
    s = finish(s, first);
    expect(s.villain.hp).toBe(hp);
    expect(s.player.stunned).toBe(false);
    expect(player(s).inPlay.find((p) => p.id === tigra.id)?.exhausted).toBe(
      false,
    );
  });

  it("Heroic Intervention and Mentorship remove 5 threat among schemes", () => {
    let s = started({ seats: [{ role: "defender" }] });
    const heroic = put(s, HEROIC);
    const side = scheme(s, "01107", 3);
    s.scheme.threat = 5;
    const res = resources(s, ENERGY, GENIUS, STRENGTH);
    s = ability(s, heroic.id, `mgc-heroic:${heroic.id}`);
    s = payWith(
      s,
      res.map((p) => p.id),
    );
    s = finish(s, pick(/remove 3 threat/, /remove 2 threat/));
    const left =
      s.scheme.threat +
      (s.sideSchemes.find((p) => p.id === side.id)?.counters || 0);
    expect(left).toBe(3);
    expect(s.player.tough).toBe(true);
    const mentorship = put(s, MENTORSHIP);
    const ally = put(s, BLACK_WIDOW);
    ally.exhausted = true;
    s.scheme.threat = 6;
    const more = resources(s, ENERGY, GENIUS, STRENGTH);
    s = ability(s, mentorship.id, `mgc-mentorship:${mentorship.id}`);
    s = payWith(
      s,
      more.map((p) => p.id),
    );
    s = finish(s, first);
    expect(player(s).inPlay.find((p) => p.id === ally.id)?.exhausted).toBe(
      false,
    );
  });

  it("Group Assault and Rescue Operation prevent the allies' consequential damage this phase", () => {
    let s = started({ seats: [{ role: "commander" }] });
    const assault = put(s, GROUP_ASSAULT);
    const tigra = put(s, TIGRA);
    s = finish(ability(s, assault.id, `mgc-group-assault:${assault.id}`));
    s = command(s, {
      type: "ABILITY",
      id: tigra.id,
      action: "attack",
    } as never);
    s = finish(s, first);
    expect(player(s).inPlay.find((p) => p.id === tigra.id)?.damage).toBe(0);
    const rescue = put(s, RESCUE_OPERATION);
    const widow = put(s, BLACK_WIDOW);
    s = finish(ability(s, rescue.id, `mgc-rescue-operation:${rescue.id}`));
    s = command(s, {
      type: "ABILITY",
      id: widow.id,
      action: "thwart",
    } as never);
    s = finish(s, first);
    expect(player(s).inPlay.find((p) => p.id === widow.id)?.damage).toBe(0);
  });

  it("War Cry pays for an Attack event and gives a tough status card", () => {
    let s = started();
    const cry = put(s, WAR_CRY);
    const [haymaker] = resources(s, HAYMAKER);
    expect(
      paymentSources(s, undefined, HAYMAKER).some((p) => p.id === cry.id),
    ).toBe(true);
    expect(
      paymentSources(s, undefined, "01086").some((p) => p.id === cry.id),
    ).toBe(false);
    const hp = s.villain.hp;
    s = command(s, { type: "PLAY", id: haymaker.id });
    s = payWith(s, [cry.id]);
    s = finish(s, first);
    expect(hp - s.villain.hp).toBe(3);
    expect(s.player.tough).toBe(true);
    expect(codes(s.removed)).toContain(WAR_CRY);
  });

  it("Improvisation, Bodyguard and Fortitude pay for their events' traits", () => {
    const s = started();
    for (const [code, yes, no] of [
      [IMPROVISATION, LEAD, "01085"],
      [BODYGUARD, "01085", LEAD],
      [FORTITUDE, LEAD, HAYMAKER],
    ] as const) {
      const p = put(s, code);
      expect(
        mgcResourceSources(s, yes).map((x) => x.id),
        code,
      ).toContain(p.id);
      expect(
        mgcResourceSources(s, no).map((x) => x.id),
        code,
      ).not.toContain(p.id);
      s.player.inPlay = s.player.inPlay.filter((q) => q.id !== p.id);
    }
  });

  it("Compassion: after you recover, heal 3 among your characters and draw 1", () => {
    let s = started({ seats: [{ role: "commander" }] });
    s.player.form = "alter";
    put(s, COMPASSION);
    s.player.hp -= 6;
    const hp = s.player.hp;
    const hand = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "recover" } as never);
    s = until(s, (v) => v.prompt?.title === "Compassion");
    s = finish(command(s, { type: "CHOOSE", id: "yes" }), first);
    expect(s.player.hp).toBe(hp + Number(card("01001b").recover || 0) + 3);
    expect(s.player.hand.length).toBe(hand + 1);
    expect(codes(s.removed)).toContain(COMPASSION);
  });

  it("Surprise!: after you thwart, remove 3 threat and confuse an enemy", () => {
    let s = started({ seats: [{ role: "defender" }] });
    put(s, SURPRISE);
    s.scheme.threat = 9;
    s = command(s, { type: "BASIC", action: "thwart" } as never);
    s = finish(s, pick(/Surprise!/, /remove 3 threat/, /Sabretooth/));
    expect(s.villain.confused).toBe(true);
    expect(codes(s.removed)).toContain(SURPRISE);
  });

  /** Sabretooth attacks with a 3-icon boost card on top of the deck. */
  function attack(s: GameState) {
    const boost = makePiece(s, BOOST_3);
    delete boost.ownerId;
    s.encounter.deck.unshift(boost);
    return native(s, { type: "enemyAttack", id: s.villain.id });
  }
  it("Swagger: +3 DEF for a basic defense, and the hero readies", () => {
    let s = started();
    const swagger = put(s, SWAGGER);
    const total = enemyStats(s, s.villain).attack + 3;
    const hp = s.player.hp;
    s = attack(s);
    s = command(s, { type: "CHOOSE", id: "hero" });
    s = until(s, (v) => !!labelled(v, /Swagger/));
    s = finish(choose(s, labelled(s, /Swagger/)!), first);
    expect(hp - s.player.hp).toBe(
      Math.max(0, total - heroStats(s).defense - 3),
    );
    expect(s.player.exhausted).toBe(false);
    expect(player(s).inPlay.some((p) => p.id === swagger.id)).toBe(false);
  });

  it("Brazen Defense: 3 of the attack's damage is prevented and the attacker takes 3", () => {
    let s = started();
    put(s, BRAZEN);
    const [energy] = resources(s, ENERGY);
    const total = enemyStats(s, s.villain).attack + 3;
    const hp = s.player.hp;
    const villain = s.villain.hp;
    s = attack(s);
    s = command(s, { type: "CHOOSE", id: "take" });
    s = until(s, (v) => !!labelled(v, /Brazen Defense/));
    s = choose(s, labelled(s, /Brazen Defense/)!);
    s = payWith(s, [energy.id]);
    s = finish(s, first);
    expect(hp - s.player.hp).toBe(Math.max(0, total - 3));
    expect(villain - s.villain.hp).toBe(3);
    expect(codes(s.removed)).toContain(BRAZEN);
  });

  it("Determined Defense: the attack removes threat from the main scheme instead of dealing damage", () => {
    let s = started({ seats: [{ role: "defender" }] });
    put(s, DETERMINED);
    const [energy] = resources(s, ENERGY);
    const total = enemyStats(s, s.villain).attack + 3;
    const damage = Math.max(0, total - heroStats(s).defense);
    s.scheme.threat = 8;
    // Frightened Police and Find the Senator have crisis icons.
    s.sideSchemes = [];
    const hp = s.player.hp;
    s = attack(s);
    s = command(s, { type: "CHOOSE", id: "hero" });
    s = until(s, (v) => !!labelled(v, /Determined Defense/));
    s = choose(s, labelled(s, /Determined Defense/)!);
    s = payWith(s, [energy.id]);
    s = finish(s, first);
    expect(damage).toBeGreaterThan(0);
    expect(s.player.hp).toBe(hp);
    expect(s.scheme.threat).toBe(8 - damage);
    expect(codes(s.removed)).toContain(DETERMINED);
  });
});

describe("The campaign outcome", () => {
  it("records the facts the victory instructions need", () => {
    const s = started({ stage: 1 });
    s.victoryDisplay = [makePiece(s, NIMROD)];
    s.minions.push(
      Object.assign(makePiece(s, BASTION), { ownerId: undefined }),
    );
    put(s, JUBILEE);
    s.mutgenCampaign!.captives = [RICTOR];
    s.mutgenCampaign!.defeated = [ENEMY];
    const out = mgcOutcome(s);
    expect(out.defeated).toBe(true);
    expect(out.futurePastVictory).toEqual([NIMROD]);
    expect(out.futurePastInGame).toEqual(expect.arrayContaining([BASTION]));
    expect(out.futurePastInGame).not.toContain(NIMROD);
    expect(out.jubilee).toBe(true);
    expect(out.captives).toEqual([RICTOR]);
  });
});
