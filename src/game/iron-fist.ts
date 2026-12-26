/** Iron Fist and his pack. All searches, boosts and tucks move physical
 * cards. Chi stays on Danny's identity, independently of the current form. */
import { card } from "./card-definitions.js";
import { identityTextBlank, isTextBlank } from "./card-text.js";
import { deadpoolTriggeredBlocked } from "./deadpool.js";
import { allInPlay, playerOrder, seatView } from "./team.js";
import type { JessicaJonesPorts } from "./jessica-jones.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";
import type { PaymentSource } from "./payment.js";

export const IRON_FIST = "iron_fist";
const BREATH = "64002",
  PUNCH = "64003",
  FURY = "64004",
  WAY = "64005";
const LEI = "64006",
  BOOK = "64007",
  CHANNEL = "64008",
  EMBODY = "64009",
  FLOW = "64010",
  KEEP = "64011",
  REDIRECT = "64012";
export const BYSTANDER = "64013",
  LIN_LIE = "64014",
  MASTERY = "64018";
const DEMORALIZE = "64016",
  BLEED = "64019",
  TONFA = "64020",
  COLLEEN = "64021",
  LUKE = "64022",
  REVERSE = "64023",
  DOJO = "64025";
export const LACK = "64026",
  DAVOS = "64027",
  DAUGHTER = "64028",
  SERPENT = "64029";
const CUTS = "64030",
  CALM = "64031",
  SENSEI = "64032";
export const DEFENDERS = "64033";
export const ENCOUNTER_CODES = [LACK, DAVOS, DAUGHTER, SERPENT];
export const IRON_FIST_ALL_SCRIPT_CODES = [
  "64001a",
  "64001b",
  BREATH,
  PUNCH,
  FURY,
  WAY,
  LEI,
  BOOK,
  CHANNEL,
  EMBODY,
  FLOW,
  KEEP,
  REDIRECT,
  BYSTANDER,
  LIN_LIE,
  "64015",
  DEMORALIZE,
  "64017",
  MASTERY,
  BLEED,
  TONFA,
  COLLEEN,
  LUKE,
  REVERSE,
  "64024",
  DOJO,
  ...ENCOUNTER_CODES,
  CUTS,
  CALM,
  SENSEI,
  DEFENDERS,
];
type Ports = Pick<
  JessicaJonesPorts,
  | "queue"
  | "choose"
  | "revealHidden"
  | "shuffleDeck"
  | "hasTrait"
  | "log"
  | "discardPiece"
  | "shuffleIntoEncounter"
  | "shuffleEncounter"
  | "mill"
  | "putIntoPlay"
  | "heroName"
  | "identityMaxHP"
  | "enemyTargets"
>;

const E = (type: string, fields: Record<string, unknown> = {}): Effect => ({
  ...fields,
  type,
});
const X = (type: string, fields: Record<string, unknown> = {}) =>
  E("if:" + type, fields);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const optional = (
  title: string,
  text: string,
  effects: Effect[],
  sourceId?: string,
) => E("optional", { title, text, effects, sourceId });
const own = (s: GameState, code: string) =>
  s.player.inPlay.find((p) => p.code === code && !isTextBlank(s, p));
const chi = (s: GameState) => s.player.ironFistChi || 0;
const iron = (s: GameState) => s.heroId === IRON_FIST;
const hero = (s: GameState) => s.player.form === "hero";
const phase = (s: GameState) => s.round + ":" + s.phase;
const has = (p: Piece, trait: string) =>
  card(p).traits?.split(/\.\s*/).includes(trait);
const technique = (p: Piece) => has(p, "Technique");
const attacks = (s: GameState) =>
  s.player.discard.filter(
    (q) => card(q).type_code === "event" && has(q, "Attack"),
  );
