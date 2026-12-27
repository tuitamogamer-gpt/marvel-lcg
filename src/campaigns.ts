import {
  ASPECTS,
  HEROES,
  VILLAINS,
  card,
  deckCodes,
  scenarioModuleCount,
  scenarioModules,
} from "./game/cards";
import { deckErrors, deckOptions, deckSizeFor } from "./game/decks";
import { newGame } from "./game/engine";
import {
  RORS_BASIC_UPGRADES,
  RORS_CAPTIVE_ALLIES,
  RORS_EXPERIMENTAL_WEAPONS,
  RORS_EXPERT_OBLIGATIONS,
  RORS_IMPROVED_UPGRADES,
  RORS_TECH_UPGRADES,
  rorsCampaignOutcome,
  type RorsCampaignSetup,
} from "./game/rors-campaign";
import {
  GMW_GALACTIC_ARTIFACTS,
  GMW_MARKET_CARDS,
  gmwCampaignOutcome,
  gmwUnitCost,
  type GmwCampaignOutcome,
  type GmwCampaignSetup,
} from "./game/gmw-campaign";
import {
  MTS_CAMPAIGN_RECORDS,
  mtsCampaignOutcome,
  type MtsCampaignOutcome,
  type MtsCampaignRecord,
  type MtsCampaignSetup,
} from "./game/mts-campaign";
import {
  SM_COMMUNITY_SERVICE,
  SM_NODES,
  SM_OSBORN_TECH,
  SM_SHIELD_TECH,
  SM_SINISTER_ASSAULT,
  smCampaignOutcome,
  smReputationValue,
  type SmCampaignSetup,
} from "./game/sm-campaign";
import {
  NEC_ENVIRONMENT,
  NEC_SCHEMES,
  necCampaignOutcome,
  type NecCampaignSetup,
} from "./game/next-evol-campaign";
import {
  CAPTIVE_ALLIES,
  FUTURE_PAST,
  MGC_ROLES,
  MGC_ROLE_ASPECTS,
  MGC_ROLE_UPGRADES,
  mgcOutcome,
  type MgcCampaignSetup,
  type MgcRole,
} from "./game/mutgen-campaign";
import {
  AOA_CAMPAIGN_ALLIES,
  AOA_MISSIONS,
  AOA_OVERSEERS,
  EVACUATE,
  LOST_MUTANTS,
  PROFESSOR,
  SABOTAGE,
  SEATTLE,
  aoaOutcome,
  type AoaCampaignSetup,
} from "./game/aoa-campaign";
import {
  FNE_CAMPAIGN_SCENARIOS,
  FNE_CAMPAIGN_VILLAINS as FNE_VILLAINS,
  FNE_ENVIRONMENTS,
  FNE_KINGPIN,
  FNE_MARY_ALLIES,
  FNE_UNDERLING_ORDER,
  fneOutcome,
  type FneCampaignSetup,
} from "./game/fne-campaign";
import {
  AOS_ADAPTOID_ENVIRONMENTS,
  AOS_BOARD_MEMBERS,
  AOS_CAMPAIGN_VILLAINS as AOS_VILLAINS,
  AOS_EVIDENCE,
  AOS_EVIDENCE_GROUPS,
  AOS_THUNDERBOLTS,
  aosOutcome,
  type AosCampaignSetup,
} from "./game/aos-campaign";
import { COMBINATIONS } from "./game/baron-zemo";
import { upgradeSave } from "./game/team";
import type { ActionReview, Aspect, GameState, Pacing } from "./game/types";
import { readStorage, writeStorage } from "./browser-storage";
import {
  applyMojoResult,
  mojoCampaignSetup,
  validateMojoLog,
  type MojoOfficialCampaign,
  type MojoLaunchChoices,
} from "./mojo-journal";
export {
  mojoCampaignStages,
  chooseMojoRewards,
  mojoSources,
  mojoHealing,
  type MojoLaunchChoices,
  type MojoOfficialCampaign,
} from "./mojo-journal";

export const CAMPAIGNS_KEY = "champions.campaigns.v1";
export const CAMPAIGN_LIMIT = 10;
export const CAMPAIGN_BACKUP_BYTES = 10 * 1024 * 1024;
export interface CampaignLibrary {
  campaigns: Campaign[];
  warning: string;
}
export interface CampaignSeat {
  heroId: string;
  aspect: Aspect;
  deckCards: string[];
  deckAspects?: Aspect[];
}
export interface CampaignStage {
  villainId: string;
  modules: string[];
}
export interface CampaignAttempt {
  missionId: string;
  stage: number;
  outcome: "won" | "lost";
  round: number;
  seed: number;
  finishedAt: string;
  delayCounters?: number;
}
/** The Rise of Red Skull campaign's five scenarios, in order. */
export const RORS_CAMPAIGN_VILLAINS = [
  "crossbones",
  "absorbing_man",
  "taskmaster",
  "zola",
  "red_skull",
] as const;
/** A deck's minimum size; a deck that loses an ally below it gains a card. */
const MIN_DECK_SIZE = 40;
export interface RorsCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins at full
   * hit points by adding an obligation. */
  defeated?: boolean;
  /** Expert campaign: the obligations from this player's Expert Campaign Set
   * in their deck. */
  obligations: string[];
  /** The Tech upgrade chosen after Crossbones. */
  tech?: string;
  /** The Basic (or, after Zola, Improved) Condition upgrade. */
  condition?: string;
  /** Allies rescued from Taskmaster's encounter set. */
  rescued: string[];
}
/** The campaign log on the rulebook's back cover. */
export interface RorsCampaignLog {
  players: RorsCampaignPlayer[];
  /** Crossbones: Experimental Weapons added to the encounter deck. */
  experimental: string[];
  /** Absorbing Man: delay counters on the main scheme. */
  delay?: number;
  /** Zola: the seats engaged with an enemy. */
  engaged: number[];
  /** Zola: allies removed from the campaign by Hydra Prison. */
  removedAllies: { seat: number; code: string }[];
  /** Campaign cards removed from the campaign log. */
  removed: string[];
}
export type RorsCampaignReward = "tech" | "basic" | "improved";
/** The Galaxy's Most Wanted campaign's five scenarios, in order. */
export const GMW_CAMPAIGN_VILLAINS = [
  "brotherhood_of_badoon",
  "infiltrate_the_museum",
  "escape_the_museum",
  "nebula",
  "ronan",
] as const;
export interface GmwCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario at full hit points. */
  defeated?: boolean;
  /** Unspent Units. */
  units: number;
  /** Market Cards in Player's Deck. */
  market: string[];
}
/** The campaign log on the rulebook's pages 22 and 23. */
export interface GmwCampaignLog {
  players: GmwCampaignPlayer[];
  /** Infiltrate the Museum: the player cards in The Collection. */
  collection: { seat: number; code: string }[];
  /** Escape the Museum: the Galactic Artifacts side schemes in the victory
   * display. */
  artifacts: string[];
  /** Nebula: the seat whose identity controls the Power Stone. */
  powerStone?: number;
  /** "Headhunter Defeated?": the scenarios (0–3) won with Badoon Headhunter
   * in the victory display. */
  headhunter: number[];
  /** Nebula: the evasion counters on Nebula's Ship. */
  evasion?: number;
}
export interface GmwOfficialCampaign {
  id: "gmw";
  /** The expert campaign's persistent damage and deck restrictions. */
  expert: boolean;
  log: GmwCampaignLog;
  /** Every scenario won, or the expert campaign lost to Ronan. */
  status?: "won" | "lost";
}
/** The Mad Titan's Shadow campaign's five scenarios, in order. */
export const MTS_CAMPAIGN_VILLAINS = [
  "ebony_maw",
  "tower_defense",
  "thanos",
  "hela",
  "loki",
] as const;
export interface MtsCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario by placing an acceleration token on the main scheme. */
  defeated?: boolean;
}
/** The campaign log on the rulebook's back cover. */
export interface MtsCampaignLog {
  players: MtsCampaignPlayer[];
  /** The checked boxes: the cards added to the campaign pool and the
   * scenario facts recorded. */
  records: MtsCampaignRecord[];
}
export interface MtsOfficialCampaign {
  id: "mts";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: MtsCampaignLog;
  /** Every scenario won, or the expert campaign lost to Loki. */
  status?: "won" | "lost";
}
/** Sinister Motives's campaign: its five scenarios, in order. */
export const SM_CAMPAIGN_VILLAINS = [
  "sandman",
  "venom",
  "mysterio",
  "sinister_six",
  "venom_goblin",
] as const;
export interface SmCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario by dealing themself facedown encounter cards. */
  defeated?: boolean;
  /** S.H.I.E.L.D. Tech: the upgrade in this player's deck (Setup side). */
  tech?: string;
  /** Aspect Advantage: the aspect card added at its maximum copies. */
  aspect?: string;
  /** Planning Ahead: the card searched for at setup. */
  planning?: string;
}
/** The reputation track (rulebook p. 22) and the campaign log (p. 23). */
export interface SmCampaignLog {
  players: SmCampaignPlayer[];
  /** The nodes marked on the reputation track. */
  reputation: number;
  /** "Community Service": the side schemes in the victory display. */
  communityService: string[];
  /** "Waking Nightmare": the Illusion cards in the player decks (Mysterio). */
  wakingNightmare?: number;
  /** "Last Ones Standing": the villains in play (The Sinister Six). */
  lastOnesStanding?: string[];
  /** "Final Reputation Score" (Venom Goblin). */
  finalScore?: number;
  /** "Osborn Tech": the attachments chosen at random. */
  osbornTech: string[];
}
export type SmCampaignReward = "tech" | "aspect" | "planning";
/** A reputation track reward waiting for a player's choice. */
export interface SmPendingReward {
  kind: SmCampaignReward;
  seat: number;
  /** S.H.I.E.L.D. Tech: the 3 upgrades dealt at random. */
  offered?: string[];
  /** S.H.I.E.L.D. Tech: the seed of the random deal. */
  seed?: number;
}
export interface SmOfficialCampaign {
  id: "sm";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: SmCampaignLog;
  /** The reputation track's rewards waiting for the players, in order. */
  pending?: SmPendingReward[];
  /** Every scenario won, or the expert campaign lost to Venom Goblin. */
  status?: "won" | "lost";
}
/** NeXt Evolution's campaign: its five scenarios, in order. */
export const NEXT_EVOL_CAMPAIGN_VILLAINS = [
  "morlock_siege",
  "on_the_run",
  "juggernaut",
  "mister_sinister",
  "stryfe",
] as const;
/** The Marauder villains Morlock Siege can rout. */
export const NEXT_EVOL_MARAUDERS = [
  "Arclight",
  "Blockbuster",
  "Chimera",
  "Greycrow",
  "Harpoon",
  "Riptide",
  "Vertigo",
] as const;
export interface NecCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario by healing to full as its setup instructions say. */
  defeated?: boolean;
}
/** A row of the campaign log's player side scheme table. */
export interface NecSchemeRecord {
  /** The scenario (0–4) it was chosen for. */
  stage: number;
  /** Its campaign environment was in play when the players won. */
  earned?: boolean;
}
/** The campaign log on the back cover of the rulebook. */
export interface NecCampaignLog {
  players: NecCampaignPlayer[];
  /** "Marauders Defeated": the villains under Routed (Morlock Siege). */
  marauders: string[];
  /** "Morlocks Saved": the Morlock allies in play (Morlock Siege). */
  morlocks?: number;
  /** "Hope Summers's Damage" after Juggernaut. */
  hopeJuggernaut?: number;
  /** "Hope Summers's Damage" after Mister Sinister. */
  hopeSinister?: number;
  /** The player side scheme table, by scheme code: the scenario it was
   * chosen for and whether its environment was earned. */
  schemes: Record<string, NecSchemeRecord>;
}
export interface NecOfficialCampaign {
  id: "next_evol";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: NecCampaignLog;
  /** Every scenario won, or the expert campaign lost to Stryfe. */
  status?: "won" | "lost";
}
/** Mutant Genesis's campaign: its five scenarios, in order. */
export const MUT_GEN_CAMPAIGN_VILLAINS = [
  "sabretooth",
  "project_wideawake",
  "master_mold",
  "mansion_attack",
  "magneto",
] as const;
export interface MgcCampaignPlayer {
  /** The campaign role chosen when setting up Sabretooth. */
  role?: MgcRole;
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario by placing an acceleration token on the main scheme. */
  defeated?: boolean;
  /** The role upgrades removed from the campaign (each began a won game in
   * play). */
  usedUpgrades: string[];
  /** Master Mold: the allies that ended the game under Find the Prisoners
   * or Rescue Captives; they cannot be used for the rest of the campaign. */
  lostAllies: string[];
}
/** The campaign log of the Mutant Genesis rulebook. */
export interface MgcCampaignLog {
  players: MgcCampaignPlayer[];
  /** Scenarios 1–4: whether the campaign side scheme was defeated. */
  defeated: boolean[];
  /** The Future Past cards recorded in the log. */
  futurePast: string[];
  /** The Future Past cards removed from the campaign. */
  removedFuturePast: string[];
  /** Jubilee (88B) is recorded in the log. */
  jubilee?: boolean;
  /** Project Wideawake: the Captive allies that entered play. */
  captives: string[];
}
export interface MgcOfficialCampaign {
  id: "mut_gen";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: MgcCampaignLog;
  /** Magneto defeated, or the campaign lost to him. */
  status?: "won" | "lost";
}
/** The players' choices when setting up a Mutant Genesis scenario. */
export interface MgcLaunchChoices {
  /** Sabretooth: each player's campaign role (all different). */
  roles?: MgcRole[];
  /** Role-building: up to 1 event and 1 upgrade from the role's aspects,
   * per player. */
  roleCards?: { event?: string; upgrade?: string }[];
  /** Scenarios 3–5: the seat each recorded Captive ally is shuffled into
   * (left out: not used). */
  captives?: Record<string, number>;
}
/** Age of Apocalypse's campaign: its five scenarios, in order. */
export const AOA_CAMPAIGN_VILLAINS = [
  "unus",
  "four_horsemen",
  "apocalypse",
  "dark_beast",
  "en_sabah_nur",
] as const;
export interface AoaCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins the next
   * scenario by placing 3 threat on the MISSION side scheme. */
  defeated?: boolean;
  /** Evacuate Survivors defeated: an upgrade from any aspect, included for
   * the rest of the campaign. */
  upgrade?: string;
  /** Sabotage the Sea Wall defeated: a support from any aspect. */
  support?: string;
  /** Find Lost Mutants defeated: a campaign ally. */
  ally?: string;
}
/** The campaign log of the Age of Apocalypse rulebook. */
export interface AoaCampaignLog {
  players: AoaCampaignPlayer[];
  /** The MISSION side schemes struck from the log: defeated, or not. */
  missions: Record<string, "defeated" | "failed">;
  /** The OVERSEER minions struck from the log (defeated). */
  overseers: string[];
}
export interface AoaOfficialCampaign {
  id: "aoa";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: AoaCampaignLog;
  /** Protect the Professor defeated in a won En Sabah Nur, or not. */
  status?: "won" | "lost";
}
/** The players' choices when setting up an Age of Apocalypse scenario. */
export interface AoaLaunchChoices {
  /** The cards each player chooses once a mission's reward is earned (an
   * upgrade, a support, a campaign ally); left out: not chosen yet. */
  rewards?: { upgrade?: string; support?: string; ally?: string }[];
  /** Liberate the Seattle Core defeated: whether each player shuffles a
   * copy of Desperate Measures into their deck (default: yes). */
  desperate?: boolean[];
}
/** Fear No Evil's campaign: the five interchangeable scenarios in the
 * campaign log's order, then Kingpin. */
