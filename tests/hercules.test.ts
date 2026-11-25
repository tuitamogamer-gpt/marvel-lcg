import { describe, expect, it } from "vitest";
import raw from "../src/data/catalog-cards.json" with { type: "json" };
import { heroStats, maxHP, pieceHP } from "../src/game/cards.js";
import {
  abilityOptions,
  canPay,
  dispatch,
  makePiece,
  nativeHeroAbilityOptions,
  newGame,
  playable,
} from "../src/game/engine.js";
import { heroStarterCodes } from "../src/game/hero-runtime.js";
import { hasExecutableScript } from "../src/game/script-registry.js";
import { deckErrors } from "../src/game/decks.js";
import { paymentSources } from "../src/game/payment.js";
import { rulesCode } from "../src/game/rules-code.js";
import { seatView } from "../src/game/team.js";
import { herculesGiftCount, herculesHasTrait } from "../src/game/hercules.js";
import {
  command,
  choose,
  finish,
  native,
  hand,
  put,
  minion,
  side,
  until,
} from "./dv-test-helpers.js";
import type { Effect, GameState, Piece } from "../src/game/types.js";

const HERCULES = "59001a";
const HYDRA_LABOR = "59002";
const PATHOS = "59003";
const PROTECT = "59004";
const LION_SKIN = "59005";
const SHIELD = "59006";
const SWORD = "59007";
const CHO = "59008";
const GIFT_OF_BATTLE = "59009";
const SON_OF_ZEUS = "59010";
const WISDOM = "59011";
const OLYMPUS = "59012";
const GAUNTLETS = "59013";
const MACE = "59014";
const HELM = "59015";
const LION = "59016";
const PRINCE = "59017";
const DEATHCRY = "59018";
const NAMORA = "59019";
const THOR = "59020";
const TEAMWORK = "59021";
const BACKUP = "59022";
const RECRUITMENT = "59023";
const AVENGE = "59024";
const GILGAMESH = "59025";
const RIVALRY = "59026";
const STAMINA = "59027";
const EVALUATE = "59028";
const COMPOUND = "59032";
const QUINCARRIER = "59034";
const ATHENA = "59035";
const ARES = "59036";
const LERNEAN = "59037";
const FEUD = "59038";
const AXE = "59039";
const GOD_OF_WAR = "59040";
const ALL_VERSUS_ALL = ["59041", "59042", "59043", "59044", "59045"];
const KEEP_DOWN = "01104";
const SHOCKER = "01103";
const SIDE_SCHEME = "01107";
const GENIUS = "01089";
const STRENGTH = "01090";

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});

