import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { aerial, deckCodes, heroStats } from "../src/game/cards.js";
import {
  enemyStats,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { abilityOptions } from "../src/game/engine.js";
import { seatView } from "../src/game/team.js";
import {
  command,
  choose,
  encounterConserved,
  finish,
  native,
  play,
  pay,
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { GameState, Piece } from "../src/game/types.js";

const SILK = "52001a";
const SMOOTH = "52002";
const KICK = "52003";
const WALLCRAWL = "52004";
const SCOOP = "52005";
const ALBERT = "52006";
const JAMESON = "52007";
const MEMORY = "52008";
const WEBBING = "52009";
const OUTWIT = "52010";
const CLAWS = "52011";
const REFLEXES = "52012";
const SCARLET = "52013";
const BYTE = "52014";
const NOT_TODAY = "52015";
const STOP = "52016";
const SINCLAIR = "52017";
const SHIELD = "52018";
const READY = "52019";
const STUN_GUN = "52020";
const MADAME_WEB = "52021";
const SPIDER_MAN = "52022";
const SPIDER_VERSE = "52023";
const JOURNALISM = "52024";
const OVERLOAD = "52028";
const MORLUN = "52029";
const GREAT_HUNT = "52030";
const HUNTING = "52031";
const SPIDER_2099 = "52032";
const SPIDER_WOMAN = "52033";
const QUIP = "52034";
const SHOCKER = "01103";
const KEEP_DOWN = "01104";
const BREAKIN = "01107";
const BOMB_SCARE = "01109";
const FALSE_ALARM = "01112";
const ADVANCE = "01186";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "silk",
    aspect: "protection",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 52001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "silk", aspect: "protection" as const },
            { heroId: "spider_man", aspect: "justice" as const },
          ],
        }
      : {}),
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
  // Hard to Keep Down heals Rhino; the encounter deck is otherwise inert.
  s.encounter.deck = Array.from({ length: 24 }, () => makePiece(s, KEEP_DOWN));
  s.encounter.discard = [];
  return s;
}
const tucked = (s: GameState, playerId = s.activePlayerId) =>
  seatView(s, playerId).player.encounterTucked || [];
/** Put encounter cards under the identity, as Silk Sense would. */
function tuck(s: GameState, ...codes: string[]) {
  const pieces = codes.map((code) => makePiece(s, code));
  (s.player.encounterTucked ||= []).push(...pieces);
  return pieces;
}
const offered = (s: GameState, id: string) =>
  !!s.prompt?.options?.some((o) => o.id === id);
const labelled = (s: GameState, re: RegExp) =>
  s.prompt?.options.find((o) => re.test(o.label))?.id;
const yes = (s: GameState) => s.prompt?.options.find((o) => o.id === "yes")?.id;
const attack = (s: GameState, id = s.villain.id, playerId = s.activePlayerId) =>
  native(s, { type: "enemyAttack", id, actorId: playerId });
const ability = (s: GameState, id: string, action: string) =>
  command(s, { type: "ABILITY", id, action });

describe("Silk original source contract", () => {
  it("installs the pack's 35 player and Silk faces and her original 40-card Protection starter", () => {
    const faces = raw.filter(
      (c) => c.pack_code === "silk" && (c.set_code || "") !== "growing_strong",
    );
    expect(faces).toHaveLength(35);
    expect(
      faces.filter((c) => !hasExecutableScript(c.code)).map((c) => c.code),
    ).toEqual([]);
    const codes = heroStarterCodes("silk");
    expect(codes).toHaveLength(40);
    expect(deckCodes("silk", "protection")).toEqual(codes);
    expect(deckErrors("silk", "protection", codes)).toEqual([]);
  });
});

