/**
 * Black Panther (Shuri), from her hero pack: Black Panther and Shuri with her
 * signature cards, T'Challa's Shadow and Klaw's nemesis set, and the pack's
 * player cards: the justice and basic cards of her starter deck, Redemption,
 * White Wolf and Target Spotter. The Extreme Risk modular set follows
 * separately.
 *
 * Rules: the printed card texts. A "Special" ability resolves only when a
 * card says so. Shuri's Black Panther upgrades (Kimoyo Beads, Panther Claws,
 * Spider Bites and Vibranium Suit) resolve their printed effect, then their
 * controller may discard the upgrade for its stronger effect; the core set's
 * Black Panther upgrades keep their "final step of this sequence" effect.
 * The Dora Milaje allies (Aneka, Ayo and Okoye) each have a Special of their
 * own. Team-Up (Black Panther/T'Challa and Black Panther/Shuri): Heart of the
 * Panther can be played only while both identities are in play. Redemption is
 * linked to Show of Empathy: a copy is set aside for each Show of Empathy in a
 * deck, and it never joins a deck. Sonic Rifle and Build Support reprint
 * 20015 and 40027 and resolve through those rules codes.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import {
  allInPlay,
  controller,
  engaged,
  playerOrder,
  seatView,
} from "./team.js";
import type { MutagenEnginePorts } from "./mutagen-formula.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const BPS_ID = "black_panther_shuri";
export const BPS_HERO = "51001a";
export const SHURI = "51001b";
export const TCHALLA_ALLY = "51002";
export const CLAWED_STRIKE = "51003";
export const ON_THE_PROWL = "51004";
export const WAKANDA_FOREVER = "51005";
export const ELEPHANTS_TRUNK = "51007";
export const QUEEN_RAMONDA = "51008";
export const AJA_ADANNA = "51009";
export const KIMOYO_BEADS = "51010";
export const PANTHER_CLAWS = "51011";
export const SPIDER_BITES = "51012";
export const VIBRANIUM_SUIT = "51013";
export const TCHALLAS_SHADOW = "51031";
export const KLAW = "51032";
export const MANIPULATED_MUSIC = "51033";
export const MUSIC = "51034";
export const THE_SCREAM = "51035";
// The pack's justice, basic and other aspect cards.
export const MANIFOLD = "51014";
export const INFILTRATION = "51015";
export const GOING_UNDERCOVER = "51016";
export const SHOW_OF_EMPATHY = "51017";
export const THE_RAFT = "51018";
export const INVISIBILITY_GEAR = "51019";
export const SONIC_RIFLE = "51020";
export const STING_OPERATION = "51021";
export const ANEKA = "51022";
export const AYO = "51023";
export const OKOYE = "51024";
export const HEART_OF_THE_PANTHER = "51025";
export const BUILD_SUPPORT = "51026";
export const DORA_MILAJE = "51030";
export const REDEMPTION = "51036";
export const WHITE_WOLF = "51037";
export const TARGET_SPOTTER = "51038";
/** T'Challa's Shadow starts with 4 doubt counters. */
export const SHADOW_DOUBT = 4;
/** Shuri's Inventor reduces the upgrade's resource cost by 2. */
export const INVENTOR_REDUCTION = 2;

/** Exact reprints that resolve through the native rules code. */
export const BPS_REPRINTS: readonly (readonly [string, string])[] = [
  [SONIC_RIFLE, "20015"],
  [BUILD_SUPPORT, "40027"],
];
/** Shuri's Black Panther upgrades, whose Specials this module resolves. */
export const BPS_SPECIAL_UPGRADES: readonly string[] = [
  KIMOYO_BEADS,
  PANTHER_CLAWS,
  SPIDER_BITES,
  VIBRANIUM_SUIT,
];
/** The Dora Milaje allies with a Special ability. */
export const DORA_MILAJE_ALLIES: readonly string[] = [ANEKA, AYO, OKOYE];
export const BPS_SCRIPT_CODES: readonly string[] = [
  BPS_HERO,
  SHURI,
  TCHALLA_ALLY,
  CLAWED_STRIKE,
  ON_THE_PROWL,
  WAKANDA_FOREVER,
  ELEPHANTS_TRUNK,
  QUEEN_RAMONDA,
  AJA_ADANNA,
  KIMOYO_BEADS,
  PANTHER_CLAWS,
  SPIDER_BITES,
  VIBRANIUM_SUIT,
  TCHALLAS_SHADOW,
  KLAW,
  MANIPULATED_MUSIC,
  MUSIC,
  THE_SCREAM,
];
export const BPS_PACK_SCRIPT_CODES: readonly string[] = [
  MANIFOLD,
  INFILTRATION,
  GOING_UNDERCOVER,
  SHOW_OF_EMPATHY,
  THE_RAFT,
  INVISIBILITY_GEAR,
  STING_OPERATION,
  ANEKA,
  AYO,
  OKOYE,
  HEART_OF_THE_PANTHER,
  DORA_MILAJE,
  REDEMPTION,
  WHITE_WOLF,
  TARGET_SPOTTER,
];
export const BPS_ALL_SCRIPT_CODES: readonly string[] = [
  ...BPS_SCRIPT_CODES,
  ...BPS_PACK_SCRIPT_CODES,
  ...BPS_REPRINTS.map(([code]) => code),
];
/** The encounter cards of the hero's sets, revealed through the reveal
 * window. */
export const BPS_ENCOUNTER_CODES: readonly string[] = [
  TCHALLAS_SHADOW,
  KLAW,
  MANIPULATED_MUSIC,
  MUSIC,
  THE_SCREAM,
];
/** The obligation that stays in play in its player's area. */
export const BPS_IN_PLAY_OBLIGATIONS: readonly string[] = [TCHALLAS_SHADOW];

/** An enemy attack that Invisibility Gear answers, resumable as it was. */
export interface BpsAttackRequest {
  id: string;
  extra?: string;
  activation?: Record<string, unknown>;
  colossusActivationHandled?: boolean;
}
export interface BpsTarget {
  id: string;
  label: string;
  code?: string;
}
export interface BpsPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** The card code of the player's identity in its current form. */
  identityCode(s: GameState, playerId: string): string;
  hasTrait(s: GameState, id: string, trait: string): boolean;
  /** This player's identity's REC. */
  recover(s: GameState, playerId: string): number;
  /** This player's identity's maximum hit points. */
  maxHP(s: GameState, playerId: string): number;
  /** A character's current maximum hit points. */
  pieceHP(s: GameState, p: Piece): number;
  cardCost(s: GameState, p: Piece): number;
  /** A multiple selection of cards; `action` receives the chosen `ids`. */
  select(
    s: GameState,
    title: string,
    text: string,
    pieces: Piece[],
    min: number,
    max: number,
    action: Effect,
  ): void;
  /** The active player could play this card from their deck now, its
   * resource cost reduced by `reduction`. */
  canPlayFromDeck(s: GameState, p: Piece, reduction: number): boolean;
  /** Play a card from the active player's deck, its cost reduced. */
  playFromDeck(s: GameState, p: Piece, reduction: number): void;
  /** The card could be put into play from the active player's deck or
   * discard pile. */
  canPutIntoPlay(s: GameState, p: Piece): boolean;
  /** Put a card into play from the active player's deck or discard pile. */
  putIntoPlay(s: GameState, p: Piece): void;
  transferControl(s: GameState, id: string, playerId: string): void;
  /** The enemy that would attack schemes instead. */
  schemeInstead(s: GameState, request: BpsAttackRequest): void;
  /** The enemy's attack continues past Invisibility Gear. */
  resumeAttack(s: GameState, request: BpsAttackRequest): void;
  /** A minion engages this player. */
  engage(s: GameState, id: string, playerId: string): void;
  /** The scenario's own encounter sets (scenario-specific cards). */
  scenarioSets(s: GameState): string[];
  /** Apply control changes after Redemption is attached. */
  syncControl(s: GameState): void;
  /** A seeded random number in [0, 1). */
  random(s: GameState): number;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const B = (type: string, args: Record<string, unknown> = {}) =>
  E(`bps:${type}`, args);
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
/** The piece in play under this player's control. */
function ownPiece(
  s: GameState,
  playerId: string,
  id: string,
): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  return seatView(s, playerId).player.inPlay.find((q) => q.id === id);
}
/** The first copy of each card, for searches that show one option a card. */
const firstOfEach = (pieces: Piece[]) =>
  pieces.filter((p, i, a) => a.findIndex((q) => q.code === p.code) === i);
