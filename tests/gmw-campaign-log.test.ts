import { describe, expect, it } from "vitest";
import {
  GMW_CAMPAIGN_VILLAINS,
  buyGmwMarketCard,
  createCampaign,
  defaultCampaignStage,
  gmwHealing,
  gmwMarketOptions,
  gmwUnitsFor,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { gmwCampaignOutcome } from "../src/game/gmw-campaign";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, GmwOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

/** The Galaxy's Most Wanted's side of the official campaign union. */
const gmw = (c: Campaign) => c.official as GmwOfficialCampaign;
function official(expert = false, heroes = ["spider_man"]) {
  return createCampaign({
    name: "Galaxy's most wanted",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: GMW_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "gmw", expert },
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

describe("The Galaxy's Most Wanted official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...GMW_CAMPAIGN_VILLAINS,
    ]);
    expect(gmw(c).log).toEqual({
      players: [{ units: 0, market: [] }],
      collection: [],
      artifacts: [],
      headhunter: [],
    });
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("units follow each scenario's victory instructions", () => {
    const base = {
      victory: 0,
      minions: true,
      stage: "1A",
      mainThreat: 3,
      collectionSize: 2,
      collection: [],
      artifacts: [],
      headhunter: false,
      evasion: 2,
      remainingHP: [10],
      defeated: [false],
    };
    expect(gmwUnitsFor(0, base)).toBe(1);
    expect(
      gmwUnitsFor(0, { ...base, victory: 5, minions: false, stage: "1B" }),
    ).toBe(1 + 3 + 1 + 1);
    expect(gmwUnitsFor(1, { ...base, collectionSize: 1, mainThreat: 0 })).toBe(
      3,
    );
    expect(
      gmwUnitsFor(2, {
        ...base,
        victory: 1,
        artifacts: ["16127", "16128", "16129"],
      }),
    ).toBe(1 + 1 + 1);
    expect(gmwUnitsFor(3, { ...base, evasion: 1, stage: "1B" })).toBe(3);
  });

  it("follows every scenario's victory instructions to the campaign's end", () => {
    let c = launchCampaign(official(), "expert");
    expect(c.game?.villainId).toBe("brotherhood_of_badoon");
    expect(codes(c.game!.sideSchemes)).toContain("16178a");
    // Brotherhood of Badoon: units and the Headhunter mark.
    c = finish(c, "won", (g) => {
      g.minions = [];
      g.victoryDisplay = [makePiece(g, "16183"), makePiece(g, "16178a")];
      g.scheme = { ...g.scheme, code: "16061b" };
    });
    expect(gmw(c).log.players[0].units).toBe(1 + 3 + 1 + 1);
    expect(gmw(c).log.headhunter).toEqual([0]);
    // The Market: a card for this player's deck, once per campaign.
    expect(gmwMarketOptions(c, 0)).toContain("16169");
    expect(gmwMarketOptions(c, 0)).not.toContain("16174");
    c = buyGmwMarketCard(c, 0, "16169");
    expect(gmw(c).log.players[0]).toMatchObject({
      units: 1,
      market: ["16169"],
    });
    expect(() => buyGmwMarketCard(c, 0, "16169")).toThrow(/cannot buy/);
    expect(() => buyGmwMarketCard(c, 0, "16166")).toThrow(/cannot buy/);

    // Infiltrate the Museum: the Market card is in the deck, On the Hunt
    // joins the encounter deck; The Collection's player cards are recorded.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("infiltrate_the_museum");
    const deck = [...player(c.game!).deck, ...player(c.game!).hand];
    expect(codes(deck)).toContain("16169");
    expect(codes(c.game!.encounter.deck)).toEqual(
      expect.arrayContaining(["16183", "16184"]),
    );
    let collected = "";
    c = finish(c, "won", (g) => {
      const p = player(g).deck.shift()!;
      collected = p.code;
      g.collector!.collection = [p];
      g.scheme.threat = 0;
    });
    expect(gmw(c).log.collection).toEqual([{ seat: 0, code: collected }]);
    // 1 + 0 victory + ≤1 card in The Collection + no threat.
    expect(gmw(c).log.players[0].units).toBe(1 + 3);

    // Escape the Museum: the recorded card is removed from the game; the
    // Galactic Artifacts in the victory display are recorded.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("escape_the_museum");
    expect(codes(c.game!.removed)).toContain(collected);
    c = finish(c, "won", (g) => {
      g.victoryDisplay = [makePiece(g, "16127"), makePiece(g, "16130")];
    });
    expect(gmw(c).log.artifacts).toEqual(["16127", "16130"]);
    expect(gmw(c).log.players[0].units).toBe(4 + 1 + 1);

    // Nebula: the artifacts return; the Power Stone and evasion counters.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("nebula");
    expect(codes(c.game!.encounter.deck)).toEqual(
      expect.arrayContaining(["16127", "16130"]),
    );
    c = finish(c, "won", (g) => {
      const stone = makePiece(g, "16149");
      stone.attachedTo = `hero:${g.players[0].id}`;
      g.attachments = [
        ...g.attachments.filter((p) => p.code !== "16149"),
        stone,
      ];
      g.environments!.find((p) => p.code === "16093")!.counters = 2;
    });
    expect(gmw(c).log.powerStone).toBe(0);
    expect(gmw(c).log.evasion).toBe(2);

    // Ronan: You Stand Accused!, Pincer Maneuver and the optional Kree
    // Supremacy; a win ends the campaign.
    c = launchCampaign(c, "expert", { kreeSupremacy: true });
    expect(c.game?.villainId).toBe("ronan");
    expect(codes(c.game!.sideSchemes)).toEqual(
      expect.arrayContaining(["16112", "16182a"]),
    );
    expect(codes(c.game!.encounter.dealt)).toContain("16116");
    c = finish(c, "won");
    expect(gmw(c).status).toBe("won");
    expect(() => launchCampaign(c, "expert")).toThrow();
  });

  it("a loss changes nothing and can be retried", () => {
    let c = launchCampaign(official(), "expert");
    const log = structuredClone(gmw(c).log);
    c = finish(c, "lost");
    expect(gmw(c).log).toEqual(log);
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("brotherhood_of_badoon");
  });

  it("expert campaign: persistent damage, healing for a unit and defeated players", () => {
    let c = launchCampaign(
      official(true, ["spider_man", "she_hulk"]),
      "expert",
    );
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    const first = gmwUnitsFor(0, gmwCampaignOutcome(c.game!));
    expect(gmw(c).log.players[0]).toMatchObject({ hp: 4, units: first });
    expect(gmw(c).log.players[1]).toMatchObject({ defeated: true, units: 0 });
    expect(gmwHealing(c, 0)).toBe("optional");
    expect(gmwHealing(c, 1)).toBe("free");
    // Healing is chosen at setup and paid when the scenario is won.
    c = launchCampaign(c, "expert", { heal: [true, false] });
    expect(player(c.game!, 0).hp).toBe(10);
    expect(player(c.game!, 1).hp).toBe(
      seatView(c.game!, c.game!.players[1].id).player.hp,
    );
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 7;
    });
    const second = gmwUnitsFor(1, gmwCampaignOutcome(c.game!));
    expect(gmw(c).log.players[0].units).toBe(first - 1 + second);
    expect(gmw(c).log.players[1].units).toBe(second);
    expect(gmw(c).log.players[0].hp).toBe(7);
    expect(gmw(c).log.players[1].defeated).toBeUndefined();
    // Expert decks keep their aspect and basic cards.
    expect(() =>
      updateOfficialDecks(c, [{ heroId: "spider_man", aspect: "justice" }]),
    ).toThrow(/expert campaign/);
  });

  it("expert campaign: the recorded hit points start the next scenario", () => {
    let c = launchCampaign(official(true), "expert");
    c = finish(c, "won", (g) => {
      player(g).hp = 6;
    });
    c = launchCampaign(c, "expert");
    expect(player(c.game!).hp).toBe(6);
  });

  it("expert campaign: losing to Ronan loses the campaign", () => {
    let c = official(true);
    for (let stage = 0; stage < 4; stage++) {
      c = launchCampaign(c, "expert");
      c = finish(c, "won");
    }
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("ronan");
    expect(c.game!.scheme.threat).toBeGreaterThan(0);
    c = finish(c, "lost");
    expect(gmw(c).status).toBe("lost");
  });

  it("a standard campaign may change decks between scenarios", () => {
    let c = launchCampaign(official(), "expert");
    c = finish(c, "won");
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "protection" },
    ]);
    expect(c.heroes[0].aspect).toBe("protection");
  });
});
