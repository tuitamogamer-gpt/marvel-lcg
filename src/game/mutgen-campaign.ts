/**
 * The Mutant Genesis campaign (the rulebook's campaign rules, campaign roles
 * and each scenario's campaign instructions) and the Future Past modular set
 * it uses throughout: the campaign's cards (32166–32195), the per-game
 * campaign setup each scenario's instructions call for, and the facts its
 * victory instructions record in the campaign log.
 *
 * - Each player chooses a different campaign role (Brawler, Commander,
 *   Defender or Peacekeeper). Each role has 5 upgrades: a random one begins
 *   the game in play when the players earned them (always in Sabretooth,
 *   then by defeating the previous scenario's campaign side scheme), and it
 *   leaves the campaign after a win. Each upgrade removes itself from the
 *   game when used.
 * - Role-building: each player may add up to 1 event and 1 upgrade from
 *   their role's aspects to their deck for one game, outside deck size.
 * - The Future Past deck is set aside; each campaign side scheme's When
 *   Defeated shuffles its top card into the encounter deck. The Future Past
 *   cards recorded in the log join every later encounter deck.
 * - Frightened Police, Enemy of My Enemy, Find the Prisoners, Surprise
 *   Attack and Magneto's Fortress are encounter cards (the catalog lists
 *   their faction as campaign); they flip to Metro P.D., Magneto, Rescue
 *   Captives, Reactive Defense and Magneto's Power.
 * - Magneto (172B) and Jubilee (88B) keep their native rules: the first
 *   player controls them and they do not count against the ally limit.
 * - Expert campaign: hit points carry over; before scenarios 2–5 a player
 *   heals to full by placing an acceleration token on the main scheme; a
 *   player defeated in the last win rejoins that way.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { playerOrder, seatView } from "./team.js";
import type { NecCampaignPorts } from "./next-evol-campaign.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

// The Future Past modular set.
export const NIMROD = "32166";
export const BASTION = "32167";
export const NIMRODS_PORTAL = "32168";
export const BASTIONS_MACHINATIONS = "32169";
export const NANO_SENTINEL_TECH = "32170";
export const FUTURE_PAST = [
  NIMROD,
  BASTION,
  NIMRODS_PORTAL,
  BASTIONS_MACHINATIONS,
  NANO_SENTINEL_TECH,
] as const;
export const FUTURE_PAST_SET = "future_past";
// The campaign side schemes and their other sides.
export const FRIGHTENED_POLICE = "32171a";
export const METRO_PD = "32171b";
export const ENEMY_OF_MY_ENEMY = "32172a";
export const MAGNETO_ALLY = "32172b";
export const FIND_THE_PRISONERS = "32173a";
export const RESCUE_CAPTIVES = "32173b";
export const SURPRISE_ATTACK = "32174a";
export const REACTIVE_DEFENSE = "32174b";
export const MAGNETOS_FORTRESS = "32175a";
export const MAGNETOS_POWER = "32175b";
/** Each scenario's campaign side scheme, by stage. */
export const MGC_SCHEMES = [
  FRIGHTENED_POLICE,
  ENEMY_OF_MY_ENEMY,
  FIND_THE_PRISONERS,
  SURPRISE_ATTACK,
  MAGNETOS_FORTRESS,
] as const;
/** Each campaign side scheme's other side. */
export const MGC_SCHEME_BACK: Readonly<Record<string, string>> = {
  [FRIGHTENED_POLICE]: METRO_PD,
  [ENEMY_OF_MY_ENEMY]: MAGNETO_ALLY,
  [FIND_THE_PRISONERS]: RESCUE_CAPTIVES,
  [SURPRISE_ATTACK]: REACTIVE_DEFENSE,
  [MAGNETOS_FORTRESS]: MAGNETOS_POWER,
};
/** Project Wideawake's Jubilee and its Captive allies. */
export const JUBILEE = "32088b";
export const CAPTIVE_ALLIES = ["32089", "32090", "32091", "32092"] as const;

export type MgcRole = "brawler" | "commander" | "defender" | "peacekeeper";
export const MGC_ROLES: readonly MgcRole[] = [
  "brawler",
  "commander",
  "defender",
  "peacekeeper",
];
export const MGC_ROLE_NAMES: Readonly<Record<MgcRole, string>> = {
  brawler: "Brawler",
  commander: "Commander",
  defender: "Defender",
  peacekeeper: "Peacekeeper",
};
/** Each role's associated aspects (role-building). */
export const MGC_ROLE_ASPECTS: Readonly<
  Record<MgcRole, readonly [string, string]>
> = {
  brawler: ["aggression", "protection"],
  commander: ["aggression", "leadership"],
  defender: ["justice", "protection"],
  peacekeeper: ["justice", "leadership"],
};
// The role upgrades.
const COUP_BRAWLER = "32176";
const SWAGGER_BRAWLER = "32177";
const BRAZEN_DEFENSE = "32178";
const FEROCIOUS_ATTACK = "32179";
const WAR_CRY = "32180";
const COUP_COMMANDER = "32181";
const COMPASSION_COMMANDER = "32182";
const GROUP_ASSAULT = "32183";
const SHOCK_AND_AWE = "32184";
const IMPROVISATION = "32185";
const SWAGGER_DEFENDER = "32186";
const SURPRISE_DEFENDER = "32187";
const HEROIC_INTERVENTION = "32188";
const DETERMINED_DEFENSE = "32189";
const BODYGUARD = "32190";
const SURPRISE_PEACEKEEPER = "32191";
const COMPASSION_PEACEKEEPER = "32192";
const RESCUE_OPERATION = "32193";
const MENTORSHIP = "32194";
const FORTITUDE = "32195";
/** Each role's 5 upgrades. */
export const MGC_ROLE_UPGRADES: Readonly<Record<MgcRole, readonly string[]>> = {
  brawler: [
    COUP_BRAWLER,
    SWAGGER_BRAWLER,
    BRAZEN_DEFENSE,
    FEROCIOUS_ATTACK,
    WAR_CRY,
  ],
  commander: [
    COUP_COMMANDER,
    COMPASSION_COMMANDER,
    GROUP_ASSAULT,
    SHOCK_AND_AWE,
    IMPROVISATION,
  ],
  defender: [
    SWAGGER_DEFENDER,
    SURPRISE_DEFENDER,
    HEROIC_INTERVENTION,
    DETERMINED_DEFENSE,
    BODYGUARD,
  ],
  peacekeeper: [
    SURPRISE_PEACEKEEPER,
    COMPASSION_PEACEKEEPER,
    RESCUE_OPERATION,
    MENTORSHIP,
    FORTITUDE,
  ],
};
export const MGC_UPGRADES: readonly string[] = MGC_ROLES.flatMap(
  (r) => MGC_ROLE_UPGRADES[r],
);
const COUPS = [COUP_BRAWLER, COUP_COMMANDER];
const SWAGGERS = [SWAGGER_BRAWLER, SWAGGER_DEFENDER];
const COMPASSIONS = [COMPASSION_COMMANDER, COMPASSION_PEACEKEEPER];
const SURPRISES = [SURPRISE_DEFENDER, SURPRISE_PEACEKEEPER];
/** Hero Resource upgrades: the event traits each pays for. */
const RESOURCE_UPGRADES: Readonly<Record<string, readonly string[]>> = {
  [WAR_CRY]: ["Attack", "Defense"],
  [IMPROVISATION]: ["Attack", "Tactic"],
  [BODYGUARD]: ["Defense", "Thwart"],
  [FORTITUDE]: ["Tactic", "Thwart"],
};
/** The campaign's encounter cards (catalog faction "campaign"). */
export const MGC_CAMPAIGN_ENCOUNTER_FACES = [
  ...MGC_SCHEMES,
  RESCUE_CAPTIVES,
  REACTIVE_DEFENSE,
  MAGNETOS_POWER,
] as const;
/** Cards revealed from the encounter deck with scripted text. */
export const MGC_ENCOUNTER_CODES = [
  BASTIONS_MACHINATIONS,
  NANO_SENTINEL_TECH,
  FIND_THE_PRISONERS,
] as const;
/** Side schemes with victory 1. */
export const MGC_VICTORY_SCHEMES = [
  NIMRODS_PORTAL,
  BASTIONS_MACHINATIONS,
] as const;
/** Every face with dedicated rules here. */
export const MGC_SCRIPT_CODES = [
  ...FUTURE_PAST,
  ...MGC_SCHEMES,
  METRO_PD,
  RESCUE_CAPTIVES,
  REACTIVE_DEFENSE,
  MAGNETOS_POWER,
  ...MGC_UPGRADES,
] as const;

