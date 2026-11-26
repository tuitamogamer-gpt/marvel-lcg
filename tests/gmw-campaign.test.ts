import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { cardCost, makePiece, newGame } from "../src/game/engine.js";
import { card } from "../src/game/cards.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import {
  GMW_CAMPAIGN_SCRIPT_CODES,
  GMW_MARKET_CARDS,
  gmwCampaignOutcome,
  gmwUnitCost,
  type GmwCampaignSetup,
} from "../src/game/gmw-campaign.js";
import {
  command,
  choose,
  finish,
  hand,
  minion,
  native,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const KEEP_DOWN = "01104";
const MILANO = "16142";

const setup = (extra: Partial<GmwCampaignSetup> = {}): GmwCampaignSetup => ({
  campaign: "gmw",
  expert: false,
  stage: 0,
  seats: [{ cards: [] }],
  marks: 0,
  artifacts: [],
  ...extra,
});
function game(
  campaign: GmwCampaignSetup | undefined,
  villainId = "brotherhood_of_badoon",
  difficulty: "standard" | "expert" = "standard",
) {
  return newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId,
    seed: 16150,
    pacing: "expert",
    difficulty,
    ...(campaign ? { campaign } : {}),
  });
}
/** A started Rhino game in hero form with a quiet encounter deck. */
function started(alter = false) {
  let s = game(undefined, "rhino");
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.maxHp = 100;
  s.villain.hp = 60;
  s.scheme.threat = 3;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const playCard = (s: GameState, p: Piece) =>
  command(s, { type: "PLAY", id: p.id });
const ability = (s: GameState, id: string, action = "gmw-mod") =>
  command(s, { type: "ABILITY", id, action } as never);
const owned = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  p.ownerId = s.activePlayerId;
  return p;
};
const putInPlay = (s: GameState, code: string) => {
  const p = owned(s, code);
  s.player.inPlay.push(p);
  return p;
};
const everywhere = (s: GameState) => [
  ...s.player.deck,
  ...s.player.hand,
  ...s.player.inPlay,
  ...s.player.discard,
];

