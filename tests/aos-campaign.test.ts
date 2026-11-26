import { describe, expect, it } from "vitest";
import { makePiece, newGame } from "../src/game/engine.js";
import { card } from "../src/game/cards.js";
import {
  AOS_ADAPTOID,
  AOS_CAMPAIGN_VILLAINS,
  AOS_EVIDENCE_SEARCH,
  aosCollectionOptions,
  aosOutcome,
  type AosCampaignSetup,
} from "../src/game/aos-campaign.js";
import { seatView } from "../src/game/team.js";
import { choose, command, native, passId } from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const CMO = "50181a";
const CSO = "50182a";
const CTO = "50183a";
const CMO_JOINED = "50181b";
const CSO_JOINED = "50182b";
const CTO_JOINED = "50183b";
const INTERFERENCE = ["50184a", "50184b", "50184c"];
const ALERT_LOW = "50090a";
const CAPTIVE = "50091";
const CELLS = ["50105a", "50106a", "50107a", "50108a"];
const FLYING = "50109";
const PSIONIC = "50110";
const STRONG = "50112";
const MOONSTONE_SET = ["50139", "50140", "50141", "50142"];
const MOONSTONE = "50139";
const SONGBIRD = "50143";
const JOLT = "50133";
const MEDICAL = "50185";
const WIRETAP = "50186";
const MONEY = "50188";
const SOLDIER = "50084";
const MAD_SCIENCE = "50085";

const setup = (
  stage: number,
  extra: Partial<AosCampaignSetup> = {},
): AosCampaignSetup => ({
  campaign: "aos",
  stage,
  joined: [],
  gained: [],
  seats: [{}],
  ...extra,
});
function game(
  campaign: AosCampaignSetup,
  options: {
    heroes?: string[];
    difficulty?: "standard" | "expert";
    modules?: string[];
  } = {},
) {
  const heroes = options.heroes || ["spider_man"];
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId: AOS_CAMPAIGN_VILLAINS[campaign.stage],
    seed: 50181,
    pacing: "expert",
    difficulty: options.difficulty || "standard",
    ...(options.modules
      ? { modules: options.modules, module: options.modules[0] }
      : {}),
    campaign: {
      ...campaign,
      seats: heroes.map((_, i) => campaign.seats[i] || {}),
    },
  });
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const player = (s: GameState, i = 0) => seatView(s, s.players[i].id).player;
const board = (s: GameState) =>
  Object.fromEntries(
    (s.environments || [])
      .filter((p) => [CMO, CSO, CTO].includes(p.code))
      .map((p) => [p.code, p.counters]),
  );
const joined = (s: GameState) =>
  (s.executiveBoard?.joined || []).map((p) => `${p.code}:${p.counters}`);
const count = (pieces: { code: string }[], code: string) =>
  pieces.filter((p) => p.code === code).length;
const secrets = (cmo: number, cso: number, cto: number) => ({
  [CMO]: cmo,
  [CSO]: cso,
  [CTO]: cto,
});
/** Keep the opening hands, stopping at the first prompt titled title. */
function upTo(s: GameState, title: RegExp) {
  if (s.phase === "mulligan") s = command(s, { type: "MULLIGAN", ids: [] });
  for (let n = 0; n < 40 && s.prompt && !title.test(s.prompt.title); n++)
    s = choose(s, passId(s) || s.prompt.options[0].id);
  expect(s.prompt?.title, JSON.stringify(s.prompt)).toMatch(title);
  return s;
}
/** Answer the remaining setup prompts by passing. */
function settle(s: GameState) {
  for (let n = 0; n < 40 && s.prompt; n++)
    s = choose(s, passId(s) || s.prompt.options[0].id);
  return s;
}
const titled = (s: GameState, code: string) =>
  player(s).deck.find((p) => p.code === code) as Piece | undefined;

