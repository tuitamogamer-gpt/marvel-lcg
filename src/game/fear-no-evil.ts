import catalog from "../data/catalog-cards.json" with { type: "json" };
import { isTextBlank } from "./card-text.js";
import { printedKeyword } from "./keywords.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import { onSeatActivated, playerOrder, seatView } from "./team.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

/** Fear No Evil, part one. A mission main scheme replaces the villain's own
 * scenario: The Getaway or Art Museum Heist, played against a chosen
 * Underling villain (Bullseye, Electro or Hammerhead). The Cops, Drive and
 * The Owl modular sets can join any scenario. */

// ------------------------------------------------------------------ codes

export const GETAWAY_ID = "fne_the_getaway";
export const HEIST_ID = "fne_art_museum_heist";
/** The mission scenarios, each played against a chosen Underling. */
export const FNE_MISSION_IDS = [
  GETAWAY_ID,
  HEIST_ID,
  "fne_stop_the_presses",
  "fne_the_raft_breakout",
  "fne_protection_racket",
];

export const UNDERLINGS = {
  bullseye: {
    name: "Bullseye",
    set: "fne_bullseye",
    codes: ["60065", "60066", "60067"],
  },
  electro: {
    name: "Electro",
    set: "fne_electro",
    codes: ["60076", "60077", "60078"],
  },
  hammerhead: {
    name: "Hammerhead",
    set: "fne_hammerhead",
    codes: ["60086", "60087", "60088"],
  },
  purple_man: {
    name: "Purple Man",
    set: "fne_purple_man",
    codes: ["60097", "60098", "60099"],
  },
  // Typhoid Mary (A) in Standard and (B) in Expert, each with Bloody Mary on
  // its back; she never advances.
  typhoid_mary: {
    name: "Typhoid Mary",
    set: "fne_typhoid_mary",
    codes: ["60110a", "60111a", "60111a"],
  },
} as const;
export type Underling = keyof typeof UNDERLINGS;
export const UNDERLING_IDS = Object.keys(UNDERLINGS) as Underling[];

// The Getaway
export const GETAWAY = "60128b";
export const OUT_FRONT = "60129a";
export const ALONGSIDE = "60129b";
const ESCORT = "60130";
const TANKER = "60131";
const BURNING = "60132";
const PEDESTRIANS = "60133";
// Art Museum Heist
export const HEIST = "60121b";
const IMPOSSIBLE = "60122";
const POTTERY = "60123";
const REPLICA = "60124";
const LANDSCAPE = "60125";
export const ARTS = [IMPOSSIBLE, POTTERY, REPLICA, LANDSCAPE];
const ART_THIEF = "60126";
const TUG = "60127";
// Bullseye
export const SPINE = "60068a";
export const DAMAGED_SPINE = "60068b";
const STAKES = "60069";
const SAI = "60070";
const PURSUIT = "60071";
const LADY = "60072";
const BLOODLUST = "60073";
const WEAPON = "60074";
const DESIRE = "60075";
// Electro
export const CHARGE = "60079";
const DRAINED = "60080";
const WHIPLASH = "60081";
const CHARGING = "60082";
const CHAIN = "60083";
const OVERLOAD = "60084";
const SHOCKING = "60085";
// Hammerhead
const GATLING = "60089";
const HARDHEADED = "60090";
const CHAMELEON = "60091";
const ENFORCERS = "60092";
const UNDERBOSS = "60093";
const CONSOLIDATE = "60094";
const STRUGGLE = "60095";
const HEAD_FIRST = "60096";
// Cops
const COP = "60182";
const CROOKED = "60183";
export const WANTED = "60184";
const CORDON = "60185";
// Drive
const SPORTS_CAR = "60186";
const MOTORCYCLE = "60187";
const VAN = "60188";
const TRAFFIC = "60189";
const CARJACKING = "60190";
// The Owl
const SERUM = "60191";
const FISH = "60192";
const OWL = "60193";
const SWOOP = "60194";
// Purple Man
export const PURPLE_MAN = ["60097", "60098", "60099"];
export const CONVERTED = "60100";
const FIREFIGHTER = "60101";
const JUDGE = "60102";
const SECURITY = "60103";
const SKATER = "60104";
export const FIGHT = "60105";
export const PROTECT = "60106";
export const SERVE = "60107";
const COMMANDS = [FIGHT, PROTECT, SERVE];
const SUGGESTION = "60108";
const SWAY = "60109";
// Typhoid Mary
const TYPHOID_A = "60110a";
const BLOODY_A = "60110b";
const TYPHOID_B = "60111a";
const BLOODY_B = "60111b";
const TYPHOID_SIDES = [TYPHOID_A, TYPHOID_B];
const BLOODY_SIDES = [BLOODY_A, BLOODY_B];
const FLIP_OF: Record<string, string> = {
  [TYPHOID_A]: BLOODY_A,
  [BLOODY_A]: TYPHOID_A,
  [TYPHOID_B]: BLOODY_B,
  [BLOODY_B]: TYPHOID_B,
};
export const PSYCHE = "60112";
export const TRUST = "60113a";
export const MARY_WALKER = "60113b";
const TELEKINESIS = "60114";
const SLASH = "60115";
const NOVA = "60116";
const ARMOR = "60117";
const BLADES = "60118";
const BULWARK = "60119";
const LOOKOUT = "60120";
// Stop the Presses!
export const PRESSES_ID = "fne_stop_the_presses";
export const PRESSES = "60151b";
export const BUGLE = "60152";
const URICH = "60153";
const BETTY = "60154";
const JJJ = "60155";
const ROBBIE = "60156";
export const BUGLE_SUPPORTS = [URICH, BETTY, JJJ, ROBBIE];
const INTERVIEW = "60157";
const NEWS = "60158";
// Tombstone
const COLD = "60195";
const MARBLE = "60196";
const BEETLE = "60197";
const TOMBSTONE = "60198";
const HIT_LIST = "60199";
// Tracksuit Mafia
const IVAN = "60200";
const CLOWN = "60201";
const MAFIOSO = "60202";
const BRO = "60203";
const TRACKSUIT = "60204";
/** Part two's faces. */
const PART_TWO_CODES = [
  ...PURPLE_MAN,
  CONVERTED,
  FIREFIGHTER,
  JUDGE,
  SECURITY,
  SKATER,
  FIGHT,
  PROTECT,
  SERVE,
  SUGGESTION,
  SWAY,
  TYPHOID_A,
  BLOODY_A,
  TYPHOID_B,
  BLOODY_B,
  PSYCHE,
  TRUST,
  MARY_WALKER,
  TELEKINESIS,
  SLASH,
  NOVA,
  ARMOR,
  BLADES,
  BULWARK,
  LOOKOUT,
  "60151a",
  PRESSES,
  BUGLE,
  URICH,
  BETTY,
  JJJ,
  ROBBIE,
  INTERVIEW,
  NEWS,
  COLD,
  MARBLE,
  BEETLE,
  TOMBSTONE,
  HIT_LIST,
  IVAN,
  CLOWN,
  MAFIOSO,
  BRO,
  TRACKSUIT,
];
/** Part two's encounter cards that can be revealed. */
const PART_TWO_SCRIPT_CODES = [
  CONVERTED,
  FIREFIGHTER,
  JUDGE,
  SECURITY,
  SKATER,
  FIGHT,
  PROTECT,
  SERVE,
  SUGGESTION,
  SWAY,
  TELEKINESIS,
  SLASH,
  NOVA,
  ARMOR,
  BLADES,
  BULWARK,
  LOOKOUT,
  INTERVIEW,
  NEWS,
  COLD,
  MARBLE,
  BEETLE,
  TOMBSTONE,
  HIT_LIST,
  IVAN,
  CLOWN,
  MAFIOSO,
  BRO,
  TRACKSUIT,
];

// The Raft Breakout
export const RAFT_ID = "fne_the_raft_breakout";
export const RAFT = "60142b";
export const MASTER_KEY = "60143";
const P_ABSORBING = "60144";
const P_ZEMO = "60145";
const P_DRANG = "60146";
const P_MYSTERIO = "60147";
const P_PROXIMA = "60148";
const P_RHINO = "60149";
export const IMPRISONED = "60150";
// Disasters
export const DISASTERS = ["60177", "60178", "60179"];
const BRIDGE = "60180";
const PERIL = "60181";
/** Part three's faces. */
const PART_THREE_CODES = [
  "60142a",
  RAFT,
  MASTER_KEY,
  P_ABSORBING,
  P_ZEMO,
  P_DRANG,
  P_MYSTERIO,
  P_PROXIMA,
  P_RHINO,
  IMPRISONED,
  ...DISASTERS,
  BRIDGE,
  PERIL,
];
const PART_THREE_SCRIPT_CODES = [
  P_ABSORBING,
  P_ZEMO,
  P_DRANG,
  P_MYSTERIO,
  P_PROXIMA,
  P_RHINO,
  IMPRISONED,
  ...DISASTERS,
  BRIDGE,
  PERIL,
];

// Protection Racket
export const RACKET_ID = "fne_protection_racket";
export const RACKET_SCHEMES = [
  "60134b",
  "60135b",
  "60136b",
  "60137b",
  "60138b",
];
const BODEGA = "60134b";
const CHINA_SHOP = "60135b";
const HUNG_OUT = "60136b";
const PAWN_SHOP = "60137b";
const PIZZA = "60138b";
export const PROPRIETOR = "60139";
const MAN_BULL = "60140";
const VENUE = "60141";
/** Part four's faces. */
const PART_FOUR_CODES = [
  "60134a",
  "60134b",
  "60135a",
  "60135b",
  "60136a",
  "60136b",
  "60137a",
  "60137b",
  "60138a",
  "60138b",
  PROPRIETOR,
  MAN_BULL,
  VENUE,
];
const PART_FOUR_SCRIPT_CODES = [PROPRIETOR, MAN_BULL, VENUE];

// Kingpin
export const KINGPIN_ID = "fne_kingpin";
/** Kingpin (A1) and (A2) in standard mode, (B1) and (B2) in expert mode:
 * the two sides of one card each. */
const KINGPIN_A1 = "60159a";
const KINGPIN_A2 = "60159b";
const KINGPIN_B1 = "60160a";
const KINGPIN_B2 = "60160b";
const GAMBIT = "60161b";
const ENDGAME = "60162b";
const SUPPORT_LOW = "60163a";
const SUPPORT_HIGH = "60163b";
const BEAR_HUG = "60164";
const WESLEY = "60165";
const CANE = "60166";
const MUSCLE = "60167";
const VANESSA = "60168";
export const BLACK_CAT = "60169";
const DIAMONDBACK = "60170";
const SPOT = "60171";
const STILT = "60172";
const INFLUENCE = "60173";
const ORGANIZED = "60174";
const TRICKS = "60175";
const HATE = "60176";
/** The pseudo card that carries The King's Gambit's Hero Action. */
const GAMBIT_ACTION_ID = "fne-kingpin-gambit";
/** Part five's faces. */
const PART_FIVE_CODES = [
  KINGPIN_A1,
  KINGPIN_A2,
  KINGPIN_B1,
  KINGPIN_B2,
  "60161a",
  GAMBIT,
  "60162a",
  ENDGAME,
  SUPPORT_LOW,
  SUPPORT_HIGH,
  BEAR_HUG,
  WESLEY,
  CANE,
  MUSCLE,
  VANESSA,
  BLACK_CAT,
  DIAMONDBACK,
  SPOT,
  STILT,
  INFLUENCE,
  ORGANIZED,
  TRICKS,
  HATE,
];
const PART_FIVE_ATTACHMENTS = [BEAR_HUG, WESLEY, CANE, MUSCLE, VANESSA];
const PART_FIVE_SCRIPT_CODES = [
  ...PART_FIVE_ATTACHMENTS,
  BLACK_CAT,
  DIAMONDBACK,
  SPOT,
  STILT,
  INFLUENCE,
  ORGANIZED,
  TRICKS,
  HATE,
];

/** Every face registered by this import. */
export const FEAR_NO_EVIL_CODES = [
  "60065",
  "60066",
  "60067",
  SPINE,
  DAMAGED_SPINE,
  STAKES,
  SAI,
  PURSUIT,
  LADY,
  BLOODLUST,
  WEAPON,
  DESIRE,
  "60076",
  "60077",
  "60078",
  CHARGE,
  DRAINED,
  WHIPLASH,
  CHARGING,
  CHAIN,
  OVERLOAD,
  SHOCKING,
  "60086",
  "60087",
  "60088",
  GATLING,
  HARDHEADED,
  CHAMELEON,
  ENFORCERS,
  UNDERBOSS,
  CONSOLIDATE,
  STRUGGLE,
  HEAD_FIRST,
  "60121a",
  HEIST,
  IMPOSSIBLE,
  POTTERY,
  REPLICA,
  LANDSCAPE,
  ART_THIEF,
  TUG,
  "60128a",
  GETAWAY,
  OUT_FRONT,
  ALONGSIDE,
  ESCORT,
  TANKER,
  BURNING,
  PEDESTRIANS,
  COP,
  CROOKED,
  WANTED,
  CORDON,
  SPORTS_CAR,
  MOTORCYCLE,
  VAN,
  TRAFFIC,
  CARJACKING,
  SERUM,
  FISH,
  OWL,
  SWOOP,
  ...PART_TWO_CODES,
  ...PART_THREE_CODES,
  ...PART_FOUR_CODES,
  ...PART_FIVE_CODES,
] as const;

/** The encounter cards scripted here: everything that can be revealed. */
export const FNE_SCRIPT_CODES: readonly string[] = [
  SPINE,
  STAKES,
  SAI,
  PURSUIT,
  LADY,
  BLOODLUST,
  WEAPON,
  DESIRE,
  CHARGE,
  DRAINED,
  WHIPLASH,
  CHARGING,
  CHAIN,
  OVERLOAD,
  SHOCKING,
  GATLING,
  HARDHEADED,
  CHAMELEON,
  ENFORCERS,
  UNDERBOSS,
  CONSOLIDATE,
  STRUGGLE,
  HEAD_FIRST,
  ...ARTS,
  ART_THIEF,
  TUG,
  ESCORT,
  TANKER,
  BURNING,
  PEDESTRIANS,
  COP,
  CROOKED,
  WANTED,
  CORDON,
  SPORTS_CAR,
  MOTORCYCLE,
  VAN,
  TRAFFIC,
  CARJACKING,
  SERUM,
  FISH,
  OWL,
  SWOOP,
  ...PART_TWO_SCRIPT_CODES,
  ...PART_THREE_SCRIPT_CODES,
  ...PART_FOUR_SCRIPT_CODES,
  ...PART_FIVE_SCRIPT_CODES,
];
/** The attachments among them, which enter play through their own entry. */
export const FNE_ATTACHMENT_CODES: readonly string[] = [
  SPINE,
  STAKES,
  SAI,
  PURSUIT,
  CHARGE,
  DRAINED,
  GATLING,
  HARDHEADED,
  ...ARTS,
  SPORTS_CAR,
  MOTORCYCLE,
  VAN,
  SERUM,
  CONVERTED,
  TELEKINESIS,
  ARMOR,
  COLD,
  MARBLE,
  ...PART_FIVE_ATTACHMENTS,
];
/** The attachments with a Hero Action, offered on the card. */
export const FNE_ACTION_CODES: readonly string[] = [
  "60122",
  "60123",
  "60124",
  "60125",
  "60079",
  "60090",
  "60191",
  "60114",
  WESLEY,
  VANESSA,
];
/** The modular sets, usable in any scenario. */
export const FNE_MODULAR_SETS = [
  "fne_cops",
  "fne_drive",
  "fne_the_owl",
  "fne_tombstone",
  "fne_tracksuit_mafia",
  "fne_disasters",
] as const;
/** The environments whose actions their cards offer. */
export const FNE_ENVIRONMENT_ACTION_CODES: readonly string[] = [
  "60152",
  ...DISASTERS,
];
/** Wanted and Purple Man's commands stay in their player's play area. */
export const FNE_IN_PLAY_OBLIGATIONS = [
  WANTED,
  "60105",
  "60106",
  "60107",
  IMPRISONED,
] as const;
/** Uses (3 command counters): Purple Man's commands enter play with them. */
export function fneObligationEntered(p: Piece) {
  if (["60105", "60106", "60107"].includes(p.code)) p.counters = 3;
}
const VEHICLES = [SPORTS_CAR, MOTORCYCLE, VAN];
const VEHICLE_LIMIT: Record<string, number> = {
  [SPORTS_CAR]: 4,
  [MOTORCYCLE]: 3,
  [VAN]: 6,
};
/** The Art attachments' Forced Response after attaching to a character. */
const ART_STATUS: Record<string, "confused" | "tough" | "stunned"> = {
  [IMPOSSIBLE]: "confused",
  [REPLICA]: "tough",
  [LANDSCAPE]: "stunned",
};
/** The resource each Art's Hero Action spends. */
const ART_RESOURCE: Record<string, Resource> = {
  [IMPOSSIBLE]: "mental",
  [POTTERY]: "wild",
  [REPLICA]: "physical",
  [LANDSCAPE]: "energy",
};

export interface FearNoEvilState {
  /** The mission scenario: The Getaway or Art Museum Heist. */
  mission: string;
  /** The chosen Underling villain and its three stages; Kingpin's scenario
   * has none. */
  underling?: Underling;
  codes: string[];
  /** Speed counters on The Getaway. */
  speed: number;
  /** Adamantium-Laced Spine, set aside by Bullseye (I). */
  setAside: Piece[];
  /** Deranged Bloodlust's boost: reveal it after this activation. */
  bloodlust?: string;
  /** "Head First!": the attack it starts gains overkill. */
  headFirst?: boolean;
  /** Typhoid Mary: the damage and threat tokens on Disturbed Psyche. */
  psyche?: { damage: number; threat: number };
  /** Stop the Presses!: the Daily Bugle supports put into play. */
  bugle?: string[];
  /** Purple Man: boost cards dealt to their player after the activation. */
  after?: { id: string; kind: "deal"; playerId: string }[];
  /** Tracksuit Mafia: the minions tucked under each copy. */
  tucked?: Record<string, Piece[]>;
  /** The Raft Breakout: its Prisoners were revealed at setup. */
  raftSetup?: boolean;
  /** Protection Racket: each player's main scheme; the focused one is the
   * native s.scheme. */
  racket?: {
    focus: string;
    schemes: Record<string, { code: string; threat: number; index: number }>;
    names?: Record<string, string>;
    setAside: string[];
    chosen?: boolean;
    /** Battle in the Bodega's once-per-phase limit in standard mode. */
    bodega?: Record<string, string>;
    /** Pawn Shop Showdown: the round its discount was used. */
    pawn?: Record<string, number>;
    /** Shop Proprietor and its controller. */
    proprietors?: Record<string, string>;
  };
  /** Kingpin: the card carrying The King's Gambit's Hero Action, each
   * player's nemesis set, and the setup and Bear Hug bookkeeping. */
  kingpin?: {
    main: Piece;
    sets: Record<string, string>;
    setup?: boolean;
    flipped?: boolean;
    hug?: string;
  };
}

export interface FearNoEvilPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  reveal(s: GameState, p: Piece, playerId: string): void;
  indirect(
    s: GameState,
    playerId: string,
    amount: number,
    sourceId: string,
    title: string,
  ): void;
  /** Discard the top cards of a player's deck; returns them. */
  mill(s: GameState, playerId: string, n: number): Piece[];
  shuffle<T>(s: GameState, items: T[]): T[];
  makePiece(s: GameState, code: string): Piece;
  heroName(s: GameState, playerId: string): string;
  canAddStatus(
    s: GameState,
    target: string,
    status: "stunned" | "confused" | "tough",
  ): boolean;
  /** Remove a card in play from the game. */
  removeFromGame(s: GameState, id: string): void;
  /** Discard a card from a player's hand. */
  discardHandCard(s: GameState, playerId: string, id: string): void;
  /** Defeat a minion in play. */
  defeatMinion(s: GameState, id: string): void;
  /** An enemy's current ATK or SCH, and its remaining hit points. */
  enemyStat(s: GameState, id: string, stat: "attack" | "scheme"): number;
  remainingHealth(s: GameState, id: string): number;
  /** An identity's remaining hit points. */
  identityHealth(s: GameState, playerId: string): number;
  /** An enemy attacks a character directly (the identity or an ally). */
  attackCharacter(
    s: GameState,
    enemyId: string,
    playerId: string,
    targetId: string,
  ): void;
  /** An ally's current ATK. */
  allyAttack(s: GameState, id: string): number;
  /** End the active player's turn, discarding these cards first. */
  endTurn(s: GameState, discard: string[]): void;
  /** Cancel a revealed boost card's icons and Boost ability. */
  cancelBoost(s: GameState, id: string): void;
  /** Deal an actual encounter card to a player facedown. */
  dealFacedown(s: GameState, p: Piece, playerId: string): void;
  putEnvironment(s: GameState, p: Piece): void;
  endGame(s: GameState, won: boolean, reason: string): void;
  /** A hero's or ally's current THW. */
  characterThwart(s: GameState, id: string): number;
  /** A hero or ally has this trait. */
  characterTrait(s: GameState, id: string, trait: string): boolean;
  /** Set a player's nemesis set aside as physical cards; its set code. */
  setAsideNemesis(s: GameState, playerId: string): string | undefined;
}

const definitions = new Map(
  (catalog as unknown as Card[]).map((c) => [c.code, c]),
);
const def = (p: Piece | string) =>
  definitions.get(typeof p === "string" ? p : p.code);
const name = (p: Piece | string) =>
  def(p)?.name || (typeof p === "string" ? p : p.code);
/** Permanent: the card cannot leave play. */
const permanent = (p: Piece) => {
  const c = def(p) as (Card & { permanent?: boolean }) | undefined;
  return (
    !!c &&
    (c.permanent === true ||
      /(?:^|[.\n])\s*Permanent\b/.test((c.text || "").replace(/<[^>]*>/g, "")))
  );
};
const F = (type: string, args: Record<string, unknown> = {}): Effect => ({
  type: `fne:${type}`,
  ...args,
});
const alive = (s: GameState, playerId: string) =>
  s.players.some((p) => p.id === playerId && !p.eliminated);
const active = (s: GameState, p: Piece | { id: string; code: string }) =>
  !isTextBlank(s, p as Piece);
const over = (s: GameState) => ["won", "lost"].includes(s.phase);
const expert = (s: GameState) => s.difficulty === "expert";
const activation = (s: GameState) => s.scheming || s.attack;
const boostPlayer = (s: GameState) =>
  s.attack?.originalPlayerId || s.attack?.targetPlayerId || s.activePlayerId;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const identityOf = (playerId: string) => `hero:${playerId}`;
const typeOf = (p: Piece | string) => def(p)?.type_code;
const printedTraits = (p: Piece | string) =>
  (def(p)?.traits || "")
    .split(".")
    .map((t) => t.trim())
    .filter(Boolean);
const RESOURCE_TYPES: Resource[] = ["energy", "mental", "physical"];
const option = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, ...(image ? { image } : {}) });

export const fearNoEvil = (s: GameState) => !!s.fearNoEvil;
export const fneMission = (villainId: string) =>
  FNE_MISSION_IDS.includes(villainId);
/** The Underling in play is this one, with its text active. */
const underlingIs = (s: GameState, u: Underling) =>
  s.fearNoEvil?.underling === u &&
  !!s.villain &&
  (UNDERLINGS[u].codes as readonly string[]).includes(s.villain.code) &&
  active(s, s.villain);
const villainAttachment = (s: GameState, code: string) =>
  s.villain
    ? s.attachments.find(
        (a) => a.code === code && a.attachedTo === s.villain.id,
      )
    : undefined;
const attached = (s: GameState, target: string, codes: readonly string[]) =>
  s.attachments.filter(
    (a) => codes.includes(a.code) && a.attachedTo === target && active(s, a),
  );
/** Electric Charge on Electro. */
const chargeCard = (s: GameState) =>
  s.attachments.find((a) => a.code === CHARGE);
const allies = (s: GameState, playerId: string) =>
  alive(s, playerId)
    ? seatView(s, playerId).player.inPlay.filter((q) => typeOf(q) === "ally")
    : [];
const allAllies = (s: GameState) =>
  playerOrder(s).flatMap((seat) =>
    allies(s, seat.id).map((p) => ({ p, playerId: seat.id })),
  );
/** The identity and allies a player controls, as damage/status targets. */
const characters = (s: GameState, playerId: string) => [
  identityOf(playerId),
  ...allies(s, playerId).map((p) => p.id),
];
const characterName = (s: GameState, target: string, ports: FearNoEvilPorts) =>
  target.startsWith("hero:")
    ? ports.heroName(s, target.slice(5))
    : name(findCharacter(s, target) || target);
const findCharacter = (s: GameState, id: string) => {
  for (const seat of playerOrder(s)) {
    const p = seatView(s, seat.id).player.inPlay.find((q) => q.id === id);
    if (p) return p;
  }
  return undefined;
};
const allyOwner = (s: GameState, id: string) =>
  playerOrder(s).find((seat) =>
    seatView(s, seat.id).player.inPlay.some((q) => q.id === id),
  )?.id;
const speed = (s: GameState) => s.fearNoEvil?.speed || 0;
const enemyIds = (s: GameState) => [
  ...(s.villain ? [s.villain.id] : []),
  ...s.minions.map((m) => m.id),
];
const enemyName = (s: GameState, id: string) =>
  id === s.villain?.id
    ? name(s.villain.code)
    : name(s.minions.find((m) => m.id === id) || id);
const artOn = (s: GameState, target: string) =>
  s.attachments.filter((a) => ARTS.includes(a.code) && a.attachedTo === target);
const identitiesWithArt = (s: GameState) =>
  playerOrder(s)
    .map((seat) => seat.id)
    .filter((id) => alive(s, id) && artOn(s, identityOf(id)).length > 0);
const energyCards = (s: GameState, playerId: string) =>
  alive(s, playerId)
    ? seatView(s, playerId).player.hand.filter(
        (q) => (def(q)?.resource_energy || 0) > 0,
      )
    : [];
const hasVehicle = (s: GameState, target: string) =>
  attached(s, target, VEHICLES).length > 0;
const isHero = (s: GameState, playerId: string) =>
  alive(s, playerId) && seatView(s, playerId).player.form === "hero";

// ------------------------------------------------------------------ setup

/** The Underling a mission is played against: the chosen one, otherwise
 * one picked from the game's seed. */
export function fneUnderlingFor(
  villainId: string,
  chosen: string | undefined,
  seed: number,
): Underling | undefined {
  if (!fneMission(villainId)) return undefined;
  if (chosen && (UNDERLING_IDS as string[]).includes(chosen))
    return chosen as Underling;
  return UNDERLING_IDS[(seed >>> 0) % UNDERLING_IDS.length];
}
/** Cards kept out of the encounter deck: the flip sides and Out Front,
 * which attaches at setup. */
export function fneSetupCard(code: string) {
  return [
    DAMAGED_SPINE,
    OUT_FRONT,
    ALONGSIDE,
    TRUST,
    MARY_WALKER,
    ...BUGLE_SUPPORTS,
    MASTER_KEY,
  ].includes(code);
}
/** Put the chosen Underling in play as the villain: (I) in Standard, (II)
 * in Expert. */
export function fneInitVillain(s: GameState, underling: Underling) {
  const codes = [...UNDERLINGS[underling].codes];
  const code = codes[s.villain.stage - 1];
  s.fearNoEvil = {
    mission: s.villainId,
    underling,
    codes,
    speed: 0,
    setAside: [],
  };
  s.villain.code = code;
  s.villain.maxHp = (def(code)?.health || 14) * s.playerCount;
  s.villain.hp = s.villain.maxHp;
  s.villain.tough = printedKeyword(def(code)!, "Toughness") > 0;
}
/** The Underling's stage cards, in place of the scenario's. */
export function fneVillainCodes(s: GameState, fallback: readonly string[]) {
  return s.fearNoEvil?.codes || fallback;
}
/** The mission's Setup: The Getaway's speed counters and Out Front; Art
 * Museum Heist's random Art on the villain. */
export function fearNoEvilSetup(s: GameState, ports: FearNoEvilPorts) {
  const st = s.fearNoEvil;
  if (!st) return;
  // The mission's stage 1B starts with its printed threat per player.
  const main = def(s.scheme.code);
  s.scheme.threat =
    (main?.base_threat || 0) * (main?.base_threat_fixed ? 1 : s.playerCount);
  if (st.mission === GETAWAY_ID) {
    st.speed = expert(s) ? 2 : 1;
    const out = ports.makePiece(s, OUT_FRONT);
    out.attachedTo = s.villain.id;
    s.attachments.push(out);
    ports.log(
      s,
      `The Getaway: ${plural(st.speed, "speed counter")}. Out Front attaches to ${name(s.villain.code)}.`,
    );
  } else if (st.mission === HEIST_ID) {
    const arts = s.encounter.deck.filter((p) => ARTS.includes(p.code));
    const pick = ports.shuffle(s, arts)[0];
    if (pick) attachArt(s, pick, s.villain.id, ports);
  }
  partTwoSetup(s, ports);
  partThreeSetup(s, ports);
  partFiveSetup(s, ports);
  partFourSetup(s, ports);
}

// ------------------------------------------------------------- villain

/** The Underling stages' When Revealed abilities. */
export function fneVillainRevealed(s: GameState): Effect[] {
  return [
    ...underlingRevealed(s),
    ...raftPrisoners(s),
    ...racketChoices(s),
    ...kingpinSetupReveals(s),
  ];
}
function underlingRevealed(s: GameState): Effect[] {
  if (!s.fearNoEvil || !s.villain || isTextBlank(s, s.villain)) return [];
  switch (s.villain.code) {
    case "60065":
      return [F("spine-aside")];
    case "60066":
      return [F("spine-attach")];
    case "60067":
      return [F("find-reveal", { code: BLOODLUST })];
    case "60076":
    case "60077":
      return [F("charge-find", { n: 2 * s.playerCount })];
    case "60078":
      return [F("charge", { n: 3 * s.playerCount })];
    case "60111b":
      return [F("bloody-revealed")];
    default:
      return [];
  }
}

// ------------------------------------------------------------ interface

