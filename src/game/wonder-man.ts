/**
 * Wonder Man, from his hero pack: Wonder Man and Simon Williams with his ten
 * signature cards, Pacifism and Grim Reaper's nemesis set, and the pack's
 * player cards: the justice and basic cards of his starter deck with its
 * energy events from other aspects, and the pack's other cards.
 *
 * Rules: the printed card texts and the pack's rules sheet. Overpaying spends
 * more resources than a card's cost; the player chooses which resources pay
 * the cost and which overpay (rules sheet). Ionic Physiology holds at most 3
 * tucked cards: an event can be tucked there, healing 1 damage, only while
 * fewer than 3 are (rules sheet). Cameo searches the cards outside the game
 * for an ally of another identity's set (rules sheet). Bombs Away reprints
 * Angel's Bombs Away (42029) and Energy compiles as the core set's.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { PaymentSource } from "./payment.js";
import type { Effect, GameState, Option, Piece, Resource } from "./types.js";

export const WONDER_MAN_ID = "wonder_man";
export const WONDER_MAN_HERO = "58001a";
export const SIMON_WILLIAMS = "58001b";
export const IONIC_PHYSIOLOGY = "58002";
export const ACTIVE_ALTRUISM = "58003";
export const IONIC_BLAST = "58004";
export const STARSTRUCK = "58005";
export const ENERGY_SIPHON = "58006";
export const WONDER_FANS = "58007";
export const JET_BELT = "58008";
export const MR_HOLLYWOOD = "58009";
export const SIGNATURE_SUNGLASSES = "58010";
export const WHAT_ARE_YOU = "58011";
export const FIREBIRD = "58012";
export const HAWKEYE_ALLY = "58013";
export const SCARLET_WITCH_ALLY = "58014";
export const SENTRY = "58015";
export const BATTLEFIELD_BENEVOLENCE = "58016";
export const BOMBS_AWAY = "58017";
export const EVERYWHERE_ALL_AT_ONCE = "58018";
export const STRONGER_TOGETHER = "58019";
export const UNIFIED_STRIKE = "58020";
export const HEROIC_CONDITIONING = "58021";
export const SWORDSMAN = "58022";
export const ENERGY = "58023";
export const JARVIS = "58024";
export const PACIFISM = "58025";
export const GRIM_REAPER = "58026";
export const BROTHER_VS_BROTHER = "58027";
export const SCYTHE_STRIKE = "58028";
export const DEATH_CANNOT_DIE = "58029";
export const CAUGHT_IN_THE_CROSSFIRE = "58030";
export const CAMEO = "58031";
export const COORDINATED_EFFORT = "58032";
export const DISARMING_DEFENSE = "58033";
export const AVENGERS_COMPOUND = "58034";
/** Hercules's pack reprints Avengers Compound. */
const COMPOUND_REPRINT = "59032";
const isCompound = (p: Piece) =>
  p.code === AVENGERS_COMPOUND || p.code === COMPOUND_REPRINT;

/** Ionic Physiology: Max 3 cards tucked here. */
export const TUCK_LIMIT = 3;
/** Energy Siphon: take up to 3 damage. */
export const SIPHON_LIMIT = 3;
/** Active Altruism and Ionic Blast count at most this many overpaid energy
 * resources. */
export const ALTRUISM_LIMIT = 2;
export const BLAST_LIMIT = 3;
/** "What Are You?": set his hit point dial to 4. */
export const WHAT_HIT_POINTS = 4;
/** Hawkeye enters play with 4 arrow counters. */
export const HAWKEYE_ARROWS = 4;
/** Sentry: 6 threat on the main scheme when no side scheme was revealed. */
export const SENTRY_THREAT = 6;
/** Heroic Conditioning: +3 hit points. */
export const CONDITIONING_HEALTH = 3;
/** Jarvis: +2 REC until the end of the phase. */
export const JARVIS_RECOVER = 2;

/** Reprints registered as their originals' rules codes. */
export const WONDER_REPRINTS: readonly [string, string][] = [
  [BOMBS_AWAY, "42029"],
];
/** The hero's cards: identity, signature cards, obligation and nemesis set. */
export const WONDER_SCRIPT_CODES: readonly string[] = [
  WONDER_MAN_HERO,
  SIMON_WILLIAMS,
  IONIC_PHYSIOLOGY,
  ACTIVE_ALTRUISM,
  IONIC_BLAST,
  STARSTRUCK,
  ENERGY_SIPHON,
  WONDER_FANS,
  JET_BELT,
  MR_HOLLYWOOD,
  SIGNATURE_SUNGLASSES,
  WHAT_ARE_YOU,
  PACIFISM,
  GRIM_REAPER,
  BROTHER_VS_BROTHER,
  SCYTHE_STRIKE,
  DEATH_CANNOT_DIE,
];
/** The pack's player cards. Energy compiles as the core set's. */
export const WONDER_PACK_SCRIPT_CODES: readonly string[] = [
  FIREBIRD,
  HAWKEYE_ALLY,
  SCARLET_WITCH_ALLY,
  SENTRY,
  BATTLEFIELD_BENEVOLENCE,
  BOMBS_AWAY,
  EVERYWHERE_ALL_AT_ONCE,
  STRONGER_TOGETHER,
  UNIFIED_STRIKE,
  HEROIC_CONDITIONING,
  SWORDSMAN,
  JARVIS,
  CAUGHT_IN_THE_CROSSFIRE,
  CAMEO,
  COORDINATED_EFFORT,
  DISARMING_DEFENSE,
  AVENGERS_COMPOUND,
];
export const WONDER_ALL_SCRIPT_CODES: readonly string[] = [
  ...WONDER_SCRIPT_CODES,
  ...WONDER_PACK_SCRIPT_CODES,
];
/** Encounter cards revealed through the engine's reveal window. */
export const WONDER_ENCOUNTER_CODES: readonly string[] = [
  PACIFISM,
  GRIM_REAPER,
  BROTHER_VS_BROTHER,
  SCYTHE_STRIKE,
  DEATH_CANNOT_DIE,
];
/** The obligation that stays in play in its player's area. */
export const WONDER_IN_PLAY_OBLIGATIONS: readonly string[] = [PACIFISM];
/** The events whose effects read the energy resources overpaid for them. */
export const WONDER_ENERGY_OVERPAY: readonly string[] = [
  ACTIVE_ALTRUISM,
  IONIC_BLAST,
  STARSTRUCK,
];

/** A pending consequential damage packet (the engine's receipt). */
export interface WonderConsequentialReceipt {
  token: string;
  allyId: string;
  amount: number;
}

export interface WonderPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** A character ("hero", "hero:<id>" or a piece) has this trait now. */
  hasTrait(s: GameState, id: string, trait: string): boolean;
  /** The printed traits of this player's current identity card. */
  identityTraits(s: GameState, playerId: string): string[];
  /** The printed traits of this player's hero side. */
  heroSideTraits(s: GameState, playerId: string): string[];
  /** The current ATK, THW or DEF of this player's hero. */
  heroStat(
    s: GameState,
    playerId: string,
    stat: "attack" | "thwart" | "defense",
  ): number;
  cardCost(s: GameState, p: Piece): number;
  /** The play requirements of a card, for its payment. */
  requirements(p: Piece): Resource[];
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
  /** This player's identity can change to alter-ego form now. */
  canChangeToAlter(s: GameState, playerId: string): boolean;
  /** This player's identity takes damage as a cost; false when it cannot
   * take all of it. */
  takeDamageCost(s: GameState, playerId: string, amount: number): boolean;
  /** Queue this effect after the current enemy activation completes, or now
   * when no activation is in progress. */
  afterThisActivation(s: GameState, e: Effect): void;
  /** Resolve the "When Revealed" ability of an encounter card. */
  resolveWhenRevealed(s: GameState, p: Piece, playerId: string): void;
  makePiece(s: GameState, code: string): Piece;
  /** Cameo: the identity-specific allies of identities not in this game. */
  cameoAllies(s: GameState): string[];
  /** Play this card as if it were in the player's hand. */
  playCard(s: GameState, p: Piece): void;
  /** The player can pay this X-cost card's cost with X = `x`. */
  canPayX(s: GameState, p: Piece, x: number): boolean;
  /** This card, outside the hand, can be played as if it were in hand. */
  canPlay(s: GameState, p: Piece): boolean;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`wonder:${type}`, args);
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
/** A card with a printed energy resource. */
const printedEnergy = (p: Piece | string) =>
  Number(card(p).resource_energy || 0) > 0;
/** An event with a printed energy resource. */
const energyEvent = (p: Piece | string) =>
  card(p).type_code === "event" && printedEnergy(p);
