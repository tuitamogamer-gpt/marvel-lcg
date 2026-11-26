/**
 * Civil War's competitive mode in the app: the match setup (each team's
 * leader, main schemes, modular sets and heroes), the match banner (whose
 * phase it is, both game areas at a glance), the other game area's summary
 * and the hotseat handoff between the teams.
 */
import { useState } from "react";
import { ASPECTS, HEROES, MODULES, VILLAINS, card } from "./game/cards";
import { cwSchemeChoices } from "./game/civil-war";
import {
  COMPETITIVE_LEADERS,
  REGISTRATION_LEADERS,
  RESISTANCE_LEADERS,
  competitiveLeaderName,
} from "./game/competitive";
import {
  competitiveActiveTeam,
  competitiveAnsweringTeam,
  competitiveSummary,
  competitiveTeamName,
  type CompetitiveMatch,
  type CompetitiveTeam,
} from "./game/competitive-match";
import { scenarioModules } from "./game/cards";
import type { Aspect, GameState } from "./game/types";

const PHASE_NAMES = {
  setup: "Setup",
  hero: "Hero phase",
  villain: "Villain phase",
};

/** A team's choices in the setup form. */
interface TeamDraft {
  leader: string;
  stageOne: string;
  stageTwo: string;
  modules: string[];
  heroes: { heroId: string; aspect: Aspect }[];
}
const draftFor = (leader: string, heroIds: string[]): TeamDraft => {
  const choices = cwSchemeChoices(leader)!;
  const villain = VILLAINS.find((v) => v.id === leader);
  return {
    leader,
    stageOne: choices.preferred[0],
    stageTwo: choices.preferred[1],
    modules: [...(villain?.defaultModules || [])],
    heroes: heroIds.map((heroId) => ({
      heroId,
      aspect: (HEROES.find((h) => h.id === heroId)?.aspect ||
        "justice") as Aspect,
    })),
  };
};
/** A team's identities cannot share a title with its own leader. */
const allowedHeroes = (leader: string) =>
  HEROES.filter((h) => h.name !== competitiveLeaderName(leader));

