/**
 * Growing Strong, the modular encounter set of Silk's hero pack: Atlas,
 * Grow Invulnerable, Growing Strong (×2) and Titanic Proportions (×2).
 *
 * Rules: the printed card texts. Atlas keeps his growth counters as the
 * counters on his card. He gets +2 hit points for each, and after each
 * villain phase ends he gains one. While Grow Invulnerable is in play, the
 * players lose the game as soon as Atlas has 10 or more growth counters.
 * Growing Strong finds Atlas in the encounter deck or discard pile and
 * reveals him, or has him engage you when he is already in play; he then
 * activates against you, and the card gains surge when he could not.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { playerOrder } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
} from "./mutagen-formula.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

export const GROWING_STRONG_SET = "growing_strong";
export const ATLAS = "52035";
export const GROW_INVULNERABLE = "52036";
export const GROWING_STRONG = "52037";
export const TITANIC_PROPORTIONS = "52038";
/** Atlas's growth counters that defeat the players with Grow Invulnerable. */
export const ATLAS_LIMIT = 10;
export const GROWING_STRONG_CODES: readonly string[] = [
  ATLAS,
  GROW_INVULNERABLE,
  GROWING_STRONG,
  TITANIC_PROPORTIONS,
];

export interface GrowingStrongPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  revealHidden(s: GameState): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** A minion in play engages the player. */
  engage(s: GameState, id: string, playerId: string): void;
  indirect(
    s: GameState,
    playerId: string,
    amount: number,
    sourceId: string,
    title: string,
  ): void;
  heroName(s: GameState, playerId: string): string;
  endGame(s: GameState, won: boolean, reason: string): void;
  giveTough(s: GameState, id: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const G = (type: string, args: Record<string, unknown> = {}) =>
  E(`gs:${type}`, args);
const name = (p: Piece | string) => card(p).name;
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Atlas in play. */
export function growingStrongAtlas(s: GameState): Piece | undefined {
  return s.minions.find((m) => m.code === ATLAS);
}
/** The growth counters on Atlas in play. */
export function growingStrongGrowth(s: GameState): number {
  return growingStrongAtlas(s)?.counters || 0;
}
/** Atlas gets +2 hit points for each growth counter on him. */
export function growingStrongHealth(
  s: GameState,
  p: Pick<Piece, "id">,
): number {
  const atlas = s.minions.find((m) => m.id === p.id && m.code === ATLAS);
  return atlas && live(s, atlas) ? 2 * (atlas.counters || 0) : 0;
}
/** Atlas: Victory 1. */
export function growingStrongVictoryMinion(p: Piece): boolean {
  return p.code === ATLAS;
}
/** Atlas's Forced Response: after the villain phase ends, a growth counter. */
export function growingStrongVillainPhaseEnded(s: GameState): Effect[] {
  const atlas = growingStrongAtlas(s);
  return atlas && live(s, atlas) ? [G("grow", { id: atlas.id })] : [];
}
/** Grow Invulnerable: the players lose with 10 growth counters on Atlas. */
function checkLoss(s: GameState, ports: GrowingStrongPorts) {
  if (s.phase === "won" || s.phase === "lost") return;
  const scheme = s.sideSchemes.find(
    (q) => q.code === GROW_INVULNERABLE && live(s, q),
  );
  if (!scheme || growingStrongGrowth(s) < ATLAS_LIMIT) return;
  ports.endGame(
    s,
    false,
    `Atlas has ${plural(growingStrongGrowth(s), "growth counter")} while Grow Invulnerable is in play.`,
  );
}
/** When Revealed abilities. */
export function growingStrongReveal(s: GameState, p: Piece): Effect[] | null {
  if (!GROWING_STRONG_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  switch (p.code) {
    case GROW_INVULNERABLE:
      return [G("invulnerable", { id: p.id })];
    case GROWING_STRONG:
      return [G("growing", { playerId, actorId: playerId })];
    case TITANIC_PROPORTIONS:
      return [G("titanic", { playerId, actorId: playerId })];
  }
  return [];
}
/** Boost abilities. */
export function growingStrongBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== GROWING_STRONG && p.code !== TITANIC_PROPORTIONS) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === GROWING_STRONG) {
    // Give the activating enemy a tough status card.
    const activation = s.attack || s.scheming;
    return activation ? [G("tough", { id: activation.attacker })] : [];
  }
  // If Atlas is in play, place 1 growth counter on him.
  const atlas = growingStrongAtlas(s);
  return atlas ? [G("grow", { id: atlas.id })] : [];
}

