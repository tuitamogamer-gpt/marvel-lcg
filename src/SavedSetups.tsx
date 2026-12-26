import { useState } from "react";
import { BookmarkSimple, Trash, ArrowRight } from "@phosphor-icons/react";
import { ASPECTS, HEROES, VILLAINS, imageFor } from "./game/cards";
import {
  readSetups,
  writeSetups,
  type SetupDraft,
  type SavedSetup,
} from "./saved-setups";
import "./saved-setups.css";

function matchup(setup: SetupDraft) {
  const heroes = setup.heroes.map((seat) =>
    HEROES.find((h) => h.id === seat.heroId)!,
  );
  const opponent = VILLAINS.find((v) => v.id === setup.villainId)!;
  return {
    heroes,
    opponent,
    title: heroes.map((h) => h.name).join(", ") + " vs " + opponent.name,
  };
}

function Lineup({ setup }: { setup: SetupDraft }) {
  const { heroes, opponent, title } = matchup(setup);
  return (
    <div className="setup-lineup">
      <span className="setup-portraits" aria-hidden="true">
        {heroes.map((h) => (
          <span key={h.id}>
            <img src={imageFor(h.code)} alt="" />
          </span>
        ))}
        <span>
          <img src={imageFor(opponent.codes[0])} alt="" />
        </span>
      </span>
      <div>
        <strong>{title}</strong>
        <small>
          {setup.heroes
            .map(
              (seat) =>
                seat.deckName ||
                (seat.heroId === "warlock"
                  ? "Four aspects"
                  : ASPECTS.find((a) => a.id === seat.aspect)?.name),
            )
            .join(" / ")}{" "}
          · {setup.difficulty === "expert" ? "Expert" : "Standard"}
          {setup.heroic ? " · Heroic " + setup.heroic : ""}
        </small>
        <small>
          {setup.seedText.trim()
            ? "Seed · " + setup.seedText
            : "Fresh shuffle each game"}
        </small>
      </div>
    </div>
  );
}

export function SavedSetups({
  current,
  blocked,
  onLoad,
}: {
  current: SetupDraft;
  blocked: boolean;
  onLoad: (setup: SavedSetup) => void;
}) {
  const [library, setLibrary] = useState(readSetups);
  const [name, setName] = useState("");
  const [removing, setRemoving] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const defaultName = matchup(current).title.slice(0, 60);
  function update(items: SavedSetup[], status: string) {
    const failure = writeSetups(library, items);
    if (failure) {
      setError(failure);
      setMessage("");
      return;
    }
    setLibrary(readSetups());
    setRemoving("");
    setError("");
    setMessage(status);
  }
  return (
    <div className="setup-files">
      <section>
        <h3>Current matchup</h3>
        <Lineup setup={current} />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const title = name.trim() || defaultName;
            if (blocked) return;
            if (
              library.items.some(
                (item) => item.name.toLowerCase() === title.toLowerCase(),
              )
            ) {
              setError("Choose a different name for this setup.");
              setMessage("");
              return;
            }
            update(
              [
                { ...current, name: title, id: crypto.randomUUID() },
                ...library.items,
              ],
              title + " saved.",
            );
          }}
        >
          <label>
            Setup name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              placeholder={defaultName}
            />
          </label>
          <button
            type="submit"
            disabled={blocked || library.damaged}
            className="primary-button"
          >
            <BookmarkSimple weight="fill" size={18} />
            Save setup
          </button>
        </form>
        {blocked && <p>Reduce the starting captures to save this matchup.</p>}
        <p>
          Team, decks, scenario and seed stay on this device. Loading a setup
          leaves your active game untouched.
        </p>
        {library.damaged && (
          <p role="alert">
            Saved setups could not be read. The original data is still on this
            device.
          </p>
        )}
        {!!library.skipped.length && (
          <p>
            Some older setups are unavailable and have been kept on this device.
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <p role="status">{message}</p>
      </section>
      {library.items.length > 0 && (
        <section>
          <h3>
            Saved on this device <span>{library.items.length}</span>
          </h3>
          <ol>
            {library.items.map((item) => (
              <li key={item.id}>
                <div>
                  <h4>{item.name}</h4>
                  <Lineup setup={item} />
                </div>
                {removing === item.id ? (
                  <div className="setup-file-actions">
                    <button
                      className="secondary-button"
                      onClick={() => setRemoving("")}
                    >
                      Cancel
                    </button>
                    <button
                      className="primary-button"
                      onClick={() =>
                        update(
                          library.items.filter((other) => other.id !== item.id),
                          item.name + " deleted.",
                        )
                      }
                    >
                      Confirm delete
                    </button>
                  </div>
                ) : (
                  <div className="setup-file-actions">
                    <button
                      className="secondary-button"
                      aria-label={"Load " + item.name}
                      onClick={() => onLoad(item)}
                    >
                      Load <ArrowRight size={15} />
                    </button>
                    <button
                      className="setup-remove"
                      aria-label={"Delete " + item.name}
                      title="Delete setup"
                      onClick={() => setRemoving(item.id)}
                    >
                      <Trash size={19} />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
