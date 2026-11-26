import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import {
  abilityOptions,
  allyLimit,
  cardCost,
  makePiece,
  newGame,
  playable,
} from "../src/game/engine.js";
import { card, handSize, pieceHP } from "../src/game/cards.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  AOA_SCRIPT_CODES,
  aoaAcceleration,
  aoaMatch,
  aoaMissionAllies,
  aoaMissionMinions,
  aoaMissionScheme,
  aoaMissionStat,
  aoaOutcome,
  type AoaCampaignSetup,
} from "../src/game/aoa-campaign.js";
import { seatView } from "../src/game/team.js";
import { choose, command, finish, native, passId } from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const AGENT = "45164";
const CRISIS = "45165";
const SEATTLE = "45166a";
const EVACUATE = "45167a";
const SABOTAGE = "45168a";
const LOST_MUTANTS = "45169a";
const PROFESSOR = "45170a";
const TEAM = "45171a";
const TEAM_DONE = "45171b";
const DESTINY = "45172";
const BLINK = "45173";
const MORPH = "45174";
const X_MAN = "45175";
const DESPERATE = "45176";
const SEA_WALL = "45177";
const REFUGEES = "45178";
const MISTER_SINISTER = "45179a";
const SHADOW_KING = "45180a";
const ABYSS = "45181a";
const SUGAR_MAN = "45182a";
const RASPUTIN = "45183a";
const KEEP_DOWN = "01104";
// Allies and resources with known resource icons.
const TIGRA = "01051"; // mental; THW 1, ATK 2, 3 hit points
const BLACK_WIDOW = "01075"; // physical; THW 2, ATK 1, 2 hit points
const ENERGY = "01088"; // 2 energy
const GENIUS = "01089"; // 2 mental
const STRENGTH = "01090"; // 2 physical
const POWER_OF_JUSTICE = "01062"; // wild
const PROFESSOR_X = "32019";
const VILLAINS = [
  "unus",
  "four_horsemen",
  "apocalypse",
  "dark_beast",
  "en_sabah_nur",
];

const setup = (extra: Partial<AoaCampaignSetup> = {}): AoaCampaignSetup => ({
  campaign: "aoa",
  expert: false,
  stage: 0,
  missions: [SEATTLE],
  overseers: [SUGAR_MAN],
  seats: [{}],
  ...extra,
});
function game(
  campaign: AoaCampaignSetup | undefined,
  heroes = ["spider_man"],
  villainId = VILLAINS[campaign?.stage || 0],
) {
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId,
    seed: 45171,
    pacing: "expert",
    difficulty: "standard",
    ...(campaign ? { campaign } : {}),
  });
}
const first = (v: GameState) =>
  passId(v) ? undefined : v.prompt?.options[0]?.id;
/** Keep the opening hands and resolve the setup. */
function begin(s: GameState, prefer = first) {
  for (let n = 0; n < 40 && (s.phase === "mulligan" || s.prompt); n++)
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
function started(extra: Partial<AoaCampaignSetup> = {}, heroes?: string[]) {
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
/** An ally at the mission. */
function atMission(s: GameState, code: string, i = 0) {
  const p = owned(s, code, i);
  s.aoaCampaign!.area.push(p);
  return p;
}
/** These cards on top of the player's deck, in order. */
function top(s: GameState, ...list: string[]) {
  const pieces = list.map((code) => owned(s, code));
  s.player.deck.unshift(...pieces);
  return pieces;
}
/** A piece again, after a command reloaded the state. */
const again = (s: GameState, p: Piece) =>
  [
    ...(s.aoaCampaign?.area || []),
    ...s.players.flatMap((seat) => {
      const v = seatView(s, seat.id).player;
      return [...v.inPlay, ...v.hand, ...v.deck, ...v.discard];
    }),
    ...s.removed,
    ...(s.victoryDisplay || []),
  ].find((q) => q.id === p.id);
const team = (s: GameState) =>
  s.players
    .flatMap((seat) => seatView(s, seat.id).player.inPlay)
    .find((p) => p.code === TEAM || p.code === TEAM_DONE)!;
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action } as never);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const pick =
  (...res: RegExp[]) =>
  (v: GameState) => {
    for (const re of res) {
      const id = labelled(v, re);
      if (id) return id;
    }
    return passId(v) ? undefined : v.prompt?.options[0]?.id;
  };