export function fneUnderlingName(s: GameState) {
  return s.fearNoEvil?.underling ? UNDERLINGS[s.fearNoEvil.underling].name : "";
}
/** The objective: the Underling's stage and the mission's counters. */
export function fneObjective(s: GameState) {
  const st = s.fearNoEvil;
  if (!st) return "";
  if (st.mission === KINGPIN_ID || !st.underling) return kingpinObjective(s);
  const last = expert(s) ? 3 : 2;
  const parts = [
    st.underling === "typhoid_mary"
      ? `Settle Mary's mind · ${psycheTokens(s)} of 3 tokens on Disturbed Psyche`
      : `Defeat ${UNDERLINGS[st.underling].name} · stage ${s.villain.stage} of ${last}`,
  ];
  if (st.mission === GETAWAY_ID) parts.push(plural(st.speed, "speed counter"));
  if (st.mission === HEIST_ID)
    parts.push(
      `${plural(artOn(s, s.villain.id).length, "Art")} on the villain`,
    );
  return parts.join(" · ");
}
/** The main scheme's note. */
export function fneMainNote(s: GameState) {
  const st = s.fearNoEvil;
  if (!st) return "";
  if (s.scheme.code === GETAWAY)
    return `${plural(st.speed, "speed counter")} · round end: +1, Alongside flips back`;
  if (s.scheme.code === HEIST)
    return `Acceleration X = 1 + ${artOn(s, s.villain.id).length} Art on the villain`;
  if (s.scheme.code === PRESSES)
    return `Undefended attacks: ${expert(s) ? 3 : 2} threat here or 1 stamina`;
  if (s.scheme.code === RAFT)
    return "Each defeated minion removes 1 threat here (Elite: 2)";
  if (s.scheme.code === BODEGA)
    return `Your character attacked: 1 damage to the attacker, 1 threat here${expert(s) ? "" : " (once per phase)"}`;
  if (s.scheme.code === CHINA_SHOP)
    return `Excess damage to your allies${expert(s) ? " or minions" : ""} becomes threat here`;
  if (s.scheme.code === HUNG_OUT)
    return "A character entering your play area: 1 damage to it, 1 threat here";
  if (s.scheme.code === PAWN_SHOP)
    return "First upgrade each round costs 1 less; attachments and upgrades here add 1 threat";
  if (s.scheme.code === PIZZA)
    return "Your character defeats a character or side scheme: it heals 1, 1 threat here";
  if (s.scheme.code === GAMBIT || s.scheme.code === ENDGAME)
    return kingpinMainNote(s);
  return "";
}
/** A caption for the counters and damage on this import's attachments. */
export function fneAttachmentCaption(s: GameState, p: Piece) {
  if (p.code === SPINE || p.code === DAMAGED_SPINE)
    return `${p.damage || 0} damage${p.code === SPINE ? " · flips at 6" : ""}`;
  if (p.code === CHARGE) return plural(p.counters || 0, "charge counter");
  if (p.code === DRAINED) return plural(p.counters || 0, "drain counter");
  if (VEHICLES.includes(p.code))
    return `${p.damage || 0} of ${VEHICLE_LIMIT[p.code]} damage`;
  if (p.code === OUT_FRONT) return "Damage removes main scheme threat";
  if (p.code === MARY_WALKER) return "The villain cannot activate";
  if (p.code === MASTER_KEY)
    return "After the villain schemes, its minion boost cards are dealt to you";
  if (p.code === ARMOR)
    return `${p.damage || 0} of ${expert(s) ? 8 : 5} damage`;
  return kingpinAttachmentCaption(s, p);
}
/** A caption for this import's environments. */
export function fneEnvironmentCaption(s: GameState, p: Piece) {
  if (p.code === PSYCHE) {
    const st = s.fearNoEvil?.psyche || { damage: 0, threat: 0 };
    return `${psycheTokens(s)} of 3 tokens (${plural(st.damage, "damage token")}, ${plural(st.threat, "threat token")}) · 3 win the game · flips the villain as each villain phase ends`;
  }
  if (p.code === BUGLE)
    return "Alter-Ego Action: exhaust a Daily Bugle support you control to place 1 stamina counter on it";
  if (DISASTERS.includes(p.code))
    return `${plural(p.counters || 0, "civilian counter")} · crisis: no threat comes off the main scheme`;
  return kingpinEnvironmentCaption(s, p);
}
/** A caption for this import's side schemes. */
export function fneSideSchemeCaption(s: GameState, p: Piece) {
  if (p.code === TRUST)
    return "Permanent · cleared: 1 threat token on Disturbed Psyche, then Mary Walker";
  if (p.code === INTERVIEW) return "Daily Bugle supports cannot ready";
  if (p.code === BRIDGE) return "Threat removed from it puts 1 threat back";
  if (p.code === TRACKSUIT) {
    const n = s.fearNoEvil?.tucked?.[p.id]?.length || 0;
    return `${plural(n, "minion")} tucked here · a revealed Tracksuit minion reveals one`;
  }
  return kingpinSideSchemeCaption(s, p);
}
/** A caption for this import's cards in a player's play area. */
export function fneInPlayCaption(s: GameState, p: Piece) {
  if (BUGLE_SUPPORTS.includes(p.code))
    return `${plural(p.counters || 0, "stamina counter")}${interviewInPlay(s) ? " · cannot ready" : ""}`;
  if (COMMANDS.includes(p.code))
    return `${plural(p.counters || 0, "command counter")} · Forced Action before your turn ends`;
  if (p.code === IMPRISONED)
    return "You cannot thwart, attack or change to alter-ego form";
  if (p.code === PROPRIETOR)
    return "Leaves play: 4 threat on the main scheme in your play area";
  return kingpinInPlayCaption(s, p);
}
/** The counters on this import's cards in a player's play area. */
export function fneCounterLabel(code: string) {
  if (BUGLE_SUPPORTS.includes(code)) return "STAMINA";
  if (COMMANDS.includes(code)) return "COMMANDS";
  return "";
}
/** A caption for this import's minions. */
export function fneMinionCaption(s: GameState, p: Piece) {
  if (p.code === IVAN && (p.accelerationTokens || 0) > 0)
    return `${plural(Number(p.accelerationTokens), "acceleration token")} · +1 threat each per villain phase`;
  if (p.fneConverted) return "Converted ally · an Influenced minion";
  if (p.fneDeceived) return "Deceived ally · threat on it";
  if (p.code === P_ABSORBING && p.storedCards?.length)
    return `${plural(p.storedCards.length, "card")} tucked · +${resourceTypes(p.storedCards)} ATK when he attacks`;
  if (p.code === P_DRANG && (p.counters || 0) > 0)
    return plural(p.counters, "barrage counter");
  return kingpinMinionCaption(s, p);
}

// ---------------------------------------------------------------- rules

/** Art Museum Heist's acceleration: X is 1 more than the Art attachments on
 * the villain, per player. */
export function fneEscalation(s: GameState): number | undefined {
  if (!s.fearNoEvil || s.scheme.code !== HEIST) return undefined;
  return (1 + artOn(s, s.villain.id).length) * s.playerCount;
}
/** Granted keywords. */
export function fneKeyword(
  s: GameState,
  p: { id: string; code: string },
  keyword: string,
): number {
  const granted =
    partTwoKeyword(s, p, keyword) || partFiveKeyword(s, p, keyword);
  if (granted) return granted;
  const minion = s.minions.find((m) => m.id === p.id);
  if (minion) {
    // Police Cordon: each Police minion gains guard and patrol.
    if (
      (keyword === "Guard" || keyword === "Patrol") &&
      printedTraits(minion).includes("Police") &&
      s.sideSchemes.some((q) => q.code === CORDON && active(s, q))
    )
      return 1;
    if (!active(s, minion)) return stalwartFromArt(s, p.id, keyword);
    if (
      minion.code === FISH &&
      (keyword === "Piercing" || keyword === "Ranged")
    )
      return 1;
    if (minion.code === OWL && keyword === "Piercing") return 1;
    // Escort Vehicle by the speed counters on the main scheme.
    if (minion.code === ESCORT) {
      if (keyword === "Toughness" && speed(s) >= 3) return 1;
      if (keyword === "Quickstrike" && speed(s) >= 6) return 1;
    }
    return stalwartFromArt(s, p.id, keyword);
  }
  if (!s.villain || p.id !== s.villain.id) return 0;
  if (keyword === "Stalwart" && attached(s, p.id, [POTTERY, HARDHEADED]).length)
    return 1;
  if (keyword === "Ranged") {
    // Out Front: the attached villain's attacks gain ranged.
    if (attached(s, p.id, [OUT_FRONT]).length) return 1;
    // Bullseye: his attacks gain ranged.
    if (underlingIs(s, "bullseye") && s.attack?.attacker === p.id) return 1;
  }
  // Deadly Sai: Bullseye's attacks gain piercing.
  if (keyword === "Piercing" && attached(s, p.id, [SAI]).length) return 1;
  return 0;
}
const stalwartFromArt = (s: GameState, id: string, keyword: string) =>
  keyword === "Stalwart" && attached(s, id, [POTTERY]).length ? 1 : 0;
/** Deadly Sai: Bullseye's attacks lose ranged. */
export function fneLosesRanged(s: GameState, source: string) {
  return (
    !!s.villain &&
    source === s.villain.id &&
    attached(s, source, [SAI]).length > 0
  );
}
/** Inspiring Pottery on an identity: it gains stalwart. */
export function fneIdentityStalwart(s: GameState, playerId: string) {
  return attached(s, identityOf(playerId), [POTTERY]).length > 0;
}
/** Flight Serum: the attached enemy gains Aerial. */
export function fneTrait(s: GameState, target: string, trait: string) {
  if (trait === "Influenced") {
    const m = s.minions.find((q) => q.id === target);
    return !!m && influenced(s, m);
  }
  return trait === "Aerial" && attached(s, target, [SERUM]).length > 0;
}
/** Chameleon's and Maggia Enforcers' SCH. */
export function fneEnemyStat(
  s: GameState,
  p: Piece | { id: string; code: string },
  kind: "attack" | "scheme",
  ports: {
    highestThwart(): number;
    hasTrait(id: string, trait: string): boolean;
  },
): number {
  const stilts = partFiveEnemyStat(s, p);
  if (stilts) return stilts;
  if (kind !== "scheme" || !s.minions.some((m) => m.id === p.id)) return 0;
  if (!active(s, p)) return 0;
  if (p.code === CHAMELEON) return Math.max(0, ports.highestThwart());
  if (p.code === ENFORCERS)
    return enemyIds(s).filter((id) => ports.hasTrait(id, "Maggia")).length;
  return 0;
}
/** Bullseye: each of his boost cards gains a boost icon. */
export function fneBoostIcons(s: GameState, _p: Piece): number {
  const a = activation(s);
  return a &&
    s.villain &&
    a.attacker === s.villain.id &&
    underlingIs(s, "bullseye")
    ? 1
    : 0;
}
/** "Otherwise, this card gains surge" and the conditional surges. */
export function fneRevealCard(s: GameState, p: Piece, c: Card): Card {
  if (!FNE_SCRIPT_CODES.includes(p.code) || printedKeyword(c, "Surge") > 0)
    return c;
  return gainsSurge(s, p) ? { ...c, text: `Surge.\n${c.text || ""}` } : c;
}
function gainsSurge(s: GameState, p: Piece) {
  const playerId = s.activePlayerId;
  if (partTwoSurge(s, p) || partFourSurge(s, p) || partFiveSurge(s, p))
    return true;
  switch (p.code) {
    case ESCORT:
      return speed(s) >= 9;
    case PURSUIT:
      return !pursuitTargets(s).length;
    case SPORTS_CAR:
    case MOTORCYCLE:
    case VAN:
      return !vehicleCandidates(s).length;
    case SERUM:
      return !serumTargets(s).length;
    case OVERLOAD:
      return !energyCards(s, playerId).length;
    case HEAD_FIRST:
      return !isHero(s, playerId);
    default:
      return false;
  }
}
const pursuitTargets = (s: GameState) =>
  allAllies(s).filter(
    ({ p }) =>
      !s.attachments.some((a) => a.code === PURSUIT && a.attachedTo === p.id),
  );
const vehicleCandidates = (s: GameState) =>
  enemyIds(s).filter(
    (id) =>
      !s.attachments.some(
        (a) => VEHICLES.includes(a.code) && a.attachedTo === id,
      ),
  );
const serumTargets = (s: GameState) =>
  enemyIds(s).filter((id) => !aerialEnemy(s, id));
function aerialEnemy(s: GameState, id: string) {
  const code =
    id === s.villain?.id
      ? s.villain.code
      : s.minions.find((m) => m.id === id)?.code;
  return (
    (!!code && printedTraits(code).includes("Aerial")) ||
    attached(s, id, [SERUM]).length > 0
  );
}

// ---------------------------------------------------------------- damage

/** Jackknifed Tanker Truck: the villain cannot be dealt damage. */
export function fneDamageProhibited(
  s: GameState,
  target: string,
): string | undefined {
  const shielded = kingpinDamageProhibited(s, target);
  if (shielded) return shielded;
  if (!s.villain || target !== s.villain.id) return undefined;
  const truck = s.sideSchemes.find((q) => q.code === TANKER && active(s, q));
  return truck
    ? `${name(truck)}: ${name(s.villain.code)} cannot be dealt damage.`
    : undefined;
}
/** Out Front: damage the villain would be dealt removes that much threat
 * from the main scheme instead, ignoring crisis icons. */
export function fneOutFrontReplace(
  s: GameState,
  target: string,
  dealt: number,
  ports: Pick<FearNoEvilPorts, "log">,
): boolean {
  if (!s.villain || target !== s.villain.id || dealt <= 0) return false;
  const out = attached(s, target, [OUT_FRONT])[0];
  if (!out) return false;
  const removed = Math.min(dealt, Math.max(0, s.scheme.threat));
  s.scheme.threat -= removed;
  ports.log(
    s,
    `Out Front: ${dealt} damage to ${name(s.villain.code)} removes ${plural(removed, "threat")} from the main scheme instead.`,
    "good",
  );
  return true;
}
/** Vehicle attachments take the damage instead; Adamantium-Laced Spine
 * prevents all but 3 of Bullseye's damage. Returns the damage taken. */
export function fneDamageTaken(
  s: GameState,
  target: string,
  n: number,
  ports: Pick<FearNoEvilPorts, "log" | "discardPiece">,
): number {
  if (n <= 0) return n;
  const kingpin = kingpinDamageTaken(s, target, n, ports);
  if (kingpin !== undefined) return kingpin;
  const armored = armorTakes(s, target, n, ports);
  if (armored !== undefined) return armored;
  const vehicle = attached(s, target, VEHICLES)[0];
  if (vehicle) {
    vehicle.damage = (vehicle.damage || 0) + n;
    ports.log(s, `${name(vehicle)} takes ${n} damage instead.`);
    if (vehicle.damage >= VEHICLE_LIMIT[vehicle.code]) {
      ports.log(s, `${name(vehicle)} is discarded.`, "good");
      ports.discardPiece(s, vehicle.id);
    }
    return 0;
  }
  if (s.villain && target === s.villain.id && underlingIs(s, "bullseye")) {
    const spine = attached(s, target, [SPINE])[0];
    if (spine && n > 3) {
      const prevented = n - 3;
      spine.damage = (spine.damage || 0) + prevented;
      ports.log(
        s,
        `Adamantium-Laced Spine prevents ${prevented} damage and holds it.`,
      );
      if (spine.damage >= 6) {
        spine.code = DAMAGED_SPINE;
        ports.log(s, "Adamantium-Laced Spine flips to Damaged Spine.", "good");
      }
      return 3;
    }
  }
  return n;
}
/** Out Front flips to Alongside once the main scheme has no threat; its
 * When Revealed follows. */
export function fneCheck(s: GameState, ports: FearNoEvilPorts) {
  if (!s.fearNoEvil || over(s) || !s.villain) return;
  partTwoCheck(s, ports);
  partFourCheck(s, ports);
  partFiveCheck(s);
  if (over(s)) return;
  const out = villainAttachment(s, OUT_FRONT);
  if (!out || s.scheme.threat > 0) return;
  out.code = ALONGSIDE;
  ports.log(
    s,
    `Out Front flips to Alongside: the heroes pull up beside ${name(s.villain.code)}.`,
    "good",
  );
  ports.queue(s, {
    type: "damage",
    target: s.villain.id,
    amount: 2 * s.playerCount,
    source: out.id,
    origin: "encounter",
  });
  for (const seat of [...playerOrder(s)].reverse())
    if (alive(s, seat.id))
      ports.indirect(s, seat.id, 1, out.id, name(ALONGSIDE));
}
/** The Getaway's Forced Interrupt when the round ends. */
export function fneRoundEnded(s: GameState, ports: FearNoEvilPorts) {
  partTwoRoundEnded(s, ports);
  const st = s.fearNoEvil;
  if (!st || over(s) || s.scheme.code !== GETAWAY || s.scheme.threat <= 0)
    return;
  st.speed += 1;
  const along = villainAttachment(s, ALONGSIDE);
  if (along) {
    along.code = OUT_FRONT;
    ports.log(s, "The Getaway: Alongside flips back to Out Front.", "bad");
  } else st.speed += 1;
  ports.log(s, `The Getaway: ${plural(st.speed, "speed counter")}.`, "bad");
}
/** Traffic Jam: a character with a Vehicle attachment adds its threat here
 * instead. */
export function fneSchemeTarget(s: GameState, p: { id: string }) {
  const jam = s.sideSchemes.find((q) => q.code === TRAFFIC && active(s, q));
  return jam && hasVehicle(s, p.id) ? jam.id : undefined;
}
/** Traffic Jam: an identity with a Vehicle attachment removes threat from
 * it instead. */
export function fneThwartTarget(s: GameState, e: Effect): string | undefined {
  const jam = s.sideSchemes.find((q) => q.code === TRAFFIC && active(s, q));
  if (!jam || e.target === jam.id) return undefined;
  const source = e.source as string | undefined;
  let playerId: string | undefined;
  if (!source || source === "hero") playerId = s.activePlayerId;
  else if (source.startsWith("hero:")) playerId = source.slice(5);
  else if (
    s.resolving.some((q) => q.id === source && !!q.ownerId) &&
    typeOf(s.resolving.find((q) => q.id === source)!) === "event"
  )
    playerId = s.activePlayerId;
  return playerId && hasVehicle(s, identityOf(playerId)) ? jam.id : undefined;
}
/** Cop: when it would scheme, it attacks the villain instead. */
export function fneCopAttacksInstead(s: GameState, id: string) {
  const m = s.minions.find((q) => q.id === id);
  return !!m && m.code === COP && active(s, m) && !!s.villain && !over(s);
}
/** Incessant Pursuit: the villain attacks the attached ally instead. */
export function fneAttackRedirect(
  s: GameState,
  enemyId: string,
  playerId: string,
): Piece[] {
  if (!s.villain || enemyId !== s.villain.id) return [];
  return allies(s, playerId).filter(
    (p) => attached(s, p.id, [PURSUIT]).length > 0,
  );
}

// ------------------------------------------------------------ activations

/** Forced Interrupts as an enemy activates. */
export function fneActivationInitiated(
  s: GameState,
  id: string,
  playerId: string,
  kind: "attack" | "scheme",
): Effect[] {
  const effects: Effect[] = [];
  const m = s.minions.find((q) => q.id === id);
  // Maggia Underboss: an additional boost card against a stunned player.
  if (
    m?.code === UNDERBOSS &&
    active(s, m) &&
    alive(s, playerId) &&
    seatView(s, playerId).player.stunned
  )
    effects.push(F("extra-boost", { enemyId: id, source: UNDERBOSS }));
  effects.push(...partThreeActivation(s, id, playerId, kind));
  effects.push(...partFiveActivation(s, id, playerId, kind));
  const a = s.attack;
  if (!s.villain || id !== s.villain.id || kind !== "attack" || !a)
    return effects;
  if (a.attacker !== id) return effects;
  // Electric Charge: a charge counter for an additional boost card and
  // overkill.
  if (underlingIs(s, "electro")) {
    const charge = chargeCard(s);
    if (charge && (charge.counters || 0) > 0 && active(s, charge))
      effects.push(F("electric-charge", { id: charge.id }));
  }
  // Raise the Stakes: an additional boost card.
  const stakes = attached(s, id, [STAKES])[0];
  if (stakes) effects.push(F("stakes", { id: stakes.id }));
  // "Head First!": this attack gains overkill.
  if (s.fearNoEvil?.headFirst) {
    a.overkill = true;
    delete s.fearNoEvil.headFirst;
  }
  // Incessant Pursuit: the redirected attack gains overkill.
  if (a.originalTarget && attached(s, a.originalTarget, [PURSUIT]).length) {
    a.overkill = true;
    a.fnePursuit = a.originalTarget;
  }
  return effects;
}
/** Lady Bullseye: 1 additional boost card if her attack is undefended. */
export function fneBoostsResolving(
  s: GameState,
  ports: Pick<FearNoEvilPorts, "giveBoost" | "log">,
) {
  const a = s.attack;
  if (!a || a.fneLady) return;
  const m = s.minions.find((q) => q.id === a.attacker);
  if (!m || m.code !== LADY || !active(s, m)) return;
  if ((a.defender && a.defender !== "none") || a.eventDefense) return;
  a.fneLady = true;
  extraBoost(s, m.id, ports);
  ports.log(
    s,
    "Lady Bullseye: the attack is undefended, so she gets an additional boost card.",
  );
}

export interface FneAttackReceipt {
  token: string;
  attackerId: string;
  /** `hero:<player>` or the attacked ally. */
  targetId: string;
  playerId: string;
  damageTaken: number;
  undefended: boolean;
  defeatedAlly: boolean;
  /** The identity defended this attack. */
  heroDefended: boolean;
  pursuit?: string;
  stakes?: string;
}
/** Forced Responses after an enemy attacks. */
export function fneAfterAttack(
  s: GameState,
  r: FneAttackReceipt,
): MutagenForcedResponse[] {
  const responses: MutagenForcedResponse[] = [];
  const respond = (
    key: string,
    title: string,
    effects: Effect[],
    sourceId?: string,
  ) =>
    responses.push({
      id: `${r.token}:fne-${key}`,
      title,
      effects,
      ...(sourceId ? { sourceId } : {}),
    });
  const villainAttack = !!s.villain && r.attackerId === s.villain.id;
  const actorId = r.playerId;
  if (villainAttack && underlingIs(s, "hammerhead") && r.damageTaken > 0)
    respond("hammerhead", "Hammerhead", [
      F("hammerhead", { target: r.targetId, actorId }),
    ]);
  if (villainAttack) {
    const gun = attached(s, r.attackerId, [GATLING])[0];
    if (gun)
      respond(
        "gatling",
        name(GATLING),
        [
          F("gatling", {
            id: gun.id,
            target: r.targetId,
            playerId: r.playerId,
            actorId,
          }),
        ],
        gun.id,
      );
  }
  if (
    s.fearNoEvil &&
    s.scheme.code === HEIST &&
    r.undefended &&
    r.targetId.startsWith("hero:")
  )
    respond("heist", "Art Museum Heist", [
      F("art-taken", { target: r.targetId, actorId }),
    ]);
  if (villainAttack && r.heroDefended) {
    const sai = attached(s, r.attackerId, [SAI])[0];
    if (sai)
      respond(
        "sai",
        name(SAI),
        [F("sai-offer", { id: sai.id, playerId: r.playerId, actorId })],
        sai.id,
      );
  }
  if (r.pursuit && r.defeatedAlly && r.targetId === r.pursuit)
    respond("pursuit", name(PURSUIT), [
      F("remove-defeated", { id: r.pursuit, source: PURSUIT }),
    ]);
  if (r.stakes)
    respond("stakes", name(STAKES), [
      F("stakes-end", {
        id: r.stakes,
        allyId: r.defeatedAlly ? r.targetId : undefined,
        playerId: r.playerId,
      }),
    ]);
  if (s.fearNoEvil?.bloodlust)
    respond("bloodlust", name(BLOODLUST), [
      F("bloodlust-reveal", { playerId: r.playerId, actorId }),
    ]);
  for (const [key, title, effects, sourceId] of [
    ...partTwoAfterAttack(s, r),
    ...partThreeAfterAttack(s, r),
    ...partFourAfterAttack(s, r),
    ...partFiveAfterAttack(s, r),
  ])
    respond(key, title, effects, sourceId);
  return responses;
}
/** Forced Responses after an enemy schemes. */
export function fneSchemed(
  s: GameState,
  id: string,
  playerId: string,
): Effect[] {
  const effects: Effect[] = [];
  if (s.villain && id === s.villain.id) {
    if (underlingIs(s, "electro") && chargeCard(s))
      effects.push(F("charge", { n: s.villain.code === "60078" ? 2 : 1 }));
    const damaged = attached(s, id, [DAMAGED_SPINE])[0];
    if (damaged && underlingIs(s, "bullseye"))
      effects.push(F("spine-repair", { id: damaged.id }));
  }
  if (s.fearNoEvil?.bloodlust)
    effects.push(F("bloodlust-reveal", { playerId, actorId: playerId }));
  effects.push(...partTwoSchemed(s, id, playerId));
  effects.push(...partThreeSchemed(s, id, playerId));
  return effects;
}
/** Whiplash's Forced Interrupt when a character attacks him. */
export function fneEnemyAttacked(
  s: GameState,
  target: string,
  source: string,
  playerId: string,
): Effect[] {
  const m = s.minions.find((q) => q.id === target);
  if (!m || m.code !== WHIPLASH || !active(s, m)) return [];
  const charge = chargeCard(s);
  if (!charge || (charge.counters || 0) <= 0) return [];
  return [
    F("whiplash", {
      id: m.id,
      chargeId: charge.id,
      attacker:
        source === "hero" || source.startsWith("hero:")
          ? source === "hero"
            ? identityOf(playerId)
            : source
          : source,
      actorId: playerId,
    }),
  ];
}
/** When Defeated abilities of minions, and Consolidate Power. */
export function fneMinionDefeated(
  s: GameState,
  m: Piece,
  textWasBlank: boolean,
  defeaterId: string,
  source?: string,
): Effect[] {
  const effects: Effect[] = [];
  if (!textWasBlank && m.code === COP)
    effects.push({ type: "threat", target: "main", amount: 2 });
  if (!textWasBlank && m.code === CROOKED && alive(s, defeaterId))
    effects.push(F("deal", { playerId: defeaterId, actorId: defeaterId }));
  if (s.sideSchemes.some((q) => q.code === CONSOLIDATE && active(s, q)))
    effects.push(F("consolidate", { id: m.id }));
  effects.push(...partTwoMinionDefeated(s, m, textWasBlank, defeaterId));
  effects.push(...partThreeMinionDefeated(s, m));
  effects.push(...racketDefeated(s, source));
  effects.push(...partFiveMinionDefeated(s));
  return effects;
}
/** When Defeated: Charging Up. */
export function fneSchemeDefeated(
  s: GameState,
  p: Piece,
  source?: string,
): Effect[] {
  const effects: Effect[] = [];
  if (p.code === CHARGING && !isTextBlank(s, p) && chargeCard(s))
    effects.push(F("charge", { n: 3 }));
  // Tracksuit Mafia's tucked minions go to the encounter discard pile.
  if (p.code === TRACKSUIT && s.fearNoEvil?.tucked?.[p.id]?.length)
    effects.push(F("untuck", { id: p.id }));
  effects.push(...racketDefeated(s, source));
  effects.push(...partFiveSchemeDefeated(s, p, source));
  return effects;
}

// ------------------------------------------------------- Drained of Power

const drainedOn = (s: GameState, playerId: string) =>
  attached(s, identityOf(playerId), [DRAINED])[0];
/** The exhausted upgrades Drained of Power keeps from readying. */
export function fneDrainedUpgrades(s: GameState, playerId: string): string[] {
  if (!drainedOn(s, playerId)) return [];
  return seatView(s, playerId)
    .player.inPlay.filter((q) => q.exhausted && typeOf(q) === "upgrade")
    .map((q) => q.id);
}
/** Offer to pay for each upgrade Drained of Power held back. */
export function fneReadyUpgrades(
  s: GameState,
  playerId: string,
  ids: string[],
): Effect[] {
  return ids.length
    ? [F("drained-step", { ids, playerId, actorId: playerId })]
    : [];
}
/** Drained of Power intercepts an upgrade a card would ready. */
export function fneReadyCost(s: GameState, e: Effect): Effect[] | null {
  if (e.fneDrainedPaid) return null;
  const target = (e.target || e.id) as string | undefined;
  if (!target || target === "hero" || target.startsWith("hero:")) return null;
  const owner = playerOrder(s).find((seat) =>
    seatView(s, seat.id).player.inPlay.some(
      (q) => q.id === target && typeOf(q) === "upgrade" && q.exhausted,
    ),
  );
  if (!owner || !drainedOn(s, owner.id)) return null;
  return [
    F("drained-step", { ids: [target], playerId: owner.id, actorId: owner.id }),
  ];
}

// ---------------------------------------------------------------- actions