export const FNE_CAMPAIGN_VILLAINS = FNE_VILLAINS;
export interface FneCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last game
   * (0 after being defeated). */
  hp?: number;
  /** Expert campaign: defeated in the last game; this player rejoins by
   * healing during setup. */
  defeated?: boolean;
  /** The cards taken out of this deck because their titles were removed
   * from the campaign. */
  removedCards?: string[];
}
/** A scenario's row in the campaign log. */
export interface FneScenarioRecord {
  /** The Underling villain recorded next to it. */
  villain?: string;
  /** The progress boxes marked to its right; three fail the scenario. */
  marks?: number;
  status?: "completed" | "failed";
}
/** The campaign log of the Fear No Evil rulebook. */
export interface FneCampaignLog {
  players: FneCampaignPlayer[];
  /** The five interchangeable scenarios' rows. */
  scenarios: Record<string, FneScenarioRecord>;
  /** Trust Established? */
  trust?: boolean;
  /** Mary Defeated? */
  maryDefeated?: boolean;
  /** Allies/Supports Removed from the Campaign: their titles. */
  removed: string[];
  /** The scenarios whose environments the latest campaign setup drew. */
  drawn: string[];
}
export interface FneOfficialCampaign {
  id: "fne";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: FneCampaignLog;
  /** Kingpin defeated an expert campaign: a Completed environment flips to
   * its Failed side before the replay. */
  flip?: boolean;
  /** Kingpin is defeated, or the expert campaign is lost to him. */
  status?: "won" | "lost";
}
/** The players' choices when setting up a Fear No Evil scenario. */
export interface FneLaunchChoices {
  /** The scenario the group chooses. */
  scenario?: string;
  /** First playthrough: the next Underling in the rulebook's list; left
   * out, an Underling not yet recorded is chosen at random. */
  villain?: string;
  /** The seat whose player controls the Typhoid Mary campaign ally. */
  mary?: number;
  /** Kingpin defeated an expert campaign: the Completed scenario whose
   * environment flips to its Failed side. */
  flip?: string;
}
/** Agents of S.H.I.E.L.D.'s campaign: its five scenarios, in order. */
export const AOS_CAMPAIGN_VILLAINS = AOS_VILLAINS;
export interface AosCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win
   * (0 after being defeated). */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins by
   * placing a secret counter on a Board Member to heal. */
  defeated?: boolean;
}
/** The campaign log of the Agents of S.H.I.E.L.D. rulebook. */
export interface AosCampaignLog {
  players: AosCampaignPlayer[];
  /** Remaining Secret Counters by Scenario: after scenarios #1–#4, by each
   * Board Member environment's code. */
  secrets: Record<string, number>[];
  /** The board members that joined the villain, flipped to their
   * attachment sides for the rest of the campaign. */
  joined: string[];
  /** Scenario #1: the minions and side schemes in play. */
  threats?: number;
  /** Scenario #2: the Rescued Captives in play. */
  captives?: number;
  /** Scenario #3: the Adaptoid environments in play. */
  adaptoids?: string[];
  /** Scenario #4: the Surviving Thunderbolts (minion codes). */
  thunderbolts?: string[];
  /** The A.I.M. envelope: the mole's means, motive and opportunity, never
   * shown. */
  aim: string[];
  /** The S.H.I.E.L.D. envelope, in the order its cards are gained. */
  shield: string[];
  /** The evidence cards gained, in order; each crosses out the evidence
   * combinations with its icon. */
  gained: string[];
  /** The scenarios (0–3) won with a Board Member environment without
   * secret counters. */
  exposed: number[];
}
export interface AosOfficialCampaign {
  id: "aos";
  /** The expert campaign's persistent damage. */
  expert: boolean;
  log: AosCampaignLog;
  /** Baron Zemo defeated, or the expert campaign lost to him. */
  status?: "won" | "lost";
}
/** The players' choices when setting up an Agents of S.H.I.E.L.D.
 * scenario. */
export interface AosLaunchChoices {
  /** Expert campaign: the Board Member environment on which each player
   * places a secret counter to heal their REC (left out: no healing). */
  heal?: (string | undefined)[];
}
export type OfficialCampaign =
  | MojoOfficialCampaign
  | RorsOfficialCampaign
  | GmwOfficialCampaign
  | MtsOfficialCampaign
  | SmOfficialCampaign
  | NecOfficialCampaign
  | MgcOfficialCampaign
  | AoaOfficialCampaign
  | FneOfficialCampaign
  | AosOfficialCampaign;
