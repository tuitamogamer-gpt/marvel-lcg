import type { AccountSession } from "./account/types";
import type { GuestRecord } from "./mission-history";
import type { Aspect } from "./game/types";

export type MissionResult = {
  id: string;
  date: string;
  heroes: { heroId: string; aspect: Aspect }[];
  villainId: string;
  difficulty: "standard" | "expert";
  outcome: "won" | "lost";
  round: number;
  modules?: string[];
  module?: string;
  result?: string;
  replay?: GuestRecord;
};

// Account summaries omit original deck order and seed. Only device records
// can be offered for replay. Never fall through to local results on sign-in.
export function missionResults(
  session: AccountSession | null,
  local: GuestRecord[],
): MissionResult[] {
  const results: MissionResult[] = [];
  if (session?.user) {
    for (const m of session.library.missions) {
      if (m.outcome === "active") continue;
      results.push({
        id: m.id,
        date: m.updatedAt,
        heroes: m.heroes,
        villainId: m.villainId,
        difficulty: m.difficulty,
        round: m.round,
        outcome: m.outcome,
        modules: m.modules,
        module: m.module,
        result: m.result,
      });
    }
  } else {
    for (const m of local) results.push({ ...m, replay: m });
  }
  return results.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export type RecordFilters = {
  hero: string;
  villain: string;
  difficulty: string;
};
export const noFilters: RecordFilters = {
  hero: "",
  villain: "",
  difficulty: "",
};

export function matchResults(results: MissionResult[], filters: RecordFilters) {
  return results.filter(
    (m) =>
      (!filters.hero ||
        m.heroes.some((seat) => seat.heroId === filters.hero)) &&
      (!filters.villain || m.villainId === filters.villain) &&
      (!filters.difficulty || m.difficulty === filters.difficulty),
  );
}

export function recordSummary(matches: MissionResult[]) {
  let wins = 0,
    streak = 0,
    best = 0;
  let fastest: number | undefined;
  for (const m of matches) {
    if (m.outcome === "won") {
      wins++;
      best = Math.max(best, ++streak);
      fastest = Math.min(fastest ?? m.round, m.round);
    } else streak = 0;
  }
  return {
    wins,
    losses: matches.length - wins,
    rate: matches.length
      ? Math.round((wins / matches.length) * 100)
      : undefined,
    best,
    fastest,
  };
}
