import { describe, expect, it } from "vitest";
import { makePiece, newGame } from "../src/game/engine.js";
import { paymentSources } from "../src/game/payment.js";

describe("payment sources while a paid card waits to enter play", () => {
  it("a card queued to enter play cannot be spent on a nested payment", () => {
    // Audacity's damage after paying for Annabelle Riggs met Sinister
    // Disguise's payment while she was still in hand, waiting to be played.
    const s = newGame({
      heroId: "spider_man",
      aspect: "justice",
      villainId: "rhino",
      seed: 25003,
    });
    s.prompt = null;
    s.review = null;
    s.player.hand = [];
    const ally = makePiece(s, "01002");
    const spare = makePiece(s, "01088");
    s.player.hand.push(ally, spare);
    expect(paymentSources(s).map((p) => p.id)).toEqual(
      expect.arrayContaining([ally.id, spare.id]),
    );
    s.queue = [{ type: "play", piece: ally }];
    const ids = paymentSources(s).map((p) => p.id);
    expect(ids).toContain(spare.id);
    expect(ids).not.toContain(ally.id);
    const restored = JSON.parse(JSON.stringify(s));
    expect(paymentSources(restored).map((p) => p.id)).not.toContain(ally.id);
  });
});
