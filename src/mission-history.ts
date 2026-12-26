import {
  ASPECTS,
  HEROES,
  VILLAINS,
  deckCodes,
  scenarioModuleCount,
  scenarioModules,
} from "./game/cards.js";
import { cwSchemeChoices } from "./game/civil-war.js";
import { deckErrors } from "./game/decks.js";
import {
  fneMission,
  KINGPIN_ID,
  UNDERLING_IDS,
  type Underling,
} from "./game/fear-no-evil.js";
import type { Aspect, GameState, MissionStats } from "./game/types";
import { readStorage, writeStorage } from "./browser-storage.js";

export const HISTORY_KEY = "champions.history.v1";
type ReplayChoices = {
  standardII?: boolean;
  expertII?: boolean;
  standardIII?: boolean;
  executiveBoard?: boolean;
  underling?: Underling;
  cwStageOne?: string;
  cwStageTwo?: string;
};

export type MissionSetup = ReplayChoices & {
  heroes: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[];
  villainId: string;
  /** Older history entries did not record the modular set or deck composition. */
  module?: string;
  modules?: string[];
  senatorDamage?: number;
  captureAllocation?: number[];
  difficulty: "standard" | "expert";
  heroic: number;
};

export type GuestRecord = MissionSetup & {
  id: string;
  date: string;
  round: number;
  outcome: "won" | "lost";
  seed: number;
  stats?: MissionStats;
};

export const resultLabels = {
  damageDealt: "Damage dealt",
  damageTaken: "Damage taken",
  threatRemoved: "Threat removed",
  threatPlaced: "Threat placed",
  cardsPlayed: "Cards played",
  enemiesDefeated: "Enemies defeated",
} as const satisfies Record<keyof MissionStats, string>;

export const resultMetrics = Object.keys(
  resultLabels,
) as (keyof MissionStats)[];

// Old saves have no totals. A partial or damaged summary must never prevent a replay.
export function hasTotals(stats?: MissionStats): stats is MissionStats {
  return (
    !!stats &&
    resultMetrics.every(
      (key) => Number.isSafeInteger(stats[key]) && stats[key] >= 0,
    )
  );
}

// Keep legacy records free of inferred choices. An omitted scheme or
// Underling lets newGame use the same seed-based fallback as before.
function replayChoices(options: ReplayChoices): ReplayChoices {
  return {
    ...(options.standardII && { standardII: true }),
    ...(options.expertII && { expertII: true }),
    ...(options.standardIII && { standardIII: true }),
    ...(options.executiveBoard && { executiveBoard: true }),
    ...(options.underling && { underling: options.underling }),
    ...(options.cwStageOne && { cwStageOne: options.cwStageOne }),
    ...(options.cwStageTwo && { cwStageTwo: options.cwStageTwo }),
  };
}

export function validMissionSetup(value: unknown): value is MissionSetup {
  if (!value || typeof value !== "object") return false;
  const record = value as MissionSetup;
  const scenario = VILLAINS.find((v) => v.id === record.villainId);
  if (!scenario || !Array.isArray(record.heroes)) return false;
  const count = scenarioModuleCount(scenario, record.heroes.length);
  const legal = scenarioModules(scenario.id).map((set) => set.id);
  const schemes = cwSchemeChoices(scenario.id);
  return (
    (record.module === undefined ||
      (count === 0 ? record.module === "" : legal.includes(record.module))) &&
    (record.modules === undefined ||
      (Array.isArray(record.modules) &&
        record.modules.length === count &&
        new Set(record.modules).size === record.modules.length &&
        (record.module === undefined ||
          record.module === (record.modules[0] ?? "")) &&
        record.modules.every((id) => legal.includes(id)))) &&
    [
      record.standardII,
      record.expertII,
      record.standardIII,
      record.executiveBoard,
    ].every((flag) => flag === undefined || typeof flag === "boolean") &&
    !(record.standardII && record.standardIII) &&
    (!(record.standardII || record.standardIII) ||
      (scenario.id !== "the_wrecking_crew" && scenario.id !== KINGPIN_ID)) &&
    (!record.expertII || record.difficulty === "expert") &&
    (!record.executiveBoard || (count > 0 && scenario.id !== "baron_zemo")) &&
    (record.underling === undefined ||
      (fneMission(scenario.id) && UNDERLING_IDS.includes(record.underling))) &&
    (record.cwStageOne === undefined ||
      !!schemes?.stageOne.includes(record.cwStageOne)) &&
    (record.cwStageTwo === undefined ||
      !!schemes?.stageTwo.includes(record.cwStageTwo)) &&
    (record.senatorDamage === undefined ||
      (Number.isInteger(record.senatorDamage) &&
        record.senatorDamage >= 0 &&
        record.senatorDamage <= 8)) &&
    (record.captureAllocation === undefined ||
      (Array.isArray(record.captureAllocation) &&
        record.captureAllocation.length === record.heroes.length &&
        record.captureAllocation.every((n) => Number.isInteger(n) && n >= 0) &&
        record.captureAllocation.reduce((sum, n) => sum + n, 0) <=
          record.heroes.length + 2)) &&
    ["standard", "expert"].includes(record.difficulty) &&
    [0, 1, 2, 3].includes(record.heroic) &&
    record.heroes.length >= 1 &&
    record.heroes.length <= 3 &&
    record.heroes.every(
      (seat) =>
        seat &&
        HEROES.some((h) => h.id === seat.heroId) &&
        ASPECTS.some((a) => a.id === seat.aspect) &&
        (seat.deckAspects === undefined ||
          (Array.isArray(seat.deckAspects) &&
            seat.deckAspects.every((aspect) =>
              ASPECTS.some((a) => a.id === aspect),
            ))) &&
        (seat.deckCards === undefined ||
          !deckErrors(
            seat.heroId,
            seat.aspect,
            seat.deckCards,
            seat.deckAspects,
          ).length),
    ) &&
    new Set(record.heroes.map((seat) => seat.heroId)).size ===
      record.heroes.length
  );
}

