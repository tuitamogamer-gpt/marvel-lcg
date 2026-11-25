/**
 * Luke Cage, from his hero pack: Luke Cage with his ten signature cards,
 * Internal Injury and Cottonmouth's nemesis set, and the pack's player cards:
 * the leadership and basic cards of his starter deck and the pack's other
 * aspect cards.
 *
 * Rules: the printed card texts and the Rules Reference (v1.8). Unbreakable
 * Skin lets Luke Cage have any number of tough status cards; each tough
 * status card prevents one instance of damage. Unpreventable damage ignores
 * tough status cards and cannot be prevented or reduced (the pack's preview
 * article: Metal Bracer cannot reduce it). "Find" and Team-Up follow the
 * Rules Reference. Innovation reprints Mad Titan's Shadow's (21058), The
 * Power of Leadership the core set's; Unbreakable Bond's original printing
 * belongs to Jessica Jones's pack.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { statusCards } from "./keywords.js";
import { rulesCode } from "./rules-code.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const LUKE_CAGE_ID = "luke_cage";
export const LUKE_HERO = "62001a";
export const LUKE_ALTER = "62001b";
export const JESSICA_JONES_ALLY = "62002";
export const HARLEMS_HERO = "62003";
export const KNUCKLE_SANDWICH = "62004";
export const STAND_WITH_ME = "62005";
export const SWEET_CHRISTMAS = "62006";
export const FOGWELLS_GYM = "62007";
export const BURSTEIN_PROCESS = "62008";
export const CRUISIN = "62009";
export const METAL_BRACER = "62010";
export const POWER_MAN = "62011";
export const IRON_FIST = "62012";
export const MISTY_KNIGHT = "62013";
export const VALKYRIE = "62014";
export const TAKE_A_STAND = "62015";
export const INNOVATION = "62016";
export const POWER_OF_LEADERSHIP = "62017";
export const DEFENSIVE_FORMATION = "62018";
export const RIGHTEOUS_PURPOSE = "62019";
export const HULK_ALLY = "62020";
export const SHE_HULK_ALLY = "62021";
export const DYNAMIC_DUO = "62022";
export const POWER_MAN_AND_IRON_FIST = "62023";
export const UNBREAKABLE_BOND = "62024";
export const INTERNAL_INJURY = "62028";
export const COTTONMOUTH = "62029";
export const VENOMOUS_WHISPERS = "62030";
export const AUGMENTED_JAWS = "62031";
export const ASP = "62032";
export const SIDEWINDER = "62033";
export const SIZE_ADVANTAGE = "62034";
export const OBSERVE = "62035";
export const TOUGHEN_UP = "62036";
export const BLACK_BELT = "62037";

/** Knuckle Sandwich and Size Advantage: 3 damage (Size Advantage 6). */
export const KNUCKLE_DAMAGE = 3;
export const SIZE_DAMAGE = 3;
export const SIZE_DAMAGE_BIG = 6;
/** "Stand with Me!": 1 threat for each tough status card, at most 5. */
export const STAND_MAX = 5;
/** "Sweet Christmas!": 5 damage to the villain and each engaged minion. */
export const CHRISTMAS_DAMAGE = 5;
/** Jessica Jones: at most +4 THW. */
export const JESSICA_MAX = 4;
/** Cruisin' for a Bruisin': 2 additional damage. */
export const CRUISIN_DAMAGE = 2;
/** Internal Injury: 3 unpreventable damage. */
export const INJURY_DAMAGE = 3;
/** Defensive Formation: Uses (3 block counters). */
export const FORMATION_COUNTERS = 3;
/** Unbreakable Bond: 3 threat, and 3 damage healed among the pair. */
export const BOND_THREAT = 3;
export const BOND_HEAL = 3;

/** Reprints registered as their originals' rules codes. The Power of
 * Leadership, Energy, Genius and Strength compile as the core set's. */
export const LUKE_CAGE_REPRINTS: readonly [string, string][] = [
  [INNOVATION, "21058"],
];
/** The hero's cards: identity, signature cards, obligation and nemesis set. */
export const LUKE_CAGE_SCRIPT_CODES: readonly string[] = [
  LUKE_HERO,
  LUKE_ALTER,
  JESSICA_JONES_ALLY,
  HARLEMS_HERO,
  KNUCKLE_SANDWICH,
  STAND_WITH_ME,
  SWEET_CHRISTMAS,
  FOGWELLS_GYM,
  BURSTEIN_PROCESS,
  CRUISIN,
  METAL_BRACER,
  POWER_MAN,
  INTERNAL_INJURY,
  COTTONMOUTH,
  VENOMOUS_WHISPERS,
  AUGMENTED_JAWS,
  ASP,
  SIDEWINDER,
];
/** The pack's player cards. */
export const LUKE_CAGE_PACK_SCRIPT_CODES: readonly string[] = [
  IRON_FIST,
  MISTY_KNIGHT,
  VALKYRIE,
  TAKE_A_STAND,
  INNOVATION,
  DEFENSIVE_FORMATION,
  RIGHTEOUS_PURPOSE,
  HULK_ALLY,
  SHE_HULK_ALLY,
  DYNAMIC_DUO,
  POWER_MAN_AND_IRON_FIST,
  UNBREAKABLE_BOND,
  SIZE_ADVANTAGE,
  OBSERVE,
  TOUGHEN_UP,
  BLACK_BELT,
];
export const LUKE_CAGE_ALL_SCRIPT_CODES: readonly string[] = [
  ...LUKE_CAGE_SCRIPT_CODES,
  ...LUKE_CAGE_PACK_SCRIPT_CODES,
];
/** Encounter cards revealed through the engine's reveal window. */
export const LUKE_CAGE_ENCOUNTER_CODES: readonly string[] = [
  INTERNAL_INJURY,
  COTTONMOUTH,
  VENOMOUS_WHISPERS,
  ASP,
  SIDEWINDER,
];
/** The obligation that stays in play in its player's area. */
export const LUKE_CAGE_IN_PLAY_OBLIGATIONS: readonly string[] = [
  INTERNAL_INJURY,
];
/** The Serpent Society minions of the nemesis set. */
export const SERPENT_SOCIETY = "Serpent Society";

/** A tough status card discarded from a character (the engine's receipt;
 * one receipt for each discard, `count` cards). */
export interface LukeCageToughReceipt {
  token: string;
  playerId: string;
  /** "hero", "hero:<id>" or a piece. */
  targetId: string;
  count: number;
  wasHero: boolean;
}
/** The end of an enemy attack (the engine's receipt). */
export interface LukeCageAttackReceipt {
  token: string;
  attackerId: string;
  /** The player the attack was against. */
  playerId: string;
  /** The character the attack damaged or would have: "hero:<id>" or an
   * ally. */
  targetId: string;
  performed: boolean;
}

