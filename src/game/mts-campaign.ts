/**
 * The Mad Titan's Shadow campaign (rulebook pp. 3–4, 8, 11, 14, 17, 20 and
 * 25): the campaign set's cards (21180–21193), Odin's King side (21139b),
 * the per-game campaign setup each scenario's instructions call for and the
 * facts its victory instructions record in the campaign log.
 *
 * - The campaign side schemes flip when defeated: Secure the Landing Pad to
 *   Cosmo, Save the Shawarma Place to Black Swan, Hack Sanctuary's Computer
 *   to Defensive Protocols, Find the Norn Stones to Retrieve Odin's Armor and
 *   Open the Dungeons to Jormungand. A flipped side scheme enters play with
 *   its printed threat, hinder included.
 * - The set's side schemes, Black Swan, Summoned Back and Jormungand are
 *   encounter cards; the catalog lists their faction as campaign.
 * - Cosmo and Odin (King) follow the first player, do not count against the
 *   ally limit and are removed from the game when they leave play.
 * - Expert campaign: a player heals to full by placing an acceleration
 *   token on the main scheme (Tower Defense: on the main scheme the player
 *   chooses); a player defeated in the last win rejoins the same way.
 */
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import { helaOdin, helaOdinCaptive, helaWounded } from "./hela.js";
import { allInPlay, controller, playerOrder, seatView } from "./team.js";
import type { JessicaJonesPorts } from "./jessica-jones.js";
import type { TowerKey } from "./tower-defense.js";
import type { Effect, GameState, Option, Piece } from "./types.js";

export const SECURE_THE_LANDING_PAD = "21180a";
export const COSMO = "21180b";
export const SECURITY_BREACH = "21181";
export const SAVE_THE_SHAWARMA_PLACE = "21182a";
export const BLACK_SWAN = "21182b";
export const SHAWARMA = "21183";
export const HACK_SANCTUARYS_COMPUTER = "21184a";
export const DEFENSIVE_PROTOCOLS = "21184b";
export const SYSTEM_SHOCK = "21185";
export const FIND_THE_NORN_STONES = "21186a";
export const RETRIEVE_ODINS_ARMOR = "21186b";
export const NORN_STONE = "21187a";
export const NORN_STONE_FLIPPED = "21187b";
export const SUMMONED_BACK = "21188";
export const OPEN_THE_DUNGEONS = "21189a";
export const JORMUNGAND = "21189b";
export const LADY_SIF = "21190";
export const FANDRAL = "21191";
export const HOGUN = "21192";
export const VOLSTAGG = "21193";
/** Odin's King side, the back of the Hela scenario's Odin. */
export const ODIN_KING = "21139b";
export const MTS_CAPTIVE_ALLIES = [LADY_SIF, FANDRAL, HOGUN, VOLSTAGG] as const;
/** Each scenario's campaign side scheme, put into play during setup. */
export const MTS_CAMPAIGN_SIDE_SCHEMES = [
  SECURE_THE_LANDING_PAD,
  SAVE_THE_SHAWARMA_PLACE,
  HACK_SANCTUARYS_COMPUTER,
  FIND_THE_NORN_STONES,
  OPEN_THE_DUNGEONS,
] as const;
/** The face each campaign side scheme flips to when it is defeated. */
const FLIPS: Readonly<Record<string, string>> = {
  [SECURE_THE_LANDING_PAD]: COSMO,
  [SAVE_THE_SHAWARMA_PLACE]: BLACK_SWAN,
  [HACK_SANCTUARYS_COMPUTER]: DEFENSIVE_PROTOCOLS,
  [FIND_THE_NORN_STONES]: RETRIEVE_ODINS_ARMOR,
  [OPEN_THE_DUNGEONS]: JORMUNGAND,
};
/** The set's encounter cards. */
export const MTS_CAMPAIGN_ENCOUNTER_FACES = [
  SECURE_THE_LANDING_PAD,
  SECURITY_BREACH,
  SAVE_THE_SHAWARMA_PLACE,
  BLACK_SWAN,
  HACK_SANCTUARYS_COMPUTER,
  DEFENSIVE_PROTOCOLS,
  FIND_THE_NORN_STONES,
  RETRIEVE_ODINS_ARMOR,
  SUMMONED_BACK,
  OPEN_THE_DUNGEONS,
  JORMUNGAND,
] as const;
/** The cards revealed from the encounter deck, with When Revealed text. */
export const MTS_CAMPAIGN_ENCOUNTER_CODES = [
  SECURITY_BREACH,
  SUMMONED_BACK,
] as const;
/** Side schemes with victory: placed in the victory display when defeated. */
export const MTS_CAMPAIGN_VICTORY_SCHEMES = [
  SECURITY_BREACH,
  DEFENSIVE_PROTOCOLS,
  RETRIEVE_ODINS_ARMOR,
] as const;
/** Every face with dedicated rules here (Shawarma is a plain resource). */
export const MTS_CAMPAIGN_SCRIPT_CODES = [
  SECURE_THE_LANDING_PAD,
  COSMO,
  SECURITY_BREACH,
  SAVE_THE_SHAWARMA_PLACE,
  BLACK_SWAN,
  HACK_SANCTUARYS_COMPUTER,
  DEFENSIVE_PROTOCOLS,
  SYSTEM_SHOCK,
  FIND_THE_NORN_STONES,
  RETRIEVE_ODINS_ARMOR,
  NORN_STONE,
  NORN_STONE_FLIPPED,
  SUMMONED_BACK,
  OPEN_THE_DUNGEONS,
  JORMUNGAND,
  ...MTS_CAPTIVE_ALLIES,
  ODIN_KING,
] as const;
/** The scenarios' main schemes after the stage the log records. */
const KNOWHERE_STAGE_TWO = ["21075a", "21075b"];
const BALANCE_THE_SCALES = ["21115a", "21115b"];
const DAMAGED_TOWER = "21100b";
/** Jormungand: Loki gets +4 hit points per player. */
const JORMUNGAND_HP = 4;
/** Thanos: a Damaged Avengers Tower deals 3 damage to each identity. */
const TOWER_DAMAGE = 3;
/** Defensive Protocols resolves at its second crash counter. */
const CRASH_LIMIT = 2;

