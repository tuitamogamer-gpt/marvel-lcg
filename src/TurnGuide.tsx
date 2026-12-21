import {
  ArrowsClockwise,
  Eye,
  Heart,
  Target,
  Warning,
} from "@phosphor-icons/react";
import { card, heroStats, imageFor, maxHP } from "./game/cards";
import { canChangeIdentityForm } from "./game/engine";
import type { Command, GameState, Piece } from "./game/types";
import { turnGuide } from "./turn-guide";
import "./turn-guide.css";

export function TurnGuide({
  game: s,
  act,
  inspect,
}: {
  game: GameState;
  act: (command: Command) => void;
  inspect: (piece: Piece) => void;
}) {
  const guide = turnGuide(s);
  const { player } = s;
  const hero = player.form === "hero";
  const stats = heroStats(s);
  const formLocked = player.flipped || !canChangeIdentityForm(s);
  const atRisk = !guide.skipped && hero && guide.attack >= player.hp;
  const form = ["ant", "wsp", "angel"].includes(s.heroId)
    ? "Change form"
    : hero
      ? "Go to alter-ego"
      : "Suit up";

  return (
    <div className="turn-guide">
      <div className="guide-vitals">
        <div>
          <strong>
            <Heart weight="fill" /> {player.hp}/{maxHP(s)} HP
          </strong>
          <span>
            {hero ? "Hero" : "Alter-ego"} ·{" "}
            {player.exhausted ? "Exhausted" : "Ready"}
          </span>
          <span>
            {guide.readyAllies} ready{" "}
            {guide.readyAllies === 1 ? "ally" : "allies"}
          </span>
        </div>
        <div>
          <strong>
            <Target weight="bold" /> {s.scheme.threat}
            {guide.threshold !== null && `/${guide.threshold}`} threat
          </strong>
          <span>{card(s.scheme.code).name}</span>
          <span>
            {guide.skipped
              ? "Villain phase skipped"
              : `+${guide.step} at villain phase start`}
          </span>
        </div>
      </div>
      {!guide.skipped && guide.room !== null && guide.room <= 0 && (
        <p className="guide-alert">
          <Warning weight="fill" /> Threat would reach the limit before enemies
          act.
          {guide.threshold !== null && guide.step < guide.threshold
            ? ` Remove at least ${1 - guide.room} threat to stay below it.`
            : " Look for ways to slow acceleration or prevent threat."}
        </p>
      )}
      {!guide.skipped &&
        (!hero || !formLocked) &&
        guide.room !== null &&
        guide.room > 0 &&
        guide.scheme >= guide.room && (
          <p className="guide-alert">
            <Warning weight="fill" /> After step one, {guide.room} more threat
            would reach the limit. If you end in alter-ego form, enemy SCH could
            reach it even before boosts.
          </p>
        )}
      {atRisk && (
        <p className="guide-alert">
          <Warning weight="fill" /> Enemy ATK matches or exceeds your HP. Plan a
          defense or reduce their attack.
        </p>
      )}
      {!guide.skipped && guide.pressure.length > 0 && (
        <div>
          <table className="guide-pressure">
            <thead>
              <tr>
                <th scope="col">Facing you</th>
                <th scope="col" className={hero ? "current" : ""}>
                  Hero · {guide.attack} ATK
                </th>
                <th scope="col" className={!hero ? "current" : ""}>
                  Alter-ego · {guide.scheme} SCH
                </th>
              </tr>
            </thead>
            <tbody>
              {guide.pressure.map((enemy, i) => (
                <tr key={i}>
                  <th scope="row">{enemy.name}</th>
                  <td>{enemy.attack ?? "Stunned"}</td>
                  <td>{enemy.scheme ?? "Confused"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Enemies normally attack heroes and scheme against alter-egos. These
            are current values before boosts, defenses, other players’ turns and
            card effects.
          </p>
        </div>
      )}
      <section>
        <h3>Choose an action</h3>
        <div className="guide-powers">
          {guide.powers.map(({ action, reason, detail }) => (
            <button
              key={action}
              disabled={!!reason}
              onClick={() => act({ type: "BASIC", action })}
            >
              <b>
                {action} · {stats[action]}
              </b>
              <span>{reason || detail}</span>
            </button>
          ))}
          <button disabled={formLocked} onClick={() => act({ type: "FLIP" })}>
            <b>
              <ArrowsClockwise weight="bold" /> {form}
            </b>
            <span>
              {player.flipped
                ? "Used this turn."
                : formLocked
                  ? "Form change blocked."
                  : "Once per turn."}
            </span>
          </button>
        </div>
      </section>
      <section>
        <h3>
          Ready to play · {guide.plays.length} of {player.hand.length}
        </h3>
        <p>
          {guide.refill > 0
            ? `Keep this hand and draw ${guide.refill} at refill.`
            : guide.refill < 0
              ? `You’re ${-guide.refill} over hand size. Play or discard cards before refill.`
              : "Full hand. Spend or discard cards to draw replacements."}
        </p>
        {guide.plays.length > 0 && (
          <div className="guide-hand">
            {guide.plays.map(({ piece, cost }) => (
              <button
                key={piece.id}
                onClick={() => inspect(piece)}
                aria-label={`Inspect ${card(piece).name}, cost ${cost}`}
              >
                <img src={imageFor(piece.code)} alt="" />
                <span>
                  <b>{card(piece).name}</b>Cost {cost}
                </span>
                <Eye size={18} />
              </button>
            ))}
          </div>
        )}
        {guide.unavailable.length > 0 && (
          <details className="guide-unavailable">
            <summary>
              Why cards are unavailable ({guide.unavailable.length})
            </summary>
            {guide.unavailable.map(({ piece, reason }) => (
              <p key={piece.id}>
                <strong>{card(piece).name}</strong> · {reason}
              </p>
            ))}
          </details>
        )}
      </section>
    </div>
  );
}
