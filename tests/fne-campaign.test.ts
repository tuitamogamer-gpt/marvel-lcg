import { describe, expect, it } from "vitest";
import { makePiece, newGame } from "../src/game/engine.js";
import { card } from "../src/game/cards.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { fneRacketOthers } from "../src/game/fear-no-evil.js";
import {
  FNE_CAMPAIGN_SCRIPT_CODES,
  fneOutcome,
  type FneCampaignSetup,
} from "../src/game/fne-campaign.js";
import { seatView } from "../src/game/team.js";
import { choose, command, finish, native, passId } from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const HEIST_OK = "60205a";
const HEIST_FAIL = "60205b";
const GETAWAY_OK = "60206a";
const GETAWAY_FAIL = "60206b";
const RACKET_OK = "60207a";
const RACKET_FAIL = "60207b";
const RAFT_OK = "60208a";
const RAFT_FAIL = "60208b";
const PRESSES_OK = "60209a";
const PRESSES_FAIL = "60209b";
const MARY = "60210a";
const BLOODY = "60210b";
const PRISONERS = ["60144", "60145", "60146", "60147", "60148", "60149"];
const BUGLE = ["60153", "60154", "60155", "60156"];
const TANKER = "60131";
const WESLEY = "60165";
const PSYCHE = "60112";
const KEEP_DOWN = "01104";
const BLACK_CAT = "01002";

const setup = (extra: Partial<FneCampaignSetup> = {}): FneCampaignSetup => ({
  campaign: "fne",
  scenario: "fne_the_getaway",
  marks: 0,
  environments: [],
  removed: [],
  seats: [{}],
  ...extra,
});
function game(
  campaign: FneCampaignSetup,
  options: {
    heroes?: string[];
    difficulty?: "standard" | "expert";
    underling?: string;
  } = {},
) {
  const heroes = options.heroes || ["spider_man"];
  return newGame({
    heroId: heroes[0],
    aspect: "justice",
    heroes: heroes.map((heroId) => ({ heroId, aspect: "justice" as const })),
    villainId: campaign.scenario,
    seed: 60205,
    pacing: "expert",
    difficulty: options.difficulty || "standard",
    ...(campaign.scenario === "fne_kingpin"
      ? {}
      : { underling: options.underling || "hammerhead" }),
    campaign: {
      ...campaign,
      seats: heroes.map((_, i) => campaign.seats[i] || {}),
    },
  });
}
const first = (v: GameState) =>
  passId(v) ? undefined : v.prompt?.options[0]?.id;
/** Keep the opening hands and resolve the setup, answering with prefer. */
function begin(s: GameState, prefer = first) {
  for (let n = 0; n < 60 && (s.phase === "mulligan" || s.prompt); n++)
    s = s.prompt
      ? finish(s, prefer)
      : command(s, { type: "MULLIGAN", ids: [] });
  return s;
}
/** Keep the opening hands, stopping at the first prompt titled title. */
function upTo(s: GameState, title: RegExp) {
  for (let n = 0; n < 60 && !title.test(s.prompt?.title || ""); n++)
    s = s.prompt
      ? choose(s, first(s) || passId(s)!)
      : command(s, { type: "MULLIGAN", ids: [] });
  expect(s.prompt?.title).toMatch(title);
  return s;
}
const codes = (pieces: { code: string }[]) => pieces.map((p) => p.code);
const player = (s: GameState, i = 0) => seatView(s, s.players[i].id).player;
const env = (s: GameState) => codes(s.environments || []);
const dealtTo = (s: GameState, i = 0) =>
  s.encounter.dealt.filter((p) => p.dealtTo === s.players[i].id);
const allyOf = (s: GameState, code: string, i = 0) =>
  player(s, i).inPlay.find((p) => p.code === code);
function owned(s: GameState, code: string, i = 0) {
  const p = makePiece(s, code);
  p.ownerId = s.players[i].id;
  return p;
}
/** A quiet encounter deck, so that nothing is revealed by accident. */
function quiet(s: GameState) {
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}

describe("Fear No Evil campaign: the campaign cards", () => {
  it("registers every campaign face", () => {
    expect(FNE_CAMPAIGN_SCRIPT_CODES).toHaveLength(12);
    for (const code of FNE_CAMPAIGN_SCRIPT_CODES) {
      expect(card(code), code).toBeTruthy();
      expect(hasExecutableScript(code), code).toBe(true);
    }
  });
});