function base(alter = false, team = false) {
  let s = newGame({
    heroId: "hercules",
    aspect: "leadership",
    villainId: "rhino",
    module: "bomb_scare",
    seed: 59001,
    pacing: "expert",
    ...(team
      ? {
          heroes: [
            { heroId: "hercules", aspect: "leadership" as const },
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
const accept = (s: GameState, re: RegExp) =>
  choose(
    until(s, (v) => !!yes(v) && titled(v, re)),
    "yes",
  );
const pick = (s: GameState, re: RegExp) => {
  s = until(s, (v) => !!labelled(v, re));
  return choose(s, labelled(s, re)!);
};
const encounter = (s: GameState, code: string) => {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
};
/** Put this labor card on top of the labor deck. */
function laborFirst(s: GameState, code: string) {
  const deck = s.player.laborDeck!;
  const i = deck.findIndex((p) => p.code === code);
  deck.unshift(...deck.splice(i, 1));
}
/** Put this gift card on top of the gift deck. */
function giftFirst(s: GameState, code: string) {
  const deck = s.player.giftDeck!;
  const i = deck.findIndex((p) => p.code === code);
  deck.unshift(...deck.splice(i, 1));
}
/** Put a gift card into play. */
function gift(s: GameState, code: string) {
  const deck = s.player.giftDeck!;
  const [p] = deck.splice(
    deck.findIndex((q) => q.code === code),
    1,
  );
  s.player.inPlay.push(p);
  return p;
}
const labor = (s: GameState, code: string) =>
  s.player.inPlay.find((p) => p.code === code);
const newLabors = (s: GameState) =>
  command(s, { type: "ABILITY", id: "identity", action: "herc-labors" });

describe("Hercules original source contract", () => {
  it("installs the pack's hero, player and encounter faces, his original 40-card starter deck and the labor and gift decks", () => {
    const faces = raw.filter((c) => c.pack_code === "hercules");
    expect(faces).toHaveLength(46);
    for (const c of faces.filter((c) => !ALL_VERSUS_ALL.includes(c.code)))
      expect(hasExecutableScript(c.code), c.code).toBe(true);
    const starter = heroStarterCodes("hercules");
    expect(starter).toHaveLength(40);
    expect(deckErrors("hercules", "leadership", starter)).toEqual([]);
    const s = base();
    expect(s.heroId).toBe("hercules");
    expect(heroStats(s)).toMatchObject({ attack: 3, thwart: 1, defense: 2 });
    expect(maxHP(s)).toBe(14);
    expect(s.player.deck.length + s.player.hand.length).toBe(40);
    // The labor deck and the gift deck: three cards each, facedown.
    expect(s.player.laborDeck!.map((p) => p.code).sort()).toEqual([
      HYDRA_LABOR,
      PATHOS,
      PROTECT,
    ]);
    expect(s.player.giftDeck!.map((p) => p.code).sort()).toEqual([
      LION_SKIN,
      SHIELD,
      SWORD,
    ]);
  });

  it("resolves Teamwork, Call for Backup, Limitless Stamina, Avengers Compound and Quincarrier as their originals", () => {
    expect(rulesCode(TEAMWORK)).toBe("06032");
    expect(rulesCode(BACKUP)).toBe("40018");
    expect(rulesCode(STAMINA)).toBe("31023");
    expect(rulesCode(COMPOUND)).toBe("58034");
    expect(rulesCode(QUINCARRIER)).toBe("08023");
  });
});

describe("New Labors of Hercules and Atonement", () => {
  it("Defeat the Hydra finds the set-aside Lernean Hydra; only Hercules's attacks damage it, and its defeat puts the labor in the victory display for Atonement", () => {
    let s = base(true);
    laborFirst(s, HYDRA_LABOR);
    giftFirst(s, LION_SKIN);
    // New Labors is an alter-ego action, with no labor card in play.
    expect(
      nativeHeroAbilityOptions(s, "identity").some(
        (o) => o.id === "herc-labors",
      ),
    ).toBe(true);
    s = finish(newLabors(s));
    const hydra = s.minions.find((m) => m.code === LERNEAN)!;
    expect(hydra).toBeTruthy();
    const attached = labor(s, HYDRA_LABOR)!;
    expect(attached.attachedTo).toBe(hydra.id);
    expect(pieceHP(s, hydra)).toBe(12);
    expect(herculesHasTrait(s, hydra.id, "Elite")).toBe(true);
    expect(s.player.laborDeck).toHaveLength(2);
    // With a labor card in play, New Labors is not available.
    expect(
      nativeHeroAbilityOptions(s, "identity").some(
        (o) => o.id === "herc-labors",
      ),
    ).toBe(false);
    s = finish(command(s, { type: "FLIP" }));
    expect(s.player.form).toBe("hero");
    // An ally's attack does not damage it.
    const ally = put(s, DEATHCRY);
    s = native(
      s,
      E("damage", {
        target: hydra.id,
        amount: 3,
        source: ally.id,
        attack: true,
      }),
    );
    s = finish(s, (v) => labelled(v, /^Continue|Take/));
    expect(s.minions.find((m) => m.id === hydra.id)!.damage).toBe(0);
    // Hercules's attack defeats it: Defeat the Hydra goes to the victory
    // display and Atonement puts the top gift into play.
    s.player.exhausted = true;
    const handBefore = s.player.hand.length;
    s = native(
      s,
      E("damage", {
        target: hydra.id,
        amount: 12,
        source: "hero",
        attack: true,
      }),
    );
    s = accept(s, /Atonement/);
    s = finish(s, (v) => (titled(v, /Nemean Lion Skin/) ? yes(v) : undefined));
    expect(s.minions.some((m) => m.id === hydra.id)).toBe(false);
    expect(s.victoryDisplay!.map((p) => p.code)).toContain(HYDRA_LABOR);
    expect(labor(s, HYDRA_LABOR)).toBeUndefined();
    expect(s.player.inPlay.some((p) => p.code === LION_SKIN)).toBe(true);
    expect(s.player.hand.length).toBe(handBefore + 4);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.form).toBe("hero");
    expect(maxHP(s)).toBe(16);
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(1);
  });
});

describe("The labor cards", () => {
  it("Embody Pathos reveals a side scheme with 6 additional threat; it gains assault and only Hercules's thwarts remove its threat", () => {
    let s = base(true);
    laborFirst(s, PATHOS);
    giftFirst(s, SHIELD);
    s.encounter.deck.push(encounter(s, SIDE_SCHEME));
    s = newLabors(s);
    // Olympic Feud (set aside with the nemesis set) and the side scheme in
    // the encounter deck can both be found.
    expect(s.prompt?.options.length).toBe(2);
    s = finish(pick(s, /encounter deck/));
    const scheme = s.sideSchemes.find((p) => p.code === SIDE_SCHEME)!;
    expect(labor(s, PATHOS)!.attachedTo).toBe(scheme.id);
    const printed = Number(
      raw.find((c) => c.code === SIDE_SCHEME)!.base_threat || 0,
    );
    // Breakin' & Takin' places 1 more threat as it is revealed.
    expect(scheme.counters).toBe(printed + 1 + 6);
    s = finish(command(s, { type: "FLIP" }));
    // An ally's thwart removes no threat from it.
    const ally = put(s, DEATHCRY);
    const before = s.sideSchemes.find((p) => p.id === scheme.id)!.counters;
    s = finish(
      native(
        s,
        E("thwart", {
          target: scheme.id,
          amount: 2,
          source: ally.id,
          action: true,
        }),
      ),
    );
    expect(s.sideSchemes.find((p) => p.id === scheme.id)!.counters).toBe(
      before,
    );
    // Hercules's basic thwart uses his ATK against the assault scheme.
    s = command(s, { type: "BASIC", action: "thwart" });
    s = finish(s, (v) => (offered(v, scheme.id) ? scheme.id : undefined));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)!.counters).toBe(
      before - 3,
    );
    // Its defeat puts Embody Pathos in the victory display.
    s.sideSchemes.find((p) => p.id === scheme.id)!.counters = 3;
    s.player.exhausted = false;
    s = command(s, { type: "BASIC", action: "thwart" });
    s = until(s, (v) => offered(v, scheme.id));
    s = choose(s, scheme.id);
    s = accept(s, /Atonement/);
    s = finish(s, (v) => (titled(v, /Shield of Perseus/) ? yes(v) : undefined));
    expect(s.sideSchemes.some((p) => p.id === scheme.id)).toBe(false);
    expect(s.victoryDisplay!.map((p) => p.code)).toContain(PATHOS);
    expect(s.player.inPlay.some((p) => p.code === SHIELD)).toBe(true);
  });

  it("Protect Humanity puts Amadeus Cho into play; the villain attacks one of Hercules's allies instead, and Hercules defending removes a labor counter", () => {
    let s = base(true);
    laborFirst(s, PROTECT);
    s = finish(newLabors(s));
    const protect = labor(s, PROTECT)!;
    expect(protect.counters).toBe(3);
    const cho = s.player.inPlay.find((p) => p.code === CHO)!;
    expect(cho).toBeTruthy();
    s = finish(command(s, { type: "FLIP" }));
    for (let n = 3; n > 0; n--) {
      s.player.exhausted = false;
      s.player.hp = 14;
      s = native(s, { type: "enemyAttack", id: s.villain.id });
      s = until(s, (v) => titled(v, / attacks/) && offered(v, "hero"));
      s = choose(s, "hero");
      s = finish(s, (v) => (titled(v, /Atonement/) ? yes(v) : undefined));
      // The attack went to Amadeus Cho, whom Hercules defended.
      expect(s.player.inPlay.some((p) => p.id === cho.id)).toBe(true);
      if (n > 1) expect(labor(s, PROTECT)!.counters).toBe(n - 1);
    }
    expect(labor(s, PROTECT)).toBeUndefined();
    expect(s.victoryDisplay!.map((p) => p.code)).toContain(PROTECT);
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(1);
  });

  it("a labor card that finds no target goes to the bottom of the labor deck", () => {
    let s = base(true);
    laborFirst(s, HYDRA_LABOR);
    // The nemesis set is already out and no minion has 6 printed hit points.
    s.flags.nemesis = true;
    s = finish(newLabors(s));
    expect(s.player.laborDeck!.map((p) => p.code).at(-1)).toBe(HYDRA_LABOR);
    expect(s.player.laborDeck).toHaveLength(3);
    expect(labor(s, HYDRA_LABOR)).toBeUndefined();
  });

  it("a labor card leaving play other than into the victory display goes to the bottom of the labor deck", () => {
    let s = base(true);
    laborFirst(s, HYDRA_LABOR);
    s = finish(newLabors(s));
    const hydra = s.minions.find((m) => m.code === LERNEAN)!;
    s = finish(native(s, E("discardPiece", { id: hydra.id })));
    expect(labor(s, HYDRA_LABOR)).toBeUndefined();
    expect(s.player.laborDeck!.map((p) => p.code).at(-1)).toBe(HYDRA_LABOR);
    expect(s.victoryDisplay || []).toEqual([]);
  });

  it("Atonement is a hero-side response, limited once per phase", () => {
    let s = base();
    giftFirst(s, LION_SKIN);
    const a = makePiece(s, HYDRA_LABOR);
    const b = makePiece(s, PATHOS);
    s = native(
      s,
      E("herc:labor-complete", { code: a.code, playerId: s.activePlayerId }),
    );
    s = accept(s, /Atonement/);
    s = finish(s);
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(1);
    s = finish(
      native(
        s,
        E("herc:labor-complete", { code: b.code, playerId: s.activePlayerId }),
      ),
    );
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(1);
  });
});

describe("The gift cards", () => {
  it("Nemean Lion Skin enters play from the gift deck: +2 hit points and steady, and its player may draw 4 cards", () => {
    let s = base();
    giftFirst(s, LION_SKIN);
    const hp = s.player.hp;
    const handBefore = s.player.hand.length;
    s = native(s, E("herc:atonement", { playerId: s.activePlayerId }));
    s = finish(s, (v) => (titled(v, /Nemean Lion Skin/) ? yes(v) : undefined));
    expect(maxHP(s)).toBe(16);
    expect(s.player.hp).toBe(hp + 2);
    expect(s.player.hand.length).toBe(handBefore + 4);
    s = finish(
      native(
        s,
        E("status", { target: "hero", status: "stunned" }),
        E("status", { target: "hero", status: "stunned" }),
      ),
    );
    expect(s.player.stunCards).toBe(2);
  });

  it("Shield of Perseus gives +1 hit point and retaliate 1; Sword of Peleus gives +1 hit point and piercing basic attacks", () => {
    let s = base();
    gift(s, SHIELD);
    gift(s, SWORD);
    expect(maxHP(s)).toBe(16);
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => titled(v, / attacks/) && offered(v, "hero"));
    s = finish(choose(s, "hero"));
    expect(s.villain.hp).toBe(99);
    s.player.exhausted = false;
    s.villain.tough = true;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.tough).toBe(false);
    expect(s.villain.hp).toBe(99 - 3);
  });
});

describe("Hercules's signature cards", () => {
  it("Amadeus Cho takes a minion's attack instead of you, and exhausts to draw a card", () => {
    let s = base();
    const cho = put(s, CHO);
    const shocker = minion(s, SHOCKER);
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: shocker.id });
    s = finish(s, (v) => (offered(v, "take") ? "take" : undefined));
    expect(s.player.hp).toBe(hp);
    expect(
      s.player.inPlay.some((p) => p.id === cho.id) ||
        s.player.discard.some((p) => p.id === cho.id),
    ).toBe(true);
    s = base();
    const cho2 = put(s, CHO);
    const handBefore = s.player.hand.length;
    expect(abilityOptions(s, cho2).some((o) => o.id === "herc-cho")).toBe(true);
    s = finish(
      command(s, { type: "ABILITY", id: cho2.id, action: "herc-cho" }),
    );
    expect(s.player.hand.length).toBe(handBefore + 1);
    expect(s.player.inPlay.find((p) => p.id === cho2.id)!.exhausted).toBe(true);
  });

  it("The Gift of Battle and Wisdom of Athena cost 1 less for each Gift card; they deal 5 damage and remove 4 threat", () => {
    let s = base();
    gift(s, LION_SKIN);
    gift(s, SHIELD);
    const [battle, strength] = hand(s, GIFT_OF_BATTLE, STRENGTH);
    s = command(s, { type: "PLAY", id: battle.id });
    s = command(s, { type: "PAY", ids: [strength.id] });
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.villain.hp).toBe(95);
    s.scheme.threat = 7;
    const [wisdom, genius] = hand(s, WISDOM, GENIUS);
    s = command(s, { type: "PLAY", id: wisdom.id });
    s = command(s, { type: "PAY", ids: [genius.id] });
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(3);
  });

  it("Son of Zeus readies Hercules, an identity-specific upgrade, gives a tough status card and draws with 3 Gift cards", () => {
    let s = base();
    gift(s, LION_SKIN);
    gift(s, SHIELD);
    gift(s, SWORD);
    const gauntlets = put(s, GAUNTLETS);
    gauntlets.exhausted = true;
    s.player.exhausted = true;
    s.player.tough = false;
    const [son, genius] = hand(s, SON_OF_ZEUS, GENIUS);
    const handBefore = s.player.hand.length;
    s = command(s, { type: "PLAY", id: son.id });
    s = finish(command(s, { type: "PAY", ids: [genius.id] }));
    expect(s.player.exhausted).toBe(false);
    expect(s.player.inPlay.find((p) => p.id === gauntlets.id)!.exhausted).toBe(
      false,
    );
    expect(s.player.tough).toBe(true);
    // Son of Zeus and Genius left the hand; 1 card was drawn.
    expect(s.player.hand.length).toBe(handBefore - 2 + 1);
  });

  it("Olympus exhausts for a wild resource for each Gift card you control", () => {
    let s = base();
    const olympus = put(s, OLYMPUS);
    expect(paymentSources(s).some((p) => p.id.startsWith("herc-olympus"))).toBe(
      false,
    );
    gift(s, LION_SKIN);
    gift(s, SWORD);
    const source = paymentSources(s).find(
      (p) => p.id === `herc-olympus:${olympus.id}`,
    )!;
    expect(source.resources).toEqual(["wild", "wild"]);
    s.scheme.threat = 6;
    const [wisdom] = hand(s, WISDOM);
    s = command(s, { type: "PLAY", id: wisdom.id });
    s = command(s, { type: "PAY", ids: [source.id] });
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.scheme.threat).toBe(2);
    expect(s.player.inPlay.find((p) => p.id === olympus.id)!.exhausted).toBe(
      true,
    );
  });

  it("Gauntlets of Hercules give retaliate 1 for each Gift card as Hercules defends", () => {
    let s = base();
    gift(s, LION_SKIN);
    gift(s, SWORD);
    const gauntlets = put(s, GAUNTLETS);
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => titled(v, / attacks/) && offered(v, "hero"));
    s = choose(s, "hero");
    s = pick(s, /^Gauntlets of Hercules/);
    s = finish(s);
    expect(s.villain.hp).toBe(98);
    expect(s.player.inPlay.find((p) => p.id === gauntlets.id)!.exhausted).toBe(
      true,
    );
  });

  it("Golden Mace gives +1 ATK for each Gift card to a basic attack, which gains overkill", () => {
    let s = base();
    gift(s, LION_SKIN);
    gift(s, SHIELD);
    const mace = put(s, MACE);
    const shocker = minion(s, SHOCKER);
    s = command(s, { type: "BASIC", action: "attack" });
    s = pick(s, /^Golden Mace/);
    s = finish(s, (v) => (offered(v, shocker.id) ? shocker.id : undefined));
    // 5 damage to a 3-hit-point minion: 2 excess to the villain.
    expect(s.minions.some((m) => m.id === shocker.id)).toBe(false);
    expect(s.villain.hp).toBe(98);
    expect(s.player.inPlay.find((p) => p.id === mace.id)!.exhausted).toBe(true);
  });

  it("Herc's Helm reduces the villain's attack damage by 1, and as a defense makes Hercules the defender without exhausting him", () => {
    let s = base();
    put(s, HELM);
    s.villain.bonusAtk = 3;
    s.player.tough = false;
    const hp = s.player.hp;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(s, (v) => titled(v, / attacks/) && offered(v, "hero"));
    const atk = s.attack!.base;
    s = choose(s, "hero");
    s = pick(s, /^Herc's Helm/);
    s = finish(s);
    expect(s.player.hp).toBe(hp - Math.max(0, atk - 2 - 1));
    s = base();
    put(s, HELM);
    s.villain.bonusAtk = 3;
    s.player.tough = false;
    s = native(s, { type: "enemyAttack", id: s.villain.id });
    s = until(
      s,
      (v) => titled(v, / attacks/) && !!labelled(v, /Herc's Helm \(defense\)/),
    );
    const atk2 = s.attack!.base;
    s = pick(s, /Herc's Helm \(defense\)/);
    s = finish(s);
    expect(s.player.hp).toBe(hp - (atk2 - 1));
    expect(s.player.exhausted).toBe(false);
  });

  it("Lion of Olympus gives +1 THW, ATK and DEF and is discarded at the end of the round; Prince of Power heals the excess damage of a defeat", () => {
    let s = base();
    const lion = put(s, LION);
    expect(heroStats(s)).toMatchObject({ attack: 4, thwart: 2, defense: 3 });
    expect(s.player.inPlay.filter((p) => p.id === lion.id)).toHaveLength(1);
    const prince = put(s, PRINCE);
    s.player.hp = 8;
    const shocker = minion(s, SHOCKER, s.activePlayerId, 2);
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, shocker.id));
    s = choose(s, shocker.id);
    s = accept(s, /Prince of Power/);
    s = finish(s);
    // 4 damage to a minion with 1 hit point left: 3 excess.
    expect(s.player.hp).toBe(11);
    expect(s.player.inPlay.find((p) => p.id === prince.id)!.exhausted).toBe(
      true,
    );
    // The end of the round discards Lion of Olympus.
    s = finish(command(s, { type: "END_TURN" }), (v) =>
      offered(v, "take") ? "take" : undefined,
    );
    expect(s.player.inPlay.some((p) => p.id === lion.id)).toBe(false);
  });

  it("Appeal to Athena: Hercules controls no Gift cards; an alter-ego action removes it from the game", () => {
    let s = base(true);
    gift(s, LION_SKIN);
    const athena = encounter(s, ATHENA);
    athena.ownerId = s.activePlayerId;
    s.player.inPlay.push(athena);
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(0);
    expect(
      abilityOptions(s, athena).some((o) => o.id === "herc-athena-exhaust"),
    ).toBe(true);
    s = finish(
      command(s, {
        type: "ABILITY",
        id: athena.id,
        action: "herc-athena-exhaust",
      }),
    );
    expect(s.player.inPlay.some((p) => p.id === athena.id)).toBe(false);
    expect(s.removed.some((p) => p.id === athena.id)).toBe(true);
    expect(s.player.exhausted).toBe(true);
    expect(herculesGiftCount(s, s.activePlayerId)).toBe(1);
  });
});

