import {
  ASPECTS,
  HEROES,
  VILLAINS,
  card,
  deckCodes,
  scenarioModules,
} from "./game/cards";
import { deckErrors, deckOptions, deckSizeFor } from "./game/decks";
import { newGame } from "./game/engine";
import {
  RORS_BASIC_UPGRADES,
  RORS_CAPTIVE_ALLIES,
  RORS_EXPERIMENTAL_WEAPONS,
  RORS_EXPERT_OBLIGATIONS,
  RORS_IMPROVED_UPGRADES,
  RORS_TECH_UPGRADES,
  rorsCampaignOutcome,
  type RorsCampaignSetup,
} from "./game/rors-campaign";
import { upgradeSave } from "./game/team";
import type { ActionReview, Aspect, GameState, Pacing } from "./game/types";
import { readStorage, writeStorage } from "./browser-storage";

export const CAMPAIGNS_KEY = "champions.campaigns.v1";
export const CAMPAIGN_LIMIT = 10;
export const CAMPAIGN_BACKUP_BYTES = 10 * 1024 * 1024;
export interface CampaignLibrary {
  campaigns: Campaign[];
  warning: string;
}
export interface CampaignSeat {
  heroId: string;
  aspect: Aspect;
  deckCards: string[];
  deckAspects?: Aspect[];
}
export interface CampaignStage {
  villainId: string;
  modules: string[];
}
export interface CampaignAttempt {
  missionId: string;
  stage: number;
  outcome: "won" | "lost";
  round: number;
  seed: number;
  finishedAt: string;
  delayCounters?: number;
}
/** The Rise of Red Skull campaign's five scenarios, in order. */
export const RORS_CAMPAIGN_VILLAINS = [
  "crossbones",
  "absorbing_man",
  "taskmaster",
  "zola",
  "red_skull",
] as const;
/** A deck's minimum size; a deck that loses an ally below it gains a card. */
const MIN_DECK_SIZE = 40;
export interface RorsCampaignPlayer {
  /** Expert campaign: the remaining hit points recorded after the last win. */
  hp?: number;
  /** Expert campaign: defeated in the last win; this player rejoins at full
   * hit points by adding an obligation. */
  defeated?: boolean;
  /** Expert campaign: the obligations from this player's Expert Campaign Set
   * in their deck. */
  obligations: string[];
  /** The Tech upgrade chosen after Crossbones. */
  tech?: string;
  /** The Basic (or, after Zola, Improved) Condition upgrade. */
  condition?: string;
  /** Allies rescued from Taskmaster's encounter set. */
  rescued: string[];
}
/** The campaign log on the rulebook's back cover. */
export interface RorsCampaignLog {
  players: RorsCampaignPlayer[];
  /** Crossbones: Experimental Weapons added to the encounter deck. */
  experimental: string[];
  /** Absorbing Man: delay counters on the main scheme. */
  delay?: number;
  /** Zola: the seats engaged with an enemy. */
  engaged: number[];
  /** Zola: allies removed from the campaign by Hydra Prison. */
  removedAllies: { seat: number; code: string }[];
  /** Campaign cards removed from the campaign log. */
  removed: string[];
}
export type RorsCampaignReward = "tech" | "basic" | "improved";
export interface OfficialCampaign {
  id: "rors";
  /** The expert campaign's persistent damage and obligations. */
  expert: boolean;
  log: RorsCampaignLog;
  /** Victory instructions waiting for the players' choices. */
  pending?: { kind: RorsCampaignReward; seats: number[] };
  /** Every scenario won, or the expert campaign lost to Red Skull. */
  status?: "won" | "lost";
}
export interface Campaign {
  version: 1;
  id: string;
  name: string;
  createdAt: string;
  heroes: CampaignSeat[];
  difficulty: "standard" | "expert";
  heroic: number;
  stages: CampaignStage[];
  attempts: CampaignAttempt[];
  notes: string;
  /** The only active table, saved atomically with its campaign journal. */
  game: GameState | null;
  /** An official campaign's rules and log. */
  official?: OfficialCampaign;
}
function requireValue(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}
function validateCampaignTable(g: GameState) {
  const object = (value: unknown) =>
    !!value && typeof value === "object" && !Array.isArray(value);
  const pieces = (value: unknown) =>
    Array.isArray(value) &&
    value.length <= 1000 &&
    value.every(
      (p) =>
        object(p) &&
        typeof p.id === "string" &&
        typeof p.code === "string" &&
        card(p.code)?.code === p.code &&
        Number.isFinite(p.damage) &&
        Number.isFinite(p.counters),
    );
  const player = (p: GameState["player"]) =>
    object(p) &&
    ["hero", "alter"].includes(p.form) &&
    Number.isFinite(p.hp) &&
    [p.hand, p.deck, p.discard, p.inPlay].every(pieces);
  const effects = (value: unknown) =>
    Array.isArray(value) &&
    value.length <= 1000 &&
    value.every((e) => object(e) && typeof e.type === "string");
  const review = (r: ActionReview) =>
    object(r) &&
    Number.isInteger(r.id) &&
    [r.title, r.actor, r.phase].every((v) => typeof v === "string") &&
    Array.isArray(r.messages) &&
    r.messages.every((v) => typeof v === "string") &&
    Array.isArray(r.changes) &&
    r.changes.every(
      (v) =>
        object(v) &&
        typeof v.label === "string" &&
        [v.before, v.after].every(
          (x) => typeof x === "string" || Number.isFinite(x),
        ),
    ) &&
    (r.cards === undefined ||
      (Array.isArray(r.cards) &&
        r.cards.every(
          (v) =>
            object(v) &&
            [v.id, v.name, v.label, v.detail, v.kind].every(
              (x) => typeof x === "string",
            ) &&
            (v.code === undefined || card(v.code)?.code === v.code),
        ))) &&
    (r.attack === undefined ||
      (object(r.attack) &&
        [r.attack.attacker, r.attack.target, r.attack.identity].every(
          (p, index) =>
            object(p) &&
            typeof p.name === "string" &&
            (card(p.code)?.code === p.code ||
              // A facedown Controlled attacker is shown by its card back.
              (index === 0 && p.code === "back:hero")),
        ) &&
        typeof r.attack.label === "string")) &&
    (r.payment === undefined ||
      (object(r.payment) &&
        typeof r.payment.title === "string" &&
        Number.isFinite(r.payment.cost) &&
        Number.isFinite(r.payment.total))) &&
    (r.calculation === undefined ||
      (object(r.calculation) &&
        typeof r.calculation.label === "string" &&
        typeof r.calculation.note === "string" &&
        Number.isFinite(r.calculation.total) &&
        Array.isArray(r.calculation.parts) &&
        r.calculation.parts.every(
          (p) =>
            object(p) &&
            typeof p.label === "string" &&
            Number.isFinite(p.value),
        )));
  requireValue(
    ["mulligan", "player", "villain", "won", "lost"].includes(g.phase) &&
      Number.isInteger(g.round) &&
      g.round > 0 &&
      g.round <= 10000 &&
      Number.isInteger(g.seed) &&
      Number.isInteger(g.nextId) &&
      g.nextId > 0 &&
      object(g.flags) &&
      typeof g.guided === "boolean",
    "Invalid saved table progress.",
  );
  requireValue(
    player(g.player) &&
      object(g.encounter) &&
      [
        g.minions,
        g.sideSchemes,
        g.attachments,
        g.removed,
        g.resolving,
        g.encounter.deck,
        g.encounter.discard,
        g.encounter.dealt,
      ].every(pieces) &&
      (g.environments === undefined || pieces(g.environments)),
    "Invalid saved card zones.",
  );
  requireValue(
    g.playerCount === g.players.length &&
      g.players.every(
        (seat) =>
          player(seat.player) &&
          object(seat.flags) &&
          typeof seat.id === "string" &&
          ASPECTS.some((a) => a.id === seat.aspect),
      ) &&
      new Set(g.players.map((seat) => seat.id)).size === g.players.length &&
      [g.activePlayerId, g.firstPlayerId, g.turnPlayerId].every((id) =>
        g.players.some((seat) => seat.id === id),
      ),
    "Invalid saved player order.",
  );
  requireValue(
    card(g.villain?.code)?.type_code === "villain" &&
      Number.isFinite(g.villain.hp) &&
      card(g.scheme?.code)?.type_code === "main_scheme" &&
      Number.isFinite(g.scheme.threat),
    "Invalid saved opposition.",
  );
  requireValue(
    effects(g.queue) &&
      Array.isArray(g.log) &&
      g.log.every(
        (entry) =>
          object(entry) &&
          typeof entry.text === "string" &&
          Number.isFinite(entry.round),
      ),
    "Invalid saved mission log.",
  );
  requireValue(
    !g.prompt ||
      (object(g.prompt) &&
        ["choice", "payment", "select"].includes(g.prompt.kind) &&
        typeof g.prompt.title === "string" &&
        typeof g.prompt.text === "string" &&
        Array.isArray(g.prompt.options) &&
        g.prompt.options.every(
          (o) =>
            object(o) &&
            typeof o.id === "string" &&
            typeof o.label === "string" &&
            effects(o.effects),
        )),
    "Invalid saved decision.",
  );
  requireValue(
    (!g.review || review(g.review)) &&
      (!g.prompt?.context || review(g.prompt.context)) &&
      (g.prompt?.after === undefined || effects(g.prompt.after)) &&
      (g.timeline === undefined ||
        (Array.isArray(g.timeline) && g.timeline.every(review))) &&
      (g.pacing === undefined ||
        ["guided", "brisk", "expert"].includes(g.pacing)),
    "Invalid saved mission presentation.",
  );
}
export function campaignStage(c: Campaign): number {
  return c.attempts.filter((a) => a.outcome === "won").length;
}
export function defaultCampaignStage(villainId: string): CampaignStage {
  const scenario = VILLAINS.find((v) => v.id === villainId);
  requireValue(scenario, "Choose an implemented scenario.");
  return {
    villainId,
    modules: [...(scenario.defaultModules || [scenario.module])],
  };
}
export function createCampaign(input: {
  name: string;
  heroes: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[];
  stages: CampaignStage[];
  difficulty: "standard" | "expert";
  heroic?: number;
  /** Play The Rise of Red Skull's official campaign rules. */
  official?: { id: "rors"; expert: boolean };
}): Campaign {
  const result: Campaign = {
    version: 1,
    id: crypto.randomUUID(),
    name: input.name.trim(),
    createdAt: new Date().toISOString(),
    heroes: input.heroes.map((seat) => ({
      heroId: seat.heroId,
      aspect: seat.aspect,
      deckCards: [
        ...(seat.deckCards ||
          deckCodes(seat.heroId, seat.aspect, seat.deckAspects)),
      ],
      ...(seat.deckAspects ? { deckAspects: [...seat.deckAspects] } : {}),
    })),
    difficulty: input.difficulty,
    heroic: input.heroic || 0,
    stages: structuredClone(input.stages),
    attempts: [],
    notes: "",
    game: null,
    ...(input.official
      ? {
          official: {
            id: "rors" as const,
            expert: !!input.official.expert,
            log: {
              players: input.heroes.map(() => ({
                obligations: [],
                rescued: [],
              })),
              experimental: [],
              engaged: [],
              removedAllies: [],
              removed: [],
            },
          },
        }
      : {}),
  };
  validateCampaign(result);
  return result;
}
/** Validation also rejects impossible histories (skipped stages, duplicate wins). */
export function validateCampaign(value: unknown): asserts value is Campaign {
  requireValue(value && typeof value === "object", "Invalid campaign.");
  const c = value as Campaign;
  requireValue(
    c.version === 1 && typeof c.id === "string" && c.id.length > 0,
    "Unsupported campaign save.",
  );
  requireValue(
    typeof c.name === "string" &&
      c.name.trim().length > 0 &&
      c.name.length <= 80,
    "Use a campaign name of 1–80 characters.",
  );
  requireValue(
    typeof c.createdAt === "string" && Number.isFinite(Date.parse(c.createdAt)),
    "Invalid campaign date.",
  );
  requireValue(
    typeof c.notes === "string" && c.notes.length <= 4000,
    "Campaign notes may contain up to 4,000 characters.",
  );
  requireValue(
    ["standard", "expert"].includes(c.difficulty) &&
      [0, 1, 2, 3].includes(c.heroic),
    "Invalid campaign difficulty.",
  );
  requireValue(
    Array.isArray(c.heroes) && c.heroes.length >= 1 && c.heroes.length <= 3,
    "Choose one to three heroes.",
  );
  requireValue(
    new Set(c.heroes.map((s) => s?.heroId)).size === c.heroes.length,
    "Each hero may join once.",
  );
  for (const [index, seat] of c.heroes.entries()) {
    requireValue(
      seat &&
        HEROES.some((h) => h.id === seat.heroId) &&
        ASPECTS.some((a) => a.id === seat.aspect),
      "Unsupported campaign hero.",
    );
    requireValue(
      Array.isArray(seat.deckCards) &&
        seat.deckCards.every((code) => typeof code === "string"),
      "Invalid campaign deck.",
    );
    requireValue(
      seat.deckAspects === undefined ||
        (Array.isArray(seat.deckAspects) &&
          seat.deckAspects.every((a) => ASPECTS.some((x) => x.id === a))),
      "Invalid deck aspects.",
    );
    // An ally removed from the campaign no longer counts against its deck's
    // composition; only the minimum size can require a replacement card.
    const errors = deckErrors(
      seat.heroId,
      seat.aspect,
      [...seat.deckCards, ...rorsRemovedAllies(c, index)],
      seat.deckAspects,
    );
    requireValue(!errors.length, errors[0]);
  }
  validateOfficialCampaign(c);
  requireValue(
    Array.isArray(c.stages) && c.stages.length >= 1 && c.stages.length <= 12,
    "Choose 1–12 campaign missions.",
  );
  for (const stage of c.stages) {
    const v = VILLAINS.find((v) => v.id === stage?.villainId);
    requireValue(
      v &&
        Array.isArray(stage.modules) &&
        stage.modules.length === (v.moduleCount || 1),
      "Invalid campaign scenario setup.",
    );
    requireValue(
      new Set(stage.modules).size === stage.modules.length &&
        stage.modules.every((id) =>
          scenarioModules(v.id).some((m) => m.id === id),
        ),
      "Choose distinct supported modular sets.",
    );
  }
  requireValue(
    Array.isArray(c.attempts) && c.attempts.length <= 1000,
    "Invalid campaign journal.",
  );
  let nextStage = 0;
  const ids = new Set<string>();
  for (const a of c.attempts) {
    requireValue(
      a &&
        typeof a.missionId === "string" &&
        !!a.missionId &&
        !ids.has(a.missionId),
      "Duplicate campaign result.",
    );
    requireValue(
      a.stage === nextStage &&
        nextStage < c.stages.length &&
        ["won", "lost"].includes(a.outcome),
      "Invalid campaign progression.",
    );
    requireValue(
      Number.isInteger(a.round) &&
        a.round > 0 &&
        Number.isInteger(a.seed) &&
        a.seed >= 0 &&
        a.seed <= 0xffffffff &&
        Number.isFinite(Date.parse(a.finishedAt)),
      "Invalid campaign result.",
    );
    ids.add(a.missionId);
    if (a.outcome === "won") nextStage++;
  }
  if (c.game !== null) {
    const g = c.game;
    requireValue(
      g && g.version === 1 && g.accountMission?.id && g.campaign?.id === c.id,
      "Invalid campaign table.",
    );
    const index = g.campaign.stage;
    requireValue(
      Number.isInteger(index) && index >= 0 && index < c.stages.length,
      "Invalid campaign mission.",
    );
    const recorded = c.attempts.find(
      (a) => a.missionId === g.accountMission?.id,
    );
    requireValue(
      recorded
        ? c.attempts.at(-1) === recorded &&
            recorded.stage === index &&
            recorded.outcome === g.phase
        : index === nextStage && !["won", "lost"].includes(g.phase),
      "The campaign table does not match its journal.",
    );
    requireValue(
      g.villainId === c.stages[index].villainId &&
        g.difficulty === c.difficulty &&
        (g.heroic || 0) === c.heroic &&
        JSON.stringify(g.modules || [g.module]) ===
          JSON.stringify(c.stages[index].modules),
      "The campaign setup changed.",
    );
    requireValue(
      Array.isArray(g.players) &&
        g.players.length === c.heroes.length &&
        g.players.every(
          (s, i) =>
            s.heroId === c.heroes[i].heroId &&
            // Between an official campaign's scenarios, decks and aspects can
            // change after the finished table (deck customization, an ally
            // removed from the campaign).
            ((!!c.official && ["won", "lost"].includes(g.phase)) ||
              (s.aspect === c.heroes[i].aspect &&
                JSON.stringify(s.deckCards) ===
                  JSON.stringify(c.heroes[i].deckCards))),
        ),
      "The campaign team changed.",
    );
    validateCampaignTable(g);
  }
}
/** Starting another attempt is only legal after the previous one has finished. */
export function launchCampaign(
  c: Campaign,
  pacing: Pacing,
  options: {
    /** Expert campaign: each player heals to full by adding an obligation. */
    heal?: boolean[];
    random?: () => number;
  } = {},
): Campaign {
  validateCampaign(c);
  const stage = campaignStage(c);
  requireValue(stage < c.stages.length, "This campaign is complete.");
  if (c.official) {
    requireValue(!c.official.status, "This campaign is over.");
    requireValue(!c.official.pending, "Choose the campaign rewards first.");
    requireValue(
      c.heroes.every((_, i) => !rorsDeckNeedsCard(c, i)),
      "Add a card to each deck that lost an ally.",
    );
  }
  requireValue(
    !c.game || ["won", "lost"].includes(c.game.phase),
    "Resume the current campaign mission first.",
  );
  requireValue(
    c.attempts.length < 1000,
    "This campaign's attempt limit has been reached.",
  );
  const setup = c.stages[stage];
  const campaign = c.official
    ? rorsCampaignSetup(
        c,
        stage,
        options.heal || [],
        options.random || Math.random,
      )
    : undefined;
  const game = newGame({
    ...c.heroes[0],
    heroes: structuredClone(c.heroes),
    ...setup,
    module: setup.modules[0],
    difficulty: c.difficulty,
    heroic: c.heroic,
    guided: true,
    pacing,
    ...(campaign ? { campaign } : {}),
  });
  game.accountMission = {
    id: crypto.randomUUID(),
    startedAt: new Date().toISOString(),
  };
  game.campaign = { id: c.id, stage };
  return { ...c, game };
}
/** A stale replay or unrelated table cannot advance or replace a newer attempt. */
export function recordCampaignGame(c: Campaign, game: GameState): Campaign {
  if (
    game.campaign?.id !== c.id ||
    !c.game ||
    game.accountMission?.id !== c.game.accountMission?.id
  )
    return c;
  const recorded = c.attempts.some(
    (a) => a.missionId === game.accountMission!.id,
  );
  if (recorded) return c;
  const finished = game.phase === "won" || game.phase === "lost";
  const next: Campaign = {
    ...c,
    game: structuredClone(game),
    attempts: finished
      ? [
          ...c.attempts,
          {
            missionId: game.accountMission!.id,
            stage: game.campaign.stage,
            outcome: game.phase as "won" | "lost",
            round: game.round,
            seed: game.startSeed || 0,
            finishedAt: new Date().toISOString(),
          },
        ]
      : c.attempts,
  };
  const result = finished && next.official ? applyRorsResult(next, game) : next;
  validateCampaign(result);
  return result;
}
// ---------------------------------------------------------------------------
// The Rise of Red Skull's official campaign
// ---------------------------------------------------------------------------