describe("Fear No Evil campaign setup", () => {
  it("puts each resolved scenario's environment into play on its side, in the log's order", () => {
    const s = game(
      setup({
        environments: [PRESSES_OK, RAFT_FAIL, HEIST_OK, RACKET_FAIL],
      }),
    );
    expect(env(s)).toEqual([HEIST_OK, RACKET_FAIL, RAFT_FAIL, PRESSES_OK]);
    expect(
      s.log.some((l) =>
        /Art Museum Heist begins the game on its Completed side/.test(l.text),
      ),
    ).toBe(true);
  });

  it("The Raft Breakout (Failed): its Prisoners join the encounter deck; in expert mode one is dealt to each player first", () => {
    let s = game(setup({ environments: [RAFT_FAIL] }), {
      heroes: ["spider_man", "she_hulk"],
    });
    let deck = codes(s.encounter.deck);
    for (const code of PRISONERS) expect(deck, code).toContain(code);
    s = game(setup({ environments: [RAFT_FAIL] }), {
      heroes: ["spider_man", "she_hulk"],
      difficulty: "expert",
    });
    deck = codes(s.encounter.deck);
    const dealt = [...dealtTo(s, 0), ...dealtTo(s, 1)].filter((p) =>
      PRISONERS.includes(p.code),
    );
    expect(
      dealtTo(s, 0).filter((p) => PRISONERS.includes(p.code)),
    ).toHaveLength(1);
    expect(
      dealtTo(s, 1).filter((p) => PRISONERS.includes(p.code)),
    ).toHaveLength(1);
    expect(deck.filter((code) => PRISONERS.includes(code))).toHaveLength(4);
    for (const p of dealt) expect(deck).not.toContain(p.code);
  });

  it("Stop the Presses! (Failed): a facedown encounter card each, two in expert mode", () => {
    let s = game(setup({ environments: [PRESSES_FAIL] }), {
      heroes: ["spider_man", "she_hulk"],
    });
    expect(dealtTo(s, 0)).toHaveLength(1);
    expect(dealtTo(s, 1)).toHaveLength(1);
    s = game(setup({ environments: [PRESSES_FAIL] }), { difficulty: "expert" });
    expect(dealtTo(s, 0)).toHaveLength(2);
  });

  it("Art Museum Heist: Completed gives each identity a tough status card; Failed stuns or confuses it (both in expert mode)", () => {
    let s = begin(game(setup({ environments: [HEIST_OK] })));
    expect(player(s).tough).toBe(true);
    s = upTo(
      game(setup({ environments: [HEIST_FAIL] })),
      /Art Museum Heist \(Failed\)/,
    );
    expect(s.prompt!.options.map((o) => o.id)).toEqual(["stunned", "confused"]);
    s = begin(choose(s, "confused"));
    expect(player(s).confused).toBe(true);
    expect(player(s).stunned).toBe(false);
    s = begin(
      game(setup({ environments: [HEIST_FAIL] }), { difficulty: "expert" }),
    );
    expect(player(s).confused).toBe(true);
    expect(player(s).stunned).toBe(true);
  });

  it("The Getaway, Protection Racket and The Raft Breakout (Completed): search the deck and discard pile, then discard in expert mode", () => {
    for (const [face, kind, wanted] of [
      [GETAWAY_OK, "upgrade", "01008"],
      [RACKET_OK, "support", "01006"],
      [RAFT_OK, "ally", BLACK_CAT],
    ] as const) {
      let s = game(
        setup({ scenario: "fne_art_museum_heist", environments: [face] }),
      );
      // Every copy of the wanted card waits in the discard pile.
      const copies = [...player(s).deck, ...player(s).hand].filter(
        (q) => q.code === wanted,
      );
      player(s).deck = player(s).deck.filter((q) => q.code !== wanted);
      player(s).hand = player(s).hand.filter((q) => q.code !== wanted);
      player(s).discard.push(...copies);
      s = upTo(s, new RegExp(`${card(face)!.name} \\(Completed\\)`));
      expect(s.prompt!.text).toMatch(
        new RegExp(
          kind === "upgrade"
            ? "an upgrade"
            : kind === "ally"
              ? "an ally"
              : "a support",
        ),
      );
      const option = s.prompt!.options.find(
        (o) =>
          card(
            [...player(s).deck, ...player(s).discard].find((q) => q.id === o.id)
              ?.code || "",
          )?.code === wanted,
      )!;
      expect(option, kind).toBeTruthy();
      s = choose(s, option.id);
      expect(codes(player(s).hand), kind).toContain(wanted);
      expect(
        codes(player(s).discard).filter((code) => code === wanted),
      ).toHaveLength(copies.length - 1);
    }
    // Expert mode: a card is then discarded from the hand.
    let s = game(
      setup({ scenario: "fne_art_museum_heist", environments: [RAFT_OK] }),
      {
        difficulty: "expert",
      },
    );
    s = upTo(s, /The Raft Breakout \(Completed\)/);
    const hand = player(s).hand.length;
    s = choose(s, s.prompt!.options[0].id);
    expect(s.prompt?.title).toBe("Discard a card");
    s = choose(s, s.prompt!.options[0].id);
    expect(player(s).hand).toHaveLength(hand);
  });

  it("Protection Racket (Failed): each player discards 1 card, 2 in expert mode", () => {
    let s = upTo(
      game(setup({ environments: [RACKET_FAIL] })),
      /Discard a card/,
    );
    const hand = player(s).hand.length;
    s = begin(s);
    expect(player(s).hand).toHaveLength(hand - 1);
    s = upTo(
      game(setup({ environments: [RACKET_FAIL] }), { difficulty: "expert" }),
      /Discard a card/,
    );
    const before = player(s).hand.length;
    expect(s.prompt!.text).toMatch(/2 to discard/);
    s = choose(s, s.prompt!.options[0].id);
    expect(s.prompt?.title).toBe("Discard a card");
    s = choose(s, s.prompt!.options[0].id);
    expect(player(s).hand).toHaveLength(before - 2);
  });

  it("The Getaway (Failed): each player reveals an attachment from the encounter deck, or is dealt a facedown card", () => {
    let s = game(
      setup({ scenario: "fne_art_museum_heist", environments: [GETAWAY_FAIL] }),
    );
    s = upTo(s, /The Getaway \(Failed\)/);
    const option = s.prompt!.options[0];
    const code = s.encounter.deck.find((p) => p.id === option.id)!.code;
    expect(card(code)!.type_code).toBe("attachment");
    s = choose(s, option.id);
    s = begin(s);
    expect(codes(s.attachments)).toContain(code);
    // No attachment left in the encounter deck: a facedown card instead.
    s = quiet(
      game(
        setup({
          scenario: "fne_art_museum_heist",
          environments: [GETAWAY_FAIL],
        }),
      ),
    );
    const dealt = dealtTo(s).length;
    s = begin(s);
    expect(dealtTo(s).length).toBe(dealt + 1);
  });

  it("The Getaway (Failed), in expert mode: attachments cannot be discarded during the first round", () => {
    let s = begin(
      quiet(
        game(
          setup({
            scenario: "fne_art_museum_heist",
            environments: [GETAWAY_FAIL],
          }),
          { difficulty: "expert" },
        ),
      ),
    );
    const art = s.attachments.find((a) => a.attachedTo === s.villain.id)!;
    expect(art).toBeTruthy();
    s = native(s, { type: "discardPiece", id: art.id });
    expect(s.attachments.some((a) => a.id === art.id)).toBe(true);
    s.round = 2;
    s = native(s, { type: "discardPiece", id: art.id });
    expect(s.attachments.some((a) => a.id === art.id)).toBe(false);
  });

  it("Stop the Presses! (Completed): each player puts a Daily Bugle support not removed from the campaign into play", () => {
    let s = upTo(
      game(setup({ environments: [PRESSES_OK], removed: ["Betty Brant"] }), {
        heroes: ["spider_man", "she_hulk"],
      }),
      /Stop the Presses! \(Completed\)/,
    );
    expect(s.prompt!.options.map((o) => o.id)).toEqual(
      BUGLE.filter((code) => code !== "60154"),
    );
    s = choose(s, "60155");
    s = upTo(s, /Stop the Presses! \(Completed\)/);
    expect(s.prompt!.options.map((o) => o.id)).not.toContain("60155");
    s = begin(s);
    const jjj = allyOf(s, "60155")!;
    expect(jjj.counters).toBe(3);
    expect(jjj.ownerId).toBeUndefined();
    expect(
      player(s, 1).inPlay.filter((p) => BUGLE.includes(p.code)),
    ).toHaveLength(1);
  });

  it("removes the cards whose titles were removed from the campaign", () => {
    const s = game(setup({ removed: ["Black Cat"] }));
    const zones = [...player(s).deck, ...player(s).hand, ...player(s).inPlay];
    expect(codes(zones)).not.toContain(BLACK_CAT);
    expect(codes(s.removed)).toContain(BLACK_CAT);
  });

  it("expert campaign: recorded hit points, healed by REC with a facedown encounter card", () => {
    let s = game(setup({ seats: [{ hp: 4, heal: 3 }] }));
    expect(player(s).hp).toBe(7);
    expect(dealtTo(s)).toHaveLength(1);
    s = game(setup({ seats: [{ hp: 0, heal: 3 }] }));
    expect(player(s).hp).toBe(3);
    s = game(setup({ seats: [{ hp: 6 }] }));
    expect(player(s).hp).toBe(6);
    expect(dealtTo(s)).toHaveLength(0);
  });
});

