import { describe, it, expect } from "vitest";
import { basicPower, turnGuide } from "../src/turn-guide";
import { card, handSize } from "../src/game/cards";
import {
  cardCost,
  dispatch,
  makePiece,
  newGame,
  playable,
  villainStepOneThreat,
} from "../src/game/engine";
import { native } from "./dv-test-helpers";

function fresh() {
  const s = newGame({
    heroId: "spider_man",
    villainId: "rhino",
    aspect: "justice",
    seed: 20260929,
  });
  return dispatch(s, { type: "MULLIGAN", ids: [] });
}

describe("Turn guide", () => {
  it("is read-only and independent of the order of both hidden decks", () => {
    const s = fresh();
    const before = structuredClone(s);
    const guide = turnGuide(s);
    expect(s).toEqual(before);
    s.player.deck.reverse();
    s.encounter.deck.reverse();
    expect(turnGuide(s)).toEqual(guide);
    expect(guide.powers[0].reason).toMatch(/full health/);
    expect(guide.pressure).toEqual([{ name: "Rhino", attack: 2, scheme: 1 }]);
  });

  it("previews the same scheme escalation, tokens and icons as the real step", () => {
    const s = fresh();
    s.encounter.acceleration = 1;
    s.sideSchemes.push({
      ...makePiece(s, "03027"),
      counters: 2,
      accelerationTokens: 1,
    });
    expect(turnGuide(s)).toMatchObject({ threshold: 7, step: 4, room: 3 });
    expect(villainStepOneThreat(s, true)).toBe(3);
    expect(
      native(structuredClone(s), { type: "villainStepOne" }).scheme.threat,
    ).toBe(4);
    s.scheme.threat = 4;
    expect(turnGuide(s).room).toBe(-1);
  });

  it("ignores an absent threshold and never consumes a skipped villain phase", () => {
    const s = fresh();
    s.scheme.code = "11008b";
    s.jessicaJones = { skipVillainPhase: true };
    expect(turnGuide(s)).toMatchObject({
      threshold: null,
      room: null,
      step: 0,
      skipped: true,
    });
    expect(s.jessicaJones.skipVillainPhase).toBe(true);
  });

  it("counts engaged minions only and masks a Controlled Innocent", () => {
    const s = fresh();
    s.villain.stunned = true;
    s.minions.push(
      { ...makePiece(s, "01003"), mariaControlled: true, confused: true },
      { ...makePiece(s, "01120"), engagedWith: "p2" },
      { ...makePiece(s, "01120"), thunderboltBackup: true },
    );
    const guide = turnGuide(s);
    expect(guide.pressure).toEqual([
      { name: "Rhino", attack: null, scheme: 1 },
      { name: "Controlled Innocent", attack: 1, scheme: null },
    ]);
    expect(guide.attack).toBe(1);
    expect(guide.scheme).toBe(1);
  });

  it("uses live costs, available plays, allies and refill size", () => {
    const s = dispatch(fresh(), { type: "FLIP" });
    s.player.hand = ["01005", "01088", "01089"].map((code) =>
      makePiece(s, code),
    );
    s.player.inPlay.push(makePiece(s, "01059"), {
      ...makePiece(s, "01030"),
      exhausted: true,
    });
    s.flags.discount = 1;
    const guide = turnGuide(s);
    expect(guide.readyAllies).toBe(1);
    expect(guide.refill).toBe(handSize(s) - s.player.hand.length);
    expect(guide.plays).toHaveLength(1);
    const { piece, cost } = guide.plays[0];
    expect(playable(s, piece)).toBeNull();
    expect(cost).toBe(cardCost(s, card(piece), piece));
    expect(cost).toBe(card(piece).cost! - 1);
  });

  it("keeps an otherwise targetless basic power available to clear a status", () => {
    const s = dispatch(fresh(), { type: "FLIP" });
    expect(basicPower(s, "thwart").reason).toMatch(/No eligible/);
    s.player.confused = true;
    expect(basicPower(s, "thwart").detail).toMatch(/Clear Confused/);
    const next = dispatch(s, { type: "BASIC", action: "thwart" });
    expect(next.error).toBeUndefined();
    expect(next.player.confused).toBe(false);
    expect(basicPower(next, "attack").reason).toMatch(/exhausted/);
  });

  it("shows legal targets and identity-specific restrictions", () => {
    const s = dispatch(fresh(), { type: "FLIP" });
    s.scheme.threat = 2;
    expect(basicPower(s, "thwart").detail).toContain(card(s.scheme.code).name);
    s.minions.push(makePiece(s, "03028"));
    expect(basicPower(s, "thwart").reason).toMatch(/Baron Zemo/);
    expect(basicPower(s, "attack").detail).toContain("Baron Zemo");
  });
});