/** No Overseer: the mission can be defeated by threat alone. */
function noOverseer(s: GameState) {
  s.aoaCampaign!.area = s.aoaCampaign!.area.filter(
    (p) => card(p.code)?.type_code !== "minion",
  );
  return s;
}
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
function encounter(s: GameState, code: string) {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
}

describe("Age of Apocalypse campaign cards", () => {
  it("registers the campaign's twenty-six faces with dedicated rules", () => {
    const faces = (raw as { code: string; pack_code?: string }[]).filter(
      (c) =>
        c.pack_code === "aoa" &&
        Number(c.code.slice(0, 5)) >= 45164 &&
        Number(c.code.slice(0, 5)) <= 45183 &&
        !/^4517[9]b|^4518[0-3]b/.test(c.code),
    );
    expect(faces).toHaveLength(26);
    expect(new Set(AOA_SCRIPT_CODES).size).toBe(26);
    for (const c of faces) {
      expect(AOA_SCRIPT_CODES as readonly string[], c.code).toContain(c.code);
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    }
  });
  it("matches resource icons: wild cards and wild allies, and Mister Sinister's limit", () => {
    expect(aoaMatch(["mental", "mental"], ["mental"])).toBe("mental");
    expect(aoaMatch(["physical"], ["mental"])).toBeUndefined();
    expect(aoaMatch(["wild"], ["energy"])).toBe("wild");
    expect(aoaMatch(["energy"], ["wild"])).toBe("energy");
    expect(aoaMatch([], ["wild"])).toBeUndefined();
    expect(aoaMatch(["wild"], [])).toBeUndefined();
    expect(aoaMatch(["physical"], ["wild"], ["physical"])).toBeUndefined();
    expect(aoaMatch(["physical", "mental"], ["wild"], ["physical"])).toBe(
      "mental",
    );
  });
});