/** The identity id ("hero:<id>") of a target, or undefined. */
const identityOf = (target: string) =>
  target.startsWith("hero:") ? target.slice(5) : undefined;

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
/** The player's Ionic Physiology. */
function ionic(s: GameState, playerId: string): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  return seatView(s, playerId).player.inPlay.find(
    (q) => q.code === IONIC_PHYSIOLOGY,
  );
}
/** The cards tucked under this player's Ionic Physiology. */
export function wonderTucked(s: GameState, playerId: string): Piece[] {
  return ionic(s, playerId)?.silkTucked || [];
}
/** A card can be tucked under Ionic Physiology: fewer than 3 are. */
function canTuck(s: GameState, playerId: string): boolean {
  const p = ionic(s, playerId);
  return !!p && (p.silkTucked || []).length < TUCK_LIMIT;
}
/** Tuck a card, already out of its zone, under Ionic Physiology. */
function tuck(s: GameState, playerId: string, p: Piece): boolean {
  const host = ionic(s, playerId);
  if (!host || (host.silkTucked || []).length >= TUCK_LIMIT) return false;
  (host.silkTucked ||= []).push(p);
  return true;
}
/** Take a card out of a zone. */
function takeFrom(zone: Piece[], id: string): Piece | undefined {
  const i = zone.findIndex((q) => q.id === id);
  return i >= 0 ? zone.splice(i, 1)[0] : undefined;
}
/** A tucked card goes to its owner's discard pile. */
function discardTucked(s: GameState, p: Piece, fallback: string) {
  const owner =
    s.players.find((x) => x.id === p.ownerId && !x.eliminated)?.id || fallback;
  seatView(s, owner).player.discard.push(p);
}
/** The Wonder Man player's identity is Wonder Man with live text. */
function wonderHero(s: GameState): boolean {
  return (
    s.heroId === WONDER_MAN_ID &&
    s.player.form === "hero" &&
    !identityTextBlank(s)
  );
}
/** The enemies in play. */
function enemies(s: GameState): Piece[] {
  return [...(s.villain ? [s.villain] : []), ...s.minions];
}
/** The damage on an enemy: the villain's is its lost hit points. */
function damageOn(s: GameState, q: Piece): number {
  return q.id === s.villain?.id
    ? Math.max(0, s.villain.maxHp - s.villain.hp)
    : q.damage;
}
/** The schemes in play: the main scheme and each side scheme. */
function schemes(s: GameState): { id: string; label: string; code: string }[] {
  return [
    { id: "main", label: name(s.scheme.code), code: s.scheme.code },
    ...s.sideSchemes.map((q) => ({ id: q.id, label: name(q), code: q.code })),
  ];
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Before the opening hands: Simon Williams's Setup puts Ionic Physiology
 * into play, and Cameo (Setup) begins the game in play. */
export function wonderInitialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (
    s.heroId === WONDER_MAN_ID &&
    !s.player.inPlay.some((q) => q.code === IONIC_PHYSIOLOGY)
  ) {
    let p: Piece | undefined;
    for (const zone of [s.player.deck, s.player.hand, s.player.discard]) {
      const i = zone.findIndex((q) => q.code === IONIC_PHYSIOLOGY);
      if (i >= 0) {
        p = zone.splice(i, 1)[0];
        break;
      }
    }
    p ||= makePiece(s, IONIC_PHYSIOLOGY);
    p.ownerId ||= s.activePlayerId;
    s.player.inPlay.push(p);
  }
  for (const p of s.player.deck.filter((q) => q.code === CAMEO)) {
    takeFrom(s.player.deck, p.id);
    p.ownerId ||= s.activePlayerId;
    s.player.inPlay.push(p);
  }
}
/** At setup, after the opening hands: Cameo's Setup ability. */
export function wonderSetupEffects(s: GameState): Effect[] {
  return playerOrder(s).flatMap((seat) =>
    seatView(s, seat)
      .player.inPlay.filter((q) => q.code === CAMEO)
      .map((q) =>
        X("cameo", { id: q.id, playerId: seat.id, actorId: seat.id }),
      ),
  );
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Power Recycling: +1 ATK for each card tucked under Ionic Physiology.
 * Heroic Conditioning: your hero gets +1 THW. */
export function wonderHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero" || !alive(s, s.activePlayerId)) return stats;
  const playerId = s.activePlayerId;
  const attack = wonderHero(s) ? wonderTucked(s, playerId).length : 0;
  const thwart = own(s, playerId, HEROIC_CONDITIONING).length;
  return attack || thwart
    ? { ...stats, attack: stats.attack + attack, thwart: stats.thwart + thwart }
    : stats;
}
/** Heroic Conditioning: you get +3 hit points. */
export function wonderMaxHP(s: GameState): number {
  return (
    own(s, s.activePlayerId, HEROIC_CONDITIONING).length * CONDITIONING_HEALTH
  );
}
/** The cards whose hit points change the identity's when they enter play. */
export function wonderRaisesHitPoints(p: Piece): boolean {
  return p.code === HEROIC_CONDITIONING;
}
/** Heroic Conditioning: play under any player's control (Max 1 per
 * player). */
export function wonderAnyPlayerControl(s: GameState, p: Piece): boolean {
  return p.code === HEROIC_CONDITIONING && s.playerCount > 1;
}
/** Jarvis: +2 REC until the end of the phase. */
export function wonderRecover(s: GameState): number {
  return s.flags.wonderJarvisPhase === phaseKey(s)
    ? Number(s.flags.wonderJarvisRecover || 0)
    : 0;
}
/** Pacifism: Wonder Man cannot attack. */
export function wonderCanAttack(s: GameState): boolean {
  return !(
    s.player.form === "hero" &&
    s.heroId === WONDER_MAN_ID &&
    own(s, s.activePlayerId, PACIFISM).length
  );
}
/** Swordsman's basic attacks gain piercing. */
export function wonderAllyPiercing(s: GameState, p: Piece): boolean {
  return p.code === SWORDSMAN && live(s, p);
}

// ---------------------------------------------------------------------------
// Overpaying
// ---------------------------------------------------------------------------

/** The events whose effects read the energy resources overpaid for them:
 * the player allocates which resources pay the cost. */
export function wonderTracksOverpay(p?: Piece): boolean {
  return !!p && WONDER_ENERGY_OVERPAY.includes(p.code);
}
/** Record the resources overpaid for a card as its payment commits: all of
 * them, and the energy ones (a wild resource can be spent as energy). */
export function wonderRecordOverpay(
  s: GameState,
  p: Piece,
  printed: Resource[],
  paid: Resource[],
  paidForCard: Resource[] | undefined,
  cost: number,
  extra: Resource[] = [],
): void {
  const total = Math.max(0, printed.length + extra.length - cost);
  const energy = (r: Resource) => r === "energy" || r === "wild";
  let overpaidEnergy = extra.filter(energy).length;
  if (paidForCard) {
    const rest = [...paid];
    for (const r of paidForCard) {
      const i = rest.indexOf(r);
      if (i >= 0) rest.splice(i, 1);
    }
    overpaidEnergy += rest.filter(energy).length;
  } else
    overpaidEnergy += Math.min(
      Math.max(0, printed.length - cost),
      paid.filter(energy).length,
    );
  s.flags[`wonderOverpaid:${p.id}`] = total;
  s.flags[`wonderOverpaidEnergy:${p.id}`] = Math.min(total, overpaidEnergy);
}
/** The resources overpaid for this card. */
export function wonderOverpaid(s: GameState, id: string): number {
  return Number(s.flags[`wonderOverpaid:${id}`] || 0);
}
/** The energy resources overpaid for this card. */
export function wonderOverpaidEnergy(s: GameState, id: string): number {
  return Number(s.flags[`wonderOverpaidEnergy:${id}`] || 0);
}
function clearOverpay(s: GameState, id: string) {
  delete s.flags[`wonderOverpaid:${id}`];
  delete s.flags[`wonderOverpaidEnergy:${id}`];
}

// ---------------------------------------------------------------------------
// Resources
// ---------------------------------------------------------------------------

/** Energy Siphon, Jet Belt and Mr. Hollywood as payment sources. `exclude`
 * is the card being paid for. */
export function wonderResourceSources(
  s: GameState,
  targetCode: string | undefined,
  exclude: string | undefined,
  canTakeDamage: (amount: number) => boolean,
): PaymentSource[] {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId) || deadpoolTriggeredBlocked(s)) return [];
  const out: PaymentSource[] = [];
  const hero = s.player.form === "hero";
  // Energy Siphon (Hero Interrupt): when you spend it, take up to 3 damage:
  // 1 additional energy resource for each.
  if (hero)
    for (const p of s.player.hand)
      if (p.code === ENERGY_SIPHON && p.id !== exclude && live(s, p))
        for (let n = 1; n <= SIPHON_LIMIT; n++)
          if (canTakeDamage(n))
            out.push({
              id: `wonder-siphon:${p.id}:${n}`,
              localId: p.id,
              group: p.id,
              code: p.code,
              name: `Energy Siphon · take ${n} damage`,
              kind: "card",
              resources: Array(1 + n).fill("energy"),
              description: `Hero Interrupt: take ${n} damage · ${plural(n, "additional energy resource")}`,
            });
  for (const p of own(s, playerId, JET_BELT)) {
    if (!hero || p.exhausted) continue;
    // Jet Belt: an energy resource for an event.
    if (targetCode && card(targetCode).type_code === "event")
      out.push({
        id: `wonder-jet:${p.id}`,
        group: p.id,
        code: p.code,
        name: "Jet Belt",
        kind: "ability",
        resources: ["energy"],
        description: "Exhaust · an energy resource for an event",
      });
    // Jet Belt: discard a card tucked under Ionic Physiology for an energy
    // resource.
    for (const q of wonderTucked(s, playerId))
      out.push({
        id: `wonder-jet-tuck:${p.id}:${q.id}`,
        group: p.id,
        code: p.code,
        name: `Jet Belt · discard ${name(q)}`,
        kind: "ability",
        resources: ["energy"],
        description: `Exhaust and discard ${name(q)} from Ionic Physiology · an energy resource`,
      });
  }
  // Mr. Hollywood: an energy resource to overpay for a card (Limit once per
  // card).
  if (exclude)
    for (const p of own(s, playerId, MR_HOLLYWOOD))
      out.push({
        id: `wonder-hollywood:${p.id}`,
        code: p.code,
        name: "Mr. Hollywood",
        kind: "ability",
        resources: ["energy"],
        overpayOnly: true,
        description: "An energy resource that only overpays for the card",
      });
  return out;
}
/** Two ways of spending the same card are not both selected. */
export function wonderDistinctSources(selected: PaymentSource[]): boolean {
  return selected.every(
    (x) =>
      !x.group ||
      !selected.some(
        (y) =>
          y !== x &&
          (y.group === x.group || y.id === x.group || y.localId === x.group),
      ),
  );
}
/** Alternate payments can spend a hand card or exhaust the same ability.
 * Alliance prefixes a hand card's id but keeps the original in localId.
 * An ability name, by contrast, may be shared across several seats. */
