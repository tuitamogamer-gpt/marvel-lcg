import { describe, expect, it } from "vitest";
import {
  NEXT_EVOL_CAMPAIGN_VILLAINS,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  necForcedScheme,
  necHealing,
  necSchemeOptions,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { NEC_SCHEMES } from "../src/game/next-evol-campaign";
import { card } from "../src/game/cards";
import { seatView } from "../src/game/team";
import { command, finish as resolve, passId, reload } from "./dv-test-helpers";
import type { Campaign, NecOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const [ASSEMBLE, SAFEHOUSE, GEAR_UP, MISSION_PREP, PRACTICE, PREPARE] =
  NEC_SCHEMES;
const TEAM_ASSEMBLED = "40190b";
const GEARED_UP = "40192b";
const MORLOCK = "40079";
const HOPE = "40130";

/** NeXt Evolution's side of the official campaign union. */
const nec = (c: Campaign) => c.official as NecOfficialCampaign;
function official(expert = false, heroes = ["spider_man"]) {
  return createCampaign({
    name: "NeXt Evolution",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: NEXT_EVOL_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "next_evol", expert },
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
/** The table once the opening hands are kept and setup has resolved. */
function begin(s: GameState) {
  const prefer = (v: GameState) =>
    passId(v) ? undefined : v.prompt?.options[0]?.id;
  for (let n = 0; n < 20 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt
      ? resolve(s, prefer)
      : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
/** The chosen campaign scheme flipped to its environment. */
function flip(g: GameState, scheme: string, env: string) {
  g.sideSchemes = g.sideSchemes.filter((p) => p.code !== scheme);
  const p = makePiece(g, env);
  delete p.ownerId;
  (g.environments ||= []).push(p);
}

describe("NeXt Evolution official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...NEXT_EVOL_CAMPAIGN_VILLAINS,
    ]);
    expect(nec(c).log).toEqual({
      players: [{}],
      marauders: [],
      schemes: {},
    });
    expect(necSchemeOptions(c)).toEqual([...NEC_SCHEMES]);
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...nec(c),
          log: { ...nec(c).log, schemes: { [ASSEMBLE]: { stage: 3 } } },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...nec(c),
          log: { ...nec(c).log, marauders: ["Sabretooth"] },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("the group chooses a scheme; a lost scenario is replayed with the same one", () => {
    let c = official();
    expect(() => launchCampaign(c, "expert")).toThrow(/player side scheme/);
    c = launchCampaign(c, "expert", { scheme: GEAR_UP });
    expect(nec(c).log.schemes).toEqual({ [GEAR_UP]: { stage: 0 } });
    expect(begin(c.game!).sideSchemes.some((p) => p.code === GEAR_UP)).toBe(
      true,
    );
    c = finish(c, "lost");
    expect(necForcedScheme(c)).toBe(GEAR_UP);
    expect(necSchemeOptions(c)).toEqual([GEAR_UP]);
    expect(() => launchCampaign(c, "expert", { scheme: PRACTICE })).toThrow(
      /player side scheme/,
    );
    // The forced scheme needs no choice.
    c = launchCampaign(c, "expert");
    expect(c.game!.necCampaign?.setup?.scheme).toBe(GEAR_UP);
  });

  it("follows every scenario's campaign instructions to the campaign's end", () => {
    // Morlock Siege: Marauders Defeated, Morlocks Saved, an earned environment.
    let c = launchCampaign(official(), "expert", { scheme: ASSEMBLE });
    c = finish(c, "won", (g) => {
      g.morlockSiege!.routed = [
        makePiece(g, "40070a"),
        makePiece(g, "40071a"),
        makePiece(g, "40072b"),
      ];
      player(g).inPlay = player(g).inPlay.filter((p) => p.code !== MORLOCK);
      const m = makePiece(g, MORLOCK);
      delete m.ownerId;
      player(g).inPlay.push(m);
      flip(g, ASSEMBLE, TEAM_ASSEMBLED);
    });
    expect(nec(c).log.marauders).toEqual([
      "Arclight",
      "Blockbuster",
      "Chimera",
    ]);
    expect(nec(c).log.morlocks).toBe(1);
    expect(nec(c).log.schemes[ASSEMBLE]).toEqual({ stage: 0, earned: true });
    expect(necSchemeOptions(c)).not.toContain(ASSEMBLE);

    // On the Run: the earned environment, the defeated Marauders and the
    // Morlock's search; a scheme left undefeated is removed from the
    // campaign.
    c = launchCampaign(c, "expert", { scheme: GEAR_UP });
    let g = c.game!;
    expect(g.villainId).toBe("on_the_run");
    expect(["Arclight", "Blockbuster", "Chimera"]).not.toContain(
      card(g.villain.code).name,
    );
    expect(
      codes(g.environments || []).filter((code) => code === TEAM_ASSEMBLED),
    ).toHaveLength(1);
    expect(codes(begin(g).encounter.deck)).toEqual(
      expect.arrayContaining(["40199", "40203"]),
    );
    c = finish(c, "won");
    expect(nec(c).log.schemes[GEAR_UP]).toEqual({ stage: 1 });
    expect(necSchemeOptions(c)).toEqual([
      SAFEHOUSE,
      MISSION_PREP,
      PRACTICE,
      PREPARE,
    ]);

    // Juggernaut: Hope Summers's damage is recorded.
    c = launchCampaign(c, "expert", { scheme: PRACTICE });
    g = c.game!;
    expect(g.villainId).toBe("juggernaut");
    // 1 momentum for Team Assembled, 1 for Juggernaut I's When Revealed.
    expect(begin(g).villain.counters).toBe(2);
    c = finish(c, "won", (g) => {
      player(g).inPlay.find((p) => p.code === HOPE)!.damage = 2;
    });
    expect(nec(c).log.hopeJuggernaut).toBe(2);

    // Mister Sinister: the damage comes back (or as threat).
    c = launchCampaign(c, "expert", { scheme: PREPARE });
    expect(c.game!.necCampaign?.setup?.hopeDamage).toBe(2);
    c = finish(c, "won", (g) => {
      player(g).inPlay.find((p) => p.code === HOPE)!.damage = 1;
    });
    expect(nec(c).log.hopeSinister).toBe(1);

    // Stryfe: a win ends the campaign.
    c = launchCampaign(c, "expert", { scheme: MISSION_PREP });
    g = c.game!;
    expect(g.villainId).toBe("stryfe");
    expect(g.necCampaign?.setup?.hopeDamage).toBe(1);
    expect(g.necCampaign?.setup?.chosen).toEqual([
      ASSEMBLE,
      GEAR_UP,
      PRACTICE,
      PREPARE,
      MISSION_PREP,
    ]);
    c = finish(c, "won");
    expect(nec(c).status).toBe("won");
    expect(() => launchCampaign(c, "expert", { scheme: SAFEHOUSE })).toThrow();
  });

  it("expert campaign: hit points carry over, healing and defeated players", () => {
    let c = launchCampaign(
      official(true, ["spider_man", "she_hulk"]),
      "expert",
      { scheme: GEAR_UP },
    );
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
      flip(g, GEAR_UP, GEARED_UP);
    });
    expect(nec(c).log.players[0].hp).toBe(4);
    expect(nec(c).log.players[1].defeated).toBe(true);
    expect(necHealing(c, 0)).toBe("optional");
    expect(necHealing(c, 1)).toBe("required");
    // On the Run: healing costs an acceleration token.
    let next = launchCampaign(c, "expert", { scheme: ASSEMBLE });
    expect(player(next.game!, 0).hp).toBe(4);
    expect(next.game!.necCampaign?.setup?.seats[1].heal).toBe(true);
    next = launchCampaign(c, "expert", {
      scheme: ASSEMBLE,
      heal: [true, false],
    });
    expect(player(next.game!, 0).hp).toBe(10);
    expect(next.game!.encounter.acceleration).toBe(2);
  });

  it("expert campaign: the recorded hit points are capped at the identity's base hit points", () => {
    let c = launchCampaign(official(true), "expert", { scheme: GEAR_UP });
    c = finish(c, "won", (g) => {
      player(g).hp = 99;
    });
    expect(nec(c).log.players[0].hp).toBe(10);
  });

  it("expert campaign: losing to Stryfe loses the campaign", () => {
    let c = official(true);
    for (let stage = 0; stage < 4; stage++) {
      c = launchCampaign(c, "expert", { scheme: necSchemeOptions(c)[0] });
      c = finish(c, "won");
    }
    c = launchCampaign(c, "expert", { scheme: necSchemeOptions(c)[0] });
    expect(c.game?.villainId).toBe("stryfe");
    c = finish(c, "lost");
    expect(nec(c).status).toBe("lost");
  });

  it("decks may change between scenarios", () => {
    let c = launchCampaign(official(true), "expert", { scheme: GEAR_UP });
    c = finish(c, "won");
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "protection" },
    ]);
    expect(c.heroes[0].aspect).toBe("protection");
  });
});