export interface RorsOfficialCampaign {
  id: "rors";
  /** The expert campaign's persistent damage and obligations. */
  expert: boolean;
  log: RorsCampaignLog;
  /** Victory instructions waiting for the players' choices. */
  pending?: { kind: RorsCampaignReward; seats: number[] };
  /** Every scenario won, or the expert campaign lost to Red Skull. */
  status?: "won" | "lost";
}
export interface Campaign {
  version: 1;
  id: string;
  name: string;
  createdAt: string;
  heroes: CampaignSeat[];
  difficulty: "standard" | "expert";
  heroic: number;
  stages: CampaignStage[];
  attempts: CampaignAttempt[];
  notes: string;
  /** The only active table, saved atomically with its campaign journal. */
  game: GameState | null;
  /** An official campaign's rules and log. */
  official?: OfficialCampaign;
}
function requireValue(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
function validateCampaignTable(g: GameState) {
  const object = (value: unknown) =>
    !!value && typeof value === "object" && !Array.isArray(value);
  const pieces = (value: unknown) =>
    Array.isArray(value) &&
    value.length <= 1000 &&
    value.every(
      (p) =>
        object(p) &&
        typeof p.id === "string" &&
        typeof p.code === "string" &&
        card(p.code)?.code === p.code &&
        Number.isFinite(p.damage) &&
        Number.isFinite(p.counters),
    );
  const player = (p: GameState["player"]) =>
    object(p) &&
    ["hero", "alter"].includes(p.form) &&
    Number.isFinite(p.hp) &&
    [p.hand, p.deck, p.discard, p.inPlay].every(pieces);
  const effects = (value: unknown) =>
    Array.isArray(value) &&
    value.length <= 1000 &&
    value.every((e) => object(e) && typeof e.type === "string");
  const review = (r: ActionReview) =>
    object(r) &&
    Number.isInteger(r.id) &&
    [r.title, r.actor, r.phase].every((v) => typeof v === "string") &&
    Array.isArray(r.messages) &&
    r.messages.every((v) => typeof v === "string") &&
    Array.isArray(r.changes) &&
    r.changes.every(
      (v) =>
        object(v) &&
        typeof v.label === "string" &&
        [v.before, v.after].every(
          (x) => typeof x === "string" || Number.isFinite(x),
        ),
    ) &&
    (r.cards === undefined ||
      (Array.isArray(r.cards) &&
        r.cards.every(
          (v) =>
            object(v) &&
            [v.id, v.name, v.label, v.detail, v.kind].every(
              (x) => typeof x === "string",
            ) &&
            (v.code === undefined || card(v.code)?.code === v.code),
        ))) &&
    (r.attack === undefined ||
      (object(r.attack) &&
        [r.attack.attacker, r.attack.target, r.attack.identity].every(
          (p, index) =>
            object(p) &&
            typeof p.name === "string" &&
            (card(p.code)?.code === p.code ||
              // A facedown Controlled attacker is shown by its card back.
              (index === 0 && p.code === "back:hero")),
        ) &&
        typeof r.attack.label === "string")) &&
    (r.payment === undefined ||
      (object(r.payment) &&
        typeof r.payment.title === "string" &&
        Number.isFinite(r.payment.cost) &&
        Number.isFinite(r.payment.total))) &&
    (r.calculation === undefined ||
      (object(r.calculation) &&
        typeof r.calculation.label === "string" &&
        typeof r.calculation.note === "string" &&
        Number.isFinite(r.calculation.total) &&
        Array.isArray(r.calculation.parts) &&
        r.calculation.parts.every(
          (p) =>
            object(p) &&
            typeof p.label === "string" &&
            Number.isFinite(p.value),
        )));
  requireValue(
    ["mulligan", "player", "villain", "won", "lost"].includes(g.phase) &&
      Number.isInteger(g.round) &&
      g.round > 0 &&
      g.round <= 10000 &&
      Number.isInteger(g.seed) &&
      Number.isInteger(g.nextId) &&
      g.nextId > 0 &&
      object(g.flags) &&
      typeof g.guided === "boolean",
    "Invalid saved table progress.",
  );
  requireValue(
    player(g.player) &&
      object(g.encounter) &&
      [
        g.minions,
        g.sideSchemes,
        g.attachments,
        g.removed,
        g.resolving,
        g.encounter.deck,
        g.encounter.discard,
        g.encounter.dealt,
      ].every(pieces) &&
      (g.environments === undefined || pieces(g.environments)),
    "Invalid saved card zones.",
  );
  requireValue(
    g.playerCount === g.players.length &&
      g.players.every(
        (seat) =>
          player(seat.player) &&
          object(seat.flags) &&
          typeof seat.id === "string" &&
          ASPECTS.some((a) => a.id === seat.aspect),
      ) &&
      new Set(g.players.map((seat) => seat.id)).size === g.players.length &&
      [g.activePlayerId, g.firstPlayerId, g.turnPlayerId].every((id) =>
        g.players.some((seat) => seat.id === id),
      ),
    "Invalid saved player order.",
  );
  requireValue(
    card(g.villain?.code)?.type_code === "villain" &&
      Number.isFinite(g.villain.hp) &&
      card(g.scheme?.code)?.type_code === "main_scheme" &&
      Number.isFinite(g.scheme.threat),
    "Invalid saved opposition.",
  );
  requireValue(
    effects(g.queue) &&
      Array.isArray(g.log) &&
      g.log.every(
        (entry) =>
          object(entry) &&
          typeof entry.text === "string" &&
          Number.isFinite(entry.round),
      ),
    "Invalid saved mission log.",
  );
  requireValue(
    !g.prompt ||
      (object(g.prompt) &&
        ["choice", "payment", "select"].includes(g.prompt.kind) &&
        typeof g.prompt.title === "string" &&
        typeof g.prompt.text === "string" &&
        Array.isArray(g.prompt.options) &&
        g.prompt.options.every(
          (o) =>
            object(o) &&
            typeof o.id === "string" &&
            typeof o.label === "string" &&
            effects(o.effects),
        )),
    "Invalid saved decision.",
  );
  requireValue(
    (!g.review || review(g.review)) &&
      (!g.prompt?.context || review(g.prompt.context)) &&
      (g.prompt?.after === undefined || effects(g.prompt.after)) &&
      (g.timeline === undefined ||
        (Array.isArray(g.timeline) && g.timeline.every(review))) &&
      (g.pacing === undefined ||
        ["guided", "brisk", "expert"].includes(g.pacing)),
    "Invalid saved mission presentation.",
  );
}
export function campaignStage(c: Campaign): number {
  const o = c.official;
  // Fear No Evil: the scenarios resolved (completed or failed), and Kingpin
  // once he is defeated.
  if (o?.id === "fne")
    return (
      FNE_CAMPAIGN_SCENARIOS.filter((id) => !!o.log.scenarios[id]?.status)
        .length + (o.status === "won" ? 1 : 0)
    );
  return c.attempts.filter((a) => a.outcome === "won").length;
}
export function defaultCampaignStage(villainId: string): CampaignStage {
  return campaignStageFor(villainId, 1);
}
/** A scenario's default campaign setup for this many players: Mojo and
 * Thunderbolts use one more modular set for each hero. */
export function campaignStageFor(
  villainId: string,
  players: number,
): CampaignStage {
  const scenario = VILLAINS.find((v) => v.id === villainId);
  requireValue(scenario, "Choose an implemented scenario.");
  return {
    villainId,
    // The Wrecking Crew and The Sinister Six use no modular set.
    modules:
      scenario.moduleCount === 0
        ? []
        : [...(scenario.defaultModules || [scenario.module])].slice(
            0,
            scenarioModuleCount(scenario, players),
          ),
  };
}
/** A stage's modular sets fitted to the team: a scenario with one more set
 * for each hero keeps the chosen sets and completes them with its
 * defaults. */
export function fitCampaignStage(
  stage: CampaignStage,
  players: number,
): CampaignStage {
  const v = VILLAINS.find((x) => x.id === stage?.villainId);
  if (!v?.moduleCountPerHero || !Array.isArray(stage.modules))
    return structuredClone(stage);
  const legal = scenarioModules(v.id).map((m) => m.id);
  const modules = [
    ...new Set([...stage.modules, ...(v.defaultModules || []), ...legal]),
  ]
    .filter((id) => legal.includes(id))
    .slice(0, scenarioModuleCount(v, players));
  return { ...structuredClone(stage), modules };
}
export function createCampaign(input: {
  name: string;
  heroes: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[];
  stages: CampaignStage[];
  difficulty: "standard" | "expert";
  heroic?: number;
  /** Apply the selected campaign log and setup rules. */
  official?: {
    id: OfficialCampaign["id"];
    expert: boolean;
  };
  /** Fear No Evil: the first campaign setup's random draw; Agents of
   * S.H.I.E.L.D.: preparing the evidence. */
  random?: () => number;
}): Campaign {
  const result: Campaign = {
    version: 1,
    id: crypto.randomUUID(),
    name: input.name.trim(),
    createdAt: new Date().toISOString(),
    heroes: input.heroes.map((seat) => ({
      heroId: seat.heroId,
      aspect: seat.aspect,
      deckCards: [
        ...(seat.deckCards ||
          deckCodes(seat.heroId, seat.aspect, seat.deckAspects)),
      ],
      ...(seat.deckAspects ? { deckAspects: [...seat.deckAspects] } : {}),
    })),
    difficulty: input.difficulty,
    heroic: input.heroic || 0,
    stages: input.stages.map((stage) =>
      fitCampaignStage(stage, input.heroes.length),
    ),
    attempts: [],
    notes: "",
    game: null,
    ...(input.official?.id === "aos"
      ? {
          official: aosNewCampaign(
            input.heroes.length,
            !!input.official.expert,
            input.random || Math.random,
          ),
        }
      : input.official?.id === "fne"
        ? {
            official: fneNewCampaign(
              input.heroes.length,
              !!input.official.expert,
              input.random || Math.random,
            ),
          }
        : input.official?.id === "aoa"
          ? {
              official: {
                id: "aoa" as const,
                expert: !!input.official.expert,
                log: {
                  players: input.heroes.map(() => ({})),
                  missions: {},
                  overseers: [],
                },
              },
            }
          : input.official?.id === "mut_gen"
            ? {
                official: {
                  id: "mut_gen" as const,
                  expert: !!input.official.expert,
                  log: {
                    players: input.heroes.map(() => ({
                      usedUpgrades: [],
                      lostAllies: [],
                    })),
                    defeated: [],
                    futurePast: [],
                    removedFuturePast: [],
                    captives: [],
                  },
                },
              }
            : input.official?.id === "next_evol"
              ? {
                  official: {
                    id: "next_evol" as const,
                    expert: !!input.official.expert,
                    log: {
                      players: input.heroes.map(() => ({})),
                      marauders: [],
                      schemes: {},
                    },
                  },
                }
              : input.official?.id === "sm"
                ? {
                    official: {
                      id: "sm" as const,
                      expert: !!input.official.expert,
                      log: {
                        players: input.heroes.map(() => ({})),
                        reputation: 0,
                        communityService: [],
                        osbornTech: [],
                      },
                    },
                  }
                : input.official?.id === "mts"
                  ? {
                      official: {
                        id: "mts" as const,
                        expert: !!input.official.expert,
                        log: {
                          players: input.heroes.map(() => ({})),
                          records: [],
                        },
                      },
                    }
                  : input.official?.id === "gmw"
                    ? {
                        official: {
                          id: "gmw" as const,
                          expert: !!input.official.expert,
                          log: {
                            players: input.heroes.map(() => ({
                              units: 0,
                              market: [],
                            })),
                            collection: [],
                            artifacts: [],
                            headhunter: [],
                          },
                        },
                      }
                    : input.official?.id === "mojo"
                      ? {
                          official: {
                            id: "mojo" as const,
                            expert: !!input.official.expert,
                            log: { results: [] },
                          },
                        }
                      : input.official
                        ? {
                            official: {
                              id: "rors" as const,
                              expert: !!input.official.expert,
                              log: {
                                players: input.heroes.map(() => ({
                                  obligations: [],
                                  rescued: [],
                                })),
                                experimental: [],
                                engaged: [],
                                removedAllies: [],
                                removed: [],
                              },
                            },
                          }
                        : {}),
  };
  validateCampaign(result);
  return result;
}
/** Validation also rejects impossible histories (skipped stages, duplicate wins). */
export function validateCampaign(value: unknown): asserts value is Campaign {
  requireValue(value && typeof value === "object", "Invalid campaign.");
  const c = value as Campaign;
  requireValue(
    c.version === 1 && typeof c.id === "string" && c.id.length > 0,
    "Unsupported campaign save.",
  );
  requireValue(
    typeof c.name === "string" &&
      c.name.trim().length > 0 &&
      c.name.length <= 80,
    "Use a campaign name of 1–80 characters.",
  );
  requireValue(
    typeof c.createdAt === "string" && Number.isFinite(Date.parse(c.createdAt)),
    "Invalid campaign date.",
  );
  requireValue(
    typeof c.notes === "string" && c.notes.length <= 4000,
    "Campaign notes may contain up to 4,000 characters.",
  );
  requireValue(
    ["standard", "expert"].includes(c.difficulty) &&
      [0, 1, 2, 3].includes(c.heroic),
    "Invalid campaign difficulty.",
  );
  requireValue(
    Array.isArray(c.heroes) && c.heroes.length >= 1 && c.heroes.length <= 3,
    "Choose one to three heroes.",
  );
  requireValue(
    new Set(c.heroes.map((s) => s?.heroId)).size === c.heroes.length,
    "Each hero may join once.",
  );
  for (const [index, seat] of c.heroes.entries()) {
    requireValue(
      seat &&
        HEROES.some((h) => h.id === seat.heroId) &&
        ASPECTS.some((a) => a.id === seat.aspect),
      "Unsupported campaign hero.",
    );
    requireValue(
      Array.isArray(seat.deckCards) &&
        seat.deckCards.every((code) => typeof code === "string"),
      "Invalid campaign deck.",
    );
    requireValue(
      seat.deckAspects === undefined ||
        (Array.isArray(seat.deckAspects) &&
          seat.deckAspects.every((a) => ASPECTS.some((x) => x.id === a))),
      "Invalid deck aspects.",
    );
    // An ally removed from the campaign no longer counts against its deck's
    // composition; only the minimum size can require a replacement card.
    const errors = deckErrors(
      seat.heroId,
      seat.aspect,
      [...seat.deckCards, ...removedCampaignCards(c, index)],
      seat.deckAspects,
    );
    requireValue(!errors.length, errors[0]);
  }
  validateOfficialCampaign(c);
  requireValue(
    Array.isArray(c.stages) && c.stages.length >= 1 && c.stages.length <= 12,
    "Choose 1–12 campaign missions.",
  );
  for (const stage of c.stages) {
    const v = VILLAINS.find((v) => v.id === stage?.villainId);
    requireValue(
      v &&
        Array.isArray(stage.modules) &&
        stage.modules.length === scenarioModuleCount(v, c.heroes.length),
      "Invalid campaign scenario setup.",
    );
    requireValue(
      new Set(stage.modules).size === stage.modules.length &&
        stage.modules.every((id) =>
          scenarioModules(v.id).some((m) => m.id === id),
        ),
      "Choose distinct supported modular sets.",
    );
  }
  requireValue(
    Array.isArray(c.attempts) && c.attempts.length <= 1000,
    "Invalid campaign journal.",
  );
  let nextStage = 0;
  // Fear No Evil: the players choose the order of the scenarios.
  const fne = c.official?.id === "fne";
  const ids = new Set<string>();
  for (const a of c.attempts) {
    requireValue(
      a &&
        typeof a.missionId === "string" &&
        !!a.missionId &&
        !ids.has(a.missionId),
      "Duplicate campaign result.",
    );
    requireValue(
      (fne
        ? Number.isInteger(a.stage) && a.stage >= 0 && a.stage < c.stages.length
        : a.stage === nextStage && nextStage < c.stages.length) &&
        ["won", "lost"].includes(a.outcome),
      "Invalid campaign progression.",
    );
    requireValue(
      Number.isInteger(a.round) &&
        a.round > 0 &&
        Number.isInteger(a.seed) &&
        a.seed >= 0 &&
        a.seed <= 0xffffffff &&
        Number.isFinite(Date.parse(a.finishedAt)),
      "Invalid campaign result.",
    );
    ids.add(a.missionId);
    if (a.outcome === "won") nextStage++;
  }
  if (c.game !== null) {
    const g = c.game;
    requireValue(
      g && g.version === 1 && g.accountMission?.id && g.campaign?.id === c.id,
      "Invalid campaign table.",
    );
    const index = g.campaign.stage;
    requireValue(
      Number.isInteger(index) && index >= 0 && index < c.stages.length,
      "Invalid campaign mission.",
    );
    const recorded = c.attempts.find(
      (a) => a.missionId === g.accountMission?.id,
    );
    requireValue(
      recorded
        ? c.attempts.at(-1) === recorded &&
            recorded.stage === index &&
            recorded.outcome === g.phase
        : (fne ? fneScenarioOpen(c, index) : index === nextStage) &&
            !["won", "lost"].includes(g.phase),
      "The campaign table does not match its journal.",
    );
    requireValue(
      g.villainId === c.stages[index].villainId &&
        g.difficulty === c.difficulty &&
        (g.heroic || 0) === c.heroic &&
        JSON.stringify(g.modules || [g.module]) ===
          JSON.stringify(c.stages[index].modules),
      "The campaign setup changed.",
    );
    requireValue(
      Array.isArray(g.players) &&
        g.players.length === c.heroes.length &&
        g.players.every(
          (s, i) =>
            s.heroId === c.heroes[i].heroId &&
            // Between an official campaign's scenarios, decks and aspects can
            // change after the finished table (deck customization, an ally
            // removed from the campaign).
            ((!!c.official && ["won", "lost"].includes(g.phase)) ||
              (s.aspect === c.heroes[i].aspect &&
                JSON.stringify(s.deckCards) ===
                  JSON.stringify(c.heroes[i].deckCards))),
        ),
      "The campaign team changed.",
    );
    validateCampaignTable(g);
  }
}
/** Starting another attempt is only legal after the previous one has finished. */
export function launchCampaign(
  c: Campaign,
  pacing: Pacing,
  options: {
    /** Expert campaign: each player heals to full (an obligation in The
     * Rise of Red Skull, 1 unit in The Galaxy's Most Wanted, an
     * acceleration token in The Mad Titan's Shadow). */
    heal?: boolean[];
    /** The Galaxy's Most Wanted: reveal Kree Supremacy against Ronan. */
    kreeSupremacy?: boolean;
    /** NeXt Evolution: the campaign player side scheme the group chooses
     * for this scenario. */
    scheme?: string;
    /** Mutant Genesis: roles, role-building cards and Captive allies. */
    mgc?: MgcLaunchChoices;
    /** Age of Apocalypse: the mission rewards' cards and Desperate
     * Measures. */
    aoa?: AoaLaunchChoices;
    /** Fear No Evil: the scenario, its Underling, Typhoid Mary's controller
     * and the environment Kingpin flips. */
    fne?: FneLaunchChoices;
    /** Agents of S.H.I.E.L.D.: the expert campaign's healing secret
     * counters. */
    aos?: AosLaunchChoices;
    mojo?: MojoLaunchChoices;
    random?: () => number;
  } = {},
): Campaign {
  validateCampaign(c);
  let stage = campaignStage(c);
  requireValue(stage < c.stages.length, "This campaign is complete.");
  if (c.official) {
    requireValue(!c.official.status, "This campaign is over.");
    if (c.official.id === "sm")
      requireValue(
        !c.official.pending?.length,
        "Choose the reputation track's rewards first.",
      );
    if (c.official.id === "rors") {
      requireValue(!c.official.pending, "Choose the campaign rewards first.");
      requireValue(
        c.heroes.every((_, i) => !campaignDeckNeedsCard(c, i)),
        "Add a card to each deck that lost an ally.",
      );
    }
    if (c.official.id === "fne")
      requireValue(
        c.heroes.every((_, i) => !campaignDeckNeedsCard(c, i)),
        "Add a card to each deck that lost cards removed from the campaign.",
      );
  }
  requireValue(
    !c.game || ["won", "lost"].includes(c.game.phase),
    "Resume the current campaign mission first.",
  );
  requireValue(
    c.attempts.length < 1000,
    "This campaign's attempt limit has been reached.",
  );
  // Fear No Evil: the chosen scenario and its recorded Underling.
  let underling: string | undefined;
  if (c.official?.id === "fne") {
    const chosen = fneLaunch(
      c,
      options.fne || {},
      options.random || Math.random,
    );
    c = chosen.c;
    stage = chosen.stage;
    underling = chosen.underling;
  }
  const setup = c.stages[stage];
  // NeXt Evolution: the chosen player side scheme is marked in the log for
  // this scenario (and must be chosen again if the players lose).
  if (c.official?.id === "next_evol") {
    const scheme = options.scheme ?? necForcedScheme(c);
    requireValue(
      scheme && necSchemeOptions(c).includes(scheme),
      "Choose a campaign player side scheme that has not been chosen before.",
    );
    c = {
      ...c,
      official: {
        ...c.official,
        log: {
          ...c.official.log,
          schemes: { ...c.official.log.schemes, [scheme]: { stage } },
        },
      },
    };
  }
  // Mutant Genesis: the roles chosen for Sabretooth are recorded.
  if (c.official?.id === "mut_gen" && stage === 0 && options.mgc?.roles) {
    const roles = options.mgc.roles;
    requireValue(
      roles.length === c.heroes.length &&
        roles.every((role) => MGC_ROLES.includes(role)) &&
        new Set(roles).size === roles.length,
      "Choose a different campaign role for each player.",
    );
    c = {
      ...c,
      official: {
        ...c.official,
        log: {
          ...c.official.log,
          players: c.official.log.players.map((p, i) => ({
            ...p,
            role: roles[i],
          })),
        },
      },
    };
  }
  // Age of Apocalypse: the reward cards chosen now are recorded for the
  // rest of the campaign.
  if (c.official?.id === "aoa" && options.aoa?.rewards)
    c = aoaRecordRewards(c, options.aoa.rewards);
  const campaign =
    c.official?.id === "aos"
      ? aosCampaignSetup(c, stage, options.aos || {})
      : c.official?.id === "fne"
        ? fneCampaignSetup(c, stage, options.heal || [], options.fne || {})
        : c.official?.id === "aoa"
          ? aoaCampaignSetup(c, stage, options.heal || [], options.aoa || {})
          : c.official?.id === "mut_gen"
            ? mgcCampaignSetup(
                c,
                stage,
                options.heal || [],
                options.mgc || {},
                options.random || Math.random,
              )
            : c.official?.id === "next_evol"
              ? necCampaignSetup(c, stage, options.heal || [])
              : c.official?.id === "sm"
                ? smCampaignSetup(
                    c,
                    stage,
                    options.heal || [],
                    options.random || Math.random,
                  )
                : c.official?.id === "mts"
                  ? mtsCampaignSetup(c, stage, options.heal || [])
                  : c.official?.id === "gmw"
                    ? gmwCampaignSetup(
                        c,
                        stage,
                        options.heal || [],
                        !!options.kreeSupremacy,
                      )
                    : c.official?.id === "mojo"
                      ? mojoCampaignSetup(
                          c,
                          options.heal || [],
                          options.mojo || {},
                        )
                      : c.official
                        ? rorsCampaignSetup(
                            c,
                            stage,
                            options.heal || [],
                            options.random || Math.random,
                          )
                        : undefined;
  const game = newGame({
    ...c.heroes[0],
    heroes: structuredClone(c.heroes),
    ...setup,
    module: setup.modules[0],
    difficulty: c.difficulty,
    heroic: c.heroic,
    guided: true,
    pacing,
    ...(underling ? { underling } : {}),
    ...(campaign ? { campaign } : {}),
  });
  game.accountMission = {
    id: crypto.randomUUID(),
    startedAt: new Date().toISOString(),
  };
  game.campaign = { id: c.id, stage };
  return { ...c, game };
}
/** A stale replay or unrelated table cannot advance or replace a newer attempt. */
export function recordCampaignGame(
  c: Campaign,
  game: GameState,
  /** Fear No Evil: the next campaign setup's random draw. */
  random: () => number = Math.random,
): Campaign {
  if (
    game.campaign?.id !== c.id ||
    !c.game ||
    game.accountMission?.id !== c.game.accountMission?.id
  )
    return c;
  const recorded = c.attempts.some(
    (a) => a.missionId === game.accountMission!.id,
  );
  if (recorded) return c;
  const finished = game.phase === "won" || game.phase === "lost";
  const next: Campaign = {
    ...c,
    game: structuredClone(game),
    attempts: finished
      ? [
          ...c.attempts,
          {
            missionId: game.accountMission!.id,
            stage: game.campaign.stage,
            outcome: game.phase as "won" | "lost",
            round: game.round,
            seed: game.startSeed || 0,
            finishedAt: new Date().toISOString(),
          },
        ]
      : c.attempts,
  };
  const result =
    finished && next.official
      ? next.official.id === "aos"
        ? applyAosResult(next, game, random)
        : next.official.id === "fne"
          ? applyFneResult(next, game, random)
          : next.official.id === "aoa"
            ? applyAoaResult(next, game)
            : next.official.id === "mut_gen"
              ? applyMgcResult(next, game)
              : next.official.id === "next_evol"
                ? applyNecResult(next, game)
                : next.official.id === "sm"
                  ? applySmResult(next, game)
                  : next.official.id === "mts"
                    ? applyMtsResult(next, game)
                    : next.official.id === "gmw"
                      ? applyGmwResult(next, game)
                      : next.official.id === "mojo"
                        ? applyMojoResult(next, game)
                        : applyRorsResult(next, game)
      : next;
  validateCampaign(result);
  return result;
}
// ---------------------------------------------------------------------------
// The Rise of Red Skull's official campaign
// ---------------------------------------------------------------------------

const baseHP = (heroId: string) =>
  card(HEROES.find((h) => h.id === heroId)!.code).health!;
const includes = (list: readonly string[], code: unknown) =>
  typeof code === "string" && list.includes(code);
/** The allies Hydra Prison removed from this seat's deck. */
export function rorsRemovedAllies(c: Campaign, seat: number): string[] {
  return (c.official?.id === "rors" ? c.official.log.removedAllies : [])
    .filter((a) => a.seat === seat)
    .map((a) => a.code);
}
/** The cards an official campaign took out of this seat's deck: the allies
 * Hydra Prison removed (The Rise of Red Skull), or the cards whose titles
 * were removed from the Fear No Evil campaign. */
export function removedCampaignCards(c: Campaign, seat: number): string[] {
  if (c.official?.id === "fne")
    return [...(c.official.log.players[seat]?.removedCards || [])];
  return rorsRemovedAllies(c, seat);
}
/** Fear No Evil: a card whose title was removed from the campaign. */
function fneTitleRemoved(c: Campaign, code: string): boolean {
  if (c.official?.id !== "fne") return false;
  const name = (card(code)?.name || "").toLowerCase();
  return c.official.log.removed.some((t) => t.toLowerCase() === name);
}
/** A deck that lost cards below the minimum size must gain a card. */
export function campaignDeckNeedsCard(c: Campaign, seat: number): boolean {
  return (
    removedCampaignCards(c, seat).length > 0 &&
    deckSizeFor(c.heroes[seat].deckCards) < MIN_DECK_SIZE
  );
}
/** The cards that can replace the cards removed from the campaign. */
export function campaignDeckCardOptions(c: Campaign, seat: number): string[] {
  const s = c.heroes[seat];
  const removed = removedCampaignCards(c, seat);
  return [...new Set(deckOptions(s.heroId, s.aspect).map((x) => x.code))]
    .filter(
      (code) =>
        !removed.includes(code) &&
        !fneTitleRemoved(c, code) &&
        !deckErrors(
          s.heroId,
          s.aspect,
          [...s.deckCards, code, ...removed],
          s.deckAspects,
        ).length,
    )
    .slice(0, 200);
}
/** Between scenarios each player may change aspects and deck contents
 * (deck customization rules); their identity stays the same. Each seat whose
 * hero is in the given team takes that team's deck, without the allies
 * removed from the campaign. The Galaxy's Most Wanted's expert campaign
 * keeps every deck's aspect and basic cards. */
export function updateOfficialDecks(
  c: Campaign,
  team: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[],
): Campaign {
  requireValue(c.official, "Only an official campaign changes decks.");
  requireValue(!c.official.status, "This campaign is over.");
  requireValue(
    !(c.official.id === "gmw" && c.official.expert),
    "An expert campaign keeps each deck's aspect and basic cards.",
  );
  requireValue(
    !c.game || ["won", "lost"].includes(c.game.phase),
    "Finish the current mission first.",
  );
  let changed = 0;
  // Fear No Evil: the cards each new deck loses to the removed titles.
  const byTitle: Record<number, string[]> = {};
  const heroes = c.heroes.map((seat, i) => {
    const next = team.find((t) => t.heroId === seat.heroId);
    if (!next) return seat;
    changed++;
    const removed = [...rorsRemovedAllies(c, i)];
    const deckCards = [
      ...(next.deckCards ||
        deckCodes(next.heroId, next.aspect, next.deckAspects)),
    ].filter((code) => {
      if (fneTitleRemoved(c, code)) {
        (byTitle[i] ||= []).push(code);
        return false;
      }
      const k = removed.indexOf(code);
      if (k < 0) return true;
      removed.splice(k, 1);
      return false;
    });
    return {
      heroId: seat.heroId,
      aspect: next.aspect,
      deckCards,
      ...(next.deckAspects ? { deckAspects: [...next.deckAspects] } : {}),
    };
  });
  requireValue(changed > 0, "Select one of this campaign's heroes in Play.");
  const o = c.official;
  const next: Campaign =
    o.id === "fne"
      ? {
          ...c,
          heroes,
          official: {
            ...o,
            log: {
              ...o.log,
              players: o.log.players.map((p, i) =>
                team.some((t) => t.heroId === c.heroes[i].heroId)
                  ? { ...p, removedCards: byTitle[i] || [] }
                  : p,
              ),
            },
          },
        }
      : { ...c, heroes };
  validateCampaign(next);
  return next;
}
/** Add a card to a deck that lost cards below the minimum size. */
export function addCampaignDeckCard(
  c: Campaign,
  seat: number,
  code: string,
): Campaign {
  requireValue(
    campaignDeckNeedsCard(c, seat),
    "This deck does not need another card.",
  );
  requireValue(
    campaignDeckCardOptions(c, seat).includes(code),
    "Choose a card this deck can include.",
  );
  const heroes = structuredClone(c.heroes);
  heroes[seat].deckCards.push(code);
  const next = { ...c, heroes };
  validateCampaign(next);
  return next;
}
/** The extra hit points of each Condition upgrade. */
const CONDITION_HP: Record<string, number> = {
  "04159": 2,
  "04160": 1,
  "04161": 3,
  "04162": 4,
};
/** An identity's full hit points, its Condition upgrade included. */
export function rorsFullHP(c: Campaign, seat: number): number {
  const condition =
    c.official?.id === "rors"
      ? c.official.log.players[seat]?.condition
      : undefined;
  return (
    baseHP(c.heroes[seat].heroId) +
    (condition ? CONDITION_HP[condition.slice(0, 5)] || 0 : 0)
  );
}
/** Expert campaign: whether this player may (or, after being defeated, must)
 * heal to full by adding a random obligation before the next scenario. */
export function rorsHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "rors" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.obligations.length >= RORS_EXPERT_OBLIGATIONS.length) return "none";
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < rorsFullHP(c, seat) ? "optional" : "none";
}
/** The scenario's campaign setup, built from the log and the players'
 * setup choices. */
