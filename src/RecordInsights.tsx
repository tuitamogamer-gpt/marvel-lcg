import { useEffect, useState } from "react";
import { ArrowRight, Medal, Trophy } from "@phosphor-icons/react";
import { imageFor } from "./game/cards";
import {
  groups,
  breakdown,
  challenges,
  achievementProgress,
  completedChallenge,
  type Group,
} from "./record-insights";
import { readStorage, writeStorage } from "./browser-storage";
import type { MissionResult } from "./mission-records";
import type { SetupDraft } from "./saved-setups";
import "./record-insights.css";

export function WinRates({ entries }: { entries: MissionResult[] }) {
  const [by, setBy] = useState<Group>("Hero");
  const rows = breakdown(entries, by);
  return (
    <section className="win-rates">
      <label>
        Compare by{" "}
        <select value={by} onChange={(e) => setBy(e.target.value as Group)}>
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <p>
        Team games count once per{" "}
        {by === "Aspect" ? "primary aspect" : by.toLowerCase()}. Rounds are
        averaged across wins and losses.
      </p>
      <table>
        <thead>
          <tr>
            <th>{by}</th>
            <th>W–L</th>
            <th>Rounds</th>
            <th>Win rate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.name}</th>
              <td>
                {row.wins}–{row.losses}
              </td>
              <td>{row.rounds.toFixed(1)}</td>
              <td>
                <span className="win-track">
                  <i style={{ width: row.rate + "%" }} />
                </span>
                {row.rate}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function ChallengeBoard({
  entries,
  onLoad,
}: {
  entries: MissionResult[];
  onLoad: (draft: SetupDraft) => void;
}) {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setToday(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="records-body challenge-board">
      {challenges(today).map((c) => {
        const done = entries.some((m) => completedChallenge(m, c));
        return (
          <article key={c.period}>
            <div className="opponents">
              <img alt="" src={imageFor(c.hero.code)} />
              <img alt="" src={imageFor(c.villain.codes[0])} />
            </div>
            <div>
              <strong>
                {c.period} · {c.setup.difficulty}
              </strong>
              <h3>
                {c.hero.name} vs {c.villain.name}
              </h3>
              <p>
                {done ? "Won · " : ""}Resets{" "}
                {c.end.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}{" "}
                at midnight
              </p>
              <button
                className="secondary-button"
                onClick={() => onLoad(c.setup)}
              >
                {done ? "Replay" : "Load"} {c.period.toLowerCase()}{" "}
                <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          </article>
        );
      })}
      <p>
        Win solo with the featured hero, opponent and difficulty before the
        reset. Any deck or seed counts. Loading a challenge fills mission setup
        and leaves your active table untouched.
      </p>
    </div>
  );
}

function readAwards(key: string) {
  try {
    const saved: unknown = JSON.parse(readStorage(key) || "[]");
    return new Set(
      Array.isArray(saved) ? saved.filter((v) => typeof v === "string") : [],
    );
  } catch {
    return new Set<string>();
  }
}
export function useAwards(entries: MissionResult[], owner: string) {
  const key = "champions.awards.v1." + owner;
  const earned = readAwards(key);
  const awards = achievementProgress(entries).map((a) => ({
    ...a,
    earned: earned.has(a.id) || a.value >= a.target,
  }));
  const unlocked = awards.filter((a) => a.earned).map((a) => a.id);
  const next = JSON.stringify(unlocked);
  useEffect(() => {
    if (unlocked.length && unlocked.some((id) => !earned.has(id)))
      writeStorage(key, next);
  }, [key, next]);
  return awards;
}
export function AwardBoard({
  awards,
}: {
  awards: ReturnType<typeof useAwards>;
}) {
  return (
    <div className="records-body award-board">
      <h3>
        {awards.filter((a) => a.earned).length} of {awards.length} achievements
      </h3>
      <p>Progress uses recent results. Unlocked awards stay on this device.</p>
      <ul>
        {awards.map((a) => (
          <li className={a.earned ? "earned" : ""} key={a.id}>
            {a.earned ? (
              <Trophy size={29} weight="fill" aria-hidden />
            ) : (
              <Medal size={29} aria-hidden />
            )}
            <div>
              <b>{a.name}</b>
              <span>{a.goal}</span>
            </div>
            <small>{a.earned ? "Earned" : a.value + " / " + a.target}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