describe("The Galaxy's Most Wanted campaign cards", () => {
  it("registers all forty-three campaign faces and The Market's unit costs", () => {
    const faces = (raw as { code: string; set_code?: string }[]).filter((c) =>
      ["the_market", "challenge", "badoon_headhunter"].includes(
        c.set_code || "",
      ),
    );
    expect(faces).toHaveLength(43);
    expect(faces.map((c) => c.code).sort()).toEqual(
      [...GMW_CAMPAIGN_SCRIPT_CODES].sort(),
    );
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    expect(GMW_MARKET_CARDS.map(gmwUnitCost)).toEqual([
      1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7,
      7, 7, 7,
    ]);
  });

  it("seat setup: Market cards join the deck, The Collection's cards leave it, expert hit points", () => {
    const plain = game(setup({ stage: 2 }), "escape_the_museum");
    const web = everywhere(plain).find(
      (p) => card(p.code).type_code === "event",
    )!;
    const s = game(
      setup({
        stage: 2,
        expert: true,
        seats: [{ cards: ["16150", "16163"], collection: [web.code], hp: 6 }],
      }),
      "escape_the_museum",
    );
    const codes = everywhere(s).map((p) => p.code);
    expect(codes).toContain("16150");
    expect(codes).toContain("16163");
    expect(codes.filter((c) => c === web.code).length).toBe(
      everywhere(plain).filter((p) => p.code === web.code).length - 1,
    );
    expect(s.removed.map((p) => p.code)).toContain(web.code);
    expect(s.player.hp).toBe(6);
    expect(s.gmwCampaign?.setup?.stage).toBe(2);
  });

  it("encounter setup: each scenario's challenge side scheme and Badoon Headhunter cards", () => {
    const one = game(setup());
    const blitz = one.sideSchemes.find((p) => p.code === "16178a")!;
    // Base threat 2 and Hinder 3 per player.
    expect(blitz.counters).toBe(2 + 3);
    expect(one.encounter.deck.map((p) => p.code)).toContain("16183");
    expect(one.encounter.deck.map((p) => p.code)).not.toContain("16184");
    const expertMode = game(setup(), "brotherhood_of_badoon", "expert");
    expect(expertMode.sideSchemes.map((p) => p.code)).toContain("16178b");
    const two = game(setup({ stage: 1, marks: 1 }), "infiltrate_the_museum");
    expect(two.sideSchemes.map((p) => p.code)).toContain("16179a");
    expect(two.encounter.deck.map((p) => p.code)).toEqual(
      expect.arrayContaining(["16183", "16184"]),
    );
    const three = game(setup({ stage: 2, marks: 2 }), "escape_the_museum");
    expect(three.sideSchemes.map((p) => p.code)).toContain("16180a");
    expect(three.encounter.deck.map((p) => p.code)).toEqual(
      expect.arrayContaining(["16183", "16184", "16185"]),
    );
  });

  it("Nebula setup: the recorded Galactic Artifacts and their setup effects", () => {
    const plain = game(setup({ stage: 3, marks: 3 }), "nebula");
    expect(plain.sideSchemes.map((p) => p.code)).toContain("16181a");
    expect(plain.encounter.deck.map((p) => p.code)).toEqual(
      expect.arrayContaining(["16183", "16184", "16185", "16186"]),
    );
    const s = game(
      setup({
        stage: 3,
        artifacts: ["16127", "16128", "16129", "16130"],
      }),
      "nebula",
    );
    const codes = s.encounter.deck.map((p) => p.code);
    for (const code of ["16127", "16128", "16129", "16130"])
      expect(codes).toContain(code);
    const ship = (x: GameState) =>
      (x.environments || []).find((p) => p.code === "16093")!;
    expect(ship(s).counters).toBe((ship(plain).counters || 0) + 1);
    expect(s.encounter.dealt.length).toBe(plain.encounter.dealt.length + 1);
    expect(s.encounter.storedBoosts?.length || 0).toBe(
      (plain.encounter.storedBoosts?.length || 0) + 1,
    );
    expect(s.villain.tough).toBe(true);
  });

  it("expert Nebula setup attaches a Technique to Nebula", () => {
    const s = game(setup({ stage: 3, expert: true }), "nebula");
    expect(
      s.attachments.some(
        (p) =>
          p.attachedTo === s.villain.id &&
          (card(p.code).traits || "").includes("Technique."),
      ),
    ).toBe(true);
  });

  it("Ronan setup: You Stand Accused!, Pincer Maneuver's threat, Kree Supremacy and the expert threat", () => {
    const plain = game(setup({ stage: 4 }), "ronan");
    expect(plain.sideSchemes.map((p) => p.code)).not.toContain("16182a");
    const pincer = (x: GameState) =>
      x.sideSchemes.find((p) => p.code === "16112")!;
    // Base 3 and Hinder 2 per player, plus 3 minus no evasion counters.
    expect(pincer(plain).counters).toBe(3 + 2 + 3);
    const s = game(
      setup({
        stage: 4,
        powerStone: 0,
        evasion: 2,
        kreeSupremacy: true,
        marks: 4,
        expert: true,
      }),
      "ronan",
    );
    expect(pincer(s).counters).toBe(3 + 2 + 1);
    expect(s.sideSchemes.map((p) => p.code)).toContain("16182a");
    expect(s.encounter.dealt.map((p) => p.code)).toContain("16116");
    expect(s.encounter.deck.map((p) => p.code)).toContain("16187");
    expect(s.scheme.threat).toBe(plain.scheme.threat + 1);
  });

  it("expert Brotherhood of Badoon: each player puts a minion into play after the opening hands", () => {
    let s = game(setup({ expert: true }));
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s);
    expect(s.minions.some((m) => m.engagedWith === s.activePlayerId)).toBe(
      true,
    );
  });

  it("expert Infiltrate the Museum: each player puts a card from hand into The Collection", () => {
    let s = game(setup({ expert: true, stage: 1 }), "infiltrate_the_museum");
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    const before = s.collector!.collection.length;
    s = until(s, (v) => v.prompt?.title === "The Collection");
    const chosen = s.prompt!.options[0].id;
    s = finish(choose(s, chosen));
    expect(s.collector!.collection.length).toBe(before + 1);
    expect(s.collector!.collection.some((p) => p.id === chosen)).toBe(true);
  });
});

