/**
 * The Sinister Motives campaign (rulebook pp. 3–4 and 22–23, and each
 * scenario's campaign instructions): the campaign's cards (27174–27189), the
 * per-game campaign setup each scenario's instructions and the marked nodes
 * of the reputation track call for, and the facts its victory instructions
 * record in the reputation track and the campaign log.
 *
 * - Public Outcry enters play in every scenario (the Standard or Expert Mode
 *   side) with 2 (3) notoriety counters per player; each defeated minion or
 *   side scheme removes 1, and without counters it enters the victory
 *   display (Victory 1). Smear Campaign feeds it.
 * - The Community Service side schemes, Smear Campaign, Snitches Get
 *   Stitches and Public Outcry are encounter cards; the catalog lists their
 *   faction as campaign.
 * - The S.H.I.E.L.D. Tech upgrades are player cards (Setup, Permanent): a
 *   player's chosen upgrade begins each game in play, on its Enhanced side
 *   once node 13 of the reputation track is marked.
 * - Expert campaign: a player resets to full hit points by dealing
 *   themself facedown encounter cards (1, 2, 2 and 3 in scenarios 2–5); a
 *   player defeated in the last win rejoins the same way.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { sixVillains } from "./sinister-six.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type { MtsCampaignPorts } from "./mts-campaign.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

export const PUBLIC_OUTCRY = "27174a";
export const PUBLIC_OUTCRY_EXPERT = "27174b";
export const SMEAR_CAMPAIGN = "27175";
export const BACK_ALLEY_BURGLARY = "27176";
export const CAT_IN_A_TREE = "27177";
export const HENCHMEN_HEIST = "27178";
export const OFF_THE_RAILS = "27179";
export const RUBBLE_RESCUE = "27180";
export const SNITCHES_GET_STITCHES = "27181";
export const COMPACT_DARTS = "27182a";
export const COMPACT_DARTS_ENHANCED = "27182b";
export const IMPACT_SUIT = "27183a";
export const IMPACT_SUIT_ENHANCED = "27183b";
export const LASER_GOGGLES = "27184a";
export const LASER_GOGGLES_ENHANCED = "27184b";
export const PROPULSION_GAUNTLET = "27185a";
export const PROPULSION_GAUNTLET_ENHANCED = "27185b";
export const RETINAL_DISPLAY = "27186a";
export const RETINAL_DISPLAY_ENHANCED = "27186b";
export const SHOCK_KNUCKLES = "27187a";
export const SHOCK_KNUCKLES_ENHANCED = "27187b";
export const WAVE_BRACERS = "27188a";
export const WAVE_BRACERS_ENHANCED = "27188b";
export const WRIST_NAVIGATOR = "27189a";
export const WRIST_NAVIGATOR_ENHANCED = "27189b";
/** Prohibited in player decks; the campaign puts them into play. */
export const VENOM_ALLY = "27190";
export const SYMBIOTE_SUIT = "27191";
/** Core Set's Helicarrier (reputation node 21). */
export const HELICARRIER = "01092";
/** The "Campaign - Community Service" side schemes. */
export const SM_COMMUNITY_SERVICE = [
  BACK_ALLEY_BURGLARY,
  CAT_IN_A_TREE,
  HENCHMEN_HEIST,
  OFF_THE_RAILS,
  RUBBLE_RESCUE,
] as const;
/** The "Campaign - S.H.I.E.L.D. Tech" upgrades, by their Setup side. */
export const SM_SHIELD_TECH = [
  COMPACT_DARTS,
  IMPACT_SUIT,
  LASER_GOGGLES,
  PROPULSION_GAUNTLET,
  RETINAL_DISPLAY,
  SHOCK_KNUCKLES,
  WAVE_BRACERS,
  WRIST_NAVIGATOR,
] as const;
/** Each S.H.I.E.L.D. Tech upgrade's Enhanced side. */
const ENHANCED: Readonly<Record<string, string>> = {
  [COMPACT_DARTS]: COMPACT_DARTS_ENHANCED,
  [IMPACT_SUIT]: IMPACT_SUIT_ENHANCED,
  [LASER_GOGGLES]: LASER_GOGGLES_ENHANCED,
  [PROPULSION_GAUNTLET]: PROPULSION_GAUNTLET_ENHANCED,
  [RETINAL_DISPLAY]: RETINAL_DISPLAY_ENHANCED,
  [SHOCK_KNUCKLES]: SHOCK_KNUCKLES_ENHANCED,
  [WAVE_BRACERS]: WAVE_BRACERS_ENHANCED,
  [WRIST_NAVIGATOR]: WRIST_NAVIGATOR_ENHANCED,
};
/** The Osborn Tech attachments the reputation track records at random. */
export const SM_OSBORN_TECH = [
  "27147",
  "27148",
  "27149",
  "27150",
  "27151",
  "27152",
] as const;
/** The Sinister Assault minions, by the villain whose name they share. */
export const SM_SINISTER_ASSAULT: Readonly<Record<string, string>> = {
  "Doctor Octopus": "27158",
  Electro: "27159",
  Hobgoblin: "27160",
  "Kraven the Hunter": "27161",
  Scorpion: "27162",
  Vulture: "27163",
};
/** The campaign's encounter cards. */
export const SM_CAMPAIGN_ENCOUNTER_FACES = [
  PUBLIC_OUTCRY,
  PUBLIC_OUTCRY_EXPERT,
  SMEAR_CAMPAIGN,
  ...SM_COMMUNITY_SERVICE,
  SNITCHES_GET_STITCHES,
] as const;
/** The cards revealed from the encounter deck with scripted text. */
export const SM_CAMPAIGN_ENCOUNTER_CODES = [
  SMEAR_CAMPAIGN,
  SNITCHES_GET_STITCHES,
] as const;
/** Side schemes with victory: placed in the victory display when defeated. */
export const SM_CAMPAIGN_VICTORY_SCHEMES = [...SM_COMMUNITY_SERVICE] as const;
/** Every face with dedicated rules here. */
export const SM_CAMPAIGN_SCRIPT_CODES = [
  ...SM_CAMPAIGN_ENCOUNTER_FACES,
  ...SM_SHIELD_TECH.flatMap((code) => [code, ENHANCED[code]]),
] as const;
/** Expert campaign: the facedown encounter cards a player deals themself to
 * reset to full hit points, by scenario. */
export const SM_RESET_CARDS = [0, 1, 2, 2, 3] as const;
/** The reputation track's nodes with a box (rulebook p. 22). */
export const SM_NODES = {
  tech: 1,
  osborn: 1,
  mulligan: 5,
  threat: 5,
  aspect: 9,
  minion: 9,
  enhanced: 13,
  osbornSecond: 13,
  planning: 17,
  sideScheme: 17,
  helicarrier: 21,
  osbornThird: 21,
  symbiote: 25,
  facedown: 25,
} as const;
/** The scenario-specific encounter set of each campaign scenario. */
const SCENARIO_SETS: Readonly<Record<string, string>> = {
  sandman: "sandman",
  venom: "venom",
  mysterio: "mysterio",
  sinister_six: "sinister_six",
  venom_goblin: "venom_goblin",
};
const LIGHT_AT_THE_END = "27102a";
/** Off the Rails: removed at its second speed counter. */
const SPEED_LIMIT = 2;