export interface LukeCagePorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** A character ("hero", "hero:<id>" or a piece) has this trait now. */
  hasTrait(s: GameState, id: string, trait: string): boolean;
  /** The remaining hit points of a character ("hero:<id>" or a piece). */
  remainingHP(s: GameState, id: string): number;
  /** Discard this many tough status cards from a character, then queue
   * `after`; the discards open their responses. */
  discardTough(
    s: GameState,
    targetId: string,
    count: number,
    after: Effect[],
  ): void;
  /** This player's identity takes unpreventable damage, ignoring tough
   * status cards and every prevention or reduction. */
  takeUnpreventable(s: GameState, playerId: string, amount: number): void;
  /** Return the event being played to its owner's hand. */
  returnEvent(s: GameState, id: string): void;
  /** This minion engages this player. */
  engage(s: GameState, minionId: string, playerId: string): void;
  /** Deal this encounter card to the player as a facedown encounter card. */
  dealFacedown(s: GameState, p: Piece, playerId: string): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** The enemy attacks this character ("hero:<id>" or an ally). */
  attackCharacter(
    s: GameState,
    enemyId: string,
    playerId: string,
    targetId: string,
  ): void;
  /** This player's identity's maximum hit points. */
  identityMaxHP(s: GameState, playerId: string): number;
  /** This player's identity's base hit points: its printed value. */
  baseHP(s: GameState, playerId: string): number;
  /** The cost to play this card now. */
  cardCost(s: GameState, p: Piece): number;
  /** The player can pay to play this card now. */
  canPlayCost(s: GameState, p: Piece): boolean;
  /** Valkyrie: this ally is not defeated; heal it until it has 1 hit point
   * remaining. */
  saveAlly(s: GameState, id: string): void;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`lc:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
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
/** The seat of an identity target, or undefined. */
const identityOf = (s: GameState, target: string) =>
  target === "hero"
    ? s.activePlayerId
    : target.startsWith("hero:")
      ? target.slice(5)
      : undefined;

/** The live cards in play under this player's control. */
function own(s: GameState, playerId: string, code: string): Piece[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay.filter((q) => q.code === code && live(view, q));
}
/** This player's identity is Luke Cage (either form) with live text. */
function isLuke(s: GameState, playerId: string): boolean {
  if (!alive(s, playerId)) return false;
  const view = seatView(s, playerId);
  return view.heroId === LUKE_CAGE_ID && !identityTextBlank(view);
}
/** This player is Luke Cage in hero form, with his identity's text live. */
function lukeHero(s: GameState, playerId: string): boolean {
  return isLuke(s, playerId) && seatView(s, playerId).player.form === "hero";
}
/** The tough status cards on this player's identity. */
function identityTough(s: GameState, playerId: string): number {
  if (!alive(s, playerId)) return 0;
  return statusCards(seatView(s, playerId).player, "tough");
}
/** The tough status cards on Luke Cage: the active player's identity when
 * it is Luke Cage. */
function lukeTough(s: GameState, playerId: string): number {
  return seatView(s, playerId).heroId === LUKE_CAGE_ID
    ? identityTough(s, playerId)
    : 0;
}
/** The allies this player controls. */
function allies(s: GameState, playerId: string): Piece[] {
  if (!alive(s, playerId)) return [];
  return seatView(s, playerId).player.inPlay.filter(
    (q) => card(q).type_code === "ally",
  );
}
/** The friendly characters of every player: identities and allies. */
function friendlyTitles(
  s: GameState,
  heroName: (s: GameState, id: string) => string,
): string[] {
  return [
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
}
/** The names a Team-Up card's keyword requires. */
export function teamUpNames(c: Pick<Card, "text">): string[] {
  const plain = (c.text || "").replace(/<[^>]*>/g, "");
  const m = /Team-Up\s*\(([^)]+)\)/i.exec(plain);
  return m ? m[1].split(/\s+and\s+/i).map((n) => n.trim()) : [];
}
/** Team-Up: each named character is in play (an identity in hero form, or
 * an ally). */
function teamUp(
  s: GameState,
  names: string[],
  heroName: (s: GameState, id: string) => string,
): boolean {
  const titles = friendlyTitles(s, heroName);
  return names.length > 0 && names.every((n) => titles.includes(n));
}

// ---------------------------------------------------------------------------
// Luke Cage
// ---------------------------------------------------------------------------

/** Unbreakable Skin: Luke Cage can have any number of tough status cards. */
export function lukeCageToughLimit(s: GameState): number {
  return isLuke(s, s.activePlayerId) ? Infinity : 0;
}
/** Unbreakable Skin: attacks against Luke Cage lose piercing. */
export function lukeCagePiercingLost(s: GameState, target: string): boolean {
  const seat = identityOf(s, target);
  return !!seat && isLuke(s, seat);
}
/** Tough status cards discarded from a character: Luke Cage's Forced
 * Response, Power Man and Fogwell's Gym. */
export function lukeCageToughDiscarded(
  s: GameState,
  receipt: LukeCageToughReceipt,
  hasTrait: (s: GameState, id: string, trait: string) => boolean,
): Effect[] {
  if (!receipt.token || !Number.isInteger(receipt.count) || receipt.count <= 0)
    return [];
  const seat = identityOf(s, receipt.targetId);
  const forced =
    !!seat &&
    receipt.wasHero &&
    lukeHero(s, seat) &&
    !deadpoolTriggeredBlocked(seatView(s, seat));
  const target =
    seat !== undefined ? `hero:${seat}` : String(receipt.targetId || "");
  const defender = !!target && hasTrait(s, target, "Defender");
  const power =
    !!seat &&
    seatView(s, seat).heroId === LUKE_CAGE_ID &&
    own(s, seat, POWER_MAN).some((q) => !q.exhausted);
  const gym =
    defender &&
    playerOrder(s).some((v) =>
      own(s, v.id, FOGWELLS_GYM).some((q) => !q.exhausted),
    );
  if (!forced && !power && !gym) return [];
  return [X("tough-discarded", { receipt, target, forced, actorId: seat })];
}
/** The alter-ego Action: search for Burstein Process (Limit once per
 * phase). */
function bursteinSearchOption(s: GameState): Option[] {
  const playerId = s.activePlayerId;
  if (
    !isLuke(s, playerId) ||
    s.player.form !== "alter" ||
    s.flags[`lcBurstein:${playerId}`] === phaseKey(s)
  )
    return [];
  return [
    O(
      "lc-burstein-search",
      "Luke Cage · search your deck and discard pile for Burstein Process",
      [X("burstein-search", { playerId, actorId: playerId })],
      LUKE_ALTER,
    ),
  ];
}

// ---------------------------------------------------------------------------
// Stats and continuous abilities
// ---------------------------------------------------------------------------

/** The hero form's THW and ATK: Righteous Purpose with exactly 1 hit point
 * remaining. */
export function lukeCageHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId) || s.player.hp !== 1) return stats;
  const n = own(s, playerId, RIGHTEOUS_PURPOSE).length ? 2 : 0;
  if (!n) return stats;
  return { ...stats, attack: stats.attack + n, thwart: stats.thwart + n };
}
/** Ally THW and ATK: Jessica Jones, Misty Knight, Hulk, Take a Stand and
 * Righteous Purpose. `remaining` gives an ally's remaining hit points. */
export function lukeCageAllyModifiers(
  s: GameState,
  p: Piece,
  remaining: (p: Piece) => number,
): { attack: number; thwart: number } {
  const out = { attack: 0, thwart: 0 };
  const seat = controller(s, p.id)?.id;
  if (!seat) return out;
  if (live(s, p)) {
    if (p.code === JESSICA_JONES_ALLY)
      out.thwart += Math.min(JESSICA_MAX, identityTough(s, seat));
    if (p.code === MISTY_KNIGHT && statusCards(p, "tough") > 0) {
      out.attack += 2;
      out.thwart += 2;
    }
    if (p.code === HULK_ALLY) out.attack += p.counters || 0;
  }
  // Take a Stand: +1 THW and +1 ATK until the end of the player phase.
  if (standActive(s, p.id)) {
    out.attack += 1;
    out.thwart += 1;
  }
  // Righteous Purpose: exactly 1 hit point remaining.
  if (own(s, seat, RIGHTEOUS_PURPOSE).length && remaining(p) === 1) {
    out.attack += 2;
    out.thwart += 2;
  }
  return out;
}
/** Take a Stand's boost lasts until the end of the player phase it ends
 * in: the current one, or the next one when played outside it. */
function standActive(s: GameState, id: string): boolean {
  const until = Number(s.flags[`lcStand:${id}`] || 0);
  if (!until) return false;
  return s.round < until || (s.round === until && s.phase === "player");
}
/** Black Belt: +1 hit point for its character. */
export function lukeCageHealth(s: GameState, p: Piece): number {
  return allInPlay(s).filter(
    (q) => q.code === BLACK_BELT && q.attachedTo === p.id && live(s, q),
  ).length;
}
/** Black Belt on the active player's identity: +1 hit point. */
export function lukeCageMaxHP(s: GameState): number {
  const id = `hero:${s.activePlayerId}`;
  return allInPlay(s).filter(
    (q) =>
      q.code === BLACK_BELT &&
      (q.attachedTo === id || q.attachedTo === "hero") &&
      controller(s, q.id)?.id === s.activePlayerId &&
      live(s, q),
  ).length;
}
/** The cards whose hit points change the identity's when they enter play. */
export function lukeCageRaisesHitPoints(p: Piece): boolean {
  return p.code === BLACK_BELT;
}
/** Black Belt: its character gains the Martial Artist trait. */
export function lukeCageHasTrait(
  s: GameState,
  id: string,
  trait: string,
): boolean {
  if (trait !== "Martial Artist") return false;
  const seat = identityOf(s, id);
  const target = seat !== undefined ? `hero:${seat}` : id;
  return allInPlay(s).some(
    (q) =>
      q.code === BLACK_BELT &&
      (q.attachedTo === target ||
        (seat !== undefined &&
          q.attachedTo === "hero" &&
          controller(s, q.id)?.id === seat)) &&
      live(s, q),
  );
}
/** Metal Bracer: Luke Cage gets retaliate 1. */
export function lukeCageRetaliate(s: GameState): number {
  const playerId = s.activePlayerId;
  if (seatView(s, playerId).heroId !== LUKE_CAGE_ID) return 0;
  return s.player.form === "hero" ? own(s, playerId, METAL_BRACER).length : 0;
}
/** Venomous Whispers: each Serpent Society minion cannot be attacked. */
export function lukeCageAttackForbidden(
  s: GameState,
  target: string,
  hasTrait: (s: GameState, id: string, trait: string) => boolean,
): boolean {
  if (!s.sideSchemes.some((q) => q.code === VENOMOUS_WHISPERS && live(s, q)))
    return false;
  const m = s.minions.find((q) => q.id === target);
  return (
    !!m &&
    (traitsOf(m).includes(SERPENT_SOCIETY) ||
      hasTrait(s, m.id, SERPENT_SOCIETY))
  );
}
/** Cruisin' for a Bruisin': attacks against the attached minion deal 2
 * additional damage and gain overkill. */
export function lukeCageAttackBonus(
  s: GameState,
  target: string,
): { damage: number; overkill: boolean } {
  const n = allInPlay(s).filter(
    (q) => q.code === CRUISIN && q.attachedTo === target && live(s, q),
  ).length;
  return { damage: n * CRUISIN_DAMAGE, overkill: n > 0 };
}
/** Augmented Jaws (Forced Interrupt): when the attached enemy attacks a
 * character, each tough status card is discarded from that character. */
export function lukeCageJawsAttack(s: GameState, attackerId: string): boolean {
  return s.attachments.some(
    (q) =>
      q.code === AUGMENTED_JAWS && q.attachedTo === attackerId && live(s, q),
  );
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Printed play restrictions. */
export function lukeCagePlayRestriction(
  s: GameState,
  p: Piece,
  ports: Pick<LukeCagePorts, "hasTrait" | "heroName">,
): string | undefined {
  switch (rulesCode(p)) {
    case CRUISIN:
      return lukeCageAttachmentTargets(s, p, ports.heroName)!.length
        ? undefined
        : "Cruisin' for a Bruisin' attaches to a minion without one.";
    case BLACK_BELT: {
      const martial = [
        ...playerOrder(s).map((seat) => `hero:${seat.id}`),
        ...allInPlay(s).map((q) => q.id),
      ].some((id) => ports.hasTrait(s, id, "Martial Artist"));
      return !martial
        ? "Play only if any player controls a Martial Artist card."
        : lukeCageAttachmentTargets(s, p, ports.heroName)!.length
          ? undefined
          : "Black Belt attaches to a friendly character without one.";
    }
    case POWER_MAN_AND_IRON_FIST:
    case UNBREAKABLE_BOND:
      return teamUp(s, teamUpNames(card(p)), ports.heroName)
        ? undefined
        : `Team-Up: ${teamUpNames(card(p)).join(" and ")} must both be in play.`;
    case TAKE_A_STAND:
      return "Available after your hero defends.";
    case RIGHTEOUS_PURPOSE:
      return playerOrder(s).some(
        (seat) =>
          !own(s, seat.id, RIGHTEOUS_PURPOSE).some((q) => q.id !== p.id),
      )
        ? undefined
        : "Righteous Purpose: Max 1 per player.";
  }
  return undefined;
}
/** Cost changes: "Sweet Christmas!" costs 1 less for each tough status card
 * on Luke Cage. */
export function lukeCageCostModifier(s: GameState, c: Card): number {
  return c.code === SWEET_CHRISTMAS ? -lukeTough(s, s.activePlayerId) : 0;
}
/** Righteous Purpose: play under any player's control (Max 1 per player). */
export function lukeCageAnyPlayerControl(s: GameState, p: Piece): boolean {
  return p.code === RIGHTEOUS_PURPOSE && s.playerCount > 1;
}
/** Cruisin' for a Bruisin' attaches to a minion (Max 1 per minion); Black
 * Belt to a friendly character (Max 1 per character). Null for any other
 * card. */
export function lukeCageAttachmentTargets(
  s: GameState,
  p: Piece,
  heroName: (s: GameState, playerId: string) => string = () => "Identity",
): { id: string; label: string; code?: string }[] | null {
  if (p.code === CRUISIN)
    return s.minions
      .filter(
        (m) =>
          !allInPlay(s).some(
            (q) => q.id !== p.id && q.code === CRUISIN && q.attachedTo === m.id,
          ),
      )
      .map((m) => ({ id: m.id, label: name(m), code: m.code }));
  if (p.code === BLACK_BELT) {
    const taken = (id: string) =>
      allInPlay(s).some(
        (q) => q.id !== p.id && q.code === BLACK_BELT && q.attachedTo === id,
      );
    return [
      ...playerOrder(s)
        .filter((seat) => !taken(`hero:${seat.id}`))
        .map((seat) => ({
          id: `hero:${seat.id}`,
          label: heroName(s, seat.id),
        })),
      ...allInPlay(s)
        .filter((q) => card(q).type_code === "ally" && !taken(q.id))
        .map((q) => ({ id: q.id, label: name(q), code: q.code })),
    ];
  }
  return null;
}
/** Events. */
export function lukeCageEvent(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  const luke = seatView(s, playerId).heroId === LUKE_CAGE_ID;
  switch (rulesCode(p)) {
    case HARLEMS_HERO:
      // Give Luke Cage a tough status card; for each tough status card on
      // him, choose a character you control and ready it.
      return [
        ...(luke ? [E("status", { target: "hero", status: "tough" })] : []),
        X("harlem", { playerId, actorId: playerId }),
      ];
    case KNUCKLE_SANDWICH:
      // Deal 3 damage to an enemy; you may discard a tough status card from
      // Luke Cage to return this event to your hand.
      return [
        E("target", {
          group: "enemy",
          attack: true,
          title: name(p),
          action: E("damage", {
            amount: KNUCKLE_DAMAGE,
            source: "hero",
            attack: true,
            attackInitiated: true,
          }),
        }),
        X("knuckle", { id: p.id, playerId, actorId: playerId }),
      ];
    case STAND_WITH_ME:
      // Give Luke Cage a tough status card; remove 1 threat from a scheme
      // for each tough status card on him (to a maximum of 5).
      return [
        ...(luke ? [E("status", { target: "hero", status: "tough" })] : []),
        X("stand", { playerId, actorId: playerId }),
      ];
    case SWEET_CHRISTMAS:
      // Deal 5 damage to the villain and each minion engaged with you.
      return [X("christmas", { playerId, actorId: playerId })];
    case TAKE_A_STAND:
      // Played after your hero defends: its effect follows its payment.
      return [];
    case DYNAMIC_DUO:
      return [X("duo", { playerId, actorId: playerId })];
    case POWER_MAN_AND_IRON_FIST:
      // Deal 2 damage to an enemy and give a tough status card to a
      // character.
      return [
        E("target", {
          group: "enemy",
          attack: true,
          title: name(p),
          action: E("damage", {
            amount: 2,
            source: "hero",
            attack: true,
            attackInitiated: true,
          }),
        }),
        E("target", {
          group: "character",
          title: `${name(p)} · give a tough status card`,
          action: E("status", { status: "tough" }),
        }),
      ];
    case UNBREAKABLE_BOND:
      // Remove 3 threat from a scheme; heal a total of 3 damage from among
      // Jessica Jones and Luke Cage.
      return [
        E("target", {
          group: "scheme",
          title: name(p),
          action: E("thwart", { amount: BOND_THREAT, action: true }),
        }),
        X("bond-heal", { left: BOND_HEAL, playerId, actorId: playerId }),
      ];
    case SIZE_ADVANTAGE:
      // Deal 3 damage to an enemy (6 with the Giant trait or more remaining
      // hit points than that enemy).
      return [
        E("target", {
          group: "enemy",
          attack: true,
          title: name(p),
          action: X("size", { playerId }),
        }),
      ];
    case OBSERVE:
      // The villain schemes; give your hero a tough status card.
      return [
        E("enemyScheme", { id: s.villain.id }),
        E("status", { target: "hero", status: "tough" }),
      ];
  }
  return null;
}
/** Take a Stand (Hero Response): after your hero defends, each ally you
 * control gets +1 THW and +1 ATK until the end of the player phase. */
export function lukeCageDefendedResponses(
  s: GameState,
  after: Effect[],
  ports: Pick<LukeCagePorts, "canPlayCost">,
): Option[] {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId)) return [];
  if (s.player.form !== "hero" || deadpoolTriggeredBlocked(s)) return [];
  if (!allies(s, playerId).length) return [];
  return s.player.hand
    .filter((q) => q.code === TAKE_A_STAND && ports.canPlayCost(s, q))
    .slice(0, 1)
    .map((p) =>
      O(
        `lc-stand:${p.id}`,
        "Take a Stand · your allies get +1 THW and +1 ATK until the end of the player phase",
        [X("stand-pay", { id: p.id, playerId, after })],
        p.code,
      ),
    );
}
/** Entry abilities. `played` is true when the card was played from hand. */
export function lukeCageEntered(
  s: GameState,
  p: Piece,
  played = false,
): Effect[] {
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  // Cruisin' for a Bruisin' and Black Belt attach as they enter play.
  if ((p.code === CRUISIN || p.code === BLACK_BELT) && !p.attachedTo)
    return [X("attach", { id: p.id, played, playerId, actorId: playerId })];
  if (p.code === DEFENSIVE_FORMATION) p.counters = FORMATION_COUNTERS;
  if (!live(s, p) || deadpoolTriggeredBlocked(seatView(s, playerId))) return [];
  // She-Hulk (Response): after she enters play, give your identity a tough
  // status card.
  if (p.code === SHE_HULK_ALLY)
    return [
      optional(
        name(p),
        "Give your identity a tough status card?",
        [E("status", { target: `hero:${playerId}`, status: "tough" })],
        { actorId: playerId, mandatory: false },
      ),
    ];
  return [];
}

// ---------------------------------------------------------------------------
// Abilities
// ---------------------------------------------------------------------------

/** Action abilities: Luke Cage's search, Burstein Process, Defensive
 * Formation, Augmented Jaws and Internal Injury. */
export function lukeCageAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<LukeCagePorts, "canPay" | "hasTrait">,
): Option[] {
  const playerId = s.activePlayerId;
  if (id === "identity" || id === "hero") return bursteinSearchOption(s);
  const jaws = s.attachments.find(
    (q) => q.id === id && q.code === AUGMENTED_JAWS,
  );
  if (jaws) {
    // Hero Action: spend 2 mental resources → discard this card.
    if (s.player.form !== "hero" || !ports.canPay(s, 2, ["mental", "mental"]))
      return [];
    return [
      O(
        "lc-jaws",
        "Augmented Jaws · spend 2 mental resources: discard it",
        [X("jaws-pay", { id: jaws.id, playerId })],
        jaws.code,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  if (
    p.code === BURSTEIN_PROCESS &&
    !p.exhausted &&
    s.player.form === "alter" &&
    seatView(s, playerId).heroId === LUKE_CAGE_ID
  ) {
    const n = identityTough(s, playerId) ? 1 : 2;
    return [
      O(
        "lc-burstein",
        `Burstein Process · exhaust: give Luke Cage ${n === 1 ? "a tough status card" : "2 tough status cards"}`,
        [
          E("exhaust", { id: p.id }),
          ...Array.from({ length: n }, () =>
            E("status", { target: "hero", status: "tough" }),
          ),
        ],
        p.code,
      ),
    ];
  }
  if (p.code === DEFENSIVE_FORMATION && !p.exhausted && p.counters > 0) {
    const defenders = allInPlay(s).filter(
      (q) =>
        card(q).type_code === "ally" && ports.hasTrait(s, q.id, "Defender"),
    );
    if (!defenders.length) return [];
    return [
      O(
        "lc-formation",
        `Defensive Formation · exhaust and remove a block counter (${p.counters} left): give a Defender ally a tough status card`,
        [X("formation", { id: p.id, playerId, actorId: playerId })],
        p.code,
      ),
    ];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Windows
// ---------------------------------------------------------------------------

/** Metal Bracer (Hero Interrupt): when damage would be dealt to Luke Cage,
 * exhaust it to reduce that damage by 1. `prevent` builds the reduction. */
export function lukeCageDamageOptions(
  s: GameState,
  amount: number,
  prevent: (n: number) => Effect,
  after: Effect[],
): Option[] {
  const playerId = s.activePlayerId;
  if (
    amount <= 0 ||
    !lukeHero(s, playerId) ||
    s.player.tough ||
    deadpoolTriggeredBlocked(s)
  )
    return [];
  return own(s, playerId, METAL_BRACER)
    .filter((q) => !q.exhausted)
    .map((q) =>
      O(
        `lc-bracer:${q.id}`,
        "Metal Bracer · exhaust: reduce that damage by 1",
        [E("exhaust", { id: q.id }), prevent(1), ...after],
        q.code,
      ),
    );
}
/** Iron Fist (Interrupt): when he defends against an enemy attack, prevent
 * damage from that attack equal to his ATK. */
export function lukeCageDefenderOptions(
  s: GameState,
  defenderId: string,
  attackId: string,
  amount: number,
  ironFistAttack: (p: Piece) => number,
  after: Effect[],
): Option[] {
  const p = allInPlay(s).find(
    (q) => q.id === defenderId && q.code === IRON_FIST && live(s, q),
  );
  if (!p || amount <= 0 || s.flags[`lcIronFist:${attackId}`]) return [];
  const seat = controller(s, p.id)?.id;
  if (!seat || deadpoolTriggeredBlocked(seatView(s, seat))) return [];
  const n = Math.max(0, ironFistAttack(p));
  if (!n) return [];
  return [
    O(
      `lc-iron-fist:${p.id}`,
      `Iron Fist · prevent ${Math.min(n, amount)} of that attack's damage (his ATK)`,
      [
        E("flag", { key: `lcIronFist:${attackId}`, value: true }),
        E("ms:prevent-damage", { amount: n }),
        ...after,
      ],
      p.code,
    ),
  ];
}
/** Valkyrie (Interrupt): when another ally would be defeated, discard her
 * to heal that ally until it has 1 hit point remaining instead. */