describe("The Market's events", () => {
  it("Brainstorm removes 3 threat when the top card has the named type, then places it and draws", () => {
    let s = started();
    const [p] = hand(s, "16150");
    const topCard = s.player.deck[0];
    const type = card(topCard.code).type_code;
    s = playCard(s, p);
    s = choose(s, type);
    s = choose(s, "bottom");
    s = finish(s);
    expect(s.scheme.threat).toBe(0);
    expect(s.player.hand.length).toBe(1);
    expect(s.player.deck.at(-1)!.id).toBe(topCard.id);
  });

  it("By Any Means places 2 threat, deals 3 damage to the villain and draws", () => {
    let s = started();
    const [p] = hand(s, "16151");
    s = finish(playCard(s, p));
    expect(s.scheme.threat).toBe(5);
    expect(s.villain.hp).toBe(57);
    expect(s.player.hand.length).toBe(1);
  });

  it("Contingency Plan deals 1 damage per resource type discarded", () => {
    let s = started();
    const [p] = hand(s, "16152");
    for (const code of ["01088", "01089", "01090", "01088"].reverse())
      s.player.deck.unshift(owned(s, code));
    s = finish(
      playCard(s, p),
      (v) => v.prompt?.options.find((o) => o.id === v.villain.id)?.id,
    );
    expect(s.villain.hp).toBe(57);
  });

  it("Calculate the Odds draws, then the chosen player may draw and discard", () => {
    let s = started();
    const [p] = hand(s, "16154");
    s = playCard(s, p);
    s = choose(s, s.activePlayerId);
    s = choose(s, "yes");
    const discard = s.prompt!.options[0].id;
    s = finish(choose(s, discard));
    expect(s.player.hand.length).toBe(1);
    expect(s.player.discard.map((x) => x.id)).toContain(discard);
  });

  it("Creative Solution removes a status card: tough deals 3 damage to an enemy", () => {
    let s = started();
    s.villain.tough = true;
    const [p] = hand(s, "16155");
    s = playCard(s, p);
    s = choose(s, `${s.villain.id}:tough`);
    s = finish(s);
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(57);
  });

  it("Grapple and Wing It deal 1 damage, give the enemy a status card and the hero the same", () => {
    let s = started();
    const m = minion(s, "01103");
    const [grapple] = hand(s, "16156");
    s = playCard(s, grapple);
    s = finish(choose(s, m.id));
    expect(s.minions.find((x) => x.id === m.id)!.stunned).toBe(true);
    expect(s.minions.find((x) => x.id === m.id)!.damage).toBe(1);
    expect(s.player.stunned).toBe(true);
    s = started();
    const [wing] = hand(s, "16157");
    s = finish(playCard(s, wing));
    expect(s.villain.confused).toBe(true);
    expect(s.player.confused).toBe(true);
  });

  it("Defy Danger deals 5 damage and the hero takes 1 per boost icon discarded", () => {
    let s = started();
    s.encounter.deck.unshift(makePiece(s, "01111"));
    const icons = card("01111").boost || 0;
    const [p, r] = hand(s, "16159", "01088");
    const hp = s.player.hp;
    s = playCard(s, p);
    s = command(s, { type: "PAY", ids: [r.id] } as never);
    s = finish(s);
    expect(s.villain.hp).toBe(55);
    expect(s.player.hp).toBe(hp - icons);
  });

  it("In Harm's Way: take 2 damage, remove 5 threat from a scheme", () => {
    let s = started();
    const [p, r] = hand(s, "16160", "01088");
    const hp = s.player.hp;
    s = playCard(s, p);
    s = command(s, { type: "PAY", ids: [r.id] } as never);
    s = finish(s);
    expect(s.player.hp).toBe(hp - 2);
    expect(s.scheme.threat).toBe(0);
  });

  it("Take the Fight to Them arranges the top encounter cards and draws", () => {
    let s = started();
    const a = makePiece(s, "01111");
    const b = makePiece(s, "01112");
    s.encounter.deck.unshift(a, b);
    const [p] = hand(s, "16161");
    s = playCard(s, p);
    s = choose(s, `${a.id}:discard`);
    s = choose(s, `${b.id}:bottom`);
    s = finish(s);
    expect(s.encounter.discard.map((x) => x.id)).toContain(a.id);
    expect(s.encounter.deck.at(-1)!.id).toBe(b.id);
    expect(s.player.hand.length).toBe(1);
  });

  it("Ardent Resolve readies a friendly character and draws", () => {
    let s = started();
    s.player.exhausted = true;
    const [p] = hand(s, "16166");
    s = finish(playCard(s, p));
    expect(s.player.exhausted).toBe(false);
    expect(s.player.hand.length).toBe(1);
  });

  it("Safeguard gives up to 2 friendly characters a tough status card", () => {
    let s = started();
    const ally = putInPlay(s, "01020");
    const [p] = hand(s, "16168");
    s = playCard(s, p);
    s = choose(s, `hero:${s.activePlayerId}`);
    s = choose(s, ally.id);
    s = finish(s);
    expect(s.player.tough).toBe(true);
    expect(s.player.inPlay.find((x) => x.id === ally.id)!.tough).toBe(true);
  });

  it("Sure Gamble reduces the next card played this phase by 3", () => {
    let s = started();
    const [p, ally] = hand(s, "16169", "01020");
    s = finish(playCard(s, p));
    const full = card("01020").cost || 0;
    expect(cardCost(s, card("01020"), ally)).toBe(Math.max(0, full - 3));
    s = finish(playCard(s, ally));
    expect(s.player.inPlay.some((x) => x.id === ally.id)).toBe(true);
    expect(s.gmwCampaign?.gamble).toBeUndefined();
  });

  it("Grand Strategy draws up to the hand size and is removed from the game", () => {
    let s = started();
    const [p] = hand(s, "16174");
    s = finish(playCard(s, p));
    expect(s.player.hand.length).toBe(5);
    expect(s.removed.map((x) => x.id)).toContain(p.id);
    expect(s.player.discard.map((x) => x.id)).not.toContain(p.id);
  });

  it("Power Unleashed deals 5 damage to the villain and removes 5 threat from the main scheme", () => {
    let s = started();
    const [p] = hand(s, "16175");
    s = finish(playCard(s, p));
    expect(s.villain.hp).toBe(55);
    expect(s.scheme.threat).toBe(0);
    expect(s.removed.map((x) => x.id)).toContain(p.id);
  });

  it("Tried and True returns up to 3 cards from a discard pile to hand", () => {
    let s = started();
    const old = [owned(s, "01088"), owned(s, "01089")];
    s.player.discard.push(...old);
    const [p] = hand(s, "16176");
    s = playCard(s, p);
    s = choose(s, s.activePlayerId);
    s = choose(s, old[0].id);
    s = choose(s, old[1].id);
    s = finish(s);
    expect(s.player.hand.map((x) => x.id)).toEqual(
      expect.arrayContaining(old.map((x) => x.id)),
    );
    expect(s.removed.map((x) => x.id)).toContain(p.id);
  });

  it("Triple Threat readies up to 3 characters", () => {
    let s = started();
    s.player.exhausted = true;
    const ally = putInPlay(s, "01020");
    ally.exhausted = true;
    const [p] = hand(s, "16177");
    s = playCard(s, p);
    s = choose(s, `hero:${s.activePlayerId}`);
    s = choose(s, ally.id);
    s = finish(s);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.inPlay.find((x) => x.id === ally.id)!.exhausted).toBe(
      false,
    );
  });
});

