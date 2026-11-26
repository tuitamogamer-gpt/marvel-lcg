/**
 * The Agents of S.H.I.E.L.D. campaign (the rulebook's campaign mode): the
 * five scenarios in numerical order, the S.H.I.E.L.D. Executive Board whose
 * secret counters carry over from one scenario to the next, the evidence
 * the players gather to expose the mole, each scenario's carry-overs and
 * the expert campaign.
 *
 * - Campaign setup: the Board Members take the secret counters recorded
 *   after the previous scenario (2 each in the first), and a board member
 *   that joined the villain stays on its attachment side; A.I.M.
 *   Interference joins the encounter deck. Batroc: Alert Level takes threat
 *   equal to the minions and side schemes recorded for Black Widow.
 *   M.O.D.O.K.: the top Holding Cell takes 3 more lock counters, less the
 *   Rescued Captives recorded for Batroc. Baron Zemo: the Adaptoid
 *   environments marked in play, each Adaptoid, the surviving Thunderbolts
 *   with their sets (Jolt alone) and the campaign's evidence envelopes.
 * - After mulligans, each evidence card the players earned resolves its
 *   Setup ability.
 * - Expert campaign: each player starts with the hit points recorded after
 *   the last win, and may place a secret counter on a Board Member
 *   environment to heal damage equal to their REC.
 * - Victory: the facts the campaign log records. The campaign layer keeps
 *   the log (src/campaigns.ts).
 */
import { card } from "./card-definitions.js";
import {
  BOARD,
  MEANS,
  MOTIVES,
  OPPORTUNITIES,
  boardAttachments,
  boardCampaignSetup,
  boardEnvironments,
  boardFront,
  type ZemoPorts,
} from "./baron-zemo.js";
import { alertLevel, captivesInPlay } from "./batroc.js";
import { deckOptions } from "./decks.js";
import { UPGRADES, holdingCell } from "./modok.js";
import { playerOrder, seatView } from "./team.js";
import {
  ELITE_MINIONS,
  GRAVITATIONAL_PULL_CODES,
  HARD_SOUND_CODES,
  JOLT,
  PALE_LITTLE_SPIDER_CODES,
  POWER_OF_THE_ATOM_CODES,
  SUPERSONIC_CODES,
  THE_LEAPER_CODES,
} from "./thunderbolts.js";
import type { Aspect, Effect, GameState, Option, Piece } from "./types.js";

/** The campaign's five scenarios, in the order they are played. */
export const AOS_CAMPAIGN_VILLAINS = [
  "black_widow_villain",
  "batroc",
  "modok",
  "thunderbolts",
  "baron_zemo",
] as const;
/** The three Board Member environments, in the campaign log's order. */
export const AOS_BOARD_MEMBERS = Object.keys(BOARD);
/** The nine evidence cards: means, motives and opportunities. */
export const AOS_EVIDENCE = [...MEANS, ...MOTIVES, ...OPPORTUNITIES];
/** The evidence groups the A.I.M. envelope takes one card from each. */
export const AOS_EVIDENCE_GROUPS = [MEANS, MOTIVES, OPPORTUNITIES] as const;
/** The Adaptoid environments the M.O.D.O.K. log marks in play. */
export const AOS_ADAPTOID_ENVIRONMENTS = [...UPGRADES];
/** The Adaptoid minion, every copy of which joins Baron Zemo. */
export const AOS_ADAPTOID = "50113";
/** Each Thunderbolt minion and its encounter set; Jolt's set is the
 * scenario's own, so she joins Baron Zemo alone. */
export const AOS_THUNDERBOLTS: Record<string, string | undefined> = {
  [JOLT]: undefined,
  ...Object.fromEntries(
    Object.entries(ELITE_MINIONS).map(([set, code]) => [code, set]),
  ),
};
const THUNDERBOLT_SET_CODES: Record<string, readonly string[]> = {
  gravitational_pull: GRAVITATIONAL_PULL_CODES,
  hard_sound: HARD_SOUND_CODES,
  pale_little_spider: PALE_LITTLE_SPIDER_CODES,
  power_of_the_atom: POWER_OF_THE_ATOM_CODES,
  supersonic: SUPERSONIC_CODES,
  the_leaper: THE_LEAPER_CODES,
};
/** What each evidence card's Setup ability searches for. */
export const AOS_EVIDENCE_SEARCH: Record<
  string,
  { aspect: Aspect; type: "ally" | "upgrade" | "support" }