describe("Fear No Evil campaign: each scenario's campaign setup", () => {
  it("Art Museum Heist: 1 threat (2 in expert mode) on the main scheme per check mark", () => {
    const threat = (marks: number, difficulty: "standard" | "expert") =>
      begin(
        quiet(
          game(setup({ scenario: "fne_art_museum_heist", marks }), {
            difficulty,
          }),
        ),
      ).scheme.threat;
    expect(threat(2, "standard") - threat(0, "standard")).toBe(2);
    expect(threat(1, "expert") - threat(0, "expert")).toBe(2);
  });

  it("Protection Racket: threat on each player's main scheme per check mark", () => {
    const run = (marks: number) =>
      begin(
        quiet(
          game(setup({ scenario: "fne_protection_racket", marks }), {
            heroes: ["spider_man", "iron_man"],
          }),
        ),
      );
    const none = run(0);
    const two = run(2);
    expect(two.scheme.threat - none.scheme.threat).toBe(2);
    expect(
      fneRacketOthers(two)[0].threat - fneRacketOthers(none)[0].threat,
    ).toBe(2);
  });

  it("The Raft Breakout: Prisoners get a tough status card, and with two check marks a facedown boost card", () => {
    let s = begin(game(setup({ scenario: "fne_the_raft_breakout", marks: 1 })));
    const prisoners = s.minions.filter((m) => PRISONERS.includes(m.code));
    expect(prisoners.length).toBeGreaterThan(0);
    for (const m of prisoners) {
      expect(m.tough).toBe(true);
      expect(m.inheritorBoosts || []).toHaveLength(0);
    }
    s = begin(game(setup({ scenario: "fne_the_raft_breakout", marks: 2 })));
    for (const m of s.minions.filter((q) => PRISONERS.includes(q.code))) {
      expect(m.tough).toBe(true);
      expect(m.inheritorBoosts).toHaveLength(1);
    }
  });

  it("The Getaway: check marks reveal Jackknifed Tanker Truck, and a second adds threat to it", () => {
    const tanker = (
      marks: number,
      difficulty: "standard" | "expert" = "standard",
    ) =>
      begin(
        game(setup({ scenario: "fne_the_getaway", marks }), { difficulty }),
      ).sideSchemes.find((p) => p.code === TANKER);
    expect(tanker(0)).toBeUndefined();
    const one = tanker(1)!;
    expect(one).toBeTruthy();
    expect(tanker(2)!.counters - one.counters).toBe(1);
    expect(tanker(2, "expert")!.counters - tanker(1, "expert")!.counters).toBe(
      2,
    );
  });

  it("Stop the Presses!: a stamina counter comes off each Daily Bugle support per check mark", () => {
    const s = begin(
      game(setup({ scenario: "fne_stop_the_presses", marks: 2 }), {
        heroes: ["spider_man", "she_hulk"],
      }),
    );
    const supports = s.players.flatMap((seat) =>
      seatView(s, seat.id).player.inPlay.filter((p) => BUGLE.includes(p.code)),
    );
    expect(supports).toHaveLength(2);
    for (const p of supports) expect(p.counters).toBe(1);
  });

  it("Kingpin: three Completed environments give each minion a tough status card; four reveal James Wesley", () => {
    let s = begin(
      game(
        setup({
          scenario: "fne_kingpin",
          environments: [HEIST_OK, GETAWAY_OK, RACKET_OK, RAFT_FAIL],
        }),
      ),
    );
    expect(s.minions.length).toBeGreaterThan(0);
    for (const m of s.minions) expect(m.tough, m.code).toBe(true);
    expect(codes(s.attachments)).not.toContain(WESLEY);
    s = begin(
      game(
        setup({
          scenario: "fne_kingpin",
          environments: [HEIST_OK, GETAWAY_OK, RACKET_OK, RAFT_OK],
        }),
      ),
    );
    expect(codes(s.attachments)).toContain(WESLEY);
    s = begin(
      game(
        setup({ scenario: "fne_kingpin", environments: [HEIST_OK, RAFT_FAIL] }),
      ),
    );
    expect(s.minions.some((m) => m.tough)).toBe(false);
  });
});

