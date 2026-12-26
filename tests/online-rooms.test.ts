import { describe, expect, it, beforeEach } from "vitest";
import { Readable } from "node:stream";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createAccountHandler } from "../server/account";
import { sqliteStore, type Store } from "../server/storage";
import { roomRequest } from "../server/rooms";
import { controlsCommand, type RoomView } from "../src/online-room";
import { dispatch } from "../src/game/engine";

let store: Store;
beforeEach(async () => {
  store = await sqliteStore(":memory:");
});

const team = [
  { heroId: "spider_man", aspect: "justice" },
  { heroId: "captain_marvel", aspect: "leadership" },
  { heroId: "she_hulk", aspect: "aggression" },
];
const setup = {
  heroes: team.slice(0, 2),
  villainId: "rhino",
  modules: ["bomb_scare"],
  seedText: "table-test",
  difficulty: "standard",
  heroic: 0,
};
const host = "a".repeat(64);
const guest = "b".repeat(64);
const extra = "c".repeat(64);

async function post(
  body: Record<string, unknown>,
  origin = "http://localhost:5174",
) {
  const req = Readable.from([JSON.stringify(body)]) as IncomingMessage;
  req.method = "POST";
  req.headers = {
    host: "localhost:5174",
    origin,
    "content-type": "application/json",
    "x-champions-client": "1",
  };
  Object.defineProperty(req, "socket", {
    value: { remoteAddress: "127.0.0.1" },
  });
  let result: any;
  const res = {
    statusCode: 0,
    setHeader() {},
    end(json: string) {
      result = JSON.parse(json);
    },
  };
  await createAccountHandler(store)(req, res as unknown as ServerResponse);
  return { status: res.statusCode, result };
}

async function create(input: any = setup) {
  const r = await post({
    action: "room.create",
    token: host,
    setup: input,
    pacing: "guided",
  });
  expect(r.status, JSON.stringify(r.result.error)).toBe(200);
  return r.result as RoomView;
}

function request(
  action: string,
  code: string,
  token: string,
  body: Record<string, unknown> = {},
) {
  return post({ action: "room." + action, token, code, ...body });
}