export function paymentGroup(source: PaymentSource) {
  return (
    source.group ??
    (source.kind === "card" ? source.localId : undefined) ??
    source.id
  );
}
/** The richest way of spending each card among the selected sources. */
export function wonderRichestSources(
  selected: PaymentSource[],
): PaymentSource[] {
  return selected.filter(
    (x) =>
      !selected.some(
        (y) =>
          y !== x &&
          paymentGroup(y) === paymentGroup(x) &&
          (y.resources.length > x.resources.length ||
            (y.resources.length === x.resources.length &&
              selected.indexOf(y) < selected.indexOf(x))),
      ),
  );
}
/** Cards whose effects read the resources overpaid for them: their payment
 * opens even when they cost nothing, so they can be overpaid. */
export function wonderOverpayWanted(p: Piece): boolean {
  return [
    ACTIVE_ALTRUISM,
    IONIC_BLAST,
    STARSTRUCK,
    FIREBIRD,
    EVERYWHERE_ALL_AT_ONCE,
  ].includes(p.code);
}
/** Jet Belt and Mr. Hollywood as their resources are spent. */
export function wonderSpendResource(s: GameState, id: string): boolean {
  if (id.startsWith("wonder-hollywood:")) return true;
  const jet = /^wonder-jet(?:-tuck)?:([^:]+)(?::(.+))?$/.exec(id);
  if (!jet) return false;
  const playerId = s.activePlayerId;
  const belt = ownPiece(s, playerId, jet[1]);
  if (!belt || belt.exhausted)
    throw new Error("Jet Belt must be ready to generate its resource.");
  belt.exhausted = true;
  if (jet[2]) {
    const host = ionic(s, playerId);
    const q = host && takeFrom(host.silkTucked || [], jet[2]);
    if (!q) throw new Error("The tucked card is no longer there.");
    discardTucked(s, q, playerId);
  }
  return true;
}
/** Energy Siphon: the damage taken as its interrupt's cost. */
export function wonderSiphonSpent(
  s: GameState,
  sourceId: string,
  ports: Pick<WonderPorts, "takeDamageCost" | "log">,
): void {
  const m = /^wonder-siphon:[^:]+:(\d)$/.exec(sourceId);
  if (!m) return;
  const n = Number(m[1]);
  if (!ports.takeDamageCost(s, s.activePlayerId, n))
    throw new Error("Energy Siphon must actually take its damage.");
  ports.log(
    s,
    `Energy Siphon: take ${n} damage for ${plural(n, "additional energy resource")}.`,
  );
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Encounter cards in play a player upgrade can attach to. */
function encounterCards(s: GameState): Piece[] {
  return [
    ...enemies(s),
    ...s.sideSchemes,
    ...s.attachments.filter((q) => card(q).faction_code === "encounter"),
    ...(s.environments || []),
  ];
}
/** Caught in the Crossfire attaches to a non-Elite minion (Max 1 per
 * minion); Coordinated Effort to an encounter card (Max 1 per encounter
 * card). Null for any other card. */
export function wonderAttachmentTargets(
  s: GameState,
  p: Piece,
): { id: string; label: string; code?: string }[] | null {
  const without = (q: Piece) =>
    !allInPlay(s).some(
      (a) => a.id !== p.id && a.code === p.code && a.attachedTo === q.id,
    );
  if (p.code === CAUGHT_IN_THE_CROSSFIRE)
    return s.minions
      .filter((q) => !printedTrait(q, "Elite") && without(q))
      .map((q) => ({ id: q.id, label: name(q), code: q.code }));
  if (p.code === COORDINATED_EFFORT)
    return encounterCards(s)
      .filter(without)
      .map((q) => ({ id: q.id, label: name(q), code: q.code }));
  return null;
}
/** Printed play restrictions of the pack's cards. */
export function wonderPlayRestriction(
  s: GameState,
  p: Piece,
  ports: Pick<WonderPorts, "hasTrait" | "canPayX">,
): string | undefined {
  switch (p.code) {
    case STRONGER_TOGETHER:
      return "Play Stronger Together when another character would take damage.";
    case UNIFIED_STRIKE:
      return "Play Unified Strike when an ally uses a basic power.";
    case DISARMING_DEFENSE:
      return "Play Disarming Defense when your hero defends against an attack.";
    case EVERYWHERE_ALL_AT_ONCE:
      return !ports.hasTrait(s, "hero", "Aerial")
        ? "Play only if your identity has the Aerial trait."
        : !ports.canPayX(s, p, 1)
          ? "Everywhere All at Once requires a payable X."
          : undefined;
    case AVENGERS_COMPOUND:
    case COMPOUND_REPRINT:
      return ports.hasTrait(s, "hero", "Avenger")
        ? undefined
        : "Play only if your identity has the Avenger trait.";
    case BATTLEFIELD_BENEVOLENCE:
      return enemies(s).some((q) => damageOn(s, q) > 0)
        ? undefined
        : "Battlefield Benevolence heals damage from an enemy.";
    case CAUGHT_IN_THE_CROSSFIRE:
      return wonderAttachmentTargets(s, p)!.length
        ? undefined
        : "Caught in the Crossfire attaches to a non-Elite minion without one.";
    case COORDINATED_EFFORT:
      return wonderAttachmentTargets(s, p)!.length
        ? undefined
        : "Coordinated Effort attaches to an encounter card without one.";
    case HEROIC_CONDITIONING:
      return playerOrder(s).some(
        (seat) =>
          !seatView(s, seat).player.inPlay.some(
            (q) => q.code === HEROIC_CONDITIONING && q.id !== p.id,
          ),
      )
        ? undefined
        : "Each player already controls a Heroic Conditioning.";
    case CAMEO:
      return "Cameo begins the game in play (Setup).";
  }
  return undefined;
}
/** Everywhere All at Once: choose X before paying X. Null for any other
 * card. */
export function wonderXCostOptions(
  s: GameState,
  p: Piece,
  costFor: (x: number) => number,
  canPay: (cost: number) => boolean,
): Option[] | null {
  if (p.code !== EVERYWHERE_ALL_AT_ONCE) return null;
  const out: Option[] = [];
  for (let x = 1; x <= schemes(s).length; x++) {
    const cost = costFor(x);
    if (!canPay(cost)) continue;
    out.push(
      O(
        String(x),
        `X = ${x} · remove threat from ${plural(x, "scheme")}`,
        [
          E("payRequest", {
            title: name(p),
            cost,
            piece: p,
            after: [E("play", { piece: p, lightningX: x })],
            cancelable: true,
            starLordCostHandled: true,
          }),
        ],
        p.code,
      ),
    );
  }
  return out;
}
/** Events. Stronger Together, Unified Strike and Disarming Defense resolve
 * only in their windows. */
export function wonderEvent(
  s: GameState,
  p: Piece,
  x?: number,
): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case STRONGER_TOGETHER:
    case UNIFIED_STRIKE:
    case DISARMING_DEFENSE:
      return [];
    case ACTIVE_ALTRUISM: {
      // 1 threat, and 2 additional for each overpaid energy (max 2).
      const extra = Math.min(ALTRUISM_LIMIT, wonderOverpaidEnergy(s, p.id));
      return [
        E("target", {
          group: "scheme",
          title: name(p),
          action: E("thwart", { amount: 1 + 2 * extra, action: true }),
        }),
      ];
    }
    case IONIC_BLAST: {
      // 3 damage, and 2 additional for each overpaid energy (max 3).
      const extra = Math.min(BLAST_LIMIT, wonderOverpaidEnergy(s, p.id));
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: 3 + 2 * extra, attack: true }),
        }),
      ];
    }
    case STARSTRUCK:
      // Damage equal to your ATK; overpaid with an energy resource: stun.
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: X("starstruck", {
            playerId,
            stun: wonderOverpaidEnergy(s, p.id) > 0,
          }),
        }),
      ];
    case BATTLEFIELD_BENEVOLENCE:
      return [X("benevolence", { playerId })];
    case EVERYWHERE_ALL_AT_ONCE:
      return [
        X("everywhere", {
          playerId,
          count: Math.max(1, Number(x || 1)),
          amount: wonderOverpaid(s, p.id) > 0 ? 3 : 2,
          chosen: [],
        }),
      ];
  }
  return null;
}
/** Entry abilities. `played` is true when the card was played from hand
 * rather than put into play. */
