/**
 * The Galaxy's Most Wanted campaign (rulebook pp. 4–5 and 8–18): The
 * Market's twenty-eight campaign cards (16150–16177), the challenge side
 * schemes (16178–16182), the Badoon Headhunter set (16183–16187), the
 * per-game campaign setup each scenario's instructions call for and the
 * facts its victory instructions record in the campaign log.
 *
 * - Market cards are bought with units between scenarios and join the
 *   buyer's deck for the rest of the campaign, outside its deck size. Grand
 *   Strategy, Power Unleashed, Tried and True and Triple Threat remove
 *   themselves from the game (that game only: the campaign log keeps them).
 * - Milano Mod upgrades improve while their controller controls the Milano
 *   (the Ship Command support the first player controls).
 * - In Defiance, Close Call and Onrush are Hero Interrupts: any player in
 *   hero form may play one in its window.
 * - Challenge side schemes: the A side in Standard mode and the B side in
 *   Expert mode. Kree Supremacy is optional for Ronan.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { consumeStatus, consumeTough } from "./keywords.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type { JessicaJonesPorts } from "./jessica-jones.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const BRAINSTORM = "16150";
export const BY_ANY_MEANS = "16151";
export const CONTINGENCY_PLAN = "16152";
export const IN_DEFIANCE = "16153";
export const CALCULATE_THE_ODDS = "16154";
export const CREATIVE_SOLUTION = "16155";
export const GRAPPLE = "16156";
export const WING_IT = "16157";
export const CLOSE_CALL = "16158";
export const DEFY_DANGER = "16159";
export const IN_HARMS_WAY = "16160";
export const TAKE_THE_FIGHT_TO_THEM = "16161";
export const ARMOR_PLATING = "16162";
export const HEAVY_CANNON = "16163";
export const HYPER_THRUSTERS = "16164";
export const REACTOR_CORE = "16165";
export const ARDENT_RESOLVE = "16166";
export const ONRUSH = "16167";
export const SAFEGUARD = "16168";
export const SURE_GAMBLE = "16169";
export const CARGO_HOLD = "16170";
export const MOUNTED_LASER = "16171";
export const NAVIGATION_COLUMN = "16172";
export const TARGETING_SCREEN = "16173";
export const GRAND_STRATEGY = "16174";
export const POWER_UNLEASHED = "16175";
export const TRIED_AND_TRUE = "16176";
export const TRIPLE_THREAT = "16177";
/** The Market (Campaign – The Market), in printed order. */
export const GMW_MARKET_CARDS = [
  BRAINSTORM,
  BY_ANY_MEANS,
  CONTINGENCY_PLAN,
  IN_DEFIANCE,
  CALCULATE_THE_ODDS,
  CREATIVE_SOLUTION,
  GRAPPLE,
  WING_IT,
  CLOSE_CALL,
  DEFY_DANGER,
  IN_HARMS_WAY,
  TAKE_THE_FIGHT_TO_THEM,
  ARMOR_PLATING,
  HEAVY_CANNON,
  HYPER_THRUSTERS,
  REACTOR_CORE,
  ARDENT_RESOLVE,
  ONRUSH,
  SAFEGUARD,
  SURE_GAMBLE,
  CARGO_HOLD,
  MOUNTED_LASER,
  NAVIGATION_COLUMN,
  TARGETING_SCREEN,
  GRAND_STRATEGY,
  POWER_UNLEASHED,
  TRIED_AND_TRUE,
  TRIPLE_THREAT,
] as const;
/** Market events that remove themselves from the game. */
const SELF_REMOVING: readonly string[] = [
  GRAND_STRATEGY,
  POWER_UNLEASHED,
  TRIED_AND_TRUE,
  TRIPLE_THREAT,
];
/** The Market's Hero Interrupts, played only in their windows. */
export const GMW_MARKET_INTERRUPTS = [IN_DEFIANCE, CLOSE_CALL, ONRUSH] as const;
/** Each scenario's challenge side scheme: Standard (A) and Expert (B). */
export const GMW_CHALLENGES = [
  ["16178a", "16178b"],
  ["16179a", "16179b"],
  ["16180a", "16180b"],
  ["16181a", "16181b"],
  ["16182a", "16182b"],
] as const;
export const GMW_CHALLENGE_CODES = GMW_CHALLENGES.flat();
export const BADOON_HEADHUNTER = "16183";
export const ON_THE_HUNT = "16184";
export const DEAD_TO_RIGHTS = "16185";
export const HEADHUNTERS_HENCHMAN = "16186";
export const FUGITIVE_RECOVERY = "16187";
/** The Badoon Headhunter set: Badoon Headhunter, then the card added for
 * each further mark in "Headhunter Defeated?". */
export const GMW_HEADHUNTER_SET = [
  BADOON_HEADHUNTER,
  ON_THE_HUNT,
  DEAD_TO_RIGHTS,
  HEADHUNTERS_HENCHMAN,
  FUGITIVE_RECOVERY,
] as const;
export const GMW_CAMPAIGN_ENCOUNTER_CODES = [
  ...GMW_CHALLENGE_CODES,
  ...GMW_HEADHUNTER_SET,
] as const;
export const GMW_CAMPAIGN_SCRIPT_CODES = [
  ...GMW_MARKET_CARDS,
  ...GMW_CAMPAIGN_ENCOUNTER_CODES,
] as const;
/** The Galactic Artifacts side schemes (Victory 0), as Escape the Museum's
 * victory records them. */
export const HUJAHDARIAN_MONARCH_EGG = "16127";
export const MAGICAL_TEAPOT = "16128";
export const PHILOSOPHERS_STONE = "16129";
export const CRYSTAL_BALL = "16130";
export const GMW_GALACTIC_ARTIFACTS = [
  HUJAHDARIAN_MONARCH_EGG,
  MAGICAL_TEAPOT,
  PHILOSOPHERS_STONE,
  CRYSTAL_BALL,
] as const;
export const MILANO = "16142";
export const NEBULAS_SHIP = "16093";
export const POWER_STONE = "16149";
export const PINCER_MANEUVER = "16112";
export const YOU_STAND_ACCUSED = "16116";
/** Pincer Maneuver's extra threat is 3 minus the recorded evasion counters. */
const PINCER_BASE = 3;
const SURE_GAMBLE_REDUCTION = 3;

/** A Market card's Unit Cost, from its printed text. */
export function gmwUnitCost(code: string): number {
  const found = /Unit Cost (\d+)/.exec(card(code)?.text || "");
  return found ? Number(found[1]) : 0;
}
/** A card's printed victory value, if it has one. */
export function gmwVictoryValue(code: string): number | undefined {
  const found = /Victory (-?\d+)/.exec(
    (card(code)?.text || "").replace(/<[^>]+>/g, ""),
  );
  return found ? Number(found[1]) : undefined;
}

