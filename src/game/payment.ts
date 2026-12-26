import { nickFuryResourceSources } from "./nick-fury.js";
import {
  magnetoHeroResourceSources,
  magnetoHeroDamageCostAvailable,
} from "./magneto-hero.js";
import {
  mariaHillOrgResources,
  mariaHillResourceSources,
} from "./maria-hill.js";
import { magikResourceSources } from "./magik.js";
import { jubileeResourceSources } from "./jubilee.js";
import { cableResourceSources } from "./cable.js";
import { x23ResourceSources } from "./x23.js";
import { icemanResourceSources } from "./iceman.js";
import {
  nightcrawlerCommittedIds,
  nightcrawlerResourceSources,
} from "./nightcrawler.js";
import { cwhResourceSources } from "./cw-heroes.js";
import { deadpoolResources, deadpoolTriggeredBlocked } from "./deadpool.js";
import { psylockeResourceSources } from "./psylocke.js";
import { rogueResourceSources } from "./rogue.js";
import { cyclopsResourceSources } from "./cyclops.js";
import { phoenixResourceSources } from "./phoenix.js";
import { stormResourceSources } from "./storm.js";
import { colossusResourceSources } from "./colossus.js";
import { shadowcatResourceSources } from "./shadowcat.js";
import { mutantGenesisPlayerPackResourceSources } from "./mutant-genesis-player-pack.js";
import { thorResourceSources } from "./thor.js";
import { zzzaxHandResources } from "./zzzax.js";
import { waspPackResourceSources } from "./wasp-pack.js";
import { quicksilverResourceSources } from "./quicksilver.js";
import { quicksilverPackResourceSources } from "./quicksilver-pack.js";
import { gamoraKeenInstinctsEligible } from "./gamora.js";
import { gamoraPackResourceSources } from "./gamora-pack.js";
import { starLordPackResourceSources } from "./star-lord-pack.js";
import { draxPackResourceSources } from "./drax-pack.js";
import { venomPackResourceSources } from "./venom-pack.js";
import { venomResourceSources } from "./venom.js";
import { spectrumResourceSources } from "./spectrum.js";
import { warlockResourceSources } from "./warlock.js";
import { warMachineResourceSources } from "./war-machine.js";
import { visionResourceSources } from "./vision.js";
import { novaPaymentResources, novaResourceSources } from "./nova.js";
import { ironheartResourceSources } from "./ironheart.js";
import { spdrResourceSources } from "./spdr.js";
import { spdrPackResourceSources } from "./spdr-pack.js";
import { spiderHamResourceSources } from "./spider-ham.js";
import {
  novaIronheartPackCanShareResource,
  novaIronheartPackResourceSources,
} from "./nova-ironheart-pack.js";
import { warMachinePackResourceSources } from "./war-machine-pack.js";
import { mtsPlayerPackCardResources } from "./mts-player-pack.js";
import { isTextBlank } from "./card-text.js";
import { MILANO, badoonMilanoSource } from "./badoon.js";
import { godOfLiesResourceSources } from "./god-of-lies.js";
import { echoReservedReflexes, echoSignLanguageSources } from "./echo.js";
import { mgcResourceSources } from "./mutgen-campaign.js";
import { hawkeyeResourceSources } from "./hawkeye.js";
import { spiderWomanResourceSources } from "./spider-woman.js";
import { blackWidowResourceSources } from "./black-widow.js";
import { doctorStrangeResourceSources } from "./doctor-strange.js";
import { msMarvelResourceSources } from "./ms-marvel.js";
import { rulesCode } from "./rules-code.js";
import { falconReserveSources, falconResourceSources } from "./falcon.js";
import { winterResourceSources } from "./winter-soldier.js";
import {
  paymentGroup,
  wonderDistinctSources,
  wonderResourceSources,
  wonderRichestSources,
} from "./wonder-man.js";
import * as fist from "./iron-fist.js";
import { herculesResourceSources } from "./hercules.js";
import { CARDS, card, heroCard, resources, maxHP } from "./cards.js";
import { allInPlay, playerOrder, seatView } from "./team.js";
import { captainResourceSources } from "./captain-america.js";
import { hulkResourceSources, hulkCanSpendCard } from "./hulk.js";
import { mtsCampaignCanChooseDiscard } from "./mts-campaign.js";
import { hulkPackResourceSources } from "./hulk-pack.js";
import { captainPackResourceSources } from "./captain-pack.js";
import { cardScript } from "./script-registry.js";
import { resourceAbility } from "./scripts/runtime.js";
import type { Card, GameState, Piece, Prompt, Resource } from "./types.js";