describe("Age of Apocalypse campaign: setup", () => {
  it("builds the mission area, gives Mission Team to the first player and searches an ally into the opening hand", () => {
    const s0 = game(setup());
    const st = s0.aoaCampaign!;
    expect(st.mission).toBe(SEATTLE);
    expect(st.overseer).toBe(SUGAR_MAN);
    expect(codes(st.area)).toEqual([SEATTLE, SUGAR_MAN]);
    expect(aoaMissionScheme(s0)!.counters).toBe(5);
    expect(codes(player(s0).inPlay)).toContain(TEAM);
    expect(
      codes(s0.encounter.deck).filter((c) => c === AGENT || c === CRISIS),
    ).toHaveLength(4);
    // Liberate the Seattle Core: Desperate Measures set aside.
    expect(codes(st.aside)).toEqual(Array(4).fill(DESPERATE));
    const s = begin(s0);
    expect(s.phase).toBe("player");
    // The searched ally counts toward the hand size.
    expect(s.player.hand.length).toBe(handSize(s));
    expect(s.player.hand.some((p) => card(p.code)?.type_code === "ally")).toBe(
      true,
    );
  });

  it("picks an available mission and Overseer at random; En Sabah Nur reveals Protect the Professor", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: "unus",
        seed,
        pacing: "expert",
        difficulty: "standard",
        campaign: setup({
          missions: [EVACUATE, SABOTAGE],
          overseers: [ABYSS, RASPUTIN],
        }),
      });
      expect([EVACUATE, SABOTAGE]).toContain(s.aoaCampaign!.mission);
      expect([ABYSS, RASPUTIN]).toContain(s.aoaCampaign!.overseer);
    }
    const esn = game(setup({ stage: 4, missions: [EVACUATE] }));
    expect(esn.aoaCampaign!.mission).toBe(PROFESSOR);
    expect(codes(esn.aoaCampaign!.area)[0]).toBe(PROFESSOR);
  });

  it("applies each mission's setup and the log's rewards and penalties", () => {
    // Evacuate Survivors: Panicked Refugees in each deck.
    const evacuate = game(setup({ missions: [EVACUATE] }));
    expect(codes(player(evacuate).deck)).toContain(REFUGEES);
    // Sabotage the Sea Wall: North American Sea Wall in the encounter deck.
    const sabotage = game(setup({ missions: [SABOTAGE] }));
    expect(codes(sabotage.encounter.deck)).toContain(SEA_WALL);
    // Find Lost Mutants: the campaign allies set aside.
    const lost = game(setup({ missions: [LOST_MUTANTS] }));
    expect(codes(lost.aoaCampaign!.aside).sort()).toEqual(
      [DESTINY, BLINK, MORPH, X_MAN].sort(),
    );
    // The log: Sea Wall not defeated, Refugees forced, Desperate Measures
    // kept, reward cards.
    const later = game(
      setup({
        stage: 1,
        missions: [LOST_MUTANTS],
        seaWall: true,
        seats: [{ refugees: true, desperate: true, cards: [MORPH, "01065"] }],
      }),
    );
    const deck = codes(player(later).deck);
    expect(deck).toContain(REFUGEES);
    expect(deck).toContain(DESPERATE);
    expect(deck).toContain(MORPH);
    expect(codes(later.encounter.deck)).toContain(SEA_WALL);
    // A campaign ally a player already has is not set aside.
    expect(codes(later.aoaCampaign!.aside)).not.toContain(MORPH);
  });

  it("removes the chosen Overseer's Prelate from Apocalypse's set-aside Prelates", () => {
    const s = game(setup({ stage: 2, overseers: [SHADOW_KING] }));
    const prelates = [
      ...codes(s.apocalypse!.prelates),
      ...codes(s.minions),
      ...codes(s.encounter.deck),
    ];
    expect(prelates).not.toContain("45180b");
    expect(prelates).toContain("45179b");
  });

  it("expert campaign: hit points carry over and 3 threat on the mission heals to full", () => {
    const s = game(
      setup({ stage: 1, expert: true, seats: [{ hp: 4, heal: true }] }),
    );
    expect(s.player.hp).toBe(card("01001a")?.health || s.player.hp);
    expect(aoaMissionScheme(s)!.counters).toBe(8);
    const hurt = game(setup({ stage: 1, expert: true, seats: [{ hp: 4 }] }));
    expect(hurt.player.hp).toBe(4);
    expect(aoaMissionScheme(hurt)!.counters).toBe(5);
  });
});

