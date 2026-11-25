/**
 * Falcon, from his hero pack: Falcon and Sam Wilson with his signature cards,
 * Harlem's Protector and Viper's nemesis set, and the pack's player cards:
 * the leadership and basic cards of his starter deck, Captain America's
 * Shield, Winter Soldier, Misty Knight and Ops Room. The Techno modular set
 * follows separately.
 *
 * Rules: the printed card texts. A card's boost icons are the printed [star]
 * and boost icons in its boost area. While Falcon is in hero form, the top
 * card of the encounter deck is played faceup during the player phase.
 * Captain America's Shield is linked to the Captain America upgrade: a copy
 * is set aside for each Captain America in a deck, and it never joins a deck.
 * Adam Warlock, Cloud 9 and The Power of Flight reprint 17011, 29014 and
 * 42022 and resolve through those rules codes; The Triskelion, Energy, Genius
 * and Strength compile as exact equivalents of the core set's cards.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type { MutagenEnginePorts } from "./mutagen-formula.js";
import type { PaymentSource } from "./payment.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

export const FALCON_ID = "falcon";
export const FALCON_HERO = "53001a";
export const SAM_WILSON = "53001b";
export const REDWING = "53002";
export const BIRD_OF_PREY = "53003";
export const BIRDS_EYE_VIEW = "53004";
export const UP_UP_AND_AWAY = "53005";
export const FALCONS_FLOCK = "53006";
export const SOUP_KITCHEN = "53007";
export const AERIAL_EVACUATION = "53008";
export const AERIAL_RECON = "53009";
export const BATTLEFIELD_AWARENESS = "53010";
export const DRAW_THEIR_FIRE = "53011";
export const TALON_LINE = "53012";
export const VIBRANIUM_MICROWEAVE = "53013";
export const ADAM_WARLOCK = "53014";
export const AERO = "53015";
export const CLOUD_9 = "53016";
export const HUGIN_AND_MUNIN = "53017";
export const SPECTRUM_ALLY = "53018";
export const STRENGTH_IN_DIVERSITY = "53019";
export const FLIGHT_SQUADRON = "53020";
export const RESOURCE_RESERVE = "53021";
export const THE_TRISKELION = "53022";
export const CAPTAIN_AMERICA_TITLE = "53023";
export const WINGMAN = "53024";
export const POWER_OF_FLIGHT = "53028";
export const HARLEMS_PROTECTOR = "53029";
export const VIPER = "53030";
export const SERPENT_SOLUTIONS = "53031";
export const SERPENT_SOLDIER = "53032";
export const ADDERTISEMENT = "53033";
export const CAPTAINS_SHIELD = "53034";
export const WINTER_SOLDIER_ALLY = "53035";
export const MISTY_KNIGHT = "53036";
export const OPS_ROOM = "53037";

/** Falcon's Flock: Uses (5 bird counters). */
export const FLOCK_BIRDS = 5;
/** Harlem's Protector: Uses (3 emergency counters). */
export const EMERGENCY_COUNTERS = 3;
/** Ops Room: Uses (3 alert counters). */
export const OPS_ALERTS = 3;
/** Soup Kitchen: the next ally or support costs 2 less. */
export const SOUP_REDUCTION = 2;
/** Hugin & Munin search the top 10 cards of the encounter deck. */
export const HUGIN_DEPTH = 10;
/** Viper discards the top 5 cards of the encounter deck. */
export const VIPER_DISCARDS = 5;
/** The heroes whose players may play Captain America. */
export const CAPTAIN_AMERICA_HEROES: readonly string[] = [
  FALCON_ID,
  "winter_soldier",
];

/** Exact reprints that resolve through the native rules code. */
export const FALCON_REPRINTS: readonly (readonly [string, string])[] = [
  [ADAM_WARLOCK, "17011"],
  [CLOUD_9, "29014"],
  [POWER_OF_FLIGHT, "42022"],
];
export const FALCON_SCRIPT_CODES: readonly string[] = [
  FALCON_HERO,
  SAM_WILSON,
  REDWING,
  BIRD_OF_PREY,
  BIRDS_EYE_VIEW,
  UP_UP_AND_AWAY,
  FALCONS_FLOCK,
  SOUP_KITCHEN,
  AERIAL_EVACUATION,
  AERIAL_RECON,
  BATTLEFIELD_AWARENESS,
  DRAW_THEIR_FIRE,
  TALON_LINE,
  VIBRANIUM_MICROWEAVE,
  HARLEMS_PROTECTOR,
  VIPER,
  SERPENT_SOLUTIONS,
  SERPENT_SOLDIER,
  ADDERTISEMENT,
];
export const FALCON_PACK_SCRIPT_CODES: readonly string[] = [
  AERO,
  HUGIN_AND_MUNIN,
  SPECTRUM_ALLY,
  STRENGTH_IN_DIVERSITY,
  FLIGHT_SQUADRON,
  RESOURCE_RESERVE,
  CAPTAIN_AMERICA_TITLE,
  WINGMAN,
  CAPTAINS_SHIELD,
  WINTER_SOLDIER_ALLY,
  MISTY_KNIGHT,
  OPS_ROOM,
];
export const FALCON_ALL_SCRIPT_CODES: readonly string[] = [
  ...FALCON_SCRIPT_CODES,
  ...FALCON_PACK_SCRIPT_CODES,
  ...FALCON_REPRINTS.map(([code]) => code),
];
/** The encounter cards of the hero's sets, revealed through the reveal
 * window. */
export const FALCON_ENCOUNTER_CODES: readonly string[] = [
  HARLEMS_PROTECTOR,
  VIPER,
  SERPENT_SOLUTIONS,
  SERPENT_SOLDIER,
  ADDERTISEMENT,
];
/** The obligation that stays in play in its player's area. */
export const FALCON_IN_PLAY_OBLIGATIONS: readonly string[] = [
  HARLEMS_PROTECTOR,
];

/** A pending consequential damage packet (the engine's receipt). */
export interface FalconConsequentialReceipt {
  token: string;
  allyId: string;
  amount: number;
}
export interface FalconPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** A character ("hero", "hero:<id>" or a piece) has this trait now. */
  hasTrait(s: GameState, id: string, trait: string): boolean;
  /** The printed traits of this player's identity in its current form. */
  identityTraits(s: GameState, playerId: string): string[];
  /** This player's identity's REC. */
  recover(s: GameState, playerId: string): number;
  /** The active player could pay for this card now. */
  canPayCard(s: GameState, p: Piece): boolean;
  cardCost(s: GameState, p: Piece): number;
  /** Return a card in play to its owner's hand. */
  returnToHand(s: GameState, id: string): void;
  /** This player's identity can change to alter-ego form now. */
  canChangeToAlter(s: GameState, playerId: string): boolean;
  /** Prevent consequential damage of a pending packet. */
  preventConsequential(
    s: GameState,
    receipt: FalconConsequentialReceipt,
    amount: number,
    after: Effect[],
  ): void;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const F = (type: string, args: Record<string, unknown> = {}) =>
  E(`falcon:${type}`, args);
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
/** The phase key for "until the end of the phase". */
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
/** The first copy of each card, for searches that show one option a card. */
const firstOfEach = (pieces: Piece[]) =>
  pieces.filter((p, i, a) => a.findIndex((q) => q.code === p.code) === i);
const encounterCards = (s: GameState) =>
  s.encounter.deck.length + s.encounter.discard.length > 0;

/** The printed [star] and boost icons in a card's boost area. */
export function falconBoostIcons(p: Piece | string): number {
  const c = card(p);
  return (c.boost || 0) + (c.boost_star ? 1 : 0);
}
/** The card has the printed Aerial trait. */
export function falconAerialCard(p: Piece | string): boolean {
  return printedTrait(p, "Aerial");
}

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

/** Falcon or Sam Wilson with a printed text box. */
function falconIdentity(view: GameState): boolean {
  return view.heroId === FALCON_ID && !identityTextBlank(view);
}
/** Falcon in hero form with a printed text box. */
function falconHero(view: GameState): boolean {
  return falconIdentity(view) && view.player.form === "hero";
}
/** The live cards with this code the player controls. */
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
/** Falcon: during the player phase, the top card of the encounter deck is
 * played faceup while he is in hero form. */
export function falconTopFaceup(s: GameState): Piece | undefined {
  if (s.phase !== "player") return undefined;
  if (!playerOrder(s).some((seat) => falconHero(seatView(s, seat))))
    return undefined;
  return s.encounter.deck[0];
}
/** The top card's description for a choice, when it is faceup. */
function topLabel(s: GameState): string | undefined {
  const top = falconTopFaceup(s);
  return top
    ? `${name(top)} (${plural(falconBoostIcons(top), "boost icon")})`
    : undefined;
}
/** Discard exactly the top card of the encounter deck. Serpent Solutions
 * answers it through the engine's discard. */
