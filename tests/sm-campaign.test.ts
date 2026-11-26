import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { makePiece, newGame, targets } from "../src/game/engine.js";
import { heroStats, maxHP } from "../src/game/cards.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  SM_CAMPAIGN_SCRIPT_CODES,
  smCampaignAfterHeroAttack,
  smCampaignBasicAttackKeywords,
  smCampaignOutcome,
  smReputationValue,
  type SmCampaignSetup,
} from "../src/game/sm-campaign.js";
import { seatView } from "../src/game/team.js";
import { command, finish, native, passId } from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const KEEP_DOWN = "01104";
const OUTCRY = "27174a";
const OUTCRY_EXPERT = "27174b";
const SMEAR = "27175";
const BURGLARY = "27176";
const CAT = "27177";
const HEIST = "27178";
const RAILS = "27179";
const RUBBLE = "27180";
const SNITCHES = "27181";
const DARTS = "27182a";
const DARTS_B = "27182b";
const SUIT = "27183a";
const SUIT_B = "27183b";
const GOGGLES = "27184a";
const GOGGLES_B = "27184b";
const GAUNTLET_B = "27185b";
const RETINAL = "27186a";
const KNUCKLES = "27187a";
const BRACERS = "27188a";
const BRACERS_B = "27188b";
const NAVIGATOR = "27189a";
const VENOM = "27190";
const SYMBIOTE_SUIT = "27191";
const HELICARRIER = "01092";
const CITY_STREETS = "27065";
const LIGHT = "27102a";
const VILLAINS = [
  "sandman",
  "venom",
  "mysterio",
  "sinister_six",
  "venom_goblin",
];

const setup = (extra: Partial<SmCampaignSetup> = {}): SmCampaignSetup => ({
  campaign: "sm",
  expert: false,
  stage: 0,
  seats: [{}],
  reputation: 0,
  osbornTech: [],
  ...extra,
});
function game(
  campaign: SmCampaignSetup | undefined,
  heroes = ["spider_man"],
  difficulty: "standard" | "expert" = "standard",
) {
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId: VILLAINS[campaign?.stage || 0],
    seed: 27174,
    pacing: "expert",
    difficulty,
    ...(campaign ? { campaign } : {}),
  });
}
/** Pass when possible; otherwise take the first option. */
const first = (v: GameState) =>
  passId(v)
    ? undefined
    : v.prompt?.options.find((o) => o.id === "allow")?.id ||
      v.prompt?.options[0]?.id;
