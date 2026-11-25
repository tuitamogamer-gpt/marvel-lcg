/**
 * Silk, from her hero pack: Silk and Cindy Moon with the encounter cards
 * tucked under her identity, her eleven signature cards, Silk Sense Overload
 * and Morlun's nemesis set, with the pack's player cards: the protection and
 * basic cards of her starter deck, Spider-Man 2099, Spider-Woman and Quick
 * Quip.
 *
 * Rules: the printed card texts and the pack's rules insert. A tucked card is
 * placed faceup under another card and is not in play; when that card leaves
 * play, the cards tucked under it are discarded. Any identity can have
 * encounter cards tucked under it (Hunting the Spider-Bride tucks itself
 * under the identity of the player who reveals it); Silk keeps no more than
 * 4, and when a fifth arrives her player discards all but 4. Discarding a
 * card from under an identity puts it in the encounter discard pile. A card
 * tucked or discarded "by a player card effect" is one that a player card
 * (an identity included) moves: Silk Sense Overload takes the former,
 * Hunting the Spider-Bride answers the latter. Team-Up (Cindy Moon and Peter
 * Parker): Investigative Journalism can be played only while a friendly
 * character named Cindy Moon and one named Peter Parker are in play (an
 * identity in that form, or an ally by title or subtitle). Not Today!,
 * Spider-Man and Across the Spider-Verse reprint 38016, 27049 and 27018 and
 * resolve through those rules codes.
 */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type {
  MutagenActivation,
  MutagenEnginePorts,
} from "./mutagen-formula.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

export const SILK_ID = "silk";
export const SILK_HERO = "52001a";
export const CINDY_MOON = "52001b";
export const SMOOTH_AS_SILK = "52002";
export const SWINGING_SILK_KICK = "52003";
export const WALLCRAWL = "52004";
export const GET_THE_SCOOP = "52005";
export const ALBERT_MOON = "52006";
export const JONAH_JAMESON = "52007";
export const EIDETIC_MEMORY = "52008";
export const ORGANIC_WEBBING = "52009";
export const OUTWIT = "52010";
export const SPIDER_CLAWS = "52011";
export const SPIDER_REFLEXES = "52012";
export const SILK_SENSE_OVERLOAD = "52028";
export const MORLUN = "52029";
export const THE_GREAT_HUNT = "52030";
export const HUNTING_THE_SPIDER_BRIDE = "52031";
// The pack's protection, basic and other aspect cards.
export const SCARLET_SPIDER = "52013";
export const SPIDER_BYTE = "52014";
export const NOT_TODAY = "52015";
export const STOP_HITTING_YOURSELF = "52016";
export const DR_SINCLAIR = "52017";
export const ENERGY_SHIELD = "52018";
export const READY_FOR_A_FIGHT = "52019";
export const STUN_GUN = "52020";
export const MADAME_WEB = "52021";
export const SPIDER_MAN_ALLY = "52022";
export const ACROSS_THE_SPIDER_VERSE = "52023";
export const INVESTIGATIVE_JOURNALISM = "52024";
export const SPIDER_MAN_2099 = "52032";
export const SPIDER_WOMAN_ALLY = "52033";
export const QUICK_QUIP = "52034";
/** Silk keeps no more than 4 tucked cards. */
export const SILK_TUCK_LIMIT = 4;

/** Exact reprints that resolve through the native rules code. */
export const SILK_REPRINTS: readonly (readonly [string, string])[] = [
  [NOT_TODAY, "38016"],
  [SPIDER_MAN_ALLY, "27049"],
  [ACROSS_THE_SPIDER_VERSE, "27018"],
];
export const SILK_SCRIPT_CODES: readonly string[] = [
  SILK_HERO,
  CINDY_MOON,
  SMOOTH_AS_SILK,
  SWINGING_SILK_KICK,
  WALLCRAWL,
  GET_THE_SCOOP,
  ALBERT_MOON,
  JONAH_JAMESON,
  EIDETIC_MEMORY,
  ORGANIC_WEBBING,
  OUTWIT,
  SPIDER_CLAWS,
  SPIDER_REFLEXES,
  SILK_SENSE_OVERLOAD,
  MORLUN,
  THE_GREAT_HUNT,
  HUNTING_THE_SPIDER_BRIDE,
];
export const SILK_PACK_SCRIPT_CODES: readonly string[] = [
  SCARLET_SPIDER,
  SPIDER_BYTE,
  STOP_HITTING_YOURSELF,
  DR_SINCLAIR,
  ENERGY_SHIELD,
  READY_FOR_A_FIGHT,
  STUN_GUN,
  MADAME_WEB,
  INVESTIGATIVE_JOURNALISM,
  SPIDER_MAN_2099,
  SPIDER_WOMAN_ALLY,
  QUICK_QUIP,
];
export const SILK_ALL_SCRIPT_CODES: readonly string[] = [
  ...SILK_SCRIPT_CODES,
  ...SILK_PACK_SCRIPT_CODES,
  ...SILK_REPRINTS.map(([code]) => code),
];

/** The activation Ready for a Fight or Investigative Journalism answers. */
export type SilkSchemeRequest = MutagenActivation & { extra?: string };
export interface SilkTarget {
  id: string;
  label: string;
  code?: string;
}
export interface SilkPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** A deck is searched: hidden information is revealed first. */
  revealHidden(s: GameState): void;
  /** Shuffle the active player's deck. */
  shuffleDeck(s: GameState): void;
  enemies(s: GameState, attack: boolean): SilkTarget[];
  schemes(s: GameState, thwart: boolean): SilkTarget[];
  /** Resolve attack effects; a stunned identity removes its stun instead. */
  attack(s: GameState, effects: Effect[], after: Effect[]): void;
  heroName(s: GameState, playerId: string): string;
  hasTrait(s: GameState, id: string, trait: string): boolean;
  canStatus(
    s: GameState,
    id: string,
    status: "stunned" | "confused" | "tough",
  ): boolean;
  /** The active identity's maximum hit points. */
  maxHP(s: GameState): number;
  /** The active identity's REC. */
  recover(s: GameState): number;
  removeFromGame(s: GameState, id: string): void;
  /** Take a revealed card out of its resolution without discarding it. */
  cancelReveal(s: GameState, p: Piece): void;
  /** The top card of the encounter deck, taken out of it (not revealed). */
  takeEncounterTop(s: GameState): Piece | undefined;
  /** Return an ally in play to its owner's hand. */
  returnToHand(s: GameState, id: string): void;
  /** Put a player side scheme from the active player's deck or discard pile
   * into play. */
  putPlayerScheme(s: GameState, p: Piece): void;
  /** The enemy that would scheme attacks the active player instead. */
  attackInstead(s: GameState, request: SilkSchemeRequest): void;
  /** The enemy's activation is canceled. */
  cancelActivation(s: GameState, request: SilkSchemeRequest): void;
  /** The active identity can change to hero form now. */
  canFlipToHero(s: GameState): boolean;
  /** The card code of the player's identity in its current form. */
  identityCode(s: GameState, playerId: string): string;
  cardCost(s: GameState, p: Piece): number;
  canPayCard(s: GameState, p: Piece): boolean;
  /** A seeded random number in [0, 1). */
  random(s: GameState): number;
}

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const S = (type: string, args: Record<string, unknown> = {}) =>
  E(`silk:${type}`, args);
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
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  extra: Record<string, unknown> = {},
) => E("optional", { title, text, effects, ...extra });
const setOf = (p: Piece | string) => card(p).set_code || "";
const setName = (code: string) =>
  code
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
/** A tucked card keeps only its identity: it is not in play. */
const clean = (p: Piece): Piece => ({
  id: p.id,
  code: p.code,
  exhausted: false,
  damage: 0,
  counters: 0,
  tough: false,
  stunned: false,
  confused: false,
});

// ---------------------------------------------------------------------------
// Tucked cards
// ---------------------------------------------------------------------------