export function rorsCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  random: () => number,
): RorsCampaignSetup {
  const o = c.official as RorsOfficialCampaign;
  const log = o.log;
  return {
    campaign: "rors",
    expert: o.expert,
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const obligations = [...p.obligations];
      const healing = rorsHealing(c, i);
      let hp = o.expert && stage > 0 ? p.hp : undefined;
      if (healing === "required" || (healing === "optional" && heal[i])) {
        const left = RORS_EXPERT_OBLIGATIONS.filter(
          (code) => !obligations.includes(code),
        );
        obligations.push(left[Math.floor(random() * left.length)]);
        hp = undefined;
      }
      return {
        cards: [
          ...(p.tech ? [p.tech] : []),
          ...(p.condition ? [p.condition] : []),
          ...p.rescued,
        ],
        obligations,
        ...(hp !== undefined ? { hp } : {}),
        ...(rorsRemovedAllies(c, i).length
          ? { removedCards: rorsRemovedAllies(c, i) }
          : {}),
      };
    }),
    experimental: stage > 0 ? [...log.experimental] : [],
    mainSchemeThreat:
      stage === 4 ? (log.delay || 0) * (o.expert ? c.heroes.length : 1) : 0,
    dealEncounter: stage === 4 && o.expert ? [...log.engaged] : [],
  };
}
/** A finished official game: a win follows the scenario's victory
 * instructions; a loss can be retried, except Red Skull in an expert
 * campaign. */
function applyRorsResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as RorsOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = rorsCampaignOutcome(game);
  const setup = game.rorsCampaign?.setup;
  const log = structuredClone(o.log);
  const heroes = structuredClone(c.heroes);
  const active = (i: number) => !outcome.defeated[i];
  log.players.forEach((p, i) => {
    // Obligations added during setup stay in the deck.
    if (setup?.seats[i]) p.obligations = [...setup.seats[i].obligations];
    // A Tech upgrade used this game left the campaign log.
    for (const code of outcome.removed[i] || []) {
      if (p.tech === code) delete p.tech;
      if (!log.removed.includes(code)) log.removed.push(code);
    }
    if (!o.expert) return;
    if (active(i)) {
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    } else {
      delete p.hp;
      p.defeated = true;
    }
  });
  // A player defeated in a win takes no part in its victory instructions.
  const seats = c.heroes.map((_, i) => i).filter(active);
  let pending: RorsOfficialCampaign["pending"];
  let status: RorsOfficialCampaign["status"];
  switch (stage) {
    case 0:
      log.experimental = [...outcome.experimental];
      if (seats.length) pending = { kind: "tech", seats };
      break;
    case 1: {
      log.delay = outcome.delay;
      const choosing = seats.filter((i) => !log.players[i].condition);
      if (choosing.length) pending = { kind: "basic", seats: choosing };
      break;
    }
    case 2:
      for (const i of seats)
        for (const code of outcome.rescued[i] || [])
          if (!log.players[i].rescued.includes(code))
            log.players[i].rescued.push(code);
      break;
    case 3:
      log.engaged = seats.filter((i) => outcome.engaged[i]);
      if (outcome.prisonInPlay)
        for (const prisoner of outcome.prisoners) {
          log.removedAllies.push({ seat: prisoner.seat, code: prisoner.code });
          const deck = heroes[prisoner.seat]?.deckCards;
          const k = deck ? deck.indexOf(prisoner.code) : -1;
          if (k >= 0) deck.splice(k, 1);
        }
      else {
        const flipping = seats.filter(
          (i) =>
            outcome.heroForm[i] &&
            includes(RORS_BASIC_UPGRADES, log.players[i].condition),
        );
        if (flipping.length) pending = { kind: "improved", seats: flipping };
      }
      break;
    case 4:
      status = "won";
      break;
  }
  return {
    ...c,
    heroes,
    official: {
      id: o.id,
      expert: o.expert,
      log,
      ...(pending ? { pending } : {}),
      ...(status ? { status } : {}),
    },
  };
}
// ---------------------------------------------------------------------------
// The Galaxy's Most Wanted's official campaign
// ---------------------------------------------------------------------------

/** Expert campaign, before scenarios 2–5: a wounded player may spend 1 unit
 * to heal to full ("optional"); a player defeated in the last win rejoins
 * at full hit points ("free"). */
export function gmwHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "free" {
  const o = c.official;
  if (o?.id !== "gmw" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "free";
  return p.hp < baseHP(c.heroes[seat].heroId) && p.units >= 1
    ? "optional"
    : "none";
}
/** The Market cards a player can buy: affordable with their unspent units
 * and not yet bought by any player (one copy per campaign). */
export function gmwMarketOptions(c: Campaign, seat: number): string[] {
  const o = c.official;
  if (o?.id !== "gmw" || o.status) return [];
  const owned = o.log.players.flatMap((p) => p.market);
  const units = o.log.players[seat]?.units || 0;
  return GMW_MARKET_CARDS.filter(
    (code) => !owned.includes(code) && gmwUnitCost(code) <= units,
  );
}
/** Between scenarios: a player spends units on a Market card, which joins
 * their deck for the rest of the campaign. */
export function buyGmwMarketCard(
  c: Campaign,
  seat: number,
  code: string,
): Campaign {
  const o = c.official;
  requireValue(
    o?.id === "gmw",
    "Only The Galaxy's Most Wanted campaign has The Market.",
  );
  requireValue(!o.status, "This campaign is over.");
  requireValue(
    !c.game || ["won", "lost"].includes(c.game.phase),
    "Finish the current mission first.",
  );
  requireValue(
    gmwMarketOptions(c, seat).includes(code),
    "This player cannot buy that Market card.",
  );
  const log = structuredClone(o.log);
  log.players[seat].units -= gmwUnitCost(code);
  log.players[seat].market.push(code);
  const next: Campaign = { ...c, official: { ...o, log } };
  validateCampaign(next);
  return next;
}
/** The units each player records after winning scenario `stage`. */
export function gmwUnitsFor(
  stage: number,
  outcome: GmwCampaignOutcome,
): number {
  let units = 1 + Math.min(3, outcome.victory);
  if (stage === 0)
    units += (outcome.minions ? 0 : 1) + (outcome.stage === "1B" ? 1 : 0);
  else if (stage === 1)
    units +=
      (outcome.collectionSize <= 1 ? 1 : 0) +
      (outcome.mainThreat === 0 ? 1 : 0);
  else if (stage === 2) units += Math.floor(outcome.artifacts.length / 2);
  else if (stage === 3)
    units += (outcome.evasion <= 1 ? 1 : 0) + (outcome.stage === "1B" ? 1 : 0);
  return units;
}
/** The scenario's campaign setup, built from the log and the players'
 * setup choices. */
export function gmwCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  kreeSupremacy: boolean,
): GmwCampaignSetup {
  const o = c.official as GmwOfficialCampaign;
  const log = o.log;
  return {
    campaign: "gmw",
    expert: o.expert,
    stage,
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const healing = gmwHealing(c, i);
      const healed = healing === "optional" && !!heal[i];
      const hp =
        o.expert && stage > 0 && healing !== "free" && !healed
          ? p.hp
          : undefined;
      const collection =
        stage === 2
          ? log.collection.filter((x) => x.seat === i).map((x) => x.code)
          : [];
      return {
        cards: [...p.market],
        ...(hp !== undefined ? { hp } : {}),
        ...(collection.length ? { collection } : {}),
        ...(healed ? { healed: true } : {}),
      };
    }),
    marks: log.headhunter.length,
    artifacts: stage === 3 ? [...log.artifacts] : [],
    ...(stage === 4 && log.powerStone !== undefined
      ? { powerStone: log.powerStone }
      : {}),
    ...(stage === 4 ? { evasion: log.evasion || 0 } : {}),
    ...(stage === 4 && kreeSupremacy ? { kreeSupremacy: true } : {}),
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a loss can be retried, except Ronan in an expert campaign. */
function applyGmwResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as GmwOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = gmwCampaignOutcome(game);
  const setup = game.gmwCampaign?.setup;
  const log = structuredClone(o.log);
  // In an expert campaign a defeated player skips the victory instructions.
  const active = (i: number) => !o.expert || !outcome.defeated[i];
  const units = gmwUnitsFor(stage, outcome);
  log.players.forEach((p, i) => {
    // A unit spent to heal during setup leaves the log with the win.
    if (setup?.seats[i]?.healed) p.units = Math.max(0, p.units - 1);
    if (stage < 4 && active(i)) p.units += units;
    if (!o.expert) return;
    if (active(i)) {
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    } else {
      delete p.hp;
      p.defeated = true;
    }
  });
  if (stage < 4 && outcome.headhunter && !log.headhunter.includes(stage))
    log.headhunter.push(stage);
  if (stage === 1) log.collection = outcome.collection.map((x) => ({ ...x }));
  if (stage === 2) log.artifacts = [...outcome.artifacts];
  if (stage === 3) {
    if (outcome.powerStone !== undefined) log.powerStone = outcome.powerStone;
    else delete log.powerStone;
    log.evasion = outcome.evasion;
  }
  return {
    ...c,
    official: {
      id: "gmw",
      expert: o.expert,
      log,
      ...(stage === 4 ? { status: "won" as const } : {}),
    },
  };
}
/** The players' choices for the waiting victory instructions, by seat: a
 * Tech or Basic upgrade code, null to decline a Basic upgrade, or whether
 * to flip a Basic upgrade to its Improved side. */