export function paymentSubject(s: GameState, prompt: Prompt) {
  return (
    prompt.card?.code ||
    prompt.paymentTarget ||
    CARDS.find((c) => c.name === prompt.title)?.code ||
    [...allInPlay(s), ...s.attachments].find((p) =>
      prompt.after?.some((e) => e.id === p.id),
    )?.code
  );
}

export interface PaymentSource {
  id: string;
  name: string;
  code: string;
  resources: Resource[];
  description: string;
  kind: "card" | "ability";
  /** Alliance contributions retain their actual seat and native source ID. */
  playerId?: string;
  localId?: string;
  /** Sources that spend the same card or exhaust the same card (Energy
   * Siphon's damage, Jet Belt's two resources): at most one is selected. */
  group?: string;
  /** Mr. Hollywood: its resource only overpays for the card, never pays
   * the cost. */
  overpayOnly?: boolean;
}

/** TAKE costs require the full damage to reach the identity. Tough prevents
 * that damage, so it cannot be discarded to partially pay Symbiotic Bond. */
export function venomPaymentDamageCostAvailable(s: GameState, amount: number) {
  return (
    amount > 0 &&
    !s.player.tough &&
    s.player.hp >= amount &&
    magnetoHeroDamageCostAvailable(s)
  );
}

/** Actual resources generated when spending this physical hand card. */
export function resourcesFor(
  s: GameState,
  p: Piece,
  target?: Card,
): Resource[] {
  const generated =
    (p.code === fist.DEFENDERS
      ? fist.resourcesForDefenders(s, p, heroCard(s))
      : undefined) ??
    mariaHillOrgResources(s, p) ??
    deadpoolResources(s, p, maxHP(s)) ??
    mtsPlayerPackCardResources(s, p);
  return generated ?? zzzaxHandResources(s, p, resources(card(p), target));
}

