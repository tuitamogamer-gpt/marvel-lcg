/** Elektra's pack. All cards in the Ninja deck and all facedown boosts
 * are physical pieces. Their IDs survive choices, saves and zone changes. */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { playerOrder, seatView, controller } from "./team.js";
import type { JessicaJonesPorts } from "./jessica-jones.js";
import type { GameState, Effect, Option, Piece } from "./types.js";

export const HERO = "elektra";
export const ELEKTRA_SCRIPT_CODES = [
  "63001a",
  "63001b",
  ...Array.from({ length: 38 }, (_, i) => String(63002 + i)).filter(
    (code) => !["63024", "63025", "63026"].includes(code),
  ),
];
const NINJA = ["63002", "63003", "63004"];
const LINKED = ["63035", "63036", "63037"];
export const OBLIGATION = "63028";
export const ENCOUNTER_CODES = [
  ...NINJA,
  ...LINKED,
  OBLIGATION,
  "63029",
  "63030",
  "63031",
  "63032",
  "63033",
];
const E = (type: string, data: Record<string, unknown> = {}): Effect => ({
  ...data,
  type,
});
const X = (type: string, data: Record<string, unknown> = {}) =>
  E("elk:" + type, data);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const optional = (p: Piece, text: string, effects: Effect[], actorId: string) =>
  E("optional", {
    title: card(p).name,
    sourceId: p.id,
    text,
    effects,
    actorId,
  });

export function afterExactDefeat(
  s: GameState,
  _target: string,
  source: string,
  playerId: string,
  byAttack: boolean,
): Effect[] {
  if (!s.players.some((seat) => seat.id === playerId && !seat.eliminated))
    return [];
  const view = seatView(s, playerId);
  const stone = view.player.inPlay.find(
    (p) => p.code === "63022" && p.id === source,
  );
  if (stone && stone.damage && !isTextBlank(view, stone))
    return [
      optional(
        stone,
        "Heal 2 damage from Stone?",
        [E("heal", { target: stone.id, amount: 2 })],
        playerId,
      ),
    ];
  if (
    !byAttack ||
    (source !== "hero" && source !== "hero:" + playerId) ||
    view.player.form !== "hero"
  )
    return [];
  return view.player.inPlay
    .filter((p) => p.code === "63020" && !isTextBlank(view, p))
    .map((p) =>
      optional(
        p,
        "Discard Flow of Battle to draw 3 cards?",
        [E("discardPiece", { id: p.id }), E("draw", { amount: 3 })],
        playerId,
      ),
    );
}

export interface ElektraState {
  ninja: Piece[];
  boosts: Piece[];
  linked: Piece[];
}
export interface ElektraPorts extends JessicaJonesPorts {
  shuffle(s: GameState, cards: Piece[]): Piece[];
  drawEncounter(s: GameState): Piece | undefined;
  resolveBoost(s: GameState, p: Piece): void;
  finishBoost(s: GameState, id: string): void;
}
function state(s: GameState): ElektraState {
  return (s.elektra ??= { ninja: [], boosts: [], linked: [] });
}
export function initialize(
  s: GameState,
  makePiece: (s: GameState, code: string) => Piece,
  shuffle: ElektraPorts["shuffle"],
) {
  if (s.heroId === HERO)
    state(s).ninja = shuffle(
      s,
      NINJA.flatMap((code) =>
        Array.from({ length: card(code).quantity }, () => makePiece(s, code)),
      ),
    );
  if (
    s.player.deck.some((p) => p.code === "63034") &&
    !s.elektra?.linked.length
  )
    state(s).linked = LINKED.map((code) => makePiece(s, code));
}

const elektraSeat = (s: GameState) =>
  playerOrder(s).find((seat) => seat.heroId === HERO);
const inPlay = (s: GameState, code: string) =>
  s.player.inPlay.filter((p) => p.code === code && !isTextBlank(s, p));
