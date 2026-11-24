/**
 * Civil War's heroes and their starter decks. Tigra and Greer Nelson, her
 * signature cards, In Too Deep and The Hood's nemesis set, with the
 * aggression and basic cards of her starter deck; Hulkling and Teddy Altman,
 * his signature cards, Complicated Lineage and Super Skrull's nemesis set,
 * with the protection and basic cards of his starter deck.
 *
 * Rules: the printed card texts. Tigra's hero side takes guard from each
 * minion with a copy of Hunted attached. Hunted's additional cost puts a
 * minion of the player's choice from the encounter deck or discard pile into
 * play engaged with them; Hunted then attaches to it and stuns it. Hulkling
 * wears one Shapeshift upgrade at a time: one entering play under his control
 * discards the others and readies him, and Teddy Altman cannot have a second
 * one in play. The exact reprints in CW_HEROES_REPRINTS resolve through their
 * native rules codes; Energy, Genius, Strength and Tackle were already
 * native.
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

export const TIGRA_ID = "tigra";
export const TIGRA_HERO = "56001a";
export const GREER_NELSON = "56001b";
export const MOON_KNIGHT = "56002";
export const PRECINCT_HQ = "56003";
export const CATS_HEAD_AMULET = "56004";
export const SHARP_CLAWS = "56005";
export const CAT_LIKE_REFLEXES = "56006";
export const HUNTED = "56007";
export const TOOTH_AND_CLAW = "56008";
export const FELINE_SENSES = "56009";
export const IN_TOO_DEEP = "56023";
export const THE_HOOD = "56024";
export const CRIMINAL_UNDERWORLD = "56025";
export const HOODS_MANTLE = "56026";
export const MADAME_MASQUE = "56027";
export const JIGSAW = "56028";
// Aggression and basic cards of Tigra's starter deck.
export const TWO_GUN_KID = "56010";
export const AIR_COVER = "56012";
export const AGGRESSIVE_CONDITIONING = "56013";
export const COUP_DE_GRACE = "56016";
export const SAVAGE_STRIKE = "56017";
export const YELLOW_JACKET = "56019";
// Hulkling, his signature cards, Complicated Lineage and Super Skrull.
export const HULKLING_ID = "hulkling";
export const HULKLING_HERO = "56029a";
export const TEDDY_ALTMAN = "56029b";
export const WICCAN = "56030";
export const ALTMAN_RESIDENCE = "56031";
export const WINGED_SHAPE = "56032";
export const HULK_SHAPE = "56033";
export const ARMORED_SHAPE = "56034";
export const IMITATION_SHAPE = "56035";
export const ALIEN_PHYSIOLOGY = "56036";
export const SHAPESHIFTER_STRIKE = "56037";
export const ARMORED_DEFENSE = "56038";
export const IMPERSONATION = "56039";
export const SHAPESHIFTER = "56040";
export const COMPLICATED_LINEAGE = "56054";
export const SUPER_SKRULL = "56055";
export const SKRULL_BUSINESS = "56056";
export const FANTASTIC_POWERS = "56057";
export const COMING_WITH_ME = "56058";
// Protection and basic cards of Hulkling's starter deck.
export const PATRIOT = "56041";
export const HIDDEN_BASE = "56043";
export const EXCELSIOR = "56045";
export const DEFENSIVE_CONDITIONING = "56046";
export const ALL_DAY = "56047";
export const CUTS_BOTH_WAYS = "56050";
export const IRON_LAD = "56052";

/** Exact reprints that resolve through the native rules code. */
export const CW_HEROES_REPRINTS: readonly (readonly [string, string])[] = [
  ["56011", "04040"],
  ["56014", "46014"],
  ["56015", "19030"],
  ["56018", "21046"],
  // Brother Voodoo, The Night Nurse, Taunt, Preservation and Assess the
  // Situation in Hulkling's starter deck.
  ["56042", "09012"],
  ["56044", "09019"],
  ["56048", "42016"],
  ["56051", "21064"],
  ["56053", "12033"],
];
export const TIGRA_SCRIPT_CODES: readonly string[] = [
  TIGRA_HERO,
  GREER_NELSON,
  MOON_KNIGHT,
  PRECINCT_HQ,
  CATS_HEAD_AMULET,
  SHARP_CLAWS,
  CAT_LIKE_REFLEXES,
  HUNTED,
  TOOTH_AND_CLAW,
  FELINE_SENSES,
  IN_TOO_DEEP,
  THE_HOOD,
  CRIMINAL_UNDERWORLD,
  HOODS_MANTLE,
  MADAME_MASQUE,
  JIGSAW,
];
export const HULKLING_SCRIPT_CODES: readonly string[] = [
  HULKLING_HERO,
  TEDDY_ALTMAN,
  WICCAN,
  ALTMAN_RESIDENCE,
  WINGED_SHAPE,
  HULK_SHAPE,
  ARMORED_SHAPE,
  IMITATION_SHAPE,
  ALIEN_PHYSIOLOGY,
  SHAPESHIFTER_STRIKE,
  ARMORED_DEFENSE,
  IMPERSONATION,
  SHAPESHIFTER,
  COMPLICATED_LINEAGE,
  SUPER_SKRULL,
  SKRULL_BUSINESS,
  FANTASTIC_POWERS,
  COMING_WITH_ME,
];
export const CW_PACK_SCRIPT_CODES: readonly string[] = [
  TWO_GUN_KID,
  AIR_COVER,
  AGGRESSIVE_CONDITIONING,
  COUP_DE_GRACE,
  SAVAGE_STRIKE,
  YELLOW_JACKET,
  PATRIOT,
  HIDDEN_BASE,
  EXCELSIOR,
  DEFENSIVE_CONDITIONING,
  ALL_DAY,
  CUTS_BOTH_WAYS,
  IRON_LAD,
];
export const CW_HEROES_SCRIPT_CODES: readonly string[] = [
  ...TIGRA_SCRIPT_CODES,
  ...HULKLING_SCRIPT_CODES,
  ...CW_PACK_SCRIPT_CODES,
  ...CW_HEROES_REPRINTS.map(([code]) => code),
];

export interface CwHeroesTarget {
  id: string;
  label: string;
  code?: string;
}
export interface CwHeroesPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle the active player's deck. */
  shuffleDeck(s: GameState): void;
  enemies(s: GameState, attack: boolean): CwHeroesTarget[];
  schemes(s: GameState, thwart: boolean): CwHeroesTarget[];
  /** Resolve attack effects; a stunned identity removes its stun instead. */
  attack(s: GameState, effects: Effect[], after: Effect[]): void;
  heroName(s: GameState, playerId: string): string;
  hasTrait(s: GameState, id: string, trait: string): boolean;
  cardCost(s: GameState, p: Piece): number;
  canPayCard(s: GameState, p: Piece): boolean;
  canStatus(
    s: GameState,
    id: string,
    status: "stunned" | "confused" | "tough",
  ): boolean;
  canAttach(s: GameState, p: Piece, target: string): boolean;
  /** Defeat the enemy as an attack's outcome would (Coup de Grâce). */
  defeat(s: GameState, id: string, source: string): void;
  /** The player's own reveal of an encounter card. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Put the card into play under any player's control. */
  transferControl(s: GameState, id: string, playerId: string): void;
  /** The identity can change to alter-ego form now. */
  canFlip(s: GameState): boolean;
  /** Discard cards from the top of the player's own deck, through the
   * native deck rules; returns the discarded cards. */
  discardPlayerTop(s: GameState, playerId: string, count: number): Piece[];
  /** The active identity's current DEF. */
  heroDefense(s: GameState): number;
  /** The active identity can be declared the defender of this attack. */
  canDefend(s: GameState): boolean;
  /** The active identity's maximum hit points. */
  maxHP(s: GameState): number;
  /** An ally's current THW or ATK. */
  allyPower(s: GameState, p: Piece, kind: "attack" | "thwart"): number;
  /** The set code of the active player's identity. */
  identitySet(s: GameState): string | undefined;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const H = (type: string, args: Record<string, unknown> = {}) =>
  E(`cwh:${type}`, args);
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
const own = (s: GameState, code: string) =>
  s.player.inPlay.filter((p) => p.code === code && live(s, p));
const engaged = (s: GameState, playerId: string) =>
  s.minions.filter((m) => m.engagedWith === playerId && !m.pendingDefeat);
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  extra: Record<string, unknown> = {},
) => E("optional", { title, text, effects, ...extra });

/** A Tigra player whose hero side's printed text is active. */
function tigraHeroActive(s: GameState): boolean {
  return playerOrder(s).some((seat) => {
    if (seat.heroId !== TIGRA_ID) return false;
    const view = seatView(s, seat);
    return view.player.form === "hero" && !identityTextBlank(view);
  });
}
/** Hunted cards attached to this minion. */
function huntedOn(s: GameState, id: string): Piece[] {
  return allInPlay(s).filter(
    (p) => p.code === HUNTED && p.attachedTo === id && live(s, p),
  );
}
const isShapeshift = (p: Piece | string) =>
  card(p).type_code === "upgrade" && traitsOf(p).includes("Shapeshift");
