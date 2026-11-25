import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { deckCodes, heroStats, pieceHP } from "../src/game/cards.js";
import {
  abilityOptions,
  cardCost,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { card } from "../src/game/card-definitions.js";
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
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState } from "../src/game/types.js";

const BP = "51001a";
const TCHALLA = "51002";
const CLAWED = "51003";
const PROWL = "51004";
const WAKANDA = "51005";
const VIBRANIUM = "51006";
const TRUNK = "51007";
const RAMONDA = "51008";
const AJA = "51009";
const KIMOYO = "51010";
const CLAWS = "51011";
const BITES = "51012";
const SUIT = "51013";
const MANIFOLD = "51014";
const INFILTRATION = "51015";
const UNDERCOVER = "51016";
const EMPATHY = "51017";
const RAFT = "51018";
const GEAR = "51019";
const SONIC = "51020";
const STING = "51021";
const ANEKA = "51022";
const AYO = "51023";
const OKOYE = "51024";
const HEART = "51025";
const BUILD = "51026";
const DORA = "51030";
const SHADOW = "51031";
const KLAW = "51032";
const MANIPULATED = "51033";
const MUSIC = "51034";
const SCREAM = "51035";
const REDEMPTION = "51036";
const WHITE_WOLF = "51037";
const SPOTTER = "51038";
const SHOCKER = "01103";
const MERCENARY = "01101";
const KEEP_DOWN = "01104";
const BREAKIN = "01107";
const BOMB_SCARE = "01109";
const SHADOW_OF_THE_PAST = "01190";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

function base(alter = false, team?: "spider_man" | "black_panther") {
  let s = newGame({
    heroId: "black_panther_shuri",
    aspect: "justice",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 51001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "black_panther_shuri", aspect: "justice" as const },
            {
              heroId: team,
              aspect:
                team === "black_panther"
                  ? ("protection" as const)
                  : ("justice" as const),
            },
          ],
        }
      : {}),
  });
  for (const _ of s.players) s = command(s, { type: "MULLIGAN", ids: [] });
  // T'Challa's Foresight finds a Black Panther upgrade during setup.
  s = finish(s, (v) =>
    v.prompt?.title === "Foresight" ? v.prompt.options[0].id : undefined,
  );
  if (!alter && s.player.form !== "hero")
    s = finish(command(s, { type: "FLIP" }));
  if (alter && s.player.form !== "alter")
    s = finish(command(s, { type: "FLIP" }));
  s.player.flipped = false;
  s.player.deck.push(...s.player.hand.splice(0));
  s.villain.hp = s.villain.maxHp = 100;
  s.scheme.threat = 5;
  // Hard to Keep Down heals Rhino; the encounter deck is otherwise inert.
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const yes = (s: GameState) => s.prompt?.options.find((o) => o.id === "yes")?.id;
const titled = (s: GameState, re: RegExp) =>
  !!s.prompt && re.test(s.prompt.title);
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action });
const accept = (s: GameState, re: RegExp) =>
  choose(
    until(s, (v) => !!yes(v) && titled(v, re)),
    "yes",
  );
const inPlay = (s: GameState, id: string) =>
  s.player.inPlay.some((p) => p.id === id);

describe("Black Panther (Shuri) original source contract", () => {
  it("installs the pack's 39 hero, player and encounter faces and her original 40-card Justice starter", () => {
    const faces = raw.filter(
      (c) => c.pack_code === "bp" && (c.set_code || "") !== "extreme_risk",
    );
    expect(faces).toHaveLength(39);
    expect(
      faces.filter((c) => !hasExecutableScript(c.code)).map((c) => c.code),
    ).toEqual([]);
    const codes = heroStarterCodes("black_panther_shuri");
    expect(codes).toHaveLength(40);
    expect(deckCodes("black_panther_shuri", "justice")).toEqual(codes);
    expect(deckErrors("black_panther_shuri", "justice", codes)).toEqual([]);
    expect(
      deckErrors("black_panther_shuri", "justice", [
        ...codes.slice(0, 39),
        REDEMPTION,
      ]).some((e) => /Redemption/.test(e)),
    ).toBe(true);
  });

  it("sets Redemption aside for Show of Empathy", () => {
    const s = newGame({
      heroId: "black_panther_shuri",
      aspect: "justice",
      villainId: "rhino",
      seed: 51002,
    });
    expect((s.player.setAside || []).map((p) => p.code)).toEqual([REDEMPTION]);
  });
});

