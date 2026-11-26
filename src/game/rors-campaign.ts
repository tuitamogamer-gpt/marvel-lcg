/**
 * The Rise of Red Skull's campaign (rulebook pp. 3–17): the Hydra Campaign
 * set's campaign-only player cards (04155–04162), the four obligations of the
 * Expert Campaign Sets (04163–04166), the per-game campaign setup each
 * scenario's instructions call for, and the facts its victory instructions
 * record in the campaign log.
 *
 * - Tech upgrades (Setup) begin the game in play; each Hero Action discards
 *   the card and removes it from the campaign log.
 * - Condition upgrades (Permanent, Setup) raise hit points and one stat;
 *   their Improved sides add a draw response.
 * - Expert campaign obligations go into player decks, but they are still
 *   encounter cards: one drawn from a deck is put into play in that player's
 *   play area and no card replaces it, and its Alter-Ego Action discards it
 *   to the encounter discard pile. Zola's Algorithm carries an acceleration
 *   icon (its printed card; the imported text omits the icon).
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { controller, playerOrder, seatView } from "./team.js";
import type { MutagenEnginePorts } from "./mutagen-formula.js";
import type { Effect, GameState, Option, Piece, Resource } from "./types.js";

export const ADRENAL_STIMS = "04155";
export const TACTICAL_SCANNER = "04156";
export const EMERGENCY_TELEPORTER = "04157";
export const LASER_CANNON = "04158";
export const RORS_TECH_UPGRADES = [
  ADRENAL_STIMS,
  TACTICAL_SCANNER,
  EMERGENCY_TELEPORTER,
  LASER_CANNON,
] as const;
export const RORS_BASIC_UPGRADES = [
  "04159a",
  "04160a",
  "04161a",
  "04162a",
] as const;
export const RORS_IMPROVED_UPGRADES = [
  "04159b",
  "04160b",
  "04161b",
  "04162b",
] as const;
export const ZOLAS_ALGORITHM = "04163";
export const MEDICAL_EMERGENCY = "04164";
export const MARTIAL_LAW = "04165";
export const ANTI_HERO_PROPAGANDA = "04166";
export const RORS_EXPERT_OBLIGATIONS = [
  ZOLAS_ALGORITHM,
  MEDICAL_EMERGENCY,
  MARTIAL_LAW,
  ANTI_HERO_PROPAGANDA,
] as const;
export const RORS_CAMPAIGN_SCRIPT_CODES = [
  ...RORS_TECH_UPGRADES,
  ...RORS_BASIC_UPGRADES,
  ...RORS_IMPROVED_UPGRADES,
  ...RORS_EXPERT_OBLIGATIONS,
] as const;
/** Crossbones's Experimental Weapons encounter set. */
export const RORS_EXPERIMENTAL_WEAPONS = [
  "04072",
  "04073",
  "04074",
  "04075",
] as const;
/** Taskmaster's four captive allies. */
export const RORS_CAPTIVE_ALLIES = [
  "04097",
  "04098",
  "04099",
  "04100",
] as const;
/** Zola's Hydra Prison side scheme. */
export const RORS_HYDRA_PRISON = "04122";

/** The Condition upgrades: extra hit points, the stat they raise, and
 * whether this is the Improved side. */
const CONDITION: Record<
  string,
  { hp: number; stat: "thwart" | "attack" | "defense" | "recover" }
> = {
  "04159a": { hp: 2, stat: "thwart" },
  "04159b": { hp: 2, stat: "thwart" },
  "04160a": { hp: 1, stat: "attack" },
  "04160b": { hp: 1, stat: "attack" },
  "04161a": { hp: 3, stat: "defense" },
  "04161b": { hp: 3, stat: "defense" },
  "04162a": { hp: 4, stat: "recover" },
  "04162b": { hp: 4, stat: "recover" },
};
/** Each expert obligation's Alter-Ego Action: the resource it spends and
 * the rest of its cost. */
