import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { card, heroStats, pieceHP } from "../src/game/cards.js";
import {
  dispatch,
  enemyStats,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { statusCards } from "../src/game/keywords.js";
import { rulesCode } from "../src/game/rules-code.js";
import { icemanSchemeIconsSuppressed } from "../src/game/iceman.js";
import {
  command,
  choose,
  finish,
  hand,
  put,
  minion,
  side,
  native,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const ALIAS = "61002";
const LUKE = "61003";
const MISTAKE = "61004";
const BREAKTHROUGH = "61005";
const SNOOP = "61006";
const PIECING = "61007";
const FAVORS = "61008";
const CAMCORDER = "61009";
const CIRCUMSTANTIAL = "61010";
const JACKET = "61011";
const TICKED = "61012";
const FLIER = "61013";
const STAKEOUT = "61014";
const CAROL = "61015";
const MATTIE = "61016";
const DOREEN = "61017";
const LAW = "61018";
const SESSION = "61019";
const RUN = "61020";
const TRAP = "61021";
const GRAPNEL = "61023";
const ENTRAPMENT = "61024";
const HELLCAT = "61025";
const JOYS = "61026";
const BOND = "61027";
const SECOND = "61028";
const DEFEND = "61029";
const WLB = "61030";
const PURPLE = "61031";
const WILL = "61032";
const SUGGEST_E = "61033a";
const AGGRESSION = "61034";
const SHAKEDOWN = "61035";
const PERCEPTION = "61036";
const INSPIRATION = "61037";
const MAYA = "61038";
const LAY_LOW = "61039";
const MITIGATED = "61040";
const KEEP_DOWN = "01104";
const SHOCKER = "01103";
const SIDE_SCHEME = "01107";
const ENERGY = "01088";

function base(alter = false) {
  let s = newGame({
    heroId: "jessica_jones",
    aspect: "justice",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 61001,
    pacing: "expert",
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  s = finish(s);
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const alias = (s: GameState) => s.player.inPlay.find((p) => p.code === ALIAS)!;
const evidence = (s: GameState) => alias(s).counters || 0;
const setEvidence = (s: GameState, n: number) => {
  alias(s).counters = n;
};
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};
/** Play a card from hand, paying with the given cards. */
function playCard(s: GameState, p: Piece, ...payWith: Piece[]) {
  s = command(s, { type: "PLAY", id: p.id });
  if (s.prompt?.kind === "payment" && payWith.length)
    s = command(s, { type: "PAY", ids: payWith.map((q) => q.id) } as never);
  return s;
}
const resources = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const p = makePiece(s, ENERGY);
    p.ownerId = s.activePlayerId;
    s.player.hand.push(p);
    return p;
  });
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action } as never);
const yes = (s: GameState) => choose(s, "yes");

describe("Jessica Jones original source contract", () => {
  it("registers the hero, her 40-card starter deck and every card of the pack", () => {
    const faces = raw.filter(
      (c: { pack_code: string }) => c.pack_code === "jj",
    );
    expect(faces).toHaveLength(43);
    for (const c of faces)
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    const codes = heroStarterCodes("jessica_jones");
    expect(deckErrors("jessica_jones", "justice", codes)).toEqual([]);
    expect(rulesCode(LAW)).toBe("12031");
    expect(rulesCode(TRAP)).toBe("41016");
    expect(rulesCode("61022")).toBe("21052");
    expect(rulesCode(BOND)).toBe("62024");
    const s = newGame({
      heroId: "jessica_jones",
      aspect: "justice",
      villainId: "rhino",
      seed: 61002,
    });
    // Setup: Alias Investigations begins the game in play.
    expect(s.player.inPlay.map((p) => p.code)).toContain(ALIAS);
    expect(s.player.deck.map((p) => p.code)).not.toContain(ALIAS);
    expect(s.player.deck.length + s.player.hand.length).toBe(40);
    const encounterCodes = s.encounter.deck.map((p) => p.code);
    expect(encounterCodes).toContain(WLB);
  });
});

