import type { Campaign, CampaignStage } from "./campaigns";
import { card, HEROES } from "./game/cards";
import { magogCrowd, THE_CHAMPION } from "./game/magog";
import { LONGSHOT } from "./game/mojo";
import { MOJO_GENRE_SETS } from "./game/mojo-genres";
import type { MojoCampaignSetup } from "./game/mojo-campaign";
import { rulesCode } from "./game/rules-code";
import { seatView } from "./game/team";
import type { GameState } from "./game/types";

interface MojoResult {
  longshot: boolean;
  limit: 2 | 3;
  players: { hp?: number; eligible: string[]; reward?: string }[];
}

export interface MojoOfficialCampaign {
  id: "mojo";
  expert: boolean;
  log: { results: MojoResult[] };
  pending?: boolean;
  status?: "won";
}

export interface MojoLaunchChoices {
  longshot?: number;
  cards?: { seat: number; result: number; from: number }[];
}

function check(value: unknown, reason: string): asserts value {
  if (!value) throw Error(reason);
}

function journal(c: Campaign) {
  check(c.official?.id === "mojo", "Choose a MojoMania campaign.");
  return c.official;
}

function baseHP(c: Campaign, seat: number) {
  return card(HEROES.find((h) => h.id === c.heroes[seat].heroId)!.code).health!;
}

export function mojoCampaignStages(players: number): CampaignStage[] {
  const genres = MOJO_GENRE_SETS;
  return [
    { villainId: "magog", modules: genres.slice(0, 1) },
    { villainId: "spiral", modules: genres.slice(1, 4) },
    {
      villainId: "mojo",
      modules: [...genres.slice(4), ...genres.slice(0, players - 1)],
    },
  ];
}

function eligible(code: string, limit: number) {
  const printed = card(code);
  return (
    !!printed &&
    ["support", "upgrade"].includes(printed.type_code) &&
    Number.isInteger(printed.cost) &&
    printed.cost! >= 0 &&
    printed.cost! <= limit
  );
}

function victory(c: Campaign, game: GameState): MojoResult {
  const bonus =
    game.villainId === "magog"
      ? magogCrowd(game, "champion")?.code === THE_CHAMPION
      : game.scheme.threat < 10 * game.playerCount;
  const limit = bonus ? 3 : 2;
  const players = game.players.map((seat, i) => {
    const player = seatView(game, seat).player;
    const hp = seat.eliminated
      ? 0
      : Math.max(0, Math.min(baseHP(c, i), player.hp));
    const codes = player.inPlay
      .map((piece) => piece.code)
      .filter((code) => eligible(code, limit));
    return {
      ...(c.official?.expert ? { hp } : {}),
      eligible: seat.eliminated ? [] : [...new Set(codes)],
    };
  });
  return {
    limit,
    longshot: game.players.some(
      (seat) =>
        !seat.eliminated &&
        seatView(game, seat).player.inPlay.some((p) => p.code === LONGSHOT),
    ),
    players,
  };
}

export function applyMojoResult(c: Campaign, game: GameState): Campaign {
  const o = journal(c);
  if (game.phase === "lost") return c;
  if (game.villainId === "mojo")
    return { ...c, official: { ...o, status: "won" } };
  const result = victory(c, game);
  return {
    ...c,
    official: {
      ...o,
      log: { results: [...o.log.results, result] },
      pending: result.players.some((p) => p.eligible.length > 0),
    },
  };
}

export function chooseMojoRewards(
  c: Campaign,
  choices: (string | null)[],
): Campaign {
  const o = journal(c);
  check(
    o.pending && choices.length === c.heroes.length,
    "Complete the pending MojoMania choices.",
  );
  const results = [...o.log.results];
  const result = results.at(-1)!;
  const players = result.players.map((player, i) => {
    const code = choices[i];
    check(
      code === null || player.eligible.includes(code),
      "Record only an eligible support or upgrade.",
    );
    return code ? { ...player, reward: code } : player;
  });
  results[results.length - 1] = { ...result, players };
  return { ...c, official: { ...o, pending: false, log: { results } } };
}

export function mojoHealing(
  c: Campaign,
  seat: number,
): "none" | "optional" | "required" {
  const o = c.official;
  if (o?.id !== "mojo" || !o.expert || o.status) return "none";
  const hp = o.log.results.at(-1)?.players[seat]?.hp;
  if (hp === undefined || hp >= baseHP(c, seat)) return "none";
  return hp === 0 ? "required" : "optional";
}

export function mojoSources(
  c: Campaign,
  seat: number,
  result: number,
  reserved: MojoLaunchChoices["cards"] = [],
) {
  const { results } = journal(c).log;
  const reward = results[result]?.players[seat]?.reward;
  if (!reward) return [];
  const key = rulesCode(reward);
  return c.heroes.flatMap((hero, i) => {
    const copies = hero.deckCards.filter((code) => rulesCode(code) === key);
    const taken = reserved.filter(
      (row) =>
        row.from === i &&
        rulesCode(results[row.result]?.players[row.seat]?.reward) === key,
    );
    return copies.length > taken.length ? [i] : [];
  });
}

