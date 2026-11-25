/**
 * Techno, the modular encounter set of Falcon's hero pack: Fixer, Jet Pack,
 * Tech-Pac, Technological Innovation and Techno (×2).
 *
 * Rules: the printed card texts. Fixer (Elite, Thunderbolt, Villainous,
 * Victory 1) takes each non-scenario-specific Tech attachment that would be
 * attached to the villain. Jet Pack and Tech-Pac attach to Fixer, otherwise
 * to the villain. Jet Pack gives the attached enemy the Aerial trait and is
 * discarded as that enemy would take 3 or more damage, which it prevents.
 * Tech-Pac gives the attached enemy +1 ATK for each other Tech attachment it
 * has, and its Hero Action exhausts characters with a combined THW greater
 * than that enemy's SCH to discard it. Technological Innovation finds a Tech
 * attachment and reveals it, then gets 1 more threat for each Tech card in
 * play. Techno finds Fixer and reveals him, or has him engage you when he is
 * in play; he activates against you, and the card gains surge when no enemy
 * activated this way. As a boost, Techno gives an attack piercing.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { allInPlay, seatView } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
} from "./mutagen-formula.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

export const TECHNO_SET = "techno";
export const FIXER = "53038";
export const JET_PACK = "53039";
export const TECH_PAC = "53040";
export const TECHNOLOGICAL_INNOVATION = "53041";
export const TECHNO = "53042";
export const TECHNO_CODES: readonly string[] = [
  FIXER,
  JET_PACK,
  TECH_PAC,
  TECHNOLOGICAL_INNOVATION,
  TECHNO,
];
/** Jet Pack: damage of 3 or more is prevented. */
export const JET_PACK_LIMIT = 3;

