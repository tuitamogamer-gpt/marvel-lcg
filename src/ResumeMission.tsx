import { ArrowRight, Clock } from "@phosphor-icons/react";
import { HEROES, VILLAINS, imageFor } from "./game/cards";
import type { GameState } from "./game/types";
import "./resume-mission.css";

// The active seat can be making a choice on another hero's turn. Keep the
// checkpoint public even when this device is shared between players.
function checkpoint(game: GameState) {
  if (game.review) return "Action review";
  if (game.prompt) {
    return game.prompt.kind === "payment" ? "Payment" : "Decision";
  }
  if (game.phase === "mulligan") return "Opening hand";
  if (game.phase === "villain") return "Villain phase";
  return "Hero phase";
}

export function ResumeMission({
  game,
  onResume,
}: {
  game: GameState;
  onResume: () => void;
}) {
  const team = game.players.map((seat) =>
    HEROES.find((hero) => hero.id === seat.heroId)!,
  );
  const actor =
    team[game.players.findIndex((seat) => seat.id === game.activePlayerId)];
  const scenario = VILLAINS.find((v) => v.id === game.villainId)!;
  return (
    <button className="resume-banner resume-mission" onClick={onResume}>
      <span className="resume-portraits" aria-hidden="true">
        {team.map((hero) => (
          <span key={hero.id}>
            <img src={imageFor(hero.code)} alt="" />
          </span>
        ))}
      </span>
      <span className="resume-matchup">
        <small>
          Round {game.round} · {game.difficulty}
          {!!game.heroic && ` · Heroic ${game.heroic}`}
          {game.campaign && ` · Campaign mission ${game.campaign.stage + 1}`}
        </small>
        <strong>
          {team.map((h) => h.name).join(" + ")} <em>vs.</em> {scenario.name}
        </strong>
      </span>
      <span className="resume-checkpoint">
        <Clock size={18} weight="bold" aria-hidden="true" />
        <span>
          {checkpoint(game)}
          {team.length > 1 && actor && ` · ${actor.name}`}
        </span>
      </span>
      <span className="resume-cta">
        Resume mission <ArrowRight size={18} weight="bold" />
      </span>
    </button>
  );
}