describe("Agents of S.H.I.E.L.D. campaign setup", () => {
  it("scenario #1: each Board Member with 2 secret counters, and A.I.M. Interference in the encounter deck", () => {
    const s = game(setup(0));
    expect(board(s)).toEqual(secrets(2, 2, 2));
    expect(joined(s)).toEqual([]);
    for (const code of INTERFERENCE)
      expect(count(s.encounter.deck, code), code).toBe(1);
    expect(s.aosCampaign?.setup.stage).toBe(0);
  });

  it("each Board Member takes the secret counters recorded after the previous scenario; 4 (3 in expert mode) make it join the villain", () => {
    let s = game(setup(1, { secrets: secrets(0, 3, 4) }));
    expect(board(s)).toEqual({ [CMO]: 0, [CSO]: 3 });
    expect(joined(s)).toEqual([`${CTO_JOINED}:4`]);
    expect(s.executiveBoard!.joined[0].attachedTo).toBe(s.villain.id);
    s = game(setup(1, { secrets: secrets(0, 3, 4) }), {
      difficulty: "expert",
    });
    expect(board(s)).toEqual({ [CMO]: 0 });
    expect(joined(s).sort()).toEqual([`${CSO_JOINED}:3`, `${CTO_JOINED}:4`]);
  });

  it("a board member that joined the villain earlier in the campaign stays an attachment", () => {
    const s = game(setup(2, { secrets: secrets(1, 1, 1), joined: [CMO] }));
    expect(board(s)).toEqual({ [CSO]: 1, [CTO]: 1 });
    expect(joined(s)).toEqual([`${CMO_JOINED}:1`]);
  });

  it("Batroc: Alert Level takes threat equal to the minions and side schemes recorded for Black Widow", () => {
    let s = game(setup(1, { secrets: secrets(2, 2, 2), threats: 3 }));
    let level = s.environments!.find((p) => p.code === ALERT_LOW)!;
    expect(level.counters).toBe(3);
    s = game(setup(1, { secrets: secrets(2, 2, 2), threats: 3 }), {
      heroes: ["spider_man", "she_hulk"],
      difficulty: "expert",
    });
    level = s.environments!.find((p) => p.code === ALERT_LOW)!;
    // Expert mode starts it with 2 threat per player.
    expect(level.counters).toBe(4 + 3);
  });

  it("M.O.D.O.K.: the top Holding Cell takes 3 more lock counters, less the Rescued Captives recorded for Batroc", () => {
    let s = game(setup(2, { secrets: secrets(2, 2, 2), captives: 2 }));
    let cell = s.environments!.find((p) => CELLS.includes(p.code))!;
    expect(cell.counters).toBe(2 + 3 - 2);
    s = game(setup(2, { secrets: secrets(2, 2, 2), captives: 4 }), {
      heroes: ["spider_man", "she_hulk"],
    });
    cell = s.environments!.find((p) => CELLS.includes(p.code))!;
    expect(cell.counters).toBe(4 + 3 - 4);
    s = game(setup(2, { secrets: secrets(2, 2, 2), captives: 0 }));
    cell = s.environments!.find((p) => CELLS.includes(p.code))!;
    expect(cell.counters).toBe(5);
  });

  it("Baron Zemo: the Adaptoid environments marked in play, each Adaptoid, the surviving Thunderbolts with their sets (Jolt alone) and the campaign's evidence", () => {
    const s = game(
      setup(4, {
        secrets: secrets(1, 0, 3),
        adaptoids: [FLYING, STRONG],
        thunderbolts: [MOONSTONE, JOLT],
        aim: ["50185", "50188", "50191"],
        shield: ["50186", "50189"],
        gained: ["50187", "50190", "50192", "50193"],
      }),
    );
    expect(board(s)).toEqual(secrets(1, 0, 3));
    expect(codes(s.environments!)).toEqual(
      expect.arrayContaining([FLYING, STRONG]),
    );
    expect(codes(s.environments!)).not.toContain(PSIONIC);
    expect(count(s.encounter.deck, AOS_ADAPTOID)).toBe(4);
    expect(MOONSTONE_SET.map((code) => count(s.encounter.deck, code))).toEqual(
      MOONSTONE_SET.map((code) => card(code)!.quantity),
    );
    expect(count(s.encounter.deck, JOLT)).toBe(1);
    // Jolt's set is the Thunderbolts villain set: nothing else of it.
    expect(count(s.encounter.deck, "50134")).toBe(0);
    expect(codes(s.zemo!.aim)).toEqual(["50185", "50188", "50191"]);
    expect(codes(s.zemo!.shield)).toEqual(["50186", "50189"]);
    expect(codes(s.zemo!.gained)).toEqual(["50187", "50190", "50192", "50193"]);
  });

  it("Baron Zemo: a surviving Thunderbolt whose set is already a modular set joins only once", () => {
    const s = game(
      setup(4, {
        secrets: secrets(2, 2, 2),
        thunderbolts: [MOONSTONE, SONGBIRD],
        aim: ["50185", "50188", "50191"],
        shield: ["50186", "50187", "50189", "50190", "50192", "50193"],
      }),
      { modules: ["gravitational_pull", "s.h.i.e.l.d."] },
    );
    expect(count(s.encounter.deck, MOONSTONE)).toBe(1);
    expect(count(s.encounter.deck, SONGBIRD)).toBe(1);
  });

  it("without recorded Adaptoids or Thunderbolts, Baron Zemo still shuffles in each Adaptoid", () => {
    const s = game(
      setup(4, {
        secrets: secrets(2, 2, 2),
        aim: ["50185", "50188", "50191"],
        shield: ["50186", "50187", "50189", "50190", "50192", "50193"],
      }),
    );
    expect(count(s.encounter.deck, AOS_ADAPTOID)).toBe(4);
    expect(count(s.encounter.deck, JOLT)).toBe(0);
    expect(codes(s.zemo!.gained)).toEqual([]);
  });

  it("expert campaign: the recorded hit points, healed by REC with a secret counter on a Board Member environment", () => {
    // Spider-Man: 10 hit points, REC 3.
    let s = game(
      setup(1, {
        secrets: secrets(2, 2, 2),
        expert: true,
        seats: [{ hp: 5, heal: 3, healBoard: CMO }],
      }),
    );
    expect(player(s).hp).toBe(8);
    expect(board(s)).toEqual(secrets(3, 2, 2));
    expect(
      s.log.some((l) =>
        /places a secret counter on Chief Medical Officer to heal 3 damage \(REC\)/.test(
          l.text,
        ),
      ),
    ).toBe(true);
    // Without healing, the recorded hit points; healing never exceeds the
    // base hit points.
    s = game(setup(1, { secrets: secrets(2, 2, 2), seats: [{ hp: 4 }] }));
    expect(player(s).hp).toBe(4);
    s = game(
      setup(1, {
        secrets: secrets(2, 2, 2),
        seats: [{ hp: 9, heal: 3, healBoard: CSO }],
      }),
    );
    expect(player(s).hp).toBe(10);
    // In expert mode the third counter makes the board member join.
    s = game(
      setup(1, {
        secrets: secrets(2, 2, 2),
        seats: [{ hp: 0, heal: 3, healBoard: CMO }],
      }),
      { difficulty: "expert" },
    );
    expect(player(s).hp).toBe(3);
    expect(joined(s)).toEqual([`${CMO_JOINED}:3`]);
  });
});

