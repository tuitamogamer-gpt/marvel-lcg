/**
 * Marvel Champions: Civil War in cooperative mode, part one: the leader
 * framework, Iron Man's leader set, the Registration main schemes and the
 * Mighty Avengers, The Initiative, Maria Hill and Dangerous Recruits modular
 * sets.
 *
 * Rules: the Civil War rules insert and the printed card texts. In
 * cooperative mode the chosen leader is the villain, played through its
 * stages I and II (III and IV in Expert). Each side has four stage 1 and four
 * stage 2 main schemes behind the same A faces; one of each is played, picked
 * at random unless the players choose it. Stage 1B gains hinder 2 per hero
 * with more than one player. When a card tells the enemy team to search for a
 * card, the players choose it. Cooperative teams have no leader of their own:
 * an ability aimed at "your leader" resolves its "Otherwise" part, and one
 * without that part does nothing. Each other card's "enemy leader" is the
 * villain.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import {
  hasPrintedKeyword,
  keywordDeclarations,
  printedKeyword,
  type PrintedKeyword,
} from "./keywords.js";
import type { MutagenEnginePorts } from "./mutagen-formula.js";
import { playerOrder, seatView } from "./team.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

// ------------------------------------------------------------------ codes

export const CW_IRON_MAN_ID = "cw_iron_man";
export const IRON_MAN_STAGES: readonly string[] = [
  "56059",
  "56060",
  "56061",
  "56062",
];
/** The four identical A faces of each side's main schemes. */
export const REGISTRATION_ACT: readonly string[] = [
  "56063a",
  "56096a",
  "56121a",
  "56122a",
];
export const PRO_REGISTRATION_TACTICS: readonly string[] = [
  "56064a",
  "56097a",
  "56123a",
  "56124a",
];
export const CUT_OFF_SUPPORT = "56063b";
export const SHIELD_RECRUITS = "56096b";
export const HOMELAND_SECURITY = "56121b";
export const PUBLIC_OUTRAGE = "56122b";
export const NEGATIVE_ZONE_PRISON = "56064b";
export const HUNTING_REBEL_HEROES = "56097b";
export const THE_INITIATIVE = "56123b";
export const NO_GOING_BACK = "56124b";
export const REGISTRATION_STAGE_ONE: readonly string[] = [
  CUT_OFF_SUPPORT,
  SHIELD_RECRUITS,
  HOMELAND_SECURITY,
  PUBLIC_OUTRAGE,
];
export const REGISTRATION_STAGE_TWO: readonly string[] = [
  NEGATIVE_ZONE_PRISON,
  HUNTING_REBEL_HEROES,
  THE_INITIATIVE,
  NO_GOING_BACK,
];
// Iron Man's leader set.
export const POWERED_GAUNTLETS = "56065";
export const ROCKET_BOOTS = "56066";
export const MARK_V_HELMET = "56067";
export const ARC_REACTOR = "56068";
export const MARK_V_ARMOR = "56069";
export const IRON_MAN_ATTACHMENTS: readonly string[] = [
  POWERED_GAUNTLETS,
  ROCKET_BOOTS,
  MARK_V_HELMET,
  ARC_REACTOR,
  MARK_V_ARMOR,
];
export const REPULSOR_BLAST = "56070";
export const SUPERSONIC_PUNCH = "56071";
export const STARK_TOWER = "56072";
/** Iron Man's four player cards are for competitive mode only. */
export const IRON_MAN_COMPETITIVE_CODES: readonly string[] = [
  "56129",
  "56130",
  "56131",
  "56132",
];
// Mighty Avengers.
export const YELLOW_JACKET = "56073";
export const WASP = "56074";
export const US_AGENT = "56075";
export const MIGHTY_AVENGERS: readonly string[] = ["56076", "56081"];
export const EARTHS_MIGHTIEST_HEROES = "56077";
// The Initiative.
export const DOC_SAMSON = "56078";
export const HELLCAT = "56079";
export const DRAFTED = "56080";
export const FIFTY_STATE_INITIATIVE = "56082";
// Maria Hill.
export const MARIA_HILL = "56083";
export const LIFE_MODEL_DECOY = "56084";
export const EXECUTIVE_ORDER = "56085";
export const SHIELD_HELICARRIER = "56086";
// Dangerous Recruits.
export const VENOM = "56087";
export const BULLSEYE = "56088";
export const JUSTICE_LIKE_LIGHTNING = "56089";
export const EXCESSIVE_FORCE = "56090";
export const DANGEROUS_RECRUITS = "56091";

export const CW_MODULAR_SETS = [
  "mighty_avengers",
  "the_initiative",
  "maria_hill_modular",
  "dangerous_recruits",
] as const;

/** The encounter cards that can be revealed, with their own entry and
 * When Revealed abilities here. */
export const CIVIL_WAR_SCRIPT_CODES: readonly string[] = [
  ...IRON_MAN_ATTACHMENTS,
  REPULSOR_BLAST,
  SUPERSONIC_PUNCH,
  STARK_TOWER,
  YELLOW_JACKET,
  WASP,
  US_AGENT,
  ...MIGHTY_AVENGERS,
  EARTHS_MIGHTIEST_HEROES,
  DOC_SAMSON,
  HELLCAT,
  DRAFTED,
  FIFTY_STATE_INITIATIVE,
  MARIA_HILL,
  LIFE_MODEL_DECOY,
  EXECUTIVE_ORDER,
  SHIELD_HELICARRIER,
  VENOM,
  BULLSEYE,
  JUSTICE_LIKE_LIGHTNING,
  EXCESSIVE_FORCE,
  DANGEROUS_RECRUITS,
];
/** The attachments among them. */
export const CW_ATTACHMENT_CODES: readonly string[] = [
  ...IRON_MAN_ATTACHMENTS,
  DRAFTED,
  LIFE_MODEL_DECOY,
];
/** Every printed face implemented here. */
export const CIVIL_WAR_CODES: readonly string[] = [
  ...IRON_MAN_STAGES,
  ...REGISTRATION_ACT,
  ...REGISTRATION_STAGE_ONE,
  ...PRO_REGISTRATION_TACTICS,
  ...REGISTRATION_STAGE_TWO,
  ...CIVIL_WAR_SCRIPT_CODES,
];