function localPaymentSources(
  s: GameState,
  exclude?: string,
  targetCode?: string,
  handOnly = false,
) {
  const target = targetCode ? card(targetCode) : undefined;
  // A tucked event's Photographic Reflexes is discarded, not spent.
  const reserved = echoReservedReflexes(s, exclude);
  // 'Port Away's committed Bamf! is discarded as its additional cost, and a
  // card already paid for waits in the queue to enter play.
  const heldBack = [
    ...(s.prompt?.kind === "payment"
      ? nightcrawlerCommittedIds(s.prompt.paymentCommit)
      : []),
    ...(s.queue || []).flatMap((e) =>
      e.type === "play" && e.piece?.id ? [String(e.piece.id)] : [],
    ),
  ];
  const sources: PaymentSource[] = s.player.hand
    .filter(
      (p) =>
        p.id !== exclude &&
        p.id !== reserved &&
        !heldBack.includes(p.id) &&
        hulkCanSpendCard(s, p) &&
        // System Shock cannot be chosen to discard.
        mtsCampaignCanChooseDiscard(p),
    )
    .map((p) => ({
      id: p.id,
      name: card(p).name,
      code: p.code,
      resources: resourcesFor(s, p, target),
      description: "Discard from hand",
      kind: "card",
    }));
  if (
    s.heroId === "spider_man" &&
    s.player.form === "alter" &&
    !isTextBlank(s, heroCard(s)) &&
    !s.flags.scientist
  )
    sources.push({
      id: "scientist",
      name: "Scientist",
      code: heroCard(s).code,
      resources: ["mental"],
      description: "Generate 1 mental resource · once per round · no exhaust",
      kind: "ability",
    });
  for (const p of s.player.inPlay.filter((p) => !p.exhausted)) {
    if (p.code === "18009" && gamoraKeenInstinctsEligible(s, targetCode))
      sources.push({
        id: p.id,
        name: card(p).name,
        code: p.code,
        resources: ["wild"],
        description:
          "Exhaust · generate 1 wild resource for an Attack or Thwart event",
        kind: "ability",
      });
    if (rulesCode(p) === "01008" && p.counters > 0 && s.player.form === "hero")
      sources.push({
        id: p.id,
        name: "Web-Shooter",
        code: p.code,
        resources: ["wild"],
        description: `Exhaust · spend 1 of ${p.counters} web counters${p.counters === 1 ? " · then discard" : ""}`,
        kind: "ability",
      });
    if (rulesCode(p) === "01033" && s.player.discard.length)
      sources.push({
        id: p.id,
        name: "Pepper Potts",
        code: p.code,
        resources: resources(card(s.player.discard.at(-1)!)),
        description: `Exhaust · copy ${card(s.player.discard.at(-1)!).name}`,
        kind: "ability",
      });
  }
  sources.push(...magikResourceSources(s, venomPaymentDamageCostAvailable));
  sources.push(...cableResourceSources(s));
  sources.push(...psylockeResourceSources(s));
  sources.push(...x23ResourceSources(s));
  sources.push(...jubileeResourceSources(s));
  sources.push(...nickFuryResourceSources(s, targetCode));
  sources.push(...stormResourceSources(s));
  sources.push(...thorResourceSources(s));
  sources.push(...waspPackResourceSources(s));
  sources.push(...quicksilverResourceSources(s));
  sources.push(...quicksilverPackResourceSources(s, targetCode));
  sources.push(...gamoraPackResourceSources(s));
  sources.push(...starLordPackResourceSources(s));
  sources.push(...draxPackResourceSources(s));
  sources.push(...venomPackResourceSources(s));
  sources.push(
    ...venomResourceSources(s, {
      canTakeDamageCost: venomPaymentDamageCostAvailable,
    }),
  );
  sources.push(...icemanResourceSources(s, targetCode));
  sources.push(...nightcrawlerResourceSources(s, targetCode));
  // Cat's Head Amulet: physical resources for the minions engaged with you.
  // Alien Physiology: wild resources, two for a Hulkling card.
  sources.push(...cwhResourceSources(s, targetCode));
  sources.push(...magnetoHeroResourceSources(s, targetCode));
  sources.push(...mariaHillResourceSources(s));
  sources.push(...cyclopsResourceSources(s, targetCode));
  sources.push(...colossusResourceSources(s, { isTextBlank }));
  sources.push(...shadowcatResourceSources(s, targetCode, { isTextBlank }));
  sources.push(...spectrumResourceSources(s, { isTextBlank }));
  sources.push(...warlockResourceSources(s, { isTextBlank }));
  sources.push(...warMachineResourceSources(s, targetCode, { isTextBlank }));
  sources.push(...warMachinePackResourceSources(s, { isTextBlank }));
  sources.push(...visionResourceSources(s, { isTextBlank }));
  sources.push(...novaResourceSources(s, { isTextBlank }));
  sources.push(...ironheartResourceSources(s, targetCode, { isTextBlank }));
  sources.push(
    ...spiderHamResourceSources(s, targetCode, {
      isTextBlank,
      isIdentityTextBlank(state) {
        return (
          isTextBlank(state, {
            code: heroCard(state).code,
            id: `hero:${state.activePlayerId}`,
          }) ||
          (!!state.player.spiderHamIdentity &&
            isTextBlank(state, state.player.spiderHamIdentity))
        );
      },
    }),
  );
  sources.push(...spdrResourceSources(s, { isTextBlank }));
  sources.push(...rogueResourceSources(s, targetCode));
  sources.push(...phoenixResourceSources(s));
  sources.push(
    ...spdrPackResourceSources(s, {
      isTextBlank,
      canDealDamageCost: (state, target, amount) => {
        const id =
          target === "hero"
            ? state.activePlayerId
            : target.startsWith("hero:")
              ? target.slice(5)
              : undefined;
        return (
          amount > 0 &&
          (id
            ? !!state.players.find((seat) => seat.id === id && !seat.eliminated)
            : allInPlay(state).some(
                (p) => p.id === target && card(p).type_code === "ally",
              ))
        );
      },
    }),
  );
  sources.push(...novaIronheartPackResourceSources(s, { isTextBlank }));
  sources.push(...hawkeyeResourceSources(s, targetCode));
  sources.push(...spiderWomanResourceSources(s, targetCode));
  sources.push(...blackWidowResourceSources(s, targetCode));
  sources.push(...doctorStrangeResourceSources(s));
  sources.push(...msMarvelResourceSources(s, targetCode));
  sources.push(...captainResourceSources(s));
  // Falcon's Flock: a bird counter for an energy resource for an Aerial card.
  sources.push(...falconResourceSources(s, targetCode));
  // Cybernetic Arm: a wild resource for an Attack event.
  sources.push(...winterResourceSources(s, targetCode));
  // Energy Siphon, Jet Belt and Mr. Hollywood.
  sources.push(
    ...wonderResourceSources(s, targetCode, exclude, (n) =>
      venomPaymentDamageCostAvailable(s, n),
    ),
  );
  // Olympus: a wild resource for each Gift card.
  sources.push(...herculesResourceSources(s));
  sources.push(...fist.resourceSources(s));
  sources.push(...hulkResourceSources(s));
  sources.push(
    ...captainPackResourceSources(s),
    ...hulkPackResourceSources(s, targetCode),
  );
  for (const piece of s.player.inPlay) {
    const script = cardScript(piece);
    if (!script || script.implementation !== "script") continue;
    const ability = resourceAbility(script, piece, s.player.form);
    if (ability && !sources.some((source) => source.id === piece.id))
      sources.push({
        ...ability,
        name: card(piece).name,
        description: "Exhaust · generate printed resources",
        kind: "ability",
      });
  }
  // Committed damage costs belong to the contributing seat. The prompt is
  // shared by all seat views, so normalize only that seat's actual source.
  const committed = (s.prompt?.committedResources || [])
    .filter((source) => source.playerId === s.activePlayerId)
    .map((source) => ({ ...source, id: source.localId || source.id }));
  sources.push(
    ...committed.filter((source) => !sources.some((p) => p.id === source.id)),
  );
  return sources
    .filter(
      (x) =>
        x.resources.length &&
        (!handOnly || x.kind === "card") &&
        (x.kind === "card" ||
          x.id.startsWith("spdr-sync:") ||
          committed.some((r) => r.id === x.id) ||
          // The physical source: Family Matters and Panic in the Streets
          // blank particular supports, not every copy of a card.
          !isTextBlank(s, { code: x.code, id: x.localId || x.id })),
    )
    .map((source) => ({
      ...source,
      // These printed modifiers apply to every generated wild, including
      // resource abilities, once for this payment's actual target card.
      resources: committed.some((paid) => paid.id === source.id)
        ? [...source.resources]
        : novaPaymentResources(
            targetCode,
            source.resources,
            !!targetCode && isTextBlank(s, targetCode),
          ),
    }));
}