export function fneActions(
  s: GameState,
  p: Piece,
  ports?: Pick<FearNoEvilPorts, "canPay" | "characterThwart">,
): Option[] {
  if (s.phase !== "player" || !active(s, p)) return [];
  const five = partFiveActions(s, p, ports);
  if (five) return five;
  const three = partThreeActions(s, p, ports);
  if (three) return three;
  const two = partTwoActions(s, p, ports);
  if (two.length) return two;
  const playerId = s.activePlayerId;
  const hero = s.player.form === "hero";
  const canPay = (cost: number, req: Resource[]) =>
    !ports || ports.canPay(s, cost, req);
  if (ARTS.includes(p.code) && s.attachments.some((q) => q.id === p.id)) {
    if (!hero || p.attachedTo === identityOf(playerId)) return [];
    const resource = ART_RESOURCE[p.code];
    const options: Option[] = [];
    if (canPay(1, resource === "wild" ? [] : [resource]))
      options.push(
        option(
          `art-pay`,
          `Hero Action · spend ${resource === "wild" ? "a wild" : `a ${resource}`} resource: attach ${name(p)} to your hero`,
          [F("art-pay", { id: p.id, resource, actorId: playerId })],
          p.code,
        ),
      );
    if (!s.player.exhausted)
      options.push(
        option(
          `art-exhaust`,
          `Hero Action · exhaust your hero: attach ${name(p)} to your hero`,
          [F("art-claim", { id: p.id, exhaust: true, actorId: playerId })],
          p.code,
        ),
      );
    return options;
  }
  if (p.code === CHARGE && s.attachments.some((q) => q.id === p.id)) {
    if (!hero || (p.counters || 0) <= 0) return [];
    const options: Option[] = [];
    if (canPay(1, ["energy"]))
      options.push(
        option(
          "charge-energy",
          "Hero Action · spend an energy resource: remove 1 charge counter",
          [
            F("charge-pay", {
              id: p.id,
              cost: 1,
              req: ["energy"],
              actorId: playerId,
            }),
          ],
          p.code,
        ),
      );
    if (canPay(2, []))
      options.push(
        option(
          "charge-two",
          "Hero Action · spend 2 resources: remove 1 charge counter",
          [F("charge-pay", { id: p.id, cost: 2, req: [], actorId: playerId })],
          p.code,
        ),
      );
    return options;
  }
  if (p.code === HARDHEADED && s.attachments.some((q) => q.id === p.id)) {
    if (!hero || !canPay(3, ["energy", "mental", "physical"])) return [];
    return [
      option(
        "hardheaded",
        "Hero Action · spend energy, mental and physical resources: discard Hardheaded",
        [F("hardheaded-pay", { id: p.id, actorId: playerId })],
        p.code,
      ),
    ];
  }
  if (p.code === SERUM && s.attachments.some((q) => q.id === p.id)) {
    if (!hero) return [];
    return s.player.hand
      .filter(
        (q) => typeOf(q) === "event" && printedTraits(q).includes("Attack"),
      )
      .map((q) =>
        option(
          `serum:${q.id}`,
          `Hero Action · discard ${name(q)} from your hand: discard Flight Serum`,
          [F("serum", { id: p.id, cardId: q.id, actorId: playerId })],
          p.code,
        ),
      );
  }
  if (p.code === WANTED && s.player.inPlay.some((q) => q.id === p.id)) {
    if (!hero) return [];
    return [
      option(
        "wanted",
        "Hero Action · discard until a Police minion engages you, then discard Wanted",
        [F("wanted", { id: p.id, playerId, actorId: playerId })],
        p.code,
      ),
    ];
  }
  return [];
}
export function fneActionSource(s: GameState, id: string): Piece | undefined {
  return (
    s.attachments.find(
      (p) =>
        p.id === id &&
        (ARTS.includes(p.code) || [CHARGE, HARDHEADED, SERUM].includes(p.code)),
    ) ||
    s.player.inPlay.find((p) => p.id === id && p.code === WANTED) ||
    partTwoActionSource(s, id) ||
    partThreeActionSource(s, id) ||
    partFiveActionSource(s, id)
  );
}

// ----------------------------------------------------------------- reveals

export function fneReveal(s: GameState, p: Piece): Effect[] | null {
  if (!FNE_SCRIPT_CODES.includes(p.code)) return null;
  const playerId = s.activePlayerId;
  const resolving = s.resolving.some((q) => q.id === p.id);
  if (FNE_ATTACHMENT_CODES.includes(p.code)) {
    if (resolving)
      return [F("attach", { piece: p, playerId, actorId: playerId })];
    // Drained of Power's When Revealed, once it is attached.
    return p.code === DRAINED && !isTextBlank(s, p)
      ? [F("drained-revealed", { playerId, actorId: playerId })]
      : [];
  }
  if (isTextBlank(s, p)) return [];
  const hero = isHero(s, playerId);
  switch (p.code) {
    case CHAMELEON:
      return [F("chameleon", { id: p.id, playerId, actorId: playerId })];
    case ART_THIEF:
      return [F("art-thief", { actorId: playerId })];
    case FISH:
      return [F("fish", { id: p.id, actorId: s.firstPlayerId })];
    case BLOODLUST:
      return [F("bloodlust", { id: p.id })];
    case STRUGGLE:
      return [F("struggle", { playerId, actorId: playerId })];
    case CORDON:
      return [F("cordon", { playerId, actorId: playerId })];
    case WEAPON:
      return hero
        ? [F("weapon", { playerId, actorId: playerId })]
        : [
            F("indirect", {
              playerId,
              amount: 2,
              source: WEAPON,
              actorId: playerId,
            }),
          ];
    case DESIRE:
      return [F("desire", { id: p.id, playerId, actorId: playerId })];
    case CHAIN:
      return [
        F("chain-step", {
          ids: characters(s, playerId),
          playerId,
          source: p.id,
          actorId: playerId,
        }),
      ];
    case OVERLOAD: {
      const ids = energyCards(s, playerId).map((q) => q.id);
      return ids.length
        ? [F("overload-step", { ids, playerId, actorId: playerId })]
        : [];
    }
    case SHOCKING:
      return [F("shocking", { playerId, actorId: playerId })];
    case HEAD_FIRST:
      return hero ? [F("head-first", { playerId, actorId: playerId })] : [];
    case TUG:
      return [F("tug", { id: p.id, playerId, actorId: playerId })];
    case BURNING:
      return speed(s) > 0
        ? [F("burning-step", { n: speed(s), playerId, actorId: playerId })]
        : [];
    case PEDESTRIANS:
      return speed(s) > 0
        ? [F("pedestrians-step", { n: speed(s), playerId, actorId: playerId })]
        : [];
    case CARJACKING:
      return [F("carjacking", { playerId, actorId: playerId })];
    case SWOOP:
      return [F("swoop", { playerId, hero, actorId: playerId })];
    default:
      return (
        partTwoReveal(s, p) ??
        partThreeReveal(s, p) ??
        partFourReveal(s, p) ??
        partFiveReveal(s, p) ??
        []
      );
  }
}
export function fneBoost(s: GameState, p: Piece): Effect[] | null {
  if (!FNE_SCRIPT_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p) || !activation(s)) return [];
  const two = partTwoBoost(s, p);
  if (two) return two;
  const three = partThreeBoost(s, p);
  if (three) return three;
  const four = partFourBoost(s, p);
  if (four) return four;
  const five = partFiveBoost(s, p);
  if (five) return five;
  const a = s.attack;
  switch (p.code) {
    case BLOODLUST:
      return s.fearNoEvil ? [F("bloodlust-later", { id: p.id })] : [];
    case WEAPON:
      return a &&
        s.villain &&
        a.attacker === s.villain.id &&
        underlingIs(s, "bullseye")
        ? [F("weapon-boost")]
        : [];
    case DESIRE:
      return a ? [F("attack-keyword", { keyword: "overkill" })] : [];
    case OWL:
      return a ? [F("attack-keyword", { keyword: "piercing" })] : [];
    case HARDHEADED: {
      const enemy = activation(s)!.attacker;
      return [{ type: "status", target: enemy, status: "tough" }];
    }
    case ART_THIEF:
      return [F("art-to-villain", { actorId: boostPlayer(s) })];
    case CROOKED: {
      const playerId = boostPlayer(s);
      return alive(s, playerId)
        ? [
            F("indirect", {
              playerId,
              amount: 2,
              source: CROOKED,
              actorId: playerId,
            }),
          ]
        : [];
    }
    default:
      return [];
  }
}

// ---------------------------------------------------------------- helpers

/** Attach an Art to a character; its Forced Response follows. */
function attachArt(
  s: GameState,
  p: Piece,
  target: string,
  ports: FearNoEvilPorts,
) {
  if (s.attachments.some((q) => q.id === p.id)) p.attachedTo = target;
  else ports.attach(s, p, target);
  const who =
    target === s.villain?.id
      ? name(s.villain.code)
      : target.startsWith("hero:")
        ? ports.heroName(s, target.slice(5))
        : enemyName(s, target);
  ports.log(s, `${name(p)} attaches to ${who}.`);
  const status = ART_STATUS[p.code];
  if (status && !isTextBlank(s, p) && ports.canAddStatus(s, target, status))
    ports.queue(s, { type: "status", target, status });
}
/** Move an Art from an identity to the villain (the owner chooses which). */
function artToVillain(s: GameState, ports: FearNoEvilPorts, chooserId: string) {
  const holders = identitiesWithArt(s);
  if (!holders.length || !s.villain) return false;
  const arts = holders.flatMap((id) => artOn(s, identityOf(id)));
  if (arts.length === 1) {
    attachArt(s, arts[0], s.villain.id, ports);
    return true;
  }
  ports.choose(
    s,
    "Art Museum Heist",
    "Choose an Art attachment to move from an identity to the villain.",
    arts.map((a) =>
      option(
        a.id,
        `${name(a)} · ${ports.heroName(s, a.attachedTo!.slice(5))}`,
        [F("art-move", { id: a.id, target: s.villain.id, actorId: chooserId })],
        a.code,
      ),
    ),
  );
  return true;
}
/** Search the encounter deck and discard pile for a card. */
function findEncounter(s: GameState, test: (p: Piece) => boolean) {
  const inDeck = s.encounter.deck.find(test);
  return {
    piece: inDeck || s.encounter.discard.find(test),
    fromDeck: !!inDeck,
  };
}
/** Discard from the encounter deck until a card passes the test. */
function discardUntil(
  s: GameState,
  ports: FearNoEvilPorts,
  test: (p: Piece) => boolean,
) {
  const discarded: Piece[] = [];
  let found: Piece | undefined;
  for (let i = 0; i < 200; i++) {
    const { piece, emptied } = ports.discardTop(s);
    if (piece) discarded.push(piece);
    if (piece && test(piece)) {
      found = piece;
      break;
    }
    if (emptied || !piece) break;
  }
  if (discarded.length)
    ports.log(
      s,
      `Discarded from the encounter deck: ${discarded.map((q) => name(q)).join(", ")}.`,
    );
  return found;
}
/** An additional boost card for this activation; before the attack's boost
 * cards are dealt, it joins them. */
function extraBoost(
  s: GameState,
  enemyId: string,
  ports: Pick<FearNoEvilPorts, "giveBoost">,
) {
  const a = s.attack;
  if (a && a.attacker === enemyId && !a.pendingBoosts) {
    a.fneExtraBoosts = (a.fneExtraBoosts || 0) + 1;
    return;
  }
  ports.giveBoost(s, enemyId, "current");
}
function addCharge(s: GameState, n: number, ports: FearNoEvilPorts) {
  const charge = chargeCard(s);
  if (!charge || n <= 0) return;
  charge.counters = (charge.counters || 0) + n;
  ports.log(
    s,
    `Electric Charge: ${plural(n, "charge counter")} placed (${charge.counters}).`,
    "bad",
  );
}
function removeCharge(s: GameState, ports: FearNoEvilPorts) {
  const charge = chargeCard(s);
  if (!charge || (charge.counters || 0) <= 0) return false;
  charge.counters -= 1;
  ports.log(
    s,
    `Electric Charge: a charge counter is removed (${charge.counters}).`,
  );
  return true;
}
/** Put a defeated ally from its owner's discard pile out of the game. */
function removeDefeatedAlly(s: GameState, id: string, ports: FearNoEvilPorts) {
  for (const seat of playerOrder(s)) {
    const player = seatView(s, seat.id).player;
    const i = player.discard.findIndex((q) => q.id === id);
    if (i < 0) continue;
    const [p] = player.discard.splice(i, 1);
    s.removed.push(p);
    ports.log(s, `${name(p)} is removed from the game.`, "bad");
    return true;
  }
  return false;
}
/** Give an encounter card to the villain as a facedown boost card for its
 * next activation. */
function storeBoost(s: GameState, p: Piece) {
  s.resolving = s.resolving.filter((q) => q.id !== p.id);
  s.encounter.discard = s.encounter.discard.filter((q) => q.id !== p.id);
  (s.encounter.storedBoosts ||= []).push(p);
}
function damageEffect(
  target: string,
  amount: number,
  source: string,
  actorId: string,
): Effect {
  return target.startsWith("hero:")
    ? {
        type: "damage",
        target: "hero",
        amount,
        source,
        origin: "encounter",
        actorId: target.slice(5),
      }
    : { type: "damage", target, amount, source, origin: "encounter", actorId };
}

// ---------------------------------------------------------------- resolver

