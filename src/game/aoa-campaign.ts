/**
 * The Age of Apocalypse campaign (the rulebook's campaign mode, side
 * missions and each scenario's campaign instructions): the campaign's cards
 * (45164–45183), the per-game campaign setup and the facts its victory
 * instructions record in the campaign log.
 *
 * - Every campaign scenario shuffles the Age of Apocalypse encounter set
 *   (Agent of Apocalypse, Worldwide Crisis) into the encounter deck.
 * - Side missions: a MISSION side scheme (an available one at random in
 *   scenarios 1–4, Protect the Professor in En Sabah Nur) and an available
 *   OVERSEER minion at random begin the game in the mission area. Cards in
 *   the mission area are in play under no player's control and only
 *   abilities that refer to the mission area affect them. Players cannot
 *   thwart a MISSION side scheme.
 * - While a MISSION side scheme is in play, a player who plays an ally
 *   chooses their play area or the mission. Allies at the mission do not
 *   count against the ally limit, their text boxes are blank except for
 *   traits, and upgrades may attach to them. A card leaving the mission area
 *   goes to its owner's discard pile.
 * - Mission Team (171A, the first player controls it) makes mission
 *   attempts: discard a card from the top of your deck for each ally at the
 *   mission, assign each to a different ally (a matching resource icon makes
 *   it participate), deal the participants' ATK to the enemies at the
 *   mission one at a time and remove their THW from the MISSION side scheme.
 *   It cannot be defeated while a minion is at the mission; the OVERSEER
 *   cannot take damage while another minion is there.
 * - Each MISSION side scheme flips to its Finished side when defeated or at
 *   4 attempt counters, removing the mission area from the game.
 * - Expert campaign: hit points carry over; a player heals to full (or
 *   rejoins after being defeated) by placing 3 threat on the MISSION side
 *   scheme during setup.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import type { MgcCampaignPorts } from "./mutgen-campaign.js";
import { allInPlay, playerOrder, seatView } from "./team.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

// The Age of Apocalypse encounter set.
export const AGENT = "45164";
export const CRISIS = "45165";
// The MISSION side schemes and their Finished sides.
export const SEATTLE = "45166a";
export const EVACUATE = "45167a";
export const SABOTAGE = "45168a";
export const LOST_MUTANTS = "45169a";
export const PROFESSOR = "45170a";
/** MISSION side schemes 1/5–4/5, chosen at random for scenarios 1–4. */
export const AOA_MISSIONS = [
  SEATTLE,
  EVACUATE,
  SABOTAGE,
  LOST_MUTANTS,
] as const;
export const AOA_ALL_MISSIONS = [...AOA_MISSIONS, PROFESSOR] as const;
export const FINISHED: Record<string, string> = {
  [SEATTLE]: "45166b",
  [EVACUATE]: "45167b",
  [SABOTAGE]: "45168b",
  [LOST_MUTANTS]: "45169b",
  [PROFESSOR]: "45170b",
};
// The player campaign cards.
export const MISSION_TEAM = "45171a";
export const TEAM_FINISHED = "45171b";
export const DESTINY = "45172";
export const BLINK = "45173";
export const MORPH = "45174";
export const X_MAN = "45175";
export const AOA_CAMPAIGN_ALLIES = [DESTINY, BLINK, MORPH, X_MAN] as const;
export const DESPERATE_MEASURES = "45176";
// The campaign's other encounter cards.
export const SEA_WALL = "45177";
export const REFUGEES = "45178";
// The OVERSEER minions (their other sides are the Prelates).
export const MISTER_SINISTER = "45179a";
export const SHADOW_KING = "45180a";
export const ABYSS = "45181a";
export const SUGAR_MAN = "45182a";
export const RASPUTIN = "45183a";
export const AOA_OVERSEERS = [
  MISTER_SINISTER,
  SHADOW_KING,
  ABYSS,
  SUGAR_MAN,
  RASPUTIN,
] as const;
/** Professor X cannot enter play during En Sabah Nur. */
export const PROFESSOR_X = ["32019", "37017"] as const;
/** Copies of each card in the box. */
const COPIES: Record<string, number> = {
  [AGENT]: 2,
  [CRISIS]: 2,
  [DESPERATE_MEASURES]: 4,
  [REFUGEES]: 4,
};
const MISSION_THREAT_PER_HERO = 5;
const ATTEMPT_LIMIT = 4;
const TEAM_REDUCTION = 2;
const HEAL_THREAT = 3;
const SEATTLE_THREAT_PER_HERO = 2;
const SABOTAGE_DAMAGE = 3;
const SHADOW_KING_THREAT = 2;
const SUGAR_MAN_HEAL = 3;
const DESTINY_THREAT = 2;
const BLINK_DAMAGE = 2;
/** The encounter cards whose When Revealed abilities resolve here. */
export const AOA_ENCOUNTER_CODES = [AGENT, CRISIS, REFUGEES] as const;
/** The obligations that stay in play when revealed. */
export const AOA_IN_PLAY_OBLIGATIONS = [REFUGEES] as const;
/** Side schemes with a printed victory value. */
export const AOA_VICTORY_SCHEMES = [SEA_WALL] as const;
/** Every face with dedicated rules here. */
export const AOA_SCRIPT_CODES = [
  AGENT,
  CRISIS,
  ...AOA_ALL_MISSIONS,
  ...AOA_ALL_MISSIONS.map((code) => FINISHED[code]),
  MISSION_TEAM,
  TEAM_FINISHED,
  ...AOA_CAMPAIGN_ALLIES,
  DESPERATE_MEASURES,
  SEA_WALL,
  REFUGEES,
  ...AOA_OVERSEERS,
] as const;

/** One player's campaign state for this game. */
export interface AoaCampaignSeat {
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Expert campaign: this player heals to full (or rejoins after being
   * defeated) by placing 3 threat on the MISSION side scheme. */
  heal?: boolean;
  /** Liberate the Seattle Core was defeated: shuffle 1 copy of Desperate
   * Measures into the deck. */
  desperate?: boolean;
  /** Evacuate Survivors was not defeated: shuffle a copy of Panicked
   * Refugees into the deck. */
  refugees?: boolean;
  /** The cards the campaign log lets this player include (an upgrade or a
   * support from any aspect, a campaign ally), outside the deck size. */
  cards?: string[];
}
export interface AoaCampaignSetup {
  campaign: "aoa";
  /** 0–4: Unus, Four Horsemen, Apocalypse, Dark Beast, En Sabah Nur. */
  stage: number;
  expert?: boolean;
  /** The MISSION side schemes not struck from the log (scenarios 1–4). */
  missions: string[];
  /** The OVERSEER minions not struck from the log. */
  overseers: string[];
  /** Sabotage the Sea Wall was not defeated: North American Sea Wall joins
   * the encounter deck. */
  seaWall?: boolean;
  seats: AoaCampaignSeat[];
}
/** A mission attempt in progress. */
export interface AoaAttempt {
  playerId: string;
  /** The discarded cards still to be assigned, in order. */
  cards: { id: string; code: string }[];
  /** Allies already assigned a card. */
  assigned: string[];
  /** The participating allies. */
  participants: string[];
  /** Mister Sinister: the resource icons already used to participate. */
  icons: string[];
  /** The damage pool. */
  pool: number;
}
export interface AoaCampaignState {
  setup: AoaCampaignSetup;
  /** This game's MISSION side scheme (its front) and OVERSEER minion. */
  mission?: string;
  overseer?: string;
  /** The mission area: the MISSION side scheme, the minions and the allies
   * at the mission and the upgrades attached to them. */
  area: Piece[];
  /** Set-aside campaign cards: Desperate Measures, the campaign allies. */
  aside: Piece[];
  attempts: number;
  /** The MISSION side scheme was defeated, or flipped at 4 attempts. */
  missionDefeated?: boolean;
  finished?: boolean;
  overseerDefeated?: boolean;
  /** Mission Team: the cost reduction of the next ally played to the
   * mission, for this phase. */
  reduction?: { key: string; amount: number };
  /** The chosen destination of an ally being played. */
  dest?: Record<string, "own" | "mission">;
  /** The watched cards in each player's hand. */
  hand?: Record<string, string[]>;
  /** The setup ally search was offered. */
  searched?: boolean;
  /** The players whose searched ally counts toward their opening hand. */
  starting?: string[];
  attempt?: AoaAttempt;
}
/** The facts the victory instructions record. */
export interface AoaOutcome {
  mission?: string;
  missionDefeated: boolean;
  overseer?: string;
  overseerDefeated: boolean;
  /** Each player's remaining hit points, in seat order. */
  remainingHP: number[];
  /** Each player defeated during the game, in seat order. */
  defeatedPlayers: boolean[];
}