/** The encounter cards tucked under this player's identity. */
export function silkTucked(
  s: GameState,
  playerId: string = s.activePlayerId,
): Piece[] {
  if (!alive(s, playerId)) return [];
  return seatView(s, playerId).player.encounterTucked || [];
}
/** Every encounter card tucked under each identity. */
export function silkTuckedTotal(s: GameState): number {
  return playerOrder(s).reduce(
    (n, seat) => n + (seatView(s, seat).player.encounterTucked?.length || 0),
    0,
  );
}
/** A Silk identity whose printed text is active (either form). */
function silkIdentity(view: GameState): boolean {
  return view.heroId === SILK_ID && !identityTextBlank(view);
}
/** Silk in hero form, able to use her triggered abilities. */
function silkHero(view: GameState): boolean {
  return (
    silkIdentity(view) &&
    view.player.form === "hero" &&
    !deadpoolTriggeredBlocked(view)
  );
}
/** The encounter set of an enemy or scheme target. */
function targetSet(s: GameState, id: string): string {
  if (id === "main" || id === `main:${s.scheme?.code}`)
    return setOf(s.scheme.code);
  if (s.villain && id === s.villain.id) return setOf(s.villain);
  const p =
    s.minions.find((q) => q.id === id) ||
    s.sideSchemes.find((q) => q.id === id) ||
    allInPlay(s).find((q) => q.id === id);
  return p ? setOf(p) : "";
}
/** The cards tucked under this player's identity from the target's set. */
function matching(s: GameState, playerId: string, id: string): Piece[] {
  const set = targetSet(s, id);
  return set ? silkTucked(s, playerId).filter((p) => setOf(p) === set) : [];
}
/** Silk Sense Overload in this player's area. */
function overloadOf(s: GameState, playerId: string): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  const view = seatView(s, playerId);
  return view.player.inPlay.find(
    (q) => q.code === SILK_SENSE_OVERLOAD && live(view, q),
  );
}
/** Tuck a card that has left its zone under the player's identity. A player
 * card effect's tuck goes under Silk Sense Overload instead. */
function tuckNow(
  s: GameState,
  ports: SilkPorts,
  p: Piece,
  playerId: string,
  byPlayer: boolean,
) {
  const view = seatView(s, playerId);
  const overload = byPlayer ? overloadOf(s, playerId) : undefined;
  if (overload) {
    const under = (overload.silkTucked ||= []);
    under.push(clean(p));
    ports.log(
      s,
      `Silk Sense Overload: ${name(p)} is tucked under it instead.`,
      "bad",
    );
    if (under.length >= 2)
      ports.queue(
        s,
        optional(
          name(overload),
          under.length >= 3
            ? `${plural(under.length, "card")} are tucked under Silk Sense Overload: remove it from the game?`
            : "2 cards are tucked under Silk Sense Overload: discard it?",
          [
            S("overload-leave", {
              id: overload.id,
              playerId,
              remove: under.length >= 3,
            }),
          ],
          { actorId: playerId, image: overload.code },
        ),
      );
    return;
  }
  const tucked = (view.player.encounterTucked ||= []);
  tucked.push(clean(p));
  ports.log(
    s,
    `${name(p)} is tucked under ${ports.heroName(s, playerId)}.`,
    byPlayer ? "good" : "bad",
  );
  if (silkIdentity(view) && tucked.length > SILK_TUCK_LIMIT)
    ports.queue(s, S("limit", { playerId, actorId: playerId }));
}
/** Discard a card from under an identity. After a player card effect
 * discards Hunting the Spider-Bride, that identity takes 2 damage. */
function discardTucked(
  s: GameState,
  ports: SilkPorts,
  playerId: string,
  id: string,
  byPlayer: boolean,
): Piece | undefined {
  if (!alive(s, playerId)) return undefined;
  const tucked = seatView(s, playerId).player.encounterTucked || [];
  const i = tucked.findIndex((q) => q.id === id);
  if (i < 0) return undefined;
  const [p] = tucked.splice(i, 1);
  s.encounter.discard.push(p);
  ports.log(
    s,
    `${name(p)} is discarded from under ${ports.heroName(s, playerId)}.`,
  );
  if (byPlayer && p.code === HUNTING_THE_SPIDER_BRIDE)
    ports.queue(
      s,
      E("damage", {
        target: "hero",
        amount: 2,
        actorId: playerId,
        source: p.id,
      }),
    );
  return p;
}
/** Choose a tucked card to discard, then continue. */
function chooseTucked(
  s: GameState,
  ports: SilkPorts,
  playerId: string,
  title: string,
  text: string,
  pieces: Piece[],
  then: (p: Piece) => Effect[],
) {
  if (pieces.length === 1) {
    ports.queue(s, ...then(pieces[0]));
    return;
  }
  ports.choose(
    s,
    title,
    text,
    pieces.map((p) => O(p.id, name(p), then(p), p.code)),
  );
}
const discardEffect = (playerId: string, id: string) =>
  S("discard-tucked", { playerId, id, byPlayer: true, actorId: playerId });

// ---------------------------------------------------------------------------
// Constant abilities
// ---------------------------------------------------------------------------

/** Organic Webbing: Silk gets +1 THW. */
export function silkHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  if (s.player.form !== "hero" || s.heroId !== SILK_ID) return stats;
  const n = own(s, ORGANIC_WEBBING).length;
  return n ? { ...stats, thwart: stats.thwart + n } : stats;
}
/** Organic Webbing: Silk gains the Aerial trait until the end of the round. */
export function silkHasTrait(
  s: GameState,
  target: string,
  trait: string,
): boolean {
  if (trait.replace(/\.$/, "") !== "Aerial") return false;
  const playerId =
    target === "hero"
      ? s.activePlayerId
      : target.startsWith("hero:")
        ? target.slice(5)
        : "";
  if (!playerId || !alive(s, playerId)) return false;
  const view = seatView(s, playerId);
  return (
    view.heroId === SILK_ID &&
    view.player.form === "hero" &&
    view.flags.silkAerialRound === view.round
  );
}
/** Morlun gets +1 SCH and +1 ATK for each encounter card tucked under each
 * identity. */
export function silkEnemyStat(
  s: GameState,
  p: Piece,
  _stat: "attack" | "scheme",
): number {
  if (p.code !== MORLUN || !s.minions.some((m) => m.id === p.id)) return 0;
  return live(s, p) ? silkTuckedTotal(s) : 0;
}
/** Spider-Byte costs 1 less for each Tech card you control. */
export function silkCostModifier(
  s: GameState,
  c: Card,
  hasTrait: (id: string, trait: string) => boolean,
): number {
  if (c.code !== SPIDER_BYTE) return 0;
  const tech = s.player.inPlay.filter((p) => hasTrait(p.id, "Tech")).length;
  return -Math.min(card(c.code).cost || 0, tech);
}
/** Requirement: the listed resources must be spent while paying. */
export function silkRequirements(p: Piece | string): Resource[] {
  const code = typeof p === "string" ? p : p.code;
  if (code === READY_FOR_A_FIGHT) return ["physical"];
  if (code === QUICK_QUIP) return ["mental"];
  return [];
}

// ---------------------------------------------------------------------------
// Team-Up (Cindy Moon and Peter Parker)
// ---------------------------------------------------------------------------

/** A friendly character named Cindy Moon and one named Peter Parker: an
 * identity is named for its current form, an ally by title or subtitle. */
