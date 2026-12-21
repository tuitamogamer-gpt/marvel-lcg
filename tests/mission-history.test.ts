import { Readable } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAccountHandler, validateGame } from "../server/account.js";
import { sqliteStore } from "../server/storage.js";
import type { Store } from "../server/storage.js";
import { cwSchemeChoices } from "../src/game/civil-war.js";
import { newGame } from "../src/game/engine.js";
import { upgradeSave } from "../src/game/team.js";
import {
  HISTORY_KEY,
  missionRecord,
  readHistory,
  replaySetup,
  writeHistory,
} from "../src/mission-history.js";
import type { GuestRecord } from "../src/mission-history.js";

const source = () =>
  newGame({
    heroId: "colossus",
    aspect: "protection",
    villainId: "sabretooth",
    heroes: [
      { heroId: "colossus", aspect: "protection" },
      { heroId: "shadowcat", aspect: "aggression" },
    ],
    difficulty: "expert",
    modules: ["mystique", "bomb_scare"],
    senatorDamage: 0,
    heroic: 2,
    seed: 3266123,
    pacing: "expert",
  });
function completed() {
  const s = source();
  s.phase = "lost";
  s.accountMission = {
    id: "sabretooth-replay",
    startedAt: "2026-10-13T00:00:00Z",
  };
  return s;
}
function storage(records?: unknown[]) {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
  if (records) data.set(HISTORY_KEY, JSON.stringify(records));
  return data;
}
afterEach(() => vi.unstubAllGlobals());
const replay = (record: GuestRecord) =>
  newGame({
    heroId: record.heroes[0].heroId,
    aspect: record.heroes[0].aspect,
    ...replaySetup(record),
  });