export interface AoaCampaignPorts extends MgcCampaignPorts {
  /** End the game. */
  endGame(s: GameState, won: boolean, reason: string): void;
  /** This player's identity traits. */
  heroTraits(s: GameState, playerId: string): string[];
  /** A minion activates against this player. */
  activateMinion(s: GameState, id: string, playerId: string): void;
}

const M = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `aoac:${name}`,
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
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 || word === "damage" || word === "threat" ? "" : "s"}`;
const typeOf = (code: string) => card(code)?.type_code;
const traitsOf = (code: string) =>
  (card(code)?.traits || "")
    .replace(/\.$/, "")
    .split(/\.\s*/)
    .map((t) => t.trim())
    .filter(Boolean);
/** The first player, or the next player in order once they are defeated. */
function firstPlayer(s: GameState): string | undefined {
  if (alive(s, s.firstPlayerId)) return s.firstPlayerId;
  return playerOrder(s).find((seat) => !seat.eliminated)?.id;
}
const seatsInOrder = (s: GameState) =>
  playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
const heroes = (s: GameState) => s.playerCount || s.players.length;
function shuffled<T>(list: T[], random: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function encounterPiece(
  s: GameState,
  code: string,
  makePiece: (s: GameState, code: string) => Piece,
) {
  const p = makePiece(s, code);
  delete p.ownerId;
  return p;
}
function resetFields(p: Piece) {
  for (const key of Object.keys(p))
    if (!["id", "code", "ownerId"].includes(key))
      delete (p as unknown as Record<string, unknown>)[key];
  Object.assign(p, {
    exhausted: false,
    damage: 0,
    counters: 0,
    tough: false,
    stunned: false,
    confused: false,
  });
  return p;
}

// ---------------------------------------------------------------------------
// Resource icons and the mission area
// ---------------------------------------------------------------------------

export type AoaIcon = "energy" | "mental" | "physical" | "wild";
const ICONS: AoaIcon[] = ["energy", "mental", "physical", "wild"];
/** A card's printed resource icons, one entry per icon. */
export function aoaIcons(code: string): AoaIcon[] {
  const c = card(code) as unknown as Record<string, unknown> | undefined;
  if (!c) return [];
  return ICONS.flatMap((icon) =>
    Array(Number(c[`resource_${icon}`] || 0)).fill(icon),
  );
}
const iconLabel = (icons: AoaIcon[]) =>
  icons.length ? icons.join(", ") : "no resource icon";

export function aoaState(s: GameState): AoaCampaignState | undefined {
  return s.aoaCampaign;
}
/** The MISSION side scheme in the mission area, while it is in play. */
export function aoaMissionScheme(s: GameState): Piece | undefined {
  const st = s.aoaCampaign;
  if (!st || st.finished) return undefined;
  return st.area.find((p) => includes(AOA_ALL_MISSIONS, p.code));
}
/** A MISSION side scheme is in play. */
export function aoaMissionActive(s: GameState): boolean {
  return !!aoaMissionScheme(s) && !over(s);
}
/** The allies at the mission. */
export function aoaMissionAllies(s: GameState): Piece[] {
  return (s.aoaCampaign?.area || []).filter((p) => typeOf(p.code) === "ally");
}
/** The minions at the mission. */
export function aoaMissionMinions(s: GameState): Piece[] {
  return (s.aoaCampaign?.area || []).filter((p) => typeOf(p.code) === "minion");
}
/** The upgrades attached to a card at the mission. */
export function aoaAttachedAtMission(s: GameState, id: string): Piece[] {
  return (s.aoaCampaign?.area || []).filter((p) => p.attachedTo === id);
}
/** A piece in the mission area. */
export function aoaInMissionArea(s: GameState, id: string): boolean {
  return !!s.aoaCampaign?.area.some((p) => p.id === id);
}
/** "Attached ally gets +N THW/ATK/hit points": the printed bonuses of an
 * upgrade attached to an ally at the mission. */
export function aoaUpgradeBonus(code: string): {
  attack: number;
  thwart: number;
  health: number;
} {
  const out = { attack: 0, thwart: 0, health: 0 };
  const found = /Attached ally gets ([^.]*)/.exec(plain(card(code)?.text));
  if (!found) return out;
  for (const m of found[1].matchAll(/\+(\d+) (THW|ATK|hit points?)/g)) {
    const n = Number(m[1]);
    if (m[2] === "THW") out.thwart += n;
    else if (m[2] === "ATK") out.attack += n;
    else out.health += n;
  }
  return out;
}
/** An ally at the mission: printed THW, ATK and hit points, and its
 * upgrades' bonuses (its own text box is blank). */
export function aoaMissionStat(
  s: GameState,
  ally: Piece,
  kind: "attack" | "thwart" | "health",
): number {
  const c = card(ally.code);
  const printed = c?.[kind];
  return (
    (typeof printed === "number" ? printed : 0) +
    aoaAttachedAtMission(s, ally.id).reduce(
      (n, u) => n + aoaUpgradeBonus(u.code)[kind],
      0,
    )
  );
}
/** An ally at the mission's resource icons: printed, and wild with
 * Desperate Measures attached. */
export function aoaMissionAllyIcons(s: GameState, ally: Piece): AoaIcon[] {
  const icons = aoaIcons(ally.code);
  if (
    aoaAttachedAtMission(s, ally.id).some((u) => u.code === DESPERATE_MEASURES)
  )
    icons.push("wild");
  return icons;
}
/** A minion at the mission's hit points. */
export function aoaMinionHP(s: GameState, p: Piece): number {
  const c = card(p.code);
  const h = typeof c?.health === "number" ? c.health : 0;
  return c?.health_per_hero ? h * heroes(s) : h;
}
/** The minions at the mission that can take damage now: the OVERSEER only
 * while no other minion is there. */
function damageable(s: GameState): Piece[] {
  const minions = aoaMissionMinions(s);
  const others = minions.filter((m) => !includes(AOA_OVERSEERS, m.code));
  return others.length ? others : minions;
}
function ownerOf(p: Piece) {
  return p.ownerId;
}
const heroLabel = (
  s: GameState,
  playerId: string,
  ports: Pick<AoaCampaignPorts, "heroName">,
) => (s.players.length > 1 ? ` (${ports.heroName(s, playerId)})` : "");

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, before each player's deck is shuffled: this game's MISSION side
 * scheme and OVERSEER, the cards the log adds to the deck and expert hit
 * points. */
export function aoaSeatSetup(
  s: GameState,
  setup: AoaCampaignSetup | undefined,
  index: number,
  makePiece: (s: GameState, code: string) => Piece,
  random: (s: GameState) => number,
): void {
  if (setup?.campaign !== "aoa") return;
  if (!s.aoaCampaign) {
    const pick = (list: string[]) =>
      list.length ? list[Math.floor(random(s) * list.length)] : undefined;
    const missions = setup.missions.filter((code) =>
      includes(AOA_MISSIONS, code),
    );
    const overseers = setup.overseers.filter((code) =>
      includes(AOA_OVERSEERS, code),
    );
    s.aoaCampaign = {
      setup: structuredClone(setup),
      mission: setup.stage >= 4 ? PROFESSOR : pick(missions),
      overseer: pick(overseers),
      area: [],
      aside: [],
      attempts: 0,
    };
  }
  const st = s.aoaCampaign;
  const seat = setup.seats[index] || {};
  const playerId = s.activePlayerId;
  const add = (code: string, encounter = false) => {
    const p = makePiece(s, code);
    if (encounter) delete p.ownerId;
    else p.ownerId = playerId;
    s.player.deck.push(p);
  };
  for (const code of seat.cards || [])
    if (card(code) && !s.player.deck.some((p) => p.code === code)) add(code);
  if (seat.desperate) add(DESPERATE_MEASURES);
  // Evacuate Survivors' setup, or the log's "must shuffle" for the rest of
  // the campaign.
  if (st.mission === EVACUATE || seat.refugees) add(REFUGEES, true);
  if (seat.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** Setup, after the scenario's own: the Age of Apocalypse set, North
 * American Sea Wall, the mission area with the MISSION side scheme and the
 * OVERSEER, Mission Team for the first player, the set-aside campaign cards
 * and the expert campaign's healing. */
export function aoaEncounterSetup(
  s: GameState,
  setup: AoaCampaignSetup | undefined,
  ports: AoaCampaignPorts,
): void {
  if (setup?.campaign !== "aoa") return;
  const st = s.aoaCampaign;
  if (!st) return;
  const make = (code: string) => encounterPiece(s, code, ports.makePiece);
  for (const code of [AGENT, CRISIS])
    for (let i = 0; i < COPIES[code]; i++) s.encounter.deck.push(make(code));
  if (
    (setup.seaWall || st.mission === SABOTAGE) &&
    ![...s.encounter.deck, ...s.encounter.discard].some(
      (p) => p.code === SEA_WALL,
    )
  )
    s.encounter.deck.push(make(SEA_WALL));
  // The Prelates are on the other sides of the OVERSEERs: the chosen
  // OVERSEER's Prelate is not in the encounter deck.
  if (st.overseer) {
    const prelate = st.overseer.replace(/a$/, "b");
    for (const zone of [s.encounter.deck, s.encounter.discard]) {
      const i = zone.findIndex((p) => p.code === prelate);
      if (i >= 0) zone.splice(i, 1);
    }
    // Apocalypse sets the Prelates aside.
    if (s.apocalypse)
      s.apocalypse.prelates = s.apocalypse.prelates.filter(
        (p) => p.code !== prelate,
      );
  }
  ports.shuffleEncounter(s);
  if (st.mission) {
    const scheme = make(st.mission);
    scheme.counters = MISSION_THREAT_PER_HERO * heroes(s);
    st.area.push(scheme);
  }
  if (st.overseer) st.area.push(make(st.overseer));
  // Liberate the Seattle Core: Desperate Measures set aside. Find Lost
  // Mutants: the campaign allies set aside.
  if (st.mission === SEATTLE)
    for (let i = 0; i < COPIES[DESPERATE_MEASURES]; i++)
      st.aside.push(ports.makePiece(s, DESPERATE_MEASURES));
  if (st.mission === LOST_MUTANTS)
    for (const code of AOA_CAMPAIGN_ALLIES)
      if (!setup.seats.some((seat) => seat.cards?.includes(code)))
        st.aside.push(ports.makePiece(s, code));
  const first = firstPlayer(s);
  if (first) {
    const team = ports.makePiece(s, MISSION_TEAM);
    team.ownerId = first;
    seatView(s, first).player.inPlay.push(team);
  }
  // Expert campaign: heal to full by placing 3 threat on the MISSION side
  // scheme.
  const scheme = aoaMissionScheme(s);
  s.players.forEach((seat, index) => {
    if (!setup.seats[index]?.heal || !scheme) return;
    scheme.counters += HEAL_THREAT;
    const view = seatView(s, seat.id);
    view.player.hp = Math.max(view.player.hp, ports.identityMaxHP(s, seat.id));
    ports.log(
      s,
      `Campaign: ${ports.heroName(s, seat.id)} places ${HEAL_THREAT} threat on ${name(scheme.code)} and heals to full.`,
      "info",
    );
  });
  st.hand = {};
  ports.log(
    s,
    `Campaign: ${st.mission ? name(st.mission) : "no mission"} and ${st.overseer ? name(st.overseer) : "no Overseer"} begin the game in the mission area; the first player controls ${name(MISSION_TEAM)}.`,
    "info",
  );
}

/** Before the opening hands: each player searches their deck for an ally
 * and adds it to their hand (expert campaign: one sharing a trait with
 * their hero). */
export function aoaAllySearch(s: GameState): Effect[] {
  const st = s.aoaCampaign;
  if (!st || st.searched) return [];
  st.searched = true;
  return seatsInOrder(s).map((playerId) =>
    M("search-ally", { playerId, actorId: playerId }),
  );
}

// ---------------------------------------------------------------------------
// Hands: Panicked Refugees and the campaign allies
// ---------------------------------------------------------------------------

const WATCHED = [REFUGEES, ...AOA_CAMPAIGN_ALLIES];
/** The watched cards that entered a player's hand since the last look:
 * Panicked Refugees' Forced Response and the campaign allies' Responses. */
export function aoaObserveHands(s: GameState): Effect[] {
  const st = s.aoaCampaign;
  if (!st?.hand || over(s)) return [];
  const effects: Effect[] = [];
  for (const seat of s.players) {
    if (seat.eliminated) continue;
    const before = st.hand[seat.id] || [];
    const now = seatView(s, seat.id)
      .player.hand.filter((p) => includes(WATCHED, p.code))
      .map((p) => p.id);
    for (const id of now)
      if (!before.includes(id)) {
        const p = seatView(s, seat.id).player.hand.find((q) => q.id === id)!;
        effects.push(...handEntered(s, seat.id, p));
      }
    st.hand[seat.id] = now;
  }
  return effects;
}
function handEntered(s: GameState, playerId: string, p: Piece): Effect[] {
  const f = { id: p.id, playerId, actorId: playerId };
  if (p.code === REFUGEES) return [M("refugees", f)];
  const text: Record<string, string> = {
    [DESTINY]: `remove ${DESTINY_THREAT} threat from the main scheme`,
    [BLINK]: `deal ${BLINK_DAMAGE} damage to the villain`,
    [MORPH]: "confuse the villain",
    [X_MAN]: "give your identity a tough status card",
  };
  if (!text[p.code]) return [];
  return [
    E("optional", {
      title: name(p.code),
      text: `Response: ${name(p.code)} entered your hand — ${text[p.code]}?`,
      effects: [M("campaign-ally", f)],
      image: p.code,
      actorId: playerId,
    }),
  ];
}

// ---------------------------------------------------------------------------
// Playing allies and upgrades to the mission
// ---------------------------------------------------------------------------

/** A new play of this card starts: forget an earlier destination. */
export function aoaClearDestination(s: GameState, id: string): void {
  if (s.aoaCampaign?.dest) delete s.aoaCampaign.dest[id];
}
/** While a MISSION side scheme is in play, a player who plays an ally
 * chooses their play area or the mission, before paying its cost. */
export function aoaPlayChoice(
  s: GameState,
  p: Piece,
  ports: Pick<AoaCampaignPorts, "choose" | "cardCost">,
  resume: Effect,
): boolean {
  const st = s.aoaCampaign;
  if (!st || !aoaMissionActive(s) || typeOf(p.code) !== "ally") return false;
  if (st.dest?.[p.id]) return false;
  const pending = reduction(s);
  const own = ports.cardCost(s, p);
  (st.dest ||= {})[p.id] = "mission";
  const mission = ports.cardCost(s, p);
  delete st.dest[p.id];
  ports.choose(
    s,
    name(p.code),
    "Play this ally into your play area or put it in the mission area?",
    [
      O(
        "aoa-own",
        `Your play area · cost ${own}`,
        [M("dest", { id: p.id, dest: "own" }), resume],
        p.code,
      ),
      O(
        "aoa-mission",
        `The mission area · cost ${mission}${pending ? ` (Mission Team −${pending})` : ""} · text box blank, outside the ally limit`,
        [M("dest", { id: p.id, dest: "mission" }), resume],
        p.code,
      ),
    ],
  );
  return true;
}
function reduction(s: GameState): number {
  const r = s.aoaCampaign?.reduction;
  return r && r.key === phaseKey(s) ? r.amount : 0;
}
/** Mission Team: the next ally played to the mission this phase costs 2
 * less. */
export function aoaCostReduction(s: GameState, p?: Piece): number {
  if (!p || s.aoaCampaign?.dest?.[p.id] !== "mission") return 0;
  return reduction(s);
}
/** play(): an ally whose player chose the mission enters the mission area
 * (blank text, outside the ally limit). */
export function aoaPlayToMission(
  s: GameState,
  p: Piece,
  ports: Pick<AoaCampaignPorts, "log" | "heroName">,
): boolean {
  const st = s.aoaCampaign;
  if (!st || st.dest?.[p.id] !== "mission") return false;
  delete st.dest[p.id];
  if (!aoaMissionActive(s)) return false;
  if (reduction(s)) delete st.reduction;
  p.ownerId ||= s.activePlayerId;
  resetFields(p);
  st.area.push(p);
  ports.log(
    s,
    `${name(p.code)} goes to the mission${heroLabel(s, p.ownerId, ports)}.`,
    "good",
  );
  return true;
}
/** The allies at the mission an upgrade played now may attach to: the
 * upgrades that attach to an ally, one copy per ally. */
export function aoaMissionAttachTargets(
  s: GameState,
  upgrade: Piece | undefined,
): { id: string; label: string; code: string }[] {
  if (!upgrade || !aoaMissionActive(s) || typeOf(upgrade.code) !== "upgrade")
    return [];
  if (!/Attach to an ally\b/.test(plain(card(upgrade.code)?.text))) return [];
  return aoaMissionAllies(s)
    .filter(
      (ally) =>
        !aoaAttachedAtMission(s, ally.id).some(
          (u) => name(u.code) === name(upgrade.code),
        ),
    )
    .map((ally) => ({
      id: ally.id,
      label: `${name(ally.code)} · at the mission`,
      code: ally.code,
    }));
}
/** An upgrade attaches to an ally at the mission: it joins the mission
 * area. */
export function aoaAttachAtMission(
  s: GameState,
  upgrade: Piece,
  target: string,
  ports: Pick<AoaCampaignPorts, "log">,
): boolean {
  const st = s.aoaCampaign;
  if (!st || !aoaMissionAllies(s).some((a) => a.id === target)) return false;
  for (const seat of s.players) {
    const zone = seatView(s, seat.id).player.inPlay;
    const i = zone.findIndex((p) => p.id === upgrade.id);
    if (i >= 0) zone.splice(i, 1);
  }
  upgrade.ownerId ||= s.activePlayerId;
  upgrade.attachedTo = target;
  st.area.push(upgrade);
  ports.log(
    s,
    `${name(upgrade.code)} attaches to ${name(st.area.find((p) => p.id === target)!.code)} at the mission.`,
    "good",
  );
  return true;
}
/** The searched ally counts toward the active player's opening hand. */
export function aoaStartingCards(s: GameState): number {
  const st = s.aoaCampaign;
  const i = st?.starting?.indexOf(s.activePlayerId) ?? -1;
  if (!st?.starting || i < 0) return 0;
  st.starting.splice(i, 1);
  return 1;
}
/** Desperate Measures attached to this ally, in a play area. */
const desperateOn = (s: GameState, id: string) =>
  s.aoaCampaign
    ? allInPlay(s).filter(
        (p) => p.code === DESPERATE_MEASURES && p.attachedTo === id,
      ).length
    : 0;
/** Desperate Measures: limit 1 per ally. */
export function aoaCanAttach(
  s: GameState,
  upgrade: Piece,
  target: string,
): boolean {
  if (upgrade.code !== DESPERATE_MEASURES || !s.aoaCampaign) return true;
  return !allInPlay(s).some(
    (p) =>
      p.id !== upgrade.id &&
      p.code === DESPERATE_MEASURES &&
      p.attachedTo === target,
  );
}
/** Desperate Measures on an ally in a play area: +1 THW and +1 ATK. */
export function aoaAllyBonus(s: GameState, ally: Piece): number {
  return desperateOn(s, ally.id);
}
/** Desperate Measures on an ally in a play area: +1 hit point. */
export function aoaAllyHealth(s: GameState, ally: Piece): number {
  return desperateOn(s, ally.id);
}
/** Professor X cannot enter play during En Sabah Nur. */
export function aoaCannotEnterPlay(s: GameState, code: string): boolean {
  return (
    !!s.aoaCampaign &&
    s.villainId === "en_sabah_nur" &&
    includes(PROFESSOR_X, code)
  );
}
/** Mission Team cannot be discarded. */
export function aoaCannotDiscard(p: Piece): boolean {
  return p.code === MISSION_TEAM || p.code === TEAM_FINISHED;
}
/** An encounter card in a player's deck goes to the encounter discard pile
 * when discarded. */
export function aoaEncounterDiscard(p: Piece): boolean {
  return p.code === REFUGEES;
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** North American Sea Wall: the villain cannot take damage. */
export function aoaImmune(s: GameState, target: string): boolean {
  return (
    !!s.aoaCampaign &&
    target === s.villain?.id &&
    s.sideSchemes.some((p) => p.code === SEA_WALL && live(s, p))
  );
}
/** Panicked Refugees: an acceleration icon in play. */
export function aoaAcceleration(s: GameState): number {
  if (!s.aoaCampaign) return 0;
  return s.players.reduce(
    (n, seat) =>
      n +
      seatView(s, seat.id).player.inPlay.filter(
        (p) => p.code === REFUGEES && live(s, p),
      ).length,
    0,
  );
}
/** Mission Team follows the first player. */
export function aoaFirstPlayerChanged(
  s: GameState,
  ports: Pick<AoaCampaignPorts, "transferControl">,
): void {
  const first = firstPlayer(s);
  if (!first || !s.aoaCampaign) return;
  for (const seat of s.players) {
    if (seat.id === first) continue;
    for (const p of [...seatView(s, seat.id).player.inPlay])
      if (aoaCannotDiscard(p)) ports.transferControl(s, p.id, first);
  }
}

// ---------------------------------------------------------------------------
// Abilities
// ---------------------------------------------------------------------------

/** Actions: Mission Team and Panicked Refugees. */
export function aoaAbilityOptions(s: GameState, id: string): Option[] {
  if (over(s) || s.phase !== "player" || !s.aoaCampaign) return [];
  const playerId = s.activePlayerId;
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  const f = { id: p.id, playerId, actorId: playerId };
  if (p.code === MISSION_TEAM) {
    if (p.exhausted || !aoaMissionActive(s)) return [];
    const allies = aoaMissionAllies(s).length;
    return [
      ...(allies
        ? [
            O(
              "aoa-attempt",
              `Action · exhaust Mission Team → make a mission attempt (${plural(allies, "ally")} at the mission)`,
              [M("team", { ...f, choice: "attempt" })],
              p.code,
            ),
          ]
        : []),
      O(
        "aoa-reduce",
        `Action · exhaust Mission Team → the next ally played to the mission this phase costs ${TEAM_REDUCTION} less`,
        [M("team", { ...f, choice: "reduce" })],
        p.code,
      ),
    ];
  }
  if (p.code === TEAM_FINISHED)
    return p.exhausted
      ? []
      : [
          O(
            "aoa-team-draw",
            "Action · exhaust Mission Team → choose a player to draw 1 card",
            [M("team", { ...f, choice: "draw" })],
            p.code,
          ),
        ];
  if (p.code === REFUGEES)
    return s.player.form === "alter" && !s.player.exhausted
      ? [
          O(
            "aoa-refugees",
            `Alter-Ego Action · exhaust your identity → remove ${name(REFUGEES)} from the game`,
            [M("refugees-remove", f)],
            p.code,
          ),
        ]
      : [];
  return [];
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Agent of Apocalypse, Worldwide Crisis; Panicked Refugees
 * stays in play. */
export function aoaReveal(s: GameState, p: Piece): Effect[] | null {
  if (!s.aoaCampaign) return null;
  const actorId = s.activePlayerId;
  switch (p.code) {
    case AGENT:
      return [M("agent", { id: p.id, playerId: actorId, actorId })];
    case CRISIS:
      return [M("crisis", { id: p.id, playerId: actorId, actorId })];
    case REFUGEES:
      return [];
  }
  return null;
}
/** Boost: Agent of Apocalypse, Worldwide Crisis and North American Sea
 * Wall. */
export function aoaBoost(s: GameState, p: Piece): Effect[] | null {
  if (!s.aoaCampaign || !includes([AGENT, CRISIS, SEA_WALL], p.code))
    return null;
  if (isTextBlank(s, p)) return [];
  const actorId = s.activePlayerId;
  switch (p.code) {
    case AGENT:
      return [M("agent-boost", { playerId: actorId, actorId })];
    case CRISIS:
      return [M("crisis-boost", { playerId: actorId, actorId })];
    case SEA_WALL:
      return [M("sea-wall-boost", { id: p.id, playerId: actorId, actorId })];
  }
  return null;
}

// ---------------------------------------------------------------------------
// The mission area's cards leaving play
// ---------------------------------------------------------------------------

/** A card leaves the mission area: a player card to its owner's discard
 * pile (with its upgrades), an encounter card to the encounter discard pile
 * or the victory display. */
function leaveArea(
  s: GameState,
  p: Piece,
  ports: AoaCampaignPorts,
  to: "discard" | "removed" | "deck",
) {
  const st = s.aoaCampaign!;
  const i = st.area.findIndex((q) => q.id === p.id);
  if (i < 0) return;
  st.area.splice(i, 1);
  for (const u of aoaAttachedAtMission(s, p.id)) leaveArea(s, u, ports, to);
  for (const stored of p.storedCards || []) {
    const owner = ownerOf(stored);
    resetFields(stored);
    if (owner && alive(s, owner))
      seatView(s, owner).player.discard.push(stored);
    else s.removed.push(stored);
  }
  delete p.storedCards;
  const owner = ownerOf(p);
  resetFields(p);
  if (to === "removed") s.removed.push(p);
  else if (owner) {
    if (!alive(s, owner)) s.removed.push(p);
    else if (to === "deck") {
      seatView(s, owner).player.deck.push(p);
      ports.shuffleDeck(s, owner);
    } else seatView(s, owner).player.discard.push(p);
  } else if (/Victory \d+/.test(plain(card(p.code)?.text))) {
    (s.victoryDisplay ||= []).push(p);
  } else s.encounter.discard.push(p);
}
/** Damage to a card at the mission; at its hit points it is defeated. */
function damageAtMission(
  s: GameState,
  p: Piece,
  n: number,
  ports: AoaCampaignPorts,
): number {
  if (n <= 0) return 0;
  const minion = typeOf(p.code) === "minion";
  const hp = minion ? aoaMinionHP(s, p) : aoaMissionStat(s, p, "health");
  const dealt = Math.min(n, Math.max(0, hp - p.damage));
  p.damage += dealt;
  if (p.damage >= hp) {
    ports.log(
      s,
      `${name(p.code)} is defeated at the mission.`,
      minion ? "good" : "bad",
    );
    if (minion && includes(AOA_OVERSEERS, p.code))
      s.aoaCampaign!.overseerDefeated = true;
    leaveArea(s, p, ports, "discard");
  }
  return dealt;
}

// ---------------------------------------------------------------------------
// Flipping the MISSION side scheme
// ---------------------------------------------------------------------------

/** The MISSION side scheme is defeated when it has no threat and no minion
 * is at the mission: its player cards shuffle into their owners' decks and
 * it flips with Mission Team. */
function checkDefeat(s: GameState, ports: AoaCampaignPorts): boolean {
  const scheme = aoaMissionScheme(s);
  if (!scheme || scheme.counters > 0 || aoaMissionMinions(s).length)
    return false;
  const st = s.aoaCampaign!;
  st.missionDefeated = true;
  ports.log(s, `${name(scheme.code)} is defeated!`, "good");
  for (const p of [...st.area])
    if (p.ownerId && !p.attachedTo) leaveArea(s, p, ports, "deck");
  flipTeam(s);
  finish(s, scheme, true, ports);
  return true;
}
function flipTeam(s: GameState) {
  for (const seat of s.players)
    for (const p of seatView(s, seat.id).player.inPlay)
      if (p.code === MISSION_TEAM) p.code = TEAM_FINISHED;
}
/** The Finished side: remove each card in the mission area from the game
 * and resolve the defeated or not defeated instruction. */
function finish(
  s: GameState,
  scheme: Piece,
  defeated: boolean,
  ports: AoaCampaignPorts,
) {
  const st = s.aoaCampaign!;
  const front = scheme.code;
  st.finished = true;
  delete st.attempt;
  for (const p of [...st.area])
    if (!p.attachedTo) leaveArea(s, p, ports, "removed");
  st.area = [];
  ports.log(
    s,
    `${name(front)} flips to its Finished side: the mission area is removed from the game.`,
    defeated ? "good" : "bad",
  );
  const players = seatsInOrder(s);
  const each = (type: string, extra: Record<string, unknown> = {}) =>
    players.map((playerId) =>
      M(type, { playerId, actorId: playerId, ...extra }),
    );
  switch (front) {
    case SEATTLE:
      if (defeated) ports.queue(s, ...each("desperate-hand"));
      else
        ports.queue(
          s,
          E("threat", {
            target: "main",
            amount: SEATTLE_THREAT_PER_HERO * heroes(s),
          }),
        );
      break;
    case EVACUATE:
      if (defeated) ports.queue(s, ...each("search-card", { ally: false }));
      else for (const playerId of players) ports.dealFacedown(s, playerId);
      break;
    case SABOTAGE: {
      const wall = takeSeaWall(s);
      if (defeated) {
        if (wall) s.removed.push(resetFields(wall));
        ports.queue(s, ...each("sabotage-damage"));
      } else if (wall) {
        ports.shuffleEncounter(s);
        ports.reveal(s, resetFields(wall), firstPlayer(s) || s.activePlayerId);
      }
      break;
    }
    case LOST_MUTANTS:
      ports.queue(s, ...each(defeated ? "ally-hand" : "discard-hand"));
      break;
    case PROFESSOR:
      if (defeated) ports.queue(s, ...each("search-card", { ally: true }));
      else
        ports.endGame(
          s,
          false,
          `${name(PROFESSOR)} was not defeated: the players lose the game.`,
        );
      break;
  }
}
/** Find North American Sea Wall in the encounter deck, discard pile or in
 * play. */
function takeSeaWall(s: GameState): Piece | undefined {
  for (const zone of [s.encounter.deck, s.encounter.discard, s.sideSchemes]) {
    const i = zone.findIndex((p) => p.code === SEA_WALL);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// The mission attempt
// ---------------------------------------------------------------------------

/** Which resource icon makes this card's assigned ally participate, if
 * any (wild matches any icon; any icon matches a wild ally; Mister Sinister:
 * an icon already used cannot be used again). */
export function aoaMatch(
  cardIcons: AoaIcon[],
  allyIcons: AoaIcon[],
  used: string[] = [],
): AoaIcon | undefined {
  if (!allyIcons.length) return undefined;
  for (const icon of [...new Set(cardIcons)]) {
    if (used.includes(icon)) continue;
    if (
      icon === "wild" ||
      allyIcons.includes("wild") ||
      allyIcons.includes(icon)
    )
      return icon;
  }
  return undefined;
}
function sinister(s: GameState) {
  return aoaMissionMinions(s).some((m) => m.code === MISTER_SINISTER);
}
function overseerIn(s: GameState, code: string) {
  return aoaMissionMinions(s).find((m) => m.code === code);
}

/** Resolve an `aoac:` effect; false when it is not one. */
export function resolveAoaEffect(
  s: GameState,
  e: Effect,
  ports: AoaCampaignPorts,
): boolean {
  if (!e.type.startsWith("aoac:")) return false;
  const st = s.aoaCampaign;
  if (!st) return true;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
  switch (e.type) {
    case "aoac:dest":
      (st.dest ||= {})[String(e.id)] = e.dest === "mission" ? "mission" : "own";
      return true;
    case "aoac:search-ally": {
      if (!view) return true;
      const traits = ports.heroTraits(s, playerId);
      const allies = view.player.deck.filter(
        (p) =>
          typeOf(p.code) === "ally" &&
          !aoaCannotEnterPlay(s, p.code) &&
          (!st.setup.expert ||
            traitsOf(p.code).some((t) => traits.includes(t))),
      );
      const codes = [...new Set(allies.map((p) => p.code))];
      if (!codes.length) {
        ports.log(
          s,
          `Campaign: ${ports.heroName(s, playerId)} has no ally to search for.`,
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        "Campaign setup",
        `Search your deck for an ally and add it to your hand${st.setup.expert ? " (expert campaign: it shares a trait with your hero)" : ""}.`,
        codes.map((code) =>
          O(
            `aoa-search:${code}`,
            name(code),
            [M("searched-ally", { code, playerId, actorId: playerId })],
            code,
          ),
        ),
      );
      return true;
    }
    case "aoac:searched-ally": {
      if (!view) return true;
      const i = view.player.deck.findIndex((p) => p.code === e.code);
      if (i < 0) return true;
      view.player.hand.push(view.player.deck.splice(i, 1)[0]);
      ports.shuffleDeck(s, playerId);
      (st.starting ||= []).push(playerId);
      ports.log(
        s,
        `Campaign: ${ports.heroName(s, playerId)} adds ${name(String(e.code))} to their hand.`,
        "info",
      );
      return true;
    }
    case "aoac:refugees": {
      // Forced Response: after this card enters your hand, reveal it (it
      // stays in your play area), then draw 1 card.
      if (!view) return true;
      const i = view.player.hand.findIndex((p) => p.id === e.id);
      if (i < 0) return true;
      const [p] = view.player.hand.splice(i, 1);
      resetFields(p);
      view.player.inPlay.push(p);
      ports.log(
        s,
        `${name(REFUGEES)} enters ${ports.heroName(s, playerId)}'s hand: it is revealed and stays in play (an acceleration icon). They draw 1 card.`,
        "bad",
      );
      ports.draw(s, playerId, 1);
      return true;
    }
    case "aoac:refugees-remove": {
      const p = view?.player.inPlay.find((q) => q.id === e.id);
      if (!p || !view || view.player.exhausted) return true;
      view.player.exhausted = true;
      view.player.inPlay.splice(view.player.inPlay.indexOf(p), 1);
      s.removed.push(resetFields(p));
      ports.log(
        s,
        `${ports.heroName(s, playerId)} exhausts their identity: ${name(REFUGEES)} is removed from the game.`,
        "good",
      );
      return true;
    }
    case "aoac:campaign-ally": {
      const p = view?.player.hand.find((q) => q.id === e.id);
      if (!p || over(s)) return true;
      switch (p.code) {
        case DESTINY:
          ports.queue(
            s,
            E("thwart", {
              target: "main",
              amount: DESTINY_THREAT,
              source: `hero:${playerId}`,
              actorId: playerId,
            }),
          );
          break;
        case BLINK:
          if (s.villain)
            ports.queue(
              s,
              E("damage", {
                target: s.villain.id,
                amount: BLINK_DAMAGE,
                source: `hero:${playerId}`,
                actorId: playerId,
              }),
            );
          break;
        case MORPH:
          if (s.villain)
            ports.queue(
              s,
              E("status", {
                target: s.villain.id,
                status: "confused",
                actorId: playerId,
              }),
            );
          break;
        case X_MAN:
          ports.queue(
            s,
            E("status", { target: "hero", status: "tough", actorId: playerId }),
          );
          break;
      }
      ports.log(s, `${name(p.code)}'s Response resolves.`, "good");
      return true;
    }
    case "aoac:team": {
      const p = view?.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.exhausted || over(s)) return true;
      p.exhausted = true;
      if (e.choice === "reduce") {
        const r = st.reduction?.key === phaseKey(s) ? st.reduction.amount : 0;
        st.reduction = { key: phaseKey(s), amount: r + TEAM_REDUCTION };
        ports.log(
          s,
          `${name(MISSION_TEAM)}: the next ally played to the mission this phase costs ${r + TEAM_REDUCTION} less.`,
          "good",
        );
      } else if (e.choice === "attempt")
        ports.queue(s, M("attempt", { playerId, actorId: playerId }));
      else if (e.choice === "draw") {
        const players = seatsInOrder(s);
        if (players.length === 1) ports.draw(s, players[0], 1);
        else
          ports.choose(
            s,
            name(TEAM_FINISHED),
            "Choose a player to draw 1 card.",
            players.map((id) =>
              O(`aoa-draw:${id}`, ports.heroName(s, id), [
                M("team-draw", { playerId: id, actorId: id }),
              ]),
            ),
          );
      }
      return true;
    }
    case "aoac:team-draw":
      if (view) ports.draw(s, playerId, 1);
      return true;
    case "aoac:attempt": {
      // 1. Discard a card from the top of your deck for each ally at the
      // mission.
      if (!aoaMissionActive(s) || !view) return true;
      const x = aoaMissionAllies(s).length;
      const discarded = x ? ports.mill(s, playerId, x) : [];
      st.attempt = {
        playerId,
        cards: discarded.map((p) => ({ id: p.id, code: p.code })),
        assigned: [],
        participants: [],
        icons: [],
        pool: 0,
      };
      ports.log(
        s,
        `Mission attempt: ${ports.heroName(s, playerId)} discards ${discarded.length ? discarded.map((p) => `${name(p.code)} (${iconLabel(aoaIcons(p.code))})`).join(", ") : "no cards"}.`,
        "info",
      );
      ports.queue(s, M("attempt-discarded", { playerId, actorId: playerId }));
      return true;
    }
    case "aoac:attempt-discarded": {
      // The OVERSEER's Mission Response: after you discard cards.
      const attempt = st.attempt;
      if (!attempt || !aoaMissionActive(s)) return true;
      const count = (icon: AoaIcon) =>
        attempt.cards.reduce(
          (n, c) => n + aoaIcons(c.code).filter((i) => i === icon).length,
          0,
        );
      const scheme = aoaMissionScheme(s)!;
      const shadow = overseerIn(s, SHADOW_KING);
      if (shadow && count("mental")) {
        const n = SHADOW_KING_THREAT * count("mental");
        scheme.counters += n;
        ports.log(
          s,
          `${name(SHADOW_KING)}: ${n} threat on ${name(scheme.code)}.`,
          "bad",
        );
      }
      const abyss = overseerIn(s, ABYSS);
      if (abyss) {
        const wild = attempt.cards.filter((c) =>
          aoaIcons(c.code).includes("wild"),
        );
        for (const c of wild) {
          const discard = view?.player.discard;
          const i = discard ? discard.findIndex((p) => p.id === c.id) : -1;
          if (i >= 0) (abyss.storedCards ||= []).push(discard!.splice(i, 1)[0]);
        }
        if (wild.length) {
          attempt.cards = attempt.cards.filter((c) => !wild.includes(c));
          ports.log(
            s,
            `${name(ABYSS)}: ${plural(wild.length, "card")} with a wild resource attach to him facedown.`,
            "bad",
          );
        }
      }
      const sugar = overseerIn(s, SUGAR_MAN);
      if (sugar && count("physical") && sugar.damage) {
        const n = Math.min(sugar.damage, SUGAR_MAN_HEAL * count("physical"));
        sugar.damage -= n;
        ports.log(s, `${name(SUGAR_MAN)} heals ${n} damage.`, "bad");
      }
      const energy = overseerIn(s, RASPUTIN) ? count("energy") : 0;
      ports.queue(
        s,
        ...(energy
          ? [M("rasputin", { playerId, actorId: playerId, remaining: energy })]
          : []),
        M("assign", { playerId, actorId: playerId }),
      );
      return true;
    }
    case "aoac:rasputin": {
      // Mikhail Rasputin: 1 damage to an ally at the mission for each energy
      // resource discarded.
      const remaining = Number(e.remaining || 0);
      const allies = aoaMissionAllies(s);
      if (remaining <= 0 || !allies.length) return true;
      const next =
        remaining > 1
          ? [
              M("rasputin", {
                playerId,
                actorId: playerId,
                remaining: remaining - 1,
              }),
            ]
          : [];
      if (allies.length === 1) {
        ports.log(
          s,
          `${name(RASPUTIN)}: 1 damage to ${name(allies[0].code)}.`,
          "bad",
        );
        damageAtMission(s, allies[0], 1, ports);
        ports.queue(s, ...next);
        return true;
      }
      ports.choose(
        s,
        name(RASPUTIN),
        `Deal 1 damage to an ally at the mission (${remaining} to deal).`,
        allies.map((a) =>
          O(
            `aoa-rasputin:${a.id}`,
            `${name(a.code)} · ${aoaMissionStat(s, a, "health") - a.damage} hit points left`,
            [
              M("rasputin-hit", { id: a.id, playerId, actorId: playerId }),
              ...next,
            ],
            a.code,
          ),
        ),
      );
      return true;
    }
    case "aoac:rasputin-hit":
    case "aoac:ally-hit": {
      const a = aoaMissionAllies(s).find((p) => p.id === e.id);
      if (a) {
        ports.log(
          s,
          `${name(String(e.source || RASPUTIN))}: 1 damage to ${name(a.code)}.`,
          "bad",
        );
        damageAtMission(s, a, 1, ports);
      }
      return true;
    }
    case "aoac:assign": {
      // 2. Assign each discarded card to a different ally at the mission.
      const attempt = st.attempt;
      if (!attempt || !aoaMissionActive(s)) return true;
      const free = aoaMissionAllies(s).filter(
        (a) => !attempt.assigned.includes(a.id),
      );
      const next = attempt.cards[0];
      if (!next || !free.length) {
        ports.queue(s, M("pool", { playerId, actorId: playerId }));
        return true;
      }
      const used = sinister(s) ? attempt.icons : [];
      const icons = aoaIcons(next.code);
      const options = free.map((a) => {
        const match = aoaMatch(icons, aoaMissionAllyIcons(s, a), used);
        return O(
          `aoa-assign:${a.id}`,
          `${name(a.code)} · ${match ? `participates (ATK ${aoaMissionStat(s, a, "attack")}, THW ${aoaMissionStat(s, a, "thwart")})` : "does not participate"}`,
          [
            M("assigned", {
              card: next.id,
              ally: a.id,
              playerId,
              actorId: playerId,
            }),
            M("assign", { playerId, actorId: playerId }),
          ],
          a.code,
        );
      });
      if (options.length === 1) {
        ports.queue(s, ...options[0].effects);
        return true;
      }
      ports.choose(
        s,
        "Mission attempt",
        `Assign ${name(next.code)} (${iconLabel(icons)}) to an ally at the mission${sinister(s) ? `; ${name(MISTER_SINISTER)}: each resource icon can make only one ally participate` : ""}.`,
        options,
      );
      return true;
    }
    case "aoac:assigned": {
      const attempt = st.attempt;
      if (!attempt) return true;
      const c = attempt.cards.find((x) => x.id === e.card);
      const a = aoaMissionAllies(s).find((p) => p.id === e.ally);
      attempt.cards = attempt.cards.filter((x) => x.id !== e.card);
      if (!c || !a) return true;
      attempt.assigned.push(a.id);
      const match = aoaMatch(
        aoaIcons(c.code),
        aoaMissionAllyIcons(s, a),
        sinister(s) ? attempt.icons : [],
      );
      if (match) {
        attempt.participants.push(a.id);
        attempt.icons.push(match);
      }
      ports.log(
        s,
        `${name(c.code)} is assigned to ${name(a.code)}: ${match ? "it participates" : "it does not participate"}.`,
        match ? "good" : "info",
      );
      return true;
    }
    case "aoac:pool": {
      // 3. The damage pool: the participants' total ATK.
      const attempt = st.attempt;
      if (!attempt) return true;
      const participants = aoaMissionAllies(s).filter((a) =>
        attempt.participants.includes(a.id),
      );
      attempt.pool = participants.reduce(
        (n, a) => n + aoaMissionStat(s, a, "attack"),
        0,
      );
      ports.log(
        s,
        participants.length
          ? `Participating: ${participants.map((a) => name(a.code)).join(", ")} · ${attempt.pool} damage in the pool.`
          : "No ally participates in the mission attempt.",
        participants.length ? "good" : "bad",
      );
      ports.queue(s, M("damage", { playerId, actorId: playerId }));
      return true;
    }
    case "aoac:damage": {
      // 4. Deal the pool to the enemies at the mission, one at a time.
      const attempt = st.attempt;
      if (!attempt) return true;
      const enemies = damageable(s);
      if (attempt.pool <= 0 || !enemies.length) {
        ports.queue(s, M("remove-threat", { playerId, actorId: playerId }));
        return true;
      }
      const hit = (m: Piece) => [
        M("hit", { id: m.id, playerId, actorId: playerId }),
        M("damage", { playerId, actorId: playerId }),
      ];
      if (enemies.length === 1) {
        ports.queue(s, ...hit(enemies[0]));
        return true;
      }
      ports.choose(
        s,
        "Mission attempt",
        `Deal damage from the pool (${attempt.pool}) to an enemy at the mission.`,
        enemies.map((m) =>
          O(
            `aoa-hit:${m.id}`,
            `${name(m.code)} · ${aoaMinionHP(s, m) - m.damage} hit points left`,
            hit(m),
            m.code,
          ),
        ),
      );
      return true;
    }
    case "aoac:hit": {
      const attempt = st.attempt;
      const m = aoaMissionMinions(s).find((p) => p.id === e.id);
      if (!attempt || !m) return true;
      const dealt = damageAtMission(s, m, attempt.pool, ports);
      attempt.pool -= dealt;
      if (dealt)
        ports.log(
          s,
          `${name(m.code)} takes ${dealt} damage at the mission.`,
          "good",
        );
      return true;
    }
    case "aoac:remove-threat": {
      // 5. Remove the participants' total THW from the MISSION side scheme.
      const attempt = st.attempt;
      const scheme = aoaMissionScheme(s);
      if (!attempt || !scheme) return true;
      const thw = aoaMissionAllies(s)
        .filter((a) => attempt.participants.includes(a.id))
        .reduce((n, a) => n + aoaMissionStat(s, a, "thwart"), 0);
      const removed = Math.min(thw, scheme.counters);
      scheme.counters -= removed;
      if (removed)
        ports.log(
          s,
          `${removed} threat is removed from ${name(scheme.code)}.`,
          "good",
        );
      if (checkDefeat(s, ports)) return true;
      ports.queue(s, M("attempt-end", { playerId, actorId: playerId }));
      return true;
    }
    case "aoac:attempt-end": {
      // Forced Response: after you resolve a mission attempt, place 1
      // attempt counter and deal 1 damage to each ally at the mission; at 4
      // counters, remove Mission Team from the game and flip.
      delete st.attempt;
      const scheme = aoaMissionScheme(s);
      if (!scheme) return true;
      st.attempts++;
      for (const a of aoaMissionAllies(s)) damageAtMission(s, a, 1, ports);
      ports.log(
        s,
        `${name(scheme.code)}: attempt counter ${st.attempts} of ${ATTEMPT_LIMIT}; 1 damage to each ally at the mission.`,
        "bad",
      );
      if (st.attempts >= ATTEMPT_LIMIT) {
        for (const seat of s.players) {
          const zone = seatView(s, seat.id).player.inPlay;
          const i = zone.findIndex((p) => p.code === MISSION_TEAM);
          if (i >= 0) s.removed.push(resetFields(zone.splice(i, 1)[0]));
        }
        ports.log(
          s,
          `${name(MISSION_TEAM)} is removed from the game: the mission was not defeated.`,
          "bad",
        );
        finish(s, scheme, false, ports);
      }
      return true;
    }
    case "aoac:agent": {
      // When Revealed: add Agent of Apocalypse to the mission area, or it
      // activates against you.
      const p = s.minions.find((m) => m.id === e.id);
      if (!p || over(s)) return true;
      if (!aoaMissionActive(s)) {
        ports.activateMinion(s, p.id, playerId);
        return true;
      }
      ports.choose(s, name(AGENT), "When Revealed: choose one.", [
        O(
          "aoa-agent-mission",
          "Add Agent of Apocalypse to the mission area",
          [M("agent-mission", { id: p.id, playerId, actorId: playerId })],
          AGENT,
        ),
        O(
          "aoa-agent-activate",
          "It activates against you",
          [M("agent-activate", { id: p.id, playerId, actorId: playerId })],
          AGENT,
        ),
      ]);
      return true;
    }
    case "aoac:agent-mission": {
      const i = s.minions.findIndex((m) => m.id === e.id);
      if (i < 0 || !aoaMissionActive(s)) return true;
      const [p] = s.minions.splice(i, 1);
      delete p.engagedWith;
      st.area.push(p);
      ports.log(s, `${name(AGENT)} joins the mission area.`, "bad");
      return true;
    }
    case "aoac:agent-activate":
      if (s.minions.some((m) => m.id === e.id))
        ports.activateMinion(s, String(e.id), playerId);
      return true;
    case "aoac:agent-boost": {
      // Boost: 1 damage to an ally at the mission; an additional boost card.
      const allies = aoaMissionAllies(s);
      if (allies.length === 1) {
        damageAtMission(s, allies[0], 1, ports);
        ports.log(
          s,
          `${name(AGENT)}'s boost: 1 damage to ${name(allies[0].code)}.`,
          "bad",
        );
      } else if (allies.length)
        ports.choose(
          s,
          name(AGENT),
          "Boost: deal 1 damage to an ally at the mission.",
          allies.map((a) =>
            O(
              `aoa-agent-boost:${a.id}`,
              name(a.code),
              [
                M("ally-hit", {
                  id: a.id,
                  playerId,
                  actorId: playerId,
                  source: AGENT,
                }),
              ],
              a.code,
            ),
          ),
        );
      ports.additionalBoost(s);
      return true;
    }
    case "aoac:crisis": {
      // When Revealed: 3 threat on the MISSION side scheme, or take 1
      // damage and this card gains surge.
      if (over(s)) return true;
      const surge = [
        E("damage", { target: "hero", amount: 1, actorId: playerId }),
        E("surge", { sourceCode: CRISIS, actorId: playerId }),
      ];
      if (!aoaMissionActive(s)) {
        ports.queue(s, ...surge);
        return true;
      }
      ports.choose(s, name(CRISIS), "When Revealed: choose one.", [
        O(
          "aoa-crisis-threat",
          `Place 3 threat on ${name(aoaMissionScheme(s)!.code)}`,
          [M("mission-threat", { amount: 3, playerId, actorId: playerId })],
          CRISIS,
        ),
        O(
          "aoa-crisis-surge",
          "Take 1 damage; Worldwide Crisis gains surge",
          surge,
          CRISIS,
        ),
      ]);
      return true;
    }
    case "aoac:crisis-boost": {
      // Boost: 1 threat on the MISSION side scheme; an additional boost
      // card.
      const scheme = aoaMissionScheme(s);
      if (scheme) {
        scheme.counters += 1;
        ports.log(
          s,
          `${name(CRISIS)}'s boost: 1 threat on ${name(scheme.code)}.`,
          "bad",
        );
      }
      ports.additionalBoost(s);
      return true;
    }
    case "aoac:mission-threat": {
      const scheme = aoaMissionScheme(s);
      if (!scheme) return true;
      scheme.counters += Number(e.amount || 0);
      ports.log(
        s,
        `${Number(e.amount || 0)} threat on ${name(scheme.code)}.`,
        "bad",
      );
      return true;
    }
    case "aoac:sea-wall-boost": {
      // Boost: deal this card to yourself as a facedown encounter card.
      if (!view) return true;
      const activation = s.attack || s.scheming;
      if (activation && !activation.retainedBoostIds?.includes(String(e.id)))
        (activation.retainedBoostIds ||= []).push(String(e.id));
      const p = [
        s.resolving,
        s.encounter.discard,
        s.encounter.dealt,
        s.encounter.deck,
      ]
        .flat()
        .find((q) => q.id === e.id);
      if (!p) return true;
      ports.dealCard(s, p, playerId);
      ports.log(
        s,
        `${name(SEA_WALL)}'s boost: it is dealt to you facedown.`,
        "bad",
      );
      return true;
    }
    case "aoac:desperate-hand": {
      // Liberate the Seattle Core (defeated): add 1 copy of Desperate
      // Measures to your hand.
      const i = st.aside.findIndex((p) => p.code === DESPERATE_MEASURES);
      if (!view || i < 0) return true;
      const [p] = st.aside.splice(i, 1);
      p.ownerId = playerId;
      view.player.hand.push(p);
      ports.log(
        s,
        `${ports.heroName(s, playerId)} adds ${name(DESPERATE_MEASURES)} to their hand.`,
        "good",
      );
      return true;
    }
    case "aoac:search-card": {
      // Evacuate Survivors (defeated): 1 card; Protect the Professor
      // (defeated): an ally; from your deck and discard pile, to your hand.
      if (!view) return true;
      const pool = [...view.player.deck, ...view.player.discard].filter(
        (p) => !e.ally || typeOf(p.code) === "ally",
      );
      const codes = [...new Set(pool.map((p) => p.code))];
      if (!codes.length) return true;
      ports.choose(
        s,
        name(e.ally ? FINISHED[PROFESSOR] : FINISHED[EVACUATE]),
        `Search your deck and discard pile for ${e.ally ? "an ally" : "1 card"} and add it to your hand.`,
        codes.map((code) =>
          O(
            `aoa-card:${code}`,
            name(code),
            [M("found-card", { code, playerId, actorId: playerId })],
            code,
          ),
        ),
      );
      return true;
    }
    case "aoac:found-card": {
      if (!view) return true;
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((p) => p.code === e.code);
        if (i < 0) continue;
        view.player.hand.push(zone.splice(i, 1)[0]);
        if (zone === view.player.deck) ports.shuffleDeck(s, playerId);
        ports.log(
          s,
          `${ports.heroName(s, playerId)} adds ${name(String(e.code))} to their hand.`,
          "good",
        );
        break;
      }
      return true;
    }
    case "aoac:sabotage-damage":
      // Sabotage the Sea Wall (defeated): each player deals 3 damage to an
      // enemy.
      if (ports.enemies(s).length)
        ports.queue(
          s,
          E("target", {
            group: "enemy",
            title: `${name(FINISHED[SABOTAGE])} · deal ${SABOTAGE_DAMAGE} damage to an enemy`,
            action: E("damage", {
              amount: SABOTAGE_DAMAGE,
              source: `hero:${playerId}`,
            }),
            actorId: playerId,
          }),
        );
      return true;
    case "aoac:ally-hand": {
      // Find Lost Mutants (defeated): add a set-aside campaign ally to your
      // hand.
      const allies = st.aside.filter((p) =>
        includes(AOA_CAMPAIGN_ALLIES, p.code),
      );
      if (!view || !allies.length) return true;
      ports.choose(
        s,
        name(FINISHED[LOST_MUTANTS]),
        "Add a set-aside campaign ally to your hand.",
        allies.map((p) =>
          O(
            `aoa-ally:${p.id}`,
            name(p.code),
            [M("ally-taken", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "aoac:ally-taken": {
      const i = st.aside.findIndex((p) => p.id === e.id);
      if (!view || i < 0) return true;
      const [p] = st.aside.splice(i, 1);
      p.ownerId = playerId;
      view.player.hand.push(p);
      ports.log(
        s,
        `${ports.heroName(s, playerId)} adds ${name(p.code)} to their hand.`,
        "good",
      );
      return true;
    }
    case "aoac:discard-hand": {
      // Find Lost Mutants (not defeated): discard 1 card from your hand.
      if (!view || !view.player.hand.length) return true;
      ports.choose(
        s,
        name(FINISHED[LOST_MUTANTS]),
        "Discard 1 card from your hand.",
        view.player.hand.map((p) =>
          O(
            `aoa-discard:${p.id}`,
            name(p.code),
            [M("discarded-hand", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "aoac:discarded-hand":
      if (view?.player.hand.some((p) => p.id === e.id))
        ports.discardHandCard(s, String(e.id));
      return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// The game's end
// ---------------------------------------------------------------------------

/** The facts the victory instructions record. */
export function aoaOutcome(s: GameState): AoaOutcome {
  const st = s.aoaCampaign;
  return {
    mission: st?.mission,
    missionDefeated: !!st?.missionDefeated,
    overseer: st?.overseer,
    overseerDefeated: !!st?.overseerDefeated,
    remainingHP: s.players.map((seat) => seatView(s, seat.id).player.hp),
    defeatedPlayers: s.players.map((seat) => !!seat.eliminated),
  };
}
/** The mission area as the board shows it. */
export function aoaMissionView(s: GameState) {
  const st = s.aoaCampaign;
  if (!st) return undefined;
  return {
    mission: st.mission,
    finished: !!st.finished,
    defeated: !!st.missionDefeated,
    attempts: st.attempts,
    limit: ATTEMPT_LIMIT,
    scheme: aoaMissionScheme(s),
    minions: aoaMissionMinions(s).map((m) => ({
      piece: m,
      hp: aoaMinionHP(s, m),
      immune:
        includes(AOA_OVERSEERS, m.code) && aoaMissionMinions(s).length > 1,
    })),
    allies: aoaMissionAllies(s).map((a) => ({
      piece: a,
      attack: aoaMissionStat(s, a, "attack"),
      thwart: aoaMissionStat(s, a, "thwart"),
      hp: aoaMissionStat(s, a, "health"),
      icons: aoaMissionAllyIcons(s, a),
      upgrades: aoaAttachedAtMission(s, a.id),
    })),
    reduction: reduction(s),
  };
}
