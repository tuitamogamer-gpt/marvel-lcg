/**
 * Winter Soldier, from his hero pack: Winter Soldier and Bucky Barnes with his
 * signature cards, Red Room Programming and Crossbones' nemesis set, and the
 * pack's player cards: the aggression and basic cards of his starter deck,
 * White Widow and S.H.I.E.L.D. Deputy. The Whiteout modular set follows
 * separately.
 *
 * Rules: the printed card texts. Cybernetic Arm's wild resource pays only for
 * an Attack event, and that event deals 1 additional damage; Arm Block and
 * Metal Punch read that it was exhausted to pay for them. Bambino and
 * S.H.I.E.L.D. Sidearm enter play with 3 ammo counters and are discarded with
 * their last one. One by One and Nick Fury, Sr. reprint 28014 and 50054 and
 * resolve through those rules codes; Energy, Genius and Strength compile as
 * exact equivalents of the core set's cards.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { fnePackTeamUp } from "./fne-player-pack.js";
import { rulesCode } from "./rules-code.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { PaymentSource } from "./payment.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

export const WINTER_SOLDIER_ID = "winter_soldier";
export const WINTER_SOLDIER_HERO = "54001a";
export const BUCKY_BARNES = "54001b";
export const CYBERNETIC_ARM = "54002";
export const BLACK_WIDOW_ALLY = "54003";
export const ARM_BLOCK = "54004";
export const METAL_PUNCH = "54005";
export const ELECTRICAL_DISCHARGE = "54006";
export const SAFE_HOUSE = "54007";
export const SILENT_INFILTRATION = "54008";
export const WINTER_ARMOR = "54009";
export const WINTER_MASK = "54010";
export const WINTER_RIFLE = "54011";
export const CAPTAIN_AMERICA_ALLY = "54012";
export const DEATHLOK = "54013";
export const FIREPOWER = "54014";
export const ONE_BY_ONE = "54015";
export const SPOILING_FOR_A_FIGHT = "54016";
export const AGGRESSIVE_STANCE = "54017";
export const BAMBINO = "54018";
export const MAN_ON_THE_WALL = "54019";
export const SHIELD_SIDEARM = "54020";
export const NICK_FURY_SR = "54021";
export const SUPER_SOLDIERS = "54022";
export const WINTER_WIDOW_SOLDIER_SPY = "54023";
export const RED_ROOM_PROGRAMMING = "54027";
export const CROSSBONES = "54028";
export const HYDRA_HIT_SQUAD = "54029";
export const HIGH_TECH_ARMAMENT = "54030";
export const HYDRA_MERCENARY = "54031";
export const WHITE_WIDOW = "54032";
export const SHIELD_DEPUTY = "54033";

/** Bambino and S.H.I.E.L.D. Sidearm: Uses (3 ammo counters). */
export const AMMO = 3;
/** Lethal Protector removes 2 threat. */
export const LETHAL_THREAT = 2;
/** Bambino: the attack deals 3 additional damage. */
export const BAMBINO_DAMAGE = 3;
/** Winter Rifle: +2 ATK for the attack. */
export const RIFLE_ATTACK = 2;
/** Winter Armor: +3 hit points. */
export const ARMOR_HEALTH = 3;
/** Firepower exhausts up to 3 Weapon upgrades, 3 damage for each. */
export const FIREPOWER_WEAPONS = 3;
export const FIREPOWER_DAMAGE = 3;
/** Crossbones places 2 threat on the main scheme. */
export const CROSSBONES_THREAT = 2;

/** Exact reprints that resolve through the native rules code. */
export const WINTER_REPRINTS: readonly (readonly [string, string])[] = [
  [ONE_BY_ONE, "28014"],
  [NICK_FURY_SR, "50054"],
];
export const WINTER_SCRIPT_CODES: readonly string[] = [
  WINTER_SOLDIER_HERO,
  BUCKY_BARNES,
  CYBERNETIC_ARM,
  BLACK_WIDOW_ALLY,
  ARM_BLOCK,
  METAL_PUNCH,
  ELECTRICAL_DISCHARGE,
  SAFE_HOUSE,
  SILENT_INFILTRATION,
  WINTER_ARMOR,
  WINTER_MASK,
  WINTER_RIFLE,
  RED_ROOM_PROGRAMMING,
  CROSSBONES,
  HYDRA_HIT_SQUAD,
  HIGH_TECH_ARMAMENT,
  HYDRA_MERCENARY,
];
export const WINTER_PACK_SCRIPT_CODES: readonly string[] = [
  CAPTAIN_AMERICA_ALLY,
  DEATHLOK,
  FIREPOWER,
  SPOILING_FOR_A_FIGHT,
  AGGRESSIVE_STANCE,
  BAMBINO,
  MAN_ON_THE_WALL,
  SHIELD_SIDEARM,
  SUPER_SOLDIERS,
  WINTER_WIDOW_SOLDIER_SPY,
  WHITE_WIDOW,
  SHIELD_DEPUTY,
];
export const WINTER_ALL_SCRIPT_CODES: readonly string[] = [
  ...WINTER_SCRIPT_CODES,
  ...WINTER_PACK_SCRIPT_CODES,
  ...WINTER_REPRINTS.map(([code]) => code),
];
/** The encounter cards of the hero's sets, revealed through the reveal
 * window. */
export const WINTER_ENCOUNTER_CODES: readonly string[] = [
  CROSSBONES,
  HYDRA_HIT_SQUAD,
  HIGH_TECH_ARMAMENT,
  HYDRA_MERCENARY,
];

export interface WinterPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle this player's deck. */
  shuffleDeck(s: GameState, playerId: string): void;
  heroName(s: GameState, playerId: string): string;
  /** A character ("hero", "hero:<id>" or a piece) has this trait now. */
  hasTrait(s: GameState, id: string, trait: string): boolean;
  cardCost(s: GameState, p: Piece): number;
  /** The play requirements of a card, for its payment. */
  requirements(p: Piece): Resource[];
  /** The player card can enter play now. */
  canPutIntoPlay(s: GameState, p: Piece): boolean;
  /** Put a player card, already out of its zone, into play; attach it to
   * `attachedTo` when given. */
  putIntoPlay(s: GameState, p: Piece, attachedTo?: string): void;
  /** Attach a player upgrade in play to a character. */
  attachUpgrade(s: GameState, id: string, target: string): void;
  /** This player's identity can change to alter-ego form now. */
  canChangeToAlter(s: GameState, playerId: string): boolean;
  /** The pending enemy attack this interrupt answers. */
  attackAvailable(s: GameState, token: string, attackerId: string): boolean;
  /** Characters can defend against this attacker's attack. */
  canDefend(s: GameState, attackerId: string): boolean;
  /** The interrupt's player defends against the pending attack. */
  claimDefense(s: GameState): void;
  /** All damage from the pending attack is prevented. */
  preventAttack(s: GameState): void;
  /** After you resolve the ability of a Preparation card you control. */
  preparationResolved(s: GameState, p: Piece, after: Effect[]): Effect[];
  /** After you discard a Preparation card you control. */
  practicedPlan(s: GameState, p: Piece, after: Effect[]): Effect[];
  /** The player reveals this encounter card, out of its current zone. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  form(s: GameState, playerId: string): "hero" | "alter";
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const W = (type: string, args: Record<string, unknown> = {}) =>
  E(`winter:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
const printedTrait = (p: Piece | string, trait: string) =>
  traitsOf(p).includes(trait);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  extra: Record<string, unknown> = {},
) => E("optional", { title, text, effects, ...extra });
/** The phase key for "this phase". */
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
/** The first copy of each card, for searches that show one option a card. */
const firstOfEach = (pieces: Piece[]) =>
  pieces.filter((p, i, a) => a.findIndex((q) => q.code === p.code) === i);