> = {
  "50185": { aspect: "protection", type: "ally" },
  "50186": { aspect: "justice", type: "ally" },
  "50187": { aspect: "aggression", type: "ally" },
  "50188": { aspect: "protection", type: "upgrade" },
  "50189": { aspect: "justice", type: "upgrade" },
  "50190": { aspect: "aggression", type: "upgrade" },
  "50191": { aspect: "protection", type: "support" },
  "50192": { aspect: "justice", type: "support" },
  "50193": { aspect: "aggression", type: "support" },
};

/** One player's campaign state for this game. */
export interface AosCampaignSeat {
  /** Expert campaign: the hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: this player places a secret counter on a Board
   * Member environment to heal this much damage (their identity's REC). */
  heal?: number;
  /** The Board Member environment that takes that secret counter. */
  healBoard?: string;
}
export interface AosCampaignSetup {
  campaign: "aos";
  /** The scenario's index in the campaign, 0–4. */
  stage: number;
  /** The secret counters recorded on each Board Member (by its
   * environment's code) after the previous scenario. */
  secrets?: Record<string, number>;
  /** The board members that joined the villain earlier in the campaign
   * (by their environments' codes): they stay attachments. */
  joined: string[];
  /** Batroc: the minions and side schemes recorded for Black Widow. */
  threats?: number;
  /** M.O.D.O.K.: the Rescued Captives in play recorded for Batroc. */
  captives?: number;
  /** Baron Zemo: the Adaptoid environments marked in play. */
  adaptoids?: string[];
  /** Baron Zemo: the Surviving Thunderbolts (minion codes). */
  thunderbolts?: string[];
  /** The evidence cards the players have earned, in the order gained. */
  gained: string[];
  /** Baron Zemo: the A.I.M. envelope (the mole's means, motive and
   * opportunity) and the S.H.I.E.L.D. envelope, in draw order. */
  aim?: string[];
  shield?: string[];
  /** The expert campaign's persistent damage. */
  expert?: boolean;
  seats: AosCampaignSeat[];
}
export interface AosCampaignState {
  setup: AosCampaignSetup;
  /** The evidence cards' Setup abilities were queued. */
  started?: boolean;
}
/** The facts the victory instructions record. */
export interface AosOutcome {
  stage: number;
  /** The secret counters on each Board Member card, by its environment's
   * code. */
  secrets: Record<string, number>;
  /** The board members on their attachment sides, by their environments'
   * codes. */
  joined: string[];
  /** At least one Board Member environment in play has no secret counters:
   * the players gain an evidence card. */
  exposed: boolean;
  /** Black Widow: the minions and side schemes in play. */
  threats: number;
  /** Batroc: the Rescued Captive allies in play. */
  captives: number;
  /** M.O.D.O.K.: the Adaptoid environments in play. */
  adaptoids: string[];
  /** Thunderbolts: the Thunderbolt minions in play. */
  thunderbolts: string[];
  /** Each player's remaining hit points, in seat order. */
  remainingHP: number[];
  /** Each player defeated during the game, in seat order. */
  defeatedPlayers: boolean[];
}
type AosPorts = Pick<
  ZemoPorts,
  | "log"
  | "makePiece"
  | "putEnvironment"
  | "shuffle"
  | "heroName"
  | "queue"
  | "choose"
>;

