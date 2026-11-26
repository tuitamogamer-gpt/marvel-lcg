/**
 * The Fear No Evil campaign (the rulebook's campaign mode): the campaign
 * environments (60205–60209), the Typhoid Mary campaign ally (60210), the
 * per-game campaign setup and the facts its victory instructions record.
 *
 * - The players choose the order of the five interchangeable scenarios.
 *   Before each choice two unresolved scenarios are drawn at random and
 *   progressed in the campaign log; three marks fail a scenario. Kingpin
 *   comes last. The campaign layer keeps the log (src/campaigns.ts).
 * - Campaign setup: each player removes the cards whose titles are listed
 *   as removed from the campaign; expert campaign: the recorded hit points,
 *   and a facedown encounter card dealt to a player heals their identity by
 *   its REC; each Completed or Failed scenario's environment begins the game
 *   on that side and resolves its Setup ability; with Trust Established and
 *   Mary not defeated, the Typhoid Mary campaign ally begins the game under
 *   a player's control.
 * - The chosen scenario's campaign setup, by the check marks beside it in
 *   the log (Kingpin: by the Completed environments in play).
 * - Victory: Trust Established, Mary Defeated and the titles of the unique
 *   allies and supports removed from the game are recorded.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import {
  BUGLE_SUPPORTS,
  PSYCHE,
  fneMainSchemeThreat,
  type FearNoEvilPorts,
} from "./fear-no-evil.js";
import { playerOrder, seatView } from "./team.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

/** The five interchangeable scenarios, in the campaign log's order. */
export const FNE_CAMPAIGN_SCENARIOS = [
  "fne_protection_racket",
  "fne_the_getaway",
  "fne_art_museum_heist",
  "fne_the_raft_breakout",
  "fne_stop_the_presses",
] as const;
export const FNE_KINGPIN = "fne_kingpin";
/** The campaign's six scenarios: the five, then Kingpin. */
export const FNE_CAMPAIGN_VILLAINS = [
  ...FNE_CAMPAIGN_SCENARIOS,
  FNE_KINGPIN,
] as const;
/** Each scenario's campaign environment: its A side is Completed, its B
 * side Failed. */
export const FNE_ENVIRONMENTS: Record<string, string> = {
  fne_art_museum_heist: "60205",
  fne_the_getaway: "60206",
  fne_protection_racket: "60207",
  fne_the_raft_breakout: "60208",
  fne_stop_the_presses: "60209",
};
export const HEIST_COMPLETED = "60205a";
export const HEIST_FAILED = "60205b";
export const GETAWAY_COMPLETED = "60206a";
export const GETAWAY_FAILED = "60206b";
export const RACKET_COMPLETED = "60207a";
export const RACKET_FAILED = "60207b";
export const RAFT_COMPLETED = "60208a";
export const RAFT_FAILED = "60208b";
export const PRESSES_COMPLETED = "60209a";
export const PRESSES_FAILED = "60209b";
/** The campaign environments, both sides, in the log's code order. */
export const FNE_ENVIRONMENT_FACES = [
  HEIST_COMPLETED,
  HEIST_FAILED,
  GETAWAY_COMPLETED,
  GETAWAY_FAILED,
  RACKET_COMPLETED,
  RACKET_FAILED,
  RAFT_COMPLETED,
  RAFT_FAILED,
  PRESSES_COMPLETED,
  PRESSES_FAILED,
] as const;
/** The Typhoid Mary campaign ally and its Bloody Mary side. */
export const MARY_ALLY = "60210a";
export const BLOODY_ALLY = "60210b";
export const FNE_MARY_ALLIES = [MARY_ALLY, BLOODY_ALLY] as const;
/** Every face with dedicated rules here. */
export const FNE_CAMPAIGN_SCRIPT_CODES = [
  ...FNE_ENVIRONMENT_FACES,
  ...FNE_MARY_ALLIES,
] as const;
/** The Underling villains in the order the rulebook recommends for a first
 * playthrough: Hammerhead, Bullseye, Electro, then Purple Man or Typhoid
 * Mary. */
