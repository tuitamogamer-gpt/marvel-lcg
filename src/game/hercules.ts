/**
 * Hercules, from his hero pack: Hercules with his labor and gift decks, his
 * ten signature cards, Appeal to Athena and Ares's nemesis set, and the
 * pack's player cards: the leadership and basic cards of his starter deck.
 *
 * Rules: the printed card texts, the pack's rules sheet and the Rules
 * Reference (v1.8). Hercules begins the game with a labor deck and a gift
 * deck of three cards each, shuffled and facedown in his play area (rules
 * sheet). "Find" searches every in- and out-of-play area except facedown
 * encounter cards, the victory display and the cards removed from the game,
 * so the set-aside nemesis sets are searched too (rules sheet). Victory X on
 * an attachment adds it to the victory display when the attached card is
 * defeated; on a card with uses, when its last counter is removed (RRG). A
 * labor card that fails to find a target is discarded, and a labor card that
 * leaves play other than into the victory display goes to the bottom of the
 * labor deck (RRG v1.8 FAQ). A defense-labeled ability makes its player's
 * identity the defender (RRG). Teamwork, Call for Backup, Limitless Stamina,
 * Avengers Compound and Quincarrier reprint earlier cards.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { PaymentSource } from "./payment.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const HERCULES_ID = "hercules";
export const HERCULES_HERO = "59001a";
export const HERCULES_ALTER = "59001b";
export const DEFEAT_THE_HYDRA = "59002";
export const EMBODY_PATHOS = "59003";
export const PROTECT_HUMANITY = "59004";
export const NEMEAN_LION_SKIN = "59005";
export const SHIELD_OF_PERSEUS = "59006";
export const SWORD_OF_PELEUS = "59007";
export const AMADEUS_CHO = "59008";
export const GIFT_OF_BATTLE = "59009";
export const SON_OF_ZEUS = "59010";
export const WISDOM_OF_ATHENA = "59011";
export const OLYMPUS = "59012";
export const GAUNTLETS_OF_HERCULES = "59013";
export const GOLDEN_MACE = "59014";
export const HERCS_HELM = "59015";
export const LION_OF_OLYMPUS = "59016";
export const PRINCE_OF_POWER = "59017";
export const DEATHCRY = "59018";
export const NAMORA = "59019";
export const THOR_ALLY = "59020";
export const TEAMWORK = "59021";
export const CALL_FOR_BACKUP = "59022";
export const RECRUITMENT_DRIVE = "59023";
export const AVENGE_ME = "59024";
export const GILGAMESH = "59025";
export const ANCIENT_RIVALRY = "59026";
export const LIMITLESS_STAMINA = "59027";
export const EVALUATE_THREAT = "59028";
export const AVENGERS_COMPOUND = "59032";
export const QUINCARRIER = "59034";
export const APPEAL_TO_ATHENA = "59035";
export const ARES = "59036";
export const LERNEAN_HYDRA = "59037";
export const OLYMPIC_FEUD = "59038";
export const ARES_AXE = "59039";
export const GOD_OF_WAR = "59040";

/** The labor deck and the gift deck: three cards each. */
export const HERCULES_LABORS: readonly string[] = [
  DEFEAT_THE_HYDRA,
  EMBODY_PATHOS,
  PROTECT_HUMANITY,
];
export const HERCULES_GIFTS: readonly string[] = [
  NEMEAN_LION_SKIN,
  SHIELD_OF_PERSEUS,
  SWORD_OF_PELEUS,
];
/** Defeat the Hydra: at least 6 printed hit points, and +6 hit points. */
export const HYDRA_HEALTH = 6;
/** Embody Pathos: 6 additional threat. */
export const PATHOS_THREAT = 6;
/** Protect Humanity: Uses (3 labor counters). */
export const PROTECT_COUNTERS = 3;
/** Each gift card: draw 4 cards after it enters play. */
export const GIFT_DRAW = 4;
/** The Gift of Battle deals 5 damage; Wisdom of Athena removes 4 threat. */
export const GIFT_OF_BATTLE_DAMAGE = 5;
export const WISDOM_THREAT = 4;
/** "Avenge Me!": draw 2 cards. */
export const AVENGE_DRAW = 2;
/** Evaluate Threat: the cards found cost 2 less this phase. */
export const EVALUATE_DISCOUNT = 2;
/** The hit points each gift card gives Hercules. */
const GIFT_HEALTH: Record<string, number> = {
  [NEMEAN_LION_SKIN]: 2,
  [SHIELD_OF_PERSEUS]: 1,
  [SWORD_OF_PELEUS]: 1,
};

/** Reprints registered as their originals' rules codes. */
export const HERCULES_REPRINTS: readonly [string, string][] = [
  [TEAMWORK, "06032"],
  [CALL_FOR_BACKUP, "40018"],
  [LIMITLESS_STAMINA, "31023"],
  [AVENGERS_COMPOUND, "58034"],
  [QUINCARRIER, "08023"],
];
/** The hero's cards: identity, labor and gift decks, signature cards,
 * obligation and nemesis set. */
export const HERCULES_SCRIPT_CODES: readonly string[] = [
  HERCULES_HERO,
  HERCULES_ALTER,
  ...HERCULES_LABORS,
  ...HERCULES_GIFTS,
  AMADEUS_CHO,
  GIFT_OF_BATTLE,
  SON_OF_ZEUS,
  WISDOM_OF_ATHENA,
  OLYMPUS,
  GAUNTLETS_OF_HERCULES,
  GOLDEN_MACE,
  HERCS_HELM,
  LION_OF_OLYMPUS,
  PRINCE_OF_POWER,
  APPEAL_TO_ATHENA,
  ARES,
  LERNEAN_HYDRA,
  OLYMPIC_FEUD,
  ARES_AXE,
  GOD_OF_WAR,
];
/** The pack's player cards. Energy, Genius, Strength and Helicarrier compile
 * as the core set's. */
export const HERCULES_PACK_SCRIPT_CODES: readonly string[] = [
  DEATHCRY,
  NAMORA,
  THOR_ALLY,
  TEAMWORK,
  CALL_FOR_BACKUP,
  RECRUITMENT_DRIVE,
  AVENGE_ME,
  GILGAMESH,
  ANCIENT_RIVALRY,
  LIMITLESS_STAMINA,
  EVALUATE_THREAT,
  AVENGERS_COMPOUND,
  QUINCARRIER,
];
export const HERCULES_ALL_SCRIPT_CODES: readonly string[] = [
  ...HERCULES_SCRIPT_CODES,
  ...HERCULES_PACK_SCRIPT_CODES,
];
/** Encounter cards revealed through the engine's reveal window. */
export const HERCULES_ENCOUNTER_CODES: readonly string[] = [
  APPEAL_TO_ATHENA,
  ARES,
  LERNEAN_HYDRA,
  OLYMPIC_FEUD,
  GOD_OF_WAR,
];
/** The encounter attachment of the nemesis set. */
export const HERCULES_ATTACHMENT_CODES: readonly string[] = [ARES_AXE];
/** The obligation that stays in play in its player's area. */
export const HERCULES_IN_PLAY_OBLIGATIONS: readonly string[] = [
  APPEAL_TO_ATHENA,
];

/** A redirected attack: the ally it goes to instead. */
export interface HerculesRedirect {
  id: string;
  source: "cho" | "protect";
}
/** The end of an enemy attack (the engine's receipt). */
export interface HerculesAttackReceipt {
  token: string;
  attackerId: string;
  /** The player the attack was against. */
  playerId: string;
  damageTaken: number;
  /** The player whose identity defended, if an identity did. */
  heroDefenderId?: string;
  performed: boolean;
}