const OBLIGATION_COST: Record<string, { resource: Resource; text: string }> = {
  [ZOLAS_ALGORITHM]: {
    resource: "mental",
    text: "exhaust your alter-ego and spend a mental resource",
  },
  [MEDICAL_EMERGENCY]: {
    resource: "physical",
    text: "discard the top 5 cards of your deck and spend a physical resource",
  },
  [MARTIAL_LAW]: {
    resource: "energy",
    text: "deal yourself an encounter card and spend an energy resource",
  },
  [ANTI_HERO_PROPAGANDA]: {
    resource: "wild",
    text: "take 2 damage and spend a wild resource",
  },
};
const TECH_TEXT: Record<string, string> = {
  [ADRENAL_STIMS]: "ready your hero and heal 5 damage from them",
  [TACTICAL_SCANNER]: "draw 5 cards",
  [EMERGENCY_TELEPORTER]:
    "put an ally from your deck or discard pile into play with a tough status card",
  [LASER_CANNON]:
    "deal 5 damage to the villain and each enemy engaged with you",
};
const LASER_CANNON_DAMAGE = 5;
const ADRENAL_STIMS_HEAL = 5;
const TACTICAL_SCANNER_DRAW = 5;
const MEDICAL_EMERGENCY_MILL = 5;
const PROPAGANDA_DAMAGE = 2;

/** One player's campaign cards for this game. */
export interface RorsCampaignSeat {
  /** Cards the campaign log adds to this player's deck: Tech and Condition
   * upgrades (Setup: they begin the game in play) and rescued allies. */
  cards: string[];
  /** Expert campaign: obligations from this player's Expert Campaign Set. */
  obligations: string[];
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Allies removed from the campaign (Zola's Hydra Prison): absent from
   * the deck, they no longer count against its composition. */
  removedCards?: string[];
}
/** The campaign setup of one scenario, built from the campaign log. */
export interface RorsCampaignSetup {
  campaign: "rors";
  expert: boolean;
  /** By seat, in team order. */
  seats: RorsCampaignSeat[];
  /** The Experimental attachments recorded in the log, shuffled into the
   * encounter deck. */
  experimental: string[];
  /** Red Skull: threat placed on the main scheme (the recorded delay
   * counters, or that many per player in an expert campaign). */
  mainSchemeThreat: number;
  /** Expert Red Skull: the seats recorded as engaged with an enemy, each
   * dealt an encounter card. */
  dealEncounter: number[];
}
export interface RorsCampaignState {
  expert: boolean;
  /** This game's campaign setup, as built from the campaign log. */
  setup?: RorsCampaignSetup;
  /** Campaign cards a player removed from the campaign log this game. */
  removed: { playerId: string; code: string }[];
}
/** The facts the scenario's victory instructions record. */
export interface RorsCampaignOutcome {
  /** Crossbones: the Experimental attachments that entered the game. */
  experimental: string[];
  /** Absorbing Man: the delay counters on the main scheme. */
  delay: number;
  /** Taskmaster: by seat, the captive allies that player rescued. */
  rescued: string[][];
  /** Zola: by seat, whether that player is engaged with an enemy. */
  engaged: boolean[];
  /** Zola: whether the Hydra Prison side scheme is still in play. */
  prisonInPlay: boolean;
  /** Zola: the allies underneath Hydra Prison, with their owners' seats. */
  prisoners: { code: string; seat: number }[];
  /** By seat. */
  heroForm: boolean[];
  remainingHP: number[];
  defeated: boolean[];
  /** By seat: campaign cards removed from the campaign log this game. */
  removed: string[][];
}
export interface RorsCampaignPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "good" | "bad" | "info"): void;
  revealHidden(s: GameState): void;
  shuffleDeck(s: GameState, playerId: string): void;
  draw(s: GameState, playerId: string, n: number): void;
  mill(s: GameState, playerId: string, n: number): unknown;
  putIntoPlay(s: GameState, p: Piece): void;
  canStatus(s: GameState, id: string, status: "tough"): boolean;
}

const R = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `rors:${name}`,
  ...fields,
});
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (code: string) => card(code)?.name || code;
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const isObligation = (code: string) =>
  (RORS_EXPERT_OBLIGATIONS as readonly string[]).includes(code);
const isTech = (code: string) =>
  (RORS_TECH_UPGRADES as readonly string[]).includes(code);
/** Tech and Condition upgrades carry the Setup keyword. */
const isSetupCard = (code: string) => isTech(code) || !!CONDITION[code];
/** The cards in this player's play area. */
const area = (s: GameState, playerId: string) =>
  seatView(s, playerId).player.inPlay;
const own = (s: GameState, playerId: string, code: string) =>
  area(s, playerId).filter((p) => p.code === code && live(s, p));