describe("Jessica Jones", () => {
  it("Gather Evidence: each basic power in hero form places an evidence counter", () => {
    let s = base();
    minion(s, SHOCKER);
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(s, s.minions[0].id);
    s = finish(s);
    expect(evidence(s)).toBe(1);
    s.player.exhausted = false;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(evidence(s)).toBe(2);
  });

  it("Gather Evidence does not trigger in alter-ego form", () => {
    let s = base(true);
    s.player.hp = 5;
    s = finish(command(s, { type: "BASIC", action: "recover" }));
    expect(evidence(s)).toBe(0);
  });

  it("Breakthrough readies the identity after an evidence counter and is shuffled into the deck", () => {
    let s = base();
    const [b] = hand(s, BREAKTHROUGH);
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(s, (v) =>
      v.prompt?.title === "Breakthrough"
        ? "yes"
        : offered(v, "main")
          ? "main"
          : undefined,
    );
    expect(evidence(s)).toBe(1);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.hand.some((p) => p.id === b.id)).toBe(false);
    expect(s.player.deck.some((p) => p.id === b.id)).toBe(true);
    expect(playable(s, b)).toMatch(/evidence counter/);
  });

  it("Incognito Mode changes to hero form and blocks changing back this phase", () => {
    let s = base(true);
    s = command(s, { type: "FLIP" });
    s = finish(s);
    expect(s.player.form).toBe("hero");
    s.player.flipped = false;
    s = finish(command(s, { type: "FLIP" }));
    expect(s.player.form).toBe("alter");
    const options = nativeHeroAbilityOptions(s, "identity");
    expect(options.some((o) => o.id === "jj-incognito")).toBe(true);
    s = finish(ability(s, "identity", "jj-incognito"));
    expect(s.player.form).toBe("hero");
    // The once-per-turn change was already used, and Incognito Mode blocks
    // alter-ego form for the rest of the phase.
    s.player.flipped = false;
    const blocked = dispatch(s, { type: "FLIP" });
    expect(blocked.error).toMatch(/Incognito Mode/);
    expect(blocked.player.form).toBe("hero");
  });

  it("Alias Investigations gains 2 evidence counters after a side scheme is defeated and can defeat the villain's stage", () => {
    let s = base();
    s.villain.hp = 3;
    setEvidence(s, 1);
    const scheme = side(s, SIDE_SCHEME, 1);
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s, (v) =>
      /Alias Investigations/.test(v.prompt?.title || "") ? "yes" : undefined,
    );
    expect(alias(s).exhausted).toBe(true);
    // 1 + 1 (Gather Evidence) + 2 = 4, then 3 are removed for the villain.
    expect(s.villain.stage).toBe(2);
    expect(evidence(s)).toBe(1);
  });

  it("Luke Cage: exhaust him and deal him 1 damage to give him a tough status card", () => {
    let s = base();
    const luke = put(s, LUKE);
    // Toughness gave him a tough status card as he entered play.
    luke.tough = false;
    luke.toughCards = 0;
    s = finish(ability(s, luke.id, "jj-luke"));
    const live = s.player.inPlay.find((p) => p.id === luke.id)!;
    expect(live.exhausted).toBe(true);
    expect(live.damage).toBe(1);
    expect(statusCards(live, "tough")).toBe(1);
  });

  it('"Big Mistake" deals 3 damage, or 5 with overkill or piercing for an evidence counter', () => {
    let s = base();
    setEvidence(s, 1);
    const [m] = hand(s, MISTAKE);
    s = playCard(s, m, ...resources(s, 1));
    s = choose(s, "piercing");
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp).toBe(95);
    expect(evidence(s)).toBe(0);
  });

  it("Snooping Around removes 4 threat, places 2 evidence counters and reveals a discarded minion", () => {
    let s = base(true);
    s.scheme.threat = 6;
    s.encounter.deck.unshift(encounter(s, SHOCKER));
    const [p] = hand(s, SNOOP);
    s = playCard(s, p);
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(2);
    expect(evidence(s)).toBe(2);
    expect(s.minions.map((m) => m.code)).toContain(SHOCKER);
    const hero = base();
    const [q] = hand(hero, SNOOP);
    expect(playable(hero, q)).toMatch(/alter-ego/);
  });

  it("Piecing It All Together keeps fixed threat, ignores the limit and draws 3 cards when defeated", () => {
    let s = base();
    const [run, piece] = hand(s, RUN, PIECING);
    s = finish(playCard(s, run));
    s = finish(playCard(s, piece));
    const pss = s.sideSchemes.filter(
      (p) => p.code === PIECING || p.code === RUN,
    );
    expect(pss).toHaveLength(2);
    const piecing = s.sideSchemes.find((p) => p.code === PIECING)!;
    expect(piecing.counters).toBe(6);
    piecing.counters = 1;
    const before = s.player.hand.length;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, piecing.id);
    s = finish(s);
    expect(s.player.hand.length).toBe(before + 3);
  });

  it("Calling in Favors plays an ally from the deck for 2 less", () => {
    let s = base(true);
    setEvidence(s, 2);
    const favors = put(s, FAVORS);
    s.player.deck = s.player.deck.filter((p) => p.code !== LUKE);
    const luke = makePiece(s, LUKE);
    luke.ownerId = s.activePlayerId;
    s.player.deck.unshift(luke);
    const [r] = resources(s, 1);
    s = ability(s, favors.id, "jj-favors");
    s = choose(s, luke.id);
    s = command(s, { type: "PAY", ids: [r.id] } as never);
    s = finish(s);
    expect(s.player.inPlay.some((p) => p.id === luke.id)).toBe(true);
    expect(evidence(s)).toBe(0);
  });

  it("4K Digital Camcorder discards a non-Elite minion for its remaining hit points less 2", () => {
    let s = base(true);
    setEvidence(s, 1);
    const camera = put(s, CAMCORDER);
    const m = minion(s, SHOCKER);
    s = ability(s, camera.id, "jj-camcorder");
    s = finish(choose(s, m.id));
    expect(s.minions).toHaveLength(0);
    expect(evidence(s)).toBe(0);
    expect(s.player.inPlay.find((p) => p.id === camera.id)!.exhausted).toBe(
      true,
    );
  });

  it("Circumstantial Evidence places an evidence counter after an enemy is defeated", () => {
    let s = base();
    put(s, CIRCUMSTANTIAL);
    const m = minion(s, SHOCKER, s.activePlayerId, 2);
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(s, m.id);
    s = finish(s, (v) =>
      v.prompt?.title === "Circumstantial Evidence" ? "yes" : undefined,
    );
    // Gather Evidence and Circumstantial Evidence.
    expect(evidence(s)).toBe(2);
  });

  it("Leather Jacket gives +2 DEF and an evidence counter after Jessica defends", () => {
    let s = base();
    const before = heroStats(s).defense;
    put(s, JACKET);
    expect(heroStats(s).defense).toBe(before + 2);
  });
});