/** One player's campaign state for this game. */
export interface SmCampaignSeat {
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Expert campaign: this player deals themself facedown encounter cards
   * to reset to full hit points (or to rejoin after being defeated). */
  reset?: boolean;
  /** The S.H.I.E.L.D. Tech upgrade in this player's deck (Setup side). */
  tech?: string;
  /** Aspect Advantage: the aspect card added at its maximum copies. */
  aspect?: string;
  /** Planning Ahead: the card searched for at setup. */
  planning?: string;
}
/** The campaign setup of one scenario, built from the campaign log. */
export interface SmCampaignSetup {
  campaign: "sm";
  /** The expert campaign (persistent damage and its setup steps). */
  expert: boolean;
  /** The scenario's position in the campaign (0–4). */
  stage: number;
  /** By seat, in team order. */
  seats: SmCampaignSeat[];
  /** The nodes marked on the reputation track before this scenario. */
  reputation: number;
  /** The Osborn Tech attachments the campaign log records. */
  osbornTech: string[];
  /** The Community Service side scheme chosen at random (scenarios 1–4). */
  communityService?: string;
  /** "Waking Nightmare" (The Sinister Six). */
  wakingNightmare?: number;
  /** "Last Ones Standing": villain names (Venom Goblin). */
  lastOnesStanding?: string[];
}
export interface SmCampaignState {
  expert: boolean;
  /** This game's campaign setup, as built from the campaign log. */
  setup?: SmCampaignSetup;
  /** Wrist Navigator: the card each one is attached to, by its piece. */
  navigator?: Record<string, string>;
  /** Wrist Navigator: the minions and side schemes already in play. */
  seen?: string[];
  /** Snitches Get Stitches redirected the current villain attack to Venom. */
  snitches?: { attacker: string; venom: string; card: string };
  /** Impact-Dampening Suit: the round each player reduced attack damage. */
  dampened?: Record<string, number>;
  /** Compact Darts: the round of each one's last Alter-Ego Action. */
  darts?: Record<string, number>;
  /** Propulsion Gauntlet (Enhanced): the phase of the hero's bonus and how
   * many times it applies, by player. */
  gauntlet?: Record<string, { key: string; n: number }>;
  /** Off the Rails: speed counters, by its piece. */
  speed?: Record<string, number>;
  /** The players who took their additional mulligan (node 5). */
  mulligans?: string[];
}
/** The facts the scenario's victory instructions record. */
export interface SmCampaignOutcome {
  /** The victory points in the victory display. */
  victoryPoints: number;
  noSideSchemes: boolean;
  /** Fewer than 1 acceleration token per player in play. */
  fewAcceleration: boolean;
  noMinions: boolean;
  noMainThreat: boolean;
  noDefeated: boolean;
  /** The Community Service side schemes in the victory display. */
  communityService: string[];
  /** Mysterio: the Illusion cards in all player decks. */
  wakingNightmare: number;
  /** The Sinister Six: the name of each villain in play. */
  lastOnesStanding: string[];
  /** By seat. */
  remainingHP: number[];
  defeated: boolean[];
}
export interface SmCampaignPorts extends MtsCampaignPorts {
  /** Put an environment into play. */
  putEnvironment(s: GameState, p: Piece): void;
  /** Every enemy in play, outside an attack. */
  enemies(s: GameState): { id: string; label: string }[];
}

const M = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `smc:${name}`,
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
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
/** The first player, or the next player in order once they are defeated. */
function firstPlayer(s: GameState): string | undefined {
  if (alive(s, s.firstPlayerId)) return s.firstPlayerId;
  return playerOrder(s).find((seat) => !seat.eliminated)?.id;
}
const seatsInOrder = (s: GameState) =>
  playerOrder(s).filter((seat) => !seat.eliminated);
const seatIndex = (s: GameState, playerId: string) =>
  s.players.findIndex((seat) => seat.id === playerId);
/** A card's printed victory value, if it has one. */
function victoryValue(code: string): number | undefined {
  const found = /Victory (-?\d+)/.exec(
    (card(code)?.text || "").replace(/<[^>]+>/g, ""),
  );
  return found ? Number(found[1]) : undefined;
}
const hasTrait = (code: string, trait: string) =>
  (card(code)?.traits || "").split(/\.\s*/).includes(trait);
/** An encounter card of the campaign: no player owns it. */
function encounterPiece(s: GameState, code: string, ports: SmCampaignPorts) {
  const p = ports.makePiece(s, code);
  delete p.ownerId;
  return p;
}
const techIn = (s: GameState, codes: string[]) =>
  s.player.inPlay.filter((p) => codes.includes(p.code) && live(s, p));
const techOf = (s: GameState, basic: string) =>
  techIn(s, [basic, ENHANCED[basic]]);
const enhanced = (p: Piece) => !includes(SM_SHIELD_TECH, p.code);
const heroForm = (s: GameState) => s.player.form === "hero";
const outcries = (s: GameState) =>
  (s.environments || []).filter(
    (p) =>
      (p.code === PUBLIC_OUTCRY || p.code === PUBLIC_OUTCRY_EXPERT) &&
      live(s, p),
  );
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;

/** The campaign's encounter cards, whatever faction the catalog gives them. */
export function smCampaignEncounterFace(code: string): boolean {
  return includes(SM_CAMPAIGN_ENCOUNTER_FACES, code);
}

// ---------------------------------------------------------------------------
// Reputation track
// ---------------------------------------------------------------------------

/** The reputation value a victory marks: the victory points in the victory
 * display plus 1 for each condition met (never fewer than 0 nodes). */