const baseHP = (heroId: string) =>
  card(HEROES.find((h) => h.id === heroId)!.code).health!;
const includes = (list: readonly string[], code: unknown) =>
  typeof code === "string" && list.includes(code);
/** The allies Hydra Prison removed from this seat's deck. */
export function rorsRemovedAllies(c: Campaign, seat: number): string[] {
  return (c.official?.log.removedAllies || [])
    .filter((a) => a.seat === seat)
    .map((a) => a.code);
}
/** A deck that lost an ally below the minimum size must gain a card. */
export function rorsDeckNeedsCard(c: Campaign, seat: number): boolean {
  return (
    rorsRemovedAllies(c, seat).length > 0 &&
    deckSizeFor(c.heroes[seat].deckCards) < MIN_DECK_SIZE
  );
}
/** The cards that can replace an ally removed from the campaign. */
export function rorsDeckCardOptions(c: Campaign, seat: number): string[] {
  const s = c.heroes[seat];
  const removed = rorsRemovedAllies(c, seat);
  return [...new Set(deckOptions(s.heroId, s.aspect).map((x) => x.code))]
    .filter(
      (code) =>
        !removed.includes(code) &&
        !deckErrors(
          s.heroId,
          s.aspect,
          [...s.deckCards, code, ...removed],
          s.deckAspects,
        ).length,
    )
    .slice(0, 200);
}
/** Between scenarios each player may change aspects and deck contents
 * (deck customization rules); their identity stays the same. Each seat whose
 * hero is in the given team takes that team's deck, without the allies
 * removed from the campaign. */
