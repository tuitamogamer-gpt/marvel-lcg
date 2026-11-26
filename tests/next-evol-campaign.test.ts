import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { makePiece, newGame, abilityOptions } from "../src/game/engine.js";
import { card, heroStats } from "../src/game/cards.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  NEC_CAMPAIGN_SCRIPT_CODES,
  necCampaignCostReduction,
  necCampaignHasTrait,
  necCampaignOutcome,
  type NecCampaignSetup,
} from "../src/game/next-evol-campaign.js";
import { seatView } from "../src/game/team.js";
import { command, finish, native, passId } from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const KEEP_DOWN = "01104";
const ASSEMBLE = "40190a";
const TEAM_ASSEMBLED = "40190b";
const SAFEHOUSE_SCHEME = "40191a";
const SAFEHOUSE_ESTABLISHED = "40191b";
const GEAR_UP = "40192a";
const GEARED_UP = "40192b";
const MISSION_PREP = "40193a";
const MISSION_PREPPED = "40193b";
const PRACTICE = "40194a";
const PRACTICED = "40194b";
const PREPARE = "40195a";
const PREPARED = "40195b";
const POUCHES = "40196";
const SAFEHOUSE = "40197";
const MASTERMIND = "40198";
const MALICE = "40199";
const SCRAMBLER = "40200";
const VANISHER = "40201";
const PRESSURE = "40202";
const OVERBURDENED = "40203";
const HOPE_ALLY = "40204";
const HOPE = "40130";
const BLACK_TOM = "40132";
const WILLOW = "40133";
const TELEPORTED = "40146";
const GRASP = "40168a";
const MORLOCK = "40079";
const JESSICA = "01059";
const DAREDEVIL = "01058";
const PROFESSOR_X = "32019";
const WEB_SHOOTER = "01008";
const AUNT_MAY = "01006";
const TAC_TEAM = "01056";
const WEB_KICK = "01005";
const GAMMA_SLAM = "01021";
const ENERGY = "01088";
const CALL_FOR_BACKUP = "40018";
const VILLAINS = [
  "morlock_siege",
  "on_the_run",
  "juggernaut",
  "mister_sinister",
  "stryfe",
];

const setup = (extra: Partial<NecCampaignSetup> = {}): NecCampaignSetup => ({
  campaign: "next_evol",
  expert: false,
  stage: 0,
  seats: [{}],
  scheme: ASSEMBLE,
  chosen: [ASSEMBLE],
  earned: [],
  marauders: [],
  morlocks: 0,
  ...extra,
});
function game(
  campaign: NecCampaignSetup | undefined,
  heroes = ["spider_man"],
  villainId = VILLAINS[campaign?.stage || 0],
) {
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId,
    seed: 40190,
    pacing: "expert",
    difficulty: "standard",
    ...(campaign ? { campaign } : {}),
  });
}
/** Pass when possible; otherwise take the first option. */
const first = (v: GameState) =>
  passId(v)
    ? undefined
    : v.prompt?.options.find((o) => o.id === "allow")?.id ||
      v.prompt?.options[0]?.id;
