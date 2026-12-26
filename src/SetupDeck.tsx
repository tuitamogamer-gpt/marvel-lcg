import { useRef, useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { DeckGlance } from "./account/AccountPage";
import { TYPE_LABELS } from "./account/deck-list";
import { ASPECTS, card, imageFor, plain } from "./game/cards";
import { productForCard } from "./game/catalog";
import { countsFor } from "./game/decks";
import { isPermanent } from "./game/hero-runtime";
import { matchesSearch, searchTerms, searchText } from "./search";
import "./setup-deck.css";
import { DrawOdds } from "./DrawOdds";

export function SetupDeck({
  codes,
  initialHand,
  onInspect,
}: {
  codes: string[];
  initialHand?: number;
  onInspect: (code: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const input = useRef<HTMLInputElement>(null);
  const terms = searchTerms(query);
  const entries = Object.entries(countsFor(codes)).map(([code, quantity]) => {
    const face = card(code);
    return {
      code,
      quantity,
      face,
      product: productForCard(code)?.name,
      kind: TYPE_LABELS[face.type_code] || face.type_code.replaceAll("_", " "),
    };
  });
  const types = new Set(entries.map(({ kind }) => kind));
  const matches = entries.filter(
    ({ face, product, kind }) =>
      (type === "all" || type === kind) &&
      matchesSearch(
        searchText(
          `${face.code} ${face.name} ${face.subname || ""} ${kind} ${face.faction_code} ${face.traits || ""} ${product || ""} ${plain(face.text)}`,
        ),
        terms,
      ),
  );
  const factions = new Set([
    "hero",
    ...matches.map(({ face }) => face.faction_code),
  ]);
  const reset = () => {
    setQuery("");
    setType("all");
    input.current?.focus();
  };
  return (
    <>
      <DeckGlance codes={codes} />
      <DrawOdds codes={codes} initialHand={initialHand} />
      <div className="setup-deck-tools">
        <div className="search-box">
          <MagnifyingGlass size={19} aria-hidden="true" />
          <input
            aria-label="Search this deck"
            placeholder="Name, trait or rules…"
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape" && query) {
                e.stopPropagation();
                setQuery("");
              } else if (e.key === "Enter" && matches.length === 1) {
                e.preventDefault();
                onInspect(matches[0].code);
              }
            }}
          />
          {query && (
            <button
              className="icon-button"
              aria-label="Clear deck search"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <select
          aria-label="Filter deck card type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All card types</option>
          {[...types].sort().map((kind) => (
            <option key={kind}>{kind}</option>
          ))}
        </select>
        <span role="status">
          {matches.length} of {entries.length} entries
        </span>
      </div>
      {matches.length ? (
        <div className="deck-list">
          {[...factions].map((faction) => {
            const rows = matches.filter(
              ({ face }) => face.faction_code === faction,
            );
            if (!rows.length) return null;
            const aspect = ASPECTS.find((a) => a.id === faction);
            return (
              <section key={faction}>
                <h3 style={{ borderColor: aspect?.color }}>
                  {aspect?.name || faction}
                  <span>
                    {rows.reduce((sum, row) => sum + row.quantity, 0)}
                  </span>
                </h3>
                {rows.map(({ code, face, quantity, product, kind }) => (
                  <button
                    key={code}
                    data-card-preview={code}
                    onClick={() => onInspect(code)}
                  >
                    <span className="deck-art" aria-hidden="true">
                      <img
                        src={imageFor(code)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="deck-card-source">
                      {face.name}
                      <small>
                        {isPermanent(face) ? "Permanent" : kind}
                        {product && ` · ${product}`}
                      </small>
                    </span>
                    <b>×{quantity}</b>
                  </button>
                ))}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="setup-deck-empty">
          No matching cards in this deck.
          <button className="text-button" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