export function chooseRorsRewards(
  c: Campaign,
  choices: Record<number, string | boolean | null | undefined>,
): Campaign {
  const o = c.official;
  requireValue(
    o?.id === "rors" && o.pending,
    "No campaign rewards are waiting.",
  );
  const log = structuredClone(o.log);
  const picked: string[] = [];
  for (const seat of o.pending.seats) {
    const choice = choices[seat];
    const p = log.players[seat];
    if (o.pending.kind === "tech") {
      requireValue(
        includes(RORS_TECH_UPGRADES, choice) &&
          !picked.includes(choice as string) &&
          !log.removed.includes(choice as string) &&
          !log.players.some((q) => q.tech === choice),
        "Each player chooses a different Tech upgrade.",
      );
      picked.push(choice as string);
      p.tech = choice as string;
    } else if (o.pending.kind === "basic") {
      if (!choice) continue;
      const base = String(choice).slice(0, 5);
      requireValue(
        includes(RORS_BASIC_UPGRADES, choice) &&
          !picked.includes(base) &&
          !log.players.some((q) => q.condition?.slice(0, 5) === base),
        "Each player may choose a different Basic Condition upgrade.",
      );
      picked.push(base);
      p.condition = choice as string;
    } else if (choice === true) {
      requireValue(
        includes(RORS_BASIC_UPGRADES, p.condition),
        "Only a Basic Condition upgrade can be improved.",
      );
      p.condition = `${p.condition!.slice(0, 5)}b`;
    }
  }
  const next: Campaign = {
    ...c,
    official: {
      id: o.id,
      expert: o.expert,
      log,
      ...(o.status ? { status: o.status } : {}),
    },
  };
  validateCampaign(next);
  return next;
}
function validateOfficialCampaign(c: Campaign) {
  const o = c.official;
  if (o === undefined) return;
  if (o?.id === "mojo") {
    requireValue(
      typeof o.expert === "boolean" && Array.isArray(c.attempts),
      "Invalid MojoMania journal.",
    );
    validateMojoLog(c, o);
    return;
  }
  requireValue(
    o &&
      (o.id === "rors" ||
        o.id === "gmw" ||
        o.id === "mts" ||
        o.id === "sm" ||
        o.id === "next_evol" ||
        o.id === "mut_gen" ||
        o.id === "aoa" ||
        o.id === "fne" ||
        o.id === "aos") &&
      typeof o.expert === "boolean",
    "Unsupported official campaign.",
  );
  const villains =
    o.id === "aos"
      ? AOS_CAMPAIGN_VILLAINS
      : o.id === "fne"
        ? FNE_CAMPAIGN_VILLAINS
        : o.id === "aoa"
          ? AOA_CAMPAIGN_VILLAINS
          : o.id === "mut_gen"
            ? MUT_GEN_CAMPAIGN_VILLAINS
            : o.id === "next_evol"
              ? NEXT_EVOL_CAMPAIGN_VILLAINS
              : o.id === "sm"
                ? SM_CAMPAIGN_VILLAINS
                : o.id === "mts"
                  ? MTS_CAMPAIGN_VILLAINS
                  : o.id === "gmw"
                    ? GMW_CAMPAIGN_VILLAINS
                    : RORS_CAMPAIGN_VILLAINS;
  requireValue(
    c.stages.length === villains.length &&
      c.stages.every((s, i) => s.villainId === villains[i]),
    "The official campaign's scenarios cannot change.",
  );
  const seat = (i: unknown) =>
    Number.isInteger(i) &&
    (i as number) >= 0 &&
    (i as number) < c.heroes.length;
  const codes = (list: unknown, allowed: readonly string[]) =>
    Array.isArray(list) &&
    list.every((code) => includes(allowed, code)) &&
    new Set(list).size === list.length;
  requireValue(
    o.status === undefined || ["won", "lost"].includes(o.status),
    "Invalid campaign status.",
  );
  if (o.id === "gmw") {
    validateGmwLog(c, o, seat, codes);
    return;
  }
  if (o.id === "mts") {
    validateMtsLog(c, o, codes);
    return;
  }
  if (o.id === "sm") {
    validateSmLog(c, o, seat, codes);
    return;
  }
  if (o.id === "next_evol") {
    validateNecLog(c, o, codes);
    return;
  }
  if (o.id === "mut_gen") {
    validateMgcLog(c, o, codes);
    return;
  }
  if (o.id === "aoa") {
    validateAoaLog(c, o, codes);
    return;
  }
  if (o.id === "fne") {
    validateFneLog(c, o);
    return;
  }
  if (o.id === "aos") {
    validateAosLog(c, o, codes);
    return;
  }
  const log = o.log;
  requireValue(
    log && Array.isArray(log.players) && log.players.length === c.heroes.length,
    "Invalid campaign log.",
  );
  for (const p of log.players)
    requireValue(
      p &&
        codes(p.obligations, RORS_EXPERT_OBLIGATIONS) &&
        codes(p.rescued, RORS_CAPTIVE_ALLIES) &&
        (p.tech === undefined || includes(RORS_TECH_UPGRADES, p.tech)) &&
        (p.condition === undefined ||
          includes(
            [...RORS_BASIC_UPGRADES, ...RORS_IMPROVED_UPGRADES],
            p.condition,
          )) &&
        (p.hp === undefined ||
          (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
        (p.defeated === undefined || typeof p.defeated === "boolean"),
      "Invalid campaign log.",
    );
  const unique = (list: (string | undefined)[]) => {
    const present = list.filter((x): x is string => !!x);
    return new Set(present).size === present.length;
  };
  requireValue(
    unique(log.players.map((p) => p.tech)) &&
      unique(log.players.map((p) => p.condition?.slice(0, 5))) &&
      unique(log.players.flatMap((p) => p.rescued)),
    "Each campaign card belongs to one deck.",
  );
  requireValue(
    codes(log.experimental, RORS_EXPERIMENTAL_WEAPONS) &&
      (log.delay === undefined ||
        (Number.isInteger(log.delay) && log.delay >= 0 && log.delay <= 99)) &&
      Array.isArray(log.engaged) &&
      log.engaged.every(seat) &&
      new Set(log.engaged).size === log.engaged.length &&
      Array.isArray(log.removedAllies) &&
      log.removedAllies.length <= 12 &&
      log.removedAllies.every(
        (a) =>
          a && seat(a.seat) && typeof a.code === "string" && !!card(a.code),
      ) &&
      codes(log.removed, RORS_TECH_UPGRADES),
    "Invalid campaign log.",
  );
  requireValue(
    o.pending === undefined ||
      (o.pending &&
        ["tech", "basic", "improved"].includes(o.pending.kind) &&
        Array.isArray(o.pending.seats) &&
        o.pending.seats.length > 0 &&
        o.pending.seats.every(seat)),
    "Invalid campaign rewards.",
  );
}
function validateGmwLog(
  c: Campaign,
  o: GmwOfficialCampaign,
  seat: (i: unknown) => boolean,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  requireValue(
    log && Array.isArray(log.players) && log.players.length === c.heroes.length,
    "Invalid campaign log.",
  );
  for (const p of log.players)
    requireValue(
      p &&
        Number.isInteger(p.units) &&
        p.units >= 0 &&
        p.units <= 999 &&
        codes(p.market, GMW_MARKET_CARDS) &&
        (p.hp === undefined ||
          (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
        (p.defeated === undefined || typeof p.defeated === "boolean"),
      "Invalid campaign log.",
    );
  const market = log.players.flatMap((p) => p.market);
  requireValue(
    new Set(market).size === market.length,
    "Each Market card can be used once per campaign.",
  );
  requireValue(
    Array.isArray(log.collection) &&
      log.collection.length <= 60 &&
      log.collection.every(
        (x) =>
          x && seat(x.seat) && typeof x.code === "string" && !!card(x.code),
      ) &&
      codes(log.artifacts, GMW_GALACTIC_ARTIFACTS) &&
      (log.powerStone === undefined || seat(log.powerStone)) &&
      Array.isArray(log.headhunter) &&
      log.headhunter.every((i) => [0, 1, 2, 3].includes(i)) &&
      new Set(log.headhunter).size === log.headhunter.length &&
      (log.evasion === undefined ||
        (Number.isInteger(log.evasion) &&
          log.evasion >= 0 &&
          log.evasion <= 99)),
    "Invalid campaign log.",
  );
}
function validateMtsLog(
  c: Campaign,
  o: MtsOfficialCampaign,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean"),
      ) &&
      codes(log.records, MTS_CAMPAIGN_RECORDS),
    "Invalid campaign log.",
  );
}
// ---------------------------------------------------------------------------
// The Mad Titan's Shadow's official campaign
// ---------------------------------------------------------------------------

/** Expert campaign, before scenarios 2–5: a wounded player may place an
 * acceleration token on the main scheme to heal to full ("optional"); a
 * player defeated in the last win rejoins that way ("required"). */
export function mtsHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "mts" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
/** The boxes each scenario's victory instructions check. */
export function mtsRecordsFor(
  stage: number,
  outcome: MtsCampaignOutcome,
): MtsCampaignRecord[] {
  const records: MtsCampaignRecord[] = [];
  if (stage === 0) {
    if (outcome.landingPad) records.push("cosmo");
    if (outcome.knowhere) records.push("securityBreach");
  } else if (stage === 1) {
    if (outcome.shawarmaPlace) records.push("shawarma");
    if (!outcome.blackSwan) records.push("blackSwan");
    if (outcome.towerDamaged) records.push("towerDamaged");
  } else if (stage === 2) {
    if (!outcome.protocols) records.push("systemShock");
    if (outcome.stones) records.push("stones");
  } else if (stage === 3) {
    if (outcome.nornStones) records.push("nornStone");
    if (outcome.armor) records.push("odin");
  }
  return records;
}
/** The scenario's campaign setup, built from the log and the players'
 * healing choices. */
export function mtsCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
): MtsCampaignSetup {
  const o = c.official as MtsOfficialCampaign;
  return {
    campaign: "mts",
    expert: o.expert,
    stage,
    seats: c.heroes.map((_, i) => {
      const healing = mtsHealing(c, i);
      const healed =
        healing === "required" || (healing === "optional" && !!heal[i]);
      const hp =
        o.expert && stage > 0 && !healed ? o.log.players[i].hp : undefined;
      return {
        ...(hp !== undefined ? { hp } : {}),
        ...(healed ? { healed: true } : {}),
      };
    }),
    records: [...o.log.records],
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a loss can be retried, except Loki in an expert campaign. */
function applyMtsResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as MtsOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = mtsCampaignOutcome(game);
  const log = structuredClone(o.log);
  for (const record of mtsRecordsFor(stage, outcome))
    if (!log.records.includes(record)) log.records.push(record);
  log.records.sort(
    (a, b) => MTS_CAMPAIGN_RECORDS.indexOf(a) - MTS_CAMPAIGN_RECORDS.indexOf(b),
  );
  if (o.expert)
    log.players.forEach((p, i) => {
      // A defeated player skips the victory instructions.
      if (outcome.defeated[i]) {
        delete p.hp;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  return {
    ...c,
    official: {
      id: "mts",
      expert: o.expert,
      log,
      ...(stage === 4 ? { status: "won" as const } : {}),
    },
  };
}
// ---------------------------------------------------------------------------
// Sinister Motives's official campaign
// ---------------------------------------------------------------------------

/** The modular sets the campaign prohibits (rulebook p. 3). */
export const SM_PROHIBITED_SETS = ["osborn_tech", "sinister_assault"] as const;
/** A seeded random number generator (mulberry32) for the reputation track's
 * random choices, so a recorded victory is reproducible. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pickRandom<T>(list: readonly T[], n: number, random: () => number) {
  const pool = [...list];
  const picked: T[] = [];
  while (picked.length < n && pool.length)
    picked.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  return picked;
}
/** Expert campaign, before scenarios 2–5: a wounded player may deal
 * themself facedown encounter cards to reset to full hit points
 * ("optional"); a player defeated in the last win rejoins that way
 * ("required"). */
export function smHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "sm" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
/** Aspect Advantage: the aspect cards (any aspect) this player may add,
 * one per title. */
export function smAspectOptions(c: Campaign, seat: number): string[] {
  const heroId = c.heroes[seat].heroId;
  const titles = new Set<string>();
  const codes: string[] = [];
  for (const aspect of ASPECTS)
    for (const option of deckOptions(heroId, aspect.id, [aspect.id])) {
      const code = typeof option === "string" ? option : option.code;
      const printed = card(code);
      if (printed.faction_code !== aspect.id || titles.has(printed.name))
        continue;
      titles.add(printed.name);
      codes.push(code);
    }
  return codes;
}
/** Planning Ahead: the cards in this player's deck, one per title. */
export function smPlanningOptions(c: Campaign, seat: number): string[] {
  const titles = new Set<string>();
  return c.heroes[seat].deckCards.filter((code) => {
    const title = card(code)?.name;
    if (!title || titles.has(title)) return false;
    titles.add(title);
    return true;
  });
}
/** S.H.I.E.L.D. Tech: deal 3 upgrades at random, from those no player has
 * added to their deck. */
function techOffer(log: SmCampaignLog, seed: number): string[] {
  const taken = new Set(log.players.map((p) => p.tech).filter(Boolean));
  return pickRandom(
    SM_SHIELD_TECH.filter((code) => !taken.has(code)),
    3,
    seededRandom(seed),
  );
}
/** The scenario's campaign setup, built from the log and the players'
 * choices to reset their hit points. */
export function smCampaignSetup(
  c: Campaign,
  stage: number,
  reset: boolean[],
  random: () => number,
): SmCampaignSetup {
  const o = c.official as SmOfficialCampaign;
  const log = o.log;
  // A random Community Service side scheme, not recorded in the log after
  // the first scenario.
  const pool = SM_COMMUNITY_SERVICE.filter(
    (code) => stage === 0 || !log.communityService.includes(code),
  );
  const communityService =
    stage <= 3 && pool.length
      ? pool[Math.floor(random() * pool.length)]
      : undefined;
  return {
    campaign: "sm",
    expert: o.expert,
    stage,
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const healing = smHealing(c, i);
      const resets =
        healing === "required" || (healing === "optional" && !!reset[i]);
      const hp = o.expert && stage > 0 && !resets ? p.hp : undefined;
      return {
        ...(hp !== undefined ? { hp } : {}),
        ...(resets ? { reset: true } : {}),
        ...(p.tech ? { tech: p.tech } : {}),
        ...(p.aspect ? { aspect: p.aspect } : {}),
        ...(p.planning ? { planning: p.planning } : {}),
      };
    }),
    reputation: log.reputation,
    osbornTech: [...log.osbornTech],
    ...(communityService ? { communityService } : {}),
    ...(stage === 3 && log.wakingNightmare !== undefined
      ? { wakingNightmare: log.wakingNightmare }
      : {}),
    ...(stage === 4 && log.lastOnesStanding
      ? { lastOnesStanding: [...log.lastOnesStanding] }
      : {}),
  };
}
/** A finished game of the campaign: a win marks the reputation track and
 * follows the scenario's victory instructions; a loss can be retried,
 * except Venom Goblin in an expert campaign. */
function applySmResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as SmOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = smCampaignOutcome(game);
  const log = structuredClone(o.log);
  const random = seededRandom((game.startSeed || 0) + stage * 7919);
  // The campaign log.
  if (stage <= 3)
    for (const code of outcome.communityService)
      if (!log.communityService.includes(code)) log.communityService.push(code);
  if (stage === 2) log.wakingNightmare = outcome.wakingNightmare;
  if (stage === 3) log.lastOnesStanding = [...outcome.lastOnesStanding];
  if (o.expert)
    log.players.forEach((p, i) => {
      // A defeated player skips the victory instructions.
      if (outcome.defeated[i]) {
        delete p.hp;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  // The reputation track: mark nodes from the topmost unmarked one; each
  // white box resolves as its node is marked.
  const before = log.reputation;
  log.reputation = before + smReputationValue(outcome);
  const crossed = (node: number) => before < node && log.reputation >= node;
  const pending: SmPendingReward[] = [];
  const participants = c.heroes
    .map((_, i) => i)
    .filter((i) => !(o.expert && outcome.defeated[i]));
  if (stage === 4) log.finalScore = log.reputation;
  else {
    const osborn = () => {
      const [code] = pickRandom(
        SM_OSBORN_TECH.filter((x) => !log.osbornTech.includes(x)),
        1,
        random,
      );
      if (code) log.osbornTech.push(code);
    };
    if (crossed(SM_NODES.tech)) {
      const seed = Math.floor(random() * 2 ** 31);
      pending.push(
        ...participants.map((seat) => ({
          kind: "tech" as const,
          seat,
          seed: seed + seat,
        })),
      );
    }
    if (crossed(SM_NODES.osborn)) osborn();
    if (crossed(SM_NODES.aspect))
      pending.push(
        ...participants.map((seat) => ({ kind: "aspect" as const, seat })),
      );
    if (crossed(SM_NODES.osbornSecond)) osborn();
    if (crossed(SM_NODES.planning))
      pending.push(
        ...participants.map((seat) => ({ kind: "planning" as const, seat })),
      );
    if (crossed(SM_NODES.osbornThird)) osborn();
    if (pending[0]?.kind === "tech")
      pending[0] = { ...pending[0], offered: techOffer(log, pending[0].seed!) };
  }
  return {
    ...c,
    official: {
      id: "sm",
      expert: o.expert,
      log,
      ...(pending.length ? { pending } : {}),
      ...(stage === 4 ? { status: "won" as const } : {}),
    },
  };
}
/** The player's choice for the first waiting reward: a S.H.I.E.L.D. Tech
 * upgrade among those dealt (null declines it), an aspect card for Aspect
 * Advantage, or a card of their deck for Planning Ahead. */
export function chooseSmReward(c: Campaign, choice: string | null): Campaign {
  const o = c.official;
  requireValue(
    o?.id === "sm" && o.pending?.length,
    "No reputation reward is waiting.",
  );
  const [step, ...rest] = o.pending;
  const log = structuredClone(o.log);
  const p = log.players[step.seat];
  if (step.kind === "tech") {
    requireValue(
      choice === null || (step.offered || []).includes(choice),
      "Choose one of the S.H.I.E.L.D. Tech upgrades dealt to you.",
    );
    if (choice) p.tech = choice;
  } else if (step.kind === "aspect") {
    requireValue(
      typeof choice === "string" &&
        smAspectOptions(c, step.seat).includes(choice),
      "Choose an aspect card for Aspect Advantage.",
    );
    p.aspect = choice;
  } else {
    requireValue(
      typeof choice === "string" &&
        c.heroes[step.seat].deckCards.includes(choice),
      "Choose a card from your deck for Planning Ahead.",
    );
    p.planning = choice;
  }
  // The next S.H.I.E.L.D. Tech deal comes from the upgrades still available.
  if (rest[0]?.kind === "tech" && !rest[0].offered)
    rest[0] = { ...rest[0], offered: techOffer(log, rest[0].seed || 0) };
  const next: Campaign = {
    ...c,
    official: {
      id: "sm",
      expert: o.expert,
      log,
      ...(rest.length ? { pending: rest } : {}),
      ...(o.status ? { status: o.status } : {}),
    },
  };
  validateCampaign(next);
  return next;
}
function validateSmLog(
  c: Campaign,
  o: SmOfficialCampaign,
  seat: (i: unknown) => boolean,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  const count = (n: unknown, max = 999) =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
  const cardCode = (code: unknown) =>
    typeof code === "string" && !!card(code)?.name;
  requireValue(
    c.stages.every((stage) =>
      stage.modules.every((m) => !includes(SM_PROHIBITED_SETS, m)),
    ),
    "The Sinister Motives campaign prohibits the Osborn Tech and Sinister Assault modular sets.",
  );
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean") &&
          (p.tech === undefined || includes(SM_SHIELD_TECH, p.tech)) &&
          (p.aspect === undefined || cardCode(p.aspect)) &&
          (p.planning === undefined || cardCode(p.planning)),
      ) &&
      codes(log.players.map((p) => p.tech).filter(Boolean), SM_SHIELD_TECH) &&
      count(log.reputation) &&
      codes(log.communityService, SM_COMMUNITY_SERVICE) &&
      codes(log.osbornTech, SM_OSBORN_TECH) &&
      (log.wakingNightmare === undefined || count(log.wakingNightmare)) &&
      (log.lastOnesStanding === undefined ||
        codes(log.lastOnesStanding, Object.keys(SM_SINISTER_ASSAULT))) &&
      (log.finalScore === undefined || count(log.finalScore)),
    "Invalid campaign log.",
  );
  requireValue(
    o.pending === undefined ||
      (Array.isArray(o.pending) &&
        o.pending.length > 0 &&
        o.pending.every(
          (r) =>
            r &&
            ["tech", "aspect", "planning"].includes(r.kind) &&
            seat(r.seat) &&
            (r.offered === undefined ||
              (codes(r.offered, SM_SHIELD_TECH) && r.offered.length <= 3)) &&
            (r.seed === undefined || Number.isInteger(r.seed)),
        )),
    "Invalid campaign rewards.",
  );
}
// ---------------------------------------------------------------------------
// NeXt Evolution's official campaign
// ---------------------------------------------------------------------------

/** Expert campaign, before scenarios 2–5: a wounded player may heal to full
 * hit points ("optional"): an acceleration token on the main scheme before
 * On the Run and Mister Sinister, a facedown encounter card before
 * Juggernaut and Stryfe; a player defeated in the last win rejoins that way
 * ("required"). */
export function necHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "next_evol" || !o.expert || campaignStage(c) === 0)
    return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
/** The player side scheme already chosen for the current scenario: a lost
 * scenario is replayed with the same scheme. */
export function necForcedScheme(c: Campaign): string | undefined {
  const o = c.official;
  if (o?.id !== "next_evol") return undefined;
  const stage = campaignStage(c);
  return NEC_SCHEMES.find((code) => o.log.schemes[code]?.stage === stage);
}
/** The player side schemes the group may choose for the current scenario:
 * those not chosen previously (or the one a lost attempt chose). */
export function necSchemeOptions(c: Campaign): string[] {
  const o = c.official;
  if (o?.id !== "next_evol") return [];
  const forced = necForcedScheme(c);
  if (forced) return [forced];
  return NEC_SCHEMES.filter((code) => !o.log.schemes[code]);
}
/** The campaign environments marked "Earned" in the log. */
export function necEarned(log: NecCampaignLog): string[] {
  return NEC_SCHEMES.filter((code) => log.schemes[code]?.earned).map(
    (code) => NEC_ENVIRONMENT[code],
  );
}
/** The scenario's campaign setup, built from the log and the players'
 * healing choices. The scenario's scheme is already marked in the log. */
export function necCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
): NecCampaignSetup {
  const o = c.official as NecOfficialCampaign;
  const log = o.log;
  const scheme = NEC_SCHEMES.find((code) => log.schemes[code]?.stage === stage);
  requireValue(scheme, "Choose the campaign player side scheme first.");
  const chosen = NEC_SCHEMES.filter(
    (code) => log.schemes[code] && log.schemes[code].stage <= stage,
  ).sort((a, b) => log.schemes[a].stage - log.schemes[b].stage);
  return {
    campaign: "next_evol",
    expert: o.expert,
    stage,
    seats: c.heroes.map((_, i) => {
      const healing = necHealing(c, i);
      const healed =
        healing === "required" || (healing === "optional" && !!heal[i]);
      const hp =
        o.expert && stage > 0 && !healed ? log.players[i].hp : undefined;
      return {
        ...(hp !== undefined ? { hp } : {}),
        ...(healed ? { heal: true } : {}),
      };
    }),
    scheme: scheme!,
    chosen,
    earned: necEarned(log),
    marauders: [...log.marauders],
    morlocks: log.morlocks || 0,
    ...(stage === 3 && log.hopeJuggernaut !== undefined
      ? { hopeDamage: log.hopeJuggernaut }
      : {}),
    ...(stage === 4 && log.hopeSinister !== undefined
      ? { hopeDamage: log.hopeSinister }
      : {}),
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a loss can be retried with the same player side scheme,
 * except Stryfe in an expert campaign. */
function applyNecResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as NecOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = necCampaignOutcome(game);
  const log = structuredClone(o.log);
  if (stage === 0) {
    log.marauders = outcome.marauders.filter((title) =>
      includes(NEXT_EVOL_MARAUDERS, title),
    );
    log.morlocks = outcome.morlocks;
  }
  // Each campaign environment in play is marked "Earned".
  for (const code of NEC_SCHEMES)
    if (outcome.earned.includes(NEC_ENVIRONMENT[code]) && log.schemes[code])
      log.schemes[code].earned = true;
  if (stage === 2) log.hopeJuggernaut = outcome.hopeDamage ?? 0;
  if (stage === 3) log.hopeSinister = outcome.hopeDamage ?? 0;
  if (o.expert)
    log.players.forEach((p, i) => {
      // A defeated player skips the victory instructions.
      if (outcome.defeated[i]) {
        delete p.hp;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  return {
    ...c,
    official: {
      id: "next_evol",
      expert: o.expert,
      log,
      ...(stage === 4 ? { status: "won" as const } : {}),
    },
  };
}
function validateNecLog(
  c: Campaign,
  o: NecOfficialCampaign,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  const stage = campaignStage(c);
  const count = (n: unknown, max: number) =>
    n === undefined ||
    (Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max);
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean"),
      ) &&
      codes(log.marauders, NEXT_EVOL_MARAUDERS) &&
      log.marauders.length <= 3 &&
      count(log.morlocks, 9) &&
      count(log.hopeJuggernaut, 9) &&
      count(log.hopeSinister, 9) &&
      log.schemes &&
      typeof log.schemes === "object" &&
      !Array.isArray(log.schemes),
    "Invalid campaign log.",
  );
  const rows = Object.entries(log.schemes);
  requireValue(
    rows.every(
      ([code, row]) =>
        includes(NEC_SCHEMES, code) &&
        row &&
        Number.isInteger(row.stage) &&
        row.stage >= 0 &&
        row.stage <= Math.min(stage, 4) &&
        (row.earned === undefined ||
          (typeof row.earned === "boolean" && row.stage < stage)),
    ) && new Set(rows.map(([, row]) => row.stage)).size === rows.length,
    "Invalid campaign log.",
  );
}

// ---------------------------------------------------------------------------
// Mutant Genesis's official campaign
// ---------------------------------------------------------------------------

/** Expert campaign, before scenarios 2–5: a wounded player may place an
 * acceleration token on the main scheme to heal to full ("optional"); a
 * player defeated in the last win rejoins that way ("required"). */
export function mgcHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "mut_gen" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
/** The players choose their campaign roles when setting up Sabretooth. */
export function mgcNeedsRoles(c: Campaign): boolean {
  const o = c.official;
  return o?.id === "mut_gen" && campaignStage(c) === 0;
}
/** The players earned their role upgrades for the current scenario: always
 * in Sabretooth, then by defeating the previous campaign side scheme. */
export function mgcUpgradesEarned(c: Campaign): boolean {
  const o = c.official;
  if (o?.id !== "mut_gen") return false;
  const stage = campaignStage(c);
  return stage === 0 || !!o.log.defeated[stage - 1];
}
/** The role upgrades still in this player's campaign pool. */
export function mgcRemainingUpgrades(
  c: Campaign,
  seat: number,
  role = c.official?.id === "mut_gen"
    ? c.official.log.players[seat]?.role
    : undefined,
): string[] {
  const o = c.official;
  if (o?.id !== "mut_gen" || !role) return [];
  const used = o.log.players[seat]?.usedUpgrades || [];
  return MGC_ROLE_UPGRADES[role].filter((code) => !used.includes(code));
}
/** Role-building: the events or upgrades this player may add from their
 * role's aspects (one copy each, outside deck size). */
export function mgcRoleCardOptions(
  c: Campaign,
  seat: number,
  type: "event" | "upgrade",
  role = c.official?.id === "mut_gen"
    ? c.official.log.players[seat]?.role
    : undefined,
): { code: string; name: string; aspect: string }[] {
  if (!role) return [];
  const heroId = c.heroes[seat].heroId;
  const seen = new Set<string>();
  return MGC_ROLE_ASPECTS[role]
    .flatMap((aspect) =>
      deckOptions(heroId, aspect as Aspect, [aspect as Aspect])
        .filter((x) => x.faction_code === aspect && x.type_code === type)
        .map((x) => ({ code: x.code, name: x.name, aspect })),
    )
    .filter((x) => !seen.has(x.code) && (seen.add(x.code), true))
    .sort(
      (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code),
    );
}
/** The scenario's campaign setup, built from the log and the players'
 * choices. */
export function mgcCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  choices: MgcLaunchChoices,
  random: () => number,
): MgcCampaignSetup {
  const o = c.official as MgcOfficialCampaign;
  const log = o.log;
  requireValue(
    log.players.every((p) => p.role) &&
      new Set(log.players.map((p) => p.role)).size === log.players.length,
    "Choose a different campaign role for each player.",
  );
  const earned = stage === 0 || !!log.defeated[stage - 1];
  const captives = Object.entries(choices.captives || {});
  requireValue(
    captives.every(
      ([code, seat]) =>
        stage >= 2 &&
        log.captives.includes(code) &&
        Number.isInteger(seat) &&
        seat >= 0 &&
        seat < c.heroes.length,
    ),
    "Each recorded Captive ally may be shuffled into one player's deck.",
  );
  return {
    campaign: "mut_gen",
    expert: o.expert,
    stage,
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const healing = mgcHealing(c, i);
      const healed =
        healing === "required" || (healing === "optional" && !!heal[i]);
      const hp = o.expert && stage > 0 && !healed ? p.hp : undefined;
      const pool = mgcRemainingUpgrades(c, i);
      const upgrade =
        earned && pool.length
          ? pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]
          : undefined;
      const cards = choices.roleCards?.[i] || {};
      requireValue(
        (!cards.event ||
          mgcRoleCardOptions(c, i, "event").some(
            (x) => x.code === cards.event,
          )) &&
          (!cards.upgrade ||
            mgcRoleCardOptions(c, i, "upgrade").some(
              (x) => x.code === cards.upgrade,
            )),
        "Role-building adds an event and an upgrade from the role's aspects.",
      );
      const mine = captives
        .filter(([, seat]) => seat === i)
        .map(([code]) => code);
      return {
        role: p.role,
        ...(hp !== undefined ? { hp } : {}),
        ...(healed ? { heal: true } : {}),
        ...(upgrade ? { upgrade } : {}),
        ...(cards.event ? { roleEvent: cards.event } : {}),
        ...(cards.upgrade ? { roleUpgrade: cards.upgrade } : {}),
        ...(p.lostAllies.length ? { lostAllies: [...p.lostAllies] } : {}),
        ...(mine.length ? { captives: mine } : {}),
      };
    }),
    futurePast: [...log.futurePast],
    removedFuturePast: [...log.removedFuturePast],
    ...(log.jubilee ? { jubilee: true } : {}),
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a loss can be retried, except Magneto's. */
function applyMgcResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as MgcOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return stage === 4 ? { ...c, official: { ...o, status: "lost" } } : c;
  const outcome = mgcOutcome(game);
  const log = structuredClone(o.log);
  if (stage < 4) log.defeated[stage] = outcome.defeated;
  // The Future Past cards in the victory display leave the campaign; those
  // in the encounter deck, discard pile and in play are recorded.
  log.removedFuturePast = FUTURE_PAST.filter(
    (code) =>
      log.removedFuturePast.includes(code) ||
      outcome.futurePastVictory.includes(code),
  );
  log.futurePast = FUTURE_PAST.filter(
    (code) =>
      outcome.futurePastInGame.includes(code) &&
      !log.removedFuturePast.includes(code),
  );
  // Each role upgrade that began the game in play leaves the campaign.
  game.mutgenCampaign?.setup?.seats.forEach((seat, i) => {
    const p = log.players[i];
    if (seat.upgrade && p && !p.usedUpgrades.includes(seat.upgrade))
      p.usedUpgrades.push(seat.upgrade);
  });
  if (stage >= 1 && stage <= 3) {
    if (outcome.jubilee) log.jubilee = true;
    else delete log.jubilee;
  }
  if (stage === 1)
    log.captives = CAPTIVE_ALLIES.filter((code) =>
      outcome.captives.includes(code),
    );
  if (stage === 2)
    for (const { seat, code } of outcome.prisoners) {
      const p = log.players[seat];
      if (p && !p.lostAllies.includes(code)) p.lostAllies.push(code);
    }
  if (o.expert)
    log.players.forEach((p, i) => {
      // A defeated player skips the victory instructions.
      if (outcome.defeatedPlayers[i]) {
        delete p.hp;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  return {
    ...c,
    official: {
      id: "mut_gen",
      expert: o.expert,
      log,
      ...(stage === 4 ? { status: "won" as const } : {}),
    },
  };
}
function validateMgcLog(
  c: Campaign,
  o: MgcOfficialCampaign,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  const stage = campaignStage(c);
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.role === undefined || MGC_ROLES.includes(p.role)) &&
          (p.role !== undefined || stage === 0) &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean") &&
          codes(p.usedUpgrades, p.role ? MGC_ROLE_UPGRADES[p.role] : []) &&
          Array.isArray(p.lostAllies) &&
          p.lostAllies.every(
            (code) => typeof code === "string" && !!card(code),
          ),
      ) &&
      new Set(log.players.filter((p) => p.role).map((p) => p.role)).size ===
        log.players.filter((p) => p.role).length &&
      Array.isArray(log.defeated) &&
      log.defeated.length <= Math.min(stage, 4) &&
      log.defeated.every((d) => typeof d === "boolean") &&
      codes(log.futurePast, FUTURE_PAST) &&
      codes(log.removedFuturePast, FUTURE_PAST) &&
      log.futurePast.every((code) => !log.removedFuturePast.includes(code)) &&
      (log.jubilee === undefined || typeof log.jubilee === "boolean") &&
      codes(log.captives, CAPTIVE_ALLIES),
    "Invalid campaign log.",
  );
}

