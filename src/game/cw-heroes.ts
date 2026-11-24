/**
 * Civil War's heroes. Tigra and Greer Nelson, her signature cards, In Too
 * Deep and The Hood's nemesis set, with the aggression and basic cards of
 * her starter deck.
 *
 * Rules: the printed card texts. Tigra's hero side takes guard from each
 * minion with a copy of Hunted attached. Hunted's additional cost puts a
 * minion of the player's choice from the encounter deck or discard pile into
 * play engaged with them; Hunted then attaches to it and stuns it. Spider-
 * Girl (56011), Suppressing Fire (56014), "Bring It!" (56015) and Audacity
 * (56018) reprint 04040, 46014, 19030 and 21046 and resolve through those
 * rules codes; Energy, Genius and Strength were already native.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import type { PaymentSource } from "./payment.js";
import type { Card, Effect, GameState, Option, Piece } from "./types.js";

export const TIGRA_ID = "tigra";
export const TIGRA_HERO = "56001a";
export const GREER_NELSON = "56001b";
export const MOON_KNIGHT = "56002";
export const PRECINCT_HQ = "56003";
export const CATS_HEAD_AMULET = "56004";
export const SHARP_CLAWS = "56005";
export const CAT_LIKE_REFLEXES = "56006";
export const HUNTED = "56007";
export const TOOTH_AND_CLAW = "56008";
export const FELINE_SENSES = "56009";
export const IN_TOO_DEEP = "56023";
export const THE_HOOD = "56024";
export const CRIMINAL_UNDERWORLD = "56025";
export const HOODS_MANTLE = "56026";
export const MADAME_MASQUE = "56027";
export const JIGSAW = "56028";
// Aggression and basic cards of Tigra's starter deck.
export const TWO_GUN_KID = "56010";
export const AIR_COVER = "56012";
export const AGGRESSIVE_CONDITIONING = "56013";
export const COUP_DE_GRACE = "56016";
export const SAVAGE_STRIKE = "56017";
export const YELLOW_JACKET = "56019";

/** Exact reprints that resolve through the native rules code. */
export const CW_HEROES_REPRINTS: readonly (readonly [string, string])[] = [
  ["56011", "04040"],
  ["56014", "46014"],
  ["56015", "19030"],
  ["56018", "21046"],
];
export const TIGRA_SCRIPT_CODES: readonly string[] = [
  TIGRA_HERO,
  GREER_NELSON,
  MOON_KNIGHT,
  PRECINCT_HQ,
  CATS_HEAD_AMULET,
  SHARP_CLAWS,
  CAT_LIKE_REFLEXES,
  HUNTED,
  TOOTH_AND_CLAW,
  FELINE_SENSES,
  IN_TOO_DEEP,
  THE_HOOD,
  CRIMINAL_UNDERWORLD,
  HOODS_MANTLE,
  MADAME_MASQUE,
  JIGSAW,
];
export const CW_PACK_SCRIPT_CODES: readonly string[] = [
  TWO_GUN_KID,
  AIR_COVER,
  AGGRESSIVE_CONDITIONING,
  COUP_DE_GRACE,
  SAVAGE_STRIKE,
  YELLOW_JACKET,
];
export const CW_HEROES_SCRIPT_CODES: readonly string[] = [
  ...TIGRA_SCRIPT_CODES,
  ...CW_PACK_SCRIPT_CODES,
  ...CW_HEROES_REPRINTS.map(([code]) => code),
];

