/**
 * Whiteout, the modular encounter set of Winter Soldier's hero pack:
 * Blizzard, Encased in Ice (×2), Slippery Conditions and Whiteout (×2).
 *
 * Rules: the printed card texts. Blizzard (Elite, Thunderbolt; villainous,
 * Victory 1), after he attacks a character, finds an Encased in Ice in the
 * encounter deck or discard pile and attaches it to that character, and
 * otherwise stuns it. Encased in Ice attaches to the revealing player's
 * identity: the attached character cannot attack enemies other than it, and
 * any player can attack it as if it were a minion; with 3 or more damage on
 * it, the damage above 3 moves to the attached character and it is
 * discarded. Slippery Conditions exhausts each ally that enters play.
 * Whiteout finds Blizzard and reveals him, or has him engage you when he is
 * in play; he activates against you, and the card gains surge when no enemy
 * activated this way. As a boost, it stuns you, or deals you 1 damage when
 * you were already stunned.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { allInPlay, seatView } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { Effect, GameState, Piece } from "./types.js";

export const WHITEOUT_SET = "whiteout";
export const BLIZZARD = "54034";
export const ENCASED_IN_ICE = "54035";
export const SLIPPERY_CONDITIONS = "54036";
export const WHITEOUT = "54037";
export const WHITEOUT_CODES: readonly string[] = [
  BLIZZARD,
  ENCASED_IN_ICE,
  SLIPPERY_CONDITIONS,
  WHITEOUT,
];
/** Encased in Ice keeps at most 3 damage. */
export const ICE_LIMIT = 3;

export interface WhiteoutPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  revealHidden(s: GameState): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** A minion in play engages the player. */
  engage(s: GameState, id: string, playerId: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
  /** Place damage on a character ("hero:<id>" or an ally) without dealing
   * it; defeat follows as usual. */
  placeDamage(s: GameState, target: string, amount: number): void;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`whiteout:${type}`, args);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const name = (p: Piece | string) => card(p).name;

/** Blizzard in play. */
export function whiteoutBlizzard(s: GameState): Piece | undefined {
  return s.minions.find((m) => m.code === BLIZZARD);
}
/** Blizzard: Victory 1. */
export function whiteoutVictoryMinion(p: Piece): boolean {
  return p.code === BLIZZARD;
}
/** An Encased in Ice attached to a character. */
export function whiteoutIce(s: GameState, id: string): Piece | undefined {
  return s.attachments.find(
    (a) => a.id === id && a.code === ENCASED_IN_ICE && !!a.attachedTo,
  );
}
/** Encased in Ice: any player can attack it as if it were a minion. */
export function whiteoutIceTargets(
  s: GameState,
): { id: string; label: string; code: string }[] {
  return s.attachments
    .filter((a) => a.code === ENCASED_IN_ICE && !!a.attachedTo && live(s, a))
    .map((a) => ({ id: a.id, label: name(a), code: a.code }));
}
/** Encased in Ice: the attached character cannot attack enemies other than
 * it. Null when the attacker is free to attack any enemy. */
export function whiteoutAttackLimit(
  s: GameState,
  attacker: string,
): string[] | null {
  const ice = s.attachments.filter(
    (a) => a.code === ENCASED_IN_ICE && a.attachedTo === attacker && live(s, a),
  );
  return ice.length ? ice.map((a) => a.id) : null;
}
/** Encased in Ice as it is revealed: it attaches to your identity. */
export function whiteoutEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== ENCASED_IN_ICE) return null;
  return s.resolving.some((q) => q.id === p.id)
    ? [
        X("ice-attach", {
          piece: p,
          target: `hero:${s.activePlayerId}`,
        }),
      ]
    : [];
}
/** When Revealed: Whiteout. */
export function whiteoutReveal(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== WHITEOUT) return null;
  if (isTextBlank(s, p)) return [];
  return [X("find", { playerId: s.activePlayerId, actorId: s.activePlayerId })];
}
/** Whiteout's boost: you are stunned, or take 1 damage when you were. */
export function whiteoutBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== WHITEOUT) return null;
  if (isTextBlank(s, p)) return [];
  return [X("boost", { playerId: s.activePlayerId, id: p.id })];
}
/** Slippery Conditions' Forced Response: after an ally enters play, exhaust
 * it. */