describe("Jessica Jones signature responses and her nemesis set", () => {
  it("Leather Jacket and Gather Evidence place evidence counters after Jessica defends", () => {
    let s = base();
    put(s, JACKET);
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(evidence(s)).toBe(1);
    s.player.exhausted = false;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => /defend/i.test(o.label) && o.id !== "no")
          ?.id ?? (offered(v, "hero") ? "hero" : undefined),
    );
    // Basic defense: Gather Evidence and Leather Jacket.
    expect(evidence(s)).toBe(3);
  });

  it('"Now I\'m Ticked Off!" changes to hero form and deals 5 damage after the villain activates', () => {
    let s = base(true);
    const ticked = put(s, TICKED);
    const m = minion(s, SHOCKER);
    s = finish(native(s, { type: "enemyScheme", id: s.villain.id }));
    expect(s.player.form).toBe("hero");
    expect(s.villain.hp).toBe(95);
    expect(s.minions.find((x) => x.id === m.id)).toBeUndefined();
    expect(s.player.inPlay.some((p) => p.id === ticked.id)).toBe(false);
  });

  it("Reluctant Flier prevents all of an attack's damage and Jessica takes 1", () => {
    let s = base();
    put(s, FLIER);
    s.player.exhausted = true;
    // Rhino attacks for 4: at least 3 damage.
    s.villain.bonusAtk = 2;
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(s, (v) => labelled(v, /Reluctant Flier/));
    expect(s.player.hp).toBe(hp - 1);
    expect(s.player.inPlay.some((p) => p.code === FLIER)).toBe(false);
  });

  it("Stakeout attaches to a side scheme, adds 2 threat to thwarts and gives 2 evidence counters when it defeats it", () => {
    let s = base();
    const stake = put(s, STAKEOUT);
    const scheme = side(s, SIDE_SCHEME, 4);
    s = ability(s, stake.id, "jj-stakeout");
    s = finish(choose(s, scheme.id));
    expect(s.player.inPlay.find((p) => p.id === stake.id)!.attachedTo).toBe(
      scheme.id,
    );
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s);
    // THW 3 + 2 defeats the 4-threat scheme; Gather Evidence and Stakeout.
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(false);
    expect(evidence(s)).toBe(3);
    expect(s.player.inPlay.some((p) => p.id === stake.id)).toBe(false);
  });

  it("Work-Life Balance makes changing form cost a discarded card and can be removed in alter-ego form", () => {
    let s = base();
    const wlb = put(s, WLB);
    delete wlb.ownerId;
    const [card1] = hand(s, MISTAKE);
    s = command(s, { type: "FLIP" });
    expect(s.prompt?.title).toBe("Work-Life Balance");
    s = finish(choose(s, card1.id));
    expect(s.player.form).toBe("alter");
    expect(s.player.discard.some((p) => p.id === card1.id)).toBe(true);
    expect(s.player.hand).toHaveLength(0);
    s.player.flipped = false;
    const blocked = dispatch(s, { type: "FLIP" });
    expect(blocked.error).toMatch(/Work-Life Balance/);
    s = finish(ability(s, wlb.id, "jj-wlb-confuse"));
    expect(s.player.confused).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === wlb.id)).toBe(false);
  });

  it("Purple Man's SCH and ATK are the highest among characters in play", () => {
    const s = base();
    const purple = minion(s, PURPLE);
    s.villain.hp = 30;
    minion(s, SHOCKER);
    // Rhino SCH 1/ATK 2, Shocker SCH 1/ATK 2, Jessica THW 3/ATK 2.
    expect(enemyStats(s, purple).scheme).toBe(3);
    expect(enemyStats(s, purple).attack).toBe(2);
  });

  it("Indomitable Will places pheromone counters on Suggestions; a Suggestion's Forced Action resolves before the turn ends", () => {
    let s = base();
    const suggestion = encounter(s, SUGGEST_E);
    s = finish(native(s, { type: "reveal", piece: suggestion }));
    const inPlay = s.player.inPlay.find((p) => p.code === SUGGEST_E)!;
    expect(inPlay.counters).toBe(3);
    const will = encounter(s, WILL);
    s = finish(native(s, { type: "reveal", piece: will }), (v) =>
      v.prompt?.title.startsWith("When Revealed") ? "text" : undefined,
    );
    expect(s.player.inPlay.find((p) => p.code === SUGGEST_E)!.counters).toBe(5);
    const threat = s.scheme.threat;
    s = command(s, { type: "END_TURN" });
    expect(s.prompt?.title).toMatch(/Suggestion/);
    s = choose(s, "threat");
    expect(s.scheme.threat).toBeGreaterThanOrEqual(threat + 2);
  });
});

