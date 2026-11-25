/**
 * Jessica Jones, from her hero pack: Jessica Jones with her signature cards
 * and Alias Investigations, Work-Life Balance and the Purple Man's nemesis
 * set, and the pack's player cards: the justice and basic cards of her
 * starter deck, its player side schemes and the pack's other aspect cards.
 *
 * Rules: the printed card texts and the Rules Reference (v1.8), with the
 * pack's preview article ("On the Case"): Jessica gains an evidence counter
 * on Alias Investigations for each basic power she uses in hero form, with
 * no limit per phase; Alias Investigations gains counters once per round as
 * a side scheme is defeated, a player side scheme included; the new
 * Prerequisite keyword names the trait an identity must have to play the
 * card. Forced Actions follow the Rules Reference: the player phase cannot
 * end while one can be performed. Lay Down the Law, Lay the Trap and
 * Determination reprint Ant-Man's, Psylocke's and Mad Titan's Shadow's
 * cards; Unbreakable Bond shares Luke Cage's pack's handler.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { scaledKeyword, statusCards } from "./keywords.js";
import { rulesCode } from "./rules-code.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

export const JESSICA_JONES_ID = "jessica_jones";
export const JJ_HERO = "61001a";
export const JJ_ALTER = "61001b";
export const ALIAS_INVESTIGATIONS = "61002";
export const LUKE_CAGE_ALLY = "61003";
export const BIG_MISTAKE = "61004";
export const BREAKTHROUGH = "61005";
export const SNOOPING_AROUND = "61006";
export const PIECING_IT_TOGETHER = "61007";
export const CALLING_IN_FAVORS = "61008";
export const CAMCORDER = "61009";
export const CIRCUMSTANTIAL_EVIDENCE = "61010";
export const LEATHER_JACKET = "61011";
export const TICKED_OFF = "61012";
export const RELUCTANT_FLIER = "61013";
export const STAKEOUT = "61014";
export const CAPTAIN_MARVEL_ALLY = "61015";
export const SPIDER_WOMAN_ALLY = "61016";
export const SQUIRREL_GIRL = "61017";
export const LAY_DOWN_THE_LAW = "61018";
export const STRATEGY_SESSION = "61019";
export const RUN_THEM_TO_GROUND = "61020";
export const LAY_THE_TRAP = "61021";
export const DETERMINATION = "61022";
export const GRAPNEL_LAUNCHER = "61023";
export const ENTRAPMENT = "61024";
export const HELLCAT = "61025";
export const JOYS_OF_LIFE = "61026";
export const UNBREAKABLE_BOND = "61027";
export const SECOND_CHANCE = "61028";
export const DEFEND_OUR_CITY = "61029";
export const WORK_LIFE_BALANCE = "61030";
export const PURPLE_MAN = "61031";
export const INDOMITABLE_WILL = "61032";
export const SUGGESTION_ENERGY = "61033a";
export const SUGGESTION_PHYSICAL = "61033b";
export const SUGGESTION_MENTAL = "61033c";
export const INNATE_AGGRESSION = "61034";
export const SHAKEDOWN = "61035";
export const INNATE_PERCEPTION = "61036";
export const INNATE_INSPIRATION = "61037";
export const ECHO_ALLY = "61038";
export const LAY_LOW = "61039";
export const MITIGATED_THREAT = "61040";

/** "Big Mistake": 3 damage, 2 more for an evidence counter. */
export const MISTAKE_DAMAGE = 3;
export const MISTAKE_BONUS = 2;
/** Snooping Around: 4 threat and 2 evidence counters. */
export const SNOOP_THREAT = 4;
export const SNOOP_EVIDENCE = 2;
/** Alias Investigations: 2 evidence counters after a side scheme is
 * defeated. */
export const ALIAS_EVIDENCE = 2;
/** Calling in Favors: 2 evidence counters; the ally costs 2 less. */
export const FAVORS_EVIDENCE = 2;
export const FAVORS_REDUCTION = 2;
/** 4K Digital Camcorder: X is 2 less than the minion's remaining hit
 * points. */
export const CAMCORDER_ALLOWANCE = 2;
/** Leather Jacket: +2 DEF. */
export const JACKET_DEFENSE = 2;
/** "Now I'm Ticked Off!": 5 damage. */
export const TICKED_DAMAGE = 5;
/** Reluctant Flier: at least 3 damage; take 1. */
export const FLIER_THRESHOLD = 3;
/** Stakeout: 2 additional threat; 2 evidence counters. */
export const STAKEOUT_BONUS = 2;
export const STAKEOUT_EVIDENCE = 2;
/** Piecing It All Together: draw 3 cards. */
export const PIECING_DRAW = 3;
/** Suggestion: Uses (3 pheromone counters); 2 threat. */
export const SUGGESTION_COUNTERS = 3;
export const SUGGESTION_THREAT = 2;
/** Indomitable Will: 2 pheromone counters. */
export const WILL_COUNTERS = 2;
/** Captain Marvel: the top 4 cards; 2 threat. */
export const CAROL_DISCARD = 4;
export const CAROL_THREAT = 2;
/** Spider-Woman: at most 8 limb counters. */
export const MATTIE_MAX = 8;
/** Squirrel Girl: at most 4 squirrel counters. */
export const DOREEN_MAX = 4;
/** Strategy Session: 3 threat from a player side scheme. */
export const SESSION_THREAT = 3;

/** Reprints registered as their originals' rules codes. Unbreakable Bond
 * (the original printing) shares the handler of Luke Cage's pack's. */
export const JESSICA_JONES_REPRINTS: readonly [string, string][] = [
  [LAY_DOWN_THE_LAW, "12031"],
  [LAY_THE_TRAP, "41016"],
  [DETERMINATION, "21052"],
  [UNBREAKABLE_BOND, "62024"],
];
/** The hero's cards: identity, signature cards, obligation and nemesis set. */
export const JESSICA_JONES_SCRIPT_CODES: readonly string[] = [
  JJ_HERO,
  JJ_ALTER,
  ALIAS_INVESTIGATIONS,
  LUKE_CAGE_ALLY,
  BIG_MISTAKE,
  BREAKTHROUGH,
  SNOOPING_AROUND,
  PIECING_IT_TOGETHER,
  CALLING_IN_FAVORS,
  CAMCORDER,
  CIRCUMSTANTIAL_EVIDENCE,
  LEATHER_JACKET,
  TICKED_OFF,
  RELUCTANT_FLIER,
  STAKEOUT,
  WORK_LIFE_BALANCE,
  PURPLE_MAN,
  INDOMITABLE_WILL,
  SUGGESTION_ENERGY,
  SUGGESTION_PHYSICAL,
  SUGGESTION_MENTAL,
];
/** The pack's player cards. */
export const JESSICA_JONES_PACK_SCRIPT_CODES: readonly string[] = [
  CAPTAIN_MARVEL_ALLY,
  SPIDER_WOMAN_ALLY,
  SQUIRREL_GIRL,
  LAY_DOWN_THE_LAW,
  STRATEGY_SESSION,
  RUN_THEM_TO_GROUND,
  LAY_THE_TRAP,
  DETERMINATION,
  GRAPNEL_LAUNCHER,
  ENTRAPMENT,
  HELLCAT,
  JOYS_OF_LIFE,
  UNBREAKABLE_BOND,
  SECOND_CHANCE,
  DEFEND_OUR_CITY,
  INNATE_AGGRESSION,
  SHAKEDOWN,
  INNATE_PERCEPTION,
  INNATE_INSPIRATION,
  ECHO_ALLY,
  LAY_LOW,
  MITIGATED_THREAT,
];
export const JESSICA_JONES_ALL_SCRIPT_CODES: readonly string[] = [
  ...JESSICA_JONES_SCRIPT_CODES,
  ...JESSICA_JONES_PACK_SCRIPT_CODES,
];
/** Encounter cards revealed through the engine's reveal window. */
export const JESSICA_JONES_ENCOUNTER_CODES: readonly string[] = [
  WORK_LIFE_BALANCE,
  PURPLE_MAN,
  INDOMITABLE_WILL,
  SUGGESTION_ENERGY,
  SUGGESTION_PHYSICAL,
  SUGGESTION_MENTAL,
];
/** The obligations that stay in play in their player's area. */
export const JESSICA_JONES_IN_PLAY_OBLIGATIONS: readonly string[] = [
  WORK_LIFE_BALANCE,
  SUGGESTION_ENERGY,
  SUGGESTION_PHYSICAL,
  SUGGESTION_MENTAL,
];
export const SUGGESTIONS: readonly string[] = [
  SUGGESTION_ENERGY,
  SUGGESTION_PHYSICAL,
  SUGGESTION_MENTAL,
];
/** The printed resource each Suggestion names. */
export const SUGGESTION_RESOURCE: Record<
  string,
  "energy" | "physical" | "mental"
> = {
  [SUGGESTION_ENERGY]: "energy",
  [SUGGESTION_PHYSICAL]: "physical",
  [SUGGESTION_MENTAL]: "mental",
};
/** The Starting cards (Innate Aggression, Perception and Inspiration). */
export const JESSICA_JONES_STARTING_CODES: readonly string[] = [
  INNATE_AGGRESSION,
  INNATE_PERCEPTION,
  INNATE_INSPIRATION,
];

/** Run Them to Ground's lasting effects. */
export interface JessicaJonesState {
  /** The next villain phase is skipped. */
  skipVillainPhase?: boolean;
  /** The villain cannot take damage until the start of the next
   * (unskipped) villain phase. */
  villainImmune?: boolean;
}

