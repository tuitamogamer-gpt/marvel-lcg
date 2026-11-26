/** Civil War in cooperative mode: the leader sets of Iron Man, Captain
 * Marvel, Captain America, Spider-Woman and (from Synthezoid Smackdown)
 * She-Hulk and Vision, both sides' main schemes and their twenty-four
 * modular sets,
 * exercised with the original physical cards. Every command crosses a JSON
 * save/reload boundary. */
import { describe, expect, it } from "vitest";
import {
  CATALOG_CARDS,
  MODULES,
  VILLAINS,
  card,
  pieceHP,
  scenarioModules,
} from "../src/game/cards";
import {
  enemyStats,
  makePiece,
  newGame,
  schemeLimit,
} from "../src/game/engine";
import { hasExecutableScript } from "../src/game/script-registry";
import { seatView } from "../src/game/team";
import {
  CAPTAIN_MARVEL_COMPETITIVE_CODES,
  CIVIL_WAR_CODES,
  CAPTAIN_AMERICA_COMPETITIVE_CODES,
  CW_CAPTAIN_AMERICA_ID,
  CW_CAPTAIN_MARVEL_ID,
  CW_PART_FOUR_MODULAR_SETS,
  CW_PART_FIVE_MODULAR_SETS,
  CW_PART_SIX_MODULAR_SETS,
  CW_SHE_HULK_ID,
  CW_VISION_ID,
  VISION_COMPETITIVE_CODES,
  RESISTANCE_STAGE_ONE,
  RESISTANCE_STAGE_TWO,
  SHE_HULK_COMPETITIVE_CODES,
  CW_SPIDER_WOMAN_ID,
  SPIDER_WOMAN_COMPETITIVE_CODES,
  CW_IRON_MAN_ID,
  CW_MODULAR_SETS,
  CW_PART_ONE_MODULAR_SETS,
  CW_PART_THREE_MODULAR_SETS,
  CW_PART_TWO_MODULAR_SETS,
  IRON_MAN_COMPETITIVE_CODES,
  REGISTRATION_STAGE_ONE,
  REGISTRATION_STAGE_TWO,
  cwKeyword,
  cwPreviewCode,
  cwSchemeChoices,
  cwTrait,
} from "../src/game/civil-war";
import type { GameState, Piece } from "../src/game/types";
import {
  choose,
  command,
  native,
  passId,
  pay,
  reload,
} from "./dv-test-helpers";

const STAGES = ["56059", "56060", "56061", "56062"];
const CUT_OFF = "56063b";
const RECRUITS = "56096b";
const HOMELAND = "56121b";
const OUTRAGE = "56122b";
const PRISON = "56064b";
const HUNTING = "56097b";
const INITIATIVE = "56123b";
const NO_GOING_BACK = "56124b";
const GAUNTLETS = "56065";
const BOOTS = "56066";
const HELMET = "56067";
const REACTOR = "56068";
const ARMOR = "56069";
const REPULSOR = "56070";
const PUNCH = "56071";
const STARK = "56072";
const YELLOW_JACKET = "56073";
const WASP = "56074";
const US_AGENT = "56075";
const MIGHTY = "56076";
const MIGHTIEST = "56077";
const SAMSON = "56078";
const HELLCAT = "56079";
const DRAFTED = "56080";
const FIFTY = "56082";
const MARIA = "56083";
const DECOY = "56084";
const ORDER = "56085";
const HELICARRIER = "56086";
const VENOM = "56087";
const BULLSEYE = "56088";
const JUSTICE = "56089";
const FORCE = "56090";
const RECRUITS_SCHEME = "56091";
const CM_STAGES = ["56092", "56093", "56094", "56095"];
const CHANNEL = "56098";
const CM_HELMET = "56099";
const FLIGHT = "56100";
const PHOTONIC = "56101";
const INTERDICTION = "56102";
const ABSORPTION = "56103";
const ALPHA = "56104";
const CAPE_KILLER = "56105";
const UNREGISTERED = "56106";
const BRING = "56107";
const ARREST = "56108";
const SOLDIER = "56109";
const RAPID = "56110";
const PATROL = "56111";
const COLLEEN = "56112";
const SHANG = "56113";
const BOUNTY = "56115";
const HIRE = "56116";
const PALADIN = "56117";
const PISTOL = "56118";
const CONTRACTOR = "56120";
const CA_STAGES = ["56137", "56138", "56139", "56140"];
const GATHERING = "56141b";
const REBELLION = "56172b";
const RALLYING = "56199b";
const UNDERGROUND = "56200b";
const SECRET_STAGE = "56142b";
const PROTECTORS = "56173b";
const GUERILLA = "56201b";
const JAILBREAK = "56202b";
const SHIELD = "56143";
const CAP_HELMET = "56144";
const SERUM = "56145";
const BLOCK = "56146";
const TOSS = "56147";
const STRIKE = "56148";
const FEARLESS = "56149";
const FALCON = "56150";
const HERCULES = "56151";
const GOLIATH = "56152";
const FREEDOM = "56153";
const NEW_AVENGERS = "56154";
const PANTHER = "56155";
const SPECTRUM = "56156";
const SWITCHING = "56158";
const SECRET_SCHEME = "56159";
const NAMOR = "56160";
const TRIDENT = "56161";
const HORN = "56162";
const IMPERIUS = "56163";
const RULER = "56164";
const GUARD = "56165";
const ATLANTEANS = "56166";
const ATLANTIS_ATTACKS = "56167";
const SW_STAGES = ["56168", "56169", "56170", "56171"];
const FINESSE = "56174";
const IMMUNITY = "56175";
const PHEROMONES = "56176";
const VENOM_BLAST = "56177";
const INCONSPICUOUS = "56178";
const GLIDE = "56179";
const SPIDER_MAN = "56180";
const TANGLED = "56181";
const SPECTACULAR = "56182";
const NEIGHBORHOOD = "56183";
const CAGE = "56184";
const JONES = "56185";
const PROTECT = "56186";
const STREET = "56187";
const DEFENDERS = "56188";
const DAREDEVIL_MINION = "56189";
const IRON_FIST = "56190";
const FIGHTER = "56191";
const HELLS_KITCHEN = "56193";
const CLOAK = "56194";
const DAGGER = "56195";
const DARKFORCE = "56196";
const LIGHTFORCE = "56197";
const CLOAK_SCHEME = "56198";
const SH_STAGES = ["57001", "57002", "57003", "57004"];
const ENFORCE = "57005b";
const MIGHTY_STAGE = "57006b";
const SUPERHUMAN = "57007";
const RAGE = "57008";
const ONE_TWO = "57009";
const STOMP = "57010";
const SLAM = "57011";
const PRACTICE = "57012";
const OPERATOR = "57013";
const OVERWATCH = "57014";
const RAPID_REPRINT = "57015";
const HOMELAND_SECURITY = "57016";
const ATLAS = "57017";
const SONGBIRD = "57018";
const PENANCE = "57019";
const JUSTICE_REPRINT = "57020";
const THUNDERBOLTS = "57021";
const TASKMASTER = "57022";
const SWORD = "57023";
const TM_SHIELD = "57024";
const MIMICKED = "57025";
const ACADEMY = "57026";
const JESTER = "57027";
const JACK = "57028";
const PLATFORM = "57029";
const YOYO = "57030";
const DUO = "57031";
const PROTECT_IDS = "57044b";
const EXPOSE = "57045b";
const DENSE = "57046a";
const INTANGIBLE = "57046b";
const SOLAR_GEM = "57047";
const CAPE = "57048";
const MASS_INCREASE = "57049";
const DENSITY = "57050";
const SOLAR_BEAM = "57051";
const SUPERDENSE = "57052";
const PHASE = "57053";
const PASSING = "57054";
const PATRIOT_MINION = "57055";
const HAWKEYE_MINION = "57056";
const STATURE = "57057";
const TEENAGE = "57058";
const YOUNG_AVENGERS = "57059";
const SPEED = "57060";
const WICCAN = "57061";
const SUPERSPEED = "57062";
const SPELLCASTING = "57063";
const SIBLINGS = "57064";
const MOON_KNIGHT = "57065";
const DART = "57066";
const FIST = "57067";
const AVATAR = "57068";
const JANUS = "57069";
const AMIR = "57070";
const ROYAL_ATLANTEANS = "57071";
const BLOOD_DEBT = "57072";
const ROYAL_GUARD = "57073";
const ADVANCE = "01186";
const ENERGY = "01088";
const GENIUS = "01089";
const STRENGTH = "01090";

const players3 = [
  { heroId: "spider_man", aspect: "justice" as const },
  { heroId: "captain_marvel", aspect: "aggression" as const },
  { heroId: "iron_man", aspect: "leadership" as const },
];
const CM = CW_CAPTAIN_MARVEL_ID;
const CA = CW_CAPTAIN_AMERICA_ID;
const SW = CW_SPIDER_WOMAN_ID;
const SH = CW_SHE_HULK_ID;
const VS = CW_VISION_ID;
function setup(
  options: {
    villain?: string;
    difficulty?: "standard" | "expert";
    players?: number;
    one?: string;
    two?: string;
    modules?: string[];
    seed?: number;
  } = {},
) {
  const players = options.players ?? 1;
  // Each leader's own part pads the modular sets.
  const padding: string[] =
    options.villain === CM
      ? [...CW_PART_TWO_MODULAR_SETS]
      : options.villain === CA
        ? [...CW_PART_THREE_MODULAR_SETS]
        : options.villain === SW
          ? [...CW_PART_FOUR_MODULAR_SETS]
          : options.villain === SH
            ? [...CW_PART_FIVE_MODULAR_SETS]
            : options.villain === VS
              ? [...CW_PART_SIX_MODULAR_SETS]
              : [...CW_PART_ONE_MODULAR_SETS];
  const resistance =
    options.villain === CA || options.villain === SW || options.villain === VS;
  return newGame({
    heroId: "spider_man",
    aspect: "justice",
    villainId: options.villain ?? CW_IRON_MAN_ID,
    difficulty: options.difficulty ?? "standard",
    seed: options.seed ?? 56059,
    pacing: "expert",
    // Three modular sets: the ones asked for first.
    modules: [
      ...(options.modules ?? []),
      ...padding.filter((m) => !options.modules?.includes(m)),
    ].slice(0, 3),
    heroes: players3.slice(0, players),
    cwStageOne: options.one ?? (resistance ? GATHERING : OUTRAGE),
    cwStageTwo: options.two ?? (resistance ? PROTECTORS : PRISON),
  });
}
const noDefense = (s: GameState) =>
  s.prompt?.options.find((o) => /take|no defender|undefended/i.test(o.label))
    ?.id;
function settle(
  s: GameState,
  prefer?: (s: GameState) => string | undefined,
  untilPayment = false,
) {
  for (let n = 0; s.prompt && n < 150; n++) {
    if (untilPayment && s.prompt.kind === "payment") return s;
    expect(s.prompt.kind, JSON.stringify(s.prompt)).toBe("choice");
    s = choose(
      reload(s),
      prefer?.(s) ||
        noDefense(s) ||
        passId(s) ||
        s.prompt.options.find((o) =>
          ["none", "hero", "damage", "allow", "resolve", "done"].includes(o.id),
        )?.id ||
        s.prompt.options[0].id,
    );
  }
  expect(s.prompt, JSON.stringify(s.prompt)).toBeNull();
  expect(s.error).toBeUndefined();
  return s;
}
/** Every hand back in the deck, every identity a hero, Iron Man bare and
 * Stark Tower gone: a clean table in the player phase. */
function started(options: Parameters<typeof setup>[0] = {}) {
  let s = settle(setup(options));
  for (let i = 0; i < (options.players ?? 1); i++)
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
  for (const seat of s.players) {
    const p = seatView(s, seat).player;
    p.form = "hero";
    p.deck.push(...p.hand.splice(0));
  }
  for (const p of [...s.attachments]) toDiscard(s, p);
  for (const p of [...s.sideSchemes]) toDiscard(s, p);
  for (const p of [...s.encounter.dealt]) toDiscard(s, p);
  s.villain.tough = s.villain.stunned = s.villain.confused = false;
  s.villain.toughCards = s.villain.stunCards = s.villain.confuseCards = 0;
  s.scheme.threat = 0;
  return reload(s);
}
function toDiscard(s: GameState, p: Piece) {
  s.attachments = s.attachments.filter((q) => q.id !== p.id);
  s.sideSchemes = s.sideSchemes.filter((q) => q.id !== p.id);
  s.encounter.dealt = s.encounter.dealt.filter((q) => q.id !== p.id);
  delete p.attachedTo;
  delete p.dealtTo;
  p.counters = p.damage = 0;
  s.encounter.discard.push(p);
}
function zones(s: GameState): Piece[][] {
  return [
    s.encounter.deck,
    s.encounter.discard,
    s.encounter.dealt,
    s.encounter.storedBoosts || [],
    s.attack?.pendingBoosts || [],
    s.scheming?.pendingBoosts || [],
    s.resolving,
    s.removed,
    s.attachments,
    s.sideSchemes,
    s.minions,
    s.victoryDisplay || [],
    s.civilWar?.prison || [],
    ...s.players.flatMap((seat) => {
      const p = seatView(s, seat).player;
      return [p.deck, p.hand, p.discard, p.inPlay, p.setAside || []];
    }),
  ];
}
/** Each original card of the leader set and the chosen modular sets stays
 * in exactly one zone. */
function exact(s: GameState) {
  const all = zones(s).flat();
  expect(new Set(all.map((p) => p.id)).size, "one zone per physical card").toBe(
    all.length,
  );
  const leaderSet =
    s.civilWar?.leader === CM
      ? "captain_marvel_leader"
      : s.civilWar?.leader === CA
        ? "captain_america_leader"
        : s.civilWar?.leader === SW
          ? "spider_woman_leader"
          : s.civilWar?.leader === SH
            ? "she_hulk_leader"
            : s.civilWar?.leader === VS
              ? "vision_leader"
              : "iron_man_leader";
  // Ten physical encounter cards besides the stages in each leader set.
  expect(all.filter((p) => card(p).set_code === leaderSet)).toHaveLength(10);
  for (const set of s.modules || [])
    expect(
      all.filter((p) => card(p).set_code === set),
      set,
    ).toHaveLength(
      CATALOG_CARDS.filter((c) => c.set_code === set).reduce(
        (n, c) => n + c.quantity,
        0,
      ),
    );
  return s;
}
function take(s: GameState, code: string) {
  for (const zone of zones(s)) {
    const i = zone.findIndex((p) => p.code === code);
    if (i >= 0) return zone.splice(i, 1)[0];
  }
  throw Error(`Missing original card ${code}`);
}
function reveal(s: GameState, code: string, actorId = s.activePlayerId) {
  return native(s, { type: "reveal", piece: take(s, code), actorId });
}
function stack(s: GameState, ...codes: string[]) {
  s.encounter.deck.unshift(...codes.map((code) => take(s, code)));
  delete s.encounter.knownTop;
}
function attach(s: GameState, code: string, to = s.villain.id) {
  const p = take(s, code);
  p.attachedTo = to;
  s.attachments.push(p);
  return p;
}
function engage(s: GameState, code: string, playerId = s.activePlayerId) {
  const p = take(s, code);
  p.engagedWith = playerId;
  p.tough = false;
  p.toughCards = 0;
  s.minions.push(p);
  return p;
}
function scheme(s: GameState, code: string, threat = 3) {
  const p = take(s, code);
  p.counters = threat;
  s.sideSchemes.push(p);
  return p;
}
function playerCard(s: GameState, code: string, playerId = s.activePlayerId) {
  const p = seatView(s, playerId).player;
  const i = p.deck.findIndex((q) => q.code === code);
  expect(i, `deck card ${code}`).toBeGreaterThanOrEqual(0);
  return p.deck.splice(i, 1)[0];
}
/** A deck card whose only printed resource is one of this type. */
function resource(s: GameState, type: "energy" | "mental" | "physical") {
  const p = s.player.deck.find((q) => {
    const c = card(q);
    const icons = ["energy", "mental", "physical", "wild"].map(
      (r) => (c[`resource_${r}` as "resource_energy"] as number) || 0,
    );
    return (
      icons.reduce((a, b) => a + b, 0) === 1 &&
      (c[`resource_${type}` as "resource_energy"] || 0) === 1
    );
  });
  expect(p, `a single ${type} resource`).toBeTruthy();
  s.player.deck.splice(s.player.deck.indexOf(p!), 1);
  return p!;
}
const stored = (s: GameState) => s.encounter.storedBoosts?.length || 0;
const option = (s: GameState, pattern: RegExp) =>
  s.prompt?.options.find((o) => pattern.test(o.label))?.id;