describe("Silk and Cindy Moon", () => {
  it("Silk Sense tucks a minion she defeats from the encounter discard pile", () => {
    let s = base();
    const shocker = minion(s, SHOCKER);
    s = native(s, {
      type: "damage",
      target: shocker.id,
      amount: 3,
      source: "hero",
    });
    s = until(s, (v) => !!yes(v) && /Silk Sense/.test(v.prompt!.title));
    s = finish(choose(s, "yes"));
    expect(tucked(s).map((p) => p.id)).toEqual([shocker.id]);
    expect(s.encounter.discard.some((p) => p.id === shocker.id)).toBe(false);
    encounterConserved(s, [shocker]);
  });

  it("Silk Sense tucks a side scheme she defeats and a treachery she resolves", () => {
    let s = base();
    const scheme = side(s, BREAKIN, 1);
    s = native(s, { type: "thwart", target: scheme.id, amount: 1 });
    s = until(s, (v) => !!yes(v) && /Silk Sense/.test(v.prompt!.title));
    s = finish(choose(s, "yes"));
    expect(tucked(s).map((p) => p.id)).toEqual([scheme.id]);
    const alarm = makePiece(s, FALSE_ALARM);
    s = native(s, { type: "reveal", piece: alarm });
    s = until(s, (v) => !!yes(v) && /Silk Sense/.test(v.prompt!.title));
    s = finish(choose(s, "yes"));
    expect(tucked(s).map((p) => p.id)).toEqual([scheme.id, alarm.id]);
  });

  it("keeps no more than 4 tucked cards: her player discards one, and a discarded Hunting the Spider-Bride deals 2 damage", () => {
    let s = base();
    const [hunting] = tuck(s, HUNTING, KEEP_DOWN, KEEP_DOWN, BREAKIN);
    const shocker = minion(s, SHOCKER);
    const hp = s.player.hp;
    s = native(s, {
      type: "damage",
      target: shocker.id,
      amount: 3,
      source: "hero",
    });
    s = until(s, (v) => !!yes(v) && /Silk Sense/.test(v.prompt!.title));
    s = choose(s, "yes");
    expect(s.prompt?.title).toBe("Silk");
    s = finish(choose(s, hunting.id));
    expect(tucked(s)).toHaveLength(4);
    expect(s.encounter.discard.some((p) => p.id === hunting.id)).toBe(true);
    expect(s.player.hp).toBe(hp - 2);
  });

  it("Cindy Moon discards a tucked card to draw 2 cards, once per round", () => {
    let s = base(true);
    const [keep] = tuck(s, KEEP_DOWN, BREAKIN);
    const before = s.player.hand.length;
    expect(nativeHeroAbilityOptions(s).some((o) => o.id === "silk-cindy")).toBe(
      true,
    );
    s = ability(s, "identity", "silk-cindy");
    s = finish(choose(s, keep.id));
    expect(s.player.hand.length).toBe(before + 2);
    expect(tucked(s)).toHaveLength(1);
    expect(nativeHeroAbilityOptions(s).some((o) => o.id === "silk-cindy")).toBe(
      false,
    );
  });
});

