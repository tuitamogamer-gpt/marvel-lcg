import { describe, expect, it } from "vitest";
import { dispatch, newGame, paymentSources } from "../src/game/engine";
import {
  paymentStatus,
  paymentTotal,
  suggestPayment,
  type PaymentSource,
} from "../src/game/payment";
import type { Prompt, Resource } from "../src/game/types";
import {
  editPayment,
  planPayment,
  previewPayment,
  type PaymentDraft,
} from "../src/payment-plan";

const source = (
  id: string,
  resources: Resource[],
  fields: Partial<PaymentSource> = {},
): PaymentSource => ({
  id,
  name: id,
  resources,
  code: "01044",
  kind: "card",
  description: "",
  ...fields,
});
const prompt: Prompt = {
  title: "Payment",
  kind: "payment",
  cost: 2,
  options: [],
  text: "",
};
const draft: PaymentDraft = { selected: [], kept: [], wild: "energy" };
const rank = () => 1;

describe("Payment planning", () => {
  it("keeps a compatible partial payment for a later mode of the same card", () => {
    const pool = [
      source("a", ["energy"]),
      source("b", ["energy"]),
      source("a-boost", ["energy", "energy", "energy"], { group: "a" }),
    ];
    const ids = suggestPayment(pool, 4, [], (x) => (x.id === "a" ? 0 : 1));
    expect(ids?.sort()).toEqual(["a-boost", "b"]);
    expect(paymentStatus(pool, ids!, 4)).toMatchObject({
      ready: true,
      exclusive: true,
      total: 4,
    });
  });
  it("cannot spend a teammate's card twice under its Alliance aliases", () => {
    const plain = source("alliance:p2:c1", ["energy"], {
      localId: "c1",
      playerId: "p2",
    });
    const boost = source("alliance:p2:boost", ["energy", "energy"], {
      localId: "boost",
      playerId: "p2",
      group: "c1",
    });
    const pool = [plain, boost];
    expect(suggestPayment(pool, 3)).toBeNull();
    expect(paymentTotal(pool)).toBe(2);
    expect(paymentStatus(pool, [plain.id, boost.id], 3).ready).toBe(false);
    expect(suggestPayment(pool, 2, [], rank, ["c1"])).toBeNull();
    expect(
      suggestPayment(pool, 2, [], rank, [], undefined, [["c1"]]),
    ).toBeNull();
    const first = editPayment(draft, pool, plain, "select");
    const second = editPayment(first, pool, boost, "select");
    expect(second.selected).toEqual([boost.id]);
    const kept = editPayment(second, pool, plain, "keep");
    expect(kept).toEqual({ ...draft, kept: ["c1"] });
    expect(editPayment(kept, pool, boost, "select")).toBe(kept);
    expect(planPayment(prompt, pool, kept.kept, kept.wild, rank)).toBeNull();
    const released = editPayment(kept, pool, boost, "keep");
    expect(planPayment(prompt, pool, released.kept, draft.wild, rank)).toEqual([
      boost.id,
    ]);
    expect(first.selected).toEqual([plain.id]);
  });
  it("excludes resources that can only overpay, but shows their cost in manual mode", () => {
    const pool = [
      source("overpay", ["energy", "energy"], {
        kind: "ability",
        overpayOnly: true,
      }),
      source("normal", ["energy", "energy"]),
    ];
    expect(suggestPayment(pool, 2)).toEqual(["normal"]);
    expect(
      previewPayment(prompt, pool, { ...draft, selected: ["overpay"] }),
    ).toMatchObject({ ready: false, total: 0, extra: 2 });
    expect(
      previewPayment(prompt, pool, {
        ...draft,
        selected: ["normal", "overpay"],
      }),
    ).toMatchObject({ ready: true, total: 2, extra: 2 });
  });
  it("honors protected sources, required types, additional costs and ally pairs", () => {
    const pool = [
      source("a", ["physical"]),
      source("b", ["mental"]),
      source("gun", ["energy"], { kind: "ability" }),
      source("double", ["mental", "mental"]),
      source("star", ["wild"]),
    ];
    const cost: Prompt = {
      ...prompt,
      requirements: ["mental"],
      retainAlternatives: [["a", "b"]],
      sourceRequirement: { minimum: 1, ids: ["gun"], label: "Use gun" },
    };
    const plan = (kept: string[]) =>
      planPayment(cost, pool, kept, draft.wild, rank);
    expect(plan([])).toEqual(["gun", "star"]);
    expect(plan(["star"])).toEqual(["gun", "double"]);
    expect(plan(["star", "double"])).toBeNull();
    expect(plan(["gun"])).toBeNull();
    expect(
      planPayment(
        { ...cost, cost: 0, requirements: [] },
        pool,
        [],
        draft.wild,
        rank,
      ),
    ).toEqual(["gun"]);
  });
  it("checks the whole payment pool and the declared wild type for Crushing Blow", () => {
    const cost: Prompt = {
      ...prompt,
      card: {
        code: "10002",
        id: "target",
        damage: 0,
        counters: 0,
        exhausted: false,
        tough: false,
        stunned: false,
        confused: false,
      },
      cost: 1,
      requirements: ["physical"],
    };
    const pool = [
      source("mixed", ["physical", "mental"]),
      source("star", ["wild"]),
    ];
    expect(planPayment(cost, pool, [], "physical", rank)).toEqual(["star"]);
    expect(planPayment(cost, pool, [], "mental", rank)).toBeNull();
    expect(
      previewPayment(cost, pool, { ...draft, selected: ["mixed"] }).ready,
    ).toBe(false);
    expect(
      previewPayment(cost, pool, { ...draft, selected: ["star"] }).ready,
    ).toBe(false);
  });
  it("confirms a real payment without spending a protected piece", () => {
    let game = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      seed: 20260929,
      guided: true,
      pacing: "brisk",
    });
    game = dispatch(game, { type: "MULLIGAN", ids: [] });
    game = dispatch(game, { type: "FLIP" });
    const play = game.player.hand.find((piece) => piece.code === "01087")!;
    game = dispatch(game, { type: "PLAY", id: play.id });
    const p = game.prompt!;
    expect(p.kind).toBe("payment");
    const before = JSON.stringify(game);
    const pool = paymentSources(game, p.card!.id, p.paymentTarget);
    const keep = pool[0];
    const ids = planPayment(p, pool, [keep.id], draft.wild, rank)!;
    expect(ids).not.toContain(keep.id);
    expect(previewPayment(p, pool, { ...draft, selected: ids }).ready).toBe(
      true,
    );
    expect(JSON.stringify(game)).toEqual(before);
    const after = dispatch(game, { type: "PAY", ids, wildAs: draft.wild });
    expect(after.error).toBeUndefined();
    expect(after.player.hand.some((piece) => piece.id === keep.id)).toBe(true);
    expect(after.stats?.cardsPlayed).toBe(1);
  });
});