// ---------------------------------------------------------------------------
// Age of Apocalypse's official campaign
// ---------------------------------------------------------------------------

/** Expert campaign, before scenarios 2–5: a wounded player may place 3
 * threat on the MISSION side scheme to heal to full ("optional"); a player
 * defeated in the last win rejoins that way ("required"). */
export function aoaHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "aoa" || !o.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
const AOA_ASPECTS: Aspect[] = [
  "aggression",
  "justice",
  "leadership",
  "protection",
];
/** The cards a player may choose once a mission's reward is earned:
 * Evacuate Survivors, an upgrade from any aspect; Sabotage the Sea Wall, a
 * support from any aspect; Find Lost Mutants, a campaign ally no other
 * player chose. Empty until that mission is defeated. */
export function aoaRewardOptions(
  c: Campaign,
  seat: number,
  kind: "upgrade" | "support" | "ally",
): { code: string; name: string; aspect?: string }[] {
  const o = c.official;
  if (o?.id !== "aoa") return [];
  const mission =
    kind === "upgrade"
      ? EVACUATE
      : kind === "support"
        ? SABOTAGE
        : LOST_MUTANTS;
  if (o.log.missions[mission] !== "defeated") return [];
  if (kind === "ally")
    return AOA_CAMPAIGN_ALLIES.filter(
      (code) => !o.log.players.some((p, i) => i !== seat && p.ally === code),
    ).map((code) => ({ code, name: card(code)!.name }));
  const heroId = c.heroes[seat].heroId;
  const seen = new Set<string>();
  return AOA_ASPECTS.flatMap((aspect) =>
    deckOptions(heroId, aspect, [aspect])
      .filter((x) => x.faction_code === aspect && x.type_code === kind)
      .map((x) => ({ code: x.code, name: x.name, aspect })),
  )
    .filter((x) => !seen.has(x.code) && (seen.add(x.code), true))
    .sort(
      (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code),
    );
}
/** Record the reward cards chosen now (each player chooses each reward
 * once). */