describe("Silk's signature cards", () => {
  it("Smooth as Silk discards encounter cards until one from the chosen card's set and tucks it", () => {
    let s = base();
    const bomb = makePiece(s, BOMB_SCARE);
    const alarm = makePiece(s, FALSE_ALARM);
    const advance = makePiece(s, ADVANCE);
    s.encounter.deck = [advance, alarm, bomb, ...s.encounter.deck];
    const scheme = side(s, BOMB_SCARE, 2);
    const [smooth] = hand(s, SMOOTH);
    s = play(s, smooth);
    s = finish(s, (v) =>
      v.prompt?.title === "Smooth as Silk" ? scheme.id : undefined,
    );
    expect(tucked(s).map((p) => p.id)).toEqual([alarm.id]);
    expect(s.encounter.discard.map((p) => p.id)).toContain(advance.id);
    expect(s.encounter.deck[0].id).toBe(bomb.id);
  });

  it("Swinging Silk Kick deals 9 damage with overkill after discarding a tucked card from the enemy's set", () => {
    let s = base();
    const [rhinoCard] = tuck(s, KEEP_DOWN);
    const [kick, a, b, c] = hand(s, KICK, STRENGTH, ENERGY, GENIUS);
    s = play(s, kick, [a, b]);
    s = until(s, (v) => offered(v, rhinoCard.id));
    s = finish(choose(s, rhinoCard.id));
    expect(s.villain.hp).toBe(100 - 9);
    expect(tucked(s)).toEqual([]);
    void c;
  });

  it("Swinging Silk Kick deals 7 damage without a matching tucked card", () => {
    let s = base();
    tuck(s, BOMB_SCARE);
    const [kick, a, b] = hand(s, KICK, STRENGTH, ENERGY);
    s = finish(play(s, kick, [a, b]));
    expect(s.villain.hp).toBe(100 - 7);
    expect(tucked(s)).toHaveLength(1);
  });

  it("Wallcrawl removes 2 threat, then 3 more after discarding a tucked card from a scheme's set", () => {
    let s = base();
    const scheme = side(s, BREAKIN, 6);
    const [rhinoCard] = tuck(s, KEEP_DOWN);
    const [wall, a] = hand(s, WALLCRAWL, GENIUS);
    s = play(s, wall, [a]);
    s = until(s, (v) => offered(v, scheme.id));
    s = choose(s, scheme.id);
    s = finish(choose(s, `${scheme.id}:${rhinoCard.id}`));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(1);
  });

  it("Get the Scoop: any player's identity removes 2 threat, and when defeated Cindy Moon tucks 1 of the top 2 encounter cards", () => {
    let s = base(true);
    const [scoop] = hand(s, SCOOP);
    s = finish(play(s, scoop));
    const p = s.sideSchemes.find((q) => q.code === SCOOP)!;
    expect(p.counters).toBe(4);
    expect(abilityOptions(s, p).map((o) => o.id)).toContain("silk-scoop");
    s = finish(ability(s, p.id, "silk-scoop"));
    expect(s.sideSchemes.find((q) => q.id === p.id)?.counters).toBe(2);
    expect(s.player.exhausted).toBe(true);
    const top = s.encounter.deck.slice(0, 2);
    s = native(s, { type: "thwart", target: p.id, amount: 2 });
    s = until(s, (v) => offered(v, top[1].id));
    s = finish(choose(s, top[1].id));
    expect(tucked(s).map((q) => q.id)).toEqual([top[1].id]);
    expect(s.encounter.deck[0].id).toBe(top[0].id);
  });

  it("Albert Moon tucks the top encounter card or heals 1 per tucked card", () => {
    let s = base(true);
    const albert = put(s, ALBERT);
    const top = s.encounter.deck[0];
    s = finish(ability(s, albert.id, "silk-albert-tuck"));
    expect(tucked(s).map((p) => p.id)).toEqual([top.id]);
    s.player.inPlay.find((p) => p.id === albert.id)!.exhausted = false;
    tuck(s, KEEP_DOWN);
    s.player.hp -= 3;
    const hp = s.player.hp;
    s = finish(ability(s, albert.id, "silk-albert-heal"));
    expect(s.player.hp).toBe(hp + 2);
  });

  it("J. Jonah Jameson puts Get the Scoop into play and removes 2 threat from a side scheme", () => {
    let s = base(true);
    const jjj = put(s, JAMESON);
    s = finish(ability(s, jjj.id, "silk-jjj-scoop"));
    expect(s.sideSchemes.some((p) => p.code === SCOOP)).toBe(true);
    s.player.inPlay.find((p) => p.id === jjj.id)!.exhausted = false;
    const scheme = side(s, BREAKIN, 4);
    s = ability(s, jjj.id, "silk-jjj-threat");
    s = finish(s, (v) => (offered(v, scheme.id) ? scheme.id : undefined));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(2);
  });

  it("Eidetic Memory swaps a revealed card for a tucked one from the same set", () => {
    let s = base();
    const memory = put(s, MEMORY);
    const [shocker] = tuck(s, SHOCKER);
    const keep = makePiece(s, KEEP_DOWN);
    s = native(s, { type: "reveal", piece: keep });
    s = until(s, (v) => offered(v, `silk-memory:${shocker.id}`));
    s = finish(choose(s, `silk-memory:${shocker.id}`));
    expect(s.player.inPlay.find((p) => p.id === memory.id)?.exhausted).toBe(
      true,
    );
    expect(tucked(s).map((p) => p.id)).toEqual([keep.id]);
    expect(s.minions.some((p) => p.id === shocker.id)).toBe(true);
  });

  it("Organic Webbing gives +1 THW and readies Silk, who gains Aerial until the end of the round", () => {
    let s = base();
    const thw = heroStats(s).thwart;
    const webbing = put(s, WEBBING);
    expect(heroStats(s).thwart).toBe(thw + 1);
    tuck(s, KEEP_DOWN);
    s.player.exhausted = true;
    expect(aerial(s)).toBe(false);
    s = finish(ability(s, webbing.id, "silk-webbing"));
    expect(s.player.exhausted).toBe(false);
    expect(tucked(s)).toEqual([]);
    expect(aerial(s)).toBe(true);
  });

  it("Outwit adds 1 THW for each tucked card from the thwarted scheme's set", () => {
    let s = base();
    const outwit = put(s, OUTWIT);
    tuck(s, KEEP_DOWN, BREAKIN, BOMB_SCARE);
    const scheme = side(s, BREAKIN, 6);
    s = command(s, { type: "BASIC", action: "thwart" });
    s = until(s, (v) => offered(v, outwit.id));
    s = choose(s, outwit.id);
    s = finish(s, (v) => (offered(v, scheme.id) ? scheme.id : undefined));
    // THW 1, +2 for the two Rhino cards.
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(3);
  });

  it("Spider Claws adds 1 ATK for each tucked card from the attacked enemy's set, with piercing", () => {
    let s = base();
    const claws = put(s, CLAWS);
    tuck(s, KEEP_DOWN, BREAKIN);
    s.villain.tough = true;
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, claws.id));
    s = choose(s, claws.id);
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp).toBe(100 - 4);
  });

  it("Spider Reflexes adds DEF for the matching tucked cards, then tucks the top card of the encounter discard pile", () => {
    let s = base();
    const reflexes = put(s, REFLEXES);
    tuck(s, KEEP_DOWN, KEEP_DOWN);
    const old = makePiece(s, FALSE_ALARM);
    s.encounter.discard = [old];
    const hp = s.player.hp;
    s = attack(s);
    s = until(s, (v) => offered(v, "hero") || offered(v, reflexes.id));
    if (offered(s, "hero")) s = choose(s, "hero");
    s = until(s, (v) => offered(v, reflexes.id));
    s = finish(choose(s, reflexes.id));
    // Rhino's 2 ATK against DEF 3 + 2.
    expect(s.player.hp).toBe(hp);
    // The attack's boost card was discarded last: it is tucked.
    expect(tucked(s)).toHaveLength(3);
    expect(s.encounter.discard.map((p) => p.id)).toContain(old.id);
  });
});

