import { describe, expect, it } from "vitest";
import {
  campaignStage,
  chooseMojoRewards,
  createCampaign,
  launchCampaign,
  mojoCampaignStages,
  mojoHealing,
  mojoSources,
  parseCampaignBackup,
  recordCampaignGame,
  updateOfficialDecks,
  validateCampaign,
  type Campaign,
  type MojoOfficialCampaign,
} from "../src/campaigns";
import { makePiece } from "../src/game/engine";
import { THE_CHAMPION, THE_CHAMPION_CHEERING } from "../src/game/magog";
import { LONGSHOT } from "../src/game/mojo";
import { MOJO_GENRE_SETS } from "../src/game/mojo-genres";
import { seatView } from "../src/game/team";
import type { GameState } from "../src/game/types";
import { command, choose, passId } from "./dv-test-helpers";

const create = (count = 1, expert = false) =>
  createCampaign({
    name: "Mojoworld",
    heroes: ["spider_man", "captain_marvel", "iron_man"]
      .slice(0, count)
      .map((heroId) => ({ heroId, aspect: "justice" as const })),
    stages: mojoCampaignStages(count),
    difficulty: "standard",
    official: { id: "mojo", expert },
  });
const log = (c: Campaign) => (c.official as MojoOfficialCampaign).log;
const restore = (c: Campaign) => parseCampaignBackup(JSON.stringify([c]))[0];
const result = (c: Campaign, phase: "won" | "lost" = "won") =>
  recordCampaignGame(c, { ...c.game!, phase, review: null });
const start = (count = 1, expert = false) =>
  launchCampaign(create(count, expert), "expert");
const shooter = "01008";
const aunt = "01006";
const selection = { seat: 0, result: 0, from: 0 };

function inDeck(s: GameState, code: string) {
  const index = s.player.hand.findIndex((p) => p.code === code);
  if (index >= 0) {
    const replacement = s.player.deck.findIndex(
      (p) => p.code !== shooter && p.code !== aunt,
    );
    const [copy] = s.player.hand.splice(index, 1, s.player.deck[replacement]);
    s.player.deck[replacement] = copy;
  }
}

function begin(s: GameState) {
  for (let n = 0; n < 35; n++) {
    if (s.prompt) s = choose(s, passId(s) || s.prompt.options[0].id);
    else if (s.phase === "mulligan")
      s = command(s, { type: "MULLIGAN", ids: [] });
    else break;
  }
  expect(s.phase).toBe("player");
  expect(s.mojoCampaign).toBeUndefined();
  return s;
}