/** An Alliance payment may use resources from any surviving player. Local
 * IDs keep the ordinary API; teammate IDs encode their actual native source. */
export function paymentSources(
  s: GameState,
  exclude?: string,
  targetCode?: string,
  handOnly = false,
  alliance = false,
): PaymentSource[] {
  const sources = localPaymentSources(s, exclude, targetCode, handOnly);
  for (const seat of playerOrder(s)) {
    if (seat.id === s.activePlayerId) continue;
    const view = seatView(s, seat);
    sources.push(
      ...localPaymentSources(view, exclude, targetCode, handOnly)
        .filter(
          (source) =>
            alliance ||
            (source.code === fist.DEFENDERS &&
              heroCard(s).traits?.split(/\.\s*/).includes("Defender")) ||
            (source.kind === "card" &&
              novaIronheartPackCanShareResource(
                view,
                { code: source.code } as Piece,
                {
                  identityHasTrait: (state, trait) =>
                    (heroCard(state).traits || "")
                      .split(/\.\s*/)
                      .includes(trait),
                },
              )),
        )
        .map((source) => ({
          ...source,
          id: `alliance:${seat.id}:${source.id}`,
          localId: source.id,
          playerId: seat.id,
          name: `${heroCard(view).name} · ${source.name}`,
        })),
    );
  }
  if (!handOnly) {
    for (const seat of playerOrder(s)) {
      if (seat.id === s.activePlayerId) continue;
      for (const source of mariaHillResourceSources(
        seatView(s, seat),
        s.activePlayerId,
      ))
        if (
          !sources.some(
            (q) => q.localId === source.id && q.playerId === seat.id,
          )
        )
          sources.push({
            ...source,
            id: `alliance:${seat.id}:${source.id}`,
            localId: source.id,
            playerId: seat.id,
          });
    }
    const jets = mutantGenesisPlayerPackResourceSources(s, s.activePlayerId, {
      isTextBlank,
      identityHasTrait: (state, trait) =>
        (heroCard(state).traits || "").split(/\.\s*/).includes(trait),
    });
    for (const jet of jets) {
      const source =
        jet.playerId === s.activePlayerId
          ? jet
          : { ...jet, id: `alliance:${jet.playerId}:${jet.id}` };
      if (!sources.some((existing) => existing.id === source.id))
        sources.push(source);
    }
    // Milano · Piloting: the first player may exhaust it to generate a wild
    // resource for any player, including the player who is paying now.
    const milano = badoonMilanoSource(s);
    if (milano?.controllerId) {
      const id =
        milano.controllerId === s.activePlayerId
          ? milano.piece.id
          : `alliance:${milano.controllerId}:${milano.piece.id}`;
      if (!sources.some((existing) => existing.id === id))
        sources.push({
          id,
          localId: milano.piece.id,
          playerId: milano.controllerId,
          name: "Milano",
          code: MILANO,
          resources: ["wild"],
          description: "Piloting · exhaust the Milano · 1 wild for any player",
          kind: "ability",
        });
    }
    // Unified Front: remove a synergy counter for 2 wild resources.
    for (const source of godOfLiesResourceSources(s))
      if (!sources.some((existing) => existing.id === source.id))
        sources.push(source);
    // Resource Reserve: any player may spend its tucked resource card.
    for (const source of falconReserveSources(s, (p) =>
      resources(card(p), targetCode ? card(targetCode) : undefined),
    ))
      if (!sources.some((existing) => existing.id === source.id))
        sources.push(source);
    // American Sign Language: a wild resource for an event played by any
    // player.
    for (const source of echoSignLanguageSources(s, targetCode))
      if (!sources.some((existing) => existing.id === source.id))
        sources.push(
          source.playerId
            ? {
                ...source,
                name: `${heroCard(seatView(s, source.playerId)).name} · ${source.name}`,
              }
            : source,
        );
    // War Cry, Improvisation, Bodyguard and Fortitude (Hero Resource): 2
    // wild resources for an event with one of their traits.
    for (const source of mgcResourceSources(s, targetCode))
      if (!sources.some((existing) => existing.id === source.id))
        sources.push(source);
  }
  return sources.filter(
    (source) =>
      source.kind === "card" ||
      !deadpoolTriggeredBlocked(
        source.playerId ? seatView(s, source.playerId) : s,
      ),
  );
}