function aoaRecordRewards(
  c: Campaign,
  rewards: NonNullable<AoaLaunchChoices["rewards"]>,
): Campaign {
  const o = c.official as AoaOfficialCampaign;
  const players = structuredClone(o.log.players);
  rewards.forEach((choice, i) => {
    const p = players[i];
    if (!p || !choice) return;
    for (const kind of ["upgrade", "support", "ally"] as const) {
      const code = choice[kind];
      if (!code || p[kind]) continue;
      requireValue(
        aoaRewardOptions(
          { ...c, official: { ...o, log: { ...o.log, players } } },
          i,
          kind,
        ).some((x) => x.code === code),
        "Choose a reward card the campaign log allows.",
      );
      p[kind] = code;
    }
  });
  return { ...c, official: { ...o, log: { ...o.log, players } } };
}
/** The scenario's campaign setup, built from the log and the players'
 * choices. */
export function aoaCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  choices: AoaLaunchChoices,
): AoaCampaignSetup {
  const o = c.official as AoaOfficialCampaign;
  const log = o.log;
  return {
    campaign: "aoa",
    expert: o.expert,
    stage,
    missions: AOA_MISSIONS.filter((code) => !log.missions[code]),
    overseers: AOA_OVERSEERS.filter((code) => !log.overseers.includes(code)),
    ...(log.missions[SABOTAGE] === "failed" ? { seaWall: true } : {}),
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const healing = aoaHealing(c, i);
      const healed =
        healing === "required" || (healing === "optional" && !!heal[i]);
      const hp = o.expert && stage > 0 && !healed ? p.hp : undefined;
      const cards = [p.upgrade, p.support, p.ally].filter(
        (code): code is string => !!code,
      );
      return {
        ...(hp !== undefined ? { hp } : {}),
        ...(healed ? { heal: true } : {}),
        ...(log.missions[SEATTLE] === "defeated" &&
        choices.desperate?.[i] !== false
          ? { desperate: true }
          : {}),
        ...(log.missions[EVACUATE] === "failed" ? { refugees: true } : {}),
        ...(cards.length ? { cards } : {}),
      };
    }),
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a loss can be retried with no penalty. */
function applyAoaResult(c: Campaign, game: GameState): Campaign {
  const o = c.official as AoaOfficialCampaign;
  const stage = game.campaign!.stage;
  if (game.phase === "lost") return c;
  const outcome = aoaOutcome(game);
  const log = structuredClone(o.log);
  // Strike the MISSION side scheme; Protect the Professor decides the
  // campaign.
  if (outcome.mission && outcome.mission !== PROFESSOR)
    log.missions[outcome.mission] = outcome.missionDefeated
      ? "defeated"
      : "failed";
  if (
    outcome.overseer &&
    outcome.overseerDefeated &&
    !log.overseers.includes(outcome.overseer)
  )
    log.overseers.push(outcome.overseer);
  if (o.expert)
    log.players.forEach((p, i) => {
      // A defeated player skips the victory instructions.
      if (outcome.defeatedPlayers[i]) {
        delete p.hp;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  return {
    ...c,
    official: {
      id: "aoa",
      expert: o.expert,
      log,
      ...(stage === 4
        ? {
            status: outcome.missionDefeated
              ? ("won" as const)
              : ("lost" as const),
          }
        : {}),
    },
  };
}
function validateAoaLog(
  c: Campaign,
  o: AoaOfficialCampaign,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  const stage = campaignStage(c);
  const missions =
    log && log.missions && typeof log.missions === "object"
      ? Object.entries(log.missions)
      : [];
  const allies = (log?.players || []).map((p) => p?.ally).filter(Boolean);
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean") &&
          (p.upgrade === undefined ||
            card(p.upgrade)?.type_code === "upgrade") &&
          (p.support === undefined ||
            card(p.support)?.type_code === "support") &&
          (p.ally === undefined || includes(AOA_CAMPAIGN_ALLIES, p.ally)),
      ) &&
      new Set(allies).size === allies.length &&
      !Array.isArray(log.missions) &&
      missions.length <= Math.min(stage, 4) &&
      missions.every(
        ([code, result]) =>
          includes(AOA_MISSIONS, code) &&
          (result === "defeated" || result === "failed"),
      ) &&
      codes(log.overseers, AOA_OVERSEERS) &&
      log.overseers.length <= stage,
    "Invalid campaign log.",
  );
}

// ---------------------------------------------------------------------------
// Fear No Evil's official campaign
// ---------------------------------------------------------------------------

/** Mark progress beside a scenario: three marks fail it. */
function fneProgress(log: FneCampaignLog, id: string, n: number) {
  const row = (log.scenarios[id] ||= {});
  row.marks = Math.min(3, (row.marks || 0) + n);
  if (row.marks >= 3) row.status = "failed";
}
/** Campaign setup, steps 1–3: draw two environments of the unresolved
 * scenarios at random (the last one alone) and progress their scenarios,
 * two boxes when only one was drawn. */
function fneDraw(log: FneCampaignLog, random: () => number) {
  const pool: string[] = FNE_CAMPAIGN_SCENARIOS.filter(
    (id) => !log.scenarios[id]?.status,
  );
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const drawn = pool.slice(0, 2);
  for (const id of drawn) fneProgress(log, id, drawn.length === 1 ? 2 : 1);
  log.drawn = drawn;
}
/** A new campaign log, with the first campaign setup's draw. */
function fneNewCampaign(
  players: number,
  expert: boolean,
  random: () => number,
): FneOfficialCampaign {
  const log: FneCampaignLog = {
    players: Array.from({ length: players }, () => ({})),
    scenarios: {},
    removed: [],
    drawn: [],
  };
  fneDraw(log, random);
  return { id: "fne", expert, log };
}
/** The scenarios the group may choose: those neither Completed nor Failed,
 * otherwise Kingpin. */
function fneOpen(log: FneCampaignLog): string[] {
  const open = FNE_CAMPAIGN_SCENARIOS.filter(
    (id) => !log.scenarios[id]?.status,
  );
  return open.length ? [...open] : [FNE_KINGPIN];
}
export function fneAvailableScenarios(c: Campaign): string[] {
  return c.official?.id === "fne" ? fneOpen(c.official.log) : [];
}
/** The table's scenario was open when it was launched. */
function fneScenarioOpen(c: Campaign, index: number): boolean {
  return (
    c.official?.id === "fne" &&
    fneOpen(c.official.log).includes(FNE_VILLAINS[index])
  );
}
/** The Underling a scenario is played against: the villain recorded next to
 * it, or else (first playthrough) the next one in the rulebook's list
 * (Hammerhead, Bullseye, Electro, then Purple Man or Typhoid Mary), or one
 * not yet recorded at random. */
export function fneVillainOptions(
  c: Campaign,
  scenario: string,
): { forced?: string; next: string[]; remaining: string[] } {
  const o = c.official;
  if (o?.id !== "fne" || scenario === FNE_KINGPIN)
    return { next: [], remaining: [] };
  const forced = o.log.scenarios[scenario]?.villain;
  if (forced) return { forced, next: [], remaining: [] };
  const used = new Set(
    Object.values(o.log.scenarios).map((row) => row.villain),
  );
  const remaining: string[] = FNE_UNDERLING_ORDER.filter((u) => !used.has(u));
  const first = remaining.find((u) =>
    ["hammerhead", "bullseye", "electro"].includes(u),
  );
  return {
    next: first
      ? [first]
      : remaining.filter((u) => u === "purple_man" || u === "typhoid_mary"),
    remaining,
  };
}
/** Expert campaign: a wounded player may deal themself a facedown encounter
 * card to heal their REC ("optional"); a player defeated in the last game
 * rejoins that way ("required"). */
export function fneHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "fne" || !o.expert) return "none";
  const p = o.log.players[seat];
  if (!p || p.hp === undefined) return "none";
  if (p.defeated || p.hp <= 0) return "required";
  return p.hp < baseHP(c.heroes[seat].heroId) ? "optional" : "none";
}
/** The damage the expert campaign's facedown encounter card heals: the
 * identity's REC. */
export function fneRecover(heroId: string): number {
  const hero = HEROES.find((h) => h.id === heroId);
  return hero ? card(hero.alter)?.recover || 0 : 0;
}
/** Steps 4–5: the chosen scenario and its Underling, recorded in the log;
 * after Kingpin defeated an expert campaign, the chosen Completed
 * environment flips first. */
function fneLaunch(
  c: Campaign,
  choices: FneLaunchChoices,
  random: () => number,
): { c: Campaign; stage: number; underling?: string } {
  const o = c.official as FneOfficialCampaign;
  const log = structuredClone(o.log);
  if (o.flip) {
    const flip = choices.flip;
    requireValue(
      flip && log.scenarios[flip]?.status === "completed",
      "Choose a Completed environment to flip to its Failed side.",
    );
    log.scenarios[flip!].status = "failed";
  }
  const open = fneOpen(log);
  const scenario =
    choices.scenario ?? (open.length === 1 ? open[0] : undefined);
  requireValue(
    scenario && open.includes(scenario),
    "Choose a scenario that has not been completed or failed.",
  );
  let underling: string | undefined;
  if (scenario !== FNE_KINGPIN) {
    const next = { ...c, official: { ...o, log } };
    const options = fneVillainOptions(next, scenario!);
    if (options.forced) underling = options.forced;
    else if (choices.villain) {
      requireValue(
        options.next.includes(choices.villain),
        "Choose the next Underling in the rulebook's list, or one at random.",
      );
      underling = choices.villain;
    } else
      underling =
        options.remaining[Math.floor(random() * options.remaining.length)];
    requireValue(underling, "Every Underling has been recorded.");
    log.scenarios[scenario!] = {
      ...log.scenarios[scenario!],
      villain: underling,
    };
  }
  const official: FneOfficialCampaign = {
    id: "fne",
    expert: o.expert,
    log,
    ...(o.status ? { status: o.status } : {}),
  };
  return {
    c: { ...c, official },
    stage: FNE_VILLAINS.indexOf(scenario as (typeof FNE_VILLAINS)[number]),
    underling,
  };
}
/** The scenario's campaign setup, built from the log and the players'
 * choices. */
export function fneCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  choices: FneLaunchChoices,
): FneCampaignSetup {
  const o = c.official as FneOfficialCampaign;
  const log = o.log;
  const scenario = FNE_VILLAINS[stage];
  const mary =
    log.trust && !log.maryDefeated
      ? Math.max(0, Math.min(c.heroes.length - 1, choices.mary ?? 0))
      : undefined;
  return {
    campaign: "fne",
    scenario,
    marks:
      scenario === FNE_KINGPIN
        ? 0
        : Math.min(2, log.scenarios[scenario]?.marks || 0),
    environments: FNE_CAMPAIGN_SCENARIOS.flatMap((id) => {
      const status = log.scenarios[id]?.status;
      return status
        ? [`${FNE_ENVIRONMENTS[id]}${status === "completed" ? "a" : "b"}`]
        : [];
    }),
    removed: [...log.removed],
    ...(mary !== undefined ? { mary } : {}),
    expert: o.expert,
    seats: c.heroes.map((seat, i) => {
      const p = log.players[i];
      const removedCards = p?.removedCards?.length
        ? { removedCards: [...p.removedCards] }
        : {};
      if (!o.expert || p?.hp === undefined) return removedCards;
      const healing = fneHealing(c, i);
      const healed =
        healing === "required" || (healing === "optional" && !!heal[i]);
      return {
        hp: p.hp,
        ...(healed ? { heal: fneRecover(seat.heroId) } : {}),
        ...removedCards,
      };
    }),
  };
}
/** Each deck loses the cards whose titles were removed from the campaign
 * (setup step 8, kept between games). */
function fneApplyRemovedTitles(c: Campaign): Campaign {
  const o = c.official as FneOfficialCampaign;
  if (!o.log.removed.length) return c;
  const players = structuredClone(o.log.players);
  let changed = false;
  const heroes = c.heroes.map((seat, i) => {
    const gone = seat.deckCards.filter((code) => fneTitleRemoved(c, code));
    if (!gone.length) return seat;
    changed = true;
    players[i].removedCards = [...(players[i].removedCards || []), ...gone];
    return {
      ...seat,
      deckCards: seat.deckCards.filter((code) => !fneTitleRemoved(c, code)),
    };
  });
  return changed
    ? { ...c, heroes, official: { ...o, log: { ...o.log, players } } }
    : c;
}
/** A finished game of the campaign: the scenario's victory or defeat
 * instructions, then the next campaign setup's draw. */