function validRecord(value: unknown): value is GuestRecord {
  if (!validMissionSetup(value)) return false;
  const record = value as GuestRecord;
  return (
    typeof record.id === "string" &&
    !!record.id &&
    typeof record.date === "string" &&
    Number.isFinite(Date.parse(record.date)) &&
    Number.isInteger(record.round) &&
    record.round >= 1 &&
    ["won", "lost"].includes(record.outcome) &&
    Number.isInteger(record.seed) &&
    record.seed >= 0 &&
    record.seed <= 0xffffffff
  );
}

export function readHistory(): GuestRecord[] {
  try {
    const records: unknown = JSON.parse(readStorage(HISTORY_KEY) || "[]");
    return Array.isArray(records)
      ? records.filter(validRecord).slice(0, 30)
      : [];
  } catch {
    return [];
  }
}

export function writeHistory(records: GuestRecord[]) {
  return writeStorage(HISTORY_KEY, JSON.stringify(records.slice(0, 30)));
}

export function missionRecord(game: GameState): GuestRecord {
  return {
    id: game.accountMission!.id,
    date: new Date().toISOString(),
    heroes: game.players.map((seat) => ({
      heroId: seat.heroId,
      aspect: seat.aspect,
      // Keep the original ordering: the same seed must reproduce the same shuffle.
      deckCards: [
        ...(seat.deckCards ||
          deckCodes(seat.heroId, seat.aspect, seat.deckAspects)),
      ],
      ...(seat.deckAspects ? { deckAspects: [...seat.deckAspects] } : {}),
    })),
    villainId: game.villainId,
    module: game.module,
    modules: game.modules ? [...game.modules] : undefined,
    ...replayChoices({
      standardII: game.standardII,
      expertII: game.expertII,
      standardIII: game.standardIII,
      executiveBoard: !!game.executiveBoard && game.villainId !== "baron_zemo",
      underling: game.fearNoEvil?.underling,
      cwStageOne: game.civilWar?.schemes[0],
      cwStageTwo: game.civilWar?.schemes[1],
    }),
    senatorDamage: game.sabretooth?.startingDamage,
    captureAllocation: game.projectWideawake?.captureAllocation
      ? [...game.projectWideawake.captureAllocation]
      : undefined,
    difficulty: game.difficulty,
    heroic: game.heroic || 0,
    round: game.round,
    outcome: game.phase as "won" | "lost",
    seed: game.startSeed || 0,
    ...(hasTotals(game.stats) && { stats: { ...game.stats } }),
  };
}

export function replaySetup(record: GuestRecord) {
  return {
    heroes: record.heroes.map((seat) => ({
      ...seat,
      ...(seat.deckCards ? { deckCards: [...seat.deckCards] } : {}),
      ...(seat.deckAspects ? { deckAspects: [...seat.deckAspects] } : {}),
    })),
    villainId: record.villainId,
    module:
      record.modules?.[0] ??
      record.module ??
      VILLAINS.find((v) => v.id === record.villainId)!.module,
    modules: record.modules ? [...record.modules] : undefined,
    ...replayChoices(record),
    senatorDamage: record.senatorDamage,
    captureAllocation: record.captureAllocation
      ? [...record.captureAllocation]
      : undefined,
    difficulty: record.difficulty,
    heroic: record.heroic,
    seed: record.seed || undefined,
  };
}