describe("Black Panther and Shuri", () => {
  it("Black Panther resolves a Special after his basic attack: Panther Claws deals 2 damage", () => {
    let s = base();
    put(s, CLAWS);
    s = command(s, { type: "BASIC", action: "attack" });
    s = accept(s, /Black Panther/);
    s = until(s, (v) => offered(v, "bps-claws-2"));
    s = finish(choose(s, "bps-claws-2"));
    expect(s.villain.hp).toBe(100 - 1 - 2);
  });

  it("Panther Claws can be discarded for 3 more damage with piercing", () => {
    let s = base();
    const claws = put(s, CLAWS);
    s.villain.tough = true;
    s = command(s, { type: "BASIC", action: "attack" });
    s = accept(s, /Black Panther/);
    s = until(s, (v) => offered(v, "bps-claws-5"));
    s = finish(choose(s, "bps-claws-5"));
    // The basic attack removes the tough status; the Special's 5 damage
    // with piercing lands.
    expect(s.villain.hp).toBe(100 - 5);
    expect(inPlay(s, claws.id)).toBe(false);
    expect(s.player.discard.some((p) => p.id === claws.id)).toBe(true);
  });

  it("Black Panther resolves Kimoyo Beads after his basic thwart, and discarding it confuses an enemy", () => {
    let s = base();
    const beads = put(s, KIMOYO);
    s = command(s, { type: "BASIC", action: "thwart" });
    s = accept(s, /Black Panther/);
    s = accept(s, /Kimoyo Beads/);
    s = finish(s);
    expect(s.scheme.threat).toBe(5 - 2 - 1);
    expect(s.villain.confused).toBe(true);
    expect(inPlay(s, beads.id)).toBe(false);
  });

  it("Black Panther resolves Vibranium Suit after his basic defense: 1 damage moves, and discarding it gives him a tough status card", () => {
    let s = base();
    put(s, SUIT);
    s.player.hp -= 3;
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => offered(v, "hero") && titled(v, / attacks/));
    s = choose(s, "hero");
    s = accept(s, /Black Panther/);
    s = accept(s, /Vibranium Suit/);
    s = finish(s);
    // Rhino's 2 ATK against DEF 2, then the Suit moves 1 damage.
    expect(s.player.hp).toBe(hp + 1);
    expect(s.villain.hp).toBe(100 - 1);
    expect(s.player.tough).toBe(true);
  });

  it("Shuri's Inventor plays a Black Panther or Tech upgrade from her deck for 2 less, once per round", () => {
    let s = base(true);
    expect(
      nativeHeroAbilityOptions(s).some((o) => o.id === "bps-inventor"),
    ).toBe(true);
    const beads = s.player.deck.find((p) => p.code === KIMOYO)!;
    s = ability(s, "identity", "bps-inventor");
    s = until(s, (v) => offered(v, beads.id));
    s = finish(choose(s, beads.id));
    expect(inPlay(s, beads.id)).toBe(true);
    expect(s.player.exhausted).toBe(true);
    s.player.exhausted = false;
    expect(
      nativeHeroAbilityOptions(s).some((o) => o.id === "bps-inventor"),
    ).toBe(false);
  });
});