export interface HerculesPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** A character ("hero", "hero:<id>" or a piece) has this trait now. */
  hasTrait(s: GameState, id: string, trait: string): boolean;
  form(s: GameState, playerId: string): "hero" | "alter";
  /** This player's identity can change to alter-ego form now. */
  canChangeToAlter(s: GameState, playerId: string): boolean;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Resolve the "When Revealed" ability of an encounter card. */
  resolveWhenRevealed(s: GameState, p: Piece, playerId: string): void;
  makePiece(s: GameState, code: string): Piece;
  /** Every player's nemesis set is set aside as physical cards. */
  setAsideNemesisSets(s: GameState): void;
  /** This player card can enter play under the active player's control. */
  canPutIntoPlay(s: GameState, p: Piece): boolean;
  /** Put this player card into play under the active player's control. */
  putIntoPlay(s: GameState, p: Piece): void;
  /** The identity of this player can be given a confused status card. */
  canConfuseIdentity(s: GameState, playerId: string): boolean;
  /** Remove this card in play from the game. */
  removeFromGame(s: GameState, id: string): void;
  /** This player's identity takes damage as a cost; false when it cannot
   * take all of it. */
  takeDamageCost(s: GameState, playerId: string, amount: number): boolean;
  /** A defense-labeled ability makes the active player's identity the
   * defender of the current attack, if it has none. */
  claimDefense(s: GameState): void;
  /** Attach this upgrade in play to a friendly character. */
  attachUpgrade(s: GameState, id: string, target: string): void;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`herc:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
const printedTrait = (p: Piece | string, trait: string) =>
  traitsOf(p).includes(trait);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  extra: Record<string, unknown> = {},
) => E("optional", { title, text, effects, ...extra });
/** The phase key for "this phase". */
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
/** The identity id ("hero:<id>") of a target, or undefined. */
const identityOf = (s: GameState, target: string) =>
  target === "hero"
    ? s.activePlayerId
    : target.startsWith("hero:")
      ? target.slice(5)
      : undefined;
const printedHealth = (p: Piece | string) => Number(card(p).health || 0);
const isLabor = (p: Piece | string) =>
  HERCULES_LABORS.includes(typeof p === "string" ? p : p.code);

/** Take a card out of a zone. */
function takeFrom(zone: Piece[], id: string): Piece | undefined {
  const i = zone.findIndex((q) => q.id === id);
  return i >= 0 ? zone.splice(i, 1)[0] : undefined;
}
/** A fresh copy of a card leaving play. */
function reset(p: Piece): Piece {
  return {
    id: p.id,
    code: p.code,
    ownerId: p.ownerId,
    exhausted: false,
    damage: 0,
    counters: 0,
    tough: false,
    stunned: false,
    confused: false,
  };
}
/** The live cards in play under this player's control. */
function own(s: GameState, playerId: string, code: string): Piece[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay.filter((q) => q.code === code && live(view, q));
}
/** The piece in play under this player's control. */
function ownPiece(
  s: GameState,
  playerId: string,
  id: string,
): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  return seatView(s, playerId).player.inPlay.find((q) => q.id === id);
}
/** The Hercules player, if Hercules is in the game. */
function herculesSeat(s: GameState): string | undefined {
  return playerOrder(s).find((seat) => seat.heroId === HERCULES_ID)?.id;
}
/** This player's identity is Hercules (either form) with live text. */
function isHercules(s: GameState, playerId: string): boolean {
  if (!alive(s, playerId)) return false;
  const view = seatView(s, playerId);
  return view.heroId === HERCULES_ID;
}
/** This player is Hercules in hero form, with his identity's text live. */
function herculesHero(s: GameState, playerId: string): boolean {
  if (!isHercules(s, playerId)) return false;
  const view = seatView(s, playerId);
  return view.player.form === "hero" && !identityTextBlank(view);
}
/** The enemies in play. */
function enemies(s: GameState): Piece[] {
  return [...(s.villain ? [s.villain] : []), ...s.minions];
}
/** The character a damage source belongs to: "hero:<id>" for an identity. */
function sourceIdentity(s: GameState, source: string): string | undefined {
  if (source === "hero") return s.activePlayerId;
  if (source.startsWith("hero:")) return source.slice(5);
  return undefined;
}
/** The allies this player controls. */
function allies(s: GameState, playerId: string): Piece[] {
  if (!alive(s, playerId)) return [];
  return seatView(s, playerId).player.inPlay.filter(
    (q) => card(q).type_code === "ally",
  );
}

// ---------------------------------------------------------------------------
// The labor and gift decks
// ---------------------------------------------------------------------------

/** Setup, before the opening hands: the gift deck and the labor deck are
 * each shuffled and placed facedown in Hercules's play area. */
export function herculesInitialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
  shuffle: (s: GameState, pieces: Piece[]) => Piece[],
): void {
  if (s.heroId !== HERCULES_ID || s.player.laborDeck || s.player.giftDeck)
    return;
  const build = (codes: readonly string[]) =>
    shuffle(
      s,
      codes.map((code) => ({
        ...makePiece(s, code),
        ownerId: s.activePlayerId,
      })),
    );
  s.player.laborDeck = build(HERCULES_LABORS);
  s.player.giftDeck = build(HERCULES_GIFTS);
}
/** The labor deck of this player (facedown, top first). */
export function herculesLaborDeck(s: GameState, playerId: string): Piece[] {
  return alive(s, playerId) ? seatView(s, playerId).player.laborDeck || [] : [];
}
/** The gift deck of this player (facedown, top first). */
export function herculesGiftDeck(s: GameState, playerId: string): Piece[] {
  return alive(s, playerId) ? seatView(s, playerId).player.giftDeck || [] : [];
}
/** The labor cards in play. */
function laborsInPlay(s: GameState): Piece[] {
  return allInPlay(s).filter((q) => isLabor(q));
}
/** The labor card in play attached to this card. */
function laborOn(s: GameState, id: string, code: string): Piece | undefined {
  return allInPlay(s).find(
    (q) => q.code === code && q.attachedTo === id && live(s, q),
  );
}
/** The player who controls a labor card. */
function laborController(s: GameState, p: Piece): string | undefined {
  return controller(s, p.id)?.id || p.ownerId;
}
/** A labor card leaves play other than into the victory display, or fails
 * to find a target: it goes to the bottom of its owner's labor deck. */
function laborToDeck(s: GameState, p: Piece, fallback?: string): boolean {
  const owner =
    s.players.find((seat) => seat.id === p.ownerId && !seat.eliminated)?.id ||
    fallback;
  if (!owner || !alive(s, owner)) return false;
  (seatView(s, owner).player.laborDeck ||= []).push(reset(p));
  return true;
}
/** A labor card goes to the victory display: Atonement may respond. */
function laborToVictory(s: GameState, p: Piece): Effect[] {
  (s.victoryDisplay ||= []).push(reset(p));
  const playerId = p.ownerId || herculesSeat(s) || s.activePlayerId;
  return [X("labor-complete", { code: p.code, playerId, actorId: playerId })];
}
/** Forced Interrupt (Victory 0): when the card a labor card is attached to
 * is defeated, the labor card is added to the victory display. */
export function herculesHostDefeated(s: GameState, host: Piece): Effect[] {
  const out: Effect[] = [];
  for (const p of laborsInPlay(s).filter((q) => q.attachedTo === host.id)) {
    const playerId = laborController(s, p);
    const view = playerId ? seatView(s, playerId) : s;
    if (!takeFrom(view.player.inPlay, p.id)) continue;
    out.push(...laborToVictory(s, p));
  }
  return out;
}
/** A labor card that would leave play otherwise goes to the bottom of the
 * labor deck. Returns true when it did. */
export function herculesKeepsLabor(
  s: GameState,
  ownerId: string,
  p: Piece,
): boolean {
  if (!isLabor(p)) return false;
  return laborToDeck(s, p, ownerId);
}

// ---------------------------------------------------------------------------
// Gift cards
// ---------------------------------------------------------------------------

/** The Gift cards this player controls; with Appeal to Athena, none. */
export function herculesGiftCount(s: GameState, playerId: string): number {
  if (!alive(s, playerId)) return 0;
  const view = seatView(s, playerId);
  if (
    view.player.inPlay.some((q) => q.code === APPEAL_TO_ATHENA && live(view, q))
  )
    return 0;
  return view.player.inPlay.filter((q) => printedTrait(q, "Gift")).length;
}
/** The live gift cards of this player's identity: their bonuses apply to
 * Hercules. */
function gifts(s: GameState, playerId: string, code?: string): Piece[] {
  if (!isHercules(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay
    .filter(
      (q) => HERCULES_GIFTS.includes(q.code) && (!code || q.code === code),
    )
    .filter((q) => live(view, q));
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Lion of Olympus: your hero gets +1 THW, +1 ATK and +1 DEF. */
export function herculesHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero" || !alive(s, s.activePlayerId)) return stats;
  const lions = own(s, s.activePlayerId, LION_OF_OLYMPUS).length;
  return lions
    ? {
        ...stats,
        attack: stats.attack + lions,
        thwart: stats.thwart + lions,
        defense: stats.defense + lions,
      }
    : stats;
}
/** Nemean Lion Skin (+2), Shield of Perseus (+1) and Sword of Peleus (+1):
 * Hercules gets more hit points. */
export function herculesMaxHP(s: GameState): number {
  return gifts(s, s.activePlayerId).reduce(
    (total, q) => total + (GIFT_HEALTH[q.code] || 0),
    0,
  );
}
/** The cards whose hit points change the identity's when they enter play. */
export function herculesRaisesHitPoints(p: Piece): boolean {
  return HERCULES_GIFTS.includes(p.code);
}
/** Nemean Lion Skin: Hercules gains steady. */
export function herculesSteady(s: GameState): boolean {
  return gifts(s, s.activePlayerId, NEMEAN_LION_SKIN).length > 0;
}
/** Shield of Perseus: retaliate 1; Gauntlets of Hercules: retaliate 1 for
 * each Gift card for the attack it was used for. */
export function herculesRetaliate(s: GameState): number {
  const playerId = s.activePlayerId;
  let n = gifts(s, playerId, SHIELD_OF_PERSEUS).length;
  const gauntlets = s.flags.hercGauntlets;
  if (
    s.attack &&
    typeof gauntlets === "string" &&
    gauntlets.startsWith(`${s.attack.id}:${playerId}:`)
  )
    n += Number(gauntlets.split(":").pop() || 0);
  return n;
}
/** Sword of Peleus: Hercules's basic attacks gain piercing. */
export function herculesBasicPiercing(s: GameState): boolean {
  return (
    s.player.form === "hero" &&
    gifts(s, s.activePlayerId, SWORD_OF_PELEUS).length > 0
  );
}
/** Defeat the Hydra: +6 hit points. Namora: +1 hit point for each other ally
 * you control. */
export function herculesHealth(s: GameState, p: Piece): number {
  let n = 0;
  if (
    s.minions.some((m) => m.id === p.id) &&
    laborOn(s, p.id, DEFEAT_THE_HYDRA)
  )
    n += HYDRA_HEALTH;
  if (p.code === NAMORA && live(s, p)) {
    const owner = controller(s, p.id)?.id;
    if (owner) n += allies(s, owner).filter((q) => q.id !== p.id).length;
  }
  return n;
}
/** Defeat the Hydra: the attached minion gains the Elite trait. */
export function herculesHasTrait(
  s: GameState,
  target: string,
  trait: string,
): boolean {
  return (
    trait.replace(/\.$/, "") === "Elite" &&
    s.minions.some((m) => m.id === target) &&
    !!laborOn(s, target, DEFEAT_THE_HYDRA)
  );
}
/** Defeat the Hydra: the attached minion cannot take damage except from
 * Hercules's attacks. */
export function herculesDamageProhibited(
  s: GameState,
  target: string,
  source: string,
  attack: boolean,
): string | undefined {
  if (!s.minions.some((m) => m.id === target)) return undefined;
  const labor = laborOn(s, target, DEFEAT_THE_HYDRA);
  if (!labor) return undefined;
  const identity = sourceIdentity(s, source);
  if (
    attack &&
    identity &&
    isHercules(s, identity) &&
    seatView(s, identity).player.form === "hero"
  )
    return undefined;
  return "Defeat the Hydra: only Hercules's attacks damage this minion.";
}
/** Embody Pathos: threat cannot be removed from the attached scheme except
 * by Hercules's thwarts. */
export function herculesCanRemoveThreat(
  s: GameState,
  target: string,
  source: string | undefined,
  thwarting: boolean,
): boolean {
  if (target === "main" || !laborOn(s, target, EMBODY_PATHOS)) return true;
  const identity = sourceIdentity(s, source || "hero");
  return (
    thwarting &&
    !!identity &&
    isHercules(s, identity) &&
    seatView(s, identity).player.form === "hero"
  );
}
/** Embody Pathos: the attached side scheme gains assault. */
export function herculesSchemeAssault(s: GameState, target: string): boolean {
  return target !== "main" && !!laborOn(s, target, EMBODY_PATHOS);
}
/** Lion of Olympus (Temporary): discarded at the end of the round. */
export function herculesRoundEnded(s: GameState): Effect[] {
  return allInPlay(s)
    .filter((p) => p.code === LION_OF_OLYMPUS && live(s, p))
    .map((p) => E("discardPiece", { id: p.id }));
}
/** The labor card in play, for the interface. */
export function herculesLaborInPlay(s: GameState): Piece | undefined {
  return laborsInPlay(s)[0];
}

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

/** Olympus (Resource): exhaust → a wild resource for each Gift card you
 * control. */
export function herculesResourceSources(s: GameState): PaymentSource[] {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId) || deadpoolTriggeredBlocked(s)) return [];
  const n = herculesGiftCount(s, playerId);
  if (!n) return [];
  return own(s, playerId, OLYMPUS)
    .filter((p) => !p.exhausted)
    .map((p) => ({
      id: `herc-olympus:${p.id}`,
      code: p.code,
      name: "Olympus",
      kind: "ability" as const,
      resources: Array(n).fill("wild"),
      description: `Exhaust · ${plural(n, "wild resource")}, one for each Gift card`,
    }));
}
/** Olympus as its resources are spent. */
export function herculesSpendResource(s: GameState, id: string): boolean {
  const m = /^herc-olympus:(.+)$/.exec(id);
  if (!m) return false;
  const p = ownPiece(s, s.activePlayerId, m[1]);
  if (!p || p.exhausted)
    throw new Error("Olympus must be ready to generate its resources.");
  p.exhausted = true;
  return true;
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Team-Up (Hercules and Thor): a friendly character titled Hercules and
 * one titled Thor are in play (an identity in hero form, or an ally). */
function teamUp(s: GameState, heroName: (s: GameState, id: string) => string) {
  const titles = [
    ...playerOrder(s)
      .filter((seat) => seatView(s, seat).player.form === "hero")
      .map((seat) => heroName(s, seat.id)),
    ...allInPlay(s)
      .filter(
        (q) =>
          card(q).type_code === "ally" && card(q).faction_code !== "encounter",
      )
      .map((q) => name(q)),
  ];
  return titles.includes("Hercules") && titles.includes("Thor");
}
/** Printed play restrictions of the pack's cards. */
export function herculesPlayRestriction(
  s: GameState,
  p: Piece,
  ports: Pick<HerculesPorts, "hasTrait" | "canConfuseIdentity" | "heroName">,
): string | undefined {
  switch (p.code) {
    case RECRUITMENT_DRIVE:
      return s.player.form === "alter"
        ? undefined
        : "Recruitment Drive: alter-ego form only.";
    case AVENGE_ME:
      return !ports.hasTrait(s, "hero", "Avenger")
        ? "Play only if your identity has the Avenger trait."
        : herculesAttachmentTargets(s, p)!.length
          ? undefined
          : '"Avenge Me!" attaches to an ally without one.';
    case GILGAMESH:
      return ports.hasTrait(s, "hero", "Eternal") ||
        ports.canConfuseIdentity(s, s.activePlayerId)
        ? undefined
        : "Gilgamesh: confusing your identity is an additional cost.";
    case ANCIENT_RIVALRY:
      return teamUp(s, ports.heroName)
        ? undefined
        : "Team-Up: Hercules and Thor must both be in play.";
    case EVALUATE_THREAT:
      return ports.hasTrait(s, "hero", "Avenger") ||
        ports.hasTrait(s, "hero", "S.H.I.E.L.D.")
        ? undefined
        : "Play only if your identity has the Avenger or S.H.I.E.L.D. trait.";
  }
  return undefined;
}
/** Cost changes: The Gift of Battle and Wisdom of Athena cost 1 less for
 * each Gift card you control; Recruitment Drive's chosen player plays the
 * next ally for 0; Evaluate Threat's cards cost 2 less this phase. */
export function herculesCostModifier(
  s: GameState,
  c: Card,
  physical?: Piece,
): number {
  const playerId = s.activePlayerId;
  let n = 0;
  if (c.code === GIFT_OF_BATTLE || c.code === WISDOM_OF_ATHENA)
    n -= herculesGiftCount(s, playerId);
  if (c.type_code === "ally" && s.flags.hercRecruit === phaseKey(s)) n -= 99;
  if (physical && s.flags[`hercEvaluate:${physical.id}`] === phaseKey(s))
    n -= EVALUATE_DISCOUNT;
  return n;
}
/** A card is played: Recruitment Drive's reduction was for this ally, and
 * Evaluate Threat's for this card. */
export function herculesCardPlayed(s: GameState, p: Piece): Effect[] {
  if (card(p).type_code === "ally" && s.flags.hercRecruit !== undefined)
    delete s.flags.hercRecruit;
  delete s.flags[`hercEvaluate:${p.id}`];
  return [];
}
/** "Avenge Me!" attaches to an ally (Max 1 per ally). Null for any other
 * card. */
export function herculesAttachmentTargets(
  s: GameState,
  p: Piece,
): { id: string; label: string; code?: string }[] | null {
  if (p.code !== AVENGE_ME) return null;
  return allInPlay(s)
    .filter(
      (q) =>
        card(q).type_code === "ally" &&
        !allInPlay(s).some(
          (a) => a.id !== p.id && a.code === AVENGE_ME && a.attachedTo === q.id,
        ),
    )
    .map((q) => ({ id: q.id, label: name(q), code: q.code }));
}
/** Events. */
export function herculesEvent(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case GIFT_OF_BATTLE:
      // Hero Action (attack): deal 5 damage to an enemy.
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: GIFT_OF_BATTLE_DAMAGE, attack: true }),
        }),
      ];
    case WISDOM_OF_ATHENA:
      // Hero Action (thwart): remove 4 threat from a scheme.
      return [
        E("target", {
          group: "scheme",
          title: name(p),
          action: E("thwart", { amount: WISDOM_THREAT, action: true }),
        }),
      ];
    case SON_OF_ZEUS: {
      // Ready Hercules; with Gift cards: an identity-specific upgrade, a
      // tough status card, and a card.
      const n = herculesGiftCount(s, playerId);
      return [
        E("ready", { target: "hero" }),
        ...(n >= 1 ? [X("son-upgrade", { playerId, actorId: playerId })] : []),
        ...(n >= 2 ? [E("status", { target: "hero", status: "tough" })] : []),
        ...(n >= 3 ? [E("draw", { amount: 1 })] : []),
      ];
    }
    case ANCIENT_RIVALRY:
      // An identity-specific upgrade from your discard pile to your hand;
      // ready Hercules and Thor.
      return [X("rivalry", { playerId, actorId: playerId })];
  }
  return null;
}
/** Entry abilities. `played` is true when the card was played from hand
 * rather than put into play. */
export function herculesEntered(
  s: GameState,
  p: Piece,
  played = false,
): Effect[] {
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  // Gilgamesh: as an additional cost, an identity without the Eternal
  // trait is confused.
  if (p.code === GILGAMESH && played)
    return [X("gilgamesh", { playerId, actorId: playerId })];
  // "Avenge Me!": attach to an ally as it enters play.
  if (p.code === AVENGE_ME && !p.attachedTo)
    return [X("avenge-attach", { id: p.id, playerId, actorId: playerId })];
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  // Each gift card (Response): after it enters play, draw 4 cards.
  if (HERCULES_GIFTS.includes(p.code))
    return [
      optional(
        name(p),
        `Draw ${GIFT_DRAW} cards?`,
        [E("draw", { amount: GIFT_DRAW, actorId: playerId })],
        { actorId: playerId, mandatory: false },
      ),
    ];
  return [];
}

// ---------------------------------------------------------------------------
// Abilities
// ---------------------------------------------------------------------------

/** Action abilities: New Labors of Hercules, Amadeus Cho, Recruitment Drive
 * and Appeal to Athena. */
export function herculesAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<HerculesPorts, "canPay" | "heroName">,
): Option[] {
  const playerId = s.activePlayerId;
  if (id === "identity" || id === "hero") {
    // New Labors of Hercules (alter-ego Action): with no labor card in play,
    // reveal the top card of the labor deck.
    if (
      s.heroId !== HERCULES_ID ||
      s.player.form !== "alter" ||
      identityTextBlank(s) ||
      laborsInPlay(s).length ||
      !(s.player.laborDeck || []).length
    )
      return [];
    return [
      O(
        "herc-labors",
        "New Labors of Hercules · reveal the top card of the labor deck",
        [X("new-labor", { playerId, actorId: playerId })],
        HERCULES_ALTER,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  if (p.code === APPEAL_TO_ATHENA) {
    // Alter-Ego Action: exhaust Hercules or spend 2 mental resources →
    // remove this obligation from the game.
    if (s.player.form !== "alter") return [];
    const out: Option[] = [];
    if (!s.player.exhausted)
      out.push(
        O(
          "herc-athena-exhaust",
          `Appeal to Athena · exhaust ${ports.heroName(s, playerId)}: remove it from the game`,
          [E("exhaust", { id: "hero" }), X("remove", { id: p.id, playerId })],
          p.code,
        ),
      );
    if (ports.canPay(s, 2, ["mental", "mental"]))
      out.push(
        O(
          "herc-athena-pay",
          "Appeal to Athena · spend 2 mental resources: remove it from the game",
          [X("athena-pay", { id: p.id, playerId })],
          p.code,
        ),
      );
    return out;
  }
  if (deadpoolTriggeredBlocked(s)) return [];
  if (p.code === AMADEUS_CHO && !p.exhausted)
    return [
      O(
        "herc-cho",
        "Amadeus Cho · exhaust: draw 1 card",
        [E("exhaust", { id: p.id }), E("draw", { amount: 1 })],
        p.code,
      ),
    ];
  if (p.code === RECRUITMENT_DRIVE)
    return [
      O(
        "herc-recruit",
        "Recruitment Drive · discard it: a player's next ally this phase costs 0",
        [X("recruit", { id: p.id, playerId })],
        p.code,
      ),
    ];
  return [];
}

// ---------------------------------------------------------------------------
// Windows
// ---------------------------------------------------------------------------

/** Amadeus Cho (Forced Interrupt): a minion attacking you attacks him
 * instead. Protect Humanity (Forced Interrupt): the villain attacking
 * Hercules attacks one of his allies instead. */
export function herculesAttackRedirect(
  s: GameState,
  enemyId: string,
  playerId: string,
): HerculesRedirect[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (s.minions.some((m) => m.id === enemyId)) {
    const cho = view.player.inPlay.find(
      (q) => q.code === AMADEUS_CHO && live(view, q),
    );
    return cho ? [{ id: cho.id, source: "cho" }] : [];
  }
  if (
    enemyId === s.villain?.id &&
    view.heroId === HERCULES_ID &&
    view.player.form === "hero" &&
    view.player.inPlay.some((q) => q.code === PROTECT_HUMANITY && live(view, q))
  )
    return allies(s, playerId).map((q) => ({ id: q.id, source: "protect" }));
  return [];
}
/** The attack goes to the redirected ally: remember Protect Humanity's. */
export function herculesRedirected(
  s: GameState,
  redirect: HerculesRedirect,
  playerId: string,
  enemyId: string,
  ports: Pick<HerculesPorts, "log">,
): void {
  const ally = allInPlay(s).find((q) => q.id === redirect.id);
  if (redirect.source === "protect") {
    s.flags.hercProtect = `${playerId}|${enemyId}`;
    ports.log(
      s,
      `Protect Humanity: the villain attacks ${ally ? name(ally) : "an ally"} instead.`,
      "info",
    );
  } else ports.log(s, "Amadeus Cho takes the minion's attack instead.");
}
/** After an enemy attack (Forced Responses): Protect Humanity loses a labor
 * counter if Hercules defended, and Ares's Axe is discarded if no friendly
 * character took damage. */
export function herculesAfterEnemyAttack(
  s: GameState,
  receipt: HerculesAttackReceipt,
): MutagenForcedResponse[] {
  const out: MutagenForcedResponse[] = [];
  const protect = s.flags.hercProtect;
  if (protect !== undefined) {
    delete s.flags.hercProtect;
    const ph = herculesSeat(s);
    if (
      ph &&
      receipt.heroDefenderId === ph &&
      String(protect) === `${ph}|${receipt.attackerId}` &&
      seatView(s, ph).player.inPlay.some((q) => q.code === PROTECT_HUMANITY)
    )
      out.push({
        id: `${receipt.token}:protect-humanity`,
        title: "Protect Humanity",
        effects: [X("protect-counter", { playerId: ph, actorId: ph })],
      });
  }
  const axe = s.attachments.find(
    (q) => q.code === ARES_AXE && q.attachedTo === receipt.attackerId,
  );
  if (axe && live(s, axe) && receipt.performed && receipt.damageTaken <= 0)
    out.push({
      id: `${receipt.token}:ares-axe`,
      sourceId: axe.id,
      title: "Ares's Axe",
      effects: [X("axe-discard", { id: axe.id })],
    });
  return out;
}
/** Golden Mace (Hero Interrupt): when Hercules makes a basic attack. */
export function herculesBasicAttackOptions(
  s: GameState,
  packet: Effect,
): Option[] {
  const playerId = s.activePlayerId;
  if (!herculesHero(s, playerId) || deadpoolTriggeredBlocked(s)) return [];
  const n = herculesGiftCount(s, playerId);
  return own(s, playerId, GOLDEN_MACE)
    .filter((q) => !q.exhausted)
    .map((q) =>
      O(
        `herc-mace:${q.id}`,
        `Golden Mace · exhaust: +${n} ATK for this attack, which gains overkill`,
        [X("mace", { id: q.id, packet, bonus: n })],
        q.code,
      ),
    );
}
/** Gauntlets of Hercules (as Hercules defends) and Herc's Helm (as the
 * villain attacks). */
export function herculesDefenseOptions(s: GameState, packet: Effect): Option[] {
  const playerId = s.activePlayerId;
  if (!s.attack || !herculesHero(s, playerId) || deadpoolTriggeredBlocked(s))
    return [];
  const used = (packet.hercUsed as string[] | undefined) || [];
  const next = (id: string) => ({ ...packet, hercUsed: [...used, id] });
  const out: Option[] = [];
  const n = herculesGiftCount(s, playerId);
  for (const q of own(s, playerId, GAUNTLETS_OF_HERCULES))
    if (!q.exhausted && !used.includes(q.id))
      out.push(
        O(
          `herc-gauntlets:${q.id}`,
          `Gauntlets of Hercules · exhaust: retaliate ${n} for this attack`,
          [
            X("gauntlets", {
              id: q.id,
              playerId,
              bonus: n,
              packet: next(q.id),
            }),
          ],
          q.code,
        ),
      );
  if (s.attack.attacker === s.villain?.id)
    for (const q of own(s, playerId, HERCS_HELM))
      if (!q.exhausted && !used.includes(q.id))
        out.push(
          O(
            `herc-helm:${q.id}`,
            "Herc's Helm · exhaust: reduce the damage of this attack by 1",
            [X("helm", { id: q.id, playerId, packet: next(q.id) })],
            q.code,
          ),
        );
  return out;
}
/** Herc's Helm as a defense-labeled ability: as the villain attacks, the
 * Hercules player may use it to become the defender. */
export function herculesDefenseChoices(
  s: GameState,
  playerId: string,
): Option[] {
  const a = s.attack;
  if (!a || a.attacker !== s.villain?.id || !herculesHero(s, playerId))
    return [];
  const view = seatView(s, playerId);
  if (deadpoolTriggeredBlocked(view)) return [];
  return own(s, playerId, HERCS_HELM)
    .filter((q) => !q.exhausted)
    .map((q) =>
      O(
        `herc-helm-defense:${q.id}`,
        "Herc's Helm (defense) · exhaust: Hercules defends; this attack deals 1 less damage",
        [
          X("helm", { id: q.id, playerId, claim: true, actorId: playerId }),
          E("boostAttack", { actorId: playerId }),
        ],
        q.code,
      ),
    );
}
/** Deathcry (Hero Interrupt): when she makes a basic attack, deal your hero
 * 1 damage → 1 less consequential damage for this attack. */
export function herculesAllyAttackOptions(
  s: GameState,
  p: Piece,
  packet: Effect,
): Option[] {
  if (
    p.code !== DEATHCRY ||
    !live(s, p) ||
    p.stunned ||
    s.player.form !== "hero" ||
    deadpoolTriggeredBlocked(s) ||
    s.player.hp <= 1
  )
    return [];
  return [
    O(
      `herc-deathcry:${p.id}`,
      "Deathcry · deal your hero 1 damage: she takes 1 less consequential damage",
      [X("deathcry", { id: p.id, playerId: s.activePlayerId, packet })],
      p.code,
    ),
  ];
}
/** Thor (Forced Response): after he makes a basic thwart, discard encounter
 * cards until a minion; it enters play engaged with you. */
export function herculesAllyThwarted(s: GameState, p: Piece): Effect[] {
  if (p.code !== THOR_ALLY || !live(s, p)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  return [X("thor", { playerId, actorId: playerId })];
}
/** Prince of Power (Hero Response): after Hercules attacks and defeats an
 * enemy, heal 1 damage for each point of excess damage. */
export function herculesAfterHeroAttack(
  s: GameState,
  defeated: boolean,
  excess: number,
): Effect[] {
  const playerId = s.activePlayerId;
  if (!defeated || excess <= 0 || !herculesHero(s, playerId)) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  return own(s, playerId, PRINCE_OF_POWER)
    .filter((q) => !q.exhausted)
    .slice(0, 1)
    .map((q) =>
      optional(
        "Prince of Power",
        `Exhaust Prince of Power to heal ${plural(excess, "damage")} from Hercules?`,
        [
          E("exhaust", { id: q.id }),
          E("heal", { target: "hero", amount: excess }),
        ],
        { actorId: playerId, mandatory: false },
      ),
    );
}
/** "Avenge Me!" (Interrupt): when the attached ally is defeated, draw 2
 * cards. `after` continues the defeat. */
export function herculesAllyDefeatOptions(
  s: GameState,
  m: Piece,
  after: Effect[],
): Option[] {
  const out: Option[] = [];
  for (const q of allInPlay(s))
    if (q.code === AVENGE_ME && q.attachedTo === m.id && live(s, q)) {
      const playerId = controller(s, q.id)?.id || s.activePlayerId;
      if (deadpoolTriggeredBlocked(seatView(s, playerId))) continue;
      out.push(
        O(
          `herc-avenge:${q.id}`,
          `"Avenge Me!" · draw ${AVENGE_DRAW} cards`,
          [E("draw", { amount: AVENGE_DRAW, actorId: playerId }), ...after],
          q.code,
        ),
      );
    }
  return out;
}
/** Lernean Hydra (Forced Response): after a character you control attacks
 * and damages it, spend a physical resource or it heals 2 damage. */
export function herculesMinionDamaged(
  s: GameState,
  m: Piece,
  playerId: string | undefined,
): Effect[] {
  if (m.code !== LERNEAN_HYDRA || !live(s, m) || !playerId) return [];
  return [X("hydra-heal", { id: m.id, playerId, actorId: playerId })];
}
/** Ares (Forced Response): after he schemes, deal yourself a facedown
 * encounter card. */
export function herculesAfterScheme(s: GameState, enemyId: string): Effect[] {
  const p = s.minions.find((m) => m.id === enemyId);
  if (!p || p.code !== ARES || !live(s, p)) return [];
  return [X("ares-deal", { playerId: s.activePlayerId })];
}
/** Evaluate Threat (When Defeated): each player may search their deck and
 * discard pile for an Avenger or S.H.I.E.L.D. card. */
export function herculesSideReward(s: GameState, p: Piece): Effect[] {
  if (p.code !== EVALUATE_THREAT) return [];
  return playerOrder(s).map((seat) =>
    optional(
      name(p),
      "Search your deck and discard pile for an Avenger or S.H.I.E.L.D. card?",
      [X("evaluate", { playerId: seat.id, actorId: seat.id })],
      { actorId: seat.id },
    ),
  );
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Olympic Feud and God of War; Ares's Axe attaches. */
export function herculesEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code === ARES_AXE)
    return s.resolving.some((q) => q.id === p.id)
      ? [X("axe-attach", { piece: p })]
      : [];
  if (p.code !== OLYMPIC_FEUD && p.code !== GOD_OF_WAR) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  return p.code === OLYMPIC_FEUD
    ? [X("feud", { id: p.id, playerId })]
    : [X("god-of-war", { playerId, actorId: playerId })];
}
/** Olympus cards in play: identities and cards with the Olympus trait. */
function olympusInPlay(
  s: GameState,
  hasTrait: (s: GameState, id: string, trait: string) => boolean,
): number {
  const identities = playerOrder(s).filter((seat) =>
    hasTrait(s, `hero:${seat.id}`, "Olympus"),
  ).length;
  const cards = [
    ...(s.villain ? [s.villain] : []),
    ...s.minions,
    ...s.sideSchemes,
    ...s.attachments,
    ...allInPlay(s),
  ].filter((q) => hasTrait(s, q.id, "Olympus") || printedTrait(q, "Olympus"));
  return identities + new Set(cards.map((q) => q.id)).size;
}

// ---------------------------------------------------------------------------
// Finding cards
// ---------------------------------------------------------------------------

/** A card found by a labor: in play, in the encounter deck or discard pile,
 * or set aside (each player's nemesis set is set aside). */
interface Found {
  p: Piece;
  zone: "play" | "deck" | "discard" | "aside";
  seatId?: string;
}
function outOfPlay(s: GameState, test: (p: Piece) => boolean): Found[] {
  const out: Found[] = [];
  for (const p of s.encounter.deck) if (test(p)) out.push({ p, zone: "deck" });
  for (const p of s.encounter.discard)
    if (test(p)) out.push({ p, zone: "discard" });
  for (const seat of playerOrder(s))
    for (const p of seatView(s, seat).player.setAside || [])
      if (test(p)) out.push({ p, zone: "aside", seatId: seat.id });
  return out;
}
/** Defeat the Hydra: a non-Elite minion with at least 6 printed hit
 * points. */
function hydraTargets(
  s: GameState,
  hasTrait: (s: GameState, id: string, trait: string) => boolean,
): Found[] {
  const big = (p: Piece) =>
    card(p).type_code === "minion" && printedHealth(p) >= HYDRA_HEALTH;
  return [
    ...s.minions
      .filter((m) => big(m) && !hasTrait(s, m.id, "Elite"))
      .map((p) => ({ p, zone: "play" as const })),
    ...outOfPlay(s, (p) => big(p) && !printedTrait(p, "Elite")),
  ];
}
/** Embody Pathos: an encounter side scheme that is not in play. */
function pathosTargets(s: GameState): Found[] {
  return outOfPlay(
    s,
    (p) =>
      card(p).type_code === "side_scheme" &&
      card(p).faction_code === "encounter",
  );
}
const zoneLabel = (f: Found) =>
  f.zone === "play"
    ? "in play"
    : f.zone === "deck"
      ? "encounter deck"
      : f.zone === "discard"
        ? "encounter discard pile"
        : "set aside";
/** The choices for found cards: identical out-of-play copies in the same
 * zone are one choice. */
function foundOptions(found: Found[], effect: (f: Found) => Effect): Option[] {
  const seen = new Set<string>();
  const out: Option[] = [];
  for (const f of found) {
    const key = f.zone === "play" ? f.p.id : `${f.zone}:${f.p.code}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(
      O(f.p.id, `${name(f.p)} · ${zoneLabel(f)}`, [effect(f)], f.p.code),
    );
  }
  return out;
}
/** Take a found card out of its out-of-play zone (encounter zones are
 * emptied by the reveal itself). */