const findAnywhere = (s: GameState, id: string): Piece | undefined =>
  [
    s.villain,
    ...s.minions,
    ...s.sideSchemes,
    ...allInPlay(s),
    ...s.attachments,
  ].find((p) => p?.id === id);

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

/** Black Panther (Shuri) with a printed text box, in either form. */
function bpsIdentity(view: GameState): boolean {
  return view.heroId === BPS_ID && !identityTextBlank(view);
}
/** The Black Panther upgrades this player controls whose Special can
 * resolve. */
export function bpsSpecialUpgrades(
  s: GameState,
  playerId: string = s.activePlayerId,
): Piece[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay.filter(
    (p) =>
      card(p).type_code === "upgrade" &&
      printedTrait(p, "Black Panther") &&
      /<b>Special<\/b>/.test(card(p).text || "") &&
      live(view, p),
  );
}
/** Resolve the Special ability on one Black Panther upgrade. The core set's
 * upgrades keep their own resolution and final step. */
function specialEffect(p: Piece, playerId: string, final: boolean): Effect {
  return BPS_SPECIAL_UPGRADES.includes(p.code)
    ? B("special", { id: p.id, playerId, actorId: playerId })
    : E("pantherSpecial", { id: p.id, final, actorId: playerId });
}
/** Black Panther: after he uses a basic power, resolve the Special ability
 * on 1 Black Panther upgrade you control. */
export function bpsAfterBasicPower(s: GameState, playerId: string): Effect[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (
    !bpsIdentity(view) ||
    view.player.form !== "hero" ||
    deadpoolTriggeredBlocked(view) ||
    !bpsSpecialUpgrades(s, playerId).length
  )
    return [];
  return [
    optional(
      "Black Panther",
      "Resolve the Special ability on 1 Black Panther upgrade you control?",
      [B("special-one", { playerId, actorId: playerId })],
      { actorId: playerId, image: BPS_HERO },
    ),
  ];
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** T'Challa's Shadow: each card you play costs 1 more. */
export function bpsCostModifier(s: GameState): number {
  return s.player.inPlay.filter((p) => p.code === TCHALLAS_SHADOW && live(s, p))
    .length;
}
/** Dora Milaje: its resource cost is ignored while your identity has the
 * Wakanda trait. */
export function bpsIgnoresCost(
  s: GameState,
  c: Card,
  hasTrait: (id: string, trait: string) => boolean,
): boolean {
  return c.code === DORA_MILAJE && hasTrait("hero", "Wakanda");
}
/** Okoye's Special: +1 THW and +1 ATK until the end of the phase. The
 * target is an identity ("hero" or "hero:<id>") or an ally's ID. */
export function bpsCharacterBonus(s: GameState, target: string): number {
  let seatId: string | undefined;
  let key = target;
  if (target === "hero") {
    seatId = s.activePlayerId;
  } else if (target.startsWith("hero:")) {
    seatId = target.slice(5);
    key = "hero";
  } else seatId = controller(s, target)?.id;
  if (!seatId || !alive(s, seatId)) return 0;
  const flags = seatView(s, seatId).flags;
  return flags[`bpsOkoyePhase:${key}`] === phaseKey(s)
    ? Number(flags[`bpsOkoye:${key}`] || 0)
    : 0;
}
/** Okoye's Special on a Wakanda hero: +1 THW and +1 ATK. */
export function bpsHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero") return stats;
  const n = bpsCharacterBonus(s, "hero");
  return n
    ? { ...stats, attack: stats.attack + n, thwart: stats.thwart + n }
    : stats;
}
/** Klaw: when he attacks, he gets 1 boost card for this activation. */
export function bpsAdditionalBoosts(s: GameState, attackerId: string): number {
  const p = s.minions.find((q) => q.id === attackerId);
  return p && p.code === KLAW && live(s, p) ? 1 : 0;
}
/** Target Spotter: the minion cannot activate until the end of the phase. */
export function bpsCannotActivate(s: GameState, id: string): boolean {
  const p = s.minions.find((q) => q.id === id);
  return !!p && p.bpsSpotted === phaseKey(s);
}
/** Heart of the Panther's Team-Up. */
export function bpsPlayRestriction(s: GameState, p: Piece): string | undefined {
  if (p.code !== HEART_OF_THE_PANTHER) return undefined;
  const heroes = playerOrder(s).map((seat) => seat.heroId);
  return heroes.includes("black_panther") && heroes.includes(BPS_ID)
    ? undefined
    : "Team-Up: Black Panther/T'Challa and Black Panther/Shuri must both be in play.";
}

// ---------------------------------------------------------------------------
// Setup and cards entering play
// ---------------------------------------------------------------------------

/** Redemption is set aside for each Show of Empathy in the player's deck. */
export function bpsInitialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
) {
  const decks = s.player.deck.filter((p) => p.code === SHOW_OF_EMPATHY).length;
  if (!decks) return;
  const zone = (s.player.setAside ||= []);
  const have = zone.filter((p) => p.code === REDEMPTION).length;
  for (let i = have; i < decks; i++) {
    const p = makePiece(s, REDEMPTION);
    p.ownerId = s.activePlayerId;
    zone.push(p);
  }
}
/** T'Challa's Shadow enters its player's area with its doubt counters. */
export function bpsObligationEntered(p: Piece) {
  if (p.code === TCHALLAS_SHADOW) p.counters = SHADOW_DOUBT;
}
/** Entry abilities of the pack's cards. */
export function bpsEntered(s: GameState, p: Piece): Effect[] {
  // Uses: the counters are placed as the card enters play.
  if (p.code === TARGET_SPOTTER && !p.counters) p.counters = 2;
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  const out: Effect[] = [];
  // Invisibility Gear: play under any player's control.
  if (p.code === INVISIBILITY_GEAR && s.playerCount > 1)
    out.push(B("gear-control", { id: p.id, actorId: playerId }));
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return out;
  if (p.code === MANIFOLD && manifoldPlayers(s).length)
    out.push(
      optional(
        name(p),
        "Choose a player to search their deck and discard pile for a player side scheme and add it to their hand?",
        [B("manifold", { playerId, actorId: playerId })],
        { actorId: playerId, sourceId: p.id, image: p.code },
      ),
    );
  return out;
}
const isPlayerScheme = (p: Piece) => card(p).type_code === "player_side_scheme";
/** The players whose deck or discard pile holds a player side scheme. */
function manifoldPlayers(s: GameState) {
  return playerOrder(s).filter((seat) => {
    const view = seatView(s, seat);
    return [...view.player.deck, ...view.player.discard].some(isPlayerScheme);
  });
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export function bpsEvent(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case CLAWED_STRIKE:
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: 4, attack: true }),
        }),
        B("special-one", { playerId }),
      ];
    case ON_THE_PROWL:
      return [
        E("target", {
          group: "scheme",
          title: name(p),
          action: E("thwart", { amount: 3, action: true }),
        }),
        B("special-one", { playerId }),
      ];
    case WAKANDA_FOREVER:
      return [
        B("special-each", {
          playerId,
          title: name(p),
          remaining: bpsSpecialUpgrades(s, playerId).map((q) => q.id),
        }),
      ];
    case INFILTRATION:
      return [B("infiltration", { playerId })];
    case HEART_OF_THE_PANTHER:
      return [B("heart", { playerId })];
  }
  return null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** The upgrades Shuri's Inventor can find. */