const isHand = (p: Piece) => card(p).traits?.includes("Hand.");
const saiKey = (s: GameState) => "elektraSai:" + s.phase + ":" + s.round;
const ringsKey = (s: GameState, id: string) =>
  "elektraRing:" + id + ":" + s.round;
const attack = (amount: number, target?: string) =>
  E("damage", {
    amount,
    attack: true,
    source: "hero",
    ...(target ? { target } : {}),
  });
const targetEnemy = (title: string, action: Effect) =>
  E("target", { group: "enemy", title, action });
const discard = (id: string) => E("discardPiece", { id });

export function saiReduction(s: GameState, c: ReturnType<typeof card>) {
  return c.type_code === "event" &&
    /\b(?:Acrobatic|Attack)\./.test(c.traits || "")
    ? Number(s.flags[saiKey(s)] || 0)
    : 0;
}
export function entered(p: Piece) {
  if (p.code === "63015") p.counters = 10;
  if (p.code === "63021") p.counters = 3;
}
export function cardPlayed(s: GameState, c: ReturnType<typeof card>) {
  if (saiReduction(s, c)) delete s.flags[saiKey(s)];
}
export function playRestriction(s: GameState, p: Piece) {
  if (p.code === "63020" && s.player.inPlay.some((q) => q.code === p.code))
    return "Max 1 Flow of Battle per player.";
  if (p.code === "63023" && !s.encounter.deck.length)
    return "There are no cards to search.";
  return undefined;
}
export function formChanged(s: GameState): Effect[] {
  if (s.heroId !== HERO) return [];
  const effects: Effect[] = inPlay(s, "63013").map((p) => discard(p.id));
  if (
    s.player.form === "hero" &&
    s.elektra?.ninja.length &&
    !identityTextBlank(s)
  )
    effects.push(
      E("optional", {
        title: "Ninja Training",
        text: "Shuffle the top Ninja card into the encounter deck?",
        effects: [X("seed")],
      }),
    );
  for (const p of inPlay(s, "63011")) {
    effects.push(
      optional(
        p,
        s.player.form === "hero"
          ? "Shuffle the top Ninja card into the encounter deck?"
          : "Give Elektra a facedown boost card?",
        [X(s.player.form === "hero" ? "seed" : "give")],
        s.activePlayerId,
      ),
    );
  }
  return effects;
}
export function phaseEnded(s: GameState): Effect[] {
  const seat = elektraSeat(s);
  if (!seat) return [];
  const view = seatView(s, seat);
  return view.player.form === "hero" && inPlay(view, OBLIGATION).length
    ? [X("conditioned", { actorId: seat.id })]
    : [];
}