export interface CwHeroesTarget {
  id: string;
  label: string;
  code?: string;
}
export interface CwHeroesPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle the active player's deck. */
  shuffleDeck(s: GameState): void;
  enemies(s: GameState, attack: boolean): CwHeroesTarget[];
  schemes(s: GameState, thwart: boolean): CwHeroesTarget[];
  /** Resolve attack effects; a stunned identity removes its stun instead. */
  attack(s: GameState, effects: Effect[], after: Effect[]): void;
  heroName(s: GameState, playerId: string): string;
  hasTrait(s: GameState, id: string, trait: string): boolean;
  cardCost(s: GameState, p: Piece): number;
  canPayCard(s: GameState, p: Piece): boolean;
  canStatus(
    s: GameState,
    id: string,
    status: "stunned" | "confused" | "tough",
  ): boolean;
  canAttach(s: GameState, p: Piece, target: string): boolean;
  /** Defeat the enemy as an attack's outcome would (Coup de Grâce). */
  defeat(s: GameState, id: string, source: string): void;
  /** The player's own reveal of an encounter card. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Put the card into play under any player's control. */
  transferControl(s: GameState, id: string, playerId: string): void;
  /** The identity can change to alter-ego form now. */
  canFlip(s: GameState): boolean;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const H = (type: string, args: Record<string, unknown> = {}) =>
  E(`cwh:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
const traitsOf = (p: Piece | string) =>
  (card(p).traits || "").replace(/\.$/, "").split(/\.\s*/).filter(Boolean);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const own = (s: GameState, code: string) =>
  s.player.inPlay.filter((p) => p.code === code && live(s, p));
const engaged = (s: GameState, playerId: string) =>
  s.minions.filter((m) => m.engagedWith === playerId && !m.pendingDefeat);
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  extra: Record<string, unknown> = {},
) => E("optional", { title, text, effects, ...extra });

/** A Tigra player whose hero side's printed text is active. */
function tigraHeroActive(s: GameState): boolean {
  return playerOrder(s).some((seat) => {
    if (seat.heroId !== TIGRA_ID) return false;
    const view = seatView(s, seat);
    return view.player.form === "hero" && !identityTextBlank(view);
  });
}
/** Hunted cards attached to this minion. */
function huntedOn(s: GameState, id: string): Piece[] {
  return allInPlay(s).filter(
    (p) => p.code === HUNTED && p.attachedTo === id && live(s, p),
  );
}

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Tigra: each minion with a copy of Hunted attached loses guard. */
export function cwhLosesGuard(s: GameState, p: Pick<Piece, "id">): boolean {
  if (!s.minions.some((m) => m.id === p.id)) return false;
  return huntedOn(s, p.id).length > 0 && tigraHeroActive(s);
}
/** Aggressive Conditioning: +1 ATK for its controller's hero. */
export function cwhHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero") return stats;
  const conditioning = own(s, AGGRESSIVE_CONDITIONING).length ? 1 : 0;
  return conditioning
    ? { ...stats, attack: stats.attack + conditioning }
    : stats;
}
/** Aggressive Conditioning: you get +3 hit points. */
export function cwhMaxHP(s: GameState): number {
  return own(s, AGGRESSIVE_CONDITIONING).length ? 3 : 0;
}
/** Tooth and Claw costs 1 less for each minion engaged with you. */
export function cwhCostModifier(s: GameState, c: Card): number {
  if (c.code !== TOOTH_AND_CLAW) return 0;
  return -Math.min(card(c.code).cost || 0, engaged(s, s.activePlayerId).length);
}
/** Criminal Underworld: each Criminal minion cannot take damage. */
export function cwhImmune(s: GameState, target: string): boolean {
  const minion = s.minions.find((m) => m.id === target);
  if (!minion || !traitsOf(minion).includes("Criminal")) return false;
  return s.sideSchemes.some(
    (q) => q.code === CRIMINAL_UNDERWORLD && live(s, q),
  );
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Minions that Hunted's additional cost or Moon Knight can find. */
function findableMinions(s: GameState): Piece[] {
  return [...s.encounter.deck, ...s.encounter.discard].filter(
    (p) => card(p).type_code === "minion",
  );
}
/** One option per distinct printing, with where it is found. */
function minionOptions(s: GameState, make: (p: Piece) => Effect[]): Option[] {
  const seen = new Set<string>();
  const out: Option[] = [];
  for (const [zone, label] of [
    [s.encounter.deck, "encounter deck"],
    [s.encounter.discard, "encounter discard pile"],
  ] as [Piece[], string][])
    for (const p of zone) {
      if (card(p).type_code !== "minion") continue;
      const key = `${p.code}:${label}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(O(p.id, `${name(p)} · from the ${label}`, make(p), p.code));
    }
  return out;
}
export function cwhPlayRestriction(
  s: GameState,
  p: Piece,
  ports: CwHeroesPorts,
): string | null {
  switch (p.code) {
    case HUNTED:
      return findableMinions(s).length
        ? null
        : "Hunted's additional cost needs a minion in the encounter deck or discard pile.";
    case SAVAGE_STRIKE:
      return "Play Savage Strike in your basic attack's interrupt window.";
    case COUP_DE_GRACE:
      return coupTargets(s, ports).length
        ? null
        : "Coup de Grâce needs a non-Elite minion with an upgrade attached.";
    case YELLOW_JACKET:
      return ports.hasTrait(s, "hero", "Avenger")
        ? null
        : "Play Yellow Jacket only if you have the Avenger trait.";
    case AIR_COVER:
      return own(s, AIR_COVER).length ? "Max 1 Air Cover per player." : null;
  }
  return null;
}
/** Hunted: search the encounter deck and discard pile for a minion and put
 * it into play engaged with you, committed with the payment. */
export function cwhAdditionalCostOptions(
  s: GameState,
  p: Piece,
): Option[] | null {
  if (p.code !== HUNTED || s.flags[`cwhHunted:${p.id}`] !== undefined)
    return null;
  return minionOptions(s, (m) => [
    H("hunted-cost", {
      eventId: p.id,
      id: m.id,
      playerId: s.activePlayerId,
    }),
  ]);
}
/** Hunted waits in resolving while its additional cost is paid, out of
 * reach of anything that would discard it from the hand. */