describe("Civil War: registration and setup", () => {
  it("registers every face of the six leaders, both sides' schemes and the twenty-four modular sets", () => {
    const sets = [
      "iron_man_leader",
      "captain_marvel_leader",
      "captain_america_leader",
      "spider_woman_leader",
      "she_hulk_leader",
      "vision_leader",
      "registration",
      "synthezoid_registration",
      "resistance",
      "synthezoid_resistance",
      ...CW_MODULAR_SETS,
    ];
    const faces = CATALOG_CARDS.filter((c) => sets.includes(c.set_code || ""));
    const competitive = [
      ...IRON_MAN_COMPETITIVE_CODES,
      ...CAPTAIN_MARVEL_COMPETITIVE_CODES,
      ...CAPTAIN_AMERICA_COMPETITIVE_CODES,
      ...SPIDER_WOMAN_COMPETITIVE_CODES,
      ...SHE_HULK_COMPETITIVE_CODES,
      ...VISION_COMPETITIVE_CODES,
    ];
    expect(
      faces.map((c) => c.code).sort(),
      "every face except the leaders' competitive player cards",
    ).toEqual([...CIVIL_WAR_CODES, ...competitive].sort());
    expect(CIVIL_WAR_CODES).toHaveLength(218);
    for (const code of CIVIL_WAR_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
    // Competitive mode plays the leaders' competitive cards.
    for (const code of competitive)
      expect(hasExecutableScript(code), code).toBe(true);
    expect(VILLAINS.find((v) => v.id === CM)).toMatchObject({
      codes: CM_STAGES,
      schemes: [RECRUITS, HUNTING],
      fixedSets: ["captain_marvel_leader"],
      moduleCount: 3,
      defaultModules: ["cape_killer", "martial_law", "heroes_for_hire"],
    });
    const scenario = VILLAINS.find((v) => v.id === CW_IRON_MAN_ID)!;
    expect(scenario).toMatchObject({
      codes: STAGES,
      fixedSets: ["iron_man_leader"],
      moduleCount: 3,
    });
    for (const set of CW_MODULAR_SETS) {
      expect(MODULES.some((m) => m.id === set)).toBe(true);
      // The modular sets also join every other scenario.
      expect(scenarioModules("rhino").some((m) => m.id === set)).toBe(true);
    }
  });
  it("plays Iron Man I and II in Standard with the chosen main schemes and Stark Tower", () => {
    let s = settle(setup({ one: CUT_OFF, two: PRISON }));
    expect(s.villain.code).toBe("56059");
    expect(s.villain.hp).toBe(12);
    expect(s.civilWar).toMatchObject({
      codes: ["56059", "56060"],
      schemes: [CUT_OFF, PRISON],
    });
    expect(s.scheme).toMatchObject({ code: CUT_OFF, index: 0 });
    // With one player the 1B stage gains no hinder.
    expect(s.scheme.threat).toBe(0);
    expect(schemeLimit(s)).toBe(7);
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    // Superhero Registration Act: the leader's side scheme is revealed.
    const tower = s.sideSchemes.find((p) => p.code === STARK)!;
    expect(tower.counters).toBe(3);
    // Iron Man I: an Iron Man attachment is revealed and attached.
    expect(
      s.attachments.filter((p) => p.attachedTo === s.villain.id),
    ).toHaveLength(1);
    // Leaders and main schemes never join the encounter deck.
    for (const p of [...s.encounter.deck, ...s.encounter.discard])
      expect(["leader", "main_scheme"]).not.toContain(card(p).type_code);
    exact(s);
  });
  it("gives stage 1B hinder 2 per hero and deals S.H.I.E.L.D. Recruits' minions facedown", () => {
    let s = setup({ players: 2, one: RECRUITS });
    expect(s.scheme.threat).toBe(4);
    expect(s.villain.hp).toBe(24);
    s = settle(s);
    for (let i = 0; i < 2; i++)
      s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    const dealt = s.encounter.dealt.filter(
      (p) => card(p).type_code === "minion",
    );
    expect(dealt.map((p) => p.dealtTo).sort()).toEqual(["p1", "p2"]);
    expect(s.sideSchemes.find((p) => p.code === STARK)!.counters).toBe(6);
    exact(s);
  });
  it("plays Iron Man III and IV in Expert; III's When Revealed finds an attachment", () => {
    let s = settle(setup({ difficulty: "expert" }));
    expect(s.villain.code).toBe("56061");
    expect(s.villain.hp).toBe(16);
    expect(s.civilWar!.codes.slice(1)).toEqual(["56061", "56062"]);
    expect(cwPreviewCode(CW_IRON_MAN_ID, true)).toBe("56061");
    expect(cwPreviewCode(CW_IRON_MAN_ID, false)).toBe("56059");
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(
      s.attachments.filter((p) => p.attachedTo === s.villain.id),
    ).toHaveLength(1);
    exact(s);
  });
  it("picks each stage's main scheme from the seed unless one is chosen", () => {
    const picks = new Set<string>();
    for (let seed = 1; seed <= 24; seed++) {
      const s = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: CW_IRON_MAN_ID,
        seed,
        pacing: "expert",
      });
      const [one, two] = s.civilWar!.schemes;
      expect(REGISTRATION_STAGE_ONE).toContain(one);
      expect(REGISTRATION_STAGE_TWO).toContain(two);
      expect(s.scheme.code).toBe(one);
      picks.add(one).add(two);
    }
    expect(picks.size).toBe(8);
    const fixed = setup({ one: OUTRAGE, two: NO_GOING_BACK });
    expect(fixed.civilWar!.schemes).toEqual([OUTRAGE, NO_GOING_BACK]);
    // A scheme from the wrong stage falls back to the seed.
    const wrong = setup({ one: PRISON, two: CUT_OFF });
    expect(REGISTRATION_STAGE_ONE).toContain(wrong.civilWar!.schemes[0]);
    expect(REGISTRATION_STAGE_TWO).toContain(wrong.civilWar!.schemes[1]);
  });
});

describe("Civil War: Iron Man", () => {
  it("gets +1 SCH per Tech attachment (+3 at most), and his armor grants its keywords", () => {
    const s = started();
    expect(enemyStats(s, s.villain).scheme).toBe(1);
    attach(s, GAUNTLETS);
    attach(s, BOOTS);
    expect(enemyStats(s, s.villain).scheme).toBe(3);
    expect(enemyStats(s, s.villain).attack).toBe(1 + 2);
    expect(cwKeyword(s, s.villain, "Ranged")).toBe(1);
    expect(cwTrait(s, s.villain.id, "Aerial")).toBe(true);
    attach(s, HELMET);
    attach(s, REACTOR);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 3);
    expect(cwKeyword(s, s.villain, "Stalwart")).toBe(1);
    expect(cwKeyword(s, s.villain, "Retaliate")).toBe(1);
    exact(s);
  });
  it("lets a hero spend resources after a basic attack against him to discard his attachments", () => {
    let s = started();
    const gauntlets = attach(s, GAUNTLETS);
    const helmet = attach(s, HELMET);
    const energy = resource(s, "energy");
    const strength = resource(s, "physical");
    const genius = resource(s, "mental");
    const strength2 = resource(s, "physical");
    s.player.hand.push(energy, strength, genius, strength2);
    s = command(s, { type: "BASIC", action: "attack" });
    s = settle(
      s,
      (v) =>
        v.prompt?.title === "Iron Man's armor" ? gauntlets.id : undefined,
      true,
    );
    s = pay(s, [energy, strength]);
    // The other attachment's Hero Response is offered again.
    s = settle(
      s,
      (v) => (v.prompt?.title === "Iron Man's armor" ? helmet.id : undefined),
      true,
    );
    s = settle(pay(s, [genius, strength2]));
    expect(s.attachments.some((p) => p.id === gauntlets.id)).toBe(false);
    expect(s.attachments.some((p) => p.id === helmet.id)).toBe(false);
    expect(s.encounter.discard.map((p) => p.id)).toEqual(
      expect.arrayContaining([gauntlets.id, helmet.id]),
    );
    exact(s);
  });
  it("Arc Reactor's retaliate answers a basic attack, and a Life Model Decoy on him cancels it", () => {
    let s = started();
    attach(s, REACTOR);
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.player.hp).toBe(10 - 1);
    expect(s.villain.hp).toBe(hp - 2);
    const decoy = attach(s, DECOY);
    s.player.exhausted = false;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp - 2);
    expect(s.attachments.some((p) => p.id === decoy.id)).toBe(false);
    exact(s);
  });
  it("Mark V Armor takes his damage and is discarded with 5 on it", () => {
    let s = started();
    const armor = attach(s, ARMOR);
    const hp = s.villain.hp;
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    expect(s.villain.hp).toBe(hp);
    expect(s.attachments.find((p) => p.id === armor.id)!.damage).toBe(3);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 2 }));
    expect(s.attachments.some((p) => p.id === armor.id)).toBe(false);
    expect(s.villain.hp).toBe(hp);
    exact(s);
  });
  it("stage II deals each player an encounter card and cannot take damage this phase", () => {
    let s = started({ players: 2 });
    s.villain.hp = 1;
    stack(s, ADVANCE);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    expect(s.villain.code).toBe("56060");
    expect(s.villain.hp).toBe(32);
    expect(s.encounter.dealt.map((p) => p.dealtTo).sort()).toEqual([
      "p1",
      "p2",
    ]);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 4 }));
    expect(s.villain.hp).toBe(32);
    // A later phase lifts it.
    s.phase = "villain";
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 4 }));
    expect(s.villain.hp).toBe(28);
    exact(s);
  });
  it("Powered Gauntlets' boost reveals it, attaching it during his attack", () => {
    let s = started();
    stack(s, GAUNTLETS);
    const hp = s.player.hp;
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(
      s.attachments.some(
        (p) => p.code === GAUNTLETS && p.attachedTo === s.villain.id,
      ),
    ).toBe(true);
    // Iron Man's 1 ATK, +1 from the attached gauntlets, no boost icons.
    expect(hp - s.player.hp).toBe(2);
    exact(s);
  });
  it("Repulsor Blast deals 1 damage per printed energy and wild in the top 4 cards, or discards an upgrade or support", () => {
    let s = started();
    const top = s.player.deck.slice(0, 4);
    const n = top.reduce(
      (sum, p) =>
        sum + (card(p).resource_energy || 0) + (card(p).resource_wild || 0),
      0,
    );
    s = settle(reveal(s, REPULSOR));
    expect(s.player.discard.map((p) => p.id)).toEqual(
      expect.arrayContaining(top.map((p) => p.id)),
    );
    expect(s.player.hp).toBe(10 - n);
    s.player.form = "alter";
    const upgrade = playerCard(s, "01008");
    s.player.inPlay.push(upgrade);
    s = settle(reveal(s, REPULSOR), (v) =>
      v.prompt?.title === "Repulsor Blast" ? upgrade.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === upgrade.id)).toBe(true);
    exact(s);
  });
  it("Supersonic Punch: he schemes and confuses you with a Tech attachment, or attacks with piercing", () => {
    let s = started();
    s.player.form = "alter";
    attach(s, BOOTS);
    // Advance has no boost icons.
    stack(s, ADVANCE);
    s = settle(reveal(s, PUNCH));
    expect(s.scheme.threat).toBe(2);
    expect(s.player.confused).toBe(true);
    s.player.confused = false;
    s.player.confuseCards = 0;
    s.player.form = "hero";
    s.player.tough = true;
    s.player.toughCards = 1;
    const hp = s.player.hp;
    stack(s, ADVANCE);
    s = settle(reveal(s, PUNCH));
    // Piercing discards the tough status: the 2 damage gets through.
    expect(s.player.tough).toBe(false);
    expect(hp - s.player.hp).toBe(2);
    expect(s.civilWar!.piercing).toBeUndefined();
    exact(s);
  });
  it("Stark Tower's When Defeated finds an Iron Man attachment in the deck or discard pile", () => {
    let s = started();
    for (const code of [GAUNTLETS, BOOTS, HELMET, REACTOR, ARMOR])
      s.encounter.discard.push(take(s, code));
    const tower = scheme(s, STARK, 1);
    s = settle(
      native(s, { type: "thwart", target: tower.id, amount: 1 }),
      (v) =>
        v.prompt?.title === "Iron Man attachment"
          ? option(v, /Arc Reactor/)
          : undefined,
    );
    expect(s.sideSchemes.some((p) => p.id === tower.id)).toBe(false);
    expect(
      s.attachments.some(
        (p) => p.code === REACTOR && p.attachedTo === "villain",
      ),
    ).toBe(true);
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
});

describe("Civil War: the Registration main schemes", () => {
  it("Cut Off Support takes 1 threat when a player reveals a treachery, once per phase per player", () => {
    let s = started({ one: CUT_OFF });
    s = settle(reveal(s, MIGHTY));
    expect(s.scheme.threat).toBe(1);
    s = settle(reveal(s, MIGHTY.replace("76", "81")));
    expect(s.scheme.threat).toBe(1);
    s.phase = "villain";
    s = settle(reveal(s, REPULSOR));
    expect(s.scheme.threat).toBe(2);
    exact(s);
  });
  it("Homeland Security gives each minion guard", () => {
    const s = started({ one: HOMELAND });
    const m = engage(s, HELLCAT);
    expect(cwKeyword(s, m, "Guard")).toBe(1);
    const t = started({ one: CUT_OFF });
    expect(cwKeyword(t, engage(t, HELLCAT), "Guard")).toBe(0);
  });
  it("Public Outrage makes each player discard their top 3 cards after step 1", () => {
    let s = started({ one: OUTRAGE, players: 2 });
    const before = s.players.map(
      (seat) => seatView(s, seat).player.discard.length,
    );
    s = settle(native(s, { type: "villainStepOne", actorId: "p1" }));
    expect(
      s.players.map((seat) => seatView(s, seat).player.discard.length),
    ).toEqual(before.map((n) => n + 3));
    exact(s);
  });
  it("advances to stage 2B; The Initiative deals side schemes facedown and completing it loses", () => {
    let s = started({ one: CUT_OFF, two: INITIATIVE, players: 2 });
    s.encounter.discard.push(take(s, FIFTY));
    s = settle(native(s, { type: "threat", target: "main", amount: 14 }));
    expect(s.scheme).toMatchObject({ code: INITIATIVE, index: 1, threat: 0 });
    expect(
      s.encounter.dealt
        .filter((p) => card(p).type_code === "side_scheme")
        .map((p) => p.dealtTo)
        .sort(),
    ).toEqual(["p1", "p2"]);
    s = settle(native(s, { type: "threat", target: "main", amount: 18 }));
    expect(s.phase).toBe("lost");
  });
  it("Negative Zone Prison holds the allies defeated by enemy attacks and loses 1 threshold per card", () => {
    let s = started({ one: CUT_OFF, two: PRISON });
    s.scheme = { code: PRISON, threat: 0, index: 1 };
    expect(schemeLimit(s)).toBe(9);
    const ally = playerCard(s, "01002");
    s.player.inPlay.push(ally);
    ally.damage = card(ally).health! - 1;
    s.player.form = "hero";
    s = settle(
      native(s, { type: "villainActivate", actorId: "p1" }),
      (v) => v.prompt?.options.find((o) => o.id === ally.id)?.id,
    );
    expect(s.civilWar!.prison!.map((p) => p.id)).toEqual([ally.id]);
    expect(s.player.discard.some((p) => p.id === ally.id)).toBe(false);
    expect(schemeLimit(s)).toBe(8);
    exact(s);
  });
  it("Hunting Rebel Heroes makes each hero Unregistered", () => {
    const s = started({ two: HUNTING });
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(false);
    s.scheme = { code: HUNTING, threat: 0, index: 1 };
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(true);
    s.player.form = "alter";
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(false);
  });
  it("No Going Back: allies enter play exhausted", () => {
    let s = started({ two: NO_GOING_BACK });
    s.scheme = { code: NO_GOING_BACK, threat: 0, index: 1 };
    const ally = playerCard(s, "01002");
    s.player.hand.push(ally);
    const resources = s.player.deck.splice(0, 4);
    s.player.hand.push(...resources);
    s = command(s, { type: "PLAY", id: ally.id });
    s = settle(pay(s, resources.slice(0, card(ally).cost || 0)));
    expect(s.player.inPlay.find((p) => p.id === ally.id)!.exhausted).toBe(true);
    exact(s);
  });
});