describe("Age of Apocalypse campaign: playing allies to the mission", () => {
  it("asks for the destination before paying; allies at the mission are outside the ally limit", () => {
    let s = started();
    const tigra = owned(s, TIGRA);
    const pay = [ENERGY, GENIUS, STRENGTH].map((code) => owned(s, code));
    s.player.hand.push(tigra, ...pay);
    s = command(s, { type: "PLAY", id: tigra.id });
    expect(s.prompt?.options.map((o) => o.id)).toEqual([
      "aoa-own",
      "aoa-mission",
    ]);
    s = choose(s, "aoa-mission");
    s = payWith(s, [pay[0].id, pay[1].id]);
    s = finish(s, first);
    expect(codes(aoaMissionAllies(s))).toEqual([TIGRA]);
    expect(codes(s.player.inPlay)).not.toContain(TIGRA);
    expect(allyLimit(s)).toBe(3);
  });

  it("Mission Team: the next ally played to the mission this phase costs 2 less", () => {
    let s = started();
    expect(
      abilityOptions(s, team(s)).map((o) => o.id),
      "no ally at the mission yet",
    ).toEqual(["aoa-reduce"]);
    s = ability(s, team(s).id, "aoa-reduce");
    expect(team(s).exhausted).toBe(true);
    const widow = owned(s, BLACK_WIDOW);
    const energy = owned(s, ENERGY);
    s.player.hand.push(widow, energy);
    s.aoaCampaign!.dest = { [widow.id]: "mission" };
    expect(cardCost(s, card(widow.code)!, widow)).toBe(1);
    delete s.aoaCampaign!.dest;
    s = command(s, { type: "PLAY", id: widow.id });
    expect(
      s.prompt?.options.find((o) => o.id === "aoa-mission")?.label,
    ).toMatch(/cost 1 \(Mission Team −2\)/);
    s = choose(s, "aoa-mission");
    s = payWith(s, [energy.id]);
    s = finish(s, first);
    expect(codes(aoaMissionAllies(s))).toEqual([BLACK_WIDOW]);
    expect(s.aoaCampaign!.reduction).toBeUndefined();
  });

  it("an ally played into the player's own area is an ordinary ally", () => {
    let s = started();
    const tigra = owned(s, TIGRA);
    const pay = [ENERGY, GENIUS].map((code) => owned(s, code));
    s.player.hand.push(tigra, ...pay);
    s = command(s, { type: "PLAY", id: tigra.id });
    s = choose(s, "aoa-own");
    s = payWith(
      s,
      pay.map((p) => p.id),
    );
    s = finish(s, first);
    expect(codes(s.player.inPlay)).toContain(TIGRA);
    expect(aoaMissionAllies(s)).toHaveLength(0);
  });

  it("Desperate Measures: +1 THW, ATK and hit point, and a wild icon at the mission", () => {
    let s = started();
    const widow = owned(s, BLACK_WIDOW);
    s.player.inPlay.push(widow);
    const dm = owned(s, DESPERATE);
    s.player.inPlay.push(dm);
    dm.attachedTo = widow.id;
    expect(pieceHP(s, widow)).toBe(3);
    // At the mission: an upgrade attaches there and gives its bonuses.
    const tigra = atMission(s, TIGRA);
    const second = owned(s, DESPERATE);
    s.player.hand.push(second, owned(s, ENERGY));
    s = command(s, { type: "PLAY", id: second.id });
    s = payWith(s, [s.player.hand.find((p) => p.code === ENERGY)!.id]);
    s = finish(s, pick(/at the mission/));
    expect(
      second.attachedTo ??
        s.aoaCampaign!.area.find((p) => p.code === DESPERATE)?.attachedTo,
    ).toBe(tigra.id);
    expect(aoaMissionStat(s, tigra, "attack")).toBe(3);
    expect(aoaMissionStat(s, tigra, "thwart")).toBe(2);
    expect(aoaMissionStat(s, tigra, "health")).toBe(4);
  });
});