const C = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `aosc:${name}`,
  ...fields,
});
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, ...(image ? { image } : {}) });
const name = (code: string) => card(code)?.name || code;
const title = (code: string) => name(code).toLowerCase();
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
const seatsInOrder = (s: GameState) =>
  playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 || word === "threat" ? "" : "s"}`;
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
/** "a Justice ally", "an Aggression upgrade". */
function wanted(evidence: string) {
  const search = AOS_EVIDENCE_SEARCH[evidence];
  if (!search) return "";
  const aspect = capital(search.aspect);
  return `${/^[AEIOU]/.test(aspect) ? "an" : "a"} ${aspect} ${search.type}`;
}

export const aosCampaign = (s: GameState) => !!s.aosCampaign;

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Expert campaign, for one player: the hit points recorded after the last
 * win, healed by their REC if they place a secret counter on a Board
 * Member environment. */
export function aosSeatSetup(
  s: GameState,
  setup: AosCampaignSetup | undefined,
  index: number,
): void {
  if (setup?.campaign !== "aos") return;
  s.aosCampaign ||= { setup: structuredClone(setup) };
  const seat = setup.seats[index] || {};
  if (seat.hp !== undefined)
    s.player.hp = Math.max(
      1,
      Math.min(seat.hp + (seat.heal || 0), s.player.hp),
    );
}

/** A copy of an encounter card for the campaign's additions. */
function encounterPiece(s: GameState, ports: AosPorts, code: string): Piece {
  const p = ports.makePiece(s, code);
  delete p.ownerId;
  return p;
}

/** The campaign setup after the scenario's own setup: the Executive Board's
 * recorded secret counters, the expert campaign's healing counters and the
 * scenario's carry-overs. */
export function aosEncounterSetup(
  s: GameState,
  setup: AosCampaignSetup | undefined,
  ports: AosPorts,
): void {
  if (setup?.campaign !== "aos") return;
  s.aosCampaign ||= { setup: structuredClone(setup) };
  // Prepare the S.H.I.E.L.D. Executive Board: each Board Member takes the
  // secret counters recorded for it, flipping to its attachment side with
  // enough of them; one that joined the villain stays an attachment.
  if (setup.secrets || setup.joined.length) {
    boardCampaignSetup(s, setup.secrets || {}, setup.joined, ports);
    ports.log(
      s,
      `The Executive Board's secret counters carry over: ${AOS_BOARD_MEMBERS.map(
        (code) => `${name(code)} ${setup.secrets?.[code] ?? 2}`,
      ).join(", ")}.`,
    );
  }
  // Expert campaign: each player who heals places a secret counter on a
  // Board Member environment, in seat order.
  s.players.forEach((seat, i) => {
    const c = setup.seats[i];
    if (!c?.heal || seat.eliminated) return;
    const p = boardEnvironments(s).find((q) => q.code === c.healBoard);
    if (p) {
      p.counters = (p.counters || 0) + 1;
      boardCampaignSetup(s, {}, [], ports);
    }
    ports.log(
      s,
      p
        ? `${ports.heroName(s, seat.id)} places a secret counter on ${name(p.code)} to heal ${c.heal} damage (REC).`
        : `${ports.heroName(s, seat.id)} heals ${c.heal} damage (REC).`,
    );
  });
  switch (setup.stage) {
    case 1: {
      // Batroc: threat on Alert Level for the minions and side schemes
      // recorded for scenario #1.
      const level = alertLevel(s);
      const n = Math.max(0, setup.threats || 0);
      if (level && n) {
        level.counters = (level.counters || 0) + n;
        ports.log(
          s,
          `Alert Level takes ${plural(n, "threat")} for the minions and side schemes left in play against Black Widow.`,
          "bad",
        );
      }
      break;
    }
    case 2: {
      // M.O.D.O.K.: 3 more lock counters on the top Holding Cell, less the
      // Rescued Captives recorded for scenario #2. (With at least 2 lock
      // counters per player and at most 4 captives, at least one remains.)
      const cell = holdingCell(s);
      if (!cell) break;
      cell.counters = (cell.counters || 0) + 3;
      const x = Math.min(Math.max(0, setup.captives || 0), cell.counters);
      cell.counters -= x;
      ports.log(
        s,
        `The Holding Cell takes 3 more lock counters${x ? `, less ${plural(x, "Rescued Captive")} in play` : ""}: ${plural(cell.counters, "lock counter")}.`,
      );
      break;
    }
    case 4: {
      // Baron Zemo: the Adaptoid environments marked in play.
      for (const code of AOS_ADAPTOID_ENVIRONMENTS) {
        if (!setup.adaptoids?.includes(code)) continue;
        ports.putEnvironment(s, encounterPiece(s, ports, code));
        ports.log(s, `${name(code)} enters play from the campaign log.`, "bad");
      }
      // Each copy of the Adaptoid minion, and the surviving Thunderbolts
      // with their encounter sets (Jolt alone), join the encounter deck.
      const added: Piece[] = [];
      const copies = (code: string) =>
        Math.max(1, Number(card(code)?.quantity) || 1);
      for (let i = 0; i < copies(AOS_ADAPTOID); i++)
        added.push(encounterPiece(s, ports, AOS_ADAPTOID));
      const survivors: string[] = [];
      for (const code of setup.thunderbolts || []) {
        if (!(code in AOS_THUNDERBOLTS)) continue;
        const set = AOS_THUNDERBOLTS[code];
        // A Thunderbolt set already chosen as a modular set is in the deck.
        if (set && (s.modules || []).includes(set)) continue;
        for (const c of set ? THUNDERBOLT_SET_CODES[set] : [code])
          for (let i = 0; i < copies(c); i++)
            added.push(encounterPiece(s, ports, c));
        survivors.push(name(code));
      }
      s.encounter.deck = ports.shuffle(s, [...s.encounter.deck, ...added]);
      ports.log(
        s,
        survivors.length
          ? `The Adaptoids and the surviving Thunderbolts (${survivors.join(", ")}) join the encounter deck.`
          : "The Adaptoids join the encounter deck.",
        "bad",
      );
      // The evidence envelopes the campaign prepared.
      if (s.zemo && setup.aim?.length) {
        s.zemo.aim = setup.aim.map((code) => encounterPiece(s, ports, code));
        s.zemo.shield = (setup.shield || []).map((code) =>
          encounterPiece(s, ports, code),
        );
        s.zemo.gained = setup.gained.map((code) =>
          encounterPiece(s, ports, code),
        );
        ports.log(
          s,
          setup.gained.length
            ? `The campaign's evidence: ${setup.gained.map(name).join(", ")}; ${plural(s.zemo.shield.length, "card")} left in the S.H.I.E.L.D. envelope.`
            : `No evidence gained yet; ${plural(s.zemo.shield.length, "card")} in the S.H.I.E.L.D. envelope.`,
        );
      }
      break;
    }
  }
}