function applyFneResult(
  c: Campaign,
  game: GameState,
  random: () => number,
): Campaign {
  const o = c.official as FneOfficialCampaign;
  const outcome = fneOutcome(game);
  if (!outcome) return c;
  const won = game.phase === "won";
  const log = structuredClone(o.log);
  let status: FneOfficialCampaign["status"];
  let flip = false;
  // Expert campaign: each player's remaining hit points after each game,
  // at most their base hit points; a defeated player rejoins by healing.
  if (o.expert)
    log.players.forEach((p, i) => {
      if (outcome.defeatedPlayers[i]) {
        p.hp = 0;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  if (outcome.scenario === FNE_KINGPIN) {
    // Kingpin: the campaign is won; a loss replays him (expert campaign: a
    // Completed environment flips to its Failed side first, and with none
    // the campaign is lost).
    if (won) status = "won";
    else if (o.expert) {
      if (
        FNE_CAMPAIGN_SCENARIOS.some(
          (id) => log.scenarios[id]?.status === "completed",
        )
      )
        flip = true;
      else status = "lost";
    }
  } else {
    if (won) {
      if (outcome.trust) log.trust = true;
      if (outcome.maryDefeated) log.maryDefeated = true;
      for (const title of outcome.removed)
        if (!log.removed.some((t) => t.toLowerCase() === title.toLowerCase()))
          log.removed.push(title);
      log.scenarios[outcome.scenario] = {
        ...log.scenarios[outcome.scenario],
        status: "completed",
      };
    } else if (o.expert) fneProgress(log, outcome.scenario, 1);
    // Go to campaign setup: draw the next environments.
    fneDraw(log, random);
  }
  return fneApplyRemovedTitles({
    ...c,
    official: {
      id: "fne",
      expert: o.expert,
      log,
      ...(flip ? { flip: true } : {}),
      ...(status ? { status } : {}),
    },
  });
}
function validateFneLog(c: Campaign, o: FneOfficialCampaign) {
  const log = o.log;
  const rows =
    log &&
    log.scenarios &&
    typeof log.scenarios === "object" &&
    !Array.isArray(log.scenarios)
      ? Object.entries(log.scenarios)
      : null;
  const villains = (rows || []).map(([, row]) => row?.villain).filter(Boolean);
  const completed = (rows || []).some(([, row]) => row?.status === "completed");
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined ||
            (Number.isInteger(p.hp) && p.hp >= 0 && p.hp <= 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean") &&
          (p.removedCards === undefined ||
            (Array.isArray(p.removedCards) &&
              p.removedCards.length <= 200 &&
              p.removedCards.every((code) => !!card(code)))),
      ) &&
      rows !== null &&
      rows.every(
        ([id, row]) =>
          includes(FNE_CAMPAIGN_SCENARIOS, id) &&
          !!row &&
          typeof row === "object" &&
          (row.villain === undefined ||
            includes(FNE_UNDERLING_ORDER, row.villain)) &&
          (row.marks === undefined ||
            (Number.isInteger(row.marks) &&
              row.marks >= 0 &&
              row.marks <= 3)) &&
          (row.status === undefined ||
            row.status === "completed" ||
            row.status === "failed"),
      ) &&
      new Set(villains).size === villains.length &&
      Array.isArray(log.removed) &&
      log.removed.length <= 200 &&
      log.removed.every(
        (t) => typeof t === "string" && t.length > 0 && t.length <= 80,
      ) &&
      Array.isArray(log.drawn) &&
      log.drawn.length <= 2 &&
      log.drawn.every((id) => includes(FNE_CAMPAIGN_SCENARIOS, id)) &&
      (log.trust === undefined || typeof log.trust === "boolean") &&
      (log.maryDefeated === undefined ||
        typeof log.maryDefeated === "boolean") &&
      (o.flip === undefined || (o.flip === true && completed && !o.status)),
    "Invalid campaign log.",
  );
}
/** The Typhoid Mary campaign ally's titles. */
export const FNE_MARY_TITLES = FNE_MARY_ALLIES.map((code) => card(code)!.name);

/** Validate the entire file before changing any local campaign. */
export function parseCampaignBackup(raw: string): Campaign[] {
  requireValue(
    new TextEncoder().encode(raw).byteLength <= CAMPAIGN_BACKUP_BYTES,
    "Choose a campaign backup smaller than 10 MB.",
  );
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw Error("Choose a valid campaign JSON backup.");
  }
  requireValue(
    Array.isArray(parsed) && parsed.length <= CAMPAIGN_LIMIT,
    "A backup must contain up to ten campaigns.",
  );
  const ids = new Set<string>();
  for (const c of parsed) {
    validateCampaign(c);
    requireValue(!ids.has(c.id), "Duplicate campaign save.");
    ids.add(c.id);
    if (c.game) c.game = upgradeSave(c.game);
  }
  return parsed;
}
/** Existing campaigns are preserved unless the user explicitly selects replacement. */
export function mergeCampaignBackup(
  current: Campaign[],
  incoming: Campaign[],
  replaceExisting = false,
): Campaign[] {
  requireValue(incoming.length > 0, "The backup contains no campaigns.");
  // Revalidate at the mutation boundary, not only when the file was selected.
  const valid = parseCampaignBackup(JSON.stringify(incoming));
  const imported = new Map(valid.map((c) => [c.id, c]));
  const currentIds = new Set(current.map((c) => c.id));
  const additions = valid.filter((c) => !currentIds.has(c.id));
  requireValue(
    additions.length > 0 || replaceExisting,
    "These campaigns are already saved. Select replacement to restore their backup versions.",
  );
  requireValue(
    current.length + additions.length <= CAMPAIGN_LIMIT,
    "Import would exceed ten campaigns. Export and remove a campaign first.",
  );
  return [
    ...additions,
    ...current.map((c) => (replaceExisting ? imported.get(c.id) || c : c)),
  ];
}
/** The campaign envelope is authoritative; an older guest slot cannot rewind it. */
export function restoreCampaignTable(
  guest: GameState | null,
  library: CampaignLibrary,
): GameState | null {
  if (!guest?.campaign) return guest;
  if (library.warning) return null;
  const c = library.campaigns.find((c) => c.id === guest.campaign!.id);
  return c?.game ? upgradeSave(structuredClone(c.game)) : null;
}
export function readCampaigns(): CampaignLibrary {
  try {
    const raw = readStorage(CAMPAIGNS_KEY);
    if (!raw) return { campaigns: [], warning: "" };
    return { campaigns: parseCampaignBackup(raw), warning: "" };
  } catch {
    return {
      campaigns: [],
      warning:
        "The campaign library could not be read. Export the saved data before replacing it.",
    };
  }
}
export function writeCampaigns(campaigns: Campaign[]): boolean {
  return writeStorage(CAMPAIGNS_KEY, JSON.stringify(campaigns));
}

// ---------------------------------------------------------------------------
// Agents of S.H.I.E.L.D.'s official campaign
// ---------------------------------------------------------------------------

/** A board member joins the villain with 4 secret counters on it, 3 in
 * expert mode. */
export function aosJoinsAt(c: Campaign): number {
  return c.difficulty === "expert" ? 3 : 4;
}
/** Preparing the evidence: one random card of each group goes into the
 * A.I.M. envelope; the six others are shuffled into the S.H.I.E.L.D.
 * envelope. */
function aosPrepareEvidence(random: () => number) {
  const aim: string[] = [];
  const shield: string[] = [];
  for (const group of AOS_EVIDENCE_GROUPS) {
    const i = Math.min(group.length - 1, Math.floor(random() * group.length));
    aim.push(group[i]);
    shield.push(...group.filter((_, j) => j !== i));
  }
  for (let i = shield.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shield[i], shield[j]] = [shield[j], shield[i]];
  }
  return { aim, shield };
}
/** A new campaign log, with the evidence prepared. */
function aosNewCampaign(
  players: number,
  expert: boolean,
  random: () => number,
): AosOfficialCampaign {
  const { aim, shield } = aosPrepareEvidence(random);
  return {
    id: "aos",
    expert,
    log: {
      players: Array.from({ length: players }, () => ({})),
      secrets: [],
      joined: [],
      aim,
      shield,
      gained: [],
      exposed: [],
    },
  };
}
/** The secret counters the next campaign setup places on each Board Member:
 * those recorded after the previous scenario (2 each before the first). */
export function aosBoardCounters(c: Campaign): Record<string, number> {
  const o = c.official;
  const stage = Math.min(campaignStage(c), 4);
  const recorded =
    o?.id === "aos" && stage > 0 ? o.log.secrets[stage - 1] : undefined;
  return Object.fromEntries(
    AOS_BOARD_MEMBERS.map((code) => [code, recorded?.[code] ?? 2]),
  );
}
/** The evidence combinations the gained evidence has not crossed out:
 * means, motive, opportunity and the board member each implicates. */
export function aosRemainingCombinations(c: Campaign) {
  const gained = new Set(c.official?.id === "aos" ? c.official.log.gained : []);
  return COMBINATIONS.filter(
    ([means, motive, opportunity]) =>
      !gained.has(means) && !gained.has(motive) && !gained.has(opportunity),
  );
}
/** The Board Member environments a player may place their healing secret
 * counter on, after the earlier seats' choices: a board member that joined
 * the villain, or will at setup, is an attachment. */
export function aosHealOptions(
  c: Campaign,
  seat: number,
  choices: readonly (string | undefined)[] = [],
): string[] {
  const o = c.official;
  if (o?.id !== "aos") return [];
  const counts = aosBoardCounters(c);
  const open = (code: string) =>
    !o.log.joined.includes(code) && counts[code] < aosJoinsAt(c);
  for (let i = 0; i < seat; i++) {
    const code = choices[i];
    if (code && open(code) && aosHealable(c, i)) counts[code] += 1;
  }
  return AOS_BOARD_MEMBERS.filter(open);
}
/** A player may heal: wounded or defeated, in an expert campaign after the
 * first scenario. */
function aosHealable(c: Campaign, seat: number): boolean {
  const o = c.official;
  if (o?.id !== "aos" || !o.expert || campaignStage(c) === 0) return false;
  const p = o.log.players[seat];
  return (
    !!p &&
    p.hp !== undefined &&
    (!!p.defeated || p.hp < baseHP(c.heroes[seat].heroId))
  );
}
/** Expert campaign, before scenarios 2–5: a wounded player may place a
 * secret counter on a Board Member environment to heal their REC
 * ("optional"); a player defeated in the last win rejoins that way
 * ("required"). With no Board Member environment left, no one heals. */
export function aosHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  if (!aosHealable(c, seat) || !aosHealOptions(c, 0).length) return "none";
  const p = (c.official as AosOfficialCampaign).log.players[seat];
  return p.defeated || (p.hp ?? 0) <= 0 ? "required" : "optional";
}
/** The damage the expert campaign's healing heals: the identity's REC. */
export function aosRecover(heroId: string): number {
  return fneRecover(heroId);
}
/** The scenario's campaign setup, built from the log and the players'
 * healing choices. */
export function aosCampaignSetup(
  c: Campaign,
  stage: number,
  choices: AosLaunchChoices,
): AosCampaignSetup {
  const o = c.official as AosOfficialCampaign;
  const log = o.log;
  const heal = choices.heal || [];
  const seats = c.heroes.map((seat, i): AosCampaignSetup["seats"][number] => {
    const p = log.players[i];
    if (!o.expert || stage === 0 || p?.hp === undefined) return {};
    const healing = aosHealing(c, i);
    const board = healing === "none" ? undefined : heal[i];
    requireValue(
      healing !== "required" || !!board,
      "A player defeated in the last scenario places a secret counter on a Board Member environment to rejoin.",
    );
    if (!board) return { hp: p.hp };
    requireValue(
      aosHealOptions(c, i, heal).includes(board),
      "Choose a Board Member environment that has not joined the villain.",
    );
    return { hp: p.hp, heal: aosRecover(seat.heroId), healBoard: board };
  });
  return {
    campaign: "aos",
    stage,
    expert: o.expert,
    ...(stage > 0 ? { secrets: aosBoardCounters(c) } : {}),
    joined: [...log.joined],
    ...(stage === 1 ? { threats: log.threats || 0 } : {}),
    ...(stage === 2 ? { captives: log.captives || 0 } : {}),
    ...(stage === 4
      ? {
          adaptoids: [...(log.adaptoids || [])],
          thunderbolts: [...(log.thunderbolts || [])],
          aim: [...log.aim],
          shield: [...log.shield],
        }
      : {}),
    gained: [...log.gained],
    seats,
  };
}
/** A finished game of the campaign: a win follows the scenario's victory
 * instructions; a lost scenario #1–#4 is retried with no penalty, and a lost
 * Baron Zemo either ends the expert campaign or is replayed with the
 * evidence prepared anew. */
function applyAosResult(
  c: Campaign,
  game: GameState,
  random: () => number,
): Campaign {
  const o = c.official as AosOfficialCampaign;
  const stage = game.campaign!.stage;
  const outcome = aosOutcome(game);
  if (!outcome) return c;
  if (game.phase === "lost") {
    if (stage < 4) return c;
    if (o.expert) return { ...c, official: { ...o, status: "lost" } };
    // Prepare the evidence as if starting a new campaign, then gain one
    // card for each scenario in which a Board Member environment had no
    // secret counters.
    const { aim, shield } = aosPrepareEvidence(random);
    const n = Math.min(o.log.exposed.length, shield.length);
    return {
      ...c,
      official: {
        ...o,
        log: {
          ...structuredClone(o.log),
          aim,
          shield: shield.slice(n),
          gained: shield.slice(0, n),
        },
      },
    };
  }
  if (stage === 4) return { ...c, official: { ...o, status: "won" } };
  const log = structuredClone(o.log);
  if (stage === 0) log.threats = outcome.threats;
  if (stage === 1) log.captives = Math.min(4, outcome.captives);
  if (stage === 2) log.adaptoids = [...outcome.adaptoids];
  if (stage === 3) log.thunderbolts = [...outcome.thunderbolts];
  // Record the secret counters on each Board Member card.
  const previous = stage > 0 ? log.secrets[stage - 1] || {} : {};
  log.secrets[stage] = Object.fromEntries(
    AOS_BOARD_MEMBERS.map((code) => [
      code,
      outcome.secrets[code] ?? previous[code] ?? 2,
    ]),
  );
  const joined = new Set([...log.joined, ...outcome.joined]);
  log.joined = AOS_BOARD_MEMBERS.filter((code) => joined.has(code));
  // A Board Member environment without secret counters: gain an evidence
  // card from the S.H.I.E.L.D. envelope.
  if (outcome.exposed && !log.exposed.includes(stage)) {
    log.exposed.push(stage);
    const gained = log.shield.shift();
    if (gained) log.gained.push(gained);
  }
  // Expert campaign: each player's remaining hit points, at most their base
  // hit points; a defeated player skips the victory instructions.
  if (o.expert)
    log.players.forEach((p, i) => {
      if (outcome.defeatedPlayers[i]) {
        p.hp = 0;
        p.defeated = true;
        return;
      }
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    });
  return { ...c, official: { id: "aos", expert: o.expert, log } };
}
function validateAosLog(
  c: Campaign,
  o: AosOfficialCampaign,
  codes: (list: unknown, allowed: readonly string[]) => boolean,
) {
  const log = o.log;
  const stage = campaignStage(c);
  const recorded = Math.min(stage, 4);
  const count = (n: unknown, max: number) =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
  const evidence = log
    ? [
        ...(Array.isArray(log.aim) ? log.aim : []),
        ...(Array.isArray(log.shield) ? log.shield : []),
        ...(Array.isArray(log.gained) ? log.gained : []),
      ]
    : [];
  requireValue(
    log &&
      Array.isArray(log.players) &&
      log.players.length === c.heroes.length &&
      log.players.every(
        (p) =>
          p &&
          (p.hp === undefined || count(p.hp, 99)) &&
          (p.defeated === undefined || typeof p.defeated === "boolean"),
      ) &&
      Array.isArray(log.secrets) &&
      log.secrets.length === recorded &&
      log.secrets.every(
        (row) =>
          !!row &&
          typeof row === "object" &&
          !Array.isArray(row) &&
          Object.entries(row).every(
            ([code, n]) => includes(AOS_BOARD_MEMBERS, code) && count(n, 99),
          ),
      ) &&
      codes(log.joined, AOS_BOARD_MEMBERS) &&
      (log.threats === undefined || count(log.threats, 99)) &&
      (log.captives === undefined || count(log.captives, 4)) &&
      (log.adaptoids === undefined ||
        codes(log.adaptoids, AOS_ADAPTOID_ENVIRONMENTS)) &&
      (log.thunderbolts === undefined ||
        codes(log.thunderbolts, Object.keys(AOS_THUNDERBOLTS))) &&
      Array.isArray(log.aim) &&
      log.aim.length === AOS_EVIDENCE_GROUPS.length &&
      AOS_EVIDENCE_GROUPS.every((group, i) => includes(group, log.aim[i])) &&
      Array.isArray(log.shield) &&
      Array.isArray(log.gained) &&
      evidence.length === AOS_EVIDENCE.length &&
      codes(evidence, AOS_EVIDENCE) &&
      Array.isArray(log.exposed) &&
      log.exposed.every((n) => count(n, recorded - 1)) &&
      new Set(log.exposed).size === log.exposed.length &&
      log.gained.length === log.exposed.length &&
      (o.status !== "won" || stage === AOS_CAMPAIGN_VILLAINS.length) &&
      (o.status !== "lost" || o.expert),
    "Invalid campaign log.",
  );
}