/** The Shapeshift upgrades the active player controls. */
const shapes = (s: GameState) => s.player.inPlay.filter((p) => isShapeshift(p));
/** Hulkling cards: the identity-specific cards of Hulkling's set. */
const hulklingCard = (p: Piece | string) => card(p).set_code === HULKLING_ID;
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
/** The printed resource types among these cards. */
function resourceTypes(pieces: Piece[]): string[] {
  return (["energy", "mental", "physical", "wild"] as const).filter((r) =>
    pieces.some((p) => (card(p)[`resource_${r}`] || 0) > 0),
  );
}
/** Fantastic Powers cards attached to this minion. */
function fantasticOn(s: GameState, id: string): Piece[] {
  return s.attachments.filter(
    (a) => a.code === FANTASTIC_POWERS && a.attachedTo === id && live(s, a),
  );
}
/** "+X ATK for this attack", carried into a pending initiation window. */
function addAttackModifier(s: GameState, attackerId: string, n: number) {
  const a = s.attack;
  if (!a || a.attacker !== attackerId || !n) return;
  a.modifier = (a.modifier || 0) + n;
  const carry = (q: Effect) => {
    if (
      q.type === "enemyAttackInitiationWindow" &&
      q.attacker === attackerId &&
      typeof q.modifier === "number"
    )
      q.modifier += n;
    for (const next of (q.after as Effect[] | undefined) || []) carry(next);
  };
  for (const q of s.queue) carry(q);
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Tigra: each minion with a copy of Hunted attached loses guard. */
export function cwhLosesGuard(s: GameState, p: Pick<Piece, "id">): boolean {
  if (!s.minions.some((m) => m.id === p.id)) return false;
  return huntedOn(s, p.id).length > 0 && tigraHeroActive(s);
}
/** What each Shapeshift upgrade gives Hulkling. */
const SHAPE_STATS: Record<
  string,
  { attack: number; thwart: number; defense: number }
> = {
  [WINGED_SHAPE]: { attack: 1, thwart: 1, defense: 1 },
  [HULK_SHAPE]: { attack: 2, thwart: 0, defense: 1 },
  [ARMORED_SHAPE]: { attack: 1, thwart: 0, defense: 2 },
  [IMITATION_SHAPE]: { attack: 0, thwart: 2, defense: 0 },
};
/** Aggressive Conditioning (+1 ATK) and Defensive Conditioning (+1 DEF) for
 * their controller's hero, and the Shapeshift upgrades on Hulkling. */
export function cwhHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero") return stats;
  let { attack, thwart, defense } = stats;
  if (own(s, AGGRESSIVE_CONDITIONING).length) attack += 1;
  if (own(s, DEFENSIVE_CONDITIONING).length) defense += 1;
  if (s.heroId === HULKLING_ID)
    for (const p of shapes(s)) {
      const bonus = live(s, p) ? SHAPE_STATS[p.code] : undefined;
      if (!bonus) continue;
      attack += bonus.attack;
      thwart += bonus.thwart;
      defense += bonus.defense;
    }
  return attack === stats.attack &&
    thwart === stats.thwart &&
    defense === stats.defense
    ? stats
    : { ...stats, attack, thwart, defense };
}
/** Aggressive and Defensive Conditioning: you get +3 hit points. */
export function cwhMaxHP(s: GameState): number {
  return (
    (own(s, AGGRESSIVE_CONDITIONING).length ? 3 : 0) +
    (own(s, DEFENSIVE_CONDITIONING).length ? 3 : 0)
  );
}
/** The cards whose hit points change the identity's when they enter play. */
export function cwhRaisesHitPoints(p: Piece): boolean {
  return (
    p.code === AGGRESSIVE_CONDITIONING || p.code === DEFENSIVE_CONDITIONING
  );
}
/** Armored Shape (Hulkling gains retaliate 1) and Cuts Both Ways (you gain
 * retaliate 1 until the end of the phase). */
export function cwhHeroRetaliate(s: GameState): number {
  const armored =
    s.player.form === "hero" &&
    s.heroId === HULKLING_ID &&
    own(s, ARMORED_SHAPE).length
      ? 1
      : 0;
  return armored + Number(s.flags[`cwhCuts:${phaseKey(s)}`] || 0);
}
/** Winged Shape: Hulkling gains the Aerial trait. */
export function cwhHasTrait(
  s: GameState,
  target: string,
  trait: string,
): boolean {
  if (trait.replace(/\.$/, "") !== "Aerial") return false;
  const playerId =
    target === "hero"
      ? s.activePlayerId
      : target.startsWith("hero:")
        ? target.slice(5)
        : "";
  if (!playerId || !alive(s, playerId)) return false;
  const view = seatView(s, playerId);
  return (
    view.heroId === HULKLING_ID &&
    view.player.form === "hero" &&
    own(view, WINGED_SHAPE).length > 0
  );
}
/** Fantastic Powers: the attached minion gets +3 hit points. */
export function cwhHealth(s: GameState, p: Pick<Piece, "id">): number {
  if (!s.minions.some((m) => m.id === p.id)) return 0;
  return fantasticOn(s, p.id).length * 3;
}
/** Fantastic Powers: the attached minion gains retaliate 1. */
export function cwhEnemyRetaliate(s: GameState, p: Pick<Piece, "id">): number {
  if (!s.minions.some((m) => m.id === p.id)) return 0;
  return fantasticOn(s, p.id).length;
}
/** Tooth and Claw costs 1 less for each minion engaged with you. */
export function cwhCostModifier(s: GameState, c: Card): number {
  if (c.code !== TOOTH_AND_CLAW) return 0;
  return -Math.min(card(c.code).cost || 0, engaged(s, s.activePlayerId).length);
}
/** Criminal Underworld: each Criminal minion cannot take damage. */
export function cwhImmune(s: GameState, target: string): boolean {
  const minion = s.minions.find((m) => m.id === target);
  if (!minion || !traitsOf(minion).includes("Criminal")) return false;
  return s.sideSchemes.some(
    (q) => q.code === CRIMINAL_UNDERWORLD && live(s, q),
  );
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Minions that Hunted's additional cost or Moon Knight can find. */
function findableMinions(s: GameState): Piece[] {
  return [...s.encounter.deck, ...s.encounter.discard].filter(
    (p) => card(p).type_code === "minion",
  );
}
/** One option per distinct printing, with where it is found. */
function minionOptions(s: GameState, make: (p: Piece) => Effect[]): Option[] {
  const seen = new Set<string>();
  const out: Option[] = [];
  for (const [zone, label] of [
    [s.encounter.deck, "encounter deck"],
    [s.encounter.discard, "encounter discard pile"],
  ] as [Piece[], string][])
    for (const p of zone) {
      if (card(p).type_code !== "minion") continue;
      const key = `${p.code}:${label}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(O(p.id, `${name(p)} · from the ${label}`, make(p), p.code));
    }
  return out;
}
export function cwhPlayRestriction(
  s: GameState,
  p: Piece,
  ports: CwHeroesPorts,
): string | null {
  // Teddy Altman: you cannot have more than 1 Shapeshift upgrade in play.
  if (
    isShapeshift(p) &&
    s.heroId === HULKLING_ID &&
    s.player.form === "alter" &&
    !identityTextBlank(s) &&
    shapes(s).length
  )
    return "Teddy Altman cannot have more than 1 Shapeshift upgrade in play.";
  switch (p.code) {
    case ARMORED_DEFENSE:
    case ALL_DAY:
    case CUTS_BOTH_WAYS:
      return `Play ${name(p)} when an enemy attacks.`;
    case HUNTED:
      return findableMinions(s).length
        ? null
        : "Hunted's additional cost needs a minion in the encounter deck or discard pile.";
    case SAVAGE_STRIKE:
      return "Play Savage Strike in your basic attack's interrupt window.";
    case COUP_DE_GRACE:
      return coupTargets(s, ports).length
        ? null
        : "Coup de Grâce needs a non-Elite minion with an upgrade attached.";
    case YELLOW_JACKET:
      return ports.hasTrait(s, "hero", "Avenger")
        ? null
        : "Play Yellow Jacket only if you have the Avenger trait.";
    case AIR_COVER:
      return own(s, AIR_COVER).length ? "Max 1 Air Cover per player." : null;
  }
  return null;
}
/** Hunted: search the encounter deck and discard pile for a minion and put
 * it into play engaged with you, committed with the payment. */
export function cwhAdditionalCostOptions(
  s: GameState,
  p: Piece,
): Option[] | null {
  if (p.code !== HUNTED || s.flags[`cwhHunted:${p.id}`] !== undefined)
    return null;
  return minionOptions(s, (m) => [
    H("hunted-cost", {
      eventId: p.id,
      id: m.id,
      playerId: s.activePlayerId,
    }),
  ]);
}
/** Hunted waits in resolving while its additional cost is paid, out of
 * reach of anything that would discard it from the hand. */
export function cwhStagedPlay(s: GameState, p: Piece): boolean {
  return (
    p.code === HUNTED &&
    s.flags[`cwhHunted:${p.id}`] !== undefined &&
    s.resolving.some((q) => q.id === p.id)
  );
}
/** Non-Elite minions with an upgrade attached (Coup de Grâce). */
function coupTargets(s: GameState, ports: CwHeroesPorts) {
  return ports
    .enemies(s, true)
    .filter(
      (t) =>
        s.minions.some((m) => m.id === t.id) &&
        !ports.hasTrait(s, t.id, "Elite") &&
        allInPlay(s).some(
          (q) => q.attachedTo === t.id && card(q).type_code === "upgrade",
        ),
    );
}
export function cwhEvent(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case TOOTH_AND_CLAW:
      return [H("tooth")];
    case FELINE_SENSES:
      return [H("feline")];
    case COUP_DE_GRACE:
      return [H("coup")];
    case SHAPESHIFTER_STRIKE:
      return [H("strike")];
    case IMPERSONATION:
      return [H("impersonation")];
    case SHAPESHIFTER:
      return [H("shape-search", { source: SHAPESHIFTER })];
  }
  return null;
}
/** Identity-specific events in the player's deck and discard pile. */
function identityEvents(s: GameState, ports: CwHeroesPorts): Piece[] {
  const set = ports.identitySet(s);
  return [...s.player.deck, ...s.player.discard].filter(
    (q) => !!set && card(q).type_code === "event" && card(q).set_code === set,
  );
}
/** Entry abilities of the heroes' and their starter decks' cards. */
export function cwhEntered(
  s: GameState,
  p: Piece,
  ports: CwHeroesPorts,
  fromHand = false,
): Effect[] {
  // Uses: the counters are placed as the card enters play.
  if (p.code === AIR_COVER) p.counters = 2;
  if (p.code === HIDDEN_BASE) p.counters = 3;
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  if (isShapeshift(p)) {
    // Chosen Shape: discard each other Shapeshift upgrade, ready Hulkling.
    const view = seatView(s, playerId);
    return view.heroId === HULKLING_ID &&
      view.player.form === "hero" &&
      !identityTextBlank(view)
      ? [H("chosen-shape", { id: p.id, playerId, actorId: playerId })]
      : [];
  }
  switch (p.code) {
    case WICCAN:
      // After you play Wiccan from your hand: an identity-specific event.
      return fromHand && identityEvents(s, ports).length
        ? [
            optional(
              name(p),
              "Search your deck and discard pile for an identity-specific event?",
              [H("wiccan", { actorId: playerId })],
              { actorId: playerId, sourceId: p.id },
            ),
          ]
        : [];
    case HUNTED:
      return p.attachedTo ? [] : [H("hunted-attach", { id: p.id, playerId })];
    case MOON_KNIGHT:
      // Forced Response: find a minion, engaged, stunned and confused.
      return [H("moon-knight", { playerId, actorId: playerId })];
    case YELLOW_JACKET:
      return s.player.deck.length
        ? [
            optional(
              name(p),
              "Search the top 5 cards of your deck for an upgrade?",
              [H("yellow-jacket", { actorId: playerId })],
              { actorId: playerId, sourceId: p.id },
            ),
          ]
        : [];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Actions and resources
// ---------------------------------------------------------------------------

export function cwhAbilityOptions(
  s: GameState,
  id: string,
  ports: CwHeroesPorts,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  if (["hero", "identity"].includes(id)) {
    if (s.player.form !== "alter" || identityTextBlank(s)) return [];
    const searchable = [...s.player.deck, ...s.player.discard];
    // Greer Nelson's Undercover Work (once per round).
    if (
      s.heroId === TIGRA_ID &&
      s.flags.cwhUndercoverRound !== s.round &&
      searchable.some((q) => q.code === HUNTED)
    )
      return [
        O(
          "undercover",
          "Undercover Work · search your deck and discard pile for Hunted",
          [H("undercover")],
          GREER_NELSON,
        ),
      ];
    // Teddy Altman's Shape-Changer (limit once per round).
    if (
      s.heroId === HULKLING_ID &&
      s.flags.cwhShapeChangerRound !== s.round &&
      searchable.some((q) => isShapeshift(q))
    )
      return [
        O(
          "shape-changer",
          "Shape-Changer · search your deck and discard pile for a Shapeshift upgrade",
          [H("shape-search", { source: TEDDY_ALTMAN })],
          TEDDY_ALTMAN,
        ),
      ];
    return [];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  // Altman Residence (Alter-Ego Action): heal Teddy Altman and shuffle a
  // Hulkling card from the discard pile into the deck.
  if (
    p.code === ALTMAN_RESIDENCE &&
    !p.exhausted &&
    s.player.form === "alter" &&
    ((s.heroId === HULKLING_ID && s.player.hp < ports.maxHP(s)) ||
      s.player.discard.some((q) => hulklingCard(q)))
  )
    return [
      O(
        "residence",
        "Altman Residence · heal 2 damage and shuffle 1 Hulkling card into your deck",
        [E("exhaust", { id }), H("residence", { source: p.id })],
        p.code,
      ),
    ];
  if (
    p.code === PRECINCT_HQ &&
    !p.exhausted &&
    s.player.form === "alter" &&
    ports.schemes(s, false).length
  ) {
    const n = 1 + engaged(s, s.activePlayerId).length;
    return [
      O(
        "precinct",
        `Precinct HQ · remove ${n} threat from a scheme`,
        [E("exhaust", { id }), H("precinct", { amount: n, source: p.id })],
        p.code,
      ),
    ];
  }
  return [];
}
/** Cat's Head Amulet: a physical resource for each minion engaged with you,
 * up to 3. Alien Physiology: a wild resource, two for a Hulkling card. */
export function cwhResourceSources(
  s: GameState,
  targetCode?: string,
): PaymentSource[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  const n = Math.min(3, engaged(s, s.activePlayerId).length);
  const amulets: PaymentSource[] = !n
    ? []
    : own(s, CATS_HEAD_AMULET)
        .filter((p) => !p.exhausted)
        .map((p) => ({
          id: p.id,
          code: p.code,
          name: name(p),
          kind: "ability",
          resources: Array(n).fill("physical"),
          description: `Exhaust Cat's Head Amulet · ${plural(n, "physical resource")}`,
        }));
  const wild = targetCode && hulklingCard(targetCode) ? 2 : 1;
  const physiology: PaymentSource[] = own(s, ALIEN_PHYSIOLOGY)
    .filter((p) => !p.exhausted)
    .map((p) => ({
      id: p.id,
      code: p.code,
      name: name(p),
      kind: "ability",
      resources: Array(wild).fill("wild"),
      description: `Exhaust Alien Physiology · ${wild === 2 ? "2 wild resources for a Hulkling card" : "1 wild resource"}`,
    }));
  return [...amulets, ...physiology];
}
export function cwhSpendResource(s: GameState, id: string): boolean {
  const p = [...own(s, CATS_HEAD_AMULET), ...own(s, ALIEN_PHYSIOLOGY)].find(
    (q) => q.id === id && !q.exhausted,
  );
  if (!p || deadpoolTriggeredBlocked(s)) return false;
  p.exhausted = true;
  return true;
}