export function cwhStagedPlay(s: GameState, p: Piece): boolean {
  return (
    p.code === HUNTED &&
    s.flags[`cwhHunted:${p.id}`] !== undefined &&
    s.resolving.some((q) => q.id === p.id)
  );
}
/** Non-Elite minions with an upgrade attached (Coup de Grâce). */
function coupTargets(s: GameState, ports: CwHeroesPorts) {
  return ports
    .enemies(s, true)
    .filter(
      (t) =>
        s.minions.some((m) => m.id === t.id) &&
        !ports.hasTrait(s, t.id, "Elite") &&
        allInPlay(s).some(
          (q) => q.attachedTo === t.id && card(q).type_code === "upgrade",
        ),
    );
}
export function cwhEvent(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case TOOTH_AND_CLAW:
      return [H("tooth")];
    case FELINE_SENSES:
      return [H("feline")];
    case COUP_DE_GRACE:
      return [H("coup")];
  }
  return null;
}
/** Entry abilities of Tigra's and her starter deck's cards. */
export function cwhEntered(s: GameState, p: Piece): Effect[] {
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return [];
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  switch (p.code) {
    case HUNTED:
      return p.attachedTo ? [] : [H("hunted-attach", { id: p.id, playerId })];
    case MOON_KNIGHT:
      // Forced Response: find a minion, engaged, stunned and confused.
      return [H("moon-knight", { playerId, actorId: playerId })];
    case YELLOW_JACKET:
      return s.player.deck.length
        ? [
            optional(
              name(p),
              "Search the top 5 cards of your deck for an upgrade?",
              [H("yellow-jacket", { actorId: playerId })],
              { actorId: playerId, sourceId: p.id },
            ),
          ]
        : [];
    case AIR_COVER:
      p.counters = 2;
      return [];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Actions and resources
// ---------------------------------------------------------------------------

export function cwhAbilityOptions(
  s: GameState,
  id: string,
  ports: CwHeroesPorts,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  if (["hero", "identity"].includes(id)) {
    // Greer Nelson's Undercover Work (once per round).
    if (
      s.heroId !== TIGRA_ID ||
      s.player.form !== "alter" ||
      identityTextBlank(s) ||
      s.flags.cwhUndercoverRound === s.round ||
      ![...s.player.deck, ...s.player.discard].some((q) => q.code === HUNTED)
    )
      return [];
    return [
      O(
        "undercover",
        "Undercover Work · search your deck and discard pile for Hunted",
        [H("undercover")],
        GREER_NELSON,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  if (
    p.code === PRECINCT_HQ &&
    !p.exhausted &&
    s.player.form === "alter" &&
    ports.schemes(s, false).length
  ) {
    const n = 1 + engaged(s, s.activePlayerId).length;
    return [
      O(
        "precinct",
        `Precinct HQ · remove ${n} threat from a scheme`,
        [E("exhaust", { id }), H("precinct", { amount: n, source: p.id })],
        p.code,
      ),
    ];
  }
  return [];
}
/** Cat's Head Amulet: a physical resource for each minion engaged with you,
 * up to 3. */
export function cwhResourceSources(s: GameState): PaymentSource[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  const n = Math.min(3, engaged(s, s.activePlayerId).length);
  if (!n) return [];
  return own(s, CATS_HEAD_AMULET)
    .filter((p) => !p.exhausted)
    .map((p) => ({
      id: p.id,
      code: p.code,
      name: name(p),
      kind: "ability",
      resources: Array(n).fill("physical"),
      description: `Exhaust Cat's Head Amulet · ${plural(n, "physical resource")}`,
    }));
}
export function cwhSpendResource(s: GameState, id: string): boolean {
  const p = own(s, CATS_HEAD_AMULET).find((q) => q.id === id && !q.exhausted);
  if (!p || deadpoolTriggeredBlocked(s)) return false;
  p.exhausted = true;
  return true;
}

// ---------------------------------------------------------------------------
// Timing windows
// ---------------------------------------------------------------------------

/** Tigra's On the Hunt, after the player phase begins. */
export function cwhPhaseBegan(s: GameState): Effect[] {
  if (
    s.heroId !== TIGRA_ID ||
    s.player.form !== "hero" ||
    identityTextBlank(s) ||
    deadpoolTriggeredBlocked(s) ||
    !engaged(s, s.activePlayerId).length
  )
    return [];
  const n = Math.min(3, engaged(s, s.activePlayerId).length);
  return [
    optional(
      "On the Hunt",
      `Draw ${plural(n, "card")}, 1 for each minion engaged with you?`,
      [H("on-the-hunt")],
      { image: TIGRA_HERO },
    ),
  ];
}
/** Sharp Claws (exhaust) and Savage Strike (from hand) as you make a basic
 * attack. */
export function cwhBasicAttackOptions(
  s: GameState,
  packet: Effect,
  after: Effect[],
  ports: CwHeroesPorts,
): Option[] {
  if (s.player.form !== "hero" || s.player.stunned || !packet.basic) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  const used: string[] = packet.cwhInterrupts || [];
  const out: Option[] = [];
  for (const p of own(s, SHARP_CLAWS))
    if (!p.exhausted && !used.includes(p.id))
      out.push(
        O(
          p.id,
          "Sharp Claws · exhaust: +1 ATK and overkill or piercing for this attack",
          [H("claws", { id: p.id, packet, after })],
          p.code,
        ),
      );
  for (const p of s.player.hand)
    if (
      p.code === SAVAGE_STRIKE &&
      !used.includes(p.id) &&
      ports.canPayCard(s, p)
    )
      out.push(
        O(
          p.id,
          "Savage Strike · +6 ATK and piercing for this attack",
          [H("savage-pay", { id: p.id, packet, after })],
          p.code,
        ),
      );
  return out;
}
/** Cat-Like Reflexes when you would take damage. */
export function cwhDamageOptions(
  s: GameState,
  packet: Effect | undefined,
  amount: number,
  after: Effect[],
): Option[] {
  if (amount <= 0 || s.player.form !== "hero" || s.player.tough) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  return own(s, CAT_LIKE_REFLEXES).map((p) =>
    O(
      p.id,
      `Cat-Like Reflexes · discard: prevent ${Math.min(3, amount)} damage`,
      [H("reflexes", { id: p.id, packet, amount: 3 }), ...after],
      p.code,
    ),
  );
}
/** Hunted: when its minion is defeated, ready Tigra. */
export function cwhMinionDefeated(s: GameState, p: Piece): Effect[] {
  return huntedOn(s, p.id).flatMap((q) => {
    const owner = controller(s, q.id)?.id;
    if (!owner || !alive(s, owner)) return [];
    const view = seatView(s, owner);
    if (view.heroId !== TIGRA_ID || !view.player.exhausted) return [];
    return [
      optional(
        name(q),
        `Ready ${name(TIGRA_HERO)}?`,
        [E("ready", { target: `hero:${owner}` })],
        { actorId: owner, image: q.code },
      ),
    ];
  });
}
/** Air Cover: after a minion enters play. */
export function cwhMinionEntered(s: GameState, m: Piece): Effect[] {
  return playerOrder(s).flatMap((seat) => {
    const view = seatView(s, seat);
    const covers = view.player.inPlay.filter(
      (p) =>
        p.code === AIR_COVER &&
        !p.exhausted &&
        (p.counters || 0) > 0 &&
        !isTextBlank(view, p),
    );
    if (!covers.length || deadpoolTriggeredBlocked(view)) return [];
    const tactics = [...view.player.deck, ...view.player.discard].filter(
      (p) => card(p).type_code === "upgrade" && traitsOf(p).includes("Tactic"),
    );
    if (!tactics.length) return [];
    return [
      optional(
        name(AIR_COVER),
        `Exhaust Air Cover and remove a fuel counter to search for a Tactic upgrade for ${name(m)}?`,
        [H("air-cover", { id: covers[0].id, minion: m.id, actorId: seat.id })],
        { actorId: seat.id, sourceId: covers[0].id },
      ),
    ];
  });
}
/** Two-Gun Kid: his basic attack against 2 enemies. */
export function cwhAllyAttack(
  s: GameState,
  p: Piece,
  amount: number,
  ports: CwHeroesPorts,
): Effect[] | null {
  if (p.code !== TWO_GUN_KID || !live(s, p)) return null;
  if (ports.enemies(s, true).length < 2) return null;
  return [
    E("target", {
      group: "enemy",
      title: name(p),
      action: H("two-gun", { id: p.id, amount }),
    }),
  ];
}

// ---------------------------------------------------------------------------
// Encounter cards: In Too Deep and The Hood's nemesis set
// ---------------------------------------------------------------------------

/** In Too Deep, given to the Greer Nelson player. */
export function cwhObligation(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== IN_TOO_DEEP) return null;
  return [H("obligation", { piece: p, playerId: s.activePlayerId })];
}
function criminalUnderworld(s: GameState): Piece | undefined {
  return s.sideSchemes.find((q) => q.code === CRIMINAL_UNDERWORLD);
}
/** When Revealed abilities and attachments. */
export function cwhEncounter(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case IN_TOO_DEEP:
      return cwhObligation(s, p);
    case HOODS_MANTLE:
      return s.resolving.some((q) => q.id === p.id)
        ? [H("mantle", { piece: p })]
        : [];
    case MADAME_MASQUE:
      return isTextBlank(s, p)
        ? []
        : [H("masque", { playerId: s.activePlayerId })];
  }
  return null;
}
/** Boost abilities. */
export function cwhBoost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== HOODS_MANTLE && p.code !== MADAME_MASQUE) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === HOODS_MANTLE) {
    const activation = s.attack || s.scheming;
    if (activation && !activation.retainedBoostIds?.includes(p.id))
      (activation.retainedBoostIds ||= []).push(p.id);
    return [H("mantle", { piece: p })];
  }
  // Madame Masque: 2 threat on Criminal Underworld, otherwise 2 boost icons.
  if (criminalUnderworld(s)) return [H("underworld", { amount: 2 })];
  const activation = s.attack || s.scheming;
  if (activation)
    (activation.boostValues ||= {})[p.id] = (card(p).boost || 0) + 2;
  return [];
}
/** The Hood and Jigsaw's Forced Responses after their attacks. */
export function cwhAfterAttack(
  s: GameState,
  receipt: {
    token: string;
    attackerId: string;
    damage: number;
    identityDamage: number;
  },
): MutagenForcedResponse[] {
  const p = s.minions.find((m) => m.id === receipt.attackerId);
  if (!p || !live(s, p)) return [];
  if (p.code === THE_HOOD)
    return [
      {
        id: `${receipt.token}:the-hood`,
        sourceId: p.id,
        title: name(p),
        effects: [H("underworld", { amount: 1 })],
      },
    ];
  if (p.code === JIGSAW && receipt.damage + receipt.identityDamage > 0)
    return [
      {
        id: `${receipt.token}:jigsaw`,
        sourceId: p.id,
        title: name(p),
        effects: [H("underworld", { amount: 2 })],
      },
    ];
  return [];
}
/** The Hood's Mantle: after a basic attack against its enemy, spend
 * [energy][physical] to discard it. */