export function resolveFearNoEvilEffect(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  if (!e.type.startsWith("fne:")) return false;
  const st = s.fearNoEvil;
  switch (e.type) {
    // ------------------------------------------------------ villain stages
    case "fne:spine-aside": {
      // Bullseye (I): set aside Adamantium-Laced Spine.
      if (!st) break;
      const { piece } = findEncounter(s, (q) => q.code === SPINE);
      if (!piece) break;
      s.encounter.deck = s.encounter.deck.filter((q) => q.id !== piece.id);
      s.encounter.discard = s.encounter.discard.filter(
        (q) => q.id !== piece.id,
      );
      st.setAside.push(piece);
      ports.log(s, "Bullseye sets Adamantium-Laced Spine aside.");
      break;
    }
    case "fne:spine-attach": {
      // Bullseye (II): find Adamantium-Laced Spine and attach it to him.
      if (!st || !s.villain) break;
      if (
        s.attachments.some((q) => q.code === SPINE || q.code === DAMAGED_SPINE)
      )
        break;
      let piece = st.setAside.find((q) => q.code === SPINE);
      if (piece) st.setAside = st.setAside.filter((q) => q !== piece);
      else {
        const found = findEncounter(s, (q) => q.code === SPINE);
        piece = found.piece;
        if (found.fromDeck) ports.shuffleEncounter(s);
      }
      if (!piece) break;
      piece.damage = 0;
      ports.attach(s, piece, s.villain.id);
      ports.log(s, "Adamantium-Laced Spine attaches to Bullseye.", "bad");
      break;
    }
    case "fne:find-reveal": {
      const { piece, fromDeck } = findEncounter(s, (q) => q.code === e.code);
      if (!piece) break;
      ports.reveal(s, piece, s.firstPlayerId);
      if (fromDeck) ports.shuffleEncounter(s);
      break;
    }
    case "fne:charge-find": {
      // Electro (I) and (II): find Electric Charge, attach it to Electro and
      // place charge counters on it.
      if (!s.villain) break;
      let charge = chargeCard(s);
      if (!charge) {
        const found = findEncounter(s, (q) => q.code === CHARGE);
        if (found.piece) {
          found.piece.counters = 0;
          ports.attach(s, found.piece, s.villain.id);
          ports.log(s, "Electric Charge attaches to Electro.", "bad");
          if (found.fromDeck) ports.shuffleEncounter(s);
        }
        charge = chargeCard(s);
      }
      addCharge(s, Number(e.n) || 0, ports);
      break;
    }
    case "fne:charge":
      addCharge(s, Number(e.n) || 0, ports);
      break;
    case "fne:spine-repair": {
      // Damaged Spine: 3 damage comes off; at 0 it flips back.
      const p = s.attachments.find(
        (q) => q.id === e.id && q.code === DAMAGED_SPINE,
      );
      if (!p) break;
      p.damage = Math.max(0, (p.damage || 0) - 3);
      ports.log(s, `Damaged Spine: 3 damage is removed (${p.damage}).`, "bad");
      if (!p.damage) {
        p.code = SPINE;
        ports.log(
          s,
          "Damaged Spine flips back to Adamantium-Laced Spine.",
          "bad",
        );
      }
      break;
    }
    // ------------------------------------------------------- activations
    case "fne:extra-boost": {
      const a = activation(s);
      if (!a || a.attacker !== e.enemyId) break;
      extraBoost(s, String(e.enemyId), ports);
      ports.log(
        s,
        `${name(String(e.source))}: an additional boost card.`,
        "bad",
      );
      break;
    }
    case "fne:electric-charge": {
      const a = s.attack;
      if (!a || !s.villain || a.attacker !== s.villain.id) break;
      if (!removeCharge(s, ports)) break;
      extraBoost(s, s.villain.id, ports);
      a.overkill = true;
      ports.log(
        s,
        "Electric Charge: an additional boost card, and the attack gains overkill.",
        "bad",
      );
      break;
    }
    case "fne:stakes": {
      const a = s.attack;
      if (!a || !s.villain || a.attacker !== s.villain.id) break;
      if (!s.attachments.some((q) => q.id === e.id)) break;
      a.fneStakes = String(e.id);
      extraBoost(s, s.villain.id, ports);
      ports.log(
        s,
        "Raise the Stakes: Bullseye gets an additional boost card.",
        "bad",
      );
      break;
    }
    case "fne:weapon-boost": {
      const a = s.attack;
      if (!a || !s.villain || a.attacker !== s.villain.id) break;
      extraBoost(s, s.villain.id, ports);
      a.piercing = true;
      ports.log(
        s,
        "Everything Is A Weapon: an additional boost card, and the attack gains piercing.",
        "bad",
      );
      break;
    }
    case "fne:attack-keyword": {
      const a = s.attack;
      if (!a) break;
      if (e.keyword === "overkill") a.overkill = true;
      if (e.keyword === "piercing") a.piercing = true;
      ports.log(s, `The attack gains ${e.keyword}.`, "bad");
      break;
    }
    case "fne:bloodlust-later":
      if (st) st.bloodlust = String(e.id);
      break;
    case "fne:bloodlust-reveal": {
      // Deranged Bloodlust's boost: after this activation, reveal it.
      if (!st?.bloodlust) break;
      const id = st.bloodlust;
      delete st.bloodlust;
      const p =
        s.encounter.discard.find((q) => q.id === id) ||
        s.resolving.find((q) => q.id === id);
      if (!p) break;
      ports.reveal(
        s,
        p,
        alive(s, String(e.playerId)) ? String(e.playerId) : s.firstPlayerId,
      );
      break;
    }
    case "fne:bloodlust": {
      // When Revealed: additional threat equal to Bullseye's stage number.
      const p = s.sideSchemes.find((q) => q.id === e.id);
      if (!p || !s.villain || !underlingIsAny(s, "bullseye")) break;
      p.counters = (p.counters || 0) + s.villain.stage;
      ports.log(
        s,
        `Deranged Bloodlust: ${plural(s.villain.stage, "additional threat")}.`,
        "bad",
      );
      break;
    }
    case "fne:hammerhead": {
      // Stun the damaged character; an already stunned one takes damage.
      if (!s.villain) break;
      const target = String(e.target);
      const stunned = target.startsWith("hero:")
        ? alive(s, target.slice(5)) &&
          seatView(s, target.slice(5)).player.stunned
        : !!findCharacter(s, target)?.stunned;
      if (
        target.startsWith("hero:")
          ? !alive(s, target.slice(5))
          : !findCharacter(s, target)
      )
        break;
      if (stunned) {
        const n = s.villain.code === "60088" ? 2 : 1;
        ports.log(
          s,
          `Hammerhead: ${characterName(s, target, ports)} was already stunned and takes ${n} damage.`,
          "bad",
        );
        ports.queue(
          s,
          damageEffect(target, n, s.villain.id, String(e.actorId)),
        );
      } else if (ports.canAddStatus(s, target, "stunned")) {
        ports.log(
          s,
          `Hammerhead stuns ${characterName(s, target, ports)}.`,
          "bad",
        );
        ports.queue(s, { type: "status", target, status: "stunned" });
      }
      break;
    }
    case "fne:gatling": {
      // Energy Gatling Gun: if the attacked character was not defeated,
      // discard it and attack that character again.
      const gun = s.attachments.find((q) => q.id === e.id);
      if (!gun || !s.villain || over(s)) break;
      const target = String(e.target);
      const playerId = target.startsWith("hero:")
        ? target.slice(5)
        : allyOwner(s, target);
      if (!playerId || !alive(s, playerId)) break;
      if (!target.startsWith("hero:") && !findCharacter(s, target)) break;
      ports.discardPiece(s, gun.id);
      ports.log(s, "Energy Gatling Gun: Hammerhead attacks again.", "bad");
      ports.attackCharacter(s, s.villain.id, playerId, target);
      break;
    }
    case "fne:art-taken": {
      // Art Museum Heist: an Art on the undefended identity goes to the
      // villain.
      const target = String(e.target);
      const arts = artOn(s, target);
      if (!arts.length || !s.villain) break;
      if (arts.length === 1) attachArt(s, arts[0], s.villain.id, ports);
      else
        ports.choose(
          s,
          "Art Museum Heist",
          "The attack was undefended. Choose an Art attachment on your identity to attach to the villain.",
          arts.map((a) =>
            option(
              a.id,
              name(a),
              [
                F("art-move", {
                  id: a.id,
                  target: s.villain.id,
                  actorId: e.actorId,
                }),
              ],
              a.code,
            ),
          ),
        );
      break;
    }
    case "fne:art-move": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (p) attachArt(s, p, String(e.target), ports);
      break;
    }
    case "fne:art-to-villain":
      artToVillain(s, ports, String(e.actorId || s.activePlayerId));
      break;
    case "fne:sai-offer": {
      // Deadly Sai's Hero Response: spend 2 different resources to discard
      // it.
      const sai = s.attachments.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!sai || !alive(s, playerId) || !isHero(s, playerId)) break;
      const pairs: [Resource, Resource][] = [
        ["energy", "mental"],
        ["energy", "physical"],
        ["mental", "physical"],
      ];
      const options = pairs
        .filter((pair) => ports.canPay(s, 2, pair))
        .map((pair) =>
          option(
            `sai:${pair.join("-")}`,
            `Spend ${pair[0]} and ${pair[1]} resources: discard Deadly Sai`,
            [F("sai-pay", { id: sai.id, req: pair, actorId: playerId })],
            sai.code,
          ),
        );
      if (!options.length) break;
      ports.choose(
        s,
        name(SAI),
        "You defended against Bullseye. Discard Deadly Sai?",
        [...options, option("decline", "Keep it in play", [])],
      );
      break;
    }
    case "fne:sai-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        2,
        e.req as Resource[],
        [F("discard-attachment", { id: e.id })],
        name(SAI),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      break;
    }
    case "fne:discard-attachment":
      if (s.attachments.some((q) => q.id === e.id))
        ports.discardPiece(s, String(e.id));
      break;
    case "fne:remove-defeated":
      removeDefeatedAlly(s, String(e.id), ports);
      break;
    case "fne:stakes-end": {
      // Raise the Stakes leaves the game with a character it defeated;
      // otherwise it goes back into the encounter deck.
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) break;
      const playerId = String(e.playerId);
      const defeated = !!e.allyId || !alive(s, playerId);
      if (e.allyId) removeDefeatedAlly(s, String(e.allyId), ports);
      s.attachments = s.attachments.filter((q) => q.id !== p.id);
      delete p.attachedTo;
      if (defeated) {
        s.removed.push(p);
        ports.log(s, "Raise the Stakes is removed from the game.");
      } else {
        ports.shuffleIntoEncounter(s, p);
        ports.log(s, "Raise the Stakes is shuffled into the encounter deck.");
      }
      break;
    }
    case "fne:whiplash": {
      // Whiplash: a charge counter discards the top encounter card, and its
      // boost icons damage the attacker.
      if (!removeCharge(s, ports)) break;
      const { piece } = ports.discardTop(s);
      if (!piece) break;
      const n = def(piece)?.boost || 0;
      ports.log(
        s,
        `Whiplash discards ${name(piece)} (${plural(n, "boost icon")}).`,
        "bad",
      );
      const attacker = String(e.attacker);
      if (
        n > 0 &&
        (attacker.startsWith("hero:")
          ? alive(s, attacker.slice(5))
          : !!findCharacter(s, attacker))
      )
        ports.queue(
          s,
          damageEffect(attacker, n, String(e.id), String(e.actorId)),
        );
      break;
    }
    case "fne:deal":
      if (alive(s, String(e.playerId))) {
        ports.dealEncounter(s, String(e.playerId));
        ports.log(
          s,
          `Crooked Cop: ${ports.heroName(s, String(e.playerId))} is dealt a facedown encounter card.`,
          "bad",
        );
      }
      break;
    case "fne:consolidate": {
      // Consolidate Power: the defeated minion becomes the villain's
      // facedown boost card.
      const p = s.encounter.discard.find((q) => q.id === e.id);
      if (!p) break;
      storeBoost(s, p);
      ports.log(
        s,
        `Consolidate Power: ${name(p)} is given to the villain as a facedown boost card.`,
        "bad",
      );
      break;
    }
    // -------------------------------------------------- Drained of Power
    case "fne:drained-revealed": {
      // Exhaust each upgrade you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      for (const q of seatView(s, playerId).player.inPlay)
        if (typeOf(q) === "upgrade") q.exhausted = true;
      ports.log(
        s,
        "Drained of Power exhausts each upgrade you control.",
        "bad",
      );
      break;
    }
    case "fne:drained-step": {
      const [id, ...rest] = (e.ids as string[]) || [];
      if (!id) break;
      const playerId = String(e.playerId);
      const next = rest.length ? [F("drained-step", { ...e, ids: rest })] : [];
      const drained = alive(s, playerId) ? drainedOn(s, playerId) : undefined;
      const p = alive(s, playerId)
        ? seatView(s, playerId).player.inPlay.find(
            (q) => q.id === id && q.exhausted,
          )
        : undefined;
      if (!p || !drained) {
        if (p) p.exhausted = false;
        ports.queue(s, ...next);
        break;
      }
      const options: Option[] = [];
      if (ports.canPay(s, 1, ["energy"]))
        options.push(
          option(
            "energy",
            `Spend an energy resource · ready ${name(p)}`,
            [
              F("drained-pay", {
                id,
                cost: 1,
                req: ["energy"],
                drainedId: drained.id,
                next,
                actorId: playerId,
              }),
            ],
            p.code,
          ),
        );
      if (ports.canPay(s, 2, []))
        options.push(
          option(
            "two",
            `Spend 2 resources · ready ${name(p)}`,
            [
              F("drained-pay", {
                id,
                cost: 2,
                req: [],
                drainedId: drained.id,
                next,
                actorId: playerId,
              }),
            ],
            p.code,
          ),
        );
      if (!options.length) {
        ports.log(s, `${name(p)} stays exhausted: Drained of Power.`);
        ports.queue(s, ...next);
        break;
      }
      ports.choose(s, name(DRAINED), `Spend resources to ready ${name(p)}?`, [
        ...options,
        option("leave", `Leave ${name(p)} exhausted`, next),
      ]);
      break;
    }
    case "fne:drained-pay": {
      // Canceling the payment leaves the upgrade exhausted.
      const queue = [...s.queue];
      const next = (e.next as Effect[]) || [];
      ports.pay(
        s,
        Number(e.cost) || 1,
        (e.req as Resource[]) || [],
        [F("drained-ready", { id: e.id, drainedId: e.drainedId }), ...next],
        name(DRAINED),
        true,
      );
      if (s.prompt?.kind === "payment")
        s.prompt.cancellationQueue = [...next, ...queue];
      break;
    }
    case "fne:drained-ready": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (p) p.exhausted = false;
      const drained = s.attachments.find((q) => q.id === e.drainedId);
      if (!drained) break;
      drained.counters = Math.max(0, (drained.counters || 0) - 1);
      ports.log(
        s,
        `Drained of Power: a drain counter is removed (${drained.counters}).`,
        "good",
      );
      if (!drained.counters) ports.discardPiece(s, drained.id);
      break;
    }
    // ------------------------------------------------------------ actions
    case "fne:art-pay": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) break;
      const queue = [...s.queue];
      const resource = e.resource as Resource;
      ports.pay(
        s,
        1,
        resource === "wild" ? [] : [resource],
        [F("art-claim", { id: p.id, actorId: e.actorId })],
        name(p),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      break;
    }
    case "fne:art-claim": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) break;
      if (e.exhaust) s.player.exhausted = true;
      attachArt(s, p, identityOf(s.activePlayerId), ports);
      break;
    }
    case "fne:charge-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        Number(e.cost) || 1,
        (e.req as Resource[]) || [],
        [F("charge-remove")],
        name(CHARGE),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      break;
    }
    case "fne:charge-remove":
      removeCharge(s, ports);
      break;
    case "fne:hardheaded-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        3,
        ["energy", "mental", "physical"],
        [F("discard-attachment", { id: e.id })],
        name(HARDHEADED),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      break;
    }
    case "fne:serum": {
      const serum = s.attachments.find((q) => q.id === e.id);
      if (!serum || !s.player.hand.some((q) => q.id === e.cardId)) break;
      ports.discardHandCard(s, s.activePlayerId, String(e.cardId));
      ports.discardPiece(s, serum.id);
      ports.log(s, "Flight Serum is discarded.", "good");
      break;
    }
    case "fne:wanted": {
      // Wanted: a Police minion engages you; then Wanted is discarded.
      const playerId = String(e.playerId);
      const wanted = s.player.inPlay.find((q) => q.id === e.id);
      if (!wanted || !alive(s, playerId)) break;
      const cop = discardUntil(
        s,
        ports,
        (q) => typeOf(q) === "minion" && printedTraits(q).includes("Police"),
      );
      ports.discardPiece(s, wanted.id);
      if (cop) ports.putMinion(s, cop, playerId);
      break;
    }
    // ------------------------------------------------------------ attach
    case "fne:attach":
      resolveAttach(s, e, ports);
      break;
    case "fne:convert": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) break;
      convertAlly(s, p, String(e.id), String(e.playerId), ports);
      break;
    }
    case "fne:attach-tough": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) break;
      toughAttach(s, p, String(e.target), ports);
      break;
    }
    case "fne:untuck": {
      const tucked = s.fearNoEvil?.tucked?.[String(e.id)] || [];
      if (s.fearNoEvil?.tucked) delete s.fearNoEvil.tucked[String(e.id)];
      s.encounter.discard.push(...tucked);
      break;
    }
    case "fne:attach-to": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) break;
      attachTo(s, p, String(e.target), ports);
      break;
    }
    // ----------------------------------------------------------- reveals
    case "fne:chameleon": {
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !alive(s, playerId)) break;
      ports.activate(s, {
        enemyId: m.id,
        playerId,
        kind: "scheme",
        modifier: 0,
      });
      break;
    }
    case "fne:art-thief": {
      if (!s.villain) break;
      const { piece, fromDeck } = findEncounter(s, (q) =>
        ARTS.includes(q.code),
      );
      if (piece) {
        attachArt(s, piece, s.villain.id, ports);
        if (fromDeck) ports.shuffleEncounter(s);
        break;
      }
      ports.shuffleEncounter(s);
      artToVillain(s, ports, String(e.actorId || s.activePlayerId));
      break;
    }
    case "fne:fish": {
      // Mister Fish engages the player whose identity has the fewest
      // remaining hit points.
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) break;
      const living = playerOrder(s)
        .map((seat) => seat.id)
        .filter((id) => alive(s, id));
      if (!living.length) break;
      const low = Math.min(...living.map((id) => ports.identityHealth(s, id)));
      const tied = living.filter((id) => ports.identityHealth(s, id) === low);
      if (tied.length === 1) {
        engage(s, m, tied[0], ports);
        break;
      }
      ports.choose(
        s,
        name(FISH),
        "Mister Fish engages the player whose identity has the fewest remaining hit points. Choose among the tied players.",
        tied.map((id) =>
          option(id, ports.heroName(s, id), [
            F("engage", { id: m.id, playerId: id }),
          ]),
        ),
      );
      break;
    }
    case "fne:engage": {
      const m = s.minions.find((q) => q.id === e.id);
      if (m) engage(s, m, String(e.playerId), ports);
      break;
    }
    case "fne:struggle": {
      // Power Struggle: defeat the weakest minion, then reveal the next
      // minion discarded from the encounter deck.
      const playerId = String(e.playerId);
      if (!e.defeated && s.minions.length) {
        const hp = (m: Piece) => ports.remainingHealth(s, m.id);
        const low = Math.min(...s.minions.map(hp));
        const tied = s.minions.filter((m) => hp(m) === low);
        const next = F("struggle", { ...e, defeated: true });
        if (tied.length === 1) {
          ports.defeatMinion(s, tied[0].id);
          ports.queue(s, next);
        } else
          ports.choose(
            s,
            name(STRUGGLE),
            "Defeat the minion with the fewest remaining hit points. Choose among the tied minions.",
            tied.map((m) =>
              option(m.id, name(m), [F("defeat", { id: m.id }), next], m.code),
            ),
          );
        break;
      }
      const minion = discardUntil(s, ports, (q) => typeOf(q) === "minion");
      if (minion)
        ports.reveal(
          s,
          minion,
          alive(s, playerId) ? playerId : s.firstPlayerId,
        );
      break;
    }
    case "fne:defeat":
      if (s.minions.some((q) => q.id === e.id))
        ports.defeatMinion(s, String(e.id));
      break;
    case "fne:cordon": {
      const playerId = String(e.playerId);
      const { piece } = findEncounter(
        s,
        (q) => typeOf(q) === "minion" && printedTraits(q).includes("Police"),
      );
      if (piece)
        ports.reveal(s, piece, alive(s, playerId) ? playerId : s.firstPlayerId);
      ports.shuffleEncounter(s);
      break;
    }
    case "fne:indirect":
      if (alive(s, String(e.playerId)))
        ports.indirect(
          s,
          String(e.playerId),
          Number(e.amount) || 0,
          String(e.source),
          name(String(e.source)),
        );
      break;
    case "fne:weapon": {
      // Everything Is A Weapon: Bullseye activates against you, or remove
      // an ally you control from the game.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || !s.villain) break;
      const activate = option(
        "activate",
        `${name(s.villain.code)} activates against you`,
        [
          F("activate", {
            enemyId: s.villain.id,
            playerId,
            modifier: 0,
            actorId: playerId,
          }),
        ],
      );
      const removal = allies(s, playerId).map((q) =>
        option(
          `remove:${q.id}`,
          `Remove ${name(q)} from the game`,
          [F("remove", { id: q.id })],
          q.code,
        ),
      );
      if (!removal.length) {
        ports.queue(s, ...activate.effects);
        break;
      }
      ports.choose(
        s,
        name(WEAPON),
        "Choose: Bullseye activates against you, or remove an ally you control from the game.",
        [activate, ...removal],
      );
      break;
    }
    case "fne:activate": {
      const playerId = String(e.playerId);
      const enemyId = String(e.enemyId);
      if (!alive(s, playerId) || !enemyIds(s).includes(enemyId)) break;
      ports.activate(s, {
        enemyId,
        playerId,
        kind:
          e.kind === "scheme" || (!e.kind && !isHero(s, playerId))
            ? "scheme"
            : "attack",
        modifier: Number(e.modifier) || 0,
      });
      break;
    }
    case "fne:remove": {
      const owner = allyOwner(s, String(e.id));
      if (!owner) break;
      const p = findCharacter(s, String(e.id))!;
      ports.removeFromGame(s, p.id);
      ports.log(s, `${name(p)} is removed from the game.`, "bad");
      break;
    }
    case "fne:desire": {
      // Unerring Desire: the villain's facedown boost card, or remove a
      // Persona support you control from the game.
      const playerId = String(e.playerId);
      const p = s.resolving.find((q) => q.id === e.id);
      const supports = alive(s, playerId)
        ? seatView(s, playerId).player.inPlay.filter(
            (q) =>
              typeOf(q) === "support" && printedTraits(q).includes("Persona"),
          )
        : [];
      const give = option(
        "boost",
        "Give Unerring Desire to the villain as a facedown boost card",
        [F("desire-boost", { id: e.id })],
      );
      if (!supports.length) {
        if (p) ports.queue(s, ...give.effects);
        break;
      }
      ports.choose(
        s,
        name(DESIRE),
        "Choose: the villain's facedown boost card, or remove a Persona support you control from the game.",
        [
          ...(p ? [give] : []),
          ...supports.map((q) =>
            option(
              `remove:${q.id}`,
              `Remove ${name(q)} from the game`,
              [F("remove-support", { id: q.id })],
              q.code,
            ),
          ),
        ],
      );
      break;
    }
    case "fne:desire-boost": {
      const p = s.resolving.find((q) => q.id === e.id);
      if (!p) break;
      storeBoost(s, p);
      ports.log(
        s,
        "Unerring Desire is given to the villain as a facedown boost card.",
        "bad",
      );
      break;
    }
    case "fne:remove-support":
      if (findCharacter(s, String(e.id))) {
        ports.log(
          s,
          `${name(findCharacter(s, String(e.id))!)} is removed from the game.`,
          "bad",
        );
        ports.removeFromGame(s, String(e.id));
      }
      break;
    case "fne:chain-step": {
      // Chain Lightning: exhaust each character you control, or damage it
      // (3 with charge counters on Electric Charge) and remove a charge
      // counter.
      const [target, ...rest] = (e.ids as string[]) || [];
      if (!target) break;
      const playerId = String(e.playerId);
      const next = rest.length ? [F("chain-step", { ...e, ids: rest })] : [];
      const isIdentity = target.startsWith("hero:");
      const piece = isIdentity ? undefined : findCharacter(s, target);
      if (!alive(s, playerId) || (!isIdentity && !piece)) {
        ports.queue(s, ...next);
        break;
      }
      const exhausted = isIdentity
        ? seatView(s, playerId).player.exhausted
        : !!piece!.exhausted;
      const charged = (chargeCard(s)?.counters || 0) > 0;
      const amount = charged ? 3 : 1;
      const label = characterName(s, target, ports);
      const damage = option("damage", `Deal ${amount} damage to ${label}`, [
        F("chain-damage", {
          target,
          amount,
          source: e.source,
          actorId: playerId,
        }),
        ...next,
      ]);
      if (exhausted) {
        ports.queue(s, ...damage.effects);
        break;
      }
      ports.choose(s, name(CHAIN), `Chain Lightning: ${label}.`, [
        option("exhaust", `Exhaust ${label}`, [
          isIdentity
            ? { type: "exhaust", id: "hero", actorId: playerId }
            : { type: "exhaust", id: target },
          ...next,
        ]),
        damage,
      ]);
      break;
    }
    case "fne:chain-damage":
      removeCharge(s, ports);
      ports.queue(
        s,
        damageEffect(
          String(e.target),
          Number(e.amount) || 0,
          String(e.source || CHAIN),
          String(e.actorId),
        ),
      );
      break;
    case "fne:overload-step": {
      // Energy Overload: discard each energy card, or stun a character you
      // control.
      const [id, ...rest] = (e.ids as string[]) || [];
      if (!id) break;
      const playerId = String(e.playerId);
      const next = rest.length ? [F("overload-step", { ...e, ids: rest })] : [];
      const hand = alive(s, playerId) ? seatView(s, playerId).player.hand : [];
      const p = hand.find((q) => q.id === id);
      if (!p) {
        ports.queue(s, ...next);
        break;
      }
      const stuns = characters(s, playerId)
        .filter((t) => ports.canAddStatus(s, t, "stunned"))
        .map((t) =>
          option(`stun:${t}`, `Stun ${characterName(s, t, ports)}`, [
            { type: "status", target: t, status: "stunned" },
            ...next,
          ]),
        );
      ports.choose(s, name(OVERLOAD), `Energy Overload: ${name(p)}.`, [
        option(
          "discard",
          `Discard ${name(p)}`,
          [
            F("discard-hand", { id: p.id, playerId, actorId: playerId }),
            ...next,
          ],
          p.code,
        ),
        ...stuns,
      ]);
      break;
    }
    case "fne:discard-hand":
      if (alive(s, String(e.playerId)))
        ports.discardHandCard(s, String(e.playerId), String(e.id));
      break;
    case "fne:shocking": {
      // Shocking Revelation: discard a card from your deck for each card you
      // control; each energy card discarded costs you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId).player;
      const controlled =
        1 +
        view.inPlay.filter(
          (q) => !!q.ownerId && def(q)?.faction_code !== "encounter",
        ).length;
      const milled = ports.mill(s, playerId, controlled);
      const energy = milled.filter(
        (q) => (def(q)?.resource_energy || 0) > 0,
      ).length;
      ports.log(
        s,
        `Shocking Revelation discards ${plural(milled.length, "card")}, ${energy} with an energy resource.`,
        "bad",
      );
      if (energy)
        ports.queue(
          s,
          F("shocking-step", { n: energy, playerId, actorId: playerId }),
        );
      break;
    }
    case "fne:shocking-step": {
      const n = Number(e.n) || 0;
      const playerId = String(e.playerId);
      if (n <= 0 || !alive(s, playerId)) break;
      const next = n > 1 ? [F("shocking-step", { ...e, n: n - 1 })] : [];
      const take = option("indirect", "Take 1 indirect damage", [
        F("indirect", {
          playerId,
          amount: 1,
          source: SHOCKING,
          actorId: playerId,
        }),
        ...next,
      ]);
      if (!chargeCard(s)) {
        ports.queue(s, ...take.effects);
        break;
      }
      ports.choose(
        s,
        name(SHOCKING),
        `Shocking Revelation: ${plural(n, "energy card")} left.`,
        [
          take,
          option("charge", "Place 1 charge counter on Electric Charge", [
            F("charge", { n: 1 }),
            ...next,
          ]),
        ],
      );
      break;
    }
    case "fne:head-first": {
      // "Head First!": Hammerhead attacks you; stunned, +2 ATK and overkill.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || !s.villain) break;
      const stunned = seatView(s, playerId).player.stunned;
      if (stunned && st) st.headFirst = true;
      if (stunned)
        ports.log(
          s,
          '"Head First!": you are stunned, so Hammerhead gets +2 ATK and overkill.',
          "bad",
        );
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "attack",
        modifier: stunned ? 2 : 0,
      });
      break;
    }
    case "fne:tug": {
      // Tug of War: spend 3 physical resources to take an Art from the
      // villain; otherwise an Art goes to the villain and this card surges.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || !s.villain) break;
      const decline = [
        F("tug-lose", { id: e.id, playerId, actorId: playerId }),
      ];
      const villainArts = artOn(s, s.villain.id);
      if (
        !villainArts.length ||
        !ports.canPay(s, 3, ["physical", "physical", "physical"])
      ) {
        ports.queue(s, ...decline);
        break;
      }
      ports.choose(
        s,
        name(TUG),
        "Spend 3 physical resources to move an Art attachment from the villain to your identity?",
        [
          option("pay", "Spend 3 physical resources", [
            F("tug-pay", { id: e.id, playerId, actorId: playerId }),
          ]),
          option("decline", "Decline", decline),
        ],
      );
      break;
    }
    case "fne:tug-pay": {
      // Canceling the payment takes the card's "otherwise" branch.
      const queue = [...s.queue];
      ports.pay(
        s,
        3,
        ["physical", "physical", "physical"],
        [F("tug-win", { playerId: e.playerId, actorId: e.actorId })],
        name(TUG),
        true,
      );
      if (s.prompt?.kind === "payment")
        s.prompt.cancellationQueue = [
          F("tug-lose", { id: e.id, playerId: e.playerId, actorId: e.actorId }),
          ...queue,
        ];
      break;
    }
    case "fne:tug-win": {
      const playerId = String(e.playerId);
      if (!s.villain || !alive(s, playerId)) break;
      const arts = artOn(s, s.villain.id);
      if (arts.length === 1) attachArt(s, arts[0], identityOf(playerId), ports);
      else if (arts.length)
        ports.choose(
          s,
          name(TUG),
          "Choose an Art attachment to take from the villain.",
          arts.map((a) =>
            option(
              a.id,
              name(a),
              [
                F("art-move", {
                  id: a.id,
                  target: identityOf(playerId),
                  actorId: playerId,
                }),
              ],
              a.code,
            ),
          ),
        );
      break;
    }
    case "fne:tug-lose":
      ports.queue(s, { type: "surge", sourceCode: TUG, sourceId: e.id });
      artToVillain(s, ports, String(e.playerId));
      break;
    case "fne:burning-step": {
      // Burning Rubber: for each speed counter, spend a resource or place 1
      // threat on the main scheme.
      const n = Number(e.n) || 0;
      const playerId = String(e.playerId);
      if (n <= 0 || !alive(s, playerId)) break;
      const next = n > 1 ? [F("burning-step", { ...e, n: n - 1 })] : [];
      const threat = option("threat", "Place 1 threat on the main scheme", [
        { type: "threat", target: "main", amount: 1 },
        ...next,
      ]);
      if (!ports.canPay(s, 1, [])) {
        ports.queue(s, ...threat.effects);
        break;
      }
      ports.choose(
        s,
        name(BURNING),
        `Burning Rubber: ${plural(n, "speed counter")} left.`,
        [
          option("pay", "Spend 1 resource", [
            F("burning-pay", { next, actorId: playerId }),
          ]),
          threat,
        ],
      );
      break;
    }
    case "fne:burning-pay": {
      // Canceling the resource places the threat instead.
      const queue = [...s.queue];
      const next = (e.next as Effect[]) || [];
      ports.pay(s, 1, [], next, name(BURNING), true);
      if (s.prompt?.kind === "payment")
        s.prompt.cancellationQueue = [
          { type: "threat", target: "main", amount: 1 },
          ...next,
          ...queue,
        ];
      break;
    }
    case "fne:pedestrians-step": {
      // Pedestrians: for each speed counter, exhaust a character you control
      // or take 1 indirect damage.
      const n = Number(e.n) || 0;
      const playerId = String(e.playerId);
      if (n <= 0 || !alive(s, playerId)) break;
      const next = n > 1 ? [F("pedestrians-step", { ...e, n: n - 1 })] : [];
      const view = seatView(s, playerId).player;
      const ready = [
        ...(!view.exhausted ? [identityOf(playerId)] : []),
        ...allies(s, playerId)
          .filter((q) => !q.exhausted)
          .map((q) => q.id),
      ];
      ports.choose(
        s,
        name(PEDESTRIANS),
        `Pedestrians: ${plural(n, "speed counter")} left.`,
        [
          ...ready.map((t) =>
            option(`exhaust:${t}`, `Exhaust ${characterName(s, t, ports)}`, [
              t.startsWith("hero:")
                ? { type: "exhaust", id: "hero", actorId: playerId }
                : { type: "exhaust", id: t },
              ...next,
            ]),
          ),
          option("indirect", "Take 1 indirect damage", [
            F("indirect", {
              playerId,
              amount: 1,
              source: PEDESTRIANS,
              actorId: playerId,
            }),
            ...next,
          ]),
        ],
      );
      break;
    }
    case "fne:carjacking": {
      // Carjacking: discard until a Vehicle attachment, then reveal it or
      // pay 3 resources of one type to attach it to your identity.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const vehicle = discardUntil(s, ports, (q) => VEHICLES.includes(q.code));
      if (!vehicle) break;
      const reveal = option(
        "reveal",
        `Reveal ${name(vehicle)}`,
        [
          F("reveal-discarded", {
            id: vehicle.id,
            playerId,
            actorId: playerId,
          }),
        ],
        vehicle.code,
      );
      const options = hasVehicle(s, identityOf(playerId))
        ? []
        : RESOURCE_TYPES.filter((r) => ports.canPay(s, 3, [r, r, r])).map((r) =>
            option(
              `take:${r}`,
              `Spend 3 ${r} resources: attach ${name(vehicle)} to your identity`,
              [
                F("carjack-pay", {
                  id: vehicle.id,
                  resource: r,
                  playerId,
                  actorId: playerId,
                }),
              ],
              vehicle.code,
            ),
          );
      if (!options.length) {
        ports.queue(s, ...reveal.effects);
        break;
      }
      ports.choose(s, name(CARJACKING), `${name(vehicle)} was discarded.`, [
        ...options,
        reveal,
      ]);
      break;
    }
    case "fne:carjack-pay": {
      // Canceling the payment reveals the Vehicle instead.
      const r = e.resource as Resource;
      const queue = [...s.queue];
      ports.pay(
        s,
        3,
        [r, r, r],
        [F("carjack", { id: e.id, playerId: e.playerId, actorId: e.actorId })],
        name(CARJACKING),
        true,
      );
      if (s.prompt?.kind === "payment")
        s.prompt.cancellationQueue = [
          F("reveal-discarded", {
            id: e.id,
            playerId: e.playerId,
            actorId: e.actorId,
          }),
          ...queue,
        ];
      break;
    }
    case "fne:carjack": {
      const p = s.encounter.discard.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!p || !alive(s, playerId)) break;
      p.damage = 0;
      ports.attach(s, p, identityOf(playerId));
      ports.log(
        s,
        `${name(p)} attaches to ${ports.heroName(s, playerId)}.`,
        "good",
      );
      break;
    }
    case "fne:reveal-discarded": {
      const p = s.encounter.discard.find((q) => q.id === e.id);
      if (p)
        ports.reveal(
          s,
          p,
          alive(s, String(e.playerId)) ? String(e.playerId) : s.firstPlayerId,
        );
      break;
    }
    case "fne:swoop": {
      // Swoop Down: the villain and each minion engaged with you activate;
      // Aerial enemies get +2.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const kind = e.hero ? "attack" : "scheme";
      const ids = [
        ...(s.villain ? [s.villain.id] : []),
        ...s.minions.filter((m) => m.engagedWith === playerId).map((m) => m.id),
      ];
      ports.queue(
        s,
        ...ids.map((id) =>
          F("activate", {
            enemyId: id,
            playerId,
            kind,
            modifier: aerialEnemy(s, id) ? 2 : 0,
            actorId: playerId,
          }),
        ),
      );
      break;
    }
    default:
      if (resolvePartTwo(s, e, ports)) break;
      if (resolvePartThree(s, e, ports)) break;
      if (resolvePartFour(s, e, ports)) break;
      if (resolvePartFive(s, e, ports)) break;
      throw Error(`Unknown Fear No Evil effect: ${e.type}`);
  }
  return true;
}
const underlingIsAny = (s: GameState, u: Underling) =>
  s.fearNoEvil?.underling === u;
function engage(
  s: GameState,
  m: Piece,
  playerId: string,
  ports: FearNoEvilPorts,
) {
  if (!alive(s, playerId)) return;
  m.engagedWith = playerId;
  ports.log(s, `${name(m)} engages ${ports.heroName(s, playerId)}.`, "bad");
}
/** The attachments' entry: each finds its own host or surges. */
function resolveAttach(s: GameState, e: Effect, ports: FearNoEvilPorts) {
  const p = e.piece as Piece;
  if (!s.resolving.some((q) => q.id === p.id)) return;
  const playerId = String(e.playerId);
  const discard = () => ports.discardPiece(s, p.id);
  switch (p.code) {
    case CONVERTED: {
      const list = allies(s, playerId);
      if (!list.length) return discard();
      const cost = (q: Piece) => def(q)?.cost || 0;
      const top = Math.max(...list.map(cost));
      const tied = list.filter((q) => cost(q) === top);
      if (tied.length === 1)
        return convertAlly(s, p, tied[0].id, playerId, ports);
      return ports.choose(
        s,
        name(CONVERTED),
        "Attach Converted to the highest-cost ally you control.",
        tied.map((q) =>
          option(
            q.id,
            name(q),
            [F("convert", { piece: p, id: q.id, playerId })],
            q.code,
          ),
        ),
      );
    }
    case COLD:
    case MARBLE: {
      if (!s.minions.length) return discard();
      const base = (m: Piece) => def(m)?.health || 0;
      const top = Math.max(...s.minions.map(base));
      const tied = s.minions.filter((m) => base(m) === top);
      if (tied.length === 1) return toughAttach(s, p, tied[0].id, ports);
      return ports.choose(
        s,
        name(p),
        `Attach ${name(p)} to the minion with the highest base hit points.`,
        tied.map((m) =>
          option(
            m.id,
            name(m),
            [F("attach-tough", { piece: p, target: m.id })],
            m.code,
          ),
        ),
      );
    }
    case DRAINED:
      if (!alive(s, playerId)) return discard();
      p.counters = 3;
      return attachTo(s, p, identityOf(playerId), ports);
    case PURSUIT: {
      const targets = pursuitTargets(s);
      if (!targets.length) return discard();
      if (targets.length === 1) return attachTo(s, p, targets[0].p.id, ports);
      return ports.choose(
        s,
        name(PURSUIT),
        "Attach Incessant Pursuit to an ally without one.",
        targets.map(({ p: ally, playerId: owner }) =>
          option(
            ally.id,
            s.playerCount > 1
              ? `${name(ally)} · ${ports.heroName(s, owner)}`
              : name(ally),
            [F("attach-to", { piece: p, target: ally.id })],
            ally.code,
          ),
        ),
      );
    }
    case SPORTS_CAR:
    case MOTORCYCLE:
    case VAN: {
      const candidates = vehicleCandidates(s);
      if (!candidates.length) return discard();
      const value = (id: string) =>
        p.code === VAN
          ? -ports.remainingHealth(s, id)
          : ports.enemyStat(s, id, p.code === SPORTS_CAR ? "attack" : "scheme");
      const best = Math.max(...candidates.map(value));
      const tied = candidates.filter((id) => value(id) === best);
      if (tied.length === 1) return attachTo(s, p, tied[0], ports);
      return ports.choose(
        s,
        name(p),
        `Attach ${name(p)} to one of the tied enemies.`,
        tied.map((id) =>
          option(id, enemyName(s, id), [
            F("attach-to", { piece: p, target: id }),
          ]),
        ),
      );
    }
    case SERUM: {
      const targets = serumTargets(s);
      if (!targets.length) return discard();
      if (targets.length === 1) return attachTo(s, p, targets[0], ports);
      return ports.choose(
        s,
        name(SERUM),
        "Attach Flight Serum to a non-Aerial enemy.",
        targets.map((id) =>
          option(id, enemyName(s, id), [
            F("attach-to", { piece: p, target: id }),
          ]),
        ),
      );
    }
    case BEAR_HUG:
      // Bear Hug: attach to your hero if Kingpin is a Martial Artist.
      if (!martialArtist(s) || !alive(s, playerId)) return discard();
      p.counters = 3;
      return attachTo(s, p, identityOf(playerId), ports);
    case MUSCLE:
      // Mountain of Muscle: attach to Kingpin if he is a Martial Artist.
      if (!martialArtist(s) || !s.villain) return discard();
      return attachTo(s, p, s.villain.id, ports);
    case WESLEY:
      // James Wesley: attach to Kingpin and give him a facedown boost card.
      if (!s.villain) return discard();
      attachTo(s, p, s.villain.id, ports);
      ports.giveBoost(s, s.villain.id, "next");
      ports.log(s, "James Wesley gives Kingpin a facedown boost card.", "bad");
      return;
    case CANE:
    case VANESSA: {
      // Kingpin's Cane (you are stunned) and Vanessa Fisk (you are
      // confused) attach to Kingpin.
      if (!s.villain) return discard();
      attachTo(s, p, s.villain.id, ports);
      const status = p.code === CANE ? "stunned" : "confused";
      if (alive(s, playerId))
        ports.queue(s, {
          type: "status",
          target: identityOf(playerId),
          status,
        });
      return;
    }
    default:
      // Attach to the villain (Bullseye, Electro or Hammerhead).
      if (!s.villain) return discard();
      if (p.code === CHARGE) p.counters = p.counters || 0;
      if (ARTS.includes(p.code)) {
        attachArt(s, p, s.villain.id, ports);
        return;
      }
      return attachTo(s, p, s.villain.id, ports);
  }
}
function attachTo(
  s: GameState,
  p: Piece,
  target: string,
  ports: FearNoEvilPorts,
) {
  ports.attach(s, p, target);
  const host = target.startsWith("hero:")
    ? ports.heroName(s, target.slice(5))
    : enemyIds(s).includes(target)
      ? enemyName(s, target)
      : name(findCharacter(s, target) || target);
  ports.log(s, `${name(p)} attaches to ${host}.`, "bad");
}

// ============================================================ part two

/** Fear No Evil, part two: the Underlings Purple Man and Typhoid Mary, the
 * Stop the Presses! mission and the Tombstone and Tracksuit Mafia modular
 * sets. */

const purpleActive = (s: GameState) => underlingIs(s, "purple_man");
const purpleStage = (s: GameState) =>
  purpleActive(s) ? PURPLE_MAN.indexOf(s.villain.code) + 1 : 0;
/** A minion with the Influenced trait: printed, Converted, or every minion
 * while Power of Suggestion is in play. */
function influenced(s: GameState, m: Piece) {
  return (
    printedTraits(m).includes("Influenced") ||
    !!m.fneConverted ||
    s.sideSchemes.some((q) => q.code === SUGGESTION && active(s, q))
  );
}
const typhoidActive = (s: GameState) =>
  s.fearNoEvil?.underling === "typhoid_mary" && !!s.villain;
const typhoidSide = (s: GameState) =>
  typhoidActive(s) && TYPHOID_SIDES.includes(s.villain.code);
const bloodySide = (s: GameState) =>
  typhoidActive(s) && BLOODY_SIDES.includes(s.villain.code);
const villainActivating = (s: GameState) => {
  const a = activation(s);
  return !!a && !!s.villain && a.attacker === s.villain.id;
};
const psycheTokens = (s: GameState) =>
  (s.fearNoEvil?.psyche?.damage || 0) + (s.fearNoEvil?.psyche?.threat || 0);
const trustThreat = (s: GameState) =>
  8 * s.playerCount + (expert(s) ? 3 * s.playerCount : 0);
/** The Daily Bugle supports in play, with their controllers. */
function bugleSupports(s: GameState) {
  return playerOrder(s).flatMap((seat) =>
    alive(s, seat.id)
      ? seatView(s, seat.id)
          .player.inPlay.filter((q) => BUGLE_SUPPORTS.includes(q.code))
          .map((p) => ({ p, playerId: seat.id }))
      : [],
  );
}
const interviewInPlay = (s: GameState) =>
  s.sideSchemes.some((q) => q.code === INTERVIEW && active(s, q));
const tracksuitScheme = (s: GameState) =>
  s.sideSchemes.find((q) => q.code === TRACKSUIT && active(s, q));
const tracksuit = (p: Piece | string) => printedTraits(p).includes("Tracksuit");

// ------------------------------------------------------------- setup

/** Typhoid Mary: Disturbed Psyche puts her into play on a random side, and
 * Establish Trust starts in play. Stop the Presses!: the Daily Bugle and a
 * random Daily Bugle support for each player. */
function partTwoSetup(s: GameState, ports: FearNoEvilPorts) {
  const st = s.fearNoEvil!;
  if (st.underling === "typhoid_mary") {
    const sides = [s.villain.code, FLIP_OF[s.villain.code]];
    const side = ports.shuffle(s, sides)[0];
    s.villain.code = side;
    s.villain.tough = printedKeyword(def(side)!, "Toughness") > 0;
    st.psyche = { damage: 0, threat: 0 };
    const psyche = ports.makePiece(s, PSYCHE);
    psyche.counters = 0;
    ports.putEnvironment(s, psyche);
    const trust = ports.makePiece(s, TRUST);
    trust.counters = trustThreat(s);
    s.sideSchemes.push(trust);
    ports.log(
      s,
      `Disturbed Psyche puts ${name(side)} into play; Establish Trust starts with ${trust.counters} threat.`,
    );
  }
  if (st.mission === PRESSES_ID) {
    const bugle = ports.makePiece(s, BUGLE);
    ports.putEnvironment(s, bugle);
    const supports = ports.shuffle(
      s,
      BUGLE_SUPPORTS.map((code) => ports.makePiece(s, code)),
    );
    st.bugle = [];
    for (const seat of playerOrder(s)) {
      const p = supports.shift();
      if (!p) break;
      // A scenario card under the player's control that joins no player's
      // deck, like Hope Summers.
      delete p.ownerId;
      p.counters = 3;
      seatView(s, seat.id).player.inPlay.push(p);
      st.bugle.push(p.id);
      ports.log(
        s,
        `${name(p)} joins ${ports.heroName(s, seat.id)} with 3 stamina counters.`,
      );
    }
    s.removed.push(...supports);
  }
}

// ------------------------------------------------------------ villain

/** Typhoid Mary would be defeated: a damage token goes on Disturbed Psyche
 * and her hit points reset. */
