import { describe, expect, it } from "vitest";
import {
  RORS_CAMPAIGN_VILLAINS,
  addCampaignDeckCard,
  campaignStage,
  chooseRorsRewards,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  campaignDeckCardOptions,
  campaignDeckNeedsCard,
  rorsHealing,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { deckCodes } from "../src/game/cards";
import { makePiece, newGame } from "../src/game/engine";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, RorsOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const SCANNER = "04156";
const CANNON = "04158";
const DEFENSE_UP = "04161a";
const DEFENSE_UP_B = "04161b";
const MOON_KNIGHT = "04097";
const BLACK_CAT = "01002";

/** The Rise of Red Skull's side of the official campaign union. */
const rors = (c: Campaign) => c.official as RorsOfficialCampaign | undefined;
function official(expert = false, heroes = ["spider_man"]) {
  return createCampaign({
    name: "Hydra rising",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: RORS_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "rors", expert },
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
const first = () => 0;

describe("The Rise of Red Skull official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...RORS_CAMPAIGN_VILLAINS,
    ]);
    expect(rors(c)?.log.players).toEqual([{ obligations: [], rescued: [] }]);
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("follows every scenario's victory instructions to the campaign's end", () => {
    let c = launchCampaign(official(), "expert");
    expect(c.game?.villainId).toBe("crossbones");
    // Crossbones: the Experimental attachments that entered the game, and
    // a Tech upgrade for each player.
    let entered: string[] = [];
    c = finish(c, "won", (g) => {
      g.crossbones!.weaponDeck.splice(0, 1);
      entered = ["04072", "04073", "04074", "04075"].filter(
        (code) => !g.crossbones!.weaponDeck.some((p) => p.code === code),
      );
    });
    expect(rors(c)?.log.experimental).toEqual(entered);
    expect(rors(c)?.pending).toEqual({ kind: "tech", seats: [0] });
    expect(() => launchCampaign(c, "expert")).toThrow(/rewards/);
    expect(() => chooseRorsRewards(c, { 0: DEFENSE_UP })).toThrow(/Tech/);
    c = chooseRorsRewards(c, { 0: SCANNER });
    expect(rors(c)?.log.players[0].tech).toBe(SCANNER);

    // Absorbing Man: the Tech upgrade begins in play and the weapons join
    // the encounter deck; delay counters and a Basic Condition upgrade.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("absorbing_man");
    expect(player(c.game!).inPlay.map((p) => p.code)).toContain(SCANNER);
    for (const code of entered)
      expect(c.game!.encounter.deck.map((p) => p.code)).toContain(code);
    c = finish(c, "won", (g) => {
      g.absorbingMan!.delay = 4;
    });
    expect(rors(c)?.log.delay).toBe(4);
    expect(rors(c)?.pending).toEqual({ kind: "basic", seats: [0] });
    c = chooseRorsRewards(c, { 0: DEFENSE_UP });
    expect(rors(c)?.log.players[0].condition).toBe(DEFENSE_UP);

    // Taskmaster: rescued allies join the deck.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("taskmaster");
    expect(player(c.game!).inPlay.map((p) => p.code)).toEqual(
      expect.arrayContaining([SCANNER, DEFENSE_UP]),
    );
    expect(player(c.game!).hp).toBe(13);
    c = finish(c, "won", (g) => {
      const ally = makePiece(g, MOON_KNIGHT);
      ally.ownerId = g.players[0].id;
      player(g).hand.push(ally);
    });
    expect(rors(c)?.log.players[0].rescued).toEqual([MOON_KNIGHT]);

    // Zola: with Hydra Prison gone, a hero may improve the upgrade.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("zola");
    const codes = [
      ...player(c.game!).deck,
      ...player(c.game!).hand,
      ...player(c.game!).inPlay,
    ].map((p) => p.code);
    expect(codes).toContain(MOON_KNIGHT);
    c = finish(c, "won", (g) => {
      player(g).form = "hero";
      g.sideSchemes = g.sideSchemes.filter((p) => p.code !== "04122");
      g.minions = [];
    });
    expect(rors(c)?.log.engaged).toEqual([]);
    expect(rors(c)?.pending).toEqual({ kind: "improved", seats: [0] });
    c = chooseRorsRewards(c, { 0: true });
    expect(rors(c)?.log.players[0].condition).toBe(DEFENSE_UP_B);

    // Red Skull: the recorded delay becomes threat on the main scheme.
    const plain = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "red_skull",
      modules: c.stages[4].modules,
      seed: 1,
    });
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("red_skull");
    expect(c.game!.scheme.threat).toBe(plain.scheme.threat + 4);
    c = finish(c, "won");
    expect(rors(c)?.status).toBe("won");
    expect(campaignStage(c)).toBe(5);
    expect(() => launchCampaign(c, "expert")).toThrow();
  });

  it("a loss changes nothing and can be retried; a Tech upgrade used in a win leaves the log", () => {
    let c = launchCampaign(official(), "expert");
    c = finish(c, "won");
    c = chooseRorsRewards(c, { 0: CANNON });
    c = launchCampaign(c, "expert");
    const log = structuredClone(rors(c)!.log);
    c = finish(c, "lost", (g) => {
      g.rorsCampaign!.removed.push({ playerId: g.players[0].id, code: CANNON });
    });
    expect(rors(c)?.log).toEqual(log);
    expect(campaignStage(c)).toBe(1);
    c = launchCampaign(c, "expert");
    c = finish(c, "won", (g) => {
      g.rorsCampaign!.removed.push({ playerId: g.players[0].id, code: CANNON });
    });
    expect(rors(c)?.log.players[0].tech).toBeUndefined();
    expect(rors(c)?.log.removed).toEqual([CANNON]);
  });

  it("expert campaign: persistent damage, healing obligations, defeated players and Red Skull's stakes", () => {
    let c = launchCampaign(
      official(true, ["spider_man", "she_hulk"]),
      "expert",
    );
    expect(rorsHealing(c, 0)).toBe("none");
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 25;
      player(g, 1).hp = 0;
      g.players[1].eliminated = true;
    });
    // Spider-Man's 10 base hit points cap the record; She-Hulk was defeated.
    expect(rors(c)?.log.players[0].hp).toBe(10);
    expect(rors(c)?.log.players[1]).toMatchObject({ defeated: true });
    expect(rors(c)?.pending).toEqual({ kind: "tech", seats: [0] });
    c = chooseRorsRewards(c, { 0: SCANNER });
    // At full hit points there is nothing to heal.
    expect(rorsHealing(c, 0)).toBe("none");
    expect(rorsHealing(c, 1)).toBe("required");

    c = finish(
      launchCampaign(c, "expert", { heal: [false, false], random: first }),
      "won",
      (g) => {
        // The recorded hit points; the defeated player healed with an
        // obligation from their set.
        expect(player(g, 0).hp).toBe(10);
        expect(g.rorsCampaign?.setup?.seats[1].obligations).toEqual(["04163"]);
        player(g, 0).hp = 6;
      },
    );
    expect(rors(c)?.log.players[0].hp).toBe(6);
    expect(rors(c)?.log.players[1].obligations).toEqual(["04163"]);
    expect(rors(c)?.log.players[1].defeated).toBeUndefined();
    c = chooseRorsRewards(c, { 0: null, 1: null });
    expect(rorsHealing(c, 0)).toBe("optional");

    // Healing replaces the recorded hit points with full health.
    c = launchCampaign(c, "expert", { heal: [true, false], random: first });
    expect(player(c.game!, 0).hp).toBe(10);
    expect(c.game!.rorsCampaign?.setup?.seats[0].obligations).toEqual([
      "04163",
    ]);
    c = finish(c, "won");
    expect(rors(c)?.log.players[0].obligations).toEqual(["04163"]);

    c = launchCampaign(c, "expert", { heal: [false, false] });
    c = finish(c, "won", (g) => {
      const m = makePiece(g, "01103");
      m.engagedWith = g.players[1].id;
      g.minions = [m];
      g.sideSchemes = g.sideSchemes.filter((p) => p.code !== "04122");
    });
    expect(rors(c)?.log.engaged).toEqual([1]);
    // Red Skull: delay per player, an encounter card for the engaged
    // player, and a loss ends the campaign.
    c = launchCampaign(c, "expert", { heal: [false, false] });
    expect(c.game!.rorsCampaign?.setup).toMatchObject({
      dealEncounter: [1],
      mainSchemeThreat: 0,
    });
    c = finish(c, "lost");
    expect(rors(c)?.status).toBe("lost");
    expect(() => launchCampaign(c, "expert")).toThrow(/over/);
  });

  it("Hydra Prison removes its allies from the campaign; a deck below the minimum gains a card", () => {
    let c = launchCampaign(official(), "expert");
    c = chooseRorsRewards(finish(c, "won"), { 0: SCANNER });
    c = chooseRorsRewards(finish(launchCampaign(c, "expert"), "won"), {
      0: null,
    });
    c = finish(launchCampaign(c, "expert"), "won");
    c = launchCampaign(c, "expert");
    c = finish(c, "won", (g) => {
      // Zola's setup puts Hydra Prison into play; Black Cat is underneath.
      const prison = g.sideSchemes.find((p) => p.code === "04122")!;
      const cat = makePiece(g, BLACK_CAT);
      cat.ownerId = g.players[0].id;
      prison.captured = [cat];
    });
    expect(rors(c)?.log.removedAllies).toEqual([{ seat: 0, code: BLACK_CAT }]);
    expect(rors(c)?.pending).toBeUndefined();
    expect(c.heroes[0].deckCards).not.toContain(BLACK_CAT);
    expect(campaignDeckNeedsCard(c, 0)).toBe(true);
    expect(() => launchCampaign(c, "expert")).toThrow(/Add a card/);
    const options = campaignDeckCardOptions(c, 0);
    expect(options).not.toContain(BLACK_CAT);
    c = addCampaignDeckCard(c, 0, options[0]);
    expect(campaignDeckNeedsCard(c, 0)).toBe(false);
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("red_skull");
    const codes = [
      ...player(c.game!).deck,
      ...player(c.game!).hand,
      ...player(c.game!).inPlay,
    ].map((p) => p.code);
    expect(codes).not.toContain(BLACK_CAT);
  });

  it("between scenarios a player may change aspects and deck contents, keeping the identity", () => {
    let c = launchCampaign(official(), "expert");
    c = chooseRorsRewards(finish(c, "won"), { 0: SCANNER });
    const aggression = deckCodes("spider_man", "aggression");
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "aggression", deckCards: aggression },
    ]);
    expect(c.heroes[0].aspect).toBe("aggression");
    expect(c.heroes[0].deckCards).toEqual(aggression);
    expect(() =>
      updateOfficialDecks(c, [{ heroId: "hulk", aspect: "aggression" }]),
    ).toThrow(/heroes/);
    c = launchCampaign(c, "expert");
    expect(c.game?.players[0].aspect).toBe("aggression");
    expect(player(c.game!).inPlay.map((p) => p.code)).toContain(SCANNER);
    expect(() =>
      updateOfficialDecks(c, [{ heroId: "spider_man", aspect: "justice" }]),
    ).toThrow(/Finish/);
  });
});