/** One player's campaign state for this game. */
export interface MgcCampaignSeat {
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Expert campaign: this player heals to full (an acceleration token on
   * the main scheme), or rejoins after being defeated. */
  heal?: boolean;
  role?: MgcRole;
  /** The role upgrade that begins the game in play. */
  upgrade?: string;
  /** Role-building: an event and an upgrade from the role's aspects. */
  roleEvent?: string;
  roleUpgrade?: string;
  /** Allies that cannot be used for the rest of the campaign. */
  lostAllies?: string[];
  /** Captive allies shuffled into this player's deck. */
  captives?: string[];
}
export interface MgcCampaignSetup {
  campaign: "mut_gen";
  expert: boolean;
  /** The scenario's position in the campaign (0–4). */
  stage: number;
  seats: MgcCampaignSeat[];
  /** Future Past cards recorded in the log. */
  futurePast: string[];
  /** Future Past cards removed from the campaign. */
  removedFuturePast: string[];
  /** Jubilee is recorded in the log. */
  jubilee?: boolean;
}
export interface MgcCampaignState {
  expert: boolean;
  setup?: MgcCampaignSetup;
  /** The set-aside Future Past deck, top first. */
  futurePast?: Piece[];
  /** The campaign side schemes defeated this game. */
  defeated?: string[];
  /** The Captive allies that entered play this game. */
  captives?: string[];
  /** Group Assault and Rescue Operation: the phase they last for. */
  assault?: string;
  rescue?: string;
}
/** The facts the scenario's victory instructions record. */
export interface MgcCampaignOutcome {
  /** The scenario's campaign side scheme was defeated. */
  defeated: boolean;
  /** Future Past cards in the victory display. */
  futurePastVictory: string[];
  /** Future Past cards in the encounter deck, discard pile or in play. */
  futurePastInGame: string[];
  /** Jubilee is in play. */
  jubilee: boolean;
  /** Project Wideawake: the Captive allies that entered play. */
  captives: string[];
  /** Master Mold: the allies under Find the Prisoners or Rescue Captives,
   * by owner seat. */
  prisoners: { seat: number; code: string }[];
  remainingHP: number[];
  defeatedPlayers: boolean[];
}
export interface MgcCampaignPorts extends NecCampaignPorts {
  /** Schemes threat may be removed from now (crisis respected; patrol too
   * for a thwart). */
  schemeTargets(
    s: GameState,
    thwart: boolean,
  ): { id: string; label: string; code?: string }[];
  /** The hero thwarts: remove threat from schemes, packet by packet. */
  threatDistribution(
    s: GameState,
    packets: { target: string; amount: number }[],
    after: Effect[],
  ): void;
  /** An attack by the active hero: a stunned hero discards the stun status
   * card instead of performing `effects`; `after` follows either way. */
  attackProgram(s: GameState, effects: Effect[], after: Effect[]): void;
  /** A thwart by the active hero: confused, the hero discards the confused
   * status card instead of performing `effects`. */
  thwartProgram(s: GameState, effects: Effect[], after: Effect[]): void;
  /** Magneto (172B) enters play under this player's control; the first
   * player controls him from then on. */
  putMagneto(s: GameState, p: Piece, playerId: string): void;
  /** Jubilee (88B) enters play under this player's control; the first
   * player controls her from then on. */
  putJubilee(s: GameState, p: Piece, playerId: string): void;
  /** An owned ally enters play under this player's control. */
  putOwnedAlly(s: GameState, p: Piece, playerId: string): void;
}