export function wonderEntered(
  s: GameState,
  p: Piece,
  played = false,
): Effect[] {
  // Hawkeye enters play with 4 arrow counters.
  if (p.code === HAWKEYE_ALLY && !p.counters) p.counters = HAWKEYE_ARROWS;
  // Firebird: overpaid for her, she gets a rebirth counter.
  if (p.code === FIREBIRD) {
    if (played && wonderOverpaid(s, p.id) > 0 && live(s, p)) p.counters = 1;
    clearOverpay(s, p.id);
  }
  if (!live(s, p)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  const out: Effect[] = [];
  // Attach to: the upgrade attaches as it enters play.
  if (
    [CAUGHT_IN_THE_CROSSFIRE, COORDINATED_EFFORT].includes(p.code) &&
    !p.attachedTo
  )
    out.push(X("attach", { id: p.id, playerId, actorId: playerId }));
  if (deadpoolTriggeredBlocked(s)) return out;
  // Scarlet Witch (Forced Response): after you play her.
  if (p.code === SCARLET_WITCH_ALLY && played)
    out.push(X("scarlet", { playerId, actorId: playerId }));
  // Sentry (Forced Response): after he enters play.
  if (p.code === SENTRY) out.push(X("sentry", { playerId, actorId: playerId }));
  return out;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** The events with a printed energy resource in a discard pile. */
function energyEventsIn(s: GameState, playerId: string): Piece[] {
  return alive(s, playerId)
    ? seatView(s, playerId).player.discard.filter(energyEvent)
    : [];
}
export function wonderAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<WonderPorts, "heroName" | "canPlay">,
): Option[] {
  const playerId = s.activePlayerId;
  const p = ownPiece(s, playerId, id);
  if (!p || !live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  const alter = s.player.form === "alter";
  switch (p.code) {
    case WONDER_FANS: {
      // Alter-Ego Action: exhaust → tuck an energy event or draw 1 card.
      if (!alter || p.exhausted) return [];
      const out: Option[] = [
        O(
          "wonder-fans-draw",
          "Wonder Fans · exhaust: draw 1 card",
          [E("exhaust", { id: p.id }), E("draw", { amount: 1 })],
          p.code,
        ),
      ];
      if (canTuck(s, playerId) && energyEventsIn(s, playerId).length)
        out.unshift(
          O(
            "wonder-fans-tuck",
            "Wonder Fans · exhaust: tuck an event with a printed energy resource from your discard pile under Ionic Physiology",
            [
              E("exhaust", { id: p.id }),
              X("tuck-choose", {
                playerId,
                source: "discard",
                kinds: ["event"],
                title: name(p),
              }),
            ],
            p.code,
          ),
        );
      return out;
    }
    case PACIFISM: {
      // Alter-Ego Action: exhaust Simon Williams or discard 3 cards tucked
      // under Ionic Physiology → discard this card.
      if (!alter) return [];
      const out: Option[] = [];
      if (!s.player.exhausted)
        out.push(
          O(
            "wonder-pacifism-exhaust",
            `Pacifism · exhaust ${ports.heroName(s, playerId)}: discard Pacifism`,
            [E("exhaust", { id: "hero" }), E("discardPiece", { id: p.id })],
            p.code,
          ),
        );
      if (wonderTucked(s, playerId).length >= TUCK_LIMIT)
        out.push(
          O(
            "wonder-pacifism-tucked",
            "Pacifism · discard 3 cards tucked under Ionic Physiology: discard Pacifism",
            [
              X("discard-tucked", { playerId, count: TUCK_LIMIT }),
              E("discardPiece", { id: p.id }),
            ],
            p.code,
          ),
        );
      return out;
    }
    case AVENGERS_COMPOUND:
    case COMPOUND_REPRINT: {
      // Action: exhaust → tuck an ally from your hand (none tucked) or play
      // the tucked ally as if it were in your hand.
      if (p.exhausted) return [];
      const held = p.silkTucked || [];
      if (!held.length)
        return s.player.hand.some((q) => card(q).type_code === "ally")
          ? [
              O(
                "wonder-compound-tuck",
                "Avengers Compound · exhaust: tuck an ally from your hand here",
                [E("exhaust", { id: p.id }), X("compound-tuck", { id: p.id })],
                p.code,
              ),
            ]
          : [];
      if (!ports.canPlay(s, held[0])) return [];
      return [
        O(
          "wonder-compound-play",
          `Avengers Compound · exhaust: play ${name(held[0])} as if it were in your hand`,
          [
            E("exhaust", { id: p.id }),
            X("compound-play", { id: p.id, allyId: held[0].id }),
          ],
          p.code,
        ),
      ];
    }
  }
  return [];
}
/** Avengers Compound: the tucked ally its action plays. */
export function wonderCompoundPlayable(s: GameState, id: string): boolean {
  return (
    s.flags[`wonderCompoundPlay:${id}`] === true &&
    s.player.inPlay.some(
      (q) => isCompound(q) && (q.silkTucked || []).some((x) => x.id === id),
    )
  );
}
export function wonderTakeCompound(
  s: GameState,
  id: string,
): Piece | undefined {
  delete s.flags[`wonderCompoundPlay:${id}`];
  for (const host of s.player.inPlay)
    if (isCompound(host)) {
      const p = takeFrom(host.silkTucked || [], id);
      if (p) return p;
    }
  return undefined;
}
/** Cards tucked under a player card leave with it: to their owners'
 * discard piles. */
export function wonderLeavingPlay(s: GameState, p: Piece): void {
  if (p.code !== IONIC_PHYSIOLOGY && !isCompound(p)) return;
  const fallback = controller(s, p.id)?.id || s.activePlayerId;
  for (const q of p.silkTucked || []) discardTucked(s, q, fallback);
  delete p.silkTucked;
}

// ---------------------------------------------------------------------------
// Responses and interrupts
// ---------------------------------------------------------------------------

/** After an event resolves: Ionic Physiology (Response) tucks an event with
 * a printed energy resource from your discard pile. */
export function wonderEventFinished(s: GameState, p: Piece): Effect[] {
  clearOverpay(s, p.id);
  const playerId = s.activePlayerId;
  const host = ionic(s, playerId);
  if (
    !host ||
    !live(s, host) ||
    !energyEvent(p) ||
    !canTuck(s, playerId) ||
    deadpoolTriggeredBlocked(s) ||
    !s.player.discard.some((q) => q.id === p.id)
  )
    return [];
  return [
    optional(
      "Ionic Physiology",
      `Tuck ${name(p)} from your discard pile under Ionic Physiology and heal 1 damage from your identity?`,
      [X("ionic-tuck", { id: p.id, playerId, actorId: playerId })],
      { actorId: playerId, sourceId: host.id, image: host.code },
    ),
  ];
}
/** Wonder Man (Forced Response): after he makes a basic attack, discard
 * each card tucked under Ionic Physiology. */
export function wonderBasicAttacked(s: GameState): Effect[] {
  const playerId = s.activePlayerId;
  if (!wonderHero(s) || !wonderTucked(s, playerId).length) return [];
  return [X("recycle", { playerId, actorId: playerId })];
}
/** After an identity changes form: Signature Sunglasses (Response) for its
 * player, and Jarvis (Response) after an Avenger hero changes into
 * alter-ego form. */
export function wonderFormChanged(
  s: GameState,
  previous: string,
  ports: Pick<WonderPorts, "heroSideTraits" | "heroName">,
): Effect[] {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId) || previous === s.player.form) return [];
  const out: Effect[] = [];
  if (!deadpoolTriggeredBlocked(s))
    for (const q of own(s, playerId, SIGNATURE_SUNGLASSES))
      if (
        (canTuck(s, playerId) &&
          s.player.discard.some(
            (c) =>
              ["event", "resource"].includes(card(c).type_code) &&
              printedEnergy(c),
          )) ||
        wonderTucked(s, playerId).length
      )
        out.push(
          optional(
            name(q),
            "Tuck an event or resource card with a printed energy resource from your discard pile under Ionic Physiology, or add a card tucked there to your hand?",
            [X("sunglasses", { playerId, actorId: playerId })],
            { actorId: playerId, sourceId: q.id, image: q.code },
          ),
        );
  if (
    s.player.form === "alter" &&
    ports.heroSideTraits(s, playerId).includes("Avenger")
  )
    for (const seat of playerOrder(s)) {
      const view = seatView(s, seat);
      if (deadpoolTriggeredBlocked(view)) continue;
      for (const q of own(s, seat.id, JARVIS))
        if (!q.exhausted)
          out.push(
            optional(
              name(q),
              `Exhaust Jarvis: ${ports.heroName(s, playerId)} gets +2 REC until the end of the phase, or discards a status card?`,
              [
                X("jarvis", {
                  id: q.id,
                  playerId: seat.id,
                  target: playerId,
                  actorId: seat.id,
                }),
              ],
              { actorId: seat.id, sourceId: q.id, image: q.code },
            ),
          );
    }
  return out;
}
/** "What Are You?" (Forced Interrupt): when Wonder Man would be defeated,
 * instead set his hit point dial to 4 and change him to alter-ego form; he
 * may tuck events until 3 are tucked; the card is removed from the game.
 * Returns null when it does not apply. */