describe("Jessica Jones's pack: allies and events", () => {
  it("Captain Marvel discards the top 4 cards: an energy resource removes 2 threat, more than one confuses an enemy", () => {
    let s = base();
    s.scheme.threat = 6;
    const [carol] = hand(s, CAROL);
    for (let i = 0; i < 4; i++) {
      const e = makePiece(s, ENERGY);
      e.ownerId = s.activePlayerId;
      s.player.deck.unshift(e);
    }
    s = playCard(s, carol, ...resources(s, 2));
    s = finish(s, (v) =>
      v.prompt?.title === "Captain Marvel"
        ? "yes"
        : offered(v, "main")
          ? "main"
          : offered(v, s.villain.id)
            ? s.villain.id
            : undefined,
    );
    expect(s.scheme.threat).toBe(4);
    expect(s.villain.confused).toBe(true);
  });

  it("Spider-Woman gains a limb counter after a character you control thwarts and is discarded for damage", () => {
    let s = base();
    const mattie = put(s, MATTIE);
    mattie.counters = 2;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(s, (v) =>
      v.prompt?.title === "Spider-Woman"
        ? "yes"
        : offered(v, "main")
          ? "main"
          : offered(v, s.villain.id)
            ? s.villain.id
            : undefined,
    );
    expect(s.villain.hp).toBe(97);
    expect(s.player.inPlay.some((p) => p.id === mattie.id)).toBe(false);
  });

  it("Squirrel Girl gains a squirrel counter for each card in hand and removes 1 threat for each", () => {
    let s = base();
    const [doreen] = hand(s, DOREEN);
    const pay = resources(s, 2);
    const extra = hand(s, DOREEN, MISTAKE, SNOOP, RUN, PIECING);
    void extra;
    s.player.hand = [
      doreen,
      ...pay,
      ...s.player.hand.filter((p) => p.id !== doreen.id && !pay.includes(p)),
    ];
    s = playCard(s, doreen, ...pay);
    s = finish(s);
    const live = s.player.inPlay.find((p) => p.code === DOREEN)!;
    expect(live.counters).toBe(4);
    s = ability(s, live.id, "jj-squirrel");
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(4);
  });

  it("Lay Down the Law (a reprint) answers changing to hero form", () => {
    let s = base(true);
    s.scheme.threat = 6;
    const [law] = hand(s, LAW);
    const [pay] = resources(s, 1);
    s = command(s, { type: "FLIP" });
    for (let n = 0; n < 10 && s.prompt?.kind === "choice"; n++) {
      if (offered(s, law.id)) {
        s = choose(s, law.id);
        break;
      }
      s = choose(s, s.prompt.options[0].id);
    }
    expect(s.prompt?.kind).toBe("payment");
    s = command(s, { type: "PAY", ids: [pay.id] } as never);
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.player.form).toBe("hero");
    expect(s.player.discard.some((p) => p.id === law.id)).toBe(true);
    expect(s.scheme.threat).toBe(3);
  });

  it("Strategy Session searches a deck for a player side scheme or removes 3 threat from one", () => {
    let s = base(true);
    const [session] = hand(s, SESSION);
    s = playCard(s, session, ...resources(s, 1));
    s = finish(s, (v) => v.prompt?.options[0]?.id);
    expect(
      s.player.hand.some((p) => card(p).type_code === "player_side_scheme"),
    ).toBe(true);
    let h = base();
    const run = put(h, RUN);
    h.player.inPlay = h.player.inPlay.filter((p) => p.id !== run.id);
    run.counters = 4;
    run.playerSideSchemeController = h.activePlayerId;
    h.sideSchemes.push(run);
    const [second] = hand(h, SESSION);
    h = playCard(h, second, ...resources(h, 1));
    h = finish(h);
    expect(h.sideSchemes.find((p) => p.id === run.id)!.counters).toBe(1);
  });

  it("Grapnel Launcher makes a basic thwart with +1 THW without exhausting, even while exhausted", () => {
    let s = base();
    s.player.exhausted = true;
    s.scheme.threat = 6;
    const g = put(s, GRAPNEL);
    s = ability(s, g.id, "jj-grapnel");
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(2);
    expect(s.player.inPlay.some((p) => p.id === g.id)).toBe(false);
    // A basic thwart: Gather Evidence.
    expect(evidence(s)).toBe(1);
  });

  it("Entrapment changes to hero form after the villain schemes and deals that threat as damage", () => {
    let s = base(true);
    put(s, ENTRAPMENT);
    s = native(s, { type: "enemyScheme", id: s.villain.id });
    s = finish(s, (v) =>
      v.prompt?.title === "Entrapment" ? "yes" : undefined,
    );
    expect(s.player.form).toBe("hero");
    // Rhino schemes for 1.
    expect(s.villain.hp).toBe(99);
    expect(s.player.inPlay.some((p) => p.code === ENTRAPMENT)).toBe(false);
  });

  it("Hellcat enters play from hand with a Defender identity and is discarded at the end of the phase", () => {
    let s = base();
    const [cat] = hand(s, HELLCAT);
    s = finish(ability(s, cat.id, "jj-hellcat"));
    expect(s.player.inPlay.some((p) => p.id === cat.id)).toBe(true);
    s = dispatch(s, { type: "END_TURN" });
    expect(s.error).toBeUndefined();
    expect(s.player.inPlay.some((p) => p.id === cat.id)).toBe(false);
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
  });

  it("Joys of Life exhausts a Civilian alter-ego to ready an ally", () => {
    let s = base(true);
    const luke = put(s, LUKE);
    luke.exhausted = true;
    const [joys] = hand(s, JOYS);
    s = playCard(s, joys);
    s = finish(choose(s, `hero:${s.activePlayerId}>${luke.id}`));
    expect(s.player.exhausted).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === luke.id)!.exhausted).toBe(
      false,
    );
  });

  it("Unbreakable Bond (the original printing) shares Luke Cage's pack's rules", () => {
    let s = base();
    s.scheme.threat = 6;
    put(s, LUKE);
    s.player.hp = 5;
    const [bond] = hand(s, BOND);
    const pay = resources(s, 1);
    expect(playable(s, bond)).toBeNull();
    s = playCard(s, bond, ...pay);
    s = finish(s, (v) =>
      offered(v, "main") ? "main" : v.prompt?.options[0]?.id,
    );
    expect(s.scheme.threat).toBe(3);
  });

  it("Shakedown removes threat equal to an exactly defeated minion's base SCH", () => {
    let s = base();
    put(s, SHAKEDOWN);
    const m = minion(s, SHOCKER, s.activePlayerId, 1);
    s = command(s, { type: "BASIC", action: "attack" });
    s = choose(s, m.id);
    s = finish(s, (v) =>
      v.prompt?.title === "Shakedown"
        ? "yes"
        : offered(v, "main")
          ? "main"
          : undefined,
    );
    // Shocker: 3 hit points, base SCH 1; Jessica's ATK 2 exactly defeats him.
    expect(s.scheme.threat).toBe(4);
  });

  it("Echo reduces the damage she takes from enemy attacks by your hero's DEF", () => {
    let s = base();
    const maya = put(s, MAYA);
    s.villain.bonusAtk = 1;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = finish(s, (v) => (offered(v, maya.id) ? maya.id : undefined));
    // Rhino ATK 3 less Jessica's DEF 1.
    expect(s.player.inPlay.find((p) => p.id === maya.id)!.damage).toBe(2);
  });

  it("Innate cards: Starting, +1 ATK, +1 THW and +1 hit point for each ally", () => {
    let s = base();
    const before = heroStats(s);
    put(s, AGGRESSION);
    put(s, PERCEPTION);
    expect(heroStats(s).attack).toBe(before.attack + 1);
    expect(heroStats(s).thwart).toBe(before.thwart + 1);
    const luke = put(s, LUKE);
    const hp = pieceHP(s, luke);
    put(s, INSPIRATION);
    expect(pieceHP(s, luke)).toBe(hp + 1);
  });
});

