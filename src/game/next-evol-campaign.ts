/**
 * The NeXt Evolution campaign (the rulebook's campaign rules and each
 * scenario's campaign instructions): the campaign's cards (40190–40204),
 * the per-game campaign setup each scenario's instructions call for, and the
 * facts its victory instructions record in the campaign log.
 *
 * - Each scenario the group chooses a campaign player side scheme not chosen
 *   before (the same one again when it replays a lost scenario). It does not
 *   count against the player side scheme limit; defeated, it flips to its
 *   campaign environment, which the players earn for the rest of the
 *   campaign once they win with it in play. Each chosen scheme adds its
 *   encounter card (40198–40203) to the encounter deck for the rest of the
 *   campaign.
 * - Lady Mastermind, Malice, Scrambler, Vanisher, Under Pressure and
 *   Overburdened are encounter cards; the catalog lists their faction as
 *   campaign. Safehouse and Pouches are player cards the environments give.
 * - Hope Summers (40204), a basic ally, is prohibited in campaign decks.
 * - Expert campaign: hit points carry over; before scenarios 2 and 4 a
 *   player heals to full by placing an acceleration token on the main
 *   scheme, before scenarios 3 and 5 by dealing themself a facedown
 *   encounter card. A player defeated in the last win rejoins that way.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import {
  BLACK_TOM,
  CREEPING_WILLOW,
  HOPE_SUMMERS,
  jugHope,
} from "./juggernaut.js";
import { TELEPORTED_AWAY } from "./mister-sinister.js";
import { MORLOCK } from "./morlock-siege.js";
import { STRYFES_GRASP } from "./stryfe.js";
import { controller, playerOrder, seatView } from "./team.js";
import type { SmCampaignPorts } from "./sm-campaign.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const ASSEMBLE_THE_TEAM = "40190a";
export const TEAM_ASSEMBLED = "40190b";
export const ESTABLISH_SAFEHOUSE = "40191a";
export const SAFEHOUSE_ESTABLISHED = "40191b";
export const GEAR_UP = "40192a";
export const GEARED_UP = "40192b";
export const MISSION_PREP = "40193a";
export const MISSION_PREPPED = "40193b";
export const PRACTICE_MANEUVERS = "40194a";
export const PRACTICED_MANEUVERS = "40194b";
export const PREPARE_DEFENSES = "40195a";
export const PREPARED_DEFENSES = "40195b";
export const POUCHES = "40196";
export const SAFEHOUSE = "40197";
export const LADY_MASTERMIND = "40198";
export const MALICE = "40199";
export const SCRAMBLER = "40200";
export const VANISHER = "40201";
export const UNDER_PRESSURE = "40202";
export const OVERBURDENED = "40203";
/** The basic ally the campaign prohibits in player decks. */
export const HOPE_SUMMERS_ALLY = "40204";
/** The campaign player side schemes, in the campaign log's order. */
export const NEC_SCHEMES = [
  ASSEMBLE_THE_TEAM,
  ESTABLISH_SAFEHOUSE,
  GEAR_UP,
  MISSION_PREP,
  PRACTICE_MANEUVERS,
  PREPARE_DEFENSES,
] as const;
/** The campaign environment on each scheme's other side. */
export const NEC_ENVIRONMENT: Readonly<Record<string, string>> = {
  [ASSEMBLE_THE_TEAM]: TEAM_ASSEMBLED,
  [ESTABLISH_SAFEHOUSE]: SAFEHOUSE_ESTABLISHED,
  [GEAR_UP]: GEARED_UP,
  [MISSION_PREP]: MISSION_PREPPED,
  [PRACTICE_MANEUVERS]: PRACTICED_MANEUVERS,
  [PREPARE_DEFENSES]: PREPARED_DEFENSES,
};
/** The encounter card in each scheme's row of the campaign log. */
export const NEC_ENCOUNTER_CARD: Readonly<Record<string, string>> = {
  [ASSEMBLE_THE_TEAM]: MALICE,
  [ESTABLISH_SAFEHOUSE]: VANISHER,
  [GEAR_UP]: OVERBURDENED,
  [MISSION_PREP]: SCRAMBLER,
  [PRACTICE_MANEUVERS]: LADY_MASTERMIND,
  [PREPARE_DEFENSES]: UNDER_PRESSURE,
};
export const NEC_ENVIRONMENTS = NEC_SCHEMES.map(
  (code) => NEC_ENVIRONMENT[code],
);
/** The environments that enter play with 1 counter and spend it on their
 * Action. */
export const NEC_ACTION_ENVIRONMENTS = [
  TEAM_ASSEMBLED,
  SAFEHOUSE_ESTABLISHED,
  GEARED_UP,
  MISSION_PREPPED,
] as const;
/** The counter each Action environment enters play with. */
export const NEC_COUNTER_NAME: Readonly<Record<string, string>> = {
  [TEAM_ASSEMBLED]: "assembly",
  [SAFEHOUSE_ESTABLISHED]: "safehouse",
  [GEARED_UP]: "pouch",
  [MISSION_PREPPED]: "prep",
};
/** The campaign's encounter cards. */
export const NEC_CAMPAIGN_ENCOUNTER_FACES = [
  LADY_MASTERMIND,
  MALICE,
  SCRAMBLER,
  VANISHER,
  UNDER_PRESSURE,
  OVERBURDENED,
] as const;
/** The cards revealed from the encounter deck with scripted text. */
export const NEC_CAMPAIGN_ENCOUNTER_CODES = [
  LADY_MASTERMIND,
  SCRAMBLER,
  VANISHER,
  OVERBURDENED,
] as const;
/** Every face with dedicated rules here. */
export const NEC_CAMPAIGN_SCRIPT_CODES = [
  ...NEC_SCHEMES,
  ...NEC_ENVIRONMENTS,
  SAFEHOUSE,
  ...NEC_CAMPAIGN_ENCOUNTER_FACES,
  HOPE_SUMMERS_ALLY,
] as const;

