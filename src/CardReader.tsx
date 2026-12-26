import { useEffect, useRef, type ReactNode } from "react";
import { ArrowRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { card, plain } from "./game/cards";
import type { Card, Piece } from "./game/types";
import "./card-reader.css";

/** These are the face values, deliberately separate from current table HP. */
export function PrintedStats({ face }: { face: Card }) {
  if (
    !["hero", "alter_ego", "villain", "minion", "ally"].includes(face.type_code)
  )
    return null;
  const entries = [
    ["Stage", face.stage],
    ["Scheme", face.scheme, face.scheme_star],
    ["Thwart", face.thwart, face.thwart_star],
    ["Attack", face.attack, face.attack_star],
    ["Defense", face.defense],
    ["Recover", face.recover],
    ["Hand", face.hand_size],
    [
      face.health_per_hero
        ? "HP / player"
        : face.health_per_group
          ? "HP / group"
          : "HP",
      face.health,
    ],
  ].filter(([, value]) => value != null);
  if (!entries.length) return null;
  return (
    <dl className="reader-stats" aria-label="Printed values">
      {entries.map(([label, value, star]) => (
        <div key={String(label)}>
          <dt>{label}</dt>
          <dd>
            {value}
            {star ? "*" : ""}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Preserve printed timing labels and reminder text without rendering HTML. */
export function PrintedRules({ text }: { text: string }) {
  return text.split(/(<b>.*?<\/b>|<i>.*?<\/i>)/gs).map((part, i) => {
    if (part.startsWith("<b>")) return <strong key={i}>{plain(part)}</strong>;
    if (part.startsWith("<i>")) return <em key={i}>{plain(part)}</em>;
    return plain(part);
  });
}

export function CardReader({
  hand,
  current,
  onBrowse,
  onPlay,
  cost,
  reason,
  children,
}: {
  hand: Piece[];
  current?: Piece;
  onBrowse: (piece: Piece) => void;
  onPlay?: () => void;
  cost?: number;
  reason?: string | null;
  children: ReactNode;
}) {
  const controls = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const index = hand.findIndex((p) => p.id === current?.id);
  const browsing = index >= 0 && hand.length > 1;

  function step(delta: number) {
    if (!browsing) return;
    // Links and keyword summaries can disappear on the next card. Keep
    // keyboard focus inside the dialog and away from a different Play action.
    const nav = controls.current;
    if (nav && !nav.contains(document.activeElement)) {
      nav.querySelectorAll("button")[delta > 0 ? 1 : 0].focus({
        preventScroll: true,
      });
    }
    onBrowse(hand[(index + delta + hand.length) % hand.length]);
  }

  useEffect(() => {
    // Include the dialog's Close button, which receives focus on opening.
    const dialog = controls.current?.closest<HTMLElement>('[role="dialog"]');
    if (!dialog) return;
    const key = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        (e.key !== "ArrowRight" && e.key !== "ArrowLeft")
      )
        return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    dialog.addEventListener("keydown", key);
    return () => dialog.removeEventListener("keydown", key);
  });

  return (
    <>
      <div
        className="inspect-content"
        key={current?.id}
        tabIndex={0}
        role="region"
        aria-label="Card art and rules"
        onTouchStart={(e) => {
          const point = e.touches[0];
          start.current =
            browsing &&
            e.touches.length === 1 &&
            !(e.target as Element).closest("button, a, summary")
              ? { x: point.clientX, y: point.clientY }
              : null;
        }}
        onTouchCancel={() => (start.current = null)}
        onTouchEnd={(e) => {
          const origin = start.current;
          start.current = null;
          if (!origin || e.touches.length) return;
          const dx = e.changedTouches[0].clientX - origin.x;
          const dy = e.changedTouches[0].clientY - origin.y;
          if (Math.abs(dx) > Math.max(48, 2 * Math.abs(dy))) {
            step(dx < 0 ? 1 : -1);
          }
        }}
      >
        {children}
      </div>
      {onPlay && (
        <div className="reader-footer">
          {browsing && (
            <div
              className="reader-controls"
              role="group"
              aria-label="Browse hand"
              ref={controls}
            >
              <button
                aria-label="Previous card in hand"
                aria-keyshortcuts="ArrowLeft"
                title="Previous card (←)"
                onClick={() => step(-1)}
              >
                <CaretLeft weight="bold" size={20} />
              </button>
              <span aria-live="polite" aria-atomic="true">
                <span className="sr-only">{card(hand[index]).name}, card </span>
                <b>{index + 1}</b> / {hand.length}
              </span>
              <button
                aria-label="Next card in hand"
                aria-keyshortcuts="ArrowRight"
                title="Next card (→)"
                onClick={() => step(1)}
              >
                <CaretRight weight="bold" size={20} />
              </button>
            </div>
          )}
          <p id="reader-hint">
            {reason ||
              (cost === 0
                ? "No resource cost"
                : `Pay ${cost} ${cost === 1 ? "resource" : "resources"}`)}
          </p>
          <button
            className="primary-button"
            disabled={!!reason}
            aria-describedby="reader-hint"
            onClick={onPlay}
          >
            Play card <ArrowRight size={18} />
          </button>
        </div>
      )}
    </>
  );
}
