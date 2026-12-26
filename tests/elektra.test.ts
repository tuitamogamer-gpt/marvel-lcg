import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { card, handSize } from "../src/game/cards.js";
import {
  newGame,
  makePiece,
  enemyStats,
  playable,
  cardCost,
} from "../src/game/engine.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import type { GameState } from "../src/game/types.js";
import {
  command,
  choose,
  finish,
  hand,
  put,
  minion,
  side,
  native,
  paidPlay,
  pay,
} from "./dv-test-helpers.js";

const start = () =>
  newGame({
    heroId: "elektra",
    aspect: "aggression",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 63001,
    pacing: "expert",
  });
function base(alter = false) {
  let s = finish(command(start(), { type: "MULLIGAN", ids: [] }));
  s.player.form = alter ? "alter" : "hero";
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 50;
  s.scheme.threat = 5;
  s.encounter.deck = Array.from({ length: 16 }, () => makePiece(s, "01104"));
  s.encounter.discard = [];
  return s;
}
const basic = (s: GameState, action: "attack" | "thwart" = "attack") =>
  command(s, { type: "BASIC", action });
const act = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action } as never);
const reveal = (s: GameState, code: string) =>
  native(s, { type: "reveal", piece: makePiece(s, code) });
const takeNinja = (s: GameState, code: string) =>
  s.elektra!.ninja.splice(
    s.elektra!.ninja.findIndex((p) => p.code === code),
    1,
  )[0];
const byID = (id: string) => (s: GameState) =>
  s.prompt?.options.find((o) => o.id === id)?.id;