export function updateRorsDecks(
  c: Campaign,
  team: {
    heroId: string;
    aspect: Aspect;
    deckCards?: string[];
    deckAspects?: Aspect[];
  }[],
): Campaign {
  requireValue(c.official, "Only an official campaign changes decks.");
  requireValue(!c.official.status, "This campaign is over.");
  requireValue(
    !c.game || ["won", "lost"].includes(c.game.phase),
    "Finish the current mission first.",
  );
  let changed = 0;
  const heroes = c.heroes.map((seat, i) => {
    const next = team.find((t) => t.heroId === seat.heroId);
    if (!next) return seat;
    changed++;
    const removed = [...rorsRemovedAllies(c, i)];
    const deckCards = [
      ...(next.deckCards ||
        deckCodes(next.heroId, next.aspect, next.deckAspects)),
    ].filter((code) => {
      const k = removed.indexOf(code);
      if (k < 0) return true;
      removed.splice(k, 1);
      return false;
    });
    return {
      heroId: seat.heroId,
      aspect: next.aspect,
      deckCards,
      ...(next.deckAspects ? { deckAspects: [...next.deckAspects] } : {}),
    };
  });
  requireValue(changed > 0, "Select one of this campaign's heroes in Play.");
  const next = { ...c, heroes };
  validateCampaign(next);
  return next;
}
/** Add a card to a deck that lost an ally below the minimum size. */
export function addRorsDeckCard(
  c: Campaign,
  seat: number,
  code: string,
): Campaign {
  requireValue(
    rorsDeckNeedsCard(c, seat),
    "This deck does not need another card.",
  );
  const heroes = structuredClone(c.heroes);
  heroes[seat].deckCards.push(code);
  const next = { ...c, heroes };
  validateCampaign(next);
  return next;
}
/** The extra hit points of each Condition upgrade. */
const CONDITION_HP: Record<string, number> = {
  "04159": 2,
  "04160": 1,
  "04161": 3,
  "04162": 4,
};
/** An identity's full hit points, its Condition upgrade included. */
export function rorsFullHP(c: Campaign, seat: number): number {
  const condition = c.official?.log.players[seat]?.condition;
  return (
    baseHP(c.heroes[seat].heroId) +
    (condition ? CONDITION_HP[condition.slice(0, 5)] || 0 : 0)
  );
}
/** Expert campaign: whether this player may (or, after being defeated, must)
 * heal to full by adding a random obligation before the next scenario. */