const M = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `mgc:${name}`,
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
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
const traitsOf = (code: string) =>
  (card(code)?.traits || "")
    .replace(/\.$/, "")
    .split(/\.\s*/)
    .map((t) => t.trim())
    .filter(Boolean);
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 || word === "damage" || word === "threat" ? "" : "s"}`;
/** The first player, or the next player in order once they are defeated. */
const firstPlayer = (s: GameState) => playerOrder(s)[0]?.id;
const seatsInOrder = (s: GameState) => playerOrder(s).map((seat) => seat.id);
function encounterPiece(s: GameState, code: string, ports: MgcCampaignPorts) {
  const p = ports.makePiece(s, code);
  delete p.ownerId;
  return p;
}
function shuffled<T>(list: T[], random: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const heroForm = (s: GameState) => s.player.form === "hero";
/** The live upgrades of these codes the active player controls. */
const upgradesIn = (s: GameState, codes: readonly string[]) =>
  s.player.inPlay.filter((p) => codes.includes(p.code) && live(s, p));
const alliesOf = (s: GameState) =>
  s.player.inPlay.filter(
    (p) => card(p.code)?.type_code === "ally" && !p.treatedAsMinion,
  );

/** The campaign's encounter cards, whatever faction the catalog gives them. */
export function mgcCampaignEncounterFace(code: string): boolean {
  return includes(MGC_CAMPAIGN_ENCOUNTER_FACES, code);
}
/** Reactive Defense and Rescue Captives are removed from the game when they
 * leave play. */
export function mgcRemovedOnLeave(code: string): boolean {
  return code === REACTIVE_DEFENSE || code === RESCUE_CAPTIVES;
}
/** Nimrod and Bastion: Victory 1. */
export function mgcVictoryMinion(p: Piece): boolean {
  return p.code === NIMROD || p.code === BASTION;
}
/** The live Nano-Sentinel Tech cards attached to this character. */
export function mgcNanoOn(s: GameState, id: string): string[] {
  return s.attachments
    .filter(
      (a) => a.code === NANO_SENTINEL_TECH && a.attachedTo === id && live(s, a),
    )
    .map((a) => a.id);
}
/** Nano-Sentinel Tech: the attached minion gains the Sentinel trait. */
export function mgcHasTrait(s: GameState, target: string, trait: string) {
  return (
    trait.replace(/\.$/, "") === "Sentinel" && mgcNanoOn(s, target).length > 0
  );
}
/** Nano-Sentinel Tech: the attached minion gets +4 hit points. */
export function mgcHealth(s: GameState, p: Piece): number {
  return 4 * mgcNanoOn(s, p.id).length;
}
/** Nimrod cannot take more than 3 damage each phase. */
export function mgcDamageTaken(s: GameState, p: Piece, n: number): number {
  if (p.code !== NIMROD || n <= 0 || !live(s, p)) return n;
  const key = phaseKey(s);
  const taken = p.mgcTaken?.key === key ? p.mgcTaken.n : 0;
  const allowed = Math.max(0, Math.min(n, 3 - taken));
  p.mgcTaken = { key, n: taken + allowed };
  return allowed;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built: the lost allies leave the deck, the
 * Captive allies and the role-building cards join it, the role upgrade
 * begins the game in play and the expert hit points apply. */
export function mgcSeatSetup(
  s: GameState,
  setup: MgcCampaignSetup | undefined,
  index: number,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (setup?.campaign !== "mut_gen") return;
  s.mutgenCampaign ||= { expert: setup.expert, setup: structuredClone(setup) };
  const seat = setup.seats[index] || {};
  const playerId = s.activePlayerId;
  const lost = new Set(seat.lostAllies || []);
  s.player.deck = s.player.deck.filter((p) => !lost.has(p.code));
  const add = (code: string) => {
    const p = makePiece(s, code);
    p.ownerId = playerId;
    s.player.deck.push(p);
  };
  for (const code of seat.captives || [])
    if (includes(CAPTIVE_ALLIES, code)) add(code);
  for (const code of [seat.roleEvent, seat.roleUpgrade])
    if (code && card(code) && !s.player.deck.some((p) => p.code === code))
      add(code);
  if (seat.upgrade && includes(MGC_UPGRADES, seat.upgrade)) {
    const p = makePiece(s, seat.upgrade);
    p.ownerId = playerId;
    s.player.inPlay.push(p);
  }
  if (seat.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** Setup, after the scenario's own: the Future Past cards recorded in the
 * log join the encounter deck and the others are set aside as the Future
 * Past deck; the expert campaign's acceleration tokens. */
export function mgcEncounterSetup(
  s: GameState,
  setup: MgcCampaignSetup | undefined,
  ports: MgcCampaignPorts,
): void {
  if (setup?.campaign !== "mut_gen") return;
  const st = (s.mutgenCampaign ||= {
    expert: setup.expert,
    setup: structuredClone(setup),
  });
  // The Future Past set is the campaign's own deck, not a modular set.
  s.encounter.deck = s.encounter.deck.filter(
    (p) => !includes(FUTURE_PAST, p.code),
  );
  const recorded = FUTURE_PAST.filter(
    (code) =>
      setup.futurePast.includes(code) &&
      !setup.removedFuturePast.includes(code),
  );
  for (const code of recorded)
    s.encounter.deck.push(encounterPiece(s, code, ports));
  if (recorded.length) ports.shuffleEncounter(s);
  const rest = FUTURE_PAST.filter(
    (code) =>
      !recorded.includes(code) && !setup.removedFuturePast.includes(code),
  );
  st.futurePast = shuffled(
    rest.map((code) => encounterPiece(s, code, ports)),
    () => ports.random(s),
  );
  ports.log(
    s,
    `Campaign: ${recorded.length ? `${recorded.map(name).join(", ")} ${recorded.length === 1 ? "is" : "are"} shuffled into the encounter deck; ` : ""}the Future Past deck holds ${plural(st.futurePast.length, "card")}.`,
    "info",
  );
  const tokens =
    setup.expert && setup.stage > 0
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
}

/** Setup after the scenario's own: Jubilee enters play and the scenario's
 * campaign side scheme is revealed. */
export function mgcSetupEffects(s: GameState): Effect[] {
  const setup = s.mutgenCampaign?.setup;
  const first = firstPlayer(s);
  if (!setup || !first) return [];
  const code = MGC_SCHEMES[setup.stage];
  return [
    ...(setup.jubilee && setup.stage >= 2
      ? [M("jubilee", { actorId: first })]
      : []),
    ...(code ? [M("reveal-scheme", { code, actorId: first })] : []),
  ];
}

// ---------------------------------------------------------------------------
// The campaign side schemes and their other sides
// ---------------------------------------------------------------------------

/** When Defeated: the top card of the Future Past deck joins the encounter
 * deck and the campaign side scheme flips. True when it flipped instead of
 * leaving play. */
export function mgcSchemeFlips(
  s: GameState,
  p: Piece,
  defeaterId: string | undefined,
  ports: MgcCampaignPorts,
): boolean {
  const back = MGC_SCHEME_BACK[p.code];
  if (!back || !live(s, p)) return false;
  const i = s.sideSchemes.findIndex((q) => q.id === p.id);
  if (i < 0) return false;
  const front = p.code;
  if (s.mutgenCampaign) (s.mutgenCampaign.defeated ||= []).push(front);
  futurePastTop(s, ports);
  s.sideSchemes.splice(i, 1);
  const stored = p.storedCards;
  for (const key of Object.keys(p))
    if (!["id", "ownerId"].includes(key))
      delete (p as unknown as Record<string, unknown>)[key];
  Object.assign(p, {
    code: back,
    exhausted: false,
    damage: 0,
    counters: 0,
    tough: false,
    stunned: false,
    confused: false,
  });
  const first = firstPlayer(s);
  const defeater =
    defeaterId && alive(s, defeaterId) ? defeaterId : first || undefined;
  switch (back) {
    case METRO_PD:
      if (first) {
        p.ownerId = first;
        seatView(s, first).player.inPlay.push(p);
      } else s.removed.push(p);
      break;
    case MAGNETO_ALLY:
      if (first) ports.putMagneto(s, p, first);
      else s.removed.push(p);
      break;
    case RESCUE_CAPTIVES:
      delete p.ownerId;
      // Keep the facedown cards under Rescue Captives.
      if (stored?.length) p.storedCards = stored;
      ports.putEnvironment(s, p);
      break;
    case REACTIVE_DEFENSE:
      if (defeater) {
        p.ownerId = defeater;
        seatView(s, defeater).player.inPlay.push(p);
      } else s.removed.push(p);
      break;
    case MAGNETOS_POWER:
      delete p.ownerId;
      if (s.villain && /Magneto/.test(name(s.villain.code)))
        ports.attach(s, p, s.villain.id);
      else s.removed.push(p);
      break;
  }
  ports.log(
    s,
    `${name(front)} is defeated: it flips to ${name(back)}.`,
    "good",
  );
  return true;
}
/** Shuffle the top card of the Future Past deck into the encounter deck. */
function futurePastTop(s: GameState, ports: MgcCampaignPorts) {
  const top = s.mutgenCampaign?.futurePast?.shift();
  if (!top) return;
  s.encounter.deck.push(top);
  ports.shuffleEncounter(s);
  ports.log(
    s,
    `Campaign: the top card of the Future Past deck (${name(top.code)}) is shuffled into the encounter deck.`,
    "bad",
  );
}
/** Metro P.D. follows the first player. */
export function mgcFirstPlayerChanged(
  s: GameState,
  ports: Pick<MgcCampaignPorts, "transferControl">,
): void {
  const first = firstPlayer(s);
  if (!first) return;
  for (const seat of s.players) {
    if (seat.id === first || seat.eliminated) continue;
    for (const p of [...seatView(s, seat.id).player.inPlay])
      if (p.code === METRO_PD && live(s, p))
        ports.transferControl(s, p.id, first);
  }
}

/** Actions: Metro P.D., Reactive Defense (Alter-Ego) and the role upgrades'
 * Hero Actions. */
export function mgcAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<MgcCampaignPorts, "canPay">,
): Option[] {
  if (over(s) || s.phase !== "player") return [];
  const playerId = s.activePlayerId;
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  const f = { id: p.id, playerId, actorId: playerId };
  if (p.code === METRO_PD)
    return p.exhausted
      ? []
      : [
          O(
            "mgc-metro-damage",
            "Action · exhaust Metro P.D. → deal 1 damage to an enemy",
            [M("metro", { ...f, choice: "damage" })],
            p.code,
          ),
          O(
            "mgc-metro-thwart",
            "Action · exhaust Metro P.D. → remove 1 threat from a scheme",
            [M("metro", { ...f, choice: "thwart" })],
            p.code,
          ),
        ];
  if (p.code === REACTIVE_DEFENSE)
    return s.player.form === "alter" &&
      ports.canPay(s, 3, ["energy", "mental", "physical"])
      ? [
          O(
            "mgc-reactive",
            "Alter-Ego Action · spend energy, mental and physical resources → deal 5 damage to each enemy",
            [M("reactive", f)],
            p.code,
          ),
        ]
      : [];
  if (!heroForm(s)) return [];
  const spend3 = ports.canPay(s, 3, []);
  const action = (label: string, kind: string) => [
    O(`mgc-${kind}:${p.id}`, label, [M(kind, f)], p.code),
  ];
  switch (p.code) {
    case FEROCIOUS_ATTACK:
      return spend3
        ? action(
            "Hero Action (attack) · spend 3 resources → deal 6 damage to an enemy and ready your hero",
            "ferocious",
          )
        : [];
    case SHOCK_AND_AWE:
      return spend3
        ? action(
            "Hero Action (attack) · spend 3 resources → deal 6 damage to an enemy and ready each ally you control",
            "shock",
          )
        : [];
    case HEROIC_INTERVENTION:
      return spend3
        ? action(
            "Hero Action (thwart) · spend 3 resources → remove 5 threat from among schemes and gain a tough status card",
            "heroic",
          )
        : [];
    case MENTORSHIP:
      return spend3
        ? action(
            "Hero Action (thwart) · spend 3 resources → remove 5 threat from among schemes and ready each ally you control",
            "mentorship",
          )
        : [];
    case GROUP_ASSAULT:
      return action(
        "Hero Action · until the end of the phase, prevent the consequential damage allies take from attacking",
        "group-assault",
      );
    case RESCUE_OPERATION:
      return action(
        "Hero Action · until the end of the phase, prevent the consequential damage allies take from thwarting",
        "rescue-operation",
      );
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// Role upgrades: windows
// ---------------------------------------------------------------------------

/** Coup de Grâce (Hero Interrupt): when you attack, 3 additional damage and
 * overkill. Null when there is nothing to offer. */
export function mgcAttackWindow(s: GameState, packet: Effect): Effect[] | null {
  if (
    packet.mgcCoupHandled ||
    s.attack ||
    !heroForm(s) ||
    s.player.stunned ||
    (packet.source &&
      !["hero", `hero:${s.activePlayerId}`].includes(String(packet.source)))
  )
    return null;
  const coup = upgradesIn(s, COUPS)[0];
  if (!coup) return null;
  return [
    M("coup-window", {
      id: coup.id,
      packet: { ...packet, mgcCoupHandled: true },
      actorId: s.activePlayerId,
    }),
  ];
}
/** Swagger, Determined Defense and Brazen Defense in the defense window. */
export function mgcDefenseOptions(
  s: GameState,
  after: Effect[],
  ports: Pick<MgcCampaignPorts, "canPay">,
): Option[] {
  const a = s.attack;
  if (!a || !heroForm(s) || over(s)) return [];
  const out: Option[] = [];
  const own = (a.targetPlayerId || s.activePlayerId) === s.activePlayerId;
  if (own && a.defender === "hero" && a.basicDefense)
    for (const p of upgradesIn(s, SWAGGERS))
      out.push(
        O(
          `mgc-swagger:${p.id}`,
          "Swagger · +3 DEF for this basic defense and ready your hero",
          [M("swagger", { id: p.id }), ...after],
          p.code,
        ),
      );
  if (
    own &&
    a.defender === "hero" &&
    !a.mgcDetermined &&
    ports.canPay(s, 2, [])
  )
    for (const p of upgradesIn(s, [DETERMINED_DEFENSE]))
      out.push(
        O(
          `mgc-determined:${p.id}`,
          "Determined Defense · spend 2 resources → this attack removes threat from the main scheme instead of dealing damage",
          [M("determined", { id: p.id }), ...after],
          p.code,
        ),
      );
  if (!a.mgcBrazen && ports.canPay(s, 1, []))
    for (const p of upgradesIn(s, [BRAZEN_DEFENSE]))
      out.push(
        O(
          `mgc-brazen:${p.id}`,
          "Brazen Defense · spend 1 resource → prevent 3 damage from this attack and deal 3 damage to the attacker",
          [M("brazen", { id: p.id }), ...after],
          p.code,
        ),
      );
  return out;
}
/** Determined Defense: the attack's damage, as threat removed from the main
 * scheme. Null when the attack was not converted. */
export function mgcDeterminedThreat(
  s: GameState,
  amount: number,
): Effect[] | null {
  const a = s.attack;
  if (!a?.mgcDetermined || a.mgcDeterminedHandled) return null;
  a.mgcDeterminedHandled = true;
  return [M("determined-threat", { amount, actorId: s.activePlayerId })];
}
/** Compassion (Alter-Ego Response): after you recover. */
export function mgcRecovered(s: GameState): Effect[] {
  if (s.player.form !== "alter") return [];
  return upgradesIn(s, COMPASSIONS).map((p) =>
    E("optional", {
      title: name(p.code),
      text: "Heal 3 damage from among characters you control and draw 1 card? (Compassion leaves the game and the campaign.)",
      effects: [
        M("compassion", {
          id: p.id,
          remaining: 3,
          playerId: s.activePlayerId,
          actorId: s.activePlayerId,
        }),
      ],
      sourceId: p.id,
      image: p.code,
      actorId: s.activePlayerId,
    }),
  );
}
/** Surprise! (Hero Response): after you thwart. */
export function mgcAfterThwartOptions(
  s: GameState,
  snapshot: { source?: string; thwart?: boolean; wasHero?: boolean },
  after: Effect[],
): Option[] {
  if (
    !heroForm(s) ||
    snapshot.thwart === false ||
    snapshot.wasHero === false ||
    (snapshot.source &&
      !["hero", `hero:${s.activePlayerId}`].includes(snapshot.source))
  )
    return [];
  return upgradesIn(s, SURPRISES).map((p) =>
    O(
      `mgc-surprise:${p.id}`,
      "Surprise! · remove 3 threat from among schemes and confuse an enemy",
      [M("surprise", { id: p.id, actorId: s.activePlayerId }), ...after],
      p.code,
    ),
  );
}
/** Group Assault and Rescue Operation: the consequential damage an ally
 * would take from attacking or thwarting this phase is prevented. */
export function mgcConsequentialPrevented(
  s: GameState,
  kind: "attack" | "thwart",
): boolean {
  const st = s.mutgenCampaign;
  const key = phaseKey(s);
  return kind === "attack" ? st?.assault === key : st?.rescue === key;
}
/** Hero Resource upgrades: payment sources for their events. */
export function mgcResourceSources(
  s: GameState,
  targetCode?: string,
): {
  id: string;
  name: string;
  code: string;
  resources: "wild"[];
  description: string;
  kind: "ability";
}[] {
  const target: Card | undefined = targetCode ? card(targetCode) : undefined;
  if (!heroForm(s) || target?.type_code !== "event") return [];
  const traits = traitsOf(target.code);
  return s.player.inPlay
    .filter(
      (p) =>
        RESOURCE_UPGRADES[p.code] &&
        live(s, p) &&
        RESOURCE_UPGRADES[p.code].some((t) => traits.includes(t)),
    )
    .map((p) => ({
      id: p.id,
      name: name(p.code),
      code: p.code,
      resources: ["wild", "wild"],
      description: `Hero Resource · 2 wild resources for an ${RESOURCE_UPGRADES[p.code].join(" or ")} event; it leaves the game`,
      kind: "ability" as const,
    }));
}
/** The payment source is a Hero Resource upgrade. */
export function mgcIsResource(s: GameState, id: string): boolean {
  return s.player.inPlay.some(
    (p) => p.id === id && !!RESOURCE_UPGRADES[p.code] && live(s, p),
  );
}
/** A Hero Resource upgrade was spent: its bonus, then it leaves the game. */
export function mgcResourceSpent(s: GameState, id: string): Effect[] {
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !RESOURCE_UPGRADES[p.code]) return [];
  return [
    M("resource-spent", {
      id: p.id,
      code: p.code,
      playerId: s.activePlayerId,
      actorId: s.activePlayerId,
    }),
  ];
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Bastion's Machinations, Nano-Sentinel Tech and Find the
 * Prisoners. */
export function mgcReveal(s: GameState, p: Piece): Effect[] | null {
  if (!includes(MGC_ENCOUNTER_CODES, p.code)) return null;
  if (isTextBlank(s, p))
    return p.code === NANO_SENTINEL_TECH
      ? [M("nano-discard", { id: p.id })]
      : [];
  const playerId = s.activePlayerId;
  switch (p.code) {
    case BASTIONS_MACHINATIONS:
      return [M("machinations", { id: p.id, remaining: seatsInOrder(s) })];
    case NANO_SENTINEL_TECH:
      return [M("nano", { id: p.id, playerId, actorId: playerId })];
    case FIND_THE_PRISONERS:
      return [M("prisoners", { id: p.id, remaining: seatsInOrder(s) })];
    default:
      return [];
  }
}
/** Bastion (Boost): deal this card to yourself facedown. */
export function mgcBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== BASTION) return null;
  if (isTextBlank(s, p)) return [];
  return [M("bastion", { id: p.id, playerId: s.activePlayerId })];
}
/** Nimrod's Portal (When Defeated). */
export function mgcSideSchemeDefeated(s: GameState, p: Piece): Effect[] {
  if (p.code !== NIMRODS_PORTAL || isTextBlank(s, p)) return [];
  return [M("portal", { remaining: seatsInOrder(s) })];
}
/** A minion was defeated: Nano-Sentinel Tech joins the victory display, and
 * Rescue Captives (Response) for the player who defeated a Sentinel. */
export function mgcMinionDefeated(
  s: GameState,
  nanoIds: string[],
  sentinel: boolean,
  defeaterId: string | undefined,
  ports: Pick<MgcCampaignPorts, "canPay">,
): Effect[] {
  const out: Effect[] = nanoIds.map((id) => M("nano-victory", { id }));
  if (!sentinel || !defeaterId || !alive(s, defeaterId) || over(s)) return out;
  const rescue = (s.environments || []).find(
    (p) => p.code === RESCUE_CAPTIVES && live(s, p),
  );
  if (
    rescue?.storedCards?.length &&
    ports.canPay(seatView(s, defeaterId), 1, [])
  )
    out.push(
      E("optional", {
        actorId: defeaterId,
        title: name(RESCUE_CAPTIVES),
        text: "Spend 1 resource to put a facedown ally under Rescue Captives into play under your control?",
        effects: [
          M("rescue", {
            id: rescue.id,
            playerId: defeaterId,
            actorId: defeaterId,
          }),
        ],
        image: RESCUE_CAPTIVES,
      }),
    );
  return out;
}
/** Project Wideawake's Captive allies entering play, for the log. */
export function mgcAllyEntered(s: GameState, p: Piece): void {
  const st = s.mutgenCampaign;
  if (!st || !includes(CAPTIVE_ALLIES, p.code)) return;
  st.captives ||= [];
  if (!st.captives.includes(p.code)) st.captives.push(p.code);
}

// ---------------------------------------------------------------------------
// Outcome
// ---------------------------------------------------------------------------

export function mgcOutcome(s: GameState): MgcCampaignOutcome {
  const st = s.mutgenCampaign;
  const setup = st?.setup;
  const inGame = new Set<string>();
  const zones = [
    s.encounter.deck,
    s.encounter.discard,
    s.encounter.dealt,
    s.minions,
    s.sideSchemes,
    s.attachments,
    s.environments || [],
    s.resolving,
  ];
  for (const zone of zones)
    for (const p of zone) if (includes(FUTURE_PAST, p.code)) inGame.add(p.code);
  const victory = (s.victoryDisplay || [])
    .map((p) => p.code)
    .filter((code) => includes(FUTURE_PAST, code));
  const prisoners: { seat: number; code: string }[] = [];
  for (const p of [...s.sideSchemes, ...(s.environments || [])])
    if (p.code === FIND_THE_PRISONERS || p.code === RESCUE_CAPTIVES)
      for (const q of p.storedCards || []) {
        const seat = s.players.findIndex((x) => x.id === q.ownerId);
        if (seat >= 0) prisoners.push({ seat, code: q.code });
      }
  const scheme = setup ? MGC_SCHEMES[setup.stage] : undefined;
  return {
    defeated: !!scheme && !!st?.defeated?.includes(scheme),
    futurePastVictory: [...new Set(victory)],
    futurePastInGame: [...inGame].filter((code) => !victory.includes(code)),
    jubilee: s.players.some(
      (seat) =>
        !seat.eliminated &&
        seatView(s, seat.id).player.inPlay.some((p) => p.code === JUBILEE),
    ),
    captives: [...(st?.captives || [])],
    prisoners,
    remainingHP: s.players.map((seat) => seatView(s, seat.id).player.hp),
    defeatedPlayers: s.players.map((seat) => !!seat.eliminated),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Remove N threat from among schemes, one allocation at a time: a thwart
 * by the hero, or threat removal by a card. */
function allocateThreat(s: GameState, e: Effect, ports: MgcCampaignPorts) {
  const thwart = !!e.thwart;
  const title = String(e.title);
  const assigned = (e.assigned as Record<string, number>) || {};
  const remaining = Number(e.remaining || 0);
  const threatOf = (id: string) =>
    id === "main"
      ? s.scheme.threat
      : s.sideSchemes.find((p) => p.id === id)?.counters || 0;
  const targets = ports
    .schemeTargets(s, thwart)
    .filter((t) => threatOf(t.id) > (assigned[t.id] || 0));
  if (remaining <= 0 || !targets.length) {
    const packets = Object.entries(assigned)
      .filter(([, amount]) => amount > 0)
      .map(([target, amount]) => ({ target, amount }));
    if (!packets.length) return;
    if (thwart) ports.threatDistribution(s, packets, []);
    else
      ports.queue(
        s,
        ...packets.map((packet) =>
          E("thwart", { ...packet, source: "hero", actorId: s.activePlayerId }),
        ),
      );
    return;
  }
  ports.choose(
    s,
    title,
    `Remove ${plural(remaining, "threat")} from among schemes in play.`,
    targets.flatMap((t) => {
      const max = Math.min(remaining, threatOf(t.id) - (assigned[t.id] || 0));
      return Array.from({ length: max }, (_, i) =>
        O(
          `${t.id}:${i + 1}`,
          `${t.label} · remove ${i + 1} threat`,
          [
            M("allocate", {
              title,
              thwart,
              remaining: remaining - (i + 1),
              assigned: { ...assigned, [t.id]: (assigned[t.id] || 0) + i + 1 },
              actorId: s.activePlayerId,
            }),
          ],
          t.code,
        ),
      );
    }),
  );
}
const findInPlay = (s: GameState, id: string) =>
  s.players
    .flatMap((seat) => seatView(s, seat.id).player.inPlay)
    .find((p) => p.id === id);
/** Remove a used card from the game. */
function used(s: GameState, id: string, ports: MgcCampaignPorts) {
  if (findInPlay(s, id)) ports.removeFromGame(s, id);
}
/** An encounter piece wherever it is now (resolving, dealt or discarded). */
function encounterInstance(s: GameState, id: string): Piece | undefined {
  return [
    s.resolving,
    s.encounter.discard,
    s.encounter.dealt,
    s.encounter.deck,
    s.attachments,
  ]
    .flat()
    .find((p) => p.id === id);
}

export function resolveMgcEffect(
  s: GameState,
  e: Effect,
  ports: MgcCampaignPorts,
): boolean {
  if (!e.type.startsWith("mgc:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
  switch (e.type) {
    case "mgc:reveal-scheme": {
      if (over(s)) return true;
      const p = encounterPiece(s, String(e.code), ports);
      ports.queue(s, E("reveal", { piece: p, actorId: e.actorId }));
      return true;
    }
    case "mgc:jubilee": {
      // Jubilee (88B) is recorded in the campaign log: she enters play
      // under the first player's control.
      const first = firstPlayer(s);
      if (!first || over(s)) return true;
      const jubilee = encounterPiece(s, JUBILEE, ports);
      ports.putJubilee(s, jubilee, first);
      ports.log(
        s,
        `Campaign: Jubilee enters play under ${ports.heroName(s, first)}'s control.`,
        "good",
      );
      return true;
    }
    case "mgc:allocate":
      allocateThreat(s, e, ports);
      return true;
    // ------------------------------------------------- campaign cards
    case "mgc:metro": {
      const p = view?.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.exhausted || over(s)) return true;
      p.exhausted = true;
      ports.queue(
        s,
        e.choice === "thwart"
          ? E("target", {
              group: "scheme",
              title: name(METRO_PD),
              action: E("thwart", { amount: 1, source: p.id }),
            })
          : E("target", {
              group: "enemy",
              title: name(METRO_PD),
              action: E("damage", { amount: 1, source: p.id }),
            }),
      );
      return true;
    }
    case "mgc:reactive":
      ports.pay(
        s,
        3,
        ["energy", "mental", "physical"],
        [M("reactive-paid", { id: e.id, playerId, actorId: playerId })],
        name(REACTIVE_DEFENSE),
        true,
      );
      return true;
    case "mgc:reactive-paid": {
      if (!findInPlay(s, String(e.id))) return true;
      for (const enemy of ports.enemies(s))
        ports.queue(
          s,
          E("damage", {
            target: enemy.id,
            amount: 5,
            source: `hero:${playerId}`,
            actorId: playerId,
          }),
        );
      used(s, String(e.id), ports);
      ports.log(
        s,
        `${name(REACTIVE_DEFENSE)}: 5 damage to each enemy; it is removed from the game.`,
        "good",
      );
      return true;
    }
    case "mgc:prisoners": {
      // Find the Prisoners (When Revealed): each player searches their deck
      // for an ally and places it facedown under here.
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!remaining.length || over(s)) return true;
      const [who, ...rest] = remaining;
      const next = rest.length
        ? [M("prisoners", { id: e.id, remaining: rest, actorId: rest[0] })]
        : [];
      const v = seatView(s, who);
      ports.revealHidden(s);
      const seen = new Set<string>();
      const allies = v.player.deck.filter((p) => {
        if (card(p.code)?.type_code !== "ally" || seen.has(p.code))
          return false;
        seen.add(p.code);
        return true;
      });
      if (!allies.length) {
        ports.shuffleDeck(s, who);
        ports.log(
          s,
          `${name(FIND_THE_PRISONERS)}: ${ports.heroName(s, who)} has no ally in their deck.`,
          "info",
        );
        ports.queue(s, ...next);
        return true;
      }
      ports.choose(
        s,
        name(FIND_THE_PRISONERS),
        `${ports.heroName(s, who)}: place an ally from your deck facedown under Find the Prisoners.`,
        allies.map((p) =>
          O(
            p.id,
            name(p.code),
            [
              M("prisoner", {
                id: e.id,
                ally: p.id,
                playerId: who,
                actorId: who,
              }),
              ...next,
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "mgc:prisoner": {
      const scheme = s.sideSchemes.find((p) => p.id === e.id);
      const deck = view?.player.deck;
      const i = deck?.findIndex((p) => p.id === e.ally) ?? -1;
      if (deck && i >= 0) {
        const [ally] = deck.splice(i, 1);
        if (scheme) (scheme.storedCards ||= []).push(ally);
        else view!.player.discard.push(ally);
        ports.log(
          s,
          `${name(FIND_THE_PRISONERS)}: ${ports.heroName(s, playerId)} places an ally facedown under it.`,
          "bad",
        );
      }
      ports.shuffleDeck(s, playerId);
      return true;
    }
    case "mgc:rescue": {
      // Rescue Captives (Response): spend 1 resource, then choose an ally.
      const rescue = (s.environments || []).find((p) => p.id === e.id);
      if (!rescue?.storedCards?.length || !view) return true;
      ports.pay(
        s,
        1,
        [],
        [M("rescue-paid", { id: e.id, playerId, actorId: playerId })],
        name(RESCUE_CAPTIVES),
        true,
      );
      return true;
    }
    case "mgc:rescue-paid": {
      const rescue = (s.environments || []).find((p) => p.id === e.id);
      const stored = (rescue?.storedCards || []).filter((q) =>
        ports.canPutIntoPlay(s, q),
      );
      if (!stored.length || !view) {
        ports.log(
          s,
          `${name(RESCUE_CAPTIVES)}: no facedown ally can enter play.`,
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        name(RESCUE_CAPTIVES),
        "Choose a facedown ally to put into play under your control.",
        stored.map((q) =>
          O(
            q.id,
            name(q.code),
            [
              M("rescued", {
                id: e.id,
                ally: q.id,
                playerId,
                actorId: playerId,
              }),
            ],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "mgc:rescued": {
      const rescue = (s.environments || []).find((p) => p.id === e.id);
      const i = rescue?.storedCards?.findIndex((q) => q.id === e.ally) ?? -1;
      if (!rescue || i < 0 || !view) return true;
      const [ally] = rescue.storedCards!.splice(i, 1);
      ports.putOwnedAlly(s, ally, playerId);
      ports.log(
        s,
        `${name(RESCUE_CAPTIVES)}: ${name(ally.code)} enters play under ${ports.heroName(s, playerId)}'s control.`,
        "good",
      );
      return true;
    }
    // ------------------------------------------------- Future Past
    case "mgc:machinations": {
      // Bastion's Machinations (When Revealed): each player places the top
      // 9 cards of their deck facedown under here.
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!remaining.length) return true;
      const [who, ...rest] = remaining;
      ports.queue(
        s,
        E("magneto-native:store-player-top", {
          playerId: who,
          count: 9,
          schemeId: e.id,
          after: rest.length
            ? [M("machinations", { id: e.id, remaining: rest })]
            : [],
          actorId: who,
        }),
      );
      return true;
    }
    case "mgc:nano": {
      // Nano-Sentinel Tech (When Revealed): your nemesis minion enters play
      // engaged with you, and this card attaches to it.
      const nano = encounterInstance(s, String(e.id));
      if (!nano) return true;
      if (!view || over(s)) {
        ports.queue(s, E("finishResolution", { id: nano.id }));
        return true;
      }
      const before = new Set(s.minions.map((m) => m.id));
      ports.nemesisMinion(s, playerId);
      const host = s.minions.find((m) => !before.has(m.id));
      if (!host) {
        ports.log(
          s,
          `${name(NANO_SENTINEL_TECH)}: no nemesis minion enters play; it is discarded.`,
          "info",
        );
        ports.queue(s, E("finishResolution", { id: nano.id }));
        return true;
      }
      ports.attach(s, nano, host.id);
      ports.log(
        s,
        `${name(NANO_SENTINEL_TECH)} attaches to ${name(host.code)}: +4 hit points and the Sentinel trait.`,
        "bad",
      );
      return true;
    }
    case "mgc:nano-discard":
      ports.queue(s, E("finishResolution", { id: e.id }));
      return true;
    case "mgc:nano-victory": {
      // Nano-Sentinel Tech (Victory 1) leaves with its minion.
      const i = s.encounter.discard.findIndex((p) => p.id === e.id);
      if (i >= 0)
        (s.victoryDisplay ||= []).push(s.encounter.discard.splice(i, 1)[0]);
      return true;
    }
    case "mgc:bastion": {
      // Bastion (Boost): deal this card to yourself facedown.
      if (!alive(s, playerId)) return true;
      const activation = s.attack || s.scheming;
      if (activation && !activation.retainedBoostIds?.includes(String(e.id)))
        (activation.retainedBoostIds ||= []).push(String(e.id));
      const p = encounterInstance(s, String(e.id));
      if (!p) return true;
      ports.dealCard(s, p, playerId);
      ports.log(
        s,
        `${name(BASTION)}: ${ports.heroName(s, playerId)} is dealt Bastion as a facedown encounter card.`,
        "bad",
      );
      return true;
    }
    case "mgc:portal": {
      // Nimrod's Portal (When Defeated): in player order, each player
      // discards the top 2 encounter cards and takes indirect damage equal
      // to their boost icons.
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!remaining.length || over(s)) return true;
      const [who, ...rest] = remaining;
      let icons = 0;
      for (let n = 0; n < 2; n++) {
        const { piece } = ports.discardTop(s);
        if (piece) icons += Number(card(piece.code)?.boost || 0);
      }
      ports.log(
        s,
        `${name(NIMRODS_PORTAL)}: ${ports.heroName(s, who)} discards 2 encounter cards with ${plural(icons, "boost icon")}.`,
        "bad",
      );
      ports.queue(
        s,
        ...(icons
          ? [
              E("indirect", {
                actorId: who,
                amount: icons,
                source: NIMRODS_PORTAL,
                sourceTitle: name(NIMRODS_PORTAL),
                zzzaxBatchId: `mgc-portal:${s.nextId++}`,
                zzzaxBatchOwner: who,
              }),
            ]
          : []),
        ...(rest.length
          ? [M("portal", { remaining: rest, actorId: rest[0] })]
          : []),
      );
      return true;
    }
    // ------------------------------------------------- role upgrades
    case "mgc:coup-window": {
      const packet = e.packet as Effect;
      const coup = findInPlay(s, String(e.id));
      if (!coup || !live(s, coup)) {
        ports.queue(s, packet);
        return true;
      }
      ports.choose(
        s,
        name(coup.code),
        "When you attack: this attack deals 3 additional damage and gains overkill. Coup de Grâce leaves the game and the campaign.",
        [
          O(
            "mgc-coup",
            "Use Coup de Grâce",
            [M("coup", { id: coup.id, packet, actorId: s.activePlayerId })],
            coup.code,
          ),
          O("mgc-coup-pass", "Continue the attack", [packet]),
        ],
      );
      return true;
    }
    case "mgc:coup": {
      const packet = e.packet as Effect;
      used(s, String(e.id), ports);
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + 3,
        overkill: true,
      });
      ports.log(
        s,
        "Coup de Grâce: this attack deals 3 additional damage and gains overkill.",
        "good",
      );
      return true;
    }
    case "mgc:swagger": {
      if (!s.attack || !findInPlay(s, String(e.id))) return true;
      s.attack.defenseBonus = (s.attack.defenseBonus || 0) + 3;
      used(s, String(e.id), ports);
      ports.queue(s, E("ready", { target: "hero" }));
      ports.log(
        s,
        "Swagger: +3 DEF for this basic defense; the hero readies.",
        "good",
      );
      return true;
    }
    case "mgc:determined":
      ports.pay(
        s,
        2,
        [],
        [M("determined-paid", { id: e.id })],
        name(DETERMINED_DEFENSE),
        true,
      );
      return true;
    case "mgc:determined-paid":
      if (!s.attack || !findInPlay(s, String(e.id))) return true;
      s.attack.mgcDetermined = true;
      used(s, String(e.id), ports);
      ports.log(
        s,
        "Determined Defense: this attack removes threat from the main scheme instead of dealing damage.",
        "good",
      );
      return true;
    case "mgc:determined-threat": {
      // A thwart by the defending hero: confused, it is replaced.
      const amount = Math.min(Number(e.amount || 0), s.scheme.threat);
      const legal = ports.schemeTargets(s, true).some((t) => t.id === "main");
      if (amount > 0 && !legal)
        ports.log(
          s,
          "Determined Defense: threat cannot be removed from the main scheme now.",
          "info",
        );
      ports.thwartProgram(
        s,
        amount > 0 && legal
          ? [M("distribute", { packets: [{ target: "main", amount }] })]
          : [],
        [],
      );
      return true;
    }
    case "mgc:distribute":
      ports.threatDistribution(
        s,
        e.packets as { target: string; amount: number }[],
        [],
      );
      return true;
    case "mgc:brazen":
      ports.pay(
        s,
        1,
        [],
        [M("brazen-paid", { id: e.id })],
        name(BRAZEN_DEFENSE),
        true,
      );
      return true;
    case "mgc:brazen-paid": {
      const a = s.attack;
      if (!a || !findInPlay(s, String(e.id))) return true;
      a.mgcBrazen = true;
      a.prevented += 3;
      used(s, String(e.id), ports);
      ports.queue(
        s,
        E("damage", {
          target: a.attacker,
          amount: 3,
          source: "hero",
          actorId: s.activePlayerId,
        }),
      );
      ports.log(
        s,
        "Brazen Defense: 3 damage from this attack is prevented and the attacker takes 3 damage.",
        "good",
      );
      return true;
    }
    case "mgc:ferocious":
    case "mgc:shock":
    case "mgc:heroic":
    case "mgc:mentorship": {
      const code = {
        "mgc:ferocious": FEROCIOUS_ATTACK,
        "mgc:shock": SHOCK_AND_AWE,
        "mgc:heroic": HEROIC_INTERVENTION,
        "mgc:mentorship": MENTORSHIP,
      }[e.type]!;
      ports.pay(
        s,
        3,
        [],
        [
          M(`${e.type.slice(4)}-paid`, {
            id: e.id,
            playerId,
            actorId: playerId,
          }),
        ],
        name(code),
        true,
      );
      return true;
    }
    case "mgc:ferocious-paid":
    case "mgc:shock-paid": {
      if (!findInPlay(s, String(e.id))) return true;
      const ferocious = e.type === "mgc:ferocious-paid";
      used(s, String(e.id), ports);
      const after = ferocious
        ? [E("ready", { target: "hero" })]
        : alliesOf(s).map((p) => E("ready", { target: p.id }));
      const targets = ports.enemyTargets(s);
      if (s.player.stunned || !targets.length) {
        ports.attackProgram(s, [], after);
        return true;
      }
      ports.choose(
        s,
        name(ferocious ? FEROCIOUS_ATTACK : SHOCK_AND_AWE),
        "Deal 6 damage to an enemy.",
        targets.map((t) =>
          O(t.id, t.label, [
            M("strike", { target: t.id, after, actorId: playerId }),
          ]),
        ),
      );
      return true;
    }
    case "mgc:strike":
      ports.attackProgram(
        s,
        [
          E("damage", {
            target: e.target,
            amount: 6,
            source: "hero",
            attack: true,
            attackInitiated: true,
          }),
        ],
        (e.after as Effect[]) || [],
      );
      return true;
    case "mgc:heroic-paid":
    case "mgc:mentorship-paid": {
      if (!findInPlay(s, String(e.id))) return true;
      const heroic = e.type === "mgc:heroic-paid";
      used(s, String(e.id), ports);
      ports.thwartProgram(
        s,
        [
          M("allocate", {
            title: name(heroic ? HEROIC_INTERVENTION : MENTORSHIP),
            thwart: true,
            remaining: 5,
            assigned: {},
            actorId: playerId,
          }),
        ],
        heroic
          ? [E("status", { target: "hero", status: "tough" })]
          : alliesOf(s).map((p) => E("ready", { target: p.id })),
      );
      return true;
    }
    case "mgc:group-assault":
    case "mgc:rescue-operation": {
      if (!findInPlay(s, String(e.id))) return true;
      const st = (s.mutgenCampaign ||= { expert: false });
      const assault = e.type === "mgc:group-assault";
      if (assault) st.assault = phaseKey(s);
      else st.rescue = phaseKey(s);
      used(s, String(e.id), ports);
      ports.log(
        s,
        `${name(assault ? GROUP_ASSAULT : RESCUE_OPERATION)}: allies take no consequential damage from ${assault ? "attacking" : "thwarting"} this phase.`,
        "good",
      );
      return true;
    }
    case "mgc:compassion": {
      // Compassion: heal 3 damage from among characters you control, then
      // draw 1 card.
      if (!view) return true;
      if (e.id) {
        if (!findInPlay(s, String(e.id))) return true;
        used(s, String(e.id), ports);
      }
      const remaining = Number(e.remaining || 0);
      const wounded = [
        ...(view.player.hp < ports.identityMaxHP(s, playerId)
          ? [{ id: `hero:${playerId}`, label: ports.heroName(s, playerId) }]
          : []),
        ...view.player.inPlay
          .filter(
            (p) =>
              card(p.code)?.type_code === "ally" &&
              !p.treatedAsMinion &&
              p.damage > 0,
          )
          .map((p) => ({ id: p.id, label: name(p.code) })),
      ];
      if (remaining <= 0 || !wounded.length) {
        ports.draw(s, playerId, 1);
        return true;
      }
      ports.choose(
        s,
        "Compassion",
        `Heal ${plural(remaining, "damage")} from among characters you control.`,
        wounded.map((t) =>
          O(`${t.id}:heal`, `Heal 1 damage · ${t.label}`, [
            E("heal", { target: t.id, amount: 1, actorId: playerId }),
            M("compassion", {
              remaining: remaining - 1,
              playerId,
              actorId: playerId,
            }),
          ]),
        ),
      );
      return true;
    }
    case "mgc:surprise": {
      if (!findInPlay(s, String(e.id))) return true;
      used(s, String(e.id), ports);
      ports.queue(
        s,
        M("allocate", {
          title: "Surprise!",
          thwart: false,
          remaining: 3,
          assigned: {},
          actorId: s.activePlayerId,
        }),
        ...(ports.enemies(s).length
          ? [
              E("target", {
                group: "enemy",
                title: "Surprise! · confuse an enemy",
                action: E("status", { status: "confused" }),
              }),
            ]
          : []),
      );
      return true;
    }
    case "mgc:resource-spent": {
      // A Hero Resource upgrade was spent: its bonus, and it leaves the game.
      if (!findInPlay(s, String(e.id))) return true;
      used(s, String(e.id), ports);
      switch (e.code) {
        case WAR_CRY:
          ports.queue(s, E("status", { target: "hero", status: "tough" }));
          break;
        case BODYGUARD:
          ports.draw(s, playerId, 1);
          break;
        case FORTITUDE:
          if (ports.enemies(s).length)
            ports.queue(
              s,
              E("target", {
                group: "enemy",
                title: "Fortitude · stun an enemy",
                action: E("status", { status: "stunned" }),
              }),
            );
          break;
        case IMPROVISATION: {
          const allies = alliesOf(s);
          if (allies.length)
            ports.choose(
              s,
              "Improvisation",
              "Ready an ally and heal 2 damage from it.",
              allies.map((p) =>
                O(
                  p.id,
                  name(p.code),
                  [
                    E("ready", { target: p.id }),
                    E("heal", { target: p.id, amount: 2 }),
                  ],
                  p.code,
                ),
              ),
            );
          break;
        }
      }
      return true;
    }
    default:
      throw Error(`Unknown Mutant Genesis campaign effect: ${e.type}`);
  }
}