describe("The Market's Milano Mods", () => {
  it("Heavy Cannon deals 1 damage to each enemy, 1 more to the villain with the Milano", () => {
    let s = started();
    const m = minion(s, "01103");
    const cannon = putInPlay(s, "16163");
    s = finish(ability(s, cannon.id));
    expect(s.villain.hp).toBe(59);
    expect(s.minions.find((x) => x.id === m.id)!.damage).toBe(1);
    s = started();
    putInPlay(s, MILANO);
    const second = putInPlay(s, "16163");
    s = finish(ability(s, second.id));
    expect(s.villain.hp).toBe(58);
  });

  it("Hyper Thrusters and Targeting Screen remove threat", () => {
    let s = started();
    putInPlay(s, MILANO);
    const thrusters = putInPlay(s, "16164");
    s = finish(ability(s, thrusters.id));
    expect(s.scheme.threat).toBe(1);
    s.scheme.threat = 5;
    const screen = putInPlay(s, "16173");
    s = finish(ability(s, screen.id));
    expect(s.scheme.threat).toBe(2);
  });

  it("Reactor Core makes the next event this turn cost 1 less", () => {
    let s = started();
    const core = putInPlay(s, "16165");
    const deck = s.player.deck.length;
    s = finish(ability(s, core.id));
    expect(s.player.deck.length).toBe(deck - 2);
    expect(cardCost(s, card("16159"))).toBe(0);
    s = command(s, { type: "END_TURN" });
    expect(s.players[0].flags.gmwReactorCore).toBeUndefined();
  });

  it("Mounted Laser, Cargo Hold and Navigation Column", () => {
    let s = started();
    const laser = putInPlay(s, "16171");
    s = finish(ability(s, laser.id));
    expect(s.villain.hp).toBe(58);
    s.player.hp -= 2;
    const hp = s.player.hp;
    const hold = putInPlay(s, "16170");
    s = finish(ability(s, hold.id));
    expect(s.player.hp).toBe(hp + 1);
    const nav = putInPlay(s, "16172");
    const [junk] = hand(s, "01088");
    s = ability(s, nav.id);
    s = finish(choose(s, junk.id));
    expect(s.player.discard.map((x) => x.id)).toContain(junk.id);
    expect(s.player.hand.length).toBe(1);
  });

  it("Milano Mods are Hero Actions", () => {
    const s = started(true);
    const cannon = putInPlay(s, "16163");
    expect(() => ability(s, cannon.id)).toThrow();
  });
});

