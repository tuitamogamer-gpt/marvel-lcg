import { describe, expect, it } from "vitest";
import { card, handSize, heroStats } from "../src/game/cards.js";
import {
  newGame,
  makePiece,
  cardCost,
  nativeHeroAbilityOptions,
  playable,
  abilityOptions,
} from "../src/game/engine.js";
import { deckErrors } from "../src/game/decks.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { paymentSources, resourcesFor } from "../src/game/payment.js";
import { rulesCode } from "../src/game/rules-code.js";
import {
  playerPhaseEnded,
  roundEnded,
  IRON_FIST_ALL_SCRIPT_CODES,
} from "../src/game/iron-fist.js";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import {
  command,
  choose,
  top,
  minion,
  side,
  native,
  hand,
  put,
  paidPlay,
  play,
  finish,
  encounterConserved,
  conserved,
  pay,
} from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

function base(alter = false) {
  let s = newGame({
    heroId: "iron_fist",
    aspect: "protection",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 64001,
    pacing: "expert",
  });
  s = finish(command(s, { type: "MULLIGAN", ids: [] }));
  if (!alter) s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.scheme.threat = 5;
  s.villain.hp = s.villain.maxHp = 50;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, "01104"));
  s.encounter.discard = [];
  return s;
}
const opt = (s: GameState, id: string) =>
  s.prompt?.options.find((q) => q.id === id)?.id;