/** The minions engaged with this player. */
function engagedMinions(s: GameState, playerId: string): Piece[] {
  return s.minions.filter(
    (m) =>
      !m.thunderboltBackup && (!m.engagedWith || m.engagedWith === playerId),
  );
}
/** The prompt for an optional response, asked of its player. */
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  playerId: string,
) => ({
  type: "optional",
  title,
  text,
  effects,
  actorId: playerId,
});

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built, before its deck is shuffled: the
 * campaign log's cards join the deck, the Setup cards among them begin the
 * game in play, and the identity starts at full hit points (Condition
 * upgrades included) or, in an expert campaign, at its recorded value. */
export function rorsCampaignSeatSetup(
  s: GameState,
  setup: RorsCampaignSetup | undefined,
  seatIndex: number,
  makePiece: (s: GameState, code: string) => Piece,
): void {
  if (setup?.campaign !== "rors") return;
  s.rorsCampaign ||= {
    expert: setup.expert,
    setup: structuredClone(setup),
    removed: [],
  };
  const seat = setup.seats[seatIndex];
  if (!seat) return;
  let extraHP = 0;
  for (const code of seat.cards) {
    const p = makePiece(s, code);
    p.ownerId = s.activePlayerId;
    if (isSetupCard(code)) {
      s.player.inPlay.push(p);
      extraHP += CONDITION[code]?.hp || 0;
    } else s.player.deck.push(p);
  }
  for (const code of seat.obligations) {
    const p = makePiece(s, code);
    p.ownerId = s.activePlayerId;
    s.player.deck.push(p);
  }
  s.player.hp =
    seat.hp !== undefined
      ? Math.max(1, Math.min(seat.hp, s.player.hp + extraHP))
      : s.player.hp + extraHP;
}

/** Setup, after the scenario's own: the logged Experimental attachments are
 * shuffled into the encounter deck, Red Skull's main scheme gains the logged
 * delay as threat, and expert players recorded as engaged are each dealt an
 * encounter card. */
export function rorsCampaignEncounterSetup(
  s: GameState,
  setup: RorsCampaignSetup | undefined,
  makePiece: (s: GameState, code: string) => Piece,
  shuffle: (s: GameState, cards: Piece[]) => Piece[],
  deal: (s: GameState, playerId: string) => void,
  log: (s: GameState, text: string, kind?: "good" | "bad" | "info") => void,
): void {
  if (setup?.campaign !== "rors") return;
  if (setup.experimental.length) {
    s.encounter.deck = shuffle(s, [
      ...s.encounter.deck,
      ...setup.experimental.map((code) => makePiece(s, code)),
    ]);
    log(
      s,
      `Campaign: ${setup.experimental.map(name).join(", ")} ${setup.experimental.length === 1 ? "is" : "are"} shuffled into the encounter deck.`,
      "bad",
    );
  }
  if (setup.mainSchemeThreat > 0) {
    s.scheme.threat += setup.mainSchemeThreat;
    log(
      s,
      `Campaign: ${setup.mainSchemeThreat} threat for the recorded delay counters.`,
      "bad",
    );
  }
  for (const index of setup.dealEncounter) {
    const seat = s.players[index];
    if (!seat || seat.eliminated) continue;
    deal(s, seat.id);
    log(
      s,
      "Campaign: a player recorded as engaged with an enemy is dealt an encounter card.",
      "bad",
    );
  }
}

// ---------------------------------------------------------------------------
// Expert campaign obligations
// ---------------------------------------------------------------------------

/** Drawn from a deck, an expert campaign obligation is put into play in that
 * player's play area; the draw is used and no card replaces it. */
export function rorsCampaignDrawn(
  s: GameState,
  p: Piece,
  log: (s: GameState, text: string, kind?: "good" | "bad" | "info") => void,
): boolean {
  if (!isObligation(p.code)) return false;
  p.ownerId ||= s.activePlayerId;
  s.player.inPlay.push(p);
  log(s, `${name(p.code)} is drawn and enters play.`, "bad");
  return true;
}
/** The expert obligations stay in play when revealed as encounter cards. */
export const RORS_IN_PLAY_OBLIGATIONS = RORS_EXPERT_OBLIGATIONS;
/** Revealed as an encounter card (after the encounter discard pile is
 * reshuffled), an expert obligation has no When Revealed ability; it stays
 * in the revealing player's play area, as when drawn. */