export function lukeCageAllyDefeatOptions(s: GameState, m: Piece): Option[] {
  const out: Option[] = [];
  for (const q of allInPlay(s))
    if (q.code === VALKYRIE && q.id !== m.id && live(s, q)) {
      const playerId = controller(s, q.id)?.id || s.activePlayerId;
      if (deadpoolTriggeredBlocked(seatView(s, playerId))) continue;
      out.push(
        O(
          `lc-valkyrie:${q.id}`,
          `Valkyrie · discard her: ${name(m)} is healed to 1 hit point instead`,
          [X("valkyrie", { id: q.id, ally: m.id, playerId })],
          q.code,
        ),
      );
    }
  return out;
}
/** After an enemy attack: Cottonmouth (Forced Response) attacks the same
 * character 2 additional times (Limit once per phase). */
export function lukeCageAfterEnemyAttack(
  s: GameState,
  receipt: LukeCageAttackReceipt,
): MutagenForcedResponse[] {
  if (!receipt.performed) return [];
  const hulk: MutagenForcedResponse[] = lukeCageVillainAttacked(s, receipt).map(
    (effect, i) => ({
      id: `${receipt.token}:hulk:${i}`,
      title: "Hulk",
      effects: [effect],
    }),
  );
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (
    !p ||
    p.code !== COTTONMOUTH ||
    !live(s, p) ||
    s.flags[`lcCottonmouth:${p.id}`] === phaseKey(s)
  )
    return hulk;
  return [
    ...hulk,
    {
      id: `${receipt.token}:cottonmouth`,
      sourceId: p.id,
      title: name(p),
      effects: [
        X("cottonmouth", {
          id: p.id,
          playerId: receipt.playerId,
          targetId: receipt.targetId,
          actorId: receipt.playerId,
        }),
      ],
    },
  ];
}
/** Hulk (Response): after the villain attacks you, place 1 rage counter on
 * him. */