/** The campaign log's checkboxes. */
export const MTS_CAMPAIGN_RECORDS = [
  "cosmo",
  "securityBreach",
  "shawarma",
  "blackSwan",
  "towerDamaged",
  "systemShock",
  "stones",
  "nornStone",
  "odin",
] as const;
export type MtsCampaignRecord = (typeof MTS_CAMPAIGN_RECORDS)[number];

/** One player's campaign state for this game. */
export interface MtsCampaignSeat {
  /** Expert campaign: starting hit points (otherwise full). */
  hp?: number;
  /** Expert campaign: this player places an acceleration token on the main
   * scheme to heal to full (or to rejoin after being defeated). */
  healed?: boolean;
}
/** The campaign setup of one scenario, built from the campaign log. */
export interface MtsCampaignSetup {
  campaign: "mts";
  /** The expert campaign (persistent damage and its setup steps). */
  expert: boolean;
  /** The scenario's position in the campaign (0–4). */
  stage: number;
  /** By seat, in team order. */
  seats: MtsCampaignSeat[];
  /** The checked boxes of the campaign log: the campaign pool and records. */
  records: MtsCampaignRecord[];
}
export interface MtsCampaignState {
  expert: boolean;
  /** This game's campaign setup, as built from the campaign log. */
  setup?: MtsCampaignSetup;
  /** The campaign side schemes defeated this game. */
  defeated: string[];
  /** Defensive Protocols: crash counters, by its piece. */
  crash?: Record<string, number>;
  /** The player Black Swan engaged last (her Forced Response). */
  swan?: string;
  /** Jormungand's hit points included in the villain's maximum. */
  jormungand?: number;
  /** Retrieve Odin's Armor turned Odin to his King side. */
  odinKing?: boolean;
  /** Tower Defense: expert acceleration tokens on each main scheme. */
  towerTokens?: Partial<Record<TowerKey, number>>;
}
/** The facts the scenario's victory instructions record. */
export interface MtsCampaignOutcome {
  /** Ebony Maw: Secure the Landing Pad was defeated. */
  landingPad: boolean;
  /** Ebony Maw: Attack on Knowhere 1B was completed. */
  knowhere: boolean;
  /** Tower Defense: Save the Shawarma Place was defeated. */
  shawarmaPlace: boolean;
  /** Tower Defense: Black Swan is in the victory display. */
  blackSwan: boolean;
  /** Tower Defense: Avengers Tower has the Damaged trait. */
  towerDamaged: boolean;
  /** Thanos: Defensive Protocols is in the victory display. */
  protocols: boolean;
  /** Thanos: The Infinity Stones 1B was completed. */
  stones: boolean;
  /** Hela: Find the Norn Stones was defeated. */
  nornStones: boolean;
  /** Hela: Retrieve Odin's Armor is in the victory display. */
  armor: boolean;
  /** By seat. */
  remainingHP: number[];
  defeated: boolean[];
}
export interface MtsCampaignPorts extends JessicaJonesPorts {
  makePiece(s: GameState, code: string): Piece;
  /** A random number in [0, 1) from the game's seed. */
  random(s: GameState): number;
  /** Put a side scheme into play with its printed threat and hinder. */
  enterSideScheme(s: GameState, p: Piece): void;
  /** Put an ownerless ally into play under this player's control. */
  putAlly(s: GameState, p: Piece, playerId: string): void;
  /** The active player could put this card into play now. */
  canPutIntoPlay(s: GameState, p: Piece): boolean;
  transferControl(s: GameState, id: string, playerId: string): void;
  /** Search the encounter deck, discard pile and set-aside area for this
   * player's nemesis minion and put it into play engaged with them. */
  nemesisMinion(s: GameState, playerId: string): void;
  /** Discard a card from the active player's hand. */
  discardHandCard(s: GameState, id: string): void;
}

const M = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `mtsc:${name}`,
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
): Option => ({ id, label, effects, image });
const name = (code: string) => card(code)?.name || code;
const includes = (list: readonly string[], code: string) => list.includes(code);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const over = (s: GameState) => s.phase === "won" || s.phase === "lost";
/** The first player, or the next player in order once they are defeated. */
function firstPlayer(s: GameState): string | undefined {
  if (alive(s, s.firstPlayerId)) return s.firstPlayerId;
  return playerOrder(s).find((seat) => !seat.eliminated)?.id;
}
const seatsInOrder = (s: GameState) =>
  playerOrder(s).filter((seat) => !seat.eliminated);