describe("Jessica Jones's pack: player side schemes and Mitigated Threat", () => {
  it("Run Them to Ground skips the next villain phase, deals facedown cards and protects the villain until the next one", () => {
    let s = base();
    const [run] = hand(s, RUN);
    s = finish(playCard(s, run));
    const scheme = s.sideSchemes.find((p) => p.code === RUN)!;
    scheme.counters = 1;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s);
    expect(s.encounter.dealt.length).toBe(1);
    expect(s.jessicaJones?.skipVillainPhase).toBe(true);
    const hp = s.villain.hp;
    const m = minion(s, SHOCKER);
    void m;
    s.player.exhausted = false;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp).toBe(hp);
    const round = s.round;
    s.minions = [];
    s = command(s, { type: "END_TURN" });
    s = finish(s, (v) => v.prompt?.options[0]?.id);
    expect(s.round).toBe(round + 1);
    expect(s.jessicaJones?.skipVillainPhase).toBeUndefined();
    expect(s.jessicaJones?.villainImmune).toBe(true);
  });

  it("Second Chance shuffles each player's identity-specific cards back into the deck", () => {
    let s = base();
    const [second] = hand(s, SECOND);
    const mistake = put(s, MISTAKE);
    s.player.inPlay = s.player.inPlay.filter((p) => p.id !== mistake.id);
    s.player.discard.push(mistake);
    s = finish(playCard(s, second));
    const scheme = s.sideSchemes.find((p) => p.code === SECOND)!;
    scheme.counters = 1;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s, (v) =>
      v.prompt?.title === "Second Chance" ? "yes" : undefined,
    );
    expect(s.player.discard.some((p) => p.id === mistake.id)).toBe(false);
    expect(s.player.deck.some((p) => p.id === mistake.id)).toBe(true);
  });

  it("Defend Our City needs a Defender identity, enters with Hinder and finds a Team-Up card for 1 less", () => {
    let s = base(true);
    const [city] = hand(s, DEFEND);
    expect(playable(s, city)).toMatch(/Defender/);
    s = base();
    const [defend] = hand(s, DEFEND);
    s = finish(playCard(s, defend));
    const scheme = s.sideSchemes.find((p) => p.code === DEFEND)!;
    expect(scheme.counters).toBe(4);
    scheme.counters = 1;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s, (v) =>
      v.prompt?.title === "Defend Our City"
        ? (v.prompt.options.find((o) => o.id === "yes")?.id ??
          v.prompt.options[0].id)
        : undefined,
    );
    expect(s.player.hand.some((p) => p.code === BOND)).toBe(true);
  });

  it("Lay Low lets each player change to alter-ego form and heals each alter-ego by its REC", () => {
    let s = base();
    s.player.hp = 3;
    const [low] = hand(s, LAY_LOW);
    s = finish(playCard(s, low));
    const scheme = s.sideSchemes.find((p) => p.code === LAY_LOW)!;
    scheme.counters = 1;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s, (v) => (v.prompt?.title === "Lay Low" ? "yes" : undefined));
    expect(s.player.form).toBe("alter");
    expect(s.player.hp).toBe(7);
  });

  it("Mitigated Threat makes its card lose its icons and stays only while each player spends a resource at the end of the round", () => {
    let s = base();
    const bomb = side(s, "01109", 3);
    expect(card(bomb).scheme_acceleration).toBeTruthy();
    const [mt] = hand(s, MITIGATED);
    s = finish(playCard(s, mt));
    const live = s.player.inPlay.find((p) => p.id === mt.id)!;
    expect(live.attachedTo).toBe(bomb.id);
    expect(icemanSchemeIconsSuppressed(s, bomb)).toBe(true);
    // The end of the round: spend a resource to keep it.
    const [pay] = resources(s, 1);
    s = native(s, {
      type: "jj:mitigated",
      id: mt.id,
      remaining: [s.activePlayerId],
      actorId: s.activePlayerId,
    });
    s = choose(s, "spend");
    s = command(s, { type: "PAY", ids: [pay.id] } as never);
    s = finish(s);
    expect(s.player.inPlay.some((p) => p.id === mt.id)).toBe(true);
    s = native(s, {
      type: "jj:mitigated",
      id: mt.id,
      remaining: [s.activePlayerId],
      actorId: s.activePlayerId,
    });
    s = finish(s, (v) => (offered(v, "decline") ? "decline" : undefined));
    expect(s.player.inPlay.some((p) => p.id === mt.id)).toBe(false);
  });

  it("Lay the Trap (a reprint) deals 5 damage per hero to the villain when defeated", () => {
    let s = base();
    const [trap] = hand(s, TRAP);
    s = finish(playCard(s, trap, ...resources(s, 1)));
    const scheme = s.sideSchemes.find((p) => p.code === TRAP)!;
    expect(scheme.counters).toBe(3);
    scheme.counters = 1;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = choose(s, scheme.id);
    s = finish(s);
    expect(s.villain.hp).toBe(95);
  });

  it("Determination (a reprint) removes 1 threat from the main scheme after it is spent", () => {
    let s = base();
    const [det, mistake] = hand(s, "61022", MISTAKE);
    s = command(s, { type: "PLAY", id: mistake.id });
    s = command(s, { type: "PAY", ids: [det.id] } as never);
    s = finish(s, (v) =>
      v.prompt?.title === "Determination"
        ? "yes"
        : offered(v, s.villain.id)
          ? s.villain.id
          : undefined,
    );
    expect(s.villain.hp).toBe(97);
    expect(s.scheme.threat).toBe(4);
  });
});