describe("scenario-specific guest replays and account saves", () => {
  const base = { heroId: "spider_man", aspect: "justice", seed: 5481 } as const;
  const result = (game: ReturnType<typeof newGame>) =>
    missionRecord({
      ...game,
      phase: "lost",
      accountMission: { id: "result", startedAt: "2026-10-13T00:00:00Z" },
    });

  it.each(["the_wrecking_crew", "sinister_six"])(
    "keeps the empty primary and empty set list for %s",
    (villainId) => {
      const game = newGame({ ...base, villainId });
      const record = result(game);
      storage([
        { ...record, module: "bomb_scare" },
        { ...record, modules: ["bomb_scare"] },
        record,
      ]);
      const records = readHistory();
      expect(records).toEqual([record]);
      expect(replaySetup(records[0])).toMatchObject({
        module: "",
        modules: [],
      });
      expect(replay(records[0]).encounter).toEqual(game.encounter);
      expect(() => validateGame(game)).not.toThrow();
      expect(() => validateGame({ ...game, modules: ["bomb_scare"] })).toThrow(
        /modular/i,
      );
      expect(() => validateGame({ ...game, module: "bomb_scare" })).toThrow(
        /mission/i,
      );
    },
  );

  it.each(["mojo", "thunderbolts"])(
    "uses one modular set plus one per seat for %s",
    (villainId) => {
      const team = [
        { heroId: base.heroId, aspect: base.aspect },
        { heroId: "iron_man", aspect: "aggression" as const },
        { heroId: "captain_marvel", aspect: "leadership" as const },
      ];
      for (const size of [1, 2, 3]) {
        const game = newGame({
          ...base,
          villainId,
          heroes: team.slice(0, size),
        });
        const record = result(game);
        const tooFew = record.modules!.slice(0, -1);
        storage([{ ...record, modules: tooFew }, record]);
        const records = readHistory();
        expect(records).toEqual([record]);
        expect(records[0].modules).toHaveLength(size + 1);
        expect(replay(records[0]).encounter).toEqual(game.encounter);
        expect(() => validateGame(game)).not.toThrow();
        expect(() => validateGame({ ...game, modules: tooFew })).toThrow(
          /modular/i,
        );
      }
    },
  );

  it("still rejects invalid scenario-specific sets and empty sets on ordinary missions", () => {
    for (const villainId of ["thunderbolts", "rhino"]) {
      const game = newGame({ ...base, villainId });
      const record = result(game);
      const bad =
        villainId === "thunderbolts"
          ? { modules: [game.module, "bomb_scare"] }
          : { module: "", modules: [] };
      storage([{ ...record, ...bad }, record]);
      expect(readHistory()).toEqual([record]);
      expect(() => validateGame({ ...game, ...bad })).toThrow(
        /mission|modular/i,
      );
    }
  });

  const schemes = cwSchemeChoices("cw_iron_man")!;
  it.each([
    {
      villainId: "rhino",
      standardII: true,
      expertII: true,
      executiveBoard: true,
    },
    { villainId: "rhino", standardIII: true },
    { villainId: "fne_the_getaway", underling: "typhoid_mary" },
    {
      villainId: "cw_iron_man",
      cwStageOne: schemes.stageOne.at(-1)!,
      cwStageTwo: schemes.stageTwo.at(-1)!,
    },
  ])(
    "restores the actual encounter, opposition and opening hands for %j",
    (choices) => {
      const game = newGame({ ...base, ...choices, difficulty: "expert" });
      storage([result(game)]);
      const [record] = readHistory();
      expect(record).toMatchObject(choices);
      expect(replaySetup(record)).toMatchObject(choices);
      const restored = replay(record);
      expect(restored.encounter).toEqual(game.encounter);
      expect(restored.environments).toEqual(game.environments);
      expect(restored.executiveBoard).toEqual(game.executiveBoard);
      expect(restored.villain).toEqual(game.villain);
      expect(restored.civilWar).toEqual(game.civilWar);
      expect(restored.player.hand).toEqual(game.player.hand);
    },
  );

  it("records randomly chosen schemes but retains the seed fallback for old records", () => {
    const game = newGame({ ...base, villainId: "cw_iron_man" });
    const old = result(game);
    expect([old.cwStageOne, old.cwStageTwo]).toEqual(game.civilWar!.schemes);
    delete old.cwStageOne;
    delete old.cwStageTwo;
    storage([old]);
    const [record] = readHistory();
    expect(replaySetup(record)).not.toHaveProperty("cwStageOne");
    expect(replaySetup(record)).not.toHaveProperty("standardII");
    expect(replay(record).civilWar).toEqual(game.civilWar);
    const zemo = newGame({ ...base, villainId: "baron_zemo" });
    expect(zemo.executiveBoard).toBeDefined();
    expect(result(zemo)).not.toHaveProperty("executiveBoard");
  });

  it("discards incompatible encounter variants and schemes without losing good results", () => {
    const valid = result(newGame({ ...base, villainId: "rhino" }));
    const fne = result(newGame({ ...base, villainId: "fne_the_getaway" }));
    const cw = result(newGame({ ...base, villainId: "cw_iron_man" }));
    storage([
      { ...valid, standardII: true, standardIII: true },
      { ...valid, standardIII: 1 },
      { ...valid, expertII: true },
      { ...valid, executiveBoard: "true" },
      { ...valid, underling: "electro" },
      { ...valid, cwStageOne: schemes.stageOne[0] },
      { ...fne, underling: "missing" },
      { ...cw, cwStageOne: cw.cwStageTwo },
      { ...cw, cwStageTwo: cwSchemeChoices("cw_captain_america")!.stageTwo[0] },
      fne,
      cw,
      valid,
    ]);
    expect(readHistory()).toEqual([fne, cw, valid]);
  });
});

function wideawakeSource(
  captureAllocation = [0, 1],
  difficulty: "standard" | "expert" = "expert",
) {
  const heroes = [
    { heroId: "colossus", aspect: "protection" as const },
    { heroId: "shadowcat", aspect: "aggression" as const },
    { heroId: "spider_man", aspect: "justice" as const },
  ].slice(0, captureAllocation.length);
  return newGame({
    heroId: heroes[0].heroId,
    aspect: heroes[0].aspect,
    heroes,
    villainId: "project_wideawake",
    module: "sentinels",
    difficulty,
    captureAllocation,
    seed: 3286123,
  });
}

