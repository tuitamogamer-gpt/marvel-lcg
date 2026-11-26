import { describe, expect, it } from "vitest";
import {
  AOA_CAMPAIGN_VILLAINS,
  aoaHealing,
  aoaRewardOptions,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  validateCampaign,
} from "../src/campaigns";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { AoaOfficialCampaign, Campaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const SEATTLE = "45166a";
const EVACUATE = "45167a";
const SABOTAGE = "45168a";
const LOST_MUTANTS = "45169a";
const PROFESSOR = "45170a";
const DESTINY = "45172";
const BLINK = "45173";
const DESPERATE = "45176";
const SEA_WALL = "45177";
const REFUGEES = "45178";
const OVERSEERS = ["45179a", "45180a", "45181a", "45182a", "45183a"];

/** Age of Apocalypse's side of the official campaign union. */
const aoa = (c: Campaign) => c.official as AoaOfficialCampaign;
function official(expert = false, heroes = ["spider_man", "she_hulk"]) {
  return createCampaign({
    name: "Age of Apocalypse",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: AOA_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "aoa", expert },
  });
}
const launch = (
  c: Campaign,
  extra: Parameters<typeof launchCampaign>[2] = {},
) => launchCampaign(c, "expert", extra);
/** Finish the current mission, adjusting the final table first. */
function finish(
  c: Campaign,
  outcome: "won" | "lost",
  edit?: (g: GameState) => void,
) {
  const g = { ...reload(c.game!), phase: outcome, review: null } as GameState;
  edit?.(g);
  return recordCampaignGame(c, g);
}
const player = (g: GameState, i = 0) => seatView(g, g.players[i].id).player;
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
/** Win the next scenario with this mission, defeated or not. */
function win(c: Campaign, mission: string, ok: boolean) {
  c = launch(c);
  return finish(c, "won", (g) => {
    g.aoaCampaign!.mission = mission;
    g.aoaCampaign!.missionDefeated = ok;
  });
}
/** This game's mission was defeated (and its Overseer, optionally). */
const defeated =
  (overseer = false) =>
  (g: GameState) => {
    g.aoaCampaign!.missionDefeated = true;
    if (overseer) g.aoaCampaign!.overseerDefeated = true;
  };