/** An Attack event. */
const attackEvent = (p: Piece | string) =>
  card(p).type_code === "event" && printedTrait(p, "Attack");
/** A Preparation upgrade. */
const preparationUpgrade = (p: Piece | string) =>
  card(p).type_code === "upgrade" && printedTrait(p, "Preparation");
/** The identity a seat's "hero:<id>" stands for. */
const identityOf = (id: string) =>
  id.startsWith("hero:") ? id.slice(5) : undefined;

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

/** Winter Soldier or Bucky Barnes with a printed text box. */
function winterIdentity(view: GameState): boolean {
  return view.heroId === WINTER_SOLDIER_ID && !identityTextBlank(view);
}
/** Winter Soldier in hero form with a printed text box. */
function winterHero(view: GameState): boolean {
  return winterIdentity(view) && view.player.form === "hero";
}
/** The live cards with this code the player controls. */
function own(s: GameState, playerId: string, code: string): Piece[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return view.player.inPlay.filter((q) => q.code === code && live(view, q));
}
/** The piece in play under this player's control. */
function ownPiece(
  s: GameState,
  playerId: string,
  id: string,
): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  return seatView(s, playerId).player.inPlay.find((q) => q.id === id);
}
/** The live upgrades with this code attached to a character. */
function attachedTo(s: GameState, code: string, host: string): Piece[] {
  return allInPlay(s).filter(
    (q) => q.code === code && q.attachedTo === host && live(s, q),
  );
}
/** The friendly characters: identities in play and allies. */
function friendlyCharacters(
  s: GameState,
  ports: Pick<WinterPorts, "heroName">,
): { id: string; label: string; code: string; exhausted: boolean }[] {
  const out: { id: string; label: string; code: string; exhausted: boolean }[] =
    [];
  for (const seat of playerOrder(s)) {
    const view = seatView(s, seat);
    out.push({
      id: `hero:${seat.id}`,
      label: ports.heroName(s, seat.id),
      code: "",
      exhausted: view.player.exhausted,
    });
    for (const q of view.player.inPlay)
      if (card(q).type_code === "ally")
        out.push({
          id: q.id,
          label: name(q),
          code: q.code,
          exhausted: q.exhausted,
        });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Winter Armor: you get +3 hit points; S.H.I.E.L.D. Deputy: the attached
 * identity gets +1 hit point. */
export function winterMaxHP(s: GameState): number {
  const playerId = s.activePlayerId;
  return (
    own(s, playerId, WINTER_ARMOR).length * ARMOR_HEALTH +
    attachedTo(s, SHIELD_DEPUTY, `hero:${playerId}`).length
  );
}
/** Winter Armor's hit points raise the identity's as it enters play. */
export function winterRaisesHitPoints(p: Piece): boolean {
  return p.code === WINTER_ARMOR;
}
/** Winter Armor: you gain steady. */
export function winterSteady(s: GameState): boolean {
  return own(s, s.activePlayerId, WINTER_ARMOR).length > 0;
}
/** Bambino gains restricted while it is attached to an identity. */
export function winterRestricted(s: GameState, p: Piece): boolean {
  return p.code === BAMBINO && !!identityOf(p.attachedTo || "") && live(s, p);
}
/** Winter Mask: you gain the Spy trait; S.H.I.E.L.D. Deputy: the attached
 * character gains the S.H.I.E.L.D. trait. */
export function winterHasTrait(
  s: GameState,
  target: string,
  trait: string,
): boolean {
  // "S.H.I.E.L.D." keeps its last period; compare without it.
  const t = trait.replace(/\.$/, "");
  const seat =
    target === "hero" ? s.activePlayerId : identityOf(target) || undefined;
  const host = seat ? `hero:${seat}` : target;
  if (t === "S.H.I.E.L.D" && attachedTo(s, SHIELD_DEPUTY, host).length)
    return true;
  return t === "Spy" && !!seat && own(s, seat, WINTER_MASK).length > 0;
}
/** Hydra Hit Squad: each Hydra minion gets +1 ATK. */
export function winterEnemyAttack(s: GameState, p: Piece): number {
  if (!s.minions.some((m) => m.id === p.id) || !printedTrait(p, "Hydra"))
    return 0;
  return s.sideSchemes.filter((q) => q.code === HYDRA_HIT_SQUAD && live(s, q))
    .length;
}
/** Hydra Hit Squad: each Hydra minion gets +2 hit points; S.H.I.E.L.D.
 * Deputy: the attached ally gets +1 hit point. */
export function winterHealth(s: GameState, p: Piece): number {
  if (s.minions.some((m) => m.id === p.id))
    return printedTrait(p, "Hydra")
      ? 2 *
          s.sideSchemes.filter((q) => q.code === HYDRA_HIT_SQUAD && live(s, q))
            .length
      : 0;
  return card(p).type_code === "ally"
    ? attachedTo(s, SHIELD_DEPUTY, p.id).length
    : 0;
}
/** Man on the Wall: the next card you play this phase costs 1 less for each
 * minion engaged with you when it was used. */
export function winterCostModifier(s: GameState): number {
  return s.flags.winterWallPhase === phaseKey(s)
    ? -Number(s.flags.winterWallAmount || 0)
    : 0;
}

// ---------------------------------------------------------------------------
// Playing cards and entering play
// ---------------------------------------------------------------------------

/** Bambino and S.H.I.E.L.D. Sidearm attach to a S.H.I.E.L.D. character
 * (Sidearm: limit 1 per character); S.H.I.E.L.D. Deputy to a friendly
 * character. Null for any other card. */
export function winterAttachmentTargets(
  s: GameState,
  p: Piece,
  ports: Pick<WinterPorts, "heroName" | "hasTrait">,
): { id: string; label: string; code?: string }[] | null {
  if (![BAMBINO, SHIELD_SIDEARM, SHIELD_DEPUTY].includes(p.code)) return null;
  return friendlyCharacters(s, ports)
    .filter(
      (t) =>
        p.code === SHIELD_DEPUTY || ports.hasTrait(s, t.id, "S.H.I.E.L.D."),
    )
    .filter(
      (t) =>
        p.code !== SHIELD_SIDEARM ||
        !allInPlay(s).some(
          (q) =>
            q.id !== p.id && q.code === SHIELD_SIDEARM && q.attachedTo === t.id,
        ),
    )
    .map((t) => ({
      id: t.id,
      label: t.label,
      ...(t.code ? { code: t.code } : {}),
    }));
}
/** The two Team-Ups of the pack. */
function teamOf(p: Piece | string): string[] | null {
  const code = typeof p === "string" ? p : p.code;
  return code === SUPER_SOLDIERS
    ? ["Captain America", "Winter Soldier"]
    : code === WINTER_WIDOW_SOLDIER_SPY
      ? ["Black Widow", "Winter Soldier"]
      : null;
}
/** Printed play restrictions of the pack's cards. */
export function winterPlayRestriction(
  s: GameState,
  p: Piece,
  ports: Pick<WinterPorts, "heroName" | "hasTrait">,
): string | undefined {
  switch (p.code) {
    case ARM_BLOCK:
      return "Play Arm Block when an enemy attacks.";
    case BAMBINO:
      return winterAttachmentTargets(s, p, ports)!.length
        ? undefined
        : "Bambino attaches to a S.H.I.E.L.D. character.";
    case SHIELD_SIDEARM:
      return winterAttachmentTargets(s, p, ports)!.length
        ? undefined
        : "S.H.I.E.L.D. Sidearm attaches to a S.H.I.E.L.D. character without one.";
    case SHIELD_DEPUTY:
      return ports.hasTrait(s, "hero", "S.H.I.E.L.D.")
        ? undefined
        : "Play only if your identity has the S.H.I.E.L.D. trait.";
    case MAN_ON_THE_WALL:
      return ports.hasTrait(s, "hero", "Soldier")
        ? undefined
        : "Play only if your identity has the Soldier trait.";
    case SUPER_SOLDIERS:
    case WINTER_WIDOW_SOLDIER_SPY: {
      const team = teamOf(p)!;
      return fnePackTeamUp(s, team, ports.heroName)
        ? undefined
        : `Team-Up: ${team.join(" and ")} must both be in play.`;
    }
  }
  return undefined;
}
/** Entry abilities of the pack's cards. `played` is true when the card was
 * played from hand rather than put into play. */
export function winterEntered(
  s: GameState,
  p: Piece,
  played = false,
): Effect[] {
  // Uses: the ammo counters are placed as the card enters play.
  if ((p.code === BAMBINO || p.code === SHIELD_SIDEARM) && !p.counters)
    p.counters = AMMO;
  if (!live(s, p)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  const out: Effect[] = [];
  // Attach to: the upgrade attaches as it enters play.
  if (
    [BAMBINO, SHIELD_SIDEARM, SHIELD_DEPUTY].includes(p.code) &&
    !p.attachedTo
  )
    out.push(W("attach", { id: p.id, playerId, actorId: playerId }));
  if (deadpoolTriggeredBlocked(s)) return out;
  switch (p.code) {
    case BLACK_WIDOW_ALLY:
      if (played && seatView(s, playerId).player.discard.some(attackEvent))
        out.push(
          optional(
            name(p),
            "Return an Attack event from your discard pile to your hand?",
            [W("widow", { playerId, actorId: playerId })],
            { actorId: playerId, sourceId: p.id, image: p.code },
          ),
        );
      break;
    case CAPTAIN_AMERICA_ALLY:
      out.push(W("captain", { id: p.id, playerId, actorId: playerId }));
      break;
    case DEATHLOK:
      out.push(W("deathlok", { id: p.id, playerId, actorId: playerId }));
      break;
  }
  return out;
}
/** After a card is played: Man on the Wall's reduction was for the next
 * card played this phase. */
export function winterCardPlayed(s: GameState): Effect[] {
  if (s.flags.winterWallPhase !== undefined) {
    delete s.flags.winterWallPhase;
    delete s.flags.winterWallAmount;
  }
  return [];
}
/** Events. Arm Block resolves only in its window. */
export function winterEvent(
  s: GameState,
  p: Piece,
  paid: Resource[] = [],
): Effect[] | null {
  const playerId = s.activePlayerId;
  switch (p.code) {
    case ARM_BLOCK:
      return [];
    case METAL_PUNCH:
      // Cybernetic Arm paid for it: the attack gains overkill.
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", {
            amount: 7,
            attack: true,
            ...(armPaid(s, p.id) ? { overkill: true } : {}),
          }),
        }),
      ];
    case ELECTRICAL_DISCHARGE:
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: W("discharge", {
            amount: 4,
            attack: true,
            stun: paid.includes("energy"),
          }),
        }),
      ];
    case FIREPOWER:
      return [W("firepower", { playerId, chosen: [] })];
    case SPOILING_FOR_A_FIGHT:
      return [W("spoiling", { playerId })];
    case SUPER_SOLDIERS:
      return [
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: 6, attack: true }),
        }),
        W("super-tough", { playerId, names: teamOf(p) }),
      ];
    case WINTER_WIDOW_SOLDIER_SPY:
      return [
        W("wwss", { playerId }),
        E("target", {
          group: "enemy",
          title: name(p),
          action: E("damage", { amount: 4, attack: true }),
        }),
      ];
  }
  return null;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** The ready characters the player controls. */
