import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { card, deckCodes, heroStats, maxHP } from "../src/game/cards.js";
import {
  dispatch,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
  targets,
} from "../src/game/engine.js";
import { paymentSources } from "../src/game/payment.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { seatView } from "../src/game/team.js";
import {
  command,
  choose,
  finish,
  native,
  play,
  pay,
  hand,
  put,
  minion,
  side,
  reload,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const MOON_KNIGHT = "56002";
const PRECINCT_HQ = "56003";
const AMULET = "56004";
const CLAWS = "56005";
const REFLEXES = "56006";
const HUNTED = "56007";
const TOOTH = "56008";
const FELINE = "56009";
const TWO_GUN = "56010";
const SPIDER_GIRL = "56011";
const AIR_COVER = "56012";
const CONDITIONING = "56013";
const SUPPRESSING = "56014";
const BRING_IT = "56015";
const COUP = "56016";
const SAVAGE = "56017";
const YELLOW_JACKET = "56019";
const IN_TOO_DEEP = "56023";
const THE_HOOD = "56024";
const UNDERWORLD = "56025";
const MANTLE = "56026";
const MASQUE = "56027";
const JIGSAW = "56028";
const MERCENARY = "01101";
const SHOCKER = "01103";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "tigra",
    aspect: "aggression",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 56001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "tigra", aspect: "aggression" as const },
            { heroId: "spider_man", aspect: "justice" as const },
          ],
        }
      : {}),
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter) s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, "01104"));
  s.encounter.discard = [];
  return s;
}
const attack = (s: GameState, id = s.villain.id, playerId = s.activePlayerId) =>
  native(s, { type: "enemyAttack", id, actorId: playerId });
/** A minion from the encounter discard pile, for the searches. */
function discarded(s: GameState, code: string) {
  const p = makePiece(s, code);
  s.encounter.discard.push(p);
  return p;
}
const guardOf = (s: GameState, id: string) =>
  targets(s, "enemy", true).some((t) => t.id === s.villain.id) ? 0 : id;

describe("Tigra original source contract", () => {
  it("installs Tigra's 29 faces and her original 40-card Aggression starter", () => {
    const faces = raw.filter(
      (c) =>
        ["tigra", "tigra_nemesis"].includes(c.set_code || "") ||
        (c.pack_code === "cw" &&
          ["aggression", "basic"].includes(c.faction_code || "") &&
          Number(c.code.slice(0, 5)) <= 56022),
    );
    expect(faces).toHaveLength(29);
    expect(
      faces.filter((c) => !hasExecutableScript(c.code)).map((c) => c.code),
    ).toEqual([]);
    const codes = heroStarterCodes("tigra");
    expect(codes).toHaveLength(40);
    expect(deckCodes("tigra", "aggression")).toEqual(codes);
    expect(deckErrors("tigra", "aggression", codes)).toEqual([]);
  });
  it.each([
    "aggression",
    "justice",
    "leadership",
    "protection",
    "pool",
  ] as const)("constructs a supported %s deck", (aspect) => {
    expect(deckErrors("tigra", aspect, deckCodes("tigra", aspect))).toEqual([]);
  });
});