interface Leader {
  name: string;
  stages: readonly string[];
  /** The leader's own encounter set. */
  set: string;
  /** The side scheme that Setup on 1A reveals in cooperative mode. */
  sideScheme: string;
  stageOne: readonly string[];
  stageTwo: readonly string[];
  /** The stage 1 and stage 2 schemes printed with this leader. */
  preferred: readonly [string, string];
}
const LEADERS: Record<string, Leader> = {
  [CW_IRON_MAN_ID]: {
    name: "Iron Man",
    stages: IRON_MAN_STAGES,
    set: "iron_man_leader",
    sideScheme: STARK_TOWER,
    stageOne: REGISTRATION_STAGE_ONE,
    stageTwo: REGISTRATION_STAGE_TWO,
    preferred: [CUT_OFF_SUPPORT, NEGATIVE_ZONE_PRISON],
  },
};
export const CIVIL_WAR_SCENARIOS: readonly string[] = Object.keys(LEADERS);
export const cwScenario = (villainId: string) => villainId in LEADERS;
/** The main schemes a leader's side offers for each stage. */
export function cwSchemeChoices(villainId: string) {
  const leader = LEADERS[villainId];
  return leader
    ? { stageOne: leader.stageOne, stageTwo: leader.stageTwo }
    : undefined;
}

// ------------------------------------------------------------------ state

export interface CivilWarState {
  leader: string;
  /** The leader's stage card for each villain stage, by stage - 1. */
  codes: string[];
  /** The stage 1B and stage 2B main schemes, in order. */
  schemes: string[];
  /** Negative Zone Prison: the allies facedown under it. */
  prison?: Piece[];
  /** "Cannot take damage this phase": the round and phase it lasts. */
  invulnerable?: string;
  /** Cut Off Support: the phase each player last placed its threat. */
  cutOff?: Record<string, string>;
  /** Supersonic Punch: Iron Man's current attack gains piercing. */
  piercing?: boolean;
}

export interface CivilWarPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched or a card leaves it: hidden information moves. */
  revealHidden(s: GameState): void;
  /** Reveal an encounter card from any encounter zone; it resolves fully. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Deal this encounter card to the player facedown. */
  dealCard(s: GameState, p: Piece, playerId: string): void;
  giveTough(s: GameState, p: Piece): void;
  giveStatus(
    s: GameState,
    playerId: string,
    kind: "stunned" | "confused",
  ): void;
  hasStatus(
    s: GameState,
    playerId: string,
    kind: "stunned" | "confused",
  ): boolean;
  indirect(
    s: GameState,
    playerId: string,
    amount: number,
    sourceId: string,
    title: string,
  ): void;
  /** Discard the top cards of the player's deck. */
  mill(s: GameState, playerId: string, count: number): Piece[];
  resources(p: Piece): Resource[];
  heroName(s: GameState, playerId: string): string;
  /** Place threat now, as an interrupt. */
  placeThreat(s: GameState, target: string, amount: number): void;
  schemeLimit(s: GameState): number;
  endGame(s: GameState, won: boolean, reason: string): void;
}