describe("The Market's interrupts", () => {
  it("In Defiance prevents 2 of an attack's damage and draws", () => {
    let s = started();
    s.encounter.deck = [];
    const [p] = hand(s, "16153");
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /In Defiance/));
    s = finish(choose(s, labelled(s, /In Defiance/)!));
    const atk = 2;
    expect(s.player.hp).toBe(hp - Math.max(0, atk - 2));
    expect(s.player.discard.map((x) => x.id)).toContain(p.id);
  });

  it("In Defiance and Close Call are played only in their windows", () => {
    const s = started();
    const [p] = hand(s, "16153");
    expect(() => playCard(s, p)).toThrow();
  });

  it("Onrush cancels a revealed encounter card and discards it", () => {
    let s = started();
    const treachery = makePiece(s, "01111");
    s.encounter.deck.unshift(treachery);
    hand(s, "16167");
    s = native(s, { type: "revealNext" });
    s = until(s, (v) => !!labelled(v, /Onrush/));
    s = finish(choose(s, labelled(s, /Onrush/)!));
    expect(s.encounter.discard.map((x) => x.id)).toContain(treachery.id);
  });
});

describe("Challenge side schemes and the Badoon Headhunter set", () => {
  it("challenge side schemes go to the victory display with their When Defeated abilities", () => {
    let s = started();
    const blitz = makePiece(s, "16180a");
    blitz.counters = 2;
    s.sideSchemes.push(blitz);
    const hp = s.player.hp;
    s = finish(
      native(s, {
        type: "thwart",
        target: blitz.id,
        amount: 2,
        source: "hero",
      }),
      (v) =>
        v.prompt?.title === "Forced responses"
          ? v.prompt.options[0].id
          : undefined,
    );
    expect(s.victoryDisplay?.map((x) => x.id)).toContain(blitz.id);
    expect(s.player.hp).toBe(hp - 1);
  });

  it("Badoon Headhunter goes to the victory display (Victory 2)", () => {
    let s = started();
    const m = minion(s, "16183");
    s = finish(
      native(s, { type: "damage", target: m.id, amount: 7, source: "hero" }),
    );
    expect(s.victoryDisplay?.map((x) => x.id)).toContain(m.id);
    expect(gmwCampaignOutcome(s).victory).toBe(2);
    expect(gmwCampaignOutcome(s).headhunter).toBe(true);
  });

  it("Dead to Rights exhausts the identity or places 2 threat", () => {
    let s = started();
    s.encounter.deck.unshift(makePiece(s, "16185"));
    s = finish(
      native(s, { type: "revealNext" }),
      (v) => v.prompt?.options.find((o) => o.id === "text")?.id,
    );
    expect(s.player.exhausted).toBe(true);
    s = started();
    s.player.exhausted = true;
    s.encounter.deck.unshift(makePiece(s, "16185"));
    s = finish(
      native(s, { type: "revealNext" }),
      (v) => v.prompt?.options.find((o) => o.id === "text")?.id,
    );
    expect(s.scheme.threat).toBe(5);
  });

  it("On the Hunt: take 2 damage or discard a card at random", () => {
    let s = started();
    s.encounter.deck.unshift(makePiece(s, "16184"));
    const hp = s.player.hp;
    s = native(s, { type: "revealNext" });
    s = choose(s, "text");
    s = until(s, (v) => offered(v, "damage"));
    s = finish(choose(s, "damage"));
    expect(s.player.hp).toBe(hp - 2);
  });
});

