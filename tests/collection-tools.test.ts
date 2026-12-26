import { expect, it } from "vitest";
import { card, CATALOG_CARDS, imageFor, plain } from "../src/game/cards";
import { drawOdds, mulliganOdds } from "../src/draw-odds";
import { faceValues, textFace } from "../src/printed-face";

it("keeps the rules, distinct names and orientation for every unscanned catalog entry", () => {
  const missing = CATALOG_CARDS.filter((c) =>
    imageFor(c.code).startsWith("data:"),
  );
  expect(missing).toHaveLength(23);
  for (const c of missing) {
    const raw = decodeURIComponent(imageFor(c.code).split(",")[1]);
    expect(raw).toContain("#" + c.code);
    expect(raw).toContain("TEXT ONLY");
    expect(raw).toContain(
      c.type_code.endsWith("_scheme")
        ? 'width="628" height="450"'
        : 'width="450" height="628"',
    );
    const words = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    expect(words).toContain(
      plain(c.text).replaceAll("[star]", "*").replace(/\s+/g, " "),
    );
  }
  expect(faceValues(card("63039"))).toMatchObject({
    THW: "2",
    ATK: "2",
    Resource: "energy",
  });
  expect(faceValues(card("64023")).Cost).toBe("1*");
  expect(faceValues(card("63034")).Cost).toBe("0");
});

it("renders data as text even when it contains markup", () => {
  const entry = { ...card("63022"), name: '<body>& "Example"' };
  const raw = decodeURIComponent(
    textFace(entry, "<script>bad()</script>").split(",")[1],
  );
  expect(raw).not.toContain("<script>");
  expect(raw).toContain("&lt;script&gt;");
  expect(raw).toContain("&lt;body&gt;&amp; &quot;Example&quot;");
});

it("agrees with every possible ordering of a seven-card deck for a single selective mulligan", () => {
  const count = 7;
  const orders = Array.from({ length: 1 << count }, (_, bits) =>
    Array.from({ length: count }, (_, i) => (bits >> i) & 1),
  );
  const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);
  for (let hits = 0; hits <= count; hits++) {
    const cases = orders.filter((row) => sum(row) === hits);
    for (let hand = 1; hand <= count; hand++) {
      for (let limit = 0; limit <= hand; limit++) {
        const results = cases.map((row) => {
          const kept = sum(row.slice(0, hand));
          return (
            kept + sum(row.slice(hand, hand + Math.min(limit, hand - kept)))
          );
        });
        for (let threshold = 0; threshold <= hand + 1; threshold++) {
          const probability =
            results.filter((n) => n >= threshold).length / results.length;
          expect(mulliganOdds(count, hits, hand, threshold, limit)).toBeCloseTo(
            probability,
            12,
          );
        }
      }
    }
  }
  expect(mulliganOdds(40, 1, 6, 1, 6)).toBeCloseTo(0.3);
  expect(mulliganOdds(40, 3, 6, 1, 0)).toBe(drawOdds(40, 3, 6));
  expect(() => mulliganOdds(40, 2, 6, 2, 7)).toThrow();
});
