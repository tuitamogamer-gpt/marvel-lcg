import type { Command, GameState } from "./game/types.js";

export type RoomSeat = { code: string; token: string };
export type RoomView = {
  code: string;
  seat: number;
  revision: number;
  expires: number;
  occupied: boolean[];
  game: GameState;
};

export const roomCode = (value: string) =>
  value.toUpperCase().replace(/[\s-]/g, "");

export const validRoomCode = (value: unknown): value is string =>
  typeof value === "string" && /^[A-F0-9]{12}$/.test(value);

export const displayRoomCode = (code: string) =>
  validRoomCode(code) ? code.match(/.{4}/g)!.join("-") : "";

// Match only this route. Do not reinterpret ordinary anchors, extra
// parameters or a seat credential as an invitation.
export function inviteFromHash(hash: string) {
  const match = /^#join=([\da-f]{12}|[\da-f]{4}(?:-[\da-f]{4}){2})$/i.exec(
    hash,
  );
  return match ? roomCode(match[1]) : "";
}

export function inviteLink(base: string, code: string) {
  if (!validRoomCode(code)) return "";
  const { origin, pathname, protocol } = new URL(base);
  if (protocol !== "https:" && protocol !== "http:") return "";
  // Build from public fields only, never the address bar's query, credentials
  // or existing hash. The fragment stays out of HTTP requests.
  return `${origin}${pathname}#join=${code}`;
}

export const validSeatToken = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);

export const roomFinished = (state: GameState) =>
  (state.phase === "won" || state.phase === "lost") && !state.review;

// A teammate may offer an Action from their own seat during another hero's
// turn. Once an action opens a prompt, only its current actor can respond.
export function controlsCommand(
  game: GameState,
  seat: number,
  command: Command,
) {
  const player = game.players[seat];
  if (!player) return false;
  if (command.type === "PLAY" || command.type === "ABILITY") {
    if (command.playerId !== undefined && command.playerId !== player.id)
      return false;
    if (game.activePlayerId !== player.id)
      return (
        command.playerId === player.id &&
        game.phase === "player" &&
        !player.eliminated &&
        !game.review &&
        !game.prompt
      );
  }
  return game.activePlayerId === player.id;
}
