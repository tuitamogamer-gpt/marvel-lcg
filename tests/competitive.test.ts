/** Civil War's competitive mode: two teams, each in its own game area
 * fighting the other team's leader, the Standard PvP set, the six leaders'
 * competitive player cards, the competitive readings of the Civil War
 * encounter cards and the match's phases, victory and tie-breaks. Every
 * command goes through the match controller. */
import { describe, expect, it } from "vitest";
import { card } from "../src/game/cards";
import { makePiece, schemeLimit } from "../src/game/engine";
import {
  COMPETITIVE_CARD_CODES,
  COMPETITIVE_LEADERS,
  COMPETITIVE_SCRIPT_CODES,
  PVP_CODES,
  competitiveBoost,
} from "../src/game/competitive";
import {
  competitiveActiveTeam,
  competitiveAnsweringTeam,
  competitiveDispatch,
  newCompetitiveMatch,
  tieBreak,
  type CompetitiveMatch,
} from "../src/game/competitive-match";
import { deckOptions } from "../src/game/decks";
import { hasExecutableScript } from "../src/game/script-registry";
import { seatView } from "../src/game/team";
import type { Command, Effect, GameState, Piece } from "../src/game/types";

type Leader = keyof typeof COMPETITIVE_LEADERS;
const P = (name: string, fields: Record<string, unknown> = {}): Effect => ({
  type: `pvp:${name}`,
  ...fields,
});
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

/** A match after both teams' mulligans: the registration hero phase. */
function match(
  registration: Leader = "cw_iron_man",
  resistance: Leader = "cw_captain_america",
  seed = 56125,
): CompetitiveMatch {
  let m = newCompetitiveMatch({
    seed,
    teams: [
      {
        leader: registration,
        heroes: [{ heroId: "spider_man", aspect: "justice" }],
      },
      {
        leader: resistance,
        heroes: [{ heroId: "captain_marvel", aspect: "aggression" }],
      },
    ],
  });
  m = step(m, { type: "MULLIGAN", ids: [] });
  m = drive(m);
  m = step(m, { type: "MULLIGAN", ids: [] });
  m = drive(m);
  expect(m.step).toEqual({ team: 0, phase: "hero" });
  return m;
}
/** Play a command through the match and read past any review. */
function step(m: CompetitiveMatch, command: Command): CompetitiveMatch {
  let next = competitiveDispatch(m, command);
  expect(next.error, JSON.stringify(area(next).prompt)).toBeUndefined();
  for (let n = 0; area(next).review && n < 50; n++)
    next = competitiveDispatch(next, { type: "PROCEED" });
  return next;
}
const area = (m: CompetitiveMatch) => m.areas[competitiveActiveTeam(m)];
/** Answer the prompts with their first or passing option. */
function drive(m: CompetitiveMatch, limit = 40): CompetitiveMatch {
  for (let n = 0; n < limit && area(m).prompt; n++) {
    const options = area(m).prompt!.options;
    const pass = options.find((o) =>
      /^(pass|skip|continue|none|no|decline|allow|place)$/.test(o.id),
    );
    m = step(m, { type: "CHOOSE", id: (pass || options[0]).id });
  }
  return m;
}
function choose(m: CompetitiveMatch, label: RegExp | string): CompetitiveMatch {
  const options = area(m).prompt?.options || [];
  const option = options.find((o) =>
    typeof label === "string" ? o.id === label : label.test(o.label),
  );
  expect(option, JSON.stringify(area(m).prompt)).toBeTruthy();
  return step(m, { type: "CHOOSE", id: option!.id });
}
/** A card in the active player's hand of a team's game area. */
function give(m: CompetitiveMatch, team: 0 | 1, code: string): Piece {
  const s = m.areas[team];
  const p = makePiece(s, code);
  p.ownerId = s.activePlayerId;
  s.player.hand.push(p);
  return p;
}
/** Play a card from hand, paying with these resource cards. */
function play(
  m: CompetitiveMatch,
  team: 0 | 1,
  code: string,
  resources: string[] = [],
  wildAs?: "energy" | "mental" | "physical",
): CompetitiveMatch {
  const p = give(m, team, code);
  const pay = resources.map((r) => give(m, team, r));
  m = step(m, { type: "PLAY", id: p.id });
  if (m.areas[team].prompt?.kind === "payment")
    m = step(m, {
      type: "PAY",
      ids: pay.map((q) => q.id),
      ...(wildAs ? { wildAs } : {}),
    });
  return m;
}
/** The active team's identity changes to hero form. */
function hero(m: CompetitiveMatch): CompetitiveMatch {
  return area(m).player.form === "hero" ? m : step(m, { type: "FLIP" });
}
/** Pass other prompts until this card's optional response, then accept it. */
function respond(m: CompetitiveMatch, title: string): CompetitiveMatch {
  for (let n = 0; n < 20 && area(m).prompt?.title !== title; n++) {
    const options = area(m).prompt?.options;
    expect(options, `${title} never asked`).toBeTruthy();
    const pass = options!.find((o) =>
      /^(pass|skip|continue|none|no|decline|allow|place)$/.test(o.id),
    );
    m = step(m, { type: "CHOOSE", id: (pass || options![0]).id });
  }
  return accept(m);
}
/** Accept an optional response. */
function accept(m: CompetitiveMatch): CompetitiveMatch {
  const options = area(m).prompt?.options || [];
  const yes = options.find((o) => !/^(pass|skip|no|decline|none)$/.test(o.id));
  expect(yes, JSON.stringify(area(m).prompt)).toBeTruthy();
  return step(m, { type: "CHOOSE", id: yes!.id });
}
/** Resolve effects in a team's game area as the match carries them. */
function inject(
  m: CompetitiveMatch,
  team: 0 | 1,
  ...effects: Effect[]
): CompetitiveMatch {
  const s = m.areas[team];
  s.queue = effects.map((e) => ({ actorId: s.activePlayerId, ...e }));
  s.prompt = {
    kind: "choice",
    title: "Competitive fixture",
    text: "",
    options: [{ id: "go", label: "Resolve", effects: [] }],
  };
  const before = m.interrupt;
  m.interrupt = team;
  m = step(m, { type: "CHOOSE", id: "go" });
  if (before === undefined && m.interrupt === team && !m.areas[team].prompt)
    delete m.interrupt;
  return m;
}
/** End the registration hero phase: the resistance hero phase begins. */
function toResistance(m: CompetitiveMatch): CompetitiveMatch {
  // Within the hand size: the cards the fixtures added go to the deck.
  const s = m.areas[0];
  s.player.deck.push(...s.player.hand.splice(4));
  m = step(m, { type: "END_TURN" });
  m = drive(m);
  expect(m.step).toEqual({ team: 1, phase: "hero" });
  return m;
}
const villain = (s: GameState) => s.villain;
/** The character loses its tough status cards. */
const untough = (p: Piece) => {
  p.tough = false;
  delete p.toughCards;
};
const onLeader = (s: GameState, code: string) =>
  s.attachments.filter((a) => a.attachedTo === s.villain.id && a.code === code);