export function fneVillainWouldBeDefeated(
  s: GameState,
  ports: FearNoEvilPorts,
): boolean {
  if (kingpinState(s) && !over(s)) {
    ports.endGame(
      s,
      true,
      "Kingpin is defeated. His empire crumbles, and the city is free of him.",
    );
    return true;
  }
  if (!typhoidActive(s) || isTextBlank(s, s.villain)) return false;
  const st = s.fearNoEvil!;
  st.psyche = st.psyche || { damage: 0, threat: 0 };
  st.psyche.damage += 1;
  s.villain.hp = s.villain.maxHp;
  ports.log(
    s,
    `${name(s.villain.code)} is not defeated: a damage token goes on Disturbed Psyche (${psycheTokens(s)} of 3), and her hit points reset.`,
    "good",
  );
  partTwoWin(s, ports);
  return true;
}
function partTwoWin(s: GameState, ports: FearNoEvilPorts) {
  if (typhoidActive(s) && psycheTokens(s) >= 3 && !over(s))
    ports.endGame(
      s,
      true,
      "Disturbed Psyche holds 3 tokens: Mary Walker's mind settles. The players win!",
    );
}
/** Mary Walker: the attached villain cannot activate. */
export function fneCannotActivate(s: GameState, id: string) {
  return (
    !!s.villain &&
    id === s.villain.id &&
    attached(s, id, [MARY_WALKER]).length > 0
  );
}
/** Flip Typhoid Mary to her other side. */
function flipTyphoid(s: GameState, ports: FearNoEvilPorts) {
  const next = FLIP_OF[s.villain.code];
  if (!next) return;
  s.villain.code = next;
  ports.log(s, `The villain flips to ${name(next)}.`, "bad");
  if (printedKeyword(def(next)!, "Toughness") > 0)
    ports.queue(s, { type: "status", target: s.villain.id, status: "tough" });
  // Bloody Mary (B)'s When Revealed.
  if (next === BLOODY_B && !isTextBlank(s, s.villain))
    ports.queue(s, F("bloody-revealed"));
}
/** Establish Trust flips to Mary Walker on the villain. */
function trustToMary(s: GameState, p: Piece, ports: FearNoEvilPorts) {
  s.sideSchemes = s.sideSchemes.filter((q) => q.id !== p.id);
  p.code = MARY_WALKER;
  p.counters = 0;
  if (s.villain) {
    p.attachedTo = s.villain.id;
    s.attachments.push(p);
  } else s.removed.push(p);
  ports.log(
    s,
    "Establish Trust flips to Mary Walker: the villain cannot activate.",
    "good",
  );
}
/** Mary Walker flips back to Establish Trust. */
function maryToTrust(s: GameState, p: Piece, ports: FearNoEvilPorts) {
  s.attachments = s.attachments.filter((q) => q.id !== p.id);
  delete p.attachedTo;
  p.code = TRUST;
  p.counters = trustThreat(s);
  s.sideSchemes.push(p);
  ports.log(
    s,
    `Mary Walker flips back to Establish Trust (${p.counters} threat).`,
    "bad",
  );
}
/** Establish Trust (permanent) lost its last threat. */
export function fneTrustCleared(
  s: GameState,
  p: Piece,
  ports: FearNoEvilPorts,
): boolean {
  if (p.code !== TRUST || p.counters > 0) return false;
  const st = s.fearNoEvil;
  if (st) {
    st.psyche = st.psyche || { damage: 0, threat: 0 };
    st.psyche.threat += 1;
    ports.log(
      s,
      `Establish Trust: a threat token goes on Disturbed Psyche (${psycheTokens(s)} of 3).`,
      "good",
    );
  }
  trustToMary(s, p, ports);
  partTwoWin(s, ports);
  return true;
}

// ------------------------------------------------------------ hooks

function partTwoKeyword(
  s: GameState,
  p: { id: string; code: string },
  keyword: string,
): number {
  const m = s.minions.find((q) => q.id === p.id);
  if (!m) return 0;
  const stage = purpleStage(s);
  if (stage && influenced(s, m)) {
    if (keyword === "Guard") return 1;
    if (keyword === "Villainous" && stage >= 2) return 1;
    if (keyword === "Patrol" && stage >= 3) return 1;
  }
  return 0;
}
function partTwoSurge(s: GameState, p: Piece) {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case CONVERTED:
      return !allies(s, playerId).length;
    case SWAY:
      return !s.encounter.discard.some(
        (q) =>
          typeOf(q) === "minion" && printedTraits(q).includes("Influenced"),
      );
    case COLD:
    case MARBLE:
      return !s.minions.length;
    default:
      return false;
  }
}
/** Assembled Armor takes the villain's damage. */
function armorTakes(
  s: GameState,
  target: string,
  n: number,
  ports: Pick<FearNoEvilPorts, "log" | "discardPiece">,
) {
  const armor = attached(s, target, [ARMOR])[0];
  if (!armor || !s.villain || target !== s.villain.id) return undefined;
  armor.damage = (armor.damage || 0) + n;
  ports.log(s, `Assembled Armor takes ${n} damage instead.`);
  if (armor.damage >= (expert(s) ? 8 : 5)) {
    ports.log(s, "Assembled Armor is discarded.", "good");
    ports.discardPiece(s, armor.id);
  }
  return 0;
}
function partTwoCheck(s: GameState, ports: FearNoEvilPorts) {
  const st = s.fearNoEvil;
  if (!st || over(s)) return;
  partTwoWin(s, ports);
  if (st.bugle?.length && s.scheme.code === PRESSES) {
    const inPlay = new Set(bugleSupports(s).map((x) => x.p.id));
    const lost = st.bugle.find((id) => !inPlay.has(id));
    if (lost && !over(s))
      ports.endGame(
        s,
        false,
        "A Daily Bugle support has left play: the story is buried.",
      );
  }
}
function partTwoRoundEnded(s: GameState, ports: FearNoEvilPorts) {
  if (!s.fearNoEvil || over(s)) return;
  // Disturbed Psyche: when the villain phase ends, flip the villain.
  if (typhoidActive(s)) {
    const psyche = (s.environments || []).find(
      (q) => q.code === PSYCHE && active(s, q),
    );
    if (psyche) flipTyphoid(s, ports);
  }
  // Mary Walker: after the round ends, a facedown card for each player and
  // she flips back.
  const mary = s.attachments.find((q) => q.code === MARY_WALKER);
  if (mary) ports.queue(s, F("mary-response", { id: mary.id }));
}
/** Mary Walker's Forced Response after the villain takes damage. */
export function fneVillainDamaged(s: GameState, n: number): Effect[] {
  if (n <= 0 || !s.villain) return [];
  const mary = attached(s, s.villain.id, [MARY_WALKER])[0];
  return mary ? [F("mary-response", { id: mary.id })] : [];
}
/** Exclusive Interview: Daily Bugle supports cannot ready. */
export function fneCanReady(s: GameState, p: Piece) {
  return !(BUGLE_SUPPORTS.includes(p.code) && interviewInPlay(s));
}
/** Hit List's Forced Response after the villain phase begins. */
export function fneVillainPhaseBegins(s: GameState): Effect[] {
  const flip = partFiveVillainPhase(s);
  const list = s.sideSchemes.find((q) => q.code === HIT_LIST && active(s, q));
  if (!list || !alive(s, s.firstPlayerId)) return flip;
  return [
    ...flip,
    F("hit-list", {
      id: list.id,
      playerId: s.firstPlayerId,
      actorId: s.firstPlayerId,
    }),
  ];
}
/** Ivan Banionis's acceleration tokens. */
export function fneAcceleration(s: GameState) {
  return s.minions
    .filter((m) => m.code === IVAN)
    .reduce((n, m) => n + Number(m.accelerationTokens || 0), 0);
}
/** Teamwork (Tracksuit): the entering minion activates against you if
 * another Tracksuit minion is in play. */
export function fneEngaged(s: GameState, p: Piece): Effect[] {
  partFiveEntered(p);
  const entered = racketMinionEntered(s, p);
  if (!tracksuit(p) || !active(s, p)) return entered;
  return [...entered, F("teamwork", { id: p.id })];
}

// ------------------------------------------------------------ activations

function partTwoAfterAttack(s: GameState, r: FneAttackReceipt) {
  const out: [string, string, Effect[], string?][] = [];
  if (
    s.fearNoEvil &&
    s.scheme.code === PRESSES &&
    r.undefended &&
    r.targetId.startsWith("hero:") &&
    alive(s, r.playerId)
  )
    out.push([
      "presses",
      "Stop the Presses!",
      [F("presses", { playerId: r.playerId, actorId: r.playerId })],
    ]);
  const marble = attached(s, r.attackerId, [MARBLE])[0];
  if (marble)
    out.push([
      "marble",
      name(MARBLE),
      [F("marble", { id: marble.id, target: r.targetId, actorId: r.playerId })],
      marble.id,
    ]);
  if (s.fearNoEvil?.after?.length)
    out.push([
      "after",
      "After this activation",
      [F("after-activation", { actorId: r.playerId })],
    ]);
  return out;
}
function partTwoSchemed(s: GameState, id: string, playerId: string): Effect[] {
  const effects: Effect[] = [];
  const cold = attached(s, id, [COLD])[0];
  if (cold) effects.push(F("cold", { id: cold.id }));
  const m = s.minions.find((q) => q.id === id);
  if (m?.code === IVAN && active(s, m)) effects.push(F("ivan", { id: m.id }));
  if (m?.code === CLOWN && active(s, m)) effects.push(F("clown", { id: m.id }));
  if (s.fearNoEvil?.after?.length)
    effects.push(F("after-activation", { actorId: playerId }));
  return effects;
}
function partTwoMinionDefeated(
  s: GameState,
  m: Piece,
  textWasBlank: boolean,
  defeaterId: string,
): Effect[] {
  if (textWasBlank) return [];
  switch (m.code) {
    case FIREFIGHTER:
      return [F("firefighter", { actorId: defeaterId })];
    case JUDGE:
      return [{ type: "threat", target: "main", amount: 3 }];
    case SECURITY:
      return [F("security", { actorId: defeaterId })];
    case SKATER:
      return alive(s, defeaterId)
        ? [
            {
              type: "damage",
              target: "hero",
              amount: 3,
              source: m.id,
              origin: "encounter",
              actorId: defeaterId,
            },
          ]
        : [];
    case MAFIOSO:
    case BRO:
      return [F("tuck", { id: m.id, defeaterId, actorId: defeaterId })];
    default:
      return [];
  }
}

// ------------------------------------------------------------ actions

function partTwoActions(
  s: GameState,
  p: Piece,
  ports?: Pick<FearNoEvilPorts, "canPay">,
): Option[] {
  const playerId = s.activePlayerId;
  const hero = s.player.form === "hero";
  const canPay = (cost: number, req: Resource[]) =>
    !ports || ports.canPay(s, cost, req);
  if (p.code === TELEKINESIS && s.attachments.some((q) => q.id === p.id)) {
    if (!hero || !canPay(2, ["physical", "physical"])) return [];
    return [
      option(
        "telekinesis",
        "Hero Action · spend 2 physical resources: discard Telekinesis",
        [F("telekinesis-pay", { id: p.id, actorId: playerId })],
        p.code,
      ),
    ];
  }
  if (p.code === BUGLE && (s.environments || []).some((q) => q.id === p.id)) {
    if (hero) return [];
    return s.player.inPlay
      .filter((q) => BUGLE_SUPPORTS.includes(q.code) && !q.exhausted)
      .map((q) =>
        option(
          `bugle:${q.id}`,
          `Alter-Ego Action · exhaust ${name(q)}: 1 stamina counter on it`,
          [F("bugle", { id: q.id, actorId: playerId })],
          p.code,
        ),
      );
  }
  const mine = s.player.inPlay.some((q) => q.id === p.id);
  if (!mine) return [];
  if (
    (p.code === URICH || p.code === JJJ) &&
    !p.exhausted &&
    (p.counters || 0) > 0
  )
    return [
      option(
        p.code === URICH ? "urich" : "jjj",
        p.code === URICH
          ? "Action · exhaust Ben Urich, 1 stamina: look at the top 2 encounter cards and discard 1"
          : "Action · exhaust J. Jonah Jameson, 1 stamina, a facedown encounter card: draw 2",
        [
          F(p.code === URICH ? "urich" : "jjj", {
            id: p.id,
            actorId: playerId,
          }),
        ],
        p.code,
      ),
    ];
  if (COMMANDS.includes(p.code) && !p.exhausted && (p.counters || 0) > 0)
    return [
      option(
        "command",
        `Forced Action · ${COMMAND_TEXT[p.code]}`,
        [F("command", { id: p.id, playerId, actorId: playerId })],
        p.code,
      ),
    ];
  return [];
}
const COMMAND_TEXT: Record<string, string> = {
  [FIGHT]: "deal 2 damage to a hero or ally",
  [PROTECT]: "give the villain a tough status card",
  [SERVE]: "place 2 threat on the main scheme",
};
function partTwoActionSource(s: GameState, id: string): Piece | undefined {
  return (
    s.attachments.find((p) => p.id === id && p.code === TELEKINESIS) ||
    (s.environments || []).find((p) => p.id === id && p.code === BUGLE) ||
    s.player.inPlay.find(
      (p) => p.id === id && [URICH, JJJ, ...COMMANDS].includes(p.code),
    )
  );
}
/** "fight.", "protect." and "serve.": their Forced Actions resolve before
 * the turn ends. */
export function fneTurnEnding(
  s: GameState,
  playerId: string,
  discard: string[],
): Effect[] {
  if (!alive(s, playerId) || over(s)) return [];
  const due = seatView(s, playerId).player.inPlay.find(
    (p) => COMMANDS.includes(p.code) && !p.exhausted && (p.counters || 0) > 0,
  );
  return due
    ? [
        F("command", { id: due.id, playerId, actorId: playerId }),
        F("end-turn", { discard, actorId: playerId }),
      ]
    : [];
}
/** Betty Brant's Interrupt as a boost card is turned faceup. */
export function fneBoostInterruptOptions(
  s: GameState,
  boost: Piece,
  after: Effect[],
): Option[] {
  if (!activation(s)) return [];
  return bugleSupports(s)
    .filter(
      ({ p }) => p.code === BETTY && !p.exhausted && (p.counters || 0) > 0,
    )
    .map(({ p, playerId }) =>
      option(
        `${playerId}:betty`,
        `Betty Brant · 1 stamina: cancel ${name(boost)}'s boost, another boost card`,
        [
          F("betty", { id: p.id, boostId: boost.id, actorId: playerId }),
          ...after,
        ],
        p.code,
      ),
    );
}
/** Robbie Robertson's Response after a player is dealt a facedown card. */
export function fneDealt(s: GameState, playerId: string, id: string): Effect[] {
  const robbie = bugleSupports(s).find(
    ({ p }) => p.code === ROBBIE && !p.exhausted && (p.counters || 0) > 0,
  );
  return robbie
    ? [
        F("robbie-offer", {
          id: robbie.p.id,
          dealtId: id,
          playerId,
          actorId: robbie.playerId,
        }),
      ]
    : [];
}

// ------------------------------------------------------------ reveals

function partTwoReveal(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case SWAY:
      return [F("sway", { playerId, actorId: playerId })];
    case SLASH:
      return [F("slash", { playerId, actorId: playerId })];
    case NOVA:
      return [F("nova", { playerId, actorId: playerId })];
    case BLADES:
      return [F("blades", { playerId, actorId: playerId })];
    case BULWARK:
      return s.villain
        ? [{ type: "status", target: s.villain.id, status: "tough" }]
        : [];
    case INTERVIEW:
      return [F("interview")];
    case NEWS:
      return [F("news", { playerId, actorId: playerId })];
    case BEETLE:
      return [F("beetle", { id: p.id })];
    case IVAN:
      return [F("ivan", { id: p.id }), ...tracksuitCall(s, playerId)];
    case CLOWN:
    case MAFIOSO:
    case BRO:
      return tracksuitCall(s, playerId);
    case TRACKSUIT:
      return [F("tracksuit-reveal", { id: p.id, actorId: playerId })];
    default:
      return PART_TWO_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}
/** Tracksuit Mafia's Forced Response after a player reveals a Tracksuit
 * minion. */
function tracksuitCall(s: GameState, playerId: string): Effect[] {
  const scheme = tracksuitScheme(s);
  const tucked = scheme ? s.fearNoEvil?.tucked?.[scheme.id] || [] : [];
  return scheme && tucked.length
    ? [F("tracksuit-call", { id: scheme.id, playerId, actorId: playerId })]
    : [];
}
function partTwoBoost(s: GameState, p: Piece): Effect[] | null {
  const playerId = boostPlayer(s);
  // Purple Man: his set's boost cards are dealt to you after the activation.
  if (card2Set(p) === "fne_purple_man" && purpleActive(s))
    return [F("after-later", { id: p.id, playerId })];
  switch (p.code) {
    case TELEKINESIS:
      return typhoidSide(s) && villainActivating(s) && alive(s, playerId)
        ? [F("telekinesis-boost", { playerId, actorId: playerId })]
        : [];
    case SLASH:
      return typhoidSide(s) &&
        villainActivating(s) &&
        allies(s, playerId).length
        ? [F("slash-boost", { playerId, actorId: playerId })]
        : [];
    case NOVA:
      return typhoidSide(s) && villainActivating(s)
        ? [{ type: "status", target: identityOf(playerId), status: "stunned" }]
        : [];
    case ARMOR:
      return bloodySide(s) && villainActivating(s)
        ? [{ type: "status", target: identityOf(playerId), status: "confused" }]
        : [];
    case BLADES:
      return bloodySide(s) && villainActivating(s)
        ? [
            {
              type: "damage",
              target: "hero",
              amount: 2,
              source: p.id,
              origin: "encounter",
              actorId: playerId,
            },
          ]
        : [];
    case BULWARK:
      return bloodySide(s) && villainActivating(s)
        ? [{ type: "status", target: s.villain.id, status: "tough" }]
        : [];
    case LOOKOUT:
      return activation(s) ? [F("lookout-boost")] : [];
    case NEWS:
      return bugleSupports(s).some(({ p: q }) => !q.exhausted)
        ? [F("news-boost", { actorId: playerId })]
        : [];
    case TOMBSTONE:
      return s.villain
        ? [{ type: "status", target: s.villain.id, status: "tough" }]
        : [];
    default:
      return null;
  }
}
const card2Set = (p: Piece) => def(p)?.set_code;

// ------------------------------------------------------------ resolver

function resolvePartTwo(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  const st = s.fearNoEvil;
  switch (e.type) {
    case "fne:bloody-revealed":
      // Bloody Mary (B): 1 damage to each identity.
      for (const seat of [...playerOrder(s)].reverse())
        if (alive(s, seat.id))
          ports.queue(s, {
            type: "damage",
            target: "hero",
            amount: 1,
            source: s.villain.id,
            origin: "encounter",
            actorId: seat.id,
          });
      return true;
    case "fne:mary-response": {
      // Mary Walker: deal each player a facedown encounter card, then she
      // flips back to Establish Trust.
      const mary = s.attachments.find(
        (q) => q.id === e.id && q.code === MARY_WALKER,
      );
      if (!mary) return true;
      for (const seat of playerOrder(s))
        if (alive(s, seat.id)) ports.dealEncounter(s, seat.id);
      maryToTrust(s, mary, ports);
      return true;
    }
    case "fne:after-later":
      if (st)
        (st.after ||= []).push({
          id: String(e.id),
          kind: "deal",
          playerId: String(e.playerId),
        });
      return true;
    case "fne:after-activation": {
      // Purple Man's boost cards go to the player facedown.
      const list = st?.after || [];
      if (st) st.after = [];
      for (const item of list) {
        const p =
          s.encounter.discard.find((q) => q.id === item.id) ||
          s.resolving.find((q) => q.id === item.id);
        if (!p || !alive(s, item.playerId)) continue;
        s.resolving = s.resolving.filter((q) => q.id !== p.id);
        ports.dealFacedown(s, p, item.playerId);
        ports.log(
          s,
          `${name(p)} is dealt to ${ports.heroName(s, item.playerId)} as a facedown encounter card.`,
          "bad",
        );
      }
      return true;
    }
    case "fne:firefighter": {
      // Discard the highest-cost support or upgrade from play.
      const cards = playerOrder(s).flatMap((seat) =>
        alive(s, seat.id)
          ? seatView(s, seat.id).player.inPlay.filter(
              (q) =>
                ["support", "upgrade"].includes(typeOf(q) || "") &&
                !permanent(q),
            )
          : [],
      );
      if (!cards.length) return true;
      const cost = (q: Piece) => def(q)?.cost || 0;
      const top = Math.max(...cards.map(cost));
      const tied = cards.filter((q) => cost(q) === top);
      if (tied.length === 1) ports.discardPiece(s, tied[0].id);
      else
        ports.choose(
          s,
          name(FIREFIGHTER),
          "Discard the highest-cost support or upgrade in play. Choose among the tied cards.",
          tied.map((q) =>
            option(q.id, name(q), [F("discard-card", { id: q.id })], q.code),
          ),
        );
      return true;
    }
    case "fne:security": {
      // Discard the ally with the highest ATK in play.
      const all = allAllies(s)
        .map((x) => x.p)
        .filter((q) => !permanent(q));
      if (!all.length) return true;
      const atk = (q: Piece) => ports.allyAttack(s, q.id);
      const top = Math.max(...all.map(atk));
      const tied = all.filter((q) => atk(q) === top);
      if (tied.length === 1) ports.discardPiece(s, tied[0].id);
      else
        ports.choose(
          s,
          name(SECURITY),
          "Discard the ally with the highest ATK in play. Choose among the tied allies.",
          tied.map((q) =>
            option(q.id, name(q), [F("discard-card", { id: q.id })], q.code),
          ),
        );
      return true;
    }
    case "fne:discard-card":
      if (
        findCharacter(s, String(e.id)) ||
        s.attachments.some((q) => q.id === e.id)
      )
        ports.discardPiece(s, String(e.id));
      return true;
    case "fne:command": {
      // A command obligation's Forced Action.
      const playerId = String(e.playerId);
      const p = alive(s, playerId)
        ? seatView(s, playerId).player.inPlay.find((q) => q.id === e.id)
        : undefined;
      if (!p || p.exhausted || (p.counters || 0) <= 0) return true;
      p.exhausted = true;
      p.counters -= 1;
      ports.log(
        s,
        `${name(p)}: Forced Action (${p.counters} command counters left).`,
        "bad",
      );
      if (p.code === FIGHT)
        ports.queue(s, F("fight", { playerId, actorId: playerId }));
      else if (p.code === PROTECT && s.villain)
        ports.queue(s, {
          type: "status",
          target: s.villain.id,
          status: "tough",
        });
      else if (p.code === SERVE)
        ports.queue(s, { type: "threat", target: "main", amount: 2 });
      // Uses: with no command counters left, it is discarded.
      if (!p.counters) ports.discardPiece(s, p.id);
      return true;
    }
    case "fne:fight": {
      // Deal 2 damage to a hero or ally.
      const playerId = String(e.playerId);
      const targets = [
        ...playerOrder(s)
          .filter((seat) => alive(s, seat.id) && isHero(s, seat.id))
          .map((seat) => identityOf(seat.id)),
        ...allAllies(s).map((x) => x.p.id),
      ];
      if (!targets.length) return true;
      ports.choose(
        s,
        name(FIGHT),
        "Deal 2 damage to a hero or ally.",
        targets.map((t) =>
          option(t, characterName(s, t, ports), [
            damageEffect(t, 2, FIGHT, playerId),
          ]),
        ),
      );
      return true;
    }
    case "fne:end-turn": {
      const playerId = String(e.actorId || s.activePlayerId);
      if (over(s) || !alive(s, playerId)) return true;
      const more = fneTurnEnding(s, playerId, (e.discard as string[]) || []);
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
    case "fne:sway": {
      // Reveal an Influenced minion from the encounter discard pile.
      const playerId = String(e.playerId);
      const minions = s.encounter.discard.filter(
        (q) =>
          typeOf(q) === "minion" && printedTraits(q).includes("Influenced"),
      );
      if (!minions.length) return true;
      if (minions.length === 1) ports.reveal(s, minions[0], playerId);
      else
        ports.choose(
          s,
          name(SWAY),
          "Choose an Influenced minion from the encounter discard pile to reveal.",
          minions.map((q) =>
            option(
              q.id,
              name(q),
              [
                F("reveal-discarded", {
                  id: q.id,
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
    case "fne:slash":
    case "fne:blades": {
      // Mary Walker flips back to Establish Trust; then the villain schemes,
      // or attacks you even in alter-ego form.
      const playerId = String(e.playerId);
      const mary = s.attachments.find((q) => q.code === MARY_WALKER);
      if (mary) maryToTrust(s, mary, ports);
      if (!s.villain || !alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: e.type === "fne:slash" ? "scheme" : "attack",
        modifier: 0,
      });
      return true;
    }
    case "fne:nova": {
      // 1 damage to each character you control; you are stunned.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.queue(
        s,
        ...characters(s, playerId).map((t) =>
          damageEffect(t, 1, NOVA, playerId),
        ),
        { type: "status", target: identityOf(playerId), status: "stunned" },
      );
      return true;
    }
    case "fne:telekinesis-boost": {
      // 3 indirect damage; each character damaged this way is exhausted.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const before = Object.fromEntries(
        characters(s, playerId).map((t) => [t, damageOf(s, t)]),
      );
      ports.queue(
        s,
        F("telekinesis-exhaust", { playerId, before, actorId: playerId }),
      );
      ports.indirect(s, playerId, 3, TELEKINESIS, name(TELEKINESIS));
      return true;
    }
    case "fne:telekinesis-exhaust": {
      const playerId = String(e.playerId);
      const before = (e.before as Record<string, number>) || {};
      for (const t of characters(s, playerId))
        if (damageOf(s, t) > (before[t] ?? damageOf(s, t)))
          ports.queue(
            s,
            t.startsWith("hero:")
              ? { type: "exhaust", id: "hero", actorId: playerId }
              : { type: "exhaust", id: t },
          );
      return true;
    }
    case "fne:slash-boost": {
      // Deal 3 damage to an ally you control.
      const playerId = String(e.playerId);
      const list = allies(s, playerId);
      if (!list.length) return true;
      if (list.length === 1)
        ports.queue(s, damageEffect(list[0].id, 3, SLASH, playerId));
      else
        ports.choose(
          s,
          name(SLASH),
          "Deal 3 damage to an ally you control.",
          list.map((q) =>
            option(
              q.id,
              name(q),
              [damageEffect(q.id, 3, SLASH, playerId)],
              q.code,
            ),
          ),
        );
      return true;
    }
    case "fne:lookout-boost": {
      const a = activation(s);
      if (a) extraBoost(s, a.attacker, ports);
      return true;
    }
    case "fne:telekinesis-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        2,
        ["physical", "physical"],
        [F("discard-attachment", { id: e.id })],
        name(TELEKINESIS),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      return true;
    }
    case "fne:bugle": {
      // The Daily Bugle: exhaust a Daily Bugle support for a stamina counter.
      const p = s.player.inPlay.find((q) => q.id === e.id && !q.exhausted);
      if (!p) return true;
      p.exhausted = true;
      p.counters = (p.counters || 0) + 1;
      ports.log(
        s,
        `${name(p)} gains a stamina counter (${p.counters}).`,
        "good",
      );
      return true;
    }
    case "fne:urich": {
      // Look at the top 2 encounter cards; you may discard 1.
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.exhausted || (p.counters || 0) <= 0) return true;
      p.exhausted = true;
      spendStamina(s, p, ports);
      const top = s.encounter.deck.slice(0, 2);
      if (!top.length) return true;
      ports.choose(
        s,
        name(URICH),
        `The top of the encounter deck: ${top.map((q) => name(q)).join(", ")}. Discard one?`,
        [
          ...top.map((q, i) =>
            option(
              `discard:${i}`,
              `Discard ${name(q)}`,
              [F("urich-discard", { id: q.id })],
              q.code,
            ),
          ),
          option("keep", "Keep them in order", []),
        ],
      );
      return true;
    }
    case "fne:urich-discard": {
      const i = s.encounter.deck.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [p] = s.encounter.deck.splice(i, 1);
      s.encounter.discard.push(p);
      delete s.encounter.knownTop;
      ports.log(
        s,
        `Ben Urich discards ${name(p)} from the encounter deck.`,
        "good",
      );
      return true;
    }
    case "fne:jjj": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.exhausted || (p.counters || 0) <= 0) return true;
      p.exhausted = true;
      spendStamina(s, p, ports);
      ports.dealEncounter(s, s.activePlayerId);
      ports.queue(s, { type: "draw", amount: 2, actorId: s.activePlayerId });
      return true;
    }
    case "fne:betty": {
      // Betty Brant cancels the boost card's icons and ability; the
      // activating enemy gets another boost card.
      const p = bugleSupports(s).find((x) => x.p.id === e.id)?.p;
      const a = activation(s);
      if (!p || p.exhausted || (p.counters || 0) <= 0 || !a) return true;
      p.exhausted = true;
      spendStamina(s, p, ports);
      ports.cancelBoost(s, String(e.boostId));
      extraBoost(s, a.attacker, ports);
      ports.log(
        s,
        "Betty Brant cancels the boost card; the enemy gets another boost card.",
        "good",
      );
      return true;
    }
    case "fne:robbie-offer": {
      const robbie = bugleSupports(s).find((x) => x.p.id === e.id);
      const dealt = s.encounter.dealt.find((q) => q.id === e.dealtId);
      if (
        !robbie ||
        robbie.p.exhausted ||
        (robbie.p.counters || 0) <= 0 ||
        !dealt
      )
        return true;
      ports.choose(
        s,
        name(ROBBIE),
        `${ports.heroName(s, String(e.playerId))} was dealt a facedown encounter card. Use Robbie Robertson?`,
        [
          option(
            "use",
            "Exhaust Robbie Robertson, 1 stamina: look at it",
            [
              F("robbie", {
                id: e.id,
                dealtId: e.dealtId,
                playerId: e.playerId,
                actorId: e.actorId,
              }),
            ],
            ROBBIE,
          ),
          option("decline", "Decline", []),
        ],
      );
      return true;
    }
    case "fne:robbie": {
      const robbie = bugleSupports(s).find((x) => x.p.id === e.id);
      const dealt = s.encounter.dealt.find((q) => q.id === e.dealtId);
      if (!robbie || !dealt) return true;
      robbie.p.exhausted = true;
      spendStamina(s, robbie.p, ports);
      ports.choose(
        s,
        name(ROBBIE),
        `The facedown card is ${name(dealt)}. Discard it and deal ${ports.heroName(s, String(e.playerId))} another?`,
        [
          option(
            "swap",
            `Discard ${name(dealt)} and deal another`,
            [F("robbie-swap", { dealtId: dealt.id, playerId: e.playerId })],
            dealt.code,
          ),
          option("keep", "Keep it", []),
        ],
      );
      return true;
    }
    case "fne:robbie-swap": {
      const i = s.encounter.dealt.findIndex((q) => q.id === e.dealtId);
      if (i < 0) return true;
      const [p] = s.encounter.dealt.splice(i, 1);
      delete p.dealtTo;
      s.encounter.discard.push(p);
      ports.log(s, `Robbie Robertson discards ${name(p)}.`, "good");
      if (alive(s, String(e.playerId)))
        ports.dealEncounter(s, String(e.playerId));
      return true;
    }
    case "fne:presses": {
      // Stop the Presses!: 2 threat (3 in Expert), or 1 stamina counter off a
      // Daily Bugle support you control.
      const playerId = String(e.playerId);
      const amount = expert(s) ? 3 : 2;
      const threat = option(
        "threat",
        `Place ${amount} threat on the main scheme`,
        [{ type: "threat", target: "main", amount }],
      );
      const own = bugleSupports(s).filter(
        (x) => x.playerId === playerId && (x.p.counters || 0) > 0,
      );
      if (!own.length) {
        ports.queue(s, ...threat.effects);
        return true;
      }
      ports.choose(
        s,
        "Stop the Presses!",
        "The attack was undefended. Choose:",
        [
          threat,
          ...own.map(({ p }) =>
            option(
              `stamina:${p.id}`,
              `Remove 1 stamina counter from ${name(p)}`,
              [F("stamina", { id: p.id })],
              p.code,
            ),
          ),
        ],
      );
      return true;
    }
    case "fne:stamina": {
      const p = bugleSupports(s).find((x) => x.p.id === e.id)?.p;
      if (p) spendStamina(s, p, ports, e.exhaust === true);
      return true;
    }
    case "fne:interview":
      for (const { p } of bugleSupports(s)) p.exhausted = true;
      ports.log(
        s,
        "Exclusive Interview exhausts each Daily Bugle support.",
        "bad",
      );
      return true;
    case "fne:news": {
      // Exhaust a Daily Bugle support and remove a stamina counter, or 2
      // threat on the main scheme.
      const list = bugleSupports(s);
      const threat = option("threat", "Place 2 threat on the main scheme", [
        { type: "threat", target: "main", amount: 2 },
      ]);
      const usable = list.filter(
        ({ p }) => !p.exhausted || (p.counters || 0) > 0,
      );
      if (!usable.length) {
        ports.queue(s, ...threat.effects);
        return true;
      }
      ports.choose(s, name(NEWS), "Choose:", [
        ...usable.map(({ p, playerId }) =>
          option(
            `bugle:${p.id}`,
            `Exhaust ${name(p)} (${ports.heroName(s, playerId)}) and remove 1 stamina counter`,
            [F("stamina", { id: p.id, exhaust: true })],
            p.code,
          ),
        ),
        threat,
      ]);
      return true;
    }
    case "fne:news-boost": {
      const ready = bugleSupports(s).filter(({ p }) => !p.exhausted);
      if (!ready.length) return true;
      if (ready.length === 1) ready[0].p.exhausted = true;
      else
        ports.choose(
          s,
          name(NEWS),
          "Exhaust a Daily Bugle support.",
          ready.map(({ p, playerId }) =>
            option(
              p.id,
              `${name(p)} (${ports.heroName(s, playerId)})`,
              [F("exhaust-support", { id: p.id })],
              p.code,
            ),
          ),
        );
      return true;
    }
    case "fne:exhaust-support": {
      const p = bugleSupports(s).find((x) => x.p.id === e.id)?.p;
      if (p) p.exhausted = true;
      return true;
    }
    case "fne:beetle": {
      // Beetle finds an attachment that can attach to a minion.
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) return true;
      const { piece, fromDeck } = findEncounter(s, (q) =>
        MINION_ATTACHMENTS.includes(q.code),
      );
      if (fromDeck || !piece) ports.shuffleEncounter(s);
      if (!piece) return true;
      piece.damage = 0;
      ports.attach(s, piece, m.id);
      ports.log(s, `${name(piece)} attaches to Beetle.`, "bad");
      if (
        (piece.code === COLD || piece.code === MARBLE) &&
        ports.canAddStatus(s, m.id, "tough")
      )
        ports.queue(s, { type: "status", target: m.id, status: "tough" });
      return true;
    }
    case "fne:cold": {
      // Cold as Ice: confuse the first player's identity, then discard it.
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) return true;
      if (alive(s, s.firstPlayerId))
        ports.queue(s, {
          type: "status",
          target: identityOf(s.firstPlayerId),
          status: "confused",
        });
      ports.discardPiece(s, p.id);
      return true;
    }
    case "fne:marble": {
      // Hard as Marble: stun the attacked character, then discard it.
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) return true;
      const target = String(e.target);
      const present = target.startsWith("hero:")
        ? alive(s, target.slice(5))
        : !!findCharacter(s, target);
      if (present)
        ports.queue(s, { type: "status", target, status: "stunned" });
      ports.discardPiece(s, p.id);
      return true;
    }
    case "fne:hit-list": {
      // 3 indirect damage to the first player; each ally defeated by it
      // removes threat from Hit List.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const before = allies(s, playerId).map((q) => q.id);
      ports.queue(
        s,
        F("hit-list-count", { id: e.id, playerId, before, actorId: playerId }),
      );
      ports.indirect(s, playerId, 3, HIT_LIST, name(HIT_LIST));
      return true;
    }
    case "fne:hit-list-count": {
      const list = s.sideSchemes.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      const now = new Set(allies(s, playerId).map((q) => q.id));
      const defeated = ((e.before as string[]) || []).filter(
        (id) => !now.has(id),
      ).length;
      if (!list || !defeated) return true;
      const amount = defeated * s.playerCount;
      ports.queue(s, {
        type: "thwart",
        target: list.id,
        amount,
        source: HIT_LIST,
      });
      return true;
    }
    case "fne:ivan": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) return true;
      m.accelerationTokens = Number(m.accelerationTokens || 0) + 1;
      ports.log(
        s,
        `Ivan Banionis gains an acceleration token (${m.accelerationTokens}).`,
        "bad",
      );
      return true;
    }
    case "fne:clown": {
      // The Clown gets a facedown boost card for his next activation.
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) return true;
      const { piece } = ports.discardTop(s);
      if (!piece) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (q) => q.id !== piece.id,
      );
      (m.inheritorBoosts ||= []).push(piece);
      ports.log(s, "The Clown gets a facedown boost card.", "bad");
      return true;
    }
    case "fne:teamwork": {
      // Teamwork (Tracksuit): the entrant activates if another Tracksuit
      // minion is in play.
      const live = s.minions.filter((m) => !m.pendingDefeat && tracksuit(m));
      const entered = live.find((m) => m.id === e.id);
      if (!entered || !active(s, entered) || live.length < 2) return true;
      const playerId = entered.engagedWith || s.activePlayerId;
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: entered.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "fne:tuck": {
      // Tracksuit Mafia takes the defeated minion; otherwise its fallback.
      const scheme = tracksuitScheme(s);
      const p = s.encounter.discard.find((q) => q.id === e.id);
      if (!p) return true;
      if (scheme && st) {
        s.encounter.discard = s.encounter.discard.filter((q) => q.id !== p.id);
        ((st.tucked ||= {})[scheme.id] ||= []).push(p);
        ports.log(s, `${name(p)} is tucked under Tracksuit Mafia.`, "bad");
        return true;
      }
      if (p.code === BRO) {
        ports.shuffleIntoEncounter(s, p);
        ports.log(
          s,
          "Tracksuit Bro is shuffled into the encounter deck.",
          "bad",
        );
      } else {
        const defeater = String(e.defeaterId);
        if (alive(s, defeater))
          ports.queue(
            s,
            { type: "status", target: identityOf(defeater), status: "stunned" },
            {
              type: "status",
              target: identityOf(defeater),
              status: "confused",
            },
          );
      }
      return true;
    }
    case "fne:tracksuit-reveal": {
      // Discard until a Tracksuit minion, tucked under the side scheme.
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      if (!scheme || !st) return true;
      const minion = discardUntil(
        s,
        ports,
        (q) => typeOf(q) === "minion" && tracksuit(q),
      );
      if (!minion) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (q) => q.id !== minion.id,
      );
      ((st.tucked ||= {})[scheme.id] ||= []).push(minion);
      ports.log(s, `${name(minion)} is tucked under Tracksuit Mafia.`, "bad");
      return true;
    }
    case "fne:tracksuit-call": {
      const tucked = st?.tucked?.[String(e.id)] || [];
      const p = tucked.shift();
      if (!p) return true;
      ports.log(
        s,
        `Tracksuit Mafia: ${name(p)} comes out from under it.`,
        "bad",
      );
      ports.reveal(
        s,
        p,
        alive(s, String(e.playerId)) ? String(e.playerId) : s.firstPlayerId,
      );
      return true;
    }
    default:
      return false;
  }
}
/** Remove a stamina counter; with none left, the support is discarded. */
function spendStamina(
  s: GameState,
  p: Piece,
  ports: FearNoEvilPorts,
  exhaust = false,
) {
  if (exhaust) p.exhausted = true;
  p.counters = Math.max(0, (p.counters || 0) - 1);
  ports.log(
    s,
    `${name(p)}: a stamina counter is removed (${p.counters}).`,
    "bad",
  );
  if (!p.counters) ports.discardPiece(s, p.id);
}
function damageOf(s: GameState, target: string) {
  if (target.startsWith("hero:")) {
    const playerId = target.slice(5);
    return alive(s, playerId) ? -seatView(s, playerId).player.hp : 0;
  }
  return findCharacter(s, target)?.damage || 0;
}
/** The attachments Beetle can take: those that attach to a minion. */
const MINION_ATTACHMENTS = ["60195", "60196", "60186", "60187", "60188"];