describe("Tigra and Greer Nelson", () => {
  it("each minion with Hunted attached loses guard while Tigra is a hero", () => {
    let s = base();
    const mercenary = minion(s, MERCENARY);
    expect(guardOf(s, mercenary.id)).toBe(mercenary.id);
    const hunted = put(s, HUNTED);
    hunted.attachedTo = mercenary.id;
    expect(guardOf(s, mercenary.id)).toBe(0);
    s.player.form = "alter";
    expect(guardOf(s, mercenary.id)).toBe(mercenary.id);
  });
  it("On the Hunt draws 1 card for each minion engaged with you, up to 3, as the player phase begins", () => {
    let s = base();
    for (let i = 0; i < 4; i++) minion(s, SHOCKER);
    const before = s.player.hand.length;
    s = native(s, { type: "wolverinePlayerPhase" });
    expect(s.prompt?.title).toBe("On the Hunt");
    s = finish(s, (v) =>
      v.prompt?.title === "On the Hunt" ? "yes" : undefined,
    );
    expect(s.player.hand.length).toBe(before + 3);
  });
  it("Undercover Work finds Hunted in the deck or discard pile, once per round", () => {
    let s = base(true);
    expect(nativeHeroAbilityOptions(s).map((o) => o.id)).toContain(
      "undercover",
    );
    s = command(s, { type: "ABILITY", id: "identity", action: "undercover" });
    s = finish(s, (v) =>
      v.prompt?.title === "Undercover Work" ? "discard" : undefined,
    );
    expect(s.player.hand.some((p) => p.code === HUNTED)).toBe(true);
    expect(nativeHeroAbilityOptions(s).map((o) => o.id)).not.toContain(
      "undercover",
    );
  });
});

describe("Tigra's signature cards", () => {
  it("Hunted puts a found minion into play engaged with you, attaches, stuns it and readies Tigra when it is defeated", () => {
    let s = base();
    const shocker = discarded(s, SHOCKER);
    const [hunted] = hand(s, HUNTED);
    expect(playable(s, hunted)).toBeNull();
    s = command(s, { type: "PLAY", id: hunted.id });
    expect(s.prompt?.title).toBe("Hunted · additional cost");
    s = finish(choose(reload(s), shocker.id));
    const live = s.minions.find((m) => m.id === shocker.id)!;
    expect(live.engagedWith).toBe(s.activePlayerId);
    expect(live.stunned).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === hunted.id)?.attachedTo).toBe(
      shocker.id,
    );
    s.player.exhausted = true;
    s = native(s, {
      type: "damage",
      target: shocker.id,
      amount: 5,
      source: "hero",
    });
    s = finish(s, (v) => (v.prompt?.title === "Hunted" ? "yes" : undefined));
    expect(s.player.exhausted).toBe(false);
    expect(s.player.discard.some((p) => p.id === hunted.id)).toBe(true);
  });
  it("Hunted cannot be played without a minion in the encounter deck or discard pile", () => {
    const s = base();
    const [hunted] = hand(s, HUNTED);
    expect(playable(s, hunted)).toMatch(/needs a minion/);
  });
  it("Moon Knight finds a minion that enters engaged, stunned and confused", () => {
    let s = base();
    const shocker = discarded(s, SHOCKER);
    const [knight] = hand(s, MOON_KNIGHT);
    const resource = hand(s, MOON_KNIGHT, "01088")[1];
    s = finish(play(s, knight, [resource]));
    const live = s.minions.find((m) => m.id === shocker.id)!;
    expect(live).toMatchObject({
      engagedWith: s.activePlayerId,
      stunned: true,
      confused: true,
    });
  });
  it("Precinct HQ removes 1 threat, plus 1 for each minion engaged with you", () => {
    let s = base(true);
    const hq = put(s, PRECINCT_HQ);
    minion(s, SHOCKER);
    minion(s, SHOCKER);
    s.scheme.threat = 5;
    s = command(s, { type: "ABILITY", id: hq.id, action: "precinct" });
    s = finish(s);
    expect(s.scheme.threat).toBe(2);
    expect(s.player.inPlay.find((p) => p.id === hq.id)?.exhausted).toBe(true);
  });
  it("Cat's Head Amulet generates a physical resource for each minion engaged with you, up to 3", () => {
    const s = base();
    const amulet = put(s, AMULET);
    expect(paymentSources(s).some((p) => p.id === amulet.id)).toBe(false);
    for (let i = 0; i < 4; i++) minion(s, SHOCKER);
    expect(
      paymentSources(s).find((p) => p.id === amulet.id)?.resources,
    ).toEqual(["physical", "physical", "physical"]);
  });
  it("Sharp Claws gives a basic attack +1 ATK and piercing", () => {
    let s = base();
    put(s, CLAWS);
    s.villain.tough = true;
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(
      s,
      s.prompt!.options.find((o) => /Sharp Claws/.test(o.label))!.id,
    );
    s = choose(s, "piercing");
    s = finish(s);
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(100 - 3);
  });
  it("Savage Strike gives a basic attack +6 ATK and piercing", () => {
    let s = base();
    const [savage, a, b, c] = hand(s, SAVAGE, "01088", "01089", "01090");
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(s, savage.id);
    s = pay(s, [a, b, c]);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 8);
    expect(s.player.discard.some((p) => p.id === savage.id)).toBe(true);
  });
  it("Cat-Like Reflexes prevents 3 damage from an attack and may confuse a minion engaged with you", () => {
    let s = base();
    const reflexes = put(s, REFLEXES);
    const shocker = minion(s, SHOCKER);
    s = attack(s);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => o.id === reflexes.id)?.id ||
        v.prompt?.options.find((o) => o.id === shocker.id)?.id ||
        v.prompt?.options.find((o) =>
          /take|no defender|undefended/i.test(o.label),
        )?.id,
    );
    // Rhino's 2 ATK and boost, less 3.
    expect(s.player.hp).toBeGreaterThanOrEqual(10 - 2);
    expect(s.player.discard.some((p) => p.id === reflexes.id)).toBe(true);
    expect(s.minions.find((m) => m.id === shocker.id)?.confused).toBe(true);
  });
  it("Tooth and Claw costs 1 less for each minion engaged with you and deals 4 damage twice", () => {
    let s = base();
    const a = minion(s, SHOCKER);
    const b = minion(s, SHOCKER);
    const [tooth, r1, r2] = hand(s, TOOTH, "01088", "01090");
    s = command(s, { type: "PLAY", id: tooth.id });
    expect(s.prompt?.cost).toBe(2);
    s = pay(s, [r1, r2]);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => o.id === a.id)?.id ||
        v.prompt?.options.find((o) => o.id === b.id)?.id,
    );
    expect(s.minions.some((m) => m.id === a.id)).toBe(false);
    expect(s.minions.some((m) => m.id === b.id)).toBe(false);
  });
  it("Feline Senses stuns a minion when it removes a scheme's last threat", () => {
    let s = base();
    const shocker = minion(s, SHOCKER);
    const scheme = side(s, "01107", 2);
    const [feline, r1, r2] = hand(s, FELINE, "01089", "01089");
    s = finish(
      play(s, feline, [r1, r2]),
      (v) => v.prompt?.options.find((o) => o.id === scheme.id)?.id,
    );
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(false);
    expect(s.minions.find((m) => m.id === shocker.id)?.stunned).toBe(true);
  });
});

