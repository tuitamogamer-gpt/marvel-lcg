/**
 * Civil War's competitive mode, inside one team's game area. Each team
 * fights the enemy team's leader there, with the enemy team's main scheme
 * deck and encounter deck, in which the Standard PvP set replaces the
 * Standard set. This module holds the game area's rules: the Standard PvP
 * set (Righteous Cause, Whatever It Takes, Targeted Strike, Choosing Sides
 * and Now It's Personal), the six leaders' competitive player cards, the
 * competitive readings of the Civil War encounter cards ("your leader", "the
 * enemy team", "in competitive mode"), the pauses that let the other team
 * play its phase, and the effects that reach the other game area, which the
 * match (src/game/competitive-match.ts) carries across.
 *
 * Terms, as the rulebook defines them for competitive mode: "the enemy
 * leader" is the leader in your game area; "your leader" is your team's
 * leader, in your opponents' game area; "the enemy team" is the players on
 * the other team; "the players" and "each player" are your team's.
 *
 * An ability that changes the other game area resolves there before this
 * one goes on: this game area sends a call (pvp:call) and waits; the other
 * game area runs the effects (pvp:run), answering its own prompts, and
 * replies (pvp:reply) with any effects for this game area, which then
 * resumes (pvp:resume).
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import type { CivilWarPorts } from "./civil-war.js";
import { playerOrder, seatView } from "./team.js";
import type { Effect, GameState, Option, Piece, Resource } from "./types.js";

export type CompetitiveSide = "registration" | "resistance";
/** The attack target of an attack against the other game area's leader: the
 * attack resolves in the attacker's game area and its damage is dealt in the
 * other one. */
export const PVP_LEADER = "pvp:leader";

/** One copy of the Standard PvP set. */
export interface PvpSet {
  righteous: string;
  whatever: string;
  targeted: string;
  choosing: string;
  personal: string;
}
const PVP_REGISTRATION: PvpSet = {
  righteous: "56125",
  whatever: "56126",
  targeted: "56127",
  choosing: "56128a",
  personal: "56128b",
};
const PVP_RESISTANCE: PvpSet = {
  righteous: "56203",
  whatever: "56204",
  targeted: "56205",
  choosing: "56206a",
  personal: "56206b",
};
const PVP_SHE_HULK: PvpSet = {
  righteous: "57036",
  whatever: "57037",
  targeted: "57038",
  choosing: "57039a",
  personal: "57039b",
};
const PVP_VISION: PvpSet = {
  righteous: "57078",
  whatever: "57079",
  targeted: "57080",
  choosing: "57081a",
  personal: "57081b",
};

// The leaders' competitive player cards.
const THE_FUTURIST = "56129";
const TARGET_LOCK = "56130";
export const HIGH_TECH_SUIT = "56131";
const SUIT_UP = "56132";
const PROVOKED_RESPONSE = "56133";
const YOU_STARTED_THIS = "56134";
const ALPHA_FLIGHT_RECRUIT = "56135";
const RAW_POWER = "56136";
const NO_YOU_MOVE = "56207";
const FIGHTING_DIRTY = "56208";
const RECRUITED_BY_CAP = "56209";
const PEOPLES_HERO = "56210";
const DOUBLE_AGENT = "56211";
const SPIDER_BLAST = "56212";
const HARD_TO_HIT = "56213";
const SECRET_CONTACT = "56214";
const OUT_OF_ORDER = "57032";
const SHE_HULK_SMASH = "57033";
const MAKE_ME_ANGRY = "57034";
const LEGAL_COUNSEL = "57035";
const CALCULATED_RISK = "57074";
const SYNTHEZOID_STRIKE = "57075";
const PHASED_OUT = "57076";
const ANDROID_ASSISTANCE = "57077";
// The Civil War cards they reach.
const ENERGY_CHANNEL = "56098";
const FINESSE = "56174";
const DENSE = "57046a";
const INTANGIBLE = "57046b";
const DARKFORCE = "56196";
// The Civil War encounter cards with competitive readings.
const DRAFTED = "56080";
const VENOM = "56087";
const BULLSEYE = "56088";
const EXCESSIVE_FORCE = "56090";
const SPIDER_MAN_MINION = "56180";
const TANGLED_UP = "56181";
const SPECTACULAR = "56182";
const NEIGHBORHOOD_HERO = "56183";
const LUKE_CAGE = "56184";
const JESSICA_JONES = "56185";
const IRON_FIST = "56190";
const CLOAK = "56194";
const ATLAS = "57017";
const SONGBIRD = "57018";
const PENANCE = "57019";
const TASKMASTER_MINION = "57022";
const MIMICKED_MOVE = "57025";

/** Each leader's side, the copy of the Standard PvP set that comes with it
 * and its four basic player cards for competitive mode. */
export const COMPETITIVE_LEADERS: Record<
  string,
  { side: CompetitiveSide; pvp: PvpSet; cards: readonly string[] }
> = {
  cw_iron_man: {
    side: "registration",
    pvp: PVP_REGISTRATION,
    cards: [THE_FUTURIST, TARGET_LOCK, HIGH_TECH_SUIT, SUIT_UP],
  },
  cw_captain_marvel: {
    side: "registration",
    pvp: PVP_REGISTRATION,
    cards: [
      PROVOKED_RESPONSE,
      YOU_STARTED_THIS,
      ALPHA_FLIGHT_RECRUIT,
      RAW_POWER,
    ],
  },
  cw_she_hulk: {
    side: "registration",
    pvp: PVP_SHE_HULK,
    cards: [OUT_OF_ORDER, SHE_HULK_SMASH, MAKE_ME_ANGRY, LEGAL_COUNSEL],
  },
  cw_captain_america: {
    side: "resistance",
    pvp: PVP_RESISTANCE,
    cards: [NO_YOU_MOVE, FIGHTING_DIRTY, RECRUITED_BY_CAP, PEOPLES_HERO],
  },
  cw_spider_woman: {
    side: "resistance",
    pvp: PVP_RESISTANCE,
    cards: [DOUBLE_AGENT, SPIDER_BLAST, HARD_TO_HIT, SECRET_CONTACT],
  },
  cw_vision: {
    side: "resistance",
    pvp: PVP_VISION,
    cards: [CALCULATED_RISK, SYNTHEZOID_STRIKE, PHASED_OUT, ANDROID_ASSISTANCE],
  },
};
export const REGISTRATION_LEADERS = Object.keys(COMPETITIVE_LEADERS).filter(
  (id) => COMPETITIVE_LEADERS[id].side === "registration",
);
export const RESISTANCE_LEADERS = Object.keys(COMPETITIVE_LEADERS).filter(
  (id) => COMPETITIVE_LEADERS[id].side === "resistance",
);
const PVP_SETS = [PVP_REGISTRATION, PVP_RESISTANCE, PVP_SHE_HULK, PVP_VISION];
/** Every Standard PvP face. */
export const PVP_CODES: readonly string[] = PVP_SETS.flatMap((set) => [
  set.righteous,
  set.whatever,
  set.targeted,
  set.choosing,
  set.personal,
]);
/** The six leaders' competitive basic player cards. */
export const COMPETITIVE_CARD_CODES: readonly string[] = Object.values(
  COMPETITIVE_LEADERS,
).flatMap((leader) => leader.cards);
/** Every face with competitive rules. */
export const COMPETITIVE_SCRIPT_CODES: readonly string[] = [
  ...PVP_CODES,
  ...COMPETITIVE_CARD_CODES,
];
/** The leader cards that attach to your leader, in the other game area. */
const LEADER_UPGRADES = [HIGH_TECH_SUIT, MAKE_ME_ANGRY, HARD_TO_HIT];
const role = (code: string) => {
  for (const set of PVP_SETS)
    for (const [key, value] of Object.entries(set))
      if (value === code) return key as keyof PvpSet;
  return undefined;
};