export function mojoCampaignSetup(
  c: Campaign,
  heal: boolean[],
  choices: MojoLaunchChoices,
): MojoCampaignSetup {
  const o = journal(c);
  check(!o.pending, "Record the MojoMania rewards first.");
  const last = o.log.results.at(-1);
  const { longshot } = choices;
  check(
    longshot === undefined ||
      (last?.longshot && Number.isInteger(longshot) && !!c.heroes[longshot]),
    "Longshot can only be revealed if he was in play at the last victory.",
  );
  const picked = new Set<string>();
  const decks = c.heroes.map((hero) => [...hero.deckCards]);
  const rewards = (choices.cards || []).map(({ seat, result, from }) => {
    const key = seat + "/" + result;
    const reward = o.log.results[result]?.players[seat]?.reward;
    check(
      Number.isInteger(seat) &&
        Number.isInteger(result) &&
        Number.isInteger(from) &&
        reward &&
        !picked.has(key) &&
        decks[from],
      "Select each recorded reward at most once.",
    );
    picked.add(key);
    const index = decks[from].findIndex(
      (code) => rulesCode(code) === rulesCode(reward),
    );
    check(
      index >= 0,
      "The chosen deck must contain a separate copy for each reward.",
    );
    return { seat, from, code: decks[from].splice(index, 1)[0] };
  });
  return {
    campaign: "mojo",
    longshot,
    rewards,
    seats: c.heroes.map((_, i) => {
      const healing = mojoHealing(c, i);
      return healing === "required" || (healing === "optional" && heal[i])
        ? { heal: true }
        : { hp: last?.players[i].hp };
    }),
  };
}

export function validateMojoLog(c: Campaign, o: MojoOfficialCampaign) {
  const stages = mojoCampaignStages(c.heroes.length);
  check(
    Array.isArray(c.stages) &&
      c.stages.length === stages.length &&
      stages.every(
        (s, i) =>
          c.stages[i]?.villainId === s.villainId &&
          Array.isArray(c.stages[i].modules) &&
          c.stages[i].modules.length === s.modules.length,
      ),
    "Play MaGog, Spiral and Mojo in order.",
  );
  const genres = c.stages.flatMap((s) => s.modules);
  check(
    new Set(genres.slice(0, 4)).size === 4 &&
      MOJO_GENRE_SETS.every((genre) => genres.includes(genre)) &&
      genres.every((id) => MOJO_GENRE_SETS.some((genre) => genre === id)),
    "Use all six MojoMania genres before reusing a set in the final scenario.",
  );
  const results = o.log?.results;
  const wins = c.attempts.filter((attempt) => attempt.outcome === "won").length;
  check(
    Array.isArray(results) &&
      results.length === Math.min(wins, 2) &&
      (wins === 3 ? o.status === "won" : o.status === undefined) &&
      (o.pending === undefined || typeof o.pending === "boolean"),
    "Invalid MojoMania progress.",
  );
  for (const r of results) {
    check(
      r &&
        (r.limit === 2 || r.limit === 3) &&
        typeof r.longshot === "boolean" &&
        Array.isArray(r.players) &&
        r.players.length === c.heroes.length,
      "Invalid MojoMania victory.",
    );
    r.players.forEach((p, i) => {
      check(
        p &&
          Array.isArray(p.eligible) &&
          new Set(p.eligible).size === p.eligible.length &&
          p.eligible.every(
            (code) => typeof code === "string" && eligible(code, r.limit),
          ) &&
          (p.reward === undefined || p.eligible.includes(p.reward)) &&
          (o.expert
            ? Number.isInteger(p.hp) &&
              p.hp! >= 0 &&
              p.hp! <= baseHP(c, i) &&
              (p.hp !== 0 || p.eligible.length === 0)
            : p.hp === undefined),
        "Invalid MojoMania reward or hit points.",
      );
    });
  }
  if (o.pending) {
    const last = results.at(-1);
    check(
      last &&
        !o.status &&
        c.game?.phase === "won" &&
        last.players.some((p) => p.eligible.length > 0) &&
        last.players.every((p) => p.reward === undefined),
      "Invalid pending MojoMania rewards.",
    );
  }
  const setup = c.game?.mojoCampaign;
  if (setup !== undefined) {
    const stage = c.game!.campaign?.stage;
    check(
      setup &&
        (stage === 1 || stage === 2) &&
        Array.isArray(setup.rewards) &&
        setup.rewards.length <= stage * c.heroes.length &&
        Number.isInteger(setup.threat) &&
        setup.threat >= 0 &&
        (setup.longshot === undefined ||
          (results[stage - 1]?.longshot &&
            setup.longshot?.piece?.code === LONGSHOT &&
            c.game!.players.some((p) => p.id === setup.longshot!.actorId))),
      "Invalid MojoMania setup.",
    );
    // A restored setup can only spend a recorded reward once, using a
    // distinct copy from the deck with which this mission was launched.
    const available = results
      .slice(0, stage)
      .map((r) => r.players.map((p) => p.reward));
    const decks = c.game!.players.map((p) => [...(p.deckCards || [])]);
    let maximum = 0;
    for (const row of setup.rewards) {
      const result = available.find(
        (r) => rulesCode(r[row?.seat]) === rulesCode(row?.code),
      );
      const index = decks[row?.from]?.indexOf(row?.code) ?? -1;
      check(
        row &&
          Number.isInteger(row.seat) &&
          Number.isInteger(row.from) &&
          result &&
          index >= 0 &&
          eligible(row.code, 3),
        "Invalid saved MojoMania reward.",
      );
      result[row.seat] = undefined;
      decks[row.from].splice(index, 1);
      maximum += card(row.code).cost!;
    }
    check(setup.threat <= maximum, "Invalid saved MojoMania threat.");
  }
}