/** Converted: the ally becomes an Influenced minion engaged with you. */
function convertAlly(
  s: GameState,
  p: Piece,
  allyId: string,
  playerId: string,
  ports: FearNoEvilPorts,
) {
  const view = alive(s, playerId) ? seatView(s, playerId).player : undefined;
  const i = view ? view.inPlay.findIndex((q) => q.id === allyId) : -1;
  if (!view || i < 0) {
    ports.discardPiece(s, p.id);
    return;
  }
  const [ally] = view.inPlay.splice(i, 1);
  ally.treatedAsMinion = true;
  ally.fneConverted = true;
  ally.ownerId ||= playerId;
  ally.engagedWith = playerId;
  s.minions.push(ally);
  ports.attach(s, p, ally.id);
  ports.log(
    s,
    `Converted: ${name(ally)} is an Influenced minion engaged with its controller.`,
    "bad",
  );
}
/** Cold as Ice and Hard as Marble attach with a tough status card. */
function toughAttach(
  s: GameState,
  p: Piece,
  target: string,
  ports: FearNoEvilPorts,
) {
  if (!s.minions.some((m) => m.id === target)) {
    ports.discardPiece(s, p.id);
    return;
  }
  attachTo(s, p, target, ports);
  if (ports.canAddStatus(s, target, "tough"))
    ports.queue(s, { type: "status", target, status: "tough" });
}

// ============================================================ part three

/** Fear No Evil, part three: The Raft Breakout mission and the Disasters
 * modular set. */

const raftActive = (s: GameState) => s.fearNoEvil?.mission === RAFT_ID;
const prisoner = (p: Piece | string) => printedTraits(p).includes("Prisoner");
const elite = (p: Piece | string) => printedTraits(p).includes("Elite");
const disastersInPlay = (s: GameState) =>
  (s.environments || []).filter(
    (q) => DISASTERS.includes(q.code) && active(s, q),
  );
/** The different resource types printed on these cards. */
function resourceTypes(cards: Piece[]) {
  const kinds = ["energy", "physical", "mental", "wild"] as const;
  return kinds.filter((kind) =>
    cards.some(
      (q) =>
        ((def(q) as Record<string, unknown> | undefined)?.[
          `resource_${kind}`
        ] as number) > 0,
    ),
  ).length;
}
/** This attack gets +n ATK, including an attack still waiting to begin. */
function addAttackModifier(s: GameState, attackerId: string, n: number) {
  const a = s.attack;
  if (!a || a.attacker !== attackerId || !n) return;
  a.modifier = (a.modifier || 0) + n;
  const carry = (q: Effect) => {
    if (
      q.type === "enemyAttackInitiationWindow" &&
      q.attacker === attackerId &&
      typeof q.modifier === "number"
    )
      q.modifier += n;
    for (const next of (q.after as Effect[] | undefined) || []) carry(next);
  };
  for (const q of s.queue) carry(q);
}

// ------------------------------------------------------------- setup

/** The Raft Breakout: Master Key attaches to the villain. */
function partThreeSetup(s: GameState, ports: FearNoEvilPorts) {
  if (!raftActive(s) || !s.villain) return;
  const key = ports.makePiece(s, MASTER_KEY);
  key.attachedTo = s.villain.id;
  s.attachments.push(key);
  ports.log(s, `Master Key attaches to ${name(s.villain.code)}.`);
}
/** The Raft Breakout's setup: each player discards cards from the
 * encounter deck until a Prisoner minion and reveals it. */
function raftPrisoners(s: GameState): Effect[] {
  const st = s.fearNoEvil;
  if (!st || st.mission !== RAFT_ID || st.raftSetup) return [];
  st.raftSetup = true;
  return playerOrder(s)
    .filter((seat) => alive(s, seat.id))
    .map((seat) => F("raft-prisoner", { playerId: seat.id, actorId: seat.id }));
}

// ------------------------------------------------------------- rules

/** Crisis: a Disaster environment in play keeps threat on the main
 * scheme. */
export function fneCrisis(s: GameState) {
  return disastersInPlay(s).length > 0;
}
/** The cards whose crisis icon is in play, for effects that ignore it. */
export function fneCrisisSources(s: GameState) {
  return disastersInPlay(s).map((q) => q.id);
}
/** Uses (2 civilian counters): a Disaster environment enters play with
 * them. */
export function fneEnvironmentEntered(p: Piece) {
  if (DISASTERS.includes(p.code) && !p.counters) p.counters = 2;
}
/** Collapsing Bridge's Forced Response after threat is removed from it. */
export function fneThreatRemoved(
  s: GameState,
  p: Piece,
  removed: number,
): Effect[] {
  if (removed <= 0 || p.code !== BRIDGE || !active(s, p) || p.counters <= 0)
    return [];
  return [F("bridge", { id: p.id })];
}
/** Imprisoned: you cannot thwart, attack, or change to alter-ego form. */
export function fneImprisoned(s: GameState, playerId: string) {
  return (
    alive(s, playerId) &&
    seatView(s, playerId).player.inPlay.some(
      (q) => q.code === IMPRISONED && active(s, q),
    )
  );
}
/** Baron Zemo: each ally with threat on it is a Deceived minion while he
 * is in play. */
export function fneSyncDeceived(s: GameState) {
  const zemo = s.minions.some(
    (m) => m.code === P_ZEMO && active(s, m) && !m.pendingDefeat,
  );
  for (const m of [...s.minions]) {
    if (!m.fneDeceived) continue;
    if (zemo && (m.fneThreat || 0) > 0) {
      m.treatedAsMinion = true;
      continue;
    }
    // The ally goes back to its owner's play area.
    s.minions.splice(s.minions.indexOf(m), 1);
    delete m.fneDeceived;
    delete m.treatedAsMinion;
    const owner = s.players.find(
      (seat) => seat.id === (m.ownerId || m.engagedWith) && !seat.eliminated,
    );
    delete m.engagedWith;
    if (owner) seatView(s, owner.id).player.inPlay.push(m);
    else s.removed.push(m);
  }
  if (!zemo) return;
  for (const seat of playerOrder(s)) {
    if (!alive(s, seat.id)) continue;
    const view = seatView(s, seat.id).player;
    for (const p of [...view.inPlay]) {
      if (typeOf(p) !== "ally" || (p.fneThreat || 0) <= 0) continue;
      view.inPlay.splice(view.inPlay.indexOf(p), 1);
      p.treatedAsMinion = true;
      p.fneDeceived = true;
      p.ownerId ||= seat.id;
      p.engagedWith = seat.id;
      p.exhausted = false;
      s.minions.push(p);
    }
  }
}

// ------------------------------------------------------------ activations

function partThreeActivation(
  s: GameState,
  id: string,
  playerId: string,
  kind: "attack" | "scheme",
): Effect[] {
  const m = s.minions.find((q) => q.id === id);
  const a = s.attack;
  if (!m || !active(s, m) || kind !== "attack" || !a || a.attacker !== id)
    return [];
  switch (m.code) {
    case P_ABSORBING:
      return alive(s, playerId)
        ? [F("absorbing", { id, playerId, actorId: playerId })]
        : [];
    case P_PROXIMA:
      return alive(s, playerId)
        ? [F("proxima", { id, playerId, actorId: playerId })]
        : [];
    case P_RHINO:
      // Rhino's attacks gain overkill.
      a.overkill = true;
      return [];
    default:
      return [];
  }
}
function partThreeAfterAttack(s: GameState, r: FneAttackReceipt) {
  const out: [string, string, Effect[], string?][] = [];
  const m = s.minions.find((q) => q.id === r.attackerId);
  if (!m || !active(s, m) || !alive(s, r.playerId)) return out;
  if (m.code === P_DRANG)
    out.push([
      "drang",
      name(P_DRANG),
      [F("drang", { id: m.id, playerId: r.playerId, actorId: r.playerId })],
      m.id,
    ]);
  if (m.code === P_MYSTERIO) {
    const ids = (s.attack?.boostIds || []).filter(Boolean);
    if (ids.length)
      out.push([
        "mysterio",
        name(P_MYSTERIO),
        [
          F("deal-boosts", {
            ids,
            kind: "treachery",
            playerId: r.playerId,
            actorId: r.playerId,
          }),
        ],
        m.id,
      ]);
  }
  return out;
}
/** Master Key: after the villain schemes against you, its minion boost
 * cards are dealt to you facedown. */
function partThreeSchemed(s: GameState, id: string, playerId: string) {
  if (!s.villain || id !== s.villain.id || !alive(s, playerId)) return [];
  if (!attached(s, id, [MASTER_KEY]).length) return [];
  const ids = (s.scheming?.boostIds || []).filter(Boolean);
  return ids.length
    ? [F("deal-boosts", { ids, kind: "minion", playerId, actorId: playerId })]
    : [];
}
/** The Raft Breakout: each minion gains "When Defeated: Remove 1 threat
 * from the main scheme (2 threat instead if this minion is Elite)." */
function partThreeMinionDefeated(s: GameState, m: Piece): Effect[] {
  if (!raftActive(s) || s.scheme.code !== RAFT) return [];
  return [
    { type: "thwart", target: "main", amount: elite(m) ? 2 : 1, source: RAFT },
  ];
}

// ------------------------------------------------------------ actions

function partThreeActions(
  s: GameState,
  p: Piece,
  ports?: Pick<FearNoEvilPorts, "canPay" | "characterThwart">,
): Option[] | null {
  const playerId = s.activePlayerId;
  const hero = s.player.form === "hero";
  const canPay = (cost: number, req: Resource[]) =>
    !ports || ports.canPay(s, cost, req);
  if (
    DISASTERS.includes(p.code) &&
    (s.environments || []).some((q) => q.id === p.id)
  ) {
    if (!hero || !active(s, p)) return [];
    const res = DISASTER_RESOURCE[p.code];
    const out: Option[] = [];
    if (canPay(2, [res, res]))
      out.push(
        option(
          "disaster-pay",
          `Hero Action · spend ${res} ${res}: remove 1 civilian counter`,
          [F("disaster-pay", { id: p.id, actorId: playerId })],
          p.code,
        ),
      );
    for (const target of readyCharacters(s, playerId))
      out.push(
        option(
          `disaster-exhaust:${target}`,
          `Hero Action · exhaust ${target.startsWith("hero:") ? "your hero" : name(findCharacter(s, target) || target)}: remove civilian counters`,
          [F("disaster-exhaust", { id: p.id, target, actorId: playerId })],
          p.code,
        ),
      );
    return out;
  }
  if (p.code === IMPRISONED && s.player.inPlay.some((q) => q.id === p.id)) {
    if (!hero || !active(s, p)) return [];
    const out: Option[] = [];
    if (canPay(3, []))
      out.push(
        option(
          "imprisoned-pay",
          "Hero Action · spend 3 resources: discard Imprisoned",
          [F("imprisoned-pay", { id: p.id, actorId: playerId })],
          p.code,
        ),
      );
    const total = readyCharacters(s, playerId).reduce(
      (n, t) => n + (ports ? ports.characterThwart(s, t) : 1),
      0,
    );
    if (total >= 3)
      out.push(
        option(
          "imprisoned-exhaust",
          "Hero Action · exhaust characters with 3 THW: discard Imprisoned",
          [
            F("imprisoned-exhaust", {
              id: p.id,
              chosen: [],
              actorId: playerId,
            }),
          ],
          p.code,
        ),
      );
    return out;
  }
  return null;
}
const DISASTER_RESOURCE: Record<string, Resource> = {
  "60177": "mental",
  "60178": "energy",
  "60179": "physical",
};
/** The ready hero and allies a player controls. */
function readyCharacters(s: GameState, playerId: string) {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId).player;
  return [
    ...(view.form === "hero" && !view.exhausted ? [identityOf(playerId)] : []),
    ...allies(s, playerId)
      .filter((q) => !q.exhausted)
      .map((q) => q.id),
  ];
}
function partThreeActionSource(s: GameState, id: string): Piece | undefined {
  return (
    (s.environments || []).find(
      (p) => p.id === id && DISASTERS.includes(p.code),
    ) || s.player.inPlay.find((p) => p.id === id && p.code === IMPRISONED)
  );
}

// ------------------------------------------------------------ reveals

function partThreeReveal(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case P_ZEMO:
      return [F("zemo-deceive", { playerId, actorId: playerId })];
    case PERIL:
      return [F("peril", { playerId, actorId: playerId })];
    default:
      return PART_THREE_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}