export function smReputationValue(o: SmCampaignOutcome): number {
  const conditions = [
    o.noSideSchemes,
    o.fewAcceleration,
    o.noMinions,
    o.noMainThreat,
    o.noDefeated,
  ].filter(Boolean).length;
  return Math.max(0, o.victoryPoints + conditions);
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built: the prohibited cards leave the deck,
 * Aspect Advantage adds its copies, the S.H.I.E.L.D. Tech upgrade begins
 * the game in play (Setup) and the expert campaign's hit points apply. */
export function smCampaignSeatSetup(
  s: GameState,
  setup: SmCampaignSetup | undefined,
  index: number,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (setup?.campaign !== "sm") return;
  s.smCampaign ||= { expert: setup.expert, setup: structuredClone(setup) };
  const seat = setup.seats[index] || {};
  const playerId = s.activePlayerId;
  // Venom (Eddie Brock) and Symbiote Suit are prohibited in player decks.
  s.player.deck = s.player.deck.filter(
    (p) => p.code !== VENOM_ALLY && p.code !== SYMBIOTE_SUIT,
  );
  // Aspect Advantage: the maximum number of copies, by title, outside the
  // deck size.
  if (seat.aspect) {
    const c = card(seat.aspect);
    const copies = c?.deck_limit ?? (c?.is_unique ? 1 : 3);
    for (let i = 0; i < copies; i++) {
      const p = makePiece(s, seat.aspect);
      p.ownerId = playerId;
      s.player.deck.push(p);
    }
  }
  // The S.H.I.E.L.D. Tech upgrade (Setup) begins the game in play.
  if (seat.tech && includes(SM_SHIELD_TECH, seat.tech)) {
    const p = makePiece(s, seat.tech);
    p.ownerId = playerId;
    p.counters = 0;
    s.player.inPlay.push(p);
    // Impact-Dampening Suit: your identity gets +2 hit points.
    if (seat.tech === IMPACT_SUIT) s.player.hp += 2;
  }
  if (seat.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** Setup, after the scenario's own: Public Outcry enters play; Smear
 * Campaign, Snitches Get Stitches, the Community Service side scheme, the
 * Sinister Assault minions and the Osborn Tech attachments join the
 * encounter deck; Light at the End takes the Waking Nightmare's threat;
 * node 5 and the expert Venom Goblin place their threat. The steps that
 * follow the opening hands wait for them (smCampaignSetupEffects). */
export function smCampaignEncounterSetup(
  s: GameState,
  setup: SmCampaignSetup | undefined,
  ports: SmCampaignPorts,
): void {
  if (setup?.campaign !== "sm") return;
  const expertMode = s.difficulty === "expert";
  const outcry = encounterPiece(
    s,
    expertMode ? PUBLIC_OUTCRY_EXPERT : PUBLIC_OUTCRY,
    ports,
  );
  ports.putEnvironment(s, outcry);
  outcry.counters = (expertMode ? 3 : 2) * s.playerCount;
  ports.log(
    s,
    `Campaign: Public Outcry enters play with ${outcry.counters} notoriety counters.`,
    "bad",
  );
  const added = [
    SMEAR_CAMPAIGN,
    ...(setup.stage === 2 || setup.stage === 3 ? [SNITCHES_GET_STITCHES] : []),
    ...(setup.stage <= 3 &&
    setup.communityService &&
    includes(SM_COMMUNITY_SERVICE, setup.communityService)
      ? [setup.communityService]
      : []),
    ...(setup.stage === 4
      ? (setup.lastOnesStanding || [])
          .map((villain) => SM_SINISTER_ASSAULT[villain])
          .filter((code): code is string => !!code)
      : []),
    // Node 1 (right): each recorded Osborn Tech attachment.
    ...(setup.reputation >= SM_NODES.osborn
      ? setup.osbornTech.filter((code) => includes(SM_OSBORN_TECH, code))
      : []),
  ];
  for (const code of added)
    s.encounter.deck.push(encounterPiece(s, code, ports));
  ports.shuffleEncounter(s);
  ports.log(
    s,
    `Campaign: ${added.map(name).join(", ")} ${added.length === 1 ? "is" : "are"} shuffled into the encounter deck.`,
    "bad",
  );
  // The Sinister Six: threat on Light at the End equal to Waking Nightmare.
  if (setup.stage === 3 && setup.wakingNightmare) {
    const light = s.sideSchemes.find((p) => p.code === LIGHT_AT_THE_END);
    if (light) {
      light.counters += setup.wakingNightmare;
      ports.log(
        s,
        `Campaign: Waking Nightmare places ${setup.wakingNightmare} threat on Light at the End.`,
        "bad",
      );
    }
  }
  // Node 5 (right): 1 threat per player on the main scheme.
  if (setup.reputation >= SM_NODES.threat) {
    s.scheme.threat += s.playerCount;
    ports.log(
      s,
      `Reputation: ${s.playerCount} threat is placed on the main scheme.`,
      "bad",
    );
  }
  // Expert campaign, Venom Goblin: 1 additional threat on each main scheme.
  if (setup.expert && setup.stage === 4) {
    s.scheme.threat += 1;
    for (const bench of Object.values(s.venomGoblin?.bench || {}))
      if (bench) bench.threat += 1;
    ports.log(
      s,
      "Expert campaign: 1 additional threat is placed on each main scheme.",
      "bad",
    );
  }
}

/** Setup steps after the opening hands, in the order of the campaign
 * instructions: Venom (Eddie Brock), the left side of the reputation track
 * from top to bottom, then its right side, then the expert campaign. */
export function smCampaignSetupEffects(s: GameState): Effect[] {
  const st = s.smCampaign;
  const setup = st?.setup;
  if (!st || !setup) return [];
  // Wrist Navigator answers the minions and side schemes entering play from
  // now on.
  st.seen = [...s.minions, ...s.sideSchemes].map((p) => p.id);
  const first = firstPlayer(s);
  const seats = seatsInOrder(s);
  const each = (type: string, fields: Record<string, unknown> = {}) =>
    seats.map((seat) =>
      M(type, { ...fields, playerId: seat.id, actorId: seat.id }),
    );
  const rep = setup.reputation;
  const effects: Effect[] = [];
  if ((setup.stage === 2 || setup.stage === 3) && first)
    effects.push(M("venom", { playerId: first, actorId: first }));
  // The left side of the reputation track.
  if (rep >= SM_NODES.enhanced) effects.push(...each("enhanced"));
  if (rep >= SM_NODES.planning) effects.push(...each("planning"));
  if (rep >= SM_NODES.helicarrier)
    effects.push(...each("offer", { code: HELICARRIER }));
  if (rep >= SM_NODES.symbiote)
    effects.push(...each("offer", { code: SYMBIOTE_SUIT }));
  // The right side.
  if (rep >= SM_NODES.minion && seats.length)
    effects.push(
      M("minions", {
        remaining: seats.map((seat) => seat.id),
        actorId: seats[0].id,
      }),
    );
  if (rep >= SM_NODES.sideScheme && first)
    effects.push(M("side-scheme", { playerId: first, actorId: first }));
  if (rep >= SM_NODES.facedown) effects.push(...each("facedown", { count: 1 }));
  // The expert campaign.
  if (setup.expert) {
    if (setup.stage > 0)
      setup.seats.forEach((seat, i) => {
        const player = s.players[i];
        if (seat.reset && player && !player.eliminated)
          effects.push(
            M("facedown", {
              count: SM_RESET_CARDS[setup.stage] || 0,
              reset: true,
              playerId: player.id,
              actorId: player.id,
            }),
          );
      });
    if (setup.stage === 0 && s.sandman)
      effects.push(E("sandman:sand", { amount: 2 }), E("sandman:surging"));
    if (setup.stage === 1 && s.venomVillain)
      effects.push(E("venomv:boosts-each", { amount: 1 }));
    if (setup.stage === 2 && s.mysterio)
      effects.push(E("mysterio:shuffle-each", { count: 2 }));
  }
  return effects;
}

/** Node 5 (left): during step 13 of setup, each player may take 1
 * additional mulligan. True when this player mulligans again. */
export function smCampaignExtraMulligan(
  s: GameState,
  playerId: string,
  replaced: number,
): boolean {
  const st = s.smCampaign;
  if (!st?.setup || st.setup.reputation < SM_NODES.mulligan || replaced <= 0)
    return false;
  st.mulligans ||= [];
  if (st.mulligans.includes(playerId)) return false;
  st.mulligans.push(playerId);
  return true;
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** Smear Campaign gains surge in expert mode; Snitches Get Stitches gains
 * surge when Venom (Eddie Brock) is not in play. */
export function smCampaignRevealCard(s: GameState, p: Piece, c: Card): Card {
  const surge =
    (p.code === SMEAR_CAMPAIGN && s.difficulty === "expert") ||
    (p.code === SNITCHES_GET_STITCHES && !venomInPlay(s));
  return surge && !/(^|\n)\s*Surge\b/.test(c.text || "")
    ? { ...c, text: `Surge.\n${c.text || ""}` }
    : c;
}
function venomInPlay(s: GameState): Piece | undefined {
  return allInPlay(s).find((p) => p.code === VENOM_ALLY);
}

/** When Revealed: Smear Campaign, and Snitches Get Stitches's attachment. */
export function smCampaignReveal(s: GameState, p: Piece): Effect[] | null {
  if (!includes(SM_CAMPAIGN_ENCOUNTER_CODES, p.code)) return null;
  if (isTextBlank(s, p)) return [];
  return p.code === SMEAR_CAMPAIGN
    ? [M("smear", { id: p.id })]
    : [M("snitches", { id: p.id })];
}

/** Public Outcry's Acceleration (Standard) or Hazard (Expert) icon. */
export function smCampaignIcons(
  s: GameState,
  icon: "acceleration" | "hazard",
): number {
  return outcries(s).reduce(
    (n, p) =>
      n +
      (icon === "acceleration"
        ? card(p.code)?.scheme_acceleration || 0
        : card(p.code)?.scheme_hazard || 0),
    0,
  );
}

/** Public Outcry's Response and Wrist Navigator's Interrupt, as a minion or
 * side scheme is defeated. */
function defeated(s: GameState, p: Piece): Effect[] {
  const effects: Effect[] = [];
  const st = s.smCampaign;
  if (st?.navigator)
    for (const [id, target] of Object.entries(st.navigator)) {
      if (target !== p.id) continue;
      delete st.navigator[id];
      const nav = allInPlay(s).find((q) => q.id === id);
      const owner = nav && controller(s, nav.id)?.id;
      if (!nav || !owner || !live(s, nav)) continue;
      effects.push(
        M("navigator", {
          id,
          enhanced: enhanced(nav),
          playerId: owner,
          actorId: owner,
        }),
      );
    }
  for (const outcry of outcries(s))
    if ((outcry.counters || 0) > 0)
      effects.push(M("outcry", { id: outcry.id, actorId: s.firstPlayerId }));
  return effects;
}
export function smCampaignMinionDefeated(s: GameState, p: Piece): Effect[] {
  return s.smCampaign ? defeated(s, p) : [];
}
export function smCampaignSideSchemeDefeated(s: GameState, p: Piece): Effect[] {
  return s.smCampaign ? defeated(s, p) : [];
}
/** Victory values of the campaign's encounter cards. */
export function smCampaignVictoryValue(code: string): number | undefined {
  return smCampaignEncounterFace(code) ? victoryValue(code) : undefined;
}

/** Back Alley Burglary (Forced Response): after you thwart this scheme. */
export function smCampaignAfterThwart(
  s: GameState,
  target: string,
  playerId: string,
): Effect[] {
  const p = s.sideSchemes.find((q) => q.id === target);
  if (!p || p.code !== BACK_ALLEY_BURGLARY || !live(s, p)) return [];
  return [M("burglary", { playerId, actorId: playerId })];
}
/** Cat in a Tree: as an additional cost to thwart it, take 2 indirect
 * damage. */
export function smCampaignThwartCost(
  s: GameState,
  target: string,
  playerId: string,
): Effect[] {
  const p = s.sideSchemes.find((q) => q.id === target);
  if (!p || p.code !== CAT_IN_A_TREE || !live(s, p) || !alive(s, playerId))
    return [];
  return [
    E("indirect", {
      actorId: playerId,
      amount: 2,
      source: p.id,
      sourceTitle: name(CAT_IN_A_TREE),
      zzzaxBatchId: `sm-cat:${s.nextId++}`,
      zzzaxBatchOwner: playerId,
    }),
  ];
}
/** Henchmen Heist (Forced Response): after threat is removed from it, as
 * much threat goes on the main scheme. */
export function smCampaignThreatRemoved(
  s: GameState,
  p: Piece,
  removed: number,
): Effect[] {
  if (p.code !== HENCHMEN_HEIST || removed <= 0 || !live(s, p)) return [];
  return [E("threat", { target: "main", amount: removed })];
}
/** Rubble Rescue (Interrupt): a basic thwart against it may use ATK
 * instead of THW. */
export function smCampaignRubbleRescue(s: GameState, target: string): boolean {
  const p = s.sideSchemes.find((q) => q.id === target);
  return !!p && p.code === RUBBLE_RESCUE && live(s, p);
}
/** Off the Rails (Forced Interrupt): when the villain phase begins. */
export function smCampaignVillainPhaseInterrupts(s: GameState): Effect[] {
  return s.sideSchemes
    .filter((p) => p.code === OFF_THE_RAILS && live(s, p))
    .map((p) => M("rails", { id: p.id, actorId: s.firstPlayerId }));
}

/** Snitches Get Stitches (Forced Interrupt): when a villain attacks, it
 * attacks Venom (Eddie Brock). The attack goes to Venom's controller. */
export function smCampaignAttackRedirect(
  s: GameState,
  enemyId: string,
  villain: boolean,
  originalTarget: string | undefined,
): { venom: Piece; playerId: string } | undefined {
  const st = s.smCampaign;
  if (!st || !villain) return undefined;
  for (const snitches of s.attachments) {
    if (snitches.code !== SNITCHES_GET_STITCHES || !live(s, snitches)) continue;
    const venom = allInPlay(s).find(
      (p) => p.id === snitches.attachedTo && p.code === VENOM_ALLY,
    );
    const owner = venom && controller(s, venom.id)?.id;
    if (!venom || !owner || originalTarget === venom.id) continue;
    st.snitches = { attacker: enemyId, venom: venom.id, card: snitches.id };
    return { venom, playerId: owner };
  }
  return undefined;
}
/** Snitches Get Stitches: the attack it redirected defeats Venom, who
 * enters the victory display with it. */
export function smCampaignSnitchedVenom(
  s: GameState,
  p: Piece,
  source: string,
  enemyAttack: boolean,
): boolean {
  const redirect = s.smCampaign?.snitches;
  return (
    !!redirect &&
    enemyAttack &&
    p.code === VENOM_ALLY &&
    p.id === redirect.venom &&
    source === redirect.attacker &&
    s.attachments.some(
      (a) => a.id === redirect.card && a.attachedTo === p.id && live(s, a),
    )
  );
}
/** After Venom left play for the victory display: Snitches Get Stitches
 * follows him there. */
export function smCampaignSnitchesFollow(s: GameState): Effect[] {
  const st = s.smCampaign;
  const redirect = st?.snitches;
  if (!st || !redirect) return [];
  delete st.snitches;
  return [M("snitched", { card: redirect.card })];
}

// ---------------------------------------------------------------------------
// S.H.I.E.L.D. Tech
// ---------------------------------------------------------------------------

/** The hero's stat changes: Laser Goggles, Retinal Display, Shock Knuckles
 * (Enhanced), Wave Bracers and Propulsion Gauntlet (Enhanced). */
export function smCampaignHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (!s.smCampaign || !heroForm(s)) return stats;
  let { attack, thwart, defense } = stats;
  for (const p of techIn(s, Object.values(ENHANCED).concat(SM_SHIELD_TECH)))
    switch (p.code) {
      case LASER_GOGGLES:
        thwart -= 1;
        attack += 1;
        break;
      case LASER_GOGGLES_ENHANCED:
        thwart -= 1;
        attack += 2;
        break;
      case RETINAL_DISPLAY:
        thwart += 1;
        break;
      case RETINAL_DISPLAY_ENHANCED:
        thwart += 2;
        break;
      case SHOCK_KNUCKLES_ENHANCED:
        attack += 1;
        break;
      case WAVE_BRACERS:
        attack -= 1;
        defense += 1;
        break;
      case WAVE_BRACERS_ENHANCED:
        attack -= 1;
        defense += 2;
        break;
    }
  const boost = s.smCampaign.gauntlet?.[s.activePlayerId];
  if (boost && boost.key === phaseKey(s)) {
    attack += boost.n;
    thwart += boost.n;
    defense += boost.n;
  }
  if (
    attack === stats.attack &&
    thwart === stats.thwart &&
    defense === stats.defense
  )
    return stats;
  return {
    ...stats,
    attack: Math.max(0, attack),
    thwart: Math.max(0, thwart),
    defense: Math.max(0, defense),
  };
}
/** Impact-Dampening Suit: your identity gets +2 (Enhanced: +3) hit points. */
export function smCampaignMaxHP(s: GameState): number {
  if (!s.smCampaign) return 0;
  return techOf(s, IMPACT_SUIT).reduce(
    (n, p) => n + (p.code === IMPACT_SUIT ? 2 : 3),
    0,
  );
}
/** Laser Goggles: your hero's basic attacks gain overkill (Enhanced: and
 * piercing). */
export function smCampaignBasicAttackKeywords(s: GameState): {
  overkill: boolean;
  piercing: boolean;
} {
  const goggles = s.smCampaign && heroForm(s) ? techOf(s, LASER_GOGGLES) : [];
  return {
    overkill: goggles.length > 0,
    piercing: goggles.some(enhanced),
  };
}
/** Wave Bracers: your hero gains retaliate 1. */
export function smCampaignHeroRetaliate(s: GameState): number {
  return s.smCampaign && heroForm(s) && techOf(s, WAVE_BRACERS).length ? 1 : 0;
}
/** Wave Bracers: your hero gains steady (Enhanced: stalwart). */
export function smCampaignIdentityKeyword(
  s: GameState,
  keyword: "Steady" | "Stalwart",
): boolean {
  if (!s.smCampaign || !heroForm(s)) return false;
  return techOf(s, WAVE_BRACERS).some((p) =>
    keyword === "Stalwart" ? enhanced(p) : !enhanced(p),
  );
}
/** Retinal Display: your hero's basic thwarts ignore the crisis icon
 * (Enhanced: and the patrol keyword), and can only remove threat from the
 * scheme with the most threat. */
export function smCampaignBasicThwart(s: GameState): {
  crisis: boolean;
  patrol: boolean;
  mostThreat: boolean;
} {
  const display = s.smCampaign && heroForm(s) ? techOf(s, RETINAL_DISPLAY) : [];
  return {
    crisis: display.length > 0,
    patrol: display.some(enhanced),
    mostThreat: display.length > 0,
  };
}

/** After your hero attacks: Compact Darts and Shock Knuckles (after a basic
 * attack against an enemy). */
export function smCampaignAfterHeroAttack(
  s: GameState,
  target: string,
  basic: boolean,
  enemyInPlay: boolean,
): Effect[] {
  if (!s.smCampaign || !heroForm(s)) return [];
  const playerId = s.activePlayerId;
  const effects: Effect[] = [];
  for (const darts of techOf(s, COMPACT_DARTS))
    if ((darts.counters || 0) > 0)
      effects.push(
        E("optional", {
          actorId: playerId,
          title: name(COMPACT_DARTS),
          text: enhanced(darts)
            ? "Remove a dart counter to deal 1 damage to up to 2 different enemies?"
            : "Remove a dart counter to deal 1 damage to an enemy?",
          effects: [M("darts", { id: darts.id, playerId, actorId: playerId })],
        }),
      );
  if (basic && enemyInPlay)
    for (const knuckles of techOf(s, SHOCK_KNUCKLES))
      effects.push(
        E("optional", {
          actorId: playerId,
          title: name(SHOCK_KNUCKLES),
          text: `Discard the top card of the encounter deck? With ${enhanced(knuckles) ? "1 or fewer boost icons" : "no boost icons"} on it, the enemy is stunned.`,
          effects: [
            M("knuckles", {
              id: knuckles.id,
              target,
              enhanced: enhanced(knuckles),
              playerId,
              actorId: playerId,
            }),
          ],
        }),
      );
  return effects;
}

/** Impact-Dampening Suit (Hero Interrupt): when the villain phase begins,
 * spend 1 resource to reduce attack damage this phase. */
export function smCampaignVillainPhaseBegins(
  s: GameState,
  ports: Pick<SmCampaignPorts, "canPay">,
): Effect[] {
  if (!s.smCampaign) return [];
  const effects: Effect[] = [];
  for (const seat of seatsInOrder(s)) {
    const view = seatView(s, seat);
    if (view.player.form !== "hero") continue;
    if (!techIn(view, [IMPACT_SUIT]).length) continue;
    if (!ports.canPay(view, 1, [])) continue;
    effects.push(
      E("optional", {
        actorId: seat.id,
        title: name(IMPACT_SUIT),
        text: "Spend 1 resource: until the end of the phase, reduce the damage your hero takes from each enemy attack by 1?",
        effects: [M("dampen-pay", { playerId: seat.id, actorId: seat.id })],
      }),
    );
  }
  return effects;
}
/** Impact-Dampening Suit: the attack damage reduction this phase. */
export function smCampaignAttackDamageReduction(s: GameState): number {
  const st = s.smCampaign;
  if (!st?.dampened || s.phase !== "villain") return 0;
  return st.dampened[s.activePlayerId] === s.round &&
    techIn(s, [IMPACT_SUIT]).length
    ? 1
    : 0;
}
/** Impact-Dampening Suit (Enhanced, Hero Interrupt): when your hero would
 * take damage from an enemy attack, discard the top card of your deck to
 * prevent 1 of it. */
export function smCampaignDamageOptions(
  s: GameState,
  packet: Effect | undefined,
  amount: number,
  after: Effect[],
  attack: boolean,
): Option[] {
  if (!s.smCampaign || !attack || amount <= 0 || !heroForm(s)) return [];
  if (!s.player.deck.length) return [];
  const suit = techIn(s, [IMPACT_SUIT_ENHANCED])[0];
  // An interrupt resolves once for each damage packet.
  if (!suit || s.attack?.interruptsUsed?.includes(suit.id)) return [];
  const playerId = s.activePlayerId;
  const resume = after.map((e) => ({ ...e, actorId: e.actorId || playerId }));
  return [
    O(
      suit.id,
      `${name(IMPACT_SUIT_ENHANCED)} · discard the top card of your deck: prevent 1 damage`,
      [
        M("suit-mill", { id: suit.id, playerId, actorId: playerId }),
        E("ms:prevent-damage", { ...(packet ? { packet } : {}), amount: 1 }),
        ...resume,
      ],
      IMPACT_SUIT_ENHANCED,
    ),
  ];
}

/** Compact Darts's Alter-Ego Action, Propulsion Gauntlet's Hero Action and
 * Snitches Get Stitches's Action. */
export function smCampaignAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<SmCampaignPorts, "canPay">,
): Option[] {
  const st = s.smCampaign;
  if (!st || s.phase !== "player") return [];
  const playerId = s.activePlayerId;
  const snitches = s.attachments.find(
    (p) => p.id === id && p.code === SNITCHES_GET_STITCHES,
  );
  if (snitches) {
    const venom = s.player.inPlay.find(
      (p) => p.id === snitches.attachedTo && p.code === VENOM_ALLY,
    );
    if (!venom || venom.exhausted || !live(s, snitches)) return [];
    return (["physical", "mental", "energy"] as Resource[])
      .filter((type) => ports.canPay(s, 2, [type, type]))
      .map((type) =>
        O(
          `sm-snitches-${type}`,
          `${name(SNITCHES_GET_STITCHES)} · exhaust Venom and spend 2 ${type} resources: discard it`,
          [
            M("snitches-pay", {
              id: snitches.id,
              venom: venom.id,
              resource: type,
              playerId,
              actorId: playerId,
            }),
          ],
          SNITCHES_GET_STITCHES,
        ),
      );
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  if (p.code === COMPACT_DARTS || p.code === COMPACT_DARTS_ENHANCED) {
    if (
      s.player.form !== "alter" ||
      st.darts?.[p.id] === s.round ||
      !ports.canPay(s, 1, [])
    )
      return [];
    return [
      O(
        "sm-darts",
        `${name(COMPACT_DARTS)} · spend 1 resource: place 3 dart counters (once per round)`,
        [M("darts-pay", { id: p.id, playerId, actorId: playerId })],
        p.code,
      ),
    ];
  }
  if (
    p.code === PROPULSION_GAUNTLET ||
    p.code === PROPULSION_GAUNTLET_ENHANCED
  ) {
    if (!heroForm(s) || p.exhausted) return [];
    return [
      O(
        "sm-gauntlet",
        `${name(PROPULSION_GAUNTLET)} · exhaust it and take 2 indirect damage: ready your hero${enhanced(p) ? " (+1 THW, ATK and DEF this phase)" : ""}`,
        [
          E("exhaust", { id: p.id }),
          E("indirect", {
            actorId: playerId,
            amount: 2,
            source: p.id,
            sourceTitle: name(PROPULSION_GAUNTLET),
            zzzaxBatchId: `sm-gauntlet:${s.nextId++}`,
            zzzaxBatchOwner: playerId,
          }),
          M("gauntlet-ready", {
            id: p.id,
            enhanced: enhanced(p),
            playerId,
            actorId: playerId,
          }),
        ],
        p.code,
      ),
    ];
  }
  return [];
}

// ---------------------------------------------------------------------------
// State checks
// ---------------------------------------------------------------------------

/** Wrist Navigator (Forced Response): after a minion or side scheme enters
 * play, it attaches to that card; it returns to its controller's play area
 * when the card leaves play. */
export function smCampaignCheck(
  s: GameState,
  ports: Pick<SmCampaignPorts, "log">,
): void {
  const st = s.smCampaign;
  if (!st || over(s) || !st.seen) return;
  const present = [...s.minions, ...s.sideSchemes];
  const ids = new Set(present.map((p) => p.id));
  if (st.navigator)
    for (const [id, target] of Object.entries(st.navigator))
      if (!ids.has(target) || !allInPlay(s).some((p) => p.id === id))
        delete st.navigator[id];
  const seen = new Set(st.seen);
  const entered = present.filter((p) => !seen.has(p.id));
  st.seen = present.map((p) => p.id);
  if (!entered.length) return;
  const last = entered[entered.length - 1];
  for (const nav of allInPlay(s)) {
    if (
      (nav.code !== WRIST_NAVIGATOR && nav.code !== WRIST_NAVIGATOR_ENHANCED) ||
      !live(s, nav)
    )
      continue;
    (st.navigator ||= {})[nav.id] = last.id;
    ports.log(s, `${name(WRIST_NAVIGATOR)} attaches to ${name(last.code)}.`);
  }
}
/** The card each Wrist Navigator is attached to, for the interface. */
export function smCampaignNavigatorTarget(
  s: GameState,
  id: string,
): string | undefined {
  return s.smCampaign?.navigator?.[id];
}

// ---------------------------------------------------------------------------
// Victory facts
// ---------------------------------------------------------------------------

/** The facts the campaign's victory instructions record, read from the
 * finished game. */
export function smCampaignOutcome(s: GameState): SmCampaignOutcome {
  const display = s.victoryDisplay || [];
  const victoryPoints = display.reduce(
    (n, p) => n + (victoryValue(p.code) ?? 0),
    0,
  );
  const bench = Object.values(s.venomGoblin?.bench || {}).filter(
    (b): b is NonNullable<typeof b> => !!b,
  );
  const flipped = s.venomGoblin?.flipped || [];
  const focusFlipped = !!s.venomGoblin && flipped.includes(s.venomGoblin.focus);
  const acceleration =
    (focusFlipped ? 0 : s.encounter.acceleration) +
    bench.reduce((n, b) => n + (b.acceleration || 0), 0) +
    s.sideSchemes.reduce((n, p) => n + Number(p.accelerationTokens || 0), 0);
  const mainThreat =
    (focusFlipped ? 0 : s.scheme.threat) +
    bench.reduce((n, b) => n + (b.threat || 0), 0);
  return {
    victoryPoints,
    noSideSchemes: s.sideSchemes.length === 0,
    fewAcceleration: acceleration < s.playerCount,
    noMinions: s.minions.length === 0,
    noMainThreat: mainThreat === 0,
    noDefeated: s.players.every((seat) => !seat.eliminated),
    communityService: display
      .map((p) => p.code)
      .filter((code) => includes(SM_COMMUNITY_SERVICE, code)),
    wakingNightmare: s.players.reduce(
      (n, seat) =>
        n +
        seatView(s, seat).player.deck.filter((p) =>
          hasTrait(p.code, "Illusion"),
        ).length,
      0,
    ),
    lastOnesStanding: s.sinisterSix
      ? sixVillains(s).map((v) => name(v.code))
      : [],
    remainingHP: s.players.map((seat) => seatView(s, seat).player.hp),
    defeated: s.players.map((seat) => !!seat.eliminated),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Take a revealed card out of the resolving zone or the encounter zones. */
function takeEncounter(s: GameState, id: string): Piece | undefined {
  for (const zone of [s.resolving, s.encounter.deck, s.encounter.discard]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return undefined;
}
/** Move a card out of play or a discard pile into the victory display. */
function toVictoryDisplay(s: GameState, id: string): Piece | undefined {
  const zones = [
    s.attachments,
    s.encounter.discard,
    s.removed,
    ...s.players.flatMap((seat) => {
      const view = seatView(s, seat);
      return [view.player.inPlay, view.player.discard];
    }),
  ];
  for (const zone of zones) {
    const i = zone.findIndex((p) => p.id === id);
    if (i < 0) continue;
    const [p] = zone.splice(i, 1);
    delete p.attachedTo;
    p.exhausted = false;
    p.damage = 0;
    (s.victoryDisplay ||= []).push(p);
    return p;
  }
  return undefined;
}

export function resolveSmCampaignEffect(
  s: GameState,
  e: Effect,
  ports: SmCampaignPorts,
): boolean {
  if (!e.type.startsWith("smc:")) return false;
  const st = s.smCampaign;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
  switch (e.type) {
    case "smc:venom": {
      // Put the Venom (Eddie Brock) ally into play under the first player's
      // control.
      if (!view || over(s)) return true;
      const p = ports.makePiece(s, VENOM_ALLY);
      p.ownerId = playerId;
      if (!ports.canPutIntoPlay(s, p)) return true;
      ports.putIntoPlay(s, p);
      ports.log(
        s,
        `Campaign: Venom (Eddie Brock) enters play under ${ports.heroName(s, playerId)}'s control.`,
        "good",
      );
      return true;
    }
    case "smc:enhanced": {
      // Node 13: each player flips their S.H.I.E.L.D. Tech upgrade.
      if (!view) return true;
      const p = view.player.inPlay.find((q) =>
        includes(SM_SHIELD_TECH, q.code),
      );
      if (!p) return true;
      const before = p.code;
      p.code = ENHANCED[before];
      // The Enhanced Impact-Dampening Suit gives 1 more hit point; recorded
      // expert hit points are set after this step.
      const seat = st?.setup?.seats[seatIndex(s, playerId)];
      if (before === IMPACT_SUIT && seat?.hp === undefined) view.player.hp += 1;
      ports.log(
        s,
        `Reputation: ${ports.heroName(s, playerId)} flips ${name(before)} to its Enhanced side.`,
        "good",
      );
      return true;
    }
    case "smc:planning": {
      // Node 17: search your deck and discard pile for 1 copy of the
      // recorded card and add it to your hand.
      const code = st?.setup?.seats[seatIndex(s, playerId)]?.planning;
      if (!view || !code) return true;
      ports.revealHidden(s);
      const title = name(code);
      let found: Piece | undefined;
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((p) => name(p.code) === title);
        if (i < 0) continue;
        found = zone.splice(i, 1)[0];
        break;
      }
      if (found) view.player.hand.push(found);
      ports.shuffleDeck(s, playerId);
      ports.log(
        s,
        found
          ? `Planning Ahead: ${ports.heroName(s, playerId)} adds ${title} to their hand.`
          : `Planning Ahead: ${ports.heroName(s, playerId)} finds no copy of ${title}.`,
        found ? "good" : "info",
      );
      return true;
    }
    case "smc:offer": {
      // Nodes 21 and 25: each player may put a Helicarrier or a Symbiote
      // Suit from their collection into play.
      if (!view || over(s)) return true;
      const code = String(e.code);
      ports.choose(
        s,
        name(code),
        `Search your collection for ${name(code)} and put it into play under your control?`,
        [
          O(
            "put",
            `Put ${name(code)} into play`,
            [M("put", { code, playerId, actorId: playerId })],
            code,
          ),
          O("decline", "Decline", []),
        ],
      );
      return true;
    }
    case "smc:put": {
      if (!view || over(s)) return true;
      const p = ports.makePiece(s, String(e.code));
      p.ownerId = playerId;
      if (!ports.canPutIntoPlay(s, p)) return true;
      ports.putIntoPlay(s, p);
      ports.log(
        s,
        `${name(p.code)} enters play under ${ports.heroName(s, playerId)}'s control.`,
        "good",
      );
      return true;
    }
    case "smc:minions": {
      // Node 9: in player order, each player puts a minion from the
      // encounter deck or discard pile into play engaged with themself;
      // each who cannot is dealt a facedown encounter card.
      const [next, ...rest] = (e.remaining as string[]) || [];
      if (!next || over(s)) {
        ports.shuffleEncounter(s);
        return true;
      }
      const after = rest.length
        ? [M("minions", { remaining: rest, actorId: rest[0] })]
        : [M("minions", { remaining: [], actorId: next })];
      if (!alive(s, next)) {
        ports.queue(s, ...after);
        return true;
      }
      ports.revealHidden(s);
      const seen = new Set<string>();
      const options = [
        ...s.encounter.deck.map((p) => ({ p, zone: "encounter deck" })),
        ...s.encounter.discard.map((p) => ({ p, zone: "discard pile" })),
      ]
        .filter(({ p }) => card(p.code)?.type_code === "minion")
        .filter(({ p, zone }) => {
          const key = `${p.code}:${zone}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map(({ p, zone }) =>
          O(
            p.id,
            `${name(p.code)} (${zone})`,
            [
              M("minion", { id: p.id, playerId: next, actorId: next }),
              ...after,
            ],
            p.code,
          ),
        );
      if (!options.length) {
        ports.dealEncounter(s, next);
        ports.log(
          s,
          `Reputation: ${ports.heroName(s, next)} finds no minion and is dealt a facedown encounter card.`,
          "bad",
        );
        ports.queue(s, ...after);
        return true;
      }
      ports.choose(
        s,
        "Reputation",
        "Search the encounter deck and discard pile for a minion and put it into play engaged with you.",
        options,
      );
      return true;
    }
    case "smc:minion": {
      if (!view || over(s)) return true;
      const p = takeEncounter(s, String(e.id));
      if (!p) return true;
      ports.putMinion(s, p, playerId);
      ports.log(
        s,
        `Reputation: ${name(p.code)} enters play engaged with ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "smc:side-scheme": {
      // Node 17: the first player reveals a scenario-specific side scheme
      // from the encounter deck or discard pile, with 1 threat per player.
      if (!view || over(s)) return true;
      ports.revealHidden(s);
      const set = SCENARIO_SETS[s.villainId];
      const options = [
        ...s.encounter.deck.map((p) => ({ p, zone: "encounter deck" })),
        ...s.encounter.discard.map((p) => ({ p, zone: "discard pile" })),
      ]
        .filter(
          ({ p }) =>
            card(p.code)?.type_code === "side_scheme" &&
            !!set &&
            card(p.code)?.set_code === set,
        )
        .map(({ p, zone }) =>
          O(
            p.id,
            `${name(p.code)} (${zone})`,
            [M("side-reveal", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        );
      if (!options.length) {
        ports.shuffleEncounter(s);
        ports.log(
          s,
          "Reputation: there is no scenario-specific side scheme to reveal.",
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        "Reputation",
        "Reveal a scenario-specific side scheme from the encounter deck or discard pile. It gets 1 threat per player.",
        options,
      );
      return true;
    }
    case "smc:side-reveal": {
      if (!view || over(s)) return true;
      const p = takeEncounter(s, String(e.id));
      ports.shuffleEncounter(s);
      if (!p) return true;
      ports.log(
        s,
        `Reputation: ${ports.heroName(s, playerId)} reveals ${name(p.code)}.`,
        "bad",
      );
      ports.queue(
        s,
        E("reveal", { piece: p, actorId: playerId }),
        E("threat", { target: p.id, amount: s.playerCount }),
      );
      return true;
    }
    case "smc:facedown": {
      // Node 25 and the expert campaign's reset to full hit points.
      if (!view || over(s)) return true;
      const count = Number(e.count || 0);
      for (let i = 0; i < count; i++) ports.dealEncounter(s, playerId);
      ports.log(
        s,
        e.reset
          ? `Expert campaign: ${ports.heroName(s, playerId)} deals themself ${count} facedown encounter ${count === 1 ? "card" : "cards"} to reset to full hit points.`
          : `Reputation: ${ports.heroName(s, playerId)} is dealt a facedown encounter card.`,
        "bad",
      );
      return true;
    }
    case "smc:smear": {
      // When Revealed: 2 notoriety counters on Public Outcry, then remove
      // this card from the game; otherwise 2 threat on the main scheme.
      const outcry = outcries(s)[0];
      if (!outcry) {
        ports.queue(s, E("threat", { target: "main", amount: 2 }));
        ports.log(
          s,
          `${name(SMEAR_CAMPAIGN)}: Public Outcry is not in play; 2 threat is placed on the main scheme.`,
          "bad",
        );
        return true;
      }
      outcry.counters = (outcry.counters || 0) + 2;
      const p = takeEncounter(s, String(e.id));
      if (p) s.removed.push(p);
      ports.log(
        s,
        `${name(SMEAR_CAMPAIGN)}: 2 notoriety counters go on Public Outcry (${outcry.counters}), and the card is removed from the game.`,
        "bad",
      );
      return true;
    }
    case "smc:snitches": {
      // Attach to Venom (Eddie Brock). If you cannot, this card gains surge.
      const p = s.resolving.find((q) => q.id === e.id);
      if (!p) return true;
      const venom = venomInPlay(s);
      if (!venom) {
        ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, venom.id);
      ports.log(
        s,
        `${name(SNITCHES_GET_STITCHES)} attaches to Venom (Eddie Brock): villain attacks now target him.`,
        "bad",
      );
      return true;
    }
    case "smc:snitched": {
      if (toVictoryDisplay(s, String(e.card)))
        ports.log(
          s,
          `${name(SNITCHES_GET_STITCHES)}: Venom is defeated by the attack; he and ${name(SNITCHES_GET_STITCHES)} enter the victory display.`,
          "bad",
        );
      return true;
    }
    case "smc:snitches-pay": {
      const resource = String(e.resource) as Resource;
      ports.pay(
        s,
        2,
        [resource, resource],
        [
          E("exhaust", { id: e.venom }),
          M("snitches-discard", { id: e.id, playerId, actorId: playerId }),
        ],
        name(SNITCHES_GET_STITCHES),
        true,
      );
      return true;
    }
    case "smc:snitches-discard":
      if (s.attachments.some((p) => p.id === e.id)) {
        ports.discardPiece(s, String(e.id));
        ports.log(
          s,
          `${ports.heroName(s, playerId)} discards ${name(SNITCHES_GET_STITCHES)}.`,
          "good",
        );
      }
      return true;
    case "smc:outcry": {
      // Response: remove 1 notoriety counter; without counters, Public
      // Outcry leaves play for the victory display (Victory 1).
      const env = s.environments || [];
      const i = env.findIndex((p) => p.id === e.id);
      if (i < 0) return true;
      const p = env[i];
      p.counters = Math.max(0, (p.counters || 0) - 1);
      if (p.counters > 0) {
        ports.log(
          s,
          `Public Outcry: 1 notoriety counter is removed (${p.counters} left).`,
          "good",
        );
        return true;
      }
      env.splice(i, 1);
      (s.victoryDisplay ||= []).push(p);
      ports.log(
        s,
        "Public Outcry: its last notoriety counter is removed, and it enters the victory display.",
        "good",
      );
      return true;
    }
    case "smc:burglary": {
      // Back Alley Burglary: spend a physical resource or discard 1 random
      // card from your hand.
      if (!view) return true;
      const random = M("burglary-random", { playerId, actorId: playerId });
      if (!ports.canPay(s, 1, ["physical"])) {
        ports.queue(s, random);
        return true;
      }
      ports.choose(
        s,
        name(BACK_ALLEY_BURGLARY),
        "Spend a physical resource or discard 1 random card from your hand.",
        [
          O("pay", "Spend a physical resource", [
            M("burglary-pay", { playerId, actorId: playerId }),
          ]),
          ...(view.player.hand.length
            ? [O("random", "Discard 1 random card from your hand", [random])]
            : []),
        ],
      );
      return true;
    }
    case "smc:burglary-pay":
      ports.pay(s, 1, ["physical"], [], name(BACK_ALLEY_BURGLARY), false);
      return true;
    case "smc:burglary-random": {
      if (!view) return true;
      const hand = view.player.hand;
      if (!hand.length) return true;
      const p = hand[Math.floor(ports.random(s) * hand.length)];
      ports.discardFromHand(s, playerId, p.id);
      ports.log(
        s,
        `${name(BACK_ALLEY_BURGLARY)}: ${ports.heroName(s, playerId)} discards ${name(p.code)} at random.`,
        "bad",
      );
      return true;
    }
    case "smc:rails": {
      // Off the Rails: a speed counter; at the second, it is removed from
      // the game and each player discards the top 3 cards of their deck.
      const p = s.sideSchemes.find((q) => q.id === e.id);
      if (!st || !p) return true;
      st.speed ||= {};
      const count = (st.speed[p.id] || 0) + 1;
      st.speed[p.id] = count;
      ports.log(
        s,
        `${name(OFF_THE_RAILS)}: speed counter ${count} of ${SPEED_LIMIT}.`,
        "bad",
      );
      if (count < SPEED_LIMIT) return true;
      delete st.speed[p.id];
      ports.removeFromGame(s, p.id);
      for (const seat of seatsInOrder(s)) ports.mill(s, seat.id, 3);
      ports.log(
        s,
        `${name(OFF_THE_RAILS)} is removed from the game; each player discards the top 3 cards of their deck.`,
        "bad",
      );
      return true;
    }
    case "smc:navigator": {
      // Wrist Navigator: draw 1 card (Enhanced: draw 2, then discard 1).
      if (!view) return true;
      ports.draw(s, playerId, e.enhanced ? 2 : 1);
      ports.log(
        s,
        `${name(WRIST_NAVIGATOR)}: the attached card is defeated; ${ports.heroName(s, playerId)} draws ${e.enhanced ? "2 cards" : "1 card"} and it returns to their play area.`,
        "good",
      );
      if (e.enhanced)
        ports.queue(s, M("navigator-discard", { playerId, actorId: playerId }));
      return true;
    }
    case "smc:navigator-discard": {
      if (!view || !view.player.hand.length) return true;
      ports.choose(
        s,
        name(WRIST_NAVIGATOR),
        "Discard 1 card from your hand.",
        view.player.hand.map((p) =>
          O(
            p.id,
            name(p.code),
            [M("discard-hand", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "smc:discard-hand":
      if (view?.player.hand.some((p) => p.id === e.id))
        ports.discardFromHand(s, playerId, String(e.id));
      return true;
    case "smc:darts-pay":
      ports.pay(
        s,
        1,
        [],
        [M("darts-load", { id: e.id, playerId, actorId: playerId })],
        name(COMPACT_DARTS),
        true,
      );
      return true;
    case "smc:darts-load": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!st || !p) return true;
      p.counters = (p.counters || 0) + 3;
      (st.darts ||= {})[p.id] = s.round;
      ports.log(
        s,
        `${name(COMPACT_DARTS)}: 3 dart counters are placed (${p.counters}).`,
        "good",
      );
      return true;
    }
    case "smc:darts": {
      // Remove 1 dart counter: 1 damage to an enemy (Enhanced: to up to 2
      // different enemies).
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || (p.counters || 0) <= 0) return true;
      const enemies = ports.enemies(s);
      if (!enemies.length) return true;
      p.counters -= 1;
      ports.choose(
        s,
        name(COMPACT_DARTS),
        "Deal 1 damage to an enemy.",
        enemies.map((t) =>
          O(t.id, t.label, [
            E("damage", { target: t.id, amount: 1, source: p.id }),
            ...(enhanced(p) && enemies.length > 1
              ? [
                  M("darts-second", {
                    id: p.id,
                    first: t.id,
                    playerId,
                    actorId: playerId,
                  }),
                ]
              : []),
          ]),
        ),
      );
      return true;
    }
    case "smc:darts-second": {
      const others = ports.enemies(s).filter((t) => t.id !== e.first);
      if (!others.length) return true;
      ports.choose(
        s,
        name(COMPACT_DARTS_ENHANCED),
        "Deal 1 damage to a second enemy?",
        [
          ...others.map((t) =>
            O(t.id, t.label, [
              E("damage", { target: t.id, amount: 1, source: e.id }),
            ]),
          ),
          O("none", "No second enemy", []),
        ],
      );
      return true;
    }
    case "smc:knuckles": {
      // Discard the top card of the encounter deck; with no boost icons
      // (Enhanced: 1 or fewer) on it, stun that enemy.
      const { piece } = ports.discardTop(s);
      if (!piece) return true;
      const icons = card(piece.code)?.boost || 0;
      const stun = e.enhanced ? icons <= 1 : icons === 0;
      ports.log(
        s,
        `${name(SHOCK_KNUCKLES)}: ${name(piece.code)} is discarded with ${icons} boost ${icons === 1 ? "icon" : "icons"}.`,
        stun ? "good" : "info",
      );
      const target = String(e.target);
      const inPlay =
        target === s.villain?.id ||
        s.minions.some((m) => m.id === target) ||
        ports.enemies(s).some((t) => t.id === target);
      if (stun && inPlay)
        ports.queue(s, E("status", { target, status: "stunned" }));
      return true;
    }
    case "smc:gauntlet-ready": {
      ports.queue(s, E("ready", { target: "hero", actorId: playerId }));
      if (e.enhanced && st) {
        st.gauntlet ||= {};
        const key = phaseKey(s);
        const was = st.gauntlet[playerId];
        st.gauntlet[playerId] = { key, n: was?.key === key ? was.n + 1 : 1 };
      }
      return true;
    }
    case "smc:dampen-pay":
      ports.pay(
        s,
        1,
        [],
        [M("dampen", { playerId, actorId: playerId })],
        name(IMPACT_SUIT),
        true,
      );
      return true;
    case "smc:dampen":
      if (st) {
        (st.dampened ||= {})[playerId] = s.round;
        ports.log(
          s,
          `${name(IMPACT_SUIT)}: ${ports.heroName(s, playerId)} takes 1 less damage from each enemy attack this phase.`,
          "good",
        );
      }
      return true;
    case "smc:suit-mill":
      if (s.attack) (s.attack.interruptsUsed ||= []).push(String(e.id));
      if (view) ports.mill(s, playerId, 1);
      return true;
    default:
      return true;
  }
}