export function lukeCageVillainAttacked(
  s: GameState,
  receipt: LukeCageAttackReceipt,
): Effect[] {
  if (!receipt.performed || receipt.attackerId !== s.villain?.id) return [];
  return own(s, receipt.playerId, HULK_ALLY).map((q) =>
    optional(
      name(q),
      "Place 1 rage counter on Hulk?",
      [X("rage", { id: q.id })],
      { actorId: receipt.playerId, mandatory: false },
    ),
  );
}
/** Asp (Forced Response): after Asp schemes against you, you are stunned. */
export function lukeCageAfterScheme(s: GameState, enemyId: string): Effect[] {
  const p = s.minions.find((m) => m.id === enemyId);
  if (!p || p.code !== ASP || !live(s, p)) return [];
  const playerId = p.engagedWith || s.activePlayerId;
  return [E("status", { target: `hero:${playerId}`, status: "stunned" })];
}
/** Toughen Up and Internal Injury: after you recover. */
export function lukeCageRecovered(
  s: GameState,
  baseHP: (s: GameState, playerId: string) => number,
): Effect[] {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId) || deadpoolTriggeredBlocked(s)) return [];
  const out: Effect[] = [];
  for (const q of own(s, playerId, TOUGHEN_UP))
    if (!q.exhausted && s.player.hp >= baseHP(s, playerId))
      out.push(
        optional(
          name(q),
          "Exhaust Toughen Up: give your identity a tough status card?",
          [
            E("exhaust", { id: q.id }),
            E("status", { target: "hero", status: "tough" }),
          ],
          { actorId: playerId, mandatory: false },
        ),
      );
  for (const q of s.player.inPlay.filter((x) => x.code === INTERNAL_INJURY))
    if (s.player.form === "alter")
      out.push(
        optional(
          name(q),
          "Remove Internal Injury from the game?",
          [X("injury-remove", { id: q.id, playerId })],
          { actorId: playerId, mandatory: false },
        ),
      );
  return out;
}
/** Internal Injury (Forced Response): after the player phase ends, take 3
 * unpreventable damage. */