/** After the players' mulligans: the Setup ability of each evidence card the
 * players have earned, in the order they were gained. Each player in turn
 * may add a secret counter to search their collection; then each may add a
 * threat to search their deck. */
export function aosCampaignSetupEffects(s: GameState): Effect[] {
  const st = s.aosCampaign;
  if (!st || st.started) return [];
  st.started = true;
  const players = seatsInOrder(s);
  return st.setup.gained.flatMap((code) =>
    AOS_EVIDENCE_SEARCH[code]
      ? [
          ...players.map((id) =>
            C("collection", { code, playerId: id, actorId: id }),
          ),
          ...players.map((id) =>
            C("library", { code, playerId: id, actorId: id }),
          ),
        ]
      : [],
  );
}

/** The cards of an evidence card's aspect and type a player can add from
 * their collection: each title not already among their cards, once. */
export function aosCollectionOptions(
  s: GameState,
  playerId: string,
  evidence: string,
): string[] {
  const search = AOS_EVIDENCE_SEARCH[evidence];
  const seat = s.players.find((p) => p.id === playerId);
  if (!search || !seat) return [];
  const player = seatView(s, playerId).player;
  const owned = new Set(
    [
      ...player.deck,
      ...player.hand,
      ...player.discard,
      ...player.inPlay,
      ...(player.setAside || []),
    ].map((p) => title(p.code)),
  );
  const seen = new Set<string>();
  return deckOptions(seat.heroId, search.aspect, [search.aspect])
    .filter(
      (c) =>
        c.faction_code === search.aspect &&
        c.type_code === search.type &&
        !owned.has(c.name.toLowerCase()) &&
        !seen.has(c.name.toLowerCase()) &&
        !!seen.add(c.name.toLowerCase()),
    )
    .sort(
      (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code),
    )
    .map((c) => c.code);
}
/** The cards of an evidence card's aspect and type in a player's deck, one
 * per title. */
