import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import {
  Check,
  CrosshairSimple,
  MagnifyingGlass,
  SortAscending,
  Star,
  X,
} from "@phosphor-icons/react";
import { readStorage, writeStorage } from "./browser-storage";
import { HEROES, imageFor } from "./game/cards";
import {
  parseFavoriteIds,
  rosterChoices,
  rosterFilters,
  rosterSorts,
  statLabels,
  type RosterFilter,
  type RosterSort,
} from "./roster-options";
import "./mission-setup.css";
import "./hero-roster.css";

type Hero = (typeof HEROES)[number];
const FAVORITES_KEY = "champions.hero-favorites.v1";

// Read the actual row length so arrow navigation also works after a resize.
function navigateTiles(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (
    !event.key.startsWith("Arrow") &&
    event.key !== "Home" &&
    event.key !== "End"
  )
    return;
  const tiles = Array.from(event.currentTarget.querySelectorAll("button"));
  let index = tiles.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  let step = 1;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    const columns = tiles.findIndex(
      (tile) => tile.offsetTop !== tiles[0].offsetTop,
    );
    if (columns < 0) return;
    step = event.key === "ArrowDown" ? columns : -columns;
  }
  if (event.key === "ArrowLeft" || event.key === "End") step = -1;
  if (event.key === "Home") index = -1;
  if (event.key === "End") index = tiles.length;
  do {
    index += step;
  } while (tiles[index]?.disabled);
  tiles[index]?.focus();
}