export function resolveGrowingStrongEffect(
  s: GameState,
  e: Effect,
  ports: GrowingStrongPorts,
): boolean {
  if (!e.type.startsWith("gs:")) return false;
  switch (e.type) {
    case "gs:grow": {
      const atlas = s.minions.find((m) => m.id === e.id);
      if (!atlas) break;
      atlas.counters = (atlas.counters || 0) + 1;
      ports.log(s, `Atlas gains a growth counter (${atlas.counters}).`, "bad");
      checkLoss(s, ports);
      break;
    }
    case "gs:invulnerable": {
      const p = s.sideSchemes.find((q) => q.id === e.id);
      const n = growingStrongGrowth(s);
      if (p && n) {
        ports.queue(s, E("threat", { target: p.id, amount: n }));
        ports.log(
          s,
          `Grow Invulnerable: ${plural(n, "additional threat")}.`,
          "bad",
        );
      }
      checkLoss(s, ports);
      break;
    }
    case "gs:tough":
      if (e.id === s.villain?.id || s.minions.some((m) => m.id === e.id))
        ports.giveTough(s, String(e.id));
      break;
    case "gs:growing": {
      // Find Atlas and reveal him; in play, he engages you. He activates.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const inPlay = growingStrongAtlas(s);
      if (inPlay) {
        ports.engage(s, inPlay.id, playerId);
        ports.queue(s, G("activate", { playerId, actorId: playerId }));
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === ATLAS);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        ports.log(
          s,
          "Growing Strong: Atlas cannot be found, so it gains surge.",
        );
        ports.queue(s, E("surge", { sourceCode: GROWING_STRONG }));
        break;
      }
      ports.shuffleEncounter(s);
      ports.queue(s, G("activate", { playerId, actorId: playerId }));
      ports.reveal(s, found, playerId);
      break;
    }
    case "gs:activate": {
      const playerId = String(e.playerId);
      const atlas = growingStrongAtlas(s);
      if (!atlas || !alive(s, playerId)) {
        ports.queue(s, E("surge", { sourceCode: GROWING_STRONG }));
        break;
      }
      const request: MutagenActivation = {
        enemyId: atlas.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
        after: G("activated", { playerId, actorId: playerId }),
      };
      ports.activate(s, request);
      break;
    }
    case "gs:activated":
      // If no enemy activated this way, this card gains surge.
      if (!e.performed)
        ports.queue(s, E("surge", { sourceCode: GROWING_STRONG }));
      break;
    case "gs:titanic": {
      // The players as a group take X indirect damage; surge if X < 3.
      const x = growingStrongGrowth(s);
      if (x < 3)
        ports.queue(s, E("surge", { sourceCode: TITANIC_PROPORTIONS }));
      if (!x) break;
      const living = playerOrder(s).filter((seat) => !seat.eliminated);
      if (living.length === 1)
        ports.indirect(
          s,
          living[0].id,
          x,
          TITANIC_PROPORTIONS,
          name(TITANIC_PROPORTIONS),
        );
      else ports.queue(s, G("group", { n: x, assigned: {} }));
      break;
    }
    case "gs:group": {
      const assigned = { ...(e.assigned as Record<string, number>) };
      const left =
        Number(e.n) - Object.values(assigned).reduce((a, b) => a + b, 0);
      const living = playerOrder(s).filter((seat) => !seat.eliminated);
      if (left <= 0 || living.length <= 1) {
        for (const [playerId, n] of Object.entries(assigned))
          if (n && alive(s, playerId))
            ports.indirect(
              s,
              playerId,
              n,
              TITANIC_PROPORTIONS,
              name(TITANIC_PROPORTIONS),
            );
        if (left > 0 && living.length === 1)
          ports.indirect(
            s,
            living[0].id,
            left,
            TITANIC_PROPORTIONS,
            name(TITANIC_PROPORTIONS),
          );
        break;
      }
      ports.choose(
        s,
        name(TITANIC_PROPORTIONS),
        `Assign the group's indirect damage (${left} left).`,
        living.map((seat): Option => ({
          id: seat.id,
          label: `${ports.heroName(s, seat.id)} takes 1`,
          effects: [
            G("group", {
              n: e.n,
              assigned: {
                ...assigned,
                [seat.id]: (assigned[seat.id] || 0) + 1,
              },
            }),
          ],
        })),
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