function spend(s: GameState, n: number) {
  if (!iron(s) || chi(s) < n) throw Error("Iron Fist has insufficient chi.");
  s.player.ironFistChi = chi(s) - n;
}
const hit = (amount: number, target?: string, initiated = true) =>
  E("damage", {
    amount,
    target,
    attack: true,
    source: "hero",
    attackInitiated: initiated,
  });
const targetEnemy = (title: string, action: Effect) =>
  E("target", { title, group: "enemy", action });
const thwart = (title: string, amount: number) =>
  E("target", {
    title,
    group: "scheme",
    action: E("thwart", { amount, action: true }),
  });

export function ironFistHandSize(s: GameState) {
  return Number(hero(s) && !!own(s, BYSTANDER));
}
export function ironFistDefense(s: GameState, h: Card) {
  const luke = own(s, LUKE);
  return Number(
    !!luke &&
      hero(s) &&
      !!h.traits?.split(/\.\s*/).some((t) => !!t && has(luke, t)),
  );
}
export function retaliate(s: GameState) {
  return (
    (hero(s) ? own(s, EMBODY)?.counters || 0 : 0) +
    ((s.attack?.targetPlayerId === s.activePlayerId &&
      s.attack.tonfaRetaliate) ||
      0)
  );
}
/** Both packs use the same Discount / Prerequisite rules, based on the
 * identity's current form and live traits, including granted traits. */
export function costModifier(
  s: GameState,
  c: Card,
  hasTrait: Ports["hasTrait"],
) {
  switch (c.code) {
    case BLEED:
    case CUTS:
      return hasTrait(s, "hero", "Martial Artist") ||
        hasTrait(s, "hero", "Soldier")
        ? -1
        : 0;
    case "63019":
    case "63021":
    case REVERSE:
    case SENSEI:
      return hasTrait(s, "hero", "Martial Artist")
        ? c.code === SENSEI
          ? -2
          : -1
        : 0;
    default:
      return 0;
  }
}
export function restriction(s: GameState, p: Piece, ports: Ports) {
  switch (p.code) {
    case "63013":
      return hero(s) ? undefined : "Requires hero form.";
    case "63020":
      return ports.hasTrait(s, "hero", "Martial Artist")
        ? undefined
        : "Requires the Martial Artist trait.";
    case DOJO:
      return ports.hasTrait(s, "hero", "Martial Artist") ||
        ports.hasTrait(s, "hero", "Defender")
        ? undefined
        : "Requires the Defender or Martial Artist trait.";
    case CALM:
      return injured(s, ports).some((t) =>
        ports.hasTrait(s, t.id, "Martial Artist"),
      )
        ? undefined
        : "No injured Martial Artist.";
    case BREATH:
      return !s.player.deck.length ? "No cards in your deck." : undefined;
  }
}

export function resourcesForDefenders(
  s: GameState,
  p: Piece,
  identity: Card,
): Resource[] | undefined {
  if (p.code !== DEFENDERS) return;
  const count =
    Number(identity.traits?.split(/\.\s*/).includes("Defender") ?? false) +
    s.player.inPlay.filter(
      (q) => card(q).type_code === "ally" && has(q, "Defender"),
    ).length;
  return Array(Math.min(4, count)).fill("physical");
}
export function resourceSources(s: GameState): PaymentSource[] {
  if (!iron(s) || !hero(s) || chi(s) < 2 || deadpoolTriggeredBlocked(s))
    return [];
  const p = own(s, REDIRECT);
  if (!p) return [];
  // Each use of the same resource ability costs a fresh pair of counters.
  return Array.from({ length: Math.floor(chi(s) / 2) }, (_, i) => ({
    id: "iron-chi:" + p.id + ":" + i,
    name: card(p).name,
    code: p.code,
    kind: "ability",
    resources: ["wild", "wild"],
    description: "Remove 2 chi counters for 2 wild resources",
  }));
}
export function spendResource(s: GameState, id: string) {
  if (!id.startsWith("iron-chi:")) return false;
  const p = own(s, REDIRECT);
  if (!p || !hero(s) || !id.startsWith("iron-chi:" + p.id + ":"))
    throw Error("Redirect Chi is unavailable.");
  spend(s, 2);
  return true;
}