export function whiteoutAllyEntered(s: GameState, p: Piece): Effect[] {
  if (card(p).type_code !== "ally") return [];
  return s.sideSchemes.some((q) => q.code === SLIPPERY_CONDITIONS && live(s, q))
    ? [E("exhaust", { id: p.id })]
    : [];
}
/** Blizzard's Forced Response: after he attacks a character. */
export function whiteoutAfterAttack(
  s: GameState,
  receipt: {
    token: string;
    attackerId: string;
    targetId: string;
    performed: boolean;
    textBlank: boolean;
  },
): MutagenForcedResponse[] {
  if (!receipt.performed || receipt.textBlank) return [];
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (!p || p.code !== BLIZZARD) return [];
  return [
    {
      id: `${receipt.token}:blizzard`,
      sourceId: p.id,
      title: name(p),
      effects: [X("blizzard", { target: receipt.targetId })],
    },
  ];
}
/** Damage to Encased in Ice: with 3 or more damage on it, the damage above
 * 3 moves to the attached character and it is discarded. Returns null for
 * any other target. */
export function whiteoutIceDamaged(
  s: GameState,
  id: string,
  amount: number,
  ports: Pick<WhiteoutPorts, "log" | "discardPiece" | "placeDamage">,
): { actualDamage: number; excessDamage: number } | null {
  const ice = whiteoutIce(s, id);
  if (!ice) return null;
  if (amount <= 0) return { actualDamage: 0, excessDamage: 0 };
  ice.damage += amount;
  ports.log(s, `Encased in Ice takes ${amount} damage.`, "good");
  if (ice.damage >= ICE_LIMIT) {
    const moved = ice.damage - ICE_LIMIT;
    const host = ice.attachedTo!;
    ports.discardPiece(s, ice.id);
    ports.log(
      s,
      moved
        ? `Encased in Ice breaks: ${moved} damage moves to the attached character.`
        : "Encased in Ice breaks.",
      "good",
    );
    if (moved) ports.placeDamage(s, host, moved);
  }
  return { actualDamage: amount, excessDamage: 0 };
}

export function resolveWhiteoutEffect(
  s: GameState,
  e: Effect,
  ports: WhiteoutPorts,
): boolean {
  if (!e.type.startsWith("whiteout:")) return false;
  switch (e.type) {
    case "whiteout:ice-attach": {
      // Encased in Ice attaches to the character; both reveal passes can
      // queue this, and it attaches once.
      const p = e.piece as Piece;
      const target = String(e.target);
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      p.damage = 0;
      if (existing) existing.attachedTo = target;
      else {
        p.attachedTo = target;
        s.attachments.push(p);
      }
      ports.log(s, "Encased in Ice attaches.", "bad");
      break;
    }
    case "whiteout:find": {
      // Find Blizzard and reveal him; in play, he engages you. He activates
      // against you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const inPlay = whiteoutBlizzard(s);
      if (inPlay) {
        ports.engage(s, inPlay.id, playerId);
        ports.queue(s, X("activate", { playerId, actorId: playerId }));
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === BLIZZARD);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        ports.log(s, "Whiteout: Blizzard cannot be found, so it gains surge.");
        ports.queue(s, E("surge", { sourceCode: WHITEOUT }));
        break;
      }
      ports.shuffleEncounter(s);
      ports.queue(s, X("activate", { playerId, actorId: playerId }));
      ports.reveal(s, found, playerId);
      break;
    }
    case "whiteout:activate": {
      const playerId = String(e.playerId);
      const blizzard = whiteoutBlizzard(s);
      if (!blizzard || !alive(s, playerId)) {
        ports.queue(s, E("surge", { sourceCode: WHITEOUT }));
        break;
      }
      const request: MutagenActivation = {
        enemyId: blizzard.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
        after: X("activated", { playerId, actorId: playerId }),
      };
      ports.activate(s, request);
      break;
    }
    case "whiteout:activated":
      // If no enemy activated this way, this card gains surge.
      if (!e.performed) ports.queue(s, E("surge", { sourceCode: WHITEOUT }));
      break;
    case "whiteout:blizzard": {
      // Attach an Encased in Ice from the encounter deck or discard pile to
      // the attacked character; otherwise stun it.
      const target = String(e.target);
      const character = target.startsWith("hero:")
        ? alive(s, target.slice(5))
        : allInPlay(s).some((q) => q.id === target);
      if (!character) break;
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === ENCASED_IN_ICE);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        ports.log(
          s,
          "Blizzard finds no Encased in Ice, so the character is stunned.",
        );
        ports.queue(s, E("status", { target, status: "stunned" }));
        break;
      }
      ports.shuffleEncounter(s);
      found.damage = 0;
      found.attachedTo = target;
      s.attachments.push(found);
      ports.log(
        s,
        "Blizzard: Encased in Ice attaches to the attacked character.",
        "bad",
      );
      break;
    }
    case "whiteout:boost": {
      // You are stunned. If you were already stunned, take 1 damage.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      ports.queue(
        s,
        seatView(s, playerId).player.stunned
          ? E("damage", {
              target: "hero",
              amount: 1,
              source: e.id,
              actorId: playerId,
            })
          : E("status", {
              target: "hero",
              status: "stunned",
              actorId: playerId,
            }),
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