describe("Age of Apocalypse campaign: mission attempts", () => {
  it("discards a card for each ally, assigns them, deals the pool and removes threat", () => {
    let s = started();
    const tigra = atMission(s, TIGRA);
    const widow = atMission(s, BLACK_WIDOW);
    top(s, STRENGTH, GENIUS);
    s = ability(s, team(s).id, "aoa-attempt");
    // Strength (physical) is assigned first: to Black Widow it participates.
    expect(s.prompt?.title).toBe("Mission attempt");
    s = choose(s, `aoa-assign:${widow.id}`);
    s = finish(s, first);
    const sugar = aoaMissionMinions(s)[0];
    expect(sugar.code).toBe(SUGAR_MAN);
    // Pool: 1 + 2 ATK; threat: 2 + 1 THW.
    expect(sugar.damage).toBe(3);
    expect(aoaMissionScheme(s)!.counters).toBe(2);
    expect(s.aoaCampaign!.attempts).toBe(1);
    // The Forced Response: 1 damage to each ally at the mission.
    expect(again(s, widow)!.damage).toBe(1);
    expect(again(s, tigra)!.damage).toBe(1);
    expect(team(s).exhausted).toBe(true);
  });

  it("the MISSION side scheme cannot be defeated while a minion is at the mission; defeated, its player cards shuffle into their decks", () => {
    let s = started();
    atMission(s, TIGRA);
    atMission(s, BLACK_WIDOW);
    aoaMissionScheme(s)!.counters = 1;
    aoaMissionMinions(s)[0].damage = 4;
    // No physical resource: Sugar Man does not heal.
    top(s, GENIUS, POWER_OF_JUSTICE);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, pick(/participates/));
    const st = s.aoaCampaign!;
    expect(st.missionDefeated).toBe(true);
    expect(st.overseerDefeated).toBe(true);
    expect(codes(s.victoryDisplay || [])).toContain(SUGAR_MAN);
    expect(codes(s.player.deck)).toContain(TIGRA);
    expect(codes(s.player.deck)).toContain(BLACK_WIDOW);
    expect(st.area).toHaveLength(0);
    expect(team(s).code).toBe(TEAM_DONE);
    // Liberate the Seattle Core (defeated): Desperate Measures to hand.
    expect(codes(s.player.hand)).toContain(DESPERATE);
    expect(aoaOutcome(s)).toMatchObject({
      mission: SEATTLE,
      missionDefeated: true,
      overseer: SUGAR_MAN,
      overseerDefeated: true,
      defeatedPlayers: [false],
    });
    // The Finished Mission Team: a player draws 1 card.
    team(s).exhausted = false;
    const before = s.player.hand.length;
    s = ability(s, team(s).id, "aoa-team-draw");
    expect(s.player.hand.length).toBe(before + 1);
  });

  it("the OVERSEER cannot take damage while another minion is at the mission", () => {
    let s = started();
    atMission(s, TIGRA);
    const agent = encounter(s, AGENT);
    s.aoaCampaign!.area.push(agent);
    top(s, GENIUS);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    // Tigra's 2 damage go to the Agent; Sugar Man is untouched.
    expect(again(s, agent)!.damage).toBe(2);
    expect(aoaMissionMinions(s).find((m) => m.code === SUGAR_MAN)!.damage).toBe(
      0,
    );
  });

  it("at 4 attempt counters Mission Team leaves the game and the mission flips undefeated", () => {
    let s = started();
    atMission(s, TIGRA);
    s.aoaCampaign!.attempts = 3;
    top(s, STRENGTH);
    const threat = s.scheme.threat;
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    const st = s.aoaCampaign!;
    expect(st.finished).toBe(true);
    expect(st.missionDefeated).toBeFalsy();
    expect(codes(s.removed)).toContain(TEAM);
    expect(codes(s.removed)).toContain(TIGRA);
    // Liberate the Seattle Core (not defeated): 2 per hero threat on the
    // main scheme.
    expect(s.scheme.threat).toBe(threat + 2);
  });
});

describe("Age of Apocalypse campaign: the Overseers' Mission Responses", () => {
  it("The Shadow King places 2 threat for each mental resource discarded", () => {
    let s = started({ overseers: [SHADOW_KING] });
    atMission(s, BLACK_WIDOW);
    top(s, GENIUS);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    // 5 + 4 (two mental icons); Black Widow does not participate.
    expect(aoaMissionScheme(s)!.counters).toBe(9);
  });
  it("Abyss takes each discarded card with a wild resource facedown", () => {
    let s = started({ overseers: [ABYSS] });
    atMission(s, TIGRA);
    top(s, POWER_OF_JUSTICE);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    const abyss = aoaMissionMinions(s)[0];
    expect(codes(abyss.storedCards || [])).toEqual([POWER_OF_JUSTICE]);
    expect(abyss.damage).toBe(0);
    expect(codes(s.player.discard)).not.toContain(POWER_OF_JUSTICE);
    expect(aoaMissionScheme(s)!.counters).toBe(5);
  });
  it("Sugar Man heals 3 for each physical resource discarded", () => {
    let s = started();
    atMission(s, TIGRA);
    aoaMissionMinions(s)[0].damage = 4;
    top(s, STRENGTH);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    expect(aoaMissionMinions(s)[0].damage).toBe(0);
  });
  it("Mikhail Rasputin deals 1 damage to an ally at the mission for each energy resource discarded", () => {
    let s = started({ overseers: [RASPUTIN] });
    const tigra = atMission(s, TIGRA);
    top(s, ENERGY);
    s = ability(s, team(s).id, "aoa-attempt");
    s = finish(s, first);
    // 2 energy, then the attempt's Forced Response: 3 damage defeat Tigra.
    expect(codes(s.player.discard)).toContain(TIGRA);
    expect(again(s, tigra)!.damage).toBe(0);
  });
  it("Mister Sinister: a resource icon makes only one ally participate", () => {
    let s = started({ overseers: [MISTER_SINISTER] });
    atMission(s, BLACK_WIDOW);
    const destiny = atMission(s, DESTINY);
    top(s, STRENGTH, STRENGTH);
    s = ability(s, team(s).id, "aoa-attempt");
    s = choose(
      s,
      `aoa-assign:${s.aoaCampaign!.area.find((p) => p.code === BLACK_WIDOW)!.id}`,
    );
    s = finish(s, first);
    // Black Widow participates (THW 2); Destiny does not.
    expect(aoaMissionScheme(s)!.counters).toBe(3);
    expect(again(s, destiny)!.damage).toBe(1);
  });
});