describe("Civil War: Mighty Avengers", () => {
  it("Yellow Jacket, Wasp and U.S. Agent's When Revealed and boost abilities", () => {
    let s = started({ modules: ["mighty_avengers"] });
    s = settle(reveal(s, YELLOW_JACKET));
    expect(s.villain.tough).toBe(true);
    s = settle(reveal(s, US_AGENT));
    expect(s.player.hp).toBe(9);
    // Wasp's Teamwork (Avenger): she activates against you on entering.
    const hp = s.player.hp;
    s = settle(reveal(s, WASP));
    expect(s.scheme.threat).toBe(1);
    expect(hp - s.player.hp).toBe(2);
    exact(s);
  });
  it("the Avenger minions' boost abilities resolve when they are boost cards", () => {
    let s = started({ modules: ["mighty_avengers", "the_initiative"] });
    stack(s, YELLOW_JACKET);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.villain.tough).toBe(true);
    stack(s, WASP);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.scheme.threat).toBe(1);
    stack(s, US_AGENT);
    let hp = s.player.hp;
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // 1 ATK, then 1 damage to your identity.
    expect(hp - s.player.hp).toBe(2);
    stack(s, SAMSON);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.confused).toBe(true);
    stack(s, HELLCAT);
    hp = s.player.hp;
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.stunned).toBe(true);
    exact(s);
  });
  it("Mighty Avengers resolves each minion's When Revealed ability, or gains surge", () => {
    let s = started({ modules: ["mighty_avengers"] });
    stack(s, ADVANCE);
    s = settle(reveal(s, MIGHTY));
    // No minion: surge deals you the next encounter card.
    expect(s.encounter.dealt.map((p) => p.code)).toEqual([ADVANCE]);
    expect(s.scheme.threat).toBe(0);
    toDiscard(s, s.encounter.dealt[0]);
    engage(s, WASP);
    engage(s, YELLOW_JACKET);
    s.scheme.threat = 0;
    s = settle(reveal(s, MIGHTY));
    expect(s.scheme.threat).toBe(1);
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
  it("Earth's Mightiest Heroes shares Wasp's Teamwork: an entering Avenger activates", () => {
    let s = started({ modules: ["mighty_avengers", "the_initiative"] });
    engage(s, WASP);
    scheme(s, MIGHTIEST);
    const hp = s.player.hp;
    s = settle(reveal(s, SAMSON));
    // Doc Samson confuses you, then activates: 2 ATK.
    expect(s.player.confused).toBe(true);
    expect(hp - s.player.hp).toBe(2);
    exact(s);
  });
  it("Earth's Mightiest Heroes shares each Avenger minion's printed keywords", () => {
    const s = started({ modules: ["mighty_avengers", "the_initiative"] });
    const agent = engage(s, US_AGENT);
    const samson = engage(s, SAMSON);
    const hellcat = engage(s, HELLCAT);
    expect(cwKeyword(s, agent, "Guard")).toBe(0);
    scheme(s, MIGHTIEST);
    expect(cwKeyword(s, agent, "Guard")).toBe(1);
    expect(cwKeyword(s, agent, "Quickstrike")).toBe(1);
    expect(cwKeyword(s, samson, "Retaliate")).toBe(1);
    expect(cwKeyword(s, hellcat, "Toughness")).toBe(1);
    expect(cwKeyword(s, agent, "Retaliate")).toBe(0);
  });
});

describe("Civil War: The Initiative", () => {
  it("Doc Samson and Hellcat confuse and stun, with a cost if you already were", () => {
    let s = started({ modules: ["the_initiative"] });
    s = settle(reveal(s, SAMSON));
    expect(s.player.confused).toBe(true);
    expect(s.scheme.threat).toBe(0);
    toDiscard(s, s.minions.splice(0, 1)[0]);
    s = settle(reveal(s, SAMSON));
    expect(s.scheme.threat).toBe(2);
    s = settle(reveal(s, HELLCAT));
    expect(s.player.stunned).toBe(true);
    exact(s);
  });
  it("Drafted discards until a minion, reveals it and attaches: +2 hit points and Avenger", () => {
    let s = started({ modules: ["the_initiative", "dangerous_recruits"] });
    stack(s, ADVANCE, BULLSEYE);
    s = settle(reveal(s, DRAFTED));
    const bullseye = s.minions.find((p) => p.code === BULLSEYE)!;
    expect(bullseye).toBeTruthy();
    expect(s.encounter.discard.some((p) => p.code === ADVANCE)).toBe(true);
    expect(
      s.attachments.some(
        (p) => p.code === DRAFTED && p.attachedTo === bullseye.id,
      ),
    ).toBe(true);
    expect(pieceHP(s, bullseye)).toBe(3 + 2);
    expect(cwTrait(s, bullseye.id, "Avenger")).toBe(true);
    exact(s);
  });
  it("The Fifty State Initiative shuffles the Avenger minions back when defeated", () => {
    let s = started({ modules: ["the_initiative", "dangerous_recruits"] });
    s.encounter.discard.push(take(s, HELLCAT), take(s, VENOM));
    const fifty = scheme(s, FIFTY, 1);
    s = settle(native(s, { type: "thwart", target: fifty.id, amount: 1 }));
    expect(s.encounter.deck.some((p) => p.code === HELLCAT)).toBe(true);
    expect(s.encounter.discard.some((p) => p.code === VENOM)).toBe(true);
    exact(s);
  });
});

describe("Civil War: Maria Hill", () => {
  it("Maria Hill finds a Life Model Decoy; it gives stalwart and cancels an attack's damage", () => {
    let s = started({ modules: ["maria_hill_modular"] });
    s = settle(reveal(s, MARIA));
    const maria = s.minions.find((p) => p.code === MARIA)!;
    const decoy = s.attachments.find((p) => p.code === DECOY)!;
    expect(decoy.attachedTo).toBe(maria.id);
    expect(cwKeyword(s, maria, "Stalwart")).toBe(1);
    s = settle(
      native(s, {
        type: "damage",
        target: maria.id,
        amount: 3,
        attack: true,
        source: "hero",
      }),
    );
    expect(s.minions.find((p) => p.id === maria.id)!.damage).toBe(0);
    expect(s.attachments.some((p) => p.id === decoy.id)).toBe(false);
    exact(s);
  });
  it("a revealed Life Model Decoy attaches to the character the players choose, one per character", () => {
    let s = started({ modules: ["maria_hill_modular"] });
    s = settle(reveal(s, DECOY), (v) =>
      v.prompt?.title === "Life Model Decoy" ? "villain" : undefined,
    );
    expect(
      s.attachments.filter(
        (p) => p.code === DECOY && p.attachedTo === "villain",
      ),
    ).toHaveLength(1);
    // The second copy has no other character to go to.
    s = settle(reveal(s, DECOY));
    expect(s.attachments.filter((p) => p.code === DECOY)).toHaveLength(1);
    exact(s);
  });
  it("Executive Order places 2 threat on each scheme, and surges and gains 3 boost icons with Maria Hill", () => {
    let s = started({ modules: ["maria_hill_modular"] });
    const heli = scheme(s, HELICARRIER, 3);
    stack(s, ADVANCE);
    s = settle(reveal(s, ORDER));
    expect(s.scheme.threat).toBe(2);
    expect(s.sideSchemes.find((p) => p.id === heli.id)!.counters).toBe(5);
    expect(s.encounter.dealt).toHaveLength(0);
    // With Maria Hill in play it gains surge.
    engage(s, MARIA);
    s = settle(reveal(s, ORDER));
    expect(s.scheme.threat).toBe(4);
    expect(s.encounter.dealt.map((p) => p.code)).toEqual([ADVANCE]);
    toDiscard(s, s.encounter.dealt[0]);
    // As a boost card it has 3 icons while she is in play.
    stack(s, ORDER);
    const hp = s.player.hp;
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Iron Man's 1 ATK and 3 boost icons, then Maria Hill's 2 ATK.
    expect(hp - s.player.hp).toBe(1 + 3 + 2);
    exact(s);
  });
  it("S.H.I.E.L.D. Helicarrier: the defeating player's characters and engaged minions take 1 damage", () => {
    let s = started({ modules: ["maria_hill_modular", "the_initiative"] });
    const ally = playerCard(s, "01002");
    s.player.inPlay.push(ally);
    const hellcat = engage(s, HELLCAT);
    const heli = scheme(s, HELICARRIER, 1);
    s = settle(native(s, { type: "thwart", target: heli.id, amount: 1 }));
    expect(s.player.hp).toBe(9);
    expect(s.player.inPlay.find((p) => p.id === ally.id)!.damage).toBe(1);
    expect(s.minions.find((p) => p.id === hellcat.id)!.damage).toBe(1);
    exact(s);
  });
});

describe("Civil War: Dangerous Recruits", () => {
  it("Venom activates against you with piercing; Bullseye discards an upgrade", () => {
    let s = started({ modules: ["dangerous_recruits"] });
    s.player.tough = true;
    s.player.toughCards = 1;
    s = settle(reveal(s, VENOM));
    expect(s.player.tough).toBe(false);
    expect(s.player.hp).toBe(10 - 3);
    const upgrade = playerCard(s, "01008");
    s.player.inPlay.push(upgrade);
    s = settle(reveal(s, BULLSEYE));
    expect(s.player.discard.some((p) => p.id === upgrade.id)).toBe(true);
    exact(s);
  });
  it("Justice Like Lightning activates each minion, or the villain without a boost card", () => {
    let s = started({ modules: ["dangerous_recruits"] });
    stack(s, ADVANCE);
    s = settle(reveal(s, JUSTICE));
    // Iron Man attacks: 1 damage, and no boost card was dealt.
    expect(s.player.hp).toBe(9);
    expect(s.encounter.deck[0].code).toBe(ADVANCE);
    engage(s, BULLSEYE);
    s = settle(reveal(s, JUSTICE));
    expect(s.player.hp).toBe(9 - 2);
    exact(s);
  });
  it("Excessive Force places 1 threat per minion, or gains surge", () => {
    let s = started({ modules: ["dangerous_recruits"] });
    stack(s, ADVANCE);
    s = settle(reveal(s, FORCE));
    expect(s.encounter.dealt.map((p) => p.code)).toEqual([ADVANCE]);
    expect(s.scheme.threat).toBe(0);
    engage(s, BULLSEYE);
    engage(s, VENOM);
    s.scheme.threat = 0;
    s = settle(reveal(s, FORCE));
    expect(s.scheme.threat).toBe(2);
    exact(s);
  });
  it("Dangerous Recruits gives each defeated minion to the villain as a facedown boost card", () => {
    let s = started({ modules: ["dangerous_recruits"] });
    scheme(s, RECRUITS_SCHEME, 3);
    const bullseye = engage(s, BULLSEYE);
    s = settle(native(s, { type: "damage", target: bullseye.id, amount: 5 }));
    expect(s.minions).toHaveLength(0);
    expect(stored(s)).toBe(1);
    expect(s.encounter.storedBoosts![0].id).toBe(bullseye.id);
    exact(s);
  });
});

const UNREGISTERED_COPIES = ["56106", "56114"];
const counters = (s: GameState, id: string) =>
  s.attachments.find((p) => p.id === id)!.counters;

describe("Civil War: Captain Marvel", () => {
  it("plays Captain Marvel I and II with Energy Channel, Alpha Flight Station and her preconstructed schemes", () => {
    let s = settle(setup({ villain: CM, one: RECRUITS, two: HUNTING }));
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(s.villain.code).toBe("56092");
    expect(s.villain.hp).toBe(14);
    expect(s.civilWar).toMatchObject({
      leader: CM,
      codes: ["56092", "56093"],
      schemes: [RECRUITS, HUNTING],
    });
    expect(
      s.attachments.filter((p) => p.code === CHANNEL).map((p) => p.attachedTo),
    ).toEqual([s.villain.id]);
    expect(s.sideSchemes.map((p) => p.code)).toContain(ALPHA);
    // S.H.I.E.L.D. Recruits deals the player a minion facedown.
    expect(
      s.encounter.dealt.filter((p) => card(p).type_code === "minion"),
    ).toHaveLength(1);
    exact(s);
    const expert = settle(
      command(
        settle(
          setup({
            villain: CM,
            difficulty: "expert",
            one: RECRUITS,
            two: HUNTING,
          }),
        ),
        { type: "MULLIGAN", ids: [] },
      ),
    );
    expect(expert.villain.code).toBe("56094");
    expect(expert.villain.hp).toBe(18);
    expect(expert.civilWar!.codes).toEqual(["56092", "56094", "56095"]);
    expect(
      expert.attachments.some(
        (p) => p.code === CHANNEL && p.attachedTo === expert.villain.id,
      ),
    ).toBe(true);
    exact(expert);
  });
  it("Energy Channel gains a counter after each hero attack against her; at 4 she spends them to attack that hero", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    channel.counters = 2;
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp - 2);
    expect(counters(s, channel.id)).toBe(3);
    s.player.exhausted = false;
    // Her attack's boost card has no boost icons.
    stack(s, ADVANCE);
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp - 4);
    expect(counters(s, channel.id)).toBe(0);
    expect(s.player.hp).toBe(10 - 2);
    exact(s);
  });
  it("an ally's attack charges it too; her overkill attack defeats the ally and her stage adds a counter", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    channel.counters = 3;
    const cat = playerCard(s, "01002");
    cat.damage = 1;
    s.player.inPlay.push(cat);
    stack(s, ADVANCE);
    const hp = s.villain.hp;
    s = settle(command(s, { type: "ABILITY", id: cat.id, action: "attack" }));
    expect(s.villain.hp).toBe(hp - 1);
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    // Black Cat had 1 hit point left: overkill sends 1 to the hero.
    expect(s.player.hp).toBe(10 - 1);
    // After Captain Marvel attacks and defeats a character: 1 counter.
    expect(counters(s, channel.id)).toBe(1);
    exact(s);
  });
  it("Cosmic Flight lets her take no more than 3 damage from an attack, then is discarded", () => {
    let s = started({ villain: CM });
    const flight = attach(s, FLIGHT);
    const hp = s.villain.hp;
    s = settle(
      native(s, {
        type: "damage",
        target: s.villain.id,
        amount: 5,
        attack: true,
      }),
    );
    expect(s.villain.hp).toBe(hp - 3);
    expect(s.attachments.some((p) => p.id === flight.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === flight.id)).toBe(true);
    // Damage that is not from an attack is not reduced.
    const second = attach(s, FLIGHT);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 5 }));
    expect(s.villain.hp).toBe(hp - 8);
    expect(s.attachments.some((p) => p.id === second.id)).toBe(true);
    exact(s);
  });
  it("Captain Marvel's Helmet gives stalwart; after a basic attack a hero discards it for 3 resources of one type", () => {
    let s = started({ villain: CM });
    const helmet = attach(s, CM_HELMET);
    expect(cwKeyword(s, s.villain, "Stalwart")).toBe(1);
    const cards = [
      resource(s, "energy"),
      resource(s, "energy"),
      resource(s, "energy"),
    ];
    s.player.hand.push(...cards);
    s = command(s, { type: "BASIC", action: "attack" });
    s = settle(
      s,
      (v) =>
        v.prompt?.title === "Captain Marvel's Helmet"
          ? `${helmet.id}:energy`
          : undefined,
      true,
    );
    s = settle(pay(s, cards));
    expect(s.attachments.some((p) => p.id === helmet.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === helmet.id)).toBe(true);
    exact(s);
  });
  it("stage II deals each player an encounter card and cannot take damage this phase", () => {
    let s = started({ villain: CM, players: 2 });
    s.villain.hp = 1;
    stack(s, ADVANCE);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    expect(s.villain.code).toBe("56093");
    expect(s.villain.hp).toBe(36);
    expect(s.encounter.dealt.map((p) => p.dealtTo).sort()).toEqual([
      "p1",
      "p2",
    ]);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 4 }));
    expect(s.villain.hp).toBe(36);
    exact(s);
  });
  it("Photonic Blast: she attacks you and gains an energy counter, or you discard an ally or support", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    stack(s, ADVANCE);
    s = settle(reveal(s, PHOTONIC));
    expect(s.player.hp).toBe(10 - 2);
    expect(counters(s, channel.id)).toBe(1);
    s.player.form = "alter";
    const may = playerCard(s, "01006");
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(may, cat);
    s = settle(reveal(s, PHOTONIC), (v) =>
      v.prompt?.title === "Photonic Blast" ? may.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === may.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === cat.id)).toBe(true);
    exact(s);
  });
  it("Crisis Interdiction places 2 threat on each scheme, or she schemes and gains an energy counter", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    const alpha = scheme(s, ALPHA, 1);
    s = settle(reveal(s, INTERDICTION));
    expect(s.scheme.threat).toBe(2);
    expect(s.sideSchemes.find((p) => p.id === alpha.id)!.counters).toBe(3);
    expect(counters(s, channel.id)).toBe(0);
    s.player.form = "alter";
    stack(s, ADVANCE);
    s = settle(reveal(s, INTERDICTION));
    // Her 1 SCH and Alpha Flight Station's amplify icon, with no boost
    // icons.
    expect(s.scheme.threat).toBe(2 + 2);
    expect(counters(s, channel.id)).toBe(1);
    exact(s);
  });
  it("Energy Absorption adds a counter and heals 1 per counter; its boost adds a counter", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    channel.counters = 2;
    s.villain.hp -= 5;
    const hp = s.villain.hp;
    s = settle(reveal(s, ABSORPTION));
    expect(counters(s, channel.id)).toBe(3);
    expect(s.villain.hp).toBe(hp + 3);
    stack(s, ABSORPTION);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(counters(s, channel.id)).toBe(4);
    exact(s);
  });
  it("Alpha Flight Station's When Defeated places 3 energy counters on Energy Channel", () => {
    let s = started({ villain: CM });
    const channel = attach(s, CHANNEL);
    const alpha = scheme(s, ALPHA, 1);
    s = settle(native(s, { type: "thwart", target: alpha.id, amount: 1 }));
    expect(s.sideSchemes.some((p) => p.id === alpha.id)).toBe(false);
    expect(counters(s, channel.id)).toBe(3);
    exact(s);
  });
});