function takeFound(s: GameState, id: string): Found | undefined {
  for (const seat of playerOrder(s)) {
    const zone = seatView(s, seat).player.setAside || [];
    const p = takeFrom(zone, id);
    if (p) return { p, zone: "aside", seatId: seat.id };
  }
  const deck = s.encounter.deck.find((q) => q.id === id);
  if (deck) return { p: deck, zone: "deck" };
  const discard = s.encounter.discard.find((q) => q.id === id);
  if (discard) return { p: discard, zone: "discard" };
  return undefined;
}
/** A labor card fails to find a target: it is discarded, so it goes to the
 * bottom of the labor deck. */
function laborFails(
  s: GameState,
  laborId: string,
  playerId: string,
  ports: Pick<HerculesPorts, "log">,
): void {
  const deck = herculesLaborDeck(s, playerId);
  const p = takeFrom(deck, laborId);
  if (!p) return;
  laborToDeck(s, p, playerId);
  ports.log(
    s,
    `${name(p)} finds no target: it goes to the bottom of the labor deck.`,
  );
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

export function resolveHerculesEffect(
  s: GameState,
  e: Effect,
  ports: HerculesPorts,
): boolean {
  if (!e.type.startsWith("herc:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "herc:redirected":
      herculesRedirected(
        s,
        e.redirect as HerculesRedirect,
        playerId,
        String(e.enemyId),
        ports,
      );
      break;
    case "herc:avenge-attach": {
      // "Avenge Me!": attach to an ally (Max 1 per ally).
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      const targets = herculesAttachmentTargets(s, p) || [];
      if (!targets.length) {
        ports.discardPiece(s, p.id);
        ports.log(
          s,
          '"Avenge Me!" has no ally to attach to, so it is discarded.',
        );
        break;
      }
      if (targets.length === 1) {
        ports.attachUpgrade(s, p.id, targets[0].id);
        break;
      }
      ports.choose(
        s,
        name(p),
        "Choose the ally to attach it to.",
        targets.map((t) =>
          O(
            t.id,
            t.label,
            [X("avenge-attach-to", { id: p.id, target: t.id, playerId })],
            t.code,
          ),
        ),
      );
      break;
    }
    case "herc:avenge-attach-to": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      if (
        (herculesAttachmentTargets(s, p) || []).some((t) => t.id === e.target)
      )
        ports.attachUpgrade(s, p.id, String(e.target));
      break;
    }
    case "herc:new-labor": {
      // New Labors of Hercules: reveal the top card of the labor deck.
      if (!isHercules(s, playerId) || laborsInPlay(s).length) break;
      const view = seatView(s, playerId);
      const top = (view.player.laborDeck || [])[0];
      if (!top) break;
      ports.log(s, `New Labors of Hercules: ${name(top)}.`, "info");
      const args = { laborId: top.id, playerId, actorId: playerId };
      if (top.code === DEFEAT_THE_HYDRA) ports.queue(s, X("hydra-find", args));
      else if (top.code === EMBODY_PATHOS)
        ports.queue(s, X("pathos-find", args));
      else if (top.code === PROTECT_HUMANITY) {
        takeFrom(view.player.laborDeck!, top.id);
        view.player.inPlay.push({ ...reset(top), counters: PROTECT_COUNTERS });
        ports.queue(s, X("protect-find", { playerId, actorId: playerId }));
      }
      break;
    }
    case "herc:hydra-find": {
      // Find a non-Elite minion with at least 6 printed hit points.
      ports.setAsideNemesisSets(s);
      const found = hydraTargets(s, ports.hasTrait);
      if (!found.length) {
        laborFails(s, String(e.laborId), playerId, ports);
        break;
      }
      ports.revealHidden(s);
      const options = foundOptions(found, (f) =>
        X("hydra-found", {
          laborId: e.laborId,
          minionId: f.p.id,
          playerId,
          actorId: playerId,
        }),
      );
      if (options.length === 1) ports.queue(s, ...options[0].effects);
      else
        ports.choose(
          s,
          "Defeat the Hydra",
          "Find a non-Elite minion with at least 6 printed hit points.",
          options,
        );
      break;
    }
    case "herc:hydra-found": {
      // Reveal it, heal all damage from it and attach this card to it.
      const attach = X("hydra-attach", {
        laborId: e.laborId,
        minionId: e.minionId,
        playerId,
        actorId: playerId,
      });
      const inPlay = s.minions.find((m) => m.id === e.minionId);
      if (inPlay) {
        // A minion found in play engages you, and its When Revealed
        // ability resolves (RRG, Find).
        ports.queue(s, attach);
        if (s.playerCount > 1) inPlay.engagedWith = playerId;
        if (/When Revealed/i.test(card(inPlay).text || ""))
          ports.resolveWhenRevealed(s, inPlay, playerId);
        break;
      }
      const found = takeFound(s, String(e.minionId));
      if (!found) {
        laborFails(s, String(e.laborId), playerId, ports);
        break;
      }
      ports.queue(s, attach);
      ports.reveal(s, found.p, playerId);
      if (found.zone === "deck") ports.shuffleEncounter(s);
      break;
    }
    case "herc:hydra-attach": {
      const view = seatView(s, playerId);
      const labor = takeFrom(view.player.laborDeck || [], String(e.laborId));
      if (!labor) break;
      const m = s.minions.find((q) => q.id === e.minionId);
      if (!m) {
        laborToDeck(s, labor, playerId);
        ports.log(s, "Defeat the Hydra goes to the bottom of the labor deck.");
        break;
      }
      m.damage = 0;
      view.player.inPlay.push({ ...reset(labor), attachedTo: m.id });
      ports.log(
        s,
        `Defeat the Hydra attaches to ${name(m)}: it gets +6 hit points, gains Elite, and only Hercules's attacks damage it.`,
        "info",
      );
      break;
    }
    case "herc:pathos-find": {
      // Find an encounter side scheme that is not in play.
      ports.setAsideNemesisSets(s);
      const found = pathosTargets(s);
      if (!found.length) {
        laborFails(s, String(e.laborId), playerId, ports);
        break;
      }
      ports.revealHidden(s);
      const options = foundOptions(found, (f) =>
        X("pathos-found", {
          laborId: e.laborId,
          schemeId: f.p.id,
          playerId,
          actorId: playerId,
        }),
      );
      if (options.length === 1) ports.queue(s, ...options[0].effects);
      else
        ports.choose(
          s,
          "Embody Pathos",
          "Find an encounter side scheme that is not in play.",
          options,
        );
      break;
    }
    case "herc:pathos-found": {
      // Reveal it, treating each per-hero icon on it as 1, attach this card
      // to it and place 6 additional threat on it.
      const found = takeFound(s, String(e.schemeId));
      if (!found) {
        laborFails(s, String(e.laborId), playerId, ports);
        break;
      }
      ports.queue(
        s,
        X("pathos-attach", {
          laborId: e.laborId,
          schemeId: e.schemeId,
          playerId,
          actorId: playerId,
        }),
      );
      ports.reveal(s, found.p, playerId);
      if (found.zone === "deck") ports.shuffleEncounter(s);
      break;
    }
    case "herc:pathos-attach": {
      const view = seatView(s, playerId);
      const labor = takeFrom(view.player.laborDeck || [], String(e.laborId));
      if (!labor) break;
      const scheme = s.sideSchemes.find((q) => q.id === e.schemeId);
      if (!scheme) {
        laborToDeck(s, labor, playerId);
        ports.log(s, "Embody Pathos goes to the bottom of the labor deck.");
        break;
      }
      const c = card(scheme);
      if (!c.base_threat_fixed && s.playerCount > 1)
        scheme.counters = Math.max(
          0,
          scheme.counters - Number(c.base_threat || 0) * (s.playerCount - 1),
        );
      view.player.inPlay.push({ ...reset(labor), attachedTo: scheme.id });
      ports.log(
        s,
        `Embody Pathos attaches to ${name(scheme)}: it gains assault, and only Hercules's thwarts remove its threat.`,
        "info",
      );
      ports.queue(s, E("threat", { target: scheme.id, amount: PATHOS_THREAT }));
      break;
    }
    case "herc:protect-find": {
      // Find Amadeus Cho and put him into play.
      if (allInPlay(s).some((q) => q.code === AMADEUS_CHO)) {
        ports.log(s, "Protect Humanity: Amadeus Cho is already in play.");
        break;
      }
      let cho: Piece | undefined;
      let fromDeck = false;
      for (const seat of playerOrder(s)) {
        const view = seatView(s, seat);
        for (const zone of [
          view.player.hand,
          view.player.deck,
          view.player.discard,
          view.player.setAside || [],
        ]) {
          const q = zone.find((x) => x.code === AMADEUS_CHO);
          if (!q) continue;
          ports.revealHidden(s);
          cho = takeFrom(zone, q.id);
          fromDeck = zone === view.player.deck;
          if (fromDeck) ports.shuffleDeck(s, seat.id);
          break;
        }
        if (cho) break;
      }
      if (!cho) {
        ports.log(s, "Protect Humanity: Amadeus Cho cannot be found.");
        break;
      }
      cho.ownerId ||= playerId;
      if (!ports.canPutIntoPlay(s, cho)) {
        seatView(s, playerId).player.hand.push(cho);
        ports.log(s, "Amadeus Cho cannot enter play: he goes to your hand.");
        break;
      }
      ports.log(s, "Protect Humanity: Amadeus Cho enters play.", "good");
      ports.putIntoPlay(s, cho);
      break;
    }
    case "herc:labor-complete": {
      // Atonement (Response): after a labor card is added to the victory
      // display (Limit once per phase).
      ports.log(
        s,
        `${name(String(e.code))} is added to the victory display.`,
        "good",
      );
      if (!herculesHero(s, playerId)) break;
      const view = seatView(s, playerId);
      if (view.flags.hercAtonement === phaseKey(s)) break;
      if (deadpoolTriggeredBlocked(view)) break;
      ports.queue(
        s,
        optional(
          "Atonement",
          "Put the top card of the gift deck into play, ready Hercules and you may change to alter-ego form?",
          [X("atonement", { playerId, actorId: playerId })],
          { actorId: playerId, mandatory: false },
        ),
      );
      break;
    }
    case "herc:atonement": {
      if (!herculesHero(s, playerId)) break;
      const view = seatView(s, playerId);
      if (view.flags.hercAtonement === phaseKey(s)) break;
      view.flags.hercAtonement = phaseKey(s);
      const follow: Effect[] = [E("ready", { target: "hero" })];
      if (ports.canChangeToAlter(s, playerId))
        follow.push(
          optional(
            "Atonement",
            "Change to alter-ego form?",
            [E("flip", { counts: false, target: "alter" })],
            { actorId: playerId, mandatory: false },
          ),
        );
      const gift = (view.player.giftDeck || [])[0];
      if (gift && ports.canPutIntoPlay(s, gift)) {
        takeFrom(view.player.giftDeck!, gift.id);
        ports.log(s, `Atonement: ${name(gift)} enters play.`, "good");
        ports.putIntoPlay(s, gift);
      }
      ports.queue(s, ...follow);
      break;
    }
    case "herc:protect-counter": {
      // Protect Humanity: Hercules defended, so a labor counter comes off.
      const view = seatView(s, playerId);
      const p = view.player.inPlay.find((q) => q.code === PROTECT_HUMANITY);
      if (!p) break;
      p.counters = Math.max(0, p.counters - 1);
      ports.log(
        s,
        `Protect Humanity: ${plural(p.counters, "labor counter")} left.`,
        "good",
      );
      if (p.counters > 0) break;
      takeFrom(view.player.inPlay, p.id);
      ports.queue(s, ...laborToVictory(s, p));
      break;
    }
    case "herc:son-upgrade": {
      // Son of Zeus: ready an identity-specific upgrade you control.
      const view = seatView(s, playerId);
      const list = view.player.inPlay.filter(
        (q) =>
          q.exhausted &&
          card(q).type_code === "upgrade" &&
          card(q).set_code === view.heroId,
      );
      if (!list.length) break;
      if (list.length === 1) ports.queue(s, E("ready", { target: list[0].id }));
      else
        ports.choose(
          s,
          "Son of Zeus",
          "Ready an identity-specific upgrade you control.",
          list.map((q) =>
            O(q.id, name(q), [E("ready", { target: q.id })], q.code),
          ),
        );
      break;
    }
    case "herc:rivalry": {
      // Ancient Rivalry: an identity-specific upgrade from your discard pile
      // to your hand; ready Hercules and Thor.
      const view = seatView(s, playerId);
      const readies: Effect[] = [];
      for (const seat of playerOrder(s))
        if (["Hercules", "Thor"].includes(ports.heroName(s, seat.id)))
          readies.push(E("ready", { target: `hero:${seat.id}` }));
      for (const q of allInPlay(s))
        if (
          card(q).type_code === "ally" &&
          ["Hercules", "Thor"].includes(name(q))
        )
          readies.push(E("ready", { target: q.id }));
      ports.queue(s, ...readies);
      const list = view.player.discard.filter(
        (q) =>
          card(q).type_code === "upgrade" && card(q).set_code === view.heroId,
      );
      const take = (q: Piece) =>
        X("rivalry-take", { id: q.id, playerId, actorId: playerId });
      if (list.length === 1) ports.queue(s, take(list[0]));
      else if (list.length > 1)
        ports.choose(
          s,
          "Ancient Rivalry",
          "Add an identity-specific upgrade from your discard pile to your hand.",
          list
            .filter((q, i, a) => a.findIndex((r) => r.code === q.code) === i)
            .map((q) => O(q.id, name(q), [take(q)], q.code)),
        );
      break;
    }
    case "herc:rivalry-take": {
      const view = seatView(s, playerId);
      const q = takeFrom(view.player.discard, String(e.id));
      if (q) {
        view.player.hand.push(q);
        ports.log(
          s,
          `Ancient Rivalry: ${name(q)} returns to your hand.`,
          "good",
        );
      }
      break;
    }
    case "herc:recruit": {
      // Recruitment Drive: discard it and choose a player → their next ally
      // this phase costs 0.
      if (!ownPiece(s, playerId, String(e.id))) break;
      ports.discardPiece(s, String(e.id));
      const seats = playerOrder(s);
      const pick = (seatId: string) =>
        X("recruit-player", { targetId: seatId, playerId, actorId: playerId });
      if (seats.length === 1) ports.queue(s, pick(seats[0].id));
      else
        ports.choose(
          s,
          "Recruitment Drive",
          "Choose the player whose next ally this phase costs 0.",
          seats.map((seat) =>
            O(seat.id, ports.heroName(s, seat.id), [pick(seat.id)]),
          ),
        );
      break;
    }
    case "herc:recruit-player": {
      const target = String(e.targetId);
      if (!alive(s, target)) break;
      seatView(s, target).flags.hercRecruit = phaseKey(s);
      ports.log(
        s,
        `Recruitment Drive: ${ports.heroName(s, target)}'s next ally this phase costs 0.`,
        "good",
      );
      break;
    }
    case "herc:athena-pay":
      ports.pay(
        s,
        2,
        ["mental", "mental"],
        [X("remove", { id: e.id, playerId, actorId: playerId })],
        "Appeal to Athena",
        true,
      );
      break;
    case "herc:remove": {
      if (!ownPiece(s, playerId, String(e.id))) break;
      ports.removeFromGame(s, String(e.id));
      ports.log(s, "Appeal to Athena is removed from the game.", "good");
      break;
    }
    case "herc:gilgamesh":
      // Gilgamesh's additional cost: confuse an identity without Eternal.
      if (!ports.hasTrait(s, "hero", "Eternal"))
        ports.queue(s, E("status", { target: "hero", status: "confused" }));
      break;
    case "herc:mace": {
      // Golden Mace: +1 ATK for each Gift card and overkill.
      const packet = e.packet as Effect;
      const used = (packet.hercUsed as string[] | undefined) || [];
      const q = ownPiece(s, s.activePlayerId, String(e.id));
      if (!q || q.exhausted) {
        ports.queue(s, { ...packet, hercUsed: [...used, String(e.id)] });
        break;
      }
      q.exhausted = true;
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + Number(e.bonus || 0),
        overkill: true,
        hercUsed: [...used, q.id],
      });
      break;
    }
    case "herc:gauntlets": {
      // Gauntlets of Hercules: retaliate 1 for each Gift card, this attack.
      const q = ownPiece(s, playerId, String(e.id));
      if (q && !q.exhausted && s.attack) {
        q.exhausted = true;
        seatView(s, playerId).flags.hercGauntlets =
          `${s.attack.id}:${playerId}:${Number(e.bonus || 0)}`;
        ports.log(
          s,
          `Gauntlets of Hercules: retaliate ${Number(e.bonus || 0)} for this attack.`,
          "good",
        );
      }
      if (e.packet) ports.queue(s, e.packet as Effect);
      break;
    }
    case "herc:helm": {
      // Herc's Helm (defense): this attack deals 1 less damage.
      const q = ownPiece(s, playerId, String(e.id));
      if (q && !q.exhausted && s.attack) {
        q.exhausted = true;
        if (e.claim) ports.claimDefense(s);
        s.attack.prevented = Number(s.attack.prevented || 0) + 1;
        ports.log(s, "Herc's Helm: this attack deals 1 less damage.", "good");
      }
      if (e.packet) ports.queue(s, e.packet as Effect);
      break;
    }
    case "herc:deathcry": {
      // Deathcry: deal your hero 1 damage → 1 less consequential damage.
      const packet = e.packet as Effect;
      const paid = ports.takeDamageCost(s, playerId, 1);
      if (paid) ports.log(s, "Deathcry: your hero takes 1 damage.");
      ports.queue(s, {
        ...packet,
        hercAllyHandled: true,
        ...(paid
          ? {
              hercConsequenceReduction:
                Number(packet.hercConsequenceReduction || 0) + 1,
            }
          : {}),
      });
      break;
    }
    case "herc:thor": {
      // Thor: discard encounter cards until a minion; it enters play
      // engaged with you.
      if (!alive(s, playerId)) break;
      const limit = s.encounter.deck.length + s.encounter.discard.length;
      let minion: Piece | undefined;
      for (let i = 0; i < limit && !minion; i++) {
        const { piece } = ports.discardTop(s);
        if (!piece) break;
        if (card(piece).type_code === "minion") minion = piece;
      }
      if (!minion) {
        ports.log(s, "Thor: no minion is discarded.");
        break;
      }
      ports.log(
        s,
        `Thor: ${name(minion)} enters play engaged with you.`,
        "bad",
      );
      ports.putMinion(s, minion, playerId);
      break;
    }
    case "herc:hydra-heal": {
      // Lernean Hydra: spend a physical resource, or it heals 2 damage.
      const m = s.minions.find((q) => q.id === e.id);
      if (!m || !alive(s, playerId)) break;
      const heal = E("heal", { target: m.id, amount: 2 });
      if (!ports.canPay(s, 1, ["physical"])) {
        if (m.damage > 0) ports.queue(s, heal);
        break;
      }
      ports.choose(s, "Lernean Hydra", "Choose one.", [
        O(
          "pay",
          "Spend a physical resource",
          [X("hydra-pay", { playerId, actorId: playerId })],
          m.code,
        ),
        O("heal", "Lernean Hydra heals 2 damage", [heal], m.code),
      ]);
      break;
    }
    case "herc:hydra-pay":
      ports.pay(s, 1, ["physical"], [], "Lernean Hydra", false);
      break;
    case "herc:ares-deal":
      // Ares: deal yourself a facedown encounter card.
      if (alive(s, playerId)) ports.dealEncounter(s, playerId);
      break;
    case "herc:evaluate": {
      // Evaluate Threat: an Avenger or S.H.I.E.L.D. card from your deck or
      // discard pile to your hand; it costs 2 less this phase.
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      ports.revealHidden(s);
      const fits = (q: Piece) =>
        printedTrait(q, "Avenger") || printedTrait(q, "S.H.I.E.L.D.");
      const list = [
        ...view.player.deck.filter(fits),
        ...view.player.discard.filter(fits),
      ];
      const take = (q: Piece) =>
        X("evaluate-take", { id: q.id, playerId, actorId: playerId });
      if (!list.length) {
        ports.shuffleDeck(s, playerId);
        ports.log(s, "Evaluate Threat finds no Avenger or S.H.I.E.L.D. card.");
        break;
      }
      ports.choose(
        s,
        "Evaluate Threat",
        "Add an Avenger or S.H.I.E.L.D. card to your hand.",
        list
          .filter((q, i, a) => a.findIndex((r) => r.code === q.code) === i)
          .map((q) => O(q.id, name(q), [take(q)], q.code)),
      );
      break;
    }
    case "herc:evaluate-take": {
      const view = seatView(s, playerId);
      const q =
        takeFrom(view.player.deck, String(e.id)) ||
        takeFrom(view.player.discard, String(e.id));
      ports.shuffleDeck(s, playerId);
      if (!q) break;
      view.player.hand.push(q);
      view.flags[`hercEvaluate:${q.id}`] = phaseKey(s);
      ports.log(
        s,
        `Evaluate Threat: ${name(q)} costs 2 less this phase.`,
        "good",
      );
      break;
    }
    case "herc:axe-attach": {
      // Ares's Axe: attach to Ares, otherwise to the villain.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const ares = s.minions.find((m) => m.code === ARES);
      const target = ares?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      ports.log(
        s,
        `Ares's Axe attaches to ${ares ? name(ares) : name(s.villain)}.`,
        "bad",
      );
      break;
    }
    case "herc:axe-discard":
      if (s.attachments.some((q) => q.id === e.id)) {
        ports.discardPiece(s, String(e.id));
        ports.log(
          s,
          "Ares's Axe is discarded: no friendly character took damage.",
          "good",
        );
      }
      break;
    case "herc:feud": {
      // Olympic Feud: 1 additional threat for each Olympus card in play.
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      const n = olympusInPlay(s, ports.hasTrait);
      if (!scheme || !n) break;
      scheme.counters += n;
      ports.log(s, `Olympic Feud: ${plural(n, "additional threat")}.`, "bad");
      break;
    }
    case "herc:god-of-war": {
      // God of War: each minion attacks the player it is engaged with, even
      // in alter-ego form; with no minion, discard until a minion and reveal
      // it.
      const order = playerOrder(s).map((seat) => seat.id);
      const attacks = s.minions.map((m) =>
        X("god-activate", {
          enemyId: m.id,
          playerId:
            m.engagedWith && order.includes(m.engagedWith)
              ? m.engagedWith
              : playerId,
        }),
      );
      if (attacks.length) ports.queue(s, ...attacks);
      else ports.queue(s, X("god-reveal", { playerId, actorId: playerId }));
      break;
    }
    case "herc:god-activate": {
      const m = s.minions.find((q) => q.id === e.enemyId);
      if (!m || !alive(s, playerId)) break;
      ports.activate(s, {
        enemyId: m.id,
        playerId,
        kind: "attack",
        modifier: 0,
      });
      break;
    }
    case "herc:god-reveal": {
      if (!alive(s, playerId)) break;
      const limit = s.encounter.deck.length + s.encounter.discard.length;
      let minion: Piece | undefined;
      for (let i = 0; i < limit && !minion; i++) {
        const { piece } = ports.discardTop(s);
        if (!piece) break;
        if (card(piece).type_code === "minion") minion = piece;
      }
      if (!minion) {
        ports.log(s, "God of War: no minion is discarded.");
        break;
      }
      ports.reveal(s, minion, playerId);
      break;
    }
    default:
      return false;
  }
  return true;
}