describe("Age of Apocalypse campaign: the Finished sides", () => {
  function defeat(s: GameState, prefer = first) {
    noOverseer(s);
    atMission(s, BLACK_WIDOW);
    aoaMissionScheme(s)!.counters = 1;
    top(s, STRENGTH);
    s = ability(s, team(s).id, "aoa-attempt");
    return finish(s, prefer);
  }
  function fail(s: GameState, prefer = first) {
    s.aoaCampaign!.attempts = 3;
    atMission(s, TIGRA);
    top(s, STRENGTH);
    s = ability(s, team(s).id, "aoa-attempt");
    return finish(s, prefer);
  }
  it("Evacuate Survivors: a searched card when defeated, a facedown encounter card when not", () => {
    let s = started({ missions: [EVACUATE] });
    s.player.discard.push(owned(s, "01065"));
    s = defeat(s, pick(/Haymaker|^.+$/));
    expect(s.aoaCampaign!.missionDefeated).toBe(true);
    let f = started({ missions: [EVACUATE] });
    const dealt = f.encounter.dealt.length;
    f = fail(f);
    expect(f.encounter.dealt.length).toBe(dealt + 1);
  });
  it("Sabotage the Sea Wall: removed and 3 damage when defeated, revealed when not", () => {
    let s = started({ missions: [SABOTAGE] });
    s.encounter.deck.push(encounter(s, SEA_WALL));
    s.villain.tough = false;
    const hp = s.villain.hp;
    s = defeat(s);
    expect(codes(s.removed)).toContain(SEA_WALL);
    expect(s.villain.hp).toBe(hp - 3);
    let f = started({ missions: [SABOTAGE] });
    f.encounter.deck.push(encounter(f, SEA_WALL));
    f = fail(f);
    expect(codes(f.sideSchemes)).toContain(SEA_WALL);
    // North American Sea Wall: the villain cannot take damage.
    const before = f.villain.hp;
    f = native(f, {
      type: "damage",
      target: f.villain.id,
      amount: 3,
      source: `hero:${f.activePlayerId}`,
    });
    expect(f.villain.hp).toBe(before);
  });
  it("Find Lost Mutants: a campaign ally to hand when defeated, a discard when not", () => {
    let s = started({ missions: [LOST_MUTANTS] });
    s = defeat(s, pick(/Destiny/));
    expect(codes(s.player.hand)).toContain(DESTINY);
    let f = started({ missions: [LOST_MUTANTS] });
    const n = f.player.hand.length;
    f = fail(f);
    expect(f.player.hand.length).toBe(n - 1);
  });
  it("Protect the Professor: an ally to hand when defeated; the players lose when not", () => {
    let s = started({ stage: 4 });
    s = defeat(s);
    expect(s.aoaCampaign!.missionDefeated).toBe(true);
    let f = started({ stage: 4 });
    f = fail(f);
    expect(f.phase).toBe("lost");
  });
});