describe("Civil War: Cape-Killer", () => {
  it("Unregistered Super stays in play and makes you Unregistered; Cape-Killer gets +2 ATK against you", () => {
    let s = started({ villain: CM });
    // Quickstrike: Cape-Killer attacks as it enters play.
    s = settle(reveal(s, CAPE_KILLER));
    expect(s.player.hp).toBe(10 - 2);
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(false);
    s = settle(reveal(s, UNREGISTERED));
    expect(s.player.inPlay.some((p) => p.code === UNREGISTERED)).toBe(true);
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(true);
    s = settle(reveal(s, CAPE_KILLER));
    expect(s.player.hp).toBe(10 - 2 - 4);
    exact(s);
  });
  it("Unregistered Super's Alter-Ego Action discards it for an identity-specific card", () => {
    let s = started({ villain: CM });
    s.player.form = "alter";
    s = settle(reveal(s, UNREGISTERED));
    const obligation = s.player.inPlay.find((p) => p.code === UNREGISTERED)!;
    const backflip = playerCard(s, "01003");
    const justice = playerCard(s, "01060");
    s.player.hand.push(backflip, justice);
    s = command(s, {
      type: "ABILITY",
      id: obligation.id,
      action: "unregistered",
    });
    // Only identity-specific cards pay for it.
    expect(s.prompt?.options.map((o) => o.id)).toEqual([backflip.id]);
    s = settle(s);
    expect(s.player.inPlay.some((p) => p.id === obligation.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === obligation.id)).toBe(true);
    expect(s.player.discard.some((p) => p.id === backflip.id)).toBe(true);
    expect(s.player.hand.some((p) => p.id === justice.id)).toBe(true);
    exact(s);
  });
  it("Hunting Rebel Heroes deals 2 damage to each hero that another revealed card makes Unregistered", () => {
    let s = started({
      villain: CM,
      players: 2,
      modules: ["paladin", "cape_killer", "martial_law"],
    });
    s.scheme = { code: HUNTING, threat: 0, index: 1 };
    s = settle(reveal(s, UNREGISTERED));
    expect(s.player.hp).toBe(10 - 2);
    const second = seatView(s, "p2").player;
    const hp2 = second.hp;
    second.form = "alter";
    s = settle(reveal(s, CONTRACTOR));
    // Government Contractor makes each identity Unregistered: only heroes
    // take the damage.
    expect(s.player.hp).toBe(10 - 4);
    expect(seatView(s, "p2").player.hp).toBe(hp2);
    expect(cwTrait(s, "hero:p2", "Unregistered")).toBe(true);
    exact(s);
  });
  it("Bring Them In exhausts each Unregistered identity, otherwise deals you Unregistered Super", () => {
    let s = started({ villain: CM });
    s = settle(reveal(s, BRING));
    const dealt = s.encounter.dealt.filter(
      (p) => UNREGISTERED_COPIES.includes(p.code) && p.dealtTo === "p1",
    );
    expect(dealt).toHaveLength(1);
    expect(s.player.exhausted).toBe(false);
    // In play, it makes the identity Unregistered.
    s.encounter.dealt = s.encounter.dealt.filter((p) => p.id !== dealt[0].id);
    delete dealt[0].dealtTo;
    s.player.inPlay.push(dealt[0]);
    s = settle(reveal(s, BRING));
    expect(s.player.exhausted).toBe(true);
    expect(
      s.encounter.dealt.some((p) => UNREGISTERED_COPIES.includes(p.code)),
    ).toBe(false);
    exact(s);
  });
  it("Arrest Order deals the topmost S.H.I.E.L.D. minion in the encounter discard pile to the defeating player", () => {
    let s = started({ villain: CM });
    const soldier = take(s, SOLDIER);
    const cape = take(s, CAPE_KILLER);
    const colleen = take(s, COLLEEN);
    s.encounter.discard.push(soldier, cape, colleen);
    const order = scheme(s, ARREST, 1);
    s = settle(native(s, { type: "thwart", target: order.id, amount: 1 }));
    expect(s.encounter.dealt.find((p) => p.id === cape.id)?.dealtTo).toBe("p1");
    expect(s.encounter.discard.some((p) => p.id === colleen.id)).toBe(true);
    expect(s.encounter.discard.some((p) => p.id === soldier.id)).toBe(true);
    exact(s);
  });
});

describe("Civil War: Martial Law", () => {
  it("S.H.I.E.L.D. Soldier puts the topmost S.H.I.E.L.D. minion of the discard pile into play; its boost puts it into play", () => {
    let s = started({ villain: CM });
    const cape = take(s, CAPE_KILLER);
    s.encounter.discard.push(cape);
    s = settle(reveal(s, SOLDIER));
    expect(s.minions.map((p) => p.code).sort()).toEqual(
      [CAPE_KILLER, SOLDIER].sort(),
    );
    expect(s.minions.every((p) => p.engagedWith === "p1")).toBe(true);
    stack(s, SOLDIER);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.minions.filter((p) => p.code === SOLDIER)).toHaveLength(2);
    exact(s);
  });
  it("Rapid Response discards until a minion: damage equal to its ATK as a hero, threat equal to its SCH in alter-ego", () => {
    let s = started({ villain: CM });
    stack(s, ADVANCE, CAPE_KILLER);
    s = settle(reveal(s, RAPID));
    expect(s.player.hp).toBe(10 - 2);
    expect(s.encounter.discard.map((p) => p.code)).toEqual(
      expect.arrayContaining([ADVANCE, CAPE_KILLER]),
    );
    s.player.form = "alter";
    stack(s, SHANG);
    s = settle(reveal(s, RAPID));
    expect(s.scheme.threat).toBe(2);
    exact(s);
  });
  it("S.H.I.E.L.D. Patrol enters with hinder 1 per hero and gives each minion guard", () => {
    let s = started({ villain: CM, players: 2 });
    const colleen = engage(s, COLLEEN);
    expect(cwKeyword(s, colleen, "Guard")).toBe(0);
    s = settle(reveal(s, PATROL));
    expect(s.sideSchemes.find((p) => p.code === PATROL)!.counters).toBe(3 + 2);
    expect(
      cwKeyword(
        s,
        s.minions.find((p) => p.id === colleen.id)!,
        "Guard",
      ),
    ).toBe(1);
    exact(s);
  });
});

describe("Civil War: Heroes for Hire", () => {
  it("Colleen Wing and Shang-Chi discard the ally or upgrade you choose; the enemy team chooses for an Unregistered identity", () => {
    let s = started({ villain: CM });
    const cat = playerCard(s, "01002");
    const daredevil = playerCard(s, "01058");
    const shooter = playerCard(s, "01008");
    const webbed = playerCard(s, "01009");
    s.player.inPlay.push(cat, daredevil, shooter, webbed);
    let text = "";
    s = settle(reveal(s, COLLEEN), (v) => {
      if (v.prompt?.title !== "Colleen Wing") return undefined;
      text = v.prompt.text;
      return daredevil.id;
    });
    expect(text).toBe("Choose an ally you control to discard.");
    expect(s.player.discard.some((p) => p.id === daredevil.id)).toBe(true);
    s.scheme = { code: HUNTING, threat: 0, index: 1 };
    s = settle(reveal(s, SHANG), (v) => {
      if (v.prompt?.title !== "Shang-Chi") return undefined;
      text = v.prompt.text;
      return shooter.id;
    });
    expect(text).toMatch(/enemy team chooses/);
    expect(s.player.discard.some((p) => p.id === shooter.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === webbed.id)).toBe(true);
    exact(s);
  });
  it("Bounty Hunting discards the card you choose, at random if you are Unregistered, for 1 threat per resource icon", () => {
    let s = started({ villain: CM });
    const cat = playerCard(s, "01002");
    const backflip = playerCard(s, "01003");
    s.player.hand.push(cat, backflip);
    s = settle(reveal(s, BOUNTY), (v) =>
      v.prompt?.title === "Bounty Hunting" ? cat.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.scheme.threat).toBe(1);
    const webbed = playerCard(s, "01009");
    s.player.hand.push(webbed);
    s.scheme.code = HUNTING;
    s.scheme.index = 1;
    s = settle(reveal(s, BOUNTY), (v) => {
      expect(v.prompt?.title).not.toBe("Bounty Hunting");
      return undefined;
    });
    // One of the two single-icon cards, at random.
    expect(s.player.hand).toHaveLength(1);
    expect(s.scheme.threat).toBe(2);
    exact(s);
  });
  it("Heroes for Hire's When Defeated deals Unregistered Super to the defeating player", () => {
    let s = started({ villain: CM });
    const hire = scheme(s, HIRE, 1);
    s = settle(native(s, { type: "thwart", target: hire.id, amount: 1 }));
    expect(
      s.encounter.dealt.filter(
        (p) => UNREGISTERED_COPIES.includes(p.code) && p.dealtTo === "p1",
      ),
    ).toHaveLength(1);
    exact(s);
  });
});

describe("Civil War: Paladin", () => {
  const modules = ["paladin", "cape_killer", "martial_law"];
  it("Paladin discards a card from your hand; his pistol gives his attack ranged and overkill and is discarded after it", () => {
    let s = started({ villain: CM, modules });
    const tracer = playerCard(s, "01007");
    s.player.hand.push(tracer);
    // Quickstrike and toughness; When Revealed: discard a card.
    s = settle(reveal(s, PALADIN));
    expect(s.player.hp).toBe(10 - 2);
    expect(s.player.discard.some((p) => p.id === tracer.id)).toBe(true);
    const paladin = s.minions.find((p) => p.code === PALADIN)!;
    expect(paladin.tough).toBe(true);
    s = settle(reveal(s, PISTOL));
    const pistol = s.attachments.find((p) => p.code === PISTOL)!;
    expect(pistol.attachedTo).toBe(paladin.id);
    expect(cwKeyword(s, paladin, "Ranged")).toBe(0);
    s.attack = { attacker: paladin.id } as GameState["attack"];
    expect(cwKeyword(s, paladin, "Ranged")).toBe(1);
    expect(cwKeyword(s, paladin, "Overkill")).toBe(1);
    s.attack = null;
    const cat = playerCard(s, "01002");
    cat.damage = 1;
    s.player.inPlay.push(cat);
    s = settle(
      native(s, {
        type: "enemyAttack",
        id: paladin.id,
        originalTarget: cat.id,
        actorId: "p1",
      }),
    );
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    // The pistol's +2 ATK: 4 against Black Cat's last hit point, and
    // overkill sends the other 3 to the hero.
    expect(s.player.hp).toBe(10 - 2 - 3);
    expect(s.attachments.some((p) => p.id === pistol.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === pistol.id)).toBe(true);
    exact(s);
  });
  it("Paladin's Pistol attaches to the villain when Paladin is not in play", () => {
    let s = started({ villain: CM, modules });
    s = settle(reveal(s, PISTOL));
    expect(s.attachments.find((p) => p.code === PISTOL)?.attachedTo).toBe(
      s.villain.id,
    );
    exact(s);
  });
  it("Government Contractor enters with hinder 1 per hero and makes each identity Unregistered", () => {
    let s = started({ villain: CM, modules, players: 2 });
    seatView(s, "p2").player.form = "alter";
    s = settle(reveal(s, CONTRACTOR));
    expect(s.sideSchemes.find((p) => p.code === CONTRACTOR)!.counters).toBe(
      3 + 2,
    );
    expect(cwTrait(s, "hero:p1", "Unregistered")).toBe(true);
    expect(cwTrait(s, "hero:p2", "Unregistered")).toBe(true);
    exact(s);
  });
});

const shieldOf = (s: GameState) => s.attachments.find((p) => p.code === SHIELD);

describe("Civil War: Captain America", () => {
  it("plays Captain America I and II with Cap's Shield, Fearless Determination and his preconstructed schemes", () => {
    let s = settle(setup({ villain: CA, one: GATHERING, two: SECRET_STAGE }));
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(s.villain.code).toBe("56137");
    expect(s.villain.hp).toBe(14);
    expect(s.civilWar).toMatchObject({
      leader: CA,
      codes: ["56137", "56138"],
      schemes: [GATHERING, SECRET_STAGE],
    });
    // Setup attaches Cap's Shield, and his Forced Response makes him tough.
    expect(shieldOf(s)?.attachedTo).toBe(s.villain.id);
    expect(s.villain.tough).toBe(true);
    expect(s.sideSchemes.map((p) => p.code)).toContain(FEARLESS);
    // Gathering Support deals the player a minion facedown.
    expect(
      s.encounter.dealt.filter((p) => card(p).type_code === "minion"),
    ).toHaveLength(1);
    exact(s);
    const expert = settle(
      command(
        settle(
          setup({
            villain: CA,
            difficulty: "expert",
            one: GATHERING,
            two: SECRET_STAGE,
          }),
        ),
        { type: "MULLIGAN", ids: [] },
      ),
    );
    expect(expert.villain.code).toBe("56139");
    expect(expert.villain.hp).toBe(18);
    expect(expert.civilWar!.codes).toEqual(["56137", "56139", "56140"]);
    expect(shieldOf(expert)?.attachedTo).toBe(expert.villain.id);
    exact(expert);
  });
  it("Cap's Shield: retaliate 1; a basic attack that damages him takes it, and his attack that damages that hero brings it back", () => {
    let s = started({ villain: CA });
    const shield = attach(s, SHIELD);
    expect(cwKeyword(s, s.villain, "Retaliate")).toBe(1);
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp - 2);
    // His retaliate 1 answered Spider-Man's attack.
    expect(s.player.hp).toBe(10 - 1);
    expect(shieldOf(s)!.attachedTo).toBe("hero:p1");
    expect(cwKeyword(s, s.villain, "Retaliate")).toBe(0);
    stack(s, ADVANCE);
    // The first player orders the Forced Responses: retaliate first.
    s = settle(
      native(s, { type: "villainActivate", actorId: "p1" }),
      (v) => v.prompt?.options.find((o) => o.id === "retaliate")?.id,
    );
    // His 2 ATK hit Spider-Man, whose shield retaliated for 1.
    expect(s.player.hp).toBe(10 - 1 - 2);
    expect(s.villain.hp).toBe(hp - 3);
    expect(shieldOf(s)!.id).toBe(shield.id);
    expect(shieldOf(s)!.attachedTo).toBe(s.villain.id);
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
  it("attacks against the shield's character lose piercing", () => {
    let s = started({
      villain: CA,
      modules: ["namor_modular", "new_avengers", "secret_avengers"],
    });
    attach(s, SHIELD, "hero:p1");
    const namor = engage(s, NAMOR);
    attach(s, TRIDENT, namor.id);
    expect(cwKeyword(s, namor, "Piercing")).toBe(0);
    s.player.tough = true;
    s.player.toughCards = 1;
    stack(s, ADVANCE);
    s = settle(native(s, { type: "enemyAttack", id: namor.id, actorId: "p1" }));
    // Tough prevents the Trident's 2 ATK: no piercing against the shield.
    expect(s.player.hp).toBe(10);
    expect(s.player.tough).toBe(false);
    // The shield's retaliate 1.
    expect(s.minions.find((p) => p.id === namor.id)!.damage).toBe(1);
    exact(s);
  });
  it("Captain America's Helmet gives stalwart; after a basic attack a hero discards it for 3 resources of one type", () => {
    let s = started({ villain: CA });
    const helmet = attach(s, CAP_HELMET);
    expect(cwKeyword(s, s.villain, "Stalwart")).toBe(1);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    const cards = [
      resource(s, "energy"),
      resource(s, "energy"),
      resource(s, "energy"),
    ];
    s.player.hand.push(...cards);
    s = command(s, { type: "BASIC", action: "attack" });
    s = settle(
      s,
      (v) =>
        v.prompt?.title === "Captain America's Helmet"
          ? `${helmet.id}:energy`
          : undefined,
      true,
    );
    s = settle(pay(s, cards));
    expect(s.attachments.some((p) => p.id === helmet.id)).toBe(false);
    exact(s);
  });
  it("Super-Soldier Serum: +2 ATK, his attack gains overkill, and it is discarded after the attack", () => {
    let s = started({ villain: CA });
    const serum = attach(s, SERUM);
    const cat = playerCard(s, "01002");
    cat.damage = 1;
    s.player.inPlay.push(cat);
    stack(s, ADVANCE);
    s = settle(
      native(s, {
        type: "enemyAttack",
        id: s.villain.id,
        originalTarget: cat.id,
        actorId: "p1",
      }),
    );
    // 4 ATK against Black Cat's last hit point: 3 overkill damage.
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.player.hp).toBe(10 - 3);
    expect(s.attachments.some((p) => p.id === serum.id)).toBe(false);
    exact(s);
  });
  it("Shield Block: a tough status card with the shield on him, otherwise the shield; and a facedown boost card", () => {
    let s = started({ villain: CA });
    attach(s, SHIELD);
    s = settle(reveal(s, BLOCK));
    expect(s.villain.tough).toBe(true);
    expect(stored(s)).toBe(1);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    shieldOf(s)!.attachedTo = "hero:p1";
    s = settle(reveal(s, BLOCK));
    expect(shieldOf(s)!.attachedTo).toBe(s.villain.id);
    expect(s.villain.tough).toBe(true);
    expect(stored(s)).toBe(2);
    exact(s);
  });
  it("Shield Toss: 2 damage to each character you control with the shield on him, otherwise the shield; he schemes against an alter-ego", () => {
    let s = started({ villain: CA });
    attach(s, SHIELD);
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, TOSS));
    expect(s.player.hp).toBe(10 - 2);
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    shieldOf(s)!.attachedTo = "hero:p1";
    s = settle(reveal(s, TOSS));
    expect(shieldOf(s)!.attachedTo).toBe(s.villain.id);
    expect(s.villain.tough).toBe(true);
    s.player.form = "alter";
    stack(s, ADVANCE);
    s = settle(reveal(s, TOSS));
    expect(s.scheme.threat).toBe(1);
    exact(s);
  });
  it("Heroic Strike: his attack stuns the character it damages, or an alter-ego discards an ally or upgrade", () => {
    let s = started({ villain: CA });
    stack(s, ADVANCE);
    s = settle(reveal(s, STRIKE));
    expect(s.player.hp).toBe(10 - 2);
    expect(s.player.stunned).toBe(true);
    s.player.stunned = false;
    s.player.stunCards = 0;
    s.player.form = "alter";
    const cat = playerCard(s, "01002");
    const shooter = playerCard(s, "01008");
    s.player.inPlay.push(cat, shooter);
    s = settle(reveal(s, STRIKE), (v) =>
      v.prompt?.title === "Heroic Strike" ? shooter.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === shooter.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === cat.id)).toBe(true);
    exact(s);
  });
  it("Fearless Determination's When Defeated returns the shield, and he activates against the defeating player", () => {
    let s = started({ villain: CA });
    attach(s, SHIELD, "hero:p1");
    const scheme = take(s, FEARLESS);
    scheme.counters = 1;
    s.sideSchemes.push(scheme);
    stack(s, ADVANCE);
    s = settle(native(s, { type: "thwart", target: scheme.id, amount: 1 }));
    expect(shieldOf(s)!.attachedTo).toBe(s.villain.id);
    expect(s.villain.tough).toBe(true);
    expect(s.player.hp).toBe(10 - 2);
    exact(s);
  });
});

