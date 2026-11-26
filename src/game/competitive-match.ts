/**
 * A Civil War competitive match: two teams, each in its own game area, each
 * fighting the other team's leader with the other team's main scheme deck
 * and encounter deck. The registration team plays its hero phase, then the
 * resistance team plays its own; then the registration team's villain phase
 * and the resistance team's. Effects that reach the other game area ("your
 * leader", "the enemy team") are carried across here.
 *
 * Victory: a team wins by defeating the enemy leader, by its leader
 * completing its main scheme 2B, or by its leader defeating every identity
 * of the enemy team. The game ends only once both teams have played an equal
 * number of phases: after a game area ends during a registration phase, the
 * resistance team still plays its matching phase. Two teams winning tie,
 * broken by the rulebook's tie-break conditions; two teams losing both
 * lose.
 */
import { card } from "./card-definitions.js";
import { dispatch, newGame } from "./engine.js";
import { COMPETITIVE_LEADERS, competitiveLeaderName } from "./competitive.js";
import { seatView } from "./team.js";
import type { Aspect, Command, Effect, GameState } from "./types.js";

export interface CompetitiveTeam {
  /** This team's leader, whom the enemy team fights. */
  leader: string;
  heroes: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[];
  /** The main schemes this team's leader uses (stage 1B and 2B). */
  stageOne?: string;
  stageTwo?: string;
  /** The modular sets this team builds its encounter deck with. */
  modules?: string[];
}
export interface CompetitiveResult {
  /** The winning team, if any. */
  winner?: 0 | 1;
  tie?: boolean;
  /** Both teams lost. */
  bothLost?: boolean;
  reason: string;
}
export type CompetitivePhase = "setup" | "hero" | "villain";
export interface CompetitiveStep {
  team: 0 | 1;
  phase: CompetitivePhase;
}
export interface AreaEnd {
  /** This team won its game area: it defeated the enemy leader. */
  won: boolean;
  reason: string;
  /** The phase being played when the game area ended. */
  at: CompetitiveStep & { round: number };
}
export interface CompetitiveMatch {
  version: 1;
  seed: number;
  difficulty: "standard" | "expert";
  /** The registration team, then the resistance team. */
  teams: [CompetitiveTeam, CompetitiveTeam];
  /** Each team's game area: its heroes against the enemy leader. */
  areas: [GameState, GameState];
  /** The phase being played. "setup" covers both teams' mulligans. */
  step: CompetitiveStep;
  /** A team answering its own game area's prompt during the other team's
   * phase. */
  interrupt?: 0 | 1;
  round: number;
  /** The phases each team has finished. */
  phases: [number, number];
  /** How each team's game area ended. */
  ended: [AreaEnd | null, AreaEnd | null];
  result?: CompetitiveResult;
  error?: string;
}

const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
const other = (team: 0 | 1) => (1 - team) as 0 | 1;
const SIDE_NAMES = ["Registration", "Resistance"] as const;
export const competitiveTeamName = (team: 0 | 1) => SIDE_NAMES[team];
/** The order of the phases in a round. */
const stepIndex = (round: number, step: CompetitiveStep) =>
  step.phase === "setup"
    ? 0
    : round * 4 + (step.phase === "hero" ? 0 : 2) + step.team;

/** Start a competitive match. The first team uses a registration leader and
 * the second a resistance leader. */