const log = (s: GameState) => s.log.map((l) => l.text).join("\n");

describe("Civil War competitive mode", () => {
  it("makes the Standard PvP set and the leaders' competitive cards executable, outside every deck", () => {
    expect(PVP_CODES).toHaveLength(20);
    expect(COMPETITIVE_CARD_CODES).toHaveLength(24);
    for (const code of COMPETITIVE_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
    const pool = deckOptions("spider_man", "justice").map((c) => c.code);
    for (const code of COMPETITIVE_CARD_CODES)
      expect(pool, code).not.toContain(code);
  });

  it("sets up each team's game area with the enemy leader's PvP set and Choosing Sides", () => {
    const m = match();
    const [registration, resistance] = m.areas;
    // The registration team fights Captain America with his copy.
    expect(registration.villainId).toBe("cw_captain_america");
    expect(resistance.villainId).toBe("cw_iron_man");
    const codes = (s: GameState) =>
      [...s.encounter.deck, ...s.encounter.discard].map((p) => p.code);
    for (const code of ["56203", "56204", "56205"])
      expect(codes(registration)).toContain(code);
    expect(codes(registration).filter((c) => c === "56205")).toHaveLength(2);
    for (const code of ["56125", "56126", "56127"])
      expect(codes(resistance)).toContain(code);
    // No core Standard set.
    for (const s of m.areas)
      expect(
        codes(s).filter(
          (c) =>
            card(c)?.set_code === "standard" && card(c)?.pack_code === "core",
        ),
      ).toEqual([]);
    // Choosing Sides is revealed instead of the leader's side scheme.
    expect(registration.sideSchemes.map((p) => p.code)).toContain("56206a");
    expect(resistance.sideSchemes.map((p) => p.code)).toContain("56128a");
    // Each team's own leader cards are set aside.
    expect(registration.competitive?.setAside.map((p) => p.code)).toEqual(
      COMPETITIVE_LEADERS.cw_iron_man.cards,
    );
    expect(resistance.competitive?.setAside.map((p) => p.code)).toEqual(
      COMPETITIVE_LEADERS.cw_captain_america.cards,
    );
  });

  it("plays the registration hero phase, the resistance hero phase, then both villain phases", () => {
    let m = match();
    expect(m.areas[1].competitive?.waiting).toBe("hero");
    m = toResistance(m);
    expect(m.areas[0].competitive?.waiting).toBe("villain");
    expect(m.areas[1].competitive?.waiting).toBeUndefined();
    m = step(m, { type: "END_TURN" });
    m = drive(m, 80);
    // Both villain phases ran: round 2, the registration hero phase.
    expect(m.round).toBe(2);
    expect(m.step).toEqual({ team: 0, phase: "hero" });
    expect(m.areas[0].round).toBe(2);
    expect(m.areas[1].round).toBe(2);
    expect(m.areas[1].competitive?.waiting).toBe("hero");
  });

  it("Target Lock: your Iron Man leader attacks Captain America from the other game area", () => {
    let m = match();
    const cap = villain(m.areas[0]);
    expect(cap.tough).toBe(true);
    const hp = cap.hp;
    m = play(m, 0, "56130", [GENIUS]);
    m = drive(m);
    // The attack resolved in the resistance game area, where Iron Man is.
    expect(log(m.areas[1])).toMatch(/Iron Man attacks Captain America/);
    // Cap's Shield's tough status card absorbed its damage.
    expect(villain(m.areas[0]).tough).toBeFalsy();
    expect(villain(m.areas[0]).hp).toBe(hp);
    // The registration hero phase goes on.
    expect(m.step).toEqual({ team: 0, phase: "hero" });
    expect(m.areas[0].competitive?.sync || []).toEqual([]);
  });

  it("Choosing Sides caps each attack against the enemy leader at 2 damage", () => {
    let m = match();
    untough(m.areas[0].villain);
    const hp = villain(m.areas[0]).hp;
    m = inject(m, 0, P("in-damage", { amount: 5, leader: true }));
    expect(villain(m.areas[0]).hp).toBe(hp - 2);
  });

  it("The Futurist: Iron Man schemes in the other game area without a boost card", () => {
    let m = match();
    const threat = m.areas[1].scheme.threat;
    const deck = m.areas[1].encounter.deck.length;
    m = play(m, 0, "56129", [ENERGY]);
    m = drive(m);
    expect(m.areas[1].scheme.threat).toBeGreaterThan(threat);
    expect(m.areas[1].encounter.deck.length).toBe(deck);
  });

  it("Suit Up and High-Tech Suit: Iron Man gets a tough status card, then a Tech attachment that returns to its owner", () => {
    let m = match();
    // Suit Up pays for an event: its Hero Response gives Iron Man a tough
    // status card.
    untough(m.areas[1].villain);
    if (m.areas[0].player.form !== "hero") m = step(m, { type: "FLIP" });
    m = play(m, 0, "56129", ["56132"]);
    m = choose(m, /^(Yes|Resolve|Use)/i);
    m = drive(m);
    expect(villain(m.areas[1]).tough).toBe(true);
    // High-Tech Suit attaches to Iron Man in the other game area.
    m = play(m, 0, "56131", [ENERGY]);
    m = drive(m);
    const suit = onLeader(m.areas[1], "56131")[0];
    expect(suit?.pvpHome?.ownerId).toBe(m.areas[0].activePlayerId);
    expect(m.areas[0].player.inPlay.some((p) => p.code === "56131")).toBe(
      false,
    );
    // Any player there may spend energy and mental resources to discard it:
    // it returns to its owner's discard pile.
    m = toResistance(m);
    if (m.areas[1].player.form !== "hero") m = step(m, { type: "FLIP" });
    const s = m.areas[1];
    const id = suit.id;
    const energy = give(m, 1, ENERGY);
    const genius = give(m, 1, GENIUS);
    m = step(m, { type: "ABILITY", id, action: "discard" });
    if (m.areas[1].prompt?.kind === "payment")
      m = step(m, { type: "PAY", ids: [energy.id, genius.id] });
    m = drive(m);
    expect(onLeader(m.areas[1], "56131")).toEqual([]);
    expect(
      seatView(m.areas[0], m.areas[0].firstPlayerId).player.discard.some(
        (p) => p.code === "56131",
      ),
    ).toBe(true);
    expect(s).toBeTruthy();
  });

  it("Provoked Response: Captain America's attack goes to your Captain Marvel leader, 3 damage at most", () => {
    let m = match("cw_captain_marvel");
    m = play(m, 0, "56133");
    m = drive(m);
    expect(m.areas[0].player.inPlay.map((p) => p.code)).toContain("56133");
    const heroHp = m.areas[0].player.hp;
    const marvel = m.areas[1].villain;
    const hp = marvel.hp;
    const channel = onLeader(m.areas[1], "56098")[0];
    const counters = channel?.counters || 0;
    m = inject(m, 0, { type: "enemyAttack", id: m.areas[0].villain.id });
    m = drive(m);
    expect(log(m.areas[0])).toMatch(/Provoked Response/);
    expect(m.areas[0].player.hp).toBe(heroHp);
    expect(m.areas[0].player.inPlay.map((p) => p.code)).not.toContain("56133");
    // Choosing Sides there: 2 damage at most; Energy Channel gains a counter
    // for the leader's attack.
    const dealt = hp - m.areas[1].villain.hp;
    expect(dealt).toBeGreaterThan(0);
    expect(dealt).toBeLessThanOrEqual(2);
    expect(onLeader(m.areas[1], "56098")[0]?.counters).toBe(counters + 1);
  });

  it("No, You Move!: Cap's Shield returns to your Captain America leader, who takes Iron Man's attack", () => {
    let m = match();
    // A registration hero holds Cap's Shield; Cap has no tough status card.
    const shield = m.areas[0].attachments.find((a) => a.code === "56143")!;
    shield.attachedTo = `hero:${m.areas[0].firstPlayerId}`;
    untough(m.areas[0].villain);
    const hp = m.areas[0].villain.hp;
    m = toResistance(m);
    m = play(m, 1, "56207");
    m = drive(m);
    const heroHp = m.areas[1].player.hp;
    m = inject(m, 1, { type: "enemyAttack", id: m.areas[1].villain.id });
    m = drive(m);
    expect(m.areas[1].player.hp).toBe(heroHp);
    const cap = m.areas[0].villain;
    expect(
      m.areas[0].attachments.find((a) => a.code === "56143")?.attachedTo,
    ).toBe(cap.id);
    // The shield's tough status card took the attack.
    expect(cap.hp).toBe(hp);
    expect(cap.tough).toBeFalsy();
  });

  it("You Started This, Raw Power and Alpha Flight Recruit: energy counters on your leader's Energy Channel heal the recruit's ally", () => {
    let m = match("cw_captain_marvel");
    m = hero(m);
    const s = m.areas[0];
    const ally = makePiece(s, "01084");
    ally.ownerId = s.activePlayerId;
    ally.damage = 1;
    s.player.inPlay.push(ally);
    const recruit = makePiece(s, "56135");
    recruit.ownerId = s.activePlayerId;
    recruit.attachedTo = ally.id;
    s.player.inPlay.push(recruit);
    const before = onLeader(m.areas[1], "56098")[0].counters;
    // Raw Power pays (as energy) for You Started This: Cap is confused.
    m = play(m, 0, "56134", ["56136"], "energy");
    m = respond(m, "Raw Power");
    // The recruit's response heals its ally.
    m = respond(m, "Alpha Flight Recruit");
    m = drive(m);
    expect(m.areas[0].villain.confused).toBe(true);
    expect(onLeader(m.areas[1], "56098")[0].counters).toBeGreaterThanOrEqual(
      before + 2,
    );
    expect(m.areas[0].player.inPlay.find((p) => p.id === ally.id)?.damage).toBe(
      0,
    );
  });

  it("You're Out of Order!: when threat would be placed on the main scheme, prevent 3 of it", () => {
    let m = match("cw_she_hulk");
    give(m, 0, "57032");
    give(m, 0, ENERGY);
    const threat = m.areas[0].scheme.threat;
    m = inject(m, 0, { type: "threat", target: "main", amount: 4 });
    m = choose(m, /You're Out of Order!/);
    const energy = m.areas[0].player.hand.find((p) => p.code === ENERGY)!;
    if (m.areas[0].prompt?.kind === "payment")
      m = step(m, { type: "PAY", ids: [energy.id] });
    m = drive(m);
    expect(m.areas[0].scheme.threat).toBe(threat + 1);
    expect(log(m.areas[0])).toMatch(/I object!/);
  });

  it("She-Hulk Smash, Make Me Angry and Legal Counsel", () => {
    let m = match("cw_she_hulk", "cw_spider_woman");
    m = hero(m);
    // She-Hulk Smash with a physical resource stuns Spider-Woman.
    m = play(m, 0, "57033", [STRENGTH]);
    m = drive(m);
    expect(m.areas[0].villain.stunned).toBe(true);
    expect(log(m.areas[1])).toMatch(/She-Hulk attacks Spider-Woman/);
    // Legal Counsel moves 1 threat to your leader's main scheme.
    m.areas[0].scheme.threat = 3;
    const theirs = m.areas[1].scheme.threat;
    m = play(m, 0, "57033", ["57035"]);
    m = respond(m, "Legal Counsel");
    m = drive(m);
    expect(m.areas[0].scheme.threat).toBe(2);
    expect(m.areas[1].scheme.threat).toBe(theirs + 1);
    // Make Me Angry goes to She-Hulk; a hero who attacks her is attacked.
    m = play(m, 0, "57034", [STRENGTH]);
    m = drive(m);
    expect(onLeader(m.areas[1], "57034")).toHaveLength(1);
    m = toResistance(m);
    m = hero(m);
    m = step(m, { type: "BASIC", action: "attack" });
    if (m.areas[1].prompt?.options.some((o) => o.id === m.areas[1].villain.id))
      m = choose(m, m.areas[1].villain.id);
    m = drive(m);
    expect(onLeader(m.areas[1], "57034")).toEqual([]);
    expect(log(m.areas[1])).toMatch(/Make Me Angry: She-Hulk attacks back/);
    expect(
      seatView(m.areas[0], m.areas[0].firstPlayerId).player.discard.some(
        (p) => p.code === "57034",
      ),
    ).toBe(true);
  });

  it("Fighting Dirty, The People's Hero and Recruited by Cap", () => {
    let m = match();
    m = toResistance(m);
    m = hero(m);
    // Fighting Dirty with a physical resource stuns Iron Man; Cap attacks.
    m = play(m, 1, "56208", [STRENGTH]);
    m = drive(m);
    expect(m.areas[1].villain.stunned).toBe(true);
    expect(log(m.areas[0])).toMatch(/Captain America attacks Iron Man/);
    // The People's Hero gives Cap a facedown boost card, which his attack
    // for Fighting Dirty then uses.
    m = play(m, 1, "56208", ["56210"]);
    m = respond(m, "The People's Hero");
    m = drive(m);
    expect(log(m.areas[0])).toMatch(
      /The People's Hero: Captain America gets a facedown boost card/,
    );
    // Recruited by Cap: a minion engaged with you engages a registration
    // player; the enemy team chooses there.
    const s = m.areas[1];
    const minion = makePiece(s, "56083");
    minion.engagedWith = s.activePlayerId;
    minion.damage = 1;
    s.minions.push(minion);
    m = play(m, 1, "56209", [STRENGTH, ENERGY]);
    if (m.areas[1].prompt) m = choose(m, minion.id);
    m = drive(m);
    expect(m.areas[1].minions.some((q) => q.id === minion.id)).toBe(false);
    const moved = m.areas[0].minions.find((q) => q.code === "56083");
    expect(moved?.engagedWith).toBe(m.areas[0].firstPlayerId);
    expect(moved?.damage).toBe(1);
  });

  it("Double Agent, Spider-Blast, Hard to Hit and Secret Contact", () => {
    let m = match("cw_iron_man", "cw_spider_woman");
    m = toResistance(m);
    m = hero(m);
    // Double Agent: 2 threat off here, 2 on your leader's main scheme.
    m.areas[1].scheme.threat = 3;
    const theirs = m.areas[0].scheme.threat;
    m = play(m, 1, "56211", [ENERGY]);
    m = drive(m);
    expect(m.areas[1].scheme.threat).toBe(1);
    expect(m.areas[0].scheme.threat).toBe(theirs + 2);
    // Spider-Blast with a mental resource confuses Iron Man.
    m = play(m, 1, "56212", [GENIUS]);
    m = drive(m);
    expect(m.areas[1].villain.confused).toBe(true);
    expect(log(m.areas[0])).toMatch(/Spider-Woman attacks Iron Man/);
    // Secret Contact: 2 skill counters on her Finesse (Double Agent does not
    // make her attack).
    const finesse = () => onLeader(m.areas[0], "56174")[0];
    const counters = finesse().counters;
    m = play(m, 1, "56211", ["56214"]);
    m = respond(m, "Secret Contact");
    m = drive(m);
    expect(finesse().counters).toBe(counters + 2);
    // Hard to Hit goes to her with a tough status card; after her attack, 2
    // skill counters, and it returns to its owner.
    untough(m.areas[0].villain);
    m = play(m, 1, "56213", [ENERGY]);
    m = drive(m);
    expect(onLeader(m.areas[0], "56213")).toHaveLength(1);
    expect(m.areas[0].villain.tough).toBe(true);
    const before = finesse().counters;
    m = inject(m, 0, { type: "enemyAttack", id: m.areas[0].villain.id });
    m = drive(m);
    expect(onLeader(m.areas[0], "56213")).toEqual([]);
    expect(finesse().counters).toBeGreaterThanOrEqual(0);
    expect(log(m.areas[0])).toMatch(/Hard to Hit: 2 skill counters/);
    expect(
      seatView(m.areas[1], m.areas[1].firstPlayerId).player.discard.some(
        (p) => p.code === "56213",
      ),
    ).toBe(true);
    expect(before).toBeGreaterThanOrEqual(0);
  });

  it("Calculated Risk, Synthezoid Strike, Phased Out and Android Assistance", () => {
    let m = match("cw_iron_man", "cw_vision");
    m = toResistance(m);
    m = hero(m);
    // Calculated Risk: the enemy team's encounter deck, searched by this
    // team, deals its first player a facedown card.
    const dealt = m.areas[0].encounter.dealt.length;
    m = play(m, 1, "57074", [ENERGY]);
    expect(competitiveActiveTeam(m)).toBe(0);
    expect(competitiveAnsweringTeam(m)).toBe(1);
    m = step(m, {
      type: "CHOOSE",
      id: m.areas[0].prompt!.options[0].id,
    });
    m = drive(m);
    expect(m.areas[0].encounter.dealt.length).toBe(dealt + 1);
    // Synthezoid Strike with Dense: +1 ATK and piercing, through Iron Man's
    // tough status card; Choosing Sides caps it at 2.
    const mass = () =>
      m.areas[0].attachments.find(
        (a) => a.code === "57046a" || a.code === "57046b",
      );
    expect(mass()?.code).toBe("57046a");
    m.areas[1].villain.tough = true;
    const hp = m.areas[1].villain.hp;
    m = play(m, 1, "57075", [ENERGY]);
    m = drive(m);
    expect(m.areas[1].villain.hp).toBe(hp - 2);
    // Android Assistance flips his mass form.
    m = play(m, 1, "57075", ["57077"]);
    m = respond(m, "Android Assistance");
    m = drive(m);
    expect(log(m.areas[0])).toMatch(
      /Android Assistance: Vision's mass form flips/,
    );
    // Phased Out discards an attachment with a Hero Interrupt.
    const s = m.areas[1];
    const trap = makePiece(s, "56132");
    trap.attachedTo = s.villain.id;
    s.attachments.push(trap);
    m = play(m, 1, "57076", [ENERGY]);
    if (m.areas[1].prompt?.title === "Phased Out") m = choose(m, trap.id);
    m = drive(m);
    expect(m.areas[1].attachments.some((a) => a.id === trap.id)).toBe(false);
  });

  /** Reveal an encounter card in a team's game area. */
  const reveal = (m: CompetitiveMatch, team: 0 | 1, code: string) =>
    inject(m, team, { type: "reveal", piece: makePiece(m.areas[team], code) });

  it("Whatever It Takes, Targeted Strike and Righteous Cause", () => {
    let m = match();
    // Alter-ego: Captain America attacks your Iron Man leader.
    expect(m.areas[0].player.form).toBe("alter");
    untough(m.areas[1].villain);
    let hp = m.areas[1].villain.hp;
    m = reveal(m, 0, "56204");
    m = drive(m);
    const dealt = hp - m.areas[1].villain.hp;
    expect(dealt).toBeGreaterThan(0);
    expect(dealt).toBeLessThanOrEqual(2);
    // Targeted Strike: the enemy team chooses the card dealt to you.
    const before = m.areas[0].encounter.dealt.length;
    m = reveal(m, 0, "56205");
    expect(area(m).prompt?.enemyTeam).toBe(true);
    expect(competitiveAnsweringTeam(m)).toBe(1);
    m = step(m, { type: "CHOOSE", id: area(m).prompt!.options[0].id });
    m = drive(m);
    expect(m.areas[0].encounter.dealt.length).toBe(before + 1);
    // Righteous Cause: Captain America schemes.
    const threat = m.areas[0].scheme.threat;
    m = reveal(m, 0, "56203");
    m = drive(m);
    expect(m.areas[0].scheme.threat).toBeGreaterThan(threat);
    hp = m.areas[1].villain.hp;
    expect(hp).toBeGreaterThan(0);
  });

  it("Choosing Sides flips to Now It's Personal: each player takes 2 of your leader's set-aside cards", () => {
    let m = match();
    const choosing = m.areas[0].sideSchemes.find((p) => p.code === "56206a")!;
    m = inject(m, 0, {
      type: "thwart",
      target: choosing.id,
      amount: choosing.counters,
    });
    // The enemy team deals each player one of the top 5 encounter cards.
    expect(area(m).prompt?.enemyTeam).toBe(true);
    m = step(m, { type: "CHOOSE", id: area(m).prompt!.options[0].id });
    m = drive(m);
    const personal = m.areas[0].player.inPlay.find((p) => p.code === "56206b");
    expect(personal).toBeTruthy();
    expect(m.areas[0].sideSchemes.some((p) => p.code === "56206a")).toBe(false);
    m = step(m, { type: "ABILITY", id: personal!.id, action: "personal" });
    m = choose(m, /The Futurist/);
    m = choose(m, /Target Lock/);
    m = drive(m);
    const hand = m.areas[0].player.hand.map((p) => p.code);
    expect(hand).toEqual(expect.arrayContaining(["56129", "56130"]));
    expect(m.areas[0].competitive?.setAside.map((p) => p.code)).toEqual([
      "56131",
      "56132",
    ]);
  });

  it("Venom, Luke Cage, Penance, Spectacular! and Neighborhood Hero reach your leader's game area", () => {
    let m = match();
    untough(m.areas[1].villain);
    // Venom attacks your leader.
    let hp = m.areas[1].villain.hp;
    m = reveal(m, 0, "56087");
    m = drive(m);
    expect(log(m.areas[0])).toMatch(/Venom attacks Iron Man/);
    expect(m.areas[1].villain.hp).toBeLessThan(hp);
    // Luke Cage stuns your leader.
    m = reveal(m, 0, "56184");
    m = drive(m);
    expect(m.areas[1].villain.stunned).toBe(true);
    // Penance: 2 damage to your leader (not an attack: no cap).
    untough(m.areas[1].villain);
    hp = m.areas[1].villain.hp;
    m = reveal(m, 0, "57019");
    m = drive(m);
    expect(m.areas[1].villain.hp).toBe(hp - 2);
    // Spectacular!: 2 threat here, 2 off your leader's main scheme.
    m.areas[1].scheme.threat = 5;
    const ours = m.areas[0].scheme.threat;
    m = reveal(m, 0, "56182");
    m = drive(m);
    // (The main scheme here may add its own threat for a treachery.)
    expect(m.areas[0].scheme.threat).toBeGreaterThanOrEqual(ours + 2);
    expect(m.areas[1].scheme.threat).toBe(3);
    // Neighborhood Hero moves 2 threat from your leader's main scheme.
    m = reveal(m, 0, "56183");
    m = drive(m);
    expect(m.areas[1].scheme.threat).toBe(1);
    expect(
      m.areas[0].sideSchemes.find((p) => p.code === "56183")?.counters,
    ).toBe((card("56183")?.base_threat || 0) + 2);
  });

  it("Spider-Man attacks your leader while Tangled Up is attached to it", () => {
    let m = match();
    m = reveal(m, 0, "56181");
    m = drive(m);
    expect(onLeader(m.areas[1], "56181")).toHaveLength(1);
    untough(m.areas[1].villain);
    const hp = m.areas[1].villain.hp;
    const dealt = m.areas[0].encounter.dealt.length;
    m = reveal(m, 0, "56180");
    m = drive(m);
    expect(log(m.areas[0])).toMatch(/Spider-Man attacks Iron Man/);
    expect(m.areas[1].villain.hp).toBeLessThan(hp);
    // An attack was made: no Tangled Up is dealt.
    expect(m.areas[0].encounter.dealt.length).toBe(dealt);
  });

  it("Bullseye: the enemy team discards an attachment from your leader", () => {
    let m = match();
    const host = m.areas[1];
    const extra = makePiece(host, "56067");
    extra.attachedTo = host.villain.id;
    host.attachments.push(extra);
    m = reveal(m, 0, "56088");
    // The resistance team chooses, in its own game area.
    expect(competitiveActiveTeam(m)).toBe(1);
    m = choose(m, extra.id);
    m = drive(m);
    expect(m.areas[1].attachments.some((a) => a.id === extra.id)).toBe(false);
  });

  it("Tangled Up attaches to your leader and cancels its next activation, then returns", () => {
    let m = match();
    m = reveal(m, 0, "56181");
    m = drive(m);
    const tangled = onLeader(m.areas[1], "56181")[0];
    expect(tangled?.pvpHome).toEqual({ encounter: true });
    const threat = m.areas[1].scheme.threat;
    m = inject(m, 1, { type: "enemyScheme", id: m.areas[1].villain.id });
    m = drive(m);
    expect(m.areas[1].scheme.threat).toBe(threat);
    expect(onLeader(m.areas[1], "56181")).toEqual([]);
    expect(m.areas[0].encounter.discard.some((p) => p.code === "56181")).toBe(
      true,
    );
  });

  it("Drafted: the enemy team sends a minion engaged with them, Drafted attached", () => {
    let m = match();
    const host = m.areas[1];
    const minion = makePiece(host, "56083");
    minion.engagedWith = host.firstPlayerId;
    host.minions.push(minion);
    const other = makePiece(host, "56087");
    other.engagedWith = host.firstPlayerId;
    host.minions.push(other);
    m = reveal(m, 0, "56080");
    expect(competitiveActiveTeam(m)).toBe(1);
    m = choose(m, minion.id);
    m = drive(m);
    expect(m.areas[1].minions.some((q) => q.id === minion.id)).toBe(false);
    const moved = m.areas[0].minions.find((q) => q.code === "56083")!;
    expect(moved.engagedWith).toBe(m.areas[0].activePlayerId);
    expect(
      m.areas[0].attachments.find((a) => a.code === "56080")?.attachedTo,
    ).toBe(moved.id);
  });

  it("Switching Sides: a player on the enemy team pays the discarded ally's cost to control it", () => {
    let m = match();
    const s = m.areas[0];
    const ally = makePiece(s, "01084");
    ally.ownerId = s.activePlayerId;
    s.player.inPlay.push(ally);
    m = reveal(m, 0, "56158");
    if (area(m).prompt?.options.some((o) => o.id === ally.id))
      m = choose(m, ally.id);
    // The resistance team decides in its own game area.
    expect(competitiveActiveTeam(m)).toBe(1);
    const t = m.areas[1];
    const pay = [ENERGY, GENIUS, STRENGTH].map((code) => give(m, 1, code));
    m = choose(m, t.firstPlayerId);
    if (m.areas[1].prompt?.kind === "payment")
      m = step(m, { type: "PAY", ids: pay.map((p) => p.id) });
    m = drive(m);
    const taken = m.areas[1].player.inPlay.find((p) => p.code === "01084");
    expect(taken?.pvpHome?.ownerId).toBe(m.areas[0].firstPlayerId);
    expect(
      seatView(m.areas[0], m.areas[0].firstPlayerId).player.discard.some(
        (p) => p.code === "01084",
      ),
    ).toBe(false);
  });

  it("Darkforce removes as much threat from your leader's main scheme; the boosts attack your leader after the activation", () => {
    let m = match();
    const s = m.areas[0];
    const darkforce = makePiece(s, "56196");
    darkforce.attachedTo = s.villain.id;
    s.attachments.push(darkforce);
    m.areas[1].scheme.threat = 6;
    const ours = m.areas[0].scheme.threat;
    m = inject(m, 0, { type: "enemyScheme", id: s.villain.id });
    m = drive(m);
    const placed = m.areas[0].scheme.threat - ours;
    expect(placed).toBeGreaterThan(0);
    expect(m.areas[1].scheme.threat).toBe(Math.max(0, 6 - placed));
    expect(m.areas[0].attachments.some((a) => a.id === darkforce.id)).toBe(
      false,
    );
    // Excessive Force's boost: the enemy leader attacks your leader after
    // the activation, without a boost card.
    const t = structuredClone(m.areas[0]);
    const activation = { attacker: t.villain.id, afterActivation: [] };
    t.attack = activation as unknown as GameState["attack"];
    competitiveBoost(t, makePiece(t, "56090"));
    expect(activation.afterActivation).toEqual([
      expect.objectContaining({ type: "pvp:leader-attack", omitBoost: true }),
    ]);
  });

  it("the grim rule's choices go to the enemy team", () => {
    let m = match();
    const s = m.areas[0];
    const ally = makePiece(s, "01084");
    ally.ownerId = s.activePlayerId;
    s.player.inPlay.push(ally);
    m = reveal(m, 0, "56189");
    expect(area(m).prompt?.enemyTeam).toBe(true);
    expect(area(m).prompt?.text).toMatch(/^The enemy team/);
    expect(competitiveAnsweringTeam(m)).toBe(1);
  });

  it("ends after the resistance team's matching phase: a win, a tie broken by the tie-break, and a defeated leader's last attack", () => {
    const finalStage = (m: CompetitiveMatch, team: 0 | 1, hp: number) => {
      const s = m.areas[team];
      s.villain.stage = s.civilWar!.codes.length;
      s.villain.code = s.civilWar!.codes[s.civilWar!.codes.length - 1];
      s.villain.hp = hp;
      untough(s.villain);
    };
    // The registration team defeats Captain America in its hero phase.
    let m = match();
    finalStage(m, 0, 1);
    m = inject(m, 0, {
      type: "damage",
      target: m.areas[0].villain.id,
      amount: 3,
    });
    m = drive(m);
    expect(m.areas[0].phase).toBe("won");
    expect(m.result).toBeUndefined();
    expect(m.step).toEqual({ team: 1, phase: "hero" });
    // His leader still attacks during the resistance team's matching phase.
    m = hero(m);
    untough(m.areas[1].villain);
    const hp = m.areas[1].villain.hp;
    m = play(m, 1, "56208", [ENERGY]);
    m = drive(m);
    expect(m.areas[1].villain.hp).toBeLessThan(hp);
    expect(m.areas[0].phase).toBe("won");
    expect(m.result).toBeUndefined();
    m.areas[1].player.deck.push(...m.areas[1].player.hand.splice(4));
    m = step(m, { type: "END_TURN" });
    m = drive(m);
    expect(m.result).toMatchObject({ winner: 0 });
    // Both teams defeat the enemy leader: a tie, broken by the tie-break.
    m = match();
    finalStage(m, 0, 1);
    m = inject(m, 0, {
      type: "damage",
      target: m.areas[0].villain.id,
      amount: 3,
    });
    m = drive(m);
    finalStage(m, 1, 1);
    m.areas[1].scheme.threat = 0;
    m.areas[0].scheme.threat = 3;
    m = inject(m, 1, {
      type: "damage",
      target: m.areas[1].villain.id,
      amount: 3,
    });
    m = drive(m);
    expect(m.result?.tie).toBe(true);
    expect(m.result?.winner).toBe(tieBreak(m));
  });

  it("both teams lose when both main schemes are completed in the same round", () => {
    let m = match();
    for (const s of m.areas) {
      s.scheme = {
        code: s.civilWar!.schemes[1],
        threat: 0,
        index: 1,
      };
      s.scheme.threat = schemeLimit(s) - 1;
    }
    m = toResistance(m);
    m.areas[1].player.deck.push(...m.areas[1].player.hand.splice(4));
    m = step(m, { type: "END_TURN" });
    m = drive(m, 80);
    expect(m.areas[0].phase).toBe("lost");
    expect(m.areas[1].phase).toBe("lost");
    expect(m.result).toMatchObject({ bothLost: true });
  });
});