export function played(s: GameState, p: Piece): Effect[] {
  if (
    !(iron(s) && hero(s)) &&
    ![BLEED, CUTS].includes(p.code) &&
    !own(s, BLEED) &&
    !own(s, CUTS)
  )
    return [];
  return [X("played", { actorId: s.activePlayerId })];
}
export function playerPhaseEnded(s: GameState): Effect[] {
  return playerOrder(s).flatMap((seat) => {
    const v = seatView(s, seat);
    return iron(v) && hero(v) && chi(v) > 4 && !identityTextBlank(v)
      ? [X("end", { actorId: seat.id })]
      : [];
  });
}
export function roundEnded(s: GameState): Effect[] {
  return playerOrder(s).flatMap((seat) => {
    const v = seatView(s, seat);
    const keep = iron(v) && !hero(v) && !identityTextBlank(v);
    return v.player.inPlay
      .filter(
        (q) =>
          ([BLEED, CUTS].includes(q.code) ||
            (!keep &&
              [CHANNEL, EMBODY, FLOW, KEEP, REDIRECT].includes(q.code))) &&
          !isTextBlank(v, q),
      )
      .map((q) => E("discardPiece", { id: q.id, actorId: seat.id }));
  });
}
export function abilityOptions(s: GameState, id: string): Option[] {
  if (deadpoolTriggeredBlocked(s)) return [];
  const mine = s.player.inPlay.find((q) => q.id === id);
  const identity = id === "identity" || id === "hero";
  const result: Option[] = [];
  if (
    !hero(s) &&
    identity &&
    iron(s) &&
    !identityTextBlank(s) &&
    s.flags.ironMeditation !== phase(s) &&
    (s.player.deck.length || s.player.discard.some(technique))
  )
    result.push(
      O(
        "meditation",
        "Meditation · find a Technique and put it into play",
        [X("meditate")],
        "64001b",
      ),
    );
  if (!hero(s) && (identity || mine?.code === DOJO) && attacks(s).length) {
    for (const dojo of allInPlay(s).filter(
      (q) =>
        q.code === DOJO &&
        !q.exhausted &&
        !isTextBlank(s, q) &&
        (q.id === id ||
          (identity && !s.player.inPlay.some((p) => p.id === q.id))),
    )) {
      result.push(
        O(
          "thunder-dojo:" + dojo.id,
          "Thunder Dojo · shuffle up to 2 Attack events into your deck",
          [E("exhaust", { id: dojo.id }), X("dojo", { left: 2 })],
          dojo.code,
        ),
      );
    }
  }
  if (!iron(s) || !mine || isTextBlank(s, mine)) return result;
  const ability = (key: string, label: string, ...effects: Effect[]) =>
    result.push(O(key, card(mine).name + " · " + label, effects, mine.code));
  if (mine.code === LEI && !mine.exhausted && chi(s) > 0)
    ability(
      "lei-kung",
      "spend 1 chi to draw a card",
      E("exhaust", { id }),
      X("spend", { n: 1 }),
      E("draw", { amount: 1 }),
    );
  if (!hero(s)) return result;
  if (
    mine.code === BOOK &&
    !mine.exhausted &&
    s.player.discard.length &&
    technique(s.player.discard.at(-1)!)
  )
    ability(
      "book",
      "put your top discarded Technique into play",
      E("exhaust", { id }),
      X("book"),
    );
  if (mine.code === EMBODY && chi(s))
    ability("embody", "move 1 chi here for retaliate", X("embody", { id }));
  if (mine.code === FLOW && chi(s))
    ability(
      "flow",
      "spend 1 chi to remove 1 threat",
      X("spend", { n: 1 }),
      thwart(card(mine).name, 1),
    );
  if (mine.code === KEEP && chi(s) >= 2 && s.player.exhausted)
    ability(
      "ready",
      "spend 2 chi to ready Iron Fist",
      X("spend", { n: 2 }),
      E("ready", { target: "hero" }),
    );
  return result;
}