// ---------------------------------------------------------------------------
// Timing windows
// ---------------------------------------------------------------------------

/** Tigra's On the Hunt, after the player phase begins. */
export function cwhPhaseBegan(s: GameState): Effect[] {
  if (
    s.heroId !== TIGRA_ID ||
    s.player.form !== "hero" ||
    identityTextBlank(s) ||
    deadpoolTriggeredBlocked(s) ||
    !engaged(s, s.activePlayerId).length
  )
    return [];
  const n = Math.min(3, engaged(s, s.activePlayerId).length);
  return [
    optional(
      "On the Hunt",
      `Draw ${plural(n, "card")}, 1 for each minion engaged with you?`,
      [H("on-the-hunt")],
      { image: TIGRA_HERO },
    ),
  ];
}
/** Sharp Claws (exhaust) and Savage Strike (from hand) as you make a basic
 * attack. */
export function cwhBasicAttackOptions(
  s: GameState,
  packet: Effect,
  after: Effect[],
  ports: CwHeroesPorts,
): Option[] {
  if (s.player.form !== "hero" || s.player.stunned || !packet.basic) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  const used: string[] = packet.cwhInterrupts || [];
  const out: Option[] = [];
  for (const p of own(s, SHARP_CLAWS))
    if (!p.exhausted && !used.includes(p.id))
      out.push(
        O(
          p.id,
          "Sharp Claws · exhaust: +1 ATK and overkill or piercing for this attack",
          [H("claws", { id: p.id, packet, after })],
          p.code,
        ),
      );
  for (const p of s.player.hand)
    if (
      p.code === SAVAGE_STRIKE &&
      !used.includes(p.id) &&
      ports.canPayCard(s, p)
    )
      out.push(
        O(
          p.id,
          "Savage Strike · +6 ATK and piercing for this attack",
          [H("savage-pay", { id: p.id, packet, after })],
          p.code,
        ),
      );
  return out;
}
/** Cat-Like Reflexes when you would take damage. */
export function cwhDamageOptions(
  s: GameState,
  packet: Effect | undefined,
  amount: number,
  after: Effect[],
): Option[] {
  if (amount <= 0 || s.player.form !== "hero" || s.player.tough) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  return own(s, CAT_LIKE_REFLEXES).map((p) =>
    O(
      p.id,
      `Cat-Like Reflexes · discard: prevent ${Math.min(3, amount)} damage`,
      [H("reflexes", { id: p.id, packet, amount: 3 }), ...after],
      p.code,
    ),
  );
}
/** Hunted: when its minion is defeated, ready Tigra. */
export function cwhMinionDefeated(s: GameState, p: Piece): Effect[] {
  return huntedOn(s, p.id).flatMap((q) => {
    const owner = controller(s, q.id)?.id;
    if (!owner || !alive(s, owner)) return [];
    const view = seatView(s, owner);
    if (view.heroId !== TIGRA_ID || !view.player.exhausted) return [];
    return [
      optional(
        name(q),
        `Ready ${name(TIGRA_HERO)}?`,
        [E("ready", { target: `hero:${owner}` })],
        { actorId: owner, image: q.code },
      ),
    ];
  });
}
/** Air Cover: after a minion enters play. Patriot: after it engages you. */
export function cwhMinionEntered(s: GameState, m: Piece): Effect[] {
  const cover = playerOrder(s).flatMap((seat) => {
    const view = seatView(s, seat);
    const covers = view.player.inPlay.filter(
      (p) =>
        p.code === AIR_COVER &&
        !p.exhausted &&
        (p.counters || 0) > 0 &&
        !isTextBlank(view, p),
    );
    if (!covers.length || deadpoolTriggeredBlocked(view)) return [];
    const tactics = [...view.player.deck, ...view.player.discard].filter(
      (p) => card(p).type_code === "upgrade" && traitsOf(p).includes("Tactic"),
    );
    if (!tactics.length) return [];
    return [
      optional(
        name(AIR_COVER),
        `Exhaust Air Cover and remove a fuel counter to search for a Tactic upgrade for ${name(m)}?`,
        [H("air-cover", { id: covers[0].id, minion: m.id, actorId: seat.id })],
        { actorId: seat.id, sourceId: covers[0].id },
      ),
    ];
  });
  return [
    ...cover,
    ...(m.engagedWith ? cwhMinionEngaged(s, m, m.engagedWith) : []),
  ];
}
/** Patriot: after you engage a minion, give Patriot a tough status card. */
export function cwhMinionEngaged(
  s: GameState,
  m: Piece,
  playerId: string,
): Effect[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (deadpoolTriggeredBlocked(view)) return [];
  return view.player.inPlay
    .filter((p) => p.code === PATRIOT && live(view, p) && !p.tough)
    .map((p) =>
      optional(
        name(p),
        `${name(m)} engages you: give Patriot a tough status card?`,
        [E("status", { target: p.id, status: "tough" })],
        { actorId: playerId, sourceId: p.id },
      ),
    );
}
/** Two-Gun Kid: his basic attack against 2 enemies. */
export function cwhAllyAttack(
  s: GameState,
  p: Piece,
  amount: number,
  ports: CwHeroesPorts,
): Effect[] | null {
  if (p.code !== TWO_GUN_KID || !live(s, p)) return null;
  if (ports.enemies(s, true).length < 2) return null;
  return [
    E("target", {
      group: "enemy",
      title: name(p),
      action: H("two-gun", { id: p.id, amount }),
    }),
  ];
}
/** Other Avenger allies Iron Lad can exhaust. */
function ironLadPartners(s: GameState, p: Piece, ports: CwHeroesPorts) {
  return s.player.inPlay.filter(
    (q) =>
      q.id !== p.id &&
      card(q).type_code === "ally" &&
      !q.exhausted &&
      ports.hasTrait(s, q.id, "Avenger"),
  );
}
/** Iron Lad: when he uses a basic power, another Avenger ally you control
 * can exhaust to add its matching power. */