export function enemyModifier(s: GameState, p: Piece) {
  if (!isHand(p)) return 0;
  return (
    s.sideSchemes.filter((q) => q.code === "63030" && !isTextBlank(s, q))
      .length +
    Number(
      p.code === "63032" &&
        !isTextBlank(s, p) &&
        s.minions.some((m) => m.id !== p.id && isHand(m)),
    )
  );
}
export function minionDefeated(s: GameState, p: Piece) {
  if (!["63029", "63032", "63033"].includes(p.code)) return [];
  return [X("return", { id: p.id })];
}
export function schemeDefeated(s: GameState, p: Piece) {
  return p.code === "63034" && !s.victoryDisplay?.some((q) => q.code === p.code)
    ? [X("double")]
    : [];
}
export function encounter(s: GameState, p: Piece): Effect[] | null {
  if (!ENCOUNTER_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  if (NINJA.includes(p.code)) return [X("store", { id: p.id })];
  switch (p.code) {
    case "63031":
      return [X("katana", { id: p.id })];
    case "63035":
      return [
        E("damage", { target: s.villain.id, amount: 4, source: p.id }),
        E("surge"),
      ];
    case "63036":
      return [X("heal"), E("surge")];
    case "63037":
      return [
        E("thwart", { target: "main", amount: 3, source: p.id }),
        E("surge"),
      ];
    default:
      return [];
  }
}
/** Native enemy boosts and villainous player cards share these trigger texts. */
export function boost(s: GameState, p: Piece): Effect[] | null {
  if (NINJA.includes(p.code)) return [X("store", { id: p.id })];
  switch (p.code) {
    case "63029":
      return [X("aka", { id: p.id })];
    case "63035": {
      const enemy = (s.scheming || s.attack)?.attacker;
      return enemy
        ? [E("damage", { target: enemy, amount: 2, source: p.id })]
        : [];
    }
    case "63036":
    case "63037":
      return [
        targetEnemy(
          card(p).name,
          E("status", { status: p.code === "63036" ? "stunned" : "confused" }),
        ),
      ];
    default:
      return null;
  }
}
export function abilities(s: GameState, id: string): Option[] {
  const p =
    s.player.inPlay.find((q) => q.id === id) ||
    s.attachments.find((q) => q.id === id);
  if (!p || !p.code.startsWith("63") || isTextBlank(s, p)) return [];
  const hero = s.player.form === "hero";
  const ping = targetEnemy(
    card(p).name,
    E("damage", { amount: 1, source: p.code === "63015" ? p.id : "hero" }),
  );
  switch (p.code) {
    case "63012":
      return hero && !p.exhausted
        ? [
            O(
              "sai",
              "Exhaust Sai · deal 1 damage and reduce the next Acrobatic or Attack event by 1",
              [E("exhaust", { id }), ping, X("discount")],
              p.code,
            ),
          ]
        : [];
    case "63015":
      return p.counters > 0 && Number(s.flags[ringsKey(s, p.id)] || 0) < 2
        ? [
            O(
              "ring",
              "Spend a ring counter · deal 1 damage",
              [X("ring", { id }), ping],
              p.code,
            ),
          ]
        : [];
    case "63021":
      return hero && p.counters > 0
        ? [
            O(
              "shuriken",
              "Spend a shuriken counter · deal 1 damage",
              [E("useCounter", { id }), ping],
              p.code,
            ),
          ]
        : [];
    case OBLIGATION:
      return !hero && !s.player.exhausted
        ? [
            O(
              "conditioned",
              "Exhaust your identity to discard Conditioned by the Hand",
              [E("exhaust", { id: "hero" }), discard(id)],
              p.code,
            ),
          ]
        : [];
    case "63031":
      return hero
        ? [
            O(
              "remove",
              "Spend 2 resources to discard Hand Katana",
              [X("remove", { id })],
              p.code,
            ),
          ]
        : [];
    default:
      return [];
  }
}
export function event(
  s: GameState,
  p: Piece,
  ports: JessicaJonesPorts,
): Effect[] | null {
  const name = card(p).name;
  switch (p.code) {
    case "63006":
      return [E("ready", { target: "hero" }), X("give")];
    case "63007":
      return [
        targetEnemy(
          name,
          X("amount", { max: 5, kind: "attack", attack: true }),
        ),
      ];
    case "63008":
      return [
        E("target", {
          group: "scheme",
          title: name,
          action: X("amount", { max: 4, kind: "thwart", action: true }),
        }),
        X("seed"),
      ];
    case "63009":
      return [
        targetEnemy(name, attack(3)),
        ...inPlay(s, "63012").map(() => X("seed")),
      ];
    case "63017":
      return [
        X("split", {
          remaining: ports.hasTrait(s, "hero", "Martial Artist") ? 3 : 2,
          allocation: {},
        }),
      ];
    case "63018":
      return [X("chain", { hits: [] })];
    case "63019":
      return [targetEnemy(name, X("strike", { attack: true }))];
    case "63023":
      return [X("search")];
    default:
      return null;
  }
}

/** A power resumes only after the villainous character has turned up each
 * actual card, resolved or cancelled its star, and applied its boost icons. */
export function power(
  s: GameState,
  packet: Effect,
  ally?: Piece,
): Effect[] | null {
  if (packet.elkHandled) return null;
  const resume = { ...packet, elkHandled: true };
  if (ally) {
    if (isTextBlank(s, ally)) return null;
    if (ally.code === "63038") return [X("moon", { resume })];
    if (ally.code !== "63016") return null;
  } else if (s.heroId !== HERO || identityTextBlank(s)) return null;
  return [X("villainous", { resume, hero: !ally })];
}
export function afterAlly(s: GameState, p: Piece): Effect[] {
  if (p.code !== "63005" || !s.encounter.discard.length || isTextBlank(s, p))
    return [];
  return [
    optional(
      p,
      "Put an encounter discard on the encounter deck?",
      [X("discardTop")],
      controller(s, p.id)?.id || s.activePlayerId,
    ),
  ];
}
export function allyDefense(s: GameState, p?: Piece): Effect[] {
  if (!p || p.code !== "63039" || isTextBlank(s, p)) return [];
  return [X("knight")];
}
export function defeatOptions(s: GameState): Option[] {
  const altar = inPlay(s, "63010")[0];
  if (!altar || s.flags.elkDeclined) return [];
  return [
    O(
      "revive",
      "Remove the altar from the game · set your dial to 9 and reveal your obligation",
      [X("revive", { id: altar.id })],
      altar.code,
    ),
    O("defeat", "Allow defeat", [X("decline")]),
  ];
}
export function stealth(
  s: GameState,
  packet: Effect,
  incoming: boolean,
): Effect[] | null {
  if (
    packet.elkStealth ||
    (!incoming &&
      ((packet.source && packet.source !== "hero") || s.player.stunned))
  )
    return null;
  const p = inPlay(s, "63014")[0];
  return p
    ? [
        X("stealth", {
          id: p.id,
          incoming,
          resume: { ...packet, elkStealth: true },
        }),
      ]
    : null;
}
const take = (zone: Piece[], id: string) => {
  const index = zone.findIndex((p) => p.id === id);
  if (index >= 0) return zone.splice(index, 1)[0];
};
const snapshot = (s: GameState, target: string) => {
  const enemy = [s.villain, ...s.minions].find((p) => p.id === target);
  return {
    target,
    code: enemy?.code,
    stage: enemy === s.villain ? s.villain.stage : undefined,
  };
};
const defeated = (s: GameState, e: Effect) => {
  const now = snapshot(s, e.target);
  return !!e.code && (now.code !== e.code || now.stage !== e.stage);
};
function resolvePower(s: GameState, e: Effect, ports: ElektraPorts) {
  const queue = (...effects: Effect[]) => ports.queue(s, ...effects);
  if (e.type === "elk:villainous") {
    const boost = ports.drawEncounter(s);
    const given = e.hero && s.elektra ? s.elektra.boosts.splice(0) : [];
    if (boost) given.push(boost);
    s.resolving.push(...given);
    queue(
      X("face", {
        ids: given.map((p) => p.id),
        resume: e.resume,
        hero: e.hero,
      }),
    );
    return;
  }
  const [id, ...ids] = e.ids as string[];
  const p = s.resolving.find((q) => q.id === id);
  if (!p) {
    queue(...(ids.length ? [{ ...e, ids }] : [e.resume]));
    return;
  }
  const c = card(p);
  if (
    e.type === "elk:face" &&
    e.hero &&
    c.boost_star &&
    !identityTextBlank(s)
  ) {
    ports.choose(
      s,
      "Killer Instinct",
      c.name + " · cancel this boost ability to gain a boost icon?",
      [
        O(
          "resolve",
          "Resolve the boost ability",
          [{ ...e, type: "elk:resolveBoost" }],
          p.code,
        ),
        O(
          "cancel",
          "Cancel it and gain +1",
          [{ ...e, type: "elk:resolveBoost", cancel: true }],
          p.code,
        ),
      ],
    );
    return;
  }
  const ninja = NINJA.includes(p.code) && e.hero && !e.cancel;
  const added =
    (c.boost || 0) +
    Number(!!e.cancel) +
    (ninja && p.code === "63003" ? 3 : 0) +
    (!e.cancel && p.code === "63035" && !s.attack && !s.scheming ? 2 : 0);
  ports.log(
    s,
    (e.hero ? "Elektra" : "Black Cat") + " · " + c.name + " (+" + added + ")",
  );
  const resume = { ...e.resume, amount: e.resume.amount + added };
  queue(X("finishBoost", { id }), X("face", { ids, resume, hero: e.hero }));
  if (ninja) {
    const deck = state(s).ninja;
    deck.push(take(s.resolving, p.id)!);
    ports.shuffle(s, deck);
    ports.revealHidden(s);
    if (p.code === "63002") queue(E("draw", { amount: 2 }));
    if (p.code === "63004")
      queue(E("status", { target: "hero", status: "tough" }));
  } else if (c.boost_star && !e.cancel) ports.resolveBoost(s, p);
}
export function resolve(s: GameState, e: Effect, ports: ElektraPorts): boolean {
  if (!e.type.startsWith("elk:")) return false;
  const queue = (...effects: Effect[]) => ports.queue(s, ...effects);
  const choose = (title: string, text: string, options: Option[]) => {
    if (options.length === 1) queue(...options[0].effects);
    else if (options.length) ports.choose(s, title, text, options);
  };
  const player = s.activePlayerId;
  switch (e.type) {
    case "elk:villainous":
    case "elk:face":
    case "elk:resolveBoost":
      resolvePower(s, e, ports);
      break;
    case "elk:finishBoost":
      ports.finishBoost(s, e.id);
      break;
    case "elk:seed": {
      const p = s.elektra?.ninja.shift();
      if (p) {
        ports.revealHidden(s);
        s.encounter.deck.push(p);
        ports.shuffleEncounter(s);
        ports.log(
          s,
          "Elektra shuffles a Ninja card into the encounter deck. " +
            s.elektra!.ninja.length +
            " left.",
        );
      }
      break;
    }
    case "elk:give": {
      const p = ports.drawEncounter(s);
      if (p) state(s).boosts.push(p);
      break;
    }
    case "elk:store":
    case "elk:aka": {
      const owner = elektraSeat(s);
      if (!owner) break;
      const p = take(s.resolving, e.id);
      if (!p) break;
      delete p.dealtTo;
      if (e.type === "elk:aka") {
        p.dealtTo = owner.id;
        s.encounter.dealt.push(p);
      } else state(s).boosts.push(p);
      break;
    }
    case "elk:revive": {
      delete s.flags.elkPending;
      s.player.hp = Math.min(9, ports.identityMaxHP(s, player));
      ports.removeFromGame(s, e.id);
      for (const zone of [
        s.encounter.deck,
        s.encounter.discard,
        s.encounter.dealt,
        s.removed,
        s.player.setAside || [],
      ]) {
        const obligation = zone.find((p) => p.code === OBLIGATION);
        if (obligation) {
          take(zone, obligation.id);
          if (zone === s.encounter.deck) ports.shuffleEncounter(s);
          delete obligation.dealtTo;
          ports.reveal(s, obligation, player);
          break;
        }
      }
      break;
    }
    case "elk:decline":
      delete s.flags.elkPending;
      s.flags.elkDeclined = true;
      break;
    case "elk:stealth": {
      const p = take(s.player.inPlay, e.id);
      if (!p) {
        queue(e.resume);
        break;
      }
      s.player.deck.unshift(p);
      const key = e.incoming ? "modifier" : "amount";
      choose(
        "Stealth Mastery",
        "Return it to the top of your deck and adjust this attack.",
        [3, -3].map((delta) =>
          O(
            String(delta),
            (delta > 0 ? "Increase" : "Reduce") + " damage by 3",
            [{ ...e.resume, [key]: Number(e.resume[key] || 0) + delta }],
            p.code,
          ),
        ),
      );
      break;
    }
    case "elk:discount":
      s.flags[saiKey(s)] = Number(s.flags[saiKey(s)] || 0) + 1;
      break;
    case "elk:ring": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (p && p.counters > 0) {
        p.counters--;
        s.flags[ringsKey(s, p.id)] =
          Number(s.flags[ringsKey(s, p.id)] || 0) + 1;
      }
      break;
    }
    case "elk:conditioned": {
      const options = playerOrder(s).flatMap((seat) => {
        const picks: Option[] = [];
        if (seat.id !== player)
          picks.push(
            O(seat.id, ports.heroName(s, seat.id), [
              E("damage", {
                target: "hero:" + seat.id,
                amount: 3,
                source: OBLIGATION,
              }),
            ]),
          );
        for (const p of seatView(s, seat).player.inPlay.filter(
          (p) => card(p).type_code === "ally",
        ))
          picks.push(
            O(
              p.id,
              card(p).name,
              [E("damage", { target: p.id, amount: 3, source: OBLIGATION })],
              p.code,
            ),
          );
        return picks;
      });
      choose(
        "Conditioned by the Hand",
        "Deal 3 damage to another identity or ally.",
        options,
      );
      break;
    }
    case "elk:katana": {
      const minions = s.minions.filter(isHand);
      const high = Math.max(0, ...minions.map((p) => card(p).health || 0));
      const eligible = minions.length
        ? minions.filter((p) => card(p).health === high)
        : [s.villain];
      choose(
        "Hand Katana",
        "Choose a character to attach to.",
        eligible.map((p) =>
          O(
            p.id,
            card(p).name,
            [X("attach", { id: e.id, target: p.id })],
            p.code,
          ),
        ),
      );
      break;
    }
    case "elk:attach": {
      const p = s.resolving.find((q) => q.id === e.id);
      if (p) ports.attach(s, p, e.target);
      break;
    }
    case "elk:remove":
      ports.pay(s, 2, [], [discard(e.id)], "Discard Hand Katana", true);
      break;
    case "elk:return": {
      const p = take(s.encounter.discard, e.id);
      if (p) ports.shuffleIntoEncounter(s, p);
      break;
    }
    case "elk:heal": {
      const choices = playerOrder(s).filter(
        (seat) => seatView(s, seat).player.hp < ports.identityMaxHP(s, seat.id),
      );
      choose(
        "Misdirect",
        "Heal 4 damage from an identity.",
        choices.map((seat) =>
          O(seat.id, ports.heroName(s, seat.id), [
            E("heal", { target: "hero", amount: 4, actorId: seat.id }),
          ]),
        ),
      );
      break;
    }
    case "elk:double": {
      const cards = s.elektra?.linked.splice(0) || [];
      if (cards.length) {
        const top = s.encounter.deck.splice(0, 10);
        delete s.encounter.knownTop;
        ports.revealHidden(s);
        s.encounter.deck.unshift(...ports.shuffle(s, top.concat(cards)));
      }
      break;
    }

    case "elk:amount": {
      const hit = e.kind === "attack";
      choose(
        hit ? "Killer Blow" : "Move Unseen",
        hit
          ? "Choose how much damage to deal."
          : "Choose how much threat to remove.",
        Array.from({ length: e.max }, (_, i) => {
          const amount = e.max - i;
          return O(
            String(amount),
            String(amount) + (hit ? " damage" : " threat"),
            hit
              ? [
                  attack(amount, e.target),
                  X("killer", { ...snapshot(s, e.target) }),
                ]
              : [
                  E("thwart", {
                    amount,
                    target: e.target,
                    action: true,
                    source: "hero",
                  }),
                ],
          );
        }),
      );
      break;
    }
    case "elk:killer":
      if (defeated(s, e)) queue(X("seed"));
      break;
    case "elk:split": {
      const legal = ports.enemyTargets(s);
      const allocation = e.allocation as Record<string, number>;
      if (e.remaining > 0 && legal.length > 1) {
        choose(
          "Combo Move",
          "Assign 1 damage · " + e.remaining + " remaining.",
          legal.map((q) =>
            O(q.id, q.label + " · " + (allocation[q.id] || 0) + " assigned", [
              X("split", {
                remaining: e.remaining - 1,
                allocation: {
                  ...allocation,
                  [q.id]: (allocation[q.id] || 0) + 1,
                },
              }),
            ]),
          ),
        );
      } else {
        if (legal.length === 1 && e.remaining)
          allocation[legal[0].id] = e.remaining;
        queue(
          ...Object.entries(allocation).map(([target, n]) => attack(n, target)),
        );
      }
      break;
    }
    case "elk:chain": {
      if (e.hits.length && !defeated(s, e)) break;
      const n = e.hits.length === 2 ? 3 : 2;
      const picks = ports.enemyTargets(s).filter((q) => !e.hits.includes(q.id));
      choose(
        "Chain Reaction",
        "Deal " + n + " damage to an enemy.",
        picks.map((q) =>
          O(q.id, q.label, [
            attack(n, q.id),
            ...(e.hits.length < 2
              ? [X("chain", { ...snapshot(s, q.id), hits: [...e.hits, q.id] })]
              : []),
          ]),
        ),
      );
      break;
    }
    case "elk:strike":
      queue(attack(2, e.target), X("status", snapshot(s, e.target)));
      break;
    case "elk:status": {
      if (defeated(s, e)) break;
      choose(
        "Nerve Strike",
        "Stun or confuse the enemy.",
        (["stunned", "confused"] as const)
          .filter((status) => ports.canStatus(s, e.target, status))
          .map((status) =>
            O(status, status === "stunned" ? "Stun" : "Confuse", [
              E("status", { status, target: e.target }),
            ]),
          ),
      );
      break;
    }
    case "elk:search":
    case "elk:discardTop": {
      const search = e.type === "elk:search";
      if (search) ports.revealHidden(s);
      const cards = search ? s.encounter.deck.slice(0, 8) : s.encounter.discard;
      choose(
        search ? "Hunting Shadows" : "Daredevil",
        "Place one card on top of the encounter deck.",
        cards.map((p) =>
          O(p.id, card(p).name, [X("top", { id: p.id, search })], p.code),
        ),
      );
      break;
    }
    case "elk:top": {
      const p = take(e.search ? s.encounter.deck : s.encounter.discard, e.id);
      if (!p) break;
      if (e.search) ports.shuffleEncounter(s);
      s.encounter.deck.unshift(p);
      s.encounter.knownTop = { id: p.id, playerId: player };
      break;
    }
    case "elk:moon":
      choose(
        "Moondragon",
        "Boost this basic power and take equal extra consequential damage?",
        [0, 1, 2, 3].map((n) =>
          O(
            String(n),
            n ? "+" + n + " power and +" + n + " damage" : "Continue",
            [{ ...e.resume, amount: e.resume.amount + n, elkMoon: n }],
          ),
        ),
      );
      break;
    case "elk:knight": {
      const choices = [1, 2, 3]
        .filter((n) => ports.canPay(s, n, []))
        .map((n) =>
          O(String(n), "Spend " + n, [X("payKnight", { amount: n })]),
        );
      if (choices.length)
        choose("Moon Knight", "Choose how many resources to spend.", [
          ...choices,
          O("pass", "Continue", []),
        ]);
      break;
    }
    case "elk:payKnight":
      ports.pay(
        s,
        e.amount,
        [],
        [X("paidKnight", { n: e.amount })],
        "Moon Knight",
        true,
      );
      break;
    case "elk:paidKnight": {
      const a = s.attack;
      if (!a) break;
      const paid = (e.paidForCard ?? e.paid ?? []).slice(0, e.n) as string[];
      if (paid.includes("energy")) a.prevented += 2;
      if (paid.includes("mental")) {
        const p = a.pendingBoosts?.shift();
        if (p) s.encounter.discard.push(p);
      }
      if (paid.includes("physical"))
        queue(
          E("damage", { target: a.attacker, amount: 2, source: a.defender }),
        );
      break;
    }
  }
  return true;
}