describe("Silk Sense Overload and Morlun's nemesis set", () => {
  it("Silk Sense Overload stays in play, takes player-card tucks and leaves at 2 or 3", () => {
    let s = base();
    const overload = makePiece(s, OVERLOAD);
    s = finish(native(s, { type: "reveal", piece: overload }));
    const o = s.player.inPlay.find((p) => p.id === overload.id)!;
    expect(o).toBeTruthy();
    const albert = put(s, ALBERT);
    s.player.form = "alter";
    s = finish(ability(s, albert.id, "silk-albert-tuck"));
    expect(tucked(s)).toEqual([]);
    expect(
      s.player.inPlay.find((p) => p.id === overload.id)?.silkTucked,
    ).toHaveLength(1);
    s.player.inPlay.find((p) => p.id === albert.id)!.exhausted = false;
    s = ability(s, albert.id, "silk-albert-tuck");
    s = until(s, (v) => !!yes(v));
    s = finish(choose(s, "yes"));
    expect(s.player.inPlay.some((p) => p.id === overload.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === overload.id)).toBe(true);
    expect(s.encounter.discard).toHaveLength(3);
  });

  it("Morlun gets +1 SCH and +1 ATK per tucked card under each identity; his defeat discards each Hunting without damage", () => {
    let s = base();
    const morlun = minion(s, MORLUN);
    tuck(s, HUNTING, KEEP_DOWN);
    expect(enemyStats(s, morlun)).toEqual({ attack: 3, scheme: 3 });
    const hp = s.player.hp;
    s = native(s, {
      type: "damage",
      target: morlun.id,
      amount: 10,
      source: "hero",
    });
    s = finish(s);
    expect(tucked(s).map((p) => p.code)).toEqual([KEEP_DOWN]);
    expect(s.player.hp).toBe(hp);
  });

  it("The Great Hunt places 1 additional threat per tucked card", () => {
    let s = base();
    tuck(s, KEEP_DOWN, KEEP_DOWN, BREAKIN);
    const hunt = makePiece(s, GREAT_HUNT);
    s = finish(native(s, { type: "reveal", piece: hunt }));
    expect(s.sideSchemes.find((p) => p.id === hunt.id)?.counters).toBe(5);
  });

  it("Hunting the Spider-Bride discards 1 of 4 tucked cards at random, tucks itself and surges", () => {
    let s = base();
    tuck(s, KEEP_DOWN, KEEP_DOWN, BREAKIN, BOMB_SCARE);
    const hunting = makePiece(s, HUNTING);
    const deck = s.encounter.deck.length;
    s = finish(
      native(s, { type: "reveal", piece: hunting }),
      (v) =>
        v.prompt?.options.find((o) => /text|ability/i.test(o.id + o.label))?.id,
    );
    expect(tucked(s)).toHaveLength(4);
    expect(tucked(s).some((p) => p.id === hunting.id)).toBe(true);
    // Surge: another encounter card was revealed.
    expect(s.encounter.deck.length).toBe(deck - 1);
  });
});

