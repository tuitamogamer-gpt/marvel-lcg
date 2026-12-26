/** Hypergeometric tail for an unordered draw without replacement. */
export function drawOdds(
  total: number,
  hits: number,
  draws: number,
  minimum = 1,
) {
  if (
    ![total, hits, draws, minimum].every(Number.isSafeInteger) ||
    total < 0 ||
    hits < 0 ||
    draws < 0 ||
    draws > total ||
    hits > total ||
    minimum < 0
  )
    throw new RangeError("Invalid deck or draw size");
  if (minimum === 0) return 1;
  if (minimum > Math.min(hits, draws)) return 0;
  if (draws - (total - hits) >= minimum) return 1;
  // Accumulate all outcomes at or above the target in the last cell.
  const mass = Array<number>(minimum + 1).fill(0);
  mass[0] = 1;
  for (let i = 0; i < draws; i++) {
    for (let n = Math.min(i, minimum - 1); n >= 0; n--) {
      const take = (mass[n] * (hits - n)) / (total - i);
      mass[n] -= take;
      mass[n + 1] += take;
    }
  }
  return Math.min(1, mass[minimum]);
}

/** Keep every hit. Replace at most limit nonmatches once, drawing from
 * the remaining deck before the discarded cards can return. */
export function mulliganOdds(
  total: number,
  hits: number,
  hand: number,
  minimum: number,
  limit: number,
) {
  const opening = drawOdds(total, hits, hand, minimum);
  if (!Number.isSafeInteger(limit) || limit < 0 || limit > hand)
    throw new RangeError("Invalid mulligan limit");
  if (!limit || minimum > hand || minimum > hits || opening === 1)
    return opening;
  let chance = opening;
  let tail = 1;
  // P(exactly n) = P(at least n) - P(at least n+1). Once the hand
  // already meets the target there is no need to redraw anything.
  for (let n = 0; n < minimum; n++) {
    const next = drawOdds(total, hits, hand, n + 1);
    const replacements = Math.min(limit, hand - n, total - hand);
    if (tail > next && hits - n <= total - hand) {
      chance +=
        (tail - next) *
        drawOdds(total - hand, hits - n, replacements, minimum - n);
    }
    tail = next;
  }
  return Math.min(1, chance);
}
