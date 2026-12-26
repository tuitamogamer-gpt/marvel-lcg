import {
  HEROES,
  VILLAINS,
  ASPECTS,
  scenarioModules,
  scenarioModuleCount,
} from "./game/cards";
import { dailySeedText, parseSeed } from "./game/seed";
import { recordSummary, type MissionResult } from "./mission-records";
import type { SetupDraft } from "./saved-setups";

export const groups = ["Hero", "Villain", "Aspect", "Difficulty"] as const;
export type Group = (typeof groups)[number];

// Each team result counts only once per group, even for duplicate aspects.
export function breakdown(entries: MissionResult[], group: Group) {
  const grouped = new Map<string, MissionResult[]>();
  for (const entry of entries) {
    const ids =
      group === "Hero"
        ? entry.heroes.map((h) => h.heroId)
        : group === "Aspect"
          ? entry.heroes.map((h) =>
              h.heroId === "warlock" ? "four" : h.aspect,
            )
          : [group === "Villain" ? entry.villainId : entry.difficulty];
    for (const id of new Set(ids)) {
      const bucket = grouped.get(id) ?? [];
      bucket.push(entry);
      grouped.set(id, bucket);
    }
  }
  return [...grouped]
    .map(([id, rows]) => {
      const hero = HEROES.find((h) => h.id === id);
      const name =
        group === "Hero"
          ? hero &&
            (HEROES.some((h) => h.id !== id && h.name === hero.name)
              ? hero.name + " · " + hero.identity
              : hero.name)
          : group === "Aspect"
            ? id === "four"
              ? "Four aspects"
              : ASPECTS.find((a) => a.id === id)?.name
            : group === "Villain"
              ? VILLAINS.find((v) => v.id === id)?.name
              : id === "expert"
                ? "Expert"
                : "Standard";
      return {
        id,
        name: name || id,
        count: rows.length,
        ...recordSummary(rows),
        rounds: rows.reduce((n, m) => n + m.round, 0) / rows.length,
      };
    })
    .sort(
      (a, b) =>
        b.rate! - a.rate! || b.count - a.count || a.name.localeCompare(b.name),
    );
}

export function challenges(date = new Date()) {
  const midnight = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const monday = new Date(midnight);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return [midnight, monday].map((start, i) => {
    const end = new Date(start);
    end.setDate(start.getDate() + (i ? 7 : 1));
    const seedText = i
      ? dailySeedText(start).replace("daily", "weekly")
      : dailySeedText(start);
    const n = parseSeed(seedText)!;
    const hero = HEROES[n % HEROES.length];
    const villain = VILLAINS[(n >>> 5) % VILLAINS.length];
    const aspect = ASPECTS[(n >>> 3) % ASPECTS.length];
    const legal = scenarioModules(villain.id).map((m) => m.id);
    const modules = legal.length
      ? [
          ...new Set([
            legal[(n >>> 8) % legal.length],
            ...(villain.defaultModules || [villain.module]),
            ...legal,
          ]),
        ]
          .filter((m) => legal.includes(m))
          .slice(0, scenarioModuleCount(villain, 1))
      : [];
    const setup: SetupDraft = {
      heroes: [{ heroId: hero.id, aspect: aspect.id }],
      villainId: villain.id,
      difficulty: i ? "expert" : "standard",
      heroic: 0,
      modules,
      seedText,
    };
    return {
      hero,
      villain,
      aspect,
      setup,
      start,
      end,
      period: i ? "Weekly" : "Daily",
    };
  });
}

export function completedChallenge(
  m: MissionResult,
  c: ReturnType<typeof challenges>[number],
) {
  const when = Date.parse(m.date);
  return (
    m.outcome === "won" &&
    when >= c.start.getTime() &&
    when < c.end.getTime() &&
    m.heroes.length === 1 &&
    m.heroes[0].heroId === c.hero.id &&
    m.villainId === c.villain.id &&
    m.difficulty === c.setup.difficulty
  );
}

export function achievementProgress(entries: MissionResult[]) {
  const wins = entries.filter((m) => m.outcome === "won");
  const uniqueHeroes = new Set(
    wins.flatMap((m) => m.heroes.map((h) => h.heroId)),
  );
  const uniqueVillains = new Set(wins.map((m) => m.villainId));
  const aspects = new Set(
    wins.flatMap((m) =>
      m.heroes.filter((h) => h.heroId !== "warlock").map((h) => h.aspect),
    ),
  );
  return [
    {
      id: "first",
      name: "First victory",
      goal: "Win a mission",
      value: wins.length,
      target: 1,
    },
    {
      id: "team",
      name: "Strength in numbers",
      goal: "Win with three heroes",
      value: wins.filter((m) => m.heroes.length === 3).length,
      target: 1,
    },
    {
      id: "expert",
      name: "Against the odds",
      goal: "Win on Expert",
      value: wins.filter((m) => m.difficulty === "expert").length,
      target: 1,
    },
    {
      id: "fast",
      name: "Lightning strike",
      goal: "Win in five rounds or fewer",
      value: wins.filter((m) => m.round <= 5).length,
      target: 1,
    },
    {
      id: "streak",
      name: "On a roll",
      goal: "Win three in a row",
      value: recordSummary(entries).best,
      target: 3,
    },
    {
      id: "heroes",
      name: "Roll call",
      goal: "Win with five different heroes",
      value: uniqueHeroes.size,
      target: 5,
    },
    {
      id: "villains",
      name: "Rogues’ gallery",
      goal: "Beat ten different opponents",
      value: uniqueVillains.size,
      target: 10,
    },
    {
      id: "aspects",
      name: "All angles",
      goal: "Win with four different primary aspects",
      value: aspects.size,
      target: 4,
    },
  ];
}