export function lukeCagePlayerPhaseEnded(s: GameState): Effect[] {
  const out: Effect[] = [];
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat.id);
    for (const q of view.player.inPlay)
      if (q.code === INTERNAL_INJURY && live(view, q))
        out.push(
          X("unpreventable", {
            playerId: seat.id,
            amount: INJURY_DAMAGE,
            source: name(q),
          }),
        );
  }
  return out;
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When revealed: Augmented Jaws attaches to Cottonmouth, otherwise to the
 * villain. Null for any other card. */
export function lukeCageEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code === AUGMENTED_JAWS)
    return s.resolving.some((q) => q.id === p.id)
      ? [X("jaws-attach", { piece: p })]
      : [];
  if (LUKE_CAGE_ENCOUNTER_CODES.includes(p.code)) return [];
  return null;
}
/** Boost abilities: Cottonmouth is dealt to the Luke Cage player,
 * Venomous Whispers confuses you and Asp stuns you. */
export function lukeCageBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== COTTONMOUTH && p.code !== VENOMOUS_WHISPERS && p.code !== ASP)
    return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  if (p.code === COTTONMOUTH)
    return [X("cottonmouth-deal", { piece: p, actorId: playerId })];
  return [
    E("status", {
      target: `hero:${playerId}`,
      status: p.code === ASP ? "stunned" : "confused",
    }),
  ];
}
/** Venomous Whispers (When Defeated): the defeating player discards
 * encounter cards until a Serpent Society minion and reveals it. */