describe("Age of Apocalypse official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...AOA_CAMPAIGN_VILLAINS,
    ]);
    expect(aoa(c).log).toEqual({
      players: [{}, {}],
      missions: {},
      overseers: [],
    });
    validateCampaign(c);
  });

  it("strikes each played mission and defeated Overseer, and offers their rewards", () => {
    let c = launch(official());
    const first = c.game!.aoaCampaign!;
    expect(first.setup.missions).toHaveLength(4);
    expect(first.setup.overseers).toHaveLength(5);
    // A loss changes nothing: the scenario is retried.
    c = finish(c, "lost", defeated(true));
    expect(aoa(c).log.missions).toEqual({});
    c = launch(c);
    const mission = c.game!.aoaCampaign!.mission!;
    const overseer = c.game!.aoaCampaign!.overseer!;
    c = finish(c, "won", defeated(true));
    expect(aoa(c).log.missions).toEqual({ [mission]: "defeated" });
    expect(aoa(c).log.overseers).toEqual([overseer]);
    // The next scenario picks among the others.
    c = launch(c);
    expect(c.game!.aoaCampaign!.setup.missions).not.toContain(mission);
    expect(c.game!.aoaCampaign!.setup.overseers).not.toContain(overseer);
    expect(c.game!.villainId).toBe("four_horsemen");
    // Not defeated: struck all the same.
    const second = c.game!.aoaCampaign!.mission!;
    c = finish(c, "won");
    expect(aoa(c).log.missions[second]).toBe("failed");
    expect(aoa(c).log.overseers).toHaveLength(1);
    validateCampaign(c);
    expect(parseCampaignBackup(JSON.stringify([c]))[0]).toEqual(c);
  });

  it("each mission's defeated and not defeated instructions shape later games", () => {
    // Liberate the Seattle Core defeated: each player may shuffle Desperate
    // Measures; Sabotage the Sea Wall not defeated: the Sea Wall joins.
    let c = win(win(official(), SEATTLE, true), SABOTAGE, false);
    expect(aoa(c).log.missions).toEqual({
      [SEATTLE]: "defeated",
      [SABOTAGE]: "failed",
    });
    let next = launch(c, { aoa: { desperate: [true, false] } });
    let g = next.game!;
    expect(codes(player(g, 0).deck)).toContain(DESPERATE);
    expect(codes(player(g, 1).deck)).not.toContain(DESPERATE);
    expect(codes(g.encounter.deck)).toContain(SEA_WALL);
    expect(g.aoaCampaign!.setup.missions.sort()).toEqual(
      [EVACUATE, LOST_MUTANTS].sort(),
    );
    // Evacuate Survivors not defeated: Panicked Refugees in every deck.
    c = win(official(), EVACUATE, false);
    g = launch(c).game!;
    expect(codes(player(g, 0).deck)).toContain(REFUGEES);
    expect(codes(player(g, 1).deck)).toContain(REFUGEES);
    // Find Lost Mutants defeated: each player chooses a different campaign
    // ally for the rest of the campaign; Evacuate Survivors, an upgrade.
    const lost = win(win(official(), LOST_MUTANTS, true), EVACUATE, true);
    expect(aoaRewardOptions(lost, 0, "ally").map((x) => x.code)).toContain(
      DESTINY,
    );
    expect(aoaRewardOptions(lost, 0, "support")).toEqual([]);
    expect(aoaRewardOptions(lost, 0, "upgrade").length).toBeGreaterThan(0);
    const upgrade = aoaRewardOptions(lost, 1, "upgrade")[0].code;
    next = launch(lost, {
      aoa: { rewards: [{ ally: DESTINY }, { ally: BLINK, upgrade }] },
    });
    expect(aoa(next).log.players).toEqual([
      { ally: DESTINY },
      { ally: BLINK, upgrade },
    ]);
    expect(aoaRewardOptions(next, 1, "ally").map((x) => x.code)).not.toContain(
      DESTINY,
    );
    g = next.game!;
    expect(codes(player(g, 0).deck)).toContain(DESTINY);
    expect(codes(player(g, 1).deck)).toContain(BLINK);
    expect(codes(player(g, 1).deck)).toContain(upgrade);
    // The same ally cannot be chosen twice.
    expect(() =>
      launch(lost, {
        aoa: { rewards: [{ ally: DESTINY }, { ally: DESTINY }] },
      }),
    ).toThrow(/reward card/);
  });

  it("En Sabah Nur: Protect the Professor decides the campaign", () => {
    let c = official();
    for (const [mission, ok] of [
      [SEATTLE, true],
      [EVACUATE, false],
      [SABOTAGE, true],
      [LOST_MUTANTS, false],
    ] as const)
      c = win(c, mission, ok);
    validateCampaign(c);
    c = launch(c);
    expect(c.game!.villainId).toBe("en_sabah_nur");
    expect(c.game!.aoaCampaign!.mission).toBe(PROFESSOR);
    // A lost game is retried.
    expect(aoa(finish(c, "lost")).status).toBeUndefined();
    expect(aoa(finish(c, "won", defeated())).status).toBe("won");
    expect(aoa(finish(c, "won")).status).toBe("lost");
    c = finish(c, "won");
    expect(() => launch(c)).toThrow(/over|complete/);
  });

  it("expert campaign: hit points carry over and 3 threat on the mission heals or brings a defeated player back", () => {
    let c = launch(official(true));
    c = finish(c, "won", (g) => {
      defeated()(g);
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    expect(aoa(c).log.players[0].hp).toBe(4);
    expect(aoa(c).log.players[1].defeated).toBe(true);
    expect(aoaHealing(c, 0)).toBe("optional");
    expect(aoaHealing(c, 1)).toBe("required");
    c = launch(c);
    const g = c.game!;
    expect(player(g, 0).hp).toBe(4);
    expect(g.aoaCampaign!.setup.seats[1].heal).toBe(true);
    // 5 per hero, and 3 for the returning player.
    expect(
      g.aoaCampaign!.area.find((p) => p.code.startsWith("4516"))!.counters,
    ).toBe(13);
  });
});