describe("In Too Deep and The Hood's nemesis set", () => {
  it("In Too Deep has each engaged minion activate, or surges without one", () => {
    let s = base();
    const p = makePiece(s, IN_TOO_DEEP);
    s = native(s, { type: "reveal", piece: p, actorId: s.activePlayerId });
    expect(s.prompt?.title).toBe("In Too Deep");
    s = choose(s, "penalty");
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) =>
          /take|no defender|undefended/i.test(o.label),
        )?.id,
    );
    expect(s.encounter.discard.some((q) => q.id === p.id)).toBe(true);
    let t = base(true);
    const q = makePiece(t, IN_TOO_DEEP);
    t = native(t, { type: "reveal", piece: q, actorId: t.activePlayerId });
    t = choose(t, "resolve");
    t = finish(t);
    expect(t.removed.some((x) => x.id === q.id)).toBe(true);
    expect(t.player.exhausted).toBe(true);
  });
  it("In Too Deep goes to the Greer Nelson player when a teammate reveals it", () => {
    let s = base(true, true);
    const tigra = s.players.find((p) => p.heroId === "tigra")!.id;
    const other = s.players.find((p) => p.heroId !== "tigra")!.id;
    const q = makePiece(s, IN_TOO_DEEP);
    s = native(s, { type: "reveal", piece: q, actorId: other });
    expect(s.prompt?.title).toBe("In Too Deep");
    expect(s.activePlayerId).toBe(tigra);
    s = finish(choose(s, "resolve"));
    expect(s.removed.some((x) => x.id === q.id)).toBe(true);
    expect(seatView(s, tigra).player.exhausted).toBe(true);
    expect(seatView(s, other).player.exhausted).toBe(false);
  });
  it("Criminal Underworld keeps Criminal minions from taking damage; The Hood and Jigsaw add threat to it after attacking", () => {
    let s = base();
    const scheme = side(s, UNDERWORLD, 4);
    const hood = minion(s, THE_HOOD);
    s = native(s, {
      type: "damage",
      target: hood.id,
      amount: 3,
      source: "hero",
    });
    expect(s.minions.find((m) => m.id === hood.id)?.damage || 0).toBe(0);
    s = attack(s, hood.id);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) =>
          /take|no defender|undefended/i.test(o.label),
        )?.id,
    );
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(5);
    const jigsaw = minion(s, JIGSAW);
    s = attack(s, jigsaw.id);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) =>
          /take|no defender|undefended/i.test(o.label),
        )?.id,
    );
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(7);
  });
  it("Madame Masque finds and reveals Criminal Underworld, or places 2 threat on it", () => {
    let s = base();
    const scheme = makePiece(s, UNDERWORLD);
    s.encounter.discard.push(scheme);
    const masque = makePiece(s, MASQUE);
    s = finish(
      native(s, { type: "reveal", piece: masque, actorId: s.activePlayerId }),
    );
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(true);
    const before = s.sideSchemes.find((p) => p.id === scheme.id)!.counters;
    s = native(s, { type: "cwh:masque", playerId: s.activePlayerId });
    expect(s.sideSchemes.find((p) => p.id === scheme.id)!.counters).toBe(
      before + 2,
    );
  });
  it("The Hood's Mantle attaches to The Hood and is discarded for energy and physical after a basic attack against him", () => {
    let s = base();
    const hood = minion(s, THE_HOOD);
    const mantle = makePiece(s, MANTLE);
    s = finish(
      native(s, { type: "reveal", piece: mantle, actorId: s.activePlayerId }),
    );
    expect(s.attachments.find((p) => p.id === mantle.id)?.attachedTo).toBe(
      hood.id,
    );
    const [e1, p1] = hand(s, "01088", "01090");
    s = command(s, { type: "BASIC", action: "attack" });
    for (let n = 0; s.prompt && s.prompt.kind !== "payment" && n < 20; n++) {
      const o =
        s.prompt.options.find((o) => o.id === hood.id) ||
        (s.prompt.title === "The Hood's Mantle"
          ? s.prompt.options.find((o) => o.id === "yes")
          : undefined) ||
        s.prompt.options.find((o) => /^(pass|continue|no)$/.test(o.id));
      s = choose(s, o!.id);
    }
    expect(s.prompt?.kind).toBe("payment");
    s = finish(pay(s, [e1, p1]));
    expect(s.attachments.some((p) => p.id === mantle.id)).toBe(false);
  });
});