describe("Agents of S.H.I.E.L.D. campaign: the evidence cards' Setup abilities", () => {
  it("after mulligans: a secret counter shuffles a different card from the collection into the deck, then a threat searches the deck for one", () => {
    let s = game(setup(1, { secrets: secrets(2, 2, 2), gained: [WIRETAP] }));
    s = upTo(s, /Wiretap/);
    const p1 = s.players[0].id;
    const options = aosCollectionOptions(s, p1, WIRETAP);
    expect(options.length).toBeGreaterThan(0);
    // Only Justice allies, none whose title is already among the cards.
    const titles = new Set(
      [...player(s).deck, ...player(s).hand].map((p) => card(p.code)!.name),
    );
    for (const code of options) {
      expect(card(code)!.faction_code).toBe("justice");
      expect(card(code)!.type_code).toBe("ally");
      expect(titles.has(card(code)!.name), code).toBe(false);
    }
    expect(s.prompt!.text).toMatch(/different Justice ally/);
    const cmo = s.environments!.find((p) => p.code === CMO)!;
    s = choose(s, cmo.id);
    expect(board(s)[CMO]).toBe(3);
    expect(s.prompt!.title).toMatch(/Wiretap/);
    const added = options[0];
    s = choose(s, added);
    expect(titled(s, added)).toBeTruthy();
    expect(titled(s, added)!.ownerId).toBe(p1);
    // Then 1 threat on the main scheme to search the deck.
    expect(s.prompt!.text).toMatch(/search your deck for a Justice ally/);
    const threat = s.scheme.threat;
    s = choose(s, titled(s, added)!.id);
    expect(s.scheme.threat).toBe(threat + 1);
    expect(codes(player(s).hand)).toContain(added);
    expect(titled(s, added)).toBeUndefined();
  });

  it("each part may be declined", () => {
    let s = game(setup(1, { secrets: secrets(2, 2, 2), gained: [WIRETAP] }));
    s = upTo(s, /Wiretap/);
    const deck = player(s).deck.length;
    const threat = s.scheme.threat;
    s = choose(s, "none");
    if (s.prompt && /Wiretap/.test(s.prompt.title)) s = choose(s, "none");
    s = settle(s);
    expect(board(s)).toEqual(secrets(2, 2, 2));
    expect(player(s).deck.length).toBe(deck);
    expect(s.scheme.threat).toBe(threat);
  });

  it("the secret counter can make the board member join the villain", () => {
    let s = game(setup(1, { secrets: secrets(3, 2, 2), gained: [MEDICAL] }));
    s = upTo(s, /Medical Records/);
    const cmo = s.environments!.find((p) => p.code === CMO)!;
    s = choose(s, cmo.id);
    expect(joined(s)).toEqual([`${CMO_JOINED}:4`]);
    expect(card(s.prompt!.options[0].id)!.faction_code).toBe("protection");
  });

  it("each player in turn resolves each sentence, and the evidence resolves in the order gained", () => {
    let s = game(
      setup(1, { secrets: secrets(2, 2, 2), gained: [WIRETAP, MONEY] }),
      { heroes: ["spider_man", "she_hulk"] },
    );
    s = command(s, { type: "MULLIGAN", ids: [] });
    if (s.phase === "mulligan") s = command(s, { type: "MULLIGAN", ids: [] });
    const seen: string[] = [];
    for (let n = 0; n < 40 && s.prompt; n++) {
      if (/\(Setup\)/.test(s.prompt.title))
        seen.push(
          `${s.prompt.title.replace(" (Setup)", "")}:${s.activePlayerId}:${/collection/.test(s.prompt.text) ? "collection" : "deck"}`,
        );
      s = choose(s, passId(s) || s.prompt.options[0].id);
    }
    const [p1, p2] = s.players.map((p) => p.id);
    expect(seen.slice(0, 2)).toEqual([
      `Wiretap:${p1}:collection`,
      `Wiretap:${p2}:collection`,
    ]);
    const money = seen.filter((x) => x.startsWith("Money"));
    expect(money.slice(0, 2)).toEqual([
      `Money:${p1}:collection`,
      `Money:${p2}:collection`,
    ]);
    expect(seen.indexOf(money[0])).toBeGreaterThan(
      seen.lastIndexOf(seen.filter((x) => x.startsWith("Wiretap")).at(-1)!),
    );
  });

  it("names what each evidence card searches for", () => {
    expect(Object.keys(AOS_EVIDENCE_SEARCH)).toHaveLength(9);
    for (const [code, search] of Object.entries(AOS_EVIDENCE_SEARCH)) {
      const text = (card(code)!.text || "").replace("Aggresion", "Aggression");
      expect(text, code).toContain(
        `different ${search.aspect.charAt(0).toUpperCase()}${search.aspect.slice(1)} ${search.type}`,
      );
    }
  });
});