describe("private online cooperative tables", () => {
  it("enforces origin, validated team setup and hashed per-seat authentication without an account", async () => {
    const body = { action: "room.create", token: host, setup, pacing: "brisk" };
    expect((await post(body, "https://other.invalid")).status).toBe(403);
    expect(
      (await post({ ...body, setup: { ...setup, heroes: team.slice(0, 1) } }))
        .status,
    ).toBe(400);
    expect(
      (await post({ ...body, setup: { ...setup, heroes: [team[1], team[1]] } }))
        .status,
    ).toBe(400);
    expect(
      (
        await post({
          ...body,
          setup: {
            ...setup,
            heroes: [team[1], { ...team[0], deckCards: ["fake"] }],
          },
        })
      ).status,
    ).toBe(400);
    const view = await create({
      ...setup,
      competitive: { enabled: true },
      campaign: { id: "test" },
      game: { phase: "won" },
    });
    expect(view.game.competitive).toBeUndefined();
    expect(view.game.campaign).toBeUndefined();
    expect(view.game.phase).toBe("mulligan");
    expect(view.occupied).toEqual([true, false]);
    expect(view).not.toHaveProperty("seats");
    expect(await store.get("room:" + view.code)).not.toContain(host);
    expect((await request("sync", view.code, guest)).status).toBe(403);
    expect((await request("leave", view.code, extra)).status).toBe(403);
    expect(
      (
        await request("move", view.code, host, {
          revision: 1,
          command: { type: "MULLIGAN", ids: [] },
        })
      ).status,
    ).toBe(409);
  });

  it("keeps two devices on the authoritative turn through reconnect, stale requests and a full handoff", async () => {
    const { code } = await create();
    const joined = (await request("join", code, guest)).result as RoomView;
    expect(joined.seat).toBe(1);
    expect(joined.occupied).toEqual([true, true]);
    expect((await request("join", code, guest)).result).toEqual(joined);
    expect((await request("join", code, extra)).status).toBe(409);
    expect(
      (await request("sync", code, host, { revision: joined.revision })).result,
    ).toEqual({ unchanged: true });
    const command = { type: "MULLIGAN", ids: [] } as const;
    const body = { revision: joined.revision, command };
    expect((await request("move", code, guest, body)).status).toBe(403);
    expect(
      (
        await request("move", code, host, {
          ...body,
          command: { type: "PVP_INJECT", effects: [] },
        })
      ).status,
    ).toBe(400);
    expect(
      (
        await request("move", code, host, {
          ...body,
          command: { type: "MULLIGAN", ids: ["fake"] },
        })
      ).status,
    ).toBe(400);
    const race = await Promise.all([
      request("move", code, host, body),
      request("move", code, host, body),
    ]);
    expect(race.map((r) => r.status).sort()).toEqual([200, 409]);
    const updated = (await request("sync", code, guest)).result as RoomView;
    expect(updated.revision).toBe(joined.revision + 1);
    expect(updated.game).toEqual(
      JSON.parse(
        JSON.stringify(dispatch(joined.game, { type: "MULLIGAN", ids: [] })),
      ),
    );
    let state = updated;
    for (
      let i = 0;
      i < 20 && (state.game.phase !== "player" || state.game.review);
      i++
    ) {
      const token =
        state.game.activePlayerId === state.game.players[0].id ? host : guest;
      const r = await request("move", code, token, {
        revision: state.revision,
        command: state.game.review ? { type: "PROCEED" } : command,
      });
      expect(r.status, r.result.error).toBe(200);
      state = r.result;
    }
    expect(state.game.phase).toBe("player");
    expect(
      controlsCommand(state.game, 0, { type: "PLAY", id: "1", playerId: "p2" }),
    ).toBe(false);
    expect(
      controlsCommand(state.game, 1, { type: "PLAY", id: "1", playerId: "p2" }),
    ).toBe(true);
    expect(controlsCommand(state.game, 1, { type: "END_TURN" })).toBe(false);
    const stolen = {
      type: "PLAY",
      id: state.game.players[1].player.hand[0].id,
      playerId: "p2",
    };
    expect(
      (
        await request("move", code, host, {
          revision: state.revision,
          command: stolen,
        })
      ).status,
    ).toBe(403);
    expect((await request("sync", code, guest)).result.game).toEqual(
      state.game,
    );
  });

  it("serializes three seats, releases a guest, and ends the room only when the host closes it", async () => {
    const { code } = await create({ ...setup, heroes: team });
    const joins = await Promise.all(
      [guest, extra].map((token) => request("join", code, token)),
    );
    expect(joins.map((r) => r.result.seat).sort()).toEqual([1, 2]);
    expect((await request("leave", code, guest)).result).toEqual({
      left: true,
    });
    expect((await request("sync", code, guest)).status).toBe(403);
    const next = (await request("join", code, "d".repeat(64))).result;
    expect(next.seat).toBe(joins[0].result.seat);
    expect(next.occupied).toEqual([true, true, true]);
    expect((await request("leave", code, host)).result).toEqual({ left: true });
    expect((await request("sync", code, extra)).status).toBe(404);
    expect(await store.get("room:" + code)).toBeNull();
  });

  it("expires even if the backing store retains a stale entry", async () => {
    const { code } = await create();
    const key = "room:" + code;
    const raw = (await store.get(key))!;
    await store.swap(
      key,
      raw,
      JSON.stringify({ ...JSON.parse(raw), expires: 1 }),
    );
    await expect(
      roomRequest(store, { action: "room.join", code, token: guest }),
    ).rejects.toMatchObject({ status: 404 });
  });
});
