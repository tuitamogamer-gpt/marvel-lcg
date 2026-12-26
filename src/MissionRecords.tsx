import { useState } from "react";
import {
  ArrowRight,
  ArrowCounterClockwise,
  CaretDown,
  Trophy,
} from "@phosphor-icons/react";
import { ASPECTS, HEROES, MODULES, VILLAINS, imageFor } from "./game/cards";
import type { MissionStats } from "./game/types";
import {
  hasTotals,
  resultMetrics,
  resultLabels,
  type GuestRecord,
} from "./mission-history";
import {
  matchResults,
  noFilters,
  recordSummary,
  type MissionResult,
} from "./mission-records";
import "./mission-records.css";
import { AwardBoard, ChallengeBoard, WinRates } from "./RecordInsights";
import type { useAwards } from "./RecordInsights";
import type { SetupDraft } from "./saved-setups";

export function ReportTotals({ stats }: { stats: MissionStats }) {
  return (
    <dl className="result-stats">
      {resultMetrics.map((key) => (
        <div key={key}>
          <dt>{resultLabels[key]}</dt>
          <dd>{stats[key]}</dd>
        </div>
      ))}
    </dl>
  );
}

const heroFor = (id: string) => HEROES.find((hero) => hero.id === id);
const villainFor = (id: string) => VILLAINS.find((v) => v.id === id);
const labelFor = (entry: MissionResult) =>
  entry.heroes
    .map((seat) => heroFor(seat.heroId)?.name || seat.heroId)
    .join(" + ") +
  " vs " +
  (villainFor(entry.villainId)?.name || entry.villainId);
const dateFor = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
const rounds = (count: number) => count + (count === 1 ? " round" : " rounds");