export function silkTeamUp(
  s: GameState,
  heroName: (s: GameState, playerId: string) => string,
): boolean {
  const names = new Set<string>();
  for (const seat of playerOrder(s)) names.add(heroName(s, seat.id));
  for (const p of allInPlay(s)) {
    const c = card(p) as Card & { subname?: string };
    if (c.type_code !== "ally" || c.faction_code === "encounter") continue;
    names.add(c.name);
    if (c.subname) names.add(c.subname);
  }
  return names.has("Cindy Moon") && names.has("Peter Parker");
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

/** Encounter enemies and schemes: Smooth as Silk's choices. */
function encounterTargets(s: GameState, ports: SilkPorts): SilkTarget[] {
  return [...ports.enemies(s, false), ...ports.schemes(s, false)].filter(
    (t) => {
      const p = s.sideSchemes.find((q) => q.id === t.id);
      return !p || card(p).type_code !== "player_side_scheme";
    },
  );
}
/** Web-Warrior characters the active player controls. */
function webWarriors(
  s: GameState,
  ports: SilkPorts,
): { id: string; label: string; code: string }[] {
  const out: { id: string; label: string; code: string }[] = [];
  if (s.player.form === "hero" && ports.hasTrait(s, "hero", "Web-Warrior"))
    out.push({
      id: "hero",
      label: ports.heroName(s, s.activePlayerId),
      code: ports.identityCode(s, s.activePlayerId),
    });
  for (const p of s.player.inPlay)
    if (card(p).type_code === "ally" && ports.hasTrait(s, p.id, "Web-Warrior"))
      out.push({ id: p.id, label: name(p), code: p.code });
  return out;
}
export function silkPlayRestriction(
  s: GameState,
  p: Piece,
  ports: SilkPorts,
): string | null {
  switch (p.code) {
    case STOP_HITTING_YOURSELF:
      return `Play ${name(p)} after you defend against an enemy attack and take no damage.`;
    case INVESTIGATIVE_JOURNALISM:
      return `Play ${name(p)} when an enemy would scheme.`;
    case READY_FOR_A_FIGHT:
      return own(s, READY_FOR_A_FIGHT).length
        ? "Max 1 Ready for a Fight per player."
        : null;
    case SMOOTH_AS_SILK:
      return encounterTargets(s, ports).length
        ? null
        : "Smooth as Silk needs an enemy or scheme in play.";
    case QUICK_QUIP:
      return webWarriors(s, ports).length
        ? null
        : "Quick Quip needs a Web-Warrior character you control.";
  }
  return null;
}
/** Quick Quip: deal 1 damage to a Web-Warrior character you control,
 * committed with the payment. */
export function silkAdditionalCostOptions(
  s: GameState,
  p: Piece,
  ports: SilkPorts,
): Option[] | null {
  if (p.code !== QUICK_QUIP || s.flags[`silkQuip:${p.id}`]) return null;
  return webWarriors(s, ports).map((t) =>
    O(
      `quip:${t.id}`,
      `Deal 1 damage to ${t.label}`,
      [S("quip-cost", { eventId: p.id, target: t.id })],
      t.code,
    ),
  );
}
export function silkEvent(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case SMOOTH_AS_SILK:
      return [S("smooth", { playerId: s.activePlayerId })];
    case SWINGING_SILK_KICK:
      return [S("kick", { playerId: s.activePlayerId })];
    case WALLCRAWL:
      return [S("wallcrawl", { playerId: s.activePlayerId })];
    case QUICK_QUIP:
      return [S("quip", { eventId: p.id })];
  }
  return null;
}
/** Where an upgrade of this pack attaches: Energy Shield, to an identity
 * (the engine's damage interrupts are offered for identities). */