/** How newGame sets up one team's game area. */
export interface CompetitiveAreaConfig {
  /** 0 for the registration team, 1 for the resistance team. */
  team: 0 | 1;
  /** This team's leader ("your leader"), fought in the other game area. */
  leader: string;
  /** The number of players on the enemy team. */
  enemyPlayers: number;
}
export interface CompetitiveAreaState extends CompetitiveAreaConfig {
  side: CompetitiveSide;
  /** Your leader's basic player cards, set aside until Now It's Personal
   * adds them to the players' hands. */
  setAside: Piece[];
  /** This game area waits for the other team's phase before this one. */
  waiting?: "hero" | "villain";
  /** The effects that resume this game area once the other team's phase is
   * over. */
  resume?: Effect[];
  /** Effects for the other game area, which the match carries across. */
  outbox: Effect[];
  /** The calls to the other game area this one waits for, innermost last:
   * each holds the rest of this game area's queue. */
  sync?: Effect[][];
  /** The effects to send back with each call this game area runs. */
  replies?: Effect[][];
  /** An ended game area resolving an attack by its leader, who stays in
   * play until the other team's matching phase. */
  revived?: { phase: "won" | "lost"; result?: string };
}
/** The engine functions the competitive rules use: the Civil War ports and
 * a few more. */
export interface CompetitivePorts extends CivilWarPorts {
  makePiece(s: GameState, code: string): Piece;
  /** The top card of the encounter deck, shuffling the discard pile in
   * when it is empty. */
  drawEncounter(s: GameState): Piece | undefined;
  /** Deal damage to the leader in this game area. */
  damageLeader(
    s: GameState,
    amount: number,
    piercing: boolean,
    attack: boolean,
  ): void;
  /** Remove threat from a scheme; returns the threat removed. */
  removeThreat(s: GameState, target: string, amount: number): number;
  canPayCard(s: GameState, p: Piece): boolean;
  /** Pay for an event in hand and resolve these effects; cancelling the
   * payment resolves the cancel effects instead. */
  playReaction(
    s: GameState,
    p: Piece,
    effects: Effect[],
    cancel: Effect[],
  ): void;
  /** Put a player card into play under the active player's control. */
  putCard(s: GameState, p: Piece): void;
  heal(s: GameState, target: string, amount: number): void;
}

const P = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `pvp:${name}`,
  ...fields,
});
const E = (type: string, fields: Record<string, unknown> = {}): Effect => ({
  type,
  ...fields,
});
const CW = (name: string, fields: Record<string, unknown> = {}): Effect =>
  E(`cw:${name}`, fields);
/** Resolve these effects in the other game area before going on. */
const call = (...effects: Effect[]) => P("call", { effects });
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, ...(image ? { image } : {}) });
const name = (p: Piece | string) =>
  card(typeof p === "string" ? p : p.code)?.name ||
  (typeof p === "string" ? p : p.code);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
const seatsInOrder = (s: GameState) =>
  playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
const teamSize = (s: GameState) => seatsInOrder(s).length;
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const permanent = (p: Piece) => /\bPermanent\b/.test(card(p).text || "");
const onLeader = (s: GameState, codes: string[]) =>
  s.villain
    ? s.attachments.filter(
        (a) =>
          codes.includes(a.code) && a.attachedTo === s.villain.id && live(s, a),
      )
    : [];
/** The prompt is answered by the enemy team. */
const enemyChooses = (s: GameState) => {
  if (s.prompt) s.prompt.enemyTeam = true;
};

const COMPETITIVE_LEADER_NAMES: Record<string, string> = {
  cw_iron_man: "Iron Man",
  cw_captain_marvel: "Captain Marvel",
  cw_she_hulk: "She-Hulk",
  cw_captain_america: "Captain America",
  cw_spider_woman: "Spider-Woman",
  cw_vision: "Vision",
};
/** The name of a competitive leader. */
export const competitiveLeaderName = (id: string) =>
  COMPETITIVE_LEADER_NAMES[id] || id;
export const competitive = (s: GameState) => !!s.competitive;
const yourLeader = (s: GameState) =>
  competitiveLeaderName(s.competitive?.leader || "");
/** The copy of the Standard PvP set in this game area: the enemy leader's,
 * which the enemy team built this encounter deck with. */