/** One player's campaign cards and state for this game. */
export interface GmwCampaignSeat {
  /** The Market cards recorded for this player, added to their deck. */
  cards: string[];
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Escape the Museum: this player's cards recorded in The Collection,
   * removed from the game. */
  collection?: string[];
  /** Expert campaign: this player spent 1 unit to heal to full. */
  healed?: boolean;
}
/** The campaign setup of one scenario, built from the campaign log. */
export interface GmwCampaignSetup {
  campaign: "gmw";
  /** The expert campaign (persistent damage and its setup steps). */
  expert: boolean;
  /** The scenario's position in the campaign (0–4). */
  stage: number;
  /** By seat, in team order. */
  seats: GmwCampaignSeat[];
  /** The marks in "Headhunter Defeated?". */
  marks: number;
  /** Nebula: the Galactic Artifacts side schemes recorded after Escape the
   * Museum, shuffled into the encounter deck. */
  artifacts: string[];
  /** Ronan: the seat recorded under "Power Stone Control". */
  powerStone?: number;
  /** Ronan: the recorded evasion counters. */
  evasion?: number;
  /** Ronan: reveal the optional Kree Supremacy challenge. */
  kreeSupremacy?: boolean;
}
export interface GmwCampaignState {
  expert: boolean;
  /** This game's campaign setup, as built from the campaign log. */
  setup?: GmwCampaignSetup;
  /** Sure Gamble: the next card played this phase costs less. */
  gamble?: { phase: string; amount: number };
  /** Take the Fight to Them: the encounter cards being looked at. */
  looking?: Piece[];
}
/** The facts the scenario's victory instructions record. */
export interface GmwCampaignOutcome {
  /** Victory values of the encounter cards in the victory display. */
  victory: number;
  /** Whether any minion is in play. */
  minions: boolean;
  /** The main scheme's stage. */
  stage: string;
  /** Threat on the main scheme. */
  mainThreat: number;
  /** Infiltrate the Museum: every card in The Collection. */
  collectionSize: number;
  /** Infiltrate the Museum: the player cards in The Collection. */
  collection: { code: string; seat: number }[];
  /** Escape the Museum: Galactic Artifacts side schemes in the victory
   * display. */
  artifacts: string[];
  /** Badoon Headhunter is in the victory display. */
  headhunter: boolean;
  /** Nebula: evasion counters on Nebula's Ship. */
  evasion: number;
  /** Nebula: the seat whose identity has the Power Stone attached. */
  powerStone?: number;
  /** By seat. */
  remainingHP: number[];
  defeated: boolean[];
}
export interface GmwCampaignPorts extends JessicaJonesPorts {
  /** The event cards this player could play now. */
  eventSources(s: GameState, playerId: string): Piece[];
  /** This player can pay this card's current cost. */
  affordable(s: GameState, playerId: string, p: Piece): boolean;
  /** This card's current cost for this player. */
  costFor(s: GameState, playerId: string, p: Piece): number;
  /** Remove a card that is resolving from the game. */
  removeResolving(s: GameState, id: string): void;
  numericBoostIcons(s: GameState, id: string): number;
  hasBoostAbility(s: GameState, id: string): boolean;
  cancelBoostIcons(s: GameState, id: string): number;
  cancelBoostAbility(s: GameState, id: string): void;
  /** Discard a card from the active player's hand. */
  discardHandCard(s: GameState, id: string): void;
  handSize(s: GameState, playerId: string): number;
  /** Ready this character ("hero:<id>" or a piece) if anything allows it. */
  canReady(s: GameState, target: string): boolean;
  /** A random number in [0, 1) from the game's seed. */
  random(s: GameState): number;
}