export function cwhAllyBasicPower(
  s: GameState,
  p: Piece,
  kind: "attack" | "thwart",
  amount: number,
  ports: CwHeroesPorts,
): Effect[] | null {
  if (p.code !== IRON_LAD || !live(s, p) || deadpoolTriggeredBlocked(s))
    return null;
  if (!ironLadPartners(s, p, ports).length) return null;
  return [H("iron-lad", { id: p.id, kind, amount })];
}
const DEFENSE_EVENTS = [ARMORED_DEFENSE, ALL_DAY, CUTS_BOTH_WAYS];
/** Armored Defense, "I Can Do This All Day" and Cuts Both Ways: Hero
 * Interrupts (defense) when an enemy attacks, before any defender. */
export function cwhAttackInitiatedOptions(
  s: GameState,
  attackerId: string,
  sources: Piece[],
  ports: CwHeroesPorts,
): Option[] {
  const a = s.attack;
  if (!a || a.attacker !== attackerId || deadpoolTriggeredBlocked(s)) return [];
  if (a.defender && a.defender !== "none") return [];
  if (s.player.form !== "hero" || !ports.canDefend(s)) return [];
  const label = (p: Piece) =>
    p.code === ARMORED_DEFENSE
      ? `Armored Defense · deal ${ports.heroDefense(s)} damage to the attacker, then gain a tough status card`
      : p.code === ALL_DAY
        ? `"I Can Do This All Day" · defend without exhausting`
        : "Cuts Both Ways · gain retaliate 1 until the end of the phase";
  return sources
    .filter((p) => DEFENSE_EVENTS.includes(p.code) && ports.canPayCard(s, p))
    .map((p) =>
      O(
        `cwh-defense:${p.id}`,
        label(p),
        [H("defense-play", { piece: p, attacker: attackerId })],
        p.code,
      ),
    );
}
/** The Shapeshift upgrades' Hero Responses after you play an event. */
export function cwhAfterEventOptions(
  s: GameState,
  event: Piece,
  used: string[],
  after: Effect[],
  ports: CwHeroesPorts,
): Option[] {
  if (
    s.player.form !== "hero" ||
    card(event).type_code !== "event" ||
    deadpoolTriggeredBlocked(s)
  )
    return [];
  const again = (id: string) =>
    after.map((e) => ({ ...e, cwhUsed: [...used, id] }));
  const out: Option[] = [];
  for (const p of shapes(s)) {
    if (p.exhausted || used.includes(p.id) || !live(s, p)) continue;
    const respond = (label: string, effects: Effect[]) =>
      out.push(
        O(
          `cwh-shape:${p.id}`,
          `${name(p)} · exhaust: ${label}`,
          [E("exhaust", { id: p.id }), ...effects, ...again(p.id)],
          p.code,
        ),
      );
    if (p.code === WINGED_SHAPE && ports.schemes(s, false).length)
      respond("remove 2 threat from a scheme", [H("winged", { source: p.id })]);
    else if (p.code === HULK_SHAPE && ports.enemies(s, false).length)
      respond("deal 2 damage to an enemy", [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: 2, source: p.id }),
        }),
      ]);
    else if (
      p.code === ARMORED_SHAPE &&
      s.heroId === HULKLING_ID &&
      s.player.hp < ports.maxHP(s)
    )
      respond("heal 2 damage from Hulkling", [
        E("heal", { target: "hero", amount: 2 }),
      ]);
    else if (p.code === IMITATION_SHAPE)
      respond("draw 1 card", [E("draw", { amount: 1 })]);
  }
  return out;
}
/** Imitation Shape: when an enemy would attack you, it schemes instead. */
export function cwhSchemesInstead(
  s: GameState,
  enemyId: string,
  originalTarget?: string,
): boolean {
  if (
    originalTarget &&
    originalTarget !== "hero" &&
    !originalTarget.startsWith("hero:")
  )
    return false;
  const playerId = originalTarget?.startsWith("hero:")
    ? originalTarget.slice(5)
    : s.activePlayerId;
  if (!alive(s, playerId)) return false;
  if (enemyId !== s.villain?.id && !s.minions.some((m) => m.id === enemyId))
    return false;
  const view = seatView(s, playerId);
  return (
    !deadpoolTriggeredBlocked(view) && own(view, IMITATION_SHAPE).length > 0
  );
}
/** Super Skrull's Forced Interrupt when he attacks you. */
export function cwhAttackInitiated(
  s: GameState,
  id: string,
  playerId: string,
): Effect[] {
  const m = s.minions.find((q) => q.id === id && q.code === SUPER_SKRULL);
  if (!m || !live(s, m) || !alive(s, playerId)) return [];
  const target = s.attack?.originalTarget;
  if (target && target !== "hero" && !target.startsWith("hero:")) return [];
  return [H("super-skrull", { id: m.id, playerId, actorId: playerId })];
}
/** Skrull Business: after cards are discarded from the top of a player's
 * deck, they are placed facedown under it. */
export function cwhDiscardedTop(
  s: GameState,
  playerId: string,
  pieces: Piece[],
): Effect[] {
  if (!pieces.length) return [];
  const scheme = s.sideSchemes.find(
    (q) => q.code === SKRULL_BUSINESS && live(s, q),
  );
  if (!scheme) return [];
  return [
    H("skrull-business", {
      id: scheme.id,
      playerId,
      ids: pieces.map((p) => p.id),
    }),
  ];
}
/** Hidden Base (Alter-Ego Response): after you change form. */
export function cwhFormChanged(s: GameState): Effect[] {
  if (s.player.form !== "alter" || s.player.tough) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  const base = own(s, HIDDEN_BASE).find(
    (p) => !p.exhausted && (p.counters || 0) > 0,
  );
  if (!base) return [];
  return [
    optional(
      name(base),
      "Exhaust Hidden Base and remove a stronghold counter to give your identity a tough status card?",
      [H("hidden-base", { id: base.id, playerId: s.activePlayerId })],
      { actorId: s.activePlayerId, sourceId: base.id },
    ),
  ];
}

// ---------------------------------------------------------------------------
// Encounter cards: obligations and nemesis sets
// ---------------------------------------------------------------------------

/** In Too Deep and Complicated Lineage go to their identity's player,
 * whoever reveals them; without that player they finish resolving. */
