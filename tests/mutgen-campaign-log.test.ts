import { describe, expect, it } from "vitest";
import {
  MUT_GEN_CAMPAIGN_VILLAINS,
  createCampaign,
  defaultCampaignStage,
  launchCampaign,
  mgcHealing,
  mgcNeedsRoles,
  mgcRemainingUpgrades,
  mgcRoleCardOptions,
  mgcUpgradesEarned,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { MGC_ROLE_UPGRADES } from "../src/game/mutgen-campaign";
import { seatView } from "../src/game/team";
import { reload } from "./dv-test-helpers";
import type { Campaign, MgcOfficialCampaign } from "../src/campaigns";
import type { GameState } from "../src/game/types";

const NIMROD = "32166";
const BASTION = "32167";
const PORTAL = "32168";
const FRIGHTENED = "32171a";
const ENEMY = "32172a";
const PRISONERS = "32173a";
const SURPRISE_ATTACK = "32174a";
const JUBILEE = "32088b";
const RICTOR = "32089";
const WOLFSBANE = "32092";

/** Mutant Genesis's side of the official campaign union. */
const mgc = (c: Campaign) => c.official as MgcOfficialCampaign;
function official(expert = false, heroes = ["spider_man", "she_hulk"]) {
  return createCampaign({
    name: "Mutant Genesis",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: MUT_GEN_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
    difficulty: "standard",
    official: { id: "mut_gen", expert },
  });
}
/** A deterministic draw: always the first remaining upgrade. */
const random = () => 0;
const ROLES = { roles: ["brawler", "defender"] as const };
function launch(c: Campaign, extra: Parameters<typeof launchCampaign>[2] = {}) {
  return launchCampaign(c, "expert", {
    random,
    ...extra,
    mgc: {
      ...(mgcNeedsRoles(c) ? { roles: [...ROLES.roles] } : {}),
      ...extra.mgc,
    },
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
const encounter = (g: GameState, code: string) => {
  const p = makePiece(g, code);
  delete p.ownerId;
  return p;
};
/** The scenario's campaign side scheme was defeated. */
const defeated = (g: GameState, code: string) => {
  (g.mutgenCampaign!.defeated ||= []).push(code);
};

describe("Mutant Genesis official campaign log", () => {
  it("creates the five-scenario campaign with an empty log", () => {
    const c = official();
    expect(c.stages.map((s) => s.villainId)).toEqual([
      ...MUT_GEN_CAMPAIGN_VILLAINS,
    ]);
    expect(mgc(c).log).toEqual({
      players: [
        { usedUpgrades: [], lostAllies: [] },
        { usedUpgrades: [], lostAllies: [] },
      ],
      defeated: [],
      futurePast: [],
      removedFuturePast: [],
      captives: [],
    });
    expect(mgcNeedsRoles(c)).toBe(true);
    expect(() =>
      validateCampaign({ ...c, stages: c.stages.slice(0, 4) }),
    ).toThrow(/scenarios/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...mgc(c),
          log: { ...mgc(c).log, futurePast: ["01001a"] },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(() =>
      validateCampaign({
        ...c,
        official: {
          ...mgc(c),
          log: {
            ...mgc(c).log,
            players: [
              { role: "brawler", usedUpgrades: [], lostAllies: [] },
              { role: "brawler", usedUpgrades: [], lostAllies: [] },
            ],
          },
        },
      } as Campaign),
    ).toThrow(/log/);
    expect(parseCampaignBackup(JSON.stringify([c]))[0].official).toEqual(
      c.official,
    );
  });

  it("each player chooses a different role in Sabretooth; role-building cards come from the role's aspects", () => {
    const c = official();
    expect(() => launchCampaign(c, "expert")).toThrow(/role/);
    expect(() =>
      launchCampaign(c, "expert", {
        mgc: { roles: ["brawler", "brawler"] },
      }),
    ).toThrow(/role/);
    const events = mgcRoleCardOptions(c, 0, "event", "brawler");
    const upgrades = mgcRoleCardOptions(c, 1, "upgrade", "defender");
    expect(events.length).toBeGreaterThan(0);
    expect(
      events.every((x) => ["aggression", "protection"].includes(x.aspect)),
    ).toBe(true);
    expect(
      upgrades.every((x) => ["justice", "protection"].includes(x.aspect)),
    ).toBe(true);
    expect(() =>
      launch(c, {
        mgc: { roleCards: [{ event: upgrades[0].code }, {}] },
      }),
    ).toThrow(/Role-building/);
    const next = launch(c, {
      mgc: {
        roleCards: [{ event: events[0].code }, { upgrade: upgrades[0].code }],
      },
    });
    expect(mgc(next).log.players.map((p) => p.role)).toEqual([
      "brawler",
      "defender",
    ]);
    const g = next.game!;
    expect(g.mutgenCampaign?.setup?.seats[0]).toMatchObject({
      role: "brawler",
      upgrade: MGC_ROLE_UPGRADES.brawler[0],
      roleEvent: events[0].code,
    });
    expect(codes(player(g, 0).inPlay)).toContain(MGC_ROLE_UPGRADES.brawler[0]);
    expect(codes(player(g, 1).inPlay)).toContain(MGC_ROLE_UPGRADES.defender[0]);
    expect(codes([...player(g, 1).deck, ...player(g, 1).hand])).toContain(
      upgrades[0].code,
    );
  });

  it("follows every scenario's campaign instructions to the campaign's end", () => {
    // Sabretooth: Frightened Police defeated; Future Past bookkeeping; the
    // role upgrades leave the campaign.
    let c = launch(official());
    c = finish(c, "won", (g) => {
      defeated(g, FRIGHTENED);
      g.victoryDisplay = [encounter(g, NIMROD)];
      g.minions.push(encounter(g, BASTION));
    });
    let log = mgc(c).log;
    expect(log.defeated).toEqual([true]);
    expect(log.removedFuturePast).toEqual([NIMROD]);
    expect(log.futurePast).toEqual([BASTION]);
    expect(log.players[0].usedUpgrades).toEqual([MGC_ROLE_UPGRADES.brawler[0]]);
    expect(mgcRemainingUpgrades(c, 0)).toEqual(
      MGC_ROLE_UPGRADES.brawler.slice(1),
    );
    expect(mgcNeedsRoles(c)).toBe(false);
    expect(mgcUpgradesEarned(c)).toBe(true);

    // Project Wideawake: the recorded Future Past card joins the deck; Jubilee
    // and the Captive allies that entered play are recorded; the campaign
    // side scheme left undefeated withholds the next role upgrades.
    c = launch(c);
    let g = c.game!;
    expect(g.villainId).toBe("project_wideawake");
    expect(codes(g.encounter.deck)).toContain(BASTION);
    expect(codes(g.encounter.deck)).not.toContain(NIMROD);
    expect(g.mutgenCampaign?.setup?.seats[0].upgrade).toBe(
      MGC_ROLE_UPGRADES.brawler[1],
    );
    c = finish(c, "won", (g) => {
      const jubilee = encounter(g, JUBILEE);
      player(g).inPlay.push(jubilee);
      g.mutgenCampaign!.captives = [RICTOR, WOLFSBANE];
    });
    log = mgc(c).log;
    expect(log.defeated).toEqual([true, false]);
    expect(log.jubilee).toBe(true);
    expect(log.captives).toEqual([RICTOR, WOLFSBANE]);
    expect(mgcUpgradesEarned(c)).toBe(false);

    // Master Mold: no role upgrade; Jubilee enters play; a recorded Captive
    // ally shuffled into a deck; the allies under Find the Prisoners are lost.
    c = launch(c, { mgc: { captives: { [RICTOR]: 1 } } });
    g = c.game!;
    expect(g.villainId).toBe("master_mold");
    expect(g.mutgenCampaign?.setup?.seats.every((s) => !s.upgrade)).toBe(true);
    expect(g.mutgenCampaign?.setup?.jubilee).toBe(true);
    expect(codes([...player(g, 1).deck, ...player(g, 1).hand])).toContain(
      RICTOR,
    );
    expect(() =>
      launch(official(), { mgc: { captives: { [RICTOR]: 0 } } }),
    ).toThrow(/Captive/);
    c = finish(c, "won", (g) => {
      defeated(g, PRISONERS);
      const scheme = g.sideSchemes.find((p) => p.code === PRISONERS);
      const ally = makePiece(g, "01057");
      ally.ownerId = g.players[1].id;
      if (scheme) scheme.storedCards = [ally];
      else {
        const p = encounter(g, PRISONERS);
        p.storedCards = [ally];
        g.sideSchemes.push(p);
      }
      // Jubilee is not in play: she leaves the log.
      for (const seat of g.players)
        seatView(g, seat.id).player.inPlay = seatView(
          g,
          seat.id,
        ).player.inPlay.filter((p) => p.code !== JUBILEE);
    });
    log = mgc(c).log;
    expect(log.defeated).toEqual([true, false, true]);
    expect(log.jubilee).toBeUndefined();
    expect(log.players[1].lostAllies).toEqual(["01057"]);

    // Mansion Attack: the lost ally is out of the deck; upgrades are back.
    c = launch(c);
    g = c.game!;
    expect(g.villainId).toBe("mansion_attack");
    expect(codes([...player(g, 1).deck, ...player(g, 1).hand])).not.toContain(
      "01057",
    );
    expect(g.mutgenCampaign?.setup?.seats[1].upgrade).toBeDefined();
    c = finish(c, "won", (g) => defeated(g, SURPRISE_ATTACK));
    expect(mgc(c).log.defeated).toEqual([true, false, true, true]);

    // Magneto: a win ends the campaign.
    c = launch(c);
    expect(c.game!.villainId).toBe("magneto");
    c = finish(c, "won");
    expect(mgc(c).status).toBe("won");
    expect(() => launch(c)).toThrow();
  });

  it("losing to Magneto loses the campaign, standard or expert", () => {
    let c = official();
    for (let stage = 0; stage < 4; stage++) {
      c = launch(c);
      c = finish(c, "won");
    }
    c = launch(c);
    expect(c.game?.villainId).toBe("magneto");
    c = finish(c, "lost");
    expect(mgc(c).status).toBe("lost");
  });

  it("a lost scenario changes nothing and draws its upgrade again", () => {
    let c = launch(official());
    c = finish(c, "lost");
    expect(mgc(c).log.players[0].usedUpgrades).toEqual([]);
    expect(mgc(c).log.players[0].role).toBe("brawler");
    // The roles may be chosen again while Sabretooth is unwon.
    c = launchCampaign(c, "expert", {
      random,
      mgc: { roles: ["peacekeeper", "commander"] },
    });
    expect(mgc(c).log.players.map((p) => p.role)).toEqual([
      "peacekeeper",
      "commander",
    ]);
  });

  it("expert campaign: hit points carry over, healing and defeated players", () => {
    let c = launch(official(true));
    c = finish(c, "won", (g) => {
      player(g, 0).hp = 4;
      g.players[1].eliminated = true;
      defeated(g, FRIGHTENED);
    });
    expect(mgc(c).log.players[0].hp).toBe(4);
    expect(mgc(c).log.players[1].defeated).toBe(true);
    expect(mgcHealing(c, 0)).toBe("optional");
    expect(mgcHealing(c, 1)).toBe("required");
    let next = launch(c);
    expect(player(next.game!, 0).hp).toBe(4);
    expect(next.game!.mutgenCampaign?.setup?.seats[1].heal).toBe(true);
    expect(next.game!.encounter.acceleration).toBe(1);
    next = launch(c, { heal: [true, false] });
    expect(player(next.game!, 0).hp).toBe(10);
    expect(next.game!.encounter.acceleration).toBe(2);
  });

  it("expert campaign: the recorded hit points are capped at the identity's base hit points", () => {
    let c = launch(official(true));
    c = finish(c, "won", (g) => {
      player(g).hp = 99;
    });
    expect(mgc(c).log.players[0].hp).toBe(10);
  });

  it("decks may change between scenarios", () => {
    let c = launch(official(true));
    c = finish(c, "won");
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "protection" },
      { heroId: "she_hulk", aspect: "justice" },
    ]);
    expect(c.heroes[0].aspect).toBe("protection");
    void PORTAL;
  });
});