describe("Civil War: the Resistance main schemes", () => {
  it("Open Rebellion takes 1 threat when a player reveals a treachery, once per phase per player", () => {
    let s = started({ villain: CA, one: REBELLION });
    s.scheme = { code: REBELLION, threat: 0, index: 0 };
    s.player.form = "alter";
    s = settle(reveal(s, STRIKE));
    expect(s.scheme.threat).toBe(1);
    s = settle(reveal(s, STRIKE));
    expect(s.scheme.threat).toBe(1);
    exact(s);
  });
  it("Rallying Call gives each minion guard; Going Underground makes the enemy leader steady", () => {
    let s = started({ villain: CA, one: RALLYING });
    s.scheme = { code: RALLYING, threat: 0, index: 0 };
    const falcon = engage(s, FALCON);
    expect(cwKeyword(s, falcon, "Guard")).toBe(1);
    s.scheme = { code: UNDERGROUND, threat: 0, index: 0 };
    expect(cwKeyword(s, falcon, "Guard")).toBe(0);
    expect(cwKeyword(s, s.villain, "Steady")).toBe(1);
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    expect(s.villain.stunCards).toBe(2);
    exact(s);
  });
  it("Secret Avengers: the enemy leader gets +1 ATK while attacking, +2 if undefended", () => {
    let s = started({ villain: CA, two: SECRET_STAGE });
    s.scheme = { code: SECRET_STAGE, threat: 0, index: 1 };
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.hp).toBe(10 - 4);
    s.player.exhausted = false;
    stack(s, ADVANCE);
    // Defended by Spider-Man's 3 DEF: 2 + 1 ATK.
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.options.some((o) => o.id === "hero") ? "hero" : undefined,
    );
    expect(s.player.hp).toBe(10 - 4);
    exact(s);
  });
  it("advances to Neighborhood Protectors, which deals side schemes facedown", () => {
    let s = started({ villain: CA, players: 2 });
    s = settle(native(s, { type: "threat", target: "main", amount: 14 }));
    expect(s.scheme).toMatchObject({ code: PROTECTORS, index: 1 });
    expect(
      s.encounter.dealt
        .filter((p) => card(p).type_code === "side_scheme")
        .map((p) => p.dealtTo)
        .sort(),
    ).toEqual(["p1", "p2"]);
    exact(s);
  });
  it("Guerilla Warfare: 1 threat after each status card placed on the enemy leader", () => {
    let s = started({ villain: CA, two: GUERILLA });
    s.scheme = { code: GUERILLA, threat: 0, index: 1 };
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    expect(s.scheme.threat).toBe(1);
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "confused" }),
    );
    expect(s.scheme.threat).toBe(2);
    exact(s);
  });
  it("Superhero Jailbreak: after step 1 each player discards the top encounter card, and a minion enters play", () => {
    let s = started({ villain: CA, two: JAILBREAK, players: 2 });
    s.scheme = { code: JAILBREAK, threat: 0, index: 1 };
    stack(s, FALCON, ADVANCE);
    s = settle(native(s, { type: "villainStepOne", actorId: "p1" }));
    expect(s.minions.find((p) => p.code === FALCON)?.engagedWith).toBe("p1");
    expect(s.encounter.discard.some((p) => p.code === ADVANCE)).toBe(true);
    exact(s);
  });
});

describe("Civil War: New Avengers and Secret Avengers", () => {
  it("Falcon, Hercules and Goliath's boosts: a status, or 2 more boost icons when it was already there", () => {
    let s = started({ villain: CA });
    stack(s, FALCON);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.confused).toBe(true);
    expect(s.player.hp).toBe(10 - 2);
    stack(s, FALCON);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Already confused: Falcon gains 2 boost icons.
    expect(s.player.hp).toBe(10 - 2 - 4);
    stack(s, GOLIATH);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.villain.tough).toBe(true);
    stack(s, HERCULES);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.stunned).toBe(true);
    exact(s);
  });
  it("a defeated Resistance Avenger becomes the villain's facedown boost card", () => {
    let s = started({ villain: CA });
    const falcon = engage(s, FALCON);
    s = settle(native(s, { type: "damage", target: falcon.id, amount: 3 }));
    expect(s.encounter.storedBoosts?.map((p) => p.id)).toEqual([falcon.id]);
    exact(s);
  });
  it("Freedom Fighters resolves the Boost ability of each minion in play, or gains surge", () => {
    let s = started({ villain: CA });
    engage(s, HERCULES);
    engage(s, FALCON);
    s = settle(reveal(s, FREEDOM));
    expect(s.player.stunned).toBe(true);
    expect(s.player.confused).toBe(true);
    exact(s);
    let t = started({ villain: CA });
    t = settle(reveal(t, FREEDOM));
    // No minion: it gains surge, and the next card is dealt facedown.
    expect(t.encounter.dealt).toHaveLength(1);
    exact(t);
  });
  it("Freedom Fighters skips a Boost ability written for the boost card itself and resolves self-contained ones", () => {
    let s = started({
      villain: CA,
      modules: ["masters_of_evil", "band_of_badoon", "new_avengers"],
    });
    // Tiger Shark: give the villain a tough status card.
    const shark = engage(s, "01131");
    const falcon = engage(s, FALCON);
    // Badoon Grunt: "Put Badoon Grunt into play engaged with you."
    const grunt = engage(s, "16118");
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    s.villain.tough = false;
    s.villain.toughCards = 0;
    s.player.confused = false;
    s.player.confuseCards = 0;
    s = settle(reveal(s, FREEDOM));
    expect(s.villain.tough).toBe(true);
    expect(s.player.confused).toBe(true);
    // Each minion stays in play exactly once.
    expect(s.minions.filter((p) => p.id === shark.id)).toHaveLength(1);
    expect(s.minions.filter((p) => p.id === falcon.id)).toHaveLength(1);
    expect(s.minions.filter((p) => p.id === grunt.id)).toHaveLength(1);
    exact(s);
  });
  it("Black Panther's boost exhausts each upgrade; Spectrum's exhausts a character you choose", () => {
    let s = started({ villain: CA });
    const shooter = playerCard(s, "01008");
    const webbed = playerCard(s, "01009");
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(shooter, webbed, cat);
    stack(s, PANTHER);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(
      s.player.inPlay
        .filter((p) => card(p).type_code === "upgrade")
        .every((p) => p.exhausted),
    ).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.exhausted).toBe(false);
    stack(s, SPECTRUM);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.title === "Spectrum" ? cat.id : undefined,
    );
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.exhausted).toBe(true);
    exact(s);
  });
  it("Switching Sides discards an ally you control, or gains surge", () => {
    let s = started({ villain: CA });
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, SWITCHING));
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.encounter.dealt).toHaveLength(0);
    s = settle(reveal(s, SWITCHING));
    expect(s.encounter.dealt).toHaveLength(1);
    exact(s);
  });
  it("New Avengers shuffles the minions of the discard pile back; Secret Avengers gives the villain a card of the top 5", () => {
    let s = started({ villain: CA });
    const falcon = take(s, FALCON);
    s.encounter.discard.push(falcon);
    const scheme = take(s, NEW_AVENGERS);
    scheme.counters = 1;
    s.sideSchemes.push(scheme);
    s = settle(native(s, { type: "thwart", target: scheme.id, amount: 1 }));
    expect(s.encounter.deck.some((p) => p.id === falcon.id)).toBe(true);
    const secret = take(s, SECRET_SCHEME);
    secret.counters = 1;
    s.sideSchemes.push(secret);
    const second = s.encounter.deck[1];
    s = settle(
      native(s, { type: "thwart", target: secret.id, amount: 1 }),
      (v) =>
        v.prompt?.title === "Secret Avengers"
          ? v.prompt.options[1].id
          : undefined,
    );
    expect(s.encounter.storedBoosts?.map((p) => p.id)).toEqual([second.id]);
    exact(s);
  });
});

describe("Civil War: Namor and the Atlanteans", () => {
  const modules = ["namor_modular", "atlanteans", "new_avengers"];
  it("Namor activates against you as he arrives; Ruler of Atlantis keeps the Atlantis minions from taking damage", () => {
    let s = started({ villain: CA, modules });
    stack(s, ADVANCE);
    s = settle(reveal(s, NAMOR));
    const namor = s.minions.find((p) => p.code === NAMOR)!;
    expect(namor.tough).toBe(true);
    expect(s.player.hp).toBe(10 - 1);
    const ruler = take(s, RULER);
    ruler.counters = 3;
    s.sideSchemes.push(ruler);
    const guard = engage(s, GUARD);
    s = settle(native(s, { type: "damage", target: guard.id, amount: 2 }));
    expect(s.minions.find((p) => p.id === guard.id)!.damage).toBe(0);
    exact(s);
  });
  it("Neptune's Trident and Horn of Proteus attach to Namor, otherwise the villain, and leave for their Hero Actions", () => {
    let s = started({ villain: CA, modules });
    s = settle(reveal(s, TRIDENT));
    expect(s.attachments.find((p) => p.code === TRIDENT)?.attachedTo).toBe(
      s.villain.id,
    );
    const namor = engage(s, NAMOR);
    s = settle(reveal(s, HORN));
    const horn = s.attachments.find((p) => p.code === HORN)!;
    expect(horn.attachedTo).toBe(namor.id);
    // Horn of Proteus: when Namor schemes, he gets a tough status card.
    s.player.form = "alter";
    s = settle(native(s, { type: "enemyScheme", id: namor.id, actorId: "p1" }));
    expect(s.minions.find((p) => p.id === namor.id)!.tough).toBe(true);
    s.player.form = "hero";
    const mental = resource(s, "mental");
    const physical = resource(s, "physical");
    s.player.hand.push(mental, physical);
    s = command(s, { type: "ABILITY", id: horn.id, action: "discard" });
    s = settle(pay(s, [mental, physical]));
    expect(s.attachments.some((p) => p.id === horn.id)).toBe(false);
    exact(s);
  });
  it("Imperius Rex! has Namor activate, otherwise the villain; its boost adds a boost card", () => {
    let s = started({ villain: CA, modules });
    stack(s, ADVANCE);
    s = settle(reveal(s, IMPERIUS));
    expect(s.player.hp).toBe(10 - 2);
    stack(s, IMPERIUS, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Imperius Rex!'s 1 boost icon and an Advance as the additional card.
    expect(s.player.hp).toBe(10 - 2 - 3);
    exact(s);
  });
  it("Atlantean Guard, Atlanteans and Atlantis Attacks discard your top cards", () => {
    let s = started({ villain: CA, modules, players: 2 });
    const top3 = s.player.deck.slice(0, 3);
    s = settle(reveal(s, GUARD));
    expect(s.player.discard.map((p) => p.id)).toEqual(
      expect.arrayContaining(top3.map((p) => p.id)),
    );
    const next3 = s.player.deck.slice(0, 3);
    const types = new Set(next3.map((p) => card(p).type_code)).size;
    s.player.form = "alter";
    s = settle(reveal(s, ATLANTEANS));
    expect(s.scheme.threat).toBe(types);
    const top2 = s.player.deck.slice(0, 2);
    const accel = new Set(top2.map((p) => card(p).type_code)).size;
    s = settle(reveal(s, ATLANTIS_ATTACKS));
    expect(
      s.sideSchemes.find((p) => p.code === ATLANTIS_ATTACKS)!
        .accelerationTokens,
    ).toBe(accel);
    exact(s);
  });
});

const finesseOf = (s: GameState) =>
  s.attachments.find((p) => p.code === FINESSE);

describe("Civil War: Spider-Woman", () => {
  it("plays Spider-Woman I and II with Finesse, Self-propelled Glide and her preconstructed schemes", () => {
    let s = settle(setup({ villain: SW, one: REBELLION, two: PROTECTORS }));
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(s.villain.code).toBe("56168");
    expect(s.villain.hp).toBe(13);
    expect(s.civilWar).toMatchObject({
      leader: SW,
      codes: ["56168", "56169"],
      schemes: [REBELLION, PROTECTORS],
    });
    expect(finesseOf(s)?.attachedTo).toBe(s.villain.id);
    expect(s.sideSchemes.map((p) => p.code)).toContain(GLIDE);
    exact(s);
    const expert = settle(
      command(settle(setup({ villain: SW, difficulty: "expert" })), {
        type: "MULLIGAN",
        ids: [],
      }),
    );
    expect(expert.villain.code).toBe("56170");
    expect(expert.civilWar!.codes).toEqual(["56168", "56170", "56171"]);
    expect(finesseOf(expert)?.attachedTo).toBe(expert.villain.id);
    exact(expert);
  });
  it("Finesse gains a skill counter for each treachery (3 at most); her attack gets +1 ATK for each and removes them", () => {
    let s = started({ villain: SW });
    attach(s, FINESSE);
    for (let i = 0; i < 4; i++) {
      s = settle(reveal(s, SPECTACULAR));
      s.scheme.threat = 0;
    }
    expect(finesseOf(s)!.counters).toBe(3);
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.hp).toBe(10 - 2 - 3);
    expect(finesseOf(s)!.counters).toBe(0);
    exact(s);
  });
  it("Self-propelled Glide reduces the attack damage she takes by 1 per skill counter", () => {
    let s = started({ villain: SW });
    const finesse = attach(s, FINESSE);
    finesse.counters = 2;
    const glide = take(s, GLIDE);
    glide.counters = 3;
    s.sideSchemes.push(glide);
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp);
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    // Damage that is not from an attack is not reduced.
    expect(s.villain.hp).toBe(hp - 3);
    exact(s);
  });
  it("Contaminant Immunity is discarded instead of a stun or confuse, and she gets a tough status card", () => {
    let s = started({ villain: SW });
    const immunity = attach(s, IMMUNITY);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    expect(s.villain.stunned).toBe(false);
    expect(s.villain.tough).toBe(true);
    expect(s.attachments.some((p) => p.id === immunity.id)).toBe(false);
    exact(s);
  });
  it("Pheromones stuns and confuses you with 2 skill counters; its boost stuns you, otherwise confuses you", () => {
    let s = started({ villain: SW });
    attach(s, FINESSE);
    s = settle(reveal(s, PHEROMONES));
    expect(s.player.stunned).toBe(true);
    expect(s.player.confused).toBe(true);
    // Finesse's own interrupt and Pheromones' text.
    expect(finesseOf(s)!.counters).toBe(2);
    s.player.confused = false;
    s.player.confuseCards = 0;
    stack(s, PHEROMONES);
    s.player.form = "alter";
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Already stunned: the boost confuses instead.
    expect(s.player.confused).toBe(true);
    exact(s);
  });
  it("Venom Blast: her attack gains ranged, piercing and overkill for the counters it removed; it surges against an alter-ego", () => {
    let s = started({ villain: SW });
    const finesse = attach(s, FINESSE);
    finesse.counters = 3;
    s.player.tough = true;
    s.player.toughCards = 1;
    stack(s, ADVANCE);
    s = settle(reveal(s, VENOM_BLAST));
    // Piercing: the tough status card does not stop her 2 + 3 ATK.
    expect(s.player.tough).toBe(false);
    expect(s.player.hp).toBe(10 - 5);
    s.player.form = "alter";
    s = settle(reveal(s, VENOM_BLAST));
    expect(s.encounter.dealt).toHaveLength(1);
    exact(s);
  });
  it("Inconspicuous discards the highest-cost card you control or has her scheme; its boost counts your status cards", () => {
    let s = started({ villain: SW });
    const may = playerCard(s, "01006");
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(may, cat);
    const top = card(may).cost! >= card(cat).cost! ? may : cat;
    s = settle(reveal(s, INCONSPICUOUS), (v) =>
      v.prompt?.title === "Inconspicuous" ? top.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === top.id)).toBe(true);
    s.player.form = "alter";
    s.player.stunned = s.player.confused = true;
    s.player.stunCards = s.player.confuseCards = 1;
    stack(s, INCONSPICUOUS);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Her 1 SCH, Inconspicuous's printed icon and 2 for the status cards.
    expect(s.scheme.threat).toBe(1 + 1 + 2);
    exact(s);
  });
});