/** The resources these sources can put toward a cost: the richest way of
 * spending each card (Energy Siphon, Jet Belt), without Mr. Hollywood's
 * overpay-only resource. */
export function paymentTotal(sources: PaymentSource[]): number {
  return wonderRichestSources(sources)
    .filter((source) => !source.overpayOnly)
    .reduce((n, source) => n + source.resources.length, 0);
}

export { paymentGroup };

/**
 * Proposes a payment with the least overpayment, then the lowest total `rank`,
 * then the fewest sources. Printed types and wilds satisfy the requirements.
 * Returns null when the available sources cannot pay.
 */
export function suggestPayment(
  sources: PaymentSource[],
  cost: number,
  requirements: Resource[] = [],
  rank: (source: PaymentSource) => number = () => 0,
  retainOneOfIds: string[] = [],
  sourceRequirement?: Prompt["sourceRequirement"],
  retainAlternatives: string[][] = [],
) {
  if (retainAlternatives.length) {
    let best: { ids: string[]; total: number; value: number } | undefined;
    for (const group of retainAlternatives) {
      const available = sources.filter(
        (source) => !group.includes(paymentGroup(source)),
      );
      const ids = suggestPayment(
        available,
        cost,
        requirements,
        rank,
        retainOneOfIds,
        sourceRequirement,
      );
      if (ids === null) continue;
      const selected = available.filter((source) => ids.includes(source.id));
      const total = selected.reduce(
        (sum, source) => sum + source.resources.length,
        0,
      );
      const value = selected.reduce((sum, source) => sum + rank(source), 0);
      if (
        !best ||
        total < best.total ||
        (total === best.total &&
          (value < best.value ||
            (value === best.value && ids.length < best.ids.length)))
      )
        best = { ids, total, value };
    }
    return best?.ids ?? null;
  }
  type Selection = { ids: string[]; printed: Resource[]; value: number };
  const retainedSources = new Set(
    retainOneOfIds.length
      ? sources
          .filter((source) => retainOneOfIds.includes(paymentGroup(source)))
          .map((x) => x.id)
      : [],
  );
  const types: Resource[] = ["energy", "mental", "physical", "wild"];
  const caps = types.map((type) =>
    type === "wild"
      ? requirements.length
      : requirements.filter((r) => r === type).length,
  );
  // Keep one cheapest selection for each total and relevant resource mix.
  // Capping typed counts avoids enumerating every subset of a large hand.
  const key = (printed: Resource[], ids: string[] = []) =>
    [
      printed.length,
      ...(sourceRequirement
        ? [
            Math.min(
              sourceRequirement.minimum,
              ids.filter((id) => sourceRequirement.ids.includes(id)).length,
            ),
          ]
        : []),
      ...(retainedSources.size
        ? [ids.filter((id) => retainedSources.has(id)).length]
        : []),
      ...types.map((type, i) =>
        Math.min(caps[i], printed.filter((r) => r === type).length),
      ),
    ].join(":");
  const cheaper = (a: Selection, b: Selection) =>
    a.value < b.value || (a.value === b.value && a.ids.length < b.ids.length);
  const states = new Map<string, Selection>([
    [key([]), { ids: [], printed: [], value: 0 }],
  ]);
  // Explore every mode of a physical card from the SAME snapshot. Otherwise
  // a cheap mode can evict the only partial payment compatible with another
  // mode of that card. Overpay-only sources never fund a cost.
  const groups = new Map<string, PaymentSource[]>();
  for (const source of sources) {
    if (source.overpayOnly) continue;
    const group = paymentGroup(source);
    const modes = groups.get(group);
    if (modes) modes.push(source);
    else groups.set(group, [source]);
  }
  for (const modes of groups.values()) {
    const before = [...states.values()];
    for (const source of modes) {
      const value = rank(source);
      for (const current of before) {
        const next = {
          ids: [...current.ids, source.id],
          printed: [...current.printed, ...source.resources],
          value: current.value + value,
        };
        const k = key(next.printed, next.ids);
        const previous = states.get(k);
        if (!previous || cheaper(next, previous)) states.set(k, next);
      }
    }
  }
  let best: Selection | undefined;
  for (const selection of states.values()) {
    if (
      !paymentStatus(
        sources,
        selection.ids,
        cost,
        requirements,
        retainOneOfIds,
        sourceRequirement,
      ).ready
    )
      continue;
    if (
      !best ||
      selection.printed.length < best.printed.length ||
      (selection.printed.length === best.printed.length &&
        cheaper(selection, best))
    )
      best = selection;
  }
  return best?.ids ?? null;
}

