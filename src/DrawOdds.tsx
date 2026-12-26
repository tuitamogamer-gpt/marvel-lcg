import { useState } from "react";
import { card } from "./game/cards";
import { isPermanent } from "./game/hero-runtime";
import { drawOdds, mulliganOdds } from "./draw-odds";
import "./draw-odds.css";

function pct(n: number) {
  if (n > 1e-12 && n < 0.0005) return "<0.1%";
  if (n < 1 - 1e-12 && n >= 0.9995) return ">99.9%";
  return Number((100 * n).toFixed(1)) + "%";
}

export function DrawOdds({
  codes,
  initialHand = 6,
}: {
  codes: string[];
  initialHand?: number;
}) {
  const [goal, setGoal] = useState("ally");
  const [draw, setDraw] = useState(initialHand);
  const [min, setMin] = useState(1);
  const [replace, setReplace] = useState<number | null>(null);
  const deck = codes.map(card).filter((c) => c && !isPermanent(c));
  if (!deck.length) return null;
  const names = [...new Set(deck.map((c) => c.name))].sort((a, b) =>
    a.localeCompare(b),
  );
  const counts = [
    ["ally", "Any ally", deck.filter((c) => c.type_code === "ally").length],
    [
      "resource",
      "Any resource card",
      deck.filter((c) => c.type_code === "resource").length,
    ],
    [
      "multi",
      "Multiple resource icons",
      deck.filter(
        (c) =>
          (c.resource_energy || 0) +
            (c.resource_mental || 0) +
            (c.resource_physical || 0) +
            (c.resource_wild || 0) >
          1,
      ).length,
    ],
    [
      "cheap",
      "Cost 0 or 1",
      deck.filter((c) => c.cost === 0 || c.cost === 1).length,
    ],
    ...(["energy", "mental", "physical", "wild"] as const).map(
      (key) =>
        [
          key,
          key[0].toUpperCase() + key.slice(1) + " icon",
          deck.filter((c) => (c[`resource_${key}`] || 0) > 0).length,
        ] as const,
    ),
    ...names.map(
      (name) =>
        [
          "name-" + name,
          name,
          deck.filter((c) => c.name === name).length,
        ] as const,
    ),
  ] as const;
  const [selected, , hits] = counts.find(([id]) => id === goal) ?? counts[0];
  const draws = Math.min(draw, deck.length);
  const opening = drawOdds(deck.length, hits, draws, min);
  const maxReplace = Math.min(draws, deck.length - draws);
  const limit = Math.min(replace ?? maxReplace, maxReplace);
  const after = mulliganOdds(deck.length, hits, draws, min, limit);
  return (
    <details className="draw-odds">
      <summary>Draw probability</summary>
      <div className="odds-controls">
        <label>
          Look for
          <select value={selected} onChange={(e) => setGoal(e.target.value)}>
            {counts.map(([id, label, count]) => (
              <option value={id} key={id}>
                {label} ({count})
              </option>
            ))}
          </select>
        </label>
        <label>
          At least
          <select value={min} onChange={(e) => setMin(Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <output aria-live="polite" aria-label="Before mulligan">
          {pct(opening)}
        </output>
      </div>
      <label className="draw-range">
        {draws} drawn
        <input
          type="range"
          min={1}
          max={deck.length}
          value={draws}
          onChange={(e) => setDraw(Number(e.target.value))}
          aria-label="Cards drawn"
        />
        {deck.length}
      </label>
      <div className="mulligan-plan">
        <div className="odds-heading">
          <strong>After one mulligan</strong>
          <output aria-live="polite" aria-label="After one mulligan">
            {pct(after)}
          </output>
        </div>
        <div className="odds-ruler" aria-hidden="true">
          <i style={{ width: 100 * opening + "%" }} />
          <i style={{ width: 100 * (after - opening) + "%" }} />
        </div>
        <div className="odds-legend">
          <span>First draw {pct(opening)}</span>
          <span>Gain +{Number((100 * (after - opening)).toFixed(1))} pts</span>
        </div>
        {maxReplace > 0 ? (
          <label className="draw-range">
            Replace up to {limit}
            <input
              type="range"
              min={0}
              max={maxReplace}
              value={limit}
              onChange={(e) => setReplace(Number(e.target.value))}
              aria-label="Mulligan limit"
            />
            {maxReplace}
          </label>
        ) : (
          <p>No cards left to draw.</p>
        )}
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setDraw(initialHand);
            setReplace(null);
          }}
        >
          Reset to opening hand
        </button>
      </div>
      <p>
        {hits} of {deck.length} cards match. Keep all matches and replace only
        misses, without reshuffling. Same names count together. Excludes
        Permanents and special setup effects.
      </p>
    </details>
  );
}