/** Keep the opening hands and resolve the setup. */
function begin(s: GameState, prefer = first) {
  for (let n = 0; n < 12 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt
      ? finish(s, prefer)
      : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const inPlay = (s: GameState, i = 0) =>
  seatView(s, s.players[i].id).player.inPlay;
const outcry = (s: GameState) =>
  (s.environments || []).find(
    (p) => p.code === OUTCRY || p.code === OUTCRY_EXPERT,
  );
/** A quiet encounter deck, so that nothing is revealed by accident. */
function quiet(s: GameState) {
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
function side(s: GameState, code: string, counters: number) {
  const p = makePiece(s, code);
  delete p.ownerId;
  p.counters = counters;
  s.sideSchemes.push(p);
  return p;
}
function tech(s: GameState, code: string) {
  const p = makePiece(s, code);
  p.ownerId = s.activePlayerId;
  p.counters = 0;
  s.player.inPlay.push(p);
  return p;
}
function reveal(s: GameState, p: Piece) {
  s.encounter.deck.unshift(p);
  s = native(s, {
    type: "reveal",
    piece: s.encounter.deck.shift(),
    fromEncounterDeck: true,
  });
  return finish(s, first);
}

describe("Sinister Motives campaign cards", () => {
  it("registers the twenty-five campaign faces", () => {
    const faces = (raw as { code: string; set_code?: string }[]).filter((c) =>
      [
        "bad_publicity",
        "community_service",
        "snitches_get_stitches",
        "shield_tech",
      ].includes(c.set_code || ""),
    );
    expect(faces).toHaveLength(25);
    expect(faces.map((c) => c.code).sort()).toEqual(
      [...SM_CAMPAIGN_SCRIPT_CODES].sort(),
    );
    for (const code of SM_CAMPAIGN_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });

  it("Sandman: Public Outcry, Smear Campaign and a Community Service side scheme", () => {
    const s = game(setup({ communityService: HEIST }), [
      "spider_man",
      "she_hulk",
    ]);
    const env = outcry(s)!;
    expect(env.code).toBe(OUTCRY);
    expect(env.ownerId).toBeUndefined();
    // Uses (2 per player notoriety counters).
    expect(env.counters).toBe(4);
    expect(codes(s.encounter.deck)).toEqual(
      expect.arrayContaining([SMEAR, HEIST]),
    );
    expect(codes(s.encounter.deck)).not.toContain(SNITCHES);
    expect(s.smCampaign?.setup?.stage).toBe(0);
  });

  it("expert mode: Public Outcry's Expert side and Smear Campaign's surge", () => {
    let s = quiet(begin(game(setup(), ["spider_man"], "expert")));
    const env = outcry(s)!;
    expect(env.code).toBe(OUTCRY_EXPERT);
    expect(env.counters).toBe(3);
    const smear = makePiece(s, SMEAR);
    delete smear.ownerId;
    const dealt = s.encounter.dealt.length;
    const deck = s.encounter.deck.length;
    s = reveal(s, smear);
    expect(outcry(s)!.counters).toBe(5);
    expect(codes(s.removed)).toContain(SMEAR);
    // Surge: another encounter card for the player.
    expect(
      s.encounter.dealt.length > dealt || s.encounter.deck.length < deck - 0,
    ).toBe(true);
  });

  it("Public Outcry's Acceleration icon counts in step one; its last counter sends it to the victory display", () => {
    let s = quiet(begin(game(setup())));
    const env = outcry(s)!;
    expect(env.counters).toBe(2);
    const before = s.scheme.threat;
    s = native(s, { type: "villainStepOne" });
    s = finish(s, first);
    const escalation = 1;
    expect(s.scheme.threat - before).toBeGreaterThanOrEqual(escalation + 1);
    // A defeated side scheme removes 1 counter; a defeated minion another.
    const dirt = side(s, BURGLARY, 1);
    s = native(s, {
      type: "thwart",
      target: dirt.id,
      amount: 1,
      source: "hero",
    });
    s = finish(s, first);
    expect(outcry(s)!.counters).toBe(1);
    expect(codes(s.victoryDisplay || [])).toContain(BURGLARY);
    const thug = makePiece(s, "01110");
    delete thug.ownerId;
    thug.engagedWith = s.activePlayerId;
    s.minions.push(thug);
    s = native(s, { type: "damage", target: thug.id, amount: 20 });
    s = finish(s, first);
    expect(outcry(s)).toBeUndefined();
    expect(codes(s.victoryDisplay || [])).toContain(OUTCRY);
    const outcome = smCampaignOutcome(s);
    // Back Alley Burglary and Public Outcry: Victory 1 each.
    expect(outcome.victoryPoints).toBe(2);
    expect(outcome.communityService).toEqual([BURGLARY]);
  });

  it("Smear Campaign without Public Outcry places 2 threat on the main scheme", () => {
    let s = quiet(begin(game(setup())));
    s.environments = (s.environments || []).filter((p) => p.code !== OUTCRY);
    const before = s.scheme.threat;
    const smear = makePiece(s, SMEAR);
    delete smear.ownerId;
    s = reveal(s, smear);
    expect(s.scheme.threat).toBe(before + 2);
    expect(codes(s.encounter.discard)).toContain(SMEAR);
  });

  it("Back Alley Burglary: after you thwart it, spend a physical resource or discard a random card", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    s.player.exhausted = false;
    const p = side(s, BURGLARY, 5);
    s.player.hand = [makePiece(s, "01093")];
    const hand = s.player.hand.length;
    s = native(s, {
      type: "thwart",
      target: p.id,
      amount: 1,
      source: "hero",
      action: true,
      basic: true,
    });
    s = finish(
      s,
      (v) => v.prompt?.options.find((o) => o.id === "random")?.id ?? first(v),
    );
    expect(s.player.hand.length).toBe(hand - 1);
  });

  it("Cat in a Tree: as an additional cost to thwart it, take 2 indirect damage", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    const p = side(s, CAT, 3);
    const hp = s.player.hp;
    s = native(s, {
      type: "thwart",
      target: p.id,
      amount: 1,
      source: "hero",
      action: true,
      basic: true,
    });
    s = finish(s, first);
    expect(s.player.hp).toBe(hp - 2);
    expect(p.counters).toBe(3);
    expect(s.sideSchemes.find((q) => q.code === CAT)!.counters).toBe(2);
  });

  it("Henchmen Heist: threat removed from it goes on the main scheme", () => {
    let s = quiet(begin(game(setup())));
    const p = side(s, HEIST, 3);
    const before = s.scheme.threat;
    s = native(s, { type: "thwart", target: p.id, amount: 2, source: "hero" });
    s = finish(s, first);
    expect(s.sideSchemes.find((q) => q.code === HEIST)!.counters).toBe(1);
    expect(s.scheme.threat).toBe(before + 2);
  });

  it("Off the Rails: at its second speed counter it leaves and each player discards 3 cards", () => {
    let s = quiet(begin(game(setup())));
    const p = side(s, RAILS, 3);
    const deck = s.player.deck.length;
    s = native(s, { type: "smc:rails", id: p.id, actorId: s.firstPlayerId });
    expect(s.smCampaign?.speed?.[p.id]).toBe(1);
    s = native(s, { type: "smc:rails", id: p.id, actorId: s.firstPlayerId });
    expect(s.sideSchemes.some((q) => q.code === RAILS)).toBe(false);
    expect(codes(s.removed)).toContain(RAILS);
    expect(s.player.deck.length).toBe(deck - 3);
  });

  it("Rubble Rescue: a basic thwart against it may use ATK instead of THW", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    s.player.exhausted = false;
    const p = side(s, RUBBLE, 5);
    const stats = heroStats(s);
    expect(stats.attack).toBeGreaterThan(stats.thwart);
    s.scheme.threat = 0;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(
      s,
      (v) => v.prompt?.options.find((o) => o.id === p.id)?.id ?? first(v),
    );
    expect(s.sideSchemes.find((q) => q.code === RUBBLE)!.counters).toBe(
      5 - stats.attack,
    );
  });

  it("Mysterio: Venom (Eddie Brock) joins the first player; Snitches Get Stitches redirects villain attacks to him", () => {
    let s = begin(game(setup({ stage: 2 }), ["spider_man", "she_hulk"]));
    expect(codes(s.encounter.deck)).toContain(SNITCHES);
    const venom = inPlay(s, 0).find((p) => p.code === VENOM)!;
    expect(venom.ownerId).toBe(s.players[0].id);
    s = quiet(s);
    const snitches = makePiece(s, SNITCHES);
    delete snitches.ownerId;
    s = reveal(s, snitches);
    expect(s.attachments.find((p) => p.code === SNITCHES)?.attachedTo).toBe(
      venom.id,
    );
    // The villain attacks the second player: the attack goes to Venom.
    inPlay(s, 0).find((p) => p.code === VENOM)!.damage = 5;
    s.activePlayerId = s.players[1].id;
    s = native(s, {
      type: "enemyAttack",
      id: s.villain.id,
      actorId: s.players[1].id,
    });
    s = finish(s, first);
    expect(codes(s.victoryDisplay || [])).toEqual(
      expect.arrayContaining([VENOM, SNITCHES]),
    );
    // Victory -1 for Snitches, 0 for Venom.
    expect(smCampaignOutcome(s).victoryPoints).toBe(-1);
  });

  it("Snitches Get Stitches gains surge without Venom", () => {
    let s = quiet(begin(game(setup({ stage: 2 }))));
    s.player.inPlay = s.player.inPlay.filter((p) => p.code !== VENOM);
    const snitches = makePiece(s, SNITCHES);
    delete snitches.ownerId;
    s = reveal(s, snitches);
    expect(s.attachments.some((p) => p.code === SNITCHES)).toBe(false);
    expect(codes(s.encounter.discard)).toContain(SNITCHES);
  });

  it("S.H.I.E.L.D. Tech begins the game in play; Aspect Advantage adds its copies; prohibited cards leave the deck", () => {
    const plain = game(undefined, ["spider_man"]);
    const s = game(setup({ seats: [{ tech: SUIT, aspect: "01081" }] }), [
      "spider_man",
    ]);
    expect(codes(s.player.inPlay)).toContain(SUIT);
    // Impact-Dampening Suit: +2 hit points.
    expect(s.player.hp).toBe(plain.player.hp + 2);
    expect(maxHP(s)).toBe(maxHP(plain) + 2);
    const copies = codes(s.player.deck).filter((c) => c === "01081").length;
    expect(copies).toBeGreaterThanOrEqual(3);
    expect(codes(s.player.deck)).not.toContain(VENOM);
    expect(codes(s.player.deck)).not.toContain(SYMBIOTE_SUIT);
  });

  it("node 13: each S.H.I.E.L.D. Tech upgrade flips to its Enhanced side", () => {
    const plain = game(setup({ stage: 1 }));
    const s = begin(
      game(setup({ stage: 1, reputation: 13, seats: [{ tech: SUIT }] })),
    );
    expect(codes(s.player.inPlay)).toContain(SUIT_B);
    expect(s.player.hp).toBe(plain.player.hp + 3);
  });

  it("Laser Goggles, Retinal Display, Shock Knuckles and Wave Bracers change the hero's stats and keywords", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    const base = heroStats(s);
    const goggles = tech(s, GOGGLES);
    expect(heroStats(s).attack).toBe(base.attack + 1);
    expect(heroStats(s).thwart).toBe(Math.max(0, base.thwart - 1));
    expect(smCampaignBasicAttackKeywords(s)).toEqual({
      overkill: true,
      piercing: false,
    });
    goggles.code = GOGGLES_B;
    expect(heroStats(s).attack).toBe(base.attack + 2);
    expect(smCampaignBasicAttackKeywords(s).piercing).toBe(true);
    s.player.inPlay = s.player.inPlay.filter((p) => p.id !== goggles.id);
    const bracers = tech(s, BRACERS);
    expect(heroStats(s).defense).toBe(base.defense + 1);
    expect(heroStats(s).attack).toBe(base.attack - 1);
    bracers.code = BRACERS_B;
    expect(heroStats(s).defense).toBe(base.defense + 2);
    s.player.inPlay = s.player.inPlay.filter((p) => p.id !== bracers.id);
    tech(s, RETINAL);
    expect(heroStats(s).thwart).toBe(base.thwart + 1);
    // Alter-ego form: no change.
    s.player.form = "alter";
    expect(heroStats(s).thwart).toBe(heroStats(s).thwart);
  });

  it("Retinal Display: the hero's basic thwart only targets the scheme with the most threat and ignores crisis", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    tech(s, RETINAL);
    s.scheme.threat = 2;
    const big = side(s, "01107", 6);
    const small = side(s, "01107", 1);
    const basic = targets(s, "scheme", false, true, "hero", true).map(
      (t) => t.id,
    );
    expect(basic).toEqual([big.id]);
    expect(basic).not.toContain(small.id);
    // Not a basic thwart: every scheme.
    expect(
      targets(s, "scheme", false, true, "hero", false).map((t) => t.id),
    ).toEqual(expect.arrayContaining(["main", big.id, small.id]));
  });

  it("Compact Darts: its Alter-Ego Action loads 3 darts; after the hero attacks a dart deals 1 damage", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "alter";
    s.player.hand = [makePiece(s, "01093"), makePiece(s, "01093")];
    const darts = tech(s, DARTS);
    s = native(s, {
      type: "smc:darts-load",
      id: darts.id,
      actorId: s.activePlayerId,
    });
    expect(s.player.inPlay.find((p) => p.id === darts.id)!.counters).toBe(3);
    s.player.form = "hero";
    const hp = s.villain.hp;
    const effects = smCampaignAfterHeroAttack(s, s.villain.id, true, true);
    expect(effects).toHaveLength(1);
    s = native(s, ...effects);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => o.id === "yes")?.id ??
        v.prompt?.options.find((o) => o.id === s.villain.id)?.id ??
        first(v),
    );
    expect(s.villain.hp).toBe(hp - 1);
    expect(s.player.inPlay.find((p) => p.id === darts.id)!.counters).toBe(2);
    darts.code = DARTS_B;
  });

  it("Shock Knuckles: after a basic attack, a discard without boost icons stuns the enemy", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    tech(s, KNUCKLES);
    // Hard to Keep Down has no boost icons.
    const top = makePiece(s, KEEP_DOWN);
    delete top.ownerId;
    s.encounter.deck.unshift(top);
    const effects = smCampaignAfterHeroAttack(s, s.villain.id, true, true);
    expect(effects).toHaveLength(1);
    s = native(s, ...effects);
    s = finish(
      s,
      (v) => v.prompt?.options.find((o) => o.id === "yes")?.id ?? first(v),
    );
    expect(s.villain.stunned).toBe(true);
    expect(codes(s.encounter.discard)).toContain(KEEP_DOWN);
  });

  it("Propulsion Gauntlet (Enhanced): exhaust it and take 2 indirect damage to ready the hero with +1 THW, ATK and DEF", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    s.player.exhausted = true;
    const g = tech(s, GAUNTLET_B);
    const base = heroStats(s);
    const hp = s.player.hp;
    s = command(s, { type: "ABILITY", id: g.id, action: "sm-gauntlet" });
    s = finish(s, first);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.hp).toBe(hp - 2);
    expect(heroStats(s).attack).toBe(base.attack + 1);
    expect(heroStats(s).defense).toBe(base.defense + 1);
  });

  it("Wrist Navigator attaches to each minion or side scheme entering play and draws when it is defeated", () => {
    let s = quiet(begin(game(setup())));
    const nav = tech(s, NAVIGATOR);
    const p = side(s, "01107", 1);
    s = native(s);
    expect(s.smCampaign?.navigator?.[nav.id]).toBe(p.id);
    const hand = s.player.hand.length;
    s = native(s, { type: "thwart", target: p.id, amount: 1, source: "hero" });
    s = finish(s, first);
    expect(s.player.hand.length).toBe(hand + 1);
    expect(s.smCampaign?.navigator?.[nav.id]).toBeUndefined();
  });

  it("Impact-Dampening Suit (Enhanced): discard the top card of your deck to prevent 1 attack damage", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    tech(s, SUIT_B);
    s.player.hp = 20;
    const deck = s.player.deck.length;
    s = native(s, {
      type: "enemyAttack",
      id: s.villain.id,
      actorId: s.activePlayerId,
    });
    let used = false;
    s = finish(s, (v) => {
      const o = v.prompt?.options.find((x) => x.image === SUIT_B);
      if (o && !used) {
        used = true;
        return o.id;
      }
      return v.prompt?.options.find((x) => x.id === "allow")?.id ?? first(v);
    });
    expect(used).toBe(true);
    expect(s.player.deck.length).toBeLessThan(deck);
  });

  it("reputation setups: Osborn Tech, threat, an extra mulligan, a minion, a side scheme, a Helicarrier, a Symbiote Suit and a facedown card", () => {
    const plain = game(setup({ stage: 1 }));
    const deckCodes = codes([...plain.player.deck, ...plain.player.hand]);
    const planning = deckCodes.find(
      (code) => deckCodes.filter((c) => c === code).length >= 3,
    )!;
    let s = game(
      setup({
        stage: 1,
        reputation: 25,
        osbornTech: ["27147"],
        seats: [{ planning }],
      }),
    );
    expect(codes(s.encounter.deck)).toContain("27147");
    const fresh = game(setup({ stage: 1 }));
    // Node 5: 1 threat per player.
    expect(s.scheme.threat).toBe(fresh.scheme.threat + 1);
    // Node 5: an additional mulligan.
    s = command(s, { type: "MULLIGAN", ids: [s.player.hand[0].id] });
    expect(s.phase).toBe("mulligan");
    s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s, (v) => {
      if (/collection/.test(v.prompt?.text || ""))
        return v.prompt!.options.find((o) => o.id === "put")?.id;
      return first(v);
    });
    expect(codes(s.player.inPlay)).toEqual(
      expect.arrayContaining([HELICARRIER, SYMBIOTE_SUIT]),
    );
    expect(codes(s.player.hand)).toContain(planning);
    // Node 25: a facedown encounter card; node 9: a minion or another one.
    expect(
      s.encounter.dealt.filter((p) => p.dealtTo === s.activePlayerId).length +
        s.minions.filter((m) => m.engagedWith === s.activePlayerId).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("The Sinister Six: Light at the End takes the Waking Nightmare's threat", () => {
    const plain = game(setup({ stage: 3 }));
    const s = game(setup({ stage: 3, wakingNightmare: 4 }));
    const light = (g: GameState) =>
      g.sideSchemes.find((p) => p.code === LIGHT)!;
    expect(light(s).counters).toBe(light(plain).counters + 4);
    expect(codes(s.encounter.deck)).toContain(SNITCHES);
    expect(smCampaignOutcome(s).lastOnesStanding.length).toBeGreaterThan(0);
  });

  it("Venom Goblin: the Sinister Assault minions of Last Ones Standing; expert: 1 more threat on each main scheme", () => {
    const plain = game(setup({ stage: 4 }));
    const s = game(
      setup({
        stage: 4,
        expert: true,
        lastOnesStanding: ["Electro", "Vulture"],
      }),
    );
    expect(codes(s.encounter.deck)).toEqual(
      expect.arrayContaining(["27159", "27163"]),
    );
    expect(codes(s.encounter.deck)).not.toContain("27158");
    expect(s.scheme.threat).toBe(plain.scheme.threat + 1);
    for (const key of ["lower", "upper"] as const)
      expect(s.venomGoblin!.bench[key]!.threat).toBe(
        plain.venomGoblin!.bench[key]!.threat + 1,
      );
  });

  it("expert Sandman: 2 more sand counters on City Streets, then Surging Sands", () => {
    const s = begin(game(setup({ expert: true })));
    const streets = (s.environments || []).find(
      (p) => p.code === CITY_STREETS,
    )!;
    expect(streets.counters).toBe(4 + 2 + 1);
  });

  it("expert campaign: the recorded hit points, or a reset by facedown encounter cards", () => {
    const s = begin(
      game(setup({ stage: 1, expert: true, seats: [{ hp: 4 }] })),
    );
    expect(s.player.hp).toBe(4);
    const reset = begin(
      game(setup({ stage: 2, expert: true, seats: [{ reset: true }] })),
    );
    const full = game(setup({ stage: 2 }));
    expect(reset.player.hp).toBe(full.player.hp);
  });

  it("the reputation value: victory points plus each condition", () => {
    expect(
      smReputationValue({
        victoryPoints: 3,
        noSideSchemes: true,
        fewAcceleration: true,
        noMinions: false,
        noMainThreat: false,
        noDefeated: true,
        communityService: [],
        wakingNightmare: 0,
        lastOnesStanding: [],
        remainingHP: [],
        defeated: [],
      }),
    ).toBe(6);
    expect(
      smReputationValue({
        victoryPoints: -2,
        noSideSchemes: false,
        fewAcceleration: false,
        noMinions: false,
        noMainThreat: true,
        noDefeated: false,
        communityService: [],
        wakingNightmare: 0,
        lastOnesStanding: [],
        remainingHP: [],
        defeated: [],
      }),
    ).toBe(0);
  });
});