describe("native Project Wideawake saved setup and replay", () => {
  it.each([
    { allocation: [0], difficulty: "standard" as const },
    { allocation: [1], difficulty: "standard" as const },
    { allocation: [0, 1], difficulty: "standard" as const },
    { allocation: [1, 1], difficulty: "expert" as const },
    { allocation: [1, 1, 1], difficulty: "expert" as const },
  ])(
    "replays the actual starting captures, modules and opening cards: %j",
    ({ allocation, difficulty }) => {
      storage();
      const original = wideawakeSource(allocation, difficulty);
      const finished = structuredClone(original);
      finished.phase = "lost";
      finished.accountMission = {
        id: "wideawake-replay",
        startedAt: "2026-10-13T00:00:00Z",
      };
      const record = missionRecord(finished);
      expect(writeHistory([record])).toBe(true);
      const [loaded] = readHistory();
      expect(loaded.captureAllocation).toEqual(allocation);
      expect(loaded.modules).toEqual(["sentinels"]);
      const restored = replay(loaded);
      expect(restored.projectWideawake).toEqual(original.projectWideawake);
      expect(restored.encounter).toEqual(original.encounter);
      expect(restored.sideSchemes).toEqual(original.sideSchemes);
      expect(restored.players.map((p) => p.player)).toEqual(
        original.players.map((p) => p.player),
      );
      expect(() => validateGame(restored)).not.toThrow();
    },
  );

  it("copies allocations at the state, record and replay boundaries", () => {
    const original = wideawakeSource();
    const finished = structuredClone(original);
    finished.phase = "lost";
    finished.accountMission = {
      id: "wideawake-copy",
      startedAt: "2026-10-13T00:00:00Z",
    };
    const record = missionRecord(finished);
    const setup = replaySetup(record);
    setup.captureAllocation![0] = 1;
    expect(record.captureAllocation).toEqual([0, 1]);
    record.captureAllocation![1] = 0;
    expect(original.projectWideawake!.captureAllocation).toEqual([0, 1]);
    expect(finished.projectWideawake!.captureAllocation).toEqual([0, 1]);
  });

  it.each([[1], [0, 1, 0], [-1, 0], [0.5, 0], [5, 0], ["1", 0]])(
    "rejects invalid archived and saved capture allocation %j",
    (...allocation) => {
      const state = wideawakeSource([0, 0]);
      state.phase = "lost";
      state.accountMission = {
        id: "wideawake-invalid",
        startedAt: "2026-10-13T00:00:00Z",
      };
      const valid = missionRecord(state);
      storage([{ ...valid, captureAllocation: allocation }, valid]);
      expect(readHistory()).toEqual([valid]);
      state.projectWideawake!.captureAllocation = allocation as number[];
      expect(() => validateGame(state)).toThrow(/capture allocation/i);
    },
  );

  it("rejects using the fixed Zero Tolerance set as the additional modular slot", () => {
    const state = wideawakeSource();
    state.phase = "lost";
    state.accountMission = {
      id: "wideawake-fixed",
      startedAt: "2026-10-13T00:00:00Z",
    };
    const valid = missionRecord(state);
    storage([
      { ...valid, module: "zero_tolerance", modules: ["zero_tolerance"] },
      valid,
    ]);
    expect(readHistory()).toEqual([valid]);
    state.module = "zero_tolerance";
    state.modules = ["zero_tolerance"];
    expect(() => validateGame(state)).toThrow(/mission|modular/i);
  });

  it("keeps capture allocation in active and completed account metadata", async () => {
    const store = await sqliteStore(":memory:");
    const registered = await request(store, {
      action: "register",
      username: "wideawake_replay",
      displayName: "Replay",
      password: "a long testing passphrase",
    });
    expect(registered.status).toBe(200);
    const state = wideawakeSource();
    const body = {
      action: "mission.save",
      id: "saved-wideawake",
      revision: 0,
      accountId: registered.data.user.id,
      startedAt: "2026-10-13T00:00:00Z",
      state,
    };
    const active = await request(store, body, registered.cookie);
    expect(active.status).toBe(200);
    expect(active.data.library.missions[0]).toMatchObject({
      captureAllocation: [0, 1],
      modules: ["sentinels"],
      outcome: "active",
    });
    expect(
      active.data.library.missions[0].state.projectWideawake.captureAllocation,
    ).toEqual([0, 1]);
    const finished = await request(
      store,
      {
        ...body,
        revision: 1,
        state: {
          ...state,
          phase: "lost",
          result: "Operation Zero Tolerance reached its capture threshold.",
        },
      },
      registered.cookie,
    );
    expect(finished.status).toBe(200);
    expect(finished.data.library.missions[0]).toMatchObject({
      captureAllocation: [0, 1],
      modules: ["sentinels"],
      outcome: "lost",
    });
    expect(finished.data.library.missions[0]).not.toHaveProperty("state");
  });
});