function discardTop(
  s: GameState,
  ports: FalconPorts,
  source: string,
): Piece | undefined {
  const { piece } = ports.discardTop(s);
  if (piece)
    ports.log(
      s,
      `${source}: ${name(piece)} is discarded from the top of the encounter deck (${plural(falconBoostIcons(piece), "boost icon")}).`,
    );
  return piece;
}

/** Captain America's Shield is linked to the Captain America upgrade: a copy
 * is set aside for each Captain America in a deck. */
export function falconInitialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  const titles = [...s.player.deck, ...s.player.hand].filter(
    (p) => p.code === CAPTAIN_AMERICA_TITLE,
  ).length;
  if (!titles) return;
  const zone = (s.player.setAside ||= []);
  const have = zone.filter((p) => p.code === CAPTAINS_SHIELD).length;
  for (let i = have; i < titles; i++) {
    const p = makePiece(s, CAPTAINS_SHIELD);
    p.ownerId = s.activePlayerId;
    zone.push(p);
  }
}
/** Harlem's Protector enters its player's area with its emergency
 * counters. */
export function falconObligationEntered(p: Piece) {
  if (p.code === HARLEMS_PROTECTOR) p.counters = EMERGENCY_COUNTERS;
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Aero: each Aerial character the chosen player controls gets +1 ATK until
 * the end of the phase. */
function aeroBonus(s: GameState, playerId: string): number {
  if (!alive(s, playerId)) return 0;
  const flags = seatView(s, playerId).flags;
  return flags.falconAeroPhase === phaseKey(s)
    ? Number(flags.falconAero || 0)
    : 0;
}
/** Falcon's hero form: Vibranium Microweave, Captain America's Shield and
 * Aero. */
export function falconHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T, aerial: () => boolean): T {
  if (s.player.form !== "hero" || !alive(s, s.activePlayerId)) return stats;
  const playerId = s.activePlayerId;
  const defense =
    (falconHero(s) ? own(s, playerId, VIBRANIUM_MICROWEAVE).length : 0) +
    own(s, playerId, CAPTAINS_SHIELD).length;
  const aero = aeroBonus(s, playerId);
  const attack = aero && aerial() ? aero : 0;
  return defense || attack
    ? {
        ...stats,
        attack: stats.attack + attack,
        defense: stats.defense + defense,
      }
    : stats;
}
/** Captain America's Shield: your hero gains retaliate 1. */
export function falconHeroRetaliate(s: GameState): number {
  return s.player.form === "hero"
    ? own(s, s.activePlayerId, CAPTAINS_SHIELD).length
    : 0;
}
/** The printed resources of the card tucked under Spectrum. */
function spectrumTucked(p: Piece): Card | undefined {
  const tucked = p.silkTucked?.[0];
  return tucked ? card(tucked) : undefined;
}
/** Spectrum's tucked card and Aero, for an ally. */
export function falconAllyModifiers(
  s: GameState,
  p: Piece,
  hasTrait: (id: string, trait: string) => boolean,
): { attack: number; thwart: number } {
  const out = { attack: 0, thwart: 0 };
  if (p.code === SPECTRUM_ALLY && live(s, p)) {
    const c = spectrumTucked(p);
    const wild = !!c?.resource_wild;
    if (c && (wild || c.resource_mental)) out.thwart += 2;
    if (c && (wild || c.resource_physical)) out.attack += 2;
  }
  const seat = controller(s, p.id)?.id;
  const aero = seat ? aeroBonus(s, seat) : 0;
  if (aero && hasTrait(p.id, "Aerial")) out.attack += aero;
  return out;
}
/** Spectrum: an energy resource on the tucked card gives her +2 hit
 * points. */
export function falconAllyHealth(s: GameState, p: Piece): number {
  if (p.code !== SPECTRUM_ALLY || !live(s, p)) return 0;
  const c = spectrumTucked(p);
  return c && (c.resource_wild || c.resource_energy) ? 2 : 0;
}
/** Each of the player's allies has the Aerial trait. */
function allAerial(
  s: GameState,
  playerId: string,
  hasTrait: (id: string, trait: string) => boolean,
): boolean {
  return seatView(s, playerId)
    .player.inPlay.filter((q) => card(q).type_code === "ally")
    .every((q) => hasTrait(q.id, "Aerial"));
}
/** Flight Squadron: if each of your allies has the Aerial trait, increase
 * your ally limit by 1. */
export function falconAllyLimit(
  s: GameState,
  hasTrait: (id: string, trait: string) => boolean,
): number {
  if (deadpoolTriggeredBlocked(s)) return 0;
  return own(s, s.activePlayerId, FLIGHT_SQUADRON).length &&
    allAerial(s, s.activePlayerId, hasTrait)
    ? 1
    : 0;
}
/** Soup Kitchen: the next ally or support played this phase costs 2 less. */
export function falconCostModifier(s: GameState, c: Card): number {
  if (!["ally", "support"].includes(c.type_code)) return 0;
  return s.flags.falconSoup === phaseKey(s) ? -SOUP_REDUCTION : 0;
}
/** The Aerial allies a Wingman can attach to: one without a Wingman. */
function wingmanTargets(
  s: GameState,
  hasTrait: (id: string, trait: string) => boolean,
): Piece[] {
  return allInPlay(s).filter(
    (q) =>
      card(q).type_code === "ally" &&
      hasTrait(q.id, "Aerial") &&
      !allInPlay(s).some((w) => w.code === WINGMAN && w.attachedTo === q.id),
  );
}
export function falconAttachmentTargets(
  s: GameState,
  p: Piece,
  hasTrait: (id: string, trait: string) => boolean,
): { id: string; label: string; code: string }[] | null {
  if (p.code !== WINGMAN) return null;
  return wingmanTargets(s, hasTrait).map((q) => ({
    id: q.id,
    label: name(q),
    code: q.code,
  }));
}
/** Printed play restrictions of the pack's cards. */
export function falconPlayRestriction(
  s: GameState,
  p: Piece,
  hasTrait: (id: string, trait: string) => boolean,
): string | undefined {
  switch (p.code) {
    case FLIGHT_SQUADRON:
      if (!hasTrait("hero", "Aerial"))
        return "Play only if your identity has the Aerial trait.";
      if (s.player.inPlay.some((q) => printedTrait(q, "Team")))
        return "Max 1 Team card per player.";
      return undefined;
    case RESOURCE_RESERVE:
      return s.player.inPlay.some((q) => q.code === RESOURCE_RESERVE)
        ? "Max 1 Resource Reserve per player."
        : undefined;
    case CAPTAIN_AMERICA_TITLE:
      return CAPTAIN_AMERICA_HEROES.includes(s.heroId)
        ? undefined
        : "Play only if you are the Bucky Barnes or Sam Wilson player.";
    case WINGMAN:
      return wingmanTargets(s, hasTrait).length
        ? undefined
        : "Wingman attaches to an Aerial ally without a Wingman.";
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Entering play and playing cards
// ---------------------------------------------------------------------------

/** The cards used to pay for this card, still in a discard pile. */
function paidCards(s: GameState, p: Piece): Piece[] {
  const ids = String(s.flags[`falconPaid:${p.id}`] || "")
    .split(",")
    .filter(Boolean);
  const out: Piece[] = [];
  for (const seat of s.players)
    for (const q of seatView(s, seat).player.discard)
      if (ids.includes(q.id)) out.push(q);
  return out;
}
/** Record the cards spent to pay for Spectrum. */
export function falconRecordPaid(
  s: GameState,
  target: Piece | undefined,
  spent: Piece | undefined,
): void {
  if (!target || !spent || target.code !== SPECTRUM_ALLY) return;
  const key = `falconPaid:${target.id}`;
  s.flags[key] = [String(s.flags[key] || ""), spent.id]
    .filter(Boolean)
    .join(",");
}
/** Entry abilities of the pack's cards. `played` is true when the card was
 * played rather than put into play. */
export function falconEntered(
  s: GameState,
  p: Piece,
  played = false,
): Effect[] {
  // Uses: the counters are placed as the card enters play.
  if (p.code === FALCONS_FLOCK && !p.counters) p.counters = FLOCK_BIRDS;
  if (p.code === OPS_ROOM && !p.counters) p.counters = OPS_ALERTS;
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  switch (p.code) {
    case HUGIN_AND_MUNIN:
      return s.encounter.deck.length
        ? [
            optional(
              name(p),
              `Search the top ${HUGIN_DEPTH} cards of the encounter deck for a minion and put it into play engaged with you, then ready 1 character you control for each of its boost icons?`,
              [F("hugin", { id: p.id, playerId, actorId: playerId })],
              { actorId: playerId, sourceId: p.id, image: p.code },
            ),
          ]
        : [];
    case SPECTRUM_ALLY: {
      const paid = played ? paidCards(s, p) : [];
      delete s.flags[`falconPaid:${p.id}`];
      return paid.length
        ? [
            optional(
              name(p),
              "Tuck 1 card used to pay for Spectrum under her?",
              [
                F("spectrum", {
                  id: p.id,
                  playerId,
                  ids: paid.map((q) => q.id),
                  actorId: playerId,
                }),
              ],
              { actorId: playerId, sourceId: p.id, image: p.code },
            ),
          ]
        : [];
    }
  }
  return [];
}
/** After a player plays a card: Eagle-Eyed and Flight Squadron for an
 * Aerial card; Soup Kitchen's reduction is used by an ally or support. */
export function falconCardPlayed(
  s: GameState,
  p: Piece,
  hasTrait: (id: string, trait: string) => boolean,
): Effect[] {
  const playerId = s.activePlayerId;
  if (
    ["ally", "support"].includes(card(p).type_code) &&
    s.flags.falconSoup === phaseKey(s)
  )
    delete s.flags.falconSoup;
  if (
    !alive(s, playerId) ||
    !falconAerialCard(p) ||
    deadpoolTriggeredBlocked(s)
  )
    return [];
  const out: Effect[] = [];
  // Eagle-Eyed (Response): discard the top card of the encounter deck.
  if (falconHero(s) && encounterCards(s))
    out.push(
      optional(
        "Eagle-Eyed",
        `You played an Aerial card. Discard the top card of the encounter deck${topLabel(s) ? ` (${topLabel(s)})` : ""}?`,
        [F("eagle-eyed", { playerId, actorId: playerId })],
        { actorId: playerId, image: FALCON_HERO },
      ),
    );
  // Flight Squadron: if each of your allies has the Aerial trait, exhaust it
  // to ready an ally you control.
  if (allAerial(s, playerId, hasTrait))
    for (const q of own(s, playerId, FLIGHT_SQUADRON))
      if (
        !q.exhausted &&
        s.player.inPlay.some((a) => card(a).type_code === "ally" && a.exhausted)
      )
        out.push(
          optional(
            name(q),
            "Exhaust Flight Squadron to ready an ally you control?",
            [F("squadron", { id: q.id, playerId, actorId: playerId })],
            { actorId: playerId, sourceId: q.id, image: q.code },
          ),
        );
  return out;
}
/** Event abilities. */
export function falconEvent(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case BIRD_OF_PREY:
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: F("prey", { amount: 4, attack: true, playerId }),
        }),
      ];
    case BIRDS_EYE_VIEW:
      return [
        E("target", {
          group: "scheme",
          title: name(p),
          action: F("view", { amount: 3, action: true, playerId }),
        }),
      ];
    case STRENGTH_IN_DIVERSITY:
      return [F("diversity", { playerId })];
    case UP_UP_AND_AWAY:
      // Its Hero Response resolves only in its window.
      return [];
  }
  return null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** Captain America's Shield where Captain America can find it. */