describe("The Market's interrupts in their windows", () => {
  it("Close Call cancels a boost card's icons and draws", () => {
    let s = started();
    const explosion = makePiece(s, "01111");
    s.encounter.deck.unshift(explosion);
    const [p] = hand(s, "16158");
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => !!labelled(v, /Close Call/));
    s = finish(choose(s, labelled(s, /Close Call/)!));
    // Rhino's 2 ATK without Explosion's 2 boost icons.
    expect(s.player.hp).toBe(hp - 2);
    expect(s.player.discard.map((x) => x.id)).toContain(p.id);
    expect(s.encounter.discard.map((x) => x.id)).toContain(explosion.id);
  });

  it("Armor Plating prevents 1 of any damage, 2 with the Milano", () => {
    let s = started();
    const plating = putInPlay(s, "16162");
    const hp = s.player.hp;
    s = native(s, { type: "damage", target: "hero", amount: 3, source: "x" });
    s = until(s, (v) => !!labelled(v, /Armor Plating/));
    s = finish(choose(s, labelled(s, /Armor Plating/)!));
    expect(s.player.hp).toBe(hp - 2);
    expect(s.player.inPlay.find((x) => x.id === plating.id)!.exhausted).toBe(
      true,
    );
    s = started();
    putInPlay(s, MILANO);
    putInPlay(s, "16162");
    const before = s.player.hp;
    s = native(s, { type: "damage", target: "hero", amount: 3, source: "x" });
    s = until(s, (v) => !!labelled(v, /Armor Plating/));
    s = finish(choose(s, labelled(s, /Armor Plating/)!));
    expect(s.player.hp).toBe(before - 1);
  });

  it("Badoon Headhunter's boost puts it into play engaged with the attacked player", () => {
    let s = started();
    const hunter = makePiece(s, "16183");
    s.encounter.deck.unshift(hunter);
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    const m = s.minions.find((x) => x.id === hunter.id);
    expect(m?.engagedWith).toBe(s.activePlayerId);
  });
});