async function request(
  store: Store,
  body: Record<string, unknown>,
  cookie = "",
) {
  const req = Readable.from([JSON.stringify(body)]) as IncomingMessage;
  req.method = "POST";
  req.headers = {
    host: "localhost:5186",
    origin: "http://localhost:5186",
    "content-type": "application/json",
    "x-champions-client": "1",
    cookie,
  };
  Object.defineProperty(req, "socket", {
    value: { remoteAddress: "127.0.0.1" },
  });
  let payload = "";
  const res = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    setHeader(key: string, value: string) {
      this.headers[key.toLowerCase()] = value;
    },
    end(value: string) {
      payload = value;
    },
  };
  await createAccountHandler(store)(req, res as unknown as ServerResponse);
  return {
    status: res.statusCode,
    data: JSON.parse(payload),
    cookie: res.headers["set-cookie"]?.split(";")[0] || cookie,
  };
}

describe("native Sabretooth saved setup and replay", () => {
  it("replays the exact custom module pair, zero starting damage and actual two-seat opening", () => {
    storage();
    const original = source();
    const record = missionRecord(completed());
    expect(writeHistory([record])).toBe(true);
    const [loaded] = readHistory();
    expect(loaded).toMatchObject({
      module: "mystique",
      modules: ["mystique", "bomb_scare"],
      senatorDamage: 0,
    });
    const restored = replay(loaded);
    expect(restored.modules).toEqual(original.modules);
    expect(restored.sabretooth).toEqual(original.sabretooth);
    expect(restored.encounter.deck).toEqual(original.encounter.deck);
    expect(restored.sideSchemes).toEqual(original.sideSchemes);
    expect(restored.players.map((p) => p.player.hand)).toEqual(
      original.players.map((p) => p.player.hand),
    );
    expect(restored.players.map((p) => p.player.deck)).toEqual(
      original.players.map((p) => p.player.deck),
    );
  });

  it("keeps history and replay arrays independent of the game and each other", () => {
    const original = completed();
    const record = missionRecord(original);
    const setup = replaySetup(record);
    setup.modules!.reverse();
    setup.heroes[0].deckCards!.pop();
    expect(record.modules).toEqual(["mystique", "bomb_scare"]);
    expect(original.modules).toEqual(["mystique", "bomb_scare"]);
    expect(record.heroes[0].deckCards).toHaveLength(40);
    record.modules!.reverse();
    expect(original.modules).toEqual(["mystique", "bomb_scare"]);
  });

  it("derives the primary from a plural-only record before restoring the lobby", () => {
    const record = missionRecord(completed());
    delete record.module;
    storage([record]);
    const [loaded] = readHistory();
    expect(replaySetup(loaded).module).toBe("mystique");
    expect(replay(loaded).modules).toEqual(["mystique", "bomb_scare"]);
  });

  it("restores a genuine legacy primary-only record with a distinct recommended second set", () => {
    const record = missionRecord(completed());
    delete record.modules;
    delete record.senatorDamage;
    storage([record]);
    const [loaded] = readHistory();
    const restored = replay(loaded);
    expect(restored.modules).toEqual(["mystique", "brotherhood"]);
    expect(restored.sabretooth!.startingDamage).toBe(3);
    expect(restored.sabretooth!.kelly!.damage).toBe(3);
  });

  it("preserves saved setup and singleton NPC identity through JSON/team restoration", () => {
    const original = source();
    const restored = upgradeSave(JSON.parse(JSON.stringify(original)));
    expect(restored.modules).toEqual(["mystique", "bomb_scare"]);
    expect(restored.module).toBe("mystique");
    expect(restored.sabretooth).toEqual(original.sabretooth);
    expect(
      restored.players
        .flatMap((p) => p.player.inPlay)
        .some((p) => p.id === restored.sabretooth!.kellyId),
    ).toBe(false);
  });

  it.each([
    ["duplicate", ["mystique", "mystique"]],
    ["too few", ["mystique"]],
    ["too many", ["mystique", "brotherhood", "bomb_scare"]],
    ["unsupported", ["mystique", "future_past"]],
    ["inconsistent primary", ["brotherhood", "mystique"]],
  ])(
    "rejects a %s saved modular pair in guest history and the account validator",
    (_label, modules) => {
      const valid = missionRecord(completed());
      storage([{ ...valid, modules }, valid]);
      expect(readHistory()).toEqual([valid]);
      const state = source();
      state.modules = modules;
      expect(() => validateGame(state)).toThrow(/modular/i);
    },
  );

  it.each([-1, 9, 1.5, null, "0"])(
    "rejects invalid Kelly starting damage %s in history and accounts",
    (startingDamage) => {
      const valid = missionRecord(completed());
      storage([{ ...valid, senatorDamage: startingDamage }, valid]);
      expect(readHistory()).toEqual([valid]);
      const state = source();
      Object.assign(state.sabretooth!, { startingDamage });
      expect(() => validateGame(state)).toThrow(/Kelly/i);
    },
  );

  it.each([0, 8])(
    "accepts the exact starting-damage boundary %s",
    (senatorDamage) => {
      const state = newGame({
        heroId: "colossus",
        aspect: "protection",
        villainId: "sabretooth",
        senatorDamage,
      });
      expect(() => validateGame(state)).not.toThrow();
      expect(state.sabretooth!.startingDamage).toBe(senatorDamage);
    },
  );

  it("retains legacy single-module saves without widening other scenarios to two slots", () => {
    const state = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
    });
    delete state.modules;
    expect(() => validateGame(state)).not.toThrow();
    state.modules = ["bomb_scare", "mystique"];
    expect(() => validateGame(state)).toThrow(/modular/i);
  });

  it("keeps legacy Sabretooth plural metadata absent instead of inventing an invalid one-slot pair", async () => {
    const state = completed();
    delete state.modules;
    const record = missionRecord(state);
    storage();
    writeHistory([record]);
    const [loaded] = readHistory();
    expect(loaded.modules).toBeUndefined();
    expect(replay(loaded).modules).toEqual(["mystique", "brotherhood"]);
    expect(replay(loaded).sabretooth!.startingDamage).toBe(0);

    const store = await sqliteStore(":memory:");
    const registered = await request(store, {
      action: "register",
      username: "legacy_sabretooth",
      displayName: "Legacy",
      password: "a long testing passphrase",
    });
    const saved = await request(
      store,
      {
        action: "mission.save",
        id: "legacy-sabretooth",
        revision: 0,
        accountId: registered.data.user.id,
        startedAt: "2026-10-13T00:00:00Z",
        state,
      },
      registered.cookie,
    );
    expect(saved.status).toBe(200);
    expect(saved.data.library.missions[0]).toMatchObject({
      module: "mystique",
      senatorDamage: 0,
    });
    expect(saved.data.library.missions[0]).not.toHaveProperty("modules");
  });

  it("projects the exact pair and zero override for active and completed account missions", async () => {
    const store = await sqliteStore(":memory:");
    const registered = await request(store, {
      action: "register",
      username: "sabretooth_replay",
      displayName: "Replay",
      password: "a long testing passphrase",
    });
    expect(registered.status).toBe(200);
    const state = source();
    const body = {
      action: "mission.save",
      id: "saved-sabretooth",
      revision: 0,
      accountId: registered.data.user.id,
      startedAt: "2026-10-13T00:00:00Z",
      state,
    };
    const active = await request(store, body, registered.cookie);
    expect(active.status).toBe(200);
    expect(active.data.library.missions[0]).toMatchObject({
      module: "mystique",
      modules: ["mystique", "bomb_scare"],
      senatorDamage: 0,
      outcome: "active",
    });
    expect(active.data.library.missions[0].state.sabretooth.kelly.id).toBe(
      state.sabretooth!.kellyId,
    );
    const finished = await request(
      store,
      {
        ...body,
        revision: 1,
        state: { ...state, phase: "lost", result: "Robert Kelly left play." },
      },
      registered.cookie,
    );
    expect(finished.status).toBe(200);
    expect(finished.data.library.missions[0]).toMatchObject({
      module: "mystique",
      modules: ["mystique", "bomb_scare"],
      senatorDamage: 0,
      outcome: "lost",
    });
    expect(finished.data.library.missions[0]).not.toHaveProperty("state");
  });
});