export function silkAttachmentTargets(
  s: GameState,
  p: Piece,
  ports: Pick<SilkPorts, "heroName" | "identityCode">,
): SilkTarget[] | null {
  if (p.code !== ENERGY_SHIELD) return null;
  return playerOrder(s)
    .filter(
      (seat) =>
        !allInPlay(s).some(
          (q) =>
            q.code === ENERGY_SHIELD &&
            q.id !== p.id &&
            (q.attachedTo === `hero:${seat.id}` ||
              (q.attachedTo === "hero" && controller(s, q.id)?.id === seat.id)),
        ),
    )
    .map((seat) => ({
      id: seat.id === s.activePlayerId ? "hero" : `hero:${seat.id}`,
      label: ports.heroName(s, seat.id),
      code: ports.identityCode(s, seat.id),
    }));
}
/** Entry abilities of the pack's cards. */
export function silkEntered(s: GameState, p: Piece): Effect[] {
  // Uses: the counters are placed as the card enters play.
  if (p.code === STUN_GUN && !p.counters) p.counters = 2;
  const playerId = controller(s, p.id)?.id || s.activePlayerId;
  const out: Effect[] = [];
  // Spider-Woman: after a Web-Warrior ally (this one too) enters play.
  if (card(p).type_code === "ally" && traitsOf(p).includes("Web-Warrior"))
    for (const seat of playerOrder(s)) {
      const view = seatView(s, seat);
      if (deadpoolTriggeredBlocked(view)) continue;
      for (const q of view.player.inPlay)
        if (q.code === SPIDER_WOMAN_ALLY && live(view, q))
          out.push(
            optional(
              name(q),
              `${name(p)} enters play: deal 1 damage to an enemy?`,
              [
                E("target", {
                  group: "enemy",
                  title: name(q),
                  action: E("damage", { amount: 1, source: q.id }),
                }),
              ],
              { actorId: seat.id, sourceId: q.id },
            ),
          );
    }
  if (!live(s, p) || deadpoolTriggeredBlocked(s)) return out;
  if (p.code === MADAME_WEB && s.encounter.deck.length)
    out.push(
      optional(
        name(p),
        "Look at the top cards of the encounter deck, 1 for each Web-Warrior card you control?",
        [S("web-look", { playerId, actorId: playerId })],
        { actorId: playerId, sourceId: p.id },
      ),
    );
  return out;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export function silkAbilityOptions(
  s: GameState,
  id: string,
  ports: SilkPorts,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  if (["hero", "identity"].includes(id)) {
    // Cindy Moon: discard a card tucked here → draw 2 cards (once per round).
    if (
      s.heroId !== SILK_ID ||
      s.player.form !== "alter" ||
      identityTextBlank(s) ||
      s.flags.silkCindyRound === s.round ||
      !silkTucked(s).length
    )
      return [];
    return [
      O(
        "silk-cindy",
        "Cindy Moon · discard a tucked card: draw 2 cards",
        [S("cindy", { playerId: s.activePlayerId })],
        CINDY_MOON,
      ),
    ];
  }
  // Get the Scoop: any player may trigger its Alter-Ego Action.
  const scoop = s.sideSchemes.find((q) => q.id === id);
  if (scoop) {
    if (
      scoop.code !== GET_THE_SCOOP ||
      !live(s, scoop) ||
      s.player.form !== "alter" ||
      s.player.exhausted ||
      !(scoop.counters > 0)
    )
      return [];
    return [
      O(
        "silk-scoop",
        "Get the Scoop · exhaust your identity: remove 2 threat from here",
        [
          E("exhaust", { id: "hero" }),
          E("thwart", {
            target: scoop.id,
            amount: 2,
            action: false,
            source: scoop.id,
          }),
        ],
        scoop.code,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  switch (p.code) {
    case ALBERT_MOON: {
      if (p.exhausted || s.player.form !== "alter") return [];
      const options: Option[] = [];
      if (s.encounter.deck.length || s.encounter.discard.length)
        options.push(
          O(
            "silk-albert-tuck",
            "Albert Moon · tuck the top card of the encounter deck under Cindy Moon",
            [
              E("exhaust", { id }),
              S("albert-tuck", { playerId: s.activePlayerId }),
            ],
            p.code,
          ),
        );
      const n = silkTucked(s).length;
      if (s.heroId === SILK_ID && n && s.player.hp < ports.maxHP(s))
        options.push(
          O(
            "silk-albert-heal",
            `Albert Moon · heal ${n} damage from Cindy Moon`,
            [E("exhaust", { id }), E("heal", { target: "hero", amount: n })],
            p.code,
          ),
        );
      return options;
    }
    case JONAH_JAMESON: {
      if (p.exhausted) return [];
      const options: Option[] = [];
      if (
        s.player.form === "alter" &&
        [...s.player.deck, ...s.player.discard].some(
          (q) => q.code === GET_THE_SCOOP,
        ) &&
        !s.sideSchemes.some((q) => q.code === GET_THE_SCOOP)
      )
        options.push(
          O(
            "silk-jjj-scoop",
            "J. Jonah Jameson · search for Get the Scoop and put it into play",
            [E("exhaust", { id }), S("jjj-scoop")],
            p.code,
          ),
        );
      if (sideSchemesWithThreat(s, ports).length)
        options.push(
          O(
            "silk-jjj-threat",
            "J. Jonah Jameson · remove 2 threat from a side scheme",
            [E("exhaust", { id }), S("jjj-threat", { source: p.id })],
            p.code,
          ),
        );
      return options;
    }
    case ORGANIC_WEBBING:
      return !p.exhausted &&
        s.player.form === "hero" &&
        s.heroId === SILK_ID &&
        silkTucked(s).length
        ? [
            O(
              "silk-webbing",
              "Organic Webbing · discard a tucked card: ready Silk, Aerial until the end of the round",
              [
                E("exhaust", { id }),
                S("webbing", { playerId: s.activePlayerId }),
              ],
              p.code,
            ),
          ]
        : [];
    case STUN_GUN: {
      if (p.exhausted || s.player.form !== "hero" || !(p.counters > 0))
        return [];
      const options: Option[] = [];
      if (s.minions.some((m) => ports.canStatus(s, m.id, "stunned")))
        options.push(
          O(
            "silk-stun-minion",
            "Stun Gun · remove 1 charge counter: stun a minion",
            [E("exhaust", { id }), S("stun-gun", { id, charges: 1 })],
            p.code,
          ),
        );
      if (
        p.counters >= 2 &&
        s.villain &&
        ports.canStatus(s, s.villain.id, "stunned")
      )
        options.push(
          O(
            "silk-stun-villain",
            "Stun Gun · remove 2 charge counters: stun the villain",
            [E("exhaust", { id }), S("stun-gun", { id, charges: 2 })],
            p.code,
          ),
        );
      return options;
    }
  }
  return [];
}
/** Dr. Sinclair: any player may trigger his Alter-Ego Action. */
export function silkSinclairOptions(
  s: GameState,
  id: string,
  ports: SilkPorts,
): Option[] {
  const p = allInPlay(s).find((q) => q.id === id);
  if (
    !p ||
    p.code !== DR_SINCLAIR ||
    p.exhausted ||
    !live(s, p) ||
    deadpoolTriggeredBlocked(s) ||
    s.player.form !== "alter" ||
    !ports.canPay(s, 1, ["mental"])
  )
    return [];
  return [
    O(
      "silk-sinclair",
      "Dr. Sinclair · spend a mental resource: heal damage equal to your REC",
      [
        E("exhaust", { id: p.id }),
        S("sinclair-pay", { id: p.id, playerId: s.activePlayerId }),
      ],
      p.code,
    ),
  ];
}
function sideSchemesWithThreat(s: GameState, ports: SilkPorts) {
  return ports
    .schemes(s, false)
    .filter((t) => s.sideSchemes.some((q) => q.id === t.id && q.counters > 0));
}

// ---------------------------------------------------------------------------
// Timing windows
// ---------------------------------------------------------------------------

/** Silk Sense: after you defeat a minion. Morlun's When Defeated. */
export function silkMinionDefeated(
  s: GameState,
  m: Piece,
  defeaterId: string,
  textWasBlank: boolean,
): Effect[] {
  const out: Effect[] = [];
  if (m.code === MORLUN && !textWasBlank) out.push(S("morlun-defeated"));
  out.push(...senseOffer(s, m, defeaterId));
  return out;
}
/** Silk Sense: after you defeat a side scheme. */
export function silkSideSchemeDefeated(
  s: GameState,
  p: Piece,
  defeaterId: string,
): Effect[] {
  if (card(p).type_code !== "side_scheme") return [];
  return senseOffer(s, p, defeaterId);
}
/** Silk Sense: after you resolve a treachery card. */
export function silkTreacheryResolved(s: GameState, p: Piece): Effect[] {
  if (card(p).type_code !== "treachery") return [];
  return senseOffer(s, p, s.activePlayerId);
}
function senseOffer(s: GameState, p: Piece, playerId: string): Effect[] {
  if (!playerId || !alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (!silkHero(view)) return [];
  if (card(p).faction_code !== "encounter") return [];
  return [
    optional(
      "Silk Sense",
      `Tuck ${name(p)} under Silk from the encounter discard pile?`,
      [S("sense", { id: p.id, playerId, actorId: playerId })],
      { actorId: playerId, image: SILK_HERO },
    ),
  ];
}
/** Eidetic Memory, when you reveal a card from the same encounter set as a
 * card tucked under your identity. */
export function silkRevealOptions(
  s: GameState,
  p: Piece,
  playerId: string,
): Option[] {
  if (!alive(s, playerId)) return [];
  const view = seatView(s, playerId);
  if (deadpoolTriggeredBlocked(view) || card(p).faction_code !== "encounter")
    return [];
  const set = setOf(p);
  const tucked = (view.player.encounterTucked || []).filter(
    (q) => set && setOf(q) === set && q.id !== p.id,
  );
  if (!tucked.length) return [];
  const memory = view.player.inPlay.find(
    (q) => q.code === EIDETIC_MEMORY && !q.exhausted && live(view, q),
  );
  if (!memory) return [];
  const seen = new Set<string>();
  const out: Option[] = [];
  for (const q of tucked) {
    if (seen.has(q.code)) continue;
    seen.add(q.code);
    out.push(
      O(
        `silk-memory:${q.id}`,
        `Eidetic Memory · reveal ${name(q)} instead of ${name(p)}`,
        [
          S("memory", {
            id: memory.id,
            piece: p,
            swap: q.id,
            playerId,
            actorId: playerId,
          }),
        ],
        memory.code,
      ),
    );
  }
  return out;
}
/** Spider Claws as Silk makes a basic attack. */
export function silkBasicAttackOptions(
  s: GameState,
  packet: Effect,
  after: Effect[],
): Option[] {
  if (s.player.form !== "hero" || s.player.stunned || !packet.basic) return [];
  if (s.heroId !== SILK_ID || deadpoolTriggeredBlocked(s)) return [];
  return own(s, SPIDER_CLAWS)
    .filter((p) => !p.exhausted && !packet.silkClaws)
    .map((p) =>
      O(
        p.id,
        "Spider Claws · exhaust: +1 ATK for each tucked card from the attacked enemy's set, and piercing",
        [S("claws", { id: p.id, packet, after })],
        p.code,
      ),
    );
}
/** Outwit as Silk makes a basic thwart. */
export function silkBasicThwartOptions(
  s: GameState,
  packet: Effect,
  after: Effect[],
): Option[] {
  if (s.player.form !== "hero" || s.player.confused || !packet.basic) return [];
  if (s.heroId !== SILK_ID || deadpoolTriggeredBlocked(s)) return [];
  return own(s, OUTWIT)
    .filter((p) => !p.exhausted && !packet.silkOutwit)
    .map((p) =>
      O(
        p.id,
        "Outwit · exhaust: +1 THW for each tucked card from the thwarted scheme's set",
        [S("outwit", { id: p.id, packet, after })],
        p.code,
      ),
    );
}
/** Spider Claws' and Outwit's bonus once the target is known. */
export function silkBasicBonus(
  s: GameState,
  e: Effect,
): { amount: number; piercing: boolean } {
  if (!e.target || e.silkBonusApplied) return { amount: 0, piercing: false };
  const playerId = e.silkPlayerId || s.activePlayerId;
  if (e.silkClaws)
    return {
      amount: matching(s, playerId, String(e.target)).length,
      piercing: true,
    };
  if (e.silkOutwit)
    return {
      amount: matching(s, playerId, String(e.target)).length,
      piercing: false,
    };
  return { amount: 0, piercing: false };
}
/** Spider Reflexes when Silk defends. */
export function silkDefenseOptions(s: GameState, after: Effect[]): Option[] {
  const a = s.attack;
  if (!a || s.player.form !== "hero" || s.heroId !== SILK_ID) return [];
  if (a.defender !== "hero" || a.targetPlayerId !== s.activePlayerId) return [];
  if (deadpoolTriggeredBlocked(s)) return [];
  if (s.flags[`silkReflexes:${a.id}`]) return [];
  const n = matching(s, s.activePlayerId, a.attacker).length;
  return own(s, SPIDER_REFLEXES)
    .filter((p) => !p.exhausted)
    .map((p) =>
      O(
        p.id,
        `Spider Reflexes · exhaust: +${n} DEF for this attack, then tuck the top card of the encounter discard pile`,
        [S("reflexes", { id: p.id, after })],
        p.code,
      ),
    );
}
/** After an attack Silk defended: Spider Reflexes tucks the top card of the
 * encounter discard pile. "Stop Hitting Yourself" after you defend and take
 * no damage. */
export function silkDefenseResponses(
  s: GameState,
  snapshot: {
    attackId?: string;
    attacker?: string;
    playerId?: string;
    heroDefended?: boolean;
    heroDamage?: number;
    heroDefense?: number;
  },
  ports: SilkPorts,
): Effect[] {
  const out: Effect[] = [];
  const key = `silkReflexes:${snapshot.attackId}`;
  const reflexes = s.flags[key];
  delete s.flags[key];
  const playerId = snapshot.playerId || s.activePlayerId;
  if (reflexes && alive(s, playerId))
    out.push(S("reflexes-tuck", { playerId, actorId: playerId }));
  if (
    snapshot.heroDefended &&
    !snapshot.heroDamage &&
    snapshot.attacker &&
    alive(s, playerId)
  ) {
    const view = seatView(s, playerId);
    const enemy =
      (s.villain?.id === snapshot.attacker ? s.villain : undefined) ||
      s.minions.find((m) => m.id === snapshot.attacker);
    const amount = Math.max(0, Number(snapshot.heroDefense) || 0);
    if (enemy && view.player.form === "hero" && !deadpoolTriggeredBlocked(view))
      for (const p of view.player.hand)
        if (p.code === STOP_HITTING_YOURSELF && ports.canPayCard(view, p)) {
          out.push(
            optional(
              name(p),
              `Play "Stop Hitting Yourself" to deal ${amount} damage to ${name(enemy)}?`,
              [
                S("stop-pay", {
                  id: p.id,
                  target: enemy.id,
                  amount,
                  playerId,
                  actorId: playerId,
                }),
              ],
              { actorId: playerId, image: p.code },
            ),
          );
          break;
        }
  }
  return out;
}
/** Ready for a Fight and Investigative Journalism, when an enemy would
 * scheme during the active player's activation. */
export function silkSchemeOptions(
  s: GameState,
  enemyId: string,
  request: SilkSchemeRequest,
  continuation: Effect,
  ports: Pick<SilkPorts, "canPayCard" | "heroName">,
): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  if (enemyId !== s.villain?.id && !s.minions.some((m) => m.id === enemyId))
    return [];
  const out: Option[] = [];
  for (const p of own(s, READY_FOR_A_FIGHT))
    out.push(
      O(
        `silk-fight:${p.id}`,
        `Ready for a Fight · discard: ${s.player.form === "alter" ? "change to hero form; " : ""}${name(enemyId === s.villain?.id ? s.villain : s.minions.find((m) => m.id === enemyId)!)} attacks you instead`,
        [S("fight", { id: p.id, request, continuation })],
        p.code,
      ),
    );
  if (s.player.form === "alter" && silkTeamUp(s, ports.heroName))
    for (const p of s.player.hand)
      if (p.code === INVESTIGATIVE_JOURNALISM && ports.canPayCard(s, p)) {
        out.push(
          O(
            `silk-journalism:${p.id}`,
            "Investigative Journalism · cancel this activation and confuse the enemy",
            [S("journalism-pay", { id: p.id, request, continuation })],
            p.code,
          ),
        );
        break;
      }
  return out;
}
/** Scarlet Spider and Energy Shield when an identity would take damage. */
export function silkDamageOptions(
  s: GameState,
  packet: Effect | undefined,
  amount: number,
  after: Effect[],
  ports: SilkPorts,
): Option[] {
  if (amount <= 0 || s.player.tough) return [];
  const playerId = s.activePlayerId;
  const out: Option[] = [];
  // Scarlet Spider: another Web-Warrior character takes damage.
  if (s.player.form === "hero" && ports.hasTrait(s, "hero", "Web-Warrior"))
    for (const seat of playerOrder(s)) {
      const view = seatView(s, seat);
      if (deadpoolTriggeredBlocked(view)) continue;
      for (const q of view.player.inPlay)
        if (q.code === SCARLET_SPIDER && live(view, q))
          out.push(
            O(
              `silk-scarlet:${q.id}`,
              `Scarlet Spider · takes the ${plural(amount, "damage")} instead`,
              [
                E("ms:prevent-damage", { packet, amount }),
                E("damage", {
                  target: q.id,
                  amount,
                  source: "redirect",
                  actorId: seat.id,
                }),
                ...after,
              ],
              q.code,
            ),
          );
    }
  // Energy Shield on this identity: spend X energy to prevent X.
  const shield = allInPlay(s).find(
    (q) =>
      q.code === ENERGY_SHIELD &&
      live(s, q) &&
      (q.attachedTo === `hero:${playerId}` ||
        (q.attachedTo === "hero" && controller(s, q.id)?.id === playerId)),
  );
  if (shield && ports.canPay(s, 1, ["energy"]))
    out.push(
      O(
        shield.id,
        "Energy Shield · spend energy resources to prevent that much damage",
        [S("shield", { amount, packet, after })],
        shield.code,
      ),
    );
  return out;
}
/** Get the Scoop's When Defeated. */
export function silkSchemeDefeated(s: GameState, p: Piece): Effect[] {
  return p.code === GET_THE_SCOOP && live(s, p) ? [S("scoop")] : [];
}
/** Spider-Man 2099: after he uses a basic power. */
export function silkAfterAllyBasic(s: GameState, p: Piece): Effect[] {
  if (p.code !== SPIDER_MAN_2099 || !live(s, p) || deadpoolTriggeredBlocked(s))
    return [];
  const allies = allInPlay(s).filter(
    (q) =>
      card(q).type_code === "ally" &&
      card(q).faction_code !== "encounter" &&
      traitsOf(q).includes("Web-Warrior"),
  );
  if (!allies.length) return [];
  return [
    optional(
      name(p),
      "Return a Web-Warrior ally in play to its owner's hand?",
      [S("2099", { id: p.id })],
      { actorId: s.activePlayerId, sourceId: p.id },
    ),
  ];
}

// ---------------------------------------------------------------------------
// Encounter cards: Silk Sense Overload and Morlun's nemesis set
// ---------------------------------------------------------------------------

/** The nemesis set and obligation reveal through the reveal window; Silk
 * Sense Overload stays in play in the Cindy Moon player's area. */
export const SILK_ENCOUNTER_CODES: readonly string[] = [
  SILK_SENSE_OVERLOAD,
  MORLUN,
  THE_GREAT_HUNT,
  HUNTING_THE_SPIDER_BRIDE,
];
export const SILK_IN_PLAY_OBLIGATIONS: readonly string[] = [
  SILK_SENSE_OVERLOAD,
];
/** When Revealed abilities. */
export function silkEncounter(s: GameState, p: Piece): Effect[] | null {
  switch (p.code) {
    case THE_GREAT_HUNT:
      return isTextBlank(s, p) ? [] : [S("great-hunt", { id: p.id })];
    case HUNTING_THE_SPIDER_BRIDE:
      return isTextBlank(s, p)
        ? []
        : [
            S("hunting", {
              piece: p,
              playerId: s.activePlayerId,
              actorId: s.activePlayerId,
            }),
          ];
  }
  return null;
}
/** A card leaving play takes the cards tucked under it to the encounter
 * discard pile (Silk Sense Overload). */
export function silkLeavingPlay(s: GameState, p: Piece) {
  if (!p.silkTucked?.length) return;
  s.encounter.discard.push(...p.silkTucked.splice(0));
  delete p.silkTucked;
}
/** An eliminated player's tucked cards are discarded with the identity. */
export function silkEliminated(s: GameState, playerId: string) {
  const view = seatView(s, playerId);
  const tucked = view.player.encounterTucked;
  if (tucked?.length) s.encounter.discard.push(...tucked.splice(0));
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

function chooseScheme(
  s: GameState,
  ports: SilkPorts,
  title: string,
  list: SilkTarget[],
  make: (id: string) => Effect[],
  amount: number,
) {
  if (!list.length) return;
  if (list.length === 1) {
    ports.queue(s, ...make(list[0].id));
    return;
  }
  ports.choose(
    s,
    title,
    "Choose a scheme.",
    list.map((t) =>
      O(t.id, `${t.label} · remove ${amount} threat`, make(t.id), t.code),
    ),
  );
}
const attackDamage = (target: string, amount: number, overkill = false) =>
  E("damage", {
    target,
    amount,
    attack: true,
    overkill,
    source: "hero",
    attackInitiated: true,
  });

export function resolveSilkEffect(
  s: GameState,
  e: Effect,
  ports: SilkPorts,
): boolean {
  if (!e.type.startsWith("silk:")) return false;
  switch (e.type) {
    case "silk:limit": {
      // Silk: discard all but 4 tucked cards.
      const playerId = String(e.playerId);
      const tucked = silkTucked(s, playerId);
      if (tucked.length <= SILK_TUCK_LIMIT) break;
      chooseTucked(
        s,
        ports,
        playerId,
        name(SILK_HERO),
        `Silk keeps ${SILK_TUCK_LIMIT} tucked cards: discard one.`,
        tucked,
        (p) => [
          discardEffect(playerId, p.id),
          S("limit", { playerId, actorId: playerId }),
        ],
      );
      break;
    }
    case "silk:discard-tucked":
      discardTucked(s, ports, String(e.playerId), String(e.id), !!e.byPlayer);
      break;
    case "silk:sense": {
      // Silk Sense: tuck the card from the encounter discard pile.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      const i = s.encounter.discard.findIndex((q) => q.id === e.id);
      if (i < 0) {
        ports.log(
          s,
          "Silk Sense: that card is not in the encounter discard pile.",
        );
        break;
      }
      const [p] = s.encounter.discard.splice(i, 1);
      tuckNow(s, ports, p, playerId, true);
      break;
    }
    case "silk:cindy": {
      const playerId = String(e.playerId);
      const tucked = silkTucked(s, playerId);
      if (s.flags.silkCindyRound === s.round || !tucked.length) break;
      s.flags.silkCindyRound = s.round;
      chooseTucked(
        s,
        ports,
        playerId,
        name(CINDY_MOON),
        "Discard a tucked card to draw 2 cards.",
        tucked,
        (p) => [discardEffect(playerId, p.id), E("draw", { amount: 2 })],
      );
      break;
    }
    case "silk:overload-leave": {
      const playerId = String(e.playerId);
      const p = overloadOf(s, playerId);
      if (!p || p.id !== e.id) break;
      silkLeavingPlay(s, p);
      if (e.remove) {
        ports.removeFromGame(s, p.id);
        ports.log(s, "Silk Sense Overload is removed from the game.", "good");
      } else {
        ports.discardPiece(s, p.id);
        ports.log(s, "Silk Sense Overload is discarded.", "good");
      }
      break;
    }
    case "silk:morlun-defeated": {
      // Discard each copy of Hunting the Spider-Bride tucked under each
      // identity (an encounter card effect).
      for (const seat of playerOrder(s))
        for (const q of [...(seatView(s, seat).player.encounterTucked || [])])
          if (q.code === HUNTING_THE_SPIDER_BRIDE)
            discardTucked(s, ports, seat.id, q.id, false);
      break;
    }
    case "silk:great-hunt": {
      const p = s.sideSchemes.find((q) => q.id === e.id);
      const n = silkTuckedTotal(s);
      if (p && n) {
        ports.queue(s, E("threat", { target: p.id, amount: n }));
        ports.log(
          s,
          `The Great Hunt: ${plural(n, "additional threat")}.`,
          "bad",
        );
      }
      break;
    }
    case "silk:hunting": {
      // If you have 4 cards tucked under your identity, discard 1 of those
      // at random; tuck this card under your identity.
      const playerId = String(e.playerId);
      const p = e.piece as Piece;
      if (!alive(s, playerId)) break;
      const tucked = silkTucked(s, playerId);
      if (tucked.length >= SILK_TUCK_LIMIT) {
        const victim = tucked[Math.floor(ports.random(s) * tucked.length)];
        if (victim) discardTucked(s, ports, playerId, victim.id, false);
      }
      const resolving = s.resolving.findIndex((q) => q.id === p.id);
      if (resolving < 0) break;
      const [piece] = s.resolving.splice(resolving, 1);
      tuckNow(s, ports, piece, playerId, false);
      break;
    }
    case "silk:smooth": {
      const list = encounterTargets(s, ports);
      if (!list.length) break;
      const dig = (t: SilkTarget) => [
        S("smooth-dig", {
          set: targetSet(s, t.id),
          playerId: e.playerId,
        }),
      ];
      if (list.length === 1) ports.queue(s, ...dig(list[0]));
      else
        ports.choose(
          s,
          name(SMOOTH_AS_SILK),
          "Choose an enemy or scheme: discard encounter cards until one from its set.",
          list.map((t) =>
            O(
              t.id,
              `${t.label} · ${setName(targetSet(s, t.id))}`,
              dig(t),
              t.code,
            ),
          ),
        );
      break;
    }
    case "silk:smooth-dig": {
      const set = String(e.set || "");
      const playerId = String(e.playerId);
      if (!set || !alive(s, playerId)) break;
      let found: Piece | undefined;
      for (let guard = 0; guard < 500; guard++) {
        const { piece, emptied } = ports.discardTop(s);
        if (!piece) break;
        if (setOf(piece) === set) {
          found = piece;
          break;
        }
        if (emptied) break;
      }
      if (!found) {
        ports.log(s, `Smooth as Silk: no ${setName(set)} card was discarded.`);
        break;
      }
      for (const zone of [s.encounter.discard, s.encounter.deck]) {
        const i = zone.findIndex((q) => q.id === found!.id);
        if (i >= 0) {
          const [p] = zone.splice(i, 1);
          tuckNow(s, ports, p, playerId, true);
          break;
        }
      }
      break;
    }
    case "silk:kick":
      ports.attack(
        s,
        [
          E("target", {
            group: "enemy",
            title: name(SWINGING_SILK_KICK),
            action: S("kick-hit", { playerId: e.playerId }),
          }),
        ],
        [],
      );
      break;
    case "silk:kick-hit": {
      const target = String(e.target || "");
      const playerId = String(e.playerId || s.activePlayerId);
      if (!target) break;
      const list = matching(s, playerId, target);
      if (!list.length) {
        ports.queue(s, attackDamage(target, 7));
        break;
      }
      ports.choose(
        s,
        name(SWINGING_SILK_KICK),
        "You may discard a tucked card from the same encounter set: +2 damage and overkill.",
        [
          ...list.map((p) =>
            O(
              p.id,
              `Discard ${name(p)} · deal 9 damage with overkill`,
              [discardEffect(playerId, p.id), attackDamage(target, 9, true)],
              p.code,
            ),
          ),
          O("pass", "Deal 7 damage", [attackDamage(target, 7)]),
        ],
      );
      break;
    }
    case "silk:wallcrawl": {
      const list = ports.schemes(s, true);
      ports.queue(s, S("wallcrawl-bonus", { playerId: e.playerId }));
      chooseScheme(
        s,
        ports,
        name(WALLCRAWL),
        list,
        (id) => [E("thwart", { target: id, amount: 2, action: true })],
        2,
      );
      break;
    }
    case "silk:wallcrawl-bonus": {
      const playerId = String(e.playerId || s.activePlayerId);
      const options: Option[] = [];
      for (const t of ports.schemes(s, true))
        for (const p of matching(s, playerId, t.id))
          options.push(
            O(
              `${t.id}:${p.id}`,
              `Discard ${name(p)} · remove 3 threat from ${t.label}`,
              [
                discardEffect(playerId, p.id),
                E("thwart", { target: t.id, amount: 3, action: true }),
              ],
              p.code,
            ),
          );
      if (options.length)
        ports.choose(
          s,
          name(WALLCRAWL),
          "Choose a scheme: you may discard a tucked card from its encounter set to remove 3 threat from it.",
          [...options, O("pass", "Do not discard a tucked card", [])],
        );
      break;
    }
    case "silk:albert-tuck": {
      const playerId = String(e.playerId);
      const p = ports.takeEncounterTop(s);
      if (p) tuckNow(s, ports, p, playerId, true);
      break;
    }
    case "silk:jjj-scoop": {
      ports.revealHidden(s);
      const fromDeck = s.player.deck.find((q) => q.code === GET_THE_SCOOP);
      const fromDiscard = s.player.discard.find(
        (q) => q.code === GET_THE_SCOOP,
      );
      const p = fromDeck || fromDiscard;
      if (p) {
        const zone = fromDeck ? s.player.deck : s.player.discard;
        zone.splice(zone.indexOf(p), 1);
        ports.shuffleDeck(s);
        ports.putPlayerScheme(s, p);
        ports.log(s, "J. Jonah Jameson puts Get the Scoop into play.", "good");
      } else ports.shuffleDeck(s);
      break;
    }
    case "silk:jjj-threat":
      chooseScheme(
        s,
        ports,
        name(JONAH_JAMESON),
        sideSchemesWithThreat(s, ports),
        (id) => [
          E("thwart", {
            target: id,
            amount: 2,
            action: false,
            source: e.source,
          }),
        ],
        2,
      );
      break;
    case "silk:scoop": {
      // When Defeated: the Cindy Moon player looks at the top 2 cards of
      // the encounter deck and tucks 1 of them under their identity.
      const holder = playerOrder(s).find(
        (seat) => seatView(s, seat).heroId === SILK_ID,
      );
      if (!holder) break;
      const top = s.encounter.deck.slice(0, 2);
      if (!top.length) break;
      const take = (p: Piece) => [
        S("scoop-take", { id: p.id, playerId: holder.id, actorId: holder.id }),
      ];
      if (top.length === 1) ports.queue(s, ...take(top[0]));
      else
        ports.choose(
          s,
          name(GET_THE_SCOOP),
          "Tuck 1 of the top 2 cards of the encounter deck under your identity.",
          top.map((p) => O(p.id, name(p), take(p), p.code)),
        );
      break;
    }
    case "silk:scoop-take": {
      const i = s.encounter.deck.findIndex((q) => q.id === e.id);
      if (i < 0 || i > 1) break;
      const [p] = s.encounter.deck.splice(i, 1);
      tuckNow(s, ports, p, String(e.playerId), true);
      break;
    }
    case "silk:memory": {
      // Swap the revealed card with the tucked one; reveal that instead.
      const playerId = String(e.playerId);
      const memory = s.player.inPlay.find((q) => q.id === e.id);
      const p = e.piece as Piece;
      const tucked = seatView(s, playerId).player.encounterTucked || [];
      const i = tucked.findIndex((q) => q.id === e.swap);
      if (!memory || memory.exhausted || i < 0) break;
      memory.exhausted = true;
      const [swap] = tucked.splice(i, 1);
      ports.cancelReveal(s, p);
      tuckNow(s, ports, p, playerId, true);
      ports.log(
        s,
        `Eidetic Memory: ${name(swap)} is revealed instead.`,
        "good",
      );
      ports.queue(s, E("reveal", { piece: swap, actorId: playerId }));
      break;
    }
    case "silk:webbing": {
      const playerId = String(e.playerId);
      const tucked = silkTucked(s, playerId);
      if (!tucked.length) break;
      chooseTucked(
        s,
        ports,
        playerId,
        name(ORGANIC_WEBBING),
        "Discard a tucked card to ready Silk.",
        tucked,
        (p) => [
          discardEffect(playerId, p.id),
          E("ready", { target: "hero" }),
          S("aerial"),
        ],
      );
      break;
    }
    case "silk:aerial":
      s.flags.silkAerialRound = s.round;
      ports.log(s, "Silk gains the Aerial trait until the end of the round.");
      break;
    case "silk:claws": {
      const p = own(s, SPIDER_CLAWS).find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p || p.exhausted) {
        ports.queue(s, packet, ...after);
        break;
      }
      p.exhausted = true;
      ports.queue(
        s,
        {
          ...packet,
          silkClaws: true,
          silkBasicHandled: true,
          silkPlayerId: s.activePlayerId,
          piercing: true,
        },
        ...after,
      );
      break;
    }
    case "silk:outwit": {
      const p = own(s, OUTWIT).find((q) => q.id === e.id);
      const packet = e.packet as Effect;
      const after = (e.after as Effect[]) || [];
      if (!p || p.exhausted) {
        ports.queue(s, packet, ...after);
        break;
      }
      p.exhausted = true;
      ports.queue(
        s,
        {
          ...packet,
          silkOutwit: true,
          silkBasicHandled: true,
          silkPlayerId: s.activePlayerId,
        },
        ...after,
      );
      break;
    }
    case "silk:reflexes": {
      const p = own(s, SPIDER_REFLEXES).find((q) => q.id === e.id);
      const a = s.attack;
      const after = (e.after as Effect[]) || [];
      if (p && !p.exhausted && a) {
        p.exhausted = true;
        const n = matching(s, s.activePlayerId, a.attacker).length;
        a.defense += n;
        a.defenseBonus = Number(a.defenseBonus || 0) + n;
        s.flags[`silkReflexes:${a.id}`] = true;
        ports.log(s, `Spider Reflexes: +${n} DEF for this attack.`, "good");
      }
      ports.queue(s, ...after);
      break;
    }
    case "silk:reflexes-tuck": {
      const playerId = String(e.playerId);
      const top = s.encounter.discard[s.encounter.discard.length - 1];
      if (!top) break;
      s.encounter.discard.pop();
      tuckNow(s, ports, top, playerId, true);
      break;
    }
    case "silk:stop-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === STOP_HITTING_YOURSELF,
      );
      if (!p) break;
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
              continuation: [
                S("stop-hit", { target: e.target, amount: e.amount }),
              ],
            }),
          ],
        }),
      );
      break;
    }
    case "silk:stop-hit": {
      const target = String(e.target);
      const present =
        s.villain?.id === target || s.minions.some((m) => m.id === target);
      if (!present) break;
      ports.attack(s, [attackDamage(target, Number(e.amount) || 0)], []);
      break;
    }
    case "silk:fight": {
      // Ready for a Fight: discard it, change to hero form; that enemy
      // attacks you instead.
      const p = own(s, READY_FOR_A_FIGHT).find((q) => q.id === e.id);
      const request = e.request as SilkSchemeRequest;
      if (!p) {
        ports.queue(s, e.continuation as Effect);
        break;
      }
      ports.discardPiece(s, p.id);
      if (s.player.form === "alter" && ports.canFlipToHero(s))
        ports.queue(
          s,
          E("flip", { counts: false }),
          S("fight-attack", { request }),
        );
      else ports.queue(s, S("fight-attack", { request }));
      break;
    }
    case "silk:fight-attack":
      ports.attackInstead(s, e.request as SilkSchemeRequest);
      break;
    case "silk:journalism-pay": {
      const p = s.player.hand.find(
        (q) => q.id === e.id && q.code === INVESTIGATIVE_JOURNALISM,
      );
      const request = e.request as SilkSchemeRequest;
      if (!p) {
        ports.queue(s, e.continuation as Effect);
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
              continuation: [S("journalism", { request })],
            }),
          ],
        }),
      );
      break;
    }
    case "silk:journalism": {
      const request = e.request as SilkSchemeRequest;
      const id = request.enemyId;
      ports.cancelActivation(s, request);
      if (ports.canStatus(s, id, "confused"))
        ports.queue(s, E("status", { target: id, status: "confused" }));
      ports.log(s, "Investigative Journalism cancels the activation.", "good");
      break;
    }
    case "silk:shield": {
      const amount = Number(e.amount) || 0;
      const options: Option[] = [];
      for (let x = amount; x >= 1; x--)
        if (ports.canPay(s, x, Array(x).fill("energy") as Resource[]))
          options.push(
            O(
              `x${x}`,
              `Spend ${x} energy · prevent ${plural(x, "damage")}`,
              [
                S("shield-pay", {
                  amount: x,
                  packet: e.packet,
                  after: e.after,
                }),
              ],
              ENERGY_SHIELD,
            ),
          );
      if (!options.length) {
        ports.queue(s, ...((e.after as Effect[]) || []));
        break;
      }
      ports.choose(
        s,
        name(ENERGY_SHIELD),
        "Spend X energy resources to prevent X damage.",
        options,
      );
      break;
    }
    case "silk:shield-pay": {
      const x = Number(e.amount) || 0;
      if (!x) break;
      const req = Array(x).fill("energy") as Resource[];
      ports.pay(
        s,
        x,
        req,
        [
          E("ms:prevent-damage", { packet: e.packet, amount: x }),
          ...((e.after as Effect[]) || []),
        ],
        name(ENERGY_SHIELD),
        false,
      );
      break;
    }
    case "silk:sinclair-pay":
      ports.pay(
        s,
        1,
        ["mental"],
        [S("sinclair", { playerId: e.playerId })],
        name(DR_SINCLAIR),
        false,
      );
      break;
    case "silk:sinclair": {
      const heal = ports.recover(s);
      ports.queue(s, E("heal", { target: "hero", amount: heal }));
      const statuses = (["stunned", "confused", "tough"] as const).filter(
        (k) => s.player[k],
      );
      if (statuses.length)
        ports.choose(
          s,
          name(DR_SINCLAIR),
          "You may discard 1 status card from your identity.",
          [
            ...statuses.map((k) =>
              O(
                k,
                `Discard ${k === "stunned" ? "stunned" : k === "confused" ? "confused" : "tough"}`,
                [S("sinclair-status", { status: k })],
              ),
            ),
            O("pass", "Keep the status cards", []),
          ],
        );
      break;
    }
    case "silk:sinclair-status": {
      const k = e.status as "stunned" | "confused" | "tough";
      if (k === "stunned") {
        s.player.stunned = false;
        delete s.player.stunCards;
      } else if (k === "confused") {
        s.player.confused = false;
        delete s.player.confuseCards;
      } else {
        s.player.tough = false;
        delete s.player.toughCards;
      }
      ports.log(s, `Dr. Sinclair: the ${k} status card is discarded.`, "good");
      break;
    }
    case "silk:stun-gun": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      const charges = Number(e.charges) === 2 ? 2 : 1;
      if (!p || p.counters < charges) break;
      p.counters -= charges;
      if (charges === 2) {
        if (s.villain)
          ports.queue(
            s,
            E("status", { target: s.villain.id, status: "stunned" }),
          );
      } else {
        const minions = s.minions.filter((m) =>
          ports.canStatus(s, m.id, "stunned"),
        );
        if (minions.length === 1)
          ports.queue(
            s,
            E("status", { target: minions[0].id, status: "stunned" }),
          );
        else if (minions.length)
          ports.choose(
            s,
            name(STUN_GUN),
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
      }
      if (p.counters <= 0) ports.discardPiece(s, p.id);
      break;
    }
    case "silk:web-look": {
      // Madame Web: X = the Web-Warrior cards you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) break;
      let x = s.player.inPlay.filter((q) =>
        ports.hasTrait(s, q.id, "Web-Warrior"),
      ).length;
      if (ports.hasTrait(s, "hero", "Web-Warrior")) x++;
      const top = s.encounter.deck.slice(0, x);
      if (!top.length) break;
      ports.choose(
        s,
        name(MADAME_WEB),
        `The top ${plural(top.length, "card")} of the encounter deck: you may discard 1.`,
        [
          ...top.map((p) =>
            O(
              p.id,
              `Discard ${name(p)}`,
              [S("web-discard", { id: p.id, ids: top.map((q) => q.id) })],
              p.code,
            ),
          ),
          O("keep", "Discard nothing", [
            S("web-order", { ids: top.map((q) => q.id), placed: [] }),
          ]),
        ],
      );
      break;
    }
    case "silk:web-discard": {
      const i = s.encounter.deck.findIndex((q) => q.id === e.id);
      if (i >= 0) {
        const [p] = s.encounter.deck.splice(i, 1);
        s.encounter.discard.push(p);
        ports.log(s, `Madame Web discards ${name(p)}.`, "good");
      }
      ports.queue(
        s,
        S("web-order", {
          ids: (e.ids as string[]).filter((id) => id !== e.id),
          placed: [],
        }),
      );
      break;
    }
    case "silk:web-order": {
      // Put the rest back in any order: choose the top card first.
      const ids = (e.ids as string[]).filter((id) =>
        s.encounter.deck.some((q) => q.id === id),
      );
      const placed = (e.placed as string[]) || [];
      const rest = ids.filter((id) => !placed.includes(id));
      if (rest.length <= 1) {
        const order = [...placed, ...rest];
        const cards = order
          .map((id) => s.encounter.deck.find((q) => q.id === id))
          .filter((q): q is Piece => !!q);
        s.encounter.deck = [
          ...cards,
          ...s.encounter.deck.filter((q) => !order.includes(q.id)),
        ];
        break;
      }
      ports.choose(
        s,
        name(MADAME_WEB),
        placed.length
          ? "Choose the next card from the top."
          : "Put the cards back in any order: choose the top card.",
        rest.map((id) => {
          const p = s.encounter.deck.find((q) => q.id === id)!;
          return O(
            id,
            name(p),
            [S("web-order", { ids, placed: [...placed, id] })],
            p.code,
          );
        }),
      );
      break;
    }
    case "silk:2099": {
      const allies = allInPlay(s).filter(
        (q) =>
          card(q).type_code === "ally" &&
          card(q).faction_code !== "encounter" &&
          traitsOf(q).includes("Web-Warrior"),
      );
      if (!allies.length) break;
      ports.choose(
        s,
        name(SPIDER_MAN_2099),
        "Return a Web-Warrior ally in play to its owner's hand.",
        allies.map((q) =>
          O(q.id, name(q), [S("return", { id: q.id })], q.code),
        ),
      );
      break;
    }
    case "silk:return":
      ports.returnToHand(s, String(e.id));
      break;
    case "silk:quip-cost": {
      // Deal 1 damage to a Web-Warrior character you control.
      s.flags[`silkQuip:${e.eventId}`] = String(e.target);
      ports.queue(
        s,
        E("damage", { target: e.target, amount: 1, source: e.eventId }),
      );
      break;
    }
    case "silk:quip": {
      delete s.flags[`silkQuip:${e.eventId}`];
      ports.queue(s, S("quip-confuse", { left: 2, used: [] }));
      break;
    }
    case "silk:quip-confuse": {
      // A total of 2 confused status cards on up to 2 enemies.
      const left = Number(e.left) || 0;
      const used = (e.used as string[]) || [];
      if (left <= 0) break;
      const list = ports
        .enemies(s, false)
        .filter(
          (t) =>
            ports.canStatus(s, t.id, "confused") &&
            (used.length < 2 || used.includes(t.id)),
        );
      if (!list.length) break;
      ports.choose(
        s,
        name(QUICK_QUIP),
        left === 2
          ? "Place a confused status card on an enemy (2 in total)."
          : "Place the second confused status card.",
        [
          ...list.map((t) =>
            O(
              t.id,
              `Confuse ${t.label}`,
              [
                E("status", { target: t.id, status: "confused" }),
                S("quip-confuse", {
                  left: left - 1,
                  used: used.includes(t.id) ? used : [...used, t.id],
                }),
              ],
              t.code,
            ),
          ),
          ...(left < 2 ? [O("pass", "Place no more", [])] : []),
        ],
      );
      break;
    }
    default:
      return false;
  }
  return true;
}