/** Shared by the engine and the payment preview; each wild covers one requirement. */
export function paymentStatus(
  sources: PaymentSource[],
  ids: string[],
  cost: number,
  requirements: Resource[] = [],
  retainOneOfIds: string[] = [],
  sourceRequirement?: Prompt["sourceRequirement"],
  retainAlternatives: string[][] = [],
) {
  const selected = [...new Set(ids)]
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is PaymentSource => !!source);
  // Energy Siphon and Jet Belt: one way of spending each card. When several
  // are selected (an availability check selects every source), only the
  // richest counts; a payment selects one.
  const exclusive = wonderDistinctSources(selected);
  const counted = exclusive ? selected : wonderRichestSources(selected);
  // Mr. Hollywood's resource only overpays: it never pays the cost.
  const printed = counted
    .filter((s) => !s.overpayOnly)
    .flatMap((s) => s.resources);
  const overpayOnly = counted
    .filter((s) => s.overpayOnly)
    .flatMap((s) => s.resources);
  const available = [...printed];
  const missing: Resource[] = [];
  for (const resource of requirements) {
    let index = available.indexOf(resource);
    if (index < 0) index = available.indexOf("wild");
    if (index < 0) missing.push(resource);
    else available.splice(index, 1);
  }
  const selectedActualIds = selected.map(paymentGroup);
  const retained =
    !retainOneOfIds.length ||
    retainOneOfIds.some((id) => !selectedActualIds.includes(id));
  const retainedAlternative =
    !retainAlternatives.length ||
    retainAlternatives.some((group) =>
      group.every((id) => !selectedActualIds.includes(id)),
    );
  const sourceRequirementMet =
    !sourceRequirement ||
    sourceRequirement.ids.filter((id) => ids.includes(id)).length >=
      sourceRequirement.minimum;
  return {
    selected,
    printed,
    overpayOnly,
    exclusive,
    sourceRequirementMet,
    retainedAlternative,
    total: printed.length,
    missing,
    retained,
    ready:
      printed.length >= cost &&
      !missing.length &&
      retained &&
      retainedAlternative &&
      sourceRequirementMet,
  };
}