export function CompetitiveSetup({
  onStart,
}: {
  onStart: (teams: [CompetitiveTeam, CompetitiveTeam]) => void;
}) {
  const firstHeroes = (leader: string, taken: string[]) =>
    allowedHeroes(leader)
      .filter((h) => !taken.includes(h.id))
      .slice(0, 1)
      .map((h) => h.id);
  const [teams, setTeams] = useState<[TeamDraft, TeamDraft]>(() => {
    const registration = draftFor(
      REGISTRATION_LEADERS[0],
      firstHeroes(REGISTRATION_LEADERS[0], []),
    );
    const resistance = draftFor(
      RESISTANCE_LEADERS[0],
      firstHeroes(
        RESISTANCE_LEADERS[0],
        registration.heroes.map((h) => h.heroId),
      ),
    );
    return [registration, resistance];
  });
  const update = (team: 0 | 1, change: (draft: TeamDraft) => TeamDraft) =>
    setTeams((list) => {
      const next = [...list] as [TeamDraft, TeamDraft];
      next[team] = change(list[team]);
      return next;
    });
  const taken = teams.flatMap((t) => t.heroes.map((h) => h.heroId));
  const errors: string[] = [];
  for (const team of [0, 1] as const) {
    const draft = teams[team];
    if (
      draft.heroes.some(
        (h) => !allowedHeroes(draft.leader).some((x) => x.id === h.heroId),
      )
    )
      errors.push(
        `${competitiveTeamName(team)}: an identity cannot share a title with ${competitiveLeaderName(draft.leader)}.`,
      );
    if (draft.modules.length < 1)
      errors.push(
        `${competitiveTeamName(team)}: choose at least one modular set.`,
      );
  }
  if (new Set(taken).size !== taken.length)
    errors.push("Each player chooses a different identity.");
  return (
    <div className="competitive-setup">
      <p>
        Two teams, each with one or two players. Each team brings its leader,
        main scheme deck and encounter deck; the other team fights them. The
        registration team plays its hero phase first each round.
      </p>
      <div className="competitive-teams">
        {([0, 1] as const).map((team) => {
          const draft = teams[team];
          const leaders =
            team === 0 ? REGISTRATION_LEADERS : RESISTANCE_LEADERS;
          const choices = cwSchemeChoices(draft.leader)!;
          const modules = scenarioModules(draft.leader);
          const side = competitiveTeamName(team);
          return (
            <fieldset key={team} className={`competitive-team team-${team}`}>
              <legend>{side} team</legend>
              <label>
                {side} leader
                <select
                  aria-label={`${side} leader`}
                  value={draft.leader}
                  onChange={(e) =>
                    update(team, (d) => ({
                      ...draftFor(
                        e.target.value,
                        d.heroes.map((h) => h.heroId),
                      ),
                      heroes: d.heroes,
                    }))
                  }
                >
                  {leaders.map((id) => (
                    <option key={id} value={id}>
                      {competitiveLeaderName(id)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {side} stage 1 main scheme
                <select
                  aria-label={`${side} stage 1 main scheme`}
                  value={draft.stageOne}
                  onChange={(e) =>
                    update(team, (d) => ({ ...d, stageOne: e.target.value }))
                  }
                >
                  {choices.stageOne.map((code) => (
                    <option key={code} value={code}>
                      {card(code)?.name || code}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {side} stage 2 main scheme
                <select
                  aria-label={`${side} stage 2 main scheme`}
                  value={draft.stageTwo}
                  onChange={(e) =>
                    update(team, (d) => ({ ...d, stageTwo: e.target.value }))
                  }
                >
                  {choices.stageTwo.map((code) => (
                    <option key={code} value={code}>
                      {card(code)?.name || code}
                    </option>
                  ))}
                </select>
              </label>
              {[0, 1, 2, 3].map((slot) => (
                <label key={slot}>
                  {side} modular set {slot + 1}
                  <select
                    aria-label={`${side} modular set ${slot + 1}`}
                    value={draft.modules[slot] || ""}
                    onChange={(e) =>
                      update(team, (d) => {
                        const next = [...d.modules];
                        if (e.target.value) next[slot] = e.target.value;
                        else next.splice(slot, 1);
                        return {
                          ...d,
                          modules: next.filter(
                            (m, i) => m && next.indexOf(m) === i,
                          ),
                        };
                      })
                    }
                  >
                    {slot > 0 && <option value="">None</option>}
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        {MODULES.find((x) => x.id === m.id)?.name || m.id}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                {side} players
                <select
                  aria-label={`${side} players`}
                  value={draft.heroes.length}
                  onChange={(e) =>
                    update(team, (d) => {
                      const size = Number(e.target.value);
                      const heroes = d.heroes.slice(0, size);
                      while (heroes.length < size) {
                        const free = allowedHeroes(d.leader).find(
                          (h) =>
                            !taken.includes(h.id) &&
                            !heroes.some((x) => x.heroId === h.id),
                        )!;
                        heroes.push({
                          heroId: free.id,
                          aspect: free.aspect as Aspect,
                        });
                      }
                      return { ...d, heroes };
                    })
                  }
                >
                  <option value={1}>1 player</option>
                  <option value={2}>2 players</option>
                </select>
              </label>
              {draft.heroes.map((seat, index) => (
                <div className="competitive-seat" key={index}>
                  <label>
                    {side} player {index + 1} hero
                    <select
                      aria-label={`${side} player ${index + 1} hero`}
                      value={seat.heroId}
                      onChange={(e) =>
                        update(team, (d) => ({
                          ...d,
                          heroes: d.heroes.map((h, i) =>
                            i === index
                              ? {
                                  heroId: e.target.value,
                                  aspect: (HEROES.find(
                                    (x) => x.id === e.target.value,
                                  )?.aspect || "justice") as Aspect,
                                }
                              : h,
                          ),
                        }))
                      }
                    >
                      {allowedHeroes(draft.leader).map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {side} player {index + 1} aspect
                    <select
                      aria-label={`${side} player ${index + 1} aspect`}
                      value={seat.aspect}
                      onChange={(e) =>
                        update(team, (d) => ({
                          ...d,
                          heroes: d.heroes.map((h, i) =>
                            i === index
                              ? { ...h, aspect: e.target.value as Aspect }
                              : h,
                          ),
                        }))
                      }
                    >
                      {ASPECTS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ))}
            </fieldset>
          );
        })}
      </div>
      {errors.length > 0 && (
        <ul className="competitive-errors" role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <button
        className="primary-button"
        disabled={errors.length > 0}
        onClick={() =>
          onStart(
            teams.map((d) => ({
              leader: d.leader,
              stageOne: d.stageOne,
              stageTwo: d.stageTwo,
              modules: d.modules,
              heroes: d.heroes.map((h) => ({ ...h })),
            })) as [CompetitiveTeam, CompetitiveTeam],
          )
        }
      >
        Start competitive match
      </button>
    </div>
  );
}

/** Whose phase it is, who answers now, and both game areas at a glance. */
export function MatchBanner({
  match,
  viewingOther,
  onToggleView,
}: {
  match: CompetitiveMatch;
  viewingOther: boolean;
  onToggleView: () => void;
}) {
  const active = competitiveActiveTeam(match);
  const answering = competitiveAnsweringTeam(match);
  return (
    <section className="match-banner" aria-label="Competitive match">
      <div className="match-turn">
        <strong>
          Round {match.round} · {competitiveTeamName(match.step.team)}{" "}
          {PHASE_NAMES[match.step.phase].toLowerCase()}
        </strong>
        <span>
          {match.result
            ? match.result.reason
            : answering !== active
              ? `${competitiveTeamName(answering)} team answers in the ${competitiveTeamName(active).toLowerCase()} game area.`
              : `${competitiveTeamName(active)} team plays.`}
        </span>
      </div>
      <div className="match-areas">
        {([0, 1] as const).map((team) => {
          const summary = competitiveSummary(match, team);
          return (
            <div
              key={team}
              className={`match-area${team === active ? " active" : ""}`}
            >
              <span className="match-area-team">{summary.team}</span>
              <span>
                vs. {summary.enemyLeader}{" "}
                <strong>
                  {summary.enemyHp}/{summary.enemyMaxHp} HP
                </strong>
              </span>
              <span>
                {summary.scheme}: {summary.threat} threat
              </span>
              {summary.ended && (
                <span className="match-area-ended">
                  {summary.ended.won ? "Leader defeated" : "Defeated"}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <button className="secondary-button" onClick={onToggleView}>
        {viewingOther
          ? "Back to the active game area"
          : "View the other game area"}
      </button>
    </section>
  );
}

/** A game area without its hands: the leader, the schemes, the minions and
 * the attachments, for the team that does not play there. */
export function AreaSummary({
  area,
  title,
}: {
  area: GameState;
  title: string;
}) {
  const leader = area.villain;
  const attachments = area.attachments.filter(
    (a) => a.attachedTo === leader?.id,
  );
  return (
    <section className="area-summary" aria-label={title}>
      <h2>{title}</h2>
      <p>
        <strong>{card(leader.code)?.name}</strong> · {Math.max(0, leader.hp)}/
        {leader.maxHp} hit points
        {leader.stunned ? " · stunned" : ""}
        {leader.confused ? " · confused" : ""}
        {leader.tough ? " · tough" : ""}
      </p>
      <p>
        {card(area.scheme.code)?.name}: {area.scheme.threat} threat
      </p>
      {attachments.length > 0 && (
        <p>
          Attachments: {attachments.map((a) => card(a.code)?.name).join(", ")}
        </p>
      )}
      {area.sideSchemes.length > 0 && (
        <p>
          Side schemes:{" "}
          {area.sideSchemes
            .map((p) => `${card(p.code)?.name} (${p.counters})`)
            .join(", ")}
        </p>
      )}
      {area.minions.length > 0 && (
        <p>Minions: {area.minions.map((m) => card(m.code)?.name).join(", ")}</p>
      )}
      <p>
        Heroes:{" "}
        {area.players
          .map(
            (seat) =>
              `${HEROES.find((h) => h.id === seat.heroId)?.name || seat.heroId}${seat.eliminated ? " (defeated)" : ""}`,
          )
          .join(", ")}
      </p>
    </section>
  );
}

/** The device passes to the other team: the board stays hidden until it is
 * ready. */
export function MatchHandoff({
  team,
  onReady,
}: {
  team: 0 | 1;
  onReady: () => void;
}) {
  return (
    <div
      className="match-handoff"
      role="dialog"
      aria-modal="true"
      aria-label="Pass the device"
    >
      <h2>Pass the device to the {competitiveTeamName(team)} team</h2>
      <p>The other team's cards stay hidden until you are ready.</p>
      <button className="primary-button" onClick={onReady} autoFocus>
        {competitiveTeamName(team)} team is ready
      </button>
    </div>
  );
}

/** The leaders of a match, for a resume banner. */
export function matchTitle(match: CompetitiveMatch) {
  return `${competitiveLeaderName(match.teams[0].leader)} vs. ${competitiveLeaderName(match.teams[1].leader)}`;
}
export const COMPETITIVE_LEADER_IDS = Object.keys(COMPETITIVE_LEADERS);