describe("Elektra", () => {
  it("registers each physical printing and starts with a separate, shuffled Ninja deck", () => {
    const faces = raw.filter((c) => c.pack_code === "elektra");
    expect(faces).toHaveLength(40);
    for (const p of faces)
      expect(hasExecutableScript(p.code), p.code).toBe(true);
    const codes = heroStarterCodes("elektra");
    expect(codes).toHaveLength(40);
    expect(deckErrors("elektra", "aggression", codes)).toEqual([]);
    const s = start();
    expect(s.player.deck.length + s.player.hand.length).toBe(40);
    expect(s.elektra?.ninja.map((p) => p.code).sort()).toEqual([
      "63002",
      "63002",
      "63003",
      "63003",
      "63004",
      "63004",
    ]);
    expect(s.encounter.deck.filter((p) => p.code === "63028")).toHaveLength(1);
  });
  it("offers Ninja Training and preserves physical Ninja cards across a save", () => {
    const s = base(true);
    const top = s.elektra!.ninja[0];
    const t = finish(command(s, { type: "FLIP" }), byID("yes"));
    expect(t.elektra!.ninja.length).toBe(5);
    expect(t.encounter.deck.filter((q) => q.id === top.id)).toHaveLength(1);
  });
  it("boosts basic ATK and even zero THW and discards the boost only once", () => {
    for (const kind of ["attack", "thwart"] as const) {
      let s = base();
      const boost = makePiece(s, "01103");
      s.encounter.deck.unshift(boost);
      s = finish(basic(s, kind));
      expect(kind === "attack" ? s.villain.hp : s.scheme.threat).toBe(
        kind === "attack" ? 47 : 3,
      );
      expect(s.encounter.discard.filter((p) => p.id === boost.id)).toHaveLength(
        1,
      );
    }
  });
  it.each(["32077", "45066"])(
    "attaches player boost %s to a minion without an enemy activation",
    (code) => {
      let s = base();
      const target = minion(s, "45069");
      const boost = makePiece(s, code);
      s.encounter.deck.unshift(boost);
      s = finish(basic(s, "thwart"), byID("resolve"));
      expect(s.attachments.filter((p) => p.id === boost.id)).toMatchObject([
        { code, attachedTo: target.id },
      ]);
      expect(
        [...s.encounter.discard, ...s.resolving].some((p) => p.id === boost.id),
      ).toBe(false);
      if (code === "32077") {
        expect(s.minions.find((p) => p.id === target.id)?.tough).toBe(true);
        expect(s.scheme.threat).toBe(4);
      }
    },
  );
  it("uses Ninja Strike or cancels it through Killer Instinct", () => {
    for (const choice of ["cancel", "resolve"]) {
      let s = base();
      const p = takeNinja(s, "63003");
      s.encounter.deck.unshift(p);
      s = finish(choose(basic(s), choice));
      expect(s.villain.hp).toBe(choice === "cancel" ? 48 : 46);
      expect(
        (choice === "cancel" ? s.encounter.discard : s.elektra!.ninja).some(
          (q) => q.id === p.id,
        ),
      ).toBe(true);
    }
  });
  it("spends all stored boosts and returns Ninja cards to their own deck", () => {
    let s = base();
    s.elektra!.boosts.push(takeNinja(s, "63002"), takeNinja(s, "63004"));
    s = finish(basic(s), byID("resolve"));
    expect(s.player.tough).toBe(true);
    expect(s.player.hand).toHaveLength(2);
    expect(s.elektra?.ninja).toHaveLength(6);
    expect(s.elektra?.boosts).toHaveLength(0);
  });
  it("villainous defense is independent of the attack's own boost", () => {
    let s = base();
    s.encounter.deck.unshift(makePiece(s, "01103"), makePiece(s, "01118"));
    s = finish(
      native(s, { type: "enemyAttack", id: s.villain.id }),
      byID("hero"),
    );
    expect(s.player.hp).toBe(9);
    expect(s.player.exhausted).toBe(true);
    expect(s.encounter.discard).toHaveLength(2);
  });
  it("the revealed Ninja becomes a boost for Elektra and surges", () => {
    let s = base();
    const p = takeNinja(s, "63002");
    s = finish(native(s, { type: "reveal", piece: p }), byID("text"));
    expect(s.elektra?.boosts[0].id).toBe(p.id);
    expect(s.encounter.discard.some((q) => q.id === p.id)).toBe(false);
    expect(s.encounter.deck.length).toBeLessThan(16);
  });
  it("Acrobatic Prowess readies her and gives a facedown boost", () => {
    let s = base();
    s.player.exhausted = true;
    s = finish(paidPlay(s, "63006", "63009"));
    expect(s.player.exhausted).toBe(false);
    expect(s.elektra?.boosts).toHaveLength(1);
  });
  it("Killer Blow checks whether the specified enemy was actually defeated", () => {
    for (const n of [2, 3]) {
      let s = base();
      const m = minion(s);
      s = finish(
        choose(choose(paidPlay(s, "63007", "63024"), m.id), String(n)),
      );
      expect(s.elektra!.ninja).toHaveLength(n === 2 ? 6 : 5);
    }
  });
  it("Move Unseen can leave threat behind", () => {
    const s = finish(choose(paidPlay(base(), "63008", "63024"), "2"));
    expect(s.scheme.threat).toBe(3);
    expect(s.elektra!.ninja).toHaveLength(5);
  });
  it("each Sai reduces the next attack, and Sai Strike counts exhausted weapons", () => {
    let s = base();
    const sai = put(s, "63012");
    put(s, "63012");
    s = finish(act(s, sai.id, "sai"));
    expect(cardCost(s, card("63009"))).toBe(0);
    s = finish(paidPlay(s, "63009"));
    expect(cardCost(s, card("63009"))).toBe(1);
    expect(s.villain.hp).toBe(46);
    expect(s.elektra!.ninja).toHaveLength(4);
  });
  it("History with the Hand is discarded on changing form", () => {
    let s = base();
    const upgrade = put(s, "63013");
    expect(handSize(s)).toBe(6);
    s = finish(command(s, { type: "FLIP" }));
    expect(s.player.discard.some((p) => p.id === upgrade.id)).toBe(true);
  });
  it("Stealth Mastery returns to the deck and modifies a basic attack", () => {
    let s = base();
    const p = put(s, "63014");
    s = finish(choose(basic(s), "3"));
    expect(s.player.deck[0].id).toBe(p.id);
    expect(s.villain.hp).toBe(46);
  });
  it("the altar replaces lethal damage and reveals the original obligation", () => {
    let s = base();
    const altar = put(s, "63010");
    const ob = makePiece(s, "63028");
    s.encounter.deck.push(ob);
    s = finish(
      native(s, { type: "damage", amount: 10, target: "hero" }),
      byID("revive"),
    );
    expect(s.player.hp).toBe(9);
    expect(s.removed.some((p) => p.id === altar.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === ob.id)).toBe(true);
  });
});

