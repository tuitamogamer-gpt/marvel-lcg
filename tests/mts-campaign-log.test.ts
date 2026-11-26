import { describe, expect, it } from "vitest";
import {
  MTS_CAMPAIGN_VILLAINS,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  mtsHealing,
  mtsRecordsFor,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, MtsOfficialCampaign } from "../src/campaigns";
import type { MtsCampaignOutcome } from "../src/game/mts-campaign";
import type { GameState } from "../src/game/types";

/** The Mad Titan's Shadow's side of the official campaign union. */
const mts = (c: Campaign) => c.official as MtsOfficialCampaign;
function official(expert = false, heroes = ["spider_man"]) {
  return createCampaign({
    name: "Mad Titan's shadow",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: MTS_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "mts", expert },
  });
}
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
const everywhere = (g: GameState, i = 0) => {
  const p = player(g, i);
  return codes([...p.deck, ...p.hand, ...p.discard, ...p.inPlay]);
};

describe("The Mad Titan's Shadow official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...MTS_CAMPAIGN_VILLAINS,
    ]);
    expect(mts(c).log).toEqual({ players: [{}], records: [] });
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...mts(c),
          log: { players: [{}], records: ["odin", "odin"] },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("each victory checks its boxes", () => {
    const base: MtsCampaignOutcome = {
      landingPad: false,
      knowhere: false,
      shawarmaPlace: false,
      blackSwan: true,
      towerDamaged: false,
      protocols: true,
      stones: false,
      nornStones: false,
      armor: false,
      remainingHP: [10],
      defeated: [false],
    };
    expect(mtsRecordsFor(0, base)).toEqual([]);
    expect(
      mtsRecordsFor(0, { ...base, landingPad: true, knowhere: true }),
    ).toEqual(["cosmo", "securityBreach"]);
    // Black Swan is added unless she is in the victory display.
    expect(mtsRecordsFor(1, base)).toEqual([]);
    expect(
      mtsRecordsFor(1, {
        ...base,
        shawarmaPlace: true,
        blackSwan: false,
        towerDamaged: true,
      }),
    ).toEqual(["shawarma", "blackSwan", "towerDamaged"]);
    // System Shock is added unless Defensive Protocols is in the display.
    expect(mtsRecordsFor(2, base)).toEqual([]);
    expect(
      mtsRecordsFor(2, { ...base, protocols: false, stones: true }),
    ).toEqual(["systemShock", "stones"]);
    expect(
      mtsRecordsFor(3, { ...base, nornStones: true, armor: true }),
    ).toEqual(["nornStone", "odin"]);
  });

  it("follows every scenario's campaign instructions to the campaign's end", () => {
    let c = launchCampaign(official(), "expert");
    expect(c.game?.villainId).toBe("ebony_maw");
    expect(codes(c.game!.sideSchemes)).toContain("21180a");
    expect(codes(c.game!.encounter.deck)).toContain("21181");
    // Ebony Maw: the Landing Pad was defeated and Attack on Knowhere 1B
    // was completed.
    c = finish(c, "won", (g) => {
      g.mtsCampaign!.defeated.push("21180a");
      g.ebonyMaw!.currentMain.code = "21075b";
    });
    expect(mts(c).log.records).toEqual(["cosmo", "securityBreach"]);

    // Tower Defense: Security Breach returns; the Shawarma Place is put
    // into play.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("tower_defense");
    expect(codes(c.game!.sideSchemes)).toContain("21182a");
    expect(codes(c.game!.encounter.deck)).toContain("21181");
    c = finish(c, "won", (g) => {
      g.mtsCampaign!.defeated.push("21182a");
      g.environments!.find((p) => p.code === "21100a")!.code = "21100b";
    });
    expect(mts(c).log.records).toEqual([
      "cosmo",
      "securityBreach",
      "shawarma",
      "blackSwan",
      "towerDamaged",
    ]);

    // Thanos: Hack Sanctuary's Computer; the rest follows the opening
    // hands (tested with the cards).
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("thanos");
    expect(codes(c.game!.sideSchemes)).toContain("21184a");
    expect(c.game!.mtsCampaign?.setup?.records).toContain("cosmo");
    c = finish(c, "won", (g) => {
      g.thanos!.currentMain.code = "21115b";
    });
    expect(mts(c).log.records).toEqual(
      expect.arrayContaining(["systemShock", "stones"]),
    );

    // Hela: Find the Norn Stones and Summoned Back.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("hela");
    expect(codes(c.game!.sideSchemes)).toContain("21186a");
    expect(codes(c.game!.encounter.deck)).toContain("21188");
    c = finish(c, "won", (g) => {
      g.mtsCampaign!.defeated.push("21186a");
      g.victoryDisplay = [...(g.victoryDisplay || []), makePiece(g, "21186b")];
    });
    expect(mts(c).log.records).toEqual(
      expect.arrayContaining(["nornStone", "odin"]),
    );

    // Loki: Open the Dungeons; a win ends the campaign.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("loki");
    expect(codes(c.game!.sideSchemes)).toContain("21189a");
    expect(c.game!.mtsCampaign?.setup?.records).toEqual(
      expect.arrayContaining(["nornStone", "odin"]),
    );
    c = finish(c, "won");
    expect(mts(c).status).toBe("won");
    expect(() => launchCampaign(c, "expert")).toThrow();
  });

  it("a loss changes nothing and can be retried", () => {
    let c = launchCampaign(official(), "expert");
    const log = structuredClone(mts(c).log);
    c = finish(c, "lost");
    expect(mts(c).log).toEqual(log);
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("ebony_maw");
  });

  it("expert campaign: persistent damage, healing by an acceleration token and defeated players", () => {
    let c = launchCampaign(
      official(true, ["spider_man", "she_hulk"]),
      "expert",
    );
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    expect(mts(c).log.players[0]).toEqual({ hp: 4 });
    expect(mts(c).log.players[1]).toEqual({ defeated: true });
    expect(mtsHealing(c, 0)).toBe("optional");
    expect(mtsHealing(c, 1)).toBe("required");
    // A wounded player who does not heal keeps the recorded hit points.
    let kept = launchCampaign(c, "expert");
    expect(player(kept.game!, 0).hp).toBe(4);
    expect(kept.game!.mtsCampaign?.setup?.seats[1]).toEqual({ healed: true });
    kept = finish(kept, "lost");
    // Healing places an acceleration token for each player who heals.
    c = launchCampaign(kept, "expert", { heal: [true, false] });
    expect(player(c.game!, 0).hp).toBe(10);
    expect(c.game!.mtsCampaign?.setup?.seats).toEqual([
      { healed: true },
      { healed: true },
    ]);
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 7;
    });
    expect(mts(c).log.players[0].hp).toBe(7);
    expect(mts(c).log.players[1].defeated).toBeUndefined();
  });

  it("expert campaign: the recorded hit points start the next scenario, capped at full", () => {
    let c = launchCampaign(official(true), "expert");
    c = finish(c, "won", (g) => {
      player(g).hp = 6;
    });
    c = launchCampaign(c, "expert");
    expect(player(c.game!).hp).toBe(6);
    c = finish(c, "won", (g) => {
      player(g).hp = 99;
    });
    expect(mts(c).log.players[0].hp).toBe(10);
  });

  it("expert campaign: losing to Loki loses the campaign", () => {
    let c = official(true);
    for (let stage = 0; stage < 4; stage++) {
      c = launchCampaign(c, "expert");
      c = finish(c, "won");
    }
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("loki");
    c = finish(c, "lost");
    expect(mts(c).status).toBe("lost");
  });

  it("decks may change between scenarios, in an expert campaign too", () => {
    let c = launchCampaign(official(true), "expert");
    c = finish(c, "won");
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "protection" },
    ]);
    expect(c.heroes[0].aspect).toBe("protection");
    c = launchCampaign(c, "expert");
    expect(everywhere(c.game!)).not.toContain("21183");
  });
});
