/**
 * All Versus All, the modular encounter set of Hercules's hero pack: All
 * Versus All, Hecate, Kyknos, Bewitched Officer and Roving Mobs.
 *
 * Rules: the printed card texts. All Versus All (hinder 2 per player) gets 2
 * threat after a character is defeated, an identity, a villain, an ally or a
 * minion (Rules Reference, Defeat), and its When Defeated ability sets it
 * aside. Hecate (When Revealed and When Defeated) and Roving Mobs (When
 * Defeated) find All Versus All and reveal it; "find" searches the encounter
 * deck and discard pile and the set-aside cards (Rules Reference), and an All
 * Versus All already in play stays as it is. After Hecate activates, 2 threat
 * go on All Versus All; after Kyknos activates, 2 threat go on it, or 1 on the
 * main scheme when it is not in play. Bewitched Officer's attacks gain
 * piercing and ranged. Kyknos and Roving Mobs have Victory 0.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { playerOrder, seatView } from "./team.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { Effect, GameState, Piece } from "./types.js";

export const ALL_VERSUS_ALL_SET = "all_versus_all";
export const ALL_VERSUS_ALL = "59041";
export const HECATE = "59042";
export const KYKNOS = "59043";
export const BEWITCHED_OFFICER = "59044";
export const ROVING_MOBS = "59045";
export const ALL_VERSUS_ALL_CODES: readonly string[] = [
  ALL_VERSUS_ALL,
  HECATE,
  KYKNOS,
  BEWITCHED_OFFICER,
  ROVING_MOBS,
];
/** Roving Mobs: Victory 0. */
export const ALL_VERSUS_ALL_VICTORY_SCHEMES: readonly string[] = [ROVING_MOBS];
/** All Versus All gets 2 threat after a character is defeated, and from
 * Hecate and Kyknos. */
export const AVA_THREAT = 2;

export interface AllVersusAllPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  revealHidden(s: GameState): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Discard this encounter card in play, then set it aside. */
  setAsideEncounter(s: GameState, p: Piece): void;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`ava:${type}`, args);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const name = (p: Piece | string) => card(p).name;

/** The All Versus All side scheme in play. */
export function avaScheme(s: GameState): Piece | undefined {
  return s.sideSchemes.find((q) => q.code === ALL_VERSUS_ALL);
}
/** Kyknos: Victory 0. */
export function avaVictoryMinion(p: Piece): boolean {
  return p.code === KYKNOS;
}
/** Bewitched Officer's attacks gain piercing and ranged. */
export function avaOfficerKeyword(
  s: GameState,
  p: Piece,
  keyword: string,
): boolean {
  return (
    p.code === BEWITCHED_OFFICER &&
    (keyword === "Piercing" || keyword === "Ranged") &&
    live(s, p)
  );
}
/** All Versus All (Forced Response): after a character is defeated, place 2
 * threat on it. */
export function avaCharacterDefeated(s: GameState): Effect[] {
  const scheme = avaScheme(s);
  return scheme && live(s, scheme)
    ? [E("threat", { target: scheme.id, amount: AVA_THREAT })]
    : [];
}
/** When Revealed: Hecate finds All Versus All and reveals it. */
export function avaReveal(s: GameState, p: Piece): Effect[] | null {
  if (!ALL_VERSUS_ALL_CODES.includes(p.code)) return null;
  if (p.code !== HECATE || isTextBlank(s, p)) return [];
  return [X("find", { playerId: s.activePlayerId, actorId: s.activePlayerId })];
}
/** When Defeated: Hecate finds All Versus All and reveals it. */
export function avaMinionDefeated(s: GameState, m: Piece): Effect[] {
  if (m.code !== HECATE || isTextBlank(s, m)) return [];
  return [X("find", { playerId: s.activePlayerId, actorId: s.activePlayerId })];
}
/** When Defeated: Roving Mobs finds All Versus All and reveals it. */
export function avaSchemeDefeated(s: GameState, p: Piece): Effect[] {
  if (p.code !== ROVING_MOBS || isTextBlank(s, p)) return [];
  return [X("find", { playerId: s.activePlayerId, actorId: s.activePlayerId })];
}
/** All Versus All (When Defeated): set it aside instead of discarding it.
 * Returns true when it did. */
export function avaSetsAside(
  s: GameState,
  p: Piece,
  ports: Pick<AllVersusAllPorts, "setAsideEncounter" | "log">,
): boolean {
  if (p.code !== ALL_VERSUS_ALL || isTextBlank(s, p)) return false;
  ports.setAsideEncounter(s, p);
  ports.log(s, "All Versus All is set aside.");
  return true;
}
/** Hecate and Kyknos: after they activate. */
export function avaActivated(s: GameState, enemyId: string): Effect[] {
  const p = s.minions.find((m) => m.id === enemyId);
  if (!p || !live(s, p) || (p.code !== HECATE && p.code !== KYKNOS)) return [];
  return [X("activated", { code: p.code })];
}
/** Hecate and Kyknos after their attacks (Forced Responses). */
export function avaAfterAttack(
  s: GameState,
  receipt: { token: string; attackerId: string; performed: boolean },
): MutagenForcedResponse[] {
  if (!receipt.performed) return [];
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (!p || !live(s, p) || (p.code !== HECATE && p.code !== KYKNOS)) return [];
  return [
    {
      id: `${receipt.token}:ava`,
      sourceId: p.id,
      title: name(p),
      effects: [X("activated", { code: p.code })],
    },
  ];
}

export function resolveAllVersusAllEffect(
  s: GameState,
  e: Effect,
  ports: AllVersusAllPorts,
): boolean {
  if (!e.type.startsWith("ava:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "ava:find": {
      // Find the All Versus All side scheme and reveal it.
      if (avaScheme(s)) {
        ports.log(s, "All Versus All is already in play.");
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      let fromDeck = false;
      for (const seat of playerOrder(s)) {
        const zone = seatView(s, seat).player.setAside || [];
        const i = zone.findIndex((q) => q.code === ALL_VERSUS_ALL);
        if (i >= 0) {
          [found] = zone.splice(i, 1);
          break;
        }
      }
      if (!found) {
        found = s.encounter.deck.find((q) => q.code === ALL_VERSUS_ALL);
        fromDeck = !!found;
      }
      found ||= s.encounter.discard.find((q) => q.code === ALL_VERSUS_ALL);
      if (!found || !alive(s, playerId)) {
        ports.log(s, "All Versus All cannot be found.");
        break;
      }
      ports.log(s, "All Versus All is found and revealed.", "bad");
      ports.reveal(s, found, playerId);
      if (fromDeck) ports.shuffleEncounter(s);
      break;
    }
    case "ava:activated": {
      // Hecate: 2 threat on All Versus All. Kyknos: 2 threat on it, or 1 on
      // the main scheme when it is not in play.
      const scheme = avaScheme(s);
      if (scheme)
        ports.queue(s, E("threat", { target: scheme.id, amount: AVA_THREAT }));
      else if (e.code === KYKNOS)
        ports.queue(s, E("threat", { target: "main", amount: 1 }));
      break;
    }
    default:
      return false;
  }
  return true;
}