describe("The Silk pack's player cards", () => {
  it("Spider-Byte costs 1 less for each Tech card you control", () => {
    const s = base();
    put(s, SHIELD);
    put(s, STUN_GUN);
    const [byte] = hand(s, BYTE);
    expect(playable(s, byte)).toBeTruthy();
    expect(
      (s as GameState).player.inPlay.filter((p) =>
        [SHIELD, STUN_GUN].includes(p.code),
      ),
    ).toHaveLength(2);
  });

  it("Stun Gun stuns a minion for 1 charge and the villain for 2, then is discarded", () => {
    let s = base();
    const gun = put(s, STUN_GUN);
    gun.counters = 2;
    const shocker = minion(s, SHOCKER);
    s = finish(ability(s, gun.id, "silk-stun-minion"));
    expect(s.minions.find((p) => p.id === shocker.id)?.stunned).toBe(true);
    const g = s.player.inPlay.find((p) => p.id === gun.id)!;
    expect(g.counters).toBe(1);
    g.exhausted = false;
    g.counters = 2;
    s = finish(ability(s, gun.id, "silk-stun-villain"));
    expect(s.villain.stunned).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === gun.id)).toBe(false);
  });
});

describe("The Silk pack's player cards, continued", () => {
  it("Spider-Byte costs 1 less for each Tech card you control", () => {
    const s = base();
    const [byte, a] = hand(s, BYTE, GENIUS);
    put(s, SHIELD);
    put(s, STUN_GUN);
    let t = play(s, byte, [a]);
    t = finish(t);
    expect(t.player.inPlay.some((p) => p.id === byte.id)).toBe(true);
    expect(t.player.discard.some((p) => p.id === a.id)).toBe(true);
  });

  it("Scarlet Spider takes the damage another Web-Warrior character would take", () => {
    let s = base();
    const scarlet = put(s, SCARLET);
    const hp = s.player.hp;
    s = native(s, {
      type: "damage",
      target: "hero",
      amount: 3,
      source: "encounter",
    });
    s = until(s, (v) => offered(v, `silk-scarlet:${scarlet.id}`));
    s = finish(choose(s, `silk-scarlet:${scarlet.id}`));
    expect(s.player.hp).toBe(hp);
    expect(s.player.inPlay.find((p) => p.id === scarlet.id)?.damage).toBe(3);
  });

  it("Energy Shield on Silk spends X energy to prevent X damage", () => {
    let s = base();
    const shield = put(s, SHIELD);
    shield.attachedTo = `hero:${s.activePlayerId}`;
    const [energy] = hand(s, ENERGY);
    const hp = s.player.hp;
    s = native(s, {
      type: "damage",
      target: "hero",
      amount: 3,
      source: "encounter",
    });
    s = until(s, (v) => offered(v, shield.id));
    s = choose(s, shield.id);
    s = choose(s, "x2");
    s = finish(pay(s, [energy]));
    expect(s.player.hp).toBe(hp - 1);
  });

  it("Not Today! (a reprint of 38016) gives +2 DEF and removes 2 threat after an undamaged defense", () => {
    let s = base();
    const scheme = side(s, BREAKIN, 4);
    const [today, a] = hand(s, NOT_TODAY, GENIUS);
    s.villain.bonusAtk = 3;
    const hp = s.player.hp;
    s = attack(s);
    s = until(s, (v) => offered(v, "hero") || offered(v, today.id));
    if (offered(s, "hero")) s = choose(s, "hero");
    s = until(s, (v) => offered(v, today.id));
    s = choose(s, today.id);
    s = pay(s, [a]);
    s = finish(s, (v) => (offered(v, scheme.id) ? scheme.id : undefined));
    expect(s.player.hp).toBe(hp);
    expect(s.sideSchemes.find((p) => p.id === scheme.id)?.counters).toBe(2);
  });

  it('"Stop Hitting Yourself" deals damage equal to her DEF after an undamaged defense', () => {
    let s = base();
    const [stop, a, b] = hand(s, STOP, ENERGY, GENIUS);
    s = attack(s);
    s = until(s, (v) => offered(v, "hero") || !!yes(v));
    if (offered(s, "hero")) s = choose(s, "hero");
    s = until(s, (v) => !!yes(v) && /Stop Hitting/.test(v.prompt!.title));
    s = choose(s, "yes");
    s = finish(pay(s, [a]));
    expect(s.villain.hp).toBe(100 - 3);
    expect(s.player.discard.some((p) => p.id === stop.id)).toBe(true);
    void b;
  });

  it("Dr. Sinclair heals damage equal to REC for a mental resource and discards a status card", () => {
    let s = base(true);
    const sinclair = put(s, SINCLAIR);
    const [genius] = hand(s, GENIUS);
    s.player.hp -= 4;
    s.player.confused = true;
    const hp = s.player.hp;
    s = ability(s, sinclair.id, "silk-sinclair");
    s = pay(s, [genius]);
    s = finish(choose(s, "confused"));
    expect(s.player.hp).toBe(hp + 3);
    expect(s.player.confused).toBe(false);
  });

  it("Ready for a Fight changes Cindy Moon to Silk and the scheming villain attacks her instead", () => {
    let s = base(true);
    const ready = put(s, READY);
    const threat = s.scheme.threat;
    s = native(s, {
      type: "enemyScheme",
      id: s.villain.id,
      actorId: s.activePlayerId,
    });
    s = until(s, (v) => offered(v, `silk-fight:${ready.id}`));
    s = finish(choose(s, `silk-fight:${ready.id}`));
    expect(s.player.form).toBe("hero");
    expect(s.scheme.threat).toBe(threat);
    expect(s.player.discard.some((p) => p.id === ready.id)).toBe(true);
  });

  it("Investigative Journalism cancels a scheme and confuses the enemy with Spider-Man (Peter Parker) in play", () => {
    let s = base(true);
    put(s, SPIDER_MAN);
    const [journalism, a] = hand(s, JOURNALISM, GENIUS);
    const threat = s.scheme.threat;
    s = native(s, {
      type: "enemyScheme",
      id: s.villain.id,
      actorId: s.activePlayerId,
    });
    s = until(s, (v) => offered(v, `silk-journalism:${journalism.id}`));
    s = choose(s, `silk-journalism:${journalism.id}`);
    s = finish(pay(s, [a]));
    expect(s.scheme.threat).toBe(threat);
    expect(s.villain.confused).toBe(true);
  });

  it("Investigative Journalism needs both Team-Up characters in play", () => {
    let s = base(true);
    const [journalism] = hand(s, JOURNALISM, GENIUS);
    s = native(s, {
      type: "enemyScheme",
      id: s.villain.id,
      actorId: s.activePlayerId,
    });
    expect(offered(s, `silk-journalism:${journalism.id}`)).toBe(false);
  });

  it("Stun Gun's Uses: placed as it enters play", () => {
    let s = base();
    const [gun, a, b] = hand(s, STUN_GUN, ENERGY, GENIUS);
    s = finish(play(s, gun, [a]));
    expect(s.player.inPlay.find((p) => p.id === gun.id)?.counters).toBe(2);
    void b;
  });

  it("Madame Web looks at the top cards of the encounter deck, discards 1 and orders the rest", () => {
    let s = base();
    put(s, SCARLET);
    const top = [
      makePiece(s, ADVANCE),
      makePiece(s, FALSE_ALARM),
      makePiece(s, BREAKIN),
    ];
    s.encounter.deck = [...top, ...s.encounter.deck];
    const [web, a, b] = hand(s, MADAME_WEB, GENIUS, STRENGTH);
    s = play(s, web, [a, b]);
    s = until(s, (v) => !!yes(v) && /Madame Web/.test(v.prompt!.title));
    s = choose(s, "yes");
    // Silk, Scarlet Spider and Madame Web: 3 Web-Warrior cards.
    s = choose(s, top[0].id);
    s = choose(s, top[2].id);
    s = finish(s);
    expect(s.encounter.discard.map((p) => p.id)).toContain(top[0].id);
    expect(s.encounter.deck.slice(0, 2).map((p) => p.id)).toEqual([
      top[2].id,
      top[1].id,
    ]);
  });

  it("Spider-Woman deals 1 damage to an enemy after a Web-Warrior ally enters play", () => {
    let s = base();
    put(s, SPIDER_WOMAN);
    const [scarlet, a, b] = hand(s, SCARLET, STRENGTH, ENERGY);
    s = play(s, scarlet, [a, b]);
    s = until(s, (v) => !!yes(v) && /Spider-Woman/.test(v.prompt!.title));
    s = choose(s, "yes");
    s = finish(s, (v) => (offered(v, s.villain.id) ? s.villain.id : undefined));
    expect(s.villain.hp).toBe(99);
  });

  it("Spider-Man 2099 returns a Web-Warrior ally in play to its owner's hand after his basic power", () => {
    let s = base();
    const miguel = put(s, SPIDER_2099);
    const scarlet = put(s, SCARLET);
    s = command(s, { type: "ABILITY", id: miguel.id, action: "attack" });
    s = until(s, (v) => !!yes(v) && /2099/.test(v.prompt!.title));
    s = choose(s, "yes");
    s = finish(choose(s, scarlet.id));
    expect(s.player.hand.some((p) => p.id === scarlet.id)).toBe(true);
  });

  it("Quick Quip deals 1 damage to a Web-Warrior character you control and confuses 2 enemies", () => {
    let s = base();
    const scarlet = put(s, SCARLET);
    const shocker = minion(s, SHOCKER);
    const [quip, a, b] = hand(s, QUIP, GENIUS, STRENGTH);
    s = command(s, { type: "PLAY", id: quip.id });
    s = pay(s, [a]);
    s = until(s, (v) => offered(v, `quip:${scarlet.id}`));
    s = choose(s, `quip:${scarlet.id}`);
    s = until(s, (v) => offered(v, s.villain.id));
    s = choose(s, s.villain.id);
    s = finish(choose(s, shocker.id));
    expect(s.player.inPlay.find((p) => p.id === scarlet.id)?.damage).toBe(1);
    expect(s.villain.confused).toBe(true);
    expect(s.minions.find((p) => p.id === shocker.id)?.confused).toBe(true);
    void b;
  });
});