describe("Fear No Evil campaign: the Typhoid Mary campaign ally", () => {
  /** A started game with Typhoid Mary under the second player's control. */
  function withMary() {
    const s = begin(
      quiet(game(setup({ mary: 1 }), { heroes: ["spider_man", "she_hulk"] })),
    );
    return s;
  }
  it("begins the game under the chosen player's control", () => {
    const s = withMary();
    expect(allyOf(s, MARY, 1)).toBeTruthy();
    expect(allyOf(s, MARY, 0)).toBeUndefined();
    expect(codes(player(game(setup({ mary: 0 }))).inPlay)).toContain(MARY);
    // Removed from the campaign, she no longer begins the game in play.
    expect(
      codes(player(game(setup({ mary: 0, removed: ["Typhoid Mary"] }))).inPlay),
    ).not.toContain(MARY);
  });

  it("flips after her controller reveals a minion, and back after a side scheme, removing all damage", () => {
    let s = withMary();
    const mary = allyOf(s, MARY, 1)!;
    mary.damage = 2;
    const minion = makePiece(s, "60203");
    delete minion.ownerId;
    s = native(s, { type: "reveal", piece: minion, actorId: s.players[1].id });
    s = finish(s);
    const bloody = player(s, 1).inPlay.find((p) => p.id === mary.id)!;
    expect(bloody.code).toBe(BLOODY);
    expect(bloody.damage).toBe(0);
    bloody.damage = 1;
    const scheme = makePiece(s, "60173");
    delete scheme.ownerId;
    s = native(s, { type: "reveal", piece: scheme, actorId: s.players[1].id });
    s = finish(s);
    const back = player(s, 1).inPlay.find((p) => p.id === mary.id)!;
    expect(back.code).toBe(MARY);
    expect(back.damage).toBe(0);
  });

  it("another player's reveal does not flip her", () => {
    let s = withMary();
    const mary = allyOf(s, MARY, 1)!;
    const minion = makePiece(s, "60203");
    delete minion.ownerId;
    s = finish(
      native(s, { type: "reveal", piece: minion, actorId: s.players[0].id }),
    );
    expect(player(s, 1).inPlay.find((p) => p.id === mary.id)!.code).toBe(MARY);
  });

  it("defeated, she enters the victory display (Victory -1): Mary Defeated", () => {
    let s = withMary();
    const mary = allyOf(s, MARY, 1)!;
    s = finish(
      native(s, {
        type: "damage",
        target: mary.id,
        amount: 3,
        source: "test",
        actorId: s.players[1].id,
      }),
    );
    expect(codes(s.victoryDisplay || [])).toContain(MARY);
    expect(fneOutcome(s)!.maryDefeated).toBe(true);
  });
});