function findShield(s: GameState): Piece | undefined {
  return [
    ...(s.player.setAside || []),
    ...s.player.deck,
    ...s.player.discard,
    ...s.player.inPlay,
  ].find((q) => q.code === CAPTAINS_SHIELD);
}
export function falconAbilityOptions(
  s: GameState,
  id: string,
  ports: FalconPorts,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  const playerId = s.activePlayerId;
  if (["hero", "identity"].includes(id)) {
    // Sam Wilson: Birds of a Feather (once per round).
    if (
      s.heroId !== FALCON_ID ||
      s.player.form !== "alter" ||
      identityTextBlank(s) ||
      s.flags.falconBirdsRound === s.round ||
      !s.player.hand.length
    )
      return [];
    return [
      O(
        "falcon-birds",
        "Sam Wilson · discard 1 card: search your deck and discard pile for a Bird card",
        [F("birds", { playerId })],
        SAM_WILSON,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  const hero = s.player.form === "hero";
  switch (p.code) {
    case REDWING:
      return hero && !p.exhausted && encounterCards(s)
        ? [
            O(
              "falcon-redwing",
              "Redwing · exhaust, return him to your hand and discard the top encounter card: deal X damage to an enemy or remove X threat",
              [F("redwing", { id, playerId })],
              p.code,
            ),
          ]
        : [];
    case SOUP_KITCHEN:
      return !hero &&
        s.heroId === FALCON_ID &&
        !identityTextBlank(s) &&
        !s.player.exhausted &&
        !p.exhausted
        ? [
            O(
              "falcon-soup",
              "Soup Kitchen · exhaust Sam Wilson and Soup Kitchen: heal his REC; the next ally or support this phase costs 2 less",
              [
                E("exhaust", { id: "hero" }),
                E("exhaust", { id }),
                F("soup", { playerId }),
              ],
              p.code,
            ),
          ]
        : [];
    case AERIAL_RECON:
      return hero && !p.exhausted && encounterCards(s)
        ? [
            O(
              "falcon-recon",
              "Aerial Recon · exhaust and deal a player 1 facedown encounter card: place 1 recon counter here",
              [F("recon", { id, playerId })],
              p.code,
            ),
          ]
        : [];
    case AERO:
      return hero && !p.exhausted
        ? [
            O(
              "falcon-aero",
              "Aero · exhaust: a player's Aerial characters get +1 ATK this phase",
              [E("exhaust", { id }), F("aero", { playerId })],
              p.code,
            ),
          ]
        : [];
    case RESOURCE_RESERVE:
      return !p.exhausted &&
        !(p.silkTucked || []).length &&
        s.player.hand.some((q) => card(q).type_code === "resource")
        ? [
            O(
              "falcon-reserve",
              "Resource Reserve · exhaust: tuck 1 resource card from your hand under it",
              [F("reserve", { id, playerId })],
              p.code,
            ),
          ]
        : [];
    case CAPTAIN_AMERICA_TITLE:
      return hero &&
        !p.exhausted &&
        ports.canPay(s, 1, ["physical"]) &&
        !!findShield(s)
        ? [
            O(
              "falcon-captain",
              "Captain America · exhaust and spend a physical resource: find Captain America's Shield and add it to your hand",
              [F("captain", { id, playerId })],
              p.code,
            ),
          ]
        : [];
    case HARLEMS_PROTECTOR:
      return !hero && p.counters > 0 && ports.canPay(s, 1, [])
        ? [
            O(
              "falcon-harlem",
              "Harlem's Protector · spend 1 resource: remove 1 emergency counter",
              [F("harlem-pay", { id, playerId })],
              p.code,
            ),
          ]
        : [];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Responses and interrupts
// ---------------------------------------------------------------------------

/** Draw Their Fire: after the villain phase begins. */
export function falconVillainPhaseBegins(s: GameState): Effect[] {
  const out: Effect[] = [];
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat);
    if (!falconHero(view) || deadpoolTriggeredBlocked(view)) continue;
    for (const q of own(s, seat.id, DRAW_THEIR_FIRE))
      out.push(
        optional(
          name(q),
          "Discard Draw Their Fire? Falcon does not exhaust to defend until the end of the phase.",
          [F("draw-fire", { id: q.id, playerId: seat.id, actorId: seat.id })],
          { actorId: seat.id, sourceId: q.id, image: q.code },
        ),
      );
  }
  return out;
}
/** Draw Their Fire: Falcon defends without exhausting this phase. */
export function falconDefendsWithoutExhaust(view: GameState): boolean {
  return falconHero(view) && view.flags.falconDrawFire === phaseKey(view);
}
/** Battlefield Awareness as Falcon uses a basic power. */
export function falconBasicOptions(
  s: GameState,
  packet: Effect,
  power: "attack" | "thwart" | "defense",
  after: Effect[],
): Option[] {
  if (!falconHero(s) || deadpoolTriggeredBlocked(s) || !encounterCards(s))
    return [];
  if (power === "attack" && s.player.stunned) return [];
  if (power === "thwart" && s.player.confused) return [];
  const stat = { attack: "ATK", thwart: "THW", defense: "DEF" }[power];
  return own(s, s.activePlayerId, BATTLEFIELD_AWARENESS)
    .filter((q) => !q.exhausted)
    .map((q) =>
      O(
        `falcon-awareness:${q.id}`,
        `Battlefield Awareness · exhaust and discard the top encounter card${topLabel(s) ? ` (${topLabel(s)})` : ""}: +1 ${stat} for each of its boost icons`,
        [F("awareness", { id: q.id, packet, after })],
        q.code,
      ),
    );
}
/** Up, Up, and Away after an attacking enemy is given a facedown boost
 * card. */
export function falconAttackBoostOptions(
  s: GameState,
  after: Effect[],
  ports: FalconPorts,
): Option[] {
  const a = s.attack;
  if (!a?.pendingBoosts?.length || s.player.form !== "hero") return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  if (a.defender && a.defender !== "none" && !a.eventDefense) return [];
  if (a.targetPlayerId && a.targetPlayerId !== s.activePlayerId) return [];
  const used = String(s.flags[`falconUua:${a.id}`] || "")
    .split(",")
    .filter(Boolean);
  const boost = a.pendingBoosts.find((q) => !used.includes(q.id));
  if (!boost) return [];
  const p = s.player.hand.find(
    (q) => q.code === UP_UP_AND_AWAY && ports.canPayCard(s, q),
  );
  return p
    ? [
        O(
          `falcon-uua:${p.id}`,
          "Up, Up, and Away · look at the facedown boost card and the top encounter card, swap them if you choose, and draw 1 card for each boost icon",
          [
            F("uua-pay", {
              id: p.id,
              boostId: boost.id,
              playerId: s.activePlayerId,
            }),
            ...after,
          ],
          p.code,
        ),
      ]
    : [];
}
/** Ops Room: a friendly character would take damage while defending. */
function opsRoomOptions(
  s: GameState,
  target: string,
  packet: Effect,
): Option[] {
  const a = s.attack;
  if (!a || !(packet.damageFromAttack || packet.enemyAttack)) return [];
  const defending =
    target === "hero"
      ? a.defender === "hero" &&
        (a.targetPlayerId || s.activePlayerId) === s.activePlayerId
      : a.defender === target;
  if (!defending) return [];
  const used: string[] = packet.falconUsed || [];
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    if (deadpoolTriggeredBlocked(seatView(s, seat))) continue;
    for (const q of own(s, seat.id, OPS_ROOM))
      if (q.counters > 0 && !used.includes(q.id))
        out.push(
          O(
            `falcon-ops:${q.id}`,
            `Ops Room · remove 1 alert counter (${q.counters} left): prevent 1 of that damage and remove 1 threat from a scheme`,
            [
              E("ms:prevent-damage", { packet, amount: 1 }),
              F("ops", { id: q.id, actorId: seat.id }),
              { ...packet, falconUsed: [...used, q.id] },
            ],
            q.code,
          ),
        );
  }
  return out;
}
/** Aerial Evacuation for another friendly character. */
function evacuationOptions(
  s: GameState,
  packet: Effect,
  amount: number,
  label: string,
  damagedHero?: string,
): Option[] {
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    if (seat.id === damagedHero) continue;
    const view = seatView(s, seat);
    if (view.player.form !== "hero" || deadpoolTriggeredBlocked(view)) continue;
    for (const q of own(s, seat.id, AERIAL_EVACUATION))
      out.push(
        O(
          `falcon-evacuation:${q.id}`,
          `Aerial Evacuation · prevent all ${amount} damage to ${label}; you${damagedHero ? " and they" : ""} change to alter-ego form`,
          [
            E("ms:prevent-damage", { packet, amount }),
            F("evacuate", {
              id: q.id,
              playerId: seat.id,
              hero: damagedHero,
              actorId: seat.id,
            }),
            { ...packet, falconUsed: [...(packet.falconUsed || []), q.id] },
          ],
          q.code,
        ),
      );
  }
  return out;
}
/** The active player's identity would take damage: Aerial Evacuation for a
 * teammate, Vibranium Microweave for Falcon and Ops Room. */
export function falconDamageOptions(
  s: GameState,
  packet: Effect,
  amount: number,
  ports: Pick<FalconPorts, "heroName">,
): Option[] {
  if (amount <= 0 || s.player.tough || !packet) return [];
  const playerId = s.activePlayerId;
  const out = evacuationOptions(
    s,
    packet,
    amount,
    ports.heroName(s, playerId),
    playerId,
  );
  if (falconHero(s) && !deadpoolTriggeredBlocked(s))
    for (const q of own(s, playerId, VIBRANIUM_MICROWEAVE))
      if (!q.exhausted)
        out.push(
          O(
            `falcon-microweave:${q.id}`,
            "Vibranium Microweave · exhaust: prevent 1 of that damage and deal 1 damage to an enemy",
            [
              E("exhaust", { id: q.id }),
              E("ms:prevent-damage", { packet, amount: 1 }),
              E("target", {
                group: "enemy",
                title: name(q),
                action: E("damage", { amount: 1 }),
              }),
              { ...packet, falconUsed: [...(packet.falconUsed || []), q.id] },
            ],
            q.code,
          ),
        );
  out.push(...opsRoomOptions(s, "hero", packet));
  return out;
}
/** An enemy attack's damage window: Vibranium Microweave for Falcon,
 * Aerial Evacuation for another friendly character and Ops Room for a
 * defending one. `target` is "hero" or an ally's ID. */
export function falconAttackDamageOptions(
  s: GameState,
  target: string,
  amount: number,
  after: Effect[],
  ports: Pick<FalconPorts, "heroName">,
): Option[] {
  const a = s.attack;
  if (!a || amount <= 0) return [];
  const key = `falconUsed:${a.id}`;
  const used = String(s.flags[key] || "")
    .split(",")
    .filter(Boolean);
  const mark = (id: string) =>
    E("flag", { key, value: [...used, id].join(",") });
  const playerId = s.activePlayerId;
  const ally = allInPlay(s).find(
    (q) => q.id === target && card(q).type_code === "ally",
  );
  if (target !== "hero" && !ally) return [];
  const label = ally ? name(ally) : ports.heroName(s, playerId);
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    if (target === "hero" && seat.id === playerId) continue;
    const view = seatView(s, seat);
    if (view.player.form !== "hero" || deadpoolTriggeredBlocked(view)) continue;
    for (const q of own(s, seat.id, AERIAL_EVACUATION))
      out.push(
        O(
          `falcon-evacuation:${q.id}`,
          `Aerial Evacuation · prevent all ${amount} damage to ${label}; you${target === "hero" ? " and they" : ""} change to alter-ego form`,
          [
            E("ms:prevent-damage", { amount }),
            F("evacuate", {
              id: q.id,
              playerId: seat.id,
              hero: target === "hero" ? playerId : undefined,
              actorId: seat.id,
            }),
            ...after,
          ],
          q.code,
        ),
      );
  }
  if (target === "hero" && falconHero(s) && !deadpoolTriggeredBlocked(s))
    for (const q of own(s, playerId, VIBRANIUM_MICROWEAVE))
      if (!q.exhausted)
        out.push(
          O(
            `falcon-microweave:${q.id}`,
            "Vibranium Microweave · exhaust: prevent 1 of that damage and deal 1 damage to an enemy",
            [
              E("exhaust", { id: q.id }),
              E("ms:prevent-damage", { amount: 1 }),
              E("target", {
                group: "enemy",
                title: name(q),
                action: E("damage", { amount: 1 }),
              }),
              ...after,
            ],
            q.code,
          ),
        );
  const defending =
    target === "hero"
      ? a.defender === "hero" && (a.targetPlayerId || playerId) === playerId
      : a.defender === target;
  if (defending)
    for (const seat of playerOrder(s)) {
      if (deadpoolTriggeredBlocked(seatView(s, seat))) continue;
      for (const q of own(s, seat.id, OPS_ROOM))
        if (q.counters > 0 && !used.includes(q.id))
          out.push(
            O(
              `falcon-ops:${q.id}`,
              `Ops Room · remove 1 alert counter (${q.counters} left): prevent 1 of that damage and remove 1 threat from a scheme`,
              [
                mark(q.id),
                E("ms:prevent-damage", { amount: 1 }),
                F("ops", { id: q.id, actorId: seat.id }),
                ...after,
              ],
              q.code,
            ),
          );
    }
  return out;
}
/** A friendly ally would take damage: Aerial Evacuation and Ops Room. */
export function falconAllyDamageOptions(
  s: GameState,
  packet: Effect,
  amount: number,
): Option[] {
  const ally = allInPlay(s).find(
    (q) => q.id === packet.target && card(q).type_code === "ally",
  );
  if (!ally || amount <= 0) return [];
  return [
    ...evacuationOptions(s, packet, amount, name(ally)),
    ...opsRoomOptions(s, ally.id, packet),
  ];
}
/** Wingman: another Aerial ally would take consequential damage. */
export function falconConsequentialOptions(
  s: GameState,
  receipt: FalconConsequentialReceipt,
  after: Effect[],
  hasTrait: (id: string, trait: string) => boolean,
): Option[] {
  const target = allInPlay(s).find((q) => q.id === receipt.allyId);
  if (!target || receipt.amount <= 0 || !hasTrait(target.id, "Aerial"))
    return [];
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat);
    if (deadpoolTriggeredBlocked(view)) continue;
    for (const w of own(s, seat.id, WINGMAN)) {
      const host = allInPlay(s).find(
        (q) => q.id === w.attachedTo && card(q).type_code === "ally",
      );
      if (!host || host.id === target.id || host.exhausted) continue;
      out.push(
        O(
          `falcon-wingman:${w.id}`,
          `Wingman · exhaust ${name(host)}: prevent 1 consequential damage to ${name(target)}`,
          [F("wingman", { id: w.id, receipt, after, actorId: seat.id })],
          w.code,
        ),
      );
    }
  }
  return out;
}
/** Misty Knight as she thwarts. */
export function falconAllyThwartOptions(
  s: GameState,
  p: Piece,
  packet: Effect,
): Option[] {
  if (p.code !== MISTY_KNIGHT || !live(s, p) || p.confused) return [];
  if (!s.encounter.deck.length || deadpoolTriggeredBlocked(s)) return [];
  return [
    O(
      "falcon-misty",
      "Misty Knight · look at the top 2 encounter cards and discard 1: +1 THW for each of its boost icons",
      [F("misty", { id: p.id, packet })],
      p.code,
    ),
  ];
}
/** After an ally uses a basic power: Winter Soldier after he attacks and
 * defeats an enemy. */
