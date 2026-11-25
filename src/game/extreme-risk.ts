/**
 * Extreme Risk, the modular encounter set of Black Panther (Shuri)'s hero
 * pack: Joystick, Energy Truncheon (×2), Playing for Keeps and Extreme Risk
 * (×2).
 *
 * Rules: the printed card texts. Joystick (Elite, Thunderbolt, Villainous,
 * Victory 1): when she activates against you, you choose whether she gets 1
 * more boost card for this activation (and you draw 1 card) or a tough
 * status card. Energy Truncheon attaches to Joystick, otherwise to the
 * villain: the attached enemy's attacks gain piercing, and its Hero Action
 * has that enemy attack you, after which the Truncheon is discarded and you
 * draw 1 card. Playing for Keeps gives each identity +1 hand size and each
 * enemy activation 1 more boost card. Extreme Risk finds Joystick and
 * reveals her, or has her engage you when she is already in play; she
 * activates against you, and the card gains surge when no enemy activated
 * this way. As a boost, you may give the activating enemy an additional
 * boost card to draw 1 card.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
} from "./mutagen-formula.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

export const EXTREME_RISK_SET = "extreme_risk";
export const JOYSTICK = "51039";
export const ENERGY_TRUNCHEON = "51040";
export const PLAYING_FOR_KEEPS = "51041";
export const EXTREME_RISK = "51042";
export const EXTREME_RISK_CODES: readonly string[] = [
  JOYSTICK,
  ENERGY_TRUNCHEON,
  PLAYING_FOR_KEEPS,
  EXTREME_RISK,
];

export interface ExtremeRiskPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  revealHidden(s: GameState): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** A minion in play engages the player. */
  engage(s: GameState, id: string, playerId: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
  giveTough(s: GameState, id: string): void;
  /** Where an attachment that would attach to this enemy attaches (Fixer
   * takes Tech attachments from the villain). */
  redirect?(s: GameState, p: Piece, target: string): string;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const X = (type: string, args: Record<string, unknown> = {}) =>
  E(`er:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);

/** Joystick in play. */
export function extremeRiskJoystick(s: GameState): Piece | undefined {
  return s.minions.find((m) => m.code === JOYSTICK);
}
/** Joystick: Victory 1. */
export function extremeRiskVictoryMinion(p: Piece): boolean {
  return p.code === JOYSTICK;
}
/** Playing for Keeps: each identity gets +1 hand size. */
export function extremeRiskHandSize(s: GameState): number {
  return s.sideSchemes.filter((q) => q.code === PLAYING_FOR_KEEPS && live(s, q))
    .length;
}
/** Playing for Keeps: each enemy activation gets 1 more boost card; Joystick's
 * choice adds 1 more to her attack. */
export function extremeRiskAdditionalBoosts(
  s: GameState,
  enemyId: string,
  attackId?: string,
): number {
  let n = extremeRiskHandSize(s);
  if (attackId) {
    const key = `erExtraBoost:${attackId}`;
    n += Number(s.flags[key] || 0);
    delete s.flags[key];
  }
  return enemyId ? n : 0;
}
/** Energy Truncheon: the attached enemy's attacks gain piercing. */
export function extremeRiskPiercing(s: GameState, p: Piece): boolean {
  return s.attachments.some(
    (a) => a.code === ENERGY_TRUNCHEON && a.attachedTo === p.id && live(s, a),
  );
}
/** Energy Truncheon: attach to Joystick, otherwise to the villain. */
export function extremeRiskAttachTarget(
  s: GameState,
  p: Piece,
): string | undefined {
  if (p.code !== ENERGY_TRUNCHEON) return undefined;
  return extremeRiskJoystick(s)?.id || s.villain?.id;
}
/** Energy Truncheon as it is revealed: it attaches. */
export function extremeRiskEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== ENERGY_TRUNCHEON) return null;
  return s.resolving.some((q) => q.id === p.id)
    ? [X("attach", { piece: p })]
    : [];
}
/** Joystick's Forced Interrupt as she activates against you. */
export function extremeRiskActivationInitiated(
  s: GameState,
  enemyId: string,
  playerId: string,
  kind: "attack" | "scheme",
): Effect[] {
  const p = s.minions.find((m) => m.id === enemyId);
  if (!p || p.code !== JOYSTICK || !live(s, p) || !alive(s, playerId))
    return [];
  return [
    X("joystick", {
      id: p.id,
      kind,
      attackId: kind === "attack" ? s.attack?.id : undefined,
      playerId,
      actorId: playerId,
    }),
  ];
}
/** When Revealed abilities. */
export function extremeRiskReveal(s: GameState, p: Piece): Effect[] | null {
  if (!EXTREME_RISK_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === EXTREME_RISK)
    return [
      X("find", { playerId: s.activePlayerId, actorId: s.activePlayerId }),
    ];
  return [];
}
/** Boost abilities. */
export function extremeRiskBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== EXTREME_RISK) return null;
  if (isTextBlank(s, p)) return [];
  const activation = s.attack || s.scheming;
  if (!activation) return [];
  return [
    E("optional", {
      title: "Extreme Risk",
      text: "Give the activating enemy an additional boost card to draw 1 card?",
      effects: [X("boost", { id: activation.attacker })],
      actorId: s.activePlayerId,
      image: p.code,
    }),
  ];
}
/** Energy Truncheon's Hero Action. */
export function extremeRiskAbilityOptions(s: GameState, id: string): Option[] {
  const a = s.attachments.find((q) => q.id === id);
  if (
    !a ||
    a.code !== ENERGY_TRUNCHEON ||
    !live(s, a) ||
    s.player.form !== "hero" ||
    !a.attachedTo
  )
    return [];
  const enemy =
    a.attachedTo === s.villain?.id ||
    s.minions.some((m) => m.id === a.attachedTo);
  if (!enemy) return [];
  return [
    O(
      "er-truncheon",
      "Energy Truncheon · the attached enemy attacks you: discard it and draw 1 card",
      [X("truncheon", { id: a.id, playerId: s.activePlayerId })],
      a.code,
    ),
  ];
}

export function resolveExtremeRiskEffect(
  s: GameState,
  e: Effect,
  ports: ExtremeRiskPorts,
): boolean {
  if (!e.type.startsWith("er:")) return false;
  switch (e.type) {
    case "er:attach": {
      // Attach to Joystick, otherwise to the villain. Both reveal passes can
      // queue this; the attachment attaches once.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const joystick = extremeRiskJoystick(s);
      const printed = joystick?.id || s.villain?.id;
      if (!printed) break;
      const target = ports.redirect ? ports.redirect(s, p, printed) : printed;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      const host = s.minions.find((m) => m.id === target);
      ports.log(
        s,
        `Energy Truncheon attaches to ${host ? card(host).name : card(s.villain).name}.`,
        "bad",
      );
      break;
    }
    case "er:joystick": {
      const p = s.minions.find((m) => m.id === e.id);
      if (!p) break;
      ports.choose(
        s,
        "Joystick",
        "Joystick activates against you. Choose one.",
        [
          O(
            "er-joystick-boost",
            "Give her 1 additional boost card for this activation and draw 1 card",
            [X("joystick-boost", { ...e, type: undefined })],
            p.code,
          ),
          O(
            "er-joystick-tough",
            "Give her a tough status card",
            [X("tough", { id: p.id })],
            p.code,
          ),
        ],
      );
      break;
    }
    case "er:joystick-boost": {
      if (e.kind === "attack") {
        const key = `erExtraBoost:${e.attackId}`;
        s.flags[key] = Number(s.flags[key] || 0) + 1;
      } else if (s.scheming?.attacker === e.id)
        ports.giveBoost(s, String(e.id), "current");
      ports.queue(s, E("draw", { amount: 1 }));
      break;
    }
    case "er:tough":
      if (s.minions.some((m) => m.id === e.id) || e.id === s.villain?.id)
        ports.giveTough(s, String(e.id));
      break;
    case "er:boost":
      if (
        (s.attack?.attacker === e.id || s.scheming?.attacker === e.id) &&
        (s.encounter.deck.length || s.encounter.discard.length)
      ) {
        ports.giveBoost(s, String(e.id), "current");
        ports.queue(s, E("draw", { amount: 1 }));
      }
      break;
    case "er:find": {
      // Find Joystick and reveal her; in play, she engages you. She
      // activates against you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const inPlay = extremeRiskJoystick(s);
      if (inPlay) {
        ports.engage(s, inPlay.id, playerId);
        ports.queue(s, X("activate", { playerId, actorId: playerId }));
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === JOYSTICK);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        ports.log(
          s,
          "Extreme Risk: Joystick cannot be found, so it gains surge.",
        );
        ports.queue(s, E("surge", { sourceCode: EXTREME_RISK }));
        break;
      }
      ports.shuffleEncounter(s);
      ports.queue(s, X("activate", { playerId, actorId: playerId }));
      ports.reveal(s, found, playerId);
      break;
    }
    case "er:activate": {
      const playerId = String(e.playerId);
      const joystick = extremeRiskJoystick(s);
      if (!joystick || !alive(s, playerId)) {
        ports.queue(s, E("surge", { sourceCode: EXTREME_RISK }));
        break;
      }
      const request: MutagenActivation = {
        enemyId: joystick.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
        after: X("activated", { playerId, actorId: playerId }),
      };
      ports.activate(s, request);
      break;
    }
    case "er:activated":
      // If no enemy activated this way, this card gains surge.
      if (!e.performed)
        ports.queue(s, E("surge", { sourceCode: EXTREME_RISK }));
      break;
    case "er:truncheon": {
      const a = s.attachments.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!a?.attachedTo || !alive(s, playerId)) break;
      const enemy =
        a.attachedTo === s.villain?.id
          ? s.villain
          : s.minions.find((m) => m.id === a.attachedTo);
      if (!enemy) break;
      ports.log(s, `Energy Truncheon: ${card(enemy).name} attacks you.`);
      ports.activate(s, {
        enemyId: a.attachedTo,
        playerId,
        kind: "attack",
        modifier: 0,
        after: X("truncheon-after", { id: a.id, playerId, actorId: playerId }),
      });
      break;
    }
    case "er:truncheon-after": {
      const a = s.attachments.find((q) => q.id === e.id);
      if (a) ports.discardPiece(s, a.id);
      ports.queue(s, E("draw", { amount: 1 }));
      break;
    }
    default:
      return false;
  }
  return true;
}