export const FNE_UNDERLING_ORDER = [
  "hammerhead",
  "bullseye",
  "electro",
  "purple_man",
  "typhoid_mary",
] as const;
const TANKER = "60131";
const WESLEY = "60165";
const RAFT_SET = "fne_the_raft_breakout";
const BUGLE_STAMINA = 3;

/** One player's campaign state for this game. */
export interface FneCampaignSeat {
  /** Expert campaign: the hit points recorded after the last game. */
  hp?: number;
  /** Expert campaign: this player deals themself a facedown encounter card
   * to heal this much damage (their identity's REC). */
  heal?: number;
  /** The cards the removed titles took out of this deck, which no longer
   * count against its composition. */
  removedCards?: string[];
}
export interface FneCampaignSetup {
  campaign: "fne";
  /** The chosen scenario (a villain id). */
  scenario: string;
  /** The check marks beside it in the campaign log (0–2). */
  marks: number;
  /** The campaign environments in play: the Completed (A) or Failed (B)
   * side of each resolved scenario's environment. */
  environments: string[];
  /** The titles listed as removed from the campaign. */
  removed: string[];
  /** Trust Established and Mary not defeated: the seat whose player
   * controls the Typhoid Mary campaign ally. */
  mary?: number;
  /** The expert campaign's persistent damage. */
  expert?: boolean;
  seats: FneCampaignSeat[];
}
export interface FneCampaignState {
  setup: FneCampaignSetup;
  /** The environments' Setup abilities were queued. */
  started?: boolean;
  /** The chosen scenario's campaign setup was resolved. */
  scenarioDone?: boolean;
}
/** The facts the victory instructions record. */
export interface FneOutcome {
  scenario: string;
  /** Disturbed Psyche is in play with at least 2 threat. */
  trust: boolean;
  /** The Typhoid Mary campaign ally is in the victory display. */
  maryDefeated: boolean;
  /** The titles of the unique allies and supports removed from the game. */
  removed: string[];
  /** Each player's remaining hit points, in seat order. */
  remainingHP: number[];
  /** Each player defeated during the game, in seat order. */
  defeatedPlayers: boolean[];
}

const C = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `fnec:${name}`,
  ...fields,
});
const E = (type: string, fields: Record<string, unknown> = {}): Effect => ({
  type,
  ...fields,
});
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, ...(image ? { image } : {}) });
const name = (code: string) => card(code)?.name || code;
const typeOf = (code: string) => card(code)?.type_code;
const traitsOf = (code: string) =>
  (card(code)?.traits || "")
    .replace(/\.$/, "")
    .split(/\.\s*/)
    .map((t) => t.trim())
    .filter(Boolean);