describe("Tigra's aggression and basic cards", () => {
  it("Aggressive Conditioning: +3 hit points and +1 ATK", () => {
    let s = base();
    const before = { hp: s.player.hp, max: maxHP(s), atk: heroStats(s).attack };
    const [conditioning, a, b, c] = hand(
      s,
      CONDITIONING,
      "01088",
      "01089",
      "01090",
    );
    s = finish(play(s, conditioning, [a, b, c]));
    expect(maxHP(s)).toBe(before.max + 3);
    expect(s.player.hp).toBe(before.hp + 3);
    expect(heroStats(s).attack).toBe(before.atk + 1);
  });
  it("Coup de Grâce defeats a non-Elite minion with an upgrade attached", () => {
    let s = base();
    const shocker = minion(s, SHOCKER);
    const hunted = put(s, HUNTED);
    hunted.attachedTo = shocker.id;
    const [coup, r1, r2] = hand(s, COUP, "01089", "01089");
    s = finish(play(s, coup, [r1, r2]), (v) =>
      v.prompt?.title === "Hunted" ? "pass" : undefined,
    );
    expect(s.minions.some((m) => m.id === shocker.id)).toBe(false);
    expect(
      s.encounter.discard.find((p) => p.id === shocker.id)?.cwhIgnoreText,
    ).toBeUndefined();
  });
  it("Yellow Jacket needs the Avenger trait and finds an upgrade among the top 5 cards", () => {
    let s = base();
    const [jacket, a, b, c] = hand(s, YELLOW_JACKET, "01088", "01089", "01090");
    expect(playable(s, jacket)).toBeNull();
    const claws = s.player.deck.find((p) => p.code === CLAWS)!;
    s.player.deck = [claws, ...s.player.deck.filter((p) => p.id !== claws.id)];
    s = finish(play(s, jacket, [a, b, c]), (v) =>
      v.prompt?.title === "Yellow Jacket"
        ? v.prompt.options.find((o) => o.id === claws.id)?.id || "yes"
        : undefined,
    );
    expect(s.player.hand.some((p) => p.id === claws.id)).toBe(true);
  });
  it("Two-Gun Kid's basic attack hits two enemies", () => {
    let s = base();
    const kid = put(s, TWO_GUN);
    const shocker = minion(s, SHOCKER);
    s = command(s, { type: "ABILITY", id: kid.id, action: "attack" });
    s = choose(s, shocker.id);
    s = finish(
      s,
      (v) => v.prompt?.options.find((o) => o.id === v.villain.id)?.id,
    );
    expect(s.minions.find((m) => m.id === shocker.id)?.damage).toBe(2);
    expect(s.villain.hp).toBe(100 - 2);
  });
  it("Air Cover finds a Tactic upgrade after a minion enters play", () => {
    let s = base();
    const cover = put(s, AIR_COVER);
    cover.counters = 2;
    const fire = s.player.deck.find((p) => p.code === SUPPRESSING)!;
    const shocker = discarded(s, SHOCKER);
    s = native(s, {
      type: "cwh:moon-knight-take",
      id: shocker.id,
      playerId: s.activePlayerId,
    });
    s = finish(s, (v) =>
      v.prompt?.title === "Air Cover"
        ? v.prompt.options.find((o) => o.id === fire.id)?.id || "yes"
        : undefined,
    );
    expect(s.player.hand.some((p) => p.id === fire.id)).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === cover.id)?.counters).toBe(1);
  });
  it('the reprints Spider-Girl, Suppressing Fire and "Bring It!" resolve through their native rules', () => {
    let s = base();
    const shocker = minion(s, SHOCKER);
    const [girl, a, b] = hand(s, SPIDER_GIRL, "01088", "01089");
    s = finish(play(s, girl, [a, b]), (v) =>
      v.prompt?.title === "Spider-Girl"
        ? v.prompt.options.find((o) => o.id === shocker.id)?.id || "yes"
        : undefined,
    );
    expect(s.minions.find((m) => m.id === shocker.id)).toMatchObject({
      stunned: true,
      confused: true,
    });
    const [bring] = hand(s, BRING_IT);
    const before = s.player.hand.length;
    s = finish(play(s, bring));
    expect(s.player.hand.length).toBe(before - 1 + 1);
    const [fire] = hand(s, SUPPRESSING);
    s = finish(
      play(s, fire),
      (v) => v.prompt?.options.find((o) => o.id === shocker.id)?.id,
    );
    expect(s.player.inPlay.find((p) => p.id === fire.id)?.attachedTo).toBe(
      shocker.id,
    );
  });
});