export function cwhObligation(s: GameState, p: Piece): Effect[] | null {
  const heroId =
    p.code === IN_TOO_DEEP
      ? TIGRA_ID
      : p.code === COMPLICATED_LINEAGE
        ? HULKLING_ID
        : undefined;
  if (!heroId) return null;
  const owner = s.players.find(
    (seat) => seat.heroId === heroId && !seat.eliminated,
  );
  if (!owner) return [];
  return [
    H(p.code === IN_TOO_DEEP ? "obligation" : "lineage", {
      piece: p,
      playerId: owner.id,
      actorId: owner.id,
    }),
  ];
}
function criminalUnderworld(s: GameState): Piece | undefined {
  return s.sideSchemes.find((q) => q.code === CRIMINAL_UNDERWORLD);
}
/** When Revealed abilities and attachments. */
export function cwhEncounter(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case IN_TOO_DEEP:
    case COMPLICATED_LINEAGE:
      return cwhObligation(s, p);
    case HOODS_MANTLE:
      return s.resolving.some((q) => q.id === p.id)
        ? [H("mantle", { piece: p })]
        : [];
    case FANTASTIC_POWERS:
      // Both reveal passes can ask; the attachment resolves once.
      return s.resolving.some((q) => q.id === p.id) && !isTextBlank(s, p)
        ? [
            H("fantastic", {
              piece: p,
              playerId: s.activePlayerId,
              actorId: s.activePlayerId,
            }),
          ]
        : [];
    case COMING_WITH_ME:
      return isTextBlank(s, p)
        ? []
        : [
            H("coming", {
              playerId: s.activePlayerId,
              actorId: s.activePlayerId,
            }),
          ];
    case MADAME_MASQUE:
      return isTextBlank(s, p)
        ? []
        : [H("masque", { playerId: s.activePlayerId })];
  }
  return null;
}
/** Boost abilities. */
export function cwhBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== HOODS_MANTLE && p.code !== MADAME_MASQUE) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === HOODS_MANTLE) {
    const activation = s.attack || s.scheming;
    if (activation && !activation.retainedBoostIds?.includes(p.id))
      (activation.retainedBoostIds ||= []).push(p.id);
    return [H("mantle", { piece: p })];
  }
  // Madame Masque: 2 threat on Criminal Underworld, otherwise 2 boost icons.
  if (criminalUnderworld(s)) return [H("underworld", { amount: 2 })];
  const activation = s.attack || s.scheming;
  if (activation)
    (activation.boostValues ||= {})[p.id] = (card(p).boost || 0) + 2;
  return [];
}
/** After an enemy attack: The Hood's and Jigsaw's Forced Responses, Armored
 * Defense's tough status card and Excelsior's Response. */
export function cwhAfterAttack(
  s: GameState,
  receipt: {
    token: string;
    attackerId: string;
    damage: number;
    identityDamage: number;
    /** The player whose hero defended this attack. */
    defenderPlayerId?: string;
    /** Armored Defense players, given a tough status card after it. */
    toughAfter?: string[];
  },
): MutagenForcedResponse[] {
  const out: MutagenForcedResponse[] = [];
  for (const playerId of receipt.toughAfter || [])
    if (alive(s, playerId))
      out.push({
        id: `${receipt.token}:armored-defense:${playerId}`,
        title: name(ARMORED_DEFENSE),
        effects: [E("status", { target: `hero:${playerId}`, status: "tough" })],
      });
  const defender = receipt.defenderPlayerId;
  if (defender && alive(s, defender)) {
    const view = seatView(s, defender);
    const sword = view.player.inPlay.find(
      (q) => q.code === EXCELSIOR && live(view, q),
    );
    if (sword && !deadpoolTriggeredBlocked(view))
      out.push({
        id: `${receipt.token}:excelsior`,
        sourceId: sword.id,
        title: name(sword),
        effects: [
          H("excelsior", {
            id: sword.id,
            playerId: defender,
            actorId: defender,
          }),
        ],
      });
  }
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (!p || !live(s, p)) return out;
  if (p.code === THE_HOOD)
    out.push({
      id: `${receipt.token}:the-hood`,
      sourceId: p.id,
      title: name(p),
      effects: [H("underworld", { amount: 1 })],
    });
  if (p.code === JIGSAW && receipt.damage + receipt.identityDamage > 0)
    out.push({
      id: `${receipt.token}:jigsaw`,
      sourceId: p.id,
      title: name(p),
      effects: [H("underworld", { amount: 2 })],
    });
  return out;
}
/** The Hood's Mantle: after a basic attack against its enemy, spend
 * [energy][physical] to discard it. */
