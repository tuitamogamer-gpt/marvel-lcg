import { advise, type Advice } from "./game/advisor";
import { HEROES } from "./game/cards";
import { dispatch, paymentSources } from "./game/engine";
import type { GameState, Command } from "./game/types";
import { readStorage, writeStorage } from "./browser-storage";

const key = "champions.teammates.v1";
const speedKey = "champions.teammate-speed.v1";
export const teammateSpeeds = ["Relaxed", "Normal", "Fast"] as const;
export type TeammateSpeed = (typeof teammateSpeeds)[number];

export function teammateSpeed(): TeammateSpeed {
  const stored = readStorage(speedKey);
  return teammateSpeeds.find((speed) => speed === stored) ?? "Normal";
}

export function rememberTeammateSpeed(speed: TeammateSpeed) {
  writeStorage(speedKey, speed);
}

export function teammateDelay(speed: TeammateSpeed, review: boolean) {
  // Give players time to read resolved effects before continuing a review.
  const [move, read] = {
    Relaxed: [2200, 2900],
    Normal: [850, 1100],
    Fast: [300, 400],
  }[speed];
  return review ? read : move;
}

export function rememberTeammates(id: string, seats: number[]) {
  writeStorage(key, JSON.stringify({ id, seats }));
}
export function teammatesFor(id?: string): number[] {
  if (!id) return [];
  try {
    const item = JSON.parse(readStorage(key) || "null");
    return item?.id === id && Array.isArray(item.seats)
      ? [1, 2].filter((i) => item.seats.includes(i))
      : [];
  } catch {
    return [];
  }
}

export function teammateActive(game: GameState, seats: number[]) {
  const index = game.players.findIndex((p) => p.id === game.activePlayerId);
  return (
    index > 0 &&
    seats.includes(index) &&
    !game.players[index].eliminated &&
    !game.prompt?.enemyTeam &&
    !["won", "lost"].includes(game.phase)
  );
}

// Show the action, never a hand, search result, payment source or facedown
// card. Advisor titles for choices can contain private option labels.
function preview(s: GameState, { command, title }: Advice): string {
  switch (command.type) {
    case "BASIC":
      return title;
    case "FLIP":
      return s.player.form === "alter" ? "Switch to hero form" : "Change form";
    case "PLAY":
      return "Play a card";
    case "ABILITY":
      if (command.id === "identity")
        return ["Use Commander", "Use Futurist", "Use Rechannel"].includes(
          title,
        )
          ? title
          : "Use identity ability";
      if (command.action === "attack" || command.action === "thwart")
        return title;
      return "Use a card ability";
    case "PROCEED":
      return "Continue after review";
    case "MULLIGAN":
      return command.ids.length
        ? `Replace ${command.ids.length} opening card${command.ids.length === 1 ? "" : "s"}`
        : "Keep opening hand";
    case "PAY":
      return s.prompt?.cost
        ? `Pay ${s.prompt.cost} resource${s.prompt.cost === 1 ? "" : "s"}`
        : "Confirm payment";
    case "SELECT":
      return command.ids.length
        ? `Select ${command.ids.length} option${command.ids.length === 1 ? "" : "s"}`
        : "Select none";
    case "CHOOSE":
      {
        const seat = s.players.find((seat) => seat.id === command.id);
        const hero = seat && HEROES.find((h) => h.id === seat.heroId);
        if (hero) return "Choose " + hero.name;
      }
      if (command.id === "skip" || command.id === "pass")
        return "Pass on this option";
      if (command.id === "take" && s.attack) return "Take the attack";
      if (command.id === "hero" && s.attack) return "Defend with the hero";
      if (command.id === s.villain.id) return "Target the villain";
      if (s.minions.some((m) => m.id === command.id)) return "Target a minion";
      return "Choose a response";
    default:
      return "Continue";
  }
}

export interface TeammatePlan {
  command: Command;
  label: string;
}

function legalPlan(s: GameState): TeammatePlan | undefined {
  const advice = advise(s);
  const suggestion = advice?.command;
  if (suggestion?.type === "CANCEL") return;
  if (
    (suggestion?.type === "PLAY" || suggestion?.type === "ABILITY") &&
    suggestion.playerId &&
    suggestion.playerId !== s.activePlayerId
  )
    return;
  // Shared sources (e.g. Everyday Hero) can also appear outside Alliance.
  // Only their owner may authorize using them.
  if (suggestion?.type === "PAY" && s.prompt) {
    const p = s.prompt;
    const sources = paymentSources(
      s,
      p.card?.id,
      p.paymentTarget,
      p.handOnly,
      p.alliance,
    );
    if (
      sources.some(
        (source) =>
          source.playerId &&
          source.playerId !== s.activePlayerId &&
          suggestion.ids.includes(source.id),
      )
    )
      return;
  }
  if (advice) {
    if (dispatch(s, advice.command).error) return;
    return { command: advice.command, label: preview(s, advice) };
  }
  if (
    !s.prompt &&
    !s.review &&
    s.phase === "player" &&
    s.turnPlayerId === s.activePlayerId
  ) {
    const end = { type: "END_TURN" } as const;
    if (!dispatch(s, end).error)
      return { command: end, label: "End hero turn" };
  }
}

export function planTeammateMove(
  s: GameState,
  seats: number[],
): TeammatePlan | undefined {
  if (!teammateActive(s, seats)) return;
  try {
    return legalPlan(s);
  } catch {
    // An unsupported decision must leave the table available for manual play.
    return;
  }
}

export function nextTeammateMove(s: GameState, seats: number[]) {
  return planTeammateMove(s, seats)?.command;
}