/** A card's printed victory value, if it has one. */
function victoryValue(code: string): number | undefined {
  const found = /Victory (-?\d+)/.exec(
    (card(code)?.text || "").replace(/<[^>]+>/g, ""),
  );
  return found ? Number(found[1]) : undefined;
}
/** An encounter card of the set: no player owns it. */
function encounterPiece(s: GameState, code: string, ports: MtsCampaignPorts) {
  const p = ports.makePiece(s, code);
  delete p.ownerId;
  return p;
}
/** Take a defeated campaign card out of whichever zone it went to. */
function recover(s: GameState, id: string): Piece | undefined {
  for (const zone of [
    s.encounter.discard,
    s.removed,
    s.victoryDisplay || [],
    s.resolving,
    s.sideSchemes,
  ]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  return undefined;
}
const has = (setup: MtsCampaignSetup, record: MtsCampaignRecord) =>
  setup.records.includes(record);

/** The set's side schemes, Black Swan, Summoned Back and Jormungand are
 * encounter cards, whatever faction the catalog gives them. */
export function mtsCampaignEncounterFace(code: string): boolean {
  return includes(MTS_CAMPAIGN_ENCOUNTER_FACES, code);
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Setup, for the seat being built: in an expert campaign the identity
 * starts at its recorded hit points unless its player heals to full. */
export function mtsCampaignSeatSetup(
  s: GameState,
  setup: MtsCampaignSetup | undefined,
  seatIndex: number,
): void {
  if (setup?.campaign !== "mts") return;
  s.mtsCampaign ||= {
    expert: setup.expert,
    setup: structuredClone(setup),
    defeated: [],
  };
  const seat = setup.seats[seatIndex];
  if (seat?.hp !== undefined)
    s.player.hp = Math.max(1, Math.min(seat.hp, s.player.hp));
}

/** Setup, after the scenario's own: the scenario's campaign side scheme
 * enters play, Security Breach or Summoned Back joins the encounter deck and
 * the expert campaign's acceleration tokens go on the main scheme. The steps
 * that follow the opening hands wait for them (mtsCampaignSetupEffects). */
export function mtsCampaignEncounterSetup(
  s: GameState,
  setup: MtsCampaignSetup | undefined,
  ports: MtsCampaignPorts,
): void {
  if (setup?.campaign !== "mts") return;
  const scheme = MTS_CAMPAIGN_SIDE_SCHEMES[setup.stage];
  if (scheme) {
    ports.enterSideScheme(s, encounterPiece(s, scheme, ports));
    ports.log(s, `Campaign: ${name(scheme)} is put into play.`, "bad");
  }
  const added = [
    ...(setup.stage === 0 || (setup.stage <= 2 && has(setup, "securityBreach"))
      ? [SECURITY_BREACH]
      : []),
    ...(setup.stage >= 3 ? [SUMMONED_BACK] : []),
  ];
  if (added.length) {
    for (const code of added)
      s.encounter.deck.push(encounterPiece(s, code, ports));
    ports.shuffleEncounter(s);
    ports.log(
      s,
      `Campaign: ${added.map(name).join(", ")} is shuffled into the encounter deck.`,
      "bad",
    );
  }
  // Tower Defense's players choose a main scheme after the opening hands.
  const tokens = setup.seats.filter((seat) => seat.healed).length;
  if (tokens && setup.stage !== 1) {
    s.encounter.acceleration += tokens;
    ports.log(
      s,
      `Campaign: ${tokens} acceleration ${tokens === 1 ? "token goes" : "tokens go"} on the main scheme for the players who heal to full.`,
      "bad",
    );
  }
}

/** Setup steps after the opening hands, in the order of the campaign
 * instructions. */
export function mtsCampaignSetupEffects(s: GameState): Effect[] {
  const setup = s.mtsCampaign?.setup;
  if (!setup) return [];
  const first = firstPlayer(s);
  const seats = seatsInOrder(s);
  const each = (type: string, fields: Record<string, unknown> = {}) =>
    seats.map((seat) =>
      M(type, { ...fields, playerId: seat.id, actorId: seat.id }),
    );
  const effects: Effect[] = [];
  if (setup.stage === 2 && has(setup, "cosmo") && first)
    effects.push(M("put-ally", { code: COSMO, actorId: first }));
  if (setup.stage >= 2 && has(setup, "shawarma"))
    effects.push(...each("shuffle-in", { code: SHAWARMA }));
  if (setup.stage >= 3 && has(setup, "systemShock"))
    effects.push(...each("shuffle-in", { code: SYSTEM_SHOCK }));
  if (setup.stage >= 3 && has(setup, "stones"))
    effects.push(...each("discard-half"));
  if (setup.stage === 2 && has(setup, "blackSwan") && first)
    effects.push(M("black-swan", { actorId: first }));
  if (setup.stage === 4 && has(setup, "nornStone"))
    effects.push(...each("norn-stone"));
  if (setup.stage === 4 && has(setup, "odin") && first)
    effects.push(M("put-ally", { code: ODIN_KING, actorId: first }));
  if (setup.stage === 1)
    setup.seats.forEach((seat, i) => {
      const player = s.players[i];
      if (seat.healed && player && !player.eliminated)
        effects.push(
          M("tower-token", { playerId: player.id, actorId: player.id }),
        );
    });
  if (setup.stage === 2 && has(setup, "towerDamaged"))
    effects.push(
      ...seats.map((seat) =>
        E("damage", {
          target: "hero",
          amount: TOWER_DAMAGE,
          source: "campaign",
          actorId: seat.id,
        }),
      ),
    );
  return effects;
}

// ---------------------------------------------------------------------------
// Encounter cards
// ---------------------------------------------------------------------------

/** When Revealed: Security Breach and Summoned Back. */
export function mtsCampaignReveal(s: GameState, p: Piece): Effect[] | null {
  if (!includes(MTS_CAMPAIGN_ENCOUNTER_CODES, p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  return p.code === SECURITY_BREACH
    ? [M("breach", { id: p.id })]
    : [M("summoned", { playerId, actorId: playerId })];
}

/** When Defeated abilities of the campaign side schemes. Security Breach
 * returns its facedown cards at once; the flips follow as responses. */
export function mtsCampaignSideSchemeDefeated(
  s: GameState,
  p: Piece,
  ports: Pick<MtsCampaignPorts, "log">,
): Effect[] {
  if (!mtsCampaignEncounterFace(p.code) || isTextBlank(s, p)) return [];
  const st = s.mtsCampaign;
  if (st && !st.defeated.includes(p.code)) st.defeated.push(p.code);
  const seats = seatsInOrder(s);
  const flip = M("flip", { id: p.id, code: p.code });
  switch (p.code) {
    case SECURITY_BREACH: {
      const stored = p.storedCards || [];
      p.storedCards = [];
      for (const q of stored) {
        const owner = s.players.find((seat) => seat.id === q.ownerId);
        if (owner && !owner.eliminated) seatView(s, owner).player.hand.push(q);
        else s.removed.push(q);
      }
      if (stored.length)
        ports.log(
          s,
          `${name(SECURITY_BREACH)}: ${stored.length} facedown ${stored.length === 1 ? "card returns" : "cards return"} to ${stored.length === 1 ? "its owner's hand" : "their owners' hands"}.`,
          "good",
        );
      return [];
    }
    case SECURE_THE_LANDING_PAD:
      return [flip];
    case SAVE_THE_SHAWARMA_PLACE:
      return [
        ...seats.map((seat) =>
          M("shuffle-in", {
            code: SHAWARMA,
            playerId: seat.id,
            actorId: seat.id,
          }),
        ),
        flip,
      ];
    case HACK_SANCTUARYS_COMPUTER:
      return [
        ...seats.map((seat) =>
          M("search", { playerId: seat.id, actorId: seat.id }),
        ),
        flip,
      ];
    case FIND_THE_NORN_STONES:
      return [
        ...seats.map((seat) =>
          M("norn-stone", { playerId: seat.id, actorId: seat.id }),
        ),
        flip,
      ];
    case RETRIEVE_ODINS_ARMOR:
      return [M("odin-king")];
    case OPEN_THE_DUNGEONS:
      return [
        M("captives", {
          remaining: seats.map((seat) => seat.id),
          actorId: seats[0]?.id,
        }),
        flip,
      ];
    default:
      return [];
  }
}
/** Victory values of the set's side schemes and Black Swan. */
export function mtsCampaignVictoryValue(code: string): number | undefined {
  return mtsCampaignEncounterFace(code) ? victoryValue(code) : undefined;
}
/** Black Swan (Victory 2) goes to the victory display when defeated. */
export function mtsCampaignVictoryMinion(p: Piece): boolean {
  return p.code === BLACK_SWAN;
}

/** Find the Norn Stones: threat comes off only while Hela is Wounded.
 * Retrieve Odin's Armor: only while the first player controls Odin. */
export function mtsCampaignThwartLocked(s: GameState, target: string): boolean {
  const p = s.sideSchemes.find((q) => q.id === target);
  if (!p || isTextBlank(s, p)) return false;
  if (p.code === FIND_THE_NORN_STONES) return !helaWounded(s);
  if (p.code === RETRIEVE_ODINS_ARMOR) return !firstPlayerControlsOdin(s);
  return false;
}
function odinInPlay(s: GameState): Piece | undefined {
  if (s.hela) return helaOdinCaptive(s) ? undefined : helaOdin(s);
  return allInPlay(s).find((p) => p.code === ODIN_KING);
}
function firstPlayerControlsOdin(s: GameState): boolean {
  const odin = odinInPlay(s);
  return !!odin && controller(s, odin.id)?.id === firstPlayer(s);
}

/** Defensive Protocols (Forced Interrupt): when the player phase ends. */
export function mtsCampaignPlayerPhaseEnded(s: GameState): Effect[] {
  return s.sideSchemes
    .filter((p) => p.code === DEFENSIVE_PROTOCOLS && live(s, p))
    .map((p) => M("crash", { id: p.id, actorId: s.firstPlayerId }));
}

/** Jormungand: Loki gets +4 hit points per player while it is attached.
 * True when the villain's hit points went down. */
export function mtsCampaignSyncHealth(s: GameState): boolean {
  const st = s.mtsCampaign;
  if (!st || !s.villain) return false;
  const want = s.attachments.some(
    (p) => p.code === JORMUNGAND && p.attachedTo === s.villain.id && live(s, p),
  )
    ? JORMUNGAND_HP * s.playerCount
    : 0;
  const had = st.jormungand || 0;
  if (want === had) return false;
  s.villain.maxHp += want - had;
  s.villain.hp += want - had;
  st.jormungand = want;
  return want < had;
}
/** Jormungand (Forced Interrupt): when Loki is defeated, it is removed from
 * the game; the next Loki starts without its hit points. */
export function mtsCampaignLokiDefeated(s: GameState, lokiId: string): void {
  const st = s.mtsCampaign;
  for (let i = s.attachments.length - 1; i >= 0; i--) {
    const p = s.attachments[i];
    if (p.code !== JORMUNGAND || p.attachedTo !== lokiId) continue;
    s.attachments.splice(i, 1);
    delete p.attachedTo;
    s.removed.push(p);
  }
  if (st) st.jormungand = 0;
}

// ---------------------------------------------------------------------------
// Player cards
// ---------------------------------------------------------------------------

/** Norn Stone: your hero gets +1 THW, +1 ATK and +1 DEF. */
export function mtsCampaignHeroStats<
  T extends { attack: number; thwart: number; defense: number },
>(s: GameState, stats: T): T {
  const n = s.player.inPlay.filter(
    (p) =>
      (p.code === NORN_STONE || p.code === NORN_STONE_FLIPPED) && live(s, p),
  ).length;
  if (!n) return stats;
  return {
    ...stats,
    attack: stats.attack + n,
    thwart: stats.thwart + n,
    defense: stats.defense + n,
  };
}
/** Hogun: his attacks gain piercing. */
export function mtsCampaignKeyword(
  s: GameState,
  p: Piece,
  keyword: string,
): boolean {
  return keyword === "Piercing" && p.code === HOGUN && live(s, p);
}
/** Fandral: his basic THW ignores crisis icons. */
export function mtsCampaignIgnoresCrisis(s: GameState, p: Piece): boolean {
  return p.code === FANDRAL && live(s, p);
}
/** Cosmo and Odin (King) do not count against the ally limit. */
export function mtsCampaignAllyExcluded(s: GameState, p: Piece): boolean {
  return (p.code === COSMO || p.code === ODIN_KING) && live(s, p);
}
/** Cosmo and Odin (King), Forced Interrupt: when he leaves play, remove him
 * from the game. */
export function mtsCampaignRemovedOnLeave(code: string): boolean {
  return code === COSMO || code === ODIN_KING;
}
/** Odin on his King side no longer loses the game when he leaves play. */
export function mtsCampaignOdinKing(s: GameState): boolean {
  return !!s.mtsCampaign?.odinKing;
}
/** System Shock: "You cannot choose to discard this card from your hand." */
export function mtsCampaignCanChooseDiscard(p: Piece): boolean {
  return p.code !== SYSTEM_SHOCK;
}
/** Tower Defense: the expert acceleration tokens on the main scheme in
 * focus. */
export function mtsCampaignAcceleration(s: GameState): number {
  const tokens = s.mtsCampaign?.towerTokens;
  return tokens && s.towerDefense ? tokens[s.towerDefense.focus] || 0 : 0;
}

/** Norn Stone's Hero Action and Alter-Ego Action, Lady Sif's Action and
 * System Shock's Alter-Ego Action from the hand. */
export function mtsCampaignAbilityOptions(
  s: GameState,
  id: string,
  ports: Pick<MtsCampaignPorts, "canPay">,
): Option[] {
  if (s.phase !== "player") return [];
  const playerId = s.activePlayerId;
  const shock = s.player.hand.find((p) => p.id === id);
  if (shock) {
    if (
      shock.code !== SYSTEM_SHOCK ||
      s.player.form !== "alter" ||
      !ports.canPay(s, 1, ["mental"])
    )
      return [];
    return [
      O(
        "mts-shock",
        `${name(SYSTEM_SHOCK)} · spend a mental resource: remove it from the game`,
        [M("shock-pay", { id, playerId, actorId: playerId })],
        SYSTEM_SHOCK,
      ),
    ];
  }
  const p = s.player.inPlay.find((q) => q.id === id);
  if (!p || !live(s, p)) return [];
  switch (p.code) {
    case NORN_STONE:
      return s.player.form === "hero"
        ? [
            O(
              "mts-norn-ready",
              `${name(NORN_STONE)} · ready your hero, then flip ${name(NORN_STONE)}`,
              [M("norn-ready", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case NORN_STONE_FLIPPED:
      return s.player.form === "alter" && !p.exhausted
        ? [
            O(
              "mts-norn-heal",
              `${name(NORN_STONE)} · exhaust it: heal 1 damage from your identity`,
              [M("norn-heal", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    case LADY_SIF:
      return p.exhausted && ports.canPay(s, 1, ["physical"])
        ? [
            O(
              "mts-sif",
              `${name(LADY_SIF)} · spend a physical resource: ready ${name(LADY_SIF)}`,
              [M("sif-pay", { id, playerId, actorId: playerId })],
              p.code,
            ),
          ]
        : [];
    default:
      return [];
  }
}

// ---------------------------------------------------------------------------
// State checks
// ---------------------------------------------------------------------------

/** "The first player gains control of Cosmo/Odin" and "Black Swan engages
 * the first player": each follows the first player; Black Swan's Forced
 * Response makes each newly engaged player discard a card. */
export function mtsCampaignCheck(
  s: GameState,
  ports: Pick<MtsCampaignPorts, "transferControl">,
): Effect[] {
  const st = s.mtsCampaign;
  if (!st || over(s)) return [];
  const first = firstPlayer(s);
  if (!first) return [];
  for (const seat of s.players) {
    if (seat.id === first) continue;
    for (const p of [...seatView(s, seat).player.inPlay])
      if (
        (p.code === COSMO || p.code === ODIN_KING) &&
        live(s, p) &&
        p.id !== s.hela?.odinId
      )
        ports.transferControl(s, p.id, first);
  }
  const effects: Effect[] = [];
  for (const m of s.minions) {
    if (m.code !== BLACK_SWAN || !live(s, m)) continue;
    m.engagedWith = first;
    if (st.swan === first) continue;
    st.swan = first;
    effects.push(M("swan-discard", { playerId: first, actorId: first }));
  }
  return effects;
}

// ---------------------------------------------------------------------------
// Victory facts
// ---------------------------------------------------------------------------

/** The facts the campaign's victory instructions record, read from the
 * finished game. */
export function mtsCampaignOutcome(s: GameState): MtsCampaignOutcome {
  const defeated = s.mtsCampaign?.defeated || [];
  const display = s.victoryDisplay || [];
  const inDisplay = (code: string) => display.some((p) => p.code === code);
  return {
    landingPad: defeated.includes(SECURE_THE_LANDING_PAD),
    knowhere:
      !!s.ebonyMaw && KNOWHERE_STAGE_TWO.includes(s.ebonyMaw.currentMain.code),
    shawarmaPlace: defeated.includes(SAVE_THE_SHAWARMA_PLACE),
    blackSwan: inDisplay(BLACK_SWAN),
    towerDamaged: (s.environments || []).some((p) => p.code === DAMAGED_TOWER),
    protocols: inDisplay(DEFENSIVE_PROTOCOLS),
    stones:
      !!s.thanos && BALANCE_THE_SCALES.includes(s.thanos.currentMain.code),
    nornStones: defeated.includes(FIND_THE_NORN_STONES),
    armor: inDisplay(RETRIEVE_ODINS_ARMOR),
    remainingHP: s.players.map((seat) => seatView(s, seat).player.hp),
    defeated: s.players.map((seat) => !!seat.eliminated),
  };
}

// ---------------------------------------------------------------------------
// Effects
// ---------------------------------------------------------------------------

export function resolveMtsCampaignEffect(
  s: GameState,
  e: Effect,
  ports: MtsCampaignPorts,
): boolean {
  if (!e.type.startsWith("mtsc:")) return false;
  const st = s.mtsCampaign;
  const playerId = String(e.playerId || s.activePlayerId);
  const view = alive(s, playerId) ? seatView(s, playerId) : undefined;
  switch (e.type) {
    case "mtsc:put-ally": {
      // Cosmo and Odin (King): "The first player gains control."
      const first = firstPlayer(s);
      if (!first || over(s)) return true;
      const p = encounterPiece(s, String(e.code), ports);
      ports.putAlly(s, p, first);
      ports.log(
        s,
        `Campaign: ${name(p.code)} enters play under ${ports.heroName(s, first)}'s control.`,
        "good",
      );
      return true;
    }
    case "mtsc:shuffle-in": {
      if (!view) return true;
      const p = ports.makePiece(s, String(e.code));
      p.ownerId = playerId;
      view.player.deck.push(p);
      ports.shuffleDeck(s, playerId);
      ports.log(
        s,
        `${ports.heroName(s, playerId)} shuffles a copy of ${name(p.code)} into their deck.`,
        e.code === SYSTEM_SHOCK ? "bad" : "good",
      );
      return true;
    }
    case "mtsc:discard-half": {
      if (!view) return true;
      // Fractional values are rounded up.
      const n = Math.ceil(view.player.deck.length / 2);
      if (n) ports.mill(s, playerId, n);
      ports.log(
        s,
        `Campaign: The Infinity Stones 1B was completed. ${ports.heroName(s, playerId)} discards the top half of their deck (${n} ${n === 1 ? "card" : "cards"}).`,
        "bad",
      );
      return true;
    }
    case "mtsc:black-swan": {
      const first = firstPlayer(s);
      if (!first || over(s)) return true;
      const p = encounterPiece(s, BLACK_SWAN, ports);
      ports.putMinion(s, p, first);
      ports.log(
        s,
        `Campaign: ${name(BLACK_SWAN)} enters play engaged with ${ports.heroName(s, first)}.`,
        "bad",
      );
      if (st) st.swan = first;
      ports.queue(s, M("swan-discard", { playerId: first, actorId: first }));
      return true;
    }
    case "mtsc:swan-discard": {
      // Forced Response: after Black Swan engages you, discard 1 card.
      if (!view) return true;
      const choosable = view.player.hand.filter(mtsCampaignCanChooseDiscard);
      if (!choosable.length) {
        ports.log(
          s,
          `${name(BLACK_SWAN)}: ${ports.heroName(s, playerId)} has no card to discard.`,
          "info",
        );
        return true;
      }
      ports.choose(
        s,
        name(BLACK_SWAN),
        "Black Swan engages you. Discard 1 card from your hand.",
        choosable.map((p) =>
          O(
            p.id,
            name(p.code),
            [M("discard-hand", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        ),
      );
      return true;
    }
    case "mtsc:discard-hand":
      if (s.player.hand.some((p) => p.id === e.id))
        ports.discardHandCard(s, String(e.id));
      return true;
    case "mtsc:tower-token": {
      if (!view || !s.towerDefense) return true;
      ports.choose(
        s,
        "Expert campaign",
        "Place your acceleration token on one of the main schemes.",
        (["proxima", "corvus"] as const).map((key) =>
          O(
            key,
            key === "proxima"
              ? "Under Siege (Proxima Midnight)"
              : "The Armies of Thanos (Corvus Glaive)",
            [M("tower-token-place", { key, playerId, actorId: playerId })],
          ),
        ),
      );
      return true;
    }
    case "mtsc:tower-token-place": {
      if (!st) return true;
      const key = e.key as TowerKey;
      st.towerTokens ||= {};
      st.towerTokens[key] = (st.towerTokens[key] || 0) + 1;
      ports.log(
        s,
        `Campaign: ${view ? ports.heroName(s, playerId) : "A player"} places an acceleration token on ${key === "proxima" ? "Under Siege" : "The Armies of Thanos"}.`,
        "bad",
      );
      return true;
    }
    case "mtsc:breach": {
      // When Revealed: each player places a random card from their hand
      // facedown here.
      const scheme = s.sideSchemes.find((p) => p.id === e.id);
      if (!scheme) return true;
      for (const seat of seatsInOrder(s)) {
        const hand = seatView(s, seat).player.hand;
        if (!hand.length) continue;
        const [q] = hand.splice(Math.floor(ports.random(s) * hand.length), 1);
        q.ownerId ||= seat.id;
        (scheme.storedCards ||= []).push(q);
        ports.log(
          s,
          `${ports.heroName(s, seat.id)} places a random card from their hand facedown under ${name(SECURITY_BREACH)}.`,
          "bad",
        );
      }
      return true;
    }
    case "mtsc:summoned": {
      if (!view) return true;
      ports.revealHidden(s);
      ports.nemesisMinion(s, playerId);
      ports.shuffleEncounter(s);
      ports.log(
        s,
        `${name(SUMMONED_BACK)}: ${ports.heroName(s, playerId)}'s nemesis minion is summoned back. The encounter deck is shuffled.`,
        "bad",
      );
      return true;
    }
    case "mtsc:flip": {
      const back = FLIPS[String(e.code)];
      const p = back && !over(s) ? recover(s, String(e.id)) : undefined;
      if (!p) return true;
      p.code = back;
      delete p.ownerId;
      const first = firstPlayer(s);
      ports.log(s, `${name(String(e.code))} flips: ${name(back)}.`, "info");
      switch (back) {
        case COSMO:
          if (first) ports.putAlly(s, p, first);
          else s.removed.push(p);
          break;
        case BLACK_SWAN:
          if (!first) {
            s.encounter.discard.push(p);
            break;
          }
          ports.putMinion(s, p, first);
          if (st) st.swan = first;
          ports.queue(
            s,
            M("swan-discard", { playerId: first, actorId: first }),
          );
          break;
        case DEFENSIVE_PROTOCOLS:
        case RETRIEVE_ODINS_ARMOR:
          ports.enterSideScheme(s, p);
          break;
        case JORMUNGAND:
          // Attach to Loki.
          if (s.loki && s.villain) ports.attach(s, p, s.villain.id);
          else s.encounter.discard.push(p);
          break;
      }
      return true;
    }
    case "mtsc:search": {
      // Hack Sanctuary's Computer: search your deck and discard pile for 1
      // card, add it to your hand and shuffle your deck.
      if (!view) return true;
      ports.revealHidden(s);
      const seen = new Set<string>();
      const options = [
        ...view.player.deck.map((p) => ({ p, zone: "deck" })),
        ...view.player.discard.map((p) => ({ p, zone: "discard pile" })),
      ]
        .filter(({ p, zone }) => {
          const key = `${p.code}:${zone}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map(({ p, zone }) =>
          O(
            p.id,
            `${name(p.code)} (${zone})`,
            [M("search-take", { id: p.id, playerId, actorId: playerId })],
            p.code,
          ),
        );
      if (!options.length) {
        ports.shuffleDeck(s, playerId);
        return true;
      }
      ports.choose(
        s,
        name(HACK_SANCTUARYS_COMPUTER),
        "Search your deck and discard pile for 1 card and add it to your hand. Then shuffle your deck.",
        options,
      );
      return true;
    }
    case "mtsc:search-take": {
      if (!view) return true;
      for (const zone of [view.player.deck, view.player.discard]) {
        const i = zone.findIndex((p) => p.id === e.id);
        if (i < 0) continue;
        const [p] = zone.splice(i, 1);
        view.player.hand.push(p);
        ports.log(
          s,
          `${ports.heroName(s, playerId)} adds ${name(p.code)} to their hand.`,
          "good",
        );
        break;
      }
      ports.shuffleDeck(s, playerId);
      return true;
    }
    case "mtsc:norn-stone": {
      // Each player puts a Norn Stone into play on its Setup side.
      if (!view || over(s)) return true;
      const p = ports.makePiece(s, NORN_STONE);
      p.ownerId = playerId;
      ports.putIntoPlay(s, p);
      ports.log(
        s,
        `${name(NORN_STONE)} enters play under ${ports.heroName(s, playerId)}'s control.`,
        "good",
      );
      return true;
    }
    case "mtsc:odin-king": {
      // Retrieve Odin's Armor: heal all damage from Odin and flip him to
      // his King side.
      const odin = odinInPlay(s);
      if (!odin) return true;
      odin.damage = 0;
      odin.code = ODIN_KING;
      if (st) st.odinKing = true;
      ports.log(
        s,
        "Odin recovers his armor: all damage is healed and he rises as King of Asgard.",
        "good",
      );
      return true;
    }
    case "mtsc:captives": {
      // Open the Dungeons: in player order, each player chooses 1 Captive
      // ally from the campaign set and puts it into play.
      const [next, ...rest] = (e.remaining as string[]) || [];
      if (!next || over(s)) return true;
      const after = rest.length
        ? [M("captives", { remaining: rest, actorId: rest[0] })]
        : [];
      if (!alive(s, next)) {
        ports.queue(s, ...after);
        return true;
      }
      const taken = new Set(allInPlay(s).map((p) => p.code));
      const options = MTS_CAPTIVE_ALLIES.filter((code) => !taken.has(code))
        .map((code) => {
          const p = ports.makePiece(s, code);
          p.ownerId = next;
          return { code, ok: ports.canPutIntoPlay(seatView(s, next), p) };
        })
        .filter((x) => x.ok)
        .map(({ code }) =>
          O(
            code,
            name(code),
            [M("captive", { code, playerId: next, actorId: next }), ...after],
            code,
          ),
        );
      if (!options.length) {
        ports.queue(s, ...after);
        return true;
      }
      ports.choose(
        s,
        name(OPEN_THE_DUNGEONS),
        "Choose a Captive ally and put it into play under your control.",
        options,
      );
      return true;
    }
    case "mtsc:captive": {
      if (!view || over(s)) return true;
      const p = ports.makePiece(s, String(e.code));
      p.ownerId = playerId;
      if (!ports.canPutIntoPlay(s, p)) return true;
      ports.putIntoPlay(s, p);
      ports.log(
        s,
        `${name(p.code)} is freed and joins ${ports.heroName(s, playerId)}.`,
        "good",
      );
      return true;
    }
    case "mtsc:crash": {
      // Defensive Protocols: a crash counter; at the second, each player
      // adds a System Shock to their hand and the card is removed.
      const p = s.sideSchemes.find((q) => q.id === e.id);
      if (!st || !p) return true;
      st.crash ||= {};
      const count = (st.crash[p.id] || 0) + 1;
      st.crash[p.id] = count;
      ports.log(
        s,
        `${name(DEFENSIVE_PROTOCOLS)}: crash counter ${count} of ${CRASH_LIMIT}.`,
        "bad",
      );
      if (count < CRASH_LIMIT) return true;
      delete st.crash[p.id];
      for (const seat of seatsInOrder(s)) {
        const shock = ports.makePiece(s, SYSTEM_SHOCK);
        shock.ownerId = seat.id;
        seatView(s, seat).player.hand.push(shock);
      }
      ports.removeFromGame(s, p.id);
      ports.log(
        s,
        `${name(DEFENSIVE_PROTOCOLS)} crashes the system: each player adds ${name(SYSTEM_SHOCK)} to their hand, and the card is removed from the game.`,
        "bad",
      );
      return true;
    }
    case "mtsc:norn-ready": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.code !== NORN_STONE) return true;
      p.code = NORN_STONE_FLIPPED;
      ports.queue(s, E("ready", { target: "hero", actorId: playerId }));
      ports.log(s, `${name(NORN_STONE)} readies the hero and flips.`, "good");
      return true;
    }
    case "mtsc:norn-heal": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || p.code !== NORN_STONE_FLIPPED || p.exhausted) return true;
      p.exhausted = true;
      ports.queue(
        s,
        E("heal", { target: "hero", amount: 1, actorId: playerId }),
      );
      return true;
    }
    case "mtsc:shock-pay":
      ports.pay(
        s,
        1,
        ["mental"],
        [M("shock-remove", { id: e.id, playerId, actorId: playerId })],
        name(SYSTEM_SHOCK),
        true,
      );
      return true;
    case "mtsc:shock-remove": {
      const i = s.player.hand.findIndex(
        (p) => p.id === e.id && p.code === SYSTEM_SHOCK,
      );
      if (i < 0) return true;
      s.removed.push(...s.player.hand.splice(i, 1));
      ports.log(
        s,
        `${ports.heroName(s, playerId)} removes ${name(SYSTEM_SHOCK)} from the game.`,
        "good",
      );
      return true;
    }
    case "mtsc:sif-pay":
      ports.pay(
        s,
        1,
        ["physical"],
        [M("sif-ready", { id: e.id, playerId, actorId: playerId })],
        name(LADY_SIF),
        true,
      );
      return true;
    case "mtsc:sif-ready":
      ports.queue(s, E("ready", { target: e.id, actorId: playerId }));
      return true;
    default:
      return true;
  }
}
