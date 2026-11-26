import { describe, expect, it } from "vitest";
import {
  AOS_CAMPAIGN_VILLAINS,
  aosBoardCounters,
  aosHealOptions,
  aosHealing,
  aosRecover,
  aosRemainingCombinations,
  campaignStage,
  campaignStageFor,
  createCampaign,
  defaultCampaignStage,
  fitCampaignStage,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { AosOfficialCampaign, Campaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const CMO = "50181a";
const CSO = "50182a";
const CTO = "50183a";
const MEANS = ["50185", "50186", "50187"];
const MOTIVES = ["50188", "50189", "50190"];
const OPPORTUNITIES = ["50191", "50192", "50193"];
const SOLDIER = "50084";
const CAPTIVE = "50091";
const MOONSTONE = "50139";
const JOLT = "50133";
const FLYING = "50109";
const STRONG = "50112";

/** The first card of each evidence group goes into the A.I.M. envelope;
 * the shuffle keeps the S.H.I.E.L.D. envelope's order. */
const firstCards = () => 0;
const aos = (c: Campaign) => c.official as AosOfficialCampaign;
function official(
  options: {
    expert?: boolean;
    heroes?: string[];
    difficulty?: "standard" | "expert";
    random?: () => number;
  } = {},
) {
  const heroes = options.heroes || ["spider_man", "she_hulk"];
  return createCampaign({
    name: "Agents of S.H.I.E.L.D.",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: AOS_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: options.difficulty || "standard",
    official: { id: "aos", expert: !!options.expert },
    random: options.random || firstCards,
  });
}
const launch = (
  c: Campaign,
  choices: Parameters<typeof launchCampaign>[2] = {},
) => launchCampaign(c, "expert", choices);
const board = (g: GameState) =>
  [...(g.environments || []), ...(g.executiveBoard?.joined || [])].filter((p) =>
    /^5018[123][ab]$/.test(p.code),
  );
/** Set a Board Member's secret counters on the final table. */
function counters(g: GameState, code: string, n: number) {
  const p = board(g).find((q) => q.code.slice(0, 5) === code.slice(0, 5))!;
  p.counters = n;
}
/** Finish the current game, adjusting the final table first. */
function finish(
  c: Campaign,
  outcome: "won" | "lost",
  edit?: (g: GameState) => void,
  random: () => number = firstCards,
) {
  const g = { ...reload(c.game!), phase: outcome, review: null } as GameState;
  edit?.(g);
  return recordCampaignGame(c, g, random);
}
const player = (g: GameState, i = 0) => seatView(g, g.players[i].id).player;
/** Win this scenario with each Board Member's secret counters. */
function win(
  c: Campaign,
  [cmo, cso, cto]: [number, number, number],
  edit?: (g: GameState) => void,
  choices: Parameters<typeof launchCampaign>[2] = {},
) {
  return finish(launch(c, choices), "won", (g) => {
    counters(g, CMO, cmo);
    counters(g, CSO, cso);
    counters(g, CTO, cto);
    edit?.(g);
  });
}

describe("Agents of S.H.I.E.L.D. official campaign log", () => {
  it("creates the five scenarios in order and prepares the evidence", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...AOS_CAMPAIGN_VILLAINS,
    ]);
    const log = aos(c).log;
    expect(log.players).toEqual([{}, {}]);
    // One card of each group in the A.I.M. envelope, the six others in the
    // S.H.I.E.L.D. envelope.
    expect(log.aim).toEqual([MEANS[0], MOTIVES[0], OPPORTUNITIES[0]]);
    expect([...log.shield].sort()).toEqual(
      [...MEANS, ...MOTIVES, ...OPPORTUNITIES]
        .filter((code) => !log.aim.includes(code))
        .sort(),
    );
    expect(log.gained).toEqual([]);
    expect(log.secrets).toEqual([]);
    expect(aosRemainingCombinations(c)).toHaveLength(27);
    expect(aosBoardCounters(c)).toEqual({ [CMO]: 2, [CSO]: 2, [CTO]: 2 });
    validateCampaign(c);
    expect(parseCampaignBackup(JSON.stringify([c]))[0]).toEqual(c);
    // A random preparation still takes one card of each group.
    const r = official({ random: () => 0.5 });
    expect(MEANS).toContain(aos(r).log.aim[0]);
    expect(MOTIVES).toContain(aos(r).log.aim[1]);
    expect(OPPORTUNITIES).toContain(aos(r).log.aim[2]);
  });

  it("Thunderbolts takes one modular set plus one per player in the campaign", () => {
    const c = official({ heroes: ["spider_man", "she_hulk", "iron_man"] });
    expect(c.stages[3].modules).toHaveLength(4);
    expect(campaignStageFor("thunderbolts", 2).modules).toHaveLength(3);
    expect(defaultCampaignStage("thunderbolts").modules).toHaveLength(2);
    expect(
      fitCampaignStage(
        { villainId: "thunderbolts", modules: ["supersonic"] },
        2,
      ).modules,
    ).toEqual(["supersonic", "gravitational_pull", "hard_sound"]);
    // Other scenarios keep their modular sets.
    expect(fitCampaignStage(defaultCampaignStage("batroc"), 3)).toEqual(
      defaultCampaignStage("batroc"),
    );
    validateCampaign(c);
    expect(() =>
      validateCampaign({
        ...c,
        stages: c.stages.map((s, i) =>
          i === 3 ? { ...s, modules: s.modules.slice(0, 2) } : s,
        ),
      }),
    ).toThrow(/Invalid campaign scenario setup/);
  });

  it("scenario #1 starts with the Executive Board; a win records its secret counters, the minions and side schemes, and evidence for a Board Member without secrets", () => {
    let c = launch(official());
    expect(c.game!.villainId).toBe("black_widow_villain");
    expect(c.game!.aosCampaign!.setup.stage).toBe(0);
    expect(board(c.game!).map((p) => p.counters)).toEqual([2, 2, 2]);
    const shield = [...aos(c).log.shield];
    let threats = 0;
    c = finish(c, "won", (g) => {
      counters(g, CMO, 0);
      counters(g, CSO, 3);
      counters(g, CTO, 1);
      g.minions = [makePiece(g, SOLDIER)];
      g.sideSchemes = [];
      threats = 1;
    });
    const log = aos(c).log;
    expect(campaignStage(c)).toBe(1);
    expect(log.secrets).toEqual([{ [CMO]: 0, [CSO]: 3, [CTO]: 1 }]);
    expect(log.threats).toBe(threats);
    expect(log.exposed).toEqual([0]);
    expect(log.gained).toEqual([shield[0]]);
    expect(log.shield).toEqual(shield.slice(1));
    expect(aosRemainingCombinations(c).length).toBeLessThan(27);
    validateCampaign(c);
  });

  it("Batroc starts with the recorded counters and Alert Level threat; a loss is retried with no penalty", () => {
    let c = win(official(), [1, 2, 3], (g) => {
      g.minions = [makePiece(g, SOLDIER), makePiece(g, SOLDIER)];
      g.sideSchemes = [];
    });
    expect(aos(c).log.exposed).toEqual([]);
    expect(aos(c).log.gained).toEqual([]);
    c = launch(c);
    const g = c.game!;
    expect(g.villainId).toBe("batroc");
    expect(g.aosCampaign!.setup.secrets).toEqual({
      [CMO]: 1,
      [CSO]: 2,
      [CTO]: 3,
    });
    expect(g.aosCampaign!.setup.threats).toBe(2);
    expect(g.environments!.find((p) => p.code === "50090a")!.counters).toBe(2);
    const before = structuredClone(aos(c).log);
    c = finish(c, "lost");
    expect(aos(c).log).toEqual(before);
    expect(campaignStage(c)).toBe(1);
    c = launch(c);
    expect(c.game!.villainId).toBe("batroc");
    expect(c.game!.aosCampaign!.setup.secrets).toEqual({
      [CMO]: 1,
      [CSO]: 2,
      [CTO]: 3,
    });
  });

  it("records the Rescued Captives, the Adaptoid environments and the Surviving Thunderbolts for Baron Zemo, and a board member that joined stays joined", () => {
    let c = win(official(), [2, 2, 2]);
    c = win(c, [2, 4, 1], (g) => {
      for (let i = 0; i < 3; i++) {
        const p = makePiece(g, CAPTIVE);
        p.ownerId = g.players[0].id;
        player(g).inPlay.push(p);
      }
    });
    let log = aos(c).log;
    expect(log.captives).toBe(3);
    // 4 secret counters: the board member joined (standard mode).
    expect(log.secrets[1]).toEqual({ [CMO]: 2, [CSO]: 4, [CTO]: 1 });
    c = launch(c);
    expect(c.game!.aosCampaign!.setup.captives).toBe(3);
    expect(c.game!.aosCampaign!.setup.joined).toEqual([]);
    expect((c.game!.executiveBoard?.joined || []).map((p) => p.code)).toEqual([
      "50182b",
    ]);
    c = finish(c, "won", (g) => {
      g.environments = (g.environments || []).filter(
        (p) => !["50109", "50110", "50111", "50112"].includes(p.code),
      );
      g.environments.push(makePiece(g, FLYING), makePiece(g, STRONG));
    });
    log = aos(c).log;
    expect(log.adaptoids).toEqual([FLYING, STRONG]);
    expect(log.joined).toEqual([CSO]);
    c = win(c, [0, 4, 0], (g) => {
      g.minions = [makePiece(g, MOONSTONE), makePiece(g, JOLT)];
    });
    log = aos(c).log;
    expect(log.thunderbolts).toEqual([MOONSTONE, JOLT]);
    expect(log.exposed).toEqual([3]);
    c = launch(c);
    const setup = c.game!.aosCampaign!.setup;
    expect(c.game!.villainId).toBe("baron_zemo");
    expect(setup.adaptoids).toEqual([FLYING, STRONG]);
    expect(setup.thunderbolts).toEqual([MOONSTONE, JOLT]);
    expect(setup.aim).toEqual(log.aim);
    expect(setup.shield).toEqual(log.shield);
    expect(setup.gained).toEqual(log.gained);
    expect(codes(c.game!.zemo!.gained)).toEqual(log.gained);
    validateCampaign(c);
  });

  it("losing to Baron Zemo: the expert campaign is lost; otherwise the evidence is prepared anew with one card per exposing scenario, and Zemo is replayed", () => {
    const toZemo = (expert: boolean) => {
      let c = official({ expert });
      c = win(c, [0, 2, 2]);
      c = win(c, [1, 2, 2]);
      c = win(c, [0, 2, 2]);
      return win(c, [1, 1, 1]);
    };
    let c = toZemo(false);
    expect(aos(c).log.exposed).toEqual([0, 2]);
    c = launch(c);
    c = finish(c, "lost", undefined, () => 0.999);
    const log = aos(c).log;
    expect(c.official!.status).toBeUndefined();
    expect(campaignStage(c)).toBe(4);
    expect(log.aim).toEqual([MEANS[2], MOTIVES[2], OPPORTUNITIES[2]]);
    expect(log.gained).toHaveLength(2);
    expect(log.shield).toHaveLength(4);
    validateCampaign(c);
    c = launch(c);
    expect(c.game!.villainId).toBe("baron_zemo");
    expect(codes(c.game!.zemo!.aim)).toEqual(log.aim);
    c = finish(c, "won");
    expect(c.official!.status).toBe("won");
    validateCampaign(c);
    let e = launch(toZemo(true));
    e = finish(e, "lost");
    expect(e.official!.status).toBe("lost");
    expect(() => launch(e)).toThrow(/over/);
  });

  it("expert campaign: hit points recorded after each win; healing with a secret counter, required after being defeated", () => {
    let c = official({ expert: true });
    expect(aosHealing(c, 0)).toBe("none");
    c = finish(launch(c), "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    let log = aos(c).log;
    expect(log.players[0]).toEqual({ hp: 4 });
    expect(log.players[1]).toEqual({ hp: 0, defeated: true });
    expect(aosHealing(c, 0)).toBe("optional");
    expect(aosHealing(c, 1)).toBe("required");
    expect(aosHealOptions(c, 0)).toEqual([CMO, CSO, CTO]);
    expect(() => launch(c)).toThrow(/defeated in the last scenario/);
    // Each player places their counter in turn.
    c = launch(c, { aos: { heal: [CMO, CMO] } });
    const g = c.game!;
    expect(g.aosCampaign!.setup.seats).toEqual([
      { hp: 4, heal: aosRecover("spider_man"), healBoard: CMO },
      { hp: 0, heal: aosRecover("she_hulk"), healBoard: CMO },
    ]);
    expect(player(g, 0).hp).toBe(4 + aosRecover("spider_man"));
    expect(player(g, 1).hp).toBe(aosRecover("she_hulk"));
    // Two counters on Chief Medical Officer's 2: it joins at 4.
    expect(codes(g.executiveBoard?.joined || [])).toEqual(["50181b"]);
    expect(g.executiveBoard!.joined[0].counters).toBe(4);
    log = aos(c).log;
    expect(log.players[1].defeated).toBe(true);
  });

  it("a board member that joined the villain, or will at setup, cannot take a healing secret counter", () => {
    let c = official({ expert: true, difficulty: "expert" });
    c = finish(launch(c), "won", (g) => {
      counters(g, CMO, 2);
      counters(g, CSO, 3);
      counters(g, CTO, 0);
      player(g, 0).hp = 3;
      player(g, 1).hp = 3;
    });
    expect(aos(c).log.joined).toEqual([]);
    // Chief Surveillance Officer has 3 (expert mode): it joins at setup.
    expect(aosHealOptions(c, 0)).toEqual([CMO, CTO]);
    // The first player's counter makes Chief Medical Officer join.
    expect(aosHealOptions(c, 1, [CMO])).toEqual([CTO]);
    expect(() => launch(c, { aos: { heal: [CMO, CMO] } })).toThrow(
      /has not joined the villain/,
    );
    c = launch(c, { aos: { heal: [CMO, CTO] } });
    expect(
      (c.game!.executiveBoard?.joined || []).map((p) => p.code).sort(),
    ).toEqual(["50181b", "50182b"]);
  });

  it("rejects an altered campaign log", () => {
    const c = official();
    const bad = (edit: (o: AosOfficialCampaign) => void) => {
      const next = structuredClone(c);
      edit(aos(next));
      return () => validateCampaign(next);
    };
    expect(
      bad((o) => (o.log.aim = [MEANS[0], MEANS[1], OPPORTUNITIES[0]])),
    ).toThrow(/Invalid campaign log/);
    expect(bad((o) => o.log.shield.pop())).toThrow(/Invalid campaign log/);
    expect(bad((o) => (o.log.secrets = [{ [CMO]: 1 }]))).toThrow(
      /Invalid campaign log/,
    );
    expect(bad((o) => (o.log.joined = ["01001"]))).toThrow(
      /Invalid campaign log/,
    );
    expect(bad((o) => (o.status = "lost"))).toThrow(/Invalid campaign log/);
  });
});

function codes(pieces: { code: string }[]) {
  return pieces.map((p) => p.code);
}