export function cwhAfterBasicAttack(
  s: GameState,
  targetId: string,
  ports: Pick<CwHeroesPorts, "canPay">,
): Effect[] {
  if (s.player.form !== "hero") return [];
  const mantle = s.attachments.find(
    (a) => a.code === HOODS_MANTLE && a.attachedTo === targetId && live(s, a),
  );
  if (!mantle || !ports.canPay(s, 2, ["energy", "physical"])) return [];
  return [
    optional(
      name(mantle),
      `Spend energy and physical to discard ${name(mantle)}?`,
      [H("mantle-pay", { id: mantle.id })],
      { actorId: s.activePlayerId, image: mantle.code },
    ),
  ];
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

function chooseScheme(
  s: GameState,
  ports: CwHeroesPorts,
  title: string,
  amount: number,
  thwart: Record<string, unknown>,
) {
  const list = ports.schemes(s, !!thwart.action);
  if (!list.length) return;
  const effect = (id: string) => E("thwart", { target: id, amount, ...thwart });
  if (list.length === 1) {
    ports.queue(s, effect(list[0].id));
    return;
  }
  ports.choose(
    s,
    title,
    "Choose a scheme.",
    list.map((t) =>
      O(t.id, `${t.label} · remove ${amount} threat`, [effect(t.id)], t.code),
    ),
  );
}
/** Attack-labeled damage to an enemy the player chooses. */
const enemyAttack = (title: string, amount: number) =>
  E("target", {
    group: "enemy",
    title,
    action: E("damage", {
      amount,
      attack: true,
      source: "hero",
      attackInitiated: true,
    }),
  });

export function resolveCwHeroesEffect(
  s: GameState,
  e: Effect,
  ports: CwHeroesPorts,
): boolean {
  if (!e.type.startsWith("cwh:")) return false;
  switch (e.type) {
    case "cwh:on-the-hunt": {
      const n = Math.min(3, engaged(s, s.activePlayerId).length);
      if (n) ports.queue(s, E("draw", { amount: n }));
      break;
    }
    case "cwh:undercover": {
      if (s.flags.cwhUndercoverRound === s.round) break;
      s.flags.cwhUndercoverRound = s.round;
      ports.revealHidden(s);
      const fromDeck = s.player.deck.find((q) => q.code === HUNTED);
      const fromDiscard = s.player.discard.find((q) => q.code === HUNTED);
      const take = (zone: "deck" | "discard") => [
        H("undercover-take", { zone }),
      ];
      if (fromDeck && fromDiscard)
        ports.choose(s, "Undercover Work", "Take Hunted from where?", [
          O("deck", "Hunted · from your deck", take("deck"), HUNTED),
          O(
            "discard",
            "Hunted · from your discard pile",
            take("discard"),
            HUNTED,
          ),
        ]);
      else if (fromDeck || fromDiscard)
        ports.queue(s, ...take(fromDeck ? "deck" : "discard"));
      else ports.shuffleDeck(s);
      break;
    }
    case "cwh:undercover-take": {
      const zone = e.zone === "discard" ? s.player.discard : s.player.deck;
      const i = zone.findIndex((q) => q.code === HUNTED);
      if (i >= 0) {
        s.player.hand.push(zone.splice(i, 1)[0]);
        ports.log(s, "Undercover Work: Hunted is added to your hand.", "good");
      }
      ports.shuffleDeck(s);
      break;
    }
    case "cwh:precinct":
      chooseScheme(s, ports, "Precinct HQ", Number(e.amount), {
        action: false,
        source: e.source,
      });
      break;
    case "cwh:moon-knight": {
      // Search the encounter deck and discard pile for a minion.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      ports.revealHidden(s);
      const options = minionOptions(s, (m) => [
        H("moon-knight-take", { id: m.id, playerId }),
      ]);
      if (!options.length) {
        ports.shuffleEncounter(s);
        ports.log(s, "Moon Knight: there is no minion to find.");
        break;
      }
      if (options.length === 1) ports.queue(s, ...options[0].effects);
      else
        ports.choose(
          s,
          name(MOON_KNIGHT),
          "Put a minion into play engaged with you; it is stunned and confused.",
          options,
        );
      break;
    }
    case "cwh:moon-knight-take": {
      const playerId = String(e.playerId);
      const m = findableMinions(s).find((q) => q.id === e.id);
      ports.shuffleEncounter(s);
      if (!m || !alive(s, playerId)) break;
      ports.putMinion(s, m, playerId);
      ports.queue(
        s,
        E("status", { target: m.id, status: "stunned" }),
        E("status", { target: m.id, status: "confused" }),
      );
      ports.log(
        s,
        `Moon Knight: ${name(m)} engages ${ports.heroName(s, playerId)}, stunned and confused.`,
        "good",
      );
      break;
    }
    case "cwh:hunted-cost": {
      // Hunted's additional cost, paid while the card waits in resolving.
      const playerId = String(e.playerId);
      const m = findableMinions(s).find((q) => q.id === e.id);
      ports.revealHidden(s);
      ports.shuffleEncounter(s);
      s.flags[`cwhHunted:${e.eventId}`] = m?.id || "none";
      if (!m) break;
      ports.putMinion(s, m, playerId);
      ports.log(
        s,
        `Hunted: ${name(m)} enters play engaged with ${ports.heroName(s, playerId)}.`,
      );
      break;
    }
    case "cwh:hunted-attach": {
      const p = allInPlay(s).find((q) => q.id === e.id);
      if (!p || p.attachedTo) break;
      const target = String(s.flags[`cwhHunted:${p.id}`] || "");
      delete s.flags[`cwhHunted:${p.id}`];
      const m = s.minions.find((q) => q.id === target);
      if (!m || !ports.canAttach(s, p, m.id)) {
        ports.log(s, "Hunted has no minion to attach to.");
        ports.discardPiece(s, p.id);
        break;
      }
      p.attachedTo = m.id;
      ports.queue(s, E("status", { target: m.id, status: "stunned" }));
      ports.log(s, `Hunted attaches to ${name(m)}, which is stunned.`, "good");
      break;
    }
    case "cwh:claws": {
      const p = own(s, SHARP_CLAWS).find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p || p.exhausted) {
        ports.queue(s, packet, ...after);
        break;
      }
      p.exhausted = true;
      const used = [...(packet.cwhInterrupts || []), p.id];
      const bonus = (keyword: "overkill" | "piercing") => [
        {
          ...packet,
          amount: Number(packet.amount || 0) + 1,
          gmwBasicBonus: Number(packet.gmwBasicBonus || 0) + 1,
          [keyword]: true,
          cwhInterrupts: used,
        },
        ...after,
      ];
      ports.choose(s, "Sharp Claws", "This attack gains:", [
        O("overkill", "Overkill", bonus("overkill"), SHARP_CLAWS),
        O("piercing", "Piercing", bonus("piercing"), SHARP_CLAWS),
      ]);
      break;
    }
    case "cwh:savage-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === SAVAGE_STRIKE,
      );
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p) {
        ports.queue(s, packet, ...after);
        break;
      }
      ports.queue(
        s,
        E("payRequest", {
          title: name(p),
          cost: ports.cardCost(s, p),
          piece: p,
          cancelable: false,
          after: [
            E("resolveHandEvent", {
              id: p.id,
              after: [],
              continuation: [H("savage", { id: p.id, packet, after })],
            }),
          ],
        }),
      );
      break;
    }
    case "cwh:savage": {
      const packet = e.packet as Effect;
      ports.queue(
        s,
        {
          ...packet,
          amount: Number(packet.amount || 0) + 6,
          gmwBasicBonus: Number(packet.gmwBasicBonus || 0) + 6,
          piercing: true,
          cwhInterrupts: [...(packet.cwhInterrupts || []), e.id],
        },
        ...((e.after as Effect[]) || []),
      );
      break;
    }
    case "cwh:reflexes": {
      // Discard Cat-Like Reflexes: prevent 3 of that damage.
      const p = own(s, CAT_LIKE_REFLEXES).find((q) => q.id === e.id);
      if (!p) break;
      ports.discardPiece(s, p.id);
      const n = Number(e.amount) || 0;
      ports.queue(s, E("ms:prevent-damage", { packet: e.packet, amount: n }));
      ports.log(s, `Cat-Like Reflexes prevents ${n} damage.`, "good");
      const minions = engaged(s, s.activePlayerId).filter((m) =>
        ports.canStatus(s, m.id, "confused"),
      );
      if (minions.length)
        ports.choose(
          s,
          name(CAT_LIKE_REFLEXES),
          "You may confuse a minion engaged with you.",
          [
            ...minions.map((m) =>
              O(
                m.id,
                `Confuse ${name(m)}`,
                [E("status", { target: m.id, status: "confused" })],
                m.code,
              ),
            ),
            O("pass", "Do not confuse a minion", []),
          ],
        );
      break;
    }
    case "cwh:tooth":
      // Deal 4 damage to an enemy, twice.
      ports.attack(
        s,
        [enemyAttack("Tooth and Claw", 4), enemyAttack("Tooth and Claw", 4)],
        [],
      );
      break;
    case "cwh:feline": {
      // Remove 3 threat; if it removes the last threat, stun a minion.
      const list = ports.schemes(s, true);
      if (!list.length) break;
      const thwart = (id: string) =>
        E("thwart", {
          target: id,
          amount: 3,
          action: true,
          afterResolved: [H("feline-after")],
        });
      if (list.length === 1) ports.queue(s, thwart(list[0].id));
      else
        ports.choose(
          s,
          name(FELINE_SENSES),
          "Choose a scheme.",
          list.map((t) =>
            O(t.id, `${t.label} · remove 3 threat`, [thwart(t.id)], t.code),
          ),
        );
      break;
    }
    case "cwh:feline-after": {
      if (!e.lastThreatRemoved || !(Number(e.removed) > 0)) break;
      const minions = s.minions.filter((m) =>
        ports.canStatus(s, m.id, "stunned"),
      );
      if (!minions.length) break;
      if (minions.length === 1) {
        ports.queue(
          s,
          E("status", { target: minions[0].id, status: "stunned" }),
        );
        break;
      }
      ports.choose(
        s,
        name(FELINE_SENSES),
        "Stun a minion.",
        minions.map((m) =>
          O(
            m.id,
            name(m),
            [E("status", { target: m.id, status: "stunned" })],
            m.code,
          ),
        ),
      );
      break;
    }
    case "cwh:coup": {
      const list = coupTargets(s, ports);
      if (!list.length) break;
      const defeat = (id: string) => [H("coup-defeat", { target: id })];
      if (list.length === 1) {
        ports.attack(s, defeat(list[0].id), []);
        break;
      }
      ports.choose(
        s,
        name(COUP_DE_GRACE),
        "Defeat a non-Elite minion with an upgrade attached.",
        list.map((t) =>
          O(t.id, t.label, [H("coup-attack", { target: t.id })], t.code),
        ),
      );
      break;
    }
    case "cwh:coup-attack":
      ports.attack(s, [H("coup-defeat", { target: e.target })], []);
      break;
    case "cwh:coup-defeat": {
      // Its "When Defeated" abilities are ignored.
      const m = s.minions.find((q) => q.id === e.target);
      if (!m || ports.hasTrait(s, m.id, "Elite")) break;
      (m as Piece & { cwhIgnoreText?: boolean }).cwhIgnoreText = true;
      ports.defeat(s, m.id, "hero");
      ports.queue(s, H("coup-clear", { id: m.id }));
      ports.log(s, `Coup de Grâce defeats ${name(m)}.`, "good");
      break;
    }
    case "cwh:coup-clear": {
      const zones = [
        s.minions,
        s.encounter.discard,
        s.encounter.deck,
        s.victoryDisplay || [],
        s.removed,
      ];
      for (const zone of zones)
        for (const p of zone)
          if (p.id === e.id)
            delete (p as Piece & { cwhIgnoreText?: boolean }).cwhIgnoreText;
      break;
    }
    case "cwh:yellow-jacket": {
      ports.revealHidden(s);
      const top = s.player.deck.slice(0, 5);
      const upgrades = top.filter((q) => card(q).type_code === "upgrade");
      if (!upgrades.length) {
        ports.log(s, "Yellow Jacket: no upgrade among the top 5 cards.");
        break;
      }
      ports.choose(
        s,
        name(YELLOW_JACKET),
        "Add an upgrade from the top 5 cards of your deck to your hand.",
        [
          ...upgrades.map((q) =>
            O(q.id, name(q), [H("yellow-take", { id: q.id })], q.code),
          ),
          O("pass", "Take nothing", []),
        ],
      );
      break;
    }
    case "cwh:yellow-take": {
      const i = s.player.deck.findIndex((q) => q.id === e.id);
      if (i >= 0 && i < 5) s.player.hand.push(s.player.deck.splice(i, 1)[0]);
      break;
    }
    case "cwh:air-cover": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      const m = s.minions.find((q) => q.id === e.minion);
      if (!p || p.exhausted || (p.counters || 0) <= 0) break;
      p.exhausted = true;
      p.counters -= 1;
      ports.revealHidden(s);
      const tactics = [...s.player.deck, ...s.player.discard].filter(
        (q) =>
          card(q).type_code === "upgrade" &&
          traitsOf(q).includes("Tactic") &&
          (!m || ports.canAttach(s, q, m.id)),
      );
      if (p.counters <= 0) {
        ports.discardPiece(s, p.id);
        ports.log(s, "Air Cover has no fuel left and is discarded.");
      }
      if (!tactics.length) {
        ports.shuffleDeck(s);
        break;
      }
      ports.choose(s, name(AIR_COVER), "Add a Tactic upgrade to your hand.", [
        ...tactics.map((q) =>
          O(
            q.id,
            `${name(q)} · from your ${s.player.deck.includes(q) ? "deck" : "discard pile"}`,
            [H("air-take", { id: q.id })],
            q.code,
          ),
        ),
        O("pass", "Take nothing", [H("air-take", { id: "" })]),
      ]);
      break;
    }
    case "cwh:air-take": {
      for (const zone of [s.player.deck, s.player.discard]) {
        const i = zone.findIndex((q) => q.id === e.id);
        if (i >= 0) {
          s.player.hand.push(zone.splice(i, 1)[0]);
          break;
        }
      }
      ports.shuffleDeck(s);
      break;
    }
    case "cwh:two-gun": {
      // Choose a second enemy for the same basic attack.
      const first = String(e.target);
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) break;
      const attack = (second?: string) => [
        E("allyAction", {
          id: p.id,
          kind: "attack",
          attack: true,
          action: false,
          amount: e.amount,
          target: first,
        }),
        ...(second && !p.stunned
          ? [
              E("damage", {
                target: second,
                amount: e.amount,
                attack: true,
                source: p.id,
                attackInitiated: true,
              }),
            ]
          : []),
      ];
      const others = ports.enemies(s, true).filter((t) => t.id !== first);
      ports.choose(s, name(p), "Choose a second enemy for this attack.", [
        ...others.map((t) => O(t.id, t.label, attack(t.id), t.code)),
        O("one", "Attack only one enemy", attack()),
      ]);
      break;
    }
    case "cwh:obligation": {
      // In Too Deep: flip and exhaust to remove it, or each minion engaged
      // with you activates against you (surge if none does).
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const options: Option[] = [];
      if (
        !s.player.exhausted &&
        (s.player.form === "alter" || ports.canFlip(s))
      )
        options.push(
          O(
            "resolve",
            `Change to ${name(GREER_NELSON)} and exhaust: remove In Too Deep from the game`,
            [E("settle", { piece: p })],
          ),
        );
      options.push(
        O("penalty", "Each minion engaged with you activates against you", [
          H("in-too-deep", { piece: p, playerId }),
        ]),
      );
      ports.choose(s, name(p), "Choose one.", options);
      break;
    }
    case "cwh:in-too-deep": {
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const minions = engaged(s, playerId);
      for (const m of [...minions].reverse())
        ports.queue(
          s,
          H("activate-minion", { id: m.id, playerId, actorId: playerId }),
        );
      if (!minions.length) ports.queue(s, E("surge", { sourceCode: p.code }));
      ports.queue(s, E("discardEncounter", { piece: p }));
      break;
    }
    case "cwh:activate-minion": {
      const m = s.minions.find((q) => q.id === e.id);
      if (!m || !alive(s, String(e.playerId))) break;
      ports.activate(s, {
        enemyId: m.id,
        playerId: String(e.playerId),
        kind:
          seatView(s, String(e.playerId)).player.form === "hero"
            ? "attack"
            : "scheme",
        modifier: 0,
      });
      break;
    }
    case "cwh:underworld": {
      // Place threat on the Criminal Underworld side scheme.
      const scheme = criminalUnderworld(s);
      if (!scheme) break;
      ports.queue(s, E("threat", { target: scheme.id, amount: e.amount }));
      ports.log(
        s,
        `${plural(Number(e.amount), "threat")} on Criminal Underworld.`,
        "bad",
      );
      break;
    }
    case "cwh:masque": {
      // 2 threat on Criminal Underworld; otherwise find and reveal it.
      if (criminalUnderworld(s)) {
        ports.queue(s, H("underworld", { amount: 2 }));
        break;
      }
      ports.revealHidden(s);
      const zones = [s.encounter.deck, s.encounter.discard];
      let found: Piece | undefined;
      for (const zone of zones) {
        const i = zone.findIndex((q) => q.code === CRIMINAL_UNDERWORLD);
        if (i >= 0) {
          found = zone.splice(i, 1)[0];
          break;
        }
      }
      ports.shuffleEncounter(s);
      if (found) ports.reveal(s, found, String(e.playerId));
      break;
    }
    case "cwh:mantle": {
      // Attach to The Hood, otherwise to the villain. A revealed attachment
      // is already among the attachments; both reveal passes can queue this.
      const p = e.piece as Piece;
      const existing = s.attachments.find((q) => q.id === p.id);
      if (existing?.attachedTo) break;
      const hood = s.minions.find((m) => m.code === THE_HOOD);
      const target = hood?.id || s.villain?.id;
      if (!target) break;
      s.resolving = s.resolving.filter((q) => q.id !== p.id);
      if (existing) existing.attachedTo = target;
      else ports.attach(s, p, target);
      ports.log(
        s,
        `The Hood's Mantle attaches to ${hood ? name(hood) : name(s.villain)}.`,
        "bad",
      );
      break;
    }
    case "cwh:mantle-pay": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) break;
      ports.pay(
        s,
        2,
        ["energy", "physical"],
        [
          E("discardPiece", { id: p.id }),
          H("log", { text: `${name(p)} is discarded.` }),
        ],
        name(p),
        true,
      );
      break;
    }
    case "cwh:log":
      ports.log(s, String(e.text), e.kind || "info");
      break;
    default:
      return false;
  }
  return true;
}

/** The transferred card keeps no other copy for that player (Max 1 per
 * player): Aggressive Conditioning. */
export function cwhAnyPlayerControl(s: GameState, p: Piece): boolean {
  return p.code === AGGRESSIVE_CONDITIONING && s.playerCount > 1;
}