const inventorFinds = (p: Piece) =>
  card(p).type_code === "upgrade" &&
  (printedTrait(p, "Black Panther") || printedTrait(p, "Tech"));
/** The identity-specific cards Aja-Adanna can shuffle back. */
const identitySpecific = (s: GameState, p: Piece) =>
  card(p).faction_code === "hero" && card(p).set_code === s.heroId;
/** The friendly Dora Milaje allies with a Special. */
function doraAllies(s: GameState): Piece[] {
  return allInPlay(s).filter(
    (p) =>
      DORA_MILAJE_ALLIES.includes(p.code) &&
      card(p).type_code === "ally" &&
      live(s, p),
  );
}
/** The alter-egos with the Wakanda trait that Queen Ramonda can heal. */
function ramondaTargets(s: GameState, ports: BpsPorts) {
  return playerOrder(s).filter((seat) => {
    const view = seatView(s, seat);
    return (
      view.player.form === "alter" &&
      ports.hasTrait(view, "hero", "Wakanda") &&
      view.player.hp < ports.maxHP(s, seat.id)
    );
  });
}
export function bpsAbilityOptions(
  s: GameState,
  id: string,
  ports: BpsPorts,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  if (["hero", "identity"].includes(id)) {
    // Shuri: Inventor (once per round).
    if (
      s.heroId !== BPS_ID ||
      s.player.form !== "alter" ||
      s.player.exhausted ||
      identityTextBlank(s) ||
      s.flags.bpsInventorRound === s.round ||
      !s.player.deck.some(inventorFinds)
    )
      return [];
    return [
      O(
        "bps-inventor",
        "Shuri · exhaust: play a Black Panther or Tech upgrade from your deck for 2 less",
        [
          E("exhaust", { id: "hero" }),
          B("inventor", { playerId: s.activePlayerId }),
        ],
        SHURI,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p) || p.exhausted) return [];
  switch (p.code) {
    case ELEPHANTS_TRUNK:
      return s.player.form === "alter"
        ? [
            O(
              "bps-trunk",
              "The Elephant's Trunk · exhaust it and up to 2 other Wakanda cards: draw 1 card for each",
              [
                E("exhaust", { id }),
                B("trunk", { id, playerId: s.activePlayerId }),
              ],
              p.code,
            ),
          ]
        : [];
    case QUEEN_RAMONDA:
      return s.player.form === "alter" && ramondaTargets(s, ports).length
        ? [
            O(
              "bps-ramonda",
              "Queen Ramonda · exhaust: heal a Wakanda alter-ego equal to its REC",
              [
                E("exhaust", { id }),
                B("ramonda", { playerId: s.activePlayerId }),
              ],
              p.code,
            ),
          ]
        : [];
    case AJA_ADANNA:
      return s.player.discard.some((q) => identitySpecific(s, q))
        ? [
            O(
              "bps-aja",
              "Aja-Adanna · exhaust: shuffle 1 identity-specific card from your discard pile into your deck",
              [E("exhaust", { id }), B("aja", { playerId: s.activePlayerId })],
              p.code,
            ),
          ]
        : [];
    case DORA_MILAJE:
      return doraAllies(s).length
        ? [
            O(
              "bps-dora",
              "Dora Milaje · exhaust: resolve a Dora Milaje ally's Special and heal 1 damage from it",
              [
                E("exhaust", { id }),
                B("dora-milaje", { playerId: s.activePlayerId }),
              ],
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

/** After an ally uses a basic power: T'Challa's Hero Response, the Dora
 * Milaje allies' Responses and White Wolf's Forced Response. */
export function bpsAfterAllyBasic(
  s: GameState,
  p: Piece,
  attack: boolean,
): Effect[] {
  if (!live(s, p)) return [];
  const seat = controller(s, p.id);
  if (!seat) return [];
  const view = seatView(s, seat);
  const out: Effect[] = [];
  if (p.code === WHITE_WOLF && attack)
    out.push(
      E("threat", {
        target: "main",
        amount: 1,
        source: p.id,
        actorId: seat.id,
      }),
    );
  if (deadpoolTriggeredBlocked(view)) return out;
  if (
    p.code === TCHALLA_ALLY &&
    view.player.form === "hero" &&
    bpsSpecialUpgrades(s, seat.id).length
  )
    out.push(
      optional(
        name(p),
        "Resolve the Special ability on 1 Black Panther upgrade you control?",
        [B("special-one", { playerId: seat.id, actorId: seat.id })],
        { actorId: seat.id, sourceId: p.id, image: p.code },
      ),
    );
  if (
    DORA_MILAJE_ALLIES.includes(p.code) &&
    doraAllies(s).some((q) => q.id !== p.id)
  )
    out.push(
      optional(
        name(p),
        "Resolve the Special ability on another Dora Milaje ally?",
        [
          B("dora-choose", {
            exclude: p.id,
            playerId: seat.id,
            actorId: seat.id,
          }),
        ],
        { actorId: seat.id, sourceId: p.id, image: p.code },
      ),
    );
  return out;
}
/** T'Challa's Shadow: after you thwart, attack or defend, remove 1 doubt
 * counter from it. */
function doubt(s: GameState, playerId: string): Effect[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay
    .filter((p) => p.code === TCHALLAS_SHADOW && live(view, p))
    .map((p) => B("doubt", { id: p.id, playerId, actorId: playerId }));
}
export function bpsAfterThwart(s: GameState): Effect[] {
  return doubt(s, s.activePlayerId);
}
export function bpsAfterHeroAttack(s: GameState): Effect[] {
  return doubt(s, s.activePlayerId);
}
/** After an attack: T'Challa's Shadow after you defend, and Black Panther's
 * response after his basic defense. */
export function bpsDefenseResponses(
  s: GameState,
  snapshot: {
    playerId?: string;
    heroDefended?: boolean;
    basicDefense?: boolean;
  },
): Effect[] {
  const playerId = snapshot.playerId;
  if (!playerId || !snapshot.heroDefended) return [];
  return [
    ...doubt(s, playerId),
    ...(snapshot.basicDefense ? bpsAfterBasicPower(s, playerId) : []),
  ];
}
/** Invisibility Gear: when an enemy would attack you, discard it → that
 * enemy schemes instead. */
export function bpsAttackOptions(
  s: GameState,
  request: BpsAttackRequest,
): Option[] {
  const enemy =
    request.id === s.villain?.id || s.minions.some((m) => m.id === request.id);
  if (!enemy || deadpoolTriggeredBlocked(s)) return [];
  return s.player.inPlay
    .filter((p) => p.code === INVISIBILITY_GEAR && live(s, p))
    .slice(0, 1)
    .map((p) =>
      O(
        p.id,
        "Invisibility Gear · discard it: the enemy schemes instead",
        [B("gear", { id: p.id, request, actorId: s.activePlayerId })],
        p.code,
      ),
    );
}
/** Sting Operation: after a non-Elite minion schemes, discard it → discard
 * that minion. */
export function bpsMinionSchemedOptions(s: GameState, minion: Piece): Option[] {
  if (
    !s.minions.some((m) => m.id === minion.id) ||
    traitsOf(minion).includes("Elite")
  )
    return [];
  return playerOrder(s).flatMap((seat) => {
    const view = seatView(s, seat);
    if (deadpoolTriggeredBlocked(view)) return [];
    return view.player.inPlay
      .filter((p) => p.code === STING_OPERATION && live(view, p))
      .slice(0, 1)
      .map((p) =>
        O(
          `${seat.id}:${p.id}`,
          `Sting Operation · discard it to discard ${name(minion)}`,
          [
            B("sting", {
              id: p.id,
              minion: minion.id,
              playerId: seat.id,
              actorId: seat.id,
            }),
          ],
          p.code,
        ),
      );
  });
}
/** Target Spotter: when a minion would engage a player. */
export function bpsMinionEngaging(s: GameState, minion: Piece): Effect[] {
  if (!s.minions.some((m) => m.id === minion.id)) return [];
  const any = playerOrder(s).some((seat) =>
    seatView(s, seat).player.inPlay.some(
      (p) =>
        p.code === TARGET_SPOTTER &&
        p.counters > 0 &&
        live(seatView(s, seat), p),
    ),
  );
  return any ? [B("spotter-window", { id: minion.id })] : [];
}
/** The Raft: after a minion leaves play. */
export function bpsMinionLeftPlay(s: GameState, id: string): Effect[] {
  const any = playerOrder(s).some((seat) =>
    seatView(s, seat).player.inPlay.some(
      (p) => p.code === THE_RAFT && live(seatView(s, seat), p),
    ),
  );
  return any ? [B("raft-window", { id })] : [];
}
/** M.U.S.I.C.'s When Defeated. */
export function bpsMinionDefeated(
  s: GameState,
  m: Piece,
  textWasBlank: boolean,
): Effect[] {
  if (m.code !== MUSIC || textWasBlank) return [];
  return [B("music-defeated")];
}
/** Manipulated M.U.S.I.C.'s When Defeated. */
export function bpsSchemeDefeated(s: GameState, p: Piece): Effect[] {
  return p.code === MANIPULATED_MUSIC ? [B("music-discard")] : [];
}
/** Going Undercover's When Defeated (a player side scheme). */
export function bpsPlayerSchemeDefeated(s: GameState, p: Piece): Effect[] {
  return p.code === GOING_UNDERCOVER
    ? [B("undercover", { playerId: s.activePlayerId })]
    : [];
}
/** Show of Empathy's Forced Interrupt when threat is removed from it. */
export function bpsThreatRemoved(
  s: GameState,
  p: Piece,
  removed: number,
): Effect[] {
  if (p.code !== SHOW_OF_EMPATHY || removed <= 0 || !live(s, p)) return [];
  const playerId =
    p.playerSideSchemeController || p.ownerId || s.activePlayerId;
  return [
    B("empathy", { id: p.id, amount: removed, playerId, actorId: playerId }),
  ];
}
/** When Revealed abilities of the hero's encounter cards. */
export function bpsEncounter(s: GameState, p: Piece): Effect[] | null {
  if (!BPS_ENCOUNTER_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  switch (p.code) {
    case MANIPULATED_MUSIC:
      return [B("find-music", { playerId: s.activePlayerId })];
    case MUSIC:
      return [B("find-manipulated")];
    case THE_SCREAM:
      return [B("scream", { id: p.id, playerId: s.activePlayerId })];
  }
  return [];
}
/** The Scream's boost: you are stunned, or take 1 damage if you were. */
export function bpsBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== THE_SCREAM) return null;
  if (isTextBlank(s, p)) return [];
  return [B("scream-boost", { id: p.id, playerId: s.activePlayerId })];
}
/** The Raft: the minions tucked under it are discarded as it leaves play. */
export function bpsLeavingPlay(s: GameState, p: Piece) {
  if (p.code !== THE_RAFT || !p.silkTucked?.length) return;
  s.encounter.discard.push(...p.silkTucked.splice(0));
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Put a found encounter card from the deck or discard pile into play. */
function takeEncounter(s: GameState, code: string): Piece | undefined {
  for (const zone of [s.encounter.deck, s.encounter.discard]) {
    const i = zone.findIndex((q) => q.code === code);
    if (i >= 0) return zone[i];
  }
  return undefined;
}
function discardBonus(
  p: Piece,
  playerId: string,
  text: string,
  then: Effect[],
): Effect {
  return optional(
    name(p),
    text,
    [B("discard-bonus", { id: p.id, playerId, then, actorId: playerId })],
    { actorId: playerId, sourceId: p.id, image: p.code },
  );
}
function doraSpecial(q: Piece, playerId: string): Effect {
  return B("dora-special", { id: q.id, playerId, actorId: playerId });
}

export function resolveBpsEffect(
  s: GameState,
  e: Effect,
  ports: BpsPorts,
): boolean {
  if (!e.type.startsWith("bps:")) return false;
  switch (e.type) {
    case "bps:special-one": {
      const playerId = String(e.playerId || s.activePlayerId);
      const list = bpsSpecialUpgrades(s, playerId);
      if (!list.length) {
        ports.log(
          s,
          "No Black Panther upgrade with a Special ability is in play.",
        );
        break;
      }
      if (list.length === 1) {
        ports.queue(s, specialEffect(list[0], playerId, true));
        break;
      }
      ports.choose(
        s,
        "Special",
        "Resolve the Special ability on 1 Black Panther upgrade you control.",
        list.map((p) =>
          O(p.id, name(p), [specialEffect(p, playerId, true)], p.code),
        ),
      );
      break;
    }
    case "bps:special-each": {
      const playerId = String(e.playerId || s.activePlayerId);
      const upgrades = bpsSpecialUpgrades(s, playerId);
      const remaining = ((e.remaining as string[]) || [])
        .map((id) => upgrades.find((p) => p.id === id))
        .filter((p): p is Piece => !!p);
      if (!remaining.length) break;
      const final = remaining.length === 1;
      const next = (p: Piece) => [
        specialEffect(p, playerId, final),
        B("special-each", {
          ...e,
          type: undefined,
          remaining: remaining.filter((q) => q.id !== p.id).map((q) => q.id),
        }),
      ];
      if (final) {
        ports.queue(s, ...next(remaining[0]));
        break;
      }
      ports.choose(
        s,
        String(e.title || "Special"),
        `Choose the next Black Panther upgrade (${plural(remaining.length, "Special")} left).`,
        remaining.map((p) => O(p.id, name(p), next(p), p.code)),
      );
      break;
    }
    case "bps:special": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) break;
      ports.log(s, `${name(p)}: Special.`);
      switch (p.code) {
        case KIMOYO_BEADS:
          ports.queue(
            s,
            E("target", {
              group: "scheme",
              title: name(p),
              action: E("thwart", { amount: 1, action: true }),
              actorId: playerId,
            }),
            discardBonus(
              p,
              playerId,
              "Discard Kimoyo Beads to confuse an enemy?",
              [
                E("target", {
                  group: "enemy",
                  title: name(p),
                  action: E("status", { status: "confused" }),
                  actorId: playerId,
                }),
              ],
            ),
          );
          break;
        case PANTHER_CLAWS:
          ports.queue(
            s,
            E("target", {
              group: "enemy",
              title: name(p),
              action: B("claws", {
                upgradeId: p.id,
                playerId,
                attack: true,
                actorId: playerId,
              }),
              actorId: playerId,
            }),
          );
          break;
        case SPIDER_BITES: {
          const seats = playerOrder(s);
          const bite = (target: string) =>
            B("bites", { id: p.id, playerId, target, actorId: playerId });
          if (seats.length === 1) ports.queue(s, bite(seats[0].id));
          else
            ports.choose(
              s,
              name(p),
              "Choose a player: deal 1 damage to the villain and each minion engaged with that player.",
              seats.map((seat) =>
                O(
                  seat.id,
                  ports.heroName(s, seat.id),
                  [bite(seat.id)],
                  ports.identityCode(s, seat.id),
                ),
              ),
            );
          break;
        }
        case VIBRANIUM_SUIT: {
          const damaged =
            seatView(s, playerId).player.hp < ports.maxHP(s, playerId);
          if (!damaged)
            ports.log(s, "Vibranium Suit: your hero has no damage to move.");
          ports.queue(
            s,
            ...(damaged
              ? [
                  E("target", {
                    group: "enemy",
                    title: name(p),
                    action: E("moveDamage", { amount: 1, attack: true }),
                    actorId: playerId,
                  }),
                ]
              : []),
            discardBonus(
              p,
              playerId,
              "Discard Vibranium Suit to give your hero a tough status card?",
              [
                E("status", {
                  target: "hero",
                  status: "tough",
                  actorId: playerId,
                }),
              ],
            ),
          );
          break;
        }
      }
      break;
    }
    case "bps:discard-bonus": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) {
        ports.log(s, "The upgrade is no longer in play.");
        break;
      }
      ports.discardPiece(s, p.id);
      ports.queue(s, ...((e.then as Effect[]) || []));
      break;
    }
    case "bps:claws": {
      const playerId = String(e.playerId || s.activePlayerId);
      const target = String(e.target || "");
      const hit = (amount: number, piercing: boolean) =>
        E("damage", {
          target,
          amount,
          attack: true,
          panther: true,
          ...(piercing ? { piercing: true } : {}),
          actorId: playerId,
        });
      const p = ownPiece(s, playerId, String(e.upgradeId));
      if (!target || !p) {
        ports.queue(s, hit(2, false));
        break;
      }
      const enemy = findAnywhere(s, target);
      ports.choose(
        s,
        name(p),
        `Deal 2 damage to ${enemy ? name(enemy) : "the enemy"}, or discard Panther Claws to deal 3 more with piercing?`,
        [
          O("bps-claws-2", "Deal 2 damage", [hit(2, false)], p.code),
          O(
            "bps-claws-5",
            "Discard Panther Claws: deal 5 damage with piercing",
            [B("discard-bonus", { id: p.id, playerId, then: [hit(5, true)] })],
            p.code,
          ),
        ],
      );
      break;
    }
    case "bps:bites": {
      const playerId = String(e.playerId || s.activePlayerId);
      const target = String(e.target);
      const enemies = [
        ...(s.villain ? [s.villain.id] : []),
        ...engaged(s, target).map((m) => m.id),
      ];
      const p = ownPiece(s, playerId, String(e.id));
      ports.queue(
        s,
        ...enemies.map((id) =>
          E("damage", {
            target: id,
            amount: 1,
            panther: true,
            actorId: playerId,
          }),
        ),
        ...(p
          ? [
              discardBonus(
                p,
                playerId,
                "Discard Spider Bites to stun each of those enemies?",
                enemies.map((id) =>
                  E("status", { target: id, status: "stunned" }),
                ),
              ),
            ]
          : []),
      );
      break;
    }
    case "bps:inventor": {
      const playerId = String(e.playerId || s.activePlayerId);
      s.flags.bpsInventorRound = s.round;
      ports.revealHidden(s);
      const found = firstOfEach(
        s.player.deck.filter(
          (p) =>
            inventorFinds(p) && ports.canPlayFromDeck(s, p, INVENTOR_REDUCTION),
        ),
      );
      if (!found.length) {
        ports.log(
          s,
          "Inventor: no Black Panther or Tech upgrade can be played.",
        );
        ports.shuffleDeck(s, playerId);
        break;
      }
      ports.choose(
        s,
        "Inventor",
        "Play a Black Panther or Tech upgrade from your deck, its resource cost reduced by 2.",
        [
          ...found.map((p) =>
            O(
              p.id,
              `${name(p)} · cost ${Math.max(0, ports.cardCost(s, p) - INVENTOR_REDUCTION)}`,
              [B("inventor-play", { id: p.id, playerId })],
              p.code,
            ),
          ),
          O("none", "Find nothing", [B("shuffle", { playerId })]),
        ],
      );
      break;
    }
    case "bps:inventor-play": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = s.player.deck.find((q) => q.id === e.id);
      ports.shuffleDeck(s, playerId);
      if (p) ports.playFromDeck(s, p, INVENTOR_REDUCTION);
      break;
    }
    case "bps:shuffle":
      ports.shuffleDeck(s, String(e.playerId || s.activePlayerId));
      break;
    case "bps:trunk": {
      const others = s.player.inPlay.filter(
        (q) =>
          q.id !== e.id &&
          !q.exhausted &&
          ["ally", "support"].includes(card(q).type_code) &&
          ports.hasTrait(s, q.id, "Wakanda"),
      );
      if (!others.length) {
        ports.queue(s, E("draw", { amount: 1 }));
        break;
      }
      ports.select(
        s,
        "The Elephant's Trunk",
        "Exhaust up to 2 other Wakanda allies and/or supports you control. Draw 1 card for each card exhausted, this one included.",
        others,
        0,
        2,
        B("trunk-draw", { id: e.id }),
      );
      break;
    }
    case "bps:trunk-draw": {
      let n = 1;
      for (const id of (e.ids as string[]) || []) {
        const q = s.player.inPlay.find((x) => x.id === id && !x.exhausted);
        if (!q) continue;
        q.exhausted = true;
        n++;
      }
      ports.queue(s, E("draw", { amount: n }));
      break;
    }
    case "bps:ramonda": {
      const seats = ramondaTargets(s, ports);
      const heal = (seatId: string) =>
        E("heal", {
          target: seatId === s.activePlayerId ? "hero" : `hero:${seatId}`,
          amount: ports.recover(s, seatId),
        });
      if (!seats.length) break;
      if (seats.length === 1) {
        ports.queue(s, heal(seats[0].id));
        break;
      }
      ports.choose(
        s,
        "Queen Ramonda",
        "Heal damage from a Wakanda alter-ego equal to its REC.",
        seats.map((seat) =>
          O(
            seat.id,
            `${ports.heroName(s, seat.id)} · heal ${ports.recover(s, seat.id)}`,
            [heal(seat.id)],
            ports.identityCode(s, seat.id),
          ),
        ),
      );
      break;
    }
    case "bps:aja": {
      const playerId = String(e.playerId || s.activePlayerId);
      const list = firstOfEach(
        s.player.discard.filter((q) => identitySpecific(s, q)),
      );
      if (!list.length) break;
      ports.choose(
        s,
        "Aja-Adanna",
        "Shuffle 1 identity-specific card from your discard pile into your deck.",
        list.map((q) =>
          O(q.id, name(q), [B("aja-shuffle", { id: q.id, playerId })], q.code),
        ),
      );
      break;
    }
    case "bps:aja-shuffle": {
      const i = s.player.discard.findIndex((q) => q.id === e.id);
      if (i < 0) break;
      const [q] = s.player.discard.splice(i, 1);
      s.player.deck.push(q);
      ports.log(s, `${name(q)} is shuffled into the deck.`, "good");
      ports.shuffleDeck(s, String(e.playerId || s.activePlayerId));
      break;
    }
    case "bps:dora-milaje": {
      const playerId = String(e.playerId || s.activePlayerId);
      const list = doraAllies(s);
      const pick = (q: Piece) => [
        doraSpecial(q, playerId),
        E("heal", { target: q.id, amount: 1 }),
      ];
      if (!list.length) break;
      if (list.length === 1) {
        ports.queue(s, ...pick(list[0]));
        break;
      }
      ports.choose(
        s,
        "Dora Milaje",
        "Resolve the Special ability on 1 Dora Milaje ally and heal 1 damage from it.",
        list.map((q) => O(q.id, name(q), pick(q), q.code)),
      );
      break;
    }
    case "bps:dora-choose": {
      const playerId = String(e.playerId || s.activePlayerId);
      const list = doraAllies(s).filter((q) => q.id !== e.exclude);
      if (!list.length) break;
      if (list.length === 1) {
        ports.queue(s, doraSpecial(list[0], playerId));
        break;
      }
      ports.choose(
        s,
        "Dora Milaje",
        "Resolve the Special ability on another Dora Milaje ally.",
        list.map((q) => O(q.id, name(q), [doraSpecial(q, playerId)], q.code)),
      );
      break;
    }
    case "bps:dora-special": {
      const playerId = String(e.playerId || s.activePlayerId);
      const q = allInPlay(s).find((x) => x.id === e.id);
      if (!q || !live(s, q)) break;
      ports.log(s, `${name(q)}: Special.`);
      if (q.code === ANEKA)
        ports.queue(
          s,
          E("target", {
            group: "scheme",
            title: name(q),
            action: E("thwart", { amount: 1, action: false, source: q.id }),
            actorId: playerId,
          }),
        );
      else if (q.code === AYO)
        ports.queue(
          s,
          E("target", {
            group: "enemy",
            title: name(q),
            action: E("damage", { amount: 1, source: q.id }),
            actorId: playerId,
          }),
        );
      else if (q.code === OKOYE) {
        const targets: BpsTarget[] = [];
        for (const seat of playerOrder(s)) {
          const view = seatView(s, seat);
          if (
            view.player.form === "hero" &&
            ports.hasTrait(view, "hero", "Wakanda")
          )
            targets.push({
              id: `hero:${seat.id}`,
              label: ports.heroName(s, seat.id),
              code: ports.identityCode(s, seat.id),
            });
          for (const a of view.player.inPlay)
            if (
              card(a).type_code === "ally" &&
              ports.hasTrait(view, a.id, "Wakanda")
            )
              targets.push({ id: a.id, label: name(a), code: a.code });
        }
        if (!targets.length) break;
        const buff = (id: string) => B("okoye", { target: id });
        if (targets.length === 1) ports.queue(s, buff(targets[0].id));
        else
          ports.choose(
            s,
            name(q),
            "Choose a Wakanda hero or ally: +1 THW and +1 ATK until the end of the phase.",
            targets.map((t) => O(t.id, t.label, [buff(t.id)], t.code)),
          );
      }
      break;
    }
    case "bps:okoye": {
      const target = String(e.target);
      const seatId = target.startsWith("hero:")
        ? target.slice(5)
        : controller(s, target)?.id;
      if (!seatId || !alive(s, seatId)) break;
      const key = target.startsWith("hero:") ? "hero" : target;
      const flags = seatView(s, seatId).flags;
      if (flags[`bpsOkoyePhase:${key}`] !== phaseKey(s)) {
        flags[`bpsOkoyePhase:${key}`] = phaseKey(s);
        flags[`bpsOkoye:${key}`] = 0;
      }
      flags[`bpsOkoye:${key}`] = Number(flags[`bpsOkoye:${key}`] || 0) + 1;
      const who = target.startsWith("hero:")
        ? ports.heroName(s, seatId)
        : name(findAnywhere(s, target) || target);
      ports.log(
        s,
        `${who} gets +1 THW and +1 ATK until the end of the phase.`,
        "good",
      );
      break;
    }
    case "bps:doubt": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      if (!p) break;
      p.counters = Math.max(0, p.counters - 1);
      ports.log(
        s,
        `T'Challa's Shadow: a doubt counter is removed (${plural(p.counters, "counter")} left).`,
        "good",
      );
      if (!p.counters) {
        ports.log(s, "T'Challa's Shadow goes to the victory display.", "good");
        ports.queue(s, E("encounterVictory", { id: p.id }));
      }
      break;
    }
    case "bps:gear-control": {
      // Play under any player's control: one without Invisibility Gear.
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p) break;
      const seats = playerOrder(s).filter(
        (seat) =>
          !seatView(s, seat).player.inPlay.some(
            (q) => q.code === INVISIBILITY_GEAR && q.id !== p.id,
          ),
      );
      if (seats.length < 2) break;
      ports.choose(
        s,
        name(p),
        "Choose the player who controls Invisibility Gear.",
        seats.map((seat) =>
          O(
            seat.id,
            ports.heroName(s, seat.id),
            seat.id === controller(s, p.id)?.id
              ? []
              : [B("gear-give", { id: p.id, playerId: seat.id })],
            ports.identityCode(s, seat.id),
          ),
        ),
      );
      break;
    }
    case "bps:gear-give":
      if (
        allInPlay(s).some((q) => q.id === e.id) &&
        alive(s, String(e.playerId))
      )
        ports.transferControl(s, String(e.id), String(e.playerId));
      break;
    case "bps:gear": {
      const request = e.request as BpsAttackRequest;
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) {
        ports.resumeAttack(s, request);
        break;
      }
      ports.discardPiece(s, p.id);
      ports.log(
        s,
        `Invisibility Gear: ${name(findAnywhere(s, request.id) || request.id)} schemes instead of attacking.`,
        "good",
      );
      ports.schemeInstead(s, request);
      break;
    }
    case "bps:attack-resume":
      ports.resumeAttack(s, e.request as BpsAttackRequest);
      break;
    case "bps:sting": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      const m = s.minions.find((q) => q.id === e.minion);
      if (!p || !m) break;
      ports.discardPiece(s, p.id);
      ports.log(s, `Sting Operation: ${name(m)} is discarded.`, "good");
      ports.discardPiece(s, m.id);
      break;
    }
    case "bps:spotter-window": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) break;
      const options = playerOrder(s).flatMap((seat) => {
        const view = seatView(s, seat);
        if (deadpoolTriggeredBlocked(view)) return [];
        return view.player.inPlay
          .filter(
            (p) => p.code === TARGET_SPOTTER && p.counters > 0 && live(view, p),
          )
          .slice(0, 1)
          .map((p) =>
            O(
              `${seat.id}:${p.id}`,
              `Target Spotter · ${ports.heroName(s, seat.id)} engages ${name(m)}; it cannot activate this phase`,
              [
                B("spotter", {
                  id: p.id,
                  minion: m.id,
                  playerId: seat.id,
                  actorId: seat.id,
                }),
              ],
              p.code,
            ),
          );
      });
      if (!options.length) break;
      ports.choose(s, "Target Spotter", `${name(m)} would engage a player.`, [
        ...options,
        O("pass", "Continue", []),
      ]);
      break;
    }
    case "bps:spotter": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      const m = s.minions.find((q) => q.id === e.minion);
      if (!p || !m || p.counters <= 0) break;
      p.counters--;
      m.bpsSpotted = phaseKey(s);
      ports.log(
        s,
        `Target Spotter: ${name(m)} cannot activate until the end of the phase.`,
        "good",
      );
      if (m.engagedWith !== playerId) ports.engage(s, m.id, playerId);
      if (p.counters <= 0) ports.discardPiece(s, p.id);
      break;
    }
    case "bps:raft-window": {
      const m = s.encounter.discard.find((q) => q.id === e.id);
      if (!m || card(m).type_code !== "minion") break;
      const options = playerOrder(s).flatMap((seat) => {
        const view = seatView(s, seat);
        if (deadpoolTriggeredBlocked(view)) return [];
        return view.player.inPlay
          .filter((p) => p.code === THE_RAFT && live(view, p))
          .slice(0, 1)
          .map((p) =>
            O(
              `${seat.id}:${p.id}`,
              `The Raft · tuck ${name(m)}: remove ${card(m).scheme || 0} threat from a scheme`,
              [
                B("raft", {
                  id: p.id,
                  minion: m.id,
                  playerId: seat.id,
                  actorId: seat.id,
                }),
              ],
              p.code,
            ),
          );
      });
      if (!options.length) break;
      ports.choose(s, "The Raft", `${name(m)} left play.`, [
        ...options,
        O("pass", "Continue", []),
      ]);
      break;
    }
    case "bps:raft": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      const i = s.encounter.discard.findIndex((q) => q.id === e.minion);
      if (!p || i < 0) break;
      const [m] = s.encounter.discard.splice(i, 1);
      (p.silkTucked ||= []).push(m);
      ports.log(s, `${name(m)} is tucked under The Raft.`, "good");
      const sch = card(m).scheme || 0;
      ports.queue(
        s,
        ...(sch > 0
          ? [
              E("target", {
                group: "scheme",
                title: "The Raft",
                action: E("thwart", {
                  amount: sch,
                  action: false,
                  source: p.id,
                }),
                actorId: playerId,
              }),
            ]
          : []),
        ...(p.silkTucked.length >= 4
          ? [B("raft-deal", { id: p.id, playerId, actorId: playerId })]
          : []),
      );
      break;
    }
    case "bps:raft-deal": {
      const playerId = String(e.playerId || s.activePlayerId);
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || (p.silkTucked?.length || 0) < 4) break;
      const seats = playerOrder(s);
      const deal = (seatId: string) =>
        B("raft-give", { id: p.id, playerId, target: seatId });
      if (seats.length === 1) {
        ports.queue(s, deal(seats[0].id));
        break;
      }
      ports.choose(
        s,
        "The Raft",
        "4 minions are tucked here: deal 1 of them at random to a player as a facedown encounter card.",
        seats.map((seat) =>
          O(
            seat.id,
            ports.heroName(s, seat.id),
            [deal(seat.id)],
            ports.identityCode(s, seat.id),
          ),
        ),
      );
      break;
    }
    case "bps:raft-give": {
      const p = ownPiece(s, String(e.playerId), String(e.id));
      const target = String(e.target);
      if (!p || !p.silkTucked?.length || !alive(s, target)) break;
      const i = Math.floor(ports.random(s) * p.silkTucked.length);
      const [m] = p.silkTucked.splice(i, 1);
      m.dealtTo = target;
      s.encounter.dealt.push(m);
      ports.log(
        s,
        `The Raft: a minion is dealt to ${ports.heroName(s, target)} as an encounter card.`,
        "bad",
      );
      break;
    }
    case "bps:infiltration": {
      const playerId = String(e.playerId || s.activePlayerId);
      ports.choose(
        s,
        "Infiltration",
        "Choose how many cards to discard from the top of the encounter deck: remove 1 threat from a scheme for each.",
        [1, 2, 3, 4, 5].map((n) =>
          O(`bps-infiltrate-${n}`, `Discard ${plural(n, "card")}`, [
            B("infiltrate", { n, playerId }),
          ]),
        ),
      );
      break;
    }
    case "bps:infiltrate": {
      const playerId = String(e.playerId || s.activePlayerId);
      const ids: string[] = [];
      for (let i = 0; i < Number(e.n); i++) {
        const top = ports.discardTop(s);
        if (top.piece) ids.push(top.piece.id);
        if (top.emptied) break;
      }
      ports.log(s, `Infiltration: ${plural(ids.length, "card")} discarded.`);
      ports.queue(
        s,
        ...(ids.length
          ? [
              E("target", {
                group: "scheme",
                title: "Infiltration",
                action: E("thwart", { amount: ids.length, action: true }),
              }),
            ]
          : []),
        B("infiltrate-minion", { ids, playerId }),
      );
      break;
    }
    case "bps:infiltrate-minion": {
      const playerId = String(e.playerId || s.activePlayerId);
      const ids = (e.ids as string[]) || [];
      const minions = s.encounter.discard.filter(
        (q) => ids.includes(q.id) && card(q).type_code === "minion",
      );
      if (!minions.length) break;
      if (minions.length === 1) {
        ports.putMinion(s, minions[0], playerId);
        break;
      }
      ports.choose(
        s,
        "Infiltration",
        "Put 1 minion discarded this way into play engaged with you.",
        minions.map((q) =>
          O(
            q.id,
            name(q),
            [B("infiltrate-put", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "bps:infiltrate-put": {
      const q = s.encounter.discard.find((x) => x.id === e.id);
      if (q) ports.putMinion(s, q, String(e.playerId || s.activePlayerId));
      break;
    }
    case "bps:manifold": {
      const seats = manifoldPlayers(s);
      const search = (seatId: string) =>
        B("manifold-search", { target: seatId, actorId: seatId });
      if (!seats.length) break;
      if (seats.length === 1) {
        ports.queue(s, search(seats[0].id));
        break;
      }
      ports.choose(
        s,
        "Manifold",
        "Choose a player to search their deck and discard pile for a player side scheme.",
        seats.map((seat) =>
          O(
            seat.id,
            ports.heroName(s, seat.id),
            [search(seat.id)],
            ports.identityCode(s, seat.id),
          ),
        ),
      );
      break;
    }
    case "bps:manifold-search": {
      const playerId = String(e.target || s.activePlayerId);
      ports.revealHidden(s);
      const list = [
        ...firstOfEach(s.player.deck.filter(isPlayerScheme)),
        ...firstOfEach(s.player.discard.filter(isPlayerScheme)),
      ];
      if (!list.length) {
        ports.shuffleDeck(s, playerId);
        break;
      }
      ports.choose(
        s,
        "Manifold",
        "Add a player side scheme from your deck or discard pile to your hand.",
        list.map((q) =>
          O(
            q.id,
            `${name(q)} · ${s.player.deck.includes(q) ? "deck" : "discard pile"}`,
            [B("manifold-take", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "bps:manifold-take": {
      const playerId = String(e.playerId || s.activePlayerId);
      for (const zone of [s.player.deck, s.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i < 0) continue;
        const [q] = zone.splice(i, 1);
        s.player.hand.push(q);
        ports.log(s, `${name(q)} is added to the hand.`, "good");
        break;
      }
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "bps:heart": {
      const playerId = String(e.playerId || s.activePlayerId);
      ports.revealHidden(s);
      const list = [
        ...firstOfEach(
          s.player.deck.filter(
            (q) =>
              card(q).type_code === "upgrade" &&
              printedTrait(q, "Black Panther") &&
              ports.canPutIntoPlay(s, q),
          ),
        ),
        ...firstOfEach(
          s.player.discard.filter(
            (q) =>
              card(q).type_code === "upgrade" &&
              printedTrait(q, "Black Panther") &&
              ports.canPutIntoPlay(s, q),
          ),
        ),
      ];
      const next = B("heart-specials", { playerId });
      if (!list.length) {
        ports.log(
          s,
          "Heart of the Panther: no Black Panther upgrade can enter play.",
        );
        ports.shuffleDeck(s, playerId);
        ports.queue(s, next);
        break;
      }
      ports.choose(
        s,
        "Heart of the Panther",
        "Put a Black Panther upgrade from your deck or discard pile into play.",
        list.map((q) =>
          O(
            q.id,
            `${name(q)} · ${s.player.deck.includes(q) ? "deck" : "discard pile"}`,
            [B("heart-put", { id: q.id, playerId }), next],
            q.code,
          ),
        ),
      );
      break;
    }
    case "bps:heart-put": {
      const playerId = String(e.playerId || s.activePlayerId);
      const q = [...s.player.deck, ...s.player.discard].find(
        (x) => x.id === e.id,
      );
      if (q) {
        for (const zone of [s.player.deck, s.player.discard]) {
          const i = zone.indexOf(q);
          if (i >= 0) zone.splice(i, 1);
        }
        ports.putIntoPlay(s, q);
      }
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "bps:heart-specials": {
      const playerId = String(e.playerId || s.activePlayerId);
      const list = bpsSpecialUpgrades(s, playerId);
      if (!list.length) break;
      if (list.length <= 4) {
        ports.queue(
          s,
          B("special-each", {
            playerId,
            title: "Heart of the Panther",
            remaining: list.map((q) => q.id),
          }),
        );
        break;
      }
      ports.select(
        s,
        "Heart of the Panther",
        "Choose up to 4 Black Panther upgrades whose Special abilities to resolve.",
        list,
        0,
        4,
        B("heart-chosen", { playerId }),
      );
      break;
    }
    case "bps:heart-chosen":
      ports.queue(
        s,
        B("special-each", {
          playerId: String(e.playerId || s.activePlayerId),
          title: "Heart of the Panther",
          remaining: (e.ids as string[]) || [],
        }),
      );
      break;
    case "bps:undercover": {
      const playerId = String(e.playerId || s.activePlayerId);
      ports.revealHidden(s);
      const top = s.encounter.deck.slice(0, 5);
      if (!top.length) break;
      delete s.encounter.knownTop;
      const ids = top.map((q) => q.id);
      const scenario = ports.scenarioSets(s);
      const eligible = top.filter(
        (q) => !scenario.includes(card(q).set_code || ""),
      );
      ports.log(
        s,
        `Going Undercover: the top ${plural(top.length, "card")} of the encounter deck: ${top.map((q) => name(q)).join(", ")}.`,
      );
      ports.choose(
        s,
        "Going Undercover",
        "You may add 1 non-scenario-specific card from among these to the victory display.",
        [
          ...eligible.map((q) =>
            O(
              q.id,
              `Add ${name(q)} to the victory display`,
              [B("undercover-victory", { id: q.id, ids, playerId })],
              q.code,
            ),
          ),
          O("none", "Add none", [
            B("undercover-order", { ids, top: [], bottom: [], playerId }),
          ]),
        ],
      );
      break;
    }
    case "bps:undercover-victory": {
      const i = s.encounter.deck.findIndex((q) => q.id === e.id);
      const ids = ((e.ids as string[]) || []).filter((id) => id !== e.id);
      if (i >= 0) {
        const [q] = s.encounter.deck.splice(i, 1);
        (s.victoryDisplay ||= []).push(q);
        ports.log(s, `${name(q)} is added to the victory display.`, "good");
      }
      ports.queue(
        s,
        B("undercover-order", {
          ids,
          top: [],
          bottom: [],
          playerId: e.playerId,
        }),
      );
      break;
    }
    case "bps:undercover-order": {
      const top = (e.top as string[]) || [];
      const bottom = (e.bottom as string[]) || [];
      const placed = new Set([...top, ...bottom]);
      const remaining = ((e.ids as string[]) || []).filter(
        (id) => !placed.has(id) && s.encounter.deck.some((q) => q.id === id),
      );
      if (!remaining.length) {
        const pick = (list: string[]) =>
          list
            .map((id) => s.encounter.deck.find((q) => q.id === id))
            .filter((q): q is Piece => !!q);
        const above = pick(top);
        const below = pick(bottom);
        const rest = s.encounter.deck.filter((q) => !placed.has(q.id));
        s.encounter.deck = [...above, ...rest, ...below];
        delete s.encounter.knownTop;
        if (placed.size)
          ports.log(
            s,
            `Going Undercover: ${plural(above.length, "card")} on top and ${plural(below.length, "card")} on the bottom of the encounter deck.`,
          );
        break;
      }
      ports.choose(
        s,
        "Going Undercover",
        top.length
          ? "Choose the next card from the top of the encounter deck, or put a card on the bottom."
          : "Place the rest on the top and/or bottom of the encounter deck: choose the top card, or put a card on the bottom.",
        remaining.flatMap((id) => {
          const q = s.encounter.deck.find((x) => x.id === id)!;
          return [
            O(
              `${id}:top`,
              `${name(q)} · ${top.length ? "next" : "top"}`,
              [
                B("undercover-order", {
                  ...e,
                  type: undefined,
                  top: [...top, id],
                }),
              ],
              q.code,
            ),
            O(
              `${id}:bottom`,
              `${name(q)} · bottom`,
              [
                B("undercover-order", {
                  ...e,
                  type: undefined,
                  bottom: [...bottom, id],
                }),
              ],
              q.code,
            ),
          ];
        }),
      );
      break;
    }
    case "bps:empathy": {
      const playerId = String(e.playerId || s.activePlayerId);
      const minions = s.minions.filter(
        (m) => !traitsOf(m).includes("Elite") && !m.treatedAsMinion,
      );
      if (!minions.length) {
        ports.log(s, "Show of Empathy: no non-Elite minion is in play.");
        break;
      }
      const place = (m: Piece) =>
        B("empathy-place", {
          id: e.id,
          minion: m.id,
          amount: e.amount,
          playerId,
        });
      if (minions.length === 1) {
        ports.queue(s, place(minions[0]));
        break;
      }
      ports.choose(
        s,
        "Show of Empathy",
        `Place ${Number(e.amount)} threat on a non-Elite minion.`,
        minions.map((m) => O(m.id, name(m), [place(m)], m.code)),
      );
      break;
    }
    case "bps:empathy-place": {
      const playerId = String(e.playerId || s.activePlayerId);
      const m = s.minions.find((q) => q.id === e.minion);
      if (!m) break;
      m.bpsThreat = (m.bpsThreat || 0) + Number(e.amount);
      ports.log(
        s,
        `Show of Empathy: ${Number(e.amount)} threat on ${name(m)} (${m.bpsThreat} in all).`,
        "good",
      );
      if (m.bpsThreat < ports.pieceHP(s, m) - m.damage) break;
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      ports.queue(
        s,
        ...(scheme ? [E("encounterVictory", { id: scheme.id })] : []),
        B("redeem", { minion: m.id, playerId }),
      );
      break;
    }
    case "bps:redeem": {
      const playerId = String(e.playerId || s.activePlayerId);
      const m = s.minions.find((q) => q.id === e.minion);
      if (!m || !alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const zone = view.player.setAside || [];
      const i = zone.findIndex((q) => q.code === REDEMPTION);
      if (i < 0) {
        ports.log(s, "Show of Empathy: no set-aside Redemption remains.");
        break;
      }
      const [r] = zone.splice(i, 1);
      r.ownerId ||= playerId;
      r.attachedTo = m.id;
      r.controlOrder = s.nextId++;
      view.player.inPlay.push(r);
      delete m.bpsThreat;
      ports.log(
        s,
        `Redemption: ${ports.heroName(s, playerId)} takes control of ${name(m)}, now a Redeemed ally.`,
        "good",
      );
      ports.syncControl(s);
      break;
    }
    case "bps:find-music": {
      const playerId = String(e.playerId || s.activePlayerId);
      if (s.minions.some((q) => q.code === MUSIC)) break;
      const q = takeEncounter(s, MUSIC);
      if (!q) {
        ports.log(s, "M.U.S.I.C. cannot be found.");
        break;
      }
      ports.log(s, "M.U.S.I.C. enters play.", "bad");
      ports.putMinion(s, q, playerId);
      break;
    }
    case "bps:find-manipulated": {
      if (s.sideSchemes.some((q) => q.code === MANIPULATED_MUSIC)) break;
      const q = takeEncounter(s, MANIPULATED_MUSIC);
      if (!q) {
        ports.log(s, "Manipulated M.U.S.I.C. cannot be found.");
        break;
      }
      ports.log(s, "Manipulated M.U.S.I.C. enters play.", "bad");
      ports.putSideScheme(s, q);
      break;
    }
    case "bps:music-defeated": {
      // Move all threat from Manipulated M.U.S.I.C. to the main scheme.
      const p = s.sideSchemes.find((q) => q.code === MANIPULATED_MUSIC);
      if (!p || !p.counters) break;
      const n = p.counters;
      ports.log(
        s,
        `M.U.S.I.C.: ${n} threat moves from Manipulated M.U.S.I.C. to the main scheme.`,
        "bad",
      );
      ports.queue(
        s,
        E("thwart", {
          target: p.id,
          amount: n,
          action: false,
          ignoreCrisis: true,
          source: p.id,
        }),
        E("threat", { target: "main", amount: n }),
      );
      break;
    }
    case "bps:music-discard": {
      const m = s.minions.find((q) => q.code === MUSIC);
      if (!m) break;
      ports.log(s, "Manipulated M.U.S.I.C.: M.U.S.I.C. is discarded.", "good");
      ports.discardPiece(s, m.id);
      break;
    }
    case "bps:scream": {
      const playerId = String(e.playerId || s.activePlayerId);
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const out: Effect[] = [];
      // Each character you control: stunned, or 1 damage if it already was.
      out.push(
        view.player.stunned
          ? E("damage", {
              target: "hero",
              amount: 1,
              source: e.id,
              actorId: playerId,
            })
          : E("status", {
              target: "hero",
              status: "stunned",
              actorId: playerId,
            }),
      );
      for (const a of view.player.inPlay)
        if (card(a).type_code === "ally")
          out.push(
            a.stunned
              ? E("damage", { target: a.id, amount: 1, source: e.id })
              : E("status", { target: a.id, status: "stunned" }),
          );
      ports.queue(s, ...out);
      break;
    }
    case "bps:scream-boost": {
      const playerId = String(e.playerId || s.activePlayerId);
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      ports.queue(
        s,
        view.player.stunned
          ? E("damage", {
              target: "hero",
              amount: 1,
              source: e.id,
              actorId: playerId,
            })
          : E("status", {
              target: "hero",
              status: "stunned",
              actorId: playerId,
            }),
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