export function wonderWouldBeDefeated(
  s: GameState,
  playerId: string,
  ports: Pick<WonderPorts, "log">,
): Effect[] | null {
  const view = seatView(s, playerId);
  if (
    view.heroId !== WONDER_MAN_ID ||
    view.player.form !== "hero" ||
    identityTextBlank(view) ||
    deadpoolTriggeredBlocked(view)
  )
    return null;
  const p = own(s, playerId, WHAT_ARE_YOU)[0];
  if (!p) return null;
  takeFrom(view.player.inPlay, p.id);
  s.removed.push(p);
  view.player.hp = WHAT_HIT_POINTS;
  view.flags.wonderAlterPending = true;
  ports.log(
    s,
    `"What Are You?": Wonder Man would be defeated; his hit point dial is set to ${WHAT_HIT_POINTS} and he changes to alter-ego form.`,
    "good",
  );
  return wonderFlush(s);
}
/** A player card being played or resolving, a payment, or an enemy
 * activation in progress. */
const busy = (s: GameState) =>
  !!s.attack ||
  !!s.scheming ||
  s.prompt?.kind === "payment" ||
  s.queue.some((e) => e.type === "play") ||
  s.resolving.some((p) => card(p).faction_code !== "encounter");
/** "What Are You?" changes Wonder Man to alter-ego form once nothing is in
 * progress, then he may tuck events. */
export function wonderFlush(s: GameState): Effect[] {
  if (busy(s)) return [];
  const out: Effect[] = [];
  for (const seat of s.players) {
    const view = seatView(s, seat);
    if (!view.flags.wonderAlterPending) continue;
    delete view.flags.wonderAlterPending;
    if (seat.eliminated) continue;
    out.push(X("what-are-you", { playerId: seat.id, actorId: seat.id }));
  }
  return out;
}
/** Unified Strike (Hero Interrupt): when an ally uses a basic power. */
export function wonderAllyPowerOptions(
  s: GameState,
  ally: Piece,
  packet: Effect,
  attack: boolean,
  ports: Pick<WonderPorts, "canPay" | "cardCost" | "requirements">,
): Option[] {
  if (!live(s, ally)) return [];
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat);
    if (
      view.player.form !== "hero" ||
      view.player.exhausted ||
      deadpoolTriggeredBlocked(view)
    )
      continue;
    const p = view.player.hand.find((q) => q.code === UNIFIED_STRIKE);
    if (
      !p ||
      !ports.canPay(view, ports.cardCost(view, p), ports.requirements(p))
    )
      continue;
    out.push(
      O(
        `wonder-unified:${p.id}`,
        `Unified Strike · exhaust ${seat.id === s.activePlayerId ? "your hero" : "that player's hero"}: add the hero's ${attack ? "ATK" : "THW"} to ${name(ally)}'s ${attack ? "ATK" : "THW"}, without consequential damage`,
        [
          X("unified-pay", {
            id: p.id,
            playerId: seat.id,
            actorId: seat.id,
            allyId: ally.id,
            attack,
            packet,
            owner: s.activePlayerId,
          }),
        ],
        p.code,
      ),
    );
  }
  return out;
}
/** Hawkeye (Response): after an ally makes a basic thwart. */
export function wonderAllyThwarted(s: GameState, ally: Piece): Effect[] {
  if (!s.minions.length) return [];
  const out: Effect[] = [];
  void ally;
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat);
    if (deadpoolTriggeredBlocked(view)) continue;
    for (const q of own(s, seat.id, HAWKEYE_ALLY))
      if (q.counters > 0)
        out.push(
          optional(
            name(q),
            `Remove an arrow counter from Hawkeye (${plural(q.counters, "counter")} left) to deal 2 damage to a minion?`,
            [X("hawkeye", { id: q.id, playerId: seat.id, actorId: seat.id })],
            { actorId: seat.id, sourceId: q.id, image: q.code },
          ),
        );
  }
  return out;
}
/** Firebird (Interrupt): when she would be defeated by consequential
 * damage, remove a rebirth counter to heal all damage from her instead. */
export function wonderConsequentialOptions(
  s: GameState,
  receipt: WonderConsequentialReceipt,
  after: Effect[],
  health: (p: Piece) => number,
): Option[] {
  const p = allInPlay(s).find((q) => q.id === receipt.allyId);
  if (
    !p ||
    p.code !== FIREBIRD ||
    !live(s, p) ||
    p.counters <= 0 ||
    p.damage + receipt.amount < health(p)
  )
    return [];
  return [
    O(
      `wonder-firebird:${p.id}`,
      "Firebird · remove a rebirth counter: heal all damage from her instead of being defeated",
      [X("firebird", { id: p.id, token: receipt.token, after })],
      p.code,
    ),
  ];
}
/** Stronger Together for each player whose hero shares a trait with the
 * damaged character other than their hero. */
function strongerOptions(
  s: GameState,
  target: string,
  amount: number,
  prevent: (n: number) => Effect,
  after: Effect[],
  ports: Pick<
    WonderPorts,
    | "hasTrait"
    | "identityTraits"
    | "heroStat"
    | "canPay"
    | "cardCost"
    | "requirements"
  >,
): Option[] {
  if (amount <= 0) return [];
  const damagedSeat = identityOf(target);
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    if (seat.id === damagedSeat) continue;
    const view = seatView(s, seat);
    if (view.player.form !== "hero" || deadpoolTriggeredBlocked(view)) continue;
    const p = view.player.hand.find((q) => q.code === STRONGER_TOGETHER);
    if (
      !p ||
      !ports.canPay(view, ports.cardCost(view, p), ports.requirements(p))
    )
      continue;
    const traits = ports.identityTraits(s, seat.id);
    if (!traits.some((t) => ports.hasTrait(s, target, t))) continue;
    const defense = ports.heroStat(s, seat.id, "defense");
    if (defense <= 0) continue;
    out.push(
      O(
        `wonder-stronger:${p.id}`,
        `Stronger Together · reduce that damage by ${defense} (your DEF)`,
        [
          X("stronger-pay", {
            id: p.id,
            playerId: seat.id,
            actorId: seat.id,
            prevent: prevent(defense),
            after,
          }),
        ],
        p.code,
      ),
    );
  }
  return out;
}
/** The active player's identity would take damage (not from an enemy
 * attack): Stronger Together for another player. */
export function wonderDamageOptions(
  s: GameState,
  packet: Effect,
  amount: number,
  ports: Pick<
    WonderPorts,
    | "hasTrait"
    | "identityTraits"
    | "heroStat"
    | "canPay"
    | "cardCost"
    | "requirements"
  >,
): Option[] {
  if (!packet || s.player.tough) return [];
  return strongerOptions(
    s,
    `hero:${s.activePlayerId}`,
    amount,
    (n) => E("ms:prevent-damage", { packet, amount: n }),
    [{ ...packet, wonderStronger: true }],
    ports,
  ).filter(() => !packet.wonderStronger);
}
/** A friendly ally would take damage: Stronger Together. */
export function wonderAllyDamageOptions(
  s: GameState,
  packet: Effect,
  amount: number,
  ports: Pick<
    WonderPorts,
    | "hasTrait"
    | "identityTraits"
    | "heroStat"
    | "canPay"
    | "cardCost"
    | "requirements"
  >,
): Option[] {
  const ally = allInPlay(s).find(
    (q) => q.id === packet.target && card(q).type_code === "ally",
  );
  if (!ally || ally.tough) return [];
  return strongerOptions(
    s,
    ally.id,
    amount,
    (n) => E("ms:prevent-damage", { packet, amount: n }),
    [packet],
    ports,
  );
}
/** An enemy attack's damage window: Stronger Together for the attacked
 * character other than the player's hero. `target` is "hero" or an ally. */
export function wonderAttackDamageOptions(
  s: GameState,
  target: string,
  amount: number,
  after: Effect[],
  ports: Pick<
    WonderPorts,
    | "hasTrait"
    | "identityTraits"
    | "heroStat"
    | "canPay"
    | "cardCost"
    | "requirements"
  >,
): Option[] {
  const id = target === "hero" ? `hero:${s.activePlayerId}` : target;
  return strongerOptions(
    s,
    id,
    amount,
    (n) => E("ms:prevent-damage", { amount: n }),
    after,
    ports,
  );
}
/** Swordsman (Hero Response): after a boost card is turned faceup during
 * an undefended attack against you, he defends without exhausting. */
export function wonderBoostOptions(s: GameState, after: Effect[]): Option[] {
  const a = s.attack;
  if (
    !a ||
    (a.defender && a.defender !== "none") ||
    a.eventDefense ||
    (a.targetPlayerId && a.targetPlayerId !== s.activePlayerId) ||
    s.player.form !== "hero" ||
    deadpoolTriggeredBlocked(s)
  )
    return [];
  return own(s, s.activePlayerId, SWORDSMAN).map((q) =>
    O(
      `wonder-swordsman:${q.id}`,
      "Swordsman · defend this attack without exhausting him",
      [X("swordsman", { id: q.id }), ...after],
      q.code,
    ),
  );
}
/** Disarming Defense (Hero Interrupt): when your hero defends against an
 * attack. */