export function rorsHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (!o?.expert || campaignStage(c) === 0) return "none";
  const p = o.log.players[seat];
  if (p.obligations.length >= RORS_EXPERT_OBLIGATIONS.length) return "none";
  if (p.defeated || p.hp === undefined) return "required";
  return p.hp < rorsFullHP(c, seat) ? "optional" : "none";
}
/** The scenario's campaign setup, built from the log and the players'
 * setup choices. */
export function rorsCampaignSetup(
  c: Campaign,
  stage: number,
  heal: boolean[],
  random: () => number,
): RorsCampaignSetup {
  const o = c.official!;
  const log = o.log;
  return {
    campaign: "rors",
    expert: o.expert,
    seats: c.heroes.map((_, i) => {
      const p = log.players[i];
      const obligations = [...p.obligations];
      const healing = rorsHealing(c, i);
      let hp = o.expert && stage > 0 ? p.hp : undefined;
      if (healing === "required" || (healing === "optional" && heal[i])) {
        const left = RORS_EXPERT_OBLIGATIONS.filter(
          (code) => !obligations.includes(code),
        );
        obligations.push(left[Math.floor(random() * left.length)]);
        hp = undefined;
      }
      return {
        cards: [
          ...(p.tech ? [p.tech] : []),
          ...(p.condition ? [p.condition] : []),
          ...p.rescued,
        ],
        obligations,
        ...(hp !== undefined ? { hp } : {}),
        ...(rorsRemovedAllies(c, i).length
          ? { removedCards: rorsRemovedAllies(c, i) }
          : {}),
      };
    }),
    experimental: stage > 0 ? [...log.experimental] : [],
    mainSchemeThreat:
      stage === 4 ? (log.delay || 0) * (o.expert ? c.heroes.length : 1) : 0,
    dealEncounter: stage === 4 && o.expert ? [...log.engaged] : [],
  };
}
/** A finished official game: a win follows the scenario's victory
 * instructions; a loss can be retried, except Red Skull in an expert
 * campaign. */
