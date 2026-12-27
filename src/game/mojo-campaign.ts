import { card } from "./card-definitions.js";
import { LONGSHOT } from "./mojo.js";
import { rulesCode } from "./rules-code.js";
import { seatView } from "./team.js";
import type { Effect, GameState, Piece } from "./types.js";

export interface MojoCampaignSetup {
  campaign: "mojo";
  seats: { hp?: number; heal?: boolean }[];
  longshot?: number;
  rewards: { seat: number; from: number; code: string }[];
}

/** Keep physical cards in their decks until the campaign step. A card
 * drawn in the opening hand is no longer available from that deck. */
export interface MojoCampaignState {
  longshot?: { piece: Piece; actorId: string };
  rewards: MojoCampaignSetup["rewards"];
  threat: number;
}

interface SetupPorts {
  makePiece(s: GameState, code: string): Piece;
  shuffle(s: GameState, deck: Piece[]): Piece[];
  dealEncounter(s: GameState, playerId: string): void;
  log(s: GameState, text: string): void;
}

export function prepareMojoCampaign(
  s: GameState,
  setup: MojoCampaignSetup,
  ports: SetupPorts,
) {
  const state: MojoCampaignState = {
    rewards: structuredClone(setup.rewards),
    threat: 0,
  };
  const piece = ports.makePiece(s, LONGSHOT);
  if (setup.longshot === undefined) {
    s.encounter.deck.push(piece);
    ports.shuffle(s, s.encounter.deck);
  } else {
    state.longshot = { piece, actorId: s.players[setup.longshot].id };
  }
  setup.seats.forEach(({ hp, heal }, i) => {
    const seat = s.players[i];
    if (heal) {
      ports.dealEncounter(s, seat.id);
      ports.log(
        s,
        "MojoMania · Player " +
          (i + 1) +
          " takes a facedown encounter card to return at full health.",
      );
    } else if (hp !== undefined) {
      seatView(s, seat).player.hp = hp;
    }
  });
  if (state.longshot || state.rewards.length) s.mojoCampaign = state;
}

/** Reuse the normal reveal window (including surge) and the native
 * put-into-play hooks. Each entry may create its own choice or response. */
export function mojoSetupEffects(s: GameState): Effect[] {
  const state = s.mojoCampaign;
  if (!state) return [];
  return [
    ...(state.longshot ? [{ type: "reveal", ...state.longshot }] : []),
    ...state.rewards.map(({ seat, from, code }) => ({
      type: "mojoReward",
      actorId: s.players[seat].id,
      from,
      code,
    })),
    { type: "mojoRewardThreat", actorId: s.firstPlayerId },
  ];
}

export function putMojoReward(
  s: GameState,
  e: Effect,
  ports: {
    canPut(s: GameState, p: Piece): boolean;
    put(s: GameState, p: Piece): void;
    log(s: GameState, text: string): void;
  },
) {
  const state = s.mojoCampaign;
  if (!state) return;
  const deck = seatView(s, s.players[e.from]).player.deck;
  const index = deck.findIndex((p) => rulesCode(p) === rulesCode(e.code));
  if (index === -1 || !ports.canPut(s, deck[index])) {
    ports.log(
      s,
      "MojoMania · " +
        card(e.code).name +
        (index === -1
          ? " is no longer in the chosen deck."
          : " cannot enter play."),
    );
    return;
  }
  const [piece] = deck.splice(index, 1);
  ports.put(s, piece);
  state.threat += card(piece).cost!;
  ports.log(s, "MojoMania · " + card(piece).name + " enters play.");
}