describe("Civil War: Spider-Man and the Defenders", () => {
  it("Spider-Man deals you Tangled Up without a target, then attacks the hero it holds; Tangled Up replaces the hero's next attack or thwart", () => {
    let s = started({ villain: SW });
    s = settle(reveal(s, SPIDER_MAN));
    const dealt = s.encounter.dealt.find((p) => p.code === TANGLED)!;
    expect(dealt.dealtTo).toBe("p1");
    s.encounter.dealt = s.encounter.dealt.filter((p) => p.id !== dealt.id);
    delete dealt.dealtTo;
    s.encounter.discard.push(dealt);
    s = settle(reveal(s, TANGLED));
    expect(s.attachments.find((p) => p.code === TANGLED)?.attachedTo).toBe(
      "hero:p1",
    );
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp);
    expect(s.attachments.some((p) => p.code === TANGLED)).toBe(false);
    exact(s);
  });
  it("Tangled Up discards itself even under Powerful Enchantments, which stops only players", () => {
    let s = started({ villain: SW });
    const enchantments = makePiece(s, "25030");
    enchantments.counters = 2;
    s.sideSchemes.push(enchantments);
    const tangled = attach(s, TANGLED, "hero:p1");
    s.scheme.threat = 3;
    const hp = s.villain.hp;
    s = settle(
      command(s, { type: "BASIC", action: "thwart" }),
      (v) => v.prompt?.options.find((o) => o.id === "main")?.id,
    );
    // The thwart does not happen.
    expect(s.scheme.threat).toBe(3);
    expect(s.attachments.some((p) => p.id === tangled.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === tangled.id)).toBe(true);
    expect(s.villain.hp).toBe(hp);
  });
  it("Spectacular!, Neighborhood Hero, Luke Cage and Jessica Jones", () => {
    let s = started({ villain: SW, players: 2 });
    s = settle(reveal(s, SPECTACULAR));
    expect(s.scheme.threat).toBe(2);
    s = settle(reveal(s, NEIGHBORHOOD));
    expect(s.sideSchemes.find((p) => p.code === NEIGHBORHOOD)!.counters).toBe(
      2 + 4,
    );
    s = settle(reveal(s, CAGE));
    expect(s.player.stunned).toBe(true);
    s = settle(reveal(s, JONES));
    expect(s.player.confused).toBe(true);
    exact(s);
  });
  it("Protect the Innocent toughens the villain and each minion, surging if he already was", () => {
    let s = started({ villain: SW });
    const cage = engage(s, CAGE);
    s = settle(reveal(s, PROTECT));
    expect(s.villain.tough).toBe(true);
    expect(s.minions.find((p) => p.id === cage.id)!.tough).toBe(true);
    expect(s.encounter.dealt).toHaveLength(0);
    s = settle(reveal(s, PROTECT));
    expect(s.encounter.dealt).toHaveLength(1);
    exact(s);
  });
  it("Street Defenders activates each minion, otherwise the villain without a boost card; The Defenders gives guard", () => {
    let s = started({ villain: SW });
    stack(s, PROTECT);
    s = settle(reveal(s, STREET));
    // No minion: the villain attacks without a boost card.
    expect(s.player.hp).toBe(10 - 2);
    expect(s.encounter.deck[0].code).toBe(PROTECT);
    const cage = engage(s, CAGE);
    s = settle(reveal(s, STREET));
    expect(s.player.hp).toBe(10 - 2 - 2);
    const defenders = take(s, DEFENDERS);
    defenders.counters = 3;
    s.sideSchemes.push(defenders);
    expect(
      cwKeyword(
        s,
        s.minions.find((p) => p.id === cage.id)!,
        "Guard",
      ),
    ).toBe(1);
    exact(s);
  });
});

describe("Civil War: Hell's Kitchen and Cloak and Dagger", () => {
  const modules = ["hells_kitchen", "cloak_and_dagger_modular", "defenders"];
  it("Daredevil has the enemy team exhaust a character; Iron Fist activates against you", () => {
    let s = started({ villain: SW, modules });
    let text = "";
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, DAREDEVIL_MINION), (v) => {
      if (v.prompt?.title !== "Daredevil") return undefined;
      text = v.prompt.text;
      return cat.id;
    });
    expect(text).toMatch(/Grim rule/);
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.exhausted).toBe(true);
    s = settle(reveal(s, IRON_FIST));
    expect(s.player.hp).toBe(10 - 3);
    exact(s);
  });
  it("Resistance Fighter attaches to a minion: +4 hit points and stalwart, or surges without one", () => {
    let s = started({ villain: SW, modules });
    s = settle(reveal(s, FIGHTER));
    expect(s.encounter.dealt).toHaveLength(1);
    let t = started({ villain: SW, modules });
    const cage = engage(t, CAGE);
    t = settle(reveal(t, FIGHTER));
    expect(t.attachments.find((p) => p.code === FIGHTER)?.attachedTo).toBe(
      cage.id,
    );
    const live = t.minions.find((p) => p.id === cage.id)!;
    expect(pieceHP(t, live)).toBe(4 + 4);
    expect(cwKeyword(t, live, "Stalwart")).toBe(1);
    exact(t);
  });
  it("Defend Hell's Kitchen keeps its threat while a Defender minion is in play", () => {
    let s = started({ villain: SW, modules });
    const scheme = take(s, HELLS_KITCHEN);
    scheme.counters = 3;
    s.sideSchemes.push(scheme);
    const iron = engage(s, IRON_FIST);
    s = settle(native(s, { type: "thwart", target: scheme.id, amount: 2 }));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)!.counters).toBe(3);
    s = settle(native(s, { type: "damage", target: iron.id, amount: 4 }));
    s = settle(native(s, { type: "thwart", target: scheme.id, amount: 2 }));
    expect(s.sideSchemes.find((p) => p.id === scheme.id)!.counters).toBe(1);
    exact(s);
  });
  it("Cloak, Dagger, Darkforce, Lightforce and Cloak and Dagger", () => {
    let s = started({ villain: SW, modules });
    s.villain.hp -= 8;
    const hp = s.villain.hp;
    s = settle(reveal(s, CLOAK));
    expect(s.scheme.threat).toBe(2);
    s = settle(reveal(s, DAGGER));
    expect(s.villain.hp).toBe(hp + 2);
    expect(s.player.hp).toBe(10 - 2);
    s = settle(reveal(s, DARKFORCE));
    expect(s.attachments.find((p) => p.code === DARKFORCE)?.attachedTo).toBe(
      s.villain.id,
    );
    expect(s.villain.tough).toBe(true);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    s = settle(reveal(s, LIGHTFORCE));
    expect(s.villain.hp).toBe(hp + 5);
    expect(s.player.hp).toBe(10 - 2 - 3);
    const scheme = take(s, CLOAK_SCHEME);
    scheme.counters = 1;
    s.sideSchemes.push(scheme);
    s = settle(native(s, { type: "thwart", target: scheme.id, amount: 1 }));
    expect(s.villain.hp).toBe(hp + 8);
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
  it("Cloak's boost reveals him with Dagger in play, otherwise places 1 threat", () => {
    let s = started({ villain: SW, modules });
    s.player.form = "alter";
    stack(s, CLOAK);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Her 1 SCH, Cloak's 1 threat from his boost.
    expect(s.scheme.threat).toBe(1 + 1);
    engage(s, DAGGER);
    s.scheme.threat = 0;
    stack(s, CLOAK);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.minions.some((p) => p.code === CLOAK)).toBe(true);
    exact(s);
  });
});

const strengthOf = (s: GameState) =>
  s.attachments.find((p) => p.code === SUPERHUMAN);
const threatOn = (s: GameState, id: string) =>
  s.sideSchemes.find((p) => p.id === id)!.counters;

describe("Civil War: She-Hulk", () => {
  it("plays She-Hulk I and II with Superhuman Strength, Legal Practice and her preconstructed schemes", () => {
    let s = settle(setup({ villain: SH, one: ENFORCE, two: MIGHTY_STAGE }));
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(s.villain.code).toBe("57001");
    expect(s.villain.hp).toBe(16);
    expect(s.civilWar).toMatchObject({
      leader: SH,
      codes: ["57001", "57002"],
      schemes: [ENFORCE, MIGHTY_STAGE],
    });
    expect(strengthOf(s)?.attachedTo).toBe(s.villain.id);
    expect(s.sideSchemes.map((p) => p.code)).toContain(PRACTICE);
    // Enforce the Law: the enemy leader gains steady.
    expect(cwKeyword(s, s.villain, "Steady")).toBe(1);
    exact(s);
    const expert = settle(
      command(settle(setup({ villain: SH, difficulty: "expert" })), {
        type: "MULLIGAN",
        ids: [],
      }),
    );
    expect(expert.villain.code).toBe("57003");
    expect(expert.villain.hp).toBe(20);
    expect(expert.civilWar!.codes).toEqual(["57001", "57003", "57004"]);
    expect(strengthOf(expert)?.attachedTo).toBe(expert.villain.id);
    exact(expert);
    expect(VILLAINS.find((v) => v.id === SH)).toMatchObject({
      codes: SH_STAGES,
      schemes: [ENFORCE, MIGHTY_STAGE],
      fixedSets: ["she_hulk_leader"],
      moduleCount: 3,
      defaultModules: [
        "shield_ops",
        "thunderbolts_modular",
        "taskmaster_modular",
      ],
    });
  });
  it("offers Synthezoid Smackdown's schemes to every Registration leader; only She-Hulk draws them at random", () => {
    for (const id of [CW_IRON_MAN_ID, CM, SH]) {
      expect(cwSchemeChoices(id)!.stageOne).toContain(ENFORCE);
      expect(cwSchemeChoices(id)!.stageTwo).toContain(MIGHTY_STAGE);
    }
    expect(cwSchemeChoices(CA)!.stageOne).not.toContain(ENFORCE);
    const chosen = setup({ one: ENFORCE, two: MIGHTY_STAGE });
    expect(chosen.civilWar!.schemes).toEqual([ENFORCE, MIGHTY_STAGE]);
    const picks = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const s = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: SH,
        seed,
        pacing: "expert",
      });
      picks.add(s.civilWar!.schemes[0]).add(s.civilWar!.schemes[1]);
    }
    expect(picks.size).toBe(10);
    expect(picks).toContain(ENFORCE);
    expect(picks).toContain(MIGHTY_STAGE);
  });
  it("Superhuman Strength: +2 ATK, her attack gains overkill, and it is discarded after the attack", () => {
    let s = started({ villain: SH });
    const strength = attach(s, SUPERHUMAN);
    expect(enemyStats(s, s.villain).attack).toBe(2 + 2);
    const cat = playerCard(s, "01002");
    cat.damage = 1;
    s.player.inPlay.push(cat);
    stack(s, ADVANCE);
    s = settle(
      native(s, {
        type: "enemyAttack",
        id: s.villain.id,
        originalTarget: cat.id,
        actorId: "p1",
      }),
    );
    // 4 ATK against Black Cat's last hit point: 3 overkill damage.
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.player.hp).toBe(10 - 3);
    expect(s.attachments.some((p) => p.id === strength.id)).toBe(false);
    // Its boost reveals it: it attaches and is spent on this attack.
    stack(s, SUPERHUMAN);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.hp).toBe(10 - 3 - 4);
    expect(strengthOf(s)).toBeUndefined();
    exact(s);
  });
  it("Focused Rage: +1 SCH and stalwart; it is discarded after she schemes", () => {
    let s = started({ villain: SH });
    const rage = attach(s, RAGE);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    expect(cwKeyword(s, s.villain, "Stalwart")).toBe(1);
    // An attack does not spend it.
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.attachments.some((p) => p.id === rage.id)).toBe(true);
    s.player.form = "alter";
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.scheme.threat).toBe(1 + 1);
    expect(s.attachments.some((p) => p.id === rage.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === rage.id)).toBe(true);
    exact(s);
  });
  it("deals 1 damage to an alter-ego changing to hero form; only Legal Practice's own response removes its threat", () => {
    let s = started({ villain: SH });
    const practice = scheme(s, PRACTICE, 5);
    s = settle(native(s, { type: "thwart", target: practice.id, amount: 2 }));
    expect(threatOn(s, practice.id)).toBe(5);
    s.player.form = "alter";
    s.player.flipped = false;
    s = settle(command(s, { type: "FLIP" }));
    expect(s.player.form).toBe("hero");
    expect(s.player.hp).toBe(10 - 1);
    s.player.flipped = false;
    s = settle(command(s, { type: "FLIP" }), (v) =>
      v.prompt?.title === "Legal Practice" ? "yes" : undefined,
    );
    // Changing to alter-ego form costs no damage.
    expect(s.player.hp).toBe(10 - 1);
    expect(s.player.exhausted).toBe(true);
    expect(threatOn(s, practice.id)).toBe(2);
    // An exhausted identity cannot pay the cost.
    s.player.flipped = false;
    s = settle(command(s, { type: "FLIP" }));
    expect(s.player.hp).toBe(10 - 2);
    s.player.flipped = false;
    let offered = false;
    s = settle(command(s, { type: "FLIP" }), (v) => {
      if (v.prompt?.title === "Legal Practice") offered = true;
      return undefined;
    });
    expect(offered).toBe(false);
    expect(threatOn(s, practice.id)).toBe(2);
    exact(s);
  });
  it("One-Two Punch: she attacks a hero or schemes against an alter-ego, then gets a tough status card", () => {
    let s = started({ villain: SH });
    stack(s, ADVANCE);
    s = settle(reveal(s, ONE_TWO));
    expect(s.player.hp).toBe(10 - 2);
    expect(s.villain.tough).toBe(true);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    s.player.form = "alter";
    stack(s, ADVANCE);
    s = settle(reveal(s, ONE_TWO));
    expect(s.scheme.threat).toBe(1);
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
  it("Ground Stomp exhausts each character you control or surges; its boost exhausts the character you choose", () => {
    let s = started({ villain: SH });
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, STOMP));
    expect(s.player.exhausted).toBe(true);
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.exhausted).toBe(true);
    expect(s.encounter.dealt).toHaveLength(0);
    s = settle(reveal(s, STOMP));
    expect(s.encounter.dealt).toHaveLength(1);
    for (const p of [...s.encounter.dealt]) toDiscard(s, p);
    s.player.exhausted = false;
    s.player.inPlay.find((p) => p.id === cat.id)!.exhausted = false;
    s.player.form = "alter";
    stack(s, STOMP);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.title === "Ground Stomp" ? cat.id : undefined,
    );
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.exhausted).toBe(true);
    expect(s.player.exhausted).toBe(false);
    exact(s);
  });
  it("Gamma Slam discards your highest-cost ally or support for that much threat, or surges", () => {
    let s = started({ villain: SH });
    const may = playerCard(s, "01006");
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(may, cat);
    s = settle(reveal(s, SLAM));
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.scheme.threat).toBe(card(cat).cost!);
    s = settle(reveal(s, SLAM));
    expect(s.player.discard.some((p) => p.id === may.id)).toBe(true);
    expect(s.scheme.threat).toBe(card(cat).cost! + card(may).cost!);
    expect(s.encounter.dealt).toHaveLength(0);
    s = settle(reveal(s, SLAM));
    expect(s.encounter.dealt).toHaveLength(1);
    exact(s);
  });
  it("Enforce the Law makes her steady; Mighty Avengers gives her +1 ATK while attacking, +2 if undefended", () => {
    let s = started({ villain: SH, one: ENFORCE, two: MIGHTY_STAGE });
    expect(s.scheme.code).toBe(ENFORCE);
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    s = settle(
      native(s, { type: "status", target: s.villain.id, status: "stunned" }),
    );
    expect(s.villain.stunCards).toBe(2);
    s.villain.stunned = false;
    s.villain.stunCards = 0;
    s.scheme = { code: MIGHTY_STAGE, threat: 0, index: 1 };
    expect(cwKeyword(s, s.villain, "Steady")).toBe(0);
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.hp).toBe(10 - 4);
    s.player.exhausted = false;
    stack(s, ADVANCE);
    // Defended by Spider-Man's 3 DEF: 2 + 1 ATK.
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.options.some((o) => o.id === "hero") ? "hero" : undefined,
    );
    expect(s.player.hp).toBe(10 - 4);
    exact(s);
  });
});