export function newCompetitiveMatch(config: {
  teams: [CompetitiveTeam, CompetitiveTeam];
  seed?: number;
  difficulty?: "standard" | "expert";
}): CompetitiveMatch {
  const [registration, resistance] = config.teams;
  if (COMPETITIVE_LEADERS[registration.leader]?.side !== "registration")
    throw Error("The registration team chooses a registration leader.");
  if (COMPETITIVE_LEADERS[resistance.leader]?.side !== "resistance")
    throw Error("The resistance team chooses a resistance leader.");
  for (const team of config.teams)
    if (!team.heroes.length || team.heroes.length > 2)
      throw Error("Each team has one or two players.");
  const seed = (config.seed ?? Math.floor(Math.random() * 0xffffffff)) >>> 0;
  const difficulty = config.difficulty || "standard";
  const area = (team: 0 | 1): GameState => {
    const own = config.teams[team];
    const enemy = config.teams[other(team)];
    return newGame({
      heroId: own.heroes[0].heroId,
      aspect: own.heroes[0].aspect,
      heroes: structuredClone(own.heroes),
      villainId: enemy.leader,
      ...(enemy.modules?.length
        ? { modules: [...enemy.modules], module: enemy.modules[0] }
        : {}),
      ...(enemy.stageOne ? { cwStageOne: enemy.stageOne } : {}),
      ...(enemy.stageTwo ? { cwStageTwo: enemy.stageTwo } : {}),
      seed: (seed + team * 7919) >>> 0,
      difficulty,
      pacing: "expert",
      competitive: {
        team,
        leader: own.leader,
        enemyPlayers: enemy.heroes.length,
      },
    });
  };
  return {
    version: 1,
    seed,
    difficulty,
    teams: structuredClone(config.teams),
    areas: [area(0), area(1)],
    step: { team: 0, phase: "setup" },
    round: 1,
    phases: [0, 0],
    ended: [null, null],
  };
}

/** The game area that takes the next command: an interrupting team's, a
 * team's still taking its mulligan, or the team's whose phase it is. */
export function competitiveActiveTeam(m: CompetitiveMatch): 0 | 1 {
  if (m.interrupt !== undefined) return m.interrupt;
  if (m.step.phase === "setup")
    return m.areas[0].phase === "mulligan" || m.areas[0].prompt
      ? 0
      : m.areas[1].phase === "mulligan" || m.areas[1].prompt
        ? 1
        : 0;
  return m.step.team;
}
/** The team that answers now: the enemy team for a prompt the enemy team
 * answers ("the enemy team chooses"). */
export function competitiveAnsweringTeam(m: CompetitiveMatch): 0 | 1 {
  const team = competitiveActiveTeam(m);
  return m.areas[team].prompt?.enemyTeam ? other(team) : team;
}

/** Play a command in the active game area, carry its effects across and
 * advance the match. */
export function competitiveDispatch(
  input: CompetitiveMatch,
  command: Command,
): CompetitiveMatch {
  const m = structuredClone(input);
  delete m.error;
  if (m.result) return { ...m, error: "This match is over." };
  const team = competitiveActiveTeam(m);
  const next = dispatch(m.areas[team], command);
  if (next.error) return { ...m, error: next.error };
  m.areas[team] = next;
  return settle(m);
}

/** Carry the outboxes across, release the next phase and check the end of
 * the match, until nothing changes. */
function settle(m: CompetitiveMatch): CompetitiveMatch {
  for (let guard = 0; guard < 200; guard++) {
    if (carry(m)) continue;
    if (m.interrupt !== undefined) {
      const s = m.areas[m.interrupt];
      if (s.prompt || s.review) break;
      delete m.interrupt;
    }
    if (recordEnds(m)) continue;
    if (decide(m)) break;
    if (!advance(m)) break;
  }
  return m;
}

/** Carry each game area's outbox into the other game area. Returns true when
 * anything was carried. */