function RecordDetails({
  entry,
  onReplay,
}: {
  entry: MissionResult;
  onReplay: (r: GuestRecord) => void;
}) {
  const saved = entry.replay;
  const sets = (entry.modules || [entry.module])
    .filter(Boolean)
    .map((id) => MODULES.find((set) => set.id === id)?.name || id);
  return (
    <div className="record-details">
      <p>
        {entry.heroes
          .map(
            (seat) =>
              (heroFor(seat.heroId)?.name || seat.heroId) +
              " · " +
              (seat.heroId === "warlock"
                ? "Four aspects"
                : ASPECTS.find((a) => a.id === seat.aspect)?.name ||
                  seat.aspect),
          )
          .join(" / ")}
      </p>
      {!!sets.length && <p>Modular sets · {sets.join(", ")}</p>}
      {entry.result && <p>{entry.result}</p>}
      {saved && hasTotals(saved.stats) && <ReportTotals stats={saved.stats} />}
      {saved && (
        <div className="record-replay">
          <span>
            {saved.seed ? "Seed · " + saved.seed : "Original seed unavailable"}
          </span>
          <button className="secondary-button" onClick={() => onReplay(saved)}>
            Load setup <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

export function MissionRecords({
  entries,
  onReplay,
  onChallenge,
  awards,
}: {
  entries: MissionResult[];
  onReplay: (r: GuestRecord) => void;
  onChallenge: (draft: SetupDraft) => void;
  awards: ReturnType<typeof useAwards>;
}) {
  const [tab, setTab] = useState("History");
  return (
    <>
      <div className="records-tabs" role="group" aria-label="Record views">
        {["History", "Win rates", "Challenges", "Awards"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Challenges" ? (
        <ChallengeBoard entries={entries} onLoad={onChallenge} />
      ) : tab === "Awards" ? (
        <AwardBoard awards={awards} />
      ) : (
        <History
          entries={entries}
          onReplay={onReplay}
          compare={tab === "Win rates"}
        />
      )}
    </>
  );
}
function History({
  entries,
  onReplay,
  compare,
}: {
  entries: MissionResult[];
  onReplay: (r: GuestRecord) => void;
  compare: boolean;
}) {
  const [filters, setFilters] = useState(noFilters);
  const [expanded, setExpanded] = useState("");
  const matches = matchResults(entries, filters);
  const { wins, losses, best, rate, fastest } = recordSummary(matches);
  const history = matches.slice(0, 10).reverse();
  const maximum = Math.max(1, ...history.map((entry) => entry.round));
  const playedHeroes = new Set(
    entries.flatMap((m) => m.heroes.map((s) => s.heroId)),
  );
  const playedVillains = new Set(entries.map((m) => m.villainId));
  const options = [
    {
      id: "hero",
      label: "All heroes",
      items: HEROES.filter((h) => playedHeroes.has(h.id)),
    },
    {
      id: "villain",
      label: "All villains",
      items: VILLAINS.filter((v) => playedVillains.has(v.id)),
    },
    {
      id: "difficulty",
      label: "All difficulties",
      items: [
        { id: "standard", name: "Standard" },
        { id: "expert", name: "Expert" },
      ],
    },
  ] as const;
  const filtered = Object.values(filters).some(Boolean);
  function reset() {
    setFilters(noFilters);
    setExpanded("");
  }
  if (!entries.length)
    return (
      <div className="records-empty">
        <Trophy size={38} weight="duotone" aria-hidden />
        <h3>No completed missions yet</h3>
        <p>
          Finish a mission to see your wins, streaks and fastest victories here.
        </p>
      </div>
    );
  return (
    <div className="records-body">
      <div className="records-filters">
        {options.map(({ id, items, label }) => (
          <select
            key={id}
            value={filters[id]}
            aria-label={"Filter records by " + id}
            onChange={(e) => {
              setFilters({ ...filters, [id]: e.target.value });
              setExpanded("");
            }}
          >
            <option value="">{label}</option>
            {items
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        ))}
        <button
          type="button"
          aria-label="Reset record filters"
          title="Reset filters"
          disabled={!filtered}
          onClick={reset}
        >
          <ArrowCounterClockwise size={20} weight="bold" />
        </button>
      </div>
      <p className="record-count" role="status">
        {matches.length} of {entries.length}{" "}
        {entries.length === 1 ? "mission" : "missions"} · {wins} won · {losses}{" "}
        lost
      </p>
      {!matches.length ? (
        <div className="records-empty">
          <h3>No missions match these filters</h3>
          <button className="secondary-button" onClick={reset}>
            Show all missions
          </button>
        </div>
      ) : compare ? (
        <WinRates entries={matches} />
      ) : (
        <>
          <div className="record-overview">
            <dl>
              <div>
                <dt>Win rate</dt>
                <dd>{rate}%</dd>
              </div>
              <div>
                <dt>Best streak</dt>
                <dd>
                  {best} <small>{best === 1 ? "win" : "wins"}</small>
                </dd>
              </div>
              <div>
                <dt>Fastest win</dt>
                <dd>
                  {fastest ? (
                    <>
                      {fastest}{" "}
                      <small>{fastest === 1 ? "round" : "rounds"}</small>
                    </>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>
            <div className="record-form">
              <div>
                <strong>Rounds played</strong>
                <span>Latest →</span>
              </div>
              <div
                className="record-bars"
                role="group"
                aria-label="Recent results by round count, newest on the right"
              >
                {history.map((m) => {
                  const label = [
                    labelFor(m),
                    dateFor(m.date),
                    m.outcome,
                    rounds(m.round),
                  ].join(" · ");
                  return (
                    <button
                      key={m.id}
                      className={m.outcome}
                      aria-label={label}
                      title={label}
                      onClick={() => {
                        setExpanded(m.id);
                        requestAnimationFrame(() => {
                          const item = document.getElementById(
                            "result-" + m.id,
                          );
                          item?.focus({ preventScroll: true });
                          item
                            ?.closest("li")
                            ?.scrollIntoView({ block: "nearest" });
                        });
                      }}
                    >
                      <span>{m.round}</span>
                      <b
                        style={{
                          height: 16 + Math.round((20 * m.round) / maximum),
                        }}
                      >
                        {m.outcome === "won" ? "W" : "L"}
                      </b>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <ol className="records-list">
            {matches.map((entry) => {
              const open = expanded === entry.id;
              const villain = villainFor(entry.villainId);
              const heroic = entry.replay?.heroic;
              return (
                <li key={entry.id}>
                  <button
                    id={"result-" + entry.id}
                    className="record-match"
                    aria-expanded={open}
                    onClick={() => setExpanded(open ? "" : entry.id)}
                  >
                    <b className={entry.outcome}>
                      {entry.outcome === "won" ? "WIN" : "LOSS"}
                    </b>
                    {villain && (
                      <img
                        src={imageFor(villain.codes[0])}
                        loading="lazy"
                        alt=""
                      />
                    )}
                    <span>
                      <strong>{labelFor(entry)}</strong>
                      <small>
                        {entry.difficulty === "expert" ? "Expert" : "Standard"}
                        {heroic ? " · Heroic " + heroic : ""} ·{" "}
                        {rounds(entry.round)} · {dateFor(entry.date)}
                      </small>
                    </span>
                    <CaretDown size={17} weight="bold" aria-hidden />
                  </button>
                  {open && <RecordDetails entry={entry} onReplay={onReplay} />}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