const G = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `gmwc:${name}`,
  ...fields,
});
const E = (type: string, fields: Record<string, unknown> = {}): Effect => ({
  type,
  ...fields,
});
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (code: string) => card(code)?.name || code;
const includes = (list: readonly string[], code: string) => list.includes(code);
const isMarket = (code: string) => includes(GMW_MARKET_CARDS, code);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const heroForm = (s: GameState, playerId: string) =>
  alive(s, playerId) && seatView(s, playerId).player.form === "hero";
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  playerId: string,
): Effect => ({ type: "optional", title, text, effects, actorId: playerId });
/** The Milano, if it is in play with its text. */
function milano(s: GameState): Piece | undefined {
  return allInPlay(s).find((p) => p.code === MILANO && live(s, p));
}
/** "If you control the Milano." */
export function gmwControlsMilano(s: GameState, playerId: string): boolean {
  const ship = milano(s);
  return !!ship && controller(s, ship.id)?.id === playerId;
}
function nebulasShip(s: GameState): Piece | undefined {
  return (s.environments || []).find((p) => p.code === NEBULAS_SHIP);
}
/** The character label for a target: identities and pieces. */
function characterName(
  s: GameState,
  target: string,
  ports: Pick<GmwCampaignPorts, "heroName">,
): string {
  if (target === "hero") return ports.heroName(s, s.activePlayerId);
  if (target.startsWith("hero:")) return ports.heroName(s, target.slice(5));
  const p = [
    ...allInPlay(s),
    ...s.minions,
    ...(s.villain ? [s.villain] : []),
  ].find((q) => q.id === target);
  return p ? name(p.code) : target;
}
/** Friendly characters: each identity and each ally. */
function friendlyCharacters(s: GameState): { id: string; code?: string }[] {
  return [
    ...playerOrder(s)
      .filter((seat) => !seat.eliminated)
      .map((seat) => ({ id: `hero:${seat.id}` })),
    ...allInPlay(s)
      .filter((p) => card(p.code)?.type_code === "ally")
      .map((p) => ({ id: p.id, code: p.code })),
  ];
}
/** A character's state object: an identity's player or a piece. */
function characterState(
  s: GameState,
  target: string,
):
  | { tough: boolean; stunned: boolean; confused: boolean; exhausted?: boolean }
  | undefined {
  if (target === "hero") return s.player;
  if (target.startsWith("hero:")) {
    const id = target.slice(5);
    return alive(s, id) ? seatView(s, id).player : undefined;
  }
  if (s.villain?.id === target) return s.villain;
  return [...s.minions, ...allInPlay(s)].find((p) => p.id === target);
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built, before its deck is shuffled: the
 * player's Market cards join the deck, the cards recorded in The Collection
 * are removed from the game (Escape the Museum) and, in an expert campaign,
 * the identity starts at its recorded hit points. */
export function gmwCampaignSeatSetup(
  s: GameState,
  setup: GmwCampaignSetup | undefined,
  seatIndex: number,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (setup?.campaign !== "gmw") return;
  s.gmwCampaign ||= { expert: setup.expert, setup: structuredClone(setup) };
  const seat = setup.seats[seatIndex];
  if (!seat) return;
  for (const code of seat.cards) {
    const p = makePiece(s, code);
    p.ownerId = s.activePlayerId;
    s.player.deck.push(p);
  }
  for (const code of seat.collection || []) {
    const i = s.player.deck.findIndex((p) => p.code === code);
    if (i >= 0) s.removed.push(...s.player.deck.splice(i, 1));
  }
  if (seat.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** The challenge side scheme this scenario reveals, if any. */
export function gmwChallengeFor(
  setup: GmwCampaignSetup,
  expertMode: boolean,
): string | undefined {
  const pair = GMW_CHALLENGES[setup.stage];
  if (!pair || (setup.stage === 4 && !setup.kreeSupremacy)) return undefined;
  return pair[expertMode ? 1 : 0];
}
/** The Badoon Headhunter cards shuffled in for this many marks. The first
 * scenario adds only Badoon Headhunter. */
export function gmwHeadhunterCards(marks: number): string[] {
  return GMW_HEADHUNTER_SET.slice(0, 1 + Math.max(0, Math.min(4, marks)));
}

/** Setup, after the scenario's own setup: the challenge side scheme is
 * revealed, the Badoon Headhunter cards are shuffled into the encounter
 * deck and each scenario's campaign instructions follow. Steps that need a
 * player's choice wait for the opening hands (gmwCampaignSetupEffects). */
export function gmwCampaignEncounterSetup(
  s: GameState,
  setup: GmwCampaignSetup | undefined,
  makePiece: (s: GameState, code: string) => Piece,
  ports: Pick<
    GmwCampaignPorts,
    | "log"
    | "shuffleEncounter"
    | "dealEncounter"
    | "giveBoost"
    | "attach"
    | "discardTop"
    | "revealHidden"
  > & {
    setupSideScheme(s: GameState, p: Piece): void;
    giveTough(s: GameState, p: Piece): void;
  },
): void {
  if (setup?.campaign !== "gmw") return;
  const challenge = gmwChallengeFor(setup, s.difficulty === "expert");
  if (challenge) {
    const p = makePiece(s, challenge);
    ports.setupSideScheme(s, p);
    ports.log(s, `Campaign: ${name(challenge)} is revealed.`, "bad");
  }
  const added = [
    ...gmwHeadhunterCards(setup.stage === 0 ? 0 : setup.marks),
    ...(setup.stage === 3 ? setup.artifacts : []),
  ];
  for (const code of added) s.encounter.deck.push(makePiece(s, code));
  ports.shuffleEncounter(s);
  ports.log(
    s,
    `Campaign: ${added.map(name).join(", ")} ${added.length === 1 ? "is" : "are"} shuffled into the encounter deck.`,
    "bad",
  );
  if (setup.stage === 3) nebulaSetup(s, setup, ports);
  if (setup.stage === 4) ronanSetup(s, setup, makePiece, ports);
}

/** Nebula: each recorded Galactic Artifact's setup effect, then (expert
 * campaign) a Technique attachment for Nebula. */
function nebulaSetup(
  s: GameState,
  setup: GmwCampaignSetup,
  ports: Parameters<typeof gmwCampaignEncounterSetup>[3],
) {
  for (const code of setup.artifacts) {
    switch (code) {
      case HUJAHDARIAN_MONARCH_EGG: {
        const ship = nebulasShip(s);
        if (ship) ship.counters = (ship.counters || 0) + 1;
        ports.log(s, "Campaign: 1 evasion counter on Nebula's Ship.", "bad");
        break;
      }
      case MAGICAL_TEAPOT:
        ports.dealEncounter(s, s.firstPlayerId);
        ports.log(
          s,
          "Campaign: the first player is dealt a facedown encounter card.",
          "bad",
        );
        break;
      case PHILOSOPHERS_STONE:
        ports.giveBoost(s, s.villain.id, "next");
        ports.log(s, "Campaign: Nebula gets a facedown boost card.", "bad");
        break;
      case CRYSTAL_BALL:
        ports.giveTough(s, s.villain);
        ports.log(s, "Campaign: Nebula gets a tough status card.", "bad");
        break;
    }
  }
  if (!setup.expert) return;
  ports.revealHidden(s);
  for (let i = s.encounter.deck.length; i > 0; i--) {
    const { piece, emptied } = ports.discardTop(s);
    if (
      piece &&
      card(piece.code)?.type_code === "attachment" &&
      (card(piece.code)?.traits || "").includes("Technique.")
    ) {
      ports.attach(s, piece, s.villain.id);
      ports.log(
        s,
        `Campaign: ${name(piece.code)} is attached to Nebula.`,
        "bad",
      );
      return;
    }
    if (emptied) return;
  }
}

/** Ronan: "You Stand Accused!" for the Power Stone's controller, Pincer
 * Maneuver with 3 minus the recorded evasion counters as extra threat and
 * (expert campaign) 1 more threat on the main scheme. */
function ronanSetup(
  s: GameState,
  setup: GmwCampaignSetup,
  makePiece: (s: GameState, code: string) => Piece,
  ports: Parameters<typeof gmwCampaignEncounterSetup>[3],
) {
  const take = (code: string) => {
    for (const pile of [s.encounter.deck, s.encounter.discard]) {
      const i = pile.findIndex((p) => p.code === code);
      if (i >= 0) return pile.splice(i, 1)[0];
    }
    return undefined;
  };
  const holder =
    setup.powerStone !== undefined ? s.players[setup.powerStone] : undefined;
  if (holder && !holder.eliminated) {
    const accused = take(YOU_STAND_ACCUSED);
    if (accused) {
      accused.dealtTo = holder.id;
      s.encounter.dealt.push(accused);
      ports.log(
        s,
        `Campaign: ${name(YOU_STAND_ACCUSED)} is dealt to the Power Stone's controller.`,
        "bad",
      );
    }
  }
  const pincer = take(PINCER_MANEUVER) || makePiece(s, PINCER_MANEUVER);
  ports.setupSideScheme(s, pincer);
  const extra = Math.max(0, PINCER_BASE - (setup.evasion || 0));
  pincer.counters += extra;
  ports.log(
    s,
    `Campaign: ${name(PINCER_MANEUVER)} is revealed with ${extra} additional threat.`,
    "bad",
  );
  if (setup.expert) {
    s.scheme.threat += 1;
    ports.log(s, "Campaign: 1 additional threat on the main scheme.", "bad");
  }
}

/** Setup steps after the opening hands, in player order: Brotherhood of
 * Badoon's minions, Infiltrate the Museum's card from each hand and Escape
 * the Museum's attachments (expert campaign). */
export function gmwCampaignSetupEffects(s: GameState): Effect[] {
  const setup = s.gmwCampaign?.setup;
  if (!setup?.expert) return [];
  const seats = playerOrder(s).filter((seat) => !seat.eliminated);
  switch (setup.stage) {
    case 0:
      return seats.map((seat) => E("findMinion", { actorId: seat.id }));
    case 1:
      return seats.map((seat) =>
        G("collect-hand", { playerId: seat.id, actorId: seat.id }),
      );
    case 2:
      return seats.map((seat) =>
        E("findEncounter", { typeCode: "attachment", actorId: seat.id }),
      );
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// The Market: events
// ---------------------------------------------------------------------------

/** A Market event's effects. Its interrupts resolve only in their windows. */
export function gmwCampaignEvent(s: GameState, p: Piece): Effect[] | null {
  if (!isMarket(p.code) || card(p.code)?.type_code !== "event") return null;
  const playerId = s.activePlayerId;
  const title = name(p.code);
  const draw = (amount = 1) => E("draw", { amount, actorId: playerId });
  const effects = ((): Effect[] => {
    switch (p.code) {
      case BRAINSTORM:
        return [G("brainstorm", { playerId, actorId: playerId })];
      case BY_ANY_MEANS:
        return [
          E("threat", { target: "main", amount: 2 }),
          G("villain-attack", { amount: 3, playerId, actorId: playerId }),
          draw(),
        ];
      case CONTINGENCY_PLAN:
        return [G("contingency", { playerId, actorId: playerId }), draw()];
      case CALCULATE_THE_ODDS:
        return [draw(), G("odds", { playerId, actorId: playerId })];
      case CREATIVE_SOLUTION:
        return [draw(), G("creative", { playerId, actorId: playerId })];
      case GRAPPLE:
      case WING_IT: {
        const status = p.code === GRAPPLE ? "stunned" : "confused";
        return [
          E("target", {
            group: "enemy",
            title,
            action: G("hit", { amount: 1, status, source: p.id }),
          }),
          E("status", { target: "hero", status }),
          draw(),
        ];
      }
      case DEFY_DANGER:
        return [
          E("target", {
            group: "enemy",
            title,
            action: E("damage", { amount: 5, attack: true, source: "hero" }),
          }),
          G("defy", { playerId, actorId: playerId, source: p.id }),
        ];
      case IN_HARMS_WAY:
        return [
          E("damage", {
            target: "hero",
            amount: 2,
            source: p.id,
            actorId: playerId,
          }),
          E("target", {
            group: "scheme",
            title,
            action: E("thwart", { amount: 5, action: true, source: "hero" }),
          }),
        ];
      case TAKE_THE_FIGHT_TO_THEM:
        return [G("look", { playerId, actorId: playerId })];
      case ARDENT_RESOLVE:
        return [
          G("ready", { playerId, actorId: playerId, left: 1, title }),
          draw(),
        ];
      case SAFEGUARD:
        return [
          G("safeguard", { playerId, actorId: playerId, chosen: [] }),
          draw(),
        ];
      case SURE_GAMBLE:
        return [G("gamble", { playerId })];
      case GRAND_STRATEGY:
        return [G("grand", { playerId, actorId: playerId })];
      case POWER_UNLEASHED:
        return [
          ...(s.villain
            ? [E("damage", { target: s.villain.id, amount: 5, source: p.id })]
            : []),
          E("thwart", { target: "main", amount: 5, source: p.id }),
        ];
      case TRIED_AND_TRUE:
        return [G("tried", { playerId, actorId: playerId })];
      case TRIPLE_THREAT:
        return [
          G("ready", {
            playerId,
            actorId: playerId,
            left: 3,
            any: true,
            title,
          }),
        ];
      default:
        // In Defiance, Close Call and Onrush resolve in their windows.
        return [];
    }
  })();
  return SELF_REMOVING.includes(p.code)
    ? [...effects, G("remove-self", { id: p.id, actorId: playerId })]
    : effects;
}

// ---------------------------------------------------------------------------
// The Market: Milano Mod upgrades
// ---------------------------------------------------------------------------

const MOD_TEXT: Record<string, (milano: boolean) => string> = {
  [HEAVY_CANNON]: (m) =>
    `deal 1 damage to each enemy${m ? " and 1 more to the villain" : ""}`,
  [HYPER_THRUSTERS]: (m) =>
    `remove 1 threat from each scheme${m ? " and 1 more from the main scheme" : ""}`,
  [REACTOR_CORE]: (m) =>
    `discard the top ${m ? "card" : "2 cards"} of your deck: your next event this turn costs 1 less`,
  [CARGO_HOLD]: (m) =>
    `heal 1 damage from a friendly character${m ? ", then 1 from your identity" : ""}`,
  [MOUNTED_LASER]: (m) => `deal ${m ? 3 : 2} damage to an enemy`,
  [NAVIGATION_COLUMN]: (m) =>
    `${m ? "discard the top card of your deck" : "discard a card from your hand"}: draw 1 card`,
  [TARGETING_SCREEN]: (m) => `remove ${m ? 3 : 2} threat from a scheme`,
};

/** The Hero Actions of the Milano Mod upgrades (Armor Plating's ability is
 * an interrupt in the damage windows). */
export function gmwCampaignAbilityOptions(s: GameState, id: string): Option[] {
  const playerId = s.activePlayerId;
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p) || s.phase !== "player") return [];
  const text = MOD_TEXT[p.code];
  if (!text || p.exhausted || s.player.form !== "hero") return [];
  const ship = gmwControlsMilano(s, playerId);
  if (p.code === NAVIGATION_COLUMN && !ship && !s.player.hand.length) return [];
  return [
    O(
      "gmw-mod",
      `${name(p.code)} · exhaust: ${text(ship)}`,
      [G("mod", { id, playerId, actorId: playerId })],
      p.code,
    ),
  ];
}

// ---------------------------------------------------------------------------
// Interrupt windows
// ---------------------------------------------------------------------------

/** Play a Market interrupt from a player's hand: pay its cost, resolve
 * `effects` as the event's, then continue the window. */
function playInterrupt(
  playerId: string,
  p: Piece,
  cost: number,
  effects: Effect[],
  continuation: Effect[],
): Effect {
  return E("payRequest", {
    actorId: playerId,
    title: name(p.code),
    cost,
    piece: p,
    after: [
      E("resolveHandEvent", {
        id: p.id,
        actorId: playerId,
        after: effects,
        continuation,
      }),
    ],
  });
}
/** A Market interrupt this player can play now from hand. */
function interruptIn(
  s: GameState,
  playerId: string,
  code: string,
  ports: Pick<GmwCampaignPorts, "eventSources" | "affordable">,
): Piece | undefined {
  if (!heroForm(s, playerId)) return undefined;
  const view = seatView(s, playerId);
  if (deadpoolTriggeredBlocked(view)) return undefined;
  return ports
    .eventSources(s, playerId)
    .find((p) => p.code === code && ports.affordable(s, playerId, p));
}

/** An identity would take damage. `packet` is the damage packet outside an
 * enemy attack's damage window (undefined inside it): In Defiance for an
 * attack's damage and Armor Plating for any damage. */
export function gmwCampaignDamageOptions(
  s: GameState,
  packet: Effect | undefined,
  amount: number,
  after: Effect[],
  attack: boolean,
  ports: GmwCampaignPorts,
): Option[] {
  if (amount <= 0) return [];
  const damaged = s.activePlayerId;
  const resume = after.map((e) => ({ ...e, actorId: e.actorId || damaged }));
  const prevent = (n: number) =>
    E("ms:prevent-damage", { ...(packet ? { packet } : {}), amount: n });
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    if (!alive(s, seat.id)) continue;
    const label = seat.id === damaged ? "" : ` · ${ports.heroName(s, seat.id)}`;
    const defiance = attack
      ? interruptIn(s, seat.id, IN_DEFIANCE, ports)
      : undefined;
    if (defiance)
      out.push(
        O(
          `${seat.id}:gmw-defiance`,
          `Play In Defiance${label} · prevent ${Math.min(2, amount)} damage and draw 1 card`,
          [
            playInterrupt(
              seat.id,
              defiance,
              ports.costFor(s, seat.id, defiance),
              [prevent(2), E("draw", { amount: 1, actorId: seat.id })],
              resume,
            ),
          ],
          IN_DEFIANCE,
        ),
      );
    if (!heroForm(s, seat.id) || deadpoolTriggeredBlocked(seatView(s, seat.id)))
      continue;
    const plating = seatView(s, seat.id).player.inPlay.find(
      (p) => p.code === ARMOR_PLATING && !p.exhausted && live(s, p),
    );
    if (plating) {
      const n = gmwControlsMilano(s, seat.id) ? 2 : 1;
      out.push(
        O(
          `${seat.id}:gmw-plating`,
          `Armor Plating${label} · exhaust: prevent ${Math.min(n, amount)} damage`,
          [
            E("exhaust", { id: plating.id, actorId: seat.id }),
            prevent(n),
            ...resume,
          ],
          ARMOR_PLATING,
        ),
      );
    }
  }
  return out;
}

/** A boost card was turned faceup: Close Call cancels its "Boost" ability
 * and its boost icons, then it is discarded. */
export function gmwCampaignBoostOptions(
  s: GameState,
  boost: Piece,
  after: Effect[],
  ports: GmwCampaignPorts,
): Option[] {
  if (
    ports.numericBoostIcons(s, boost.id) <= 0 &&
    !ports.hasBoostAbility(s, boost.id)
  )
    return [];
  const original = s.activePlayerId;
  const resume = after.map((e) => ({ ...e, actorId: original }));
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    const p = interruptIn(s, seat.id, CLOSE_CALL, ports);
    if (!p) continue;
    out.push(
      O(
        `${seat.id}:gmw-close-call`,
        `Play Close Call${s.playerCount > 1 ? ` · ${ports.heroName(s, seat.id)}` : ""} · cancel this boost card and draw 1 card`,
        [
          playInterrupt(
            seat.id,
            p,
            ports.costFor(s, seat.id, p),
            [
              G("close-call", { boostId: boost.id }),
              E("draw", { amount: 1, actorId: seat.id }),
            ],
            resume,
          ),
        ],
        CLOSE_CALL,
      ),
    );
  }
  return out;
}

/** A card was revealed from the encounter deck: Onrush cancels its effects
 * and discards it. */
export function gmwCampaignRevealOptions(
  s: GameState,
  p: Piece,
  revealing: string,
  fromEncounterDeck: boolean,
  ports: GmwCampaignPorts,
): Option[] {
  if (!fromEncounterDeck) return [];
  const out: Option[] = [];
  for (const seat of playerOrder(s)) {
    const onrush = interruptIn(s, seat.id, ONRUSH, ports);
    if (!onrush) continue;
    out.push(
      O(
        `${seat.id}:gmw-onrush`,
        `Play Onrush${s.playerCount > 1 ? ` · ${ports.heroName(s, seat.id)}` : ""} · cancel ${name(p.code)} and discard it`,
        [
          playInterrupt(
            seat.id,
            onrush,
            ports.costFor(s, seat.id, onrush),
            [E("cancelEncounter", { actorId: revealing, piece: p })],
            [],
          ),
        ],
        ONRUSH,
      ),
    );
  }
  return out;
}

// ---------------------------------------------------------------------------
// Costs, plays and turns
// ---------------------------------------------------------------------------

/** Sure Gamble (the next card played this phase) and Reactor Core (the next
 * event this player plays this turn): the cost reduction. */
export function gmwCampaignCostReduction(s: GameState, c: Card): number {
  const gamble = s.gmwCampaign?.gamble;
  return (
    (gamble && gamble.phase === phaseKey(s) ? gamble.amount : 0) +
    (c.type_code === "event" ? Number(s.flags.gmwReactorCore || 0) : 0)
  );
}
/** A card was played: the reductions it used are spent. */
export function gmwCampaignCardPlayed(s: GameState, c: Card): void {
  if (s.gmwCampaign?.gamble) delete s.gmwCampaign.gamble;
  if (c.type_code === "event") delete s.flags.gmwReactorCore;
}
/** The end of any player's turn: Reactor Core's reduction expires. */
export function gmwCampaignTurnEnded(s: GameState): void {
  for (const seat of playerOrder(s))
    delete seatView(s, seat).flags.gmwReactorCore;
}
/** Interrupts are played in their windows only. */
export function gmwCampaignPlayRestriction(p: Piece): string | null {
  return includes(GMW_MARKET_INTERRUPTS, p.code)
    ? "Available automatically during its interrupt window."
    : null;
}

// ---------------------------------------------------------------------------
// Challenge side schemes and the Badoon Headhunter set
// ---------------------------------------------------------------------------

/** Victory 1 challenge side schemes go to the victory display. */
export function gmwCampaignVictoryScheme(p: Piece): boolean {
  return includes(GMW_CHALLENGE_CODES, p.code);
}
/** Badoon Headhunter (Victory 2) goes to the victory display. */
export function gmwCampaignVictoryMinion(p: Piece): boolean {
  return p.code === BADOON_HEADHUNTER;
}

/** When Revealed abilities of the campaign's encounter cards. Challenge
 * side schemes, Badoon Headhunter, Headhunter's Henchman and Fugitive
 * Recovery have none beyond their keywords. */
export function gmwCampaignReveal(s: GameState, p: Piece): Effect[] | null {
  if (!includes(GMW_CAMPAIGN_ENCOUNTER_CODES, p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  switch (p.code) {
    case ON_THE_HUNT:
      return [G("hunt", { playerId, actorId: playerId, source: p.id })];
    case DEAD_TO_RIGHTS:
      return [G("rights", { playerId, actorId: playerId })];
    default:
      return [];
  }
}
/** Boost abilities: Badoon Headhunter enters play engaged with the player;
 * On the Hunt and Dead to Rights give the villain another boost card. */
export function gmwCampaignBoost(s: GameState, p: Piece): Effect[] | null {
  if (!includes(GMW_CAMPAIGN_ENCOUNTER_CODES, p.code)) return null;
  switch (p.code) {
    case BADOON_HEADHUNTER:
      return [
        G("headhunter", {
          id: p.id,
          playerId: s.attack?.targetPlayerId || s.activePlayerId,
        }),
      ];
    case ON_THE_HUNT:
    case DEAD_TO_RIGHTS:
      return [G("extra-boost")];
    default:
      return [];
  }
}

/** When Defeated abilities of the challenge side schemes. */
export function gmwCampaignSideSchemeDefeated(
  s: GameState,
  p: Piece,
): Effect[] {
  if (!includes(GMW_CHALLENGE_CODES, p.code) || isTextBlank(s, p)) return [];
  const seats = playerOrder(s).filter((seat) => !seat.eliminated);
  switch (p.code) {
    case "16178a":
      return seats.map((seat) =>
        optional(
          name(p.code),
          "Draw 1 card?",
          [E("draw", { amount: 1, actorId: seat.id })],
          seat.id,
        ),
      );
    case "16178b":
      return seats.map((seat) =>
        G("discard-choice", { playerId: seat.id, actorId: seat.id }),
      );
    case "16179a":
      return seats.map((seat) =>
        E("collector:top", { playerId: seat.id, actorId: seat.id }),
      );
    case "16179b":
      return seats.map((seat) =>
        G("collect-random", { playerId: seat.id, actorId: seat.id }),
      );
    case "16180a":
    case "16180b":
      return seats.map((seat) =>
        E("damage", {
          target: "hero",
          amount: p.code === "16180a" ? 1 : 2,
          source: p.id,
          actorId: seat.id,
        }),
      );
    case "16181a":
    case "16181b":
      return [G("evasion", { amount: p.code === "16181a" ? 2 : 3 })];
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// Victory facts
// ---------------------------------------------------------------------------

/** The facts the campaign's victory instructions record, read from the
 * finished game. */
export function gmwCampaignOutcome(s: GameState): GmwCampaignOutcome {
  const display = s.victoryDisplay || [];
  const victory = display
    .filter((p) => card(p.code)?.faction_code === "encounter")
    .reduce((sum, p) => sum + (gmwVictoryValue(p.code) || 0), 0);
  const seatOf = (playerId: string | undefined) =>
    s.players.findIndex((seat) => seat.id === playerId);
  const collection = s.collector?.collection || [];
  const stone = s.attachments.find(
    (p) => p.code === POWER_STONE && p.attachedTo?.startsWith("hero:"),
  );
  const holder = stone ? seatOf(stone.attachedTo!.slice(5)) : -1;
  return {
    victory: Math.max(0, victory),
    minions: s.minions.some((m) => !m.thunderboltBackup),
    stage: String(card(s.scheme.code)?.stage || ""),
    mainThreat: s.scheme.threat,
    collectionSize: collection.length,
    collection: collection
      .filter((p) => card(p.code)?.faction_code !== "encounter")
      .map((p) => ({ code: p.code, seat: seatOf(p.ownerId) }))
      .filter((p) => p.seat >= 0),
    artifacts: display
      .map((p) => p.code)
      .filter((code) => includes(GMW_GALACTIC_ARTIFACTS, code)),
    headhunter: display.some((p) => p.code === BADOON_HEADHUNTER),
    evasion: nebulasShip(s)?.counters || 0,
    ...(holder >= 0 ? { powerStone: holder } : {}),
    remainingHP: s.players.map((seat) => seatView(s, seat).player.hp),
    defeated: s.players.map((seat) => !!seat.eliminated),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

const CARD_TYPES = [
  "ally",
  "event",
  "resource",
  "support",
  "upgrade",
  "player_side_scheme",
  "obligation",
] as const;
const TYPE_NAMES: Record<string, string> = {
  ally: "Ally",
  event: "Event",
  resource: "Resource",
  support: "Support",
  upgrade: "Upgrade",
  player_side_scheme: "Player side scheme",
  obligation: "Obligation",
};
const RESOURCE_TYPES = ["physical", "mental", "energy", "wild"] as const;

export function resolveGmwCampaignEffect(
  s: GameState,
  e: Effect,
  ports: GmwCampaignPorts,
): boolean {
  if (!e.type.startsWith("gmwc:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : s;
  switch (e.type) {
    case "gmwc:brainstorm":
      ports.choose(
        s,
        name(BRAINSTORM),
        "Name a card type, then look at the top card of your deck.",
        CARD_TYPES.map((type) =>
          O(type, TYPE_NAMES[type], [
            G("brainstorm-look", { playerId, actorId: playerId, named: type }),
          ]),
        ),
      );
      return true;
    case "gmwc:brainstorm-look": {
      ports.revealHidden(s);
      const top = view.player.deck[0];
      if (!top) {
        ports.log(s, "Brainstorm: the deck is empty.", "info");
        ports.queue(s, E("draw", { amount: 1, actorId: playerId }));
        return true;
      }
      const match = card(top.code)?.type_code === e.named;
      ports.log(
        s,
        `Brainstorm: the top card is ${name(top.code)}${match ? ", of the named type" : ""}.`,
        match ? "good" : "info",
      );
      ports.choose(
        s,
        name(BRAINSTORM),
        `${name(top.code)}${match ? " is of the named type: 3 threat is removed from the main scheme." : " is not of the named type."} Place it on the top or bottom of your deck, then draw 1 card.`,
        ["top", "bottom"].map((where) =>
          O(
            where,
            where === "top" ? "Top of your deck" : "Bottom of your deck",
            [
              ...(match
                ? [
                    E("thwart", {
                      target: "main",
                      amount: 3,
                      action: true,
                      source: "hero",
                      actorId: playerId,
                    }),
                  ]
                : []),
              G("place-top", {
                playerId,
                actorId: playerId,
                id: top.id,
                where,
              }),
              E("draw", { amount: 1, actorId: playerId }),
            ],
            top.code,
          ),
        ),
      );
      return true;
    }
    case "gmwc:place-top": {
      const i = view.player.deck.findIndex((p) => p.id === e.id);
      if (i < 0) return true;
      const [p] = view.player.deck.splice(i, 1);
      if (e.where === "bottom") view.player.deck.push(p);
      else view.player.deck.unshift(p);
      return true;
    }
    case "gmwc:villain-attack": {
      // An attack: a stunned hero discards its stun status card instead.
      if (!s.villain) return true;
      if (consumeStatus(view.player, "stunned")) {
        ports.log(
          s,
          "The stunned hero's attack is replaced: the stun status card is discarded.",
          "info",
        );
        return true;
      }
      ports.queue(
        s,
        E("damage", {
          target: s.villain.id,
          amount: Number(e.amount),
          attack: true,
          source: "hero",
          actorId: playerId,
        }),
      );
      return true;
    }
    case "gmwc:contingency": {
      const milled = ports.mill(s, playerId, 4);
      const types = RESOURCE_TYPES.filter((type) =>
        milled.some(
          (p) =>
            Number(
              (card(p.code) as Card & Record<string, unknown>)?.[
                `resource_${type}`
              ] || 0,
            ) > 0,
        ),
      );
      ports.log(
        s,
        `Contingency Plan: ${types.length} different resource type${types.length === 1 ? "" : "s"} discarded.`,
        "info",
      );
      if (!types.length) return true;
      if (consumeStatus(view.player, "stunned")) {
        // The attack is replaced: the stun status card is discarded.
        ports.log(
          s,
          "The stunned hero's attack is replaced: the stun status card is discarded.",
          "info",
        );
        return true;
      }
      ports.queue(
        s,
        ...types.map(() =>
          E("target", {
            group: "enemy",
            title: name(CONTINGENCY_PLAN),
            action: E("damage", {
              amount: 1,
              attack: true,
              source: "hero",
              actorId: playerId,
            }),
          }),
        ),
      );
      return true;
    }
    case "gmwc:odds":
      ports.choose(
        s,
        name(CALCULATE_THE_ODDS),
        "Choose a player. They may draw 1 card, then discard 1 card from their hand.",
        playerOrder(s)
          .filter((seat) => !seat.eliminated)
          .map((seat) =>
            O(seat.id, ports.heroName(s, seat.id), [
              optional(
                name(CALCULATE_THE_ODDS),
                "Draw 1 card, then choose and discard 1 card from your hand?",
                [
                  E("draw", { amount: 1, actorId: seat.id }),
                  G("discard-choice", { playerId: seat.id, actorId: seat.id }),
                ],
                seat.id,
              ),
            ]),
          ),
      );
      return true;
    case "gmwc:discard-choice": {
      if (!alive(s, playerId) || !view.player.hand.length) return true;
      ports.choose(
        s,
        "Discard a card",
        "Choose and discard 1 card from your hand.",
        view.player.hand.map((p) =>
          O(
            p.id,
            name(p.code),
            [G("discard-hand", { playerId, actorId: playerId, id: p.id })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "gmwc:discard-hand":
      if (s.player.hand.some((p) => p.id === e.id))
        ports.discardHandCard(s, String(e.id));
      return true;
    case "gmwc:creative": {
      const options: Option[] = [];
      const statuses = [
        ["tough", "tough"],
        ["stunned", "stun"],
        ["confused", "confuse"],
      ] as const;
      const characters = [
        ...friendlyCharacters(s),
        ...(s.villain ? [{ id: s.villain.id, code: s.villain.code }] : []),
        ...s.minions.map((m) => ({ id: m.id, code: m.code })),
      ];
      for (const c of characters) {
        const state = characterState(s, c.id);
        if (!state) continue;
        for (const [field, label] of statuses)
          if (state[field])
            options.push(
              O(
                `${c.id}:${field}`,
                `Remove ${characterName(s, c.id, ports)}'s ${label} status card`,
                [
                  G("creative-remove", {
                    playerId,
                    actorId: playerId,
                    target: c.id,
                    field,
                  }),
                ],
                c.code,
              ),
            );
      }
      if (!options.length) {
        ports.log(
          s,
          "Creative Solution: no character has a status card.",
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        name(CREATIVE_SOLUTION),
        "Remove a status card from any character: tough deals 3 damage to an enemy, stun removes 3 threat from a scheme, confuse heals 3 damage from an identity.",
        options,
      );
      return true;
    }
    case "gmwc:creative-remove": {
      const state = characterState(s, String(e.target));
      const field = e.field as "tough" | "stunned" | "confused";
      if (!state?.[field]) return true;
      const removed =
        field === "tough"
          ? consumeTough(state as Parameters<typeof consumeTough>[0])
          : consumeStatus(state as Parameters<typeof consumeStatus>[0], field);
      if (!removed) return true;
      const title = name(CREATIVE_SOLUTION);
      ports.queue(
        s,
        field === "tough"
          ? E("target", {
              group: "enemy",
              title,
              action: E("damage", {
                amount: 3,
                source: "hero",
                actorId: playerId,
              }),
            })
          : field === "stunned"
            ? E("target", {
                group: "scheme",
                title,
                action: E("thwart", {
                  amount: 3,
                  source: "hero",
                  actorId: playerId,
                }),
              })
            : G("heal-identity", {
                playerId,
                actorId: playerId,
                amount: 3,
                title,
              }),
      );
      return true;
    }
    case "gmwc:heal-identity": {
      const seats = playerOrder(s).filter((seat) => !seat.eliminated);
      ports.choose(
        s,
        String(e.title || "Heal"),
        `Heal ${e.amount} damage from an identity.`,
        seats.map((seat) =>
          O(seat.id, ports.heroName(s, seat.id), [
            E("heal", {
              target: `hero:${seat.id}`,
              amount: Number(e.amount),
              actorId: seat.id,
            }),
          ]),
        ),
      );
      return true;
    }
    case "gmwc:hit": {
      if (!e.target) return true;
      ports.queue(
        s,
        E("damage", {
          target: e.target,
          amount: Number(e.amount),
          source: e.source || "hero",
        }),
        E("status", { target: e.target, status: e.status }),
      );
      return true;
    }
    case "gmwc:defy": {
      const { piece } = ports.discardTop(s);
      const icons = piece ? card(piece.code)?.boost || 0 : 0;
      ports.log(
        s,
        piece
          ? `Defy Danger: ${name(piece.code)} is discarded with ${icons} boost icon${icons === 1 ? "" : "s"}.`
          : "Defy Danger: the encounter deck is empty.",
        icons ? "bad" : "info",
      );
      if (icons > 0)
        ports.queue(
          s,
          E("damage", {
            target: "hero",
            amount: icons,
            source: e.source,
            actorId: playerId,
          }),
        );
      return true;
    }
    case "gmwc:look": {
      ports.revealHidden(s);
      const n = Math.min(2 * s.playerCount, s.encounter.deck.length);
      const looking = s.encounter.deck.splice(0, n);
      (s.gmwCampaign ||= { expert: false }).looking = looking;
      ports.log(
        s,
        `Take the Fight to Them: looking at the top ${n} encounter card${n === 1 ? "" : "s"}.`,
        "info",
      );
      ports.queue(s, G("arrange", { playerId, actorId: playerId }));
      return true;
    }
    case "gmwc:arrange": {
      const looking = s.gmwCampaign?.looking || [];
      if (!looking.length) {
        if (s.gmwCampaign) delete s.gmwCampaign.looking;
        ports.queue(s, E("draw", { amount: 1, actorId: playerId }));
        return true;
      }
      ports.choose(
        s,
        name(TAKE_THE_FIGHT_TO_THEM),
        "Discard any of these cards; place the rest on the top or bottom of the encounter deck. A card placed on top goes above those placed before it.",
        looking.flatMap((p) =>
          (["discard", "top", "bottom"] as const).map((where) =>
            O(
              `${p.id}:${where}`,
              where === "discard"
                ? `Discard ${name(p.code)}`
                : `${name(p.code)} on the ${where} of the encounter deck`,
              [
                G("arrange-one", {
                  playerId,
                  actorId: playerId,
                  id: p.id,
                  where,
                }),
                G("arrange", { playerId, actorId: playerId }),
              ],
              p.code,
            ),
          ),
        ),
      );
      return true;
    }
    case "gmwc:arrange-one": {
      const looking = s.gmwCampaign?.looking || [];
      const i = looking.findIndex((p) => p.id === e.id);
      if (i < 0) return true;
      const [p] = looking.splice(i, 1);
      if (e.where === "discard") s.encounter.discard.push(p);
      else if (e.where === "bottom") s.encounter.deck.push(p);
      else s.encounter.deck.unshift(p);
      return true;
    }
    case "gmwc:ready": {
      const left = Number(e.left || 0);
      if (left <= 0) return true;
      const candidates = (
        e.any
          ? [
              ...friendlyCharacters(s),
              ...(s.villain
                ? [{ id: s.villain.id, code: s.villain.code }]
                : []),
              ...s.minions.map((m) => ({ id: m.id, code: m.code })),
            ]
          : friendlyCharacters(s)
      ).filter(
        (c) =>
          !(e.chosen as string[] | undefined)?.includes(c.id) &&
          characterState(s, c.id)?.exhausted &&
          ports.canReady(s, c.id),
      );
      if (!candidates.length) return true;
      const chosen = [...((e.chosen as string[] | undefined) || [])];
      ports.choose(
        s,
        String(e.title || "Ready"),
        e.any
          ? `Ready up to ${left} more character${left === 1 ? "" : "s"}.`
          : "Ready a friendly character.",
        [
          ...candidates.map((c) =>
            O(
              c.id,
              `Ready ${characterName(s, c.id, ports)}`,
              [
                E("ready", { target: c.id }),
                G("ready", {
                  ...e,
                  left: left - 1,
                  chosen: [...chosen, c.id],
                }),
              ],
              c.code,
            ),
          ),
          ...(e.any ? [O("done", "Done", [])] : []),
        ],
      );
      return true;
    }
    case "gmwc:safeguard": {
      const chosen = (e.chosen as string[]) || [];
      if (chosen.length >= 2) return true;
      const candidates = friendlyCharacters(s).filter(
        (c) => !chosen.includes(c.id) && ports.canStatus(s, c.id, "tough"),
      );
      if (!candidates.length) return true;
      ports.choose(
        s,
        name(SAFEGUARD),
        `Give up to ${2 - chosen.length} more friendly character${chosen.length ? "" : "s"} a tough status card.`,
        [
          ...candidates.map((c) =>
            O(
              c.id,
              `Give ${characterName(s, c.id, ports)} a tough status card`,
              [
                E("status", { target: c.id, status: "tough" }),
                G("safeguard", { ...e, chosen: [...chosen, c.id] }),
              ],
              c.code,
            ),
          ),
          O("done", "Done", []),
        ],
      );
      return true;
    }
    case "gmwc:gamble":
      (s.gmwCampaign ||= { expert: false }).gamble = {
        phase: phaseKey(s),
        amount: SURE_GAMBLE_REDUCTION,
      };
      ports.log(
        s,
        "Sure Gamble: the next card played this phase costs 3 less.",
        "good",
      );
      return true;
    case "gmwc:grand": {
      const n = Math.max(
        0,
        ports.handSize(s, playerId) - view.player.hand.length,
      );
      if (n) ports.draw(s, playerId, n);
      return true;
    }
    case "gmwc:tried":
      ports.choose(
        s,
        name(TRIED_AND_TRUE),
        "Choose a player. They may add up to 3 cards from their discard pile to their hand.",
        playerOrder(s)
          .filter((seat) => !seat.eliminated)
          .map((seat) =>
            O(seat.id, ports.heroName(s, seat.id), [
              G("tried-take", { playerId: seat.id, actorId: seat.id, left: 3 }),
            ]),
          ),
      );
      return true;
    case "gmwc:tried-take": {
      const left = Number(e.left || 0);
      if (left <= 0 || !view.player.discard.length) return true;
      ports.choose(
        s,
        name(TRIED_AND_TRUE),
        `Add up to ${left} more card${left === 1 ? "" : "s"} from your discard pile to your hand.`,
        [
          ...view.player.discard.map((p) =>
            O(
              p.id,
              `Add ${name(p.code)} to your hand`,
              [
                G("tried-add", { playerId, actorId: playerId, id: p.id }),
                G("tried-take", {
                  playerId,
                  actorId: playerId,
                  left: left - 1,
                }),
              ],
              p.code,
            ),
          ),
          O("done", "Done", []),
        ],
      );
      return true;
    }
    case "gmwc:tried-add": {
      const i = view.player.discard.findIndex((p) => p.id === e.id);
      if (i >= 0) view.player.hand.push(...view.player.discard.splice(i, 1));
      return true;
    }
    case "gmwc:remove-self": {
      const p = s.resolving.find((q) => q.id === e.id);
      if (!p) return true;
      ports.removeResolving(s, p.id);
      ports.log(s, `${name(p.code)} is removed from the game.`, "info");
      return true;
    }
    case "gmwc:mod": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      need(
        p && gmwCampaignAbilityOptions(s, String(e.id)).length,
        "This Milano Mod's Hero Action is unavailable.",
      );
      const ship = gmwControlsMilano(s, playerId);
      p!.exhausted = true;
      const title = name(p!.code);
      switch (p!.code) {
        case HEAVY_CANNON:
          ports.queue(
            s,
            ...[
              ...(s.villain ? [s.villain] : []),
              ...s.minions.filter((m) => !m.thunderboltBackup),
            ].map((enemy) =>
              E("damage", {
                target: enemy.id,
                amount: enemy === s.villain && ship ? 2 : 1,
                source: p!.id,
              }),
            ),
          );
          break;
        case HYPER_THRUSTERS:
          ports.queue(
            s,
            E("thwart", {
              target: "main",
              amount: ship ? 2 : 1,
              source: p!.id,
            }),
            ...s.sideSchemes.map((q) =>
              E("thwart", { target: q.id, amount: 1, source: p!.id }),
            ),
          );
          break;
        case REACTOR_CORE:
          ports.mill(s, playerId, ship ? 1 : 2);
          s.flags.gmwReactorCore = Number(s.flags.gmwReactorCore || 0) + 1;
          ports.log(
            s,
            "Reactor Core: the next event you play this turn costs 1 less.",
            "good",
          );
          break;
        case CARGO_HOLD:
          ports.queue(
            s,
            E("target", {
              group: "friendly",
              title,
              action: E("heal", { amount: 1 }),
            }),
            ...(ship ? [E("heal", { target: "hero", amount: 1 })] : []),
          );
          break;
        case MOUNTED_LASER:
          ports.queue(
            s,
            E("target", {
              group: "enemy",
              title,
              action: E("damage", { amount: ship ? 3 : 2, source: p!.id }),
            }),
          );
          break;
        case NAVIGATION_COLUMN:
          if (ship) {
            ports.mill(s, playerId, 1);
            ports.queue(s, E("draw", { amount: 1, actorId: playerId }));
          } else
            ports.choose(
              s,
              title,
              "Choose and discard 1 card from your hand, then draw 1 card.",
              s.player.hand.map((q) =>
                O(
                  q.id,
                  name(q.code),
                  [
                    G("discard-hand", {
                      playerId,
                      actorId: playerId,
                      id: q.id,
                    }),
                    E("draw", { amount: 1, actorId: playerId }),
                  ],
                  q.code,
                ),
              ),
            );
          break;
        case TARGETING_SCREEN:
          ports.queue(
            s,
            E("target", {
              group: "scheme",
              title,
              action: E("thwart", { amount: ship ? 3 : 2, source: p!.id }),
            }),
          );
          break;
      }
      return true;
    }
    case "gmwc:close-call":
      ports.cancelBoostIcons(s, String(e.boostId));
      ports.cancelBoostAbility(s, String(e.boostId));
      ports.log(
        s,
        "Close Call: the boost card's ability and boost icons are canceled.",
        "good",
      );
      return true;
    case "gmwc:collect-hand": {
      // Expert Infiltrate the Museum: a card from each hand, faceup into
      // The Collection.
      if (!s.collector || !alive(s, playerId) || !view.player.hand.length)
        return true;
      ports.choose(
        s,
        "The Collection",
        "Choose a card from your hand to put faceup into The Collection.",
        view.player.hand.map((p) =>
          O(
            p.id,
            name(p.code),
            [G("collect", { playerId, actorId: playerId, id: p.id })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "gmwc:collect-random": {
      if (!s.collector || !alive(s, playerId) || !view.player.hand.length)
        return true;
      const p =
        view.player.hand[Math.floor(ports.random(s) * view.player.hand.length)];
      ports.queue(s, G("collect", { playerId, actorId: playerId, id: p.id }));
      return true;
    }
    case "gmwc:collect": {
      const i = view.player.hand.findIndex((p) => p.id === e.id);
      if (!s.collector || i < 0) return true;
      const [p] = view.player.hand.splice(i, 1);
      s.collector.collection.push(p);
      ports.log(s, `${name(p.code)} goes into The Collection.`, "bad");
      return true;
    }
    case "gmwc:evasion": {
      const ship = nebulasShip(s);
      if (!ship) return true;
      ship.counters = (ship.counters || 0) + Number(e.amount);
      ports.log(
        s,
        `${e.amount} evasion counters are placed on Nebula's Ship.`,
        "bad",
      );
      return true;
    }
    case "gmwc:hunt":
      ports.choose(
        s,
        name(ON_THE_HUNT),
        "Take 2 damage or discard 1 card at random from your hand.",
        [
          O("damage", "Take 2 damage", [
            E("damage", {
              target: "hero",
              amount: 2,
              source: e.source,
              actorId: playerId,
            }),
          ]),
          ...(view.player.hand.length
            ? [
                O("discard", "Discard 1 card at random", [
                  G("discard-random", { playerId, actorId: playerId }),
                ]),
              ]
            : []),
        ],
      );
      return true;
    case "gmwc:discard-random": {
      if (!view.player.hand.length) return true;
      const p =
        view.player.hand[Math.floor(ports.random(s) * view.player.hand.length)];
      ports.discardHandCard(s, p.id);
      return true;
    }
    case "gmwc:rights":
      if (view.player.exhausted) {
        ports.queue(s, E("threat", { target: "main", amount: 2 }));
        ports.log(
          s,
          "Dead to Rights: the identity is already exhausted; 2 threat on the main scheme.",
          "bad",
        );
      } else {
        view.player.exhausted = true;
        ports.log(s, "Dead to Rights: the identity is exhausted.", "bad");
      }
      return true;
    case "gmwc:headhunter": {
      const p = s.resolving.find((q) => q.id === e.id);
      const target = String(e.playerId);
      if (!p || !alive(s, target)) return true;
      ports.putMinion(s, p, target);
      ports.log(
        s,
        `${name(BADOON_HEADHUNTER)} enters play engaged with ${ports.heroName(s, target)}.`,
        "bad",
      );
      return true;
    }
    case "gmwc:extra-boost":
      if (
        s.villain &&
        (s.attack?.attacker === s.villain.id ||
          s.scheming?.attacker === s.villain.id)
      )
        ports.giveBoost(s, s.villain.id, "current");
      return true;
  }
  return false;
}

function need(value: unknown, message: string): asserts value {
  if (!value) throw Error(message);
}