describe("The Hand, linked cards and the aspect pool", () => {
  it("a Ninja used by the villain is given to Elektra instead", () => {
    let s = base();
    const p = takeNinja(s, "63002");
    s.encounter.deck.unshift(p);
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    expect(s.elektra?.boosts.map((q) => q.id)).toEqual([p.id]);
    expect(s.encounter.discard.some((q) => q.id === p.id)).toBe(false);
  });
  it("Aka as a boost becomes an encounter card without creating a second copy", () => {
    let s = base();
    const p = makePiece(s, "63029");
    s.encounter.deck.unshift(p);
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    expect(s.encounter.dealt.map((q) => q.id)).toEqual([p.id]);
    expect(s.encounter.discard).toHaveLength(0);
  });
  it("Black Cat uses a boost both when attacking and thwarting", () => {
    for (const kind of ["attack", "thwart"]) {
      let s = base();
      const p = put(s, "63016");
      s.encounter.deck.unshift(makePiece(s, "01103"));
      s = finish(act(s, p.id, kind));
      expect(kind === "attack" ? s.villain.hp : s.scheme.threat).toBe(
        kind === "attack" ? 47 : 2,
      );
      expect(s.player.inPlay[0].damage).toBe(1);
    }
  });
  it("Daredevil puts a chosen discard on top of the encounter deck", () => {
    let s = base();
    const p = put(s, "63005");
    const chosen = makePiece(s, "01103");
    s.encounter.discard.push(chosen);
    s = finish(act(s, p.id, "attack"), byID("yes"));
    expect(s.encounter.deck[0].id).toBe(chosen.id);
    expect(s.encounter.discard).toHaveLength(0);
  });
  it("Shang-Chi has ten counters and may spend only two each round", () => {
    let s = finish(paidPlay(base(), "63015", "63024", "63025"));
    const p = s.player.inPlay[0];
    expect(p.counters).toBe(10);
    s = finish(act(s, p.id, "ring"));
    s = finish(act(s, p.id, "ring"));
    expect(s.villain.hp).toBe(48);
    expect(s.player.inPlay[0].counters).toBe(8);
  });
  it("Moondragon trades +2 on a basic attack for two additional consequential damage", () => {
    let s = base();
    const p = put(s, "63038");
    s = finish(choose(act(s, p.id, "attack"), "2"));
    expect(s.player.inPlay[0].damage).toBe(3);
    expect(s.villain.hp).toBe(47);
  });
  it("Combo Move splits three points from a Martial Artist", () => {
    let s = base();
    const m = minion(s);
    s = paidPlay(s, "63017", "63009");
    for (const id of [m.id, m.id, s.villain.id]) s = choose(s, id);
    s = finish(s);
    expect(s.minions[0].damage).toBe(2);
    expect(s.villain.hp).toBe(49);
  });
  it("Chain Reaction moves through two defeated targets and deals 3 to the last one", () => {
    let s = base();
    const a = minion(s, "01103", "p1", 1);
    const b = minion(s, "01103", "p1", 1);
    s = finish(choose(choose(paidPlay(s, "63018", "63024"), a.id), b.id));
    expect(s.minions).toHaveLength(0);
    expect(s.villain.hp).toBe(47);
  });
  it("Nerve Strike grants a choice after damage and costs 2 for Elektra", () => {
    let s = base();
    expect(cardCost(s, card("63019"))).toBe(2);
    s = finish(paidPlay(s, "63019", "63024"), byID("confused"));
    expect(s.villain.confused).toBe(true);
    expect(s.villain.hp).toBe(48);
  });
  it("Shuriken is discarded on spending the last counter", () => {
    let s = finish(paidPlay(base(), "63021", "63009"));
    const p = s.player.inPlay[0];
    expect(p.counters).toBe(3);
    for (let i = 0; i < 3; i++) s = finish(act(s, p.id, "shuriken"));
    expect(s.player.discard.some((q) => q.id === p.id)).toBe(true);
    expect(s.villain.hp).toBe(47);
  });
  it("Stone heals after exactly defeating a side scheme, before consequential damage", () => {
    let s = base();
    const p = put(s, "63022");
    p.damage = 2;
    const scheme = side(s, "01107", 1);
    s = finish(choose(act(s, p.id, "thwart"), scheme.id), byID("yes"));
    expect(s.sideSchemes).toHaveLength(0);
    expect(s.player.inPlay[0]?.damage).toBe(1);
  });
  it("Flow of Battle rewards exact attack damage but never overkill", () => {
    for (const damage of [1, 2]) {
      let s = base();
      const flow = put(s, "63020");
      const m = minion(s, "01103", "p1", damage);
      s = finish(
        native(s, {
          type: "damage",
          target: m.id,
          source: "hero",
          attack: true,
          amount: 2,
        }),
        byID("yes"),
      );
      expect(s.player.discard.some((q) => q.id === flow.id)).toBe(damage === 1);
      expect(s.player.hand).toHaveLength(damage === 1 ? 3 : 0);
    }
  });
  it("Hunting Shadows reveals exactly eight and preserves the selected card", () => {
    let s = base();
    const selected = s.encounter.deck[7];
    s = paidPlay(s, "63023");
    expect(s.prompt?.options).toHaveLength(8);
    s = finish(choose(s, selected.id));
    expect(s.encounter.deck[0].id).toBe(selected.id);
    expect(s.encounter.knownTop?.id).toBe(selected.id);
  });
  it("the reprinted Dance requires both characters and retains its printing", () => {
    let s = base();
    const [p] = hand(s, "63027");
    expect(playable(s, p)).toMatch(/Team-Up/);
    put(s, "63005");
    s = finish(paidPlay(s, "63027"));
    const dance = s.player.inPlay.find((q) => q.code === "63027")!;
    expect(dance.attachedTo).toBe(s.villain.id);
    s = finish(act(s, dance.id, "special"));
    expect(s.villain.hp).toBe(47);
  });
  it("Hand Katana attaches to the highest base HP and can be removed for two resources", () => {
    let s = base();
    const aka = minion(s, "63029");
    minion(s, "63032");
    const [cost] = hand(s, "63024");
    s = finish(reveal(s, "63031"));
    expect(s.attachments[0]?.attachedTo).toBe(aka.id);
    s = finish(pay(act(s, s.attachments[0].id, "remove"), [cost]));
    expect(s.attachments).toHaveLength(0);
  });
  it("Blademaster gains both Hand bonuses and returns to the deck when defeated", () => {
    let s = base();
    const p = minion(s, "63032");
    minion(s, "63033");
    side(s, "63030");
    expect(enemyStats(s, p).attack).toBe(3);
    expect(enemyStats(s, p).scheme).toBe(3);
    s = finish(
      native(s, { type: "damage", amount: 3, target: p.id, source: "hero" }),
    );
    expect(s.encounter.deck.filter((q) => q.id === p.id)).toHaveLength(1);
  });
  it("Double-Cross shuffles its three set-aside cards into the top ten", () => {
    let s = base();
    const linked = ["63035", "63036", "63037"].map((code) =>
      makePiece(s, code),
    );
    s.elektra!.linked = linked;
    const scheme = side(s, "63034", 1);
    scheme.ownerId = scheme.playerSideSchemeController = s.activePlayerId;
    const untouched = s.encounter.deck.slice(10);
    s = finish(
      native(s, {
        type: "thwart",
        amount: 1,
        target: scheme.id,
        source: "hero",
        action: true,
      }),
    );
    expect(s.encounter.deck.slice(13)).toEqual(untouched);
    expect(s.elektra!.linked).toHaveLength(0);
    expect(s.victoryDisplay?.some((p) => p.id === scheme.id)).toBe(true);
  });
  it("the linked treacheries benefit players when revealed", () => {
    for (const code of ["63035", "63036", "63037"]) {
      let s = base();
      s.player.hp = 4;
      s.encounter.deck[0] = makePiece(s, "01103");
      s = finish(reveal(s, code), byID("text"));
      if (code === "63035") expect(s.villain.hp).toBe(46);
      if (code === "63036") expect(s.player.hp).toBe(8);
      if (code === "63037") expect(s.scheme.threat).toBe(2);
      expect(s.encounter.discard.some((q) => q.code === code)).toBe(true);
    }
  });
});

