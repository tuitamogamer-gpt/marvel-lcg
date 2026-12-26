import { useState } from "react";
import { ArrowRight, Columns, MagnifyingGlass, X } from "@phosphor-icons/react";
import { card, imageFor } from "./game/cards";
import { productForCard } from "./game/catalog";
import { faceValues } from "./printed-face";
import { PrintedRules } from "./CardReader";
import "./compare-cards.css";

export function CompareTray({
  codes,
  remove,
  show,
  find,
}: {
  codes: string[];
  remove: (code: string) => void;
  show: () => void;
  find: () => void;
}) {
  const ready = codes.length === 2;
  return (
    <aside className="compare-tray" aria-label="Selected cards">
      <span className="compare-count" role="status">
        <Columns size={20} aria-hidden />
        {codes.length} / 2
      </span>
      <div>
        {codes.map((code) => (
          <button
            className="compare-remove"
            key={code}
            onClick={() => remove(code)}
            aria-label={
              "Remove " + card(code).name + " #" + code + " from comparison"
            }
          >
            <img alt="" src={imageFor(code)} />
            <span>
              {card(code).name}
              <small>#{code}</small>
            </span>
            <X size={16} aria-hidden />
          </button>
        ))}
      </div>
      <button className="compare-show" onClick={ready ? show : find}>
        {ready ? (
          <>
            Compare cards <ArrowRight size={18} />
          </>
        ) : (
          <>
            Find second card <MagnifyingGlass size={17} />
          </>
        )}
      </button>
    </aside>
  );
}

export function CompareCards({
  codes,
  inspect,
}: {
  codes: string[];
  inspect: (code: string) => void;
}) {
  const [different, setDifferent] = useState(false);
  const faces = codes.map((code) => card(code));
  const data: Record<string, string>[] = faces.map((c) => ({
    Type: c.type_code.replaceAll("_", " "),
    Faction: c.faction_code.replaceAll("_", " "),
    ...faceValues(c),
    ...(c.is_unique ? { Unique: "Yes" } : {}),
    ...(c.permanent ? { Permanent: "Yes" } : {}),
    ...(c.traits ? { Traits: c.traits } : {}),
    ...(c.deck_limit != null ? { "Deck limit": String(c.deck_limit) } : {}),
    ...(c.thwart_cost != null
      ? { "Damage taken on THW": String(c.thwart_cost) }
      : {}),
    ...(c.attack_cost != null
      ? { "Damage taken on ATK": String(c.attack_cost) }
      : {}),
    Product: productForCard(c.code)?.name ?? "Unknown",
    "Copies in product": String(c.quantity),
  }));
  const rows = [...new Set(data.flatMap((d) => Object.keys(d)))];
  const visible = rows.filter((k) => !different || data[0][k] !== data[1][k]);
  return (
    <section className="face-comparison" aria-label="Printed card comparison">
      <div className="comparison-titles">
        {faces.map((c) => (
          <button
            key={c.code}
            onClick={() => inspect(c.code)}
            aria-label={"Inspect " + c.name + " #" + c.code}
          >
            <img src={imageFor(c.code)} alt="" />
            <span>
              <small>#{c.code}</small>
              <strong>{c.name}</strong>
              {c.subname && <em>{c.subname}</em>}
              <span>
                <MagnifyingGlass size={15} />
                Inspect
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className="comparison-options">
        <h3>Printed values</h3>
        <label>
          <input
            type="checkbox"
            checked={different}
            onChange={(e) => setDifferent(e.target.checked)}
          />{" "}
          Differences only
        </label>
      </div>
      {visible.length ? (
        <table aria-label="Card values">
          <thead>
            <tr>
              <th scope="col">Attribute</th>
              {faces.map((c) => (
                <th key={c.code} scope="col">
                  {c.name} <small>#{c.code}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((k) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {data.map((d, i) => (
                  <td key={i}>{d[k] || "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p role="status">All listed values match.</p>
      )}
      <h3>Rules text</h3>
      <div className="comparison-rules">
        {faces.map((c) => (
          <article key={c.code}>
            <h4>
              {c.name} <small>#{c.code}</small>
            </h4>
            <p>
              {c.text ? (
                <PrintedRules text={c.text} />
              ) : (
                "No printed rules text on this face."
              )}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