export function event(p: Piece): Effect[] | null {
  const title = card(p).name;
  switch (p.code) {
    case BREATH:
      return [X("breathe")];
    case PUNCH:
      return [targetEnemy(title, X("punch", { attack: true, source: "hero" }))];
    case FURY:
    case REVERSE:
      return Array.from({ length: p.code === FURY ? 3 : 2 }, () =>
        targetEnemy(title, hit(1)),
      );
    case WAY:
      return [thwart(title, 2), X("way")];
    case DEMORALIZE:
      return [targetEnemy(title, X("demoralize"))];
    case CALM:
      return [X("calm")];
    default:
      return null;
  }
}

function injured(s: GameState, ports: Ports) {
  const wounded = playerOrder(s)
    .filter(
      (seat) => seatView(s, seat).player.hp < ports.identityMaxHP(s, seat.id),
    )
    .map((seat) => ({
      id: "hero:" + seat.id,
      label: ports.heroName(s, seat.id),
    }));
  const pieces = [
    ...s.minions,
    ...allInPlay(s).filter((p) => card(p).type_code === "ally"),
  ];
  if (s.villain.hp < s.villain.maxHp)
    wounded.push({ id: s.villain.id, label: card(s.villain).name });
  return wounded.concat(
    pieces
      .filter((q) => q.damage > 0)
      .map((q) => ({ id: q.id, label: card(q).name })),
  );
}

/** An interrupt belongs to one damage instruction. Retain the pending
 * packet in the option, so a saved decision cannot spend chi twice. */
export function channelWindow(s: GameState, e: Effect): Option[] {
  if (
    !iron(s) ||
    !hero(s) ||
    !chi(s) ||
    !e.attack ||
    e.chiChecked ||
    (e.source && e.source !== "hero") ||
    deadpoolTriggeredBlocked(s) ||
    (s.player.stunned && !e.attackInitiated)
  )
    return [];
  const p = own(s, CHANNEL);
  if (!p) return [];
  const bonus = e.basic ? 2 : 1,
    next = { ...e, chiChecked: true };
  return [
    O(
      "channel",
      "Spend 1 chi for +" + bonus + " damage",
      [X("spend", { n: 1 }), { ...next, amount: e.amount + bonus }],
      p.code,
    ),
    O("pass", "Keep chi", [next]),
  ];
}
export function tonfaWindow(s: GameState): Option[] {
  const a = s.attack;
  if (
    !a ||
    a.tonfaPass ||
    !hero(s) ||
    deadpoolTriggeredBlocked(s) ||
    (a.targetPlayerId && a.targetPlayerId !== s.activePlayerId) ||
    (a.defender && a.defender !== "hero" && a.defender !== "none") ||
    (a.originalTarget && a.originalTarget !== "hero" && a.defender !== "hero")
  )
    return [];
  const p = s.player.inPlay.find(
    (q) => q.code === TONFA && !q.exhausted && !isTextBlank(s, q),
  );
  if (!p) return [];
  return [
    ...(a.basicDefense
      ? [
          O(
            "def",
            "Exhaust Tonfa for +1 DEF",
            [X("tonfa", { id: p.id, stat: "def" }), E("damageWindow")],
            p.code,
          ),
        ]
      : []),
    O(
      "retaliate",
      "Exhaust Tonfa for retaliate 1",
      [X("tonfa", { id: p.id, stat: "retaliate" }), E("damageWindow")],
      p.code,
    ),
    O("pass", "Do not use Tonfa", [
      X("tonfa", { stat: "pass" }),
      E("damageWindow"),
    ]),
  ];
}
export function exactDefense(
  s: GameState,
  a: NonNullable<GameState["attack"]>,
): Effect[] {
  if (
    !a.basicDefense ||
    a.defender !== "hero" ||
    a.base !== a.defense ||
    !a.completionRecorded
  )
    return [];
  const actorId = a.targetPlayerId || s.activePlayerId,
    v = seatView(s, actorId);
  const p = own(v, MASTERY);
  return p && hero(v) && !deadpoolTriggeredBlocked(v)
    ? [
        {
          ...optional(
            card(p).name,
            "Deal " + a.defense + " damage to the attacker?",
            [
              E("damage", {
                target: a.attacker,
                amount: a.defense,
                source: p.id,
              }),
            ],
            p.id,
          ),
          actorId,
        },
      ]
    : [];
}
export function redirectTarget(s: GameState, original?: string) {
  if (
    original &&
    original !== "hero" &&
    original !== "hero:" + s.activePlayerId
  )
    return;
  return own(s, BYSTANDER)?.id;
}

