import { describe, expect, it } from "vitest";
import {
  FNE_CAMPAIGN_VILLAINS,
  addCampaignDeckCard,
  campaignDeckCardOptions,
  campaignDeckNeedsCard,
  campaignStage,
  createCampaign,
  defaultCampaignStage,
  fneAvailableScenarios,
  fneHealing,
  fneRecover,
  fneVillainOptions,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, FneOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const RACKET = "fne_protection_racket";
const GETAWAY = "fne_the_getaway";
const HEIST = "fne_art_museum_heist";
const RAFT = "fne_the_raft_breakout";
const PRESSES = "fne_stop_the_presses";
const KINGPIN = "fne_kingpin";
const FIVE = [RACKET, GETAWAY, HEIST, RAFT, PRESSES];
const BLACK_CAT = "01002";

/** A seeded random source: the same draws every run. */
function seeded(seed = 7) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}
/** Random choices take the first entry (an Underling at random). */
const firstPick = () => 0;
/** Draws keep the log's order: the shuffle swaps nothing. */
const inOrder = () => 0.999999;
const fne = (c: Campaign) => c.official as FneOfficialCampaign;
function official(expert = false, random: () => number = inOrder) {
  return createCampaign({
    name: "Fear No Evil",
    heroes: ["spider_man", "she_hulk"].map((heroId) => ({
      heroId,
      aspect: "justice" as const,
    })),
    stages: FNE_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "fne", expert },
    random,
  });
}
const launch = (
  c: Campaign,
  choices: Parameters<typeof launchCampaign>[2] = {},
) => launchCampaign(c, "expert", { random: firstPick, ...choices });
/** Finish the current game, adjusting the final table first. */
function finish(
  c: Campaign,
  outcome: "won" | "lost",
  edit?: (g: GameState) => void,
  random: () => number = inOrder,
) {
  const g = { ...reload(c.game!), phase: outcome, review: null } as GameState;
  edit?.(g);
  return recordCampaignGame(c, g, random);
}
const player = (g: GameState, i = 0) => seatView(g, g.players[i].id).player;
/** Take a card out of a player's deck or hand. */
function take(g: GameState, code: string, i = 0) {
  const p = player(g, i);
  const card = [...p.deck, ...p.hand].find((q) => q.code === code)!;
  p.deck = p.deck.filter((q) => q !== card);
  p.hand = p.hand.filter((q) => q !== card);
  return card;
}
const row = (c: Campaign, id: string) => fne(c).log.scenarios[id] || {};
/** Play this scenario to the given outcome. */
function play(
  c: Campaign,
  scenario: string,
  outcome: "won" | "lost" = "won",
  edit?: (g: GameState) => void,
) {
  return finish(launch(c, { fne: { scenario } }), outcome, edit);
}