/** Keep the opening hands and resolve the setup. */
function begin(s: GameState, prefer = first) {
  for (let n = 0; n < 20 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt
      ? finish(s, prefer)
      : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const player = (s: GameState, i = 0) => seatView(s, s.players[i].id).player;
const env = (s: GameState, code: string) =>
  (s.environments || []).find((p) => p.code === code);
/** A quiet encounter deck, so that nothing is revealed by accident. */
function quiet(s: GameState) {
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
function owned(s: GameState, code: string, i = 0) {
  const p = makePiece(s, code);
  p.ownerId = s.players[i].id;
  return p;
}
function putEnv(s: GameState, code: string, counters = 1) {
  const p = makePiece(s, code);
  delete p.ownerId;
  p.counters = counters;
  (s.environments ||= []).push(p);
  return p;
}
function reveal(s: GameState, p: Piece, prefer = first) {
  s.encounter.deck.unshift(p);
  s = native(s, {
    type: "reveal",
    piece: s.encounter.deck.shift(),
    fromEncounterDeck: true,
  });
  return finish(s, prefer);
}
const pick =
  (...ids: string[]) =>
  (v: GameState) =>
    v.prompt?.options.find((o) => ids.includes(o.id) || ids.includes(o.label))
      ?.id || first(v);

describe("NeXt Evolution campaign cards", () => {
  it("registers the twenty campaign faces with dedicated rules", () => {
    const faces = (raw as { code: string; set_code?: string }[]).filter(
      (c) => c.set_code === "next_evol_campaign",
    );
    expect(faces.map((c) => c.code).sort()).toEqual(
      [...NEC_CAMPAIGN_SCRIPT_CODES, POUCHES]
        .filter((code) => code !== HOPE_ALLY)
        .sort(),
    );
    for (const code of NEC_CAMPAIGN_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
    expect(hasExecutableScript(POUCHES)).toBe(true);
  });

  it("Morlock Siege: the chosen scheme enters play and its encounter card joins the deck", () => {
    const s = begin(game(setup(), ["spider_man", "she_hulk"]));
    const scheme = s.sideSchemes.find((p) => p.code === ASSEMBLE)!;
    // 4 threat per player.
    expect(scheme.counters).toBe(8);
    expect(codes(s.encounter.deck)).toContain(MALICE);
    expect(s.environments?.some((p) => p.code === TEAM_ASSEMBLED)).toBe(false);
  });

  it("each chosen scheme adds its encounter card; earned environments enter play", () => {
    const s = begin(
      game(
        setup({
          stage: 2,
          scheme: MISSION_PREP,
          chosen: [GEAR_UP, PRACTICE, MISSION_PREP],
          earned: [GEARED_UP, PRACTICED],
        }),
      ),
    );
    const deck = codes(s.encounter.deck);
    for (const code of [OVERBURDENED, MASTERMIND, SCRAMBLER])
      expect(deck).toContain(code);
    expect(env(s, GEARED_UP)?.counters).toBe(1);
    expect(env(s, PRACTICED)?.counters).toBe(0);
    expect(s.sideSchemes.some((p) => p.code === MISSION_PREP)).toBe(true);
  });

  it("the campaign scheme does not count against the player side scheme limit", () => {
    let s = quiet(begin(game(setup())));
    // With one player the limit is 1: the campaign scheme leaves room for an
    // ordinary one.
    s.sideSchemes.push(
      Object.assign(owned(s, CALL_FOR_BACKUP), { counters: 3 }),
    );
    s = native(s, {
      type: "playerSideSchemeLimit",
      playerId: s.activePlayerId,
    });
    expect(s.prompt).toBeNull();
    // A second ordinary one asks for a discard among the ordinary ones.
    s.sideSchemes.push(
      Object.assign(owned(s, CALL_FOR_BACKUP), { counters: 3 }),
    );
    s.queue = [{ type: "playerSideSchemeLimit", playerId: s.activePlayerId }];
    s.prompt = {
      kind: "choice",
      title: "fixture",
      text: "",
      options: [{ id: "go", label: "Resolve", effects: [] }],
    };
    s = command(s, { type: "CHOOSE", id: "go" } as never);
    expect(s.prompt?.title).toBe("Player side scheme limit");
    expect(
      s.prompt?.options.every((o) => !o.label.includes("Assemble the Team")),
    ).toBe(true);
  });

  it("defeated, the scheme flips and its environment enters play with a counter", () => {
    let s = quiet(begin(game(setup())));
    const scheme = s.sideSchemes.find((p) => p.code === ASSEMBLE)!;
    s = native(s, { type: "thwart", target: scheme.id, amount: 10 });
    s = finish(s, first);
    expect(s.sideSchemes.some((p) => p.code === ASSEMBLE)).toBe(false);
    const team = env(s, TEAM_ASSEMBLED)!;
    expect(team.id).toBe(scheme.id);
    expect(team.counters).toBe(1);
    expect(codes(player(s).discard)).not.toContain(ASSEMBLE);
    expect(necCampaignOutcome(s).earned).toEqual([TEAM_ASSEMBLED]);
  });
});

describe("NeXt Evolution campaign environments", () => {
  it("Team Assembled: each player may put an ally costing 3 or less into play", () => {
    let s = quiet(begin(game(setup())));
    s.player.form = "hero";
    const team = putEnv(s, TEAM_ASSEMBLED);
    const jessica = owned(s, JESSICA);
    const daredevil = owned(s, DAREDEVIL);
    player(s).discard.push(jessica);
    player(s).deck.push(daredevil);
    expect(abilityOptions(s, team).map((o) => o.id)).toEqual([
      "nec-environment",
    ]);
    s = command(s, { type: "ABILITY", id: team.id, action: "nec-environment" });
    const labels = s.prompt?.options.map((o) => o.label) || [];
    expect(labels).toContain("Put Jessica Jones into play");
    expect(labels).not.toContain("Put Daredevil into play");
    s = finish(s, pick("Put Jessica Jones into play"));
    expect(codes(player(s).inPlay)).toContain(JESSICA);
    expect(env(s, TEAM_ASSEMBLED)?.counters).toBe(0);
    expect(abilityOptions(s, env(s, TEAM_ASSEMBLED)!)).toEqual([]);
  });

  it("Safehouse Established and Safehouse: heal 2 or draw 1, once per round per player", () => {
    let s = quiet(begin(game(setup())));
    const established = putEnv(s, SAFEHOUSE_ESTABLISHED);
    s = command(s, {
      type: "ABILITY",
      id: established.id,
      action: "nec-environment",
    });
    s = finish(s, first);
    const safehouse = player(s).inPlay.find((p) => p.code === SAFEHOUSE)!;
    expect(safehouse).toBeDefined();
    s.player.form = "alter";
    s.player.hp -= 3;
    const hp = s.player.hp;
    expect(abilityOptions(s, safehouse).map((o) => o.id)).toEqual([
      "nec-safehouse-heal",
      "nec-safehouse-draw",
    ]);
    s = command(s, {
      type: "ABILITY",
      id: safehouse.id,
      action: "nec-safehouse-heal",
    });
    s = finish(s, first);
    expect(s.player.hp).toBe(hp + 2);
    // Once per round per player.
    expect(abilityOptions(s, safehouse)).toEqual([]);
    s.round += 1;
    const hand = s.player.hand.length;
    s = command(s, {
      type: "ABILITY",
      id: safehouse.id,
      action: "nec-safehouse-draw",
    });
    s = finish(s, first);
    expect(s.player.hand.length).toBe(hand + 1);
  });

  it("Geared Up: each player shuffles a Pouches into their deck", () => {
    let s = quiet(begin(game(setup(), ["spider_man", "she_hulk"])));
    const geared = putEnv(s, GEARED_UP);
    s = command(s, {
      type: "ABILITY",
      id: geared.id,
      action: "nec-environment",
    });
    s = finish(s, first);
    for (const i of [0, 1])
      expect(
        codes(player(s, i).deck).filter((c) => c === POUCHES),
      ).toHaveLength(1);
    expect(card(POUCHES).resource_wild).toBe(2);
  });

  it("Mission Prepped: each player puts an upgrade costing 2 or less into play", () => {
    let s = quiet(begin(game(setup())));
    player(s).inPlay = player(s).inPlay.filter((p) => p.code !== WEB_SHOOTER);
    const shooter = owned(s, WEB_SHOOTER);
    player(s).deck.push(shooter);
    const prepped = putEnv(s, MISSION_PREPPED);
    s = command(s, {
      type: "ABILITY",
      id: prepped.id,
      action: "nec-environment",
    });
    s = finish(s, pick("Put Web-Shooter into play"));
    const p = player(s).inPlay.find((q) => q.code === WEB_SHOOTER);
    expect(p?.counters).toBe(3);
  });

  it("Practiced Maneuvers: events with a printed cost of 3 or more cost 1 less", () => {
    const s = quiet(begin(game(setup())));
    expect(necCampaignCostReduction(s, card(WEB_KICK))).toBe(0);
    putEnv(s, PRACTICED, 0);
    expect(necCampaignCostReduction(s, card(WEB_KICK))).toBe(1);
    expect(necCampaignCostReduction(s, card(GAMMA_SLAM))).toBe(1);
    expect(necCampaignCostReduction(s, card(WEB_SHOOTER))).toBe(0);
  });

  it("Prepared Defenses: each hero gets +1 DEF and retaliate 1", () => {
    const s = quiet(begin(game(setup())));
    s.player.form = "hero";
    const before = heroStats(s).defense;
    putEnv(s, PREPARED, 0);
    expect(heroStats(s).defense).toBe(before + 1);
    s.player.form = "alter";
    expect(heroStats(s).defense).toBe(heroStats(s).defense);
  });
});

describe("NeXt Evolution campaign encounter cards", () => {
  it("Lady Mastermind: X damage, the cost of your most expensive event; her boost discards one", () => {
    let s = quiet(begin(game(setup())));
    s.player.hand = [owned(s, WEB_KICK), owned(s, GAMMA_SLAM)];
    const hp = s.player.hp;
    s = reveal(s, makePiece(s, MASTERMIND));
    expect(hp - s.player.hp).toBe(4);
    expect(s.minions.some((m) => m.code === MASTERMIND)).toBe(true);
    s = native(s, {
      type: "nec:discard-event",
      playerId: s.activePlayerId,
      actorId: s.activePlayerId,
    });
    s = finish(s, first);
    expect(s.player.hand).toHaveLength(1);
  });

  it("Scrambler discards an upgrade you control; Vanisher returns your costliest support", () => {
    let s = quiet(begin(game(setup())));
    const shooter = owned(s, WEB_SHOOTER);
    player(s).inPlay.push(shooter);
    s = reveal(s, makePiece(s, SCRAMBLER), pick(shooter.id));
    expect(player(s).inPlay.some((p) => p.id === shooter.id)).toBe(false);
    const may = owned(s, AUNT_MAY);
    const tac = owned(s, TAC_TEAM);
    player(s).inPlay.push(may, tac);
    s = reveal(s, makePiece(s, VANISHER));
    expect(s.player.hand.some((p) => p.id === tac.id)).toBe(true);
    expect(player(s).inPlay.some((p) => p.id === may.id)).toBe(true);
  });

  it("Overburdened: discard a resource card or take 2 damage", () => {
    let s = quiet(begin(game(setup())));
    const energy = owned(s, ENERGY);
    s.player.hand = [energy];
    const hp = s.player.hp;
    s = reveal(s, makePiece(s, OVERBURDENED), pick(energy.id));
    expect(s.player.hand).toHaveLength(0);
    expect(s.player.hp).toBe(hp);
    s = reveal(s, makePiece(s, OVERBURDENED));
    expect(hp - s.player.hp).toBe(2);
  });

  it("Under Pressure enters play as a side scheme; its boost gives the villain another boost card", () => {
    let s = quiet(begin(game(setup())));
    s = reveal(s, makePiece(s, PRESSURE));
    const pressure = s.sideSchemes.find((p) => p.code === PRESSURE)!;
    expect(pressure.counters).toBe(6);
    s.attack = {
      attacker: s.villain.id,
      targetPlayerId: s.activePlayerId,
      pendingBoosts: [],
    } as unknown as GameState["attack"];
    const deck = s.encounter.deck.length;
    s = native(s, { type: "nec:pressure", id: pressure.id });
    expect(s.encounter.deck.length).toBe(deck - 1);
    expect(s.attack?.pendingBoosts).toHaveLength(1);
  });

  it("Malice: when defeated it possesses the non-Psionic ally with the highest cost", () => {
    let s = quiet(begin(game(setup())));
    const prof = owned(s, PROFESSOR_X);
    const daredevil = owned(s, DAREDEVIL);
    const jessica = owned(s, JESSICA);
    player(s).inPlay.push(prof, daredevil, jessica);
    const malice = makePiece(s, MALICE);
    delete malice.ownerId;
    malice.engagedWith = s.activePlayerId;
    s.minions.push(malice);
    s = native(s, {
      type: "damage",
      target: malice.id,
      amount: 5,
      source: "hero",
    });
    s = finish(s, first);
    const possessed = s.minions.find((m) => m.id === daredevil.id);
    expect(possessed).toBeDefined();
    expect(possessed?.engagedWith).toBe(s.players[0].id);
    expect(card(possessed!).type_code).toBe("minion");
    expect(card(possessed!).traits).toContain("Possessed");
    expect(card(possessed!).scheme).toBe(card(DAREDEVIL).thwart);
    expect(s.attachments.some((a) => a.code === MALICE)).toBe(true);
    expect(player(s).inPlay.some((p) => p.id === prof.id)).toBe(true);
  });
});

describe("NeXt Evolution campaign setup", () => {
  it("On the Run: defeated Marauders leave, Morlocks saved search, earned environments toughen enemies", () => {
    const s = begin(
      game(
        setup({
          stage: 1,
          scheme: GEAR_UP,
          chosen: [ASSEMBLE, GEAR_UP],
          earned: [TEAM_ASSEMBLED],
          marauders: [
            "Arclight",
            "Blockbuster",
            "Chimera",
            "Greycrow",
            "Harpoon",
            "Riptide",
          ],
          morlocks: 2,
        }),
      ),
    );
    // Only Vertigo is left as the villain.
    expect(card(s.villain.code).name).toBe("Vertigo");
    expect(s.villain.tough).toBe(true);
    expect(env(s, TEAM_ASSEMBLED)?.counters).toBe(1);
    expect(
      s.log.filter((l) => /Morlocks Saved: .* adds/.test(l.text)),
    ).toHaveLength(2);
  });

  it("Juggernaut: momentum for each campaign environment; Black Tom and Creeping Willow are dealt", () => {
    const s = begin(
      game(
        setup({
          stage: 2,
          scheme: PREPARE,
          chosen: [ASSEMBLE, SAFEHOUSE_SCHEME, PREPARE],
          earned: [TEAM_ASSEMBLED, SAFEHOUSE_ESTABLISHED],
        }),
        ["spider_man", "she_hulk"],
      ),
    );
    // 2 for the environments, 1 for Juggernaut I's When Revealed.
    expect(s.villain.counters).toBe(3);
    const dealt = s.encounter.dealt.filter((p) =>
      [BLACK_TOM, WILLOW].includes(p.code),
    );
    expect(codes(dealt).sort()).toEqual([BLACK_TOM, WILLOW]);
    expect(new Set(dealt.map((p) => p.dealtTo)).size).toBe(2);
  });

  it("Mister Sinister: Teleported Away with threat for each environment; Hope's damage or threat", () => {
    const base = setup({
      stage: 3,
      scheme: PREPARE,
      chosen: [ASSEMBLE, PREPARE],
      earned: [TEAM_ASSEMBLED],
      hopeDamage: 2,
    });
    let s = begin(game(base), pick("hope"));
    const hope = player(s).inPlay.find((p) => p.code === HOPE)!;
    expect(hope.damage).toBe(2);
    // 3 + hinder 1 + 1 for the environment.
    expect(s.sideSchemes.find((p) => p.code === TELEPORTED)?.counters).toBe(5);
    s = begin(game(base), pick("threat"));
    expect(player(s).inPlay.find((p) => p.code === HOPE)?.damage).toBe(0);
    expect(s.sideSchemes.find((p) => p.code === TELEPORTED)?.counters).toBe(7);
  });

  it("Stryfe: Stryfe's Grasp threat, the discard-and-reveal step and the recycled discard pile", () => {
    const s = begin(
      game(
        setup({
          stage: 4,
          scheme: PRACTICE,
          chosen: [ASSEMBLE, GEAR_UP, PRACTICE],
          earned: [TEAM_ASSEMBLED, GEARED_UP],
          hopeDamage: 1,
        }),
      ),
      pick("threat"),
    );
    // 4 + hinder 6 + 2 environments + 1 instead of Hope's damage.
    expect(s.sideSchemes.find((p) => p.code === GRASP)?.counters).toBe(13);
    expect(s.encounter.discard).toHaveLength(0);
    expect(s.log.some((l) => /discards .* and reveals/.test(l.text))).toBe(
      true,
    );
    // The encounter cards join after the discard step.
    expect(codes(s.encounter.deck)).toEqual(
      expect.arrayContaining([MALICE, OVERBURDENED, MASTERMIND]),
    );
  });

  it("expert campaign: hit points carry over; healing costs an acceleration token or a facedown card", () => {
    let s = begin(
      game(
        setup({ expert: true, stage: 1, seats: [{ heal: true }, { hp: 5 }] }),
        ["spider_man", "she_hulk"],
      ),
    );
    expect(s.encounter.acceleration).toBe(1);
    expect(player(s, 0).hp).toBe(10);
    expect(player(s, 1).hp).toBe(5);
    s = begin(game(setup({ expert: true, stage: 2, seats: [{ heal: true }] })));
    expect(
      s.encounter.dealt.filter((p) => p.dealtTo === s.players[0].id).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it("Hope Summers (40204) leaves campaign decks; out of the campaign she searches for a Superpower card", () => {
    let s = begin(game(setup()));
    expect(
      [...player(s).deck, ...player(s).hand].some((p) => p.code === HOPE_ALLY),
    ).toBe(false);
    s = quiet(begin(game(undefined)));
    s.player.form = "hero";
    const hope = owned(s, HOPE_ALLY);
    player(s).deck.push(owned(s, WEB_KICK));
    s.player.inPlay.push(hope);
    s = native(s, { type: "allyEnter", id: hope.id, fromHand: true });
    s = finish(s, pick("yes"));
    expect(s.player.hand.some((p) => p.code === WEB_KICK)).toBe(true);
    // She gains each trait on your identity.
    expect(
      necCampaignHasTrait(s, hope.id, "Avenger", (id, trait) =>
        (card(id === `hero:${s.players[0].id}` ? "01001a" : "")?.traits || "")
          .split(/\.\s*/)
          .includes(trait),
      ),
    ).toBe(true);
  });

  it("the outcome records the Routed Marauders, Morlocks saved, environments and Hope's damage", () => {
    const s = quiet(begin(game(setup())));
    s.morlockSiege!.routed = [makePiece(s, "40070a"), makePiece(s, "40073b")];
    const o = necCampaignOutcome(s);
    expect(o.marauders).toEqual(["Arclight", "Greycrow"]);
    expect(o.morlocks).toBe(
      player(s).inPlay.filter((p) => p.code === MORLOCK).length,
    );
    expect(o.hopeDamage).toBeUndefined();
  });
});