export function cwhAfterBasicAttack(
  s: GameState,
  targetId: string,
  ports: Pick<CwHeroesPorts, "canPay">,
): Effect[] {
  if (s.player.form !== "hero") return [];
  const mantle = s.attachments.find(
    (a) => a.code === HOODS_MANTLE && a.attachedTo === targetId && live(s, a),
  );
  if (!mantle || !ports.canPay(s, 2, ["energy", "physical"])) return [];
  return [
    optional(
      name(mantle),
      `Spend energy and physical to discard ${name(mantle)}?`,
      [H("mantle-pay", { id: mantle.id })],
      { actorId: s.activePlayerId, image: mantle.code },
    ),
  ];
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

function chooseScheme(
  s: GameState,
  ports: CwHeroesPorts,
  title: string,
  amount: number,
  thwart: Record<string, unknown>,
) {
  const list = ports.schemes(s, !!thwart.action);
  if (!list.length) return;
  const effect = (id: string) => E("thwart", { target: id, amount, ...thwart });
  if (list.length === 1) {
    ports.queue(s, effect(list[0].id));
    return;
  }
  ports.choose(
    s,
    title,
    "Choose a scheme.",
    list.map((t) =>
      O(t.id, `${t.label} · remove ${amount} threat`, [effect(t.id)], t.code),
    ),
  );
}
/** Attack-labeled damage to an enemy the player chooses. */
const enemyAttack = (title: string, amount: number) =>
  E("target", {
    group: "enemy",
    title,
    action: E("damage", {
      amount,
      attack: true,
      source: "hero",
      attackInitiated: true,
    }),
  });

export function resolveCwHeroesEffect(
  s: GameState,
  e: Effect,
  ports: CwHeroesPorts,
): boolean {
  if (!e.type.startsWith("cwh:")) return false;
  switch (e.type) {
    case "cwh:on-the-hunt": {
      const n = Math.min(3, engaged(s, s.activePlayerId).length);
      if (n) ports.queue(s, E("draw", { amount: n }));
      break;
    }
    case "cwh:undercover": {
      if (s.flags.cwhUndercoverRound === s.round) break;
      s.flags.cwhUndercoverRound = s.round;
      ports.revealHidden(s);
      const fromDeck = s.player.deck.find((q) => q.code === HUNTED);
      const fromDiscard = s.player.discard.find((q) => q.code === HUNTED);
      const take = (zone: "deck" | "discard") => [
        H("undercover-take", { zone }),
      ];
      if (fromDeck && fromDiscard)
        ports.choose(s, "Undercover Work", "Take Hunted from where?", [
          O("deck", "Hunted · from your deck", take("deck"), HUNTED),
          O(
            "discard",
            "Hunted · from your discard pile",
            take("discard"),
            HUNTED,
          ),
        ]);
      else if (fromDeck || fromDiscard)
        ports.queue(s, ...take(fromDeck ? "deck" : "discard"));
      else ports.shuffleDeck(s);
      break;
    }
    case "cwh:undercover-take": {
      const zone = e.zone === "discard" ? s.player.discard : s.player.deck;
      const i = zone.findIndex((q) => q.code === HUNTED);
      if (i >= 0) {
        s.player.hand.push(zone.splice(i, 1)[0]);
        ports.log(s, "Undercover Work: Hunted is added to your hand.", "good");
      }
      ports.shuffleDeck(s);
      break;
    }
    case "cwh:precinct":
      chooseScheme(s, ports, "Precinct HQ", Number(e.amount), {
        action: false,
        source: e.source,
      });
      break;
    case "cwh:moon-knight": {
      // Search the encounter deck and discard pile for a minion.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      ports.revealHidden(s);
      const options = minionOptions(s, (m) => [
        H("moon-knight-take", { id: m.id, playerId }),
      ]);
      if (!options.length) {
        ports.shuffleEncounter(s);
        ports.log(s, "Moon Knight: there is no minion to find.");
        break;
      }
      if (options.length === 1) ports.queue(s, ...options[0].effects);
      else
        ports.choose(
          s,
          name(MOON_KNIGHT),
          "Put a minion into play engaged with you; it is stunned and confused.",
          options,
        );
      break;
    }
    case "cwh:moon-knight-take": {
      const playerId = String(e.playerId);
      const m = findableMinions(s).find((q) => q.id === e.id);
      ports.shuffleEncounter(s);
      if (!m || !alive(s, playerId)) break;
      ports.putMinion(s, m, playerId);
      ports.queue(
        s,
        E("status", { target: m.id, status: "stunned" }),
        E("status", { target: m.id, status: "confused" }),
      );
      ports.log(
        s,
        `Moon Knight: ${name(m)} engages ${ports.heroName(s, playerId)}, stunned and confused.`,
        "good",
      );
      break;
    }
    case "cwh:hunted-cost": {
      // Hunted's additional cost, paid while the card waits in resolving.
      const playerId = String(e.playerId);
      const m = findableMinions(s).find((q) => q.id === e.id);
      ports.revealHidden(s);
      ports.shuffleEncounter(s);
      s.flags[`cwhHunted:${e.eventId}`] = m?.id || "none";
      if (!m) break;
      ports.putMinion(s, m, playerId);
      ports.log(
        s,
        `Hunted: ${name(m)} enters play engaged with ${ports.heroName(s, playerId)}.`,
      );
      break;
    }
    case "cwh:hunted-attach": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p || p.attachedTo) break;
      const target = String(s.flags[`cwhHunted:${p.id}`] || "");
      delete s.flags[`cwhHunted:${p.id}`];
      const m = s.minions.find((q) => q.id === target);
      if (!m || !ports.canAttach(s, p, m.id)) {
        ports.log(s, "Hunted has no minion to attach to.");
        ports.discardPiece(s, p.id);
        break;
      }
      p.attachedTo = m.id;
      ports.queue(s, E("status", { target: m.id, status: "stunned" }));
      ports.log(s, `Hunted attaches to ${name(m)}, which is stunned.`, "good");
      break;
    }
    case "cwh:claws": {
      const p = own(s, SHARP_CLAWS).find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p || p.exhausted) {
        ports.queue(s, packet, ...after);
        break;
      }
      p.exhausted = true;
      const used = [...(packet.cwhInterrupts || []), p.id];
      const bonus = (keyword: "overkill" | "piercing") => [
        {
          ...packet,
          amount: Number(packet.amount || 0) + 1,
          gmwBasicBonus: Number(packet.gmwBasicBonus || 0) + 1,
          [keyword]: true,
          cwhInterrupts: used,
        },
        ...after,
      ];
      ports.choose(s, "Sharp Claws", "This attack gains:", [
        O("overkill", "Overkill", bonus("overkill"), SHARP_CLAWS),
        O("piercing", "Piercing", bonus("piercing"), SHARP_CLAWS),
      ]);
      break;
    }
    case "cwh:savage-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === SAVAGE_STRIKE,
      );
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p) {
        ports.queue(s, packet, ...after);
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(s, p),
          piece: p,
          cancelable: false,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [],
              continuation: [H("savage", { id: p.id, packet, after })],
            }),
          ],
        }),
      );
      break;
    }
    case "cwh:savage": {
      const packet = e.packet as Effect;
      ports.queue(
        s,
        {
          ...packet,
          amount: Number(packet.amount || 0) + 6,
          gmwBasicBonus: Number(packet.gmwBasicBonus || 0) + 6,
          piercing: true,
          cwhInterrupts: [...(packet.cwhInterrupts || []), e.id],
        },
        ...((e.after as Effect[]) || []),
      );
      break;
    }
    case "cwh:reflexes": {
      // Discard Cat-Like Reflexes: prevent 3 of that damage.
      const p = own(s, CAT_LIKE_REFLEXES).find((q) => q.id === e.id);
      if (!p) break;
      ports.discardPiece(s, p.id);
      const n = Number(e.amount) || 0;
      ports.queue(s, E("ms:prevent-damage", { packet: e.packet, amount: n }));
      ports.log(s, `Cat-Like Reflexes prevents ${n} damage.`, "good");
      const minions = engaged(s, s.activePlayerId).filter((m) =>
        ports.canStatus(s, m.id, "confused"),
      );
      if (minions.length)
        ports.choose(
          s,
          name(CAT_LIKE_REFLEXES),
          "You may confuse a minion engaged with you.",
          [
            ...minions.map((m) =>
              O(
                m.id,
                `Confuse ${name(m)}`,
                [E("status", { target: m.id, status: "confused" })],
                m.code,
              ),
            ),
            O("pass", "Do not confuse a minion", []),
          ],
        );
      break;
    }
    case "cwh:tooth":
      // Deal 4 damage to an enemy, twice.
      ports.attack(
        s,
        [enemyAttack("Tooth and Claw", 4), enemyAttack("Tooth and Claw", 4)],
        [],
      );
      break;
    case "cwh:feline": {
      // Remove 3 threat; if it removes the last threat, stun a minion.
      const list = ports.schemes(s, true);
      if (!list.length) break;
      const thwart = (id: string) =>
        E("thwart", {
          target: id,
          amount: 3,
          action: true,
          afterResolved: [H("feline-after")],
        });
      if (list.length === 1) ports.queue(s, thwart(list[0].id));
      else
        ports.choose(
          s,
          name(FELINE_SENSES),
          "Choose a scheme.",
          list.map((t) =>
            O(t.id, `${t.label} · remove 3 threat`, [thwart(t.id)], t.code),
          ),
        );
      break;
    }
    case "cwh:feline-after": {
      if (!e.lastThreatRemoved || !(Number(e.removed) > 0)) break;
      const minions = s.minions.filter((m) =>
        ports.canStatus(s, m.id, "stunned"),
      );
      if (!minions.length) break;
      if (minions.length === 1) {
        ports.queue(
          s,
          E("status", { target: minions[0].id, status: "stunned" }),
        );
        break;
      }
      ports.choose(
        s,
        name(FELINE_SENSES),
        "Stun a minion.",
        minions.map((m) =>
          O(
            m.id,
            name(m),
            [E("status", { target: m.id, status: "stunned" })],
            m.code,
          ),
        ),
      );
      break;
    }
    case "cwh:coup": {
      const list = coupTargets(s, ports);
      if (!list.length) break;
      const defeat = (id: string) => [H("coup-defeat", { target: id })];
      if (list.length === 1) {
        ports.attack(s, defeat(list[0].id), []);
        break;
      }
      ports.choose(
        s,
        name(COUP_DE_GRACE),
        "Defeat a non-Elite minion with an upgrade attached.",
        list.map((t) =>
          O(t.id, t.label, [H("coup-attack", { target: t.id })], t.code),
        ),
      );
      break;
    }
    case "cwh:coup-attack":
      ports.attack(s, [H("coup-defeat", { target: e.target })], []);
      break;
    case "cwh:coup-defeat": {
      // Its "When Defeated" abilities are ignored.
      const m = s.minions.find((q) => q.id === e.target);
      if (!m || ports.hasTrait(s, m.id, "Elite")) break;
      (m as Piece & { cwhIgnoreText?: boolean }).cwhIgnoreText = true;
      ports.defeat(s, m.id, "hero");
      ports.queue(s, H("coup-clear", { id: m.id }));
      ports.log(s, `Coup de Grâce defeats ${name(m)}.`, "good");
      break;
    }
    case "cwh:coup-clear": {
      const zones = [
        s.minions,
        s.encounter.discard,
        s.encounter.deck,
        s.victoryDisplay || [],
        s.removed,
      ];
      for (const zone of zones)
        for (const p of zone)
          if (p.id === e.id)
            delete (p as Piece & { cwhIgnoreText?: boolean }).cwhIgnoreText;
      break;
    }
    case "cwh:yellow-jacket": {
      ports.revealHidden(s);
      const top = s.player.deck.slice(0, 5);
      const upgrades = top.filter((q) => card(q).type_code === "upgrade");
      if (!upgrades.length) {
        ports.log(s, "Yellow Jacket: no upgrade among the top 5 cards.");
        break;
      }
      ports.choose(
        s,
        name(YELLOW_JACKET),
        "Add an upgrade from the top 5 cards of your deck to your hand.",
        [
          ...upgrades.map((q) =>
            O(q.id, name(q), [H("yellow-take", { id: q.id })], q.code),
          ),
          O("pass", "Take nothing", []),
        ],
      );
      break;
    }
    case "cwh:yellow-take": {
      const i = s.player.deck.findIndex((q) => q.id === e.id);
      if (i >= 0 && i < 5) s.player.hand.push(s.player.deck.splice(i, 1)[0]);
      break;
    }
    case "cwh:air-cover": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      const m = s.minions.find((q) => q.id === e.minion);
      if (!p || p.exhausted || (p.counters || 0) <= 0) break;
      p.exhausted = true;
      p.counters -= 1;
      ports.revealHidden(s);
      const tactics = [...s.player.deck, ...s.player.discard].filter(
        (q) =>
          card(q).type_code === "upgrade" &&
          traitsOf(q).includes("Tactic") &&
          (!m || ports.canAttach(s, q, m.id)),
      );
      if (p.counters <= 0) {
        ports.discardPiece(s, p.id);
        ports.log(s, "Air Cover has no fuel left and is discarded.");
      }
      if (!tactics.length) {
        ports.shuffleDeck(s);
        break;
      }
      ports.choose(s, name(AIR_COVER), "Add a Tactic upgrade to your hand.", [
        ...tactics.map((q) =>
          O(
            q.id,
            `${name(q)} · from your ${s.player.deck.includes(q) ? "deck" : "discard pile"}`,
            [H("air-take", { id: q.id })],
            q.code,
          ),
        ),
        O("pass", "Take nothing", [H("air-take", { id: "" })]),
      ]);
      break;
    }
    case "cwh:air-take": {
      for (const zone of [s.player.deck, s.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          s.player.hand.push(zone.splice(i, 1)[0]);
          break;
        }
      }
      ports.shuffleDeck(s);
      break;
    }
    case "cwh:two-gun": {
      // Choose a second enemy for the same basic attack.
      const first = String(e.target);
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) break;
      const attack = (second?: string) => [
        E("allyAction", {
          id: p.id,
          kind: "attack",
          attack: true,
          action: false,
          amount: e.amount,
          target: first,
        }),
        ...(second && !p.stunned
          ? [
              E("damage", {
                target: second,
                amount: e.amount,
                attack: true,
                source: p.id,
                attackInitiated: true,
              }),
            ]
          : []),
      ];
      const others = ports.enemies(s, true).filter((t) => t.id !== first);
      ports.choose(s, name(p), "Choose a second enemy for this attack.", [
        ...others.map((t) => O(t.id, t.label, attack(t.id), t.code)),
        O("one", "Attack only one enemy", attack()),
      ]);
      break;
    }
    case "cwh:obligation": {
      // In Too Deep: flip and exhaust to remove it, or each minion engaged
      // with you activates against you (surge if none does).
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const options: Option[] = [];
      if (
        !s.player.exhausted &&
        (s.player.form === "alter" || ports.canFlip(s))
      )
        options.push(
          O(
            "resolve",
            `Change to ${name(GREER_NELSON)} and exhaust: remove In Too Deep from the game`,
            [E("settle", { piece: p })],
          ),
        );
      options.push(
        O("penalty", "Each minion engaged with you activates against you", [
          H("in-too-deep", { piece: p, playerId }),
        ]),
      );
      ports.choose(s, name(p), "Choose one.", options);
      break;
    }
    case "cwh:in-too-deep": {
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const minions = engaged(s, playerId);
      for (const m of [...minions].reverse())
        ports.queue(
          s,
          H("activate-minion", { id: m.id, playerId, actorId: playerId }),
        );
      if (!minions.length) ports.queue(s, E("surge", { sourceCode: p.code }));
      ports.queue(s, E("discardEncounter", { piece: p }));
      break;
    }
    case "cwh:activate-minion": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m || !alive(s, String(e.playerId))) break;
      ports.activate(s, {
        enemyId: m.id,
        playerId: String(e.playerId),
        kind:
          seatView(s, String(e.playerId)).player.form === "hero"
            ? "attack"
            : "scheme",
        modifier: 0,
      });
      break;
    }
    case "cwh:underworld": {
      // Place threat on the Criminal Underworld side scheme.
      const scheme = criminalUnderworld(s);
      if (!scheme) break;
      ports.queue(s, E("threat", { target: scheme.id, amount: e.amount }));
      ports.log(
        s,
        `${plural(Number(e.amount), "threat")} on Criminal Underworld.`,
        "bad",
      );
      break;
    }
    case "cwh:masque": {
      // 2 threat on Criminal Underworld; otherwise find and reveal it.
      if (criminalUnderworld(s)) {
        ports.queue(s, H("underworld", { amount: 2 }));
        break;
      }
      ports.revealHidden(s);
      const zones = [s.encounter.deck, s.encounter.discard];
      let found: Piece | undefined;
      for (const zone of zones) {
        const i = zone.findIndex((q) => q.code === CRIMINAL_UNDERWORLD);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      ports.shuffleEncounter(s);
      if (found) ports.reveal(s, found, String(e.playerId));
      break;
    }
    case "cwh:mantle": {
      // Attach to The Hood, otherwise to the villain. A revealed attachment
      // is already among the attachments; both reveal passes can queue this.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const hood = s.minions.find((m) => m.code === THE_HOOD);
      const target = hood?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      ports.log(
        s,
        `The Hood's Mantle attaches to ${hood ? name(hood) : name(s.villain)}.`,
        "bad",
      );
      break;
    }
    case "cwh:mantle-pay": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) break;
      ports.pay(
        s,
        2,
        ["energy", "physical"],
        [
          E("discardPiece", { id: p.id }),
          H("log", { text: `${name(p)} is discarded.` }),
        ],
        name(p),
        true,
      );
      break;
    }
    case "cwh:log":
      ports.log(s, String(e.text), e.kind || "info");
      break;
    default:
      return resolveHulklingEffect(s, e, ports);
  }
  return true;
}