describe("Fear No Evil official campaign log", () => {
  it("creates the six-scenario campaign and draws the first campaign setup's environments", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([...FIVE, KINGPIN]);
    const log = fne(c).log;
    expect(log.players).toEqual([{}, {}]);
    expect(log.removed).toEqual([]);
    // Two environments are drawn and their scenarios progressed.
    expect(log.drawn).toHaveLength(2);
    for (const id of log.drawn) expect(log.scenarios[id].marks).toBe(1);
    expect(campaignStage(c)).toBe(0);
    expect(fneAvailableScenarios(c)).toEqual(FIVE);
    validateCampaign(c);
    expect(parseCampaignBackup(JSON.stringify([c]))[0]).toEqual(c);
  });

  it("the group chooses any open scenario; its Underling is recorded and kept for a replay", () => {
    let c = official();
    expect(() => launch(c)).toThrow(/Choose a scenario/);
    // First playthrough: Hammerhead is next in the rulebook's list.
    expect(fneVillainOptions(c, HEIST).next).toEqual(["hammerhead"]);
    expect(() =>
      launch(c, { fne: { scenario: HEIST, villain: "electro" } }),
    ).toThrow(/next Underling/);
    c = launch(c, { fne: { scenario: HEIST, villain: "hammerhead" } });
    expect(c.game!.villainId).toBe(HEIST);
    expect(c.game!.fearNoEvil!.underling).toBe("hammerhead");
    expect(c.game!.campaign!.stage).toBe(FNE_CAMPAIGN_VILLAINS.indexOf(HEIST));
    expect(row(c, HEIST).villain).toBe("hammerhead");
    // A lost game keeps the recorded villain for that scenario.
    c = finish(c, "lost");
    expect(fneVillainOptions(c, HEIST).forced).toBe("hammerhead");
    expect(fneVillainOptions(c, GETAWAY).next).toEqual(["bullseye"]);
    c = launch(c, { fne: { scenario: HEIST, villain: "bullseye" } });
    expect(c.game!.fearNoEvil!.underling).toBe("hammerhead");
    // Left out, an Underling not yet recorded is chosen at random.
    c = finish(c, "won");
    c = launch(c, { fne: { scenario: RAFT } });
    expect(["bullseye", "electro", "purple_man", "typhoid_mary"]).toContain(
      c.game!.fearNoEvil!.underling,
    );
    validateCampaign(c);
  });

  it("after Hammerhead, Bullseye and Electro, the first playthrough offers Purple Man or Typhoid Mary", () => {
    let c = official();
    for (const [scenario, villain] of [
      [RACKET, "hammerhead"],
      [GETAWAY, "bullseye"],
      [HEIST, "electro"],
    ] as const) {
      const open = fneAvailableScenarios(c);
      const target = open.includes(scenario) ? scenario : open[0];
      c = finish(launch(c, { fne: { scenario: target, villain } }), "won");
    }
    const open = fneAvailableScenarios(c).filter((id) => id !== KINGPIN);
    if (open.length)
      expect(fneVillainOptions(c, open[0]).next.sort()).toEqual([
        "purple_man",
        "typhoid_mary",
      ]);
  });

  it("a win completes the scenario and records Trust Established, Mary Defeated and the removed titles; a standard loss only redraws", () => {
    let c = official();
    const before = fne(c).log.scenarios;
    c = play(c, HEIST, "won", (g) => {
      g.environments = [...(g.environments || [])];
      g.fearNoEvil!.psyche = { damage: 1, threat: 2 };
      g.environments.push({
        id: "psyche",
        code: "60112",
        exhausted: false,
        damage: 0,
        counters: 0,
        tough: false,
        stunned: false,
        confused: false,
      });
      g.victoryDisplay = [
        ...(g.victoryDisplay || []),
        {
          id: "mary",
          code: "60210b",
          exhausted: false,
          damage: 0,
          counters: 0,
          tough: false,
          stunned: false,
          confused: false,
        },
      ];
      g.removed.push(take(g, BLACK_CAT));
    });
    const log = fne(c).log;
    expect(row(c, HEIST).status).toBe("completed");
    expect(log.trust).toBe(true);
    expect(log.maryDefeated).toBe(true);
    expect(log.removed).toEqual(["Black Cat"]);
    // Each deck loses the removed titles, kept for the deck rules.
    expect(c.heroes[0].deckCards).not.toContain(BLACK_CAT);
    expect(log.players[0].removedCards).toEqual([BLACK_CAT]);
    // The next campaign setup drew two more environments.
    expect(log.drawn).toHaveLength(2);
    expect(log.drawn).not.toContain(HEIST);
    expect(campaignStage(c)).toBeGreaterThanOrEqual(1);
    // The first deck fell below its minimum: it gains a card.
    c = addCampaignDeckCard(c, 0, campaignDeckCardOptions(c, 0)[0]);
    // A standard loss changes nothing but the next draw.
    const open = fneAvailableScenarios(c);
    const lostAt = open[0];
    const marks = row(c, lostAt).marks || 0;
    const drawnNext = fne(play(c, lostAt, "lost")).log;
    expect(drawnNext.scenarios[lostAt].status).not.toBe("completed");
    expect(
      (drawnNext.scenarios[lostAt].marks || 0) - marks,
    ).toBeLessThanOrEqual(1);
    expect(before).toBeTruthy();
    validateCampaign(c);
  });

  it("three progress marks fail a scenario, and Kingpin comes once every scenario is resolved", () => {
    let c = official();
    // With draws in log order, Protection Racket and The Getaway take a mark
    // each campaign setup until they fail.
    expect(fne(c).log.drawn).toEqual([RACKET, GETAWAY]);
    c = play(c, HEIST);
    expect(row(c, RACKET).marks).toBe(2);
    expect(row(c, GETAWAY).marks).toBe(2);
    c = play(c, RAFT);
    expect(row(c, RACKET).status).toBe("failed");
    expect(row(c, GETAWAY).status).toBe("failed");
    expect(fneAvailableScenarios(c)).toEqual([PRESSES]);
    c = play(c, PRESSES);
    expect(row(c, PRESSES).status).toBe("completed");
    expect(fne(c).log.drawn).toEqual([]);
    expect(fneAvailableScenarios(c)).toEqual([KINGPIN]);
    expect(campaignStage(c)).toBe(5);
    // The launch now takes Kingpin without a choice, with each environment
    // on its side.
    c = launch(c);
    expect(c.game!.villainId).toBe(KINGPIN);
    expect(c.game!.fneCampaign!.setup.environments.sort()).toEqual(
      ["60205a", "60206b", "60207b", "60208a", "60209a"].sort(),
    );
    // Standard: a loss replays Kingpin; a win ends the campaign.
    expect(finish(c, "lost").official!.status).toBeUndefined();
    c = finish(c, "won");
    expect(fne(c).status).toBe("won");
    expect(campaignStage(c)).toBe(6);
    expect(() => launch(c)).toThrow(/complete|over/);
  });

  it("the last scenario left is drawn alone and gains two marks: it fails if it was marked before", () => {
    let c = official();
    c = play(c, RACKET);
    expect(fne(c).log.drawn).toEqual([GETAWAY, HEIST]);
    c = play(c, GETAWAY);
    expect(fne(c).log.drawn).toEqual([HEIST, RAFT]);
    c = play(c, HEIST);
    expect(fne(c).log.drawn).toEqual([RAFT, PRESSES]);
    expect(row(c, PRESSES).marks).toBe(1);
    c = play(c, RAFT);
    expect(fne(c).log.drawn).toEqual([PRESSES]);
    expect(row(c, PRESSES)).toMatchObject({ marks: 3, status: "failed" });
    expect(fneAvailableScenarios(c)).toEqual([KINGPIN]);
  });

  it("expert campaign: a loss progresses the scenario, and Kingpin flips a Completed environment or ends the campaign", () => {
    let c = official(true);
    const marks = row(c, HEIST).marks || 0;
    c = play(c, HEIST, "lost");
    // Progressed by the loss (the draw may have added another mark too).
    expect(row(c, HEIST).marks || 0).toBeGreaterThanOrEqual(marks + 1);
    // Resolve everything: complete what is open until Kingpin.
    for (let n = 0; n < 12 && fneAvailableScenarios(c)[0] !== KINGPIN; n++)
      c = play(c, fneAvailableScenarios(c)[0]);
    expect(fneAvailableScenarios(c)).toEqual([KINGPIN]);
    const completed = FIVE.filter((id) => row(c, id).status === "completed");
    expect(completed.length).toBeGreaterThan(0);
    c = launch(c);
    c = finish(c, "lost");
    expect(fne(c).flip).toBe(true);
    expect(() => launch(c)).toThrow(/Completed environment/);
    c = launch(c, { fne: { flip: completed[0] } });
    expect(row(c, completed[0]).status).toBe("failed");
    expect(fne(c).flip).toBeUndefined();
    expect(c.game!.villainId).toBe(KINGPIN);
    // With every Completed environment flipped, a loss ends the campaign.
    for (const id of completed.slice(1)) {
      c = finish(c, "lost");
      c = launch(c, { fne: { flip: id } });
    }
    c = finish(c, "lost");
    expect(fne(c).status).toBe("lost");
    validateCampaign(c);
  });

  it("expert campaign: hit points after each game, and a facedown encounter card heals REC (required after being defeated)", () => {
    let c = official(true);
    expect(fneHealing(c, 0)).toBe("none");
    c = play(c, HEIST, "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    expect(fne(c).log.players[0].hp).toBe(4);
    expect(fne(c).log.players[1]).toMatchObject({ hp: 0, defeated: true });
    expect(fneHealing(c, 0)).toBe("optional");
    expect(fneHealing(c, 1)).toBe("required");
    const open = fneAvailableScenarios(c)[0];
    let next = launch(c, { fne: { scenario: open }, heal: [false, false] });
    let g = next.game!;
    expect(player(g, 0).hp).toBe(4);
    expect(player(g, 1).hp).toBe(fneRecover("she_hulk"));
    expect(g.fneCampaign!.setup.seats).toEqual([
      { hp: 4 },
      { hp: 0, heal: fneRecover("she_hulk") },
    ]);
    next = launch(c, { fne: { scenario: open }, heal: [true, false] });
    g = next.game!;
    expect(player(g, 0).hp).toBe(4 + fneRecover("spider_man"));
    // A lost game records the hit points too.
    c = finish(next, "lost", (gg) => {
      player(gg, 0).hp = 2;
    });
    expect(fne(c).log.players[0].hp).toBe(2);
  });

  it("Trust Established and Mary not defeated: Typhoid Mary joins the chosen player", () => {
    let c = play(official(), HEIST, "won", (g) => {
      g.fearNoEvil!.psyche = { damage: 0, threat: 3 };
      g.environments = [
        ...(g.environments || []),
        {
          id: "psyche",
          code: "60112",
          exhausted: false,
          damage: 0,
          counters: 0,
          tough: false,
          stunned: false,
          confused: false,
        },
      ];
    });
    expect(fne(c).log.trust).toBe(true);
    const open = fneAvailableScenarios(c)[0];
    c = launch(c, { fne: { scenario: open, mary: 1 } });
    const g = c.game!;
    expect(g.fneCampaign!.setup.mary).toBe(1);
    expect(player(g, 1).inPlay.some((p) => p.code === "60210a")).toBe(true);
  });

  it("a deck below its minimum after the removed titles gains a card before the next game", () => {
    let c = official();
    // Trim the first deck to exactly 40 cards, Black Cat included.
    const deck = c.heroes[0].deckCards;
    expect(deck).toContain(BLACK_CAT);
    c = play(c, HEIST, "won", (g) => {
      g.removed.push(take(g, BLACK_CAT));
    });
    expect(fne(c).log.removed).toEqual(["Black Cat"]);
    expect(campaignDeckNeedsCard(c, 0)).toBe(true);
    expect(() =>
      launch(c, { fne: { scenario: fneAvailableScenarios(c)[0] } }),
    ).toThrow(/Add a card/);
    const options = campaignDeckCardOptions(c, 0);
    expect(options).not.toContain(BLACK_CAT);
    c = addCampaignDeckCard(c, 0, options[0]);
    expect(campaignDeckNeedsCard(c, 0)).toBe(false);
    // Decks taken from Play lose the removed titles too.
    const updated = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "justice" },
    ]);
    expect(updated.heroes[0].deckCards).not.toContain(BLACK_CAT);
    expect(fne(updated).log.players[0].removedCards).toEqual([BLACK_CAT]);
    const g = launch(
      addCampaignDeckCard(updated, 0, campaignDeckCardOptions(updated, 0)[0]),
      {
        fne: { scenario: fneAvailableScenarios(c)[0] },
      },
    ).game!;
    expect(player(g).deck.some((p) => p.code === BLACK_CAT)).toBe(false);
  });

  it("rejects impossible logs", () => {
    const c = official();
    const broken = structuredClone(c);
    fne(broken).log.scenarios[HEIST] = { marks: 5 };
    expect(() => validateCampaign(broken)).toThrow(/campaign log/);
    const twice = structuredClone(c);
    fne(twice).log.scenarios[HEIST] = { villain: "electro" };
    fne(twice).log.scenarios[RAFT] = { villain: "electro" };
    expect(() => validateCampaign(twice)).toThrow(/campaign log/);
    const flip = structuredClone(c);
    fne(flip).flip = true;
    expect(() => validateCampaign(flip)).toThrow(/campaign log/);
  });

  it("a random draw uses the given source", () => {
    const a = official(false, seeded(3));
    const b = official(false, seeded(3));
    expect(fne(a).log.drawn).toEqual(fne(b).log.drawn);
  });
});