/** One player's campaign state for this game. */
export interface NecCampaignSeat {
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Expert campaign: this player heals to full hit points at setup (or
   * rejoins after being defeated): an acceleration token on the main scheme
   * before scenarios 2 and 4, a facedown encounter card before 3 and 5. */
  heal?: boolean;
}
/** The campaign setup of one scenario, built from the campaign log. */
export interface NecCampaignSetup {
  campaign: "next_evol";
  /** The expert campaign (persistent damage and its setup steps). */
  expert: boolean;
  /** The scenario's position in the campaign (0–4). */
  stage: number;
  /** By seat, in team order. */
  seats: NecCampaignSeat[];
  /** The campaign player side scheme chosen for this scenario. */
  scheme: string;
  /** Every scheme marked as chosen in the campaign log, this one included:
   * each adds its encounter card. */
  chosen: string[];
  /** The campaign environments marked "Earned". */
  earned: string[];
  /** "Marauders Defeated": villain titles (On the Run). */
  marauders: string[];
  /** "Morlocks Saved" (On the Run). */
  morlocks: number;
  /** The damage recorded for Hope Summers in the previous scenario (Mister
   * Sinister and Stryfe). */
  hopeDamage?: number;
}
export interface NecCampaignState {
  expert: boolean;
  /** This game's campaign setup, as built from the campaign log. */
  setup?: NecCampaignSetup;
}
/** The facts the scenario's victory instructions record. */
export interface NecCampaignOutcome {
  /** Morlock Siege: the title of each villain under Routed. */
  marauders: string[];
  /** Morlock Siege: the Morlock allies still in play. */
  morlocks: number;
  /** The campaign environments in play. */
  earned: string[];
  /** Juggernaut and Mister Sinister: the damage on Hope Summers. */
  hopeDamage?: number;
  /** By seat. */
  remainingHP: number[];
  defeated: boolean[];
}
export interface NecCampaignPorts extends SmCampaignPorts {
  /** Put a player side scheme into play with its printed threat. */
  enterPlayerScheme(s: GameState, p: Piece): void;
  /** The characters an upgrade that attaches may attach to now (active
   * player); empty for an upgrade that does not attach. */
  attachTargets(s: GameState, p: Piece): { id: string; label: string }[];
  /** Put an owned card into play under the active player's control,
   * attached to `target` when it attaches. */
  putCard(s: GameState, p: Piece, target?: string): void;
  /** Give a character a tough status card. */
  giveTough(s: GameState, id: string): void;
  /** Attach Malice to an ally, who becomes a Possessed minion engaged with
   * its controller. */
  possess(s: GameState, malice: Piece, allyId: string): void;
  /** Deal this encounter card to the player as a facedown encounter card. */
  dealCard(s: GameState, p: Piece, playerId: string): void;
  /** The villain's current activation gets 1 additional boost card. */
  additionalBoost(s: GameState): void;
  /** Return a card in play to its owner's hand. */
  returnToHand(s: GameState, id: string): void;
}

const M = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `nec:${name}`,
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
const plain = (text?: string | null) =>
  (text || "").replace(/<[^>]*>/g, "").replace(/\[\[([^\]]+)\]\]/g, "$1");
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
const traitsOf = (code: string) =>
  (card(code)?.traits || "")
    .replace(/\.$/, "")
    .split(/\.\s*/)
    .map((t) => t.trim())
    .filter(Boolean);
const hasTrait = (code: string, trait: string) =>
  traitsOf(code).includes(trait);
/** A Permanent card cannot leave play. */
const permanent = (code: string) =>
  /(?:^|[.\n])\s*Permanent\b/.test(plain(card(code)?.text));