describe("MojoMania campaign log", () => {
  it.each([1, 2, 3])(
    "plays the three scenarios with %i heroes, keeps a retry and restores between stages",
    (count) => {
      let c = create(count, true);
      expect(c.stages.map((s) => s.modules.length)).toEqual([1, 3, count + 1]);
      expect(new Set(c.stages.flatMap((s) => s.modules))).toEqual(
        new Set(MOJO_GENRE_SETS),
      );
      for (const [i, id] of ["magog", "spiral", "mojo"].entries()) {
        c = launchCampaign(restore(c), "expert");
        expect(c.game?.villainId).toBe(id);
        expect(
          c.game?.encounter.deck.filter((p) => p.code === LONGSHOT),
        ).toHaveLength(1);
        if (i === 1) {
          const before = log(c);
          c = restore(result(c, "lost"));
          expect(log(c)).toEqual(before);
          expect(campaignStage(c)).toBe(1);
          c = launchCampaign(c, "expert");
        }
        c = restore(result(c));
        expect(campaignStage(c)).toBe(i + 1);
        expect(recordCampaignGame(c, c.game!)).toBe(c);
      }
      expect(c.official?.status).toBe("won");
      expect(c.attempts).toHaveLength(4);
      expect(() => launchCampaign(c, "expert")).toThrow(/complete/);
    },
  );

  it("rejects impossible genres, invalid journals and unsupported reward claims", () => {
    const c = create();
    c.stages[1].modules[0] = "crime";
    expect(() => validateCampaign(c)).toThrow(/genre/);
    const other = create(2);
    other.stages[2].modules[0] = "fantasy";
    expect(() => validateCampaign(other)).toThrow(/genre/);
    const invalid = create();
    invalid.stages.reverse();
    expect(() => validateCampaign(invalid)).toThrow(/order/);
    expect(() =>
      launchCampaign(create(), "expert", { mojo: { longshot: 0 } }),
    ).toThrow(/Longshot/);
    const live = start();
    live.game!.player.inPlay.push(makePiece(live.game!, shooter));
    const won = result(live);
    expect(() => launchCampaign(won, "expert")).toThrow(/rewards/);
    expect(() => chooseMojoRewards(won, [aunt])).toThrow(/eligible/);
    expect(() => chooseMojoRewards(won, [])).toThrow(/pending/);
    expect(
      log(chooseMojoRewards(won, [null])).results[0].players[0].reward,
    ).toBeUndefined();
    log(won).results[0].players[0].eligible.push("01002");
    expect(() => restore(won)).toThrow();
  });

  it.each([true, false])(
    "checks the Champion side and Spiral threat boundary (bonus %s)",
    (bonus) => {
      let c = start();
      const g = c.game!;
      if (!bonus)
        g.environments!.find((p) => p.code === THE_CHAMPION)!.code =
          THE_CHAMPION_CHEERING;
      // Helicarrier, Web-Shooter and Aunt May. Ignore the ally, event, costly and costless cards.
      for (const code of [
        "01092",
        shooter,
        shooter,
        aunt,
        "01002",
        "01003",
        "01009",
        "58002",
      ])
        g.player.inPlay.push(makePiece(g, code));
      c = result(c);
      const first = log(c).results[0];
      expect(first.limit).toBe(bonus ? 3 : 2);
      expect(first.players[0].eligible).toEqual([
        ...(bonus ? ["01092"] : []),
        shooter,
        aunt,
      ]);
      expect(first.players[0].hp).toBeUndefined();
      c = launchCampaign(chooseMojoRewards(restore(c), [shooter]), "expert");
      c.game!.scheme.threat = bonus ? 9 : 10;
      expect(log(result(c)).results[1].limit).toBe(bonus ? 3 : 2);
    },
  );

  it("uses printed health caps and deals one card for optional healing or a defeated seat's return", () => {
    const c = start(3, true);
    c.game!.player.hp = 4;
    c.game!.players[1].player.hp = 99;
    c.game!.players[2].eliminated = true;
    const won = restore(result(c));
    expect(log(won).results[0].players.map((p) => p.hp)).toEqual([4, 12, 0]);
    expect([0, 1, 2].map((i) => mojoHealing(won, i))).toEqual([
      "optional",
      "none",
      "required",
    ]);
    const next = launchCampaign(won, "expert").game!;
    expect(next.player.hp).toBe(4);
    expect(next.encounter.dealt.map((p) => p.dealtTo)).toEqual(["p3"]);
    const healed = launchCampaign(won, "expert", { heal: [true, true] }).game!;
    expect(healed.player.hp).toBe(10);
    expect(healed.encounter.dealt.map((p) => p.dealtTo)).toEqual(["p1", "p3"]);
  });

  it("reveals Longshot under the chosen player's control, retains card ownership, and charges only actual entries", () => {
    let c = start(2);
    const g = c.game!;
    g.player.inPlay.push(
      g.encounter.deck.splice(
        g.encounter.deck.findIndex((p) => p.code === LONGSHOT),
        1,
      )[0],
    );
    g.players[1].player.inPlay.push(makePiece(g, shooter));
    c = chooseMojoRewards(restore(result(c)), [null, shooter]);
    expect(mojoSources(c, 1, 0)).toEqual([0]);
    c = launchCampaign(c, "expert", {
      mojo: { longshot: 1, cards: [{ ...selection, seat: 1 }] },
    });
    const corrupt = structuredClone(c);
    corrupt.game!.mojoCampaign!.rewards[0].from = 1;
    expect(() => restore(corrupt)).toThrow(/saved MojoMania reward/);
    const next = restore(c).game!;
    inDeck(next, shooter);
    const initial = next.scheme.threat;
    const s = begin(next);
    const controlled = seatView(s, "p2").player.inPlay;
    expect(controlled.filter((p) => p.code === LONGSHOT)).toHaveLength(1);
    expect(controlled.find((p) => p.code === shooter)).toMatchObject({
      ownerId: "p1",
      counters: 3,
    });
    expect(s.scheme.threat).toBe(initial + 1);
    expect(s.encounter.dealt.some((p) => p.dealtTo === "p2")).toBe(true);
    expect(s.encounter.deck.some((p) => p.code === LONGSHOT)).toBe(false);
  });

  it("uses both victories for Mojo and charges the combined cost once", () => {
    let c = start();
    c.game!.player.inPlay.push(makePiece(c.game!, aunt));
    c = launchCampaign(chooseMojoRewards(result(c), [aunt]), "expert");
    c.game!.player.inPlay.push(makePiece(c.game!, shooter));
    c = chooseMojoRewards(result(c), [shooter]);
    const cards = [selection, { ...selection, result: 1 }];
    const g = launchCampaign(restore(c), "expert", { mojo: { cards } }).game!;
    inDeck(g, aunt);
    inDeck(g, shooter);
    const initial = g.scheme.threat;
    const s = begin(g);
    expect(s.player.inPlay.map((p) => p.code)).toEqual(
      expect.arrayContaining([aunt, shooter]),
    );
    expect(s.scheme.threat).toBe(initial + 2);
    expect(() =>
      launchCampaign(c, "expert", { mojo: { cards: [selection, selection] } }),
    ).toThrow(/once/);
  });

  it("prevents double spending the only copy and respects an opening hand", () => {
    let c = start();
    c.game!.player.inPlay.push(makePiece(c.game!, aunt));
    c = launchCampaign(chooseMojoRewards(result(c), [aunt]), "expert");
    c.game!.player.inPlay.push(makePiece(c.game!, aunt));
    c = chooseMojoRewards(result(c), [aunt]);
    c = updateOfficialDecks(c, [
      { heroId: "spider_man", aspect: "aggression" },
    ]);
    expect(mojoSources(c, 0, 1, [selection])).toEqual([]);
    const cards = [selection, { ...selection, result: 1 }];
    expect(() => launchCampaign(c, "expert", { mojo: { cards } })).toThrow(
      /separate copy/,
    );
    const s = launchCampaign(c, "expert", {
      mojo: { cards: [selection] },
    }).game!;
    const index = s.player.deck.findIndex((p) => p.code === aunt);
    if (index >= 0)
      [s.player.deck[index], s.player.hand[0]] = [
        s.player.hand[0],
        s.player.deck[index],
      ];
    const next = begin(s);
    expect(next.player.hand.some((p) => p.code === aunt)).toBe(true);
    expect(next.scheme.threat).toBe(s.scheme.threat);
  });
});