function readyCharacters(
  s: GameState,
  playerId: string,
  ports: Pick<WinterPorts, "heroName">,
): { id: string; label: string; code: string }[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  return [
    ...(!view.player.exhausted
      ? [
          {
            id: `hero:${playerId}`,
            label: ports.heroName(s, playerId),
            code: "",
          },
        ]
      : []),
    ...view.player.inPlay
      .filter((q) => card(q).type_code === "ally" && !q.exhausted)
      .map((q) => ({ id: q.id, label: name(q), code: q.code })),
  ];
}
export function winterAbilityOptions(
  s: GameState,
  id: string,
  ports: WinterPorts,
): Option[] {
  const playerId = s.activePlayerId;
  if (["hero", "identity"].includes(id)) {
    // Bucky Barnes: Cybernetically Enhanced.
    if (
      !winterIdentity(s) ||
      s.player.form !== "alter" ||
      deadpoolTriggeredBlocked(s) ||
      s.player.inPlay.some((q) => q.code === CYBERNETIC_ARM) ||
      ![...s.player.deck, ...s.player.discard].some(
        (q) => q.code === CYBERNETIC_ARM,
      ) ||
      !ports.canPay(s, 1, [])
    )
      return [];
    return [
      O(
        "winter-arm",
        "Bucky Barnes · spend 1 resource: search your deck and discard pile for Cybernetic Arm and put it into play",
        [W("arm-pay", { playerId })],
        BUCKY_BARNES,
      ),
    ];
  }
  const a = s.attachments.find((q) => q.id === id);
  if (a) {
    // High-Tech Armament's Hero Action.
    if (
      a.code !== HIGH_TECH_ARMAMENT ||
      !live(s, a) ||
      s.player.form !== "hero" ||
      !readyCharacters(s, playerId, ports).length
    )
      return [];
    return [
      O(
        "winter-armament",
        "High-Tech Armament · exhaust a character you control: discard it",
        [W("armament", { id: a.id, playerId })],
        a.code,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  const hero = s.player.form === "hero";
  switch (p.code) {
    case SAFE_HOUSE:
      return !hero && !p.exhausted
        ? [
            O(
              "winter-safe-house",
              "Safe House #30 · exhaust: search the encounter deck for a minion and put it into play engaged with you, then draw 1 card",
              [E("exhaust", { id }), W("safe-house", { playerId })],
              p.code,
            ),
          ]
        : [];
    case MAN_ON_THE_WALL:
      return hero && !p.exhausted
        ? [
            O(
              "winter-wall",
              "Man on the Wall · exhaust: the next card you play this phase costs 1 less for each minion engaged with you",
              [E("exhaust", { id }), W("wall", { playerId })],
              p.code,
            ),
          ]
        : [];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Windows
// ---------------------------------------------------------------------------

/** Arm Block (Hero Interrupt) as an enemy attacks. */
export function winterAttackOptions(
  s: GameState,
  after: Effect[],
  ports: WinterPorts,
): Option[] {
  const a = s.attack;
  if (!a?.id || s.player.form !== "hero" || deadpoolTriggeredBlocked(s))
    return [];
  if (
    !ports.attackAvailable(s, a.id, a.attacker) ||
    !ports.canDefend(s, a.attacker)
  )
    return [];
  const p = s.player.hand.find(
    (q) =>
      q.code === ARM_BLOCK &&
      ports.canPay(s, ports.cardCost(s, q), ports.requirements(q)),
  );
  return p
    ? [
        O(
          `winter-arm-block:${p.id}`,
          "Arm Block · deal 3 damage to the attacking enemy; if Cybernetic Arm pays, prevent all damage from its attack",
          [
            W("arm-block-pay", {
              id: p.id,
              token: a.id,
              attackerId: a.attacker,
              after,
            }),
          ],
          p.code,
        ),
      ]
    : [];
}
/** Winter Rifle, Bambino and S.H.I.E.L.D. Sidearm as the identity makes a
 * basic attack. */
export function winterBasicAttackOptions(
  s: GameState,
  packet: Effect,
): Option[] {
  if (s.player.stunned || deadpoolTriggeredBlocked(s)) return [];
  const playerId = s.activePlayerId;
  const used = (packet.winterUsed as string[] | undefined) || [];
  const out: Option[] = [];
  // Winter Rifle (Hero Interrupt): when Winter Soldier makes a basic attack.
  if (s.heroId === WINTER_SOLDIER_ID && s.player.form === "hero")
    for (const q of own(s, playerId, WINTER_RIFLE))
      if (!q.exhausted && !used.includes(q.id))
        out.push(
          O(
            `winter-rifle:${q.id}`,
            "Winter Rifle · exhaust: +2 ATK for this attack, which gains piercing and ranged",
            [W("rifle", { id: q.id, packet })],
            q.code,
          ),
        );
  out.push(...ammoOptions(s, `hero:${playerId}`, packet, used));
  return out;
}
/** Bambino and S.H.I.E.L.D. Sidearm as the ally they are attached to makes a
 * basic attack. */
export function winterAllyAttackOptions(
  s: GameState,
  p: Piece,
  packet: Effect,
): Option[] {
  if (p.stunned || deadpoolTriggeredBlocked(s)) return [];
  return ammoOptions(
    s,
    p.id,
    packet,
    (packet.winterUsed as string[] | undefined) || [],
  );
}
function ammoOptions(
  s: GameState,
  host: string,
  packet: Effect,
  used: string[],
): Option[] {
  const out: Option[] = [];
  for (const q of attachedTo(s, BAMBINO, host))
    if (q.counters > 0 && !used.includes(q.id))
      out.push(
        O(
          `winter-bambino:${q.id}`,
          `Bambino · remove 1 ammo counter (${q.counters} left): this attack deals 3 additional damage and gains overkill`,
          [W("bambino", { id: q.id, packet })],
          q.code,
        ),
      );
  for (const q of attachedTo(s, SHIELD_SIDEARM, host))
    if (!q.exhausted && q.counters > 0 && !used.includes(q.id))
      out.push(
        O(
          `winter-sidearm:${q.id}`,
          `S.H.I.E.L.D. Sidearm · exhaust and remove 1 ammo counter (${q.counters} left): deal 1 damage to an enemy`,
          [W("sidearm", { id: q.id, packet })],
          q.code,
        ),
      );
  return out;
}
/** After you attack and defeat an enemy: Lethal Protector, Silent
 * Infiltration and Winter Mask. */
export function winterAfterHeroAttack(
  s: GameState,
  defeated: boolean,
): Effect[] {
  if (!defeated || s.player.form !== "hero" || deadpoolTriggeredBlocked(s))
    return [];
  const playerId = s.activePlayerId;
  const out: Effect[] = [];
  if (winterHero(s))
    out.push(
      optional(
        "Lethal Protector",
        `You attacked and defeated an enemy. Remove ${LETHAL_THREAT} threat from a scheme?`,
        [
          E("target", {
            group: "scheme",
            title: "Lethal Protector",
            action: E("thwart", { amount: LETHAL_THREAT, action: false }),
          }),
        ],
        { actorId: playerId, image: WINTER_SOLDIER_HERO },
      ),
    );
  const infiltration = own(s, playerId, SILENT_INFILTRATION)[0];
  if (infiltration)
    out.push(
      optional(
        name(infiltration),
        "Discard Silent Infiltration to ready your hero and confuse an enemy?",
        [
          W("infiltration", {
            id: infiltration.id,
            playerId,
            actorId: playerId,
          }),
        ],
        {
          actorId: playerId,
          sourceId: infiltration.id,
          image: infiltration.code,
        },
      ),
    );
  for (const q of own(s, playerId, WINTER_MASK))
    if (!q.exhausted)
      out.push(
        optional(
          name(q),
          "Exhaust Winter Mask to draw 1 card?",
          [W("mask", { id: q.id, playerId, actorId: playerId })],
          { actorId: playerId, sourceId: q.id, image: q.code },
        ),
      );
  return out;
}
/** Aggressive Stance (Hero Response): after you engage a minion. */
export function winterMinionEngaged(
  s: GameState,
  p: Piece,
  playerId?: string,
): Effect[] {
  const seatId = playerId || p.engagedWith || s.activePlayerId;
  if (!alive(s, seatId)) return [];
  const view = seatView(s, seatId);
  if (view.player.form !== "hero" || deadpoolTriggeredBlocked(view)) return [];
  const stance = own(s, seatId, AGGRESSIVE_STANCE)[0];
  if (!stance || !view.player.deck.length) return [];
  return [
    optional(
      name(stance),
      `You engaged ${name(p)}. Discard Aggressive Stance to search your deck for an Attack event and add it to your hand?`,
      [W("stance", { id: stance.id, playerId: seatId, actorId: seatId })],
      { actorId: seatId, sourceId: stance.id, image: stance.code },
    ),
  ];
}
/** White Widow (Response): after you resolve the ability of a Preparation
 * card you control, heal damage from her equal to its printed cost. */
export function winterPreparationResolved(
  s: GameState,
  p: Piece | string,
  after: Effect[] = [],
): Effect[] {
  if (!printedTrait(p, "Preparation") || deadpoolTriggeredBlocked(s))
    return after;
  const playerId = s.activePlayerId;
  const cost = Number(card(p).cost || 0);
  const widows = own(s, playerId, WHITE_WIDOW).filter((q) => q.damage > 0);
  if (!cost || !widows.length) return after;
  return [
    ...widows.map((q) =>
      optional(
        name(q),
        `You resolved ${name(p)}. Heal ${cost} damage from White Widow?`,
        [E("heal", { target: q.id, amount: cost })],
        { actorId: playerId, sourceId: q.id, image: q.code },
      ),
    ),
    ...after,
  ];
}

// ---------------------------------------------------------------------------
// Payment
// ---------------------------------------------------------------------------

/** Cybernetic Arm: exhaust it for a wild resource for an Attack event. */
export function winterResourceSources(
  s: GameState,
  targetCode?: string,
): PaymentSource[] {
  if (!targetCode || !attackEvent(targetCode)) return [];
  return s.player.inPlay
    .filter((q) => q.code === CYBERNETIC_ARM && !q.exhausted && live(s, q))
    .map((q) => ({
      id: q.id,
      code: q.code,
      name: name(q),
      kind: "ability",
      resources: ["wild"],
      description:
        "Exhaust · 1 wild resource for an Attack event, which deals 1 additional damage",
    }));
}
/** Cybernetic Arm paid for this event: record it. The engine exhausts it. */
export function winterResourceSpent(
  s: GameState,
  source: Piece,
  target: Piece | undefined,
): void {
  if (source.code !== CYBERNETIC_ARM || !target) return;
  s.flags[`winterArm:${target.id}`] = true;
}
/** Cybernetic Arm was exhausted to pay for this event. */
function armPaid(s: GameState, eventId: string): boolean {
  return s.players.some(
    (seat) => !!seatView(s, seat).flags[`winterArm:${eventId}`],
  );
}
/** Cybernetic Arm: the Attack event it paid for deals 1 additional
 * damage. */
export function winterEventBonus(s: GameState, eventId: string): number {
  return eventId && armPaid(s, eventId) ? 1 : 0;
}
export function winterEventFinished(s: GameState, eventId: string): void {
  for (const seat of s.players)
    delete seatView(s, seat).flags[`winterArm:${eventId}`];
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** Red Room Programming, resolved by the Bucky Barnes player. */
export function winterObligation(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== RED_ROOM_PROGRAMMING) return null;
  if (isTextBlank(s, p)) return [E("discardEncounter", { piece: p })];
  return [
    W("red-room", {
      piece: p,
      playerId: s.activePlayerId,
      actorId: s.activePlayerId,
    }),
  ];
}
/** High-Tech Armament as it is revealed: it attaches. */
export function winterEncounter(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== HIGH_TECH_ARMAMENT) return null;
  return s.resolving.some((q) => q.id === p.id)
    ? [
        W("armament-attach", {
          piece: p,
          playerId: s.activePlayerId,
          actorId: s.activePlayerId,
        }),
      ]
    : [];
}
/** Crossbones' Forced Response: after he attacks and defeats an ally. */
export function winterAfterAttack(
  s: GameState,
  receipt: {
    token: string;
    attackerId: string;
    defeatedAlly: boolean;
    textBlank: boolean;
  },
): MutagenForcedResponse[] {
  if (!receipt.defeatedAlly || receipt.textBlank) return [];
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (!p || p.code !== CROSSBONES) return [];
  return [
    {
      id: `${receipt.token}:crossbones`,
      sourceId: p.id,
      title: name(p),
      effects: [E("threat", { target: "main", amount: CROSSBONES_THREAT })],
    },
  ];
}
/** Hydra Hit Squad (When Defeated): the player who defeated it finds a
 * Hydra minion and reveals it. */
export function winterSchemeDefeated(
  s: GameState,
  p: Piece,
  source: string,
): Effect[] {
  if (p.code !== HYDRA_HIT_SQUAD || isTextBlank(s, p)) return [];
  const playerId =
    identityOf(source) ||
    (allInPlay(s).some((q) => q.id === source)
      ? controller(s, source)?.id
      : undefined) ||
    s.activePlayerId;
  return [W("hit-squad", { playerId, actorId: playerId })];
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Take a card out of the player's deck or discard pile. */
function takeFrom(zone: Piece[], id: string): Piece | undefined {
  const i = zone.findIndex((q) => q.id === id);
  return i >= 0 ? zone.splice(i, 1)[0] : undefined;
}
/** Remove an ammo counter; the last one discards the card (Uses). */
function spendAmmo(s: GameState, q: Piece, ports: WinterPorts): void {
  q.counters = Math.max(0, q.counters - 1);
  if (!q.counters) {
    ports.discardPiece(s, q.id);
    ports.log(
      s,
      `${name(q)}: its last ammo counter is spent, so it is discarded.`,
    );
  }
}

export function resolveWinterEffect(
  s: GameState,
  e: Effect,
  ports: WinterPorts,
): boolean {
  if (!e.type.startsWith("winter:")) return false;
  const playerId = String(e.playerId || s.activePlayerId);
  switch (e.type) {
    case "winter:attach": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      const targets = winterAttachmentTargets(s, p, ports) || [];
      if (!targets.length) {
        ports.discardPiece(s, p.id);
        ports.log(
          s,
          `${name(p)} has nothing to attach to, so it is discarded.`,
        );
        break;
      }
      if (targets.length === 1) {
        ports.attachUpgrade(s, p.id, targets[0].id);
        break;
      }
      ports.choose(
        s,
        name(p),
        "Choose the character to attach it to.",
        targets.map((t) =>
          O(
            t.id,
            t.label,
            [W("attach-to", { id: p.id, target: t.id, playerId })],
            t.code,
          ),
        ),
      );
      break;
    }
    case "winter:attach-to": {
      const p = ownPiece(s, playerId, String(e.id));
      if (!p || p.attachedTo) break;
      if (
        (winterAttachmentTargets(s, p, ports) || []).some(
          (t) => t.id === e.target,
        )
      )
        ports.attachUpgrade(s, p.id, String(e.target));
      break;
    }
    case "winter:widow": {
      // Black Widow: return an Attack event from your discard pile.
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const events = firstOfEach(view.player.discard.filter(attackEvent));
      if (!events.length) break;
      ports.choose(
        s,
        "Black Widow",
        "Return an Attack event from your discard pile to your hand.",
        events.map((q) =>
          O(q.id, name(q), [W("widow-take", { id: q.id, playerId })], q.code),
        ),
      );
      break;
    }
    case "winter:widow-take": {
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const q = takeFrom(view.player.discard, String(e.id));
      if (q) {
        view.player.hand.push(q);
        ports.log(s, `Black Widow returns ${name(q)} to the hand.`, "good");
      }
      break;
    }
    case "winter:captain": {
      // Captain America: ready a S.H.I.E.L.D. character.
      const targets = friendlyCharacters(s, ports).filter(
        (t) => t.exhausted && ports.hasTrait(s, t.id, "S.H.I.E.L.D."),
      );
      if (!targets.length) break;
      ports.choose(s, "Captain America", "Ready a S.H.I.E.L.D. character?", [
        ...targets.map((t) =>
          O(
            t.id,
            `Ready ${t.label}`,
            [E("ready", { target: t.id })],
            t.code || undefined,
          ),
        ),
        O("winter-captain-pass", "Do not ready a character", []),
      ]);
      break;
    }
    case "winter:deathlok": {
      // Deathlok: attach a S.H.I.E.L.D. Sidearm from your deck or discard
      // pile to him.
      const deathlok = ownPiece(s, playerId, String(e.id));
      if (!deathlok) break;
      const view = seatView(s, playerId);
      const zones = [
        {
          zone: "deck",
          piece: view.player.deck.find((q) => q.code === SHIELD_SIDEARM),
        },
        {
          zone: "discard",
          piece: view.player.discard.find((q) => q.code === SHIELD_SIDEARM),
        },
      ].filter((z) => z.piece);
      if (
        !zones.length ||
        attachedTo(s, SHIELD_SIDEARM, deathlok.id).length ||
        !ports.canPutIntoPlay(s, zones[0].piece!)
      )
        break;
      ports.choose(
        s,
        "Deathlok",
        "Attach a S.H.I.E.L.D. Sidearm to Deathlok?",
        [
          ...zones.map((z) =>
            O(
              `winter-deathlok-${z.zone}`,
              z.zone === "deck"
                ? "Search your deck for S.H.I.E.L.D. Sidearm"
                : "Take S.H.I.E.L.D. Sidearm from your discard pile",
              [
                W("deathlok-take", {
                  id: deathlok.id,
                  sidearm: z.piece!.id,
                  playerId,
                }),
              ],
              SHIELD_SIDEARM,
            ),
          ),
          O("winter-deathlok-pass", "Do not search", []),
        ],
      );
      break;
    }
    case "winter:deathlok-take": {
      const deathlok = ownPiece(s, playerId, String(e.id));
      if (!deathlok) break;
      const view = seatView(s, playerId);
      ports.revealHidden(s);
      const q =
        takeFrom(view.player.deck, String(e.sidearm)) ||
        takeFrom(view.player.discard, String(e.sidearm));
      ports.shuffleDeck(s, playerId);
      if (!q) break;
      ports.putIntoPlay(s, q, deathlok.id);
      ports.log(
        s,
        "Deathlok attaches a S.H.I.E.L.D. Sidearm to himself.",
        "good",
      );
      break;
    }
    case "winter:discharge": {
      // Electrical Discharge: an energy resource paid for it stuns the enemy.
      const target = String(e.target);
      ports.queue(
        s,
        E("damage", { target, amount: e.amount, attack: true }),
        ...(e.stun ? [E("status", { target, status: "stunned" })] : []),
      );
      break;
    }
    case "winter:firepower": {
      // Firepower: exhaust up to 3 Weapon upgrades you control.
      const chosen = (e.chosen as string[]) || [];
      const weapons = alive(s, playerId)
        ? seatView(s, playerId).player.inPlay.filter(
            (q) =>
              card(q).type_code === "upgrade" &&
              printedTrait(q, "Weapon") &&
              !q.exhausted &&
              !chosen.includes(q.id),
          )
        : [];
      if (chosen.length >= FIREPOWER_WEAPONS || !weapons.length) {
        ports.queue(s, W("firepower-fire", { chosen, playerId }));
        break;
      }
      ports.choose(
        s,
        "Firepower",
        `Exhaust up to ${FIREPOWER_WEAPONS} Weapon upgrades: ${FIREPOWER_DAMAGE} damage to an enemy for each (chosen: ${chosen.length}).`,
        [
          ...weapons.map((q) =>
            O(
              q.id,
              `Exhaust ${name(q)}`,
              [W("firepower", { chosen: [...chosen, q.id], playerId })],
              q.code,
            ),
          ),
          O(
            "winter-firepower-done",
            chosen.length ? "Fire" : "Exhaust no Weapon",
            [W("firepower-fire", { chosen, playerId })],
          ),
        ],
      );
      break;
    }
    case "winter:firepower-fire": {
      const chosen = ((e.chosen as string[]) || []).filter((id) => {
        const q = ownPiece(s, playerId, id);
        if (!q || q.exhausted) return false;
        q.exhausted = true;
        return true;
      });
      ports.queue(
        s,
        ...chosen.map(() =>
          E("target", {
            group: "enemy",
            title: "Firepower",
            action: E("damage", {
              amount: FIREPOWER_DAMAGE,
              attack: true,
              ranged: true,
            }),
          }),
        ),
      );
      break;
    }
    case "winter:spoiling": {
      // Spoiling for a Fight: discard until a minion; it engages you, then
      // ready your hero.
      if (!alive(s, playerId)) break;
      let found: Piece | undefined;
      for (let n = 0; n < 500; n++) {
        const { piece, emptied } = ports.discardTop(s);
        if (!piece) break;
        if (card(piece).type_code === "minion") {
          found = piece;
          break;
        }
        if (emptied) break;
      }
      if (!found) {
        ports.log(s, "Spoiling for a Fight discards no minion.");
        break;
      }
      ports.log(s, `Spoiling for a Fight: ${name(found)} engages you.`, "bad");
      ports.putMinion(s, found, playerId);
      ports.queue(s, E("ready", { target: "hero" }));
      break;
    }
    case "winter:super-tough": {
      // Super-Soldiers: give Captain America and Winter Soldier each a tough
      // status card.
      for (const title of ((e.names as string[]) || []).reverse()) {
        const targets = friendlyCharacters(s, ports).filter((t) => {
          if (t.id.startsWith("hero:")) {
            const seat = t.id.slice(5);
            return (
              seatView(s, seat).player.form === "hero" &&
              ports.heroName(s, seat) === title
            );
          }
          const c = card(t.code) as Card & { subname?: string };
          return c.name === title || c.subname === title;
        });
        if (targets.length === 1)
          ports.queue(
            s,
            E("status", { target: targets[0].id, status: "tough" }),
          );
        else if (targets.length)
          ports.queue(
            s,
            W("tough-choose", {
              title,
              ids: targets.map((t) => t.id),
              playerId,
            }),
          );
      }
      break;
    }
    case "winter:tough-choose": {
      const ids = (e.ids as string[]) || [];
      const targets = friendlyCharacters(s, ports).filter((t) =>
        ids.includes(t.id),
      );
      if (!targets.length) break;
      ports.choose(
        s,
        "Super-Soldiers",
        `Give ${String(e.title)} a tough status card.`,
        targets.map((t) =>
          O(
            t.id,
            t.label,
            [E("status", { target: t.id, status: "tough" })],
            t.code || undefined,
          ),
        ),
      );
      break;
    }
    case "winter:wwss": {
      // Winter, Widow, Soldier, Spy: put a Preparation upgrade from your
      // discard pile into play.
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const preparations = firstOfEach(
        view.player.discard.filter(
          (q) => preparationUpgrade(q) && ports.canPutIntoPlay(s, q),
        ),
      );
      if (!preparations.length) break;
      ports.choose(
        s,
        "Winter, Widow, Soldier, Spy",
        "Put a Preparation upgrade from your discard pile into play.",
        preparations.map((q) =>
          O(q.id, name(q), [W("wwss-put", { id: q.id, playerId })], q.code),
        ),
      );
      break;
    }
    case "winter:wwss-put": {
      if (!alive(s, playerId)) break;
      const q = takeFrom(seatView(s, playerId).player.discard, String(e.id));
      if (q) ports.putIntoPlay(s, q);
      break;
    }
    case "winter:arm-pay":
      ports.pay(
        s,
        1,
        [],
        [W("arm", { playerId })],
        // The payment shows Bucky Barnes's card.
        "Bucky Barnes",
        true,
      );
      break;
    case "winter:arm": {
      // Bucky Barnes: search your deck and discard pile for Cybernetic Arm and
      // put it into play.
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      ports.revealHidden(s);
      const id = [...view.player.deck, ...view.player.discard].find(
        (q) => q.code === CYBERNETIC_ARM,
      )?.id;
      const q = id
        ? takeFrom(view.player.deck, id) || takeFrom(view.player.discard, id)
        : undefined;
      ports.shuffleDeck(s, playerId);
      if (!q) {
        ports.log(s, "Bucky Barnes finds no Cybernetic Arm.");
        break;
      }
      if (!ports.canPutIntoPlay(s, q)) {
        view.player.discard.push(q);
        break;
      }
      ports.putIntoPlay(s, q);
      ports.log(s, "Bucky Barnes puts Cybernetic Arm into play.", "good");
      break;
    }
    case "winter:armament": {
      const a = s.attachments.find((q) => q.id === e.id);
      if (!a) break;
      const characters = readyCharacters(s, playerId, ports);
      if (!characters.length) break;
      ports.choose(
        s,
        "High-Tech Armament",
        "Exhaust a character you control to discard High-Tech Armament.",
        [
          ...characters.map((c) =>
            O(
              c.id,
              `Exhaust ${c.label}`,
              [W("armament-discard", { id: a.id, character: c.id, playerId })],
              c.code || undefined,
            ),
          ),
          O("winter-armament-cancel", "Cancel", []),
        ],
      );
      break;
    }
    case "winter:armament-discard": {
      const a = s.attachments.find((q) => q.id === e.id);
      const character = String(e.character);
      if (!a) break;
      const seat = identityOf(character);
      if (seat) {
        if (!alive(s, seat) || seatView(s, seat).player.exhausted) break;
        seatView(s, seat).player.exhausted = true;
      } else {
        const q = ownPiece(s, playerId, character);
        if (!q || q.exhausted) break;
        q.exhausted = true;
      }
      ports.discardPiece(s, a.id);
      ports.log(s, "High-Tech Armament is discarded.", "good");
      break;
    }
    case "winter:safe-house": {
      // Safe House #30: a minion from the encounter deck engages you; shuffle
      // and draw 1 card.
      if (!alive(s, playerId)) break;
      ports.revealHidden(s);
      const minions = firstOfEach(
        s.encounter.deck.filter((q) => card(q).type_code === "minion"),
      );
      if (!minions.length) {
        ports.shuffleEncounter(s);
        ports.log(s, "Safe House #30 finds no minion in the encounter deck.");
        ports.queue(s, E("draw", { amount: 1 }));
        break;
      }
      ports.choose(
        s,
        "Safe House #30",
        "Choose a minion from the encounter deck to put into play engaged with you.",
        minions.map((q) =>
          O(
            q.id,
            name(q),
            [W("safe-house-put", { id: q.id, playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "winter:safe-house-put": {
      const q = s.encounter.deck.find((x) => x.id === e.id);
      if (q && alive(s, playerId)) ports.putMinion(s, q, playerId);
      ports.shuffleEncounter(s);
      ports.queue(s, E("draw", { amount: 1 }));
      break;
    }
    case "winter:wall": {
      // Man on the Wall: the next card you play this phase costs 1 less for
      // each minion engaged with you.
      const n = s.minions.filter((m) => m.engagedWith === playerId).length;
      s.flags.winterWallPhase = phaseKey(s);
      s.flags.winterWallAmount = n;
      ports.log(
        s,
        `Man on the Wall: the next card you play this phase costs ${n} less.`,
        "good",
      );
      break;
    }
    case "winter:arm-block-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === ARM_BLOCK,
      );
      const after = (e.after as Effect[]) || [];
      if (
        !p ||
        !ports.attackAvailable(s, String(e.token), String(e.attackerId))
      ) {
        ports.queue(s, ...after);
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(s, p),
          piece: p,
          requirements: ports.requirements(p),
          cancelable: true,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [
                W("arm-block", {
                  id: p.id,
                  token: e.token,
                  attackerId: e.attackerId,
                  playerId,
                }),
              ],
              continuation: after,
            }),
          ],
          cancellationQueue: after,
        }),
      );
      break;
    }
    case "winter:arm-block": {
      // Arm Block: deal 3 damage to the attacking enemy; Cybernetic Arm paid
      // for it: prevent all damage from that enemy's attack.
      const token = String(e.token);
      const attackerId = String(e.attackerId);
      if (ports.attackAvailable(s, token, attackerId)) {
        ports.claimDefense(s);
        if (armPaid(s, String(e.id))) ports.preventAttack(s);
      }
      if (
        attackerId === s.villain?.id ||
        s.minions.some((m) => m.id === attackerId)
      )
        ports.queue(
          s,
          E("damage", {
            target: attackerId,
            amount: 3,
            source: "hero",
            attack: true,
            attackInitiated: true,
            eventId: e.id,
          }),
        );
      break;
    }
    case "winter:rifle": {
      const packet = e.packet as Effect;
      const used = (packet.winterUsed as string[] | undefined) || [];
      const q = ownPiece(s, s.activePlayerId, String(e.id));
      if (!q || q.exhausted) {
        ports.queue(s, { ...packet, winterUsed: [...used, String(e.id)] });
        break;
      }
      q.exhausted = true;
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + RIFLE_ATTACK,
        piercing: true,
        ranged: true,
        winterUsed: [...used, q.id],
      });
      break;
    }
    case "winter:bambino": {
      const packet = e.packet as Effect;
      const used = (packet.winterUsed as string[] | undefined) || [];
      const q = allInPlay(s).find((x) => x.id === e.id && x.code === BAMBINO);
      if (!q || q.counters <= 0) {
        ports.queue(s, { ...packet, winterUsed: [...used, String(e.id)] });
        break;
      }
      spendAmmo(s, q, ports);
      ports.queue(s, {
        ...packet,
        amount: Number(packet.amount || 0) + BAMBINO_DAMAGE,
        overkill: true,
        winterUsed: [...used, q.id],
      });
      break;
    }
    case "winter:sidearm": {
      const packet = e.packet as Effect;
      const used = (packet.winterUsed as string[] | undefined) || [];
      const q = allInPlay(s).find(
        (x) => x.id === e.id && x.code === SHIELD_SIDEARM,
      );
      if (!q || q.exhausted || q.counters <= 0) {
        ports.queue(s, { ...packet, winterUsed: [...used, String(e.id)] });
        break;
      }
      q.exhausted = true;
      spendAmmo(s, q, ports);
      ports.queue(
        s,
        E("target", {
          group: "enemy",
          title: "S.H.I.E.L.D. Sidearm",
          action: E("damage", { amount: 1, source: q.id }),
        }),
        { ...packet, winterUsed: [...used, q.id] },
      );
      break;
    }
    case "winter:infiltration": {
      // Silent Infiltration: discard it → ready your hero and confuse an
      // enemy.
      const q = ownPiece(s, playerId, String(e.id));
      if (!q) break;
      const snapshot = { ...q };
      ports.discardPiece(s, q.id);
      ports.queue(
        s,
        ...ports.practicedPlan(s, snapshot, [
          W("infiltration-resolve", { piece: snapshot, playerId }),
        ]),
      );
      break;
    }
    case "winter:infiltration-resolve": {
      const p = e.piece as Piece;
      ports.queue(
        s,
        E("ready", { target: "hero" }),
        E("target", {
          group: "enemy",
          title: "Silent Infiltration",
          action: E("status", { status: "confused" }),
        }),
        ...ports.preparationResolved(s, p, []),
      );
      break;
    }
    case "winter:mask": {
      const q = ownPiece(s, playerId, String(e.id));
      if (!q || q.exhausted) break;
      q.exhausted = true;
      ports.queue(s, E("draw", { amount: 1 }));
      break;
    }
    case "winter:stance": {
      // Aggressive Stance: discard it → search your deck for an Attack event.
      const q = ownPiece(s, playerId, String(e.id));
      if (!q) break;
      const snapshot = { ...q };
      ports.discardPiece(s, q.id);
      ports.queue(
        s,
        ...ports.practicedPlan(s, snapshot, [
          W("stance-search", { piece: snapshot, playerId }),
        ]),
      );
      break;
    }
    case "winter:stance-search": {
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      ports.revealHidden(s);
      const events = firstOfEach(view.player.deck.filter(attackEvent));
      const done = ports.preparationResolved(s, e.piece as Piece, []);
      if (!events.length) {
        ports.shuffleDeck(s, playerId);
        ports.log(s, "Aggressive Stance finds no Attack event.");
        ports.queue(s, ...done);
        break;
      }
      ports.choose(
        s,
        "Aggressive Stance",
        "Add an Attack event from your deck to your hand.",
        events.map((q) =>
          O(
            q.id,
            name(q),
            [W("stance-take", { id: q.id, playerId }), ...done],
            q.code,
          ),
        ),
      );
      break;
    }
    case "winter:stance-take": {
      if (!alive(s, playerId)) break;
      const view = seatView(s, playerId);
      const q = takeFrom(view.player.deck, String(e.id));
      if (q) view.player.hand.push(q);
      ports.shuffleDeck(s, playerId);
      break;
    }
    case "winter:red-room": {
      // Red Room Programming: you may flip to your alter-ego form first.
      const p = e.piece as Piece;
      if (!alive(s, playerId)) {
        ports.queue(s, E("discardEncounter", { piece: p }));
        break;
      }
      const view = seatView(s, playerId);
      if (view.player.form === "hero" && ports.canChangeToAlter(s, playerId)) {
        ports.choose(
          s,
          "Red Room Programming",
          "You may flip to your alter-ego form.",
          [
            O("winter-red-room-flip", "Flip to Bucky Barnes", [
              E("flip", { counts: false, target: "alter", actorId: playerId }),
              W("red-room-choose", { piece: p, playerId, actorId: playerId }),
            ]),
            O("winter-red-room-stay", "Stay in hero form", [
              W("red-room-choose", { piece: p, playerId, actorId: playerId }),
            ]),
          ],
        );
        break;
      }
      ports.queue(
        s,
        W("red-room-choose", { piece: p, playerId, actorId: playerId }),
      );
      break;
    }
    case "winter:red-room-choose": {
      const p = e.piece as Piece;
      const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
      const options: Option[] = [];
      if (
        view &&
        view.heroId === WINTER_SOLDIER_ID &&
        view.player.form === "alter" &&
        !view.player.exhausted
      )
        options.push(
          O(
            "winter-red-room-exhaust",
            "Exhaust Bucky Barnes · remove Red Room Programming from the game",
            [
              E("exhaust", { id: "hero", actorId: playerId }),
              E("removeEncounter", { piece: p }),
            ],
            BUCKY_BARNES,
          ),
        );
      options.push(
        O(
          "winter-red-room-discard",
          "Discard the highest printed cost card from your hand and take indirect damage equal to its cost",
          [W("red-room-discard", { piece: p, playerId, actorId: playerId })],
        ),
      );
      ports.choose(s, "Red Room Programming", "Choose one.", options);
      break;
    }
    case "winter:red-room-discard": {
      const p = e.piece as Piece;
      const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
      const hand = view?.player.hand || [];
      const cost = (q: Piece) => Number(card(q).cost || 0);
      const top = hand.length ? Math.max(...hand.map(cost)) : 0;
      const highest = firstOfEach(hand.filter((q) => cost(q) === top));
      if (!view || !highest.length) {
        ports.queue(s, E("discardEncounter", { piece: p }));
        break;
      }
      if (highest.length === 1) {
        ports.queue(
          s,
          W("red-room-take", {
            piece: p,
            id: highest[0].id,
            playerId,
            actorId: playerId,
          }),
        );
        break;
      }
      ports.choose(
        s,
        "Red Room Programming",
        `Discard a card with the highest printed cost (${top}) from your hand.`,
        highest.map((q) =>
          O(
            q.id,
            name(q),
            [
              W("red-room-take", {
                piece: p,
                id: q.id,
                playerId,
                actorId: playerId,
              }),
            ],
            q.code,
          ),
        ),
      );
      break;
    }
    case "winter:red-room-take": {
      const p = e.piece as Piece;
      const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
      const q = view ? takeFrom(view.player.hand, String(e.id)) : undefined;
      const amount = q ? Number(card(q).cost || 0) : 0;
      if (q) {
        view!.player.discard.push(q);
        ports.log(
          s,
          `Red Room Programming: ${name(q)} is discarded; ${plural(amount, "indirect damage")} follows.`,
          "bad",
        );
      }
      ports.queue(
        s,
        ...(amount > 0
          ? [
              E("indirect", {
                actorId: playerId,
                amount,
                source: p.id,
                sourceTitle: "Red Room Programming",
                zzzaxBatchId: `winter-red-room:${s.nextId++}`,
                zzzaxBatchOwner: playerId,
              }),
            ]
          : []),
        E("discardEncounter", { piece: p }),
      );
      break;
    }
    case "winter:armament-attach": {
      // High-Tech Armament attaches to Crossbones, otherwise to the villain;
      // that enemy activates against you.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const crossbones = s.minions.find((m) => m.code === CROSSBONES);
      const target = crossbones?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      const enemyId =
        s.attachments.find((q) => q.id === p.id)?.attachedTo || target;
      const enemy =
        enemyId === s.villain?.id
          ? s.villain
          : s.minions.find((m) => m.id === enemyId);
      ports.log(
        s,
        `High-Tech Armament attaches to ${enemy ? name(enemy) : "the villain"}.`,
        "bad",
      );
      if (!enemy || isTextBlank(s, p) || !alive(s, playerId)) break;
      const request: MutagenActivation = {
        enemyId: enemy.id,
        playerId,
        kind: ports.form(s, playerId) === "hero" ? "attack" : "scheme",
        modifier: 0,
      };
      ports.activate(s, request);
      break;
    }
    case "winter:hit-squad": {
      // Hydra Hit Squad: find a Hydra minion and reveal it.
      ports.revealHidden(s);
      const hydra = firstOfEach(
        [...s.encounter.deck, ...s.encounter.discard].filter(
          (q) => card(q).type_code === "minion" && printedTrait(q, "Hydra"),
        ),
      );
      if (!hydra.length) {
        ports.shuffleEncounter(s);
        ports.log(s, "Hydra Hit Squad finds no Hydra minion.");
        break;
      }
      if (hydra.length === 1) {
        ports.queue(
          s,
          W("hit-squad-reveal", {
            id: hydra[0].id,
            playerId,
            actorId: playerId,
          }),
        );
        break;
      }
      ports.choose(
        s,
        "Hydra Hit Squad",
        "Choose the Hydra minion to reveal.",
        hydra.map((q) =>
          O(
            q.id,
            name(q),
            [W("hit-squad-reveal", { id: q.id, playerId, actorId: playerId })],
            q.code,
          ),
        ),
      );
      break;
    }
    case "winter:hit-squad-reveal": {
      let found: Piece | undefined;
      for (const zone of [s.encounter.deck, s.encounter.discard]) {
        const q = takeFrom(zone, String(e.id));
        if (q) {
          found = q;
          break;
        }
      }
      ports.shuffleEncounter(s);
      if (!found) break;
      if (alive(s, playerId)) ports.reveal(s, found, playerId);
      else s.encounter.discard.push(found);
      break;
    }
    default:
      return false;
  }
  return true;
}