describe("Black Panther (Shuri)'s signature cards", () => {
  it("T'Challa resolves a Special after his basic power while you are in hero form", () => {
    let s = base();
    const tchalla = put(s, TCHALLA);
    put(s, KIMOYO);
    s = ability(s, tchalla.id, "thwart");
    s = finish(s, (v) => (titled(v, /T'Challa/) ? yes(v) : undefined));
    expect(s.scheme.threat).toBe(5 - 2 - 1);
  });

  it("Clawed Strike deals 4 damage, then Spider Bites hits the villain and each engaged minion and may stun them", () => {
    let s = base();
    put(s, BITES);
    const shocker = minion(s, SHOCKER);
    const [strike, a, b] = hand(s, CLAWED, STRENGTH, ENERGY);
    s = play(s, strike, [a, b]);
    s = until(s, (v) => offered(v, s.villain.id));
    s = choose(s, s.villain.id);
    s = accept(s, /Spider Bites/);
    s = finish(s);
    expect(s.villain.hp).toBe(100 - 4 - 1);
    expect(s.minions.find((p) => p.id === shocker.id)?.damage).toBe(1);
    expect(s.villain.stunned).toBe(true);
    expect(s.minions.find((p) => p.id === shocker.id)?.stunned).toBe(true);
  });

  it("On the Prowl removes 3 threat and resolves a Special", () => {
    let s = base();
    put(s, KIMOYO);
    s.scheme.threat = 8;
    const [prowl, a, b] = hand(s, PROWL, GENIUS, ENERGY);
    s = finish(play(s, prowl, [a, b]));
    expect(s.scheme.threat).toBe(8 - 3 - 1);
  });

  it("Wakanda Forever! resolves the Special of each Black Panther upgrade in the order chosen", () => {
    let s = base();
    const beads = put(s, KIMOYO);
    put(s, CLAWS);
    s.scheme.threat = 8;
    const [wakanda, a] = hand(s, WAKANDA, GENIUS);
    s = play(s, wakanda, [a]);
    s = until(s, (v) => offered(v, beads.id));
    s = choose(s, beads.id);
    s = until(s, (v) => offered(v, "bps-claws-2"));
    s = finish(choose(s, "bps-claws-2"));
    expect(s.scheme.threat).toBe(8 - 1);
    expect(s.villain.hp).toBe(100 - 2);
  });

  it("The Elephant's Trunk exhausts with up to 2 other Wakanda cards to draw 1 card for each", () => {
    let s = base(true);
    const trunk = put(s, TRUNK);
    const ramonda = put(s, RAMONDA);
    const dora = put(s, DORA);
    const before = s.player.hand.length;
    s = ability(s, trunk.id, "bps-trunk");
    expect(s.prompt?.kind).toBe("select");
    s = command(s, { type: "SELECT", ids: [ramonda.id, dora.id] });
    s = finish(s);
    expect(s.player.hand.length).toBe(before + 3);
    expect(
      [trunk, ramonda, dora].every(
        (p) => s.player.inPlay.find((q) => q.id === p.id)?.exhausted,
      ),
    ).toBe(true);
  });

  it("Queen Ramonda heals a Wakanda alter-ego equal to its REC", () => {
    let s = base(true);
    const ramonda = put(s, RAMONDA);
    s.player.hp -= 6;
    const hp = s.player.hp;
    s = finish(ability(s, ramonda.id, "bps-ramonda"));
    expect(s.player.hp).toBe(hp + 4);
  });

  it("Aja-Adanna shuffles an identity-specific card from the discard pile into the deck", () => {
    let s = base();
    const aja = put(s, AJA);
    const strike = makePiece(s, CLAWED);
    s.player.discard.push(strike);
    s = ability(s, aja.id, "bps-aja");
    s = finish(s, (v) => (offered(v, strike.id) ? strike.id : undefined));
    expect(s.player.deck.some((p) => p.id === strike.id)).toBe(true);
    expect(s.player.discard.some((p) => p.id === strike.id)).toBe(false);
  });

  it("T'Challa's Shadow raises costs by 1 and loses a doubt counter after you thwart, attack or defend", () => {
    let s = base();
    const shadow = makePiece(s, SHADOW);
    s = finish(native(s, { type: "reveal", piece: shadow }));
    const p = s.player.inPlay.find((q) => q.id === shadow.id)!;
    expect(p.counters).toBe(4);
    const [prowl] = hand(s, PROWL);
    expect(cardCost(s, card(prowl), prowl)).toBe(3);
    s = finish(command(s, { type: "BASIC", action: "thwart" }));
    expect(s.player.inPlay.find((q) => q.id === shadow.id)?.counters).toBe(3);
    s.player.exhausted = false;
    s = finish(command(s, { type: "BASIC", action: "attack" }));
    expect(s.player.inPlay.find((q) => q.id === shadow.id)?.counters).toBe(2);
    s.player.exhausted = false;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => offered(v, "hero") && titled(v, / attacks/));
    s = finish(choose(s, "hero"));
    expect(s.player.inPlay.find((q) => q.id === shadow.id)?.counters).toBe(1);
    s.player.exhausted = false;
    s = finish(command(s, { type: "BASIC", action: "thwart" }));
    expect(s.player.inPlay.some((q) => q.id === shadow.id)).toBe(false);
    expect(s.victoryDisplay?.some((q) => q.id === shadow.id)).toBe(true);
  });
});

describe("Klaw's nemesis set", () => {
  it("Shadow of the Past brings Klaw, Manipulated M.U.S.I.C. and M.U.S.I.C. engaged with you", () => {
    let s = base();
    s = finish(
      native(s, { type: "reveal", piece: makePiece(s, SHADOW_OF_THE_PAST) }),
    );
    expect(s.minions.map((p) => p.code).sort()).toEqual([KLAW, MUSIC]);
    expect(s.sideSchemes.find((p) => p.code === MANIPULATED)?.counters).toBe(5);
    expect(
      [...s.encounter.deck, ...s.encounter.discard].filter(
        (p) => p.code === SCREAM,
      ),
    ).toHaveLength(2);
  });

  it("Klaw gets 1 boost card when he attacks", () => {
    let s = base();
    const klaw = minion(s, KLAW);
    s = native(s, { type: "enemyAttack", id: klaw.id });
    s = until(s, (v) => titled(v, / attacks/));
    expect(s.attack?.pendingBoosts).toHaveLength(1);
  });

  it("M.U.S.I.C. finds Manipulated M.U.S.I.C.; defeated, she moves its threat to the main scheme, and its defeat discards her", () => {
    let s = base();
    s.scheme.threat = 0;
    const scheme = makePiece(s, MANIPULATED);
    s.encounter.discard.push(scheme);
    const music = makePiece(s, MUSIC);
    s = finish(native(s, { type: "reveal", piece: music }));
    const p = s.sideSchemes.find((q) => q.id === scheme.id)!;
    expect(p.counters).toBe(5);
    expect(s.minions.some((q) => q.id === music.id)).toBe(true);
    s = finish(
      native(s, {
        type: "damage",
        target: music.id,
        amount: 1,
        source: "hero",
      }),
    );
    expect(s.scheme.threat).toBe(5);
    expect(s.sideSchemes.some((q) => q.id === scheme.id)).toBe(false);
    // Defeating Manipulated M.U.S.I.C. by thwarting discards M.U.S.I.C.
    const scheme2 = makePiece(s, MANIPULATED);
    const music2 = makePiece(s, MUSIC);
    s.encounter.deck.unshift(music2);
    s = finish(native(s, { type: "reveal", piece: scheme2 }));
    expect(s.minions.some((q) => q.id === music2.id)).toBe(true);
    s = finish(native(s, { type: "thwart", target: scheme2.id, amount: 9 }));
    expect(s.minions.some((q) => q.id === music2.id)).toBe(false);
    expect(s.encounter.discard.some((q) => q.id === music2.id)).toBe(true);
  });

  it("The Scream stuns each character you control and damages those already stunned; its boost stuns you", () => {
    let s = base();
    const ally = put(s, AYO);
    ally.stunned = true;
    const hp = s.player.hp;
    s = finish(native(s, { type: "reveal", piece: makePiece(s, SCREAM) }));
    expect(s.player.stunned).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === ally.id)?.damage).toBe(1);
    expect(s.player.hp).toBe(hp);
    // As a boost card, The Scream deals 1 damage to an already stunned
    // player on top of Rhino's 2 ATK.
    s.encounter.deck.unshift(makePiece(s, SCREAM));
    s = finish(native(s, { type: "enemyAttack", id: s.villain.id }));
    expect(s.player.hp).toBe(hp - 2 - 1);
    expect(s.player.stunned).toBe(true);
  });
});