export function wonderDefenseOptions(
  s: GameState,
  packet: Effect,
  ports: Pick<WonderPorts, "canPay" | "cardCost" | "requirements">,
): Option[] {
  const a = s.attack;
  if (!a?.id || s.player.form !== "hero" || deadpoolTriggeredBlocked(s))
    return [];
  const p = s.player.hand.find(
    (q) =>
      q.code === DISARMING_DEFENSE &&
      ports.canPay(s, ports.cardCost(s, q), ports.requirements(q)),
  );
  return p
    ? [
        O(
          `wonder-disarming:${p.id}`,
          "Disarming Defense · +2 DEF for this attack; take no damage to discard a Hero Action or Hero Response attachment from the attacker",
          [
            X("disarming-pay", {
              id: p.id,
              playerId: s.activePlayerId,
              token: a.id,
              packet: { ...packet, wonderDisarmingHandled: true },
            }),
          ],
          p.code,
        ),
      ]
    : [];
}
/** After an enemy attack: Grim Reaper's Forced Response and Disarming
 * Defense's outcome. */
export function wonderAfterAttack(
  s: GameState,
  receipt: {
    token: string;
    attackerId: string;
    playerId: string;
    targetId: string;
    damageTaken: number;
    performed: boolean;
    textBlank: boolean;
    defeatedAlly: boolean;
  },
): MutagenForcedResponse[] {
  const out: MutagenForcedResponse[] = [];
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (
    p?.code === GRIM_REAPER &&
    receipt.defeatedAlly &&
    !receipt.textBlank &&
    alive(s, receipt.playerId)
  )
    out.push({
      id: `${receipt.token}:grim-reaper`,
      sourceId: p.id,
      title: name(p),
      effects: [X("deal", { playerId: receipt.playerId })],
    });
  for (const seat of s.players) {
    const flags = seatView(s, seat).flags;
    if (flags[`wonderDisarming:${receipt.token}`] === undefined) continue;
    delete flags[`wonderDisarming:${receipt.token}`];
    if (
      receipt.performed &&
      receipt.damageTaken === 0 &&
      receipt.targetId === `hero:${seat.id}`
    )
      out.push({
        id: `${receipt.token}:disarming`,
        title: "Disarming Defense",
        effects: [
          X("disarm", {
            attackerId: receipt.attackerId,
            playerId: seat.id,
            actorId: seat.id,
          }),
        ],
      });
  }
  return out;
}
/** Caught in the Crossfire (Interrupt): when a friendly character attacks,
 * 1 damage to each attached minion. */
export function wonderCrossfire(s: GameState): string[] {
  return allInPlay(s)
    .filter(
      (q) =>
        q.code === CAUGHT_IN_THE_CROSSFIRE &&
        !!q.attachedTo &&
        s.minions.some((m) => m.id === q.attachedTo) &&
        !isTextBlank(s, q),
    )
    .map((q) => q.attachedTo!);
}
/** Brother vs. Brother: an additional cost to attack Grim Reaper. */
export function wonderAttackCostDue(s: GameState, target: string): boolean {
  return (
    s.minions.some((m) => m.id === target && m.code === GRIM_REAPER) &&
    s.sideSchemes.some((q) => q.code === BROTHER_VS_BROTHER && live(s, q))
  );
}
/** Brother vs. Brother: Grim Reaper cannot be attacked by a player with no
 * card in hand, unless the cost of this attack was paid. */
export function wonderAttackBlocked(s: GameState, target: string): boolean {
  return (
    wonderAttackCostDue(s, target) &&
    !s.player.hand.length &&
    s.flags.wonderBrotherPaid !== target
  );
}
/** Brother vs. Brother's cost: discard a card from your hand, then
 * `continuation`. */
export function wonderAttackCost(s: GameState, continuation: Effect): Effect[] {
  return [X("brother", { continuation, playerId: s.activePlayerId })];
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Scythe Strike and Death Cannot Die. */
export function wonderEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== SCYTHE_STRIKE && p.code !== DEATH_CANNOT_DIE) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  return [
    X(p.code === SCYTHE_STRIKE ? "scythe" : "death", {
      playerId,
      actorId: playerId,
    }),
  ];
}
/** Death Cannot Die's boost: Grim Reaper activates after this activation. */
export function wonderBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== DEATH_CANNOT_DIE) return null;
  if (isTextBlank(s, p)) return [];
  return [X("death-boost", { playerId: s.activePlayerId })];
}
/** Grim Reaper in play. */
function reaper(s: GameState): Piece | undefined {
  return s.minions.find((m) => m.code === GRIM_REAPER);
}

// ---------------------------------------------------------------------------
// Coordinated Effort
// ---------------------------------------------------------------------------

/** An action of an encounter card begins: with Coordinated Effort attached,
 * any player may help pay its costs. */