function partThreeBoost(s: GameState, p: Piece): Effect[] | null {
  const playerId = boostPlayer(s);
  switch (p.code) {
    case P_RHINO: {
      const a = activation(s);
      return a ? [{ type: "status", target: a.attacker, status: "tough" }] : [];
    }
    case PERIL:
      return disastersInPlay(s).length
        ? [F("civilian-add", { actorId: playerId })]
        : [];
    case IMPRISONED:
      return alive(s, playerId)
        ? [F("reveal-boost", { id: p.id, playerId, actorId: playerId })]
        : [];
    default:
      return PART_THREE_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}

// ------------------------------------------------------------ resolver

function resolvePartThree(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  switch (e.type) {
    case "fne:raft-prisoner": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const minion = discardUntil(
        s,
        ports,
        (q) => typeOf(q) === "minion" && prisoner(q),
      );
      if (!minion) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (q) => q.id !== minion.id,
      );
      ports.log(
        s,
        `The Raft Breakout: ${name(minion)} escapes toward ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      ports.reveal(s, minion, playerId);
      return true;
    }
    case "fne:deal-boosts": {
      // Master Key's minions and Mysterio's treacheries: that activation's
      // boost cards are dealt facedown instead of discarded.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      for (const id of (e.ids as string[]) || []) {
        const p =
          s.resolving.find((q) => q.id === id) ||
          s.encounter.discard.find((q) => q.id === id);
        if (!p || typeOf(p) !== String(e.kind)) continue;
        s.resolving = s.resolving.filter((q) => q.id !== p.id);
        ports.dealFacedown(s, p, playerId);
        ports.log(
          s,
          `${name(p)} is dealt to ${ports.heroName(s, playerId)} as a facedown encounter card.`,
          "bad",
        );
      }
      return true;
    }
    case "fne:absorbing": {
      // Tuck the top card of your deck under Absorbing Man; +1 ATK for each
      // resource type on the cards tucked under him.
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !s.attack || s.attack.attacker !== m.id || !alive(s, playerId))
        return true;
      const top = seatView(s, playerId).player.deck.shift();
      if (top) {
        (m.storedCards ||= []).push(top);
        ports.log(s, `Absorbing Man absorbs ${name(top)}.`, "bad");
      }
      const types = resourceTypes(m.storedCards || []);
      if (types) {
        addAttackModifier(s, m.id, types);
        ports.log(s, `Absorbing Man gets +${types} ATK for this attack.`);
      }
      return true;
    }
    case "fne:proxima": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m || !s.attack || s.attack.attacker !== m.id) return true;
      ports.choose(
        s,
        name(P_PROXIMA),
        "Proxima Midnight attacks you. Choose:",
        [
          option("threat", "Place 1 threat on the main scheme", [
            { type: "threat", target: "main", amount: 1 },
          ]),
          option("atk", "She gets +2 ATK for this attack", [
            F("proxima-atk", { id: m.id }),
          ]),
        ],
      );
      return true;
    }
    case "fne:proxima-atk":
      addAttackModifier(s, String(e.id), 2);
      return true;
    case "fne:drang": {
      // A barrage counter, then 1 indirect damage for each.
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !alive(s, playerId)) return true;
      m.counters = (m.counters || 0) + 1;
      ports.log(s, `Drang gains a barrage counter (${m.counters}).`, "bad");
      ports.indirect(s, playerId, m.counters, m.id, name(P_DRANG));
      return true;
    }
    case "fne:zemo-deceive": {
      // Place 1 threat on an ally without threat on it.
      const candidates = allAllies(s).filter(({ p }) => !(p.fneThreat || 0));
      if (!candidates.length) return true;
      if (candidates.length === 1)
        ports.queue(s, F("deceive", { id: candidates[0].p.id }));
      else
        ports.choose(
          s,
          name(P_ZEMO),
          "Place 1 threat on an ally without threat on it. It becomes a Deceived minion engaged with its controller.",
          candidates.map(({ p, playerId }) =>
            option(
              p.id,
              `${name(p)} (${ports.heroName(s, playerId)})`,
              [F("deceive", { id: p.id })],
              p.code,
            ),
          ),
        );
      return true;
    }
    case "fne:deceive": {
      const p = findCharacter(s, String(e.id));
      if (!p || typeOf(p) !== "ally") return true;
      p.fneThreat = (p.fneThreat || 0) + 1;
      ports.log(
        s,
        `Baron Zemo: ${name(p)} is Deceived and engages its controller.`,
        "bad",
      );
      fneSyncDeceived(s);
      return true;
    }
    case "fne:disaster-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        2,
        [
          DISASTER_RESOURCE[findEnvCode(s, e.id)],
          DISASTER_RESOURCE[findEnvCode(s, e.id)],
        ],
        [F("civilians", { id: e.id, n: 1 })],
        name(findEnvCode(s, e.id)),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      return true;
    }
    case "fne:disaster-exhaust": {
      const env = (s.environments || []).find((q) => q.id === e.id);
      const target = String(e.target);
      if (!env) return true;
      const playerId = target.startsWith("hero:")
        ? target.slice(5)
        : allyOwner(s, target);
      if (!playerId || !readyCharacters(s, playerId).includes(target))
        return true;
      const doubled =
        env.code === "60177"
          ? ports.characterTrait(s, target, "Mystic")
          : env.code === "60178"
            ? ports.characterTrait(s, target, "Aerial")
            : target.startsWith("hero:")
              ? !!seatView(s, playerId).player.tough
              : !!findCharacter(s, target)?.tough;
      ports.queue(
        s,
        target.startsWith("hero:")
          ? { type: "exhaust", id: "hero", actorId: playerId }
          : { type: "exhaust", id: target },
        F("civilians", { id: env.id, n: doubled ? 2 : 1 }),
      );
      return true;
    }
    case "fne:civilians": {
      // Remove civilian counters; Uses: with none left, it is discarded.
      const env = (s.environments || []).find((q) => q.id === e.id);
      if (!env) return true;
      const n = Math.min(Number(e.n) || 1, env.counters || 0);
      env.counters = Math.max(0, (env.counters || 0) - n);
      ports.log(
        s,
        `${name(env)}: ${plural(n, "civilian counter")} removed (${env.counters} left).`,
        "good",
      );
      if (!env.counters) ports.discardPiece(s, env.id);
      return true;
    }
    case "fne:civilian-add": {
      // Bystanders in Peril: 1 civilian counter on a Disaster environment.
      const list = disastersInPlay(s);
      if (!list.length) return true;
      if (list.length === 1) {
        list[0].counters = (list[0].counters || 0) + 1;
        ports.log(
          s,
          `${name(list[0])} gains a civilian counter (${list[0].counters}).`,
          "bad",
        );
        return true;
      }
      ports.choose(
        s,
        name(PERIL),
        "Place 1 civilian counter on a Disaster environment.",
        list.map((q) =>
          option(q.id, name(q), [F("civilian-on", { id: q.id })], q.code),
        ),
      );
      return true;
    }
    case "fne:civilian-on": {
      const env = (s.environments || []).find((q) => q.id === e.id);
      if (!env) return true;
      env.counters = (env.counters || 0) + 1;
      ports.log(
        s,
        `${name(env)} gains a civilian counter (${env.counters}).`,
        "bad",
      );
      return true;
    }
    case "fne:peril": {
      // Bystanders in Peril: a civilian counter, or reveal a Disaster.
      const playerId = String(e.playerId);
      if (disastersInPlay(s).length) {
        ports.queue(s, F("civilian-add", { actorId: playerId }));
        return true;
      }
      const { piece, fromDeck } = findEncounter(s, (q) =>
        DISASTERS.includes(q.code),
      );
      if (piece) {
        s.encounter.deck = s.encounter.deck.filter((q) => q.id !== piece.id);
        s.encounter.discard = s.encounter.discard.filter(
          (q) => q.id !== piece.id,
        );
        delete s.encounter.knownTop;
      }
      if (fromDeck) ports.shuffleEncounter(s);
      if (piece)
        ports.reveal(s, piece, alive(s, playerId) ? playerId : s.firstPlayerId);
      return true;
    }
    case "fne:bridge": {
      // Collapsing Bridge: 1 threat back after threat is removed from it.
      const p = s.sideSchemes.find((q) => q.id === e.id);
      if (!p) return true;
      p.counters += 1;
      ports.log(s, "Collapsing Bridge: 1 threat is placed back on it.", "bad");
      return true;
    }
    case "fne:imprisoned-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        3,
        [],
        [F("discard-imprisoned", { id: e.id })],
        name(IMPRISONED),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      return true;
    }
    case "fne:imprisoned-exhaust": {
      // Exhaust characters you control with a total THW of 3 or more.
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) return true;
      const playerId = s.activePlayerId;
      const chosen = (e.chosen as string[]) || [];
      const total = chosen.reduce((n, t) => n + ports.characterThwart(s, t), 0);
      if (total >= 3) {
        ports.queue(
          s,
          ...chosen.map((t) =>
            t.startsWith("hero:")
              ? { type: "exhaust", id: "hero", actorId: playerId }
              : { type: "exhaust", id: t },
          ),
          F("discard-imprisoned", { id: p.id }),
        );
        return true;
      }
      const rest = readyCharacters(s, playerId).filter(
        (t) => !chosen.includes(t) && ports.characterThwart(s, t) > 0,
      );
      const reachable =
        total + rest.reduce((n, t) => n + ports.characterThwart(s, t), 0);
      if (reachable < 3) return true;
      ports.choose(
        s,
        name(IMPRISONED),
        `Choose characters to exhaust: ${total} of 3 THW so far.`,
        [
          ...rest.map((t) =>
            option(
              t,
              `${characterName(s, t, ports)} (THW ${ports.characterThwart(s, t)})`,
              [F("imprisoned-exhaust", { ...e, chosen: [...chosen, t] })],
            ),
          ),
          option("cancel", "Stop: exhaust nothing", []),
        ],
      );
      return true;
    }
    case "fne:discard-imprisoned": {
      const owner = playerOrder(s).find((seat) =>
        seatView(s, seat.id).player.inPlay.some((q) => q.id === e.id),
      );
      if (!owner) return true;
      ports.log(s, "Imprisoned is discarded.", "good");
      ports.discardPiece(s, String(e.id));
      return true;
    }
    case "fne:reveal-boost": {
      // Imprisoned's boost: reveal this card.
      const playerId = String(e.playerId);
      const p =
        s.resolving.find((q) => q.id === e.id) ||
        s.encounter.discard.find((q) => q.id === e.id);
      if (!p || !alive(s, playerId)) return true;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      s.encounter.discard = s.encounter.discard.filter((q) => q.id !== p.id);
      ports.reveal(s, p, playerId);
      return true;
    }
    default:
      return false;
  }
}
const findEnvCode = (s: GameState, id: unknown) =>
  (s.environments || []).find((q) => q.id === id)?.code || "";

// ============================================================ part four

/** Fear No Evil, part four: the Protection Racket mission, a separate main
 * scheme in each player's play area. */

type RacketScheme = { code: string; threat: number; index: number };
const racket = (s: GameState) =>
  s.fearNoEvil?.mission === RACKET_ID ? s.fearNoEvil.racket : undefined;
/** A player's main scheme, wherever the focus is. */
function racketScheme(
  s: GameState,
  playerId: string,
): RacketScheme | undefined {
  const r = racket(s);
  if (!r || !r.schemes[playerId]) return undefined;
  return r.focus === playerId ? s.scheme : r.schemes[playerId];
}
const racketCode = (s: GameState, playerId: string | undefined) =>
  playerId ? racketScheme(s, playerId)?.code : undefined;
/** The player's main scheme becomes the native s.scheme. */
function racketFocus(s: GameState, playerId: string) {
  const r = racket(s);
  if (!r || r.focus === playerId || !r.schemes[playerId]) return;
  r.schemes[r.focus] = { ...s.scheme };
  s.scheme = { ...r.schemes[playerId] };
  r.focus = playerId;
}
onSeatActivated((s) => {
  if (racket(s)) racketFocus(s, s.activePlayerId);
});
/** Run fn with another player's main scheme native, then restore. */
export function withRacketFocus<R>(
  s: GameState,
  playerId: string,
  fn: () => R,
): R {
  const r = racket(s);
  if (!r || r.focus === playerId || !r.schemes[playerId]) return fn();
  const previous = r.focus;
  racketFocus(s, playerId);
  try {
    return fn();
  } finally {
    racketFocus(s, previous);
  }
}
/** The target id of another player's main scheme. */
export function fneRacketTarget(target: string | undefined) {
  return target?.startsWith("racket:") ? target.slice(7) : undefined;
}
/** The main schemes out of focus are legal targets too. */
export function fneRacketTargets(s: GameState, thwarting: boolean) {
  const r = racket(s);
  if (!r) return [];
  return playerOrder(s)
    .filter((seat) => seat.id !== r.focus && r.schemes[seat.id])
    .filter((seat) => !thwarting || r.schemes[seat.id].threat > 0)
    .map((seat) => ({
      id: `racket:${seat.id}`,
      label: `${name(r.schemes[seat.id].code)} (${r.names?.[seat.id] || seat.id})`,
      code: r.schemes[seat.id].code,
    }));
}
/** The threat on a main scheme out of focus. */
export function fneRacketThreat(s: GameState, target: string) {
  const playerId = fneRacketTarget(target);
  return playerId ? racketScheme(s, playerId)?.threat || 0 : 0;
}
/** Protection Racket's main schemes complete at 10 threat. */
export function fneMainLimit(s: GameState): number | undefined {
  return racket(s) && RACKET_SCHEMES.includes(s.scheme.code) ? 10 : undefined;
}
/** Step one of the villain phase: each main scheme gains the same threat. */
export function fneStepOne(s: GameState, amount: number): Effect[] {
  return racket(s) && amount > 0 ? [F("racket-step-one", { amount })] : [];
}
/** The other players' main schemes, for the interface. */
export function fneRacketOthers(s: GameState) {
  const r = racket(s);
  if (!r) return [];
  return playerOrder(s)
    .filter((seat) => seat.id !== r.focus && r.schemes[seat.id])
    .map((seat) => ({
      playerId: seat.id,
      name: r.names?.[seat.id] || seat.id,
      code: r.schemes[seat.id].code,
      threat: r.schemes[seat.id].threat,
    }));
}
/** Protection Racket: whose play area the shown main scheme is in, and
 * the other players' main schemes with their threat. */
export function fneRacketNote(s: GameState) {
  const r = racket(s);
  if (!r) return "";
  return [
    `In ${r.names?.[r.focus] || r.focus}'s play area`,
    ...fneRacketOthers(s).map(
      (o) => `${o.name}: ${name(o.code)}, ${o.threat} of 10 threat`,
    ),
  ].join(" · ");
}
/** Threat on a player's main scheme (Protection Racket: their own; the
 * focused one through the native threat effect). */
export function fneMainSchemeThreat(
  s: GameState,
  playerId: string,
  n: number,
): Effect[] {
  return racketThreat(s, playerId, n);
}
/** Threat on a player's main scheme; the focused one through the native
 * threat effect. */
function racketThreat(s: GameState, playerId: string, n: number): Effect[] {
  if (n <= 0) return [];
  const r = racket(s);
  if (!r || r.focus === playerId)
    return [{ type: "threat", target: "main", amount: n }];
  return [F("racket-threat", { playerId, amount: n })];
}

// ------------------------------------------------------------- setup

/** Each player chooses a Protection Racket main scheme (at random in
 * expert mode); the others are set aside. */
function partFourSetup(s: GameState, ports: FearNoEvilPorts) {
  const st = s.fearNoEvil!;
  if (st.mission !== RACKET_ID) return;
  const pool = expert(s)
    ? ports.shuffle(s, [...RACKET_SCHEMES])
    : [...RACKET_SCHEMES];
  const schemes: Record<string, RacketScheme> = {};
  const names: Record<string, string> = {};
  for (const seat of playerOrder(s)) {
    const code = pool.shift()!;
    schemes[seat.id] = { code, threat: 0, index: s.scheme.index };
    names[seat.id] = ports.heroName(s, seat.id);
  }
  st.racket = {
    focus: s.activePlayerId,
    schemes,
    names,
    setAside: pool,
    chosen: expert(s),
  };
  s.scheme = { ...schemes[s.activePlayerId] };
  // Shop Proprietor, the set's ally, is shuffled into the encounter deck; it
  // belongs to no player until it enters play.
  const proprietor = ports.makePiece(s, PROPRIETOR);
  delete proprietor.ownerId;
  s.encounter.deck = ports.shuffle(s, [...s.encounter.deck, proprietor]);
  ports.log(
    s,
    expert(s)
      ? `Protection Racket: ${playerOrder(s)
          .map(
            (seat) => `${names[seat.id]} faces ${name(schemes[seat.id].code)}`,
          )
          .join("; ")}.`
      : "Protection Racket: each player chooses a main scheme for their play area.",
  );
}
/** Standard: each player chooses their main scheme, in player order. */
function racketChoices(s: GameState): Effect[] {
  const r = racket(s);
  if (!r || r.chosen) return [];
  r.chosen = true;
  return playerOrder(s).map((seat) =>
    F("racket-choose", { playerId: seat.id, actorId: seat.id }),
  );
}

// ------------------------------------------------------------- rules

function partFourCheck(s: GameState, ports: FearNoEvilPorts) {
  const r = racket(s);
  if (!r || over(s)) return;
  if (s.players.some((seat) => seat.eliminated)) {
    ports.endGame(
      s,
      false,
      "A player is eliminated: the Protection Racket takes the neighborhood.",
    );
    return;
  }
  for (const seat of playerOrder(s)) {
    const scheme = racketScheme(s, seat.id);
    if (seat.id !== r.focus && scheme && scheme.threat >= 10) {
      ports.endGame(
        s,
        false,
        `${name(scheme.code)} is completed: the Protection Racket wins.`,
      );
      return;
    }
  }
  // Shop Proprietor: 4 threat on its controller's main scheme as it leaves.
  for (const [id, playerId] of Object.entries(r.proprietors || {})) {
    if (findCharacter(s, id)) continue;
    delete r.proprietors![id];
    for (const seat of s.players) {
      const view = seatView(s, seat.id).player;
      const i = view.discard.findIndex((q) => q.id === id);
      if (i >= 0) s.encounter.discard.push(...view.discard.splice(i, 1));
    }
    ports.log(
      s,
      "Shop Proprietor leaves play: 4 threat on the main scheme in its play area.",
      "bad",
    );
    ports.queue(s, ...racketThreat(s, playerId, 4));
  }
}
function partFourSurge(s: GameState, p: Piece) {
  return p.code === PROPRIETOR || p.code === VENUE;
}
/** Pawn Shop Showdown: the first upgrade played into this play area each
 * round costs 1 less. */
export function fneCostReduction(s: GameState, p: { code: string }) {
  const r = racket(s);
  if (!r || typeOf(p.code) !== "upgrade") return 0;
  const playerId = s.activePlayerId;
  return racketCode(s, playerId) === PAWN_SHOP && r.pawn?.[playerId] !== s.round
    ? 1
    : 0;
}
/** A player card played into play: Pawn Shop Showdown's upgrades. */
export function fneCardPlayed(s: GameState, p: Piece, playerId: string) {
  const r = racket(s);
  if (!r || typeOf(p) !== "upgrade" || racketCode(s, playerId) !== PAWN_SHOP)
    return [];
  (r.pawn ||= {})[playerId] = s.round;
  return [F("pawn", { playerId, id: p.id })];
}
/** An encounter attachment attaches to a character in a play area. */
export function fneAttached(s: GameState, p: Piece, target: string): Effect[] {
  if (!racket(s) || typeOf(p) !== "attachment") return [];
  const playerId = target.startsWith("hero:")
    ? target.slice(5)
    : allyOwner(s, target) ||
      s.minions.find((m) => m.id === target)?.engagedWith;
  return playerId && racketCode(s, playerId) === PAWN_SHOP
    ? [F("pawn", { playerId, id: p.id })]
    : [];
}
/** Hung Out to Dry: an ally enters play in this play area. */
export function fneAllyEntered(s: GameState, p: Piece): Effect[] {
  const playerId = allyOwner(s, p.id);
  return playerId && racketCode(s, playerId) === HUNG_OUT
    ? [F("hung-out", { id: p.id, playerId })]
    : [];
}
function racketMinionEntered(s: GameState, p: Piece): Effect[] {
  return p.engagedWith && racketCode(s, p.engagedWith) === HUNG_OUT
    ? [F("hung-out", { id: p.id, playerId: p.engagedWith })]
    : [];
}
/** The play area of a character about to take damage: its controller's
 * for an ally, the engaged player's for a minion. */
export function fneDamageArea(
  s: GameState,
  target: string,
): { playerId: string; kind: "ally" | "minion" } | undefined {
  if (!racket(s)) return undefined;
  const ally = findCharacter(s, target);
  if (ally && typeOf(ally) === "ally") {
    const playerId = allyOwner(s, target);
    return playerId ? { playerId, kind: "ally" } : undefined;
  }
  const minion = s.minions.find((m) => m.id === target);
  return minion?.engagedWith
    ? { playerId: minion.engagedWith, kind: "minion" }
    : undefined;
}
/** Damage dealt: Bull in a China Shop's and Man-Bull's excess damage. */
export function fneDamageDealt(
  s: GameState,
  target: string,
  source: string,
  attack: boolean,
  excess: number,
  area?: { playerId: string; kind: "ally" | "minion" },
): Effect[] {
  if (excess <= 0) return [];
  const effects: Effect[] = [];
  // Bull in a China Shop: an ally (in expert mode, an ally or a minion) in
  // this play area.
  if (
    area &&
    racketCode(s, area.playerId) === CHINA_SHOP &&
    (area.kind === "ally" || expert(s))
  )
    effects.push(F("china-shop", { playerId: area.playerId, amount: excess }));
  if (attack) {
    const attacker = s.minions.find((m) => m.id === source);
    // Man-Bull: threat equal to the excess damage of his attack.
    if (attacker?.code === MAN_BULL && active(s, attacker))
      effects.push(
        F("man-bull", {
          playerId: attacker.engagedWith || s.activePlayerId,
          amount: excess,
        }),
      );
    // Man-Bull's boost: the same for the activation it boosted.
    const a = s.attack;
    if (a?.fneManBull && a.attacker === source)
      effects.push(
        F("man-bull", {
          playerId: a.originalPlayerId || s.activePlayerId,
          amount: excess * a.fneManBull,
        }),
      );
  }
  return effects;
}

// ------------------------------------------------------------ activations

function partFourAfterAttack(s: GameState, r: FneAttackReceipt) {
  const out: [string, string, Effect[], string?][] = [];
  const rk = racket(s);
  if (!rk || !alive(s, r.playerId)) return out;
  const code = racketCode(s, r.playerId);
  // Battle in the Bodega: a character in this play area was attacked.
  if (code === BODEGA) {
    const key = `${s.round}:${s.phase}`;
    if (expert(s) || rk.bodega?.[r.playerId] !== key)
      out.push([
        "bodega",
        name(BODEGA),
        [
          F("bodega", {
            playerId: r.playerId,
            attackerId: r.attackerId,
            key,
            actorId: r.playerId,
          }),
        ],
      ]);
  }
  // A Slice of the Pizza Dough: a minion in this play area defeated a
  // character.
  const m = s.minions.find((q) => q.id === r.attackerId);
  if (
    r.defeatedAlly &&
    m?.engagedWith &&
    racketCode(s, m.engagedWith) === PIZZA
  )
    out.push([
      "pizza",
      name(PIZZA),
      [F("pizza", { playerId: m.engagedWith, character: m.id })],
    ]);
  return out;
}
/** A Slice of the Pizza Dough: a character in this play area defeated a
 * minion or a side scheme. */
function racketDefeated(s: GameState, source: string | undefined): Effect[] {
  if (!racket(s) || !source) return [];
  const playerId =
    source === "hero"
      ? s.activePlayerId
      : source.startsWith("hero:")
        ? source.slice(5)
        : allyOwner(s, source);
  if (!playerId || racketCode(s, playerId) !== PIZZA) return [];
  const character =
    source === "hero" || source.startsWith("hero:")
      ? identityOf(playerId)
      : source;
  return [F("pizza", { playerId, character })];
}

// ------------------------------------------------------------ reveals

function partFourReveal(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case PROPRIETOR:
      return [F("proprietor", { id: p.id, playerId, actorId: playerId })];
    case VENUE:
      return [F("venue", { playerId, actorId: playerId })];
    default:
      return PART_FOUR_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}
function partFourBoost(s: GameState, p: Piece): Effect[] | null {
  const playerId = boostPlayer(s);
  switch (p.code) {
    case MAN_BULL:
      return s.attack ? [F("man-bull-boost")] : [];
    case VENUE:
      return [F("venue", { playerId, actorId: playerId })];
    default:
      return PART_FOUR_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}

// ------------------------------------------------------------ resolver

function resolvePartFour(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  const r = racket(s);
  switch (e.type) {
    case "fne:racket-choose": {
      // Standard: choose your main scheme among those not yet chosen.
      const playerId = String(e.playerId);
      if (!r || !r.schemes[playerId]) return true;
      const current = racketScheme(s, playerId)!.code;
      const choices = [current, ...r.setAside];
      ports.choose(
        s,
        "Protection Racket",
        `${r.names?.[playerId] || playerId}: choose the main scheme for your play area.`,
        choices.map((code) =>
          option(code, name(code), [F("racket-set", { playerId, code })], code),
        ),
      );
      return true;
    }
    case "fne:racket-set": {
      const playerId = String(e.playerId);
      const scheme = r && racketScheme(s, playerId);
      if (!r || !scheme) return true;
      const code = String(e.code);
      if (code !== scheme.code) {
        r.setAside = [...r.setAside.filter((c) => c !== code), scheme.code];
        scheme.code = code;
      }
      ports.log(
        s,
        `${r.names?.[playerId] || playerId} protects ${name(code)}.`,
      );
      return true;
    }
    case "fne:racket-step-one": {
      // Each main scheme out of focus gains the same threat.
      if (!r) return true;
      for (const seat of playerOrder(s)) {
        if (seat.id === r.focus || !r.schemes[seat.id]) continue;
        r.schemes[seat.id].threat += Number(e.amount) || 0;
        ports.log(
          s,
          `${name(r.schemes[seat.id].code)} gains ${e.amount} threat (${r.schemes[seat.id].threat} of 10).`,
          "bad",
        );
      }
      return true;
    }
    case "fne:racket-threat": {
      const playerId = String(e.playerId);
      if (!r || !r.schemes[playerId]) return true;
      if (r.focus === playerId) {
        ports.queue(s, { type: "threat", target: "main", amount: e.amount });
        return true;
      }
      r.schemes[playerId].threat += Number(e.amount) || 0;
      ports.log(
        s,
        `${name(r.schemes[playerId].code)} gains ${e.amount} threat (${r.schemes[playerId].threat} of 10).`,
        "bad",
      );
      return true;
    }
    case "fne:bodega": {
      // 1 damage to the attacker and 1 threat here.
      const playerId = String(e.playerId);
      if (!r || !alive(s, playerId)) return true;
      if (!expert(s)) {
        if (r.bodega?.[playerId] === e.key) return true;
        (r.bodega ||= {})[playerId] = String(e.key);
      }
      const attacker = String(e.attackerId);
      ports.queue(
        s,
        ...(enemyIds(s).includes(attacker)
          ? [
              {
                type: "damage",
                target: attacker,
                amount: 1,
                source: BODEGA,
                origin: "encounter",
              },
            ]
          : []),
        ...racketThreat(s, playerId, 1),
      );
      return true;
    }
    case "fne:china-shop":
      ports.log(
        s,
        `Bull in a China Shop: ${e.amount} excess damage becomes threat.`,
        "bad",
      );
      ports.queue(s, ...racketThreat(s, String(e.playerId), Number(e.amount)));
      return true;
    case "fne:man-bull":
      ports.log(
        s,
        `Man-Bull: ${e.amount} excess damage becomes threat on the main scheme.`,
        "bad",
      );
      ports.queue(
        s,
        ...(r
          ? racketThreat(s, String(e.playerId), Number(e.amount))
          : [{ type: "threat", target: "main", amount: e.amount }]),
      );
      return true;
    case "fne:man-bull-boost": {
      const a = s.attack;
      if (a) a.fneManBull = (a.fneManBull || 0) + 1;
      return true;
    }
    case "fne:hung-out": {
      // 1 damage to the character entering play, 1 threat here.
      const playerId = String(e.playerId);
      const id = String(e.id);
      const present =
        !!findCharacter(s, id) || s.minions.some((m) => m.id === id);
      ports.queue(
        s,
        ...(present
          ? [
              {
                type: "damage",
                target: id,
                amount: 1,
                source: HUNG_OUT,
                origin: "encounter",
              },
            ]
          : []),
        ...racketThreat(s, playerId, 1),
      );
      return true;
    }
    case "fne:pawn":
      ports.queue(s, ...racketThreat(s, String(e.playerId), 1));
      return true;
    case "fne:pizza": {
      // Heal 1 damage from the defeating character, 1 threat here.
      const playerId = String(e.playerId);
      const character = String(e.character);
      ports.queue(
        s,
        {
          type: "heal",
          target: character.startsWith("hero:") ? "hero" : character,
          amount: 1,
          actorId: playerId,
        },
        ...racketThreat(s, playerId, 1),
      );
      return true;
    }
    case "fne:proprietor": {
      // Shop Proprietor enters play under your control.
      const playerId = String(e.playerId);
      const p = s.resolving.find((q) => q.id === e.id);
      if (!p || !alive(s, playerId)) return true;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      delete p.ownerId;
      seatView(s, playerId).player.inPlay.push(p);
      if (r) (r.proprietors ||= {})[p.id] = playerId;
      ports.log(
        s,
        `Shop Proprietor joins ${ports.heroName(s, playerId)}.`,
        "good",
      );
      ports.queue(s, ...fneAllyEntered(s, p));
      return true;
    }
    case "fne:venue": {
      // Swap your main scheme with a random set-aside one; its threat
      // moves, and attachments on the old one are discarded.
      const playerId = String(e.playerId);
      const scheme = r && racketScheme(s, playerId);
      if (!r || !scheme || !r.setAside.length) return true;
      const [next] = ports.shuffle(s, [...r.setAside]);
      r.setAside = [...r.setAside.filter((c) => c !== next), scheme.code];
      const old = scheme.code;
      scheme.code = next;
      if (r.focus === playerId)
        for (const a of s.attachments.filter((q) =>
          ["main", `main:${old}`].includes(q.attachedTo || ""),
        ))
          ports.discardPiece(s, a.id);
      ports.log(
        s,
        `Change of Venue: ${name(old)} gives way to ${name(next)}, with its ${scheme.threat} threat.`,
        "bad",
      );
      return true;
    }
    default:
      return false;
  }
}

// ============================================================ part five

/** Fear No Evil, part five: the Kingpin scenario. Kingpin cannot be dealt
 * damage on his first side; each defeated minion garners Public Support,
 * and enough of it flips him and advances the main scheme to Endgame. */

const kingpinState = (s: GameState) =>
  s.fearNoEvil?.mission === KINGPIN_ID ? s.fearNoEvil.kingpin : undefined;
/** The Kingpin scenario: not a mission, and played without an Underling. */
export const fneKingpinScenario = (villainId: string) =>
  villainId === KINGPIN_ID;
/** Kingpin on his first side cannot be dealt damage or have upgrades
 * attached, and schemes instead of attacking. */
const kingpinShielded = (s: GameState) =>
  !!kingpinState(s) &&
  !!s.villain &&
  [KINGPIN_A1, KINGPIN_B1].includes(s.villain.code) &&
  active(s, s.villain);
const martialArtist = (s: GameState) =>
  !!s.villain && printedTraits(s.villain.code).includes("Martial Artist");
const publicSupport = (s: GameState) =>
  (s.environments || []).find(
    (q) => q.code === SUPPORT_LOW || q.code === SUPPORT_HIGH,
  );
/** Public Support flips Kingpin at 2 support counters per player, plus 2. */
const supportNeeded = (s: GameState) => 2 * s.playerCount + 2;
const isUnderlingMinion = (p: Piece) =>
  typeOf(p) === "minion" && printedTraits(p).includes("Underling");
const setCode = (p: Piece) => def(p)?.set_code || "";

/** Put the Kingpin scenario's state in place: Kingpin (A1) in standard
 * mode, (B1) in expert mode, with no Underling. */
export function fneInitKingpin(s: GameState) {
  s.fearNoEvil = {
    mission: KINGPIN_ID,
    codes: [s.villain.code],
    speed: 0,
    setAside: [],
    kingpin: {
      main: {
        id: GAMBIT_ACTION_ID,
        code: GAMBIT,
        exhausted: false,
        damage: 0,
        counters: 0,
        tough: false,
        stunned: false,
        confused: false,
      },
      sets: {},
    },
  };
}
/** Setup: each player's nemesis set is set aside as physical cards, and
 * The King's Gambit puts Public Support into play, Low side faceup. */
function partFiveSetup(s: GameState, ports: FearNoEvilPorts) {
  const k = kingpinState(s);
  if (!k) return;
  for (const seat of playerOrder(s)) {
    const set = ports.setAsideNemesis(s, seat.id);
    if (set) k.sets[seat.id] = set;
  }
  const support = ports.makePiece(s, SUPPORT_LOW);
  delete support.ownerId;
  support.counters = 0;
  ports.putEnvironment(s, support);
  ports.log(
    s,
    "The King's Gambit: Public Support enters play, Low side faceup.",
  );
}
/** Setup: each player reveals their set-aside nemesis minion. */
function kingpinSetupReveals(s: GameState): Effect[] {
  const k = kingpinState(s);
  if (!k || k.setup) return [];
  k.setup = true;
  return playerOrder(s)
    .filter((seat) => alive(s, seat.id))
    .map((seat) =>
      F("kp-nemesis-setup", { playerId: seat.id, actorId: seat.id }),
    );
}

// --------------------------------------------------------- nemesis cards

/** A player's set-aside nemesis cards. */
function setAsideNemesis(s: GameState, playerId: string) {
  if (!alive(s, playerId)) return [];
  return (seatView(s, playerId).player.setAside || []).filter((p) =>
    setCode(p).endsWith("_nemesis"),
  );
}
function takeSetAside(s: GameState, playerId: string, id: string) {
  const player = seatView(s, playerId).player;
  const p = (player.setAside || []).find((q) => q.id === id);
  if (p) player.setAside = (player.setAside || []).filter((q) => q !== p);
  return p;
}
/** The player's nemesis minion: the first minion of their nemesis set. */
function nemesisMinionCode(s: GameState, playerId: string) {
  const set = kingpinState(s)?.sets[playerId];
  if (!set) return undefined;
  return [...definitions.values()]
    .filter((c) => c.set_code === set && c.type_code === "minion")
    .map((c) => c.code)
    .sort()[0];
}
const nemesisMinionInPlay = (s: GameState, playerId: string) => {
  const code = nemesisMinionCode(s, playerId);
  return code ? s.minions.find((m) => m.code === code) : undefined;
};
/** Find a card of the player's that is not in play: in the encounter deck,
 * its discard pile or their set-aside nemesis cards. It leaves that area,
 * and a searched encounter deck is shuffled. */
function findOutOfPlay(
  s: GameState,
  playerId: string,
  test: (p: Piece) => boolean,
  ports: FearNoEvilPorts,
): Piece | undefined {
  const inDeck = s.encounter.deck.find(test);
  if (inDeck) {
    s.encounter.deck = s.encounter.deck.filter((q) => q !== inDeck);
    ports.shuffleEncounter(s);
    return inDeck;
  }
  const inDiscard = s.encounter.discard.find(test);
  if (inDiscard) {
    s.encounter.discard = s.encounter.discard.filter((q) => q !== inDiscard);
    return inDiscard;
  }
  const aside = setAsideNemesis(s, playerId).find(test);
  if (aside) return takeSetAside(s, playerId, aside.id);
  ports.shuffleEncounter(s);
  return undefined;
}
/** A character in play shares this title. */
function titleInPlay(s: GameState, title: string, ports: FearNoEvilPorts) {
  const titles = [
    ...(s.villain ? [name(s.villain.code)] : []),
    ...s.minions.map((m) => name(m)),
    ...playerOrder(s).flatMap((seat) => [
      ...(alive(s, seat.id) ? [ports.heroName(s, seat.id)] : []),
      ...(alive(s, seat.id)
        ? seatView(s, seat.id)
            .player.inPlay.filter(
              (q) => typeOf(q) === "ally" || q.fneCatAlly || q.treatedAsAlly,
            )
            .map((q) => name(q))
        : []),
    ]),
  ];
  return titles.some((t) => t.toLowerCase() === title.toLowerCase());
}
/** The Underling minions that are not in play, one of each title. */
function underlingChoices(s: GameState) {
  const seen = new Set<string>();
  return [...s.encounter.deck, ...s.encounter.discard].filter((p) => {
    if (!isUnderlingMinion(p) || seen.has(p.code)) return false;
    seen.add(p.code);
    return true;
  });
}
function revealUnderling(
  s: GameState,
  id: string,
  playerId: string,
  ports: FearNoEvilPorts,
) {
  const p = findOutOfPlay(s, playerId, (q) => q.id === id, ports);
  if (!p || !alive(s, playerId)) return;
  ports.log(
    s,
    `${ports.heroName(s, playerId)} finds ${name(p)}, an Underling minion, and reveals it.`,
    "bad",
  );
  ports.reveal(s, p, playerId);
}

// ------------------------------------------------------------ interface

/** The objective: Public Support, then Kingpin himself. */
function kingpinObjective(s: GameState) {
  const env = publicSupport(s);
  if (kingpinShielded(s) && env?.code === SUPPORT_LOW)
    return `Garner Public Support · ${env.counters || 0} of ${supportNeeded(s)} support counters, then defeat Kingpin`;
  return "Defeat Kingpin";
}
/** The main scheme's note. */
function kingpinMainNote(s: GameState) {
  if (s.scheme.code === GAMBIT)
    return `Hero Action: remove ${expert(s) ? 4 : 5} threat here, then discard until a minion and reveal it`;
  if (s.scheme.code === ENDGAME) return "Each minion gains guard";
  return "";
}
/** The pseudo card for The King's Gambit's Hero Action. */
export function fneMainActionPiece(s: GameState): Piece | undefined {
  const k = kingpinState(s);
  return k && s.scheme.code === GAMBIT ? k.main : undefined;
}
function kingpinAttachmentCaption(s: GameState, p: Piece) {
  if (p.code === BEAR_HUG)
    return `${plural(p.counters || 0, "grip counter")} · attacking or thwarting removes one instead · no alter-ego form`;
  if (p.code === MUSCLE)
    return `${p.damage || 0} of 8 damage · Kingpin's damage goes here · retaliate 1`;
  if (p.code === CANE) return "A hero Kingpin's attack damages is stunned";
  return "";
}
function kingpinEnvironmentCaption(s: GameState, p: Piece) {
  if (p.code === SUPPORT_LOW)
    return `${p.counters || 0} of ${supportNeeded(s)} support counters · each defeated minion adds 1 · then Kingpin flips as the villain phase begins`;
  if (p.code === SUPPORT_HIGH)
    return `${plural(p.counters || 0, "support counter")} · ${s.playerCount === 1 ? "1 comes" : `${s.playerCount} come`} off instead of each boost card an enemy would be given`;
  return "";
}
function kingpinSideSchemeCaption(_s: GameState, p: Piece) {
  if (p.code === ORGANIZED) return "Each minion gets +2 hit points";
  if (p.code === INFLUENCE)
    return "When Defeated: 3 threat on the defeating player's nemesis side scheme";
  return "";
}
function kingpinMinionCaption(_s: GameState, p: Piece) {
  if (p.code === SPOT) return plural(p.counters || 0, "spot counter");
  if (p.code === STILT)
    return `${plural(p.counters || 0, "stilt counter")} · +${p.counters || 0} ATK and SCH`;
  if (p.code === BLACK_CAT)
    return `${p.fneCatThreat || 0} of 4 threat · at 4 she becomes an ally`;
  return "";
}
function kingpinInPlayCaption(_s: GameState, p: Piece) {
  if (p.code === BLACK_CAT && p.fneCatAlly)
    return "Ally · villainous · 2 consequential damage after she attacks or thwarts";
  return "";
}

// ------------------------------------------------------------- rules

/** Kingpin on his first side cannot be dealt damage. */
function kingpinDamageProhibited(s: GameState, target: string) {
  return s.villain && target === s.villain.id && kingpinShielded(s)
    ? `${name(s.villain.code)} cannot be dealt damage: the players must garner Public Support to face him.`
    : undefined;
}
/** Kingpin on his first side schemes instead of attacking. */
export function fneSchemesInstead(s: GameState, id: string) {
  return !!s.villain && id === s.villain.id && kingpinShielded(s);
}
/** Kingpin on his first side cannot have upgrades attached. */
export function fneCanAttachUpgrade(s: GameState, target: string) {
  return !(s.villain && target === s.villain.id && kingpinShielded(s));
}
/** Mountain of Muscle and Stilt-Man take Kingpin's and Stilt-Man's damage
 * instead. Returns the damage taken, or undefined. */
function kingpinDamageTaken(
  s: GameState,
  target: string,
  n: number,
  ports: Pick<FearNoEvilPorts, "log" | "discardPiece">,
): number | undefined {
  if (s.villain && target === s.villain.id) {
    const muscle = attached(s, target, [MUSCLE])[0];
    if (!muscle) return undefined;
    muscle.damage = (muscle.damage || 0) + n;
    ports.log(s, `Mountain of Muscle takes ${n} damage instead.`);
    if (muscle.damage >= 8) {
      ports.log(s, "Mountain of Muscle is discarded.", "good");
      ports.discardPiece(s, muscle.id);
    }
    return 0;
  }
  const m = s.minions.find((q) => q.id === target);
  if (m?.code === STILT && active(s, m) && (m.counters || 0) > 0) {
    m.counters -= 1;
    ports.log(
      s,
      `Stilt-Man loses a stilt counter instead of taking ${n} damage (${plural(m.counters, "stilt counter")} left).`,
      "good",
    );
    return 0;
  }
  return undefined;
}
/** Spot: damage his attacker would deal him goes back through a portal
 * while he has a spot counter; otherwise he gains one. */
export function fneDamageRedirected(
  s: GameState,
  target: string,
  dealt: number,
  source: string,
  attack: boolean,
  ports: Pick<FearNoEvilPorts, "log" | "queue">,
): string | undefined {
  if (!attack || dealt <= 0) return undefined;
  const m = s.minions.find((q) => q.id === target);
  if (!m || m.code !== SPOT || !active(s, m)) return undefined;
  if ((m.counters || 0) <= 0) {
    m.counters = 1;
    ports.log(s, "Spot gains a spot counter.");
    return undefined;
  }
  m.counters -= 1;
  const attacker =
    source === "hero" ? identityOf(s.activePlayerId) : String(source);
  ports.queue(s, {
    type: "damage",
    target: attacker,
    amount: dealt,
    source: m.id,
    origin: "encounter",
  });
  return `Spot spends a spot counter: the ${dealt} damage goes back to the attacker.`;
}
/** Organized Crime: each minion gets +2 hit points. */
export function fneHealth(s: GameState, p: Piece) {
  return kingpinState(s) &&
    s.minions.some((m) => m.id === p.id) &&
    s.sideSchemes.some((q) => q.code === ORGANIZED && active(s, q))
    ? 2
    : 0;
}
/** Bear Hug: when you would thwart or attack, a grip counter comes off
 * instead. Returns true when the attack or thwart is replaced. */
export function fneBearHug(
  s: GameState,
  kind: "attack" | "thwart",
  ports: Pick<FearNoEvilPorts, "log" | "discardPiece" | "heroName">,
) {
  const hug = attached(s, identityOf(s.activePlayerId), [BEAR_HUG])[0];
  if (!hug || (hug.counters || 0) <= 0) return false;
  const k = kingpinState(s);
  // One counter for each attack or thwart, however many targets it has.
  const token = s.currentEventId || s.currentAttackProgramId;
  const key = token ? `${kind}:${token}` : undefined;
  if (key && k?.hug === key) return true;
  if (k) k.hug = key;
  hug.counters -= 1;
  ports.log(
    s,
    `Bear Hug: instead of ${kind === "attack" ? "attacking" : "thwarting"}, ${ports.heroName(s, s.activePlayerId)} removes a grip counter (${hug.counters} left).`,
    "good",
  );
  if (hug.counters <= 0) {
    ports.log(s, "Bear Hug is discarded.", "good");
    ports.discardPiece(s, hug.id);
  }
  return true;
}
/** Bear Hug: you cannot change to alter-ego form. */
export function fneBearHugged(s: GameState, playerId: string) {
  return attached(s, identityOf(playerId), [BEAR_HUG]).some(
    (p) => (p.counters || 0) > 0,
  );
}
/** Public Support (High): the players remove 1 support counter per player
 * instead of an enemy being given a facedown boost card. */
export function fneBoostPrevented(
  s: GameState,
  ports: Pick<FearNoEvilPorts, "log">,
) {
  const env = publicSupport(s);
  if (!env || env.code !== SUPPORT_HIGH || !active(s, env)) return false;
  const cost = s.playerCount;
  if ((env.counters || 0) < cost) return false;
  env.counters -= cost;
  ports.log(
    s,
    `Public Support: ${plural(cost, "support counter")} come off instead of a boost card (${env.counters} left).`,
    "good",
  );
  return true;
}
/** Black Cat as an ally keeps villainous: each time she attacks or thwarts,
 * the top encounter card is her boost card. Returns its boost icons. */
export function fneCatBoost(
  s: GameState,
  source: string,
  ports: Pick<FearNoEvilPorts, "discardTop" | "log">,
): number {
  const cat = findCharacter(s, source);
  if (!cat?.fneCatAlly || !active(s, cat)) return 0;
  const { piece } = ports.discardTop(s);
  if (!piece) return 0;
  const icons = def(piece)?.boost || 0;
  ports.log(
    s,
    `Black Cat (villainous): ${name(piece)} is her boost card, +${icons}.`,
  );
  return icons;
}
/** Take control of Black Cat as an ally. */
function catControl(
  s: GameState,
  m: Piece,
  playerId: string,
  ports: FearNoEvilPorts,
) {
  s.minions = s.minions.filter((q) => q.id !== m.id);
  delete m.engagedWith;
  m.fneCatAlly = true;
  seatView(s, playerId).player.inPlay.push(m);
  ports.log(
    s,
    `Black Cat has 4 threat: ${ports.heroName(s, playerId)} takes control of her as an ally.`,
    "good",
  );
  ports.queue(s, { type: "allyLimit" });
}
/** State checks: a Black Cat ally with less than 4 threat is a minion
 * again. */
function partFiveCheck(s: GameState) {
  if (!kingpinState(s)) return;
  for (const seat of playerOrder(s)) {
    const player = seatView(s, seat.id).player;
    for (const p of player.inPlay.filter(
      (q) => q.fneCatAlly && (q.fneCatThreat || 0) < 4,
    )) {
      player.inPlay = player.inPlay.filter((q) => q !== p);
      delete p.fneCatAlly;
      p.engagedWith = seat.id;
      s.minions.push(p);
    }
  }
}

// ------------------------------------------------------------ activations

/** Kingpin's second side: an additional boost card when he activates
 * against a player engaged with no minion (and overkill in expert mode);
 * Diamondback's Forced Interrupt as he attacks. */
function partFiveActivation(
  s: GameState,
  id: string,
  playerId: string,
  kind: "attack" | "scheme",
): Effect[] {
  const out: Effect[] = [];
  const m = s.minions.find((q) => q.id === id);
  if (
    m?.code === DIAMONDBACK &&
    kind === "attack" &&
    active(s, m) &&
    alive(s, playerId)
  )
    out.push(F("kp-diamondback", { id: m.id, playerId }));
  if (!kingpinState(s) || !s.villain || id !== s.villain.id) return out;
  if (![KINGPIN_A2, KINGPIN_B2].includes(s.villain.code)) return out;
  if (!active(s, s.villain)) return out;
  if (s.minions.some((q) => q.engagedWith === playerId)) return out;
  out.push(F("extra-boost", { enemyId: id, source: s.villain.code }));
  if (
    s.villain.code === KINGPIN_B2 &&
    kind === "attack" &&
    s.attack?.attacker === id
  )
    s.attack.overkill = true;
  return out;
}
/** Kingpin's Cane: after Kingpin attacks and damages a hero. */
function partFiveAfterAttack(s: GameState, r: FneAttackReceipt) {
  const out: [string, string, Effect[], string?][] = [];
  if (
    !s.villain ||
    r.attackerId !== s.villain.id ||
    r.damageTaken <= 0 ||
    !r.targetId.startsWith("hero:")
  )
    return out;
  const cane = attached(s, s.villain.id, [CANE])[0];
  if (cane)
    out.push([
      "cane",
      name(CANE),
      [F("kp-cane", { id: cane.id, target: r.targetId })],
      cane.id,
    ]);
  return out;
}
/** Public Support's Forced Response after a minion is defeated. */
function partFiveMinionDefeated(s: GameState): Effect[] {
  const env = publicSupport(s);
  return kingpinState(s) && env && active(s, env) ? [F("kp-support")] : [];
}
/** Kingpin's Influence: When Defeated. */
function partFiveSchemeDefeated(
  s: GameState,
  p: Piece,
  source: string | undefined,
): Effect[] {
  if (p.code !== INFLUENCE || !kingpinState(s) || isTextBlank(s, p)) return [];
  const playerId =
    !source || source === "hero"
      ? s.activePlayerId
      : source.startsWith("hero:")
        ? source.slice(5)
        : allyOwner(s, source) || s.activePlayerId;
  return alive(s, playerId)
    ? [F("kp-influence", { playerId, actorId: playerId })]
    : [];
}
/** Public Support (Low): as the villain phase begins, with enough support
 * counters, Kingpin flips and the main scheme advances. */
function partFiveVillainPhase(s: GameState): Effect[] {
  const env = publicSupport(s);
  if (
    !kingpinState(s) ||
    !env ||
    env.code !== SUPPORT_LOW ||
    !active(s, env) ||
    (env.counters || 0) < supportNeeded(s)
  )
    return [];
  return [F("kp-flip")];
}
/** Spot and Stilt-Man enter play with their counters. */
function partFiveEntered(p: Piece) {
  if (p.fneArrived) return;
  if (p.code === SPOT) {
    p.counters = 1;
    p.fneArrived = true;
  } else if (p.code === STILT) {
    p.counters = 2;
    p.fneArrived = true;
  }
}
/** Endgame: each minion gains guard. Mountain of Muscle: Kingpin gains
 * retaliate 1. */
function partFiveKeyword(
  s: GameState,
  p: { id: string; code: string },
  keyword: string,
): number {
  if (!kingpinState(s)) return 0;
  if (
    keyword === "Guard" &&
    s.scheme.code === ENDGAME &&
    s.minions.some((m) => m.id === p.id)
  )
    return 1;
  if (
    keyword === "Retaliate" &&
    s.villain &&
    p.id === s.villain.id &&
    attached(s, p.id, [MUSCLE]).length
  )
    return 1;
  return 0;
}
/** Stilt-Man: +1 SCH and +1 ATK for each stilt counter on him. */
function partFiveEnemyStat(s: GameState, p: { id: string; code: string }) {
  const m = s.minions.find((q) => q.id === p.id);
  return m?.code === STILT && active(s, m) ? m.counters || 0 : 0;
}
function partFiveSurge(s: GameState, p: Piece) {
  if (p.code === BEAR_HUG || p.code === MUSCLE) return !martialArtist(s);
  if (p.code === TRICKS) return !setAsideNemesis(s, s.activePlayerId).length;
  return false;
}

// ---------------------------------------------------------------- actions

function partFiveActions(
  s: GameState,
  p: Piece,
  ports?: Pick<FearNoEvilPorts, "canPay" | "characterThwart">,
): Option[] | null {
  const playerId = s.activePlayerId;
  const hero = s.player.form === "hero";
  const k = kingpinState(s);
  if (k && p.id === GAMBIT_ACTION_ID) {
    if (!hero || s.scheme.code !== GAMBIT || s.scheme.threat <= 0) return [];
    return [
      option(
        "kp-gambit",
        `Hero Action · remove ${expert(s) ? 4 : 5} threat from The King's Gambit, then a minion is revealed`,
        [F("kp-gambit", { playerId, actorId: playerId })],
        GAMBIT,
      ),
    ];
  }
  if (
    (p.code === WESLEY || p.code === VANESSA) &&
    s.attachments.some((q) => q.id === p.id)
  ) {
    if (!hero || !active(s, p)) return [];
    const trait = p.code === WESLEY ? "Thwart" : "Attack";
    return s.player.hand
      .filter((q) => typeOf(q) === "event" && printedTraits(q).includes(trait))
      .map((q) =>
        option(
          `kp-persona:${q.id}`,
          `Hero Action · discard ${name(q)} from your hand: discard ${name(p)}, then Kingpin ${p.code === WESLEY ? "schemes" : "attacks you"}`,
          [F("kp-persona", { id: p.id, cardId: q.id, actorId: playerId })],
          p.code,
        ),
      );
  }
  if (p.code === BLACK_CAT && s.minions.some((q) => q.id === p.id)) {
    if (!hero || !active(s, p) || (p.fneCatThreat || 0) >= 4) return [];
    if (ports && !ports.canPay(s, 1, ["mental"])) return [];
    return [
      option(
        "kp-cat",
        "Hero Action · spend a mental resource: 1 threat on Black Cat; at 4 she becomes your ally",
        [F("kp-cat-pay", { id: p.id, actorId: playerId })],
        p.code,
      ),
    ];
  }
  return null;
}
function partFiveActionSource(s: GameState, id: string): Piece | undefined {
  const k = kingpinState(s);
  if (k && id === GAMBIT_ACTION_ID && s.scheme.code === GAMBIT) return k.main;
  return (
    s.attachments.find(
      (p) => p.id === id && (p.code === WESLEY || p.code === VANESSA),
    ) || s.minions.find((p) => p.id === id && p.code === BLACK_CAT)
  );
}

// ------------------------------------------------------------ reveals

function partFiveReveal(s: GameState, p: Piece): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case TRICKS:
      return [F("kp-tricks", { playerId, actorId: playerId })];
    case HATE:
      return [F("kp-hate", { playerId, actorId: playerId })];
    default:
      return PART_FIVE_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}
function partFiveBoost(s: GameState, p: Piece): Effect[] | null {
  const playerId = boostPlayer(s);
  const a = s.attack;
  switch (p.code) {
    case WESLEY:
      return [F("kp-wesley-boost", { id: p.id })];
    case CANE:
      return [F("kp-cane-boost", { playerId, actorId: playerId })];
    case VANESSA:
      return [F("kp-vanessa-boost", { playerId, actorId: playerId })];
    case DIAMONDBACK:
      return alive(s, playerId)
        ? [
            {
              type: "damage",
              target: identityOf(playerId),
              amount: 1,
              source: p.id,
              origin: "encounter",
            },
          ]
        : [];
    case TRICKS:
      return [F("kp-tricks-boost", { playerId })];
    case HATE:
      return a ? [F("attack-keyword", { keyword: "overkill" })] : [];
    default:
      return PART_FIVE_SCRIPT_CODES.includes(p.code) ? [] : null;
  }
}

// -------------------------------------------------------------- effects

function resolvePartFive(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  const k = kingpinState(s);
  switch (e.type) {
    case "fne:kp-nemesis-setup": {
      // Setup: reveal your set-aside nemesis minion, unless it shares a
      // title with a character in play.
      const playerId = String(e.playerId);
      const code = nemesisMinionCode(s, playerId);
      if (!k || !code || !alive(s, playerId)) return true;
      const p = setAsideNemesis(s, playerId).find((q) => q.code === code);
      if (!p) return true;
      takeSetAside(s, playerId, p.id);
      if (titleInPlay(s, name(p), ports)) {
        s.removed.push(p);
        ports.log(
          s,
          `${name(p)} shares a title with a character in play: it is removed from the game, and ${ports.heroName(s, playerId)} finds an Underling minion instead.`,
          "bad",
        );
        ports.queue(s, F("kp-underling", { playerId, actorId: playerId }));
        return true;
      }
      ports.log(
        s,
        `The King's Gambit: ${ports.heroName(s, playerId)} reveals ${name(p)}, their nemesis minion.`,
        "bad",
      );
      ports.reveal(s, p, playerId);
      return true;
    }
    case "fne:kp-underling": {
      // Find an Underling minion that is not in play and reveal it.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const choices = underlingChoices(s);
      if (!choices.length) {
        ports.log(s, "No Underling minion is left to find.");
        return true;
      }
      if (choices.length === 1) {
        revealUnderling(s, choices[0].id, playerId, ports);
        return true;
      }
      ports.choose(
        s,
        "Underling",
        `${ports.heroName(s, playerId)}: find an Underling minion that is not in play and reveal it.`,
        choices.map((p) =>
          option(
            p.id,
            name(p),
            [F("kp-underling-pick", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "fne:kp-underling-pick":
      revealUnderling(s, String(e.id), String(e.playerId), ports);
      return true;
    case "fne:kp-support": {
      const env = publicSupport(s);
      if (!env) return true;
      env.counters = (env.counters || 0) + 1;
      ports.log(
        s,
        env.code === SUPPORT_LOW
          ? `Public Support: a support counter (${env.counters} of ${supportNeeded(s)}).`
          : `Public Support: a support counter (${env.counters}).`,
        "good",
      );
      return true;
    }
    case "fne:kp-flip": {
      // Flip Kingpin and advance the main scheme to stage 2A. Then flip
      // Public Support.
      const env = publicSupport(s);
      if (!k || !env || env.code !== SUPPORT_LOW || !s.villain) return true;
      const code = s.villain.code === KINGPIN_B1 ? KINGPIN_B2 : KINGPIN_A2;
      s.villain.code = code;
      s.villain.maxHp = (def(code)?.health || 25) * s.playerCount;
      s.villain.hp = s.villain.maxHp;
      k.flipped = true;
      ports.log(
        s,
        "Public Support: the city turns against Kingpin. He flips, and the heroes can face him directly.",
        "good",
      );
      s.scheme = { code: ENDGAME, threat: 0, index: 1 };
      ports.log(s, "The main scheme advances to Endgame.", "bad");
      const effects: Effect[] = playerOrder(s)
        .filter((seat) => alive(s, seat.id))
        .map((seat) =>
          F("kp-endgame-nemesis", { playerId: seat.id, actorId: seat.id }),
        );
      if (expert(s))
        effects.push(
          F("kp-organized", {
            playerId: s.firstPlayerId,
            actorId: s.firstPlayerId,
          }),
        );
      effects.push(F("kp-support-flip"));
      ports.queue(s, ...effects);
      return true;
    }
    case "fne:kp-endgame-nemesis": {
      // Endgame (2A): find your nemesis minion and reveal it, otherwise an
      // Underling minion.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const code = nemesisMinionCode(s, playerId);
      const p = code
        ? findOutOfPlay(s, playerId, (q) => q.code === code, ports)
        : undefined;
      if (p) {
        ports.log(
          s,
          `Endgame: ${ports.heroName(s, playerId)} finds ${name(p)}, their nemesis minion, and reveals it.`,
          "bad",
        );
        ports.reveal(s, p, playerId);
        return true;
      }
      ports.queue(s, F("kp-underling", { playerId, actorId: playerId }));
      return true;
    }
    case "fne:kp-organized": {
      // Endgame (2A), expert mode: the first player finds and reveals
      // Organized Crime.
      const playerId = String(e.playerId);
      const p = findOutOfPlay(s, playerId, (q) => q.code === ORGANIZED, ports);
      if (!p || !alive(s, playerId)) return true;
      ports.log(s, "Endgame: Organized Crime is found and revealed.", "bad");
      ports.reveal(s, p, playerId);
      return true;
    }
    case "fne:kp-support-flip": {
      const env = publicSupport(s);
      if (!env || env.code !== SUPPORT_LOW) return true;
      env.code = SUPPORT_HIGH;
      ports.log(s, "Public Support flips to its High side.", "good");
      return true;
    }
    case "fne:kp-gambit": {
      // The King's Gambit's Hero Action.
      const playerId = String(e.playerId);
      if (s.scheme.code !== GAMBIT || !alive(s, playerId)) return true;
      ports.queue(
        s,
        {
          type: "thwart",
          target: "main",
          amount: expert(s) ? 4 : 5,
          source: GAMBIT,
        },
        F("kp-gambit-minion", { playerId, actorId: playerId }),
      );
      return true;
    }
    case "fne:kp-gambit-minion": {
      // Shuffle the encounter discard pile into the deck, then discard
      // until a minion and reveal it.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      s.encounter.deck.push(...s.encounter.discard.splice(0));
      ports.shuffleEncounter(s);
      const minion = discardUntil(s, ports, (q) => typeOf(q) === "minion");
      if (!minion) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (q) => q.id !== minion.id,
      );
      ports.log(
        s,
        `The King's Gambit: ${name(minion)} is revealed for ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      ports.reveal(s, minion, playerId);
      return true;
    }
    case "fne:kp-persona": {
      // James Wesley and Vanessa Fisk: discard an event to discard them;
      // then Kingpin schemes, or attacks you.
      const persona = s.attachments.find((q) => q.id === e.id);
      const playerId = s.activePlayerId;
      if (!persona || !s.player.hand.some((q) => q.id === e.cardId))
        return true;
      ports.discardHandCard(s, playerId, String(e.cardId));
      ports.discardPiece(s, persona.id);
      ports.log(s, `${name(persona)} is discarded.`, "good");
      if (s.villain && alive(s, playerId))
        ports.activate(s, {
          enemyId: s.villain.id,
          playerId,
          kind: persona.code === WESLEY ? "scheme" : "attack",
          modifier: 0,
        });
      return true;
    }
    case "fne:kp-cat-pay": {
      const queue = [...s.queue];
      ports.pay(
        s,
        1,
        ["mental"],
        [F("kp-cat-threat", { id: e.id, playerId: s.activePlayerId })],
        name(BLACK_CAT),
        true,
      );
      if (s.prompt?.kind === "payment") s.prompt.cancellationQueue = queue;
      return true;
    }
    case "fne:kp-cat-threat": {
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !alive(s, playerId)) return true;
      m.fneCatThreat = Math.min(4, (m.fneCatThreat || 0) + 1);
      ports.log(s, `Black Cat: ${m.fneCatThreat} of 4 threat.`, "good");
      if (m.fneCatThreat >= 4) catControl(s, m, playerId, ports);
      return true;
    }
    case "fne:kp-diamondback": {
      // Diamondback's Forced Interrupt: you take 1 damage.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.log(s, "Diamondback: the attacked player takes 1 damage.", "bad");
      ports.queue(s, {
        type: "damage",
        target: identityOf(playerId),
        amount: 1,
        source: String(e.id),
        origin: "encounter",
      });
      return true;
    }
    case "fne:kp-cane": {
      // Kingpin's Cane: stun that hero; if stunned this way, discard it.
      const cane = s.attachments.find((q) => q.id === e.id);
      const target = String(e.target);
      if (!cane) return true;
      if (!ports.canAddStatus(s, target, "stunned")) return true;
      ports.queue(s, { type: "status", target, status: "stunned" });
      ports.discardPiece(s, cane.id);
      ports.log(s, "Kingpin's Cane stuns the hero and is discarded.", "bad");
      return true;
    }
    case "fne:kp-cane-boost":
    case "fne:kp-vanessa-boost": {
      // You are stunned (confused); if you already were, 1 damage (1
      // threat on the main scheme).
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const stun = e.type === "fne:kp-cane-boost";
      const status = stun ? "stunned" : "confused";
      const target = identityOf(playerId);
      const already = stun
        ? seatView(s, playerId).player.stunned
        : seatView(s, playerId).player.confused;
      ports.queue(
        s,
        ...(already
          ? [
              stun
                ? {
                    type: "damage",
                    target,
                    amount: 1,
                    source: CANE,
                    origin: "encounter",
                  }
                : { type: "threat", target: "main", amount: 1 },
            ]
          : [{ type: "status", target, status }]),
      );
      return true;
    }
    case "fne:kp-wesley-boost": {
      // James Wesley's boost: attach this card to Kingpin.
      const p =
        s.resolving.find((q) => q.id === e.id) ||
        s.encounter.discard.find((q) => q.id === e.id);
      if (!p || !s.villain) return true;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      s.encounter.discard = s.encounter.discard.filter((q) => q.id !== p.id);
      attachTo(s, p, s.villain.id, ports);
      return true;
    }
    case "fne:kp-tricks": {
      // Bag of Tricks: reveal a random card from your set-aside nemesis set.
      const playerId = String(e.playerId);
      const pool = setAsideNemesis(s, playerId);
      if (!pool.length) return true;
      const pick = ports.shuffle(s, [...pool])[0];
      takeSetAside(s, playerId, pick.id);
      ports.log(
        s,
        `Bag of Tricks: ${name(pick)} comes out of ${ports.heroName(s, playerId)}'s set-aside nemesis set.`,
        "bad",
      );
      ports.reveal(s, pick, playerId);
      return true;
    }
    case "fne:kp-tricks-boost": {
      // Bag of Tricks' boost: a random set-aside nemesis card is an
      // additional boost card.
      const playerId = String(e.playerId);
      const a = activation(s);
      const pool = setAsideNemesis(s, playerId);
      if (!a || !pool.length) return true;
      const pick = ports.shuffle(s, [...pool])[0];
      takeSetAside(s, playerId, pick.id);
      (a.pendingBoosts ||= []).push(pick);
      ports.log(
        s,
        `Bag of Tricks: ${name(pick)}, from ${ports.heroName(s, playerId)}'s set-aside nemesis set, is an additional boost card.`,
        "bad",
      );
      return true;
    }
    case "fne:kp-hate": {
      // Unrelenting Hate: your nemesis minion activates against you; if it
      // is not in play, find and reveal it, otherwise an Underling minion.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const inPlay = nemesisMinionInPlay(s, playerId);
      if (inPlay) {
        ports.log(
          s,
          `Unrelenting Hate: ${name(inPlay)} activates against ${ports.heroName(s, playerId)}.`,
          "bad",
        );
        ports.activate(s, {
          enemyId: inPlay.id,
          playerId,
          kind: isHero(s, playerId) ? "attack" : "scheme",
          modifier: 0,
        });
        return true;
      }
      const code = nemesisMinionCode(s, playerId);
      const p = code
        ? findOutOfPlay(s, playerId, (q) => q.code === code, ports)
        : undefined;
      if (p) {
        ports.log(
          s,
          `Unrelenting Hate: ${ports.heroName(s, playerId)} finds ${name(p)} and reveals it.`,
          "bad",
        );
        ports.reveal(s, p, playerId);
        return true;
      }
      ports.queue(s, F("kp-underling", { playerId, actorId: playerId }));
      return true;
    }
    case "fne:kp-influence": {
      // Kingpin's Influence: 3 threat on your nemesis side scheme; if it is
      // not in play, find it and reveal it.
      const playerId = String(e.playerId);
      const set = k?.sets[playerId];
      if (!set || !alive(s, playerId)) return true;
      const isScheme = (q: Piece) =>
        setCode(q) === set && typeOf(q) === "side_scheme";
      const scheme = s.sideSchemes.find(isScheme);
      if (scheme) {
        ports.log(
          s,
          `Kingpin's Influence: 3 threat on ${name(scheme)}.`,
          "bad",
        );
        ports.queue(s, { type: "threat", target: scheme.id, amount: 3 });
        return true;
      }
      const p = findOutOfPlay(s, playerId, isScheme, ports);
      if (!p) return true;
      ports.log(
        s,
        `Kingpin's Influence: ${ports.heroName(s, playerId)} finds ${name(p)}, their nemesis side scheme, and reveals it.`,
        "bad",
      );
      ports.reveal(s, p, playerId);
      return true;
    }
    default:
      return false;
  }
}