// ---------------------------------------------------------------- helpers

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const CW = (type: string, args: Record<string, unknown> = {}) =>
  E(`cw:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const isHero = (s: GameState, playerId: string) =>
  seatView(s, playerId).player.form === "hero";
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** Active attachments of these codes on the character. */
const attached = (s: GameState, id: string, codes: readonly string[]) =>
  s.attachments.filter(
    (a) => a.attachedTo === id && codes.includes(a.code) && live(s, a),
  );
const sideScheme = (s: GameState, code: string) =>
  s.sideSchemes.some((p) => p.code === code && live(s, p));
const mainIs = (s: GameState, code: string) =>
  !!s.civilWar && s.scheme.code === code;
const permanent = (p: Piece) => hasPrintedKeyword(card(p), "Permanent");
/** A card's printed When Revealed ability, above its boost text. */
const hasWhenRevealed = (s: GameState, m: Piece) =>
  live(s, m) &&
  /When Revealed/i.test((card(m).text || "").split(/<hr\s*\/?>/i)[0]);
const teamworkAvenger = (c: Card) =>
  keywordDeclarations(c).some(
    (d) => d.name === "Teamwork" && /avenger/i.test(d.argument || ""),
  );
/** Avenger minions, Drafted ones included. */
const avenger = (s: GameState, m: Piece) =>
  traitsOf(m).includes("Avenger") ||
  s.attachments.some((a) => a.attachedTo === m.id && a.code === DRAFTED);
const mightiestActive = (s: GameState) =>
  sideScheme(s, EARTHS_MIGHTIEST_HEROES);
/** The other Avenger minions whose printed keywords this one gains. */
function mightiestSources(s: GameState, m: Piece): Piece[] {
  if (!mightiestActive(s) || !avenger(s, m)) return [];
  return s.minions.filter(
    (o) => o.id !== m.id && !o.pendingDefeat && live(s, o) && avenger(s, o),
  );
}
/** "If Maria Hill is in play": a minion or ally with that title. */
function mariaHillInPlay(s: GameState) {
  return (
    s.minions.some((m) => name(m) === "Maria Hill") ||
    playerOrder(s).some(
      (seat) =>
        !seat.eliminated &&
        seatView(s, seat).player.inPlay.some(
          (p) => card(p).type_code === "ally" && name(p) === "Maria Hill",
        ),
    )
  );
}
const leaderOf = (s: GameState) =>
  s.civilWar ? LEADERS[s.civilWar.leader] : undefined;
/** The cards of these types the player controls that can be discarded. */
function controlled(s: GameState, playerId: string, types: string[]) {
  return seatView(s, playerId).player.inPlay.filter(
    (p) => types.includes(card(p).type_code) && !permanent(p),
  );
}

// ------------------------------------------------------------------ setup

export function civilWar(s: GameState) {
  return !!s.civilWar;
}
/** The stage card shown for the lobby's hit point preview. */
export function cwPreviewCode(villainId: string, expert: boolean) {
  const leader = LEADERS[villainId];
  return leader ? leader.stages[expert ? 2 : 0] : undefined;
}
/** Pick the main schemes and put the leader's first stage into play: I in
 * Standard, III in Expert. Unchosen schemes come from the seed, so that
 * consecutive seeds cover every pair. The 1B stage gains hinder 2 per hero
 * with more than one player. */
export function cwInit(
  s: GameState,
  choice: { stageOne?: string; stageTwo?: string },
) {
  const seed = s.seed >>> 0;
  const pick = (n: number, salt: number) =>
    Math.floor(seed / Math.max(1, salt)) % n;
  const leader = LEADERS[s.villainId];
  if (!leader) return;
  const expert = s.difficulty === "expert";
  const [one, two, three, four] = leader.stages;
  const codes = expert ? [one, three, four] : [one, two];
  const stageOne =
    choice.stageOne && leader.stageOne.includes(choice.stageOne)
      ? choice.stageOne
      : leader.stageOne[pick(leader.stageOne.length, 1)];
  const stageTwo =
    choice.stageTwo && leader.stageTwo.includes(choice.stageTwo)
      ? choice.stageTwo
      : leader.stageTwo[pick(leader.stageTwo.length, leader.stageOne.length)];
  s.civilWar = { leader: s.villainId, codes, schemes: [stageOne, stageTwo] };
  const code = codes[s.villain.stage - 1];
  const c = card(code);
  s.villain.code = code;
  s.villain.maxHp = (c.health || 0) * (c.health_per_hero ? s.playerCount : 1);
  s.villain.hp = s.villain.maxHp;
  s.villain.tough = printedKeyword(c, "Toughness") > 0;
  s.scheme = {
    code: stageOne,
    threat: stageOneHinder(s),
    index: 0,
  };
}
/** "If there is more than 1 player on your team, this stage gains hinder
 * 2 per hero." */
function stageOneHinder(s: GameState) {
  return s.playerCount > 1 ? 2 * s.playerCount : 0;
}
/** The leader's stage cards, in place of the scenario's. */
export function cwVillainCodes(s: GameState, fallback: readonly string[]) {
  return s.civilWar?.codes || fallback;
}
/** The chosen main schemes, in place of the scenario's. */
export function cwSchemeCodes(s: GameState): readonly string[] | undefined {
  return s.civilWar?.schemes;
}
/** Setup, after the opening hands: 1A finds the leader's side scheme, the
 * first stage (I's Setup, III's When Revealed) adds a leader attachment,
 * then the 1B stage's When Revealed. */
export function cwSetupEffects(s: GameState): Effect[] {
  const leader = leaderOf(s);
  if (!leader) return [];
  const actorId = s.firstPlayerId;
  return [
    CW("leader-scheme", { actorId }),
    CW("search-attachment", { discard: false, actorId }),
    ...mainRevealed(s, s.scheme.code, actorId),
  ];
}
/** A main scheme stage's When Revealed ability. */
function mainRevealed(s: GameState, code: string, actorId: string): Effect[] {
  const remaining = playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
  if (code === SHIELD_RECRUITS)
    return [
      CW("deal-search", {
        kind: "minion",
        discard: false,
        remaining,
        source: code,
        actorId,
      }),
    ];
  if (code === THE_INITIATIVE)
    return [
      CW("deal-search", {
        kind: "side_scheme",
        discard: true,
        remaining,
        source: code,
        actorId,
      }),
    ];
  return [];
}
/** The main scheme advanced to stage 2B. */
export function cwMainAdvanced(s: GameState): Effect[] {
  return s.civilWar ? mainRevealed(s, s.scheme.code, s.firstPlayerId) : [];
}
/** A leader stage's When Revealed: II and IV deal each player an encounter
 * card and cannot take damage this phase; III adds a leader attachment. */
export function cwVillainRevealed(s: GameState): Effect[] {
  const leader = leaderOf(s);
  if (!leader || !s.villain || isTextBlank(s, s.villain)) return [];
  const index = leader.stages.indexOf(s.villain.code);
  if (index === 1 || index === 3) {
    s.civilWar!.invulnerable = phaseKey(s);
    return [
      CW("log", {
        text: `${name(s.villain)}: each player is dealt an encounter card, and he cannot take damage this phase.`,
        kind: "bad",
      }),
      ...playerOrder(s)
        .filter((seat) => !seat.eliminated)
        .map((seat) => E("dealEncounter", { playerId: seat.id })),
    ];
  }
  if (index === 2)
    return [
      CW("search-attachment", { discard: false, actorId: s.activePlayerId }),
    ];
  return [];
}
/** Negative Zone Prison: 1 less per facedown card under it. */
export function cwMainLimit(s: GameState): number | undefined {
  if (!mainIs(s, NEGATIVE_ZONE_PRISON)) return undefined;
  return Math.max(
    0,
    (card(s.scheme.code).threat || 0) * s.playerCount -
      (s.civilWar!.prison?.length || 0),
  );
}
/** Public Outrage: after step 1 of the villain phase. */
export function cwStepOne(s: GameState): Effect[] {
  if (!mainIs(s, PUBLIC_OUTRAGE)) return [];
  return playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => CW("outrage", { playerId: seat.id, actorId: seat.id }));
}
/** Cut Off Support: when a player reveals a treachery (once per phase per
 * player), as an interrupt. */
export function cwTreacheryRevealed(
  s: GameState,
  p: Piece,
  ports: Pick<CivilWarPorts, "log" | "placeThreat">,
) {
  if (!mainIs(s, CUT_OFF_SUPPORT) || card(p).type_code !== "treachery") return;
  const playerId = s.activePlayerId;
  const used = (s.civilWar!.cutOff ||= {});
  if (used[playerId] === phaseKey(s)) return;
  used[playerId] = phaseKey(s);
  ports.log(s, "Cut Off Support: 1 threat for the revealed treachery.", "bad");
  ports.placeThreat(s, "main", 1);
}
/** No Going Back: allies enter play exhausted. */
export function cwAlliesEnterExhausted(s: GameState) {
  return mainIs(s, NO_GOING_BACK);
}

// --------------------------------------------------------------- constant

/** Granted keywords. */
export function cwKeyword(
  s: GameState,
  p: { id: string; code: string },
  keyword: string,
): number {
  // Life Model Decoy: the attached character gains stalwart.
  if (keyword === "Stalwart" && attached(s, p.id, [LIFE_MODEL_DECOY]).length)
    return 1;
  if (s.villain && p.id === s.villain.id) {
    if (keyword === "Stalwart" && attached(s, p.id, [MARK_V_HELMET]).length)
      return 1;
    if (keyword === "Ranged" && attached(s, p.id, [POWERED_GAUNTLETS]).length)
      return 1;
    if (keyword === "Retaliate") return attached(s, p.id, [ARC_REACTOR]).length;
    if (
      keyword === "Piercing" &&
      s.civilWar?.piercing &&
      s.attack?.attacker === p.id
    )
      return 1;
    return 0;
  }
  const minion = s.minions.find((m) => m.id === p.id);
  if (!minion) return 0;
  // Homeland Security: each minion gains guard.
  if (keyword === "Guard" && mainIs(s, HOMELAND_SECURITY)) return 1;
  // Venom: his attacks gain piercing.
  if (keyword === "Piercing" && minion.code === VENOM && live(s, minion))
    return 1;
  // Earth's Mightiest Heroes: the printed keywords of each other Avenger.
  const sources = mightiestSources(s, minion);
  if (!sources.length) return 0;
  const kw = keyword as PrintedKeyword;
  if (keyword === "Retaliate")
    return sources.reduce((n, o) => n + printedKeyword(card(o), kw), 0);
  return sources.some((o) => hasPrintedKeyword(card(o), kw)) ? 1 : 0;
}
/** Rocket Boots: Iron Man gains Aerial. Drafted: Avenger. Hunting Rebel
 * Heroes: each hero gains Unregistered. */
export function cwTrait(s: GameState, target: string, trait: string) {
  if (
    trait === "Aerial" &&
    s.villain &&
    (target === s.villain.id || target === "villain")
  )
    return attached(s, s.villain.id, [ROCKET_BOOTS]).length > 0;
  if (trait === "Avenger" && s.minions.some((m) => m.id === target))
    return attached(s, target, [DRAFTED]).length > 0;
  if (trait === "Unregistered" && mainIs(s, HUNTING_REBEL_HEROES)) {
    const playerId =
      target === "hero"
        ? s.activePlayerId
        : target.startsWith("hero:")
          ? target.slice(5)
          : undefined;
    return !!playerId && alive(s, playerId) && isHero(s, playerId);
  }
  return false;
}
/** Drafted: the attached minion gets +2 hit points. */
export function cwHealth(s: GameState, p: Piece) {
  return s.minions.some((m) => m.id === p.id)
    ? attached(s, p.id, [DRAFTED]).length * 2
    : 0;
}
/** Iron Man gets +1 SCH for each Tech attachment on him (+3 at most). */
export function cwEnemyStat(
  s: GameState,
  p: { id: string; code: string },
  kind: "attack" | "scheme",
): number {
  if (kind !== "scheme" || !s.villain || p.id !== s.villain.id) return 0;
  if (!IRON_MAN_STAGES.includes(s.villain.code) || isTextBlank(s, s.villain))
    return 0;
  const tech = s.attachments.filter(
    (a) => a.attachedTo === p.id && traitsOf(a).includes("Tech"),
  ).length;
  return Math.min(3, tech);
}
/** Executive Order's boost: 3 boost icons while Maria Hill is in play. */
export function cwBoostIcons(s: GameState, p: Piece): number {
  return p.code === EXECUTIVE_ORDER && live(s, p) && mariaHillInPlay(s) ? 3 : 0;
}
/** "This card gains surge." */
export function cwRevealCard(s: GameState, p: Piece, c: Card): Card {
  if (
    !CIVIL_WAR_SCRIPT_CODES.includes(p.code) ||
    isTextBlank(s, p) ||
    printedKeyword(c, "Surge") > 0
  )
    return c;
  const surge =
    (MIGHTY_AVENGERS.includes(p.code) &&
      !s.minions.some((m) => hasWhenRevealed(s, m))) ||
    (p.code === EXECUTIVE_ORDER && mariaHillInPlay(s)) ||
    (p.code === EXCESSIVE_FORCE && !s.minions.length);
  return surge ? { ...c, text: `Surge.\n${c.text || ""}` } : c;
}
/** Mark V Armor takes Iron Man's damage. */
export function cwArmor(s: GameState): Piece | undefined {
  return s.villain ? attached(s, s.villain.id, [MARK_V_ARMOR])[0] : undefined;
}
/** Damage that cannot be taken: a stage II or IV leader this phase, or an
 * attack against a Life Model Decoy's character (which is discarded). */
export function cwDamageProhibited(
  s: GameState,
  target: string,
  fromAttack: boolean,
  ports: Pick<CivilWarPorts, "discardPiece">,
): string | undefined {
  if (
    s.civilWar?.invulnerable === phaseKey(s) &&
    s.villain &&
    target === s.villain.id
  )
    return `${name(s.villain)} cannot take damage this phase.`;
  if (!fromAttack) return undefined;
  const decoy = attached(s, target, [LIFE_MODEL_DECOY])[0];
  if (!decoy) return undefined;
  ports.discardPiece(s, decoy.id);
  return "Life Model Decoy: the attack's damage is prevented and the decoy is discarded.";
}

// --------------------------------------------------------------- triggers

/** Teamwork (Avenger): the entrant activates if another Avenger minion is
 * in play. Earth's Mightiest Heroes shares it with each Avenger minion. */
export function cwEngaged(s: GameState, p: Piece): Effect[] {
  if (!live(s, p)) return [];
  const teamwork =
    teamworkAvenger(card(p)) ||
    mightiestSources(s, p).some((o) => teamworkAvenger(card(o)));
  return teamwork ? [CW("teamwork", { id: p.id })] : [];
}
/** Dangerous Recruits: a defeated minion becomes a facedown boost card. */
export function cwMinionDefeated(s: GameState, m: Piece): Effect[] {
  return sideScheme(s, DANGEROUS_RECRUITS) ? [CW("recruit", { id: m.id })] : [];
}
/** Negative Zone Prison: after an ally is defeated by an enemy attack. */
export function cwAllyDefeated(
  s: GameState,
  m: Piece,
  enemyAttack: boolean,
): Effect[] {
  return enemyAttack && mainIs(s, NEGATIVE_ZONE_PRISON)
    ? [CW("prison", { id: m.id, ownerId: m.ownerId })]
    : [];
}
/** When Defeated: Stark Tower, The Fifty State Initiative and the
 * S.H.I.E.L.D. Helicarrier. */
export function cwSchemeDefeated(
  s: GameState,
  p: Piece,
  playerId: string,
): Effect[] {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code) || isTextBlank(s, p)) return [];
  if (p.code === STARK_TOWER)
    return [CW("search-attachment", { discard: true, actorId: playerId })];
  if (p.code === FIFTY_STATE_INITIATIVE) return [CW("fifty-state")];
  if (p.code === SHIELD_HELICARRIER && alive(s, playerId))
    return [CW("helicarrier", { playerId, actorId: playerId })];
  return [];
}
const RESPONSE_COSTS: Record<string, Resource[]> = {
  [POWERED_GAUNTLETS]: ["energy", "physical"],
  [ROCKET_BOOTS]: ["energy", "physical"],
  [MARK_V_HELMET]: ["mental", "physical"],
  [ARC_REACTOR]: ["mental", "physical"],
};
/** Hero Responses of Iron Man's attachments after a basic attack against
 * him. */
export function cwAfterBasicAttack(
  s: GameState,
  targetId: string,
  ports?: Pick<CivilWarPorts, "canPay">,
): Effect[] {
  if (!s.civilWar || !s.villain || targetId !== s.villain.id) return [];
  if (s.player.form !== "hero") return [];
  return armorOptions(s, [], ports).length
    ? [
        CW("basic-response", {
          used: [],
          actorId: s.activePlayerId,
          mandatory: false,
        }),
      ]
    : [];
}
function armorOptions(
  s: GameState,
  used: string[],
  ports?: Pick<CivilWarPorts, "canPay">,
): Option[] {
  return s.attachments
    .filter(
      (a) =>
        a.attachedTo === s.villain.id &&
        RESPONSE_COSTS[a.code] &&
        live(s, a) &&
        !used.includes(a.id) &&
        (!ports || ports.canPay(s, 2, RESPONSE_COSTS[a.code])),
    )
    .map((a) =>
      O(
        a.id,
        `Spend ${RESPONSE_COSTS[a.code].join(" and ")} · discard ${name(a)}`,
        [CW("armor-pay", { id: a.id, used })],
        a.code,
      ),
    );
}

// ---------------------------------------------------------------- reveals

/** Entry and When Revealed abilities. */
export function cwReveal(s: GameState, p: Piece): Effect[] | null {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code)) return null;
  const playerId = s.activePlayerId;
  if (CW_ATTACHMENT_CODES.includes(p.code))
    return s.resolving.some((q) => q.id === p.id)
      ? [CW("attach", { piece: p, playerId, actorId: playerId })]
      : [];
  if (isTextBlank(s, p)) return [];
  const hero = isHero(s, playerId);
  switch (p.code) {
    case REPULSOR_BLAST:
      return [
        CW(hero ? "repulsor-hero" : "repulsor-alter", {
          playerId,
          actorId: playerId,
        }),
      ];
    case SUPERSONIC_PUNCH:
      return [CW("punch", { playerId, hero, actorId: playerId })];
    case YELLOW_JACKET:
      return [CW("villain-tough", { source: p.code })];
    case WASP:
      return [E("threat", { target: "main", amount: 1 })];
    case US_AGENT:
      return [CW("identity-damage", { playerId, amount: 1, source: p.code })];
    case DOC_SAMSON:
      return [CW("samson", { playerId, actorId: playerId })];
    case HELLCAT:
      return [CW("hellcat", { playerId, actorId: playerId })];
    case MARIA_HILL:
      return [CW("maria-hill", { id: p.id, actorId: playerId })];
    case VENOM:
      return [CW("venom", { id: p.id, playerId, actorId: playerId })];
    case BULLSEYE:
      return [CW("bullseye", { playerId, actorId: playerId })];
    case EXECUTIVE_ORDER:
      return [CW("executive-order")];
    case JUSTICE_LIKE_LIGHTNING:
      return [CW("justice", { playerId, actorId: playerId })];
    case EXCESSIVE_FORCE:
      return s.minions.length
        ? [E("threat", { target: "main", amount: s.minions.length })]
        : [];
    default:
      if (MIGHTY_AVENGERS.includes(p.code))
        return [CW("mighty-avengers", { playerId, actorId: playerId })];
      // Side schemes: hinder is generic; their abilities are constant.
      return [];
  }
}
/** Boost abilities. */
export function cwBoost(s: GameState, p: Piece): Effect[] | null {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  switch (p.code) {
    case POWERED_GAUNTLETS:
    case ROCKET_BOOTS:
    case MARK_V_ARMOR: {
      const activation = s.attack || s.scheming;
      if (activation && !activation.retainedBoostIds?.includes(p.id))
        (activation.retainedBoostIds ||= []).push(p.id);
      return [CW("boost-reveal", { piece: p, playerId })];
    }
    case YELLOW_JACKET:
      return [CW("villain-tough", { source: p.code })];
    case WASP:
      return [E("threat", { target: "main", amount: 1 })];
    case US_AGENT:
      return [CW("identity-damage", { playerId, amount: 1, source: p.code })];
    case DOC_SAMSON:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case HELLCAT:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case EXCESSIVE_FORCE:
      return [
        CW("log", {
          text: "Excessive Force's boost: your team has no leader for the villain to attack.",
        }),
      ];
    default:
      // Executive Order's boost adds icons; the rest have none.
      return [];
  }
}

// ---------------------------------------------------------------- effects

/** Search the encounter deck (and discard pile) for a leader attachment:
 * the players choose it, and it is revealed. */
function searchAttachment(
  s: GameState,
  discard: boolean,
  playerId: string,
  ports: CivilWarPorts,
) {
  ports.revealHidden(s);
  const zones = discard
    ? [...s.encounter.deck, ...s.encounter.discard]
    : [...s.encounter.deck];
  const found = zones.filter((p) => IRON_MAN_ATTACHMENTS.includes(p.code));
  const distinct = found.filter(
    (p, i) => found.findIndex((q) => q.code === p.code) === i,
  );
  if (!distinct.length) {
    ports.shuffleEncounter(s);
    ports.log(s, "No Iron Man attachment is left to find.");
    return;
  }
  const take = (p: Piece) => [
    CW("reveal-attachment", { id: p.id, playerId, actorId: playerId }),
  ];
  if (distinct.length === 1) {
    ports.queue(s, ...take(distinct[0]));
    return;
  }
  ports.choose(
    s,
    "Iron Man attachment",
    "Choose the Iron Man attachment to reveal.",
    distinct.map((p) => O(p.id, name(p), take(p), p.code)),
  );
}
/** Deal the chosen card of a type facedown to each remaining player. */
function dealSearch(s: GameState, e: Effect, ports: CivilWarPorts) {
  const remaining = (e.remaining as string[]).filter((id) => alive(s, id));
  const kind = String(e.kind);
  const zones = e.discard
    ? [...s.encounter.deck, ...s.encounter.discard]
    : [...s.encounter.deck];
  const found = zones.filter((p) => card(p).type_code === kind);
  if (!remaining.length || !found.length) {
    ports.revealHidden(s);
    ports.shuffleEncounter(s);
    if (remaining.length)
      ports.log(
        s,
        `${name(String(e.source))}: no ${kind === "minion" ? "minion" : "side scheme"} is left to deal.`,
      );
    return;
  }
  ports.revealHidden(s);
  const [playerId, ...rest] = remaining;
  const next = CW("deal-search", { ...e, remaining: rest });
  const deal = (p: Piece) => [CW("deal-card", { id: p.id, playerId }), next];
  const distinct = found.filter(
    (p, i) => found.findIndex((q) => q.code === p.code) === i,
  );
  if (distinct.length === 1) {
    ports.queue(s, ...deal(distinct[0]));
    return;
  }
  ports.choose(
    s,
    name(String(e.source)),
    `Choose the ${kind === "minion" ? "minion" : "side scheme"} dealt facedown to ${ports.heroName(s, playerId)}.`,
    distinct.map((p) => O(p.id, name(p), deal(p), p.code)),
  );
}
/** An encounter card in the deck or discard pile. */
function findEncounter(s: GameState, id: string): Piece | undefined {
  for (const zone of [s.encounter.deck, s.encounter.discard]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone[i];
  }
  return undefined;
}

export function resolveCivilWarEffect(
  s: GameState,
  e: Effect,
  ports: CivilWarPorts,
): boolean {
  if (!e.type.startsWith("cw:")) return false;
  const st = s.civilWar;
  switch (e.type) {
    case "cw:log":
      ports.log(s, String(e.text), e.kind || "info");
      return true;
    // ------------------------------------------------------------ setup
    case "cw:leader-scheme": {
      // Superhero Registration Act: find the chosen leader's side scheme.
      const leader = leaderOf(s);
      if (!leader) return true;
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === leader.sideScheme,
      );
      ports.shuffleEncounter(s);
      if (!p) return true;
      ports.log(
        s,
        `${name(REGISTRATION_ACT[0])}: ${name(p)} is revealed.`,
        "bad",
      );
      ports.reveal(s, p, String(e.actorId || s.firstPlayerId));
      return true;
    }
    case "cw:search-attachment":
      searchAttachment(
        s,
        !!e.discard,
        String(e.actorId || s.activePlayerId),
        ports,
      );
      return true;
    case "cw:reveal-attachment": {
      const p = findEncounter(s, String(e.id));
      if (!p) return true;
      ports.shuffleEncounter(s);
      ports.reveal(s, p, String(e.playerId));
      return true;
    }
    case "cw:deal-search":
      dealSearch(s, e, ports);
      return true;
    case "cw:deal-card": {
      const p = findEncounter(s, String(e.id));
      if (!p || !alive(s, String(e.playerId))) return true;
      ports.dealCard(s, p, String(e.playerId));
      ports.log(
        s,
        `${name(p)} is dealt facedown to ${ports.heroName(s, String(e.playerId))}.`,
        "bad",
      );
      return true;
    }
    case "cw:outrage": {
      // Public Outrage: each player discards the top 3 cards of their deck.
      const playerId = String(e.playerId);
      if (!mainIs(s, PUBLIC_OUTRAGE) || !alive(s, playerId)) return true;
      const cards = ports.mill(s, playerId, 3);
      ports.log(
        s,
        `Public Outrage: ${ports.heroName(s, playerId)} discards ${plural(cards.length, "card")} from the top of their deck.`,
        "bad",
      );
      return true;
    }
    // ------------------------------------------------------- attachments
    case "cw:attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      if (IRON_MAN_ATTACHMENTS.includes(p.code)) {
        ports.attach(s, p, s.villain.id);
        ports.log(s, `${name(p)} attaches to ${name(s.villain)}.`, "bad");
        if ([MARK_V_HELMET, ARC_REACTOR].includes(p.code) && live(s, p))
          ports.giveTough(s, s.villain);
        return true;
      }
      if (p.code === LIFE_MODEL_DECOY) {
        // The players attach it to a minion or the villain without one.
        const hosts = [s.villain, ...s.minions].filter(
          (q) =>
            !q.pendingDefeat && !attached(s, q.id, [LIFE_MODEL_DECOY]).length,
        );
        if (!hosts.length) {
          ports.discardPiece(s, p.id);
          ports.log(s, "Life Model Decoy has no character to attach to.");
          return true;
        }
        const attach = (q: Piece) => [
          CW("decoy-attach", { piece: p, target: q.id }),
        ];
        if (hosts.length === 1) {
          ports.queue(s, ...attach(hosts[0]));
          return true;
        }
        ports.choose(
          s,
          name(p),
          "Attach Life Model Decoy to a minion or the villain.",
          hosts.map((q) => O(q.id, name(q), attach(q), q.code)),
        );
        return true;
      }
      if (p.code === DRAFTED) {
        ports.queue(
          s,
          CW("drafted-dig", {
            piece: p,
            playerId: e.playerId,
            maximum: s.encounter.deck.length,
          }),
        );
        return true;
      }
      return true;
    }
    case "cw:decoy-attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const target = String(e.target);
      const host =
        target === s.villain.id
          ? s.villain
          : s.minions.find((m) => m.id === target);
      if (!host || attached(s, target, [LIFE_MODEL_DECOY]).length) {
        ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, target);
      ports.log(s, `Life Model Decoy attaches to ${name(host)}.`, "bad");
      return true;
    }
    case "cw:drafted-dig": {
      // Discard cards from the encounter deck until a minion is discarded.
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const stop = () => {
        ports.discardPiece(s, p.id);
        ports.log(s, "Drafted: no minion was discarded.");
      };
      if (Number(e.maximum) <= 0) return (stop(), true);
      const { piece: top, emptied } = ports.discardTop(s);
      if (!top) return (stop(), true);
      if (card(top).type_code === "minion") {
        ports.log(s, `Drafted: ${name(top)} is discarded and revealed.`, "bad");
        ports.queue(s, CW("drafted-attach", { piece: p, id: top.id }));
        ports.reveal(s, top, String(e.playerId));
        return true;
      }
      if (emptied) return (stop(), true);
      ports.queue(
        s,
        CW("drafted-dig", { ...e, maximum: Number(e.maximum) - 1 }),
      );
      return true;
    }
    case "cw:drafted-attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) {
        ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, m.id);
      ports.log(s, `Drafted attaches to ${name(m)}.`, "bad");
      return true;
    }
    case "cw:boost-reveal":
      ports.log(s, `${name(e.piece as Piece)}'s boost: it is revealed.`, "bad");
      ports.reveal(s, e.piece as Piece, String(e.playerId));
      return true;
    case "cw:basic-response": {
      const options = armorOptions(s, (e.used as string[]) || [], ports);
      if (!options.length) return true;
      ports.choose(
        s,
        "Iron Man's armor",
        "Spend resources to discard one of Iron Man's attachments?",
        [...options, O("pass", "Do not respond", [])],
      );
      return true;
    }
    case "cw:armor-pay": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) return true;
      ports.pay(
        s,
        2,
        RESPONSE_COSTS[p.code],
        [
          E("discardPiece", { id: p.id }),
          CW("basic-response", {
            used: [...((e.used as string[]) || []), p.id],
            actorId: s.activePlayerId,
          }),
        ],
        name(p),
        true,
      );
      return true;
    }
    // ----------------------------------------------------------- Iron Man
    case "cw:repulsor-alter": {
      // Discard an upgrade or support you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = controlled(s, playerId, ["upgrade", "support"]);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(REPULSOR_BLAST),
        "Discard an upgrade or support you control.",
        cards.map((p) =>
          O(p.id, name(p), [E("discardPiece", { id: p.id })], p.code),
        ),
      );
      return true;
    }
    case "cw:repulsor-hero": {
      // Discard the top 4 cards; 1 damage per printed energy and wild.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = ports.mill(s, playerId, 4);
      const n = cards.reduce(
        (sum, p) =>
          sum +
          ports.resources(p).filter((r) => r === "energy" || r === "wild")
            .length,
        0,
      );
      ports.log(
        s,
        `Repulsor Blast: ${plural(cards.length, "card")} discarded, ${plural(n, "damage")} to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      if (n > 0)
        ports.queue(
          s,
          E("damage", {
            target: "hero",
            amount: n,
            actorId: playerId,
            source: REPULSOR_BLAST,
          }),
        );
      return true;
    }
    case "cw:punch": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const tech = s.attachments.some(
        (a) => a.attachedTo === s.villain.id && traitsOf(a).includes("Tech"),
      );
      if (!e.hero) {
        ports.activate(s, {
          enemyId: s.villain.id,
          playerId,
          kind: "scheme",
          modifier: 0,
          after: CW("punch-confuse", { playerId, actorId: playerId }),
        });
        return true;
      }
      if (tech && st) st.piercing = true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "attack",
        modifier: 0,
        after: CW("punch-done"),
      });
      return true;
    }
    case "cw:punch-confuse": {
      const playerId = String(e.playerId);
      const tech = s.attachments.some(
        (a) => a.attachedTo === s.villain.id && traitsOf(a).includes("Tech"),
      );
      if (tech && alive(s, playerId)) ports.giveStatus(s, playerId, "confused");
      return true;
    }
    case "cw:punch-done":
      if (st) delete st.piercing;
      return true;
    // ---------------------------------------------------- modular minions
    case "cw:villain-tough":
      ports.giveTough(s, s.villain);
      ports.log(
        s,
        `${name(String(e.source))}: ${name(s.villain)} gets a tough status card.`,
        "bad",
      );
      return true;
    case "cw:identity-damage": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.queue(
        s,
        E("damage", {
          target: "hero",
          amount: Number(e.amount),
          actorId: playerId,
          source: e.source,
        }),
      );
      return true;
    }
    case "cw:status": {
      const playerId = String(e.playerId);
      if (alive(s, playerId))
        ports.giveStatus(s, playerId, e.kind as "stunned" | "confused");
      return true;
    }
    case "cw:samson": {
      // You are confused. If you were already confused, 2 threat.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const already = ports.hasStatus(s, playerId, "confused");
      ports.giveStatus(s, playerId, "confused");
      if (already) ports.queue(s, E("threat", { target: "main", amount: 2 }));
      return true;
    }
    case "cw:hellcat": {
      // You are stunned. If you were already stunned, 2 indirect damage.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const already = ports.hasStatus(s, playerId, "stunned");
      ports.giveStatus(s, playerId, "stunned");
      if (already) ports.indirect(s, playerId, 2, HELLCAT, name(HELLCAT));
      return true;
    }
    case "cw:maria-hill": {
      // Find a Life Model Decoy and attach it to her.
      const m = s.minions.find((q) => q.id === e.id);
      ports.revealHidden(s);
      const decoy = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === LIFE_MODEL_DECOY,
      );
      ports.shuffleEncounter(s);
      if (!m || !decoy) {
        if (m) ports.log(s, "Maria Hill: no Life Model Decoy is left.");
        return true;
      }
      if (attached(s, m.id, [LIFE_MODEL_DECOY]).length) return true;
      ports.attach(s, decoy, m.id);
      ports.log(s, "Life Model Decoy attaches to Maria Hill.", "bad");
      return true;
    }
    case "cw:venom": {
      // Otherwise, Venom activates against you.
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: m.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "cw:bullseye": {
      // Otherwise, discard an upgrade you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = controlled(s, playerId, ["upgrade"]);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(BULLSEYE),
        "Discard an upgrade you control.",
        cards.map((p) =>
          O(p.id, name(p), [E("discardPiece", { id: p.id })], p.code),
        ),
      );
      return true;
    }
    case "cw:teamwork": {
      const team = s.minions.filter(
        (m) => !m.pendingDefeat && live(s, m) && avenger(s, m),
      );
      const entered = team.find((m) => m.id === e.id);
      if (!entered || team.length < 2) return true;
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
    case "cw:recruit": {
      // Dangerous Recruits: the defeated minion is a facedown boost card.
      const i = s.encounter.discard.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [p] = s.encounter.discard.splice(i, 1);
      (s.encounter.storedBoosts ||= []).push(p);
      ports.log(
        s,
        `Dangerous Recruits: ${name(p)} is given to ${name(s.villain)} as a facedown boost card.`,
        "bad",
      );
      return true;
    }
    // --------------------------------------------------- modular treacheries
    case "cw:mighty-avengers": {
      // Resolve the When Revealed ability of each minion in play.
      const playerId = String(e.playerId);
      const minions = s.minions.filter((m) => hasWhenRevealed(s, m));
      if (!minions.length) return true;
      ports.queue(
        s,
        ...minions.map((m) =>
          E("repeatWhenRevealed", {
            piece: m,
            whenRevealedOnly: true,
            actorId: playerId,
          }),
        ),
      );
      return true;
    }
    case "cw:executive-order":
      // Place 2 threat on each scheme.
      ports.queue(
        s,
        E("threat", { target: "main", amount: 2 }),
        ...s.sideSchemes.map((p) => E("threat", { target: p.id, amount: 2 })),
      );
      return true;
    case "cw:justice": {
      const playerId = String(e.playerId);
      const ids = s.minions.filter((m) => !m.pendingDefeat).map((m) => m.id);
      if (ids.length) {
        ports.queue(s, CW("justice-step", { ids }));
        return true;
      }
      // Otherwise, the villain activates against you, without a boost card.
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
        omitNormalBoost: true,
      });
      return true;
    }
    case "cw:justice-step": {
      // Each minion activates against the player it is engaged with.
      const [id, ...rest] = e.ids as string[];
      if (!id) return true;
      const m = s.minions.find((q) => q.id === id);
      const next = rest.length ? [CW("justice-step", { ids: rest })] : [];
      const playerId = m?.engagedWith;
      if (!m || !playerId || !alive(s, playerId)) {
        ports.queue(s, ...next);
        return true;
      }
      const kind = isHero(s, playerId) ? "attack" : "scheme";
      ports.queue(
        s,
        E(kind === "attack" ? "enemyAttack" : "enemyScheme", {
          id: m.id,
          actorId: playerId,
          activation: { enemyId: m.id, playerId, kind, modifier: 0 },
        }),
        ...next,
      );
      return true;
    }
    // ------------------------------------------------------ side schemes
    case "cw:fifty-state": {
      // Shuffle each Avenger minion in the discard pile into the deck.
      const back = s.encounter.discard.filter(
        (p) =>
          card(p).type_code === "minion" && traitsOf(p).includes("Avenger"),
      );
      if (!back.length) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (p) => !back.includes(p),
      );
      for (const p of back) ports.shuffleIntoEncounter(s, p);
      ports.log(
        s,
        `The Fifty State Initiative: ${plural(back.length, "Avenger minion")} shuffled into the encounter deck.`,
        "bad",
      );
      return true;
    }
    case "cw:helicarrier": {
      // 1 damage to each character you control and each minion engaged
      // with you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const view = seatView(s, playerId);
      ports.log(
        s,
        `S.H.I.E.L.D. Helicarrier: 1 damage to each character ${ports.heroName(s, playerId)} controls and each minion engaged with them.`,
      );
      ports.queue(
        s,
        E("damage", { target: "hero", amount: 1, actorId: playerId }),
        ...view.player.inPlay
          .filter((p) => card(p).type_code === "ally")
          .map((p) =>
            E("damage", { target: p.id, amount: 1, actorId: playerId }),
          ),
        ...s.minions
          .filter((m) => m.engagedWith === playerId)
          .map((m) =>
            E("damage", {
              target: m.id,
              amount: 1,
              source: `hero:${playerId}`,
              actorId: playerId,
            }),
          ),
      );
      return true;
    }
    case "cw:prison": {
      // Negative Zone Prison: the defeated ally goes facedown under it.
      if (!st || !mainIs(s, NEGATIVE_ZONE_PRISON)) return true;
      const owner = String(e.ownerId || "");
      if (!alive(s, owner)) return true;
      const pile = seatView(s, owner).player.discard;
      const i = pile.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [p] = pile.splice(i, 1);
      (st.prison ||= []).push(p);
      ports.log(
        s,
        `Negative Zone Prison: ${name(p)} goes facedown under the scheme (target threat ${ports.schemeLimit(s)}).`,
        "bad",
      );
      if (s.scheme.threat >= ports.schemeLimit(s))
        ports.endGame(
          s,
          false,
          "Negative Zone Prison is complete. The heroes are locked away.",
        );
      return true;
    }
    default:
      return false;
  }
}

// --------------------------------------------------------------------- ui

/** The chosen main schemes, for the table's scheme note. */
export function cwMainNote(s: GameState): string | undefined {
  if (!s.civilWar) return undefined;
  const [one, two] = s.civilWar.schemes;
  const next =
    s.scheme.index === 0
      ? ` · Stage 2: ${name(two)}`
      : ` · Stage 1 was ${name(one)}`;
  const held = s.civilWar.prison?.length || 0;
  const prison = held
    ? ` · ${held} ${held === 1 ? "ally" : "allies"} facedown under it`
    : "";
  return `Civil War${next}${prison}`;
}