describe("Agents of S.H.I.E.L.D. campaign: what the victory instructions record", () => {
  it("the secret counters on each Board Member card, the board members that joined and whether one has none", () => {
    const s = game(setup(1, { secrets: secrets(0, 1, 4) }));
    const o = aosOutcome(s)!;
    expect(o.secrets).toEqual(secrets(0, 1, 4));
    expect(o.joined).toEqual([CTO]);
    expect(o.exposed).toBe(true);
    const t = game(setup(1, { secrets: secrets(1, 1, 1) }));
    expect(aosOutcome(t)!.exposed).toBe(false);
  });

  it("Black Widow: the minions and side schemes in play; Batroc: the Rescued Captives in play", () => {
    let s = game(setup(0));
    const before = s.minions.length + s.sideSchemes.length;
    s.minions.push(makePiece(s, SOLDIER), makePiece(s, SOLDIER));
    s.sideSchemes.push(makePiece(s, MAD_SCIENCE));
    expect(aosOutcome(s)!.threats).toBe(before + 3);
    s = game(setup(1, { secrets: secrets(2, 2, 2) }));
    for (let i = 0; i < 2; i++) {
      const p = makePiece(s, CAPTIVE);
      p.ownerId = s.players[0].id;
      player(s).inPlay.push(p);
    }
    expect(aosOutcome(s)!.captives).toBe(2);
  });

  it("M.O.D.O.K.: the Adaptoid environments in play; Thunderbolts: the Thunderbolt minions in play", () => {
    let s = game(setup(2, { secrets: secrets(2, 2, 2) }));
    const upgrades = codes(s.environments!).filter((code) =>
      [FLYING, PSIONIC, "50111", STRONG].includes(code),
    );
    expect(upgrades).toHaveLength(1);
    expect(aosOutcome(s)!.adaptoids).toEqual(upgrades);
    s = game(setup(3, { secrets: secrets(2, 2, 2) }));
    s.minions = [makePiece(s, MOONSTONE), makePiece(s, JOLT)];
    expect(aosOutcome(s)!.thunderbolts).toEqual([MOONSTONE, JOLT]);
  });
});

describe("Adaptoids in Baron Zemo", () => {
  it("an Adaptoid's When Defeated: with counters on several environments, the player chooses which loses one", () => {
    let s = game(
      setup(4, {
        secrets: secrets(2, 1, 3),
        aim: ["50185", "50188", "50191"],
        shield: ["50186", "50187", "50189", "50190", "50192", "50193"],
      }),
    );
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    s = native(s, { type: "mdk:counter-off", actorId: s.players[0].id });
    expect(s.prompt!.title).toBe("Adaptoid");
    const cto = s.environments!.find((p) => p.code === CTO)!;
    s = choose(s, cto.id);
    expect(board(s)).toEqual(secrets(2, 1, 2));
  });
});