describe("Civil War: S.H.I.E.L.D. Ops and Thunderbolts", () => {
  it("S.H.I.E.L.D. Operator places 2 threat; Strategic Overwatch toughens the villain and each minion, and its boost the activating enemy", () => {
    let s = started({ villain: SH });
    s = settle(reveal(s, OPERATOR));
    expect(s.scheme.threat).toBe(2);
    const operator = s.minions.find((p) => p.code === OPERATOR)!;
    expect(cwKeyword(s, operator, "Patrol")).toBe(0);
    s = settle(reveal(s, OVERWATCH));
    expect(s.villain.tough).toBe(true);
    expect(s.minions.find((p) => p.id === operator.id)!.tough).toBe(true);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    stack(s, OVERWATCH);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.villain.tough).toBe(true);
    exact(s);
  });
  it("Homeland Security gives surge to the first minion revealed each round", () => {
    let s = started({ villain: SH });
    scheme(s, HOMELAND_SECURITY, 3);
    s = settle(reveal(s, OPERATOR));
    expect(s.encounter.dealt).toHaveLength(1);
    for (const p of [...s.encounter.dealt]) toDiscard(s, p);
    s = settle(reveal(s, OPERATOR));
    expect(s.encounter.dealt).toHaveLength(0);
    s.round += 1;
    s = settle(reveal(s, OPERATOR));
    expect(s.encounter.dealt).toHaveLength(1);
    exact(s);
  });
  it("Rapid Response and Justice Like Lightning resolve as the Civil War box's cards", () => {
    let s = started({ villain: SH });
    stack(s, ADVANCE, OPERATOR);
    s = settle(reveal(s, RAPID_REPRINT));
    expect(s.player.hp).toBe(10 - 2);
    let t = started({ villain: SH });
    stack(t, ADVANCE);
    t = settle(reveal(t, JUSTICE_REPRINT));
    // No minion: She-Hulk attacks without a boost card.
    expect(t.player.hp).toBe(10 - 2);
    expect(t.encounter.deck[0].code).toBe(ADVANCE);
    exact(s);
    exact(t);
  });
  it("Atlas stuns you, Songbird confuses you and Penance deals damage to a character you control, as they arrive and as boosts", () => {
    let s = started({ villain: SH });
    s = settle(reveal(s, ATLAS));
    expect(s.player.stunned).toBe(true);
    s = settle(reveal(s, SONGBIRD));
    expect(s.player.confused).toBe(true);
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, PENANCE), (v) =>
      v.prompt?.title === "Penance" ? "hero" : undefined,
    );
    expect(s.player.hp).toBe(10 - 2);
    s.player.stunned = s.player.confused = false;
    s.player.stunCards = s.player.confuseCards = 0;
    s.player.form = "alter";
    stack(s, PENANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.title === "Penance" ? cat.id : undefined,
    );
    expect(s.player.inPlay.find((p) => p.id === cat.id)!.damage).toBe(1);
    stack(s, SONGBIRD);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.confused).toBe(true);
    exact(s);
  });
  it("The Thunderbolts keeps its threat while a Thunderbolt minion is in play", () => {
    let s = started({ villain: SH });
    const bolts = scheme(s, THUNDERBOLTS, 3);
    const songbird = engage(s, SONGBIRD);
    s = settle(native(s, { type: "thwart", target: bolts.id, amount: 2 }));
    expect(threatOn(s, bolts.id)).toBe(3);
    s = settle(native(s, { type: "damage", target: songbird.id, amount: 3 }));
    s = settle(native(s, { type: "thwart", target: bolts.id, amount: 2 }));
    expect(threatOn(s, bolts.id)).toBe(1);
    exact(s);
  });
});

describe("Civil War: Taskmaster and Deadly Duo", () => {
  it("Taskmaster activates against you; his Sword gives piercing and his Shield takes 1 from each damage", () => {
    let s = started({ villain: SH });
    stack(s, ADVANCE, ADVANCE);
    s = settle(reveal(s, TASKMASTER));
    // Villainous: an Advance as his boost card, then his 1 ATK.
    expect(s.player.hp).toBe(10 - 1);
    const tm = s.minions.find((p) => p.code === TASKMASTER)!;
    s = settle(reveal(s, SWORD));
    expect(s.attachments.find((p) => p.code === SWORD)?.attachedTo).toBe(tm.id);
    s = settle(reveal(s, TM_SHIELD));
    expect(s.attachments.find((p) => p.code === TM_SHIELD)?.attachedTo).toBe(
      tm.id,
    );
    const live = () => s.minions.find((p) => p.id === tm.id)!;
    live().tough = false;
    live().toughCards = 0;
    s = settle(native(s, { type: "damage", target: tm.id, amount: 3 }));
    expect(live().damage).toBe(2);
    s.player.tough = true;
    s.player.toughCards = 1;
    stack(s, ADVANCE);
    s = settle(
      native(s, {
        type: "cw:activate-against",
        id: tm.id,
        playerId: "p1",
        actorId: "p1",
      }),
    );
    // Piercing: the tough status card does not stop his 1 + 1 ATK.
    expect(s.player.tough).toBe(false);
    expect(s.player.hp).toBe(10 - 1 - 2);
    exact(s);
  });
  it("Taskmaster's Sword and Shield attach to the villain without him, and leave for their Hero Actions", () => {
    let s = started({ villain: SH });
    s = settle(reveal(s, SWORD));
    const sword = s.attachments.find((p) => p.code === SWORD)!;
    expect(sword.attachedTo).toBe(s.villain.id);
    expect(enemyStats(s, s.villain).attack).toBe(2 + 1);
    s = settle(reveal(s, TM_SHIELD));
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    const hp = s.villain.hp;
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    expect(s.villain.hp).toBe(hp - 2);
    const mental = resource(s, "mental");
    const physical = resource(s, "physical");
    s.player.hand.push(mental, physical);
    s = command(s, { type: "ABILITY", id: sword.id, action: "discard" });
    s = settle(pay(s, [mental, physical]));
    expect(s.attachments.some((p) => p.id === sword.id)).toBe(false);
    exact(s);
  });
  it("Mimicked Move and Taskmaster's Academy give the villain a tough status card and a facedown boost card; Mimicked Move's boost adds a boost card", () => {
    let s = started({ villain: SH });
    engage(s, TASKMASTER);
    s = settle(reveal(s, MIMICKED));
    expect(s.villain.tough).toBe(true);
    expect(stored(s)).toBe(1);
    s.villain.tough = false;
    s.villain.toughCards = 0;
    const academy = scheme(s, ACADEMY, 1);
    s = settle(native(s, { type: "thwart", target: academy.id, amount: 1 }));
    expect(s.sideSchemes.some((p) => p.id === academy.id)).toBe(false);
    expect(s.villain.tough).toBe(true);
    expect(stored(s)).toBe(2);
    let t = started({ villain: SH });
    stack(t, MIMICKED, ADVANCE);
    t = settle(native(t, { type: "villainActivate", actorId: "p1" }));
    // Mimicked Move's 1 boost icon and an Advance as the additional card.
    expect(t.player.hp).toBe(10 - 2 - 1);
    exact(s);
    exact(t);
  });
  it("Jester and Jack O'Lantern discard your top 3 cards for indirect damage or threat per card type", () => {
    let s = started({ villain: SH, modules: ["deadly_duo"] });
    const top3 = s.player.deck.slice(0, 3);
    const types = new Set(top3.map((p) => card(p).type_code)).size;
    s = settle(reveal(s, JESTER));
    expect(s.player.discard.map((p) => p.id)).toEqual(
      expect.arrayContaining(top3.map((p) => p.id)),
    );
    expect(s.player.hp).toBe(10 - types);
    const next3 = s.player.deck.slice(0, 3);
    const more = new Set(next3.map((p) => card(p).type_code)).size;
    s = settle(reveal(s, JACK));
    expect(s.scheme.threat).toBe(more);
    exact(s);
  });
  it("Mad Jack's Platform attaches to a minion: +4 hit points, stalwart, +1 ATK and SCH; or surges", () => {
    let s = started({ villain: SH, modules: ["deadly_duo"] });
    s = settle(reveal(s, PLATFORM));
    expect(s.encounter.dealt).toHaveLength(1);
    let t = started({ villain: SH, modules: ["deadly_duo"] });
    const jester = engage(t, JESTER);
    t = settle(reveal(t, PLATFORM));
    expect(t.attachments.find((p) => p.code === PLATFORM)?.attachedTo).toBe(
      jester.id,
    );
    const live = t.minions.find((p) => p.id === jester.id)!;
    expect(pieceHP(t, live)).toBe(3 + 4);
    expect(cwKeyword(t, live, "Stalwart")).toBe(1);
    expect(enemyStats(t, live).attack).toBe(2 + 1);
    expect(enemyStats(t, live).scheme).toBe(1 + 1);
    // Its boost attaches it to a minion engaged with you.
    t = settle(native(t, { type: "damage", target: jester.id, amount: 7 }));
    const jack = engage(t, JACK);
    stack(t, PLATFORM);
    t = settle(native(t, { type: "villainActivate", actorId: "p1" }));
    expect(t.attachments.find((p) => p.code === PLATFORM)?.attachedTo).toBe(
      jack.id,
    );
    exact(s);
    exact(t);
  });
  it("Jester's Yo-Yo discards the highest-cost card you control, or surges; its boost discards an upgrade you choose", () => {
    let s = started({ villain: SH, modules: ["deadly_duo"] });
    const may = playerCard(s, "01006");
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(may, cat);
    s = settle(reveal(s, YOYO));
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    s = settle(reveal(s, YOYO));
    expect(s.player.discard.some((p) => p.id === may.id)).toBe(true);
    expect(s.encounter.dealt).toHaveLength(0);
    s = settle(reveal(s, YOYO));
    expect(s.encounter.dealt).toHaveLength(1);
    for (const p of [...s.encounter.dealt]) toDiscard(s, p);
    const tracer = playerCard(s, "01007");
    s.player.inPlay.push(tracer);
    s.player.form = "alter";
    stack(s, YOYO);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.discard.some((p) => p.id === tracer.id)).toBe(true);
    exact(s);
  });
  it("Deadly Duo's When Defeated has each player discard the top 8 cards of their deck", () => {
    let s = started({ villain: SH, modules: ["deadly_duo"], players: 2 });
    const duo = scheme(s, DUO, 1);
    const decks = s.players.map((seat) => seatView(s, seat).player.deck.length);
    s = settle(native(s, { type: "thwart", target: duo.id, amount: 1 }));
    expect(s.sideSchemes.some((p) => p.id === duo.id)).toBe(false);
    expect(
      s.players.map((seat) => seatView(s, seat).player.deck.length),
    ).toEqual(decks.map((n) => n - 8));
    exact(s);
  });
});

const massOf = (s: GameState) =>
  s.attachments.find((p) => p.code === DENSE || p.code === INTANGIBLE);