function carry(m: CompetitiveMatch): boolean {
  let moved = false;
  for (const team of [0, 1] as const) {
    const from = m.areas[team];
    const outbox = from.competitive?.outbox || [];
    if (!outbox.length) continue;
    moved = true;
    m.areas[team] = {
      ...from,
      competitive: { ...from.competitive!, outbox: [] },
    };
    const target = other(team);
    const to = m.areas[target];
    // Effects run there for that game area's first player.
    const effects = outbox.map((e): Effect => ({
      ...e,
      actorId: to.firstPlayerId,
    }));
    if (over(to)) {
      // An ended game area resolves only its leader's attacks; a call it
      // cannot answer resumes the caller at once.
      for (const e of effects) {
        if (e.type !== "pvp:run") continue;
        const attacks = ((e.effects as Effect[]) || []).some(
          (x) => x.type === "pvp:leader-attack",
        );
        if (attacks) {
          const after = dispatch(m.areas[target], {
            type: "PVP_INJECT",
            effects: [e],
            revive: true,
          });
          if (after.error) m.error = after.error;
          else m.areas[target] = after;
        } else inject(m, team, [{ type: "pvp:resume", effects: [] }]);
      }
    } else inject(m, target, effects);
    const now = m.areas[target];
    // The other team answers its own game area's prompt now.
    if ((now.prompt || now.review) && competitiveActiveTeam(m) !== target)
      m.interrupt = target;
  }
  return moved;
}
function inject(m: CompetitiveMatch, team: 0 | 1, effects: Effect[]) {
  const after = dispatch(m.areas[team], { type: "PVP_INJECT", effects });
  if (after.error) m.error = after.error;
  else m.areas[team] = after;
}

/** Record a game area whose game just ended. Returns true when one did. */
function recordEnds(m: CompetitiveMatch): boolean {
  let changed = false;
  for (const team of [0, 1] as const) {
    const s = m.areas[team];
    if (m.ended[team] || !over(s) || s.competitive?.revived) continue;
    m.ended[team] = {
      won: s.phase === "won",
      reason: s.result || (s.phase === "won" ? "Victory" : "Defeat"),
      at: { ...m.step, round: m.round },
    };
    changed = true;
  }
  return changed;
}

/** Decide the match once a game area ended and both teams have played an
 * equal number of phases: at the end of the resistance team's phase that
 * matches the phase in which the first game area ended. Returns true when
 * the match is over. */
function decide(m: CompetitiveMatch): boolean {
  if (m.result) return true;
  const ends = m.ended.filter((e): e is AreaEnd => !!e);
  if (!ends.length) return false;
  const first = ends.reduce((a, b) =>
    stepIndex(a.at.round, a.at) <= stepIndex(b.at.round, b.at) ? a : b,
  );
  if (ends.length < 2 && first.at.phase !== "setup") {
    // The resistance team's matching phase must be over.
    const target = stepIndex(first.at.round, {
      team: 1,
      phase: first.at.phase,
    });
    const now = stepIndex(m.round, m.step);
    if (now < target) return false;
    if (now === target && !over(m.areas[1]) && !phaseDone(m, 1)) return false;
  }
  const win = (team: 0 | 1) => m.ended[team]?.won === true;
  const loss = (team: 0 | 1) => m.ended[team]?.won === false;
  const regWins = win(0) || loss(1);
  const resWins = win(1) || loss(0);
  if (loss(0) && loss(1))
    m.result = {
      bothLost: true,
      reason: "Both teams lost in the same round.",
    };
  else if (regWins && resWins) {
    const breaker = tieBreak(m);
    m.result =
      breaker === undefined
        ? { tie: true, reason: "Both teams won in the same round: a tie." }
        : {
            winner: breaker,
            tie: true,
            reason: `Both teams won in the same round; ${competitiveTeamName(breaker)} wins the tie-break.`,
          };
  } else if (regWins)
    m.result = {
      winner: 0,
      reason: win(0)
        ? `${competitiveTeamName(0)} defeats ${competitiveLeaderName(m.teams[1].leader)}.`
        : `${competitiveTeamName(0)} wins: ${m.ended[1]?.reason}`,
    };
  else if (resWins)
    m.result = {
      winner: 1,
      reason: win(1)
        ? `${competitiveTeamName(1)} defeats ${competitiveLeaderName(m.teams[0].leader)}.`
        : `${competitiveTeamName(1)} wins: ${m.ended[0]?.reason}`,
    };
  return !!m.result;
}
/** The team's current phase has finished: its game area waits for the
 * other team. */