export function wonderCoordinatedBegin(s: GameState, id: string): void {
  if (
    allInPlay(s).some(
      (q) => q.code === COORDINATED_EFFORT && q.attachedTo === id && live(s, q),
    )
  )
    s.flags.wonderCoordinated = id;
}
export function wonderCoordinatedEnd(s: GameState): void {
  for (const seat of s.players)
    delete seatView(s, seat).flags.wonderCoordinated;
}
/** A payment for an encounter card's cost that any player may help pay. */
export function wonderCoordinatedPayment(s: GameState): boolean {
  return s.flags.wonderCoordinated !== undefined;
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Caught in the Crossfire and Coordinated Effort attach to an encounter
 * card, staying under their player's control. */
function attachTo(
  s: GameState,
  p: Piece,
  target: string,
  ports: Pick<WonderPorts, "log">,
) {
  const host = encounterCards(s).find((q) => q.id === target);
  if (!host) return;
  p.attachedTo = target;
  ports.log(s, `${name(p)} attaches to ${name(host)}.`);
}
/** The friendly characters, for a status discard. */
function statusTargets(s: GameState, playerId: string): string[] {
  if (!alive(s, playerId)) return [];
  const p = seatView(s, playerId).player;
  return (["stunned", "confused", "tough"] as const).filter((k) => p[k]);
}

export function resolveWonderEffect(
  s: GameState,
  e: Effect,
  ports: WonderPorts,
): boolean {
  if (!e.type.startsWith("wonder:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "wonder:attach": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      const targets = wonderAttachmentTargets(s, p) || [];
      if (!targets.length) {
        ports.discardPiece(s, p.id);
        ports.log(
          s,
          `${name(p)} has nothing to attach to, so it is discarded.`,
        );
        break;
      }
      if (targets.length === 1) {
        attachTo(s, p, targets[0].id, ports);
        break;
      }
      ports.choose(
        s,
        name(p),
        "Choose the card to attach it to.",
        targets.map((t) =>
          O(
            t.id,
            t.label,
            [X("attach-to", { id: p.id, target: t.id, playerId })],
            t.code,
          ),
        ),
      );
      break;
    }
    case "wonder:attach-to": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      if ((wonderAttachmentTargets(s, p) || []).some((t) => t.id === e.target))
        attachTo(s, p, String(e.target), ports);
      break;
    }
    case "wonder:ionic-tuck": {
      // Ionic Physiology: tuck the event from your discard pile → heal 1.
      if (!canTuck(s, playerId)) break;
      const view = seatView(s, playerId);
      const p = takeFrom(view.player.discard, String(e.id));
      if (!p) break;
      tuck(s, playerId, p);
      ports.log(s, `${name(p)} is tucked under Ionic Physiology.`, "good");
      ports.queue(s, E("heal", { target: "hero", amount: 1 }));
      break;
    }
    case "wonder:tuck-choose": {
      // Tuck a card with a printed energy resource from the discard pile.
      if (!canTuck(s, playerId)) break;
      const kinds = (e.kinds as string[]) || ["event"];
      const options = seatView(s, playerId)
        .player.discard.filter(
          (q) => kinds.includes(card(q).type_code) && printedEnergy(q),
        )
        .filter((q, i, a) => a.findIndex((r) => r.code === q.code) === i);
      if (!options.length) break;
      ports.choose(
        s,
        String(e.title || "Ionic Physiology"),
        "Choose the card to tuck under Ionic Physiology.",
        options.map((q) =>
          O(q.id, name(q), [X("tuck-card", { id: q.id, playerId })], q.code),
        ),
      );
      break;
    }
    case "wonder:tuck-card": {
      if (!canTuck(s, playerId)) break;
      const p = takeFrom(seatView(s, playerId).player.discard, String(e.id));
      if (!p) break;
      tuck(s, playerId, p);
      ports.log(s, `${name(p)} is tucked under Ionic Physiology.`, "good");
      break;
    }
    case "wonder:recycle": {
      // Wonder Man: discard each card tucked under Ionic Physiology.
      const held = ionic(s, playerId)?.silkTucked || [];
      if (!held.length) break;
      const count = held.length;
      for (const q of held.splice(0)) discardTucked(s, q, playerId);
      ports.log(
        s,
        `Wonder Man discards the ${plural(count, "card")} tucked under Ionic Physiology.`,
      );
      break;
    }
    case "wonder:discard-tucked": {
      const host = ionic(s, playerId);
      const held = host?.silkTucked || [];
      for (const q of held.splice(0, Number(e.count || 0)))
        discardTucked(s, q, playerId);
      break;
    }
    case "wonder:sunglasses": {
      // Signature Sunglasses: tuck an event or resource with a printed
      // energy resource, or add a tucked card to your hand.
      const options: Option[] = [];
      if (
        canTuck(s, playerId) &&
        seatView(s, playerId).player.discard.some(
          (q) =>
            ["event", "resource"].includes(card(q).type_code) &&
            printedEnergy(q),
        )
      )
        options.push(
          O(
            "tuck",
            "Tuck a card from your discard pile under Ionic Physiology",
            [
              X("tuck-choose", {
                playerId,
                kinds: ["event", "resource"],
                title: "Signature Sunglasses",
              }),
            ],
          ),
        );
      for (const q of wonderTucked(s, playerId))
        options.push(
          O(
            `hand:${q.id}`,
            `Add ${name(q)} to your hand`,
            [X("untuck", { id: q.id, playerId })],
            q.code,
          ),
        );
      if (options.length)
        ports.choose(s, "Signature Sunglasses", "Choose one.", options);
      break;
    }
    case "wonder:untuck": {
      const host = ionic(s, playerId);
      const p = host && takeFrom(host.silkTucked || [], String(e.id));
      if (!p) break;
      seatView(s, playerId).player.hand.push(p);
      ports.log(s, `${name(p)} is added to your hand from Ionic Physiology.`);
      break;
    }
    case "wonder:jarvis": {
      // Jarvis: exhaust → +2 REC until the end of the phase, or discard a
      // status card from that identity.
      const p = ownPiece(s, playerId, String(e.id));
      const target = String(e.target);
      if (!p || p.exhausted || !alive(s, target)) break;
      const statuses = statusTargets(s, target);
      ports.choose(s, "Jarvis", "Choose one.", [
        O("rec", "That identity gets +2 REC until the end of the phase", [
          E("exhaust", { id: p.id }),
          X("jarvis-rec", { target }),
        ]),
        ...statuses.map((k) =>
          O(`status:${k}`, `Discard its ${k} status card`, [
            E("exhaust", { id: p.id }),
            X("jarvis-status", { target, status: k }),
          ]),
        ),
      ]);
      break;
    }
    case "wonder:jarvis-rec": {
      const target = String(e.target);
      if (!alive(s, target)) break;
      const flags = seatView(s, target).flags;
      const key = phaseKey(s);
      flags.wonderJarvisRecover =
        (flags.wonderJarvisPhase === key
          ? Number(flags.wonderJarvisRecover || 0)
          : 0) + JARVIS_RECOVER;
      flags.wonderJarvisPhase = key;
      ports.log(s, "Jarvis: +2 REC until the end of the phase.", "good");
      break;
    }
    case "wonder:jarvis-status": {
      const target = String(e.target);
      if (!alive(s, target)) break;
      const p = seatView(s, target).player;
      const k = String(e.status) as "stunned" | "confused" | "tough";
      if (p[k]) {
        p[k] = false;
        ports.log(s, `Jarvis: the ${k} status card is discarded.`, "good");
      }
      break;
    }
    case "wonder:what-are-you": {
      // "What Are You?": change to alter-ego form, then tuck events with a
      // printed energy resource until 3 are tucked.
      if (!alive(s, playerId)) break;
      if (ports.form(s, playerId) === "hero")
        ports.queue(
          s,
          E("flip", { counts: false, target: "alter", actorId: playerId }),
        );
      ports.queue(s, X("what-tuck", { playerId, actorId: playerId }));
      break;
    }
    case "wonder:what-tuck": {
      if (!canTuck(s, playerId) || !energyEventsIn(s, playerId).length) break;
      const options = energyEventsIn(s, playerId)
        .filter((q, i, a) => a.findIndex((r) => r.code === q.code) === i)
        .map((q) =>
          O(
            q.id,
            `Tuck ${name(q)}`,
            [
              X("tuck-card", { id: q.id, playerId }),
              X("what-tuck", { playerId, actorId: playerId }),
            ],
            q.code,
          ),
        );
      ports.choose(
        s,
        '"What Are You?"',
        `Tuck events with a printed energy resource from your discard pile under Ionic Physiology (${wonderTucked(s, playerId).length}/${TUCK_LIMIT})?`,
        [...options, O("done", "Stop tucking", [])],
      );
      break;
    }
    case "wonder:starstruck": {
      // Starstruck: damage equal to your ATK; stun when overpaid with energy.
      const target = String(e.target);
      const amount = ports.heroStat(s, playerId, "attack");
      ports.queue(
        s,
        E("damage", { target, amount, attack: true }),
        ...(e.stun ? [E("status", { target, status: "stunned" })] : []),
      );
      break;
    }
    case "wonder:benevolence": {
      // Battlefield Benevolence: heal 2 damage from an enemy → confuse it.
      const damaged = enemies(s).filter((q) => damageOn(s, q) > 0);
      if (!damaged.length) break;
      ports.choose(
        s,
        "Battlefield Benevolence",
        "Choose the enemy to heal 2 damage from and confuse.",
        damaged.map((q) =>
          O(
            q.id,
            `${name(q)} (${q.id === s.villain?.id ? "villain" : "minion"})`,
            [X("benevolence-heal", { target: q.id })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "wonder:benevolence-heal": {
      const target = String(e.target);
      const q = enemies(s).find((x) => x.id === target);
      if (!q || damageOn(s, q) <= 0) break;
      ports.queue(
        s,
        E("heal", { target, amount: 2 }),
        E("status", { target, status: "confused" }),
      );
      break;
    }
    case "wonder:everywhere": {
      // Everywhere All at Once: choose X schemes; remove 2 threat from each
      // (3 when overpaid).
      const chosen = (e.chosen as string[]) || [];
      const count = Number(e.count || 1);
      const left = schemes(s).filter((t) => !chosen.includes(t.id));
      if (chosen.length >= count || !left.length) {
        ports.queue(
          s,
          ...chosen.map((target) =>
            E("thwart", { target, amount: Number(e.amount), action: true }),
          ),
        );
        break;
      }
      ports.choose(
        s,
        "Everywhere All at Once",
        `Choose scheme ${chosen.length + 1} of ${count}.`,
        left.map((t) =>
          O(
            t.id,
            t.label,
            [
              X("everywhere", {
                playerId,
                count,
                amount: e.amount,
                chosen: [...chosen, t.id],
              }),
            ],
            t.code,
          ),
        ),
      );
      break;
    }
    case "wonder:scarlet": {
      // Scarlet Witch: discard the top card of the encounter deck; a
      // treachery resolves its "When Revealed" ability.
      const { piece } = ports.discardTop(s);
      if (!piece) break;
      ports.log(s, `Scarlet Witch discards ${name(piece)}.`);
      if (
        card(piece).type_code === "treachery" &&
        /When Revealed/i.test(card(piece).text || "")
      )
        ports.resolveWhenRevealed(s, piece, playerId);
      break;
    }
    case "wonder:sentry": {
      // Sentry: search the encounter deck for a side scheme and reveal it;
      // otherwise 6 threat on the main scheme.
      ports.revealHidden(s);
      const found = s.encounter.deck.find(
        (q) => card(q).type_code === "side_scheme",
      );
      if (!found) {
        ports.shuffleEncounter(s);
        ports.log(
          s,
          "Sentry finds no side scheme: 6 threat on the main scheme.",
          "bad",
        );
        ports.queue(s, E("threat", { target: "main", amount: SENTRY_THREAT }));
        break;
      }
      const options = s.encounter.deck
        .filter((q) => card(q).type_code === "side_scheme")
        .filter((q, i, a) => a.findIndex((r) => r.code === q.code) === i);
      if (options.length === 1) {
        ports.queue(s, X("sentry-reveal", { id: found.id, playerId }));
        break;
      }
      ports.choose(
        s,
        "Sentry",
        "Choose the side scheme to reveal.",
        options.map((q) =>
          O(
            q.id,
            name(q),
            [X("sentry-reveal", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "wonder:sentry-reveal": {
      const p = takeFrom(s.encounter.deck, String(e.id));
      ports.shuffleEncounter(s);
      if (!p) {
        ports.queue(s, E("threat", { target: "main", amount: SENTRY_THREAT }));
        break;
      }
      if (alive(s, playerId)) ports.reveal(s, p, playerId);
      else s.encounter.discard.push(p);
      break;
    }
    case "wonder:hawkeye": {
      // Hawkeye: remove 1 arrow counter → deal 2 damage to a minion.
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.counters <= 0 || !s.minions.length) break;
      p.counters--;
      ports.queue(
        s,
        E("target", {
          group: "minion",
          title: "Hawkeye",
          action: E("damage", { amount: 2, source: p.id }),
        }),
      );
      break;
    }
    case "wonder:firebird": {
      // Firebird: remove a rebirth counter → heal all damage from her
      // instead of being defeated by the consequential damage.
      const p = allInPlay(s).find((q) => q.id === e.id);
      const after = (e.after as Effect[]) || [];
      if (!p || p.counters <= 0) {
        ports.queue(s, ...after);
        break;
      }
      p.counters--;
      p.damage = 0;
      s.flags[`sinisterConsequential:${e.token}`] = 0;
      ports.log(
        s,
        "Firebird removes a rebirth counter and heals all her damage.",
        "good",
      );
      ports.queue(s, ...after);
      break;
    }
    case "wonder:unified-pay": {
      // Unified Strike: play it, exhausting your hero.
      const view = seatView(s, playerId);
      const p = view.player.hand.find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      const owner = String(e.owner || s.activePlayerId);
      if (!p || view.player.exhausted || view.player.form !== "hero") {
        ports.queue(s, { ...packet, wonderAllyHandled: true, actorId: owner });
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(view, p),
          piece: p,
          requirements: ports.requirements(p),
          cancelable: true,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [
                X("unified", {
                  playerId,
                  attack: e.attack,
                  packet,
                  owner,
                }),
              ],
              continuation: [],
            }),
          ],
          cancellationQueue: [
            { ...packet, wonderAllyHandled: true, actorId: owner },
          ],
        }),
      );
      break;
    }
    case "wonder:unified": {
      const packet = e.packet as Effect;
      const owner = String(e.owner || s.activePlayerId);
      const view = seatView(s, playerId);
      let bonus = 0;
      if (!view.player.exhausted) {
        view.player.exhausted = true;
        bonus = ports.heroStat(s, playerId, e.attack ? "attack" : "thwart");
      }
      ports.log(
        s,
        `Unified Strike: +${bonus} ${e.attack ? "ATK" : "THW"} for this use, without consequential damage.`,
        "good",
      );
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + bonus,
        wonderNoConsequence: true,
        wonderAllyHandled: true,
        actorId: owner,
      });
      break;
    }
    case "wonder:stronger-pay": {
      // Stronger Together: play it from that player's hand, then reduce the
      // damage by the player's DEF.
      const view = seatView(s, playerId);
      const p = view.player.hand.find((q) => q.id === e.id);
      const after = (e.after as Effect[]) || [];
      if (!p) {
        ports.queue(s, ...after);
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(view, p),
          piece: p,
          requirements: ports.requirements(p),
          cancelable: true,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [X("stronger", { prevent: e.prevent })],
              continuation: after,
            }),
          ],
          cancellationQueue: after,
        }),
      );
      break;
    }
    case "wonder:stronger":
      if (e.prevent) ports.queue(s, e.prevent as Effect);
      break;
    case "wonder:swordsman": {
      // Swordsman defends without exhausting.
      const p = ownPiece(s, s.activePlayerId, String(e.id));
      const a = s.attack;
      if (!p || !a || (a.defender && a.defender !== "none")) break;
      ports.queue(s, E("defender", { id: p.id, withoutExhaust: true }));
      break;
    }
    case "wonder:disarming-pay": {
      // Disarming Defense: +2 DEF for this attack.
      const p = s.player.hand.find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      if (!p) {
        ports.queue(s, packet);
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(s, p),
          piece: p,
          requirements: ports.requirements(p),
          cancelable: true,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [X("disarming", { token: e.token, playerId })],
              continuation: [
                {
                  ...packet,
                  amount: Number(packet.amount || 0) + 2,
                },
              ],
            }),
          ],
          cancellationQueue: [packet],
        }),
      );
      break;
    }
    case "wonder:disarming":
      s.flags[`wonderDisarming:${e.token}`] = playerId;
      break;
    case "wonder:disarm": {
      // Disarming Defense: no damage taken → discard an attachment with
      // "Hero Action" or "Hero Response" from the attacking enemy.
      const attached = s.attachments.filter(
        (q) =>
          q.attachedTo === e.attackerId &&
          /Hero (?:Action|Response)/.test(card(q).text || ""),
      );
      if (!attached.length) break;
      if (attached.length === 1) {
        ports.discardPiece(s, attached[0].id);
        ports.log(
          s,
          `Disarming Defense discards ${name(attached[0])}.`,
          "good",
        );
        break;
      }
      ports.choose(
        s,
        "Disarming Defense",
        "Choose the attachment to discard.",
        attached.map((q) =>
          O(q.id, name(q), [E("discardPiece", { id: q.id })], q.code),
        ),
      );
      break;
    }
    case "wonder:brother": {
      // Brother vs. Brother: discard 1 card from your hand to attack Grim
      // Reaper.
      const continuation = e.continuation as Effect;
      const hand = seatView(s, playerId).player.hand;
      if (!hand.length) {
        ports.log(
          s,
          "Brother vs. Brother: no card to discard, so Grim Reaper cannot be attacked.",
        );
        break;
      }
      ports.choose(
        s,
        "Brother vs. Brother",
        "Discard 1 card from your hand to attack Grim Reaper.",
        hand.map((q) =>
          O(
            q.id,
            `Discard ${name(q)}`,
            [
              E("discardHand", { id: q.id }),
              E("flag", {
                key: "wonderBrotherPaid",
                value: continuation.target,
              }),
              { ...continuation, wonderBrotherPaid: true },
            ],
            q.code,
          ),
        ),
      );
      break;
    }
    case "wonder:compound-tuck": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || (p.silkTucked || []).length) break;
      const allies = s.player.hand.filter((q) => card(q).type_code === "ally");
      if (!allies.length) break;
      ports.choose(
        s,
        "Avengers Compound",
        "Choose the ally to tuck here.",
        allies.map((q) =>
          O(
            q.id,
            name(q),
            [X("compound-tuck-card", { id: p.id, allyId: q.id })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "wonder:compound-tuck-card": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || (p.silkTucked || []).length) break;
      const q = takeFrom(s.player.hand, String(e.allyId));
      if (!q) break;
      (p.silkTucked ||= []).push(q);
      ports.log(s, `${name(q)} is tucked under Avengers Compound.`);
      break;
    }
    case "wonder:compound-play": {
      const p = ownPiece(s, playerId, String(e.id));
      const q = p && (p.silkTucked || []).find((x) => x.id === e.allyId);
      if (!q) break;
      s.flags[`wonderCompoundPlay:${q.id}`] = true;
      ports.playCard(s, q);
      break;
    }
    case "wonder:cameo": {
      // Cameo: search your collection for an identity-specific ally of an
      // identity not in this game.
      const allies = ports.cameoAllies(s);
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) break;
      if (!allies.length) {
        ports.queue(s, X("cameo-finish", { id: p.id, playerId, left: 2 }));
        break;
      }
      ports.choose(
        s,
        "Cameo",
        "Choose an identity-specific ally of an identity not in this game to shuffle into your deck.",
        allies.map((code) =>
          O(
            code,
            name(code),
            [X("cameo-ally", { id: p.id, code, playerId, actorId: playerId })],
            code,
          ),
        ),
      );
      break;
    }
    case "wonder:cameo-ally": {
      const view = seatView(s, playerId);
      const ally = ports.makePiece(s, String(e.code));
      ally.ownerId = playerId;
      view.player.deck.push(ally);
      ports.shuffleDeck(s, playerId);
      ports.log(s, `Cameo shuffles ${name(ally)} into the deck.`, "good");
      ports.queue(s, X("cameo-finish", { id: e.id, playerId, left: 2 }));
      break;
    }
    case "wonder:cameo-finish": {
      // Discard 2 cards from your hand and remove Cameo from the game.
      const view = seatView(s, playerId);
      const left = Number(e.left || 0);
      if (left > 0 && view.player.hand.length) {
        ports.choose(
          s,
          "Cameo",
          `Discard ${plural(left, "card")} from your hand.`,
          view.player.hand.map((q) =>
            O(
              q.id,
              `Discard ${name(q)}`,
              [
                E("discardHand", { id: q.id }),
                X("cameo-finish", { id: e.id, playerId, left: left - 1 }),
              ],
              q.code,
            ),
          ),
        );
        break;
      }
      const p = takeFrom(view.player.inPlay, String(e.id));
      if (p) {
        s.removed.push(p);
        ports.log(s, "Cameo is removed from the game.");
      }
      break;
    }
    case "wonder:deal":
      // Grim Reaper: a facedown encounter card for the ally's controller.
      if (alive(s, playerId)) ports.dealEncounter(s, playerId);
      break;
    case "wonder:scythe": {
      // Scythe Strike: Grim Reaper activates against you; otherwise 2
      // indirect damage.
      if (!alive(s, playerId)) break;
      if (reaper(s)) ports.queue(s, X("reaper-activate", { playerId }));
      else
        ports.queue(
          s,
          E("indirect", {
            actorId: playerId,
            amount: 2,
            source: "",
            sourceTitle: "Scythe Strike",
          }),
        );
      break;
    }
    case "wonder:death": {
      // Death Cannot Die: Grim Reaper activates against you; if he is not in
      // play, find him and reveal him.
      if (!alive(s, playerId)) break;
      if (reaper(s)) {
        ports.queue(s, X("reaper-activate", { playerId }));
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === GRIM_REAPER);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        const setAside = seatView(s, playerId).player.setAside || [];
        const i = setAside.findIndex((q) => q.code === GRIM_REAPER);
        if (i >= 0) found = setAside.splice(i, 1)[0];
      }
      ports.shuffleEncounter(s);
      if (!found) {
        ports.log(s, "Death Cannot Die: Grim Reaper cannot be found.");
        break;
      }
      ports.reveal(s, found, playerId);
      break;
    }
    case "wonder:death-boost":
      // Death Cannot Die's boost: Grim Reaper activates after this
      // activation.
      if (reaper(s) && alive(s, playerId))
        ports.afterThisActivation(
          s,
          X("reaper-activate", { playerId, actorId: playerId }),
        );
      break;
    case "wonder:reaper-activate": {
      const p = reaper(s);
      if (!p || !alive(s, playerId)) break;
      const request: MutagenActivation = {
        enemyId: p.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
      };
      ports.activate(s, request);
      break;
    }
    default:
      return false;
  }
  return true;
}