describe("Challenge side schemes in their scenarios", () => {
  const begin = (s: GameState) => {
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    return finish(s);
  };
  it("Gallery of Splendor puts the top card of each deck into The Collection", () => {
    let s = begin(game(setup({ stage: 1 }), "infiltrate_the_museum"));
    const gallery = s.sideSchemes.find((p) => p.code === "16179a")!;
    const before = s.collector!.collection.length;
    const topCard = s.player.deck[0];
    s = finish(
      native(s, {
        type: "thwart",
        target: gallery.id,
        amount: gallery.counters,
        source: "hero",
      }),
      (v) =>
        v.prompt?.title === "Forced responses"
          ? v.prompt.options[0].id
          : undefined,
    );
    expect(s.collector!.collection.length).toBe(before + 1);
    expect(s.collector!.collection.map((p) => p.id)).toContain(topCard.id);
  });

  it("Guerrilla Tactics places evasion counters on Nebula's Ship", () => {
    let s = begin(game(setup({ stage: 3 }), "nebula"));
    const tactics = s.sideSchemes.find((p) => p.code === "16181a")!;
    const ship = () => (s.environments || []).find((p) => p.code === "16093")!;
    const before = ship().counters || 0;
    s = finish(
      native(s, {
        type: "thwart",
        target: tactics.id,
        amount: tactics.counters,
        source: "hero",
      }),
      (v) =>
        v.prompt?.title === "Forced responses"
          ? v.prompt.options[0].id
          : undefined,
    );
    expect(ship().counters).toBe(before + 2);
    expect(s.victoryDisplay?.map((p) => p.code)).toContain("16181a");
  });
});

describe("The campaign's victory facts", () => {
  it("reads the victory display, The Collection, the artifacts, the Power Stone and Nebula's Ship", () => {
    const s = started();
    s.victoryDisplay = [
      makePiece(s, "16183"),
      makePiece(s, "16178a"),
      makePiece(s, "16127"),
      makePiece(s, "16130"),
    ];
    s.collector = {
      currentMain: makePiece(s, "16073b"),
      villainDeck: [],
      collection: [owned(s, "01088"), makePiece(s, "16135")],
    };
    const stone = makePiece(s, "16149");
    stone.attachedTo = `hero:${s.activePlayerId}`;
    s.attachments.push(stone);
    const ship = makePiece(s, "16093");
    ship.counters = 2;
    s.environments = [ship];
    const o = gmwCampaignOutcome(s);
    // Badoon Headhunter (2) and Badoon Blitz (1); the artifacts are Victory 0.
    expect(o.victory).toBe(3);
    expect(o.headhunter).toBe(true);
    expect(o.artifacts).toEqual(["16127", "16130"]);
    expect(o.collectionSize).toBe(2);
    expect(o.collection).toEqual([{ code: "01088", seat: 0 }]);
    expect(o.powerStone).toBe(0);
    expect(o.evasion).toBe(2);
    expect(o.minions).toBe(false);
    expect(o.stage).toBe("1B");
    expect(o.remainingHP).toEqual([s.player.hp]);
    expect(o.defeated).toEqual([false]);
  });
});

describe("The Market's status conventions", () => {
  it("a stunned hero's attack event discards the stun status card instead of resolving", () => {
    let s = started();
    s.player.stunned = true;
    const [p] = hand(s, "16151");
    s = finish(playCard(s, p));
    expect(s.player.stunned).toBe(false);
    expect(s.villain.hp).toBe(60);
    expect(s.scheme.threat).toBe(3);
    expect(s.player.hand.length).toBe(0);
    expect(s.player.discard.map((x) => x.id)).toContain(p.id);
  });

  it("Creative Solution: stun removes 3 threat, confuse heals 3 damage from an identity", () => {
    let s = started();
    s.villain.stunned = true;
    const [p] = hand(s, "16155");
    s = playCard(s, p);
    s = finish(choose(s, `${s.villain.id}:stunned`));
    expect(s.villain.stunned).toBe(false);
    expect(s.scheme.threat).toBe(0);
    s = started();
    s.player.confused = true;
    s.player.hp -= 4;
    const hp = s.player.hp;
    const [q] = hand(s, "16155");
    s = playCard(s, q);
    s = finish(choose(s, `hero:${s.activePlayerId}:confused`));
    expect(s.player.confused).toBe(false);
    expect(s.player.hp).toBe(hp + 3);
  });
});