describe("Fear No Evil campaign: the victory instructions' facts", () => {
  it("records Trust Established, the unique allies and supports removed from the game, and hit points", () => {
    const s = begin(
      quiet(game(setup(), { heroes: ["spider_man", "she_hulk"] })),
    );
    let outcome = fneOutcome(s)!;
    expect(outcome.trust).toBe(false);
    expect(outcome.removed).toEqual([]);
    // Disturbed Psyche with 2 threat tokens.
    const psyche = makePiece(s, PSYCHE);
    delete psyche.ownerId;
    (s.environments ||= []).push(psyche);
    s.fearNoEvil!.psyche = { damage: 1, threat: 2 };
    // A unique ally and a non-unique support removed from the game; an
    // eliminated player's unique ally does not count.
    s.removed.push(
      owned(s, BLACK_CAT),
      owned(s, "01091"),
      owned(s, "01083", 1),
    );
    s.players[1].eliminated = true;
    player(s).hp = 7;
    outcome = fneOutcome(s)!;
    expect(outcome.trust).toBe(true);
    expect(outcome.removed).toEqual(["Black Cat"]);
    expect(outcome.remainingHP).toEqual([7, 0]);
    expect(outcome.defeatedPlayers).toEqual([false, true]);
    s.fearNoEvil!.psyche = { damage: 2, threat: 1 };
    expect(fneOutcome(s)!.trust).toBe(false);
  });

  it("a game outside the campaign records nothing", () => {
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "fne_the_getaway",
      seed: 1,
      underling: "hammerhead",
    });
    expect(fneOutcome(s)).toBeUndefined();
    expect(s.fneCampaign).toBeUndefined();
  });
});

/** Silence unused helpers in some environments. */
export const _unused = (p: Piece) => p;