function phaseDone(m: CompetitiveMatch, team: 0 | 1) {
  const waiting = m.areas[team].competitive?.waiting;
  return (
    (m.step.phase === "hero" && waiting === "villain") ||
    (m.step.phase === "villain" && waiting === "hero")
  );
}
/** The tie-break conditions, in order: the enemy main scheme deck did not
 * advance past stage 1B; fewer minions and side schemes; less threat on the
 * main scheme; more remaining identity hit points; fewer attachments on the
 * leader. Returns the winning team, or undefined for a tie. */
export function tieBreak(m: CompetitiveMatch): 0 | 1 | undefined {
  const facts = m.areas.map((s) => ({
    stageOne: s.scheme.index === 0 ? 1 : 0,
    threats: s.minions.length + s.sideSchemes.length,
    threat: s.scheme.threat,
    hp: s.players.reduce(
      (sum, seat) =>
        sum +
        (seat.eliminated ? 0 : Math.max(0, seatView(s, seat.id).player.hp)),
      0,
    ),
    attachments: s.villain
      ? s.attachments.filter((p) => p.attachedTo === s.villain.id).length
      : 0,
  }));
  const order: [keyof (typeof facts)[0], boolean][] = [
    ["stageOne", true],
    ["threats", false],
    ["threat", false],
    ["hp", true],
    ["attachments", false],
  ];
  for (const [key, higher] of order) {
    const [a, b] = [facts[0][key], facts[1][key]];
    if (a !== b) return (higher ? a > b : a < b) ? 0 : 1;
  }
  return undefined;
}

/** Release the next phase when the current one is over. Returns true when
 * the match moved on. */
function advance(m: CompetitiveMatch): boolean {
  const release = (team: 0 | 1) => {
    const s = m.areas[team];
    if (over(s) || !s.competitive?.waiting) return;
    const after = dispatch(s, { type: "PVP_INJECT", release: true });
    if (after.error) m.error = after.error;
    else m.areas[team] = after;
  };
  const waiting = (team: 0 | 1) => m.areas[team].competitive?.waiting;
  const done = (team: 0 | 1) => over(m.areas[team]);
  if (m.step.phase === "setup") {
    // Both teams have taken their mulligans: the first hero phase begins.
    if (
      (waiting(0) === "hero" || done(0)) &&
      (waiting(1) === "hero" || done(1))
    ) {
      m.step = { team: 0, phase: "hero" };
      release(0);
      return true;
    }
    return false;
  }
  const { team, phase } = m.step;
  const finished =
    done(team) ||
    (phase === "hero" && waiting(team) === "villain") ||
    (phase === "villain" && waiting(team) === "hero");
  if (!finished) return false;
  m.phases[team] += 1;
  if (phase === "hero") {
    if (team === 0) {
      m.step = { team: 1, phase: "hero" };
      release(1);
    } else {
      m.step = { team: 0, phase: "villain" };
      release(0);
    }
  } else if (team === 0) {
    m.step = { team: 1, phase: "villain" };
    release(1);
  } else {
    m.round += 1;
    m.step = { team: 0, phase: "hero" };
    release(0);
  }
  return true;
}

/** A summary of each team's game area: its leader, the enemy leader's hit
 * points and the main scheme's threat. */
export function competitiveSummary(m: CompetitiveMatch, team: 0 | 1) {
  const s = m.areas[team];
  return {
    team: competitiveTeamName(team),
    leader: competitiveLeaderName(m.teams[team].leader),
    enemyLeader: competitiveLeaderName(m.teams[other(team)].leader),
    enemyHp: Math.max(0, s.villain?.hp ?? 0),
    enemyMaxHp: s.villain?.maxHp ?? 0,
    scheme: card(s.scheme.code)?.name || s.scheme.code,
    threat: s.scheme.threat,
    ended: m.ended[team],
  };
}