function applyRorsResult(c: Campaign, game: GameState): Campaign {
  const o = c.official!;
  const stage = game.campaign!.stage;
  if (game.phase === "lost")
    return o.expert && stage === 4
      ? { ...c, official: { ...o, status: "lost" } }
      : c;
  const outcome = rorsCampaignOutcome(game);
  const setup = game.rorsCampaign?.setup;
  const log = structuredClone(o.log);
  const heroes = structuredClone(c.heroes);
  const active = (i: number) => !outcome.defeated[i];
  log.players.forEach((p, i) => {
    // Obligations added during setup stay in the deck.
    if (setup?.seats[i]) p.obligations = [...setup.seats[i].obligations];
    // A Tech upgrade used this game left the campaign log.
    for (const code of outcome.removed[i] || []) {
      if (p.tech === code) delete p.tech;
      if (!log.removed.includes(code)) log.removed.push(code);
    }
    if (!o.expert) return;
    if (active(i)) {
      p.hp = Math.max(
        1,
        Math.min(outcome.remainingHP[i], baseHP(c.heroes[i].heroId)),
      );
      delete p.defeated;
    } else {
      delete p.hp;
      p.defeated = true;
    }
  });
  // A player defeated in a win takes no part in its victory instructions.
  const seats = c.heroes.map((_, i) => i).filter(active);
  let pending: OfficialCampaign["pending"];
  let status: OfficialCampaign["status"];
  switch (stage) {
    case 0:
      log.experimental = [...outcome.experimental];
      if (seats.length) pending = { kind: "tech", seats };
      break;
    case 1: {
      log.delay = outcome.delay;
      const choosing = seats.filter((i) => !log.players[i].condition);
      if (choosing.length) pending = { kind: "basic", seats: choosing };
      break;
    }
    case 2:
      for (const i of seats)
        for (const code of outcome.rescued[i] || [])
          if (!log.players[i].rescued.includes(code))
            log.players[i].rescued.push(code);
      break;
    case 3:
      log.engaged = seats.filter((i) => outcome.engaged[i]);
      if (outcome.prisonInPlay)
        for (const prisoner of outcome.prisoners) {
          log.removedAllies.push({ seat: prisoner.seat, code: prisoner.code });
          const deck = heroes[prisoner.seat]?.deckCards;
          const k = deck ? deck.indexOf(prisoner.code) : -1;
          if (k >= 0) deck.splice(k, 1);
        }
      else {
        const flipping = seats.filter(
          (i) =>
            outcome.heroForm[i] &&
            includes(RORS_BASIC_UPGRADES, log.players[i].condition),
        );
        if (flipping.length) pending = { kind: "improved", seats: flipping };
      }
      break;
    case 4:
      status = "won";
      break;
  }
  return {
    ...c,
    heroes,
    official: {
      id: o.id,
      expert: o.expert,
      log,
      ...(pending ? { pending } : {}),
      ...(status ? { status } : {}),
    },
  };
}
/** The players' choices for the waiting victory instructions, by seat: a
 * Tech or Basic upgrade code, null to decline a Basic upgrade, or whether
 * to flip a Basic upgrade to its Improved side. */
