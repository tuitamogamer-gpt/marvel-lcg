import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle,
  Flag,
  MagnifyingGlass,
  Warning,
} from "@phosphor-icons/react";
import type { GameState } from "./game/types";
import { matchesSearch, searchTerms, searchText } from "./search";
import "./mission-journal.css";

/** A read-only view of exactly the public messages shown in Mission Comms. */
export function MissionJournal({ entries }: { entries: GameState["log"] }) {
  const [query, setQuery] = useState("");
  const [round, setRound] = useState("");
  const [latest, setLatest] = useState(true);
  const search = useRef<HTMLInputElement>(null);
  const terms = searchTerms(query);
  const rounds = [...new Set(entries.map((entry) => entry.round))].reverse();
  const visible = entries.filter(
    (entry) =>
      (!round || String(entry.round) === round) &&
      (!terms.length || matchesSearch(searchText(entry.text), terms)),
  );
  // filter returns a copy. The engine always keeps its log in time order.
  if (latest) visible.reverse();
  return (
    <>
      <div className="journal-tools">
        <label>
          <MagnifyingGlass size={18} aria-hidden />
          <input
            ref={search}
            type="search"
            value={query}
            aria-label="Search mission journal"
            placeholder="Find a card or action"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          value={round}
          aria-label="Filter by round"
          onChange={(event) => setRound(event.target.value)}
        >
          <option value="">All rounds</option>
          {rounds.map((n) => (
            <option value={n} key={n}>
              Round {n}
            </option>
          ))}
        </select>
      </div>
      <div className="journal-summary">
        <span role="status">
          {visible.length !== entries.length && `${visible.length} of `}
          {entries.length === 350 && "last "}
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </span>
        <button onClick={() => setLatest(!latest)}>
          {latest ? <ArrowDown size={16} /> : <ArrowUp size={16} />}
          {latest ? "Newest first" : "Oldest first"}
        </button>
      </div>
      {visible.length ? (
        <ol
          className="journal-list"
          key={JSON.stringify([query, round, latest])}
          aria-label="Mission journal entries"
          tabIndex={0}
        >
          {visible.map((entry, i) => (
            <li key={entry.id}>
              {visible[i - 1]?.round !== entry.round && (
                <h3>Round {entry.round}</h3>
              )}
              <p className={entry.kind}>
                {entry.kind === "phase" ? (
                  <Flag weight="fill" aria-label="Phase" />
                ) : entry.kind === "good" ? (
                  <CheckCircle weight="fill" aria-label="Success" />
                ) : entry.kind === "bad" ? (
                  <Warning weight="fill" aria-label="Warning" />
                ) : (
                  <span aria-hidden />
                )}
                {entry.text}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <div className="journal-empty">
          {entries.length ? (
            <>
              <p>No entries match your filters.</p>
              <button
                className="secondary-button"
                onClick={() => {
                  setRound("");
                  setQuery("");
                  search.current?.focus();
                }}
              >
                Show all entries
              </button>
            </>
          ) : (
            <p>Your first mission update will appear here.</p>
          )}
        </div>
      )}
    </>
  );
}