describe("Civil War: Vision", () => {
  it("plays Vision I and II with his mass form Dense side up, Just Passing Through and his preconstructed schemes", () => {
    let s = settle(setup({ villain: VS, one: PROTECT_IDS, two: EXPOSE }));
    s = settle(command(s, { type: "MULLIGAN", ids: [] }));
    expect(s.villain.code).toBe("57040");
    expect(s.villain.hp).toBe(14);
    expect(s.civilWar).toMatchObject({
      leader: VS,
      codes: ["57040", "57041"],
      schemes: [PROTECT_IDS, EXPOSE],
    });
    expect(massOf(s)).toMatchObject({ code: DENSE, attachedTo: s.villain.id });
    expect(s.sideSchemes.map((p) => p.code)).toContain(PASSING);
    exact(s);
    const expert = settle(
      command(settle(setup({ villain: VS, difficulty: "expert" })), {
        type: "MULLIGAN",
        ids: [],
      }),
    );
    expect(expert.villain.code).toBe("57042");
    expect(expert.villain.hp).toBe(18);
    expect(expert.civilWar!.codes).toEqual(["57040", "57042", "57043"]);
    expect(massOf(expert)?.code).toBe(DENSE);
    exact(expert);
    expect(VILLAINS.find((v) => v.id === VS)).toMatchObject({
      codes: ["57040", "57041", "57042", "57043"],
      schemes: [PROTECT_IDS, EXPOSE],
      fixedSets: ["vision_leader"],
      moduleCount: 3,
      defaultModules: [
        "young_avengers",
        "scarlet_twins",
        "moon_knight_modular",
      ],
    });
  });
  it("offers Synthezoid Smackdown's Resistance schemes to every Resistance leader; only Vision draws them at random", () => {
    for (const id of [CA, SW, VS]) {
      expect(cwSchemeChoices(id)!.stageOne).toContain(PROTECT_IDS);
      expect(cwSchemeChoices(id)!.stageTwo).toContain(EXPOSE);
    }
    expect(cwSchemeChoices(SH)!.stageOne).not.toContain(PROTECT_IDS);
    const picks = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const s = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: VS,
        seed,
        pacing: "expert",
      });
      picks.add(s.civilWar!.schemes[0]).add(s.civilWar!.schemes[1]);
    }
    expect(picks.size).toBe(10);
    for (let seed = 1; seed <= 16; seed++) {
      const s = newGame({
        heroId: "spider_man",
        aspect: "justice",
        villainId: CA,
        seed,
        pacing: "expert",
      });
      expect(RESISTANCE_STAGE_ONE).toContain(s.civilWar!.schemes[0]);
      expect(RESISTANCE_STAGE_TWO).toContain(s.civilWar!.schemes[1]);
    }
  });
  it("Dense gives +1 ATK, Intangible +1 SCH and 1 less damage from each hit; the mass form flips after step 1 of each villain phase", () => {
    let s = started({ villain: VS });
    attach(s, DENSE);
    expect(enemyStats(s, s.villain).attack).toBe(1 + 1);
    expect(enemyStats(s, s.villain).scheme).toBe(1);
    s = settle(native(s, { type: "villainStepOne", actorId: "p1" }));
    expect(massOf(s)!.code).toBe(INTANGIBLE);
    expect(enemyStats(s, s.villain).attack).toBe(1);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    const hp = s.villain.hp;
    s = settle(native(s, { type: "damage", target: s.villain.id, amount: 3 }));
    expect(s.villain.hp).toBe(hp - 2);
    s = settle(native(s, { type: "villainStepOne", actorId: "p1" }));
    expect(massOf(s)!.code).toBe(DENSE);
    exact(s);
  });
  it("Solar Gem and Vision's Cape: stalwart and retaliate 1; after a basic attack, spending their resources discards one and flips his mass form", () => {
    let s = started({ villain: VS });
    attach(s, DENSE);
    const gem = attach(s, SOLAR_GEM);
    const cape = attach(s, CAPE);
    expect(cwKeyword(s, s.villain, "Stalwart")).toBe(1);
    expect(cwKeyword(s, s.villain, "Retaliate")).toBe(1);
    expect(enemyStats(s, s.villain).attack).toBe(1 + 1 + 1);
    expect(enemyStats(s, s.villain).scheme).toBe(1 + 1);
    const energy = resource(s, "energy");
    const strength = resource(s, "physical");
    s.player.hand.push(energy, strength);
    s = command(s, { type: "BASIC", action: "attack" });
    s = settle(
      s,
      (v) => (v.prompt?.title === "Vision's items" ? gem.id : undefined),
      true,
    );
    s = settle(pay(s, [energy, strength]));
    expect(s.attachments.some((p) => p.id === gem.id)).toBe(false);
    expect(s.attachments.some((p) => p.id === cape.id)).toBe(true);
    expect(massOf(s)!.code).toBe(INTANGIBLE);
    exact(s);
  });
  it("Mass Increase prevents the damage of an attack against Dense Vision and stuns the attacker", () => {
    let s = started({ villain: VS });
    attach(s, DENSE);
    const increase = attach(s, MASS_INCREASE);
    const hp = s.villain.hp;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp);
    expect(s.player.stunned).toBe(true);
    expect(s.attachments.some((p) => p.id === increase.id)).toBe(false);
    s.player.stunned = false;
    s.player.stunCards = 0;
    s.player.exhausted = false;
    s = settle(command(s, { type: "BASIC", action: "attack" }));
    expect(s.villain.hp).toBe(hp - 2);
    exact(s);
  });
  it("Density Control flips the mass form as Vision activates, and is discarded when it does", () => {
    let s = started({ villain: VS });
    attach(s, DENSE).code = INTANGIBLE;
    const control = attach(s, DENSITY);
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(massOf(s)!.code).toBe(DENSE);
    expect(s.attachments.some((p) => p.id === control.id)).toBe(false);
    // Vision I's 1 ATK and Dense's 1.
    expect(s.player.hp).toBe(10 - 2);
    attach(s, DENSITY);
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    // Already Dense: it stays.
    expect(s.attachments.some((p) => p.id === control.id)).toBe(true);
    s.player.form = "alter";
    stack(s, ADVANCE);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(massOf(s)!.code).toBe(INTANGIBLE);
    expect(s.attachments.some((p) => p.id === control.id)).toBe(false);
    exact(s);
  });
  it("Solar Beam: Vision attacks a hero, +1 ATK with Dense, or schemes against an alter-ego, +1 SCH with Intangible", () => {
    let s = started({ villain: VS });
    attach(s, DENSE);
    stack(s, ADVANCE);
    s = settle(reveal(s, SOLAR_BEAM));
    expect(s.player.hp).toBe(10 - (1 + 1 + 1));
    s.player.form = "alter";
    massOf(s)!.code = INTANGIBLE;
    stack(s, ADVANCE);
    s = settle(reveal(s, SOLAR_BEAM));
    expect(s.scheme.threat).toBe(1 + 1 + 1);
    exact(s);
  });
  it("Superdense Strike exhausts a character you control, 2 damage with Dense, and flips Intangible; Phase Disruption exhausts an upgrade, discards it with Intangible, and flips Dense", () => {
    let s = started({ villain: VS });
    attach(s, DENSE);
    const cat = playerCard(s, "01002");
    s.player.inPlay.push(cat);
    s = settle(reveal(s, SUPERDENSE), (v) =>
      v.prompt?.title === "Superdense Strike" ? "hero" : undefined,
    );
    expect(s.player.exhausted).toBe(true);
    expect(s.player.hp).toBe(10 - 2);
    expect(massOf(s)!.code).toBe(DENSE);
    massOf(s)!.code = INTANGIBLE;
    s = settle(reveal(s, SUPERDENSE));
    const live = s.player.inPlay.find((p) => p.id === cat.id)!;
    expect(live.exhausted).toBe(true);
    expect(live.damage || 0).toBe(0);
    expect(massOf(s)!.code).toBe(DENSE);
    const tracer = playerCard(s, "01007");
    s.player.inPlay.push(tracer);
    s = settle(reveal(s, PHASE));
    expect(s.player.inPlay.find((p) => p.id === tracer.id)!.exhausted).toBe(
      true,
    );
    expect(massOf(s)!.code).toBe(INTANGIBLE);
    s = settle(reveal(s, PHASE));
    expect(s.player.discard.some((p) => p.id === tracer.id)).toBe(true);
    expect(massOf(s)!.code).toBe(INTANGIBLE);
    exact(s);
  });
  it("Just Passing Through confuses the player who defeats it, otherwise stuns them", () => {
    let s = started({ villain: VS });
    const passing = scheme(s, PASSING, 1);
    s = settle(native(s, { type: "thwart", target: passing.id, amount: 1 }));
    expect(s.player.confused).toBe(true);
    expect(s.player.stunned).toBe(false);
    const again = scheme(s, PASSING, 1);
    s = settle(native(s, { type: "thwart", target: again.id, amount: 1 }));
    expect(s.player.stunned).toBe(true);
    exact(s);
  });
  it("Protect Secret Identities discards the top 3 cards of each deck after step 1; Expose Overreach makes allies enter play exhausted", () => {
    let s = started({ villain: VS, players: 2, one: PROTECT_IDS });
    s.scheme = { code: PROTECT_IDS, threat: 0, index: 0 };
    const decks = s.players.map((seat) => seatView(s, seat).player.deck.length);
    s = settle(native(s, { type: "villainStepOne", actorId: "p1" }));
    expect(
      s.players.map((seat) => seatView(s, seat).player.deck.length),
    ).toEqual(decks.map((n) => n - 3));
    s.scheme = { code: EXPOSE, threat: 0, index: 1 };
    const ally = playerCard(s, "01002");
    s.player.hand.push(ally);
    const resources = s.player.deck.splice(0, 4);
    s.player.hand.push(...resources);
    s = command(s, { type: "PLAY", id: ally.id });
    s = settle(pay(s, resources.slice(0, card(ally).cost || 0)));
    expect(s.player.inPlay.find((p) => p.id === ally.id)!.exhausted).toBe(true);
    exact(s);
  });
});

describe("Civil War: Young Avengers and Scarlet Twins", () => {
  it("Patriot toughens the villain; Hawkeye's attacks gain piercing and ranged, and he discards an upgrade; Stature a support", () => {
    let s = started({ villain: VS });
    s = settle(reveal(s, PATRIOT_MINION));
    expect(s.villain.tough).toBe(true);
    const tracer = playerCard(s, "01007");
    const may = playerCard(s, "01006");
    s.player.inPlay.push(tracer, may);
    s = settle(reveal(s, HAWKEYE_MINION));
    expect(s.player.discard.some((p) => p.id === tracer.id)).toBe(true);
    const hawkeye = s.minions.find((p) => p.code === HAWKEYE_MINION)!;
    expect(cwKeyword(s, hawkeye, "Piercing")).toBe(1);
    expect(cwKeyword(s, hawkeye, "Ranged")).toBe(1);
    s = settle(reveal(s, STATURE));
    expect(s.player.discard.some((p) => p.id === may.id)).toBe(true);
    exact(s);
  });
  it("Teenage Superheroes resolves each minion's When Revealed ability, or surges; Young Avengers gives the first minion revealed each round surge", () => {
    let s = started({ villain: VS });
    s = settle(reveal(s, TEENAGE));
    expect(s.encounter.dealt).toHaveLength(1);
    for (const p of [...s.encounter.dealt]) toDiscard(s, p);
    engage(s, PATRIOT_MINION);
    s = settle(reveal(s, TEENAGE));
    expect(s.villain.tough).toBe(true);
    expect(s.encounter.dealt).toHaveLength(0);
    let t = started({ villain: VS });
    scheme(t, YOUNG_AVENGERS, 3);
    t = settle(reveal(t, PATRIOT_MINION));
    expect(t.encounter.dealt).toHaveLength(1);
    for (const p of [...t.encounter.dealt]) toDiscard(t, p);
    t = settle(reveal(t, HAWKEYE_MINION));
    expect(t.encounter.dealt).toHaveLength(0);
    exact(s);
    exact(t);
  });
  it("Speed stuns you, otherwise deals 2 damage to your identity; Wiccan confuses you, otherwise places 2 threat", () => {
    let s = started({ villain: VS });
    s.player.form = "alter";
    s = settle(reveal(s, SPEED));
    expect(s.player.stunned).toBe(true);
    const hp = s.player.hp;
    s = settle(reveal(s, SPEED));
    expect(s.player.hp).toBe(hp - 2);
    const threat = s.scheme.threat;
    s = settle(reveal(s, WICCAN));
    expect(s.player.confused).toBe(true);
    // Incite 1.
    expect(s.scheme.threat).toBe(threat + 1);
    s = settle(reveal(s, WICCAN));
    expect(s.scheme.threat).toBe(threat + 1 + 1 + 2);
    exact(s);
  });
  it("Superspeed discards a random card for indirect damage equal to its cost; its boost and Superpowered Siblings discard the card you choose", () => {
    let s = started({ villain: VS });
    const cat = playerCard(s, "01002");
    s.player.hand.push(cat);
    s = settle(reveal(s, SUPERSPEED));
    expect(s.player.discard.some((p) => p.id === cat.id)).toBe(true);
    expect(s.player.hp).toBe(10 - card(cat).cost!);
    const may = playerCard(s, "01006");
    const tracer = playerCard(s, "01007");
    s.player.hand.push(may, tracer);
    s.player.form = "alter";
    stack(s, SUPERSPEED);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }), (v) =>
      v.prompt?.title === "Superspeed" ? tracer.id : undefined,
    );
    expect(s.player.discard.some((p) => p.id === tracer.id)).toBe(true);
    expect(s.player.hand.some((p) => p.id === may.id)).toBe(true);
    const siblings = scheme(s, SIBLINGS, 1);
    s = settle(native(s, { type: "thwart", target: siblings.id, amount: 1 }));
    expect(s.player.discard.some((p) => p.id === may.id)).toBe(true);
    exact(s);
  });
  it("Spellcasting cancels the next card its player plays, an ally or an event, and is discarded", () => {
    let s = started({ villain: VS });
    s = settle(reveal(s, SPELLCASTING));
    const spell = s.player.inPlay.find((p) => p.code === SPELLCASTING)!;
    expect(spell).toBeTruthy();
    const ally = playerCard(s, "01002");
    s.player.hand.push(ally);
    const resources = s.player.deck.splice(0, 4);
    s.player.hand.push(...resources);
    s = command(s, { type: "PLAY", id: ally.id });
    s = settle(pay(s, resources.slice(0, card(ally).cost || 0)));
    expect(s.player.inPlay.some((p) => p.id === ally.id)).toBe(false);
    expect(s.player.discard.some((p) => p.id === ally.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.id === spell.id)).toBe(false);
    expect(s.encounter.discard.some((p) => p.id === spell.id)).toBe(true);
    s = settle(reveal(s, SPELLCASTING));
    const kick = playerCard(s, "01005");
    s.player.hand.push(kick);
    const more = s.player.deck.splice(0, 4);
    s.player.hand.push(...more);
    const hp = s.villain.hp;
    s = command(s, { type: "PLAY", id: kick.id });
    s = settle(pay(s, more.slice(0, card(kick).cost || 0)));
    expect(s.villain.hp).toBe(hp);
    expect(s.player.discard.some((p) => p.id === kick.id)).toBe(true);
    expect(s.player.inPlay.some((p) => p.code === SPELLCASTING)).toBe(false);
    exact(s);
  });
});

describe("Civil War: Moon Knight and Royal Guard", () => {
  const modules = ["moon_knight_modular", "royal_guard", "young_avengers"];
  it("Moon Knight resolves the topmost treachery's When Revealed ability; his Crescent Dart gives piercing and ranged and is spent", () => {
    let s = started({ villain: VS, modules });
    const fist = take(s, FIST);
    s.encounter.discard.push(fist);
    s = settle(reveal(s, MOON_KNIGHT));
    expect(s.player.exhausted).toBe(true);
    expect(s.player.hp).toBe(10 - 2);
    expect(s.encounter.discard.filter((p) => p.id === fist.id)).toHaveLength(1);
    const knight = s.minions.find((p) => p.code === MOON_KNIGHT)!;
    s = settle(reveal(s, DART));
    const dart = s.attachments.find((p) => p.code === DART)!;
    expect(dart.attachedTo).toBe(knight.id);
    s.player.exhausted = false;
    s.player.tough = true;
    s.player.toughCards = 1;
    s = settle(
      native(s, {
        type: "cw:activate-against",
        id: knight.id,
        playerId: "p1",
        actorId: "p1",
      }),
    );
    // Piercing: the tough status card does not stop his 2 + 2 ATK.
    expect(s.player.tough).toBe(false);
    expect(s.player.hp).toBe(10 - 2 - 4);
    expect(s.attachments.some((p) => p.id === dart.id)).toBe(false);
    exact(s);
  });
  it("Moon Knight and Teenage Superheroes resolve each other once, without a loop", () => {
    let s = started({ villain: VS, modules });
    const teen = take(s, TEENAGE);
    s.encounter.discard.push(teen);
    s = settle(reveal(s, MOON_KNIGHT));
    expect(s.minions.some((p) => p.code === MOON_KNIGHT)).toBe(true);
    expect(seatView(s, s.firstPlayerId).flags.cwMoonKnight).toBeUndefined();
    exact(s);
  });
  it("Fist of Khonshu exhausts your identity and deals 2 damage to it; Khonshu's Avatar digs to a treachery and resolves it", () => {
    let s = started({ villain: VS, modules });
    s = settle(reveal(s, FIST));
    expect(s.player.exhausted).toBe(true);
    expect(s.player.hp).toBe(10 - 2);
    s.player.exhausted = false;
    stack(s, PATRIOT_MINION, FIST);
    const avatar = scheme(s, AVATAR, 1);
    s = settle(native(s, { type: "thwart", target: avatar.id, amount: 1 }));
    expect(s.encounter.discard.map((p) => p.code)).toEqual(
      expect.arrayContaining([PATRIOT_MINION, FIST]),
    );
    expect(s.player.exhausted).toBe(true);
    expect(s.player.hp).toBe(10 - 4);
    s.player.exhausted = false;
    s.player.form = "alter";
    stack(s, FIST);
    s = settle(native(s, { type: "villainActivate", actorId: "p1" }));
    expect(s.player.exhausted).toBe(true);
    exact(s);
  });
  it("Janus and Amir activate against a Hunted player, otherwise discard 2 cards; Blood Debt's action; The Royal Guard deals Blood Debt", () => {
    let s = started({ villain: VS, modules });
    const deck = s.player.deck.length;
    s = settle(reveal(s, JANUS));
    expect(s.player.deck.length).toBe(deck - 2);
    expect(s.player.hp).toBe(10);
    s = settle(reveal(s, BLOOD_DEBT));
    const debt = s.player.inPlay.find((p) => p.code === BLOOD_DEBT)!;
    expect(debt).toBeTruthy();
    s = settle(reveal(s, AMIR));
    expect(s.player.hp).toBe(10 - 2);
    s.player.form = "alter";
    const before = s.player.deck.length;
    s = settle(
      command(s, { type: "ABILITY", id: debt.id, action: "blood-debt" }),
    );
    expect(s.player.inPlay.some((p) => p.id === debt.id)).toBe(false);
    expect(s.player.deck.length).toBe(before - 8);
    const guard = scheme(s, ROYAL_GUARD, 1);
    s = settle(native(s, { type: "thwart", target: guard.id, amount: 1 }));
    expect(s.encounter.dealt.some((p) => p.code === BLOOD_DEBT)).toBe(true);
    exact(s);
  });
  it("the Royal Guard's Atlanteans resolves as part three's", () => {
    let s = started({ villain: VS, modules });
    const next3 = s.player.deck.slice(0, 3);
    const types = new Set(next3.map((p) => card(p).type_code)).size;
    s.player.form = "alter";
    s = settle(reveal(s, ROYAL_ATLANTEANS));
    expect(s.scheme.threat).toBe(types);
    exact(s);
  });
});