export function falconAfterAllyBasic(
  s: GameState,
  p: Piece,
  result: { attack: boolean; defeatedMinion: boolean },
): Effect[] {
  if (
    p.code !== WINTER_SOLDIER_ALLY ||
    !live(s, p) ||
    !result.attack ||
    !result.defeatedMinion ||
    deadpoolTriggeredBlocked(s)
  )
    return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  return [
    optional(
      name(p),
      "Winter Soldier attacked and defeated an enemy. Remove 2 threat from a scheme?",
      [
        E("target", {
          group: "scheme",
          title: name(p),
          action: E("thwart", { amount: 2, action: false }),
        }),
      ],
      { actorId: playerId, sourceId: p.id, image: p.code },
    ),
  ];
}
/** Aerial Recon: a player who would be dealt an encounter card. */
export function falconReconAvailable(s: GameState): boolean {
  return playerOrder(s).some(
    (seat) =>
      !deadpoolTriggeredBlocked(seatView(s, seat)) &&
      own(s, seat.id, AERIAL_RECON).some((q) => q.counters > 0),
  );
}
/** The encounter cards to deal one by one, each answerable by Aerial
 * Recon. */
export function falconReconDeals(
  s: GameState,
  deals: string[],
  after: Effect[],
): Effect {
  const owner =
    playerOrder(s).find((seat) =>
      own(s, seat.id, AERIAL_RECON).some((q) => q.counters > 0),
    )?.id || s.activePlayerId;
  return F("recon-deals", { deals, index: 0, after, actorId: owner });
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** Serpent Solutions' Forced Response: a Serpent Society minion discarded
 * from the top of the encounter deck is dealt to the first player as a
 * facedown encounter card. */
export function falconTopDiscarded(
  s: GameState,
  pieces: Piece[],
  log: (text: string) => void,
): void {
  if (!s.sideSchemes.some((q) => q.code === SERPENT_SOLUTIONS && live(s, q)))
    return;
  for (const p of pieces) {
    if (card(p).type_code !== "minion" || !printedTrait(p, "Serpent Society"))
      continue;
    const i = s.encounter.discard.findIndex((q) => q.id === p.id);
    if (i < 0 || !alive(s, s.firstPlayerId)) continue;
    s.encounter.discard.splice(i, 1);
    p.dealtTo = s.firstPlayerId;
    s.encounter.dealt.push(p);
    log(
      `Serpent Solutions: ${name(p)} is dealt to the first player as a facedown encounter card.`,
    );
  }
}
/** Viper's Forced Response after she activates. */
export function falconActivated(s: GameState, enemyId: string): Effect[] {
  const p = s.minions.find((q) => q.id === enemyId);
  return p && p.code === VIPER && live(s, p) ? [F("viper", { id: p.id })] : [];
}
/** When Revealed abilities. */
export function falconReveal(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== ADDERTISEMENT) return null;
  return isTextBlank(s, p) ? [] : [F("addertisement")];
}
/** Boost abilities. */
export function falconBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== SERPENT_SOLDIER) return null;
  const activation = s.attack || s.scheming;
  if (isTextBlank(s, p) || !activation) return [];
  return [F("serpent-boost", { enemyId: activation.attacker })];
}