export function rorsCampaignReveal(_s: GameState, p: Piece): Effect[] | null {
  return isObligation(p.code) ? [] : null;
}
/** Zola's Algorithm: acceleration icons in play. */
export function rorsCampaignAcceleration(s: GameState): number {
  return playerOrder(s).reduce(
    (n, seat) => n + own(s, seat.id, ZOLAS_ALGORITHM).length,
    0,
  );
}
/** Martial Law: your hand size is reduced by 1. */
export function rorsCampaignHandSize(s: GameState): number {
  return -s.player.inPlay.filter((p) => p.code === MARTIAL_LAW && live(s, p))
    .length;
}
/** Condition upgrades (+1 THW, ATK or DEF) and Anti-Hero Propaganda (-1
 * THW, ATK and DEF) for this seat's hero. */
export function rorsCampaignHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  let attack = 0;
  let thwart = 0;
  let defense = 0;
  for (const p of s.player.inPlay) {
    if (!live(s, p)) continue;
    const c = CONDITION[p.code];
    if (c?.stat === "attack") attack++;
    if (c?.stat === "thwart") thwart++;
    if (c?.stat === "defense") defense++;
    if (p.code === ANTI_HERO_PROPAGANDA) {
      attack--;
      thwart--;
      defense--;
    }
  }
  if (!attack && !thwart && !defense) return stats;
  return {
    ...stats,
    attack: Math.max(0, stats.attack + attack),
    thwart: Math.max(0, stats.thwart + thwart),
    defense: Math.max(0, stats.defense + defense),
  };
}
/** Recovery Upgrade: your alter-ego gets +1 REC. */
export function rorsCampaignRecover(s: GameState): number {
  return s.player.inPlay.filter(
    (p) => live(s, p) && CONDITION[p.code]?.stat === "recover",
  ).length;
}
/** Condition upgrades: you get +X hit points. */
export function rorsCampaignMaxHP(s: GameState): number {
  return s.player.inPlay.reduce(
    (n, p) => n + (live(s, p) ? CONDITION[p.code]?.hp || 0 : 0),
    0,
  );
}
/** Medical Emergency (Forced Response): at the end of your turn, take 1
 * damage if you are in hero form. */
export function rorsCampaignTurnEnded(
  s: GameState,
  playerId: string,
): Effect[] {
  if (seatView(s, playerId).player.form !== "hero") return [];
  return own(s, playerId, MEDICAL_EMERGENCY).map((p) => ({
    type: "damage",
    target: "hero",
    amount: 1,
    source: p.id,
    actorId: playerId,
  }));
}

// ---------------------------------------------------------------------------
// Card abilities
// ---------------------------------------------------------------------------

/** The Tech upgrades' Hero Actions and the expert obligations' Alter-Ego
 * Actions; only the player with the card in their play area uses it. */
export function rorsCampaignAbilityOptions(
  s: GameState,
  id: string,
  ports: RorsCampaignPorts,
): Option[] {
  const playerId = s.activePlayerId;
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p) || s.phase !== "player") return [];
  if (isTech(p.code)) {
    if (s.player.form !== "hero") return [];
    return [
      O(
        "rors-tech",
        `${name(p.code)} · discard it and remove it from the campaign log: ${TECH_TEXT[p.code]}`,
        [R("tech", { id, playerId, actorId: playerId })],
        p.code,
      ),
    ];
  }
  const cost = OBLIGATION_COST[p.code];
  if (!cost || s.player.form !== "alter") return [];
  if (p.code === ZOLAS_ALGORITHM && s.player.exhausted) return [];
  if (!ports.canPay(s, 1, [cost.resource])) return [];
  return [
    O(
      "rors-obligation",
      `${name(p.code)} · ${cost.text}: discard it`,
      [R("obligation-pay", { id, playerId, actorId: playerId })],
      p.code,
    ),
  ];
}

// ---------------------------------------------------------------------------
// Improved Condition upgrades
// ---------------------------------------------------------------------------

/** The Improved side's response: exhaust it to draw 1 card. */
function improvedDraw(
  s: GameState,
  playerId: string | undefined,
  code: string,
  trigger: string,
  heroOnly: boolean,
): Effect[] {
  if (!playerId) return [];
  const seat = s.players.find((x) => x.id === playerId);
  if (!seat || seat.eliminated) return [];
  if (heroOnly && seatView(s, playerId).player.form !== "hero") return [];
  return own(s, playerId, code)
    .filter((p) => !p.exhausted)
    .slice(0, 1)
    .map((p) =>
      optional(
        name(code),
        `${trigger} Exhaust ${name(code)} to draw 1 card?`,
        [R("improved-draw", { id: p.id, playerId, actorId: playerId })],
        playerId,
      ),
    );
}
/** Improved Thwart Upgrade (Response): after you defeat a side scheme. */
export function rorsCampaignSideSchemeDefeated(
  s: GameState,
  defeaterId: string | undefined,
): Effect[] {
  return improvedDraw(
    s,
    defeaterId,
    "04159b",
    "You defeated a side scheme.",
    false,
  );
}
/** Improved Attack Upgrade (Hero Response): after you defeat a minion. */
export function rorsCampaignMinionDefeated(
  s: GameState,
  defeaterId: string | undefined,
): Effect[] {
  return improvedDraw(s, defeaterId, "04160b", "You defeated a minion.", true);
}
/** Improved Defense Upgrade (Hero Response): after you defend against an
 * attack. */
