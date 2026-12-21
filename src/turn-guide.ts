import { stunNetted } from "./game/black-widow-villain";
import { captainThwartBlocked } from "./game/captain-america";
import { isTextBlank } from "./game/card-text";
import { card, handSize, heroStats, maxHP } from "./game/cards";
import { cyclopsCanAttack } from "./game/cyclops";
import {
  canPay,
  cardCost,
  enemyStats,
  playable,
  schemeLimit,
  targets,
  villainStepOneThreat,
} from "./game/engine";
import { fneImprisoned } from "./game/fear-no-evil";
import { kangVillainAbsent } from "./game/kang";
import { magnetoIdentityRestricted } from "./game/magneto";
import { shadowcatCanAttack } from "./game/shadowcat";
import { sixVillainAbsent } from "./game/sinister-six";
import { engaged } from "./game/team";
import type { Command, GameState } from "./game/types";
import { valkyrieCannotBasicAttack } from "./game/valkyrie";
import { visionCanAttack } from "./game/vision";
import { waspBasicAttackCost } from "./game/wasp";
import { wolverineRecoverOptions } from "./game/wolverine";
import { wonderCanAttack } from "./game/wonder-man";

type Power = Extract<Command, { type: "BASIC" }>["action"];

function restriction(s: GameState, power: Power) {
  if ((power === "recover") !== (s.player.form === "alter"))
    return power === "recover"
      ? "Change to alter-ego form first."
      : "Change to hero form first.";
  if (magnetoIdentityRestricted(s, s.activePlayerId, { isTextBlank }))
    return "Wrapped in Metal prevents basic powers.";
  if (power !== "recover" && fneImprisoned(s, s.activePlayerId))
    return "Imprisoned prevents attacking and thwarting.";
  if (power === "thwart" && captainThwartBlocked(s))
    return "Baron Zemo prevents this identity from thwarting.";
  if (power === "attack") {
    if (valkyrieCannotBasicAttack(s)) return "Seduced prevents basic attacks.";
    if (!visionCanAttack(s)) return "Intangible prevents attack abilities.";
    if (!shadowcatCanAttack(s))
      return "Permanently Phased prevents attack abilities.";
    if (!cyclopsCanAttack(s)) return "Lost Visor prevents attack abilities.";
    if (stunNetted(s, `hero:${s.activePlayerId}`))
      return "Stun Net: your identity cannot attack.";
    if (!wonderCanAttack(s)) return "Pacifism: Wonder Man cannot attack.";
  }
  if (s.player.exhausted) return "Your identity is exhausted.";
}

/** Shared by the table and guide. A canceled attack or thwart still clears
 * its status even if there are no eligible targets. */
export function basicPower(s: GameState, power: Power) {
  const reason = restriction(s, power);
  if (reason) return { reason };
  if (power === "recover") {
    const missing = maxHP(s) - s.player.hp;
    if (wolverineRecoverOptions(s, []).length)
      return { detail: "Heal or discard Death Factor." };
    return missing > 0
      ? { detail: `Heal up to ${Math.min(missing, heroStats(s).recover)} HP.` }
      : { reason: "Already at full health." };
  }
  const attack = power === "attack";
  const cost = attack ? waspBasicAttackCost(s) : 0;
  if (cost && !canPay(s, cost))
    return { reason: "Mother’s Orders requires an extra resource." };
  const prefix = cost ? `Pay ${cost} first. ` : "";
  if (attack ? s.player.stunned : s.player.confused)
    return {
      detail:
        prefix +
        (attack
          ? "Clear Stunned instead of dealing damage."
          : "Clear Confused instead of removing threat."),
    };
  const options = targets(
    s,
    attack ? "enemy" : "scheme",
    attack,
    true,
    "hero",
    true,
  );
  if (!options.length)
    return {
      reason: attack
        ? "No eligible enemies."
        : "No eligible schemes with threat.",
    };
  return { detail: prefix + options.map((t) => t.label).join(", ") };
}

/** Evaluate each card once per view. A card with no reason can start a
 * play at its current cost, before any optional payment abilities. */
export function handOptions(s: GameState) {
  return s.player.hand.map((piece) => {
    const reason = playable(s, piece);
    return {
      piece,
      reason,
      cost: reason ? 0 : cardCost(s, card(piece), piece),
    };
  });
}

/** Live public values only. Do not simulate an activation or flip to get
 * future values: either can reveal cards, and the acting enemy may change. */
export function turnGuide(s: GameState) {
  const limit = schemeLimit(s);
  const threshold = Number.isFinite(limit) && limit > 0 ? limit : null;
  const skipped = !!s.jessicaJones?.skipVillainPhase;
  const step = skipped ? 0 : villainStepOneThreat(s);
  const minions = engaged(s);
  const enemies =
    kangVillainAbsent(s) || sixVillainAbsent(s)
      ? minions
      : [s.villain, ...minions];
  const pressure = enemies.map((p) => {
    const stats = enemyStats(s, p);
    return {
      name: card(p).name,
      attack: p.stunned ? null : stats.attack,
      scheme: p.confused ? null : stats.scheme,
    };
  });
  const powers: Power[] =
    s.player.form === "hero" ? ["attack", "thwart"] : ["recover"];
  const refill = handSize(s) - s.player.hand.length;
  const hand = handOptions(s);
  return {
    threshold,
    skipped,
    step,
    room: threshold === null ? null : threshold - s.scheme.threat - step,
    pressure,
    attack: pressure.reduce((sum, p) => sum + (p.attack ?? 0), 0),
    scheme: pressure.reduce((sum, p) => sum + (p.scheme ?? 0), 0),
    powers: powers.map((action) => ({ action, ...basicPower(s, action) })),
    readyAllies: s.player.inPlay.filter(
      (p) => card(p).type_code === "ally" && !p.exhausted,
    ).length,
    refill,
    plays: hand.filter((entry) => !entry.reason),
    unavailable: hand.filter((entry) => entry.reason),
  };
}