// ---------------------------------------------------------------------------
// Payment
// ---------------------------------------------------------------------------

/** Falcon's Flock: remove a bird counter for an energy resource for an
 * Aerial card. */
export function falconResourceSources(
  s: GameState,
  targetCode?: string,
): PaymentSource[] {
  if (!targetCode || !falconAerialCard(targetCode)) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  return s.player.inPlay
    .filter((q) => q.code === FALCONS_FLOCK && q.counters > 0 && live(s, q))
    .map((q) => ({
      id: q.id,
      code: q.code,
      name: name(q),
      kind: "ability",
      resources: ["energy"],
      description: `Remove 1 bird counter (${q.counters} left) · 1 energy resource for an Aerial card`,
    }));
}
/** Falcon's Flock pays: a bird counter comes off; the last one discards
 * it. */
export function falconSpendResource(
  s: GameState,
  id: string,
  discard: (s: GameState, id: string) => void,
): boolean {
  const q = s.player.inPlay.find(
    (x) => x.id === id && x.code === FALCONS_FLOCK,
  );
  if (!q || q.counters <= 0) return false;
  q.counters--;
  if (!q.counters) discard(s, q.id);
  return true;
}
/** Resource Reserve: any player may spend the tucked resource card as if
 * it were in their hand. */
export function falconReserveSources(
  s: GameState,
  resourcesOf: (p: Piece) => Resource[],
): PaymentSource[] {
  const out: PaymentSource[] = [];
  for (const seat of playerOrder(s))
    for (const host of own(s, seat.id, RESOURCE_RESERVE))
      for (const p of host.silkTucked || [])
        out.push({
          id: `falcon-reserve:${p.id}`,
          code: p.code,
          name: `Resource Reserve · ${name(p)}`,
          kind: "card",
          resources: resourcesOf(p),
          description: "The resource card tucked under Resource Reserve",
        });
  return out;
}
/** The tucked resource card is spent: it goes to its owner's discard
 * pile. */
export function falconSpendReserve(
  s: GameState,
  id: string,
  paidFor?: Piece,
): boolean {
  if (!id.startsWith("falcon-reserve:")) return false;
  const pieceId = id.slice("falcon-reserve:".length);
  for (const seat of s.players) {
    const view = seatView(s, seat);
    for (const host of view.player.inPlay) {
      const i = (host.silkTucked || []).findIndex((q) => q.id === pieceId);
      if (i < 0) continue;
      const [p] = host.silkTucked!.splice(i, 1);
      const owner =
        s.players.find((x) => x.id === p.ownerId && !x.eliminated)?.id ||
        seat.id;
      seatView(s, owner).player.discard.push(p);
      falconRecordPaid(s, paidFor, p);
      return true;
    }
  }
  return false;
}
/** Cards tucked under a player card leave with it: to their owners' discard
 * piles. */