export function lukeCageSchemeDefeated(
  s: GameState,
  p: Piece,
  playerId: string,
): Effect[] {
  if (p.code !== VENOMOUS_WHISPERS || isTextBlank(s, p)) return [];
  return [X("whispers", { playerId, actorId: playerId })];
}
/** Sidewinder (Forced Interrupt): when he is attacked, discard the top
 * card of the encounter deck; with a Boost ability, he is dealt to the
 * attacking player as a facedown encounter card. */
export function lukeCageAttacked(
  s: GameState,
  target: string,
  playerId: string,
  token: string,
): Effect[] {
  const p = s.minions.find((m) => m.id === target);
  if (!p || p.code !== SIDEWINDER || !live(s, p)) return [];
  if (s.flags[`lcSidewinder:${p.id}`] === token) return [];
  s.flags[`lcSidewinder:${p.id}`] = token;
  return [X("sidewinder", { id: p.id, playerId, actorId: playerId })];
}
/** The card has a Boost ability. */
function hasBoostAbility(p: Piece): boolean {
  return /<b>\s*Boost\s*<\/b>/i.test(card(p).text || "");
}

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

export function resolveLukeCageEffect(
  s: GameState,
  e: Effect,
  ports: LukeCagePorts,
): boolean {
  if (!e.type.startsWith("lc:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "lc:tough-discarded": {
      // Luke Cage's Forced Response first, then Power Man and Fogwell's Gym.
      const receipt = e.receipt as LukeCageToughReceipt;
      const seat = identityOf(s, receipt.targetId);
      const count = Number(receipt.count || 0);
      const after = [X("tough-responses", { receipt, target: e.target })];
      if (e.forced && seat !== undefined) {
        ports.log(
          s,
          `Unbreakable Skin: ${ports.heroName(s, seat)} takes ${plural(count, "unpreventable damage")} as his tough status ${count === 1 ? "card is" : "cards are"} discarded.`,
          "bad",
        );
        ports.queue(
          s,
          ...Array.from({ length: count }, () =>
            X("unpreventable", {
              playerId: seat,
              amount: 1,
              source: "Unbreakable Skin",
            }),
          ),
          ...after,
        );
      } else ports.queue(s, ...after);
      break;
    }
    case "lc:tough-responses": {
      const receipt = e.receipt as LukeCageToughReceipt;
      const used = (e.used as string[]) || [];
      const seat = identityOf(s, receipt.targetId);
      const target = String(e.target || "");
      const options: Option[] = [];
      if (seat !== undefined && seatView(s, seat).heroId === LUKE_CAGE_ID) {
        const view = seatView(s, seat);
        if (view.player.form === "hero" && !deadpoolTriggeredBlocked(view))
          for (const q of own(s, seat, POWER_MAN))
            if (!q.exhausted && !used.includes(q.id))
              options.push(
                O(
                  `lc-power-man:${q.id}`,
                  "Power Man · exhaust: draw 1 card",
                  [
                    E("exhaust", { id: q.id }),
                    E("draw", { amount: 1, actorId: seat }),
                    { ...e, used: [...used, q.id] },
                  ],
                  q.code,
                ),
              );
      }
      if (target && ports.hasTrait(s, target, "Defender"))
        for (const v of playerOrder(s)) {
          if (deadpoolTriggeredBlocked(seatView(s, v.id))) continue;
          for (const q of own(s, v.id, FOGWELLS_GYM))
            if (!q.exhausted && !used.includes(q.id))
              options.push(
                O(
                  `lc-gym:${q.id}`,
                  "Fogwell's Gym · exhaust: ready that character",
                  [
                    E("exhaust", { id: q.id }),
                    E("ready", { target }),
                    { ...e, used: [...used, q.id] },
                  ],
                  q.code,
                ),
              );
        }
      if (!options.length) break;
      ports.choose(s, "Tough status card discarded", "Use a response?", [
        ...options,
        O("pass", "Pass", []),
      ]);
      break;
    }
    case "lc:unpreventable": {
      const amount = Math.max(0, Number(e.amount || 0));
      if (amount && alive(s, playerId))
        ports.takeUnpreventable(s, playerId, amount);
      break;
    }
    case "lc:burstein-search": {
      // Search your deck and discard pile for Burstein Process and add it
      // to your hand (Limit once per phase).
      s.flags[`lcBurstein:${playerId}`] = phaseKey(s);
      ports.revealHidden(s);
      const view = seatView(s, playerId);
      const fromDeck = view.player.deck.findIndex(
        (q) => q.code === BURSTEIN_PROCESS,
      );
      const fromDiscard = view.player.discard.findIndex(
        (q) => q.code === BURSTEIN_PROCESS,
      );
      let found: Piece | undefined;
      if (fromDeck >= 0) [found] = view.player.deck.splice(fromDeck, 1);
      else if (fromDiscard >= 0)
        [found] = view.player.discard.splice(fromDiscard, 1);
      if (found) {
        view.player.hand.push(found);
        ports.log(s, "Luke Cage finds Burstein Process.", "good");
      } else ports.log(s, "Luke Cage finds no Burstein Process.");
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "lc:harlem": {
      // For each tough status card on Luke Cage, choose a character you
      // control and ready it.
      const left =
        e.left === undefined ? lukeTough(s, playerId) : Number(e.left);
      if (left <= 0 || !alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const choices: Option[] = [];
      if (view.player.exhausted)
        choices.push(
          O("hero", ports.heroName(s, playerId), [
            E("ready", { target: `hero:${playerId}` }),
            X("harlem", { playerId, left: left - 1, actorId: playerId }),
          ]),
        );
      for (const q of view.player.inPlay)
        if (q.exhausted && card(q).type_code === "ally")
          choices.push(
            O(
              q.id,
              name(q),
              [
                E("ready", { target: q.id }),
                X("harlem", { playerId, left: left - 1, actorId: playerId }),
              ],
              q.code,
            ),
          );
      if (!choices.length) break;
      ports.choose(
        s,
        "Harlem's Hero",
        `Choose a character you control to ready (${left} left).`,
        choices,
      );
      break;
    }
    case "lc:knuckle": {
      // You may discard a tough status card from Luke Cage to return this
      // event to your hand.
      if (!alive(s, playerId) || !lukeTough(s, playerId)) break;
      ports.queue(
        s,
        optional(
          "Knuckle Sandwich",
          "Discard a tough status card from Luke Cage to return Knuckle Sandwich to your hand?",
          [X("knuckle-return", { id: e.id, playerId, actorId: playerId })],
          { actorId: playerId, mandatory: false },
        ),
      );
      break;
    }
    case "lc:knuckle-return": {
      if (!lukeTough(s, playerId)) break;
      ports.discardTough(s, `hero:${playerId}`, 1, [
        X("return-event", { id: e.id }),
      ]);
      break;
    }
    case "lc:return-event":
      ports.returnEvent(s, String(e.id));
      ports.log(s, "Knuckle Sandwich returns to its owner's hand.", "good");
      break;
    case "lc:stand": {
      // Remove 1 threat from a scheme for each tough status card on Luke
      // Cage (to a maximum of 5).
      const n = Math.min(STAND_MAX, lukeTough(s, playerId));
      if (!n) break;
      ports.queue(
        s,
        E("target", {
          group: "scheme",
          title: '"Stand with Me!"',
          action: E("thwart", { amount: n, action: true }),
        }),
      );
      break;
    }
    case "lc:christmas": {
      const engaged = s.minions.filter((m) => m.engagedWith === playerId);
      ports.queue(
        s,
        ...[s.villain, ...engaged].filter(Boolean).map((p) =>
          E("damage", {
            target: p.id,
            amount: CHRISTMAS_DAMAGE,
            source: "hero",
            attack: true,
            attackInitiated: true,
          }),
        ),
      );
      break;
    }
    case "lc:take-stand": {
      const until = s.phase === "player" ? s.round : s.round + 1;
      for (const q of allies(s, playerId)) s.flags[`lcStand:${q.id}`] = until;
      ports.log(
        s,
        "Take a Stand: each ally gets +1 THW and +1 ATK until the end of the player phase.",
        "good",
      );
      break;
    }
    case "lc:stand-pay": {
      // Pay for Take a Stand from hand, then resolve it.
      const p = s.player.hand.find((q) => q.id === e.id);
      if (!p || !ports.canPlayCost(s, p)) break;
      ports.queue(
        s,
        E("payRequest", {
          title: "Take a Stand",
          cost: ports.cardCost(s, p),
          piece: p,
          cancelable: false,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [X("take-stand", { playerId, actorId: playerId })],
              continuation: e.after || [],
            }),
          ],
        }),
      );
      break;
    }
    case "lc:duo": {
      // Search your deck and discard pile for a Team-Up card, then for an
      // ally named by its Team-Up keyword; add them to your hand.
      ports.revealHidden(s);
      const view = seatView(s, playerId);
      const pool = [...view.player.deck, ...view.player.discard];
      const teamUps = pool.filter((q) => teamUpNames(card(q)).length > 0);
      if (!teamUps.length) {
        ports.log(s, "Dynamic Duo finds no Team-Up card.");
        ports.shuffleDeck(s, playerId);
        break;
      }
      const seen = new Set<string>();
      const options = teamUps
        .filter((q) => !seen.has(q.code) && !!seen.add(q.code))
        .map((q) =>
          O(
            q.id,
            name(q),
            [X("duo-ally", { id: q.id, playerId, actorId: playerId })],
            q.code,
          ),
        );
      ports.choose(s, "Dynamic Duo", "Choose a Team-Up card.", options);
      break;
    }
    case "lc:duo-ally": {
      const view = seatView(s, playerId);
      const take = (id: string) => {
        for (const zone of [view.player.deck, view.player.discard]) {
          const i = zone.findIndex((q) => q.id === id);
          if (i >= 0) return zone.splice(i, 1)[0];
        }
        return undefined;
      };
      const teamUp = take(String(e.id));
      if (!teamUp) break;
      view.player.hand.push(teamUp);
      const names = teamUpNames(card(teamUp));
      const pool = [...view.player.deck, ...view.player.discard].filter(
        (q) => card(q).type_code === "ally" && names.includes(name(q)),
      );
      if (!pool.length) {
        ports.log(s, `Dynamic Duo adds ${name(teamUp)} to your hand.`, "good");
        ports.shuffleDeck(s, playerId);
        break;
      }
      const seen = new Set<string>();
      ports.choose(
        s,
        "Dynamic Duo",
        `Choose an ally named by ${name(teamUp)}'s Team-Up keyword.`,
        pool
          .filter((q) => !seen.has(q.code) && !!seen.add(q.code))
          .map((q) =>
            O(q.id, name(q), [X("duo-take", { id: q.id, playerId })], q.code),
          ),
      );
      break;
    }
    case "lc:duo-take": {
      const view = seatView(s, playerId);
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          view.player.hand.push(zone.splice(i, 1)[0]);
          break;
        }
      }
      ports.log(
        s,
        "Dynamic Duo adds a Team-Up card and its ally to your hand.",
        "good",
      );
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "lc:bond-heal": {
      // Heal a total of 3 damage from among Jessica Jones and Luke Cage,
      // 1 at a time.
      const left = Number(e.left || 0);
      if (left <= 0) break;
      const options: Option[] = [];
      for (const seat of playerOrder(s)) {
        const title = ports.heroName(s, seat.id);
        if (
          (title === "Luke Cage" || title === "Jessica Jones") &&
          ports.remainingHP(s, `hero:${seat.id}`) <
            ports.identityMaxHP(s, seat.id)
        )
          options.push(
            O(`hero:${seat.id}`, title, [
              E("heal", { target: `hero:${seat.id}`, amount: 1 }),
              X("bond-heal", { left: left - 1, playerId, actorId: playerId }),
            ]),
          );
      }
      for (const q of allInPlay(s))
        if (
          card(q).type_code === "ally" &&
          (name(q) === "Luke Cage" || name(q) === "Jessica Jones") &&
          q.damage > 0
        )
          options.push(
            O(
              q.id,
              name(q),
              [
                E("heal", { target: q.id, amount: 1 }),
                X("bond-heal", { left: left - 1, playerId, actorId: playerId }),
              ],
              q.code,
            ),
          );
      if (!options.length) break;
      ports.choose(
        s,
        "Unbreakable Bond",
        `Heal 1 damage from Jessica Jones or Luke Cage (${left} left).`,
        options,
      );
      break;
    }
    case "lc:size": {
      const target = String(e.target || "");
      const enemyHP = ports.remainingHP(s, target);
      const big =
        ports.hasTrait(s, "hero", "Giant") ||
        ports.remainingHP(s, `hero:${s.activePlayerId}`) > enemyHP;
      ports.queue(
        s,
        E("damage", {
          target,
          amount: big ? SIZE_DAMAGE_BIG : SIZE_DAMAGE,
          source: "hero",
          attack: true,
          attackInitiated: true,
        }),
      );
      break;
    }
    case "lc:attach": {
      // Cruisin' for a Bruisin' attaches to a minion, Black Belt to a
      // friendly character.
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p || p.attachedTo) break;
      const targets = lukeCageAttachmentTargets(s, p, ports.heroName) || [];
      if (!targets.length) {
        ports.discardPiece(s, p.id);
        break;
      }
      ports.choose(
        s,
        name(p),
        p.code === CRUISIN
          ? "Attach to a minion."
          : "Attach to a friendly character.",
        targets.map((t) =>
          O(
            t.id,
            t.label,
            [
              X("attach-to", {
                id: p.id,
                target: t.id,
                played: e.played,
                playerId,
              }),
            ],
            t.code,
          ),
        ),
      );
      break;
    }
    case "lc:attach-to": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p) break;
      p.attachedTo = String(e.target);
      ports.log(
        s,
        `${name(p)} attaches to ${String(e.target).startsWith("hero:") ? ports.heroName(s, String(e.target).slice(5)) : name(allInPlay(s).find((q) => q.id === e.target) || s.minions.find((q) => q.id === e.target)!)}.`,
      );
      // Cruisin' for a Bruisin' (Response): after you play it, engage the
      // attached minion.
      if (p.code === CRUISIN && e.played && live(s, p))
        ports.queue(
          s,
          optional(
            "Cruisin' for a Bruisin'",
            "Engage the attached minion?",
            [X("engage", { id: e.target, playerId })],
            { actorId: playerId, mandatory: false },
          ),
        );
      break;
    }
    case "lc:engage":
      if (s.minions.some((m) => m.id === e.id))
        ports.engage(s, String(e.id), playerId);
      break;
    case "lc:formation": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p || p.counters <= 0) break;
      const defenders = allInPlay(s).filter(
        (q) =>
          card(q).type_code === "ally" && ports.hasTrait(s, q.id, "Defender"),
      );
      if (!defenders.length) break;
      ports.choose(
        s,
        "Defensive Formation",
        "Give a Defender ally a tough status card.",
        defenders.map((q) =>
          O(
            q.id,
            name(q),
            [
              E("exhaust", { id: p.id }),
              X("formation-counter", { id: p.id }),
              E("status", { target: q.id, status: "tough" }),
            ],
            q.code,
          ),
        ),
      );
      break;
    }
    case "lc:formation-counter": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p) break;
      p.counters = Math.max(0, p.counters - 1);
      // Uses: with no counters left, it is discarded.
      if (p.counters === 0) ports.discardPiece(s, p.id);
      break;
    }
    case "lc:rage": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (p) p.counters = (p.counters || 0) + 1;
      break;
    }
    case "lc:jaws-pay":
      ports.pay(
        s,
        2,
        ["mental", "mental"],
        [X("jaws-discard", { id: e.id })],
        "Augmented Jaws",
        true,
      );
      break;
    case "lc:jaws-discard":
      if (s.attachments.some((q) => q.id === e.id)) {
        ports.discardPiece(s, String(e.id));
        ports.log(s, "Augmented Jaws is discarded.", "good");
      }
      break;
    case "lc:jaws-attach": {
      // Augmented Jaws: attach to Cottonmouth, otherwise to the villain.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const cottonmouth = s.minions.find((m) => m.code === COTTONMOUTH);
      const target = cottonmouth?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      ports.log(
        s,
        `Augmented Jaws attaches to ${cottonmouth ? name(cottonmouth) : name(s.villain)}.`,
        "bad",
      );
      break;
    }
    case "lc:cottonmouth": {
      // He attacks the same character 2 additional times (Limit once per
      // phase).
      const p = s.minions.find((m) => m.id === e.id);
      if (!p) break;
      s.flags[`lcCottonmouth:${p.id}`] = phaseKey(s);
      const target = String(e.targetId || `hero:${playerId}`);
      const still = target.startsWith("hero:")
        ? alive(s, target.slice(5))
        : allInPlay(s).some((q) => q.id === target);
      if (!still) break;
      ports.log(
        s,
        "Cottonmouth attacks the same character 2 more times.",
        "bad",
      );
      // The second additional attack follows the first.
      ports.queue(
        s,
        X("cottonmouth-again", { id: p.id, playerId, targetId: target }),
      );
      ports.attackCharacter(s, p.id, playerId, target);
      break;
    }
    case "lc:cottonmouth-again": {
      const target = String(e.targetId);
      const still =
        s.minions.some((m) => m.id === e.id) &&
        (target.startsWith("hero:")
          ? alive(s, target.slice(5))
          : allInPlay(s).some((q) => q.id === target));
      if (still) ports.attackCharacter(s, String(e.id), playerId, target);
      break;
    }
    case "lc:cottonmouth-deal": {
      // Boost: deal Cottonmouth to the Luke Cage player as a facedown
      // encounter card.
      const p = e.piece as Piece;
      const luke = playerOrder(s).find(
        (seat) =>
          seatView(s, seat.id).heroId === LUKE_CAGE_ID && !seat.eliminated,
      );
      if (!luke) break;
      ports.dealFacedown(s, p, luke.id);
      ports.log(
        s,
        "Cottonmouth is dealt to the Luke Cage player as a facedown encounter card.",
        "bad",
      );
      break;
    }
    case "lc:whispers": {
      // Discard encounter cards until a Serpent Society minion is
      // discarded, then reveal it.
      for (let i = 0; i < 200; i++) {
        const { piece, emptied } = ports.discardTop(s);
        if (
          piece &&
          card(piece).type_code === "minion" &&
          (traitsOf(piece).includes(SERPENT_SOCIETY) ||
            ports.hasTrait(s, piece.id, SERPENT_SOCIETY))
        ) {
          ports.log(s, `Venomous Whispers reveals ${name(piece)}.`, "bad");
          ports.reveal(s, piece, playerId);
          break;
        }
        if (!piece || emptied) {
          ports.log(s, "Venomous Whispers finds no Serpent Society minion.");
          break;
        }
      }
      break;
    }
    case "lc:sidewinder": {
      // Discard the top card of the encounter deck; with a Boost ability,
      // Sidewinder is dealt to the attacking player facedown.
      const { piece } = ports.discardTop(s);
      const p = s.minions.find((m) => m.id === e.id);
      if (!piece || !p) break;
      if (hasBoostAbility(piece) && alive(s, playerId)) {
        ports.log(
          s,
          `Sidewinder discards ${name(piece)}, with a Boost ability: he is dealt to the attacking player facedown.`,
          "bad",
        );
        s.minions = s.minions.filter((m) => m.id !== p.id);
        for (const a of [...s.attachments].filter((q) => q.attachedTo === p.id))
          ports.discardPiece(s, a.id);
        ports.dealFacedown(s, p, playerId);
      } else ports.log(s, `Sidewinder discards ${name(piece)}.`);
      break;
    }
    case "lc:valkyrie": {
      // Discard Valkyrie (a cost); the ally is healed to 1 hit point and is
      // not defeated.
      const valkyrie = allInPlay(s).find((q) => q.id === e.id);
      if (!valkyrie || !allInPlay(s).some((q) => q.id === e.ally)) break;
      ports.discardPiece(s, valkyrie.id);
      ports.saveAlly(s, String(e.ally));
      ports.log(
        s,
        "Valkyrie is discarded: the ally is healed to 1 hit point instead of being defeated.",
        "good",
      );
      break;
    }
    case "lc:injury-remove": {
      const view = seatView(s, playerId);
      const i = view.player.inPlay.findIndex((q) => q.id === e.id);
      if (i < 0) break;
      const [p] = view.player.inPlay.splice(i, 1);
      s.removed.push(p);
      ports.log(s, "Internal Injury is removed from the game.", "good");
      break;
    }
    default:
      return false;
  }
  return true;
}