export function pvpSetOf(s: GameState): PvpSet | undefined {
  return s.competitive ? COMPETITIVE_LEADERS[s.villainId]?.pvp : undefined;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** One team's game area: the Standard PvP set replaces the Standard set in
 * the encounter deck, and the team's leader's four basic player cards are
 * set aside. */
export function competitiveSetup(
  s: GameState,
  config: CompetitiveAreaConfig | undefined,
  makePiece: (s: GameState, code: string) => Piece,
  shuffle: <T>(s: GameState, items: T[]) => T[],
): void {
  if (!config) return;
  const own = COMPETITIVE_LEADERS[config.leader];
  const enemy = COMPETITIVE_LEADERS[s.villainId];
  if (!own || !enemy) return;
  const piece = (code: string) => {
    const p = makePiece(s, code);
    delete p.ownerId;
    return p;
  };
  s.competitive = {
    team: config.team,
    leader: config.leader,
    enemyPlayers: Math.max(1, config.enemyPlayers),
    side: own.side,
    setAside: own.cards.map(piece),
    outbox: [],
  };
  // The Standard PvP set replaces the Standard set.
  const pvp = enemy.pvp;
  const cards = [pvp.righteous, pvp.whatever, pvp.targeted, pvp.choosing];
  s.encounter.deck = shuffle(s, [
    ...s.encounter.deck.filter((p) => {
      const c = card(p.code);
      return !(c?.set_code === "standard" && c.pack_code === "core");
    }),
    ...cards.flatMap((code) =>
      Array.from(
        { length: Math.max(1, Number(card(code)?.quantity) || 1) },
        () => piece(code),
      ),
    ),
  ]);
}
/** Superhero Registration Act and Superhero Resistance (Setup): in
 * competitive mode, the enemy team finds Choosing Sides and your team reveals
 * it, instead of the leader's side scheme. */
export function competitiveLeaderScheme(s: GameState): string | undefined {
  return pvpSetOf(s)?.choosing;
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** The game area's villain attacks your leader: its own attack, resolved
 * here by this team's first player, its damage dealt in the other game
 * area. */
function attackYourLeader(
  s: GameState,
  enemyId: string,
  options: {
    modifier?: number;
    cap?: number;
    piercing?: boolean;
    omitBoost?: boolean;
  } = {},
): Effect {
  return E("enemyAttack", {
    id: enemyId,
    originalTarget: PVP_LEADER,
    actorId: s.firstPlayerId,
    activation: {
      enemyId,
      playerId: s.firstPlayerId,
      kind: "attack",
      modifier: options.modifier || 0,
      ...(options.omitBoost ? { omitNormalBoost: true } : {}),
      ...(options.cap !== undefined ? { pvpCap: options.cap } : {}),
      ...(options.piercing ? { piercing: true } : {}),
    },
  });
}
/** The Standard PvP set's treacheries, when revealed, and the competitive
 * readings of the Civil War encounter cards. */
export function competitiveReveal(s: GameState, p: Piece): Effect[] | null {
  if (!s.competitive) return null;
  const playerId = s.activePlayerId;
  if (PVP_CODES.includes(p.code)) {
    if (!live(s, p)) return [];
    switch (role(p.code)) {
      case "righteous":
        // The enemy leader schemes, with an additional boost card when there
        // is more than 1 player on your team.
        return [
          ...(teamSize(s) > 1 ? [P("extra-boost")] : []),
          E("enemyScheme", { id: s.villain.id, actorId: playerId }),
        ];
      case "whatever":
        // Alter-ego: the enemy leader attacks your leader; hero: you.
        return seatView(s, playerId).player.form === "hero"
          ? [E("enemyAttack", { id: s.villain.id, actorId: playerId })]
          : [P("leader-attack", { source: p.code })];
      case "targeted":
        return [P("targeted", { playerId, actorId: playerId })];
    }
    return [];
  }
  if (!live(s, p)) return null;
  const resolving = s.resolving.some((q) => q.id === p.id);
  switch (p.code) {
    case VENOM:
    case IRON_FIST:
      // Venom and Iron Fist attack your leader.
      return [attackYourLeader(s, p.id)];
    case MIMICKED_MOVE: {
      const taskmaster = s.minions.find(
        (m) => m.code === TASKMASTER_MINION && !m.pendingDefeat,
      );
      return taskmaster ? [attackYourLeader(s, taskmaster.id)] : null;
    }
    case BULLSEYE:
      // The enemy team discards an attachment from your leader; otherwise,
      // discard an upgrade you control.
      return [call(P("bullseye", { playerId }))];
    case SPIDER_MAN_MINION:
      // Spider-Man attacks each character with Tangled Up attached: your
      // leader too, in the other game area.
      return [call(P("tangled-check", { id: p.id, playerId }))];
    case SPECTACULAR:
      return [
        E("threat", { target: "main", amount: 2 }),
        call(P("main-remove", { amount: 2, source: p.code })),
      ];
    case NEIGHBORHOOD_HERO:
      // Move 2 threat from your leader's main scheme to this scheme.
      return [
        call(P("main-remove", { amount: 2, back: p.id, source: p.code })),
      ];
    case CLOAK:
      return [
        CW("threat-choose", {
          playerId,
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
        call(P("main-remove", { amount: 2, source: p.code })),
      ];
    case LUKE_CAGE:
    case ATLAS:
      return [call(P("leader-status", { status: "stunned", source: p.code }))];
    case JESSICA_JONES:
    case SONGBIRD:
      return [call(P("leader-status", { status: "confused", source: p.code }))];
    case PENANCE:
      return [call(P("leader-damage", { amount: 2, source: p.code }))];
    case DRAFTED:
      // The enemy team attaches Drafted to a minion engaged with them and
      // that minion engages you.
      return resolving
        ? [call(P("drafted", { playerId, draftedId: p.id }))]
        : [];
    case TANGLED_UP:
      // Attach to your leader.
      return resolving
        ? [
            P("vanish", { id: p.id }),
            call(P("leader-attach", { code: p.code, encounter: true })),
          ]
        : [];
  }
  return null;
}
/** The competitive readings of the Civil War boost abilities. */
export function competitiveBoost(s: GameState, p: Piece): Effect[] | null {
  if (!s.competitive || !live(s, p)) return null;
  switch (p.code) {
    case LUKE_CAGE:
    case ATLAS:
      return [call(P("leader-status", { status: "stunned", source: p.code }))];
    case JESSICA_JONES:
    case SONGBIRD:
      return [call(P("leader-status", { status: "confused", source: p.code }))];
    case PENANCE:
      return [call(P("leader-damage", { amount: 2, source: p.code }))];
    case EXCESSIVE_FORCE:
    case IRON_FIST: {
      // The enemy leader attacks your leader after this activation, without
      // a boost card.
      const activation = s.attack || s.scheming;
      if (activation)
        (activation.afterActivation ||= []).push(
          P("leader-attack", { omitBoost: true, source: p.code }),
        );
      return [
        P("note", {
          text: `${name(p)}: ${name(s.villain)} attacks ${yourLeader(s)} after this activation.`,
        }),
      ];
    }
  }
  return null;
}
/** Targeted Strike, as a boost card: 1 boost icon for each player on your
 * team. */
export function competitiveBoostIcons(s: GameState, p: Piece): number {
  return s.competitive && role(p.code) === "targeted" && live(s, p)
    ? teamSize(s)
    : 0;
}
/** Choosing Sides: the enemy leader cannot take more than 2 damage from
 * each attack. */
export function competitiveAttackCap(
  s: GameState,
  target: string,
  n: number,
): number {
  if (!s.competitive || !s.villain || target !== s.villain.id) return n;
  const choosing = pvpSetOf(s)?.choosing;
  return s.sideSchemes.some((p) => p.code === choosing && live(s, p))
    ? Math.min(n, 2)
    : n;
}
/** Choosing Sides (Forced Response): after its last threat is removed, the
 * enemy team searches the top 5 encounter cards for 1 per player and deals
 * one to each player facedown, then it flips to Now It's Personal, given to
 * the first player. Returns true when this handled the side scheme. */
export function competitiveChoosingSidesCleared(
  s: GameState,
  p: Piece,
  ports: Pick<CompetitivePorts, "queue" | "log">,
): boolean {
  if (!s.competitive || p.code !== pvpSetOf(s)?.choosing || p.counters > 0)
    return false;
  if (!live(s, p)) return false;
  ports.log(
    s,
    `${name(p)}: its last threat is removed; the enemy team deals each player an encounter card, then it flips.`,
    "good",
  );
  ports.queue(
    s,
    P("choosing", {
      remaining: seatsInOrder(s),
      actorId: s.firstPlayerId,
    }),
    P("personal-give", { id: p.id, actorId: s.firstPlayerId }),
  );
  return true;
}
/** Darkforce (Forced Response): after attached leader schemes and places
 * threat on the main scheme, remove as much threat from your leader's main
 * scheme, then discard Darkforce. */
export function competitiveAfterScheme(
  s: GameState,
  enemyId: string,
  threatBefore: number,
): Effect[] {
  if (!s.competitive || enemyId !== s.villain?.id) return [];
  const darkforce = onLeader(s, [DARKFORCE])[0];
  return darkforce ? [P("darkforce", { id: darkforce.id, threatBefore })] : [];
}
/** The competitive grim rule: a Civil War prompt for the enemy team's
 * choice is answered by the enemy team. */
export function competitivePrompt(s: GameState): void {
  if (!s.competitive || !s.prompt || !/Grim rule:/.test(s.prompt.text)) return;
  s.prompt.enemyTeam = true;
  s.prompt.text = s.prompt.text
    .replace(/the enemy team chooses\. /, "")
    .replace(
      /Grim rule: choose the (.+?) an opponent would (.+?)\./,
      "The enemy team chooses the $1 to $2.",
    )
    .replace(
      /Grim rule: attach (.+?) to the (.+?) an opponent would choose\./,
      "The enemy team chooses the $2 to attach $1 to.",
    )
    .replace(
      /Grim rule: (discard|exhaust) the (.+?) an opponent would choose\./,
      "The enemy team chooses the $2 to $1.",
    )
    .replace(
      /Grim rule: place (.+?) on the scheme an opponent would choose\./,
      "The enemy team chooses the scheme to place $1 on.",
    )
    .replace(/Grim rule: /, "The enemy team chooses: ");
}
/** Switching Sides: in competitive mode, any player on the enemy team may
 * spend resources equal to the discarded ally's cost to put it into play
 * under their control. */
export function competitiveSwitchingSides(
  s: GameState,
  ally: Piece,
  playerId: string,
): Effect[] {
  if (!s.competitive) return [];
  return [
    call(
      P("switching", {
        code: ally.code,
        cost: Math.max(0, Number(card(ally).cost) || 0),
        ownerId: ally.ownerId || playerId,
      }),
    ),
  ];
}
/** Energy Channel gained energy counters: Alpha Flight Recruit, in the other
 * game area, may heal its ally. */
export function competitiveChannelFed(s: GameState): void {
  if (s.competitive && !over(s)) s.competitive.outbox.push(P("fed"));
}

// ---------------------------------------------------------------------------
// Player cards
// ---------------------------------------------------------------------------

/** High-Tech Suit counts as a Tech attachment. */
export function competitiveTraits(p: Piece): string[] {
  return p.code === HIGH_TECH_SUIT ? ["Tech"] : [];
}
/** The leader upgrades attach to your leader, in the other game area. */
export function competitiveAttachmentTargets(
  s: GameState,
  p: Piece,
): { id: string; label: string; code: string }[] | null {
  if (!LEADER_UPGRADES.includes(p.code)) return null;
  return s.competitive
    ? [{ id: PVP_LEADER, label: `Your ${yourLeader(s)} leader`, code: p.code }]
    : [];
}
/** A leader upgrade entered play: it goes to your leader. Alpha Flight
 * Recruit attaches to an ally. */
export function competitiveCardEntered(s: GameState, p: Piece): Effect[] {
  if (!s.competitive) return [];
  if (LEADER_UPGRADES.includes(p.code)) return [P("attach-out", { id: p.id })];
  if (p.code === ALPHA_FLIGHT_RECRUIT)
    return [P("recruit-attach", { id: p.id })];
  return [];
}
const anyAlly = (s: GameState) =>
  s.players.some(
    (seat) =>
      !seat.eliminated &&
      seatView(s, seat.id).player.inPlay.some(
        (q) => card(q).type_code === "ally",
      ),
  );
/** The competitive cards that cannot be played now. */
export function competitivePlayRestriction(
  s: GameState,
  p: Piece,
): string | null {
  if (!COMPETITIVE_CARD_CODES.includes(p.code)) return null;
  if (!s.competitive) return "This card is played in competitive mode only.";
  if (p.code === OUT_OF_ORDER)
    return "Play You're Out of Order! when threat would be placed on the main scheme.";
  if (
    p.code === RECRUITED_BY_CAP &&
    !s.minions.some((m) => m.engagedWith === s.activePlayerId)
  )
    return "No minion is engaged with you.";
  if (p.code === ALPHA_FLIGHT_RECRUIT && !anyAlly(s))
    return "You need an ally in play.";
  if (p.code === PHASED_OUT && !heroAbilityAttachments(s).length)
    return 'The enemy leader has no attachment with "Hero Response" or "Hero Interrupt".';
  return null;
}
/** The enemy leader's attachments with a Hero Response or Hero Interrupt. */
function heroAbilityAttachments(s: GameState): Piece[] {
  return s.villain
    ? s.attachments.filter(
        (a) =>
          a.attachedTo === s.villain.id &&
          /<b>\s*Hero (?:Response|Interrupt)\s*<\/b>/i.test(card(a).text || ""),
      )
    : [];
}
/** The leaders' competitive events. */
export function competitiveEvent(
  s: GameState,
  p: Piece,
  paid: Resource[],
): Effect[] | null {
  if (!COMPETITIVE_CARD_CODES.includes(p.code) || !s.competitive) return null;
  const playerId = s.activePlayerId;
  const enemy = s.villain.id;
  const status = (kind: string, when: boolean) =>
    when ? [E("status", { target: enemy, status: kind })] : [];
  switch (p.code) {
    case THE_FUTURIST:
      return [call(P("leader-scheme", { omitBoost: true, source: p.code }))];
    case TARGET_LOCK:
      return [
        call(P("leader-attack", { source: p.code })),
        ...(paid.includes("mental")
          ? [P("phase-off", { source: p.code, actorId: playerId })]
          : []),
      ];
    case YOU_STARTED_THIS:
      return [
        call(P("leader-attack", { source: p.code })),
        ...status("confused", paid.includes("energy")),
      ];
    case SHE_HULK_SMASH:
    case FIGHTING_DIRTY:
      return [
        call(P("leader-attack", { source: p.code })),
        ...status("stunned", paid.includes("physical")),
      ];
    case SPIDER_BLAST:
      return [
        call(P("leader-attack", { source: p.code })),
        ...status("confused", paid.includes("mental")),
      ];
    case SYNTHEZOID_STRIKE:
      return [call(P("leader-attack", { vision: true, source: p.code }))];
    case PHASED_OUT:
      return [P("phase-off", { source: p.code, actorId: playerId })];
    case DOUBLE_AGENT:
      return [
        P("remove-main", { amount: 2 }),
        call(P("main-threat", { amount: 2, source: p.code })),
      ];
    case CALCULATED_RISK:
      return [call(P("calc-risk"))];
    case RECRUITED_BY_CAP:
      return [P("recruit", { playerId, actorId: playerId })];
  }
  return [];
}
/** The leaders' resources: their responses after they are spent. */
export function competitiveResourcesSpent(
  s: GameState,
  pieces: Piece[],
): Effect[] {
  if (!s.competitive || s.player.form !== "hero") return [];
  const response = (p: Piece, text: string, effects: Effect[]) =>
    E("optional", {
      title: name(p),
      image: p.code,
      text,
      effects,
      actorId: s.activePlayerId,
    });
  return pieces.flatMap((p): Effect[] => {
    switch (p.code) {
      case SUIT_UP:
        return [
          response(
            p,
            `Give your ${yourLeader(s)} leader a tough status card?`,
            [call(P("leader-status", { status: "tough", source: p.code }))],
          ),
        ];
      case RAW_POWER:
        return [
          response(
            p,
            "Place 2 energy counters on your Captain Marvel leader's Energy Channel?",
            [call(P("channel", { amount: 2, source: p.code }))],
          ),
        ];
      case LEGAL_COUNSEL:
        return s.scheme.threat > 0
          ? [
              response(
                p,
                "Move 1 threat from the main scheme to your leader's main scheme?",
                [P("legal", { source: p.code })],
              ),
            ]
          : [];
      case PEOPLES_HERO:
        return [
          response(
            p,
            `Give your ${yourLeader(s)} leader a facedown boost card?`,
            [call(P("leader-boost", { source: p.code }))],
          ),
        ];
      case SECRET_CONTACT:
        return [
          response(
            p,
            "Place 2 skill counters on your Spider-Woman leader's Finesse?",
            [call(P("finesse", { amount: 2, source: p.code }))],
          ),
        ];
      case ANDROID_ASSISTANCE:
        return [
          response(p, "Flip your Vision leader's mass form attachment?", [
            call(P("mass-flip", { source: p.code })),
          ]),
        ];
    }
    return [];
  });
}
/** You're Out of Order! (Interrupt): when threat would be placed on the
 * main scheme, prevent 3 of it. */
export function competitiveThreatOptions(
  s: GameState,
  packet: Effect,
  ports: Pick<CompetitivePorts, "canPayCard">,
): Option[] {
  if (!s.competitive || packet.target !== "main" || !(packet.amount > 0))
    return [];
  return s.player.hand
    .filter((p) => p.code === OUT_OF_ORDER && ports.canPayCard(s, p))
    .map((p) =>
      O(
        p.id,
        `Play You're Out of Order!: prevent 3 of the ${packet.amount} threat`,
        [P("objection", { id: p.id, packet })],
        p.code,
      ),
    );
}
/** Provoked Response and No, You Move! (Forced Interrupt): when the enemy
 * leader would attack you, it attacks your leader instead. Returns the
 * attack's damage cap, or null when neither redirects the attack. */
export function competitiveAttackRedirect(
  s: GameState,
  enemyId: string,
  ports: Pick<CompetitivePorts, "discardPiece" | "log">,
): { cap?: number } | null {
  if (!s.competitive || enemyId !== s.villain?.id) return null;
  const upgrade = s.player.inPlay.find(
    (q) => [PROVOKED_RESPONSE, NO_YOU_MOVE].includes(q.code) && live(s, q),
  );
  if (!upgrade) return null;
  const provoked = upgrade.code === PROVOKED_RESPONSE;
  ports.log(
    s,
    provoked
      ? `Provoked Response: ${name(s.villain)} attacks your ${yourLeader(s)} leader instead; she cannot take more than 3 damage from it.`
      : `No, You Move!: Cap's Shield attaches to your Captain America leader, and ${name(s.villain)}'s attack is resolved against him.`,
    "good",
  );
  if (!provoked) s.competitive.outbox.push(P("shield"));
  ports.discardPiece(s, upgrade.id);
  return provoked ? { cap: 3 } : {};
}
/** Tangled Up on the enemy leader (Forced Interrupt): when it would scheme
 * or attack, Tangled Up is discarded instead. Returns true when the
 * activation is cancelled. */
export function competitiveTangled(
  s: GameState,
  enemyId: string,
  ports: Pick<CompetitivePorts, "discardPiece" | "log">,
): boolean {
  if (!s.competitive || enemyId !== s.villain?.id) return false;
  const tangled = onLeader(s, [TANGLED_UP])[0];
  if (!tangled) return false;
  ports.log(
    s,
    `Tangled Up: ${name(s.villain)} does not activate, and Tangled Up is discarded.`,
    "good",
  );
  ports.discardPiece(s, tangled.id);
  return true;
}
/** Make Me Angry (Forced Response): after a hero attacks attached She-Hulk,
 * she attacks that hero; then it is discarded. */
export function competitiveAfterHeroAttack(
  s: GameState,
  target: string,
): Effect[] {
  if (!s.competitive || target !== s.villain?.id) return [];
  const angry = onLeader(s, [MAKE_ME_ANGRY])[0];
  return angry
    ? [P("angry", { id: angry.id, playerId: s.activePlayerId })]
    : [];
}
/** Hard to Hit (Forced Response): after attached Spider-Woman resolves an
 * attack, 2 skill counters on Finesse; then it is discarded. */
export function competitiveAfterVillainAttack(
  s: GameState,
  attacker: string,
): Effect[] {
  if (!s.competitive || attacker !== s.villain?.id) return [];
  return onLeader(s, [HARD_TO_HIT]).map((p) => P("hard-to-hit", { id: p.id }));
}
/** Now It's Personal (Action): remove it from the game to add your leader's
 * set-aside player cards to the players' hands. */
export function competitiveActions(s: GameState, p: Piece): Option[] {
  if (
    !s.competitive ||
    p.code !== pvpSetOf(s)?.personal ||
    s.phase !== "player" ||
    !s.player.inPlay.some((q) => q.id === p.id) ||
    !s.competitive.setAside.length
  )
    return [];
  return [
    O(
      "personal",
      `Action: remove ${name(p)} from the game · each player chooses 2 of ${yourLeader(s)}'s set-aside player cards`,
      [P("personal", { id: p.id, actorId: s.activePlayerId })],
      p.code,
    ),
  ];
}
/** The cards that stay in their player's play area: Now It's Personal. */
export function competitiveInPlayCard(code: string): boolean {
  return PVP_SETS.some((set) => set.personal === code);
}
/** A card from the other game area leaves play here: it goes back to its
 * owner there. Returns true when the card was sent back. */
export function competitiveLeavesArea(s: GameState, p: Piece): boolean {
  if (!s.competitive || !p.pvpHome) return false;
  s.competitive.outbox.push(P("return", { code: p.code, ...p.pvpHome }));
  return true;
}
/** A team's game area is waiting for the other team's phase. */
export const competitiveWaiting = (s: GameState) => s.competitive?.waiting;

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Wrap effects that must wait for the other team's phase. */
export function competitiveWait(
  s: GameState,
  phase: "hero" | "villain",
  then: Effect[],
): Effect[] {
  return s.competitive ? [P("wait", { phase, then })] : then;
}
/** A piece leaving play here without a trace, to enter the other game
 * area. */
function lift(s: GameState, id: string): Piece | undefined {
  for (const zone of [
    s.minions,
    ...s.players.map((seat) => seatView(s, seat.id).player.inPlay),
  ]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return undefined;
}
/** A minion as it moves to the other game area. */
function minionSnapshot(m: Piece) {
  return {
    code: m.code,
    damage: m.damage || 0,
    stunned: !!m.stunned,
    confused: !!m.confused,
    tough: !!m.tough,
  };
}

export function resolveCompetitiveEffect(
  s: GameState,
  e: Effect,
  ports: CompetitivePorts,
): boolean {
  if (!e.type.startsWith("pvp:")) return false;
  const st = s.competitive;
  if (!st) return true;
  /** Send effects back to the game area whose call this one runs. */
  const reply = (...effects: Effect[]) => {
    const top = st.replies?.[st.replies.length - 1];
    if (top) top.push(...effects);
  };
  switch (e.type) {
    case "pvp:wait": {
      // Pause: the rest of the queue resumes after the other team's phase.
      st.waiting = e.phase;
      st.resume = [...(e.then as Effect[]), ...s.queue.splice(0)];
      return true;
    }
    case "pvp:call": {
      // Resolve these effects in the other game area; this one waits.
      st.outbox.push(P("run", { effects: e.effects }));
      (st.sync ||= []).push(s.queue.splice(0));
      return true;
    }
    case "pvp:run":
      (st.replies ||= []).push([]);
      ports.queue(s, ...(e.effects as Effect[]), P("reply"));
      return true;
    case "pvp:reply":
      st.outbox.push(P("resume", { effects: st.replies?.pop() || [] }));
      return true;
    case "pvp:resume":
      ports.queue(
        s,
        ...((e.effects as Effect[]) || []),
        ...(st.sync?.pop() || []),
      );
      return true;
    case "pvp:revive-end":
      // The ended game area's leader has finished its attack.
      if (st.revived) {
        s.phase = st.revived.phase;
        s.result = st.revived.result;
        delete st.revived;
      }
      return true;
    case "pvp:out":
      if (!over(s)) st.outbox.push(e.effect as Effect);
      return true;
    case "pvp:note":
      ports.log(s, String(e.text));
      return true;
    case "pvp:vanish": {
      // The card leaves for the other game area.
      const i = s.resolving.findIndex((p) => p.id === e.id);
      if (i >= 0) s.resolving.splice(i, 1);
      return true;
    }
    case "pvp:extra-boost": {
      // Righteous Cause: an additional facedown boost card for the enemy
      // leader's next activation.
      const p = ports.drawEncounter(s);
      if (p) (s.encounter.storedBoosts ||= []).push(p);
      return true;
    }
    // ----------------------------------------- the leader in this area
    case "pvp:leader-attack": {
      // The enemy leader attacks your leader: the attack resolves here, with
      // this team's first player resolving its boost card, and its damage is
      // dealt to your leader in the other game area.
      if (over(s) && !st.revived) return true;
      ports.log(
        s,
        `${name(s.villain)} attacks ${yourLeader(s)} in the other game area.`,
        "bad",
      );
      let modifier = Number(e.modifier) || 0;
      let piercing = !!e.piercing;
      const mass = s.attachments.find(
        (a) =>
          (a.code === DENSE || a.code === INTANGIBLE) &&
          a.attachedTo === s.villain.id,
      );
      const flip: Effect[] = [];
      if (e.vision && mass?.code === DENSE) {
        // Synthezoid Strike with Dense: +1 ATK, piercing.
        modifier += 1;
        piercing = true;
      } else if (e.vision && mass?.code === INTANGIBLE)
        flip.push(CW("mass-flip", { source: SYNTHEZOID_STRIKE }));
      ports.queue(
        s,
        ...flip,
        attackYourLeader(s, s.villain.id, {
          modifier,
          piercing,
          omitBoost: !!e.omitBoost,
          ...(e.cap !== undefined ? { cap: Number(e.cap) } : {}),
        }),
      );
      return true;
    }
    case "pvp:in-damage": {
      // The other game area's attack against your leader: its damage reaches
      // the leader here.
      if (over(s)) return true;
      const amount = Math.max(0, Number(e.amount) || 0);
      ports.log(
        s,
        `${e.attacker || "The other leader"} attacks ${name(s.villain)} from the other game area for ${amount} damage.`,
        "good",
      );
      if (amount) ports.damageLeader(s, amount, !!e.piercing, true);
      if (!e.leader || over(s)) return true;
      // Energy Channel: after a leader attacks Captain Marvel, 1 energy
      // counter; at 4 or more, she attacks that leader.
      const channel = onLeader(s, [ENERGY_CHANNEL])[0];
      if (channel) {
        channel.counters += 1;
        ports.log(
          s,
          `Energy Channel: 1 energy counter (${channel.counters}).`,
          "bad",
        );
        competitiveChannelFed(s);
        if (channel.counters >= 4) {
          channel.counters = 0;
          ports.queue(s, P("leader-attack", { source: ENERGY_CHANNEL }));
        }
      }
      // Make Me Angry: she attacks that leader, then it is discarded.
      const angry = onLeader(s, [MAKE_ME_ANGRY])[0];
      if (angry)
        ports.queue(
          s,
          E("discardPiece", { id: angry.id }),
          P("leader-attack", { source: MAKE_ME_ANGRY }),
        );
      return true;
    }
    case "pvp:leader-scheme":
      // Your leader schemes, without a boost card for The Futurist.
      if (over(s)) return true;
      ports.log(s, `${name(String(e.source))}: ${name(s.villain)} schemes.`);
      ports.queue(
        s,
        E("enemyScheme", {
          id: s.villain.id,
          actorId: s.firstPlayerId,
          activation: {
            enemyId: s.villain.id,
            playerId: s.firstPlayerId,
            kind: "scheme",
            modifier: 0,
            ...(e.omitBoost ? { omitNormalBoost: true } : {}),
          },
        }),
      );
      return true;
    case "pvp:leader-status":
      if (over(s)) return true;
      ports.log(
        s,
        `${name(String(e.source))}: ${name(s.villain)} gets a ${e.status === "tough" ? "tough" : e.status === "stunned" ? "stunned" : "confused"} status card.`,
      );
      ports.queue(s, E("status", { target: s.villain.id, status: e.status }));
      return true;
    case "pvp:leader-damage":
      if (over(s)) return true;
      ports.log(
        s,
        `${name(String(e.source))}: ${Number(e.amount)} damage to ${name(s.villain)}.`,
        "good",
      );
      ports.damageLeader(s, Number(e.amount) || 0, false, false);
      return true;
    case "pvp:leader-boost":
      if (over(s)) return true;
      ports.giveBoost(s, s.villain.id, "next");
      ports.log(
        s,
        `${name(String(e.source))}: ${name(s.villain)} gets a facedown boost card.`,
      );
      return true;
    case "pvp:leader-attach": {
      // A card from the other game area attaches to the leader here; it
      // goes back to its owner there when it leaves play.
      if (over(s)) return true;
      const p = ports.makePiece(s, String(e.code));
      delete p.ownerId;
      p.pvpHome = e.encounter
        ? { encounter: true }
        : { ownerId: String(e.ownerId) };
      ports.attach(s, p, s.villain.id);
      ports.log(s, `${name(p)} attaches to ${name(s.villain)}.`);
      if (e.code === HARD_TO_HIT) ports.giveTough(s, s.villain);
      return true;
    }
    case "pvp:main-threat":
      if (over(s)) return true;
      ports.log(
        s,
        `${name(String(e.source))}: ${Number(e.amount)} threat on ${name(s.scheme.code)}.`,
      );
      ports.queue(s, E("threat", { target: "main", amount: e.amount }));
      return true;
    case "pvp:main-remove": {
      // Remove threat from your leader's main scheme (Neighborhood Hero
      // moves it to its own scheme in the other game area).
      if (over(s)) return true;
      const removed = ports.removeThreat(s, "main", Number(e.amount) || 0);
      if (e.back && removed > 0)
        reply(E("threat", { target: e.back, amount: removed }));
      return true;
    }
    case "pvp:channel":
      if (!over(s))
        ports.queue(s, CW("energy", { amount: e.amount, source: e.source }));
      return true;
    case "pvp:finesse": {
      const finesse = onLeader(s, [FINESSE])[0];
      if (!finesse || over(s)) return true;
      finesse.counters += Number(e.amount) || 0;
      ports.log(
        s,
        `${name(String(e.source))}: ${Number(e.amount)} skill counters on Finesse (${finesse.counters}).`,
      );
      return true;
    }
    case "pvp:mass-flip":
      if (!over(s)) ports.queue(s, CW("mass-flip", { source: e.source }));
      return true;
    case "pvp:shield":
      if (!over(s)) ports.queue(s, CW("shield-attach", {}));
      return true;
    case "pvp:fed": {
      // Alpha Flight Recruit (Response): heal 1 damage from attached ally.
      for (const seat of playerOrder(s)) {
        if (seat.eliminated) continue;
        const view = seatView(s, seat.id).player;
        for (const recruit of view.inPlay.filter(
          (q) => q.code === ALPHA_FLIGHT_RECRUIT && live(s, q),
        )) {
          const ally = view.inPlay.find((q) => q.id === recruit.attachedTo);
          if (!ally || !(ally.damage > 0)) continue;
          ports.queue(
            s,
            E("optional", {
              title: name(recruit),
              image: recruit.code,
              text: `Heal 1 damage from ${name(ally)}?`,
              effects: [P("heal", { target: ally.id, amount: 1 })],
              actorId: seat.id,
            }),
          );
        }
      }
      return true;
    }
    case "pvp:heal":
      ports.heal(s, String(e.target), Number(e.amount) || 0);
      return true;
    case "pvp:angry": {
      // Make Me Angry: she attacks that hero, then it is discarded.
      const playerId = String(e.playerId);
      ports.discardPiece(s, String(e.id));
      if (!alive(s, playerId) || over(s)) return true;
      ports.log(s, `Make Me Angry: ${name(s.villain)} attacks back.`, "bad");
      ports.attackCharacter(s, s.villain.id, playerId, "hero");
      return true;
    }
    case "pvp:hard-to-hit": {
      const finesse = onLeader(s, [FINESSE])[0];
      if (finesse) {
        finesse.counters += 2;
        ports.log(
          s,
          `Hard to Hit: 2 skill counters on Finesse (${finesse.counters}).`,
          "bad",
        );
      }
      ports.discardPiece(s, String(e.id));
      return true;
    }
    case "pvp:darkforce": {
      const placed =
        Number(s.stats?.threatPlaced || 0) - Number(e.threatBefore || 0);
      ports.discardPiece(s, String(e.id));
      if (placed > 0) {
        ports.log(
          s,
          `Darkforce: ${placed} threat comes off your leader's main scheme, and Darkforce is discarded.`,
          "good",
        );
        ports.queue(
          s,
          call(P("main-remove", { amount: placed, source: DARKFORCE })),
        );
      }
      return true;
    }
    // ------------------------------------------- your team, in this area
    case "pvp:remove-main":
      ports.removeThreat(s, "main", Number(e.amount) || 0);
      return true;
    case "pvp:legal": {
      // Legal Counsel: move 1 threat to your leader's main scheme.
      const removed = ports.removeThreat(s, "main", 1);
      if (removed > 0)
        ports.queue(
          s,
          call(P("main-threat", { amount: removed, source: e.source })),
        );
      return true;
    }
    case "pvp:phase-off": {
      // Target Lock and Phased Out: discard an attachment on the enemy
      // leader with a Hero Response or Hero Interrupt.
      const options = heroAbilityAttachments(s);
      if (!options.length) {
        ports.log(
          s,
          `${name(String(e.source))}: no attachment with a Hero Response or Hero Interrupt.`,
        );
        return true;
      }
      ports.choose(
        s,
        name(String(e.source)),
        "Choose an attachment on the enemy leader to discard.",
        options.map((a) =>
          O(a.id, name(a), [E("discardPiece", { id: a.id })], a.code),
        ),
      );
      return true;
    }
    case "pvp:recruit-attach":
      // Alpha Flight Recruit: attach to an ally.
      ports.queue(
        s,
        E("target", {
          group: "ally",
          title: name(ALPHA_FLIGHT_RECRUIT),
          action: E("attachPlayer", { id: e.id }),
        }),
      );
      return true;
    case "pvp:attach-out": {
      // A leader upgrade leaves for your leader, in the other game area.
      const p = lift(s, String(e.id));
      if (!p) return true;
      ports.log(
        s,
        `${name(p)} goes to your ${yourLeader(s)} leader in the other game area.`,
      );
      ports.queue(
        s,
        call(
          P("leader-attach", {
            code: p.code,
            ownerId: p.ownerId || s.activePlayerId,
          }),
        ),
      );
      return true;
    }
    case "pvp:objection": {
      // You're Out of Order!: "I object!"
      const p = s.player.hand.find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      if (!p) {
        ports.queue(s, packet);
        return true;
      }
      const left = Math.max(0, Number(packet.amount) - 3);
      ports.playReaction(
        s,
        p,
        [
          P("note", {
            text: `"I object!" You're Out of Order! prevents ${Number(packet.amount) - left} threat.`,
          }),
          ...(left > 0 ? [{ ...packet, amount: left }] : []),
        ],
        [packet],
      );
      return true;
    }
    case "pvp:recruit": {
      // Recruited by Cap: a minion engaged with you engages a player on the
      // enemy team.
      const playerId = String(e.playerId);
      const minions = s.minions.filter(
        (m) => m.engagedWith === playerId && !m.pendingDefeat,
      );
      if (!minions.length) return true;
      ports.choose(
        s,
        name(RECRUITED_BY_CAP),
        "Choose a minion engaged with you.",
        minions.map((m) =>
          O(m.id, name(m), [P("recruit-send", { id: m.id })], m.code),
        ),
      );
      return true;
    }
    case "pvp:recruit-send": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) return true;
      for (const a of s.attachments.filter((q) => q.attachedTo === m.id))
        ports.discardPiece(s, a.id);
      lift(s, m.id);
      ports.log(s, `${name(m)} leaves for the other game area.`, "good");
      ports.queue(s, call(P("recruit-in", { minion: minionSnapshot(m) })));
      return true;
    }
    case "pvp:recruit-in": {
      // The enemy team chooses the player the minion engages.
      const seats = seatsInOrder(s);
      if (!seats.length || over(s)) return true;
      const arrive = (playerId: string) =>
        P("arrive", { minion: e.minion, playerId });
      if (seats.length === 1) {
        ports.queue(s, arrive(seats[0]));
        return true;
      }
      ports.choose(
        s,
        name(RECRUITED_BY_CAP),
        `The enemy team chooses the player ${name(String((e.minion as { code: string }).code))} engages.`,
        seats.map((id) => O(id, ports.heroName(s, id), [arrive(id)])),
      );
      enemyChooses(s);
      return true;
    }
    case "pvp:arrive": {
      // A minion from the other game area engages a player here.
      const playerId = String(e.playerId);
      const snapshot = e.minion as ReturnType<typeof minionSnapshot>;
      if (!alive(s, playerId) || over(s)) return true;
      const m = ports.makePiece(s, snapshot.code);
      delete m.ownerId;
      ports.putMinion(s, m, playerId);
      const placed = s.minions.find((q) => q.id === m.id) || m;
      placed.damage = snapshot.damage;
      if (snapshot.stunned) placed.stunned = true;
      if (snapshot.confused) placed.confused = true;
      if (snapshot.tough) placed.tough = true;
      ports.log(
        s,
        `${name(m)} engages ${ports.heroName(s, playerId)} from the other game area.`,
        "bad",
      );
      const drafted = e.attachId
        ? s.resolving.find((q) => q.id === e.attachId)
        : undefined;
      if (drafted) ports.attach(s, drafted, placed.id);
      return true;
    }
    case "pvp:bullseye": {
      // The enemy team (this team) discards an attachment from its leader;
      // otherwise the revealing player discards an upgrade.
      const options = s.villain
        ? s.attachments.filter(
            (a) => a.attachedTo === s.villain.id && !permanent(a),
          )
        : [];
      if (!options.length || over(s)) {
        reply(P("bullseye-otherwise", { playerId: e.playerId }));
        return true;
      }
      ports.choose(
        s,
        name(BULLSEYE),
        `Bullseye: discard an attachment from ${name(s.villain)}.`,
        options.map((a) =>
          O(a.id, name(a), [E("discardPiece", { id: a.id })], a.code),
        ),
      );
      return true;
    }
    case "pvp:tangled-check":
      // Is Tangled Up attached to the leader here? Spider-Man attacks it;
      // otherwise his own reveal resolves in his game area.
      reply(
        onLeader(s, [TANGLED_UP]).length && !over(s)
          ? P("spider-attack", { id: e.id, playerId: e.playerId })
          : CW("spider-man", {
              id: e.id,
              playerId: e.playerId,
              actorId: e.playerId,
            }),
      );
      return true;
    case "pvp:spider-attack": {
      // Spider-Man attacks your leader, and each character here with
      // Tangled Up attached.
      const minion = s.minions.find((m) => m.id === e.id);
      if (!minion || over(s)) return true;
      const tangled = playerOrder(s)
        .filter(
          (seat) =>
            !seat.eliminated &&
            s.attachments.some(
              (a) =>
                a.code === TANGLED_UP && a.attachedTo === `hero:${seat.id}`,
            ),
        )
        .map((seat) => seat.id);
      ports.queue(
        s,
        attackYourLeader(s, minion.id),
        ...tangled.map((id) =>
          CW("spider-man-attack", { id: minion.id, playerId: id, actorId: id }),
        ),
      );
      return true;
    }
    case "pvp:bullseye-otherwise":
      ports.queue(
        s,
        CW("bullseye", { playerId: e.playerId, actorId: e.playerId }),
      );
      return true;
    case "pvp:drafted": {
      // The enemy team (this team) chooses a minion engaged with them; it
      // engages the revealing player with Drafted attached.
      const minions = s.minions.filter(
        (m) => !!m.engagedWith && !m.pendingDefeat,
      );
      if (!minions.length || over(s)) {
        reply(
          P("drafted-otherwise", {
            playerId: e.playerId,
            draftedId: e.draftedId,
          }),
        );
        return true;
      }
      ports.choose(
        s,
        name(DRAFTED),
        "Drafted: choose a minion engaged with your team to send to the enemy team.",
        minions.map((m) =>
          O(
            m.id,
            name(m),
            [
              P("drafted-send", {
                id: m.id,
                playerId: e.playerId,
                draftedId: e.draftedId,
              }),
            ],
            m.code,
          ),
        ),
      );
      return true;
    }
    case "pvp:drafted-send": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) return true;
      for (const a of s.attachments.filter((q) => q.attachedTo === m.id))
        ports.discardPiece(s, a.id);
      lift(s, m.id);
      ports.log(s, `${name(m)} leaves for the other game area, Drafted.`);
      reply(
        P("arrive", {
          minion: minionSnapshot(m),
          playerId: e.playerId,
          attachId: e.draftedId,
        }),
      );
      return true;
    }
    case "pvp:drafted-otherwise": {
      // Otherwise: discard cards until a minion is discarded, and so on.
      const drafted = s.resolving.find((q) => q.id === e.draftedId);
      if (drafted)
        ports.queue(
          s,
          CW("attach", {
            piece: drafted,
            playerId: e.playerId,
            actorId: e.playerId,
          }),
        );
      return true;
    }
    case "pvp:switching": {
      // Switching Sides: a player here may pay the ally's cost to put it
      // into play under their control.
      if (over(s)) return true;
      const cost = Number(e.cost) || 0;
      ports.choose(
        s,
        "Switching Sides",
        `The enemy team discarded ${name(String(e.code))}. Any player on your team may spend ${cost} resources to put it into play under their control.`,
        [
          ...seatsInOrder(s).map((playerId) =>
            O(
              playerId,
              `${ports.heroName(s, playerId)} spends ${cost}`,
              [
                P("switch-pay", {
                  code: e.code,
                  cost,
                  ownerId: e.ownerId,
                  actorId: playerId,
                }),
              ],
              String(e.code),
            ),
          ),
          O("none", "No player takes it", []),
        ],
      );
      return true;
    }
    case "pvp:switch-pay": {
      const cost = Number(e.cost) || 0;
      const enter = P("switch-enter", {
        code: e.code,
        ownerId: e.ownerId,
        actorId: s.activePlayerId,
      });
      if (!cost) ports.queue(s, enter);
      else if (ports.canPay(s, cost, []))
        ports.pay(s, cost, [], [enter], "Switching Sides", true);
      else ports.log(s, "Switching Sides: not enough resources.");
      return true;
    }
    case "pvp:switch-enter": {
      const p = ports.makePiece(s, String(e.code));
      p.ownerId = s.activePlayerId;
      p.pvpHome = { ownerId: String(e.ownerId) };
      ports.putCard(s, p);
      ports.log(
        s,
        `${name(p)} switches sides: ${ports.heroName(s, s.activePlayerId)} controls it.`,
        "good",
      );
      reply(P("switch-taken", { code: e.code, ownerId: e.ownerId }));
      return true;
    }
    case "pvp:switch-taken": {
      // The ally left the discard pile for the other game area.
      const discard = alive(s, String(e.ownerId))
        ? seatView(s, String(e.ownerId)).player.discard
        : [];
      const i = discard.map((p) => p.code).lastIndexOf(String(e.code));
      if (i >= 0) {
        const [p] = discard.splice(i, 1);
        ports.log(s, `${name(p)} switches sides to the enemy team.`, "bad");
      }
      return true;
    }
    case "pvp:return": {
      // A card that left play in the other game area returns to its owner.
      const p = ports.makePiece(s, String(e.code));
      if (e.encounter) {
        delete p.ownerId;
        s.encounter.discard.push(p);
      } else if (alive(s, String(e.ownerId))) {
        p.ownerId = String(e.ownerId);
        seatView(s, String(e.ownerId)).player.discard.push(p);
      } else s.removed.push(p);
      return true;
    }
    case "pvp:calc-risk": {
      // Calculated Risk: the enemy team searches the top 5 cards of this
      // encounter deck for a card dealt facedown to the first player here.
      const top = s.encounter.deck.slice(0, 5);
      if (!top.length || over(s)) return true;
      ports.choose(
        s,
        "Calculated Risk · the enemy team chooses",
        `Choose one of the top ${top.length} encounter cards to deal to ${ports.heroName(s, s.firstPlayerId)} facedown.`,
        top.map((p) =>
          O(
            p.id,
            name(p),
            [P("deal", { id: p.id, playerId: s.firstPlayerId })],
            p.code,
          ),
        ),
      );
      enemyChooses(s);
      return true;
    }
    case "pvp:targeted": {
      // Targeted Strike: the enemy team chooses one of the top 5 encounter
      // cards and deals it to you facedown.
      if (!alive(s, e.playerId) || over(s)) return true;
      const top = s.encounter.deck.slice(0, 5);
      if (!top.length) {
        ports.log(s, "Targeted Strike: the encounter deck is empty.");
        return true;
      }
      ports.choose(
        s,
        "Targeted Strike · the enemy team chooses",
        `Choose one of the top ${top.length} encounter cards to deal to ${ports.heroName(s, e.playerId)} facedown.`,
        top.map((p) =>
          O(
            p.id,
            name(p),
            [P("deal", { id: p.id, playerId: e.playerId, actorId: e.actorId })],
            p.code,
          ),
        ),
      );
      enemyChooses(s);
      return true;
    }
    case "pvp:choosing": {
      // Choosing Sides: the enemy team deals one of the top 5 encounter
      // cards to each player facedown, in turn.
      const remaining = ((e.remaining as string[]) || []).filter((id) =>
        alive(s, id),
      );
      if (!remaining.length || over(s)) return true;
      const pool =
        (e.pool as string[] | undefined) ||
        s.encounter.deck.slice(0, 5).map((p) => p.id);
      const top = pool
        .map((id) => s.encounter.deck.find((p) => p.id === id))
        .filter((p): p is Piece => !!p);
      if (!top.length) return true;
      const [playerId, ...rest] = remaining;
      ports.choose(
        s,
        "Choosing Sides · the enemy team chooses",
        `Choose an encounter card to deal to ${ports.heroName(s, playerId)} facedown.`,
        top.map((p) =>
          O(
            p.id,
            name(p),
            [
              P("deal", { id: p.id, playerId, actorId: e.actorId }),
              P("choosing", {
                remaining: rest,
                pool: pool.filter((id) => id !== p.id),
                actorId: e.actorId,
              }),
            ],
            p.code,
          ),
        ),
      );
      enemyChooses(s);
      return true;
    }
    case "pvp:deal": {
      const i = s.encounter.deck.findIndex((p) => p.id === e.id);
      if (i < 0 || !alive(s, e.playerId)) return true;
      const [p] = s.encounter.deck.splice(i, 1);
      ports.dealCard(s, p, e.playerId);
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `The enemy team deals ${ports.heroName(s, e.playerId)} a facedown encounter card.`,
        "bad",
      );
      return true;
    }
    case "pvp:personal-give": {
      // Flip Choosing Sides: Now It's Personal goes to the first player.
      const i = s.sideSchemes.findIndex((p) => p.id === e.id);
      if (i < 0) return true;
      const [p] = s.sideSchemes.splice(i, 1);
      const personal = pvpSetOf(s)?.personal;
      if (!personal) return true;
      p.code = personal;
      p.counters = 0;
      p.ownerId = s.firstPlayerId;
      seatView(s, s.firstPlayerId).player.inPlay.push(p);
      ports.log(
        s,
        `Choosing Sides flips: ${ports.heroName(s, s.firstPlayerId)} takes Now It's Personal.`,
        "good",
      );
      return true;
    }
    case "pvp:personal": {
      // Remove Now It's Personal from the game; each player chooses 2 of
      // the set-aside cards, in turn.
      const owner = s.players.find((seat) =>
        seatView(s, seat.id).player.inPlay.some((q) => q.id === e.id),
      );
      if (!owner) return true;
      const view = seatView(s, owner.id).player;
      const i = view.inPlay.findIndex((q) => q.id === e.id);
      const [p] = view.inPlay.splice(i, 1);
      s.removed.push(p);
      ports.log(
        s,
        `Now It's Personal is removed from the game: each player chooses 2 of ${yourLeader(s)}'s set-aside cards.`,
        "good",
      );
      ports.queue(
        s,
        ...seatsInOrder(s).flatMap((playerId) => [
          P("personal-pick", { playerId, actorId: playerId }),
          P("personal-pick", { playerId, actorId: playerId }),
        ]),
      );
      return true;
    }
    case "pvp:personal-pick": {
      if (!alive(s, e.playerId) || !st.setAside.length) return true;
      ports.choose(
        s,
        "Now It's Personal",
        `Choose one of ${yourLeader(s)}'s set-aside player cards to add to your hand.`,
        st.setAside.map((p) =>
          O(
            p.id,
            name(p),
            [P("personal-take", { id: p.id, playerId: e.playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "pvp:personal-take": {
      const i = st.setAside.findIndex((p) => p.id === e.id);
      if (i < 0 || !alive(s, e.playerId)) return true;
      const [p] = st.setAside.splice(i, 1);
      p.ownerId = e.playerId;
      seatView(s, e.playerId).player.hand.push(p);
      ports.log(
        s,
        `${ports.heroName(s, e.playerId)} adds ${name(p)} to their hand.`,
        "good",
      );
      return true;
    }
    default:
      throw Error(`Unknown competitive effect: ${e.type}`);
  }
}