export function falconLeavingPlay(s: GameState, p: Piece): void {
  if (![RESOURCE_RESERVE, SPECTRUM_ALLY].includes(p.code)) return;
  for (const q of p.silkTucked || []) {
    const owner =
      s.players.find((x) => x.id === q.ownerId && !x.eliminated)?.id ||
      controller(s, p.id)?.id ||
      s.activePlayerId;
    seatView(s, owner).player.discard.push(q);
  }
  delete p.silkTucked;
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** The characters a player controls that are exhausted, for a ready. */
function exhaustedCharacters(
  s: GameState,
  playerId: string,
  ports: FalconPorts,
): { id: string; label: string; code: string }[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  const out: { id: string; label: string; code: string }[] = [];
  if (view.player.exhausted)
    out.push({
      id: `hero:${playerId}`,
      label: ports.heroName(s, playerId),
      code: FALCON_HERO,
    });
  for (const q of view.player.inPlay)
    if (card(q).type_code === "ally" && q.exhausted)
      out.push({ id: q.id, label: name(q), code: q.code });
  return out;
}
/** The enemies an effect can stun: those without a stunned status card. */
function stunnableEnemies(s: GameState): Piece[] {
  return [s.villain, ...s.minions].filter((q) => !!q && !q.stunned);
}

export function resolveFalconEffect(
  s: GameState,
  e: Effect,
  ports: FalconPorts,
): boolean {
  if (!e.type.startsWith("falcon:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "falcon:eagle-eyed": {
      const piece = discardTop(s, ports, "Eagle-Eyed");
      if (!piece || !alive(s, playerId)) break;
      const n = falconBoostIcons(piece);
      if (!n || seatView(s, playerId).player.form !== "hero") break;
      for (const q of own(s, playerId, TALON_LINE))
        ports.queue(
          s,
          optional(
            name(q),
            `Discard Talon Line? For each of the ${plural(n, "boost icon")} on ${name(piece)}, ready a character you control or stun an enemy.`,
            [
              F("talon", {
                id: q.id,
                playerId,
                remaining: n,
                actorId: playerId,
              }),
            ],
            { actorId: playerId, sourceId: q.id, image: q.code },
          ),
        );
      break;
    }
    case "falcon:talon": {
      const q = ownPiece(s, playerId, String(e.id));
      if (!q) break;
      ports.discardPiece(s, q.id);
      ports.queue(
        s,
        F("talon-choice", {
          playerId,
          remaining: Number(e.remaining),
          actorId: playerId,
        }),
      );
      break;
    }
    case "falcon:talon-choice": {
      const remaining = Number(e.remaining || 0);
      if (remaining <= 0 || !alive(s, playerId)) break;
      const next = F("talon-choice", {
        playerId,
        remaining: remaining - 1,
        actorId: playerId,
      });
      const options = [
        ...exhaustedCharacters(s, playerId, ports).map((t) =>
          O(
            `ready:${t.id}`,
            `Ready ${t.label}`,
            [E("ready", { target: t.id }), next],
            t.code,
          ),
        ),
        ...stunnableEnemies(s).map((q) =>
          O(
            `stun:${q.id}`,
            `Stun ${name(q)}`,
            [E("status", { target: q.id, status: "stunned" }), next],
            q.code,
          ),
        ),
      ];
      if (options.length)
        ports.choose(
          s,
          "Talon Line",
          `Choose ${plural(remaining, "more time")}: ready a character you control or stun an enemy.`,
          options,
        );
      break;
    }
    case "falcon:birds": {
      if (!alive(s, playerId) || !s.player.hand.length) break;
      s.flags.falconBirdsRound = s.round;
      ports.choose(
        s,
        "Birds of a Feather",
        "Discard 1 card from your hand.",
        s.player.hand.map((q) =>
          O(
            q.id,
            `Discard ${name(q)}`,
            [F("birds-discard", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:birds-discard": {
      const i = s.player.hand.findIndex((q) => q.id === e.id);
      if (i < 0) break;
      s.player.discard.push(s.player.hand.splice(i, 1)[0]);
      ports.revealHidden(s);
      const birds = firstOfEach(
        [...s.player.deck, ...s.player.discard].filter((q) =>
          printedTrait(q, "Bird"),
        ),
      );
      if (!birds.length) {
        ports.log(s, "Birds of a Feather finds no Bird card.");
        ports.shuffleDeck(s, playerId);
        break;
      }
      ports.choose(
        s,
        "Birds of a Feather",
        "Add a Bird card to your hand.",
        birds.map((q) =>
          O(
            q.id,
            `${name(q)}${s.player.deck.some((d) => d.id === q.id) ? " · from your deck" : " · from your discard pile"}`,
            [F("birds-take", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:birds-take": {
      for (const zone of [s.player.deck, s.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          const [q] = zone.splice(i, 1);
          s.player.hand.push(q);
          ports.log(s, `Birds of a Feather: ${name(q)} is added to your hand.`);
          break;
        }
      }
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "falcon:redwing": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.exhausted) break;
      p.exhausted = true;
      ports.returnToHand(s, p.id);
      const piece = discardTop(s, ports, "Redwing");
      const n = piece ? falconBoostIcons(piece) : 0;
      if (!n) {
        ports.log(s, "Redwing: the discarded card has no boost icon.");
        break;
      }
      ports.choose(s, "Redwing", `X is ${n}. Choose one.`, [
        O("falcon-redwing-damage", `Deal ${n} damage to an enemy`, [
          E("target", {
            group: "enemy",
            title: "Redwing",
            action: E("damage", { amount: n }),
          }),
        ]),
        O("falcon-redwing-thwart", `Remove ${n} threat from a scheme`, [
          E("target", {
            group: "scheme",
            title: "Redwing",
            action: E("thwart", { amount: n, action: false }),
          }),
        ]),
      ]);
      break;
    }
    case "falcon:prey":
    case "falcon:view": {
      const prey = e.type === "falcon:prey";
      const amount = Number(e.amount || 0);
      const strike = (n: number) =>
        prey
          ? E("damage", { target: e.target, amount: n, attack: true })
          : E("thwart", { target: e.target, amount: n, action: true });
      // A stunned or confused hero: the action resolves as replaced.
      if (!e.target || !encounterCards(s)) {
        ports.queue(s, strike(amount));
        break;
      }
      const top = topLabel(s);
      ports.choose(
        s,
        prey ? "Bird of Prey" : "Bird's-Eye View",
        prey
          ? "You may discard the top card of the encounter deck to deal 1 additional damage for each of its boost icons."
          : "You may discard the top card of the encounter deck to remove 1 additional threat for each of its boost icons.",
        [
          O(
            "falcon-discard",
            top
              ? `Discard ${top}: ${amount + falconBoostIcons(s.encounter.deck[0])} ${prey ? "damage" : "threat"}`
              : `Discard the top card: +1 ${prey ? "damage" : "threat"} for each boost icon`,
            [F("strike-discard", { ...e, type: undefined, prey })],
          ),
          O("falcon-keep", `${prey ? "Deal" : "Remove"} ${amount}`, [
            strike(amount),
          ]),
        ],
      );
      break;
    }
    case "falcon:strike-discard": {
      const piece = discardTop(
        s,
        ports,
        e.prey ? "Bird of Prey" : "Bird's-Eye View",
      );
      const n = Number(e.amount || 0) + (piece ? falconBoostIcons(piece) : 0);
      ports.queue(
        s,
        e.prey
          ? E("damage", { target: e.target, amount: n, attack: true })
          : E("thwart", { target: e.target, amount: n, action: true }),
      );
      break;
    }
    case "falcon:uua-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === UP_UP_AND_AWAY,
      );
      if (!p || !s.attack) break;
      const key = `falconUua:${s.attack.id}`;
      s.flags[key] = [String(s.flags[key] || ""), String(e.boostId)]
        .filter(Boolean)
        .join(",");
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
              continuation: [
                F("uua", { boostId: e.boostId, playerId, actorId: playerId }),
              ],
            }),
          ],
        }),
      );
      break;
    }
    case "falcon:uua": {
      const boost = s.attack?.pendingBoosts?.find((q) => q.id === e.boostId);
      if (!boost) break;
      ports.revealHidden(s);
      const top = s.encounter.deck[0];
      const look = `${name(boost)} (${plural(falconBoostIcons(boost), "boost icon")})`;
      ports.choose(
        s,
        "Up, Up, and Away",
        top
          ? `The facedown boost card is ${look}; the top encounter card is ${name(top)} (${plural(falconBoostIcons(top), "boost icon")}).`
          : `The facedown boost card is ${look}; the encounter deck is empty.`,
        [
          ...(top
            ? [
                O(
                  "falcon-uua-swap",
                  `Swap them: ${name(top)} becomes the boost card`,
                  [
                    F("uua-swap", {
                      boostId: boost.id,
                      topId: top.id,
                      playerId,
                    }),
                  ],
                  top.code,
                ),
              ]
            : []),
          O(
            "falcon-uua-keep",
            `Keep ${name(boost)} as the boost card`,
            [F("uua-draw", { boostId: boost.id, playerId })],
            boost.code,
          ),
        ],
      );
      break;
    }
    case "falcon:uua-swap": {
      const boosts = s.attack?.pendingBoosts;
      const i = boosts ? boosts.findIndex((q) => q.id === e.boostId) : -1;
      if (!boosts || i < 0 || s.encounter.deck[0]?.id !== e.topId) {
        ports.queue(s, F("uua-draw", { boostId: e.boostId, playerId }));
        break;
      }
      const top = s.encounter.deck[0];
      s.encounter.deck[0] = boosts[i];
      boosts[i] = top;
      ports.log(
        s,
        `Up, Up, and Away: ${name(top)} becomes the facedown boost card.`,
      );
      ports.queue(s, F("uua-draw", { boostId: top.id, playerId }));
      break;
    }
    case "falcon:uua-draw": {
      const boost = s.attack?.pendingBoosts?.find((q) => q.id === e.boostId);
      const n = boost ? falconBoostIcons(boost) : 0;
      if (n && alive(s, playerId))
        ports.queue(s, E("draw", { amount: n, actorId: playerId }));
      break;
    }
    case "falcon:soup": {
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      view.flags.falconSoup = phaseKey(s);
      ports.queue(
        s,
        E("heal", {
          target: `hero:${playerId}`,
          amount: ports.recover(s, playerId),
        }),
      );
      ports.log(
        s,
        "Soup Kitchen: the next ally or support played this phase costs 2 less.",
        "good",
      );
      break;
    }
    case "falcon:recon": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.exhausted) break;
      p.exhausted = true;
      const seats = playerOrder(s);
      if (seats.length === 1)
        ports.queue(
          s,
          F("recon-deal", { id: p.id, playerId, target: seats[0].id }),
        );
      else
        ports.choose(
          s,
          "Aerial Recon",
          "Deal 1 facedown encounter card to a player.",
          seats.map((seat) =>
            O(seat.id, ports.heroName(s, seat.id), [
              F("recon-deal", { id: p.id, playerId, target: seat.id }),
            ]),
          ),
        );
      break;
    }
    case "falcon:recon-deal": {
      const p = ownPiece(s, playerId, String(e.id));
      const target = String(e.target);
      if (!alive(s, target)) break;
      ports.dealEncounter(s, target);
      if (p) {
        p.counters = (p.counters || 0) + 1;
        ports.log(
          s,
          `Aerial Recon: ${ports.heroName(s, target)} is dealt a facedown encounter card; ${plural(p.counters, "recon counter")} on Aerial Recon.`,
        );
      }
      break;
    }
    case "falcon:recon-deals": {
      const deals = (e.deals as string[]) || [];
      let i = Number(e.index || 0);
      while (i < deals.length && !falconReconAvailable(s)) {
        if (alive(s, deals[i])) ports.dealEncounter(s, deals[i]);
        i++;
      }
      if (i >= deals.length) {
        ports.queue(s, ...((e.after as Effect[]) || []));
        break;
      }
      const target = deals[i];
      const owner = playerOrder(s).find((seat) =>
        own(s, seat.id, AERIAL_RECON).some((q) => q.counters > 0),
      )!;
      const recon = own(s, owner.id, AERIAL_RECON).find((q) => q.counters > 0)!;
      const next = { ...e, index: i + 1, actorId: owner.id };
      ports.choose(
        s,
        "Aerial Recon",
        `${ports.heroName(s, target)} would be dealt an encounter card. Remove 1 recon counter instead?`,
        [
          O(
            "falcon-recon-prevent",
            `Remove 1 recon counter instead (${recon.counters} left)`,
            [F("recon-prevent", { id: recon.id, playerId: owner.id }), next],
            recon.code,
          ),
          O("falcon-recon-deal", "Deal the encounter card", [
            F("recon-deal-one", { target }),
            next,
          ]),
        ],
      );
      break;
    }
    case "falcon:recon-prevent": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.counters <= 0) break;
      p.counters--;
      ports.log(
        s,
        `Aerial Recon: a recon counter is removed instead of dealing an encounter card (${plural(p.counters, "counter")} left).`,
        "good",
      );
      break;
    }
    case "falcon:recon-deal-one":
      if (alive(s, String(e.target))) ports.dealEncounter(s, String(e.target));
      break;
    case "falcon:aero":
      ports.choose(
        s,
        "Aero",
        "Choose a player: each Aerial character they control gets +1 ATK until the end of the phase.",
        playerOrder(s).map((seat) =>
          O(seat.id, ports.heroName(s, seat.id), [
            F("aero-mod", { target: seat.id }),
          ]),
        ),
      );
      break;
    case "falcon:aero-mod": {
      const target = String(e.target);
      if (!alive(s, target)) break;
      const flags = seatView(s, target).flags;
      if (flags.falconAeroPhase !== phaseKey(s)) flags.falconAero = 0;
      flags.falconAeroPhase = phaseKey(s);
      flags.falconAero = Number(flags.falconAero || 0) + 1;
      ports.log(
        s,
        `Aero: each Aerial character ${ports.heroName(s, target)} controls gets +1 ATK this phase.`,
        "good",
      );
      break;
    }
    case "falcon:reserve": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.exhausted) break;
      p.exhausted = true;
      const cards = s.player.hand.filter(
        (q) => card(q).type_code === "resource",
      );
      if (!cards.length) break;
      ports.choose(
        s,
        "Resource Reserve",
        "Tuck 1 resource card from your hand under Resource Reserve.",
        cards.map((q) =>
          O(
            q.id,
            `Tuck ${name(q)}`,
            [F("reserve-tuck", { id: p.id, cardId: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:reserve-tuck": {
      const p = ownPiece(s, playerId, String(e.id));
      const i = s.player.hand.findIndex((q) => q.id === e.cardId);
      if (!p || i < 0 || (p.silkTucked || []).length) break;
      const [q] = s.player.hand.splice(i, 1);
      q.ownerId ||= playerId;
      (p.silkTucked ||= []).push(q);
      ports.log(s, `${name(q)} is tucked under Resource Reserve.`);
      break;
    }
    case "falcon:captain": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.exhausted) break;
      ports.pay(
        s,
        1,
        ["physical"],
        [E("exhaust", { id: p.id }), F("captain-find", { playerId })],
        "Captain America",
        true,
      );
      break;
    }
    case "falcon:captain-find": {
      const shield = findShield(s);
      if (!shield) {
        ports.log(s, "Captain America finds no Captain America's Shield.");
        break;
      }
      if (s.player.inPlay.some((q) => q.id === shield.id)) {
        // It leaves play this way: deal 4 damage to an enemy.
        ports.returnToHand(s, shield.id);
        ports.log(
          s,
          "Captain America: Captain America's Shield returns to your hand.",
        );
        ports.queue(
          s,
          E("target", {
            group: "enemy",
            title: "Captain America",
            action: E("damage", { amount: 4 }),
          }),
        );
        break;
      }
      for (const zone of [
        s.player.setAside || [],
        s.player.deck,
        s.player.discard,
      ]) {
        const i = zone.findIndex((q) => q.id === shield.id);
        if (i < 0) continue;
        const fromDeck = zone === s.player.deck;
        if (fromDeck) ports.revealHidden(s);
        s.player.hand.push(zone.splice(i, 1)[0]);
        if (fromDeck) ports.shuffleDeck(s, playerId);
        ports.log(
          s,
          "Captain America: Captain America's Shield is added to your hand.",
          "good",
        );
        break;
      }
      break;
    }
    case "falcon:harlem-pay":
      ports.pay(
        s,
        1,
        [],
        [F("harlem", { id: e.id, playerId })],
        "Harlem's Protector",
        true,
      );
      break;
    case "falcon:harlem": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.counters <= 0) break;
      p.counters--;
      ports.log(
        s,
        `Harlem's Protector: an emergency counter is removed (${plural(p.counters, "counter")} left).`,
        "good",
      );
      if (!p.counters) {
        ports.log(s, "Harlem's Protector goes to the victory display.", "good");
        ports.queue(s, E("encounterVictory", { id: p.id }));
      }
      break;
    }
    case "falcon:hugin": {
      if (!alive(s, playerId)) break;
      ports.revealHidden(s);
      const minions = s.encounter.deck
        .slice(0, HUGIN_DEPTH)
        .filter((q) => card(q).type_code === "minion");
      if (!minions.length) {
        ports.log(
          s,
          `Hugin & Munin find no minion in the top ${HUGIN_DEPTH} cards of the encounter deck.`,
        );
        ports.shuffleEncounter(s);
        break;
      }
      ports.choose(
        s,
        "Hugin & Munin",
        "Put a minion into play engaged with you.",
        minions.map((q) =>
          O(
            q.id,
            `${name(q)} · ${plural(falconBoostIcons(q), "boost icon")}`,
            [F("hugin-put", { minionId: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:hugin-put": {
      const m = s.encounter.deck.find((q) => q.id === e.minionId);
      if (!m || !alive(s, playerId)) break;
      const n = falconBoostIcons(m);
      ports.putMinion(s, m, playerId);
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `Hugin & Munin: ${name(m)} enters play engaged with ${ports.heroName(s, playerId)}.`,
      );
      if (n)
        ports.queue(
          s,
          F("ready-choice", {
            playerId,
            remaining: n,
            title: "Hugin & Munin",
            actorId: playerId,
          }),
        );
      break;
    }
    case "falcon:ready-choice": {
      const remaining = Number(e.remaining || 0);
      const targets = exhaustedCharacters(s, playerId, ports);
      if (remaining <= 0 || !targets.length) break;
      ports.choose(
        s,
        String(e.title || "Ready"),
        `Ready ${plural(remaining, "character")} you control.`,
        targets.map((t) =>
          O(
            t.id,
            `Ready ${t.label}`,
            [
              E("ready", { target: t.id }),
              F("ready-choice", {
                ...e,
                type: undefined,
                remaining: remaining - 1,
              }),
            ],
            t.code,
          ),
        ),
      );
      break;
    }
    case "falcon:spectrum": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) break;
      const ids = (e.ids as string[]) || [];
      const paid: Piece[] = [];
      for (const seat of s.players)
        for (const q of seatView(s, seat).player.discard)
          if (ids.includes(q.id)) paid.push(q);
      if (!paid.length) break;
      ports.choose(
        s,
        "Spectrum",
        "Tuck 1 card used to pay for Spectrum under her.",
        paid.map((q) =>
          O(
            q.id,
            `Tuck ${name(q)}`,
            [F("spectrum-tuck", { id: p.id, cardId: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:spectrum-tuck": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || (p.silkTucked || []).length) break;
      for (const seat of s.players) {
        const discard = seatView(s, seat).player.discard;
        const i = discard.findIndex((q) => q.id === e.cardId);
        if (i < 0) continue;
        const [q] = discard.splice(i, 1);
        q.ownerId ||= seat.id;
        (p.silkTucked ||= []).push(q);
        const c = card(q);
        const wild = !!c.resource_wild;
        const gains = [
          ...(wild || c.resource_mental ? ["+2 THW"] : []),
          ...(wild || c.resource_physical ? ["+2 ATK"] : []),
          ...(wild || c.resource_energy ? ["+2 hit points"] : []),
        ];
        ports.log(
          s,
          `${name(q)} is tucked under Spectrum${gains.length ? `: she gets ${gains.join(", ")}` : ""}.`,
          "good",
        );
        break;
      }
      break;
    }
    case "falcon:diversity": {
      const traits = new Set<string>();
      for (const seat of playerOrder(s)) {
        for (const t of ports.identityTraits(s, seat.id)) traits.add(t);
        for (const q of seatView(s, seat).player.inPlay)
          if (card(q).type_code === "ally")
            for (const t of traitsOf(q)) traits.add(t);
      }
      ports.log(
        s,
        `Strength in Diversity: ${plural(traits.size, "different trait")} among friendly characters.`,
      );
      ports.queue(
        s,
        F("diversity-choice", { remaining: traits.size, playerId }),
      );
      break;
    }
    case "falcon:diversity-choice": {
      const remaining = Number(e.remaining || 0);
      if (remaining <= 0) break;
      const next = F("diversity-choice", {
        remaining: remaining - 1,
        playerId,
      });
      ports.choose(
        s,
        "Strength in Diversity",
        `Choose ${plural(remaining, "more time")}.`,
        [
          O("falcon-diversity-thwart", "Remove 1 threat from a scheme", [
            E("target", {
              group: "scheme",
              title: "Strength in Diversity",
              action: E("thwart", { amount: 1, action: false }),
            }),
            next,
          ]),
          O("falcon-diversity-damage", "Deal 1 damage to an enemy", [
            E("target", {
              group: "enemy",
              title: "Strength in Diversity",
              action: E("damage", { amount: 1 }),
            }),
            next,
          ]),
        ],
      );
      break;
    }
    case "falcon:squadron": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.exhausted) break;
      const allies = seatView(s, playerId).player.inPlay.filter(
        (q) => card(q).type_code === "ally" && q.exhausted,
      );
      if (!allies.length) break;
      p.exhausted = true;
      ports.choose(
        s,
        "Flight Squadron",
        "Ready an ally you control.",
        allies.map((q) =>
          O(q.id, `Ready ${name(q)}`, [E("ready", { target: q.id })], q.code),
        ),
      );
      break;
    }
    case "falcon:awareness": {
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.exhausted) {
        ports.queue(s, { ...packet, falconBasicHandled: true }, ...after);
        break;
      }
      p.exhausted = true;
      const piece = discardTop(s, ports, "Battlefield Awareness");
      const n = piece ? falconBoostIcons(piece) : 0;
      ports.queue(
        s,
        {
          ...packet,
          amount: Number(packet.amount || 0) + n,
          falconBasicHandled: true,
        },
        ...after,
      );
      break;
    }
    case "falcon:draw-fire": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) break;
      ports.discardPiece(s, p.id);
      seatView(s, playerId).flags.falconDrawFire = phaseKey(s);
      ports.log(
        s,
        "Draw Their Fire: Falcon does not exhaust to defend until the end of the phase.",
        "good",
      );
      break;
    }
    case "falcon:evacuate": {
      const p = ownPiece(s, playerId, String(e.id));
      if (p) ports.discardPiece(s, p.id);
      for (const id of [playerId, e.hero as string | undefined])
        if (
          id &&
          alive(s, id) &&
          seatView(s, id).player.form === "hero" &&
          ports.canChangeToAlter(s, id)
        )
          ports.queue(
            s,
            E("flip", { counts: false, target: "alter", actorId: id }),
          );
      break;
    }
    case "falcon:ops": {
      const p = allInPlay(s).find((q) => q.id === e.id && q.code === OPS_ROOM);
      if (!p || p.counters <= 0) break;
      p.counters--;
      if (!p.counters) ports.discardPiece(s, p.id);
      ports.queue(
        s,
        E("target", {
          group: "scheme",
          title: "Ops Room",
          action: E("thwart", { amount: 1, action: false }),
        }),
      );
      break;
    }
    case "falcon:wingman": {
      const w = allInPlay(s).find((q) => q.id === e.id && q.code === WINGMAN);
      const host = w && allInPlay(s).find((q) => q.id === w.attachedTo);
      const after = (e.after as Effect[]) || [];
      if (!host || host.exhausted) {
        ports.queue(s, ...after);
        break;
      }
      host.exhausted = true;
      ports.preventConsequential(
        s,
        e.receipt as FalconConsequentialReceipt,
        1,
        after,
      );
      break;
    }
    case "falcon:misty": {
      const packet = e.packet as Effect;
      ports.revealHidden(s);
      const top = s.encounter.deck.slice(0, 2);
      if (!top.length) {
        ports.queue(s, { ...packet, falconMistyHandled: true });
        break;
      }
      ports.choose(
        s,
        "Misty Knight",
        `The top ${plural(top.length, "card")} of the encounter deck: discard 1 of them.`,
        top.map((q) =>
          O(
            q.id,
            `Discard ${name(q)} · +${falconBoostIcons(q)} THW`,
            [F("misty-discard", { cardId: q.id, packet })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "falcon:misty-discard": {
      const packet = e.packet as Effect;
      const i = s.encounter.deck.findIndex((q) => q.id === e.cardId);
      let n = 0;
      if (i >= 0 && i < 2) {
        const [q] = s.encounter.deck.splice(i, 1);
        s.encounter.discard.push(q);
        n = falconBoostIcons(q);
        ports.log(
          s,
          `Misty Knight discards ${name(q)} from the encounter deck: +${n} THW for this thwart.`,
        );
        falconTopDiscarded(s, [q], (text) => ports.log(s, text, "bad"));
      }
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + n,
        falconMistyHandled: true,
      });
      break;
    }
    case "falcon:viper": {
      ports.log(
        s,
        `Viper: the top ${VIPER_DISCARDS} cards of the encounter deck are discarded.`,
        "bad",
      );
      for (let i = 0; i < VIPER_DISCARDS && encounterCards(s); i++)
        discardTop(s, ports, "Viper");
      break;
    }
    case "falcon:serpent-boost":
      if (
        (s.attack?.attacker === e.enemyId ||
          s.scheming?.attacker === e.enemyId) &&
        encounterCards(s)
      )
        ports.giveBoost(s, String(e.enemyId), "current");
      break;
    case "falcon:addertisement": {
      const serpents = s.encounter.discard.filter(
        (q) =>
          card(q).type_code === "minion" && printedTrait(q, "Serpent Society"),
      );
      for (const q of serpents) ports.shuffleIntoEncounter(s, q);
      ports.log(
        s,
        serpents.length
          ? `Adder-tisement shuffles ${plural(serpents.length, "Serpent Society minion")} into the encounter deck.`
          : "Adder-tisement finds no Serpent Society minion in the encounter discard pile.",
        "bad",
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