const attackedKey = (target: string) => "iron-hero:" + target;
const artistKey = (target: string) => "iron-artist:" + target;
export function attacked(
  s: GameState,
  source: string,
  target: string,
  hasTrait: Ports["hasTrait"],
) {
  // A teammate's attack counts even when Colleen or Lin Lie enters play
  // later in the phase. Keep the receipt on the attacking seat until cleanup.
  const cares = (p: Piece) => p.code === COLLEEN || p.code === LIN_LIE;
  if (
    !s.players.some((seat) => {
      const player = seatView(s, seat).player;
      return (
        player.inPlay.some(cares) ||
        player.hand.some(cares) ||
        player.deck.some(cares) ||
        player.discard.some(cares)
      );
    })
  )
    return;
  if (source === "hero" && hero(s)) s.flags[attackedKey(target)] = phase(s);
  if (hasTrait(s, source, "Martial Artist")) {
    const who = source === "hero" ? "hero:" + s.activePlayerId : source;
    const key = artistKey(target);
    const previous = String(s.flags[key] || "");
    if (!previous.startsWith(phase(s) + "|"))
      s.flags[key] = phase(s) + "|" + who;
    else if (previous !== phase(s) + "|" + who)
      s.flags[key] = phase(s) + "|many";
  }
}
function alreadyHit(s: GameState, target: string) {
  return playerOrder(s).some(
    (q) => seatView(s, q).flags[attackedKey(target)] === phase(s),
  );
}
export function allyAfter(
  s: GameState,
  p: Piece,
  target: string,
  attack: boolean,
  defeatKey: string,
): Effect[] {
  if (
    !attack ||
    p.code !== LIN_LIE ||
    isTextBlank(s, p) ||
    !alreadyHit(s, target)
  )
    return [];
  return [X("lin-lie", { id: p.id, target, defeatKey })];
}
export function markExact(
  s: GameState,
  source: string,
  target: string,
  hasTrait: Ports["hasTrait"],
) {
  if (source === "hero" || !own(s, SENSEI)) return;
  const ally = s.player.inPlay.find(
    (p) => p.id === source && card(p).type_code === "ally",
  );
  if (ally && hasTrait(s, source, "Martial Artist"))
    s.flags["iron-exact:" + source] = target;
}
export function consequential(s: GameState, p: Piece, e: Effect) {
  const key = "iron-exact:" + p.id;
  const exact = s.flags[key] === e.wideawakeTargetId && !!e.wideawakeTargetId;
  delete s.flags[key];
  if (exact || s.flags["iron-lin:" + e.defeatKey]) {
    delete s.flags["iron-lin:" + e.defeatKey];
    return 2;
  }
  if (!e.attack || p.code !== COLLEEN || isTextBlank(s, p)) return 0;
  return Number(
    playerOrder(s).some((seat) => {
      const tag = String(
        seatView(s, seat).flags[artistKey(e.wideawakeTargetId)] || "",
      );
      return tag.startsWith(phase(s) + "|") && tag !== phase(s) + "|" + p.id;
    }),
  );
}