export function chooseRorsRewards(
  c: Campaign,
  choices: Record<number, string | boolean | null | undefined>,
): Campaign {
  const o = c.official;
  requireValue(o?.pending, "No campaign rewards are waiting.");
  const log = structuredClone(o.log);
  const picked: string[] = [];
  for (const seat of o.pending.seats) {
    const choice = choices[seat];
    const p = log.players[seat];
    if (o.pending.kind === "tech") {
      requireValue(
        includes(RORS_TECH_UPGRADES, choice) &&
          !picked.includes(choice as string) &&
          !log.removed.includes(choice as string) &&
          !log.players.some((q) => q.tech === choice),
        "Each player chooses a different Tech upgrade.",
      );
      picked.push(choice as string);
      p.tech = choice as string;
    } else if (o.pending.kind === "basic") {
      if (!choice) continue;
      const base = String(choice).slice(0, 5);
      requireValue(
        includes(RORS_BASIC_UPGRADES, choice) &&
          !picked.includes(base) &&
          !log.players.some((q) => q.condition?.slice(0, 5) === base),
        "Each player may choose a different Basic Condition upgrade.",
      );
      picked.push(base);
      p.condition = choice as string;
    } else if (choice === true) {
      requireValue(
        includes(RORS_BASIC_UPGRADES, p.condition),
        "Only a Basic Condition upgrade can be improved.",
      );
      p.condition = `${p.condition!.slice(0, 5)}b`;
    }
  }
  const next: Campaign = {
    ...c,
    official: {
      id: o.id,
      expert: o.expert,
      log,
      ...(o.status ? { status: o.status } : {}),
    },
  };
  validateCampaign(next);
  return next;
}
function validateOfficialCampaign(c: Campaign) {
  const o = c.official;
  if (o === undefined) return;
  requireValue(
    o && o.id === "rors" && typeof o.expert === "boolean",
    "Unsupported official campaign.",
  );
  requireValue(
    c.stages.length === RORS_CAMPAIGN_VILLAINS.length &&
      c.stages.every((s, i) => s.villainId === RORS_CAMPAIGN_VILLAINS[i]),
    "The official campaign's scenarios cannot change.",
  );
  const log = o.log;
  const seat = (i: unknown) =>
    Number.isInteger(i) &&
    (i as number) >= 0 &&
    (i as number) < c.heroes.length;
  const codes = (list: unknown, allowed: readonly string[]) =>
    Array.isArray(list) &&
    list.every((code) => includes(allowed, code)) &&
    new Set(list).size === list.length;
  requireValue(
    log && Array.isArray(log.players) && log.players.length === c.heroes.length,
    "Invalid campaign log.",
  );
  for (const p of log.players)
    requireValue(
      p &&
        codes(p.obligations, RORS_EXPERT_OBLIGATIONS) &&
        codes(p.rescued, RORS_CAPTIVE_ALLIES) &&
        (p.tech === undefined || includes(RORS_TECH_UPGRADES, p.tech)) &&
        (p.condition === undefined ||
          includes(
            [...RORS_BASIC_UPGRADES, ...RORS_IMPROVED_UPGRADES],
            p.condition,
          )) &&
        (p.hp === undefined ||
          (Number.isInteger(p.hp) && p.hp >= 1 && p.hp <= 99)) &&
        (p.defeated === undefined || typeof p.defeated === "boolean"),
      "Invalid campaign log.",
    );
  const unique = (list: (string | undefined)[]) => {
    const present = list.filter((x): x is string => !!x);
    return new Set(present).size === present.length;
  };
  requireValue(
    unique(log.players.map((p) => p.tech)) &&
      unique(log.players.map((p) => p.condition?.slice(0, 5))) &&
      unique(log.players.flatMap((p) => p.rescued)),
    "Each campaign card belongs to one deck.",
  );
  requireValue(
    codes(log.experimental, RORS_EXPERIMENTAL_WEAPONS) &&
      (log.delay === undefined ||
        (Number.isInteger(log.delay) && log.delay >= 0 && log.delay <= 99)) &&
      Array.isArray(log.engaged) &&
      log.engaged.every(seat) &&
      new Set(log.engaged).size === log.engaged.length &&
      Array.isArray(log.removedAllies) &&
      log.removedAllies.length <= 12 &&
      log.removedAllies.every(
        (a) =>
          a && seat(a.seat) && typeof a.code === "string" && !!card(a.code),
      ) &&
      codes(log.removed, RORS_TECH_UPGRADES),
    "Invalid campaign log.",
  );
  requireValue(
    o.pending === undefined ||
      (o.pending &&
        ["tech", "basic", "improved"].includes(o.pending.kind) &&
        Array.isArray(o.pending.seats) &&
        o.pending.seats.length > 0 &&
        o.pending.seats.every(seat)),
    "Invalid campaign rewards.",
  );
  requireValue(
    o.status === undefined || ["won", "lost"].includes(o.status),
    "Invalid campaign status.",
  );
}
/** Validate the entire file before changing any local campaign. */
export function parseCampaignBackup(raw: string): Campaign[] {
  requireValue(
    new TextEncoder().encode(raw).byteLength <= CAMPAIGN_BACKUP_BYTES,
    "Choose a campaign backup smaller than 10 MB.",
  );
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw Error("Choose a valid campaign JSON backup.");
  }
  requireValue(
    Array.isArray(parsed) && parsed.length <= CAMPAIGN_LIMIT,
    "A backup must contain up to ten campaigns.",
  );
  const ids = new Set<string>();
  for (const c of parsed) {
    validateCampaign(c);
    requireValue(!ids.has(c.id), "Duplicate campaign save.");
    ids.add(c.id);
    if (c.game) c.game = upgradeSave(c.game);
  }
  return parsed;
}
/** Existing campaigns are preserved unless the user explicitly selects replacement. */
export function mergeCampaignBackup(
  current: Campaign[],
  incoming: Campaign[],
  replaceExisting = false,
): Campaign[] {
  requireValue(incoming.length > 0, "The backup contains no campaigns.");
  // Revalidate at the mutation boundary, not only when the file was selected.
  const valid = parseCampaignBackup(JSON.stringify(incoming));
  const imported = new Map(valid.map((c) => [c.id, c]));
  const currentIds = new Set(current.map((c) => c.id));
  const additions = valid.filter((c) => !currentIds.has(c.id));
  requireValue(
    additions.length > 0 || replaceExisting,
    "These campaigns are already saved. Select replacement to restore their backup versions.",
  );
  requireValue(
    current.length + additions.length <= CAMPAIGN_LIMIT,
    "Import would exceed ten campaigns. Export and remove a campaign first.",
  );
  return [
    ...additions,
    ...current.map((c) => (replaceExisting ? imported.get(c.id) || c : c)),
  ];
}
/** The campaign envelope is authoritative; an older guest slot cannot rewind it. */
export function restoreCampaignTable(
  guest: GameState | null,
  library: CampaignLibrary,
): GameState | null {
  if (!guest?.campaign) return guest;
  if (library.warning) return null;
  const c = library.campaigns.find((c) => c.id === guest.campaign!.id);
  return c?.game ? upgradeSave(structuredClone(c.game)) : null;
}
export function readCampaigns(): CampaignLibrary {
  try {
    const raw = readStorage(CAMPAIGNS_KEY);
    if (!raw) return { campaigns: [], warning: "" };
    return { campaigns: parseCampaignBackup(raw), warning: "" };
  } catch {
    return {
      campaigns: [],
      warning:
        "The campaign library could not be read. Export the saved data before replacing it.",
    };
  }
}
export function writeCampaigns(campaigns: Campaign[]): boolean {
  return writeStorage(CAMPAIGNS_KEY, JSON.stringify(campaigns));
}