function deckMatches(s: GameState, playerId: string, evidence: string) {
  const search = AOS_EVIDENCE_SEARCH[evidence];
  if (!search) return [];
  const seen = new Set<string>();
  return seatView(s, playerId).player.deck.filter((p) => {
    const c = card(p.code);
    if (
      !c ||
      c.faction_code !== search.aspect ||
      c.type_code !== search.type ||
      seen.has(p.code)
    )
      return false;
    seen.add(p.code);
    return true;
  });
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

export function resolveAosCampaignEffect(
  s: GameState,
  e: Effect,
  ports: AosPorts,
): boolean {
  if (!e.type.startsWith("aosc:")) return false;
  if (!s.aosCampaign || over(s)) return true;
  const evidence = String(e.code);
  const heading = `${name(evidence)} (Setup)`;
  switch (e.type) {
    case "aosc:collection": {
      // Add 1 secret counter to a Board Member environment to search your
      // collection for a different card and shuffle it into your deck.
      if (!alive(s, e.playerId)) return true;
      const envs = boardEnvironments(s);
      const cards = aosCollectionOptions(s, e.playerId, evidence);
      if (!envs.length || !cards.length) return true;
      ports.choose(
        s,
        heading,
        `Add 1 secret counter to a Board Member environment to search your collection for a different ${wanted(evidence).replace(/^an? /, "")} and shuffle it into your deck?`,
        [
          ...envs.map((p) =>
            O(
              p.id,
              `Add a secret counter to ${name(p.code)} (${plural(p.counters || 0, "secret counter")})`,
              [
                { type: "zemo:secret", id: p.id, n: 1 },
                C("collection-pick", {
                  code: evidence,
                  playerId: e.playerId,
                  actorId: e.playerId,
                }),
              ],
              p.code,
            ),
          ),
          O("none", "Do not search your collection", []),
        ],
      );
      return true;
    }
    case "aosc:collection-pick": {
      if (!alive(s, e.playerId)) return true;
      const cards = aosCollectionOptions(s, e.playerId, evidence);
      if (!cards.length) return true;
      ports.choose(
        s,
        heading,
        `Choose ${wanted(evidence)} from your collection to shuffle into your deck.`,
        cards.map((code) =>
          O(
            code,
            name(code),
            [
              C("collection-add", {
                code: evidence,
                card: code,
                playerId: e.playerId,
                actorId: e.playerId,
              }),
            ],
            code,
          ),
        ),
      );
      return true;
    }
    case "aosc:collection-add": {
      if (
        !alive(s, e.playerId) ||
        !aosCollectionOptions(s, e.playerId, evidence).includes(e.card)
      )
        return true;
      const player = seatView(s, e.playerId).player;
      const p = ports.makePiece(s, e.card);
      p.ownerId = e.playerId;
      player.deck = ports.shuffle(s, [...player.deck, p]);
      ports.log(
        s,
        `${ports.heroName(s, e.playerId)} shuffles ${name(e.card)} from their collection into their deck.`,
        "good",
      );
      return true;
    }
    case "aosc:library": {
      // Add 1 threat to the main scheme to search your deck for a card and
      // add it to your hand.
      if (!alive(s, e.playerId)) return true;
      const cards = deckMatches(s, e.playerId, evidence);
      if (!cards.length) return true;
      ports.choose(
        s,
        heading,
        `Add 1 threat to the main scheme to search your deck for ${wanted(evidence)} and add it to your hand?`,
        [
          ...cards.map((p) =>
            O(
              p.id,
              `${name(p.code)} · 1 threat on the main scheme`,
              [
                { type: "threat", target: "main", amount: 1 },
                C("library-take", {
                  code: evidence,
                  id: p.id,
                  playerId: e.playerId,
                  actorId: e.playerId,
                }),
              ],
              p.code,
            ),
          ),
          O("none", "Do not search your deck", []),
        ],
      );
      return true;
    }
    case "aosc:library-take": {
      const player = seatView(s, e.playerId).player;
      const p = player.deck.find((q) => q.id === e.id);
      if (!p || !alive(s, e.playerId)) return true;
      player.deck = ports.shuffle(
        s,
        player.deck.filter((q) => q.id !== p.id),
      );
      player.hand.push(p);
      ports.log(
        s,
        `${ports.heroName(s, e.playerId)} adds ${name(p.code)} to their hand.`,
        "good",
      );
      return true;
    }
    default:
      throw Error(`Unknown Agents of S.H.I.E.L.D. campaign effect: ${e.type}`);
  }
}

// ---------------------------------------------------------------------------
// Victory
// ---------------------------------------------------------------------------

/** The facts the scenario's victory instructions record. */
export function aosOutcome(s: GameState): AosOutcome | undefined {
  const st = s.aosCampaign;
  if (!st) return undefined;
  const secrets: Record<string, number> = {};
  for (const p of [...boardEnvironments(s), ...boardAttachments(s)]) {
    const front = boardFront(p.code);
    if (front) secrets[front] = Math.max(0, p.counters || 0);
  }
  return {
    stage: st.setup.stage,
    secrets,
    joined: boardAttachments(s)
      .map((p) => boardFront(p.code))
      .filter((code): code is string => !!code),
    exposed: boardEnvironments(s).some((p) => !((p.counters || 0) > 0)),
    threats: s.minions.length + s.sideSchemes.length,
    captives: captivesInPlay(s).length,
    adaptoids: AOS_ADAPTOID_ENVIRONMENTS.filter((code) =>
      (s.environments || []).some((p) => p.code === code),
    ),
    thunderbolts: [
      ...new Set(
        s.minions.filter((p) => p.code in AOS_THUNDERBOLTS).map((p) => p.code),
      ),
    ],
    remainingHP: s.players.map((seat) =>
      seat.eliminated ? 0 : Math.max(0, seatView(s, seat.id).player.hp),
    ),
    defeatedPlayers: s.players.map((seat) => !!seat.eliminated),
  };
}