/** The printed cost, 0 for a card without one. */
const printedCost = (code: string) => {
  const cost = card(code)?.cost;
  return typeof cost === "number" ? cost : 0;
};
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 || word === "damage" || word === "threat" ? "" : "s"}`;
/** The first player, or the next player in order once they are defeated. */
function firstPlayer(s: GameState): string | undefined {
  if (alive(s, s.firstPlayerId)) return s.firstPlayerId;
  return playerOrder(s).find((seat) => !seat.eliminated)?.id;
}
const seatsInOrder = (s: GameState) =>
  playerOrder(s).filter((seat) => !seat.eliminated);
/** An encounter card of the campaign: no player owns it. */
function encounterPiece(s: GameState, code: string, ports: NecCampaignPorts) {
  const p = ports.makePiece(s, code);
  delete p.ownerId;
  return p;
}
/** Take this encounter card out of the encounter deck or discard pile, or
 * make it when the set is not in the game. */
function findEncounter(
  s: GameState,
  code: string,
  ports: NecCampaignPorts,
): Piece {
  for (const zone of [s.encounter.deck, s.encounter.discard]) {
    const i = zone.findIndex((p) => p.code === code);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return encounterPiece(s, code, ports);
}
/** The campaign environments in play. */
export function necCampaignEnvironments(s: GameState): Piece[] {
  return (s.environments || []).filter((p) =>
    includes(NEC_ENVIRONMENTS, p.code),
  );
}
const environmentIn = (s: GameState, code: string) =>
  necCampaignEnvironments(s).some((p) => p.code === code && live(s, p));

/** The campaign's encounter cards, whatever faction the catalog gives them. */
export function necCampaignEncounterFace(code: string): boolean {
  return includes(NEC_CAMPAIGN_ENCOUNTER_FACES, code);
}
/** The campaign player side schemes and environments are removed from the
 * game when they leave play. */
export function necCampaignRemovedOnLeave(code: string): boolean {
  return includes(NEC_SCHEMES, code) || includes(NEC_ENVIRONMENTS, code);
}
/** "This scheme does not count against the player side scheme limit." */
export function necCampaignCountsAgainstLimit(p: Piece): boolean {
  return !includes(NEC_SCHEMES, p.code);
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built: Hope Summers leaves the deck and the
 * expert campaign's hit points apply. */
export function necCampaignSeatSetup(
  s: GameState,
  setup: NecCampaignSetup | undefined,
  index: number,
): void {
  if (setup?.campaign !== "next_evol") return;
  s.necCampaign ||= { expert: setup.expert, setup: structuredClone(setup) };
  s.player.deck = s.player.deck.filter((p) => p.code !== HOPE_SUMMERS_ALLY);
  const seat = setup.seats[index] || {};
  if (seat.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** On the Run: the villains recorded as Marauders Defeated leave the game
 * before Gotta Get Away's Setup chooses the villain. */
export function necCampaignExcludedMarauders(s: GameState): string[] {
  const setup = s.necCampaign?.setup;
  return setup?.stage === 1 ? [...setup.marauders] : [];
}

/** Setup, after the scenario's own: the earned environments enter play. The
 * other steps wait for the scenario's setup (necCampaignSetupEffects). */
export function necCampaignEncounterSetup(
  s: GameState,
  setup: NecCampaignSetup | undefined,
  ports: NecCampaignPorts,
): void {
  if (setup?.campaign !== "next_evol" || setup.stage === 0) return;
  // Expert campaign (On the Run, Mister Sinister): each player who heals to
  // full places an acceleration token on the main scheme.
  const tokens =
    setup.expert && setup.stage % 2 === 1
      ? setup.seats.filter((seat) => seat.heal).length
      : 0;
  if (tokens) {
    s.encounter.acceleration += tokens;
    ports.log(
      s,
      `Expert campaign: ${tokens} acceleration ${tokens === 1 ? "token goes" : "tokens go"} on the main scheme for the players who heal to full.`,
      "bad",
    );
  }
  const earned = setup.earned.filter((code) =>
    includes(NEC_ENVIRONMENTS, code),
  );
  for (const code of earned) {
    const p = encounterPiece(s, code, ports);
    if (includes(NEC_ACTION_ENVIRONMENTS, code)) p.counters = 1;
    ports.putEnvironment(s, p);
  }
  if (earned.length)
    ports.log(
      s,
      `Campaign: ${earned.map(name).join(", ")} ${earned.length === 1 ? "enters" : "enter"} play (earned).`,
      "good",
    );
}

/** Setup steps after the scenario's own setup and the opening hands, in the
 * order of each scenario's campaign instructions; the chosen player side
 * scheme and the encounter cards follow, then the expert campaign's
 * healing. */
export function necCampaignSetupEffects(s: GameState): Effect[] {
  const setup = s.necCampaign?.setup;
  if (!setup) return [];
  const first = firstPlayer(s);
  if (!first) return [];
  const step = (type: string, fields: Record<string, unknown> = {}) =>
    M(type, { actorId: first, ...fields });
  const effects: Effect[] = [];
  switch (setup.stage) {
    case 1:
      if (setup.morlocks > 0)
        effects.push(step("morlocks", { n: setup.morlocks }));
      if (setup.earned.length) effects.push(step("tough"));
      break;
    case 2:
      effects.push(step("momentum"), step("black-tom"));
      break;
    case 3:
      effects.push(step("teleported"));
      if (setup.hopeDamage)
        effects.push(
          step("hope", { amount: setup.hopeDamage, scheme: TELEPORTED_AWAY }),
        );
      break;
    case 4:
      effects.push(step("grasp"));
      if (setup.hopeDamage)
        effects.push(
          step("hope", { amount: setup.hopeDamage, scheme: STRYFES_GRASP }),
        );
      effects.push(
        step("stryfe-discard", {
          remaining: seatsInOrder(s).map((seat) => seat.id),
        }),
        step("recycle"),
      );
      break;
  }
  effects.push(step("scheme"));
  // Expert campaign (Juggernaut, Stryfe): each player who heals to full
  // deals themself a facedown encounter card.
  if (setup.expert && setup.stage > 0 && setup.stage % 2 === 0)
    setup.seats.forEach((seat, i) => {
      const player = s.players[i];
      if (seat.heal && player && !player.eliminated)
        effects.push(
          M("heal-facedown", { playerId: player.id, actorId: player.id }),
        );
    });
  return effects;
}

// ---------------------------------------------------------------------------
// The campaign player side schemes and their environments
// ---------------------------------------------------------------------------

/** When Defeated: the campaign player side scheme flips and its environment
 * enters play (with 1 counter for those with an Action). True when it
 * flipped instead of leaving play. */
export function necCampaignSchemeFlips(
  s: GameState,
  p: Piece,
  ports: NecCampaignPorts,
): boolean {
  const back = NEC_ENVIRONMENT[p.code];
  if (!back || !live(s, p)) return false;
  const i = s.sideSchemes.findIndex((q) => q.id === p.id);
  if (i < 0) return false;
  s.sideSchemes.splice(i, 1);
  const front = p.code;
  p.code = back;
  p.counters = includes(NEC_ACTION_ENVIRONMENTS, back) ? 1 : 0;
  p.damage = 0;
  p.exhausted = false;
  delete p.ownerId;
  delete p.playerSideSchemeController;
  delete p.pendingDefeat;
  delete p.accelerationTokens;
  ports.putEnvironment(s, p);
  ports.log(
    s,
    `${name(front)} is defeated: it flips and ${name(back)} enters play.`,
    "good",
  );
  return true;
}

/** Practiced Maneuvers: each event with a printed cost of 3 or more costs 1
 * less. */
export function necCampaignCostReduction(s: GameState, c: Card): number {
  return c.type_code === "event" &&
    typeof c.cost === "number" &&
    c.cost >= 3 &&
    environmentIn(s, PRACTICED_MANEUVERS)
    ? 1
    : 0;
}
/** Prepared Defenses: each hero gets +1 DEF. */
export function necCampaignHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player?.form !== "hero" || !environmentIn(s, PREPARED_DEFENSES))
    return stats;
  return { ...stats, defense: stats.defense + 1 };
}
/** Prepared Defenses: each hero gains retaliate 1. */
export function necCampaignHeroRetaliate(s: GameState): number {
  return s.player?.form === "hero" && environmentIn(s, PREPARED_DEFENSES)
    ? 1
    : 0;
}

/** The environments' Actions (any player) and Safehouse's Alter-Ego Action
 * (any player, once per round each). */
export function necCampaignAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<NecCampaignPorts, "heroName">,
): Option[] {
  if (over(s) || s.phase !== "player") return [];
  const playerId = s.activePlayerId;
  const env = necCampaignEnvironments(s).find((p) => p.id === id);
  if (env) {
    if (
      !includes(NEC_ACTION_ENVIRONMENTS, env.code) ||
      !live(s, env) ||
      (env.counters || 0) <= 0
    )
      return [];
    const effect: Record<string, string> = {
      [TEAM_ASSEMBLED]:
        "each player may put an ally costing 3 or less into play from their deck or discard pile",
      [SAFEHOUSE_ESTABLISHED]:
        "the first player puts the Safehouse support into play",
      [GEARED_UP]: "each player shuffles a Pouches into their deck",
      [MISSION_PREPPED]:
        "each player puts an upgrade costing 2 or less into play from their deck or discard pile",
    };
    return [
      O(
        "nec-environment",
        `Action · Remove 1 ${NEC_COUNTER_NAME[env.code]} counter → ${effect[env.code]}`,
        [M("environment", { id: env.id, playerId, actorId: playerId })],
        env.code,
      ),
    ];
  }
  const safehouse = s.players
    .flatMap((seat) => seatView(s, seat.id).player.inPlay)
    .find((p) => p.id === id && p.code === SAFEHOUSE);
  if (
    !safehouse ||
    !live(s, safehouse) ||
    s.player.form !== "alter" ||
    s.flags.necSafehouseRound === s.round
  )
    return [];
  const who = s.playerCount > 1 ? ` · ${ports.heroName(s, playerId)}` : "";
  return [
    O(
      "nec-safehouse-heal",
      `Alter-Ego Action · Safehouse: heal 2 damage from your identity${who}`,
      [M("safehouse", { choice: "heal", playerId, actorId: playerId })],
      SAFEHOUSE,
    ),
    O(
      "nec-safehouse-draw",
      `Alter-Ego Action · Safehouse: draw 1 card${who}`,
      [M("safehouse", { choice: "draw", playerId, actorId: playerId })],
      SAFEHOUSE,
    ),
  ];
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Lady Mastermind, Scrambler, Vanisher and Overburdened. */
export function necCampaignReveal(s: GameState, p: Piece): Effect[] | null {
  if (!includes(NEC_CAMPAIGN_ENCOUNTER_CODES, p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  const fields = { id: p.id, playerId, actorId: playerId };
  switch (p.code) {
    case LADY_MASTERMIND:
      return [M("mastermind", fields)];
    case SCRAMBLER:
      return [M("scrambler", fields)];
    case VANISHER:
      return [M("vanisher", fields)];
    case OVERBURDENED:
      return [M("overburdened", fields)];
    default:
      return [];
  }
}
/** Boost abilities: Lady Mastermind, Vanisher, Under Pressure and
 * Overburdened. */
export function necCampaignBoost(s: GameState, p: Piece): Effect[] | null {
  if (
    ![LADY_MASTERMIND, VANISHER, UNDER_PRESSURE, OVERBURDENED].includes(p.code)
  )
    return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.attack?.targetPlayerId || s.activePlayerId;
  const fields = { id: p.id, playerId, actorId: playerId };
  switch (p.code) {
    case LADY_MASTERMIND:
      return [M("discard-event", fields)];
    case VANISHER:
      return [M("vanisher", fields)];
    case UNDER_PRESSURE:
      return [M("pressure", { id: p.id })];
    case OVERBURDENED:
      return [M("overburdened", fields)];
    default:
      return [];
  }
}
/** Malice (When Defeated): it attaches to the non-Psionic ally with the
 * highest cost. */
export function necCampaignMinionDefeated(s: GameState, m: Piece): Effect[] {
  if (m.code !== MALICE || isTextBlank(s, m)) return [];
  const first = firstPlayer(s);
  return first
    ? [M("malice", { id: m.id, actorId: s.activePlayerId || first })]
    : [];
}

// ---------------------------------------------------------------------------
// Hope Summers (40204)
// ---------------------------------------------------------------------------

/** Hope Summers (Response): after you play her from your hand, search your
 * deck for a Superpower card. Null for every other ally. */
export function necCampaignAllyEntered(
  s: GameState,
  p: Piece,
  fromHand: boolean,
): Effect[] | null {
  if (p.code !== HOPE_SUMMERS_ALLY) return null;
  const owner = controller(s, p.id)?.id || p.ownerId || s.activePlayerId;
  if (!fromHand || !live(s, p) || !alive(s, owner)) return [];
  return [
    E("optional", {
      actorId: owner,
      title: name(HOPE_SUMMERS_ALLY),
      text: "Search your deck for a Superpower card and add it to your hand?",
      effects: [M("hope-search", { playerId: owner, actorId: owner })],
      image: HOPE_SUMMERS_ALLY,
      sourceId: p.id,
    }),
  ];
}
/** Hope Summers gains each trait on your identity. */
export function necCampaignHasTrait(
  s: GameState,
  target: string,
  trait: string,
  identityHas: (target: string, trait: string) => boolean,
): boolean {
  for (const seat of s.players) {
    const hope = seatView(s, seat.id).player.inPlay.find(
      (p) => p.id === target && p.code === HOPE_SUMMERS_ALLY,
    );
    if (hope)
      return (
        live(s, hope) &&
        !seat.eliminated &&
        identityHas(`hero:${seat.id}`, trait)
      );
  }
  return false;
}

// ---------------------------------------------------------------------------
// Outcome
// ---------------------------------------------------------------------------

/** The facts the victory instructions record, read from the final table. */
export function necCampaignOutcome(s: GameState): NecCampaignOutcome {
  const marauders = [
    ...new Set((s.morlockSiege?.routed || []).map((p) => name(p.code))),
  ];
  const morlocks = s.players.reduce(
    (n, seat) =>
      n +
      seatView(s, seat.id).player.inPlay.filter((p) => p.code === MORLOCK)
        .length,
    0,
  );
  const earned = [
    ...new Set(necCampaignEnvironments(s).map((p) => p.code)),
  ].sort((a, b) => NEC_ENVIRONMENTS.indexOf(a) - NEC_ENVIRONMENTS.indexOf(b));
  const hope = jugHope(s)?.piece;
  return {
    marauders,
    morlocks,
    earned,
    ...(hope ? { hopeDamage: hope.damage || 0 } : {}),
    remainingHP: s.players.map((seat) => seatView(s, seat.id).player.hp),
    defeated: s.players.map((seat) => !!seat.eliminated),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

function uniqueByCode(pieces: Piece[]): Piece[] {
  const seen = new Set<string>();
  return pieces.filter((p) => {
    if (seen.has(p.code)) return false;
    seen.add(p.code);
    return true;
  });
}
/** Take an owned card out of its owner's deck or discard pile. */
function takeOwned(s: GameState, playerId: string, id: string) {
  const player = seatView(s, playerId).player;
  for (const zone of [player.deck, player.discard]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return undefined;
}

export function resolveNecCampaignEffect(
  s: GameState,
  e: Effect,
  ports: NecCampaignPorts,
): boolean {
  if (!e.type.startsWith("nec:")) return false;
  const setup = s.necCampaign?.setup;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
  const first = firstPlayer(s);
  switch (e.type) {
    // ----------------------------------------------------------- setup
    case "nec:morlocks": {
      // On the Run: for each Morlock saved, a player the group chooses
      // searches their deck for one card.
      const n = Number(e.n || 0);
      const seats = seatsInOrder(s);
      if (n <= 0 || !seats.length || over(s)) return true;
      const next = n > 1 ? [M("morlocks", { n: n - 1, actorId: first })] : [];
      const search = (id: string) => [
        M("morlock-search", { playerId: id, actorId: id }),
        ...next,
      ];
      if (seats.length === 1) {
        ports.queue(s, ...search(seats[0].id));
        return true;
      }
      ports.choose(
        s,
        "Morlocks Saved",
        `Campaign: choose a player to search their deck for one card (${plural(n, "Morlock")} saved still to resolve).`,
        seats.map((seat) =>
          O(
            seat.id,
            `${ports.heroName(s, seat.id)} searches their deck`,
            search(seat.id),
          ),
        ),
      );
      return true;
    }
    case "nec:morlock-search": {
      if (!view || over(s)) return true;
      ports.revealHidden(s);
      const cards = uniqueByCode(view.player.deck);
      if (!cards.length) {
        ports.shuffleDeck(s, playerId);
        return true;
      }
      ports.choose(
        s,
        "Morlocks Saved",
        "Search your deck for one card and add it to your hand. Your deck is shuffled.",
        cards.map((p) =>
          O(
            p.id,
            name(p.code),
            [
              M("take-from-deck", {
                id: p.id,
                playerId,
                source: "Morlocks Saved",
              }),
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:take-from-deck": {
      if (!view) return true;
      const i = view.player.deck.findIndex((p) => p.id === e.id);
      if (i >= 0) {
        const [p] = view.player.deck.splice(i, 1);
        view.player.hand.push(p);
        ports.log(
          s,
          `${String(e.source)}: ${ports.heroName(s, playerId)} adds ${name(p.code)} to their hand.`,
          "good",
        );
      }
      ports.shuffleDeck(s, playerId);
      return true;
    }
    case "nec:tough": {
      // On the Run: with an earned environment, each enemy gets a tough
      // status card.
      const enemies = ports.enemies(s);
      for (const enemy of enemies) ports.giveTough(s, enemy.id);
      if (enemies.length)
        ports.log(
          s,
          "Campaign: each enemy gets a tough status card (earned environment).",
          "bad",
        );
      return true;
    }
    case "nec:momentum": {
      // Juggernaut: 1 momentum counter for each campaign environment.
      const n = necCampaignEnvironments(s).length;
      if (!n || !s.villain || s.villainId !== "juggernaut") return true;
      s.villain.counters = (s.villain.counters || 0) + n;
      ports.log(
        s,
        `Campaign: Juggernaut gets ${plural(n, "momentum counter")}, 1 for each campaign environment in play.`,
        "bad",
      );
      return true;
    }
    case "nec:black-tom": {
      // Juggernaut: Black Tom Cassidy and 1 Creeping Willow, shuffled
      // together, are dealt one to each player as facedown encounter cards;
      // a card left over is shuffled into the encounter deck.
      const pair = [
        findEncounter(s, BLACK_TOM, ports),
        findEncounter(s, CREEPING_WILLOW, ports),
      ];
      if (ports.random(s) < 0.5) pair.reverse();
      const seats = seatsInOrder(s);
      pair.forEach((p, i) => {
        if (seats[i]) ports.dealCard(s, p, seats[i].id);
        else s.encounter.deck.push(p);
      });
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `Campaign: Black Tom Cassidy and Creeping Willow are shuffled together and dealt as facedown encounter cards${seats.length < 2 ? "; the other one is shuffled into the encounter deck" : ""}.`,
        "bad",
      );
      return true;
    }
    case "nec:teleported": {
      // Mister Sinister: Teleported Away enters play with 1 additional threat
      // for each campaign environment.
      let p = s.sideSchemes.find((q) => q.code === TELEPORTED_AWAY);
      if (!p) {
        p = findEncounter(s, TELEPORTED_AWAY, ports);
        ports.enterSideScheme(s, p);
      }
      const n = necCampaignEnvironments(s).length;
      p.counters = (p.counters || 0) + n;
      ports.log(
        s,
        `Campaign: Teleported Away enters play${n ? ` with ${n} additional threat, 1 for each campaign environment` : ""}.`,
        "bad",
      );
      return true;
    }
    case "nec:grasp": {
      // Stryfe: 1 threat on Stryfe's Grasp for each campaign environment.
      const grasp = s.sideSchemes.find((q) => q.code === STRYFES_GRASP);
      const n = necCampaignEnvironments(s).length;
      if (!grasp || !n) return true;
      grasp.counters = (grasp.counters || 0) + n;
      ports.log(
        s,
        `Campaign: ${plural(n, "threat")} on Stryfe's Grasp, 1 for each campaign environment in play.`,
        "bad",
      );
      return true;
    }
    case "nec:hope": {
      // The players choose: Hope Summers's recorded damage on her, or as
      // much threat on the scheme.
      const amount = Number(e.amount || 0);
      const hope = jugHope(s)?.piece;
      const scheme = s.sideSchemes.find((q) => q.code === e.scheme);
      if (amount <= 0 || over(s)) return true;
      const options = [
        ...(hope
          ? [
              O(
                "hope",
                `Place ${amount} damage on Hope Summers`,
                [M("hope-damage", { amount })],
                HOPE_SUMMERS,
              ),
            ]
          : []),
        ...(scheme
          ? [
              O(
                "threat",
                `Place ${amount} threat on ${name(scheme.code)}`,
                [M("hope-threat", { amount, id: scheme.id })],
                scheme.code,
              ),
            ]
          : []),
      ];
      if (options.length === 1) ports.queue(s, ...options[0].effects);
      else if (options.length)
        ports.choose(
          s,
          "Hope Summers",
          `Campaign: place the ${amount} damage recorded for Hope Summers on her, or that much threat on ${name(String(e.scheme))}.`,
          options,
        );
      return true;
    }
    case "nec:hope-damage": {
      const hope = jugHope(s)?.piece;
      const amount = Number(e.amount || 0);
      if (!hope || amount <= 0) return true;
      hope.damage = (hope.damage || 0) + amount;
      ports.log(
        s,
        `Campaign: ${plural(amount, "damage")} is placed on Hope Summers.`,
        "bad",
      );
      return true;
    }
    case "nec:hope-threat": {
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      const amount = Number(e.amount || 0);
      if (!scheme || amount <= 0) return true;
      scheme.counters = (scheme.counters || 0) + amount;
      ports.log(
        s,
        `Campaign: ${plural(amount, "threat")} is placed on ${name(scheme.code)} instead of damage on Hope Summers.`,
        "bad",
      );
      return true;
    }
    case "nec:stryfe-discard": {
      // Stryfe: in player order, each player discards encounter cards until
      // a minion or a Psionic attachment, and reveals it.
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!remaining.length || over(s)) return true;
      const [who, ...rest] = remaining;
      let found: Piece | undefined;
      let discarded = 0;
      for (let guard = 0; guard < 200; guard++) {
        const top = ports.discardTop(s);
        if (!top.piece) break;
        discarded++;
        const c = card(top.piece.code);
        if (
          c?.type_code === "minion" ||
          (c?.type_code === "attachment" && hasTrait(top.piece.code, "Psionic"))
        ) {
          found = top.piece;
          break;
        }
        if (top.emptied) break;
      }
      ports.log(
        s,
        found
          ? `Campaign: ${ports.heroName(s, who)} discards ${plural(discarded, "encounter card")} and reveals ${name(found.code)}.`
          : `Campaign: ${ports.heroName(s, who)} discards ${plural(discarded, "encounter card")} without finding a minion or a Psionic attachment.`,
        "bad",
      );
      ports.queue(
        s,
        ...(found
          ? [M("reveal", { id: found.id, playerId: who, actorId: who })]
          : []),
        ...(rest.length
          ? [M("stryfe-discard", { remaining: rest, actorId: rest[0] })]
          : []),
      );
      return true;
    }
    case "nec:reveal": {
      const i = s.encounter.discard.findIndex((p) => p.id === e.id);
      if (i < 0 || !view) return true;
      ports.reveal(s, s.encounter.discard[i], playerId);
      return true;
    }
    case "nec:recycle": {
      // Stryfe: the encounter discard pile is shuffled into the deck.
      const pile = s.encounter.discard.splice(0);
      s.encounter.deck.push(...pile);
      ports.shuffleEncounter(s);
      if (pile.length)
        ports.log(
          s,
          "Campaign: the encounter discard pile is shuffled into the encounter deck.",
          "info",
        );
      return true;
    }
    case "nec:scheme": {
      // The chosen campaign player side scheme enters play; each chosen
      // scheme's encounter card joins the encounter deck.
      if (!setup || over(s)) return true;
      if (includes(NEC_SCHEMES, setup.scheme) && first) {
        const p = ports.makePiece(s, setup.scheme);
        p.ownerId = first;
        ports.enterPlayerScheme(s, p);
      }
      const added = setup.chosen
        .map((code) => NEC_ENCOUNTER_CARD[code])
        .filter(Boolean);
      for (const code of added)
        s.encounter.deck.push(encounterPiece(s, code, ports));
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `Campaign: ${name(setup.scheme)} enters play${added.length ? `; ${added.map(name).join(", ")} ${added.length === 1 ? "is" : "are"} shuffled into the encounter deck` : ""}.`,
        "info",
      );
      return true;
    }
    case "nec:heal-facedown": {
      // Expert campaign (Juggernaut, Stryfe): a facedown encounter card.
      if (!view || over(s)) return true;
      ports.dealEncounter(s, playerId);
      ports.log(
        s,
        `Expert campaign: ${ports.heroName(s, playerId)} deals themself a facedown encounter card to heal to full hit points.`,
        "bad",
      );
      return true;
    }
    // --------------------------------------------------- environments
    case "nec:environment": {
      const env = necCampaignEnvironments(s).find((p) => p.id === e.id);
      if (!env || !live(s, env) || (env.counters || 0) <= 0 || over(s))
        return true;
      env.counters -= 1;
      ports.log(
        s,
        `${name(env.code)}: ${ports.heroName(s, playerId)} removes its ${NEC_COUNTER_NAME[env.code]} counter.`,
        "good",
      );
      const seats = seatsInOrder(s);
      switch (env.code) {
        case TEAM_ASSEMBLED:
          ports.queue(
            s,
            ...seats.map((seat) =>
              M("team", { playerId: seat.id, actorId: seat.id }),
            ),
          );
          break;
        case SAFEHOUSE_ESTABLISHED:
          if (first)
            ports.queue(
              s,
              M("safehouse-put", { playerId: first, actorId: first }),
            );
          break;
        case GEARED_UP:
          for (const seat of seats) {
            const p = ports.makePiece(s, POUCHES);
            p.ownerId = seat.id;
            seatView(s, seat.id).player.deck.push(p);
            ports.shuffleDeck(s, seat.id);
          }
          ports.log(
            s,
            `${name(GEARED_UP)}: each player shuffles a Pouches into their deck.`,
            "good",
          );
          break;
        case MISSION_PREPPED:
          ports.queue(
            s,
            ...seats.map((seat) =>
              M("prep", { playerId: seat.id, actorId: seat.id }),
            ),
          );
          break;
      }
      return true;
    }
    case "nec:team": {
      // Team Assembled: this player may put an ally with a printed cost of 3
      // or less into play from their deck or discard pile.
      if (!view || over(s)) return true;
      ports.revealHidden(s);
      const allies = uniqueByCode(
        [...view.player.deck, ...view.player.discard].filter((p) => {
          const c = card(p.code);
          return (
            c?.type_code === "ally" &&
            typeof c.cost === "number" &&
            c.cost <= 3 &&
            ports.canPutIntoPlay(s, p)
          );
        }),
      );
      ports.choose(
        s,
        name(TEAM_ASSEMBLED),
        "You may put an ally with a printed cost of 3 or less into play from your deck or discard pile.",
        [
          ...allies.map((p) =>
            O(
              p.id,
              `Put ${name(p.code)} into play`,
              [M("put", { id: p.id, playerId, source: TEAM_ASSEMBLED })],
              p.code,
            ),
          ),
          O("none", "Do not put an ally into play", [
            M("shuffle-deck", { playerId }),
          ]),
        ],
      );
      return true;
    }
    case "nec:prep": {
      // Mission Prepped: this player puts an upgrade with a printed cost of
      // 2 or less into play from their deck or discard pile.
      if (!view || over(s)) return true;
      ports.revealHidden(s);
      const upgrades = uniqueByCode(
        [...view.player.deck, ...view.player.discard].filter((p) => {
          const c = card(p.code);
          return (
            c?.type_code === "upgrade" &&
            typeof c.cost === "number" &&
            c.cost <= 2 &&
            ports.canPutIntoPlay(s, p)
          );
        }),
      );
      if (!upgrades.length) {
        ports.shuffleDeck(s, playerId);
        ports.log(
          s,
          `${name(MISSION_PREPPED)}: ${ports.heroName(s, playerId)} has no upgrade with a printed cost of 2 or less to put into play.`,
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        name(MISSION_PREPPED),
        "Put an upgrade with a printed cost of 2 or less into play from your deck or discard pile.",
        upgrades.map((p) =>
          O(
            p.id,
            `Put ${name(p.code)} into play`,
            [M("put", { id: p.id, playerId, source: MISSION_PREPPED })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:put": {
      // Put the chosen card into play (choosing what it attaches to), then
      // shuffle the searched deck.
      if (!view || over(s)) return true;
      const player = view.player;
      const p = [...player.deck, ...player.discard].find((q) => q.id === e.id);
      if (!p || !ports.canPutIntoPlay(s, p)) {
        ports.shuffleDeck(s, playerId);
        return true;
      }
      const targets = /Attach to/i.test(card(p.code)?.text || "")
        ? ports.attachTargets(s, p)
        : [];
      if (targets.length > 1 && !e.target) {
        ports.choose(
          s,
          name(p.code),
          `Choose what ${name(p.code)} attaches to.`,
          targets.map((t) =>
            O(t.id, t.label, [M("put", { ...e, target: t.id })]),
          ),
        );
        return true;
      }
      const target = e.target ? String(e.target) : targets[0]?.id;
      takeOwned(s, playerId, p.id);
      p.ownerId ||= playerId;
      ports.putCard(s, p, target);
      ports.shuffleDeck(s, playerId);
      ports.log(
        s,
        `${name(String(e.source))}: ${ports.heroName(s, playerId)} puts ${name(p.code)} into play.`,
        "good",
      );
      return true;
    }
    case "nec:shuffle-deck":
      if (view) ports.shuffleDeck(s, playerId);
      return true;
    case "nec:safehouse-put": {
      // Safehouse Established: the first player puts the Safehouse support
      // into play under their control.
      if (!view || over(s)) return true;
      const p = ports.makePiece(s, SAFEHOUSE);
      p.ownerId = playerId;
      if (!ports.canPutIntoPlay(s, p)) return true;
      ports.putCard(s, p);
      ports.log(
        s,
        `${name(SAFEHOUSE_ESTABLISHED)}: Safehouse enters play under ${ports.heroName(s, playerId)}'s control.`,
        "good",
      );
      return true;
    }
    case "nec:safehouse": {
      // Safehouse (Alter-Ego Action, once per round per player): heal 2
      // damage from your identity or draw 1 card.
      if (!view || over(s) || view.player.form !== "alter") return true;
      if (s.flags.necSafehouseRound === s.round) return true;
      s.flags.necSafehouseRound = s.round;
      if (e.choice === "draw") {
        ports.draw(s, playerId, 1);
        ports.log(
          s,
          `Safehouse: ${ports.heroName(s, playerId)} draws 1 card.`,
          "good",
        );
      } else {
        ports.queue(
          s,
          E("heal", {
            target: `hero:${playerId}`,
            amount: 2,
            actorId: playerId,
          }),
        );
        ports.log(
          s,
          `Safehouse: ${ports.heroName(s, playerId)} heals 2 damage.`,
          "good",
        );
      }
      return true;
    }
    // -------------------------------------------------- encounter cards
    case "nec:mastermind": {
      // Lady Mastermind (When Revealed): take X damage, X being the printed
      // cost of the event in your hand with the highest cost.
      if (!view || over(s)) return true;
      const x = Math.max(
        0,
        ...view.player.hand
          .filter((p) => card(p.code)?.type_code === "event")
          .map((p) => printedCost(p.code)),
      );
      if (x > 0)
        ports.queue(
          s,
          E("damage", {
            target: `hero:${playerId}`,
            amount: x,
            source: e.id,
            actorId: playerId,
          }),
        );
      ports.log(
        s,
        x > 0
          ? `${name(LADY_MASTERMIND)}: ${ports.heroName(s, playerId)} takes ${x} damage, the cost of their most expensive event.`
          : `${name(LADY_MASTERMIND)}: ${ports.heroName(s, playerId)} has no event with a cost in hand.`,
        x > 0 ? "bad" : "info",
      );
      return true;
    }
    case "nec:discard-event": {
      // Lady Mastermind (Boost): discard an event from your hand.
      if (!view || over(s)) return true;
      const events = view.player.hand.filter(
        (p) => card(p.code)?.type_code === "event",
      );
      if (!events.length) return true;
      ports.choose(
        s,
        name(LADY_MASTERMIND),
        "Boost: discard an event from your hand.",
        events.map((p) =>
          O(
            p.id,
            `Discard ${name(p.code)}`,
            [
              M("discard-hand", {
                id: p.id,
                playerId,
                source: LADY_MASTERMIND,
              }),
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:discard-hand": {
      if (!view) return true;
      const p = view.player.hand.find((q) => q.id === e.id);
      if (p && ports.discardFromHand(s, playerId, p.id))
        ports.log(
          s,
          `${name(String(e.source))}: ${ports.heroName(s, playerId)} discards ${name(p.code)}.`,
          "bad",
        );
      return true;
    }
    case "nec:scrambler": {
      // Scrambler (When Revealed): discard an upgrade you control.
      if (!view || over(s)) return true;
      const upgrades = view.player.inPlay.filter(
        (p) => card(p.code)?.type_code === "upgrade" && !permanent(p.code),
      );
      if (!upgrades.length) return true;
      ports.choose(
        s,
        name(SCRAMBLER),
        "Discard an upgrade you control.",
        upgrades.map((p) =>
          O(
            p.id,
            `Discard ${name(p.code)}`,
            [M("discard", { id: p.id, source: SCRAMBLER })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:discard": {
      const p = s.players
        .flatMap((seat) => seatView(s, seat.id).player.inPlay)
        .find((q) => q.id === e.id);
      if (!p) return true;
      ports.discardPiece(s, p.id);
      ports.log(
        s,
        `${name(String(e.source))}: ${name(p.code)} is discarded.`,
        "bad",
      );
      return true;
    }
    case "nec:vanisher": {
      // Vanisher (When Revealed, Boost): return the support you control with
      // the highest cost to your hand.
      if (!view || over(s)) return true;
      const supports = view.player.inPlay.filter(
        (p) => card(p.code)?.type_code === "support" && !permanent(p.code),
      );
      if (!supports.length) return true;
      const top = Math.max(...supports.map((p) => printedCost(p.code)));
      const highest = supports.filter((p) => printedCost(p.code) === top);
      if (highest.length === 1) {
        ports.queue(s, M("return", { id: highest[0].id, source: VANISHER }));
        return true;
      }
      ports.choose(
        s,
        name(VANISHER),
        "Return the support you control with the highest cost to your hand.",
        highest.map((p) =>
          O(
            p.id,
            `Return ${name(p.code)}`,
            [M("return", { id: p.id, source: VANISHER })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:return": {
      const p = s.players
        .flatMap((seat) => seatView(s, seat.id).player.inPlay)
        .find((q) => q.id === e.id);
      if (!p) return true;
      ports.returnToHand(s, p.id);
      ports.log(
        s,
        `${name(String(e.source))}: ${name(p.code)} returns to its owner's hand.`,
        "bad",
      );
      return true;
    }
    case "nec:overburdened": {
      // Overburdened (When Revealed, Boost): discard 1 resource card from
      // your hand or take 2 damage.
      if (!view || over(s)) return true;
      const damage = E("damage", {
        target: `hero:${playerId}`,
        amount: 2,
        source: e.id,
        actorId: playerId,
      });
      const resources = uniqueByCode(
        view.player.hand.filter((p) => card(p.code)?.type_code === "resource"),
      );
      if (!resources.length) {
        ports.queue(s, damage);
        return true;
      }
      ports.choose(s, name(OVERBURDENED), "Choose one.", [
        ...resources.map((p) =>
          O(
            p.id,
            `Discard ${name(p.code)}`,
            [M("discard-hand", { id: p.id, playerId, source: OVERBURDENED })],
            p.code,
          ),
        ),
        O("damage", "Take 2 damage", [damage]),
      ]);
      return true;
    }
    case "nec:pressure": {
      // Under Pressure (Boost): the villain gets 1 additional boost card for
      // this activation.
      const activation = s.attack || s.scheming;
      if (!activation || activation.attacker !== s.villain?.id) return true;
      ports.additionalBoost(s);
      ports.log(
        s,
        `${name(UNDER_PRESSURE)}: the villain gets 1 additional boost card.`,
        "bad",
      );
      return true;
    }
    case "nec:malice": {
      // Malice (When Defeated): attach to the non-Psionic ally with the
      // highest cost; that ally becomes a Possessed minion engaged with its
      // controller.
      if (over(s)) return true;
      const allies = s.players
        .filter((seat) => !seat.eliminated)
        .flatMap((seat) => seatView(s, seat.id).player.inPlay)
        .filter(
          (p) =>
            card(p.code)?.type_code === "ally" && !hasTrait(p.code, "Psionic"),
        );
      if (!allies.length) return true;
      const top = Math.max(...allies.map((p) => printedCost(p.code)));
      const highest = allies.filter((p) => printedCost(p.code) === top);
      if (highest.length === 1) {
        ports.queue(s, M("possess", { id: e.id, ally: highest[0].id }));
        return true;
      }
      ports.choose(
        s,
        name(MALICE),
        "Attach Malice to the non-Psionic ally with the highest cost.",
        highest.map((p) =>
          O(
            p.id,
            `${name(p.code)} · ${ports.heroName(s, controller(s, p.id)?.id || s.activePlayerId)}`,
            [M("possess", { id: e.id, ally: p.id })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "nec:possess": {
      let malice: Piece | undefined;
      for (const zone of [
        s.encounter.discard,
        s.victoryDisplay || [],
        s.removed,
        s.resolving,
      ]) {
        const i = zone.findIndex((p) => p.id === e.id);
        if (i >= 0) {
          malice = zone.splice(i, 1)[0];
          break;
        }
      }
      const owner = controller(s, String(e.ally));
      if (!malice || !owner) {
        if (malice) s.encounter.discard.push(malice);
        return true;
      }
      malice.damage = 0;
      ports.possess(s, malice, String(e.ally));
      ports.log(
        s,
        `${name(MALICE)} attaches to an ally: it becomes a Possessed minion engaged with ${ports.heroName(s, owner.id)}.`,
        "bad",
      );
      return true;
    }
    // ----------------------------------------------------- Hope Summers
    case "nec:hope-search": {
      // Hope Summers (Response): search your deck for a Superpower card.
      if (!view || over(s)) return true;
      ports.revealHidden(s);
      const cards = uniqueByCode(
        view.player.deck.filter((p) => hasTrait(p.code, "Superpower")),
      );
      if (!cards.length) {
        ports.shuffleDeck(s, playerId);
        ports.log(
          s,
          `${name(HOPE_SUMMERS_ALLY)}: no Superpower card in the deck.`,
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        name(HOPE_SUMMERS_ALLY),
        "Add a Superpower card from your deck to your hand. Your deck is shuffled.",
        cards.map((p) =>
          O(
            p.id,
            name(p.code),
            [
              M("take-from-deck", {
                id: p.id,
                playerId,
                source: name(HOPE_SUMMERS_ALLY),
              }),
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    default:
      throw Error(`Unknown NeXt Evolution campaign effect: ${e.type}`);
  }
}