/** Distinct resource multisets allocated to the actual cost. Generated excess
 * is overpayment (RRG 1.8, p13), not a resource paid for that cost. Wilds used
 * for a typed requirement become that type; other wilds use the player's type.
 * Cards that count each paid type can allocate generic wilds independently. */
export function paidResourceAllocations(
  printed: Resource[],
  cost: number,
  requirements: Resource[] = [],
  wildAs: Resource = "energy",
  independentWilds = false,
): Resource[][] {
  const types: Resource[] = ["energy", "mental", "physical", "wild"];
  if (cost < requirements.length || printed.length < cost || cost < 0)
    return [];
  let remaining = new Map<string, number[]>();
  const initial = types.map((type) => printed.filter((r) => r === type).length);
  remaining.set(initial.join(":"), initial);
  for (const required of requirements) {
    const next = new Map<string, number[]>();
    for (const counts of remaining.values()) {
      for (const type of new Set<Resource>([required, "wild"])) {
        const index = types.indexOf(type);
        if (!counts[index]) continue;
        const rest = [...counts];
        rest[index]--;
        next.set(rest.join(":"), rest);
      }
    }
    remaining = next;
  }
  const order = (paid: Resource[]) =>
    [...paid].sort((a, b) => types.indexOf(a) - types.indexOf(b));
  const result = new Map<string, Resource[]>();
  for (const counts of remaining.values()) {
    let subsets = new Map<string, Resource[]>([
      [order(requirements).join(":"), order(requirements)],
    ]);
    const generic = types.flatMap((type, index) =>
      Array<Resource>(counts[index]).fill(
        type === "wild" && !independentWilds ? wildAs : type,
      ),
    );
    for (const resource of generic) {
      const next = new Map(subsets);
      for (const paid of subsets.values()) {
        if (paid.length >= cost) continue;
        const choices: Resource[] =
          resource === "wild" && independentWilds
            ? ["energy", "mental", "physical"]
            : [resource];
        for (const chosen of choices) {
          const allocated = order([...paid, chosen]);
          next.set(allocated.join(":"), allocated);
        }
      }
      subsets = next;
    }
    for (const paid of subsets.values())
      if (paid.length === cost) result.set(paid.join(":"), paid);
  }
  return [...result.values()].sort((a, b) => {
    const pure = (paid: Resource[]) =>
      paid.length > 0 && paid.every((r) => r === paid[0]);
    return (
      Number(pure(b)) - Number(pure(a)) ||
      a.join(":").localeCompare(b.join(":"))
    );
  });
}