describe("Ares's nemesis set", () => {
  it("Ares has retaliate 1 and, after he schemes, deals his player a facedown encounter card", () => {
    let s = base();
    const ares = minion(s, ARES);
    const hp = s.player.hp;
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, ares.id) ? ares.id : undefined));
    expect(s.player.hp).toBe(hp - 1);
    s = base(true);
    const ares2 = minion(s, ARES);
    const dealt = s.encounter.dealt.length;
    s = finish(native(s, { type: "enemyScheme", id: ares2.id }));
    expect(s.encounter.dealt.length).toBe(dealt + 1);
  });

  it("Lernean Hydra: after a character you control attacks and damages it, spend a physical resource or it heals 2 damage", () => {
    let s = base();
    const hydra = minion(s, LERNEAN);
    s = command(s, { type: "BASIC", action: "attack" });
    s = finish(s, (v) => (offered(v, hydra.id) ? hydra.id : undefined));
    // No resources in hand: it heals 2 of the 3 damage.
    expect(s.minions.find((m) => m.id === hydra.id)!.damage).toBe(1);
    s = base();
    const hydra2 = minion(s, LERNEAN);
    const [strength] = hand(s, STRENGTH);
    s = command(s, { type: "BASIC", action: "attack" });
    s = until(s, (v) => offered(v, hydra2.id));
    s = choose(s, hydra2.id);
    s = until(s, (v) => offered(v, "pay"));
    s = choose(s, "pay");
    s = finish(command(s, { type: "PAY", ids: [strength.id] }));
    expect(s.minions.find((m) => m.id === hydra2.id)!.damage).toBe(3);
    expect(s.player.discard.some((p) => p.id === strength.id)).toBe(true);
  });

  it("Olympic Feud places 1 additional threat for each Olympus card in play", () => {
    let s = base();
    put(s, OLYMPUS);
    const feud = encounter(s, FEUD);
    s = finish(native(s, { type: "reveal", piece: feud }));
    const scheme = s.sideSchemes.find((p) => p.id === feud.id)!;
    // Hercules (Olympus) and Olympus.
    expect(scheme.counters).toBe(2 + 2);
  });

  it("Ares's Axe attaches to Ares, giving +2 ATK, and is discarded after an attack that damages no friendly character", () => {
    let s = base();
    const ares = minion(s, ARES);
    const axe = encounter(s, AXE);
    s = finish(native(s, { type: "reveal", piece: axe }));
    expect(s.attachments.find((p) => p.id === axe.id)!.attachedTo).toBe(
      ares.id,
    );
    s.player.tough = true;
    s = native(s, { type: "enemyAttack", id: ares.id });
    s = finish(s, (v) => (offered(v, "take") ? "take" : undefined));
    expect(s.attachments.some((p) => p.id === axe.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === axe.id)).toBe(true);
  });

  it("God of War: each minion attacks its player, even in alter-ego form; with no minion, a minion is discarded from the encounter deck and revealed", () => {
    let s = base(true);
    const shocker = minion(s, SHOCKER);
    s.player.tough = false;
    const hp = s.player.hp;
    s = finish(
      native(s, { type: "reveal", piece: encounter(s, GOD_OF_WAR) }),
      (v) => (offered(v, "take") ? "take" : undefined),
    );
    expect(s.player.hp).toBe(hp - 2);
    expect(s.minions.some((m) => m.id === shocker.id)).toBe(true);
    s = base(true);
    s.encounter.deck.splice(3, 0, encounter(s, SHOCKER));
    s = finish(native(s, { type: "reveal", piece: encounter(s, GOD_OF_WAR) }));
    expect(s.minions.map((m) => m.code)).toContain(SHOCKER);
  });
});