describe("The pack's justice cards", () => {
  it("Manifold has a player search their deck and discard pile for a player side scheme", () => {
    let s = base();
    s.player.deck = s.player.deck.filter(
      (p) => card(p).type_code !== "player_side_scheme",
    );
    const undercover = makePiece(s, UNDERCOVER);
    s.player.discard.push(undercover);
    const [manifold, a, b, c] = hand(s, MANIFOLD, ENERGY, STRENGTH, GENIUS);
    s = play(s, manifold, [a, b, c]);
    s = accept(s, /Manifold/);
    s = until(s, (v) => offered(v, undercover.id));
    s = finish(choose(s, undercover.id));
    expect(s.player.hand.some((p) => p.id === undercover.id)).toBe(true);
  });

  it("Infiltration discards encounter cards, removes 1 threat for each and puts a discarded minion into play engaged with you", () => {
    let s = base();
    const shocker = makePiece(s, SHOCKER);
    s.encounter.deck.splice(1, 0, shocker);
    s.scheme.threat = 6;
    const hp = s.player.hp;
    const [infiltration, a] = hand(s, INFILTRATION, GENIUS);
    s = play(s, infiltration, [a]);
    s = until(s, (v) => offered(v, "bps-infiltrate-3"));
    s = finish(choose(s, "bps-infiltrate-3"));
    expect(s.scheme.threat).toBe(6 - 3);
    expect(s.minions.find((p) => p.id === shocker.id)?.engagedWith).toBe(
      s.activePlayerId,
    );
    // Put into play, not revealed: Shocker's When Revealed does not resolve.
    expect(s.player.hp).toBe(hp);
  });

  it("Going Undercover, defeated, adds 1 non-scenario card from the top 5 to the victory display and places the rest on top or bottom", () => {
    let s = base();
    const [undercover] = hand(s, UNDERCOVER);
    s = finish(play(s, undercover));
    const p = s.sideSchemes.find((q) => q.code === UNDERCOVER)!;
    expect(p.counters).toBe(4);
    const bomb = makePiece(s, BOMB_SCARE);
    s.encounter.deck.unshift(bomb);
    const top5 = s.encounter.deck.slice(0, 5);
    s = native(s, { type: "thwart", target: p.id, amount: 4 });
    s = until(s, (v) => offered(v, bomb.id) && titled(v, /Going Undercover/));
    // Hard to Keep Down is a scenario card: it cannot be chosen.
    expect(offered(s, top5[1].id)).toBe(false);
    s = choose(s, bomb.id);
    s = choose(s, `${top5[1].id}:bottom`);
    s = choose(s, `${top5[2].id}:top`);
    s = choose(s, `${top5[3].id}:top`);
    s = finish(choose(s, `${top5[4].id}:top`));
    expect(s.victoryDisplay?.some((q) => q.id === bomb.id)).toBe(true);
    expect(s.victoryDisplay?.some((q) => q.id === p.id)).toBe(true);
    expect(s.encounter.deck.slice(0, 3).map((q) => q.id)).toEqual([
      top5[2].id,
      top5[3].id,
      top5[4].id,
    ]);
    expect(s.encounter.deck.at(-1)!.id).toBe(top5[1].id);
  });

  it("Show of Empathy moves the removed threat to a non-Elite minion, then Redemption makes it a Redeemed ally", () => {
    let s = base();
    const [empathy] = hand(s, EMPATHY);
    s = finish(play(s, empathy));
    const p = s.sideSchemes.find((q) => q.code === EMPATHY)!;
    expect(p.counters).toBe(6);
    const shocker = minion(s, SHOCKER);
    s = finish(native(s, { type: "thwart", target: p.id, amount: 2 }));
    expect(s.minions.find((q) => q.id === shocker.id)?.bpsThreat).toBe(2);
    s = finish(native(s, { type: "thwart", target: p.id, amount: 1 }));
    expect(s.sideSchemes.some((q) => q.id === p.id)).toBe(false);
    expect(s.victoryDisplay?.some((q) => q.id === p.id)).toBe(true);
    const ally = s.player.inPlay.find((q) => q.id === shocker.id)!;
    expect(card(ally).type_code).toBe("ally");
    expect(card(ally).traits).toMatch(/Redeemed/);
    expect(card(ally).thwart).toBe(1);
    expect(s.minions.some((q) => q.id === shocker.id)).toBe(false);
    const redemption = s.player.inPlay.find((q) => q.code === REDEMPTION)!;
    expect(redemption.attachedTo).toBe(shocker.id);
    // It thwarts with its printed SCH and takes 1 consequential damage.
    s = finish(ability(s, shocker.id, "thwart"));
    expect(s.scheme.threat).toBe(5 - 1);
    expect(s.player.inPlay.find((q) => q.id === shocker.id)?.damage).toBe(1);
    // Defeated, it goes to the encounter discard pile and Redemption to the
    // victory display.
    s = finish(
      native(s, {
        type: "damage",
        target: shocker.id,
        amount: 5,
        source: s.villain.id,
      }),
    );
    expect(s.encounter.discard.some((q) => q.id === shocker.id)).toBe(true);
    expect(s.victoryDisplay?.some((q) => q.id === redemption.id)).toBe(true);
  });

  it("The Raft tucks a minion that left play, removes threat equal to its printed SCH, and deals 1 of 4 tucked minions to a player", () => {
    let s = base();
    const raft = put(s, RAFT);
    s.scheme.threat = 6;
    const shocker = minion(s, SHOCKER);
    s = native(s, {
      type: "damage",
      target: shocker.id,
      amount: 3,
      source: "hero",
    });
    s = until(s, (v) => titled(v, /The Raft/));
    s = finish(choose(s, labelled(s, /tuck/)!));
    const r = () => s.player.inPlay.find((q) => q.id === raft.id)!;
    expect(r().silkTucked?.map((q) => q.id)).toEqual([shocker.id]);
    expect(s.scheme.threat).toBe(6 - 1);
    r().silkTucked!.push(makePiece(s, SHOCKER), makePiece(s, SHOCKER));
    const merc = minion(s, MERCENARY);
    s = native(s, {
      type: "damage",
      target: merc.id,
      amount: 3,
      source: "hero",
    });
    s = until(s, (v) => titled(v, /The Raft/));
    s = finish(choose(s, labelled(s, /tuck/)!));
    expect(r().silkTucked).toHaveLength(3);
    expect(s.encounter.dealt).toHaveLength(1);
    expect(s.encounter.dealt[0].dealtTo).toBe(s.activePlayerId);
  });

  it("Invisibility Gear makes an enemy that would attack you scheme instead", () => {
    let s = base();
    const gear = put(s, GEAR);
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => offered(v, gear.id));
    s = finish(choose(s, gear.id));
    expect(s.player.hp).toBe(hp);
    expect(s.scheme.threat).toBeGreaterThan(5);
    expect(s.player.discard.some((q) => q.id === gear.id)).toBe(true);
  });

  it("Invisibility Gear can be played under another player's control", () => {
    let s = base(false, "spider_man");
    const other = s.players.find((p) => p.id !== s.activePlayerId)!.id;
    const [gear, a] = hand(s, GEAR, ENERGY);
    s = play(s, gear, [a]);
    s = until(s, (v) => offered(v, other));
    s = finish(choose(s, other));
    expect(seatView(s, other).player.inPlay.some((q) => q.id === gear.id)).toBe(
      true,
    );
  });

  it("Sonic Rifle (51020) resolves as the original: confuse, then 3 damage to a confused enemy", () => {
    let s = base();
    const [rifle, a, b, c] = hand(s, SONIC, GENIUS, ENERGY, STRENGTH);
    s = finish(play(s, rifle, [a, b, c]));
    expect(s.player.inPlay.find((q) => q.id === rifle.id)?.counters).toBe(2);
    s = finish(ability(s, rifle.id, "sonic"));
    expect(s.villain.confused).toBe(true);
    s.player.inPlay.find((q) => q.id === rifle.id)!.exhausted = false;
    s = finish(ability(s, rifle.id, "sonic"));
    expect(s.villain.hp).toBe(100 - 3);
    expect(s.player.discard.some((q) => q.id === rifle.id)).toBe(true);
  });

  it("Sting Operation discards a non-Elite minion after it schemes", () => {
    let s = base();
    const sting = put(s, STING);
    const shocker = minion(s, SHOCKER);
    s = native(s, { type: "enemyScheme", id: shocker.id });
    s = until(s, (v) => !!labelled(v, /Sting Operation/));
    s = finish(choose(s, labelled(s, /Sting Operation/)!));
    expect(s.minions.some((q) => q.id === shocker.id)).toBe(false);
    expect(s.encounter.discard.some((q) => q.id === shocker.id)).toBe(true);
    expect(s.player.discard.some((q) => q.id === sting.id)).toBe(true);
    // Klaw is Elite: Sting Operation does not answer him.
    put(s, STING);
    const klaw = minion(s, KLAW);
    s = finish(native(s, { type: "enemyScheme", id: klaw.id }));
    expect(s.minions.some((q) => q.id === klaw.id)).toBe(true);
  });
});