const includes = (list: readonly string[], code: string) => list.includes(code);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
/** The scenario's expert mode (not the expert campaign). */
const expertMode = (s: GameState) => s.difficulty === "expert";
const seatsInOrder = (s: GameState) =>
  playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 || word === "threat" ? "" : "s"}`;
const title = (code: string) => name(code).toLowerCase();

export const fneCampaign = (s: GameState) => !!s.fneCampaign;
/** A campaign environment's face. */
export const fneCampaignEnvironment = (code: string) =>
  includes(FNE_ENVIRONMENT_FACES, code);
/** The campaign environments in play. */
function environmentsInPlay(s: GameState) {
  return (s.environments || []).filter((p) => fneCampaignEnvironment(p.code));
}
const environmentActive = (s: GameState, code: string) =>
  environmentsInPlay(s).some((p) => p.code === code && !isTextBlank(s, p));

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Campaign setup for one player: the cards whose titles were removed from
 * the campaign leave the game (step 8); expert campaign: the recorded hit
 * points, healed by REC if this player deals themself a facedown encounter
 * card (steps 10–11). */
export function fneSeatSetup(
  s: GameState,
  setup: FneCampaignSetup | undefined,
  index: number,
): void {
  if (setup?.campaign !== "fne") return;
  s.fneCampaign ||= { setup: structuredClone(setup) };
  const titles = new Set(setup.removed.map((t) => t.toLowerCase()));
  if (titles.size) {
    const gone = (p: Piece) => titles.has(title(p.code));
    const removed = [
      ...s.player.deck.filter(gone),
      ...s.player.hand.filter(gone),
      ...(s.player.setAside || []).filter(gone),
      ...s.player.inPlay.filter(
        (p) =>
          gone(p) && ["ally", "support"].includes(typeOf(p.code) as string),
      ),
    ];
    if (removed.length) {
      const ids = new Set(removed.map((p) => p.id));
      s.player.deck = s.player.deck.filter((p) => !ids.has(p.id));
      s.player.hand = s.player.hand.filter((p) => !ids.has(p.id));
      if (s.player.setAside)
        s.player.setAside = s.player.setAside.filter((p) => !ids.has(p.id));
      s.player.inPlay = s.player.inPlay.filter((p) => !ids.has(p.id));
      s.removed.push(...removed);
    }
  }
  const seat = setup.seats[index] || {};
  if (seat.hp !== undefined)
    s.player.hp = Math.max(
      1,
      Math.min(seat.hp + (seat.heal || 0), s.player.hp),
    );
}

/** Campaign setup after the scenario's own: the expert campaign's healing
 * cards (step 11), the campaign environments (step 12) and those of their
 * Setup abilities that need no choice, and the Typhoid Mary campaign ally
 * (step 13). */
export function fneEncounterSetup(
  s: GameState,
  setup: FneCampaignSetup | undefined,
  ports: FearNoEvilPorts,
): void {
  if (setup?.campaign !== "fne") return;
  s.fneCampaign ||= { setup: structuredClone(setup) };
  // Step 11: a facedown encounter card for each player who heals.
  s.players.forEach((seat, i) => {
    const heal = setup.seats[i]?.heal;
    if (!heal || seat.eliminated) return;
    ports.dealEncounter(s, seat.id);
    ports.log(
      s,
      `${ports.heroName(s, seat.id)} deals themself a facedown encounter card to heal ${heal} damage (REC).`,
    );
  });
  // Step 12: the campaign environments, in the log's order.
  const faces = FNE_ENVIRONMENT_FACES.filter((code) =>
    setup.environments.includes(code),
  );
  for (const code of faces) {
    const p = ports.makePiece(s, code);
    delete p.ownerId;
    ports.putEnvironment(s, p);
    ports.log(
      s,
      `${name(code)} begins the game on its ${code.endsWith("a") ? "Completed" : "Failed"} side.`,
    );
  }
  // The Raft Breakout (Failed): its minions join the encounter deck; in
  // expert mode one is first dealt to each player at random.
  if (faces.includes(RAFT_FAILED)) {
    const minions = ports.shuffle(
      s,
      raftMinions().map((code) => {
        const p = ports.makePiece(s, code);
        delete p.ownerId;
        return p;
      }),
    );
    if (expertMode(s))
      for (const playerId of seatsInOrder(s)) {
        const p = minions.shift();
        if (!p) break;
        ports.dealFacedown(s, p, playerId);
      }
    s.encounter.deck = ports.shuffle(s, [...s.encounter.deck, ...minions]);
    ports.log(
      s,
      expertMode(s)
        ? "The Raft Breakout (Failed): each player is dealt a Prisoner at random, and the others join the encounter deck."
        : "The Raft Breakout (Failed): its Prisoners join the encounter deck.",
      "bad",
    );
  }
  // Stop the Presses! (Failed): 1 facedown encounter card each (2 in
  // expert mode).
  if (faces.includes(PRESSES_FAILED)) {
    const n = expertMode(s) ? 2 : 1;
    for (const playerId of seatsInOrder(s))
      for (let i = 0; i < n; i++) ports.dealEncounter(s, playerId);
    ports.log(
      s,
      `Stop the Presses! (Failed): each player is dealt ${plural(n, "facedown encounter card")}.`,
      "bad",
    );
  }
  // Step 13: Trust Established, Mary not defeated.
  const marySeat = setup.mary === undefined ? undefined : s.players[setup.mary];
  const maryRemoved = setup.removed.some((t) =>
    FNE_MARY_ALLIES.some((code) => title(code) === t.toLowerCase()),
  );
  if (marySeat && !marySeat.eliminated && !maryRemoved) {
    const p = ports.makePiece(s, MARY_ALLY);
    p.ownerId = marySeat.id;
    seatView(s, marySeat.id).player.inPlay.push(p);
    ports.log(
      s,
      `Typhoid Mary joins ${ports.heroName(s, marySeat.id)} as a campaign ally.`,
      "good",
    );
  }
}
/** The Raft Breakout set's minions. */
function raftMinions() {
  return ["60144", "60145", "60146", "60147", "60148", "60149"].filter(
    (code) => card(code)?.set_code === RAFT_SET && typeOf(code) === "minion",
  );
}

/** The campaign environments' Setup abilities that involve choices, after
 * the players' mulligans. */
export function fneCampaignSetupEffects(s: GameState): Effect[] {
  const st = s.fneCampaign;
  if (!st || st.started) return [];
  st.started = true;
  const out: Effect[] = [];
  const players = seatsInOrder(s);
  for (const code of FNE_ENVIRONMENT_FACES) {
    if (!environmentActive(s, code)) continue;
    switch (code) {
      case HEIST_COMPLETED:
        out.push(
          ...players.map((id) =>
            E("status", { target: `hero:${id}`, status: "tough" }),
          ),
        );
        break;
      case HEIST_FAILED:
        out.push(
          ...players.flatMap((id) =>
            expertMode(s)
              ? [
                  E("status", { target: `hero:${id}`, status: "stunned" }),
                  E("status", { target: `hero:${id}`, status: "confused" }),
                ]
              : [C("stun-or-confuse", { playerId: id, actorId: id })],
          ),
        );
        break;
      case GETAWAY_COMPLETED:
        out.push(
          ...players.map((id) =>
            C("search", { playerId: id, kind: "upgrade", actorId: id }),
          ),
        );
        break;
      case GETAWAY_FAILED:
        out.push(
          ...players.map((id) =>
            C("attachment", { playerId: id, actorId: id }),
          ),
        );
        break;
      case RACKET_COMPLETED:
        out.push(
          ...players.map((id) =>
            C("search", { playerId: id, kind: "support", actorId: id }),
          ),
        );
        break;
      case RACKET_FAILED:
        out.push(
          ...players.map((id) =>
            C("discard", {
              playerId: id,
              n: expertMode(s) ? 2 : 1,
              actorId: id,
            }),
          ),
        );
        break;
      case RAFT_COMPLETED:
        out.push(
          ...players.map((id) =>
            C("search", { playerId: id, kind: "ally", actorId: id }),
          ),
        );
        break;
      case PRESSES_COMPLETED:
        out.push(
          ...players.map((id) => C("bugle", { playerId: id, actorId: id })),
        );
        break;
    }
  }
  return out;
}
/** The chosen scenario's campaign setup, after the scenario's own setup
 * (its Prisoners, nemesis minions or main scheme choices). */
export function fneCampaignScenarioEffects(s: GameState): Effect[] {
  const st = s.fneCampaign;
  return st && !st.scenarioDone
    ? [C("scenario", { actorId: s.firstPlayerId })]
    : [];
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

/** The Getaway (Failed), in expert mode: attachments cannot be discarded
 * from play during the first round (the game discarding an attachment with
 * its host still does). */
export function fneCampaignCannotDiscard(
  s: GameState,
  p: Piece,
  byRules: boolean,
): boolean {
  return (
    !byRules &&
    !!s.fneCampaign &&
    s.round === 1 &&
    expertMode(s) &&
    typeOf(p.code) === "attachment" &&
    s.attachments.some((a) => a.id === p.id) &&
    environmentActive(s, GETAWAY_FAILED)
  );
}
/** The Typhoid Mary campaign ally: Victory -1. */
export function fneCampaignVictoryAlly(p: Piece): boolean {
  return includes(FNE_MARY_ALLIES, p.code);
}
/** The campaign environments and the Typhoid Mary campaign ally never join
 * a deck. */
export function fneCampaignRemovedOnLeave(code: string): boolean {
  return fneCampaignEnvironment(code);
}
/** Typhoid Mary's Forced Response after her controller reveals a minion;
 * Bloody Mary's after they reveal a side scheme. */
export function fneCampaignRevealed(
  s: GameState,
  receipt: { playerId: string; code: string },
): Effect[] {
  if (!s.fneCampaign || !alive(s, receipt.playerId)) return [];
  const type = typeOf(receipt.code);
  const side =
    type === "minion"
      ? MARY_ALLY
      : type === "side_scheme"
        ? BLOODY_ALLY
        : undefined;
  if (!side) return [];
  return seatView(s, receipt.playerId)
    .player.inPlay.filter((p) => p.code === side)
    .map((p) =>
      C("mary-flip", {
        id: p.id,
        playerId: receipt.playerId,
        actorId: receipt.playerId,
      }),
    );
}
/** A caption for the campaign cards in play. */
export function fneCampaignCaption(s: GameState, p: Piece): string {
  if (fneCampaignEnvironment(p.code))
    return p.code.endsWith("a") ? "COMPLETED" : "FAILED";
  if (p.code === MARY_ALLY) return "Flips after you reveal a minion";
  if (p.code === BLOODY_ALLY) return "Flips after you reveal a side scheme";
  return "";
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

/** Cards of a type in a player's deck and discard pile, one per title. */
function searchable(s: GameState, playerId: string, kind: string) {
  const player = seatView(s, playerId).player;
  const seen = new Set<string>();
  return [...player.deck, ...player.discard].filter((p) => {
    if (typeOf(p.code) !== kind || seen.has(p.code)) return false;
    seen.add(p.code);
    return true;
  });
}
function findEncounter(s: GameState, code: string) {
  return (
    s.encounter.deck.find((p) => p.code === code) ||
    s.encounter.discard.find((p) => p.code === code)
  );
}

export function resolveFneCampaignEffect(
  s: GameState,
  e: Effect,
  ports: FearNoEvilPorts,
): boolean {
  if (!e.type.startsWith("fnec:")) return false;
  const st = s.fneCampaign;
  if (!st || over(s)) return true;
  switch (e.type) {
    case "fnec:stun-or-confuse": {
      // Art Museum Heist (Failed): stun or confuse your identity.
      if (!alive(s, e.playerId)) return true;
      ports.choose(
        s,
        "Art Museum Heist (Failed)",
        "Choose to stun or confuse your identity.",
        (["stunned", "confused"] as const).map((status) =>
          O(
            status,
            status === "stunned"
              ? "Stun your identity"
              : "Confuse your identity",
            [E("status", { target: `hero:${e.playerId}`, status })],
          ),
        ),
      );
      return true;
    }
    case "fnec:search": {
      // The Getaway, Protection Racket and The Raft Breakout (Completed):
      // after mulligans, search your deck and discard pile for a card of
      // this type; in expert mode, then discard 1 card from your hand.
      if (!alive(s, e.playerId)) return true;
      const env =
        e.kind === "upgrade"
          ? GETAWAY_COMPLETED
          : e.kind === "support"
            ? RACKET_COMPLETED
            : RAFT_COMPLETED;
      const cards = searchable(s, e.playerId, e.kind);
      if (!cards.length) {
        ports.log(
          s,
          `${name(env)}: ${ports.heroName(s, e.playerId)} has no ${e.kind} to search for.`,
        );
        return true;
      }
      ports.choose(
        s,
        `${name(env)} (Completed)`,
        `Search your deck and discard pile for ${e.kind === "upgrade" ? "an upgrade" : e.kind === "ally" ? "an ally" : "a support"} and add it to your hand?${expertMode(s) ? " In expert mode, you then discard 1 card from your hand." : ""}`,
        [
          ...cards.map((p) =>
            O(
              p.id,
              name(p.code),
              [
                C("found", {
                  playerId: e.playerId,
                  id: p.id,
                  actorId: e.playerId,
                }),
              ],
              p.code,
            ),
          ),
          O("none", "Do not search", []),
        ],
      );
      return true;
    }
    case "fnec:found": {
      const player = seatView(s, e.playerId).player;
      const fromDeck = player.deck.find((p) => p.id === e.id);
      const p = fromDeck || player.discard.find((q) => q.id === e.id);
      if (!p) return true;
      player.deck = player.deck.filter((q) => q.id !== p.id);
      player.discard = player.discard.filter((q) => q.id !== p.id);
      player.hand.push(p);
      player.deck = ports.shuffle(s, player.deck);
      ports.log(
        s,
        `${ports.heroName(s, e.playerId)} adds ${name(p.code)} to their hand.`,
        "good",
      );
      if (expertMode(s))
        ports.queue(
          s,
          C("discard", { playerId: e.playerId, n: 1, actorId: e.playerId }),
        );
      return true;
    }
    case "fnec:discard": {
      // Choose and discard cards from your hand, one at a time.
      if (!alive(s, e.playerId) || e.n <= 0) return true;
      const hand = seatView(s, e.playerId).player.hand;
      if (!hand.length) return true;
      ports.choose(
        s,
        "Discard a card",
        `Choose a card to discard from your hand${e.n > 1 ? ` (${e.n} to discard)` : ""}.`,
        hand.map((p) =>
          O(
            p.id,
            name(p.code),
            [
              C("discarded", {
                playerId: e.playerId,
                id: p.id,
                actorId: e.playerId,
              }),
              ...(e.n > 1
                ? [
                    C("discard", {
                      playerId: e.playerId,
                      n: e.n - 1,
                      actorId: e.playerId,
                    }),
                  ]
                : []),
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "fnec:discarded": {
      if (!seatView(s, e.playerId).player.hand.some((p) => p.id === e.id))
        return true;
      ports.discardHandCard(s, e.playerId, e.id);
      return true;
    }
    case "fnec:attachment": {
      // The Getaway (Failed): search the encounter deck for an attachment
      // and reveal it; a facedown encounter card if you cannot.
      if (!alive(s, e.playerId)) return true;
      const seen = new Set<string>();
      const found = s.encounter.deck.filter((p) => {
        if (typeOf(p.code) !== "attachment" || seen.has(p.code)) return false;
        seen.add(p.code);
        return true;
      });
      if (!found.length) {
        ports.shuffleEncounter(s);
        ports.dealEncounter(s, e.playerId);
        ports.log(
          s,
          `The Getaway (Failed): ${ports.heroName(s, e.playerId)} finds no attachment and is dealt a facedown encounter card.`,
          "bad",
        );
        return true;
      }
      ports.choose(
        s,
        "The Getaway (Failed)",
        "Search the encounter deck for an attachment and reveal it.",
        found.map((p) =>
          O(
            p.id,
            name(p.code),
            [
              C("reveal-attachment", {
                playerId: e.playerId,
                id: p.id,
                actorId: e.playerId,
              }),
            ],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "fnec:reveal-attachment": {
      const p = s.encounter.deck.find((q) => q.id === e.id);
      if (!p || !alive(s, e.playerId)) return true;
      s.encounter.deck = s.encounter.deck.filter((q) => q.id !== p.id);
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `The Getaway (Failed): ${ports.heroName(s, e.playerId)} reveals ${name(p.code)}.`,
        "bad",
      );
      ports.reveal(s, p, e.playerId);
      return true;
    }
    case "fnec:bugle": {
      // Stop the Presses! (Completed): a Daily Bugle support that has not
      // been removed from the campaign enters play under your control.
      if (!alive(s, e.playerId)) return true;
      const removed = new Set(st.setup.removed.map((t) => t.toLowerCase()));
      const inPlay = new Set(
        s.players.flatMap((seat) =>
          seatView(s, seat.id).player.inPlay.map((p) => p.code),
        ),
      );
      const options = BUGLE_SUPPORTS.filter(
        (code) => !removed.has(title(code)) && !inPlay.has(code),
      );
      if (!options.length) {
        ports.log(
          s,
          `Stop the Presses! (Completed): no Daily Bugle support is left for ${ports.heroName(s, e.playerId)}.`,
        );
        return true;
      }
      ports.choose(
        s,
        "Stop the Presses! (Completed)",
        "Put a Daily Bugle support into play under your control.",
        options.map((code) =>
          O(
            code,
            name(code),
            [
              C("bugle-put", {
                playerId: e.playerId,
                code,
                actorId: e.playerId,
              }),
            ],
            code,
          ),
        ),
      );
      return true;
    }
    case "fnec:bugle-put": {
      if (!alive(s, e.playerId) || !includes(BUGLE_SUPPORTS, e.code))
        return true;
      const p = ports.makePiece(s, e.code);
      // A scenario card under the player's control, like the Daily Bugle
      // supports in Stop the Presses!.
      delete p.ownerId;
      p.counters = BUGLE_STAMINA;
      seatView(s, e.playerId).player.inPlay.push(p);
      ports.log(
        s,
        `${name(e.code)} joins ${ports.heroName(s, e.playerId)} with ${BUGLE_STAMINA} stamina counters.`,
        "good",
      );
      return true;
    }
    case "fnec:scenario": {
      if (st.scenarioDone) return true;
      st.scenarioDone = true;
      scenarioSetup(s, ports);
      return true;
    }
    case "fnec:tanker-threat": {
      const tanker = s.sideSchemes.find((p) => p.code === TANKER);
      if (tanker)
        ports.queue(s, E("threat", { target: tanker.id, amount: e.amount }));
      return true;
    }
    case "fnec:mary-flip": {
      // Remove all damage from Typhoid Mary and flip her.
      const p = seatView(s, e.playerId).player.inPlay.find(
        (q) => q.id === e.id,
      );
      if (!p || !includes(FNE_MARY_ALLIES, p.code)) return true;
      const from = p.code;
      const to = from === MARY_ALLY ? BLOODY_ALLY : MARY_ALLY;
      p.damage = 0;
      p.code = to;
      ports.log(
        s,
        `${name(from)}: all damage is removed and she flips to ${name(to)}.`,
      );
      return true;
    }
    default:
      return true;
  }
}

/** The chosen scenario's campaign setup instructions. */
function scenarioSetup(s: GameState, ports: FearNoEvilPorts) {
  const st = s.fneCampaign!;
  const marks = Math.max(0, Math.min(2, st.setup.marks || 0));
  const per = expertMode(s) ? 2 : 1;
  const effects: Effect[] = [];
  switch (st.setup.scenario) {
    case "fne_protection_racket":
      // 1 threat (2 in expert mode) on each main scheme per check mark.
      if (marks) {
        for (const seat of playerOrder(s))
          effects.push(...fneMainSchemeThreat(s, seat.id, marks * per));
        ports.log(
          s,
          `Protection Racket: ${plural(marks, "check mark")} in the campaign log place ${plural(marks * per, "threat")} on each main scheme.`,
          "bad",
        );
      }
      break;
    case "fne_art_museum_heist":
      if (marks) {
        effects.push(E("threat", { target: "main", amount: marks * per }));
        ports.log(
          s,
          `Art Museum Heist: ${plural(marks, "check mark")} in the campaign log place ${plural(marks * per, "threat")} on the main scheme.`,
          "bad",
        );
      }
      break;
    case "fne_the_raft_breakout": {
      // A tough status card for each Prisoner minion in play; with two check
      // marks, a facedown boost card too.
      if (!marks) break;
      const prisoners = s.minions.filter((m) =>
        traitsOf(m.code).includes("Prisoner"),
      );
      for (const m of prisoners)
        effects.push(E("status", { target: m.id, status: "tough" }));
      if (marks >= 2)
        for (const m of prisoners) {
          const { piece } = ports.discardTop(s);
          if (!piece) break;
          s.encounter.discard = s.encounter.discard.filter(
            (q) => q.id !== piece.id,
          );
          (m.inheritorBoosts ||= []).push(piece);
        }
      ports.log(
        s,
        `The Raft Breakout: each Prisoner in play gets a tough status card${marks >= 2 ? " and a facedown boost card" : ""}.`,
        "bad",
      );
      break;
    }
    case "fne_the_getaway": {
      // Find and reveal Jackknifed Tanker Truck; with two check marks, 1
      // more threat on it (2 in expert mode).
      if (!marks) break;
      const tanker = findEncounter(s, TANKER);
      if (!tanker) break;
      ports.log(
        s,
        "The Getaway: the campaign log's check marks reveal Jackknifed Tanker Truck.",
        "bad",
      );
      if (marks >= 2) ports.queue(s, C("tanker-threat", { amount: per }));
      ports.reveal(s, tanker, s.firstPlayerId);
      ports.shuffleEncounter(s);
      break;
    }
    case "fne_stop_the_presses": {
      // 1 stamina counter off each Daily Bugle support per check mark.
      if (!marks) break;
      for (const seat of playerOrder(s))
        for (const p of seatView(s, seat.id).player.inPlay)
          if (includes(BUGLE_SUPPORTS, p.code))
            p.counters = Math.max(1, (p.counters || 0) - marks);
      ports.log(
        s,
        `Stop the Presses!: ${plural(marks, "stamina counter")} come off each Daily Bugle support.`,
        "bad",
      );
      break;
    }
    case FNE_KINGPIN: {
      // At least 3 Completed environments: each minion gets a tough status
      // card; at 4, find and reveal James Wesley.
      const completed = environmentsInPlay(s).filter((p) =>
        p.code.endsWith("a"),
      ).length;
      if (completed >= 3) {
        for (const m of s.minions)
          effects.push(E("status", { target: m.id, status: "tough" }));
        ports.log(
          s,
          `Kingpin: ${completed} Completed environments give each minion a tough status card.`,
          "bad",
        );
      }
      if (completed >= 4) {
        const wesley = findEncounter(s, WESLEY);
        if (wesley) {
          ports.log(s, "Kingpin: James Wesley is found and revealed.", "bad");
          ports.reveal(s, wesley, s.firstPlayerId);
          ports.shuffleEncounter(s);
        }
      }
      break;
    }
  }
  if (effects.length) ports.queue(s, ...effects);
}

// ---------------------------------------------------------------------------
// Outcome
// ---------------------------------------------------------------------------

/** The facts the campaign log records after this game. */
export function fneOutcome(s: GameState): FneOutcome | undefined {
  const st = s.fneCampaign;
  if (!st) return undefined;
  const psyche = (s.environments || []).some((p) => p.code === PSYCHE);
  const eliminated = new Set(
    s.players.filter((seat) => seat.eliminated).map((seat) => seat.id),
  );
  return {
    scenario: st.setup.scenario,
    trust: psyche && (s.fearNoEvil?.psyche?.threat || 0) >= 2,
    maryDefeated: (s.victoryDisplay || []).some((p) =>
      includes(FNE_MARY_ALLIES, p.code),
    ),
    removed: [
      ...new Set(
        s.removed
          .filter(
            (p) =>
              ["ally", "support"].includes(typeOf(p.code) as string) &&
              !!card(p.code)?.is_unique &&
              !(p.ownerId && eliminated.has(p.ownerId)),
          )
          .map((p) => name(p.code)),
      ),
    ],
    remainingHP: s.players.map((seat) =>
      seat.eliminated ? 0 : Math.max(0, seatView(s, seat.id).player.hp),
    ),
    defeatedPlayers: s.players.map((seat) => !!seat.eliminated),
  };
}