/** Hulkling's cards, his nemesis set and his starter deck's cards. */
function resolveHulklingEffect(
  s: GameState,
  e: Effect,
  ports: CwHeroesPorts,
): boolean {
  switch (e.type) {
    case "cwh:chosen-shape": {
      // Discard each other Shapeshift upgrade you control, ready Hulkling.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      for (const q of shapes(s).filter((q) => q.id !== e.id))
        ports.discardPiece(s, q.id);
      if (s.player.exhausted)
        ports.queue(s, E("ready", { target: `hero:${playerId}` }));
      ports.log(s, "Chosen Shape: Hulkling takes his new shape.", "good");
      break;
    }
    case "cwh:shape-search": {
      // Shape-Changer (once per round) and Shapeshifter.
      if (e.source === TEDDY_ALTMAN) {
        if (s.flags.cwhShapeChangerRound === s.round) break;
        s.flags.cwhShapeChangerRound = s.round;
      }
      ports.revealHidden(s);
      searchForHand(
        s,
        ports,
        e.source === TEDDY_ALTMAN ? "Shape-Changer" : name(SHAPESHIFTER),
        "Add a Shapeshift upgrade to your hand.",
        (q) => isShapeshift(q),
      );
      break;
    }
    case "cwh:search-take": {
      for (const zone of [s.player.deck, s.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          const [q] = zone.splice(i, 1);
          s.player.hand.push(q);
          ports.log(s, `${name(q)} is added to your hand.`, "good");
          break;
        }
      }
      ports.shuffleDeck(s);
      break;
    }
    case "cwh:wiccan":
      ports.revealHidden(s);
      searchForHand(
        s,
        ports,
        name(WICCAN),
        "Add an identity-specific event to your hand.",
        (q) => identityEvents(s, ports).some((x) => x.id === q.id),
      );
      break;
    case "cwh:residence": {
      // Heal 2 damage from Teddy Altman; shuffle 1 Hulkling card from the
      // discard pile into the deck.
      if (s.heroId === HULKLING_ID)
        ports.queue(s, E("heal", { target: "hero", amount: 2 }));
      const cards = distinctByCode(s.player.discard.filter(hulklingCard));
      if (cards.length === 1)
        ports.queue(s, H("residence-shuffle", { id: cards[0].id }));
      else if (cards.length)
        ports.choose(
          s,
          name(ALTMAN_RESIDENCE),
          "Shuffle 1 Hulkling card from your discard pile into your deck.",
          cards.map((q) =>
            O(q.id, name(q), [H("residence-shuffle", { id: q.id })], q.code),
          ),
        );
      break;
    }
    case "cwh:residence-shuffle": {
      const i = s.player.discard.findIndex((q) => q.id === e.id);
      if (i < 0) break;
      const [q] = s.player.discard.splice(i, 1);
      s.player.deck.push(q);
      ports.shuffleDeck(s);
      ports.log(s, `Altman Residence shuffles ${name(q)} into your deck.`);
      break;
    }
    case "cwh:winged":
      chooseScheme(s, ports, name(WINGED_SHAPE), 2, {
        action: false,
        source: e.source,
      });
      break;
    case "cwh:strike":
      // Deal 5 damage to an enemy; ready your Shapeshift upgrade.
      ports.attack(
        s,
        [enemyAttack(name(SHAPESHIFTER_STRIKE), 5), H("strike-ready")],
        [],
      );
      break;
    case "cwh:strike-ready": {
      const exhausted = shapes(s).filter((q) => q.exhausted && live(s, q));
      if (exhausted.length === 1)
        ports.queue(s, E("ready", { target: exhausted[0].id }));
      else if (exhausted.length)
        ports.choose(
          s,
          name(SHAPESHIFTER_STRIKE),
          "Ready your Shapeshift upgrade.",
          exhausted.map((q) =>
            O(q.id, name(q), [E("ready", { target: q.id })], q.code),
          ),
        );
      break;
    }
    case "cwh:impersonation": {
      // Remove 4 threat; if it removes the last threat, you may change to
      // alter-ego form.
      const list = ports.schemes(s, true);
      if (!list.length) break;
      const thwart = (id: string) =>
        E("thwart", {
          target: id,
          amount: 4,
          action: true,
          afterResolved: [H("impersonation-after")],
        });
      if (list.length === 1) ports.queue(s, thwart(list[0].id));
      else
        ports.choose(
          s,
          name(IMPERSONATION),
          "Choose a scheme.",
          list.map((t) =>
            O(t.id, `${t.label} · remove 4 threat`, [thwart(t.id)], t.code),
          ),
        );
      break;
    }
    case "cwh:impersonation-after":
      if (
        !e.lastThreatRemoved ||
        !(Number(e.removed) > 0) ||
        s.player.form !== "hero" ||
        !ports.canFlip(s)
      )
        break;
      ports.choose(
        s,
        name(IMPERSONATION),
        "You may change to alter-ego form.",
        [
          O("flip", "Change to alter-ego form", [
            E("flip", { target: "alter" }),
          ]),
          O("stay", "Stay in hero form", []),
        ],
      );
      break;
    case "cwh:defense-play": {
      // A defense event from hand when an enemy attacks.
      const after = (e.after as Effect[]) || [];
      const p = e.piece as Piece;
      if (!s.attack || s.attack.attacker !== e.attacker) {
        ports.queue(s, ...after);
        break;
      }
      const effects =
        p.code === ARMORED_DEFENSE
          ? [H("armored-defense", { attacker: e.attacker })]
          : p.code === ALL_DAY
            ? [E("defender", { id: "hero", withoutExhaust: true })]
            : [H("cuts")];
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(s, p),
          piece: p,
          cancelable: false,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: effects,
              continuation: after,
            }),
          ],
        }),
      );
      break;
    }
    case "cwh:armored-defense": {
      // Deal damage equal to your DEF to the attacker; a tough status card
      // after this attack.
      const a = s.attack;
      if (!a || a.attacker !== e.attacker) break;
      (a.cwhToughAfter ||= []).push(s.activePlayerId);
      const amount = ports.heroDefense(s);
      const attacker =
        a.attacker === s.villain?.id ||
        s.minions.some((m) => m.id === a.attacker);
      if (amount > 0 && attacker)
        ports.queue(
          s,
          E("damage", {
            target: a.attacker,
            amount,
            source: ARMORED_DEFENSE,
          }),
        );
      break;
    }
    case "cwh:cuts": {
      const key = `cwhCuts:${phaseKey(s)}`;
      for (const k of Object.keys(s.flags))
        if (k.startsWith("cwhCuts:") && k !== key) delete s.flags[k];
      s.flags[key] = Number(s.flags[key] || 0) + 1;
      ports.log(s, "Cuts Both Ways: retaliate 1 until the end of the phase.");
      break;
    }
    case "cwh:excelsior": {
      // After your hero defends: spend [energy] to deal 2 damage to an enemy.
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || !live(s, p)) break;
      if (!ports.enemies(s, false).length || !ports.canPay(s, 1, ["energy"]))
        break;
      ports.queue(
        s,
        optional(
          name(p),
          "Spend an energy resource to deal 2 damage to an enemy?",
          [H("excelsior-pay", { id: p.id })],
          { actorId: s.activePlayerId, sourceId: p.id },
        ),
      );
      break;
    }
    case "cwh:excelsior-pay": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) break;
      ports.pay(
        s,
        1,
        ["energy"],
        [
          E("target", {
            group: "enemy",
            title: name(p),
            action: E("damage", { amount: 2, source: p.id }),
          }),
        ],
        name(p),
        true,
      );
      break;
    }
    case "cwh:hidden-base": {
      const p = own(s, HIDDEN_BASE).find((q) => q.id === e.id);
      if (!p || p.exhausted || (p.counters || 0) <= 0) break;
      p.exhausted = true;
      p.counters -= 1;
      ports.queue(
        s,
        E("status", { target: `hero:${e.playerId}`, status: "tough" }),
      );
      ports.log(s, "Hidden Base gives your identity a tough status card.");
      if (p.counters <= 0) {
        ports.discardPiece(s, p.id);
        ports.log(s, "Hidden Base has no stronghold counters left.");
      }
      break;
    }
    case "cwh:iron-lad": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) break;
      const kind: "attack" | "thwart" =
        e.kind === "attack" ? "attack" : "thwart";
      const stat = kind === "attack" ? "ATK" : "THW";
      const use = (bonus: number, partner?: string) => [
        ...(partner ? [E("exhaust", { id: partner })] : []),
        E("target", {
          group: kind === "attack" ? "enemy" : "scheme",
          title: name(p),
          action: E("allyAction", {
            id: p.id,
            kind,
            attack: kind === "attack",
            action: kind === "thwart",
            amount: Number(e.amount) + bonus,
          }),
        }),
      ];
      ports.choose(
        s,
        name(p),
        `Exhaust another Avenger ally to add its ${stat} to Iron Lad's?`,
        [
          ...ironLadPartners(s, p, ports).map((q) => {
            const n = ports.allyPower(s, q, kind);
            return O(
              q.id,
              `Exhaust ${name(q)} · +${n} ${stat}`,
              use(n, q.id),
              q.code,
            );
          }),
          O("alone", `Use Iron Lad's ${stat} alone`, use(0)),
        ],
      );
      break;
    }
    case "cwh:lineage": {
      // Complicated Lineage: you may flip to alter-ego form, then choose.
      const p = e.piece as Piece;
      if (s.player.form === "hero" && ports.canFlip(s))
        ports.choose(s, name(p), "You may change to alter-ego form.", [
          O(
            "flip",
            `Change to ${name(TEDDY_ALTMAN)}`,
            [E("flip", { target: "alter" }), H("lineage-choose", { piece: p })],
            TEDDY_ALTMAN,
          ),
          O("stay", "Stay in hero form", [H("lineage-choose", { piece: p })]),
        ]);
      else ports.queue(s, H("lineage-choose", { piece: p }));
      break;
    }
    case "cwh:lineage-choose": {
      const p = e.piece as Piece;
      const options: Option[] = [];
      if (s.player.form === "alter" && !s.player.exhausted)
        options.push(
          O(
            "resolve",
            `Exhaust ${name(TEDDY_ALTMAN)}: remove Complicated Lineage from the game`,
            [E("settle", { piece: p })],
          ),
        );
      options.push(
        O(
          "discard",
          "Discard each Shapeshift upgrade you control and discard Complicated Lineage",
          [H("lineage-discard", { piece: p })],
        ),
      );
      ports.choose(s, name(p), "Choose one.", options);
      break;
    }
    case "cwh:lineage-discard":
      for (const q of shapes(s)) ports.discardPiece(s, q.id);
      ports.queue(s, E("discardEncounter", { piece: e.piece }));
      break;
    case "cwh:super-skrull": {
      // Discard the top card of your deck; its printed resource decides.
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !s.attack || s.attack.attacker !== m.id || !alive(s, playerId))
        break;
      const [top] = ports.discardPlayerTop(s, playerId, 1);
      if (!top) break;
      ports.log(s, `Super Skrull discards ${name(top)} from your deck.`, "bad");
      const icons = resourceTypes([top]);
      const effects: Effect[] = [];
      if (icons.includes("energy")) {
        addAttackModifier(s, m.id, 2);
        ports.log(s, "Super Skrull gets +2 ATK for this attack.", "bad");
      }
      if (icons.includes("mental"))
        effects.push(H("skrull-hand", { playerId, actorId: playerId }));
      if (icons.includes("physical"))
        effects.push(E("status", { target: m.id, status: "tough" }));
      if (icons.includes("wild"))
        effects.push(H("skrull-upgrade", { playerId, actorId: playerId }));
      ports.queue(s, ...effects);
      break;
    }
    case "cwh:skrull-hand": {
      // Discard 1 card from your hand.
      if (!s.player.hand.length) break;
      if (s.player.hand.length === 1) {
        ports.queue(s, E("discardHand", { id: s.player.hand[0].id }));
        break;
      }
      ports.choose(
        s,
        name(SUPER_SKRULL),
        "Discard 1 card from your hand.",
        s.player.hand.map((q) =>
          O(q.id, name(q), [E("discardHand", { id: q.id })], q.code),
        ),
      );
      break;
    }
    case "cwh:skrull-upgrade": {
      // Discard an upgrade you control.
      const playerId = String(e.playerId);
      const upgrades = allInPlay(s).filter(
        (q) =>
          card(q).type_code === "upgrade" &&
          controller(s, q.id)?.id === playerId,
      );
      if (!upgrades.length) break;
      ports.choose(
        s,
        name(SUPER_SKRULL),
        "Discard an upgrade you control.",
        upgrades.map((q) =>
          O(q.id, name(q), [E("discardPiece", { id: q.id })], q.code),
        ),
      );
      break;
    }
    case "cwh:skrull-business": {
      // Place those cards facedown under Skrull Business.
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!scheme || !alive(s, playerId)) break;
      const discard = seatView(s, playerId).player.discard;
      let n = 0;
      for (const id of (e.ids as string[]) || []) {
        const i = discard.findIndex((q) => q.id === id);
        if (i < 0) continue;
        (scheme.storedCards ||= []).push(discard.splice(i, 1)[0]);
        n++;
      }
      if (n)
        ports.log(
          s,
          `Skrull Business: ${plural(n, "card")} placed facedown under it.`,
          "bad",
        );
      break;
    }
    case "cwh:fantastic": {
      // Find Super Skrull, put him into play engaged with you and attach
      // Fantastic Powers; in hero form, he attacks you.
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const existing = s.attachments.find((q) => q.id === p.id);
      if (!existing || existing.attachedTo || !alive(s, playerId)) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      let skrull = s.minions.find((m) => m.code === SUPER_SKRULL);
      if (!skrull) {
        ports.revealHidden(s);
        const found = [...s.encounter.deck, ...s.encounter.discard].find(
          (q) => q.code === SUPER_SKRULL,
        );
        ports.shuffleEncounter(s);
        if (found) {
          ports.putMinion(s, found, playerId);
          skrull = s.minions.find((m) => m.id === found.id);
        }
      }
      if (!skrull) {
        ports.log(s, "Fantastic Powers: Super Skrull cannot be found.");
        ports.discardPiece(s, p.id);
        break;
      }
      existing.attachedTo = skrull.id;
      ports.log(s, "Fantastic Powers attaches to Super Skrull.", "bad");
      if (seatView(s, playerId).player.form === "hero")
        ports.activate(s, {
          enemyId: skrull.id,
          playerId,
          kind: "attack",
          modifier: 0,
        });
      break;
    }
    case "cwh:coming": {
      // Discard the top 3 cards; 1 threat (alter-ego) or 1 damage (hero)
      // for each different resource icon among them.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const hero = seatView(s, playerId).player.form === "hero";
      const discarded = ports.discardPlayerTop(s, playerId, 3);
      const n = resourceTypes(discarded).length;
      ports.log(
        s,
        `You're Coming With Me!: ${plural(discarded.length, "card")} discarded, ${plural(n, "different resource icon")}.`,
        "bad",
      );
      if (!n) break;
      ports.queue(
        s,
        hero
          ? E("damage", {
              target: "hero",
              amount: n,
              actorId: playerId,
              source: COMING_WITH_ME,
            })
          : E("threat", { target: "main", amount: n }),
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
/** One copy of each card, for a choice among them. */
function distinctByCode(pieces: Piece[]): Piece[] {
  const seen = new Set<string>();
  return pieces.filter((p) => !seen.has(p.code) && !!seen.add(p.code));
}
/** Search the deck and discard pile for a card to add to the hand. */
function searchForHand(
  s: GameState,
  ports: CwHeroesPorts,
  title: string,
  text: string,
  match: (p: Piece) => boolean,
) {
  const options: Option[] = [];
  for (const [zone, label] of [
    [s.player.deck, "deck"],
    [s.player.discard, "discard pile"],
  ] as [Piece[], string][])
    for (const q of distinctByCode(zone.filter(match)))
      options.push(
        O(
          q.id,
          `${name(q)} · from your ${label}`,
          [H("search-take", { id: q.id })],
          q.code,
        ),
      );
  if (!options.length) {
    ports.shuffleDeck(s);
    ports.log(s, `${title}: no card is found.`);
    return;
  }
  ports.choose(s, title, text, options);
}

/** The transferred card keeps no other copy for that player (Max 1 per
 * player): Aggressive and Defensive Conditioning. */
export function cwhAnyPlayerControl(s: GameState, p: Piece): boolean {
  return cwhRaisesHitPoints(p) && s.playerCount > 1;
}