export function HeroRoster({
  selectedId,
  assignedIds,
  onChoose,
}: {
  selectedId: string;
  assignedIds: string[];
  onChoose: (hero: Hero) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RosterFilter>("all");
  const [sort, setSort] = useState<RosterSort>("roster");
  const [favorites, setFavorites] = useState(() =>
    parseFavoriteIds(readStorage(FAVORITES_KEY)),
  );
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [focusedId, setFocusedId] = useState<string>();
  const hintId = useId();
  const selectionId = useId();
  const roster = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const heroes = rosterChoices(query, filter, sort, favorites);
  const stat = sort === "roster" || sort === "name" ? null : sort;
  const selected = HEROES.find((hero) => hero.id === selectedId)!;
  const favorite = favorites.has(selectedId);
  const emptyFavorites = filter === "favorites" && !favorites.size;
  const eligible = heroes.filter(({ hero }) => !assignedIds.includes(hero.id));
  const tabStop =
    eligible.find(({ hero }) => hero.id === focusedId) ??
    eligible.find(({ hero }) => hero.id === selectedId) ??
    eligible[0];
  // A seat change or shuffled mission can select a hero outside the window.
  // Move only the list, leaving the lobby and its current focus undisturbed.
  useLayoutEffect(() => {
    const list = roster.current;
    const tile = list?.querySelector(".hero-tile.selected");
    if (!list || !tile) return;
    const bounds = list.getBoundingClientRect();
    const box = tile.getBoundingClientRect();
    if (box.top < bounds.top || box.bottom > bounds.bottom) {
      list.scrollTop += box.top - bounds.top - (bounds.height - box.height) / 2;
    }
  }, [selectedId]);
  const rewind = () => {
    setFocusedId(undefined);
    if (roster.current) roster.current.scrollTop = 0;
  };
  const reset = () => {
    setQuery("");
    setFilter("all");
    rewind();
    input.current?.focus();
  };
  const toggleFavorite = () => {
    const next = new Set(favorites);
    if (favorite) next.delete(selectedId);
    else next.add(selectedId);
    setFavorites(next);
    setStorageBlocked(!writeStorage(FAVORITES_KEY, JSON.stringify([...next])));
  };
  const locateSelected = () => {
    if (!heroes.some(({ hero }) => hero.id === selectedId)) {
      setQuery("");
      setFilter("all");
    }
    requestAnimationFrame(() =>
      roster.current
        ?.querySelector<HTMLButtonElement>(".hero-tile.selected")
        ?.focus(),
    );
  };
  return (
    <div className="hero-picker">
      <div className="search-box hero-search">
        <MagnifyingGlass size={19} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          aria-label="Search playable heroes"
          placeholder="Find a hero, alter ego or team…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            rewind();
          }}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey
            )
              return;
            if (event.key === "ArrowDown" && eligible.length) {
              event.preventDefault();
              roster.current
                ?.querySelector<HTMLButtonElement>(".hero-tile:enabled")
                ?.focus();
            } else if (event.key === "Enter" && eligible.length === 1) {
              event.preventDefault();
              onChoose(eligible[0].hero);
            }
          }}
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear playable hero search"
            onClick={() => {
              setQuery("");
              rewind();
              input.current?.focus();
            }}
          >
            <X size={17} />
          </button>
        )}
      </div>
      <div className="hero-picker-toolbar">
        <div
          className="hero-quick-filters"
          role="group"
          aria-label="Hero filters"
        >
          {(Object.keys(rosterFilters) as RosterFilter[]).map((id) => (
            <button
              key={id}
              aria-pressed={filter === id}
              onClick={() => {
                setFilter(id);
                rewind();
              }}
            >
              {id === "favorites" && (
                <Star
                  aria-hidden="true"
                  weight={favorites.size ? "fill" : "bold"}
                  size={15}
                />
              )}
              {rosterFilters[id]}
            </button>
          ))}
        </div>
        <span className="hero-match-count" role="status">
          {heroes.length} of {HEROES.length} heroes
        </span>
        <label className="roster-sort">
          <SortAscending size={18} aria-hidden="true" />
          <select
            aria-label="Sort playable heroes"
            title="Compare printed values before modifiers"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as RosterSort);
              rewind();
            }}
          >
            {Object.entries(rosterSorts).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {heroes.length ? (
        <div
          className="hero-roster-window"
          ref={roster}
          role="region"
          aria-label="Playable heroes"
          tabIndex={0}
        >
          <div
            className="hero-roster"
            role="toolbar"
            aria-label="Hero choices"
            aria-describedby={hintId}
            onKeyDown={navigateTiles}
          >
            {heroes.map(({ hero, face }) => {
              const assigned = assignedIds.includes(hero.id);
              return (
                <button
                  key={hero.id}
                  className={`hero-tile ${hero.id === selectedId ? "selected" : ""}`}
                  style={{ "--accent": hero.color } as CSSProperties}
                  onClick={() => onChoose(hero)}
                  tabIndex={tabStop?.hero === hero ? 0 : -1}
                  onFocus={() => setFocusedId(hero.id)}
                  disabled={assigned}
                  title={
                    assigned
                      ? "Already assigned to another hero seat"
                      : hero.name
                  }
                  aria-pressed={hero.id === selectedId}
                >
                  <div className="portrait">
                    <img
                      data-card-preview={hero.code}
                      src={imageFor(hero.code)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width="300"
                      height="419"
                    />
                    {stat && (
                      <span className="roster-stat">
                        {statLabels[stat]} {face[stat] ?? "–"}
                      </span>
                    )}
                    {assigned && (
                      <span className="roster-assigned">In team</span>
                    )}
                  </div>
                  {favorites.has(hero.id) && (
                    <Star
                      className="roster-star"
                      weight="fill"
                      aria-label="Favorite"
                    />
                  )}
                  {hero.id === selectedId && (
                    <span className="selected-check">
                      <Check size={14} weight="bold" />
                    </span>
                  )}
                  <div className="hero-tile-copy">
                    <strong>{hero.name}</strong>
                    <small>{hero.identity}</small>
                  </div>
                  <span className="tile-border" />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="hero-search-empty">
          {emptyFavorites ? (
            <Star size={26} aria-hidden="true" />
          ) : (
            <MagnifyingGlass size={26} aria-hidden="true" />
          )}
          <b>
            {emptyFavorites
              ? "No favorites yet."
              : "No heroes match these filters."}
          </b>
          <span>
            {emptyFavorites
              ? "Use the star beside your selected hero to save them here."
              : "Try an alter ego, a team like Avengers, or clear the filters."}
          </span>
          <button className="secondary-button" onClick={reset}>
            Show all heroes
          </button>
        </div>
      )}
      <div className="hero-picker-footer">
        <div className="roster-selection">
          <button
            className="roster-favorite"
            title={favorite ? "Remove from favorites" : "Add to favorites"}
            aria-label="Favorite selected hero"
            aria-describedby={selectionId}
            aria-pressed={favorite}
            onClick={toggleFavorite}
          >
            <Star
              size={20}
              weight={favorite ? "fill" : "bold"}
              aria-hidden="true"
            />
          </button>
          <button
            className="roster-locate"
            title="Find selection in roster"
            aria-label="Find selected hero in roster"
            aria-describedby={selectionId}
            onClick={locateSelected}
          >
            <span id={selectionId} aria-live="polite" aria-atomic="true">
              Selected <b>{selected.name}</b>
              {selected.identity !== selected.name && (
                <span> · {selected.identity}</span>
              )}
            </span>
            <CrosshairSimple size={17} aria-hidden="true" />
          </button>
        </div>
        {query || filter !== "all" ? (
          <button className="text-button" onClick={reset}>
            Clear filters <X size={13} />
          </button>
        ) : stat ? (
          <span>Printed values before modifiers</span>
        ) : null}
        <span
          id={hintId}
          className={
            query || filter !== "all" || stat ? "sr-only" : "roster-hint"
          }
        >
          Arrow keys to browse · Enter to select
        </span>
        {storageBlocked && (
          <span role="status">
            Browser storage is unavailable. Favorites last only while this
            picker is open.
          </span>
        )}
      </div>
    </div>
  );
}