const yes = (s: GameState) => opt(s, "yes");
const action = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action });
describe("Iron Fist pack", () => {
  it("registers all 34 imported faces and the published 40-card deck", () => {
    const expected = raw
      .filter((c) => c.pack_code === "iron_fist")
      .map((c) => c.code)
      .sort();
    expect(expected.length).toBe(34);
    expect([...IRON_FIST_ALL_SCRIPT_CODES].sort()).toEqual(expected);
    for (const code of expected)
      expect(hasExecutableScript(code), code).toBe(true);
    expect(rulesCode("64015")).toBe("26018");
    expect(rulesCode("64017")).toBe("09019");
    expect(rulesCode("64024")).toBe("62023");
    const codes = heroStarterCodes("iron_fist");
    expect(codes.length).toBe(40);
    expect(deckErrors("iron_fist", "protection", codes)).toEqual([]);
    const s = newGame({
      heroId: "iron_fist",
      aspect: "protection",
      villainId: "rhino",
      module: "bomb_scare",
      seed: 64002,
      pacing: "expert",
    });
    expect(s.encounter.deck.some((p) => p.code === "64026")).toBe(true);
  });
  it("Meditation moves one physical Technique without a play trigger, once per phase", () => {
    let s = base(true);
    const t = top(s, "64009");
    s = action(s, "identity", "meditation");
    s = finish(choose(s, t.id));
    expect(s.player.inPlay.some((p) => p.id === t.id)).toBe(true);
    expect(s.player.ironFistChi || 0).toBe(0);
    expect(nativeHeroAbilityOptions(s).map((o) => o.id)).not.toContain(
      "meditation",
    );
    expect(roundEnded(s)).toEqual([]);
    s = finish(command(s, { type: "FLIP" }));
    s = finish(native(s, ...roundEnded(s)));
    expect(s.player.discard.some((p) => p.id === t.id)).toBe(true);
    conserved(s, [t]);
  });
  it("earns chi after a play, optionally, and heals excess at player phase end only in hero form", () => {
    let s = base();
    s = finish(paidPlay(s, "64010"), yes);
    expect(s.player.ironFistChi).toBe(1);
    s = finish(paidPlay(s, "64011"));
    expect(s.player.ironFistChi).toBe(1);
    s.player.ironFistChi = 7;
    s.player.hp = 5;
    s = finish(native(s, ...playerPhaseEnded(s)));
    expect(s.player.ironFistChi).toBe(4);
    expect(s.player.hp).toBe(8);
    s.player.form = "alter";
    s.player.ironFistChi = 7;
    expect(playerPhaseEnded(s)).toEqual([]);
  });
  it("Deep Breathing stops at the first signature card", () => {
    let s = base();
    const [breath] = hand(s, "64002");
    const target = top(s, "64005"),
      other = top(s, "64022");
    s = finish(play(s, breath), yes);
    expect(s.player.hand.map((q) => q.id)).toContain(target.id);
    expect(s.player.discard.map((q) => q.id)).toContain(other.id);
    conserved(s, [target, other, breath]);
  });
  it("Dragon Punch spends chi before the post-play response and stuns at three", () => {
    let s = base();
    s.player.ironFistChi = 3;
    s = finish(paidPlay(s, "64003", "01089"), (v) => opt(v, "3") || yes(v));
    expect(s.villain.hp).toBe(42);
    expect(s.villain.stunned).toBe(true);
    expect(s.player.ironFistChi).toBe(1);
  });
  it("Fists of Fury deals three separate packets that remove tough first", () => {
    let s = base();
    s.villain.tough = true;
    s = finish(paidPlay(s, "64004", "64013"));
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(48);
  });
  it("The Way of Things can pay for a second thwart", () => {
    let s = base();
    s.player.ironFistChi = 2;
    s = finish(paidPlay(s, "64005", "64013"), (v) =>
      v.prompt?.title === "The Way of Things" ? yes(v) : undefined,
    );
    expect(s.scheme.threat).toBe(1);
    expect(s.player.ironFistChi).toBe(0);
  });
  it("Lei Kung can draw even in alter-ego and Book replays the top Technique", () => {
    let s = base(true);
    s.player.ironFistChi = 2;
    const lei = put(s, "64006");
    s = finish(action(s, lei.id, "lei-kung"));
    expect(s.player.hand.length).toBe(1);
    expect(s.player.ironFistChi).toBe(1);
    s = finish(command(s, { type: "FLIP" }));
    const book = put(s, "64007"),
      tech = top(s, "64009");
    s.player.discard.push(s.player.deck.shift()!);
    s = finish(action(s, book.id, "book"));
    s = finish(action(s, tech.id, "embody"));
    expect(s.player.ironFistChi).toBe(0);
    expect(s.player.inPlay.find((q) => q.id === tech.id)?.counters).toBe(1);
    conserved(s, [lei, book, tech]);
  });
  it("Feel the Flow and Keep 'Em Coming spend distinct counters", () => {
    let s = base();
    s.player.ironFistChi = 3;
    s.player.exhausted = true;
    const flow = put(s, "64010"),
      keep = put(s, "64011");
    s = finish(action(s, flow.id, "flow"));
    expect(s.scheme.threat).toBe(4);
    s = finish(action(s, keep.id, "ready"));
    expect(s.player.exhausted).toBe(false);
    expect(s.player.ironFistChi).toBe(0);
  });
  it("Channel the Iron Fist can boost a basic attack by two", () => {
    let s = base();
    s.player.ironFistChi = 1;
    put(s, "64008");
    s = finish(command(s, { type: "BASIC", action: "attack" }), (v) =>
      opt(v, "channel"),
    );
    expect(s.villain.hp).toBe(46);
    expect(s.player.ironFistChi).toBe(0);
  });
  it("Redirect Chi is an atomic two-wild payment and doesn't exhaust", () => {
    let s = base();
    const redirect = put(s, "64012");
    s.player.ironFistChi = 2;
    const [event] = hand(s, "64007");
    const id = paymentSources(s, event.id, event.code).find(
      (q) => q.code === "64012",
    )!.id;
    s = command(s, { type: "PLAY", id: event.id });
    s = finish(pay(s, [], undefined, [id]));
    expect(s.player.ironFistChi).toBe(0);
    expect(s.player.inPlay.find((q) => q.id === redirect.id)?.exhausted).toBe(
      false,
    );
    expect(s.player.inPlay.some((q) => q.id === event.id)).toBe(true);
  });
  it("Discount and Prerequisite use current identity traits, including those from the other pack", () => {
    const s = base();
    for (const code of ["64023", "64032"])
      expect(cardCost(s, card(code)), code).toBe(0);
    expect(cardCost(s, card("63019"))).toBe(2);
    expect(cardCost(s, card("63021"))).toBe(1);
    expect(cardCost(s, card("64019"))).toBe(1);
    const [dojo] = hand(s, "64025", "01089");
    expect(playable(s, dojo)).toBeFalsy();
    s.player.form = "alter";
    expect(playable(s, dojo)).toContain("Defender");
    expect(cardCost(s, card("64023"))).toBe(1);
  });
  it("the printed Luke Cage ally raises DEF, and Defender characters count as resources", () => {
    let s = base();
    const before = heroStats(s).defense;
    s = finish(paidPlay(s, "64022", "01089", "01090"));
    expect(heroStats(s).defense).toBe(before + 1);
    expect(s.player.inPlay.find((q) => q.code === "64022")?.tough).toBe(true);
    const [def] = hand(s, "64033");
    expect(resourcesFor(s, def)).toEqual(["physical", "physical"]);
  });
  it("Helpful Bystander boosts hand size and redirects an attack with overkill", () => {
    let s = base();
    const p = put(s, "64013");
    expect(handSize(s)).toBe(6);
    expect(
      abilityOptions(s, p)
        .filter((o) => ["attack", "thwart"].includes(o.id))
        .every((o) => !!o.disabled),
    ).toBe(true);
    const m = minion(s, "01103");
    const hp = s.player.hp;
    s = finish(
      native(s, { type: "enemyAttack", id: m.id }),
      (v) => opt(v, "none") || opt(v, "take"),
    );
    expect(s.player.discard.some((q) => q.id === p.id)).toBe(true);
    expect(handSize(s)).toBe(5);
    expect(s.player.hp).toBe(hp - 1);
  });
  it("Lack of Chi redirects new counters until it is discarded", () => {
    let s = base();
    s.player.ironFistChi = 3;
    const p = makePiece(s, "64026");
    s = finish(native(s, { type: "reveal", piece: p }));
    expect(s.player.ironFistChi).toBe(0);
    expect(s.player.inPlay.find((q) => q.id === p.id)?.counters).toBe(3);
    s = finish(paidPlay(s, "64009"), yes);
    expect(s.player.ironFistChi).toBe(0);
    expect(s.encounter.discard.some((q) => q.id === p.id)).toBe(true);
    encounterConserved(s, [p]);
  });
  it("Davos tucks the three daughters, then shuffles a real card back for each packet", () => {
    let s = base();
    const davos = makePiece(s, "64027");
    const daughters = Array.from({ length: 3 }, () => makePiece(s, "64028"));
    s.encounter.deck.push(...daughters);
    s = finish(native(s, { type: "reveal", piece: davos }));
    expect(s.minions.find((q) => q.id === davos.id)?.silkTucked?.length).toBe(
      3,
    );
    s = finish(
      native(s, {
        type: "damage",
        target: davos.id,
        amount: 7,
        source: "hero",
      }),
    );
    expect(s.minions.find((q) => q.id === davos.id)?.damage).toBe(0);
    expect(s.encounter.deck.filter((q) => q.code === "64028").length).toBe(1);
    encounterConserved(s, [davos, ...daughters]);
  });
  it("Steel Serpent spends one tucked card for +3 ATK", () => {
    let s = base();
    const d = minion(s, "64027"),
      q = makePiece(s, "64028");
    d.silkTucked = [q];
    side(s, "64029", 4);
    s = finish(
      native(s, { type: "enemyAttack", id: d.id }),
      (v) => opt(v, "none") || opt(v, "take"),
    );
    expect(s.player.hp).toBe(5);
    expect(s.encounter.discard.some((p) => p.id === q.id)).toBe(true);
    encounterConserved(s, [d, q]);
  });
  it("Crane Daughter shuffles back rather than staying in the discard", () => {
    let s = base();
    const d = minion(s, "64028");
    s = finish(
      native(s, { type: "damage", target: d.id, amount: 3, source: "hero" }),
    );
    expect(s.encounter.deck.some((p) => p.id === d.id)).toBe(true);
    encounterConserved(s, [d]);
  });

  it("after play effects include themselves and are discarded at the round boundary", () => {
    let s = base();
    s.player.hp = 8;
    s = finish(paidPlay(s, "64019", "64022"), yes);
    expect(s.player.hp).toBe(9);
    s = finish(paidPlay(s, "64030", "64022"), yes);
    expect(s.player.hp).toBe(10);
    expect(s.villain.hp).toBe(49);
    s = finish(native(s, ...roundEnded(s)));
    expect(s.player.inPlay.map((q) => q.code)).not.toContain("64019");
    expect(s.player.inPlay.map((q) => q.code)).not.toContain("64030");
  });
  it("Zen-Like Calm heals a second character only after healing all of the first character's damage", () => {
    let s = base();
    s.player.hp = 9;
    const luke = put(s, "64022");
    luke.damage = 2;
    s = finish(paidPlay(s, "64031"));
    expect(s.player.hp).toBe(10);
    expect(s.player.inPlay.find((p) => p.id === luke.id)?.damage).toBe(1);
  });
  it("Power Man and Iron Fist can use the printed Luke Cage ally", () => {
    let s = base();
    put(s, "64022");
    s = finish(
      paidPlay(s, "64024"),
      (v) => opt(v, "hero") || opt(v, "hero:" + v.activePlayerId),
    );
    expect(s.villain.hp).toBe(48);
    expect(s.player.tough).toBe(true);
  });
  it("Tonfa changes final DEF before Redirection Mastery checks exact defense", () => {
    let s = base();
    const m = minion(s, "01167"),
      t = put(s, "64020");
    put(s, "64018");
    s = finish(
      native(s, { type: "enemyAttack", id: m.id }),
      (v) => opt(v, "hero") || opt(v, "def") || yes(v),
    );
    expect(s.player.hp).toBe(10);
    expect(s.minions.find((q) => q.id === m.id)?.damage).toBe(3);
    expect(s.player.inPlay.find((q) => q.id === t.id)?.exhausted).toBe(true);
  });
  it("Tonfa and Embody the Dragon grant cumulative retaliate", () => {
    let s = base();
    const m = minion(s, "01167");
    put(s, "64020");
    put(s, "64009").counters = 1;
    s = finish(
      native(s, { type: "enemyAttack", id: m.id }),
      (v) => opt(v, "hero") || opt(v, "retaliate"),
    );
    expect(s.minions.find((q) => q.id === m.id)?.damage).toBe(2);
  });
  it("Crane Daughter boost keeps its physical ID under Davos after activation", () => {
    let s = base();
    const davos = minion(s, "64027"),
      daughter = makePiece(s, "64028");
    s.encounter.deck.unshift(daughter);
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }), (v) =>
      opt(v, "take"),
    );
    expect(s.minions.find((q) => q.id === davos.id)?.silkTucked?.[0]?.id).toBe(
      daughter.id,
    );
    encounterConserved(s, [davos, daughter]);
  });
  it("Colleen Wing and Lin Lie respond to earlier attacks against the same target", () => {
    let s = base();
    const c = put(s, "64021"),
      lin = put(s, "64014");
    s = finish(command(s, { type: "BASIC", action: "attack" }));
    s = finish(action(s, c.id, "attack"));
    expect(s.player.inPlay.find((q) => q.id === c.id)?.damage).toBe(0);
    s = finish(action(s, lin.id, "attack"), yes);
    expect(s.villain.stunned).toBe(true);
  });
  it("Sensei rewards exactly defeating a minion", () => {
    let s = base();
    const c = put(s, "64021");
    put(s, "64032");
    const m = minion(s, "01103");
    m.damage = 1;
    s = finish(action(s, c.id, "attack"), (v) => opt(v, m.id));
    expect(s.minions).toHaveLength(0);
    expect(s.player.inPlay.find((q) => q.id === c.id)?.damage).toBe(0);
  });
  it("Sensei rewards exactly defeating a side scheme", () => {
    let s = base();
    const c = put(s, "64021");
    put(s, "64032");
    const m = side(s, "01107", 1);
    s = finish(action(s, c.id, "thwart"), (v) => opt(v, m.id));
    expect(s.sideSchemes).toHaveLength(0);
    expect(s.player.inPlay.find((q) => q.id === c.id)?.damage).toBe(0);
  });
  it("Defiance discards a facedown boost and can earn chi in the villain phase", () => {
    let s = base();
    const [def] = hand(s, "64015");
    s.encounter.deck.unshift(makePiece(s, "01103"));
    s = finish(
      native(s, { type: "enemyAttack", id: s.villain.id }),
      (v) => opt(v, "take") || opt(v, def.id) || yes(v),
    );
    expect(s.player.discard.map((q) => q.id)).toContain(def.id);
    expect(s.player.ironFistChi).toBe(1);
    expect(s.player.hp).toBe(8);
  });
  it("heals for Defiance before resuming an otherwise lethal attack", () => {
    let s = base();
    put(s, "64019");
    const [def] = hand(s, "64015");
    s.player.hp = 2;
    s.encounter.deck.unshift(makePiece(s, "01103"));
    s = finish(
      native(s, { type: "enemyAttack", id: s.villain.id }),
      (v) => opt(v, "take") || opt(v, def.id) || yes(v),
    );
    expect(s.player.ironFistChi).toBe(1);
    expect(s.player.hp).toBe(1);
    expect(s.players[0].eliminated).toBeFalsy();
  });
  it("Demoralize confuses an enemy after it attacks", () => {
    let s = base();
    s = finish(paidPlay(s, "64016"), (v) => opt(v, "take"));
    expect(s.villain.confused).toBe(true);
    expect(s.player.hp).toBe(8);
  });
  it("Thunder Dojo shuffles up to two actual Attack events", () => {
    let s = base(true);
    const dojo = put(s, "64025");
    const p = top(s, "64023"),
      q = top(s, "64003");
    s.player.discard.push(...s.player.deck.splice(0, 2));
    s = finish(
      action(s, dojo.id, "thunder-dojo:" + dojo.id),
      (v) => opt(v, p.id) || opt(v, q.id),
    );
    expect(s.player.discard).toHaveLength(0);
    conserved(s, [p, q]);
  });
  it("remembers attacks before Colleen enters play and forgets them next phase", () => {
    let s = base();
    s = finish(command(s, { type: "BASIC", action: "attack" }));
    const c = put(s, "64021");
    s = finish(action(s, c.id, "attack"));
    expect(s.player.inPlay.find((q) => q.id === c.id)?.damage).toBe(0);
    s.player.inPlay.find((q) => q.id === c.id)!.exhausted = false;
    s.round++;
    s = finish(action(s, c.id, "attack"));
    expect(s.player.inPlay.find((q) => q.id === c.id)?.damage).toBe(1);
  });
  it("uses the Night Nurse handler without replacing its printing", () => {
    let s = base();
    s = finish(paidPlay(s, "64017", "64023"));
    const nurse = s.player.inPlay.find((q) => q.code === "64017")!;
    expect(nurse.counters).toBe(3);
  });
  it("shares The Defenders from a teammate's hand only with a Defender identity", () => {
    let s = newGame({
      heroId: "iron_fist",
      aspect: "protection",
      villainId: "rhino",
      module: "bomb_scare",
      heroes: [
        { heroId: "iron_fist", aspect: "protection" },
        { heroId: "luke_cage", aspect: "leadership" },
      ],
      seed: 64033,
      pacing: "expert",
    });
    for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
    s = finish(s);
    s.player.form = "hero";
    const mate = s.players.find((q) => q.id !== s.activePlayerId)!;
    mate.player.form = "hero";
    const p = makePiece(s, "64033");
    p.ownerId = mate.id;
    mate.player.hand.push(p);
    const resource = paymentSources(s).find((q) => q.localId === p.id);
    expect(resource?.playerId).toBe(mate.id);
    expect(resource?.resources).toEqual(["physical"]);
    s.player.form = "alter";
    expect(paymentSources(s).some((q) => q.localId === p.id)).toBe(false);
  });
});