describe("Reprints and Silk Sense Overload's third card", () => {
  it("Silk Sense Overload kept at 2 tucked cards is removed from the game at 3", () => {
    let s = base(true);
    const overload = makePiece(s, OVERLOAD);
    s = finish(native(s, { type: "reveal", piece: overload }));
    const albert = put(s, ALBERT);
    for (let n = 0; n < 3; n++) {
      s.player.inPlay.find((p) => p.id === albert.id)!.exhausted = false;
      s = ability(s, albert.id, "silk-albert-tuck");
      if (n === 1) s = finish(s);
      else if (n === 2) {
        s = until(s, (v) => !!yes(v));
        s = finish(choose(s, "yes"));
      } else s = finish(s);
    }
    expect(s.removed.some((p) => p.id === overload.id)).toBe(true);
    expect(tucked(s)).toEqual([]);
  });

  it("Spider-Man (a reprint of 27049) needs energy, mental and physical and readies another Web-Warrior after he attacks", () => {
    let s = base();
    const [spidey, e, g, st] = hand(s, SPIDER_MAN, ENERGY, GENIUS, STRENGTH);
    s = play(s, spidey, [e, g, st]);
    s = finish(s);
    expect(s.player.inPlay.some((p) => p.id === spidey.id)).toBe(true);
    s.player.exhausted = true;
    s = command(s, { type: "ABILITY", id: spidey.id, action: "attack" });
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => o.id === "hero" || /Silk/.test(o.label))
          ?.id,
    );
    expect(s.player.exhausted).toBe(false);
  });

  it("Across the Spider-Verse (a reprint of 27018) exhausts a Web-Warrior card to put a Web-Warrior ally into play from the discard pile", () => {
    let s = base();
    const [verse, a] = hand(s, SPIDER_VERSE, GENIUS);
    const scarlet = makePiece(s, SCARLET);
    scarlet.ownerId = s.activePlayerId;
    s.player.discard.push(scarlet);
    s = play(s, verse, [a]);
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find(
          (o) =>
            o.id === "hero" ||
            o.id === scarlet.id ||
            /Silk|Scarlet/.test(o.label),
        )?.id,
    );
    expect(s.player.inPlay.some((p) => p.id === scarlet.id)).toBe(true);
  });
});

describe("Silk in a two-player game", () => {
  it("a teammate who reveals Hunting the Spider-Bride tucks it under their identity, and Morlun counts it", () => {
    let s = base(false, true);
    const silkSeat = s.activePlayerId;
    const other = s.players.find((p) => p.id !== silkSeat)!.id;
    const hunting = makePiece(s, HUNTING);
    s = native(s, {
      type: "reveal",
      piece: hunting,
      actorId: other,
    });
    s = finish(
      s,
      (v) =>
        v.prompt?.options.find((o) => /text|ability/i.test(o.id + o.label))?.id,
    );
    expect(tucked(s, other).map((p) => p.id)).toEqual([hunting.id]);
    const morlun = minion(s, MORLUN, silkSeat);
    expect(enemyStats(s, morlun).attack).toBe(2);
  });
});

void [
  NOT_TODAY,
  STOP,
  SINCLAIR,
  READY,
  MADAME_WEB,
  SPIDER_MAN,
  SPIDER_VERSE,
  JOURNALISM,
  SPIDER_2099,
  SPIDER_WOMAN,
  QUIP,
  SCARLET,
  pay,
  labelled,
  SILK,
];
type _P = Piece;