export function encounter(s: GameState, p: Piece): Effect[] | null {
  if (!ENCOUNTER_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  if (p.code === LACK) return [X("lack", { id: p.id })];
  if (p.code === DAVOS) return [X("davos", { id: p.id })];
  return [];
}
export function boost(s: GameState, p: Piece): Effect[] | null {
  if (p.code !== DAUGHTER) return null;
  return !isTextBlank(s, p) ? [X("boost", { id: p.id })] : [];
}
export function davosAbsorbs(s: GameState, m: Piece, ports: Ports) {
  if (m.code !== DAVOS || !m.silkTucked?.length || isTextBlank(s, m))
    return false;
  const daughter = m.silkTucked.shift()!;
  ports.shuffleIntoEncounter(s, daughter);
  ports.log(
    s,
    "Davos shuffles a tucked Crane Daughter into the encounter deck instead of taking damage.",
  );
  return true;
}
export function davosAttack(s: GameState, p: Piece): Effect[] {
  if (
    p.code !== DAVOS ||
    !s.sideSchemes.some((q) => q.code === SERPENT && !isTextBlank(s, q))
  )
    return [];
  return [X("serpent", { id: p.id })];
}
export function defeated(p: Piece, blank: boolean): Effect[] {
  return p.code === DAUGHTER && !blank ? [X("daughter", { id: p.id })] : [];
}

function remove(zone: Piece[], id: string) {
  const i = zone.findIndex((q) => q.id === id);
  if (i >= 0) return zone.splice(i, 1)[0];
}

export function resolve(s: GameState, e: Effect, ports: Ports): boolean {
  if (!e.type.startsWith("if:")) return false;
  const add = (...effects: Effect[]) => ports.queue(s, ...effects);
  const choose = (title: string, text: string, options: Option[]) => {
    if (options.length === 1) add(...options[0].effects);
    else if (options.length) ports.choose(s, title, text, options);
  };
  const a = s.player,
    seat = s.activePlayerId;
  switch (e.type.slice(3)) {
    case "played": {
      if (deadpoolTriggeredBlocked(s)) break;
      const noTime = own(s, BLEED),
        cuts = own(s, CUTS);
      const responses: Effect[] = [];
      if (iron(s) && hero(s) && !identityTextBlank(s)) {
        const lack = own(s, LACK);
        responses.push(
          optional(
            "Martial Arts Master",
            lack
              ? "Place 1 chi on Lack of Chi?"
              : "Gain 1 chi? You have " + chi(s) + ".",
            [X("gain")],
          ),
        );
      }
      if (noTime && a.hp < ports.identityMaxHP(s, seat))
        responses.push(
          optional(
            card(noTime).name,
            "Heal 1 damage?",
            [E("heal", { target: "hero", amount: 1 })],
            noTime.id,
          ),
        );
      if (cuts && ports.enemyTargets(s).length)
        responses.push(
          optional(
            card(cuts).name,
            "Deal 1 damage to an enemy?",
            [targetEnemy(card(cuts).name, hit(1, undefined, false))],
            cuts.id,
          ),
        );
      add(...responses);
      break;
    }
    case "gain": {
      const lack = own(s, LACK);
      if (lack) {
        lack.counters++;
        if (lack.counters >= 4) ports.discardPiece(s, lack.id);
      } else if (iron(s)) {
        a.ironFistChi = chi(s) + 1;
        ports.log(s, "Iron Fist gains 1 chi (" + chi(s) + ").", "good");
      }
      break;
    }
    case "end": {
      const n = Math.max(0, chi(s) - 4);
      if (n) {
        spend(s, n);
        add(E("heal", { target: "hero", amount: n }));
      }
      break;
    }
    case "spend":
      spend(s, e.n);
      break;
    case "embody": {
      const p = own(s, EMBODY);
      if (p && p.id === e.id) {
        spend(s, 1);
        p.counters++;
      }
      break;
    }
    case "meditate": {
      s.flags.ironMeditation = phase(s);
      ports.revealHidden(s);
      const options = [...a.deck, ...a.discard]
        .filter(technique)
        .map((q) => O(q.id, card(q).name, [X("put", { id: q.id })], q.code));
      if (options.length)
        choose("Meditation", "Put a Technique into play.", options);
      else ports.shuffleDeck(s, seat);
      break;
    }
    case "put": {
      const p = remove(a.deck, e.id) || remove(a.discard, e.id);
      ports.shuffleDeck(s, seat);
      if (p && technique(p)) ports.putIntoPlay(s, p);
      break;
    }
    case "book": {
      const p = a.discard.at(-1);
      if (p && technique(p)) ports.putIntoPlay(s, a.discard.pop()!);
      break;
    }
    case "breathe": {
      const top = a.deck.findIndex((q) => card(q).set_code === IRON_FIST);
      const cards = ports.mill(s, seat, top < 0 ? a.deck.length : top + 1);
      if (top < 0 || !cards.length) break;
      const id = cards.at(-1)!.id;
      const p = remove(a.discard, id) || remove(a.deck, id);
      if (p) a.hand.push(p);
      break;
    }
    case "punch": {
      choose(
        "Dragon Punch",
        "Spend up to 5 chi on additional damage.",
        Array.from({ length: Math.min(5, chi(s)) + 1 }, (_, n) =>
          O(
            String(n),
            n +
              " chi · " +
              (2 + 2 * n) +
              " damage" +
              (n >= 3 ? " and stun" : ""),
            [
              ...(n ? [X("spend", { n })] : []),
              hit(2 + n * 2, e.target),
              ...(n >= 3
                ? [E("status", { target: e.target, status: "stunned" })]
                : []),
            ],
          ),
        ),
      );
      break;
    }
    case "way": {
      if (chi(s) >= 2)
        add(
          optional(card(WAY).name, "Spend 2 chi to remove another 2 threat?", [
            X("spend", { n: 2 }),
            thwart(card(WAY).name, 2),
          ]),
        );
      break;
    }
    case "demoralize":
      add(
        E("enemyAttack", { id: e.target }),
        E("status", { target: e.target, status: "confused" }),
      );
      break;
    case "dojo": {
      const events = attacks(s);
      if (e.left && events.length)
        choose(
          "Thunder Dojo",
          "Choose up to " + e.left + " more Attack events.",
          [
            ...events.map((q) =>
              O(
                q.id,
                card(q).name,
                [X("dojo-put", { id: q.id, left: e.left - 1 })],
                q.code,
              ),
            ),
            O("done", "Finish", [X("shuffle")]),
          ],
        );
      else ports.shuffleDeck(s, seat);
      break;
    }
    case "dojo-put": {
      const p = remove(a.discard, e.id);
      if (p) a.deck.push(p);
      add(X("dojo", { left: e.left }));
      break;
    }
    case "shuffle":
      ports.shuffleDeck(s, seat);
      break;
    case "calm": {
      const dmg = injured(s, ports);
      if (e.first && dmg.some((t) => t.id === e.first)) break;
      choose(
        card(CALM).name,
        e.first ? "Heal another character." : "Heal a Martial Artist.",
        dmg
          .filter((t) =>
            e.first
              ? t.id !== e.first
              : ports.hasTrait(s, t.id, "Martial Artist"),
          )
          .map((t) =>
            O(t.id, t.label, [
              E("heal", { target: t.id, amount: 1 }),
              ...(!e.first ? [X("calm", { first: t.id })] : []),
            ]),
          ),
      );
      break;
    }
    case "tonfa": {
      const attack = s.attack;
      if (!attack) break;
      if (e.stat === "pass") {
        attack.tonfaPass = true;
        break;
      }
      const p = a.inPlay.find(
        (q) => q.id === e.id && q.code === TONFA && !q.exhausted,
      );
      if (!p) break;
      p.exhausted = true;
      if (e.stat === "def")
        attack.defenseBonus = (attack.defenseBonus || 0) + 1;
      else attack.tonfaRetaliate = (attack.tonfaRetaliate || 0) + 1;
      break;
    }
    case "lin-lie": {
      const p = own(s, LIN_LIE);
      if (p && p.id === e.id) {
        const defeated = !!s.flags[e.defeatKey];
        add(
          optional(
            card(p).name,
            defeated
              ? "Reduce consequential damage by 2?"
              : "Stun the attacked enemy?",
            defeated
              ? [E("flag", { key: "iron-lin:" + e.defeatKey, value: true })]
              : [E("status", { target: e.target, status: "stunned" })],
            p.id,
          ),
        );
      }
      break;
    }
    case "lack": {
      const lack = a.inPlay.find((q) => q.id === e.id);
      if (lack && iron(s)) {
        lack.counters += chi(s);
        a.ironFistChi = 0;
      }
      break;
    }
    case "davos": {
      const davos = s.minions.find((q) => q.id === e.id);
      if (!davos) break;
      const under = (davos.silkTucked ||= []);
      ports.revealHidden(s);
      for (const zone of [s.encounter.deck, s.encounter.discard, s.minions]) {
        for (const q of zone.filter((m) => m.code === DAUGHTER)) {
          if (under.length >= 3) break;
          if (zone === s.minions) ports.discardPiece(s, q.id);
          const piece = remove(
            zone === s.minions ? s.encounter.discard : zone,
            q.id,
          );
          if (piece) under.push(piece);
        }
      }
      ports.shuffleEncounter(s);
      break;
    }
    case "serpent": {
      const davos = s.minions.find((q) => q.id === e.id);
      if (!davos) break;
      const options = s.minions
        .filter((q) => q.code === DAUGHTER)
        .map((q) =>
          O(
            q.id,
            "Defeat Crane Daughter",
            [X("pay-serpent", { id: e.id, daughter: q.id })],
            q.code,
          ),
        );
      if (davos.silkTucked?.length)
        options.unshift(
          O(
            "tucked",
            "Discard a tucked Crane Daughter",
            [X("pay-serpent", { id: e.id })],
            DAUGHTER,
          ),
        );
      choose(
        card(SERPENT).name,
        "Choose a Crane Daughter to give Davos +3 ATK.",
        options,
      );
      break;
    }
    case "pay-serpent": {
      const davos = s.minions.find((q) => q.id === e.id);
      if (!davos || !s.attack || s.attack.attacker !== e.id) break;
      if (e.daughter)
        add(E("finishDefeat", { id: e.daughter, source: e.id, attack: false }));
      else {
        const daughter = davos.silkTucked?.shift();
        if (!daughter) break;
        s.encounter.discard.push(daughter);
      }
      s.attack.modifier = (s.attack.modifier || 0) + 3;
      break;
    }
    case "daughter": {
      const q = s.encounter.discard.find((q) => q.id === e.id);
      if (q) ports.shuffleIntoEncounter(s, q);
      break;
    }
    case "boost": {
      const activation = s.scheming || s.attack;
      if (activation)
        (activation.afterActivation ||= []).push(
          X("tuck", { id: e.id, actorId: seat }),
        );
      break;
    }
    case "tuck": {
      const davos = s.minions.find((q) => q.code === DAVOS);
      if (davos) {
        const daughter = remove(s.encounter.discard, e.id);
        if (daughter) (davos.silkTucked ||= []).push(daughter);
      }
      break;
    }
    default:
      throw Error("Unknown Iron Fist effect " + e.type);
  }
  return true;
}