describe("The pack's basic and other aspect cards", () => {
  it("Aneka resolves another Dora Milaje ally's Special after her basic power: Ayo deals 1 damage", () => {
    let s = base();
    const aneka = put(s, ANEKA);
    put(s, AYO);
    s = ability(s, aneka.id, "thwart");
    s = accept(s, /Aneka/);
    s = finish(s);
    expect(s.scheme.threat).toBe(5 - 1);
    expect(s.villain.hp).toBe(100 - 1);
  });

  it("Okoye's Special gives a Wakanda hero +1 THW and +1 ATK until the end of the phase", () => {
    let s = base();
    put(s, OKOYE);
    const ayo = put(s, AYO);
    const { attack, thwart } = heroStats(s);
    s = ability(s, ayo.id, "attack");
    s = accept(s, /Ayo/);
    s = until(s, (v) => offered(v, `hero:${s.activePlayerId}`));
    s = finish(choose(s, `hero:${s.activePlayerId}`));
    expect(heroStats(s).attack).toBe(attack + 1);
    expect(heroStats(s).thwart).toBe(thwart + 1);
  });

  it("Dora Milaje costs nothing for a Wakanda identity and resolves a Dora Milaje ally's Special, healing it", () => {
    let s = base();
    const [dora] = hand(s, DORA);
    expect(cardCost(s, card(dora), dora)).toBe(0);
    s = finish(play(s, dora));
    const aneka = put(s, ANEKA);
    aneka.damage = 2;
    s = finish(ability(s, dora.id, "bps-dora"));
    expect(s.scheme.threat).toBe(5 - 1);
    expect(s.player.inPlay.find((q) => q.id === aneka.id)?.damage).toBe(1);
  });

  it("Heart of the Panther needs both Black Panthers, then finds a Black Panther upgrade and resolves the Specials", () => {
    let s = base();
    const [heart] = hand(s, HEART);
    expect(playable(s, heart)).toMatch(/Team-Up/);
    let t = base(false, "black_panther");
    const beads = t.player.deck.find((p) => p.code === KIMOYO)!;
    const [heart2, a, b] = hand(t, HEART, GENIUS, ENERGY);
    expect(playable(t, heart2)).toBeFalsy();
    t = play(t, heart2, [a, b]);
    t = until(t, (v) => offered(v, beads.id));
    t = finish(choose(t, beads.id));
    expect(t.player.inPlay.some((q) => q.id === beads.id)).toBe(true);
    expect(t.scheme.threat).toBe(5 - 1);
  });

  it("Build Support (51026) resolves as the original: a player puts a support costing 3 or less into play", () => {
    let s = base();
    const [build, a] = hand(s, BUILD, GENIUS);
    s = finish(play(s, build, [a]));
    const p = s.sideSchemes.find((q) => q.code === BUILD)!;
    const before = s.player.inPlay.filter(
      (q) => card(q).type_code === "support",
    ).length;
    s = native(s, { type: "thwart", target: p.id, amount: p.counters });
    s = accept(s, /Build Support/);
    s = finish(s, (v) => v.prompt?.options.find((o) => o.id !== "none")?.id);
    expect(
      s.player.inPlay.filter((q) => card(q).type_code === "support").length,
    ).toBe(before + 1);
  });

  it("White Wolf places 1 threat on the main scheme after he attacks", () => {
    let s = base();
    const wolf = put(s, WHITE_WOLF);
    s = finish(ability(s, wolf.id, "attack"));
    expect(s.villain.hp).toBe(100 - 2);
    expect(s.scheme.threat).toBe(5 + 1);
    expect(s.player.inPlay.find((q) => q.id === wolf.id)?.damage).toBe(0);
  });

  it("Target Spotter: a minion that would engage a player engages you and cannot activate this phase", () => {
    let s = base();
    const [spotter, a] = hand(s, SPOTTER, GENIUS);
    s = finish(play(s, spotter, [a]));
    expect(s.player.inPlay.find((q) => q.id === spotter.id)?.counters).toBe(2);
    const shocker = makePiece(s, SHOCKER);
    s = native(s, { type: "reveal", piece: shocker });
    s = until(s, (v) => titled(v, /Target Spotter/));
    s = finish(choose(s, labelled(s, /Target Spotter/)!));
    expect(s.minions.find((q) => q.id === shocker.id)?.bpsSpotted).toBeTruthy();
    expect(s.player.inPlay.find((q) => q.id === spotter.id)?.counters).toBe(1);
    const hp = s.player.hp;
    s = finish(native(s, { type: "enemyAttack", id: shocker.id }));
    expect(s.player.hp).toBe(hp);
  });
});

void heroStats;
void pieceHP;
void playable;
void abilityOptions;
void seatView;
void labelled;
void side;
void MERCENARY;
void BREAKIN;
void BOMB_SCARE;
void VIBRANIUM;
void MANIFOLD;
void INFILTRATION;
void UNDERCOVER;
void EMPATHY;
void RAFT;
void GEAR;
void SONIC;
void STING;
void ANEKA;
void OKOYE;
void HEART;
void BUILD;
void WHITE_WOLF;
void SPOTTER;
void BP;