describe("Defensive and optional triggers", () => {
  it("White Tiger in alter-ego gives a facedown boost", () => {
    let s = base();
    put(s, "63011");
    s = finish(command(s, { type: "FLIP" }), byID("yes"));
    expect(s.elektra?.boosts).toHaveLength(1);
    expect(s.elektra?.ninja).toHaveLength(6);
  });
  it("Conditioned by the Hand is discarded by exhausting the alter ego", () => {
    let s = finish(reveal(base(true), "63028"));
    const p = s.player.inPlay.find((q) => q.code === "63028")!;
    s = finish(act(s, p.id, "conditioned"));
    expect(s.player.exhausted).toBe(true);
    expect(s.encounter.discard.some((q) => q.id === p.id)).toBe(true);
  });
  it("Stealth Mastery can reduce an incoming attack before defense", () => {
    let s = base();
    const p = put(s, "63014");
    s = finish(
      native(s, { type: "enemyAttack", id: s.villain.id }),
      (v) => byID("-3")(v) || byID("take")(v),
    );
    expect(s.player.hp).toBe(9);
    expect(s.player.deck[0].id).toBe(p.id);
  });
  it("Moon Knight can pay mental to discard the boost", () => {
    let s = base();
    const p = put(s, "63039");
    const [mental] = hand(s, "63010");
    const boost = makePiece(s, "01118");
    s.encounter.deck.unshift(boost);
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    const option = s.prompt!.options.find((o) => o.image === p.code)!;
    s = choose(s, option.id);
    s = finish(pay(choose(s, "1"), [mental]));
    expect(s.player.inPlay[0]?.damage).toBe(2);
    expect(s.encounter.discard.some((q) => q.id === boost.id)).toBe(true);
  });
});