/** Keep generated wild provenance alongside the resources actually allocated
 * to the cost. Generating an extra wild does not mean that wild paid the cost. */
export function generatedResourceAllocations(
  printed: Resource[],
  cost: number,
  requirements: Resource[] = [],
  wildAs: Resource = "energy",
  explicitAssignment?: Resource[],
): { paid: Resource[]; generated: Resource[]; spent: Resource[] }[] {
  const types: Resource[] = ["energy", "mental", "physical", "wild"];
  const initial = types.map((type) => printed.filter((r) => r === type).length);
  type Pair = { generated: Resource; paid: Resource };
  let assignments: { counts: number[]; pairs: Pair[] }[] = [
    { counts: initial, pairs: [] },
  ];
  if (explicitAssignment) {
    if (
      explicitAssignment.length !== printed.length ||
      printed.some((r, i) => r !== "wild" && explicitAssignment[i] !== r) ||
      explicitAssignment.some((r) => !types.includes(r))
    )
      return [];
    if (
      types.some(
        (r) =>
          explicitAssignment.filter((v) => v === r).length <
          requirements.filter((v) => v === r).length,
      )
    )
      return [];
    assignments = [
      {
        counts: [0, 0, 0, 0],
        pairs: printed.map((generated, i) => ({
          generated,
          paid: explicitAssignment[i],
        })),
      },
    ];
  }

  // Requirements constrain the WHOLE SPEND, including excess generation. Keep
  // each wildcard's compulsory type before choosing which resources pay cost.
  for (const required of explicitAssignment ? [] : requirements) {
    const next: typeof assignments = [];
    for (const assignment of assignments) {
      for (const generated of new Set<Resource>([required, "wild"])) {
        const index = types.indexOf(generated);
        if (!assignment.counts[index]) continue;
        const counts = [...assignment.counts];
        counts[index]--;
        next.push({
          counts,
          pairs: [...assignment.pairs, { generated, paid: required }],
        });
      }
    }
    assignments = next;
  }
  const results = new Map<
    string,
    { paid: Resource[]; generated: Resource[]; spent: Resource[] }
  >();
  const order = (resources: Resource[]) =>
    [...resources].sort((a, b) => types.indexOf(a) - types.indexOf(b));
  for (const assignment of assignments) {
    const pairs = [
      ...assignment.pairs,
      ...types.flatMap((type, index) =>
        Array.from({ length: assignment.counts[index] }, () => ({
          generated: type,
          paid: type === "wild" ? wildAs : type,
        })),
      ),
    ];
    const groups = new Map<string, { pair: Pair; count: number }>();
    for (const pair of pairs) {
      const key = `${pair.generated}:${pair.paid}`;
      const group = groups.get(key);
      if (group) group.count++;
      else groups.set(key, { pair, count: 1 });
    }
    const options = [...groups.values()];
    function visit(
      index: number,
      remaining: number,
      paid: Resource[],
      generated: Resource[],
    ) {
      if (index === options.length) {
        if (remaining) return;
        const allocation = {
          paid: order(paid),
          generated: order(generated),
          spent: order(pairs.map((pair) => pair.paid)),
        };
        results.set(
          `${allocation.paid.join(":")}|${allocation.generated.join(":")}`,
          allocation,
        );
        return;
      }
      const group = options[index];
      for (let count = 0; count <= Math.min(remaining, group.count); count++)
        visit(
          index + 1,
          remaining - count,
          [...paid, ...Array<Resource>(count).fill(group.pair.paid)],
          [...generated, ...Array<Resource>(count).fill(group.pair.generated)],
        );
    }
    if (cost >= 0 && printed.length >= cost) visit(0, cost, [], []);
  }
  return [...results.values()];
}