export function rorsCampaignDefended(s: GameState, playerId: string): Effect[] {
  return improvedDraw(
    s,
    playerId,
    "04161b",
    "You defended against an attack.",
    true,
  );
}
/** Improved Recovery Upgrade (Response): after you use your REC. */
export function rorsCampaignRecovered(
  s: GameState,
  playerId: string,
): Effect[] {
  return improvedDraw(s, playerId, "04162b", "You used your REC.", false);
}

// ---------------------------------------------------------------------------
// Victory facts
// ---------------------------------------------------------------------------

/** The facts the finished scenario's victory instructions read. */
export function rorsCampaignOutcome(s: GameState): RorsCampaignOutcome {
  const seatIndex = (id?: string) => s.players.findIndex((x) => x.id === id);
  const zones = (id: string) => seatView(s, id).player;
  const everywhere = s.players.flatMap((seat) => [
    ...zones(seat.id).hand,
    ...zones(seat.id).deck,
    ...zones(seat.id).discard,
    ...zones(seat.id).inPlay,
  ]);
  const prisons = s.sideSchemes.filter((p) => p.code === RORS_HYDRA_PRISON);
  return {
    experimental: s.crossbones
      ? RORS_EXPERIMENTAL_WEAPONS.filter(
          (code) => !s.crossbones!.weaponDeck.some((p) => p.code === code),
        )
      : [],
    delay: s.absorbingMan?.delay || 0,
    rescued: s.players.map((seat) => [
      ...new Set(
        everywhere
          .filter(
            (p) =>
              (RORS_CAPTIVE_ALLIES as readonly string[]).includes(p.code) &&
              p.ownerId === seat.id,
          )
          .map((p) => p.code),
      ),
    ]),
    engaged: s.players.map(
      (seat) => !seat.eliminated && engagedMinions(s, seat.id).length > 0,
    ),
    prisonInPlay: prisons.length > 0,
    prisoners: prisons
      .flatMap((prison) => prison.captured || [])
      .map((p) => ({
        code: p.code,
        seat: Math.max(0, seatIndex(p.ownerId)),
      })),
    heroForm: s.players.map((seat) => zones(seat.id).form === "hero"),
    remainingHP: s.players.map((seat) => Math.max(0, zones(seat.id).hp)),
    defeated: s.players.map((seat) => seat.eliminated),
    removed: s.players.map((seat) =>
      (s.rorsCampaign?.removed || [])
        .filter((r) => r.playerId === seat.id)
        .map((r) => r.code),
    ),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Discard an expert obligation from a play area: it is an encounter card,
 * so it goes to the encounter discard pile. */
function discardObligation(s: GameState, playerId: string, id: string) {
  const zone = area(s, playerId);
  const i = zone.findIndex((p) => p.id === id);
  if (i < 0) return undefined;
  const [p] = zone.splice(i, 1);
  p.exhausted = false;
  p.counters = 0;
  p.damage = 0;
  s.encounter.discard.push(p);
  return p;
}

export function resolveRorsCampaignEffect(
  s: GameState,
  e: Effect,
  ports: RorsCampaignPorts,
): boolean {
  if (!e.type.startsWith("rors:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = seatView(s, playerId);
  const inPlay = (id: unknown) =>
    view.player.inPlay.find((p) => p.id === String(id));
  switch (e.type) {
    case "rors:tech": {
      const p = inPlay(e.id);
      if (!p || !isTech(p.code)) return true;
      // Cost: discard this card and remove it from the campaign log.
      ports.discardPiece(s, p.id);
      s.rorsCampaign ||= { expert: false, removed: [] };
      s.rorsCampaign.removed.push({ playerId, code: p.code });
      ports.log(
        s,
        `${name(p.code)} is discarded and removed from the campaign log.`,
        "good",
      );
      switch (p.code) {
        case ADRENAL_STIMS:
          ports.queue(
            s,
            { type: "ready", target: "hero", actorId: playerId },
            {
              type: "heal",
              target: "hero",
              amount: ADRENAL_STIMS_HEAL,
              actorId: playerId,
            },
          );
          break;
        case TACTICAL_SCANNER:
          ports.draw(s, playerId, TACTICAL_SCANNER_DRAW);
          break;
        case EMERGENCY_TELEPORTER:
          ports.queue(s, R("teleporter", { playerId, actorId: playerId }));
          break;
        case LASER_CANNON:
          ports.queue(
            s,
            ...[
              ...(s.villain ? [s.villain.id] : []),
              ...engagedMinions(s, playerId).map((m) => m.id),
            ].map((target) => ({
              type: "damage",
              target,
              amount: LASER_CANNON_DAMAGE,
              source: "hero",
            })),
          );
          break;
      }
      return true;
    }
    case "rors:teleporter": {
      // Search your deck and discard pile for an ally, put it into play,
      // and give it a tough status card.
      ports.revealHidden(s);
      const candidates = [...view.player.deck, ...view.player.discard].filter(
        (p) => card(p.code)?.type_code === "ally",
      );
      if (!candidates.length) {
        ports.shuffleDeck(s, playerId);
        ports.log(s, "Emergency Teleporter finds no ally.", "info");
        return true;
      }
      ports.choose(
        s,
        name(EMERGENCY_TELEPORTER),
        "Choose an ally to put into play with a tough status card.",
        candidates.map((p) => ({
          id: p.id,
          label: `${name(p.code)} (${view.player.deck.includes(p) ? "deck" : "discard pile"})`,
          image: p.code,
          effects: [
            R("teleport", { allyId: p.id, playerId, actorId: playerId }),
          ],
        })),
      );
      return true;
    }
    case "rors:teleport": {
      let ally: Piece | undefined;
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((p) => p.id === String(e.allyId));
        if (i >= 0) {
          ally = zone.splice(i, 1)[0];
          break;
        }
      }
      ports.shuffleDeck(s, playerId);
      if (!ally) return true;
      ally.ownerId ||= playerId;
      ports.putIntoPlay(s, ally);
      ports.log(s, `Emergency Teleporter: ${name(ally.code)} enters play.`);
      if (ports.canStatus(s, ally.id, "tough"))
        ports.queue(s, { type: "status", target: ally.id, status: "tough" });
      return true;
    }
    case "rors:obligation-pay": {
      const p = inPlay(e.id);
      const cost = p && OBLIGATION_COST[p.code];
      if (!p || !cost) return true;
      ports.pay(
        s,
        1,
        [cost.resource],
        [R("obligation-cost", { id: p.id, playerId, actorId: playerId })],
        name(p.code),
        true,
      );
      return true;
    }
    case "rors:obligation-cost": {
      const p = inPlay(e.id);
      if (!p) return true;
      const after = R("obligation-discard", {
        id: p.id,
        playerId,
        actorId: playerId,
      });
      switch (p.code) {
        case ZOLAS_ALGORITHM:
          ports.queue(
            s,
            { type: "exhaust", id: "hero", actorId: playerId },
            after,
          );
          break;
        case MEDICAL_EMERGENCY:
          ports.mill(s, playerId, MEDICAL_EMERGENCY_MILL);
          ports.queue(s, after);
          break;
        case MARTIAL_LAW:
          ports.dealEncounter(s, playerId);
          ports.queue(s, after);
          break;
        case ANTI_HERO_PROPAGANDA:
          ports.queue(
            s,
            {
              type: "damage",
              target: "hero",
              amount: PROPAGANDA_DAMAGE,
              source: p.id,
              actorId: playerId,
            },
            after,
          );
          break;
      }
      return true;
    }
    case "rors:obligation-discard": {
      const p = discardObligation(s, playerId, String(e.id));
      if (p) ports.log(s, `${name(p.code)} is discarded.`, "good");
      return true;
    }
    case "rors:improved-draw": {
      const p = inPlay(e.id);
      if (!p || p.exhausted || !live(s, p)) return true;
      p.exhausted = true;
      ports.draw(s, playerId, 1);
      return true;
    }
  }
  return true;
}

/** The player who controls a defeating source. */
export function rorsCampaignController(
  s: GameState,
  source: string,
): string | undefined {
  if (source === "hero") return s.activePlayerId;
  if (source.startsWith("hero:")) return source.slice(5);
  return controller(s, source)?.id;
}