describe("Hercules's pack: leadership and basic cards", () => {
  it("Deathcry deals your hero 1 damage to take 1 less consequential damage; Namora gets +1 hit point for each other ally", () => {
    let s = base();
    const deathcry = put(s, DEATHCRY);
    const hp = s.player.hp;
    s = command(s, { type: "ABILITY", id: deathcry.id, action: "attack" });
    s = pick(s, /^Deathcry/);
    s = finish(s, (v) => (offered(v, v.villain.id) ? v.villain.id : undefined));
    expect(s.player.hp).toBe(hp - 1);
    expect(s.player.inPlay.find((p) => p.id === deathcry.id)!.damage).toBe(1);
    const namora = put(s, NAMORA);
    expect(pieceHP(s, namora)).toBe(4 + 1);
  });

  it("Thor: after he makes a basic thwart, encounter cards are discarded until a minion, which enters play engaged with you", () => {
    let s = base();
    const thor = put(s, THOR);
    s.encounter.deck.splice(2, 0, encounter(s, SHOCKER));
    s = command(s, { type: "ABILITY", id: thor.id, action: "thwart" });
    s = finish(s, (v) => (offered(v, "main") ? "main" : undefined));
    expect(s.minions.map((m) => m.code)).toContain(SHOCKER);
    expect(s.encounter.discard.length).toBeGreaterThanOrEqual(2);
  });

  it("Recruitment Drive is played in alter-ego form and discards itself so a player's next ally this phase costs 0", () => {
    let s = base();
    const [drive] = hand(s, RECRUITMENT);
    expect(playable(s, drive)).toMatch(/alter-ego form only/);
    s = base(true);
    const recruit = put(s, RECRUITMENT);
    s = finish(
      command(s, { type: "ABILITY", id: recruit.id, action: "herc-recruit" }),
    );
    expect(s.player.discard.some((p) => p.id === recruit.id)).toBe(true);
    const [namora] = hand(s, NAMORA);
    s = command(s, { type: "PLAY", id: namora.id });
    s = finish(s);
    expect(s.player.inPlay.some((p) => p.id === namora.id)).toBe(true);
  });

  it('"Avenge Me!" attaches to an ally (Avenger identity) and draws 2 cards when that ally is defeated', () => {
    let s = base();
    const deathcry = put(s, DEATHCRY);
    const [avenge] = hand(s, AVENGE);
    s = command(s, { type: "PLAY", id: avenge.id });
    s = finish(s, (v) => (offered(v, deathcry.id) ? deathcry.id : undefined));
    expect(s.player.inPlay.find((p) => p.id === avenge.id)!.attachedTo).toBe(
      deathcry.id,
    );
    const handBefore = s.player.hand.length;
    s = native(
      s,
      E("damage", { target: deathcry.id, amount: 9, source: s.villain.id }),
    );
    s = pick(s, /Avenge Me/);
    s = finish(s);
    expect(s.player.hand.length).toBe(handBefore + 2);
    expect(s.player.inPlay.some((p) => p.id === deathcry.id)).toBe(false);
  });

  it("Gilgamesh confuses an identity without the Eternal trait as an additional cost", () => {
    let s = base();
    s.player.confused = false;
    const [gilgamesh, genius, strength] = hand(s, GILGAMESH, GENIUS, STRENGTH);
    expect(playable(s, gilgamesh)).toBeFalsy();
    s = command(s, { type: "PLAY", id: gilgamesh.id });
    s = finish(command(s, { type: "PAY", ids: [genius.id, strength.id] }));
    expect(s.player.inPlay.some((p) => p.id === gilgamesh.id)).toBe(true);
    expect(s.player.confused).toBe(true);
    const [other] = hand(s, GILGAMESH);
    expect(playable(s, other)).toMatch(/Gilgamesh|unique/i);
  });

  it("Ancient Rivalry needs Hercules and Thor in play; it returns an identity-specific upgrade and readies Hercules and Thor", () => {
    let s = base();
    const [rivalry] = hand(s, RIVALRY);
    expect(playable(s, rivalry)).toMatch(/Team-Up/);
    const thor = put(s, THOR);
    thor.exhausted = true;
    s.player.exhausted = true;
    const mace = makePiece(s, MACE);
    s.player.discard.push(mace);
    const [rivalry2, genius] = hand(s, RIVALRY, GENIUS);
    s = command(s, { type: "PLAY", id: rivalry2.id });
    s = finish(command(s, { type: "PAY", ids: [genius.id] }));
    expect(s.player.hand.some((p) => p.id === mace.id)).toBe(true);
    expect(s.player.exhausted).toBe(false);
    expect(s.player.inPlay.find((p) => p.id === thor.id)!.exhausted).toBe(
      false,
    );
  });

  it("Evaluate Threat (Avenger identity): when defeated, each player finds an Avenger or S.H.I.E.L.D. card that costs 2 less this phase", () => {
    let s = base();
    const q = side(s, EVALUATE, 1);
    q.ownerId = s.activePlayerId;
    const thor = s.player.deck.find((p) => p.code === THOR)!;
    s = native(s, { type: "thwart", target: q.id, amount: 1 });
    s = until(s, (v) => titled(v, /Evaluate Threat/) && !!yes(v));
    s = choose(s, "yes");
    s = until(s, (v) => offered(v, thor.id));
    s = finish(choose(s, thor.id));
    expect(s.player.hand.some((p) => p.id === thor.id)).toBe(true);
    // Thor costs 4; 2 less this phase.
    const [genius] = hand(s, GENIUS);
    s.player.hand.push(thor);
    s = command(s, { type: "PLAY", id: thor.id });
    s = finish(command(s, { type: "PAY", ids: [genius.id] }));
    expect(s.player.inPlay.some((p) => p.id === thor.id)).toBe(true);
  });

  it("the reprints play as their originals: Limitless Stamina readies, Quincarrier generates a wild resource", () => {
    let s = base();
    s.player.exhausted = true;
    const [stamina, strength] = hand(s, STAMINA, STRENGTH);
    s = command(s, { type: "PLAY", id: stamina.id });
    s = finish(command(s, { type: "PAY", ids: [strength.id] }));
    expect(s.player.exhausted).toBe(false);
    const quin = put(s, QUINCARRIER);
    expect(paymentSources(s).some((p) => p.id === quin.id)).toBe(true);
  });
});