describe("Age of Apocalypse campaign: encounter cards", () => {
  it("Agent of Apocalypse joins the mission area or activates", () => {
    let s = started();
    s = reveal(s, encounter(s, AGENT), pick(/mission area/));
    expect(codes(aoaMissionMinions(s))).toContain(AGENT);
    expect(codes(s.minions)).not.toContain(AGENT);
    let a = started();
    a = reveal(a, encounter(a, AGENT), pick(/activates/));
    expect(codes(a.minions)).toContain(AGENT);
    expect(codes(aoaMissionMinions(a))).not.toContain(AGENT);
    expect(
      a.log.some((l: { text: string }) =>
        /Agent of Apocalypse attacks/.test(l.text),
      ),
    ).toBe(true);
  });
  it("Worldwide Crisis: 3 threat on the mission, or 1 damage and surge", () => {
    let s = started();
    s = reveal(s, encounter(s, CRISIS), pick(/Place 3 threat/));
    expect(aoaMissionScheme(s)!.counters).toBe(8);
    let d = started();
    const hp = d.player.hp;
    const deck = d.encounter.deck.length;
    d = reveal(d, encounter(d, CRISIS), pick(/Take 1 damage/));
    expect(d.player.hp).toBe(hp - 1);
    expect(d.encounter.deck.length).toBe(deck - 1);
  });
  it("Panicked Refugees: revealed when drawn, with an acceleration icon; the alter-ego removes it", () => {
    let s = started();
    s.player.form = "alter";
    top(s, REFUGEES);
    s.player.deck[0].ownerId = undefined;
    const n = s.player.hand.length;
    s = native(s, { type: "draw", amount: 1 });
    s = finish(s, first);
    expect(codes(s.player.inPlay)).toContain(REFUGEES);
    expect(s.player.hand.length).toBe(n + 1);
    expect(aoaAcceleration(s)).toBe(1);
    const refugees = s.player.inPlay.find((p) => p.code === REFUGEES)!;
    s = ability(s, refugees.id, "aoa-refugees");
    expect(s.player.exhausted).toBe(true);
    expect(codes(s.removed)).toContain(REFUGEES);
    expect(aoaAcceleration(s)).toBe(0);
  });
  it("the campaign allies' Responses when they enter a hand", () => {
    let s = started();
    s.villain.confused = false;
    s.villain.tough = false;
    const hp = s.villain.hp;
    top(s, DESTINY, BLINK, MORPH, X_MAN);
    s = native(s, { type: "draw", amount: 4 });
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find(
          (o) => o.id === "yes" || /^accept|^use|^resolve/i.test(o.label),
        )?.id ||
        v.prompt?.options.find((o) => !/decline|skip|no/i.test(o.label))?.id,
    );
    expect(s.scheme.threat).toBe(3);
    expect(s.villain.hp).toBe(hp - 2);
    expect(s.villain.confused).toBe(true);
    expect(s.player.tough).toBe(true);
  });
});

describe("Age of Apocalypse campaign: other rules", () => {
  it("Professor X cannot enter play during En Sabah Nur", () => {
    const s = started({ stage: 4 });
    const px = owned(s, PROFESSOR_X);
    s.player.hand.push(px);
    expect(playable(s, px)).toMatch(/Professor X cannot enter play/);
    const other = started();
    const ok = owned(other, PROFESSOR_X);
    other.player.hand.push(ok);
    expect(playable(other, ok) || "").not.toMatch(/Professor X/);
  });
  it("Mission Team follows the first player and cannot be discarded", () => {
    let s = started({ seats: [{}, {}] }, ["spider_man", "captain_marvel"]);
    const t = team(s);
    expect(player(s, 0).inPlay.some((p) => p.id === t.id)).toBe(true);
    s = native(s, { type: "discardPiece", id: t.id });
    expect(player(s, 0).inPlay.some((p) => p.id === t.id)).toBe(true);
    s.firstPlayerId = s.players[1].id;
    s = native(s);
    expect(player(s, 1).inPlay.some((p) => p.id === t.id)).toBe(true);
    expect(player(s, 0).inPlay.some((p) => p.id === t.id)).toBe(false);
  });
});