export interface TechnoPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  revealHidden(s: GameState): void;
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** A minion in play engages the player. */
  engage(s: GameState, id: string, playerId: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
  heroName(s: GameState, playerId: string): string;
  /** A character's current THW ("hero:<id>" or an ally's ID). */
  thwart(s: GameState, id: string): number;
  /** An enemy's current SCH. */
  scheme(s: GameState, id: string): number;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const T = (type: string, args: Record<string, unknown> = {}) =>
  E(`techno:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
const tech = (p: Piece | string) => traitsOf(p).includes("Tech");

/** Fixer in play. */
export function technoFixer(s: GameState): Piece | undefined {
  return s.minions.find((m) => m.code === FIXER);
}
/** Fixer: Victory 1. */
export function technoVictoryMinion(p: Piece): boolean {
  return p.code === FIXER;
}
/** A Tech attachment. */
function techAttachment(p: Piece): boolean {
  return card(p).type_code === "attachment" && tech(p);
}
/** Fixer's Forced Interrupt: a non-scenario-specific Tech attachment that
 * would be attached to the villain is attached to Fixer instead. */
export function technoAttachTarget(
  s: GameState,
  p: Piece,
  target: string,
  scenarioSets: string[],
): string {
  if (!s.villain || target !== s.villain.id || !techAttachment(p))
    return target;
  if (scenarioSets.includes(card(p).set_code || "")) return target;
  const fixer = technoFixer(s);
  return fixer && live(s, fixer) ? fixer.id : target;
}
/** The live attachments with this code attached to a character. */
function attached(s: GameState, target: string, code: string): Piece[] {
  return s.attachments.filter(
    (a) => a.code === code && a.attachedTo === target && live(s, a),
  );
}
/** Jet Pack: the attached enemy gains the Aerial trait. */
export function technoHasTrait(
  s: GameState,
  target: string,
  trait: string,
): boolean {
  return trait === "Aerial" && attached(s, target, JET_PACK).length > 0;
}
/** Jet Pack's Forced Interrupt: 3 or more damage to the attached character
 * is prevented and Jet Pack is discarded. */
export function technoDamage(
  s: GameState,
  target: string,
  amount: number,
  discard: (id: string) => void,
  log: (text: string) => void,
): number {
  if (amount < JET_PACK_LIMIT) return amount;
  const pack = attached(s, target, JET_PACK)[0];
  if (!pack) return amount;
  discard(pack.id);
  log(`Jet Pack prevents all ${amount} damage and is discarded.`);
  return 0;
}
/** Tech-Pac: the attached enemy gets +1 ATK for each other Tech attachment
 * it has. */
export function technoEnemyAttack(s: GameState, p: Piece): number {
  if (!attached(s, p.id, TECH_PAC).length) return 0;
  return s.attachments.filter(
    (a) => a.attachedTo === p.id && a.code !== TECH_PAC && techAttachment(a),
  ).length;
}
/** Jet Pack and Tech-Pac as they are revealed: they attach. */
export function technoEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== JET_PACK && p.code !== TECH_PAC) return null;
  return s.resolving.some((q) => q.id === p.id)
    ? [T("attach", { piece: p })]
    : [];
}
/** When Revealed abilities. */
export function technoReveal(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== TECHNO && p.code !== TECHNOLOGICAL_INNOVATION) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === TECHNO)
    return [
      T("find", { playerId: s.activePlayerId, actorId: s.activePlayerId }),
    ];
  return [
    T("innovation", {
      id: p.id,
      playerId: s.activePlayerId,
      actorId: s.activePlayerId,
    }),
  ];
}
/** Techno's boost: an attack gains piercing. */
export function technoBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== TECHNO) return null;
  if (isTextBlank(s, p) || !s.attack) return [];
  return [E("attackKeyword", { keyword: "piercing" })];
}
/** The ready characters the active player controls, with their THW. */
function readyCharacters(
  s: GameState,
  ports: TechnoPorts,
): { id: string; label: string; thw: number; code: string }[] {
  const playerId = s.activePlayerId;
  const view = seatView(s, playerId);
  const out: { id: string; label: string; thw: number; code: string }[] = [];
  if (!view.player.exhausted)
    out.push({
      id: `hero:${playerId}`,
      label: ports.heroName(s, playerId),
      thw: ports.thwart(s, `hero:${playerId}`),
      code: "",
    });
  for (const q of view.player.inPlay)
    if (card(q).type_code === "ally" && !q.exhausted)
      out.push({
        id: q.id,
        label: name(q),
        thw: ports.thwart(s, q.id),
        code: q.code,
      });
  return out;
}
/** Tech-Pac's Hero Action. */
export function technoAbilityOptions(
  s: GameState,
  id: string,
  ports: TechnoPorts,
): Option[] {
  const a = s.attachments.find((q) => q.id === id);
  if (!a || a.code !== TECH_PAC || !live(s, a) || s.player.form !== "hero")
    return [];
  const enemy = a.attachedTo;
  if (
    !enemy ||
    !(enemy === s.villain?.id || s.minions.some((m) => m.id === enemy))
  )
    return [];
  const need = ports.scheme(s, enemy);
  const total = readyCharacters(s, ports).reduce((n, c) => n + c.thw, 0);
  if (total <= need) return [];
  return [
    O(
      "techno-pac",
      `Tech-Pac · exhaust characters with a combined THW greater than ${need}: discard it`,
      [T("pac", { id: a.id, chosen: [] })],
      a.code,
    ),
  ];
}
/** The Tech cards in play. */
function techInPlay(s: GameState): number {
  return [
    s.villain,
    ...s.minions,
    ...s.sideSchemes,
    ...s.attachments,
    ...(s.environments || []),
    ...allInPlay(s),
  ].filter((p) => !!p && tech(p)).length;
}

export function resolveTechnoEffect(
  s: GameState,
  e: Effect,
  ports: TechnoPorts,
): boolean {
  if (!e.type.startsWith("techno:")) return false;
  switch (e.type) {
    case "techno:attach": {
      // Attach to Fixer, otherwise to the villain. Both reveal passes can
      // queue this; the attachment attaches once.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const fixer = technoFixer(s);
      const target = fixer?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      ports.log(
        s,
        `${name(p)} attaches to ${fixer ? name(fixer) : name(s.villain)}.`,
        "bad",
      );
      break;
    }
    case "techno:find": {
      // Find Fixer and reveal him; in play, he engages you. He activates
      // against you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const inPlay = technoFixer(s);
      if (inPlay) {
        ports.engage(s, inPlay.id, playerId);
        ports.queue(s, T("activate", { playerId, actorId: playerId }));
        break;
      }
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => q.code === FIXER);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      if (!found) {
        ports.log(s, "Techno: Fixer cannot be found, so it gains surge.");
        ports.queue(s, E("surge", { sourceCode: TECHNO }));
        break;
      }
      ports.shuffleEncounter(s);
      ports.queue(s, T("activate", { playerId, actorId: playerId }));
      ports.reveal(s, found, playerId);
      break;
    }
    case "techno:activate": {
      const playerId = String(e.playerId);
      const fixer = technoFixer(s);
      if (!fixer || !alive(s, playerId)) {
        ports.queue(s, E("surge", { sourceCode: TECHNO }));
        break;
      }
      const request: MutagenActivation = {
        enemyId: fixer.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
        after: T("activated", { playerId, actorId: playerId }),
      };
      ports.activate(s, request);
      break;
    }
    case "techno:activated":
      // If no enemy activated this way, this card gains surge.
      if (!e.performed) ports.queue(s, E("surge", { sourceCode: TECHNO }));
      break;
    case "techno:innovation": {
      // Find a Tech attachment and reveal it, then 1 more threat here for
      // each Tech card in play.
      const playerId = String(e.playerId);
      ports.revealHidden(s);
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const i = zone.findIndex((q) => techAttachment(q));
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      ports.queue(s, T("innovation-threat", { id: e.id }));
      if (found) {
        ports.shuffleEncounter(s);
        if (alive(s, playerId)) ports.reveal(s, found, playerId);
        else s.encounter.discard.push(found);
      } else
        ports.log(
          s,
          "Technological Innovation finds no Tech attachment in the encounter deck or discard pile.",
        );
      break;
    }
    case "techno:innovation-threat": {
      const p = s.sideSchemes.find((q) => q.id === e.id);
      if (!p) break;
      const n = techInPlay(s);
      p.counters += n;
      ports.log(
        s,
        `Technological Innovation: ${n} more threat for the Tech cards in play.`,
        "bad",
      );
      break;
    }
    case "techno:pac": {
      const a = s.attachments.find((q) => q.id === e.id);
      if (!a?.attachedTo) break;
      const need = ports.scheme(s, a.attachedTo);
      const chosen = (e.chosen as string[]) || [];
      const all = readyCharacters(s, ports);
      const sum = all
        .filter((c) => chosen.includes(c.id))
        .reduce((n, c) => n + c.thw, 0);
      if (sum > need) {
        // Exhaust them, then discard Tech-Pac.
        ports.queue(s, T("pac-discard", { id: a.id, chosen }));
        break;
      }
      const left = all.filter((c) => !chosen.includes(c.id));
      ports.choose(
        s,
        "Tech-Pac",
        `Exhaust characters with a combined THW greater than ${need} (chosen: ${sum}).`,
        [
          ...left.map((c) =>
            O(
              c.id,
              `Exhaust ${c.label} · ${c.thw} THW`,
              [T("pac", { id: a.id, chosen: [...chosen, c.id] })],
              c.code || undefined,
            ),
          ),
          O("techno-pac-cancel", "Cancel", []),
        ],
      );
      break;
    }
    case "techno:pac-discard": {
      for (const id of (e.chosen as string[]) || []) {
        if (id.startsWith("hero:")) {
          if (alive(s, id.slice(5)))
            seatView(s, id.slice(5)).player.exhausted = true;
        } else {
          const q = allInPlay(s).find((x) => x.id === id);
          if (q) q.exhausted = true;
        }
      }
      const a = s.attachments.find((q) => q.id === e.id);
      if (a) {
        ports.discardPiece(s, a.id);
        ports.log(s, "Tech-Pac is discarded.", "good");
      }
      break;
    }
    default:
      return false;
  }
  return true;
}
