import { hulkPaymentAllowed } from "./game/hulk";
import {
  paymentGroup,
  paymentStatus,
  suggestPayment,
  type PaymentSource,
} from "./game/payment";
import type { Prompt, Resource } from "./game/types";

export type PaymentDraft = {
  selected: string[];
  kept: string[];
  wild: Resource;
};

/** Keep and select both act on a physical card, even if it has several modes. */
export function editPayment(
  draft: PaymentDraft,
  sources: PaymentSource[],
  source: PaymentSource,
  action: "keep" | "select",
): PaymentDraft {
  const group = paymentGroup(source);
  const kept = draft.kept.includes(group);
  const others = draft.selected.filter((id) => {
    const current = sources.find((x) => x.id === id);
    return current && paymentGroup(current) !== group;
  });
  if (action === "keep")
    return {
      ...draft,
      kept: kept
        ? draft.kept.filter((id) => id !== group)
        : [...draft.kept, group],
      selected: others,
    };
  if (kept) return draft;
  return {
    ...draft,
    selected: draft.selected.includes(source.id)
      ? others
      : [...others, source.id],
  };
}

/** The engine checks both the cost and the entire pool (including excess)
 * for Crushing Blow. Use the same rules before offering to spend anything. */
export function previewPayment(
  prompt: Prompt,
  sources: PaymentSource[],
  draft: PaymentDraft,
) {
  const status = paymentStatus(
    sources,
    draft.selected,
    prompt.cost || 0,
    prompt.requirements,
    prompt.retainOneOfIds,
    prompt.sourceRequirement,
    prompt.retainAlternatives,
  );
  const legalTypes =
    !prompt.card || hulkPaymentAllowed(prompt.card, status.printed, draft.wild);
  const ready = status.ready && status.exclusive && legalTypes;
  const needed = (prompt.cost || 0) - status.total;
  const extra = Math.max(0, -needed) + status.overpayOnly.length;
  function message() {
    if (!status.exclusive) return "Choose one way to spend each card";
    if (!legalTypes) return "Use only physical resources, including wilds";
    if (!status.retained)
      return prompt.card?.code === "03006"
        ? "Keep a card in hand to discard for Shield Toss"
        : "Keep an eligible ally in hand for Sneak Attack";
    if (!status.retainedAlternative)
      return "Keep an Avenger and a Guardian in hand for Joining Forces";
    if (!status.sourceRequirementMet) return prompt.sourceRequirement!.label;
    if (needed > 0)
      return `Choose ${needed} more resource${needed === 1 ? "" : "s"}`;
    if (status.missing.length)
      return `Still need ${status.missing.join(" + ")}`;
    return "Payment ready to confirm";
  }
  return { ...status, ready, extra, message: message() };
}

export function planPayment(
  prompt: Prompt,
  sources: PaymentSource[],
  kept: string[],
  wild: Resource,
  rank: (source: PaymentSource) => number,
) {
  const available = sources.filter(
    (source) =>
      !kept.includes(paymentGroup(source)) &&
      (!prompt.card || hulkPaymentAllowed(prompt.card, source.resources, wild)),
  );
  const selected = suggestPayment(
    available,
    prompt.cost || 0,
    prompt.requirements,
    rank,
    prompt.retainOneOfIds,
    prompt.sourceRequirement,
    prompt.retainAlternatives,
  );
  return selected &&
    previewPayment(prompt, sources, { selected, kept, wild }).ready
    ? selected
    : null;
}
