import { describe, expect, it } from "vitest";
import {
  SM_CAMPAIGN_VILLAINS,
  chooseSmReward,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  parseCampaignBackup,
  recordCampaignGame,
  smAspectOptions,
  smHealing,
  smPlanningOptions,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import {
  IMPACT_SUIT,
  SM_OSBORN_TECH,
  SM_SHIELD_TECH,
} from "../src/game/sm-campaign";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, SmOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

/** Sinister Motives's side of the official campaign union. */
const sm = (c: Campaign) => c.official as SmOfficialCampaign;
function official(expert = false, heroes = ["spider_man"]) {
  return createCampaign({
    name: "Sinister motives",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: SM_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "sm", expert },
  });
}
/** A quiet table: no side schemes, minions, threat or acceleration. */
function clean(g: GameState) {
  g.sideSchemes = [];
  g.minions = [];
  g.scheme.threat = 0;
  g.encounter.acceleration = 0;
  g.victoryDisplay = [];
  if (g.venomGoblin)
    for (const bench of Object.values(g.venomGoblin.bench))
      if (bench) {
        bench.threat = 0;
        bench.acceleration = 0;
      }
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
/** Answer every waiting reward with its first option. */
function rewards(c: Campaign) {
  for (let n = 0; n < 12 && sm(c).pending?.length; n++) {
    const step = sm(c).pending![0];
    const choice =
      step.kind === "tech"
        ? step.offered![0]
        : step.kind === "aspect"
          ? smAspectOptions(c, step.seat)[0]
          : smPlanningOptions(c, step.seat)[0];
    c = chooseSmReward(c, choice);
  }
  return c;
}

describe("Sinister Motives official campaign log", () => {
  it("creates the five-scenario campaign with an empty reputation track", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([...SM_CAMPAIGN_VILLAINS]);
    expect(sm(c).log).toEqual({
      players: [{}],
      reputation: 0,
      communityService: [],
      osbornTech: [],
    });
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    // The Osborn Tech and Sinister Assault sets are prohibited.
    expect(() =>
      validateCampaign({
        ...c,
        stages: c.stages.map((s, i) =>
          i === 0 ? { ...s, modules: ["osborn_tech"] } : s,
        ),
      }),
    ).toThrow(/prohibits/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...sm(c),
          log: { ...sm(c).log, osbornTech: ["27147", "27147"] },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("a victory marks the reputation track: victory points plus each condition", () => {
    let c = launchCampaign(
      official(false, ["spider_man", "she_hulk"]),
      "expert",
      {
        random: () => 0,
      },
    );
    expect(c.game!.smCampaign?.setup?.communityService).toBe("27176");
    c = finish(c, "won", (g) => {
      clean(g);
      g.victoryDisplay = [makePiece(g, "27176"), makePiece(g, "27174a")];
    });
    // Victory 2 + no side schemes, few acceleration tokens, no minions, no
    // threat and no defeated identities.
    expect(sm(c).log.reputation).toBe(7);
    expect(sm(c).log.communityService).toEqual(["27176"]);
    // Node 1: an Osborn Tech attachment at random; S.H.I.E.L.D. Tech for
    // each player, dealt one player at a time. Node 5 has no white box.
    expect(sm(c).log.osbornTech).toHaveLength(1);
    expect(SM_OSBORN_TECH).toContain(sm(c).log.osbornTech[0]);
    const pending = sm(c).pending!;
    expect(pending.map((p) => [p.kind, p.seat])).toEqual([
      ["tech", 0],
      ["tech", 1],
    ]);
    expect(pending[0].offered).toHaveLength(3);
    expect(pending[1].offered).toBeUndefined();
    expect(() => launchCampaign(c, "expert")).toThrow(/rewards/);
    const chosen = pending[0].offered![1];
    c = chooseSmReward(c, chosen);
    expect(sm(c).log.players[0].tech).toBe(chosen);
    // The next deal comes from the upgrades still available.
    expect(sm(c).pending![0].offered).toHaveLength(3);
    expect(sm(c).pending![0].offered).not.toContain(chosen);
    expect(() => chooseSmReward(c, chosen)).toThrow(/dealt/);
    c = chooseSmReward(c, null);
    expect(sm(c).log.players[1].tech).toBeUndefined();
    expect(sm(c).pending).toBeUndefined();
    // The Tech upgrade begins the next game in play; the Community Service
    // side scheme is another one.
    c = launchCampaign(c, "expert", { random: () => 0 });
    expect(codes(player(c.game!).inPlay)).toContain(chosen);
    expect(c.game!.smCampaign?.setup?.communityService).toBe("27177");
    expect(c.game!.smCampaign?.setup?.reputation).toBe(7);
  });

  it("follows every scenario's campaign instructions to the campaign's end", () => {
    let c = launchCampaign(official(), "expert", { random: () => 0.99 });
    expect(c.game?.villainId).toBe("sandman");
    c = rewards(
      finish(c, "won", (g) => {
        clean(g);
        g.victoryDisplay = [makePiece(g, "27180")];
        g.minions = [makePiece(g, "01110")];
      }),
    );
    // Victory 1 + 4 conditions.
    expect(sm(c).log.reputation).toBe(5);
    expect(sm(c).log.communityService).toEqual(["27180"]);
    expect(SM_SHIELD_TECH).toContain(sm(c).log.players[0].tech);

    // Venom: aspect advantage at node 9.
    c = launchCampaign(c, "expert", { random: () => 0.99 });
    expect(c.game?.villainId).toBe("venom");
    expect(c.game!.smCampaign?.setup?.communityService).toBe("27179");
    c = finish(c, "won", (g) => {
      clean(g);
    });
    expect(sm(c).log.reputation).toBe(10);
    expect(sm(c).pending?.map((p) => p.kind)).toEqual(["aspect"]);
    c = rewards(c);
    expect(sm(c).log.players[0].aspect).toBeTruthy();

    // Mysterio: Waking Nightmare counts the Illusion cards in the decks.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("mysterio");
    expect(codes(c.game!.encounter.deck)).toContain("27181");
    c = finish(c, "won", (g) => {
      clean(g);
      const p = player(g);
      p.deck.push(makePiece(g, "27091"), makePiece(g, "27091"));
    });
    expect(sm(c).log.wakingNightmare).toBe(
      codes(player(c.game!).deck).filter((code) =>
        [
          "27089",
          "27090",
          "27091",
          "27153",
          "27154",
          "27170",
          "27171",
          "27172",
        ].includes(code),
      ).length,
    );
    expect(sm(c).log.wakingNightmare).toBeGreaterThanOrEqual(2);
    c = rewards(c);

    // The Sinister Six: Last Ones Standing names the villains in play.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("sinister_six");
    c = finish(c, "won", (g) => clean(g));
    expect(sm(c).log.lastOnesStanding?.length).toBeGreaterThan(0);
    c = rewards(c);

    // Venom Goblin: the Sinister Assault minions; a win ends the campaign
    // with the final reputation score.
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("venom_goblin");
    expect(c.game!.smCampaign?.setup?.lastOnesStanding).toEqual(
      sm(c).log.lastOnesStanding,
    );
    c = finish(c, "won", (g) => clean(g));
    expect(sm(c).status).toBe("won");
    expect(sm(c).log.finalScore).toBe(sm(c).log.reputation);
    expect(sm(c).pending).toBeUndefined();
    expect(() => launchCampaign(c, "expert")).toThrow();
  });

  it("a loss changes nothing and can be retried", () => {
    let c = launchCampaign(official(), "expert");
    const log = structuredClone(sm(c).log);
    c = finish(c, "lost");
    expect(sm(c).log).toEqual(log);
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("sandman");
  });

  it("expert campaign: persistent damage, a reset by facedown encounter cards and defeated players", () => {
    let c = launchCampaign(
      official(true, ["spider_man", "she_hulk"]),
      "expert",
    );
    c = finish(c, "won", (g) => {
      clean(g);
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
    });
    expect(sm(c).log.players[0].hp).toBe(4);
    expect(sm(c).log.players[1].defeated).toBe(true);
    // A defeated player skips the victory steps, the reputation's rewards
    // included.
    expect(sm(c).pending?.every((p) => p.seat === 0)).toBe(true);
    c = rewards(c);
    expect(smHealing(c, 0)).toBe("optional");
    expect(smHealing(c, 1)).toBe("required");
    let kept = launchCampaign(c, "expert");
    expect(player(kept.game!, 0).hp).toBe(4);
    expect(kept.game!.smCampaign?.setup?.seats[1].reset).toBe(true);
    kept = finish(kept, "lost");
    c = launchCampaign(kept, "expert", { heal: [true, false] });
    // Reset to full: Spider-Man's 10 hit points, and 2 more when the
    // S.H.I.E.L.D. Tech upgrade dealt at random is the Impact-Dampening Suit.
    expect(player(c.game!, 0).hp).toBe(
      10 + (sm(c).log.players[0].tech === IMPACT_SUIT ? 2 : 0),
    );
    expect(c.game!.smCampaign?.setup?.seats.map((s) => !!s.reset)).toEqual([
      true,
      true,
    ]);
  });

  it("expert campaign: the recorded hit points are capped at the identity's base hit points", () => {
    let c = launchCampaign(official(true), "expert");
    c = rewards(
      finish(c, "won", (g) => {
        clean(g);
        player(g).hp = 99;
      }),
    );
    expect(sm(c).log.players[0].hp).toBe(10);
  });

  it("expert campaign: losing to Venom Goblin loses the campaign", () => {
    let c = official(true);
    for (let stage = 0; stage < 4; stage++) {
      c = launchCampaign(c, "expert");
      c = rewards(finish(c, "won"));
    }
    c = launchCampaign(c, "expert");
    expect(c.game?.villainId).toBe("venom_goblin");
    c = finish(c, "lost");
    expect(sm(c).status).toBe("lost");
  });

  it("decks may change between scenarios", () => {
    let c = launchCampaign(official(true), "expert");
    c = rewards(finish(c, "won"));
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "protection" },
    ]);
    expect(c.heroes[0].aspect).toBe("protection");
  });
});