export interface JessicaJonesPorts extends MutagenEnginePorts {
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
  /** The villain's current stage is defeated (its hit points are 0). */
  defeatVillainStage(s: GameState, playerId: string): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Deal this player a facedown encounter card from the deck. */
  dealFacedown(s: GameState, playerId: string): void;
  /** Draw cards for this player. */
  draw(s: GameState, playerId: string, n: number): void;
  /** Discard the top cards of this player's deck; the discarded cards. */
  mill(s: GameState, playerId: string, n: number): Piece[];
  /** The cost to play this card now. */
  cardCost(s: GameState, p: Piece): number;
  /** The player can pay to play this card now. */
  canPlayCost(s: GameState, p: Piece): boolean;
  /** The card can be played from the deck now, at `reduction` less. */
  canPlayFromDeck(s: GameState, p: Piece, reduction: number): boolean;
  /** Play the card from the deck, paying its cost less `reduction`. */
  playFromDeck(s: GameState, p: Piece, reduction: number): void;
  /** The card in hand is playable now (no restriction, affordable). */
  playable(s: GameState, p: Piece): boolean;
  /** Pay for and play this card from hand; the payment is mandatory. */
  payAndPlay(s: GameState, p: Piece, title: string): void;
  /** Remove a piece in play from the game. */
  removeFromGame(s: GameState, id: string): void;
  /** Put a card from hand into play under its owner's control. */
  putIntoPlay(s: GameState, p: Piece): void;
  /** Schemes a thwart may target, ignoring crisis icons and patrol. */
  schemeTargetsIgnoring(s: GameState): { id: string; label: string }[];
  /** Enemies an attack may target. */
  enemyTargets(s: GameState): { id: string; label: string }[];
  /** The hero's current stat ("attack", "thwart", "defense", "recover") for
   * this player; 0 in alter-ego form for attack, thwart and defense. */
  heroStat(
    s: GameState,
    playerId: string,
    stat: "attack" | "thwart" | "defense" | "recover",
  ): number;
  /** An ally's current stat. */
  allyStat(s: GameState, p: Piece, stat: "attack" | "thwart"): number;
  /** An enemy's current SCH or ATK. */
  enemyStat(s: GameState, p: Piece, stat: "scheme" | "attack"): number;
  /** This player's identity's maximum hit points. */
  identityMaxHP(s: GameState, playerId: string): number;
  /** This player's identity can change form now (its costs included). */
  canChangeForm(s: GameState, playerId: string): boolean;
  /** Discard a card from this player's hand; false when it is not there. */
  discardFromHand(s: GameState, playerId: string, id: string): boolean;
  /** End the active player's turn (after its Forced Actions). */
  endTurn(s: GameState, discard: string[]): void;
  /** A status card can be given to this character now. */
  canStatus(
    s: GameState,
    id: string,
    status: "stunned" | "confused" | "tough",
  ): boolean;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`jj:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const plain = (text?: string | null) =>
  (text || "")
    .replace(/<[^>]*>/g, "")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .trim();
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
/** Flags that every seat shares for the round: the first player's. */
const globalFlags = (s: GameState) => seatView(s, s.firstPlayerId).flags;
/** The seat of an identity target, or undefined. */
const identityOf = (s: GameState, target: string) =>
  target === "hero"
    ? s.activePlayerId
    : target.startsWith("hero:")
      ? target.slice(5)
      : undefined;
/** The card's printed resource icons of this type. */
const printedIcons = (
  p: Piece | string,
  resource: "energy" | "physical" | "mental",
) => Number(card(p)[`resource_${resource}` as const] || 0);

/** The live cards in play under this player's control. */
function own(s: GameState, playerId: string, code: string): Piece[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay.filter(
    (q) => rulesCode(q) === code && live(view, q),
  );
}
/** This player's identity is Jessica Jones (either form) with live text. */
function isJessica(s: GameState, playerId: string): boolean {
  if (!alive(s, playerId)) return false;
  const view = seatView(s, playerId);
  return view.heroId === JESSICA_JONES_ID && !identityTextBlank(view);
}
/** This player's identity is in hero form. */
function heroForm(s: GameState, playerId: string): boolean {
  return alive(s, playerId) && seatView(s, playerId).player.form === "hero";
}
/** This player's identity is in alter-ego form. */
function alterForm(s: GameState, playerId: string): boolean {
  return alive(s, playerId) && seatView(s, playerId).player.form === "alter";
}
/** Alias Investigations under this player's control. Its counters are
 * evidence counters. */
function alias(s: GameState, playerId: string): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  return seatView(s, playerId).player.inPlay.find(
    (q) => q.code === ALIAS_INVESTIGATIONS,
  );
}
/** The evidence counters on this player's Alias Investigations. */
export function jessicaJonesEvidence(s: GameState, playerId: string): number {
  return alias(s, playerId)?.counters || 0;
}
/** The allies this player controls. */
function allies(s: GameState, playerId: string): Piece[] {
  if (!alive(s, playerId)) return [];
  return seatView(s, playerId).player.inPlay.filter(
    (q) => card(q).type_code === "ally",
  );
}
/** Every player's allies with their controllers. */
function allAllies(s: GameState): { p: Piece; playerId: string }[] {
  return playerOrder(s).flatMap((seat) =>
    allies(s, seat.id).map((p) => ({ p, playerId: seat.id })),
  );
}
/** The minions engaged with this player. */
function engagedMinions(s: GameState, playerId: string): Piece[] {
  return s.minions.filter(
    (m) =>
      !m.thunderboltBackup && (!m.engagedWith || m.engagedWith === playerId),
  );
}
/** The player whose card this is (its controller, otherwise its owner). */
function holder(s: GameState, p: Piece): string {
  return controller(s, p.id)?.id || p.ownerId || s.activePlayerId;
}
/** An identity character id for this player. */
const heroId = (playerId: string) => `hero:${playerId}`;

/** Setup: Alias Investigations (Permanent) begins the game in play. */
export function jessicaJonesInitialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (
    s.heroId !== JESSICA_JONES_ID ||
    s.player.inPlay.some((q) => q.code === ALIAS_INVESTIGATIONS)
  )
    return;
  let p: Piece | undefined;
  for (const zone of [s.player.deck, s.player.hand, s.player.discard]) {
    const i = zone.findIndex((q) => q.code === ALIAS_INVESTIGATIONS);
    if (i >= 0) {
      p = zone.splice(i, 1)[0];
      break;
    }
  }
  p ||= makePiece(s, ALIAS_INVESTIGATIONS);
  p.ownerId ||= s.activePlayerId;
  p.counters = 0;
  s.player.inPlay.push(p);
}

// ---------------------------------------------------------------------------
// Evidence counters
// ---------------------------------------------------------------------------

/** Place evidence counters on this player's Alias Investigations; the
 * placement opens Breakthrough's Response. */
function evidence(playerId: string, amount: number, source = ""): Effect {
  return X("evidence", { playerId, amount, source, actorId: playerId });
}
/** Breakthrough (Response): after an evidence counter is placed on Alias
 * Investigations, ready your identity. Offered while the identity is
 * exhausted. */
function breakthroughOffer(
  s: GameState,
  playerId: string,
  ports: JessicaJonesPorts,
): Effect[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (!view.player.exhausted) return [];
  const p = view.player.hand.find(
    (q) => q.code === BREAKTHROUGH && ports.canPlayCost(view, q),
  );
  if (!p) return [];
  return [
    optional(
      name(BREAKTHROUGH),
      "Play Breakthrough to ready your identity? It is shuffled into your deck.",
      [X("breakthrough", { id: p.id, playerId, actorId: playerId })],
      { actorId: playerId, image: BREAKTHROUGH },
    ),
  ];
}
/** Spend evidence counters from this player's Alias Investigations. */
function spendEvidence(
  s: GameState,
  playerId: string,
  amount: number,
): boolean {
  const a = alias(s, playerId);
  if (!a || (a.counters || 0) < amount) return false;
  a.counters -= amount;
  return true;
}

// ---------------------------------------------------------------------------
// Jessica Jones
// ---------------------------------------------------------------------------

/** Gather Evidence (Response): after you use a basic power in hero form,
 * place 1 evidence counter on Alias Investigations. Always beneficial, it
 * resolves without a prompt. */
export function jessicaJonesAfterBasicPower(
  s: GameState,
  playerId: string,
  wasHero: boolean,
): Effect[] {
  if (
    !wasHero ||
    !isJessica(s, playerId) ||
    deadpoolTriggeredBlocked(seatView(s, playerId)) ||
    !alias(s, playerId)
  )
    return [];
  return [evidence(playerId, 1, JJ_HERO)];
}
/** Incognito Mode (alter-ego Action): change to hero form; you cannot
 * change back to alter-ego form this phase. */
function incognitoOption(
  s: GameState,
  ports: Pick<JessicaJonesPorts, "canChangeForm">,
): Option[] {
  const playerId = s.activePlayerId;
  if (
    !isJessica(s, playerId) ||
    s.player.form !== "alter" ||
    !ports.canChangeForm(s, playerId)
  )
    return [];
  return [
    O(
      "jj-incognito",
      "Incognito Mode · change to hero form (not back to alter-ego this phase)",
      [X("incognito", { playerId, actorId: playerId })],
      JJ_ALTER,
    ),
  ];
}
/** Incognito Mode: this identity cannot change back to alter-ego form this
 * phase. */
export function jessicaJonesCannotChangeToAlter(s: GameState): boolean {
  return s.flags[`jjIncognito:${s.activePlayerId}`] === phaseKey(s);
}
/** Work-Life Balance: as an additional cost to change forms, discard 1 card
 * from your hand. */
export function jessicaJonesWorkLifeCost(s: GameState): boolean {
  return s.player.inPlay.some(
    (q) => q.code === WORK_LIFE_BALANCE && live(s, q),
  );
}
/** The form-change cost choices: a card from hand to discard. */
export function jessicaJonesWorkLifeOptions(
  s: GameState,
  counts: boolean,
  target: string | undefined,
): Option[] {
  return s.player.hand.map((q) =>
    O(
      q.id,
      `Discard ${name(q)}`,
      [
        X("work-life-pay", {
          id: q.id,
          counts,
          target,
          playerId: s.activePlayerId,
          actorId: s.activePlayerId,
        }),
      ],
      q.code,
    ),
  );
}

// ---------------------------------------------------------------------------
// Alias Investigations and the signature cards
// ---------------------------------------------------------------------------

/** After a side scheme is defeated: Alias Investigations (Response), and
 * the Stakeouts attached to it are discarded with it. */
export function jessicaJonesSideSchemeDefeated(
  s: GameState,
  p: Piece,
): Effect[] {
  const out: Effect[] = [];
  for (const seat of playerOrder(s)) {
    const a = alias(s, seat.id);
    if (
      a &&
      !a.exhausted &&
      live(seatView(s, seat.id), a) &&
      !deadpoolTriggeredBlocked(seatView(s, seat.id))
    )
      out.push(
        optional(
          name(ALIAS_INVESTIGATIONS),
          `${name(p)} is defeated. Exhaust Alias Investigations to place ${ALIAS_EVIDENCE} evidence counters on it?`,
          [X("alias", { id: a.id, playerId: seat.id, actorId: seat.id })],
          { actorId: seat.id, image: ALIAS_INVESTIGATIONS },
        ),
      );
  }
  for (const q of allInPlay(s).filter(
    (q) => q.code === STAKEOUT && q.attachedTo === p.id,
  ))
    out.unshift(X("discard-attached", { id: q.id }));
  return out;
}
/** Stakeout: the Stakeouts attached to this scheme, with their
 * controllers. */
export function jessicaJonesStakeouts(
  s: GameState,
  schemeId: string,
): { id: string; playerId: string }[] {
  if (!schemeId || schemeId === "main") return [];
  return playerOrder(s).flatMap((seat) =>
    own(s, seat.id, STAKEOUT)
      .filter((q) => q.attachedTo === schemeId)
      .map((q) => ({ id: q.id, playerId: seat.id })),
  );
}
/** Stakeout (Interrupt): a thwart against the attached scheme removes 2
 * additional threat. */
export function jessicaJonesThwartBonus(
  s: GameState,
  schemeId: string,
): number {
  return jessicaJonesStakeouts(s, schemeId).length * STAKEOUT_BONUS;
}
/** Stakeout: if that thwart defeats the attached scheme, 2 evidence
 * counters. */
export function jessicaJonesStakeoutDefeated(
  stakeouts: { id: string; playerId: string }[],
): Effect[] {
  return stakeouts.map((x) =>
    evidence(x.playerId, STAKEOUT_EVIDENCE, STAKEOUT),
  );
}
/** Circumstantial Evidence (Response): after an enemy is defeated, exhaust
 * it to place 1 evidence counter. */
export function jessicaJonesEnemyDefeated(s: GameState): Effect[] {
  return playerOrder(s).flatMap((seat) =>
    own(s, seat.id, CIRCUMSTANTIAL_EVIDENCE)
      .filter((q) => !q.exhausted && alias(s, seat.id))
      .slice(0, 1)
      .map((q) =>
        optional(
          name(CIRCUMSTANTIAL_EVIDENCE),
          "An enemy is defeated. Exhaust Circumstantial Evidence to place 1 evidence counter on Alias Investigations?",
          [
            X("circumstantial", {
              id: q.id,
              playerId: seat.id,
              actorId: seat.id,
            }),
          ],
          { actorId: seat.id, image: CIRCUMSTANTIAL_EVIDENCE },
        ),
      ),
  );
}
/** After the hero defends: Gather Evidence for a basic defense and Leather
 * Jacket (both always beneficial, resolved without a prompt). */
export function jessicaJonesDefended(
  s: GameState,
  playerId: string,
  basicDefense: boolean,
): Effect[] {
  if (!alive(s, playerId) || !alias(s, playerId)) return [];
  return [
    ...(basicDefense ? jessicaJonesAfterBasicPower(s, playerId, true) : []),
    ...own(s, playerId, LEATHER_JACKET).map(() =>
      evidence(playerId, 1, LEATHER_JACKET),
    ),
  ];
}
/** Reluctant Flier (Hero Interrupt): when you would take at least 3 damage
 * from an attack, discard it to prevent all of that attack's damage; take 1
 * damage. */
export function jessicaJonesAttackDamageOptions(
  s: GameState,
  incoming: number,
  after: Effect[],
): Option[] {
  const playerId = s.activePlayerId;
  if (incoming < FLIER_THRESHOLD || !heroForm(s, playerId)) return [];
  return own(s, playerId, RELUCTANT_FLIER).map((q) =>
    O(
      `jj-flier:${q.id}`,
      `Reluctant Flier · prevent all ${incoming} damage, take 1`,
      [
        X("discard-attached", { id: q.id }),
        E("ms:prevent-damage", { amount: incoming }),
        E("damage", { target: "hero", amount: 1, source: RELUCTANT_FLIER }),
        ...after,
      ],
      q.code,
    ),
  );
}
/** After the villain schemes: Entrapment (Alter-Ego Response) and "Now I'm
 * Ticked Off!" (Forced Response). */
export function jessicaJonesAfterScheme(
  s: GameState,
  attackerId: string,
  playerId: string,
  threatPlaced: number,
  ports: Pick<JessicaJonesPorts, "canChangeForm">,
): Effect[] {
  if (!s.villain || attackerId !== s.villain.id) return [];
  const out: Effect[] = [...tickedOff(s, playerId)];
  if (threatPlaced > 0)
    for (const seat of playerOrder(s)) {
      if (!alterForm(s, seat.id) || !ports.canChangeForm(s, seat.id)) continue;
      for (const q of own(s, seat.id, ENTRAPMENT).slice(0, 1))
        out.push(
          optional(
            name(ENTRAPMENT),
            `The villain placed ${plural(threatPlaced, "threat")}. Change to hero form and discard Entrapment to deal ${threatPlaced} damage to the villain?`,
            [
              X("entrapment", {
                id: q.id,
                playerId: seat.id,
                amount: threatPlaced,
                actorId: seat.id,
              }),
            ],
            { actorId: seat.id, image: ENTRAPMENT },
          ),
        );
    }
  return out;
}
/** After the villain attacks a player: "Now I'm Ticked Off!". */
export function jessicaJonesAfterVillainAttack(
  s: GameState,
  token: string,
  attackerId: string,
  playerId: string,
): MutagenForcedResponse[] {
  if (!s.villain || attackerId !== s.villain.id) return [];
  return tickedOff(s, playerId).map((effect, i) => ({
    id: `${token}:jj-ticked:${i}`,
    title: name(TICKED_OFF),
    effects: [effect],
  }));
}
/** "Now I'm Ticked Off!" (Forced Response): after the villain activates
 * against a player. */
function tickedOff(s: GameState, targetPlayerId: string): Effect[] {
  return playerOrder(s).flatMap((seat) =>
    own(s, seat.id, TICKED_OFF).map((q) =>
      X("ticked-off", {
        id: q.id,
        playerId: seat.id,
        targetPlayerId,
        actorId: seat.id,
      }),
    ),
  );
}

// ---------------------------------------------------------------------------
// Work-Life Balance and the Purple Man's nemesis set
// ---------------------------------------------------------------------------

/** A Suggestion obligation enters play: Uses (3 pheromone counters), and
 * Indomitable Will's Forced Response places 2 more. */
export function jessicaJonesObligationEntered(s: GameState, p: Piece): void {
  if (!SUGGESTIONS.includes(p.code)) return;
  const wills = s.sideSchemes.filter(
    (q) => q.code === INDOMITABLE_WILL && live(s, q),
  ).length;
  p.counters = SUGGESTION_COUNTERS + wills * WILL_COUNTERS;
  p.exhausted = false;
}
/** The encounter cards' When Revealed abilities. */
export function jessicaJonesEncounter(s: GameState, p: Piece): Effect[] | null {
  if (!JESSICA_JONES_ENCOUNTER_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === INDOMITABLE_WILL)
    // Place 2 pheromone counters on each Suggestion obligation in play.
    return [X("will-revealed", { actorId: s.activePlayerId })];
  return [];
}
/** Purple Man: his SCH is the highest SCH or THW among characters in play;
 * his ATK the highest ATK. */
let purpleDepth = 0;
export function jessicaJonesEnemyStat(
  s: GameState,
  p: Piece,
  kind: "scheme" | "attack",
  ports: Pick<JessicaJonesPorts, "heroStat" | "allyStat" | "enemyStat">,
): number {
  if (p.code !== PURPLE_MAN || isTextBlank(s, p) || purpleDepth > 0) return 0;
  purpleDepth++;
  try {
    let best = 0;
    for (const seat of playerOrder(s)) {
      if (heroForm(s, seat.id))
        best = Math.max(
          best,
          ports.heroStat(s, seat.id, kind === "scheme" ? "thwart" : "attack"),
        );
      for (const q of allies(s, seat.id))
        best = Math.max(
          best,
          ports.allyStat(
            seatView(s, seat.id),
            q,
            kind === "scheme" ? "thwart" : "attack",
          ),
        );
    }
    const enemies = [
      ...(s.villain ? [s.villain] : []),
      ...s.minions.filter((m) => m.code !== PURPLE_MAN),
    ];
    for (const q of enemies) best = Math.max(best, ports.enemyStat(s, q, kind));
    return best;
  } finally {
    purpleDepth--;
  }
}
/** Suggestion (Forced Action): exhaust it and remove 1 pheromone counter →
 * play a card with its printed resource icon, or 2 threat on the main
 * scheme. */
function suggestionDue(s: GameState, playerId: string): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  const view = seatView(s, playerId);
  return view.player.inPlay.find(
    (q) =>
      SUGGESTIONS.includes(q.code) &&
      live(view, q) &&
      !q.exhausted &&
      (q.counters || 0) > 0,
  );
}
/** The Forced Actions due before this player's turn ends. */
export function jessicaJonesTurnEnding(
  s: GameState,
  playerId: string,
  discard: string[],
): Effect[] {
  const due = suggestionDue(s, playerId);
  return due
    ? [
        X("suggestion", { id: due.id, playerId, actorId: playerId }),
        X("end-turn", { discard, actorId: playerId }),
      ]
    : [];
}
/** A Suggestion's caption: its pheromone counters and Forced Action. */
export function jessicaJonesCaption(s: GameState, p: Piece): string | null {
  if (SUGGESTIONS.includes(p.code))
    return `${plural(p.counters || 0, "pheromone counter")} · Forced Action ${p.exhausted ? "used this round" : "due this turn"}`;
  if (p.code === ALIAS_INVESTIGATIONS)
    return plural(p.counters || 0, "evidence counter");
  if (p.code === SPIDER_WOMAN_ALLY)
    return plural(p.counters || 0, "limb counter");
  if (p.code === SQUIRREL_GIRL)
    return plural(p.counters || 0, "squirrel counter");
  return null;
}

// ---------------------------------------------------------------------------
// The pack's player cards: continuous abilities
// ---------------------------------------------------------------------------

/** The hero's stats: Leather Jacket (+2 DEF for Jessica Jones), Innate
 * Aggression (+1 ATK) and Innate Perception (+1 THW). */
export function jessicaJonesHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  const playerId = s.activePlayerId;
  if (!alive(s, playerId)) return stats;
  const jacket =
    s.heroId === JESSICA_JONES_ID
      ? own(s, playerId, LEATHER_JACKET).length * JACKET_DEFENSE
      : 0;
  const attack = own(s, playerId, INNATE_AGGRESSION).length;
  const thwart = own(s, playerId, INNATE_PERCEPTION).length;
  if (!jacket && !attack && !thwart) return stats;
  return {
    ...stats,
    attack: stats.attack + attack,
    thwart: stats.thwart + thwart,
    defense: stats.defense + jacket,
  };
}
/** Innate Inspiration: each ally you control gets +1 hit point. */
export function jessicaJonesHealth(s: GameState, p: Piece): number {
  if (card(p).type_code !== "ally") return 0;
  const seat = controller(s, p.id)?.id;
  return seat ? own(s, seat, INNATE_INSPIRATION).length : 0;
}
/** Innate Inspiration raises its allies' hit points. */
export function jessicaJonesRaisesHitPoints(p: Piece): boolean {
  return p.code === INNATE_INSPIRATION;
}
/** Echo (Maya Lopez): reduce the damage she takes from each enemy attack by
 * your hero's DEF. */
export function jessicaJonesAllyAttackReduction(
  s: GameState,
  targetId: string,
  heroDefense: (playerId: string) => number,
): number {
  const p = allAllies(s).find((x) => x.p.id === targetId);
  if (!p || p.p.code !== ECHO_ALLY || !live(s, p.p)) return 0;
  return heroForm(s, p.playerId) ? Math.max(0, heroDefense(p.playerId)) : 0;
}
/** Shakedown and Mitigated Threat: play under any player's control. */
export function jessicaJonesAnyPlayerControl(_s: GameState, p: Piece): boolean {
  return p.code === SHAKEDOWN;
}
/** Defend Our City: until the end of the phase, each Team-Up card costs 1
 * less. */
export function jessicaJonesCostModifier(
  s: GameState,
  c: { text?: string | null },
): number {
  if (!/Team-Up/i.test(plain(c.text))) return 0;
  return globalFlags(s).jjDefendCity === phaseKey(s) ? -1 : 0;
}
/** Piecing It All Together does not count against the player side scheme
 * limit. */
export function jessicaJonesCountsAgainstLimit(p: Piece): boolean {
  return !/does not count against the player side scheme limit/i.test(
    plain(card(p).text),
  );
}
/** The cards with icons that Mitigated Threat can make lose them. */
const ICON_KEYS = [
  "scheme_acceleration",
  "scheme_amplify",
  "scheme_crisis",
  "scheme_hazard",
] as const;
function hasIcons(p: Piece | string): boolean {
  const c = card(p) as unknown as Record<string, unknown>;
  return ICON_KEYS.some((key) => Number(c[key] || 0) > 0);
}
/** Mitigated Threat: the attached card loses each acceleration, amplify,
 * crisis and hazard icon. */
export function jessicaJonesIconsLost(s: GameState, p: Piece): boolean {
  return allInPlay(s).some(
    (q) =>
      q.code === MITIGATED_THREAT &&
      q.attachedTo === p.id &&
      !isTextBlank(s, q),
  );
}
/** "Attach to" targets: Mitigated Threat attaches to a card with one of
 * those icons. */
export function jessicaJonesAttachmentTargets(
  s: GameState,
  p: Piece,
): { id: string; label: string; code?: string }[] | null {
  if (p.code !== MITIGATED_THREAT) return null;
  return [
    ...(s.scheme && hasIcons(s.scheme.code)
      ? [{ id: "main", label: name(s.scheme.code), code: s.scheme.code }]
      : []),
    ...[
      ...s.sideSchemes,
      ...s.minions,
      ...s.attachments,
      ...(s.environments || []),
    ]
      .filter((q) => hasIcons(q))
      .map((q) => ({ id: q.id, label: name(q), code: q.code })),
  ];
}
/** Mitigated Threat attached to the main scheme. */
export function jessicaJonesMainSchemeIconsLost(s: GameState): boolean {
  return allInPlay(s).some(
    (q) =>
      q.code === MITIGATED_THREAT &&
      q.attachedTo === "main" &&
      !isTextBlank(s, q),
  );
}
/** The player side schemes in this player's deck. */
function deckSchemes(s: GameState, playerId: string): Piece[] {
  return seatView(s, playerId).player.deck.filter(
    (q) => card(q).type_code === "player_side_scheme",
  );
}
const playerSchemes = (s: GameState) =>
  s.sideSchemes.filter((q) => card(q).type_code === "player_side_scheme");

/** Play restrictions. */
export function jessicaJonesPlayRestriction(
  s: GameState,
  p: Piece,
  ports: Pick<
    JessicaJonesPorts,
    "hasTrait" | "enemyTargets" | "schemeTargetsIgnoring"
  >,
): string | undefined {
  const playerId = s.activePlayerId;
  switch (rulesCode(p)) {
    case BREAKTHROUGH:
      return "Available after an evidence counter is placed on Alias Investigations.";
    case STRATEGY_SESSION:
      if (s.player.form === "alter")
        return playerOrder(s).some((seat) => deckSchemes(s, seat.id).length)
          ? undefined
          : "No player's deck holds a player side scheme.";
      return playerSchemes(s).some((q) => (q.counters || 0) > 0)
        ? undefined
        : "No player side scheme with threat is in play.";
    case DEFEND_OUR_CITY: {
      // Prerequisite (Defender).
      const m = /Prerequisite\s*\(([^)]+)\)/i.exec(plain(card(p).text));
      const trait = m ? m[1].trim() : "Defender";
      return ports.hasTrait(s, heroId(playerId), trait)
        ? undefined
        : `Prerequisite: your identity must have the ${trait} trait.`;
    }
    case MITIGATED_THREAT:
      return jessicaJonesAttachmentTargets(s, p)!.length
        ? undefined
        : "No card in play has an acceleration, amplify, crisis or hazard icon.";
    case JOYS_OF_LIFE:
      return joysChoices(s, ports).length
        ? undefined
        : "No Civilian alter-ego and hero or ally can be exhausted and readied.";
    case BIG_MISTAKE:
      return ports.enemyTargets(s).length ? undefined : "There is no enemy.";
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Entering play, abilities and events
// ---------------------------------------------------------------------------

/** After a card enters play: Captain Marvel (Response), Squirrel Girl
 * (after you play her from your hand). */
export function jessicaJonesEntered(
  s: GameState,
  p: Piece,
  fromHand = false,
): Effect[] {
  const playerId = holder(s, p);
  // Mitigated Threat: attach to a card as it enters play.
  if (p.code === MITIGATED_THREAT && !p.attachedTo)
    return [X("attach", { id: p.id, playerId, actorId: playerId })];
  if (isTextBlank(s, p) || deadpoolTriggeredBlocked(seatView(s, playerId)))
    return [];
  switch (p.code) {
    case CAPTAIN_MARVEL_ALLY:
      return [X("carol", { id: p.id, playerId, actorId: playerId })];
    case SQUIRREL_GIRL:
      return fromHand
        ? [X("squirrels", { id: p.id, playerId, actorId: playerId })]
        : [];
  }
  return [];
}
/** Spider-Woman (Response): after a character you control thwarts. */
export function jessicaJonesAfterThwart(
  s: GameState,
  sourceId: string,
): Effect[] {
  const playerId =
    sourceId === "hero"
      ? s.activePlayerId
      : sourceId.startsWith("hero:")
        ? sourceId.slice(5)
        : controller(s, sourceId)?.id;
  if (!playerId) return [];
  return own(s, playerId, SPIDER_WOMAN_ALLY).map((q) =>
    X("mattie", { id: q.id, playerId, actorId: playerId }),
  );
}
/** Joys of Life's choices: [cost character, ready target] pairs. Alliance:
 * any player may exhaust their character to pay its cost. */
function joysChoices(
  s: GameState,
  ports: Pick<JessicaJonesPorts, "hasTrait">,
): { cost: string; ready: string }[] {
  const civilians = playerOrder(s).filter(
    (seat) =>
      alterForm(s, seat.id) && ports.hasTrait(s, heroId(seat.id), "Civilian"),
  );
  const chars = [
    ...playerOrder(s)
      .filter((seat) => heroForm(s, seat.id))
      .map((seat) => ({
        id: heroId(seat.id),
        exhausted: seatView(s, seat.id).player.exhausted,
      })),
    ...allAllies(s).map((x) => ({ id: x.p.id, exhausted: !!x.p.exhausted })),
  ];
  const out: { cost: string; ready: string }[] = [];
  for (const c of civilians) {
    const exhausted = seatView(s, c.id).player.exhausted;
    if (!exhausted)
      for (const t of chars.filter((t) => t.exhausted))
        out.push({ cost: heroId(c.id), ready: t.id });
    else
      for (const t of chars.filter((t) => !t.exhausted))
        out.push({ cost: t.id, ready: heroId(c.id) });
  }
  return out;
}

export function jessicaJonesAbilityOptions(
  s: GameState,
  id: string,
  ports: JessicaJonesPorts,
): Option[] {
  const playerId = s.activePlayerId;
  if (id === "identity" || id === "hero") return incognitoOption(s, ports);
  const inHand = s.player.hand.find((q) => q.id === id);
  if (inHand) {
    if (
      inHand.code === HELLCAT &&
      s.phase === "player" &&
      ports.hasTrait(s, heroId(playerId), "Defender")
    )
      return [
        O(
          "jj-hellcat",
          "Hellcat · put her into play from your hand (discarded at the end of the phase)",
          [X("hellcat", { id, playerId, actorId: playerId })],
          HELLCAT,
        ),
      ];
    return [];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  switch (rulesCode(p)) {
    case LUKE_CAGE_ALLY:
      return !p.exhausted &&
        !statusCards(p, "tough") &&
        ports.canStatus(s, p.id, "tough")
        ? [
            O(
              "jj-luke",
              "Luke Cage · exhaust him and deal him 1 damage: a tough status card",
              [X("luke", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case CALLING_IN_FAVORS:
      return alterForm(s, playerId) &&
        !p.exhausted &&
        jessicaJonesEvidence(s, playerId) >= FAVORS_EVIDENCE
        ? [
            O(
              "jj-favors",
              `Calling in Favors · ${FAVORS_EVIDENCE} evidence counters: play an ally from your deck for 2 less`,
              [X("favors", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case CAMCORDER:
      return alterForm(s, playerId) &&
        !p.exhausted &&
        camcorderTargets(s, playerId, ports).length
        ? [
            O(
              "jj-camcorder",
              "4K Digital Camcorder · evidence counters: discard a non-Elite minion",
              [X("camcorder", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case STAKEOUT:
      return !p.attachedTo && stakeoutTargets(s).length
        ? [
            O(
              "jj-stakeout",
              "Stakeout · attach to a non-permanent encounter side scheme",
              [X("stakeout", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case GRAPNEL_LAUNCHER:
      return heroForm(s, playerId) && ports.schemeTargetsIgnoring(s).length
        ? [
            O(
              "jj-grapnel",
              "Grapnel Launcher · discard: a basic thwart with +1 THW, without exhausting, ignoring patrol and crisis",
              [X("grapnel", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case SQUIRREL_GIRL:
      return (p.counters || 0) > 0
        ? [
            O(
              "jj-squirrel",
              "Squirrel Girl · remove a squirrel counter: remove 1 threat from a scheme",
              [X("squirrel", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case WORK_LIFE_BALANCE: {
      if (!alterForm(s, playerId)) return [];
      const out: Option[] = [];
      if (allies(s, playerId).length)
        out.push(
          O(
            "jj-wlb-ally",
            "Work-Life Balance · remove an ally you control from the game: remove this card from the game",
            [X("wlb-ally", { id, playerId, actorId: playerId })],
            p.code,
          ),
        );
      if (ports.canStatus(s, heroId(playerId), "confused"))
        out.push(
          O(
            "jj-wlb-confuse",
            "Work-Life Balance · confuse your identity: discard this card",
            [X("wlb-confuse", { id, playerId, actorId: playerId })],
            p.code,
          ),
        );
      return out;
    }
    case SUGGESTION_ENERGY:
    case SUGGESTION_PHYSICAL:
    case SUGGESTION_MENTAL:
      return !p.exhausted && (p.counters || 0) > 0
        ? [
            O(
              "jj-suggestion",
              `Forced Action · play a card with a printed ${SUGGESTION_RESOURCE[p.code]} resource icon, or 2 threat on the main scheme`,
              [X("suggestion", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
  }
  return [];
}
/** 4K Digital Camcorder: the non-Elite minions affordable with this
 * player's evidence counters. */
function camcorderTargets(
  s: GameState,
  playerId: string,
  ports: Pick<JessicaJonesPorts, "hasTrait" | "remainingHP">,
): Piece[] {
  const have = jessicaJonesEvidence(s, playerId);
  return s.minions.filter(
    (m) =>
      !ports.hasTrait(s, m.id, "Elite") &&
      Math.max(0, ports.remainingHP(s, m.id) - CAMCORDER_ALLOWANCE) <= have,
  );
}
/** Stakeout: the non-permanent encounter side schemes. */
function stakeoutTargets(s: GameState): Piece[] {
  return s.sideSchemes.filter(
    (q) =>
      card(q).type_code === "side_scheme" &&
      !/\bPermanent\b/i.test(plain(card(q).text)),
  );
}

/** The events' effects. */
export function jessicaJonesEvent(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (rulesCode(p)) {
    case BIG_MISTAKE:
      return [X("mistake", { playerId, actorId: playerId })];
    case BREAKTHROUGH:
      return [E("ready", { target: "hero" })];
    case SNOOPING_AROUND:
      // Remove 4 threat from a scheme, 2 evidence counters; discard the top
      // encounter card and reveal it if it is a minion or side scheme.
      return [
        E("target", {
          group: "scheme",
          title: name(SNOOPING_AROUND),
          action: E("thwart", {
            amount: SNOOP_THREAT,
            action: true,
            source: "hero",
          }),
        }),
        evidence(playerId, SNOOP_EVIDENCE, SNOOPING_AROUND),
        X("snoop", { playerId, actorId: playerId }),
      ];
    case STRATEGY_SESSION:
      return s.player.form === "alter"
        ? [X("session-search", { playerId, actorId: playerId })]
        : [X("session-thwart", { playerId, actorId: playerId })];
    case JOYS_OF_LIFE:
      return [X("joys", { playerId, actorId: playerId })];
  }
  return null;
}

// ---------------------------------------------------------------------------
// Player side schemes, phases and rounds
// ---------------------------------------------------------------------------

/** The When Defeated abilities of the pack's player side schemes. */
export function jessicaJonesPlayerSchemeDefeated(
  s: GameState,
  p: Piece,
): Effect[] {
  const defeater = s.activePlayerId;
  switch (p.code) {
    case PIECING_IT_TOGETHER:
      return [X("draw", { playerId: defeater, amount: PIECING_DRAW })];
    case RUN_THEM_TO_GROUND:
      return [X("run-to-ground", { actorId: s.firstPlayerId })];
    case SECOND_CHANCE:
      return playerOrder(s)
        .filter((seat) =>
          seatView(s, seat.id).player.discard.some(
            (q) => card(q).faction_code === "hero",
          ),
        )
        .map((seat) =>
          optional(
            name(SECOND_CHANCE),
            "Shuffle all of your identity-specific cards from your discard pile into your deck?",
            [X("second-chance", { playerId: seat.id, actorId: seat.id })],
            { actorId: seat.id, image: SECOND_CHANCE },
          ),
        );
    case DEFEND_OUR_CITY:
      return [
        X("defend-city-discount", { actorId: s.firstPlayerId }),
        ...playerOrder(s).map((seat) =>
          optional(
            name(DEFEND_OUR_CITY),
            "Search your deck and discard pile for a Team-Up card and add it to your hand?",
            [X("defend-city", { playerId: seat.id, actorId: seat.id })],
            { actorId: seat.id, image: DEFEND_OUR_CITY },
          ),
        ),
      ];
    case LAY_LOW:
      return [
        ...playerOrder(s)
          .filter((seat) => heroForm(s, seat.id))
          .map((seat) =>
            optional(
              name(LAY_LOW),
              "Change to alter-ego form?",
              [E("flip", { counts: false, actorId: seat.id })],
              { actorId: seat.id, image: LAY_LOW },
            ),
          ),
        X("lay-low-heal", { actorId: s.firstPlayerId }),
      ];
  }
  return [];
}
/** Run Them to Ground: the next villain phase is skipped. Consumed as that
 * phase would begin; an unskipped villain phase ends the villain's
 * immunity. */
export function jessicaJonesSkipVillainPhase(s: GameState): boolean {
  const state = s.jessicaJones;
  if (state?.skipVillainPhase) {
    delete state.skipVillainPhase;
    return true;
  }
  if (state?.villainImmune) delete state.villainImmune;
  return false;
}
/** Run Them to Ground: the villain cannot take damage. */
export function jessicaJonesVillainImmune(
  s: GameState,
  target: string,
): boolean {
  return (
    !!s.jessicaJones?.villainImmune &&
    !!s.villain &&
    (target === s.villain.id || target === "villain")
  );
}
/** At the end of the player phase: Hellcat is discarded. */
export function jessicaJonesPlayerPhaseEnded(s: GameState): Effect[] {
  return playerOrder(s).flatMap((seat) =>
    seatView(s, seat.id)
      .player.inPlay.filter(
        (q) => q.code === HELLCAT && globalFlags(s)[`jjHellcat:${q.id}`],
      )
      .map((q) => X("hellcat-discard", { id: q.id, actorId: seat.id })),
  );
}
/** At the end of the round: Mitigated Threat's Forced Response. */
export function jessicaJonesRoundEnded(s: GameState): Effect[] {
  return allInPlay(s)
    .filter((q) => q.code === MITIGATED_THREAT && !isTextBlank(s, q))
    .map((q) =>
      X("mitigated", {
        id: q.id,
        remaining: playerOrder(s).map((seat) => seat.id),
        actorId: s.firstPlayerId,
      }),
    );
}
/** Shakedown (Response): after you attack and exactly defeat a minion,
 * exhaust it to remove threat equal to that minion's base SCH. */
export function jessicaJonesExactDefeat(
  s: GameState,
  minion: Piece,
  source: string,
): Effect[] {
  const playerId =
    source === "hero"
      ? s.activePlayerId
      : source.startsWith("hero:")
        ? source.slice(5)
        : undefined;
  if (!playerId || card(minion).type_code !== "minion") return [];
  const sch = Number(card(minion).scheme || 0);
  if (sch <= 0) return [];
  return own(s, playerId, SHAKEDOWN)
    .filter((q) => !q.exhausted)
    .slice(0, 1)
    .map((q) =>
      optional(
        name(SHAKEDOWN),
        `You exactly defeated ${name(minion)}. Exhaust Shakedown to remove ${plural(sch, "threat")} from a scheme?`,
        [
          E("exhaust", { id: q.id }),
          E("target", {
            group: "scheme",
            title: name(SHAKEDOWN),
            action: E("thwart", { amount: sch }),
          }),
        ],
        { actorId: playerId, image: SHAKEDOWN },
      ),
    );
}

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

/** Team-Up cards (Defend Our City). */
const isTeamUp = (p: Piece) => /Team-Up\s*\(/i.test(plain(card(p).text));

export function resolveJessicaJonesEffect(
  s: GameState,
  e: Effect,
  ports: JessicaJonesPorts,
): boolean {
  if (!e.type.startsWith("jj:")) return false;
  const playerId = String(e.playerId || e.actorId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : s;
  const inPlay = (id: string) => view.player.inPlay.find((q) => q.id === id);
  switch (e.type) {
    case "jj:evidence": {
      const a = alias(s, playerId);
      const amount = Number(e.amount || 0);
      if (!a || amount <= 0) return true;
      a.counters = (a.counters || 0) + amount;
      ports.log(
        s,
        `Alias Investigations gains ${plural(amount, "evidence counter")} (${a.counters}).`,
        "good",
      );
      ports.queue(s, ...breakthroughOffer(s, playerId, ports));
      return true;
    }
    case "jj:spend-evidence":
      if (spendEvidence(s, playerId, Number(e.amount || 0)))
        ports.log(
          s,
          `Remove ${plural(Number(e.amount || 0), "evidence counter")} from Alias Investigations.`,
        );
      return true;
    case "jj:breakthrough": {
      // Play Breakthrough from hand: ready your identity, then shuffle it
      // into your deck.
      const p = view.player.hand.find((q) => q.id === e.id);
      if (!p || !ports.canPlayCost(view, p)) return true;
      ports.queue(
        s,
        E("payRequest", {
          title: name(BREAKTHROUGH),
          cost: ports.cardCost(view, p),
          piece: p,
          cancelable: false,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [E("ready", { target: "hero" })],
              continuation: [
                X("breakthrough-shuffle", {
                  id: p.id,
                  playerId,
                  actorId: playerId,
                }),
              ],
            }),
          ],
        }),
      );
      return true;
    }
    case "jj:breakthrough-shuffle": {
      const i = view.player.discard.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      view.player.deck.push(view.player.discard.splice(i, 1)[0]);
      ports.shuffleDeck(s, playerId);
      ports.log(s, "Breakthrough is shuffled into the deck.");
      return true;
    }
    case "jj:incognito":
      // You cannot change back to alter-ego form this phase.
      s.flags[`jjIncognito:${playerId}`] = phaseKey(s);
      ports.queue(s, E("flip", { counts: false }));
      return true;
    case "jj:work-life-pay": {
      // Work-Life Balance: discard 1 card from your hand to change form.
      if (!ports.discardFromHand(s, playerId, String(e.id))) return true;
      s.flags.jjWorkLifePaid = true;
      ports.queue(s, E("flip", { counts: !!e.counts, target: e.target }));
      return true;
    }
    case "jj:alias": {
      const a = alias(s, playerId);
      if (!a || a.exhausted) return true;
      a.exhausted = true;
      ports.queue(
        s,
        evidence(playerId, ALIAS_EVIDENCE, ALIAS_INVESTIGATIONS),
        X("alias-defeat", { playerId, actorId: playerId }),
      );
      return true;
    }
    case "jj:alias-defeat": {
      // Then you may remove evidence counters equal to the villain's
      // remaining hit points to defeat the villain's current stage.
      const hp = s.villain?.hp ?? 0;
      if (!s.villain || hp <= 0 || jessicaJonesEvidence(s, playerId) < hp)
        return true;
      ports.queue(
        s,
        optional(
          name(ALIAS_INVESTIGATIONS),
          `Remove ${plural(hp, "evidence counter")} to defeat ${name(s.villain)}'s current stage?`,
          [X("alias-defeat-commit", { playerId, hp, actorId: playerId })],
          { actorId: playerId, image: ALIAS_INVESTIGATIONS },
        ),
      );
      return true;
    }
    case "jj:alias-defeat-commit": {
      const hp = s.villain?.hp ?? 0;
      if (!s.villain || hp <= 0 || !spendEvidence(s, playerId, hp)) return true;
      ports.log(
        s,
        `Alias Investigations: ${plural(hp, "evidence counter")} defeat ${name(s.villain)}'s current stage.`,
        "good",
      );
      ports.defeatVillainStage(s, playerId);
      return true;
    }
    case "jj:attach": {
      // Mitigated Threat: attach to a card with an acceleration, amplify,
      // crisis or hazard icon.
      const q = inPlay(String(e.id));
      if (!q || q.attachedTo) return true;
      const targets = jessicaJonesAttachmentTargets(s, q) || [];
      if (targets.length === 1)
        ports.queue(
          s,
          X("attach-to", { id: q.id, target: targets[0].id, playerId }),
        );
      else if (targets.length)
        ports.choose(
          s,
          name(q),
          "Attach it to a card with an acceleration, amplify, crisis or hazard icon.",
          targets.map((t) =>
            O(
              t.id,
              t.label,
              [X("attach-to", { id: q.id, target: t.id, playerId })],
              t.code,
            ),
          ),
        );
      return true;
    }
    case "jj:attach-to": {
      const q = inPlay(String(e.id));
      if (q && !q.attachedTo) {
        q.attachedTo = String(e.target);
        ports.log(s, `${name(q)} is attached.`);
      }
      return true;
    }
    case "jj:discard-attached": {
      const q = allInPlay(s).find((x) => x.id === e.id);
      if (q) ports.discardPiece(s, q.id);
      return true;
    }
    case "jj:circumstantial": {
      const q = inPlay(String(e.id));
      if (!q || q.exhausted) return true;
      q.exhausted = true;
      ports.queue(s, evidence(playerId, 1, CIRCUMSTANTIAL_EVIDENCE));
      return true;
    }
    case "jj:entrapment": {
      // Change to hero form and discard Entrapment → damage equal to the
      // threat that activation placed.
      const q = inPlay(String(e.id));
      if (!q || !s.villain) return true;
      ports.discardPiece(s, q.id);
      ports.queue(
        s,
        E("flip", { counts: false }),
        E("damage", {
          target: s.villain.id,
          amount: Number(e.amount || 0),
          attack: true,
          source: "hero",
        }),
      );
      return true;
    }
    case "jj:ticked-off": {
      // If you are in alter-ego form, change to hero form; 5 damage to the
      // villain and each minion engaged with that player; discard it.
      const q = inPlay(String(e.id));
      if (!q) return true;
      const target = String(e.targetPlayerId || playerId);
      const effects: Effect[] = [];
      if (view.player.form === "alter")
        effects.push(E("flip", { counts: false }));
      if (s.villain)
        effects.push(
          E("damage", {
            target: s.villain.id,
            amount: TICKED_DAMAGE,
            attack: true,
            source: "hero",
          }),
        );
      for (const m of engagedMinions(s, target))
        effects.push(
          E("damage", {
            target: m.id,
            amount: TICKED_DAMAGE,
            attack: true,
            source: "hero",
          }),
        );
      effects.push(X("discard-attached", { id: q.id }));
      ports.log(
        s,
        `"Now I'm Ticked Off!": Jessica Jones strikes back.`,
        "good",
      );
      ports.queue(s, ...effects);
      return true;
    }
    case "jj:will-revealed": {
      // Place 2 pheromone counters on each Suggestion obligation in play.
      for (const q of allInPlay(s).filter((x) => SUGGESTIONS.includes(x.code)))
        q.counters = (q.counters || 0) + WILL_COUNTERS;
      ports.log(
        s,
        "Indomitable Will: each Suggestion obligation gains 2 pheromone counters.",
        "bad",
      );
      return true;
    }
    case "jj:suggestion": {
      const q = inPlay(String(e.id));
      if (!q || q.exhausted || (q.counters || 0) <= 0) return true;
      q.exhausted = true;
      q.counters -= 1;
      const resource = SUGGESTION_RESOURCE[q.code];
      ports.log(
        s,
        `${name(q)}: Forced Action (${plural(q.counters, "pheromone counter")} left).`,
        "bad",
      );
      // Uses: with no pheromone counters left, it is discarded.
      const after = q.counters ? [] : [X("discard-attached", { id: q.id })];
      const plays = view.player.hand.filter(
        (h) => printedIcons(h, resource) > 0 && ports.playable(view, h),
      );
      ports.choose(
        s,
        name(q),
        `Play a card with a printed ${resource} resource icon, or place 2 threat on the main scheme.`,
        [
          ...plays.map((h) =>
            O(
              h.id,
              `Play ${name(h)}`,
              [
                ...after,
                X("suggestion-play", { id: h.id, playerId, actorId: playerId }),
              ],
              h.code,
            ),
          ),
          O("threat", `Place ${SUGGESTION_THREAT} threat on the main scheme`, [
            ...after,
            E("threat", { target: "main", amount: SUGGESTION_THREAT }),
          ]),
        ],
      );
      return true;
    }
    case "jj:suggestion-play": {
      const h = view.player.hand.find((x) => x.id === e.id);
      if (h) ports.payAndPlay(s, h, `Suggestion · ${name(h)}`);
      return true;
    }
    case "jj:end-turn": {
      const more = jessicaJonesTurnEnding(
        s,
        playerId,
        (e.discard as string[]) || [],
      );
      if (more.length) {
        ports.queue(s, more[0], { ...e });
        return true;
      }
      ports.endTurn(
        s,
        ((e.discard as string[]) || []).filter((id) =>
          s.player.hand.some((q) => q.id === id),
        ),
      );
      return true;
    }
    case "jj:luke": {
      // Exhaust Luke Cage and deal 1 damage to him → a tough status card.
      const q = inPlay(String(e.id));
      if (!q || q.exhausted) return true;
      q.exhausted = true;
      ports.queue(
        s,
        E("damage", { target: q.id, amount: 1, source: q.id }),
        E("status", { target: q.id, status: "tough" }),
      );
      return true;
    }
    case "jj:favors": {
      // Remove 2 evidence counters and exhaust Calling in Favors → search
      // your deck for an ally and play it, reducing its cost by 2.
      const q = inPlay(String(e.id));
      if (!q || q.exhausted || !spendEvidence(s, playerId, FAVORS_EVIDENCE))
        return true;
      q.exhausted = true;
      ports.revealHidden(s);
      const seen = new Set<string>();
      const candidates = view.player.deck.filter(
        (d) =>
          card(d).type_code === "ally" &&
          !seen.has(d.code) &&
          !!seen.add(d.code) &&
          ports.canPlayFromDeck(view, d, FAVORS_REDUCTION),
      );
      if (!candidates.length) {
        ports.log(s, "Calling in Favors finds no ally to play.");
        ports.shuffleDeck(s, playerId);
        return true;
      }
      ports.choose(
        s,
        name(CALLING_IN_FAVORS),
        "Choose an ally to play from your deck, reducing its cost by 2.",
        candidates.map((d) =>
          O(
            d.id,
            name(d),
            [X("favors-play", { id: d.id, playerId, actorId: playerId })],
            d.code,
          ),
        ),
      );
      return true;
    }
    case "jj:favors-play": {
      const d = view.player.deck.find((x) => x.id === e.id);
      ports.shuffleDeck(s, playerId);
      if (d) ports.playFromDeck(s, d, FAVORS_REDUCTION);
      return true;
    }
    case "jj:camcorder": {
      const q = inPlay(String(e.id));
      if (!q || q.exhausted) return true;
      const targets = camcorderTargets(s, playerId, ports);
      ports.choose(
        s,
        name(CAMCORDER),
        "Choose a non-Elite minion to discard.",
        targets.map((m) =>
          O(
            m.id,
            `${name(m)} · ${plural(Math.max(0, ports.remainingHP(s, m.id) - CAMCORDER_ALLOWANCE), "evidence counter")}`,
            [
              X("camcorder-commit", {
                id: q.id,
                minionId: m.id,
                playerId,
                actorId: playerId,
              }),
            ],
            m.code,
          ),
        ),
      );
      return true;
    }
    case "jj:camcorder-commit": {
      const q = inPlay(String(e.id));
      const m = s.minions.find((x) => x.id === e.minionId);
      if (!q || q.exhausted || !m) return true;
      const cost = Math.max(
        0,
        ports.remainingHP(s, m.id) - CAMCORDER_ALLOWANCE,
      );
      if (!spendEvidence(s, playerId, cost)) return true;
      q.exhausted = true;
      ports.log(s, `4K Digital Camcorder: ${name(m)} is discarded.`, "good");
      ports.discardPiece(s, m.id);
      return true;
    }
    case "jj:stakeout": {
      const q = inPlay(String(e.id));
      if (!q || q.attachedTo) return true;
      ports.choose(
        s,
        name(STAKEOUT),
        "Attach Stakeout to a non-permanent encounter side scheme.",
        stakeoutTargets(s).map((x) =>
          O(
            x.id,
            name(x),
            [X("stakeout-attach", { id: q.id, schemeId: x.id, playerId })],
            x.code,
          ),
        ),
      );
      return true;
    }
    case "jj:stakeout-attach": {
      const q = inPlay(String(e.id));
      if (q && s.sideSchemes.some((x) => x.id === e.schemeId)) {
        q.attachedTo = String(e.schemeId);
        ports.log(
          s,
          `Stakeout is attached to ${name(s.sideSchemes.find((x) => x.id === e.schemeId)!)}.`,
        );
      }
      return true;
    }
    case "jj:grapnel": {
      // Discard → a basic thwart without exhausting, +1 THW, ignoring the
      // patrol keyword and crisis icons.
      const q = inPlay(String(e.id));
      if (!q) return true;
      ports.discardPiece(s, q.id);
      const thw = ports.heroStat(s, playerId, "thwart");
      const targets = ports.schemeTargetsIgnoring(s);
      const thwart = (target: string) => [
        E("thwart", {
          target,
          amount: thw + 1,
          basicStatAmount: thw,
          basic: true,
          action: true,
          ignoreCrisis: true,
          ignorePatrol: true,
          source: "hero",
        }),
        E("quicksilverBasicUsed", { power: "thwart", basicWasHero: true }),
      ];
      if (targets.length === 1) ports.queue(s, ...thwart(targets[0].id));
      else if (targets.length)
        ports.choose(
          s,
          name(GRAPNEL_LAUNCHER),
          "Choose a scheme for this basic thwart.",
          targets.map((t) => O(t.id, t.label, thwart(t.id))),
        );
      return true;
    }
    case "jj:squirrel": {
      const q = inPlay(String(e.id));
      if (!q || (q.counters || 0) <= 0) return true;
      q.counters -= 1;
      ports.queue(
        s,
        E("target", {
          group: "scheme",
          title: name(SQUIRREL_GIRL),
          action: E("thwart", { amount: 1 }),
        }),
      );
      return true;
    }
    case "jj:wlb-ally": {
      const q = inPlay(String(e.id));
      if (!q) return true;
      ports.choose(
        s,
        name(WORK_LIFE_BALANCE),
        "Remove an ally you control from the game.",
        allies(s, playerId).map((a) =>
          O(
            a.id,
            name(a),
            [X("wlb-ally-commit", { id: q.id, allyId: a.id, playerId })],
            a.code,
          ),
        ),
      );
      return true;
    }
    case "jj:wlb-ally-commit": {
      const q = inPlay(String(e.id));
      const a = inPlay(String(e.allyId));
      if (!q || !a) return true;
      ports.removeFromGame(s, a.id);
      ports.removeFromGame(s, q.id);
      ports.log(
        s,
        `Work-Life Balance: ${name(a)} and Work-Life Balance are removed from the game.`,
        "good",
      );
      return true;
    }
    case "jj:wlb-confuse": {
      const q = inPlay(String(e.id));
      if (!q) return true;
      ports.queue(
        s,
        E("status", { target: "hero", status: "confused" }),
        X("discard-attached", { id: q.id }),
      );
      return true;
    }
    case "jj:hellcat": {
      const h = view.player.hand.find((x) => x.id === e.id);
      if (!h) return true;
      globalFlags(s)[`jjHellcat:${h.id}`] = true;
      ports.putIntoPlay(s, h);
      ports.log(s, "Hellcat enters play until the end of the phase.", "good");
      return true;
    }
    case "jj:hellcat-discard": {
      delete globalFlags(s)[`jjHellcat:${e.id}`];
      const q = allInPlay(s).find((x) => x.id === e.id);
      if (q) {
        ports.discardPiece(s, q.id);
        ports.log(s, "Hellcat is discarded at the end of the phase.");
      }
      return true;
    }
    case "jj:carol":
      ports.queue(
        s,
        optional(
          name(CAPTAIN_MARVEL_ALLY),
          "Discard the top 4 cards of your deck? A printed energy resource removes 2 threat; more than one also confuses an enemy.",
          [X("carol-commit", { playerId, actorId: playerId })],
          { actorId: playerId, image: CAPTAIN_MARVEL_ALLY },
        ),
      );
      return true;
    case "jj:carol-commit": {
      const milled = ports.mill(s, playerId, CAROL_DISCARD);
      const icons = milled.reduce((n, q) => n + printedIcons(q, "energy"), 0);
      ports.log(
        s,
        `Captain Marvel discards ${plural(milled.length, "card")} with ${plural(icons, "printed energy resource")}.`,
      );
      ports.queue(
        s,
        ...(icons >= 1
          ? [
              E("target", {
                group: "scheme",
                title: name(CAPTAIN_MARVEL_ALLY),
                action: E("thwart", { amount: CAROL_THREAT }),
              }),
            ]
          : []),
        ...(icons > 1
          ? [
              E("target", {
                group: "enemy",
                title: `${name(CAPTAIN_MARVEL_ALLY)} · confuse an enemy`,
                action: E("status", { status: "confused" }),
              }),
            ]
          : []),
      );
      return true;
    }
    case "jj:squirrels": {
      const q = inPlay(String(e.id));
      if (!q) return true;
      q.counters = Math.min(DOREEN_MAX, view.player.hand.length);
      ports.log(
        s,
        `Squirrel Girl gains ${plural(q.counters, "squirrel counter")}.`,
        "good",
      );
      return true;
    }
    case "jj:mattie": {
      const q = inPlay(String(e.id));
      if (!q) return true;
      q.counters = Math.min(MATTIE_MAX, (q.counters || 0) + 1);
      if (!ports.enemyTargets(s).length) return true;
      ports.queue(
        s,
        optional(
          name(SPIDER_WOMAN_ALLY),
          `Spider-Woman has ${plural(q.counters, "limb counter")}. Discard her to deal ${q.counters} damage to an enemy?`,
          [
            E("target", {
              group: "enemy",
              title: name(SPIDER_WOMAN_ALLY),
              action: E("damage", { amount: q.counters, source: q.id }),
            }),
            X("discard-attached", { id: q.id }),
          ],
          { actorId: playerId, image: SPIDER_WOMAN_ALLY },
        ),
      );
      return true;
    }
    case "jj:session-search": {
      // Choose a player to search their deck for a player side scheme.
      const seats = playerOrder(s).filter(
        (seat) => deckSchemes(s, seat.id).length,
      );
      if (seats.length === 1)
        ports.queue(
          s,
          X("session-pick", { targetId: seats[0].id, actorId: seats[0].id }),
        );
      else if (seats.length)
        ports.choose(
          s,
          name(STRATEGY_SESSION),
          "Choose a player to search their deck for a player side scheme.",
          seats.map((seat) =>
            O(seat.id, ports.heroName(s, seat.id), [
              X("session-pick", { targetId: seat.id, actorId: seat.id }),
            ]),
          ),
        );
      return true;
    }
    case "jj:session-pick": {
      const target = String(e.targetId);
      ports.revealHidden(s);
      const seen = new Set<string>();
      const schemes = deckSchemes(s, target).filter(
        (q) => !seen.has(q.code) && !!seen.add(q.code),
      );
      if (!schemes.length) {
        ports.shuffleDeck(s, target);
        return true;
      }
      ports.choose(
        s,
        name(STRATEGY_SESSION),
        "Add a player side scheme from your deck to your hand.",
        schemes.map((q) =>
          O(
            q.id,
            name(q),
            [X("session-take", { id: q.id, targetId: target })],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "jj:session-take": {
      const target = String(e.targetId);
      const v = seatView(s, target);
      const i = v.player.deck.findIndex((q) => q.id === e.id);
      if (i >= 0) {
        const q = v.player.deck.splice(i, 1)[0];
        v.player.hand.push(q);
        ports.log(
          s,
          `${ports.heroName(s, target)} adds ${name(q)} to their hand.`,
          "good",
        );
      }
      ports.shuffleDeck(s, target);
      return true;
    }
    case "jj:session-thwart": {
      const schemes = playerSchemes(s).filter((q) => (q.counters || 0) > 0);
      const thwart = (id: string) => [
        E("thwart", {
          target: id,
          amount: SESSION_THREAT,
          action: true,
          source: "hero",
        }),
      ];
      if (schemes.length === 1) ports.queue(s, ...thwart(schemes[0].id));
      else if (schemes.length)
        ports.choose(
          s,
          name(STRATEGY_SESSION),
          "Remove 3 threat from a player side scheme.",
          schemes.map((q) => O(q.id, name(q), thwart(q.id), q.code)),
        );
      return true;
    }
    case "jj:joys": {
      const label = (id: string) =>
        id.startsWith("hero:")
          ? ports.heroName(s, id.slice(5))
          : name(allAllies(s).find((x) => x.p.id === id)!.p);
      const choices = joysChoices(s, ports);
      if (!choices.length) return true;
      ports.choose(
        s,
        name(JOYS_OF_LIFE),
        "Exhaust one character to ready another.",
        choices.map((c) =>
          O(
            `${c.cost}>${c.ready}`,
            `Exhaust ${label(c.cost)} → ready ${label(c.ready)}`,
            [X("joys-commit", { cost: c.cost, ready: c.ready })],
          ),
        ),
      );
      return true;
    }
    case "jj:joys-commit": {
      const cost = String(e.cost);
      if (cost.startsWith("hero:")) {
        const seat = cost.slice(5);
        if (!alive(s, seat) || seatView(s, seat).player.exhausted) return true;
        seatView(s, seat).player.exhausted = true;
      } else {
        const a = allAllies(s).find((x) => x.p.id === cost)?.p;
        if (!a || a.exhausted) return true;
        a.exhausted = true;
      }
      ports.queue(s, E("ready", { target: String(e.ready) }));
      return true;
    }
    case "jj:mistake": {
      // Deal 3 damage; you may remove 1 evidence counter for 2 more damage
      // and overkill or piercing.
      const hit = (amount: number, extra: Record<string, unknown> = {}) =>
        E("target", {
          group: "enemy",
          title: name(BIG_MISTAKE),
          action: E("damage", {
            amount,
            attack: true,
            source: "hero",
            ...extra,
          }),
        });
      if (jessicaJonesEvidence(s, playerId) < 1) {
        ports.queue(s, hit(MISTAKE_DAMAGE));
        return true;
      }
      const spend = X("spend-evidence", { playerId, amount: 1 });
      const more = MISTAKE_DAMAGE + MISTAKE_BONUS;
      ports.choose(
        s,
        name(BIG_MISTAKE),
        "Remove an evidence counter for 2 additional damage?",
        [
          O(
            "overkill",
            `Remove 1 evidence counter · ${more} damage with overkill`,
            [spend, hit(more, { overkill: true })],
          ),
          O(
            "piercing",
            `Remove 1 evidence counter · ${more} damage with piercing`,
            [spend, hit(more, { piercing: true })],
          ),
          O("plain", `Deal ${MISTAKE_DAMAGE} damage`, [hit(MISTAKE_DAMAGE)]),
        ],
      );
      return true;
    }
    case "jj:snoop": {
      // Discard the top encounter card; reveal it if it is a minion or side
      // scheme.
      const { piece } = ports.discardTop(s);
      if (!piece) return true;
      const type = card(piece).type_code;
      ports.log(s, `Snooping Around discards ${name(piece)}.`);
      if (type === "minion" || type === "side_scheme")
        ports.reveal(s, piece, playerId);
      return true;
    }
    case "jj:draw":
      ports.draw(s, playerId, Number(e.amount || 0));
      return true;
    case "jj:run-to-ground": {
      const state = (s.jessicaJones ||= {});
      state.skipVillainPhase = true;
      state.villainImmune = true;
      ports.log(
        s,
        "Run Them to Ground: the next villain phase is skipped and the villain cannot take damage until the next villain phase begins.",
        "good",
      );
      for (const seat of playerOrder(s)) ports.dealEncounter(s, seat.id);
      return true;
    }
    case "jj:second-chance": {
      const cards = view.player.discard.filter(
        (q) => card(q).faction_code === "hero",
      );
      if (!cards.length) return true;
      view.player.discard = view.player.discard.filter(
        (q) => card(q).faction_code !== "hero",
      );
      view.player.deck.push(...cards);
      ports.shuffleDeck(s, playerId);
      ports.log(
        s,
        `Second Chance: ${plural(cards.length, "identity-specific card")} shuffled into the deck.`,
        "good",
      );
      return true;
    }
    case "jj:defend-city-discount":
      globalFlags(s).jjDefendCity = phaseKey(s);
      ports.log(
        s,
        "Defend Our City: Team-Up cards cost 1 less this phase.",
        "good",
      );
      return true;
    case "jj:defend-city": {
      ports.revealHidden(s);
      const seen = new Set<string>();
      const pool = [...view.player.deck, ...view.player.discard].filter(
        (q) => isTeamUp(q) && !seen.has(q.code) && !!seen.add(q.code),
      );
      if (!pool.length) {
        ports.shuffleDeck(s, playerId);
        return true;
      }
      ports.choose(
        s,
        name(DEFEND_OUR_CITY),
        "Add a Team-Up card to your hand.",
        pool.map((q) =>
          O(
            q.id,
            name(q),
            [X("defend-city-take", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "jj:defend-city-take": {
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          view.player.hand.push(zone.splice(i, 1)[0]);
          break;
        }
      }
      ports.shuffleDeck(s, playerId);
      return true;
    }
    case "jj:lay-low-heal":
      // Heal damage from each alter-ego equal to its REC.
      for (const seat of playerOrder(s).filter((x) => alterForm(s, x.id)))
        ports.queue(
          s,
          E("heal", {
            target: "hero",
            amount: ports.heroStat(s, seat.id, "recover"),
            actorId: seat.id,
          }),
        );
      return true;
    case "jj:mitigated": {
      // Each player may spend 1 resource; if any does not, discard it.
      const q = allInPlay(s).find((x) => x.id === e.id);
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!q || !remaining.length) return true;
      const [first, ...rest] = remaining;
      const next = X("mitigated", {
        id: q.id,
        remaining: rest,
        actorId: rest[0],
      });
      const discard = X("discard-attached", { id: q.id });
      if (!ports.canPay(s, 1, [])) {
        ports.log(
          s,
          `${ports.heroName(s, first)} cannot spend a resource: Mitigated Threat is discarded.`,
        );
        ports.queue(s, discard);
        return true;
      }
      ports.choose(
        s,
        name(MITIGATED_THREAT),
        `${ports.heroName(s, first)}: spend 1 resource of any type to keep Mitigated Threat?`,
        [
          O("spend", "Spend 1 resource", [
            X("mitigated-pay", { id: q.id, next, actorId: first }),
          ]),
          O("decline", "Do not spend (discard Mitigated Threat)", [discard]),
        ],
      );
      return true;
    }
    case "jj:mitigated-pay":
      ports.pay(
        s,
        1,
        [],
        (e.next as Effect).actorId ? [e.next as Effect] : [],
        name(MITIGATED_THREAT),
        false,
      );
      return true;
  }
  return false;
}
