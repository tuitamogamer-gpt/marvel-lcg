/**
 * Marvel Champions: Civil War in cooperative mode: the leader framework, the
 * Registration side's leaders Iron Man and Captain Marvel with their leader
 * sets, the Registration main schemes and the Mighty Avengers, The
 * Initiative, Maria Hill, Dangerous Recruits, Cape-Killer, Martial Law,
 * Heroes for Hire and Paladin modular sets; the Resistance side's leaders
 * Captain America and Spider-Woman with theirs; and from Synthezoid
 * Smackdown the Registration leader She-Hulk and the Resistance leader
 * Vision, each side's two main schemes and the S.H.I.E.L.D. Ops,
 * Thunderbolts, Taskmaster, Deadly Duo, Young Avengers, Scarlet Twins, Moon
 * Knight and Royal Guard modular sets.
 *
 * Rules: the Civil War rules insert and the printed card texts. In
 * cooperative mode the chosen leader is the villain, played through its
 * stages I and II (III and IV in Expert). Each side has four stage 1 and four
 * stage 2 main schemes behind the same A faces; one of each is played, picked
 * at random unless the players choose it. Stage 1B gains hinder 2 per hero
 * with more than one player. "The enemy team" refers to the players, who
 * make its choices by the grim rule: as an opponent would. A card ability
 * that refers to "your leader" cannot be resolved; its alternate effect, if
 * any, resolves instead. "The villain" and "the enemy leader" are the leader
 * in play, or the villain of any other scenario.
 */
import {
  competitiveChannelFed,
  competitiveLeaderScheme,
  competitiveSwitchingSides,
  competitiveTraits,
  HIGH_TECH_SUIT,
} from "./competitive.js";
import { card } from "./card-definitions.js";
import { isTextBlank } from "./card-text.js";
import {
  hasPrintedKeyword,
  keywordDeclarations,
  printedKeyword,
  type PrintedKeyword,
} from "./keywords.js";
import type {
  MutagenEnginePorts,
  MutagenForcedResponse,
} from "./mutagen-formula.js";
import { playerOrder, seatView } from "./team.js";
import type {
  Card,
  Effect,
  GameState,
  Option,
  Piece,
  Resource,
} from "./types.js";

// ------------------------------------------------------------------ codes

export const CW_IRON_MAN_ID = "cw_iron_man";
export const IRON_MAN_STAGES: readonly string[] = [
  "56059",
  "56060",
  "56061",
  "56062",
];
/** The four identical A faces of each side's main schemes. */
export const REGISTRATION_ACT: readonly string[] = [
  "56063a",
  "56096a",
  "56121a",
  "56122a",
];
export const PRO_REGISTRATION_TACTICS: readonly string[] = [
  "56064a",
  "56097a",
  "56123a",
  "56124a",
];
export const CUT_OFF_SUPPORT = "56063b";
export const SHIELD_RECRUITS = "56096b";
export const HOMELAND_SECURITY = "56121b";
export const PUBLIC_OUTRAGE = "56122b";
export const NEGATIVE_ZONE_PRISON = "56064b";
export const HUNTING_REBEL_HEROES = "56097b";
export const THE_INITIATIVE = "56123b";
export const NO_GOING_BACK = "56124b";
export const REGISTRATION_STAGE_ONE: readonly string[] = [
  CUT_OFF_SUPPORT,
  SHIELD_RECRUITS,
  HOMELAND_SECURITY,
  PUBLIC_OUTRAGE,
];
export const REGISTRATION_STAGE_TWO: readonly string[] = [
  NEGATIVE_ZONE_PRISON,
  HUNTING_REBEL_HEROES,
  THE_INITIATIVE,
  NO_GOING_BACK,
];
// Iron Man's leader set.
export const POWERED_GAUNTLETS = "56065";
export const ROCKET_BOOTS = "56066";
export const MARK_V_HELMET = "56067";
export const ARC_REACTOR = "56068";
export const MARK_V_ARMOR = "56069";
export const IRON_MAN_ATTACHMENTS: readonly string[] = [
  POWERED_GAUNTLETS,
  ROCKET_BOOTS,
  MARK_V_HELMET,
  ARC_REACTOR,
  MARK_V_ARMOR,
];
export const REPULSOR_BLAST = "56070";
export const SUPERSONIC_PUNCH = "56071";
export const STARK_TOWER = "56072";
/** Iron Man's four player cards are for competitive mode only. */
export const IRON_MAN_COMPETITIVE_CODES: readonly string[] = [
  "56129",
  "56130",
  "56131",
  "56132",
];
// Mighty Avengers.
export const YELLOW_JACKET = "56073";
export const WASP = "56074";
export const US_AGENT = "56075";
export const MIGHTY_AVENGERS: readonly string[] = ["56076", "56081"];
export const EARTHS_MIGHTIEST_HEROES = "56077";
// The Initiative.
export const DOC_SAMSON = "56078";
export const HELLCAT = "56079";
export const DRAFTED = "56080";
export const FIFTY_STATE_INITIATIVE = "56082";
// Maria Hill.
export const MARIA_HILL = "56083";
export const LIFE_MODEL_DECOY = "56084";
export const EXECUTIVE_ORDER = "56085";
export const SHIELD_HELICARRIER = "56086";
// Dangerous Recruits.
export const VENOM = "56087";
export const BULLSEYE = "56088";
export const JUSTICE_LIKE_LIGHTNING = "56089";
export const EXCESSIVE_FORCE = "56090";
export const DANGEROUS_RECRUITS = "56091";

// Captain Marvel's leader set.
export const CW_CAPTAIN_MARVEL_ID = "cw_captain_marvel";
export const CAPTAIN_MARVEL_STAGES: readonly string[] = [
  "56092",
  "56093",
  "56094",
  "56095",
];
export const ENERGY_CHANNEL = "56098";
export const CAPTAIN_MARVELS_HELMET = "56099";
export const COSMIC_FLIGHT = "56100";
export const CAPTAIN_MARVEL_ATTACHMENTS: readonly string[] = [
  CAPTAIN_MARVELS_HELMET,
  COSMIC_FLIGHT,
];
export const PHOTONIC_BLAST = "56101";
export const CRISIS_INTERDICTION = "56102";
export const ENERGY_ABSORPTION = "56103";
export const ALPHA_FLIGHT_STATION = "56104";
/** Captain Marvel's four player cards are for competitive mode only. */
export const CAPTAIN_MARVEL_COMPETITIVE_CODES: readonly string[] = [
  "56133",
  "56134",
  "56135",
  "56136",
];
// Cape-Killer.
export const CAPE_KILLER = "56105";
/** Unregistered Super, in Cape-Killer and in Heroes for Hire. */
export const UNREGISTERED_SUPER: readonly string[] = ["56106", "56114"];
export const BRING_THEM_IN = "56107";
export const ARREST_ORDER = "56108";
// Martial Law.
export const SHIELD_SOLDIER = "56109";
export const RAPID_RESPONSE = "56110";
export const SHIELD_PATROL = "56111";
// Heroes for Hire.
export const COLLEEN_WING = "56112";
export const SHANG_CHI = "56113";
/** Bounty Hunting, in Heroes for Hire and in Paladin. */
export const BOUNTY_HUNTING: readonly string[] = ["56115", "56119"];
export const HEROES_FOR_HIRE = "56116";
// Paladin.
export const PALADIN = "56117";
export const PALADINS_PISTOL = "56118";
export const GOVERNMENT_CONTRACTOR = "56120";

// Captain America's leader set: the Resistance side.
export const CW_CAPTAIN_AMERICA_ID = "cw_captain_america";
export const CAPTAIN_AMERICA_STAGES: readonly string[] = [
  "56137",
  "56138",
  "56139",
  "56140",
];
/** The four identical A faces of each Resistance stage. */
export const SUPERHERO_RESISTANCE: readonly string[] = [
  "56141a",
  "56172a",
  "56199a",
  "56200a",
];
export const RESISTANCE_TACTICS: readonly string[] = [
  "56142a",
  "56173a",
  "56201a",
  "56202a",
];
export const GATHERING_SUPPORT = "56141b";
export const OPEN_REBELLION = "56172b";
export const RALLYING_CALL = "56199b";
export const GOING_UNDERGROUND = "56200b";
export const SECRET_AVENGERS_STAGE = "56142b";
export const NEIGHBORHOOD_PROTECTORS = "56173b";
export const GUERILLA_WARFARE = "56201b";
export const SUPERHERO_JAILBREAK = "56202b";
export const RESISTANCE_STAGE_ONE: readonly string[] = [
  GATHERING_SUPPORT,
  OPEN_REBELLION,
  RALLYING_CALL,
  GOING_UNDERGROUND,
];
export const RESISTANCE_STAGE_TWO: readonly string[] = [
  SECRET_AVENGERS_STAGE,
  NEIGHBORHOOD_PROTECTORS,
  GUERILLA_WARFARE,
  SUPERHERO_JAILBREAK,
];
export const CAPS_SHIELD = "56143";
export const CAPS_HELMET = "56144";
export const SUPER_SOLDIER_SERUM = "56145";
export const CAPTAIN_AMERICA_ATTACHMENTS: readonly string[] = [
  CAPS_HELMET,
  SUPER_SOLDIER_SERUM,
];
export const SHIELD_BLOCK = "56146";
export const SHIELD_TOSS = "56147";
export const HEROIC_STRIKE = "56148";
export const FEARLESS_DETERMINATION = "56149";
/** Captain America's four player cards are for competitive mode only. */
export const CAPTAIN_AMERICA_COMPETITIVE_CODES: readonly string[] = [
  "56207",
  "56208",
  "56209",
  "56210",
];
// New Avengers.
export const FALCON = "56150";
export const HERCULES = "56151";
export const GOLIATH = "56152";
export const FREEDOM_FIGHTERS: readonly string[] = ["56153", "56157"];
export const NEW_AVENGERS_SCHEME = "56154";
// Secret Avengers.
export const BLACK_PANTHER = "56155";
export const SPECTRUM = "56156";
export const SWITCHING_SIDES = "56158";
export const SECRET_AVENGERS_SCHEME = "56159";
/** Their When Defeated gives them to the villain as facedown boost cards. */
export const RESISTANCE_AVENGERS: readonly string[] = [
  FALCON,
  HERCULES,
  GOLIATH,
  BLACK_PANTHER,
  SPECTRUM,
];
// Namor.
export const NAMOR = "56160";
export const NEPTUNES_TRIDENT = "56161";
export const HORN_OF_PROTEUS = "56162";
export const IMPERIUS_REX = "56163";
export const RULER_OF_ATLANTIS = "56164";
// Atlanteans.
export const ATLANTEAN_GUARD = "56165";
export const ATLANTEANS = "56166";
export const ATLANTIS_ATTACKS = "56167";

// Spider-Woman's leader set: the Resistance side.
export const CW_SPIDER_WOMAN_ID = "cw_spider_woman";
export const SPIDER_WOMAN_STAGES: readonly string[] = [
  "56168",
  "56169",
  "56170",
  "56171",
];
export const FINESSE = "56174";
export const CONTAMINANT_IMMUNITY = "56175";
export const PHEROMONES = "56176";
export const VENOM_BLAST = "56177";
export const INCONSPICUOUS = "56178";
export const SELF_PROPELLED_GLIDE = "56179";
/** Spider-Woman's four player cards are for competitive mode only. */
export const SPIDER_WOMAN_COMPETITIVE_CODES: readonly string[] = [
  "56211",
  "56212",
  "56213",
  "56214",
];
// Spider-Man.
export const SPIDER_MAN_MINION = "56180";
export const TANGLED_UP = "56181";
export const SPECTACULAR = "56182";
export const NEIGHBORHOOD_HERO = "56183";
// Defenders.
export const LUKE_CAGE = "56184";
export const JESSICA_JONES = "56185";
export const PROTECT_THE_INNOCENT = "56186";
export const STREET_DEFENDERS: readonly string[] = ["56187", "56192"];
export const THE_DEFENDERS = "56188";
// Hell's Kitchen.
export const DAREDEVIL_MINION = "56189";
export const IRON_FIST = "56190";
export const RESISTANCE_FIGHTER = "56191";
export const DEFEND_HELLS_KITCHEN = "56193";
// Cloak and Dagger.
export const CLOAK = "56194";
export const DAGGER = "56195";
export const DARKFORCE = "56196";
export const LIGHTFORCE = "56197";
export const CLOAK_AND_DAGGER_SCHEME = "56198";

// Synthezoid Smackdown: She-Hulk's leader set.
export const CW_SHE_HULK_ID = "cw_she_hulk";
export const SHE_HULK_STAGES: readonly string[] = [
  "57001",
  "57002",
  "57003",
  "57004",
];
export const SUPERHUMAN_STRENGTH = "57007";
export const FOCUSED_RAGE = "57008";
export const SHE_HULK_ATTACHMENTS: readonly string[] = [
  SUPERHUMAN_STRENGTH,
  FOCUSED_RAGE,
];
export const ONE_TWO_PUNCH = "57009";
export const GROUND_STOMP = "57010";
export const GAMMA_SLAM = "57011";
export const LEGAL_PRACTICE = "57012";
/** She-Hulk's four player cards are for competitive mode only. */
export const SHE_HULK_COMPETITIVE_CODES: readonly string[] = [
  "57032",
  "57033",
  "57034",
  "57035",
];
// Synthezoid Smackdown's Registration main schemes.
export const SYNTHEZOID_REGISTRATION_ACT = "57005a";
export const ENFORCE_THE_LAW = "57005b";
export const SYNTHEZOID_PRO_REGISTRATION = "57006a";
export const MIGHTY_AVENGERS_STAGE = "57006b";
// S.H.I.E.L.D. Ops.
export const SHIELD_OPERATOR = "57013";
export const STRATEGIC_OVERWATCH = "57014";
export const HOMELAND_SECURITY_SCHEME = "57016";
// Thunderbolts.
export const ATLAS = "57017";
export const SONGBIRD = "57018";
export const PENANCE = "57019";
export const THE_THUNDERBOLTS = "57021";
// Taskmaster.
export const TASKMASTER_MINION = "57022";
export const TASKMASTERS_SWORD = "57023";
export const TASKMASTERS_SHIELD = "57024";
export const MIMICKED_MOVE = "57025";
export const TASKMASTERS_ACADEMY = "57026";
// Deadly Duo.
export const JESTER = "57027";
export const JACK_O_LANTERN = "57028";
export const MAD_JACKS_PLATFORM = "57029";
export const JESTERS_YO_YO = "57030";
export const DEADLY_DUO = "57031";
// Synthezoid Smackdown: Vision's leader set. His mass form attachment is
// one card: Dense on one side, Intangible on the other.
export const CW_VISION_ID = "cw_vision";
export const VISION_STAGES: readonly string[] = [
  "57040",
  "57041",
  "57042",
  "57043",
];
export const DENSE = "57046a";
export const INTANGIBLE = "57046b";
export const SOLAR_GEM = "57047";
export const VISIONS_CAPE = "57048";
export const MASS_INCREASE = "57049";
export const DENSITY_CONTROL = "57050";
export const VISION_ATTACHMENTS: readonly string[] = [
  DENSE,
  INTANGIBLE,
  SOLAR_GEM,
  VISIONS_CAPE,
  MASS_INCREASE,
  DENSITY_CONTROL,
];
export const SOLAR_BEAM = "57051";
export const SUPERDENSE_STRIKE = "57052";
export const PHASE_DISRUPTION = "57053";
export const JUST_PASSING_THROUGH = "57054";
/** Vision's four player cards are for competitive mode only. */
export const VISION_COMPETITIVE_CODES: readonly string[] = [
  "57074",
  "57075",
  "57076",
  "57077",
];
// Synthezoid Smackdown's Resistance main schemes.
export const SYNTHEZOID_RESISTANCE = "57044a";
export const PROTECT_SECRET_IDENTITIES = "57044b";
export const SYNTHEZOID_RESISTANCE_TACTICS = "57045a";
export const EXPOSE_OVERREACH = "57045b";
// Young Avengers.
export const PATRIOT_MINION = "57055";
export const HAWKEYE_MINION = "57056";
export const STATURE = "57057";
// Scarlet Twins.
export const SPEED = "57060";
export const WICCAN_MINION = "57061";
export const SUPERSPEED = "57062";
export const SPELLCASTING = "57063";
export const SUPERPOWERED_SIBLINGS = "57064";
// Moon Knight.
export const MOON_KNIGHT = "57065";
export const CRESCENT_DART = "57066";
export const FIST_OF_KHONSHU = "57067";
export const KHONSHUS_AVATAR = "57068";
// Royal Guard.
export const JANUS = "57069";
export const AMIR = "57070";
export const BLOOD_DEBT = "57072";
export const THE_ROYAL_GUARD = "57073";
/** Exact reprints, resolved as those cards: Rapid Response and Justice Like
 * Lightning (S.H.I.E.L.D. Ops and Thunderbolts) as parts two's and one's,
 * Teenage Superheroes as part one's Mighty Avengers, Young Avengers as
 * S.H.I.E.L.D. Ops' Homeland Security, and the Royal Guard's Atlanteans as
 * part three's. */
export const CW_REPRINTS: Readonly<Record<string, string>> = {
  "57015": RAPID_RESPONSE,
  "57020": JUSTICE_LIKE_LIGHTNING,
  "57058": MIGHTY_AVENGERS[0],
  "57059": HOMELAND_SECURITY_SCHEME,
  "57071": ATLANTEANS,
};
const rules = (code: string) => CW_REPRINTS[code] || code;

/** The modular sets of part one: with Iron Man's scenario. */
export const CW_PART_ONE_MODULAR_SETS = [
  "mighty_avengers",
  "the_initiative",
  "maria_hill_modular",
  "dangerous_recruits",
] as const;
/** The modular sets of part two: with Captain Marvel's scenario. */
export const CW_PART_TWO_MODULAR_SETS = [
  "cape_killer",
  "martial_law",
  "heroes_for_hire",
  "paladin",
] as const;
/** The modular sets of part three: with Captain America's scenario. */
export const CW_PART_THREE_MODULAR_SETS = [
  "new_avengers",
  "secret_avengers",
  "namor_modular",
  "atlanteans",
] as const;
/** The modular sets of part four: with Spider-Woman's scenario. */
export const CW_PART_FOUR_MODULAR_SETS = [
  "spider_man_modular",
  "defenders",
  "hells_kitchen",
  "cloak_and_dagger_modular",
] as const;
/** Synthezoid Smackdown's Registration modular sets: with She-Hulk's
 * scenario. */
export const CW_PART_FIVE_MODULAR_SETS = [
  "shield_ops",
  "thunderbolts_modular",
  "taskmaster_modular",
  "deadly_duo",
] as const;
/** Synthezoid Smackdown's Resistance modular sets: with Vision's scenario. */
export const CW_PART_SIX_MODULAR_SETS = [
  "young_avengers",
  "scarlet_twins",
  "moon_knight_modular",
  "royal_guard",
] as const;
export const CW_MODULAR_SETS = [
  ...CW_PART_ONE_MODULAR_SETS,
  ...CW_PART_TWO_MODULAR_SETS,
  ...CW_PART_THREE_MODULAR_SETS,
  ...CW_PART_FOUR_MODULAR_SETS,
  ...CW_PART_FIVE_MODULAR_SETS,
  ...CW_PART_SIX_MODULAR_SETS,
] as const;
/** The pack a Civil War modular set comes from: the Civil War box, or
 * Synthezoid Smackdown. */
export function cwModularPack(set: string) {
  return (
    [
      ...CW_PART_FIVE_MODULAR_SETS,
      ...CW_PART_SIX_MODULAR_SETS,
    ] as readonly string[]
  ).includes(set)
    ? "synthezoid"
    : "cw";
}

/** The encounter cards that can be revealed, with their own entry and
 * When Revealed abilities here. */
export const CIVIL_WAR_SCRIPT_CODES: readonly string[] = [
  ...IRON_MAN_ATTACHMENTS,
  REPULSOR_BLAST,
  SUPERSONIC_PUNCH,
  STARK_TOWER,
  YELLOW_JACKET,
  WASP,
  US_AGENT,
  ...MIGHTY_AVENGERS,
  EARTHS_MIGHTIEST_HEROES,
  DOC_SAMSON,
  HELLCAT,
  DRAFTED,
  FIFTY_STATE_INITIATIVE,
  MARIA_HILL,
  LIFE_MODEL_DECOY,
  EXECUTIVE_ORDER,
  SHIELD_HELICARRIER,
  VENOM,
  BULLSEYE,
  JUSTICE_LIKE_LIGHTNING,
  EXCESSIVE_FORCE,
  DANGEROUS_RECRUITS,
  ENERGY_CHANNEL,
  ...CAPTAIN_MARVEL_ATTACHMENTS,
  PHOTONIC_BLAST,
  CRISIS_INTERDICTION,
  ENERGY_ABSORPTION,
  ALPHA_FLIGHT_STATION,
  CAPE_KILLER,
  ...UNREGISTERED_SUPER,
  BRING_THEM_IN,
  ARREST_ORDER,
  SHIELD_SOLDIER,
  RAPID_RESPONSE,
  SHIELD_PATROL,
  COLLEEN_WING,
  SHANG_CHI,
  ...BOUNTY_HUNTING,
  HEROES_FOR_HIRE,
  PALADIN,
  PALADINS_PISTOL,
  GOVERNMENT_CONTRACTOR,
  CAPS_SHIELD,
  ...CAPTAIN_AMERICA_ATTACHMENTS,
  SHIELD_BLOCK,
  SHIELD_TOSS,
  HEROIC_STRIKE,
  FEARLESS_DETERMINATION,
  ...RESISTANCE_AVENGERS,
  ...FREEDOM_FIGHTERS,
  NEW_AVENGERS_SCHEME,
  SWITCHING_SIDES,
  SECRET_AVENGERS_SCHEME,
  NAMOR,
  NEPTUNES_TRIDENT,
  HORN_OF_PROTEUS,
  IMPERIUS_REX,
  RULER_OF_ATLANTIS,
  ATLANTEAN_GUARD,
  ATLANTEANS,
  ATLANTIS_ATTACKS,
  FINESSE,
  CONTAMINANT_IMMUNITY,
  PHEROMONES,
  VENOM_BLAST,
  INCONSPICUOUS,
  SELF_PROPELLED_GLIDE,
  SPIDER_MAN_MINION,
  TANGLED_UP,
  SPECTACULAR,
  NEIGHBORHOOD_HERO,
  LUKE_CAGE,
  JESSICA_JONES,
  PROTECT_THE_INNOCENT,
  ...STREET_DEFENDERS,
  THE_DEFENDERS,
  DAREDEVIL_MINION,
  IRON_FIST,
  RESISTANCE_FIGHTER,
  DEFEND_HELLS_KITCHEN,
  CLOAK,
  DAGGER,
  DARKFORCE,
  LIGHTFORCE,
  CLOAK_AND_DAGGER_SCHEME,
  ...SHE_HULK_ATTACHMENTS,
  ONE_TWO_PUNCH,
  GROUND_STOMP,
  GAMMA_SLAM,
  LEGAL_PRACTICE,
  SHIELD_OPERATOR,
  STRATEGIC_OVERWATCH,
  HOMELAND_SECURITY_SCHEME,
  ATLAS,
  SONGBIRD,
  PENANCE,
  THE_THUNDERBOLTS,
  TASKMASTER_MINION,
  TASKMASTERS_SWORD,
  TASKMASTERS_SHIELD,
  MIMICKED_MOVE,
  TASKMASTERS_ACADEMY,
  JESTER,
  JACK_O_LANTERN,
  MAD_JACKS_PLATFORM,
  JESTERS_YO_YO,
  DEADLY_DUO,
  ...VISION_ATTACHMENTS,
  SOLAR_BEAM,
  SUPERDENSE_STRIKE,
  PHASE_DISRUPTION,
  JUST_PASSING_THROUGH,
  PATRIOT_MINION,
  HAWKEYE_MINION,
  STATURE,
  SPEED,
  WICCAN_MINION,
  SUPERSPEED,
  SPELLCASTING,
  SUPERPOWERED_SIBLINGS,
  MOON_KNIGHT,
  CRESCENT_DART,
  FIST_OF_KHONSHU,
  KHONSHUS_AVATAR,
  JANUS,
  AMIR,
  BLOOD_DEBT,
  THE_ROYAL_GUARD,
  ...Object.keys(CW_REPRINTS),
];
/** The attachments among them. */
export const CW_ATTACHMENT_CODES: readonly string[] = [
  ...IRON_MAN_ATTACHMENTS,
  DRAFTED,
  LIFE_MODEL_DECOY,
  ENERGY_CHANNEL,
  ...CAPTAIN_MARVEL_ATTACHMENTS,
  PALADINS_PISTOL,
  CAPS_SHIELD,
  ...CAPTAIN_AMERICA_ATTACHMENTS,
  NEPTUNES_TRIDENT,
  HORN_OF_PROTEUS,
  FINESSE,
  CONTAMINANT_IMMUNITY,
  TANGLED_UP,
  RESISTANCE_FIGHTER,
  DARKFORCE,
  ...SHE_HULK_ATTACHMENTS,
  TASKMASTERS_SWORD,
  TASKMASTERS_SHIELD,
  MAD_JACKS_PLATFORM,
  ...VISION_ATTACHMENTS,
  CRESCENT_DART,
];
/** Unregistered Super, Spellcasting and Blood Debt stay in their player's
 * play area. */
export const CW_IN_PLAY_OBLIGATIONS: readonly string[] = [
  ...UNREGISTERED_SUPER,
  SPELLCASTING,
  BLOOD_DEBT,
];
/** Every printed face implemented here. */
export const CIVIL_WAR_CODES: readonly string[] = [
  ...IRON_MAN_STAGES,
  ...CAPTAIN_MARVEL_STAGES,
  ...CAPTAIN_AMERICA_STAGES,
  ...SPIDER_WOMAN_STAGES,
  ...SHE_HULK_STAGES,
  ...VISION_STAGES,
  ...REGISTRATION_ACT,
  SYNTHEZOID_REGISTRATION_ACT,
  ENFORCE_THE_LAW,
  SYNTHEZOID_PRO_REGISTRATION,
  MIGHTY_AVENGERS_STAGE,
  ...REGISTRATION_STAGE_ONE,
  ...PRO_REGISTRATION_TACTICS,
  ...REGISTRATION_STAGE_TWO,
  ...SUPERHERO_RESISTANCE,
  SYNTHEZOID_RESISTANCE,
  PROTECT_SECRET_IDENTITIES,
  SYNTHEZOID_RESISTANCE_TACTICS,
  EXPOSE_OVERREACH,
  ...RESISTANCE_STAGE_ONE,
  ...RESISTANCE_TACTICS,
  ...RESISTANCE_STAGE_TWO,
  ...CIVIL_WAR_SCRIPT_CODES,
];

interface Leader {
  name: string;
  stages: readonly string[];
  /** The leader's own encounter set. */
  set: string;
  /** The side scheme that Setup on 1A reveals in cooperative mode. */
  sideScheme: string;
  stageOne: readonly string[];
  stageTwo: readonly string[];
  /** The stage 1 and stage 2 schemes of its preconstructed scenario. */
  preferred: readonly [string, string];
  /** What the first stage's Setup (III's in Expert) does. */
  setup: "attachment" | "channel" | "shield" | "finesse" | "strength" | "mass";
  /** The schemes picked when the players choose none: for the Civil War
   * box's leaders the box's four, so that earlier seeds keep their pairs;
   * Synthezoid Smackdown's schemes can still be chosen. */
  randomOne?: readonly string[];
  randomTwo?: readonly string[];
  /** Stage III also has a When Revealed ability (Iron Man's). */
  thirdRevealed: boolean;
}
/** Each side's main schemes, Synthezoid Smackdown's among them. */
const REGISTRATION_CHOICES_ONE: readonly string[] = [
  ...REGISTRATION_STAGE_ONE,
  ENFORCE_THE_LAW,
];
const REGISTRATION_CHOICES_TWO: readonly string[] = [
  ...REGISTRATION_STAGE_TWO,
  MIGHTY_AVENGERS_STAGE,
];
const RESISTANCE_CHOICES_ONE: readonly string[] = [
  ...RESISTANCE_STAGE_ONE,
  PROTECT_SECRET_IDENTITIES,
];
const RESISTANCE_CHOICES_TWO: readonly string[] = [
  ...RESISTANCE_STAGE_TWO,
  EXPOSE_OVERREACH,
];
const LEADERS: Record<string, Leader> = {
  [CW_IRON_MAN_ID]: {
    name: "Iron Man",
    stages: IRON_MAN_STAGES,
    set: "iron_man_leader",
    sideScheme: STARK_TOWER,
    stageOne: REGISTRATION_CHOICES_ONE,
    stageTwo: REGISTRATION_CHOICES_TWO,
    randomOne: REGISTRATION_STAGE_ONE,
    randomTwo: REGISTRATION_STAGE_TWO,
    preferred: [CUT_OFF_SUPPORT, NEGATIVE_ZONE_PRISON],
    setup: "attachment",
    thirdRevealed: true,
  },
  [CW_CAPTAIN_MARVEL_ID]: {
    name: "Captain Marvel",
    stages: CAPTAIN_MARVEL_STAGES,
    set: "captain_marvel_leader",
    sideScheme: ALPHA_FLIGHT_STATION,
    stageOne: REGISTRATION_CHOICES_ONE,
    stageTwo: REGISTRATION_CHOICES_TWO,
    randomOne: REGISTRATION_STAGE_ONE,
    randomTwo: REGISTRATION_STAGE_TWO,
    preferred: [SHIELD_RECRUITS, HUNTING_REBEL_HEROES],
    setup: "channel",
    thirdRevealed: false,
  },
  [CW_CAPTAIN_AMERICA_ID]: {
    name: "Captain America",
    stages: CAPTAIN_AMERICA_STAGES,
    set: "captain_america_leader",
    sideScheme: FEARLESS_DETERMINATION,
    stageOne: RESISTANCE_CHOICES_ONE,
    stageTwo: RESISTANCE_CHOICES_TWO,
    randomOne: RESISTANCE_STAGE_ONE,
    randomTwo: RESISTANCE_STAGE_TWO,
    preferred: [GATHERING_SUPPORT, SECRET_AVENGERS_STAGE],
    setup: "shield",
    thirdRevealed: false,
  },
  [CW_SPIDER_WOMAN_ID]: {
    name: "Spider-Woman",
    stages: SPIDER_WOMAN_STAGES,
    set: "spider_woman_leader",
    sideScheme: SELF_PROPELLED_GLIDE,
    stageOne: RESISTANCE_CHOICES_ONE,
    stageTwo: RESISTANCE_CHOICES_TWO,
    randomOne: RESISTANCE_STAGE_ONE,
    randomTwo: RESISTANCE_STAGE_TWO,
    preferred: [OPEN_REBELLION, NEIGHBORHOOD_PROTECTORS],
    setup: "finesse",
    thirdRevealed: false,
  },
  [CW_SHE_HULK_ID]: {
    name: "She-Hulk",
    stages: SHE_HULK_STAGES,
    set: "she_hulk_leader",
    sideScheme: LEGAL_PRACTICE,
    stageOne: REGISTRATION_CHOICES_ONE,
    stageTwo: REGISTRATION_CHOICES_TWO,
    preferred: [ENFORCE_THE_LAW, MIGHTY_AVENGERS_STAGE],
    setup: "strength",
    thirdRevealed: false,
  },
  [CW_VISION_ID]: {
    name: "Vision",
    stages: VISION_STAGES,
    set: "vision_leader",
    sideScheme: JUST_PASSING_THROUGH,
    stageOne: RESISTANCE_CHOICES_ONE,
    stageTwo: RESISTANCE_CHOICES_TWO,
    preferred: [PROTECT_SECRET_IDENTITIES, EXPOSE_OVERREACH],
    setup: "mass",
    thirdRevealed: false,
  },
};
export const CIVIL_WAR_SCENARIOS: readonly string[] = Object.keys(LEADERS);
export const cwScenario = (villainId: string) => villainId in LEADERS;
/** The main schemes a leader's side offers for each stage, and the pair of
 * its preconstructed scenario. */
export function cwSchemeChoices(villainId: string) {
  const leader = LEADERS[villainId];
  return leader
    ? {
        stageOne: leader.stageOne,
        stageTwo: leader.stageTwo,
        preferred: leader.preferred,
      }
    : undefined;
}

// ------------------------------------------------------------------ state

export interface CivilWarState {
  leader: string;
  /** The leader's stage card for each villain stage, by stage - 1. */
  codes: string[];
  /** The stage 1B and stage 2B main schemes, in order. */
  schemes: string[];
  /** Negative Zone Prison: the allies facedown under it. */
  prison?: Piece[];
  /** "Cannot take damage this phase": the round and phase it lasts. */
  invulnerable?: string;
  /** Cut Off Support: the phase each player last placed its threat. */
  cutOff?: Record<string, string>;
  /** Supersonic Punch: Iron Man's current attack gains piercing. */
  piercing?: boolean;
}

export interface CivilWarPorts extends MutagenEnginePorts {
  log(s: GameState, text: string, kind?: "info" | "good" | "bad"): void;
  /** An encounter card discards itself by its own ability: Powerful
   * Enchantments, which stops players discarding attachments, does not. */
  discardSelf(s: GameState, id: string): void;
  /** A deck is searched or a card leaves it: hidden information moves. */
  revealHidden(s: GameState): void;
  /** Reveal an encounter card from any encounter zone; it resolves fully. */
  reveal(s: GameState, p: Piece, playerId: string): void;
  /** Deal this encounter card to the player facedown. */
  dealCard(s: GameState, p: Piece, playerId: string): void;
  giveTough(s: GameState, p: Piece): void;
  giveStatus(
    s: GameState,
    playerId: string,
    kind: "stunned" | "confused",
  ): void;
  hasStatus(
    s: GameState,
    playerId: string,
    kind: "stunned" | "confused",
  ): boolean;
  indirect(
    s: GameState,
    playerId: string,
    amount: number,
    sourceId: string,
    title: string,
  ): void;
  /** Discard the top cards of the player's deck. */
  mill(s: GameState, playerId: string, count: number): Piece[];
  resources(p: Piece): Resource[];
  heroName(s: GameState, playerId: string): string;
  /** Place threat now, as an interrupt. */
  placeThreat(s: GameState, target: string, amount: number): void;
  schemeLimit(s: GameState): number;
  endGame(s: GameState, won: boolean, reason: string): void;
  /** The enemy attacks this character: "hero" (the player's identity) or
   * an ally. */
  attackCharacter(
    s: GameState,
    enemyId: string,
    playerId: string,
    targetId: string,
    after?: Effect,
  ): void;
  healVillain(s: GameState, amount: number): void;
  /** A seeded random index below n. */
  pick(s: GameState, n: number): number;
  discardHandCard(s: GameState, playerId: string, id: string): void;
  /** Resolve this card's printed Boost ability for the player. */
  resolveBoost(s: GameState, p: Piece, playerId: string): void;
}

// ---------------------------------------------------------------- helpers

const E = (type: string, args: Record<string, unknown> = {}): Effect => ({
  ...args,
  type,
});
const CW = (type: string, args: Record<string, unknown> = {}) =>
  E(`cw:${type}`, args);
const O = (
  id: string,
  label: string,
  effects: Effect[],
  image?: string,
): Option => ({ id, label, effects, image });
const name = (p: Piece | string) => card(p).name;
/** Printed traits, without their periods: "Elite. S.H.I.E.L.D." gives
 * Elite and S.H.I.E.L.D. */
const traitsOf = (p: Piece | string) => [
  ...(card(p).traits || "")
    .split(/\.\s+/)
    .map((t) => t.replace(/\.$/, "").trim())
    .filter(Boolean),
  // High-Tech Suit counts as a Tech attachment.
  ...(typeof p === "string" ? [] : competitiveTraits(p)),
];
const live = (s: GameState, p: Piece) => !isTextBlank(s, p);
const alive = (s: GameState, playerId: string) =>
  s.players.some((seat) => seat.id === playerId && !seat.eliminated);
const isHero = (s: GameState, playerId: string) =>
  seatView(s, playerId).player.form === "hero";
const phaseKey = (s: GameState) => `${s.round}:${s.phase}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** Active attachments of these codes on the character. */
const attached = (s: GameState, id: string, codes: readonly string[]) =>
  s.attachments.filter(
    (a) => a.attachedTo === id && codes.includes(a.code) && live(s, a),
  );
const sideScheme = (s: GameState, code: string) =>
  s.sideSchemes.some((p) => p.code === code && live(s, p));
const mainIs = (s: GameState, code: string) =>
  !!s.civilWar && s.scheme.code === code;
const permanent = (p: Piece) => hasPrintedKeyword(card(p), "Permanent");
/** A card's printed When Revealed ability, above its boost text. */
const hasWhenRevealed = (s: GameState, m: Piece) =>
  live(s, m) &&
  /When Revealed/i.test((card(m).text || "").split(/<hr\s*\/?>/i)[0]);
const teamworkAvenger = (c: Card) =>
  keywordDeclarations(c).some(
    (d) => d.name === "Teamwork" && /avenger/i.test(d.argument || ""),
  );
/** Avenger minions, Drafted ones included. */
const avenger = (s: GameState, m: Piece) =>
  traitsOf(m).includes("Avenger") ||
  s.attachments.some((a) => a.attachedTo === m.id && a.code === DRAFTED);
const mightiestActive = (s: GameState) =>
  sideScheme(s, EARTHS_MIGHTIEST_HEROES);
/** The other Avenger minions whose printed keywords this one gains. */
function mightiestSources(s: GameState, m: Piece): Piece[] {
  if (!mightiestActive(s) || !avenger(s, m)) return [];
  return s.minions.filter(
    (o) => o.id !== m.id && !o.pendingDefeat && live(s, o) && avenger(s, o),
  );
}
/** "If Maria Hill is in play": a minion or ally with that title. */
function mariaHillInPlay(s: GameState) {
  return (
    s.minions.some((m) => name(m) === "Maria Hill") ||
    playerOrder(s).some(
      (seat) =>
        !seat.eliminated &&
        seatView(s, seat).player.inPlay.some(
          (p) => card(p).type_code === "ally" && name(p) === "Maria Hill",
        ),
    )
  );
}
const leaderOf = (s: GameState) =>
  s.civilWar ? LEADERS[s.civilWar.leader] : undefined;
/** The player's identity has the Unregistered trait: Hunting Rebel Heroes
 * (in hero form), Government Contractor, or their Unregistered Super. */
export function cwUnregistered(s: GameState, playerId: string) {
  if (!alive(s, playerId)) return false;
  if (mainIs(s, HUNTING_REBEL_HEROES) && isHero(s, playerId)) return true;
  if (sideScheme(s, GOVERNMENT_CONTRACTOR)) return true;
  return seatView(s, playerId).player.inPlay.some(
    (p) => UNREGISTERED_SUPER.includes(p.code) && live(s, p),
  );
}
/** Energy Channel on the villain (Permanent: its text cannot be blanked). */
const channel = (s: GameState) =>
  s.villain
    ? s.attachments.find(
        (a) => a.code === ENERGY_CHANNEL && a.attachedTo === s.villain.id,
      )
    : undefined;
/** The resource icons printed on a card. */
const printedIcons = (p: Piece) => {
  const c = card(p);
  return (
    (c.resource_energy || 0) +
    (c.resource_mental || 0) +
    (c.resource_physical || 0) +
    (c.resource_wild || 0)
  );
};
/** Finesse on the villain (Permanent: its text cannot be blanked). */
const finesseOf = (s: GameState) =>
  s.villain
    ? s.attachments.find(
        (a) => a.code === FINESSE && a.attachedTo === s.villain.id,
      )
    : undefined;
/** The status cards on a player's identity. */
const identityStatusCards = (s: GameState, playerId: string) => {
  const p = seatView(s, playerId).player;
  const count = (cards: number | undefined, flag: boolean | undefined) =>
    cards ?? (flag ? 1 : 0);
  return (
    count(p.stunCards, p.stunned) +
    count(p.confuseCards, p.confused) +
    count(p.toughCards, p.tough)
  );
};
/** A printed Boost ability, as Freedom Fighters resolves them. */
const hasBoostAbility = (s: GameState, p: Piece) =>
  !isTextBlank(s, p) && /<b>\s*Boost\s*<\/b>/i.test(card(p).text || "");
/** Freedom Fighters resolves a minion's Boost ability while the minion is in
 * play. One written for the boost card itself (putting it into play,
 * shuffling or dealing it, revealing it, its boost icons, the activation or
 * attack it joins) has no effect then. Civil War's own boost abilities
 * resolve here with their in-play reading. */
const boostResolvesInPlay = (p: Piece) => {
  if (CIVIL_WAR_SCRIPT_CODES.includes(p.code)) return true;
  const text = (card(p).text || "").split(/<b>\s*Boost\s*<\/b>/i)[1] || "";
  return !/into play|into the encounter deck|facedown encounter card|\breveal|\bthis (card|minion|enemy|activation|attack|boost)\b|activat|attack|boost card|boost icon|\[boost\]/i.test(
    text,
  );
};
/** The printed card types among discarded cards. */
const cardTypes = (pieces: Piece[]) =>
  new Set(pieces.map((p) => card(p).type_code)).size;
/** The topmost S.H.I.E.L.D. minion in the encounter discard pile. */
const topShieldMinion = (s: GameState) =>
  [...s.encounter.discard]
    .reverse()
    .find(
      (p) =>
        card(p).type_code === "minion" && traitsOf(p).includes("S.H.I.E.L.D"),
    );
/** The cards of these types the player controls that can be discarded. */
function controlled(s: GameState, playerId: string, types: string[]) {
  return seatView(s, playerId).player.inPlay.filter(
    (p) => types.includes(card(p).type_code) && !permanent(p),
  );
}

// ------------------------------------------------------------------ setup

export function civilWar(s: GameState) {
  return !!s.civilWar;
}
/** The stage card shown for the lobby's hit point preview. */
export function cwPreviewCode(villainId: string, expert: boolean) {
  const leader = LEADERS[villainId];
  return leader ? leader.stages[expert ? 2 : 0] : undefined;
}
/** Pick the main schemes and put the leader's first stage into play: I in
 * Standard, III in Expert. Unchosen schemes come from the seed, so that
 * consecutive seeds cover every pair. The 1B stage gains hinder 2 per hero
 * with more than one player. */
export function cwInit(
  s: GameState,
  choice: { stageOne?: string; stageTwo?: string },
) {
  const seed = s.seed >>> 0;
  const pick = (n: number, salt: number) =>
    Math.floor(seed / Math.max(1, salt)) % n;
  const leader = LEADERS[s.villainId];
  if (!leader) return;
  const expert = s.difficulty === "expert";
  const [one, two, three, four] = leader.stages;
  const codes = expert ? [one, three, four] : [one, two];
  const randomOne = leader.randomOne || leader.stageOne;
  const randomTwo = leader.randomTwo || leader.stageTwo;
  const stageOne =
    choice.stageOne && leader.stageOne.includes(choice.stageOne)
      ? choice.stageOne
      : randomOne[pick(randomOne.length, 1)];
  const stageTwo =
    choice.stageTwo && leader.stageTwo.includes(choice.stageTwo)
      ? choice.stageTwo
      : randomTwo[pick(randomTwo.length, randomOne.length)];
  s.civilWar = { leader: s.villainId, codes, schemes: [stageOne, stageTwo] };
  const code = codes[s.villain.stage - 1];
  const c = card(code);
  s.villain.code = code;
  s.villain.maxHp = (c.health || 0) * (c.health_per_hero ? s.playerCount : 1);
  s.villain.hp = s.villain.maxHp;
  s.villain.tough = printedKeyword(c, "Toughness") > 0;
  s.scheme = {
    code: stageOne,
    threat: stageOneHinder(s),
    index: 0,
  };
}
/** "If there is more than 1 player on your team, this stage gains hinder
 * 2 per hero." */
function stageOneHinder(s: GameState) {
  return s.playerCount > 1 ? 2 * s.playerCount : 0;
}
/** The leader's stage cards, in place of the scenario's. */
export function cwVillainCodes(s: GameState, fallback: readonly string[]) {
  return s.civilWar?.codes || fallback;
}
/** The chosen main schemes, in place of the scenario's. */
export function cwSchemeCodes(s: GameState): readonly string[] | undefined {
  return s.civilWar?.schemes;
}
/** Setup, after the opening hands: 1A finds the leader's side scheme, the
 * first stage (I's Setup, III's When Revealed) adds a leader attachment,
 * then the 1B stage's When Revealed. */
export function cwSetupEffects(s: GameState): Effect[] {
  const leader = leaderOf(s);
  if (!leader) return [];
  const actorId = s.firstPlayerId;
  return [
    CW("leader-scheme", { actorId }),
    leader.setup === "channel"
      ? CW("energy-channel", { actorId })
      : leader.setup === "shield"
        ? CW("shield-attach", { setup: true, actorId })
        : leader.setup === "finesse"
          ? CW("finesse-setup", { actorId })
          : leader.setup === "strength"
            ? CW("find-attach", { code: SUPERHUMAN_STRENGTH, actorId })
            : leader.setup === "mass"
              ? CW("find-attach", { code: DENSE, actorId })
              : CW("search-attachment", { discard: false, actorId }),
    ...mainRevealed(s, s.scheme.code, actorId),
  ];
}
/** A main scheme stage's When Revealed ability. */
function mainRevealed(s: GameState, code: string, actorId: string): Effect[] {
  const remaining = playerOrder(s)
    .filter((seat) => !seat.eliminated)
    .map((seat) => seat.id);
  if (code === SHIELD_RECRUITS || code === GATHERING_SUPPORT)
    return [
      CW("deal-search", {
        kind: "minion",
        discard: false,
        remaining,
        source: code,
        actorId,
      }),
    ];
  if (code === THE_INITIATIVE || code === NEIGHBORHOOD_PROTECTORS)
    return [
      CW("deal-search", {
        kind: "side_scheme",
        discard: true,
        remaining,
        source: code,
        actorId,
      }),
    ];
  return [];
}
/** The main scheme advanced to stage 2B. */
export function cwMainAdvanced(s: GameState): Effect[] {
  return s.civilWar ? mainRevealed(s, s.scheme.code, s.firstPlayerId) : [];
}
/** A leader stage's When Revealed: II and IV deal each player an encounter
 * card and cannot take damage this phase; III adds a leader attachment. */
export function cwVillainRevealed(s: GameState): Effect[] {
  const leader = leaderOf(s);
  if (!leader || !s.villain || isTextBlank(s, s.villain)) return [];
  const index = leader.stages.indexOf(s.villain.code);
  if (index === 1 || index === 3) {
    s.civilWar!.invulnerable = phaseKey(s);
    return [
      CW("log", {
        text: `${name(s.villain)}: each player is dealt an encounter card, and ${name(s.villain)} cannot take damage this phase.`,
        kind: "bad",
      }),
      ...playerOrder(s)
        .filter((seat) => !seat.eliminated)
        .map((seat) => E("dealEncounter", { playerId: seat.id })),
    ];
  }
  if (index === 2 && leader.thirdRevealed)
    return [
      CW("search-attachment", { discard: false, actorId: s.activePlayerId }),
    ];
  return [];
}
/** Negative Zone Prison: 1 less per facedown card under it. */
export function cwMainLimit(s: GameState): number | undefined {
  if (!mainIs(s, NEGATIVE_ZONE_PRISON)) return undefined;
  return Math.max(
    0,
    (card(s.scheme.code).threat || 0) * s.playerCount -
      (s.civilWar!.prison?.length || 0),
  );
}
/** After step 1 of the villain phase: Vision's stages flip his mass form
 * attachment; Public Outrage, Superhero Jailbreak and Protect Secret
 * Identities act for each player. */
export function cwStepOne(s: GameState): Effect[] {
  const out: Effect[] = [];
  if (
    s.villain &&
    VISION_STAGES.includes(s.villain.code) &&
    !isTextBlank(s, s.villain) &&
    massForm(s)
  )
    out.push(CW("mass-flip", { source: s.villain.code }));
  const seats = playerOrder(s).filter((seat) => !seat.eliminated);
  // Protect Secret Identities: each player discards the top 3 cards of
  // their deck.
  if (mainIs(s, PROTECT_SECRET_IDENTITIES))
    out.push(
      ...seats.map((seat) =>
        CW("atlantean-mill", {
          playerId: seat.id,
          count: 3,
          source: PROTECT_SECRET_IDENTITIES,
          actorId: seat.id,
        }),
      ),
    );
  const kind = mainIs(s, PUBLIC_OUTRAGE)
    ? "outrage"
    : mainIs(s, SUPERHERO_JAILBREAK)
      ? "jailbreak"
      : "";
  if (kind)
    out.push(
      ...seats.map((seat) => CW(kind, { playerId: seat.id, actorId: seat.id })),
    );
  return out;
}
/** Cut Off Support: when a player reveals a treachery (once per phase per
 * player), as an interrupt. */
export function cwTreacheryRevealed(
  s: GameState,
  p: Piece,
  ports: Pick<CivilWarPorts, "log" | "placeThreat">,
) {
  if (card(p).type_code !== "treachery") return;
  // Finesse: 1 skill counter for each revealed treachery (3 at most).
  const finesse = finesseOf(s);
  if (finesse && finesse.counters < 3) {
    finesse.counters += 1;
    ports.log(s, `Finesse: 1 skill counter (${finesse.counters}).`, "bad");
  }
  const scheme = mainIs(s, CUT_OFF_SUPPORT)
    ? CUT_OFF_SUPPORT
    : mainIs(s, OPEN_REBELLION)
      ? OPEN_REBELLION
      : "";
  if (!scheme) return;
  const playerId = s.activePlayerId;
  const used = (s.civilWar!.cutOff ||= {});
  if (used[playerId] === phaseKey(s)) return;
  used[playerId] = phaseKey(s);
  ports.log(s, `${name(scheme)}: 1 threat for the revealed treachery.`, "bad");
  ports.placeThreat(s, "main", 1);
}
/** No Going Back and Expose Overreach: allies enter play exhausted. */
export function cwAlliesEnterExhausted(s: GameState) {
  return mainIs(s, NO_GOING_BACK) || mainIs(s, EXPOSE_OVERREACH);
}

// --------------------------------------------------------------- constant

/** Granted keywords. */
export function cwKeyword(
  s: GameState,
  p: { id: string; code: string },
  keyword: string,
): number {
  // Life Model Decoy: the attached character gains stalwart.
  if (keyword === "Stalwart" && attached(s, p.id, [LIFE_MODEL_DECOY]).length)
    return 1;
  // Paladin's Pistol: the attached character's attack gains ranged and
  // overkill.
  if (
    (keyword === "Ranged" || keyword === "Overkill") &&
    s.attack?.attacker === p.id &&
    attached(s, p.id, [PALADINS_PISTOL]).length
  )
    return 1;
  // Crescent Dart: the attached character's attack gains piercing and
  // ranged.
  if (
    (keyword === "Piercing" || keyword === "Ranged") &&
    s.attack?.attacker === p.id &&
    attached(s, p.id, [CRESCENT_DART]).length
  )
    return 1;
  // Resistance Fighter and Mad Jack's Platform: the attached minion gains
  // stalwart.
  if (
    keyword === "Stalwart" &&
    attached(s, p.id, [RESISTANCE_FIGHTER, MAD_JACKS_PLATFORM]).length
  )
    return 1;
  // Venom Blast: Spider-Woman's attack gains ranged, piercing and overkill
  // for the skill counters it removed from Finesse.
  if (
    s.attack?.attacker === p.id &&
    s.attack.activationAfter?.type === "cw:venom-blast-done"
  ) {
    const removed = s.attack.cwFinesse || 0;
    if (keyword === "Ranged" && removed >= 1) return 1;
    if (keyword === "Piercing" && removed >= 2) return 1;
    if (keyword === "Overkill" && removed >= 3) return 1;
  }
  // Neptune's Trident and Taskmaster's Sword: the attached character's
  // attacks gain piercing.
  if (
    keyword === "Piercing" &&
    s.attack?.attacker === p.id &&
    attached(s, p.id, [NEPTUNES_TRIDENT, TASKMASTERS_SWORD]).length
  )
    return 1;
  if (s.villain && p.id === s.villain.id) {
    if (
      keyword === "Stalwart" &&
      attached(s, p.id, [
        MARK_V_HELMET,
        CAPTAIN_MARVELS_HELMET,
        CAPS_HELMET,
        FOCUSED_RAGE,
        SOLAR_GEM,
      ]).length
    )
      return 1;
    // Going Underground and Enforce the Law: the enemy leader gains steady.
    if (
      keyword === "Steady" &&
      (mainIs(s, GOING_UNDERGROUND) || mainIs(s, ENFORCE_THE_LAW))
    )
      return 1;
    // Super-Soldier Serum and Superhuman Strength: the leader's attack
    // gains overkill.
    if (
      keyword === "Overkill" &&
      s.attack?.attacker === p.id &&
      attached(s, p.id, [SUPER_SOLDIER_SERUM, SUPERHUMAN_STRENGTH]).length
    )
      return 1;
    // Energy Channel: Captain Marvel's attack gains overkill.
    if (
      keyword === "Overkill" &&
      s.attack?.attacker === p.id &&
      s.attack.activationAfter?.type === "cw:overkill-done"
    )
      return 1;
    if (keyword === "Ranged" && attached(s, p.id, [POWERED_GAUNTLETS]).length)
      return 1;
    // Arc Reactor, Vision's Cape; Cap's Shield gives its character
    // retaliate 1.
    if (keyword === "Retaliate")
      return attached(s, p.id, [ARC_REACTOR, CAPS_SHIELD, VISIONS_CAPE]).length;
    if (
      keyword === "Piercing" &&
      s.civilWar?.piercing &&
      s.attack?.attacker === p.id
    )
      return 1;
    return 0;
  }
  const minion = s.minions.find((m) => m.id === p.id);
  if (!minion) return 0;
  // Homeland Security, Rallying Call and S.H.I.E.L.D. Patrol: each minion
  // gains guard.
  if (
    keyword === "Guard" &&
    (mainIs(s, HOMELAND_SECURITY) ||
      mainIs(s, RALLYING_CALL) ||
      sideScheme(s, SHIELD_PATROL) ||
      sideScheme(s, THE_DEFENDERS))
  )
    return 1;
  // Venom: his attacks gain piercing.
  if (keyword === "Piercing" && minion.code === VENOM && live(s, minion))
    return 1;
  // Hawkeye: his attacks gain piercing and ranged.
  if (
    (keyword === "Piercing" || keyword === "Ranged") &&
    minion.code === HAWKEYE_MINION &&
    live(s, minion)
  )
    return 1;
  // Earth's Mightiest Heroes: the printed keywords of each other Avenger.
  const sources = mightiestSources(s, minion);
  if (!sources.length) return 0;
  const kw = keyword as PrintedKeyword;
  if (keyword === "Retaliate")
    return sources.reduce((n, o) => n + printedKeyword(card(o), kw), 0);
  return sources.some((o) => hasPrintedKeyword(card(o), kw)) ? 1 : 0;
}
/** Rocket Boots: Iron Man gains Aerial. Drafted: Avenger. Unregistered:
 * Hunting Rebel Heroes, Government Contractor and Unregistered Super. */
export function cwTrait(s: GameState, target: string, trait: string) {
  if (
    trait === "Aerial" &&
    s.villain &&
    (target === s.villain.id || target === "villain")
  )
    return attached(s, s.villain.id, [ROCKET_BOOTS]).length > 0;
  if (trait === "Avenger" && s.minions.some((m) => m.id === target))
    return attached(s, target, [DRAFTED]).length > 0;
  if (trait === "Unregistered") {
    const playerId =
      target === "hero"
        ? s.activePlayerId
        : target.startsWith("hero:")
          ? target.slice(5)
          : undefined;
    return !!playerId && cwUnregistered(s, playerId);
  }
  return false;
}
/** Drafted: the attached minion gets +2 hit points. */
export function cwHealth(s: GameState, p: Piece) {
  return s.minions.some((m) => m.id === p.id)
    ? attached(s, p.id, [DRAFTED]).length * 2 +
        attached(s, p.id, [RESISTANCE_FIGHTER, MAD_JACKS_PLATFORM]).length * 4
    : 0;
}
/** Iron Man gets +1 SCH for each Tech attachment on him (+3 at most).
 * Cape-Killer gets +2 ATK attacking an Unregistered identity. */
export function cwEnemyStat(
  s: GameState,
  p: { id: string; code: string },
  kind: "attack" | "scheme",
  playerId?: string,
): number {
  if (
    kind === "attack" &&
    s.villain &&
    p.id === s.villain.id &&
    (mainIs(s, SECRET_AVENGERS_STAGE) || mainIs(s, MIGHTY_AVENGERS_STAGE)) &&
    s.attack?.attacker === p.id
  )
    // +1 ATK while attacking, +2 instead when the attack is undefended.
    return (!s.attack.defender || s.attack.defender === "none") &&
      !s.attack.eventDefense
      ? 2
      : 1;
  if (
    kind === "attack" &&
    s.villain &&
    p.id === s.villain.id &&
    s.attack?.attacker === p.id &&
    s.attack.cwFinesse
  )
    return s.attack.cwFinesse;
  if (kind === "attack") {
    const m = s.minions.find((q) => q.id === p.id);
    return m?.code === CAPE_KILLER &&
      live(s, m) &&
      !!playerId &&
      cwUnregistered(s, playerId)
      ? 2
      : 0;
  }
  if (!s.villain || p.id !== s.villain.id) return 0;
  if (!IRON_MAN_STAGES.includes(s.villain.code) || isTextBlank(s, s.villain))
    return 0;
  const tech = s.attachments.filter(
    (a) => a.attachedTo === p.id && traitsOf(a).includes("Tech"),
  ).length;
  return Math.min(3, tech);
}
/** Executive Order's boost: 3 boost icons while Maria Hill is in play. */
export function cwBoostIcons(s: GameState, p: Piece): number {
  const gained = (s.attack || s.scheming)?.cwExtraIcons?.[p.id] || 0;
  // Inconspicuous: 1 boost icon for each status card on your identity.
  const inconspicuous =
    p.code === INCONSPICUOUS && live(s, p)
      ? identityStatusCards(s, s.activePlayerId)
      : 0;
  return (
    gained +
    inconspicuous +
    (p.code === EXECUTIVE_ORDER && live(s, p) && mariaHillInPlay(s) ? 3 : 0)
  );
}
/** "This card gains surge." */
export function cwRevealCard(s: GameState, p: Piece, c: Card): Card {
  // Homeland Security and Young Avengers: the first minion revealed each
  // round gains surge.
  if (
    c.type_code === "minion" &&
    (s.modules || [s.module]).some(
      (set) => set === "shield_ops" || set === "young_avengers",
    ) &&
    firstMinionOfRound(s, p) &&
    homelandActive(s) &&
    printedKeyword(c, "Surge") === 0
  )
    c = { ...c, text: `Surge.\n${c.text || ""}` };
  if (
    !CIVIL_WAR_SCRIPT_CODES.includes(p.code) ||
    isTextBlank(s, p) ||
    printedKeyword(c, "Surge") > 0
  )
    return c;
  const surge =
    (MIGHTY_AVENGERS.includes(rules(p.code)) &&
      !s.minions.some((m) => hasWhenRevealed(s, m))) ||
    (p.code === EXECUTIVE_ORDER && mariaHillInPlay(s)) ||
    (p.code === EXCESSIVE_FORCE && !s.minions.length) ||
    // Freedom Fighters: no minion in play has a Boost ability to resolve.
    (FREEDOM_FIGHTERS.includes(p.code) &&
      !s.minions.some((m) => hasBoostAbility(s, m))) ||
    // Switching Sides: no ally leaves play.
    (p.code === SWITCHING_SIDES &&
      !controlled(s, s.activePlayerId, ["ally"]).length) ||
    // Venom Blast against an alter-ego.
    (p.code === VENOM_BLAST && !isHero(s, s.activePlayerId)) ||
    // Protect the Innocent: the enemy leader was already tough.
    (p.code === PROTECT_THE_INNOCENT && !!s.villain?.tough) ||
    // Resistance Fighter: no minion to attach to.
    (p.code === RESISTANCE_FIGHTER && !s.minions.length) ||
    // Mad Jack's Platform: no minion to attach to.
    (p.code === MAD_JACKS_PLATFORM && !s.minions.length) ||
    // Ground Stomp: no character of yours left to exhaust.
    (p.code === GROUND_STOMP && !readyCharacters(s, s.activePlayerId).length) ||
    // Gamma Slam: no ally or support whose cost places threat.
    (p.code === GAMMA_SLAM &&
      highestCost(controlled(s, s.activePlayerId, ["ally", "support"])).cost <=
        0) ||
    // Jester's Yo-Yo: no card of yours to discard.
    (p.code === JESTERS_YO_YO && !yoyoCards(s, s.activePlayerId).length);
  return surge ? { ...c, text: `Surge.\n${c.text || ""}` } : c;
}
/** Mark V Armor takes Iron Man's damage. */
export function cwArmor(s: GameState): Piece | undefined {
  return s.villain ? attached(s, s.villain.id, [MARK_V_ARMOR])[0] : undefined;
}
/** Damage that cannot be taken: a stage II or IV leader this phase, or an
 * attack against a Life Model Decoy's character (which is discarded). */
export function cwDamageProhibited(
  s: GameState,
  target: string,
  fromAttack: boolean,
  ports: Pick<CivilWarPorts, "discardPiece" | "queue">,
  source?: string,
): string | undefined {
  // Mass Increase: an attack against Vision while the Dense attachment is
  // in play deals no damage, and the attacking character is stunned.
  const mass = massForm(s);
  const increase =
    fromAttack && s.villain && target === s.villain.id && mass?.code === DENSE
      ? attached(s, target, [MASS_INCREASE])[0]
      : undefined;
  if (increase) {
    ports.discardPiece(s, increase.id);
    ports.queue(
      s,
      E("status", { target: attackingCharacter(s, source), status: "stunned" }),
    );
    return "Mass Increase: the attack's damage is prevented, and the attacking character is stunned.";
  }
  if (
    s.civilWar?.invulnerable === phaseKey(s) &&
    s.villain &&
    target === s.villain.id
  )
    return `${name(s.villain)} cannot take damage this phase.`;
  const minion = s.minions.find((m) => m.id === target);
  if (
    minion &&
    sideScheme(s, RULER_OF_ATLANTIS) &&
    traitsOf(minion).includes("Atlantis")
  )
    return "Ruler of Atlantis: each Atlantis minion cannot take damage.";
  if (!fromAttack) return undefined;
  const decoy = attached(s, target, [LIFE_MODEL_DECOY])[0];
  if (!decoy) return undefined;
  ports.discardPiece(s, decoy.id);
  return "Life Model Decoy: the attack's damage is prevented and the decoy is discarded.";
}
/** Cosmic Flight: Captain Marvel takes no more than 3 damage from an attack,
 * and one copy is discarded for it. */
export function cwAttackCap(
  s: GameState,
  target: string,
  n: number,
  ports: Pick<CivilWarPorts, "discardPiece" | "log">,
): number {
  if (!s.villain || target !== s.villain.id) return n;
  // Self-propelled Glide: 1 less for each skill counter on Finesse.
  const glide = finesseOf(s)?.counters || 0;
  if (glide && sideScheme(s, SELF_PROPELLED_GLIDE) && n > 0) {
    const reduced = Math.max(0, n - glide);
    ports.log(
      s,
      `Self-propelled Glide: ${name(s.villain)} takes ${glide} less damage from the attack.`,
      "bad",
    );
    n = reduced;
  }
  if (n <= 3) return n;
  // Damage she would not take: this phase's stage, tough, or a decoy.
  if (
    s.civilWar?.invulnerable === phaseKey(s) ||
    s.villain.tough ||
    attached(s, target, [LIFE_MODEL_DECOY]).length
  )
    return n;
  const flight = attached(s, target, [COSMIC_FLIGHT])[0];
  if (!flight) return n;
  ports.discardPiece(s, flight.id);
  ports.log(
    s,
    `Cosmic Flight: ${name(s.villain)} takes 3 of the ${n} damage, and Cosmic Flight is discarded.`,
    "bad",
  );
  return 3;
}
/** After a hero attacks the villain: Energy Channel gains a counter, and
 * Cap's Shield goes to a hero who used their ATK and damaged him. */
export function cwAfterHeroAttack(
  s: GameState,
  target: string,
  attack: { basic?: boolean; damage?: number } = {},
): Effect[] {
  if (!s.villain || target !== s.villain.id) return [];
  const effects: Effect[] = [];
  if (
    attack.basic &&
    (attack.damage || 0) > 0 &&
    attached(s, s.villain.id, [CAPS_SHIELD]).length
  )
    effects.push(
      CW("shield-to-hero", {
        playerId: s.activePlayerId,
        actorId: s.activePlayerId,
      }),
    );
  if (channel(s))
    effects.push(
      CW("channel-attacked", {
        attacker: "hero",
        playerId: s.activePlayerId,
        actorId: s.activePlayerId,
      }),
    );
  return effects;
}
/** Cap's Shield: the hero it is attached to gains retaliate 1. */
export function cwHeroRetaliate(s: GameState, playerId: string): number {
  return s.attachments.filter(
    (a) => a.code === CAPS_SHIELD && a.attachedTo === `hero:${playerId}`,
  ).length;
}
/** Cap's Shield: attacks against its character lose piercing. */
export function cwPiercingLost(s: GameState, target: string): boolean {
  const id =
    target === "hero"
      ? `hero:${s.activePlayerId}`
      : target === "villain" && s.villain
        ? s.villain.id
        : target;
  return s.attachments.some(
    (a) => a.code === CAPS_SHIELD && a.attachedTo === id,
  );
}
/** Spider-Woman's Forced Interrupt as she attacks: +1 ATK for each skill
 * counter on Finesse, and they are removed. */
export function cwAttackStarted(
  s: GameState,
  id: string,
  ports: Pick<CivilWarPorts, "log" | "discardPiece">,
) {
  if (!s.attack || !s.villain || id !== s.villain.id) return;
  densityControl(s, "attack", ports);
  if (
    !SPIDER_WOMAN_STAGES.includes(s.villain.code) ||
    isTextBlank(s, s.villain)
  )
    return;
  const finesse = finesseOf(s);
  if (!finesse?.counters) return;
  s.attack.cwFinesse = finesse.counters;
  ports.log(
    s,
    `Finesse: ${name(s.villain)} gets +${finesse.counters} ATK for this attack, and its skill counters are removed.`,
    "bad",
  );
  finesse.counters = 0;
}
/** Contaminant Immunity: when Spider-Woman would be stunned or confused, it
 * is discarded instead and she gets a tough status card. */
export function cwPreventStatus(
  s: GameState,
  id: string,
  kind: string,
  ports: Pick<CivilWarPorts, "discardPiece" | "giveTough" | "log">,
): boolean {
  if (kind !== "stunned" && kind !== "confused") return false;
  if (!s.villain || id !== s.villain.id) return false;
  const immunity = attached(s, s.villain.id, [CONTAMINANT_IMMUNITY])[0];
  if (!immunity) return false;
  ports.discardPiece(s, immunity.id);
  ports.log(
    s,
    `Contaminant Immunity: ${name(s.villain)} is not ${kind}; the card is discarded and she gets a tough status card.`,
    "bad",
  );
  if (!s.villain.tough) ports.giveTough(s, s.villain);
  return true;
}
/** Defend Hell's Kitchen: threat cannot be removed from it while a
 * Defender minion is in play. */
export function cwSchemeLocked(
  s: GameState,
  target: string,
  source?: string,
): boolean {
  const scheme = s.sideSchemes.find((p) => p.id === target);
  if (!scheme || isTextBlank(s, scheme)) return false;
  // Defend Hell's Kitchen and The Thunderbolts: while a Defender
  // (Thunderbolt) minion is in play.
  if (scheme.code === DEFEND_HELLS_KITCHEN)
    return s.minions.some((m) => traitsOf(m).includes("Defender"));
  if (scheme.code === THE_THUNDERBOLTS)
    return s.minions.some((m) => traitsOf(m).includes("Thunderbolt"));
  // Legal Practice: heroes and allies cannot remove its threat; its own
  // Alter-Ego Response can.
  if (scheme.code === LEGAL_PRACTICE) return source !== scheme.id;
  return false;
}
/** Tangled Up: when the attached hero would attack or thwart, it is
 * discarded instead. */
export function cwTangledUp(
  s: GameState,
  playerId: string,
  action: "attack" | "thwart",
  ports: Pick<CivilWarPorts, "discardSelf" | "log">,
): boolean {
  const tangled = s.attachments.find(
    (a) =>
      a.code === TANGLED_UP &&
      a.attachedTo === `hero:${playerId}` &&
      live(s, a),
  );
  if (!tangled) return false;
  ports.discardSelf(s, tangled.id);
  ports.log(s, `Tangled Up is discarded instead of the ${action}.`, "bad");
  return true;
}
/** Guerilla Warfare: after a status card is placed on the enemy leader. */
export function cwStatusPlaced(s: GameState, id: string): Effect[] {
  if (!s.villain || id !== s.villain.id || !mainIs(s, GUERILLA_WARFARE))
    return [];
  return [
    CW("log", {
      text: "Guerilla Warfare: 1 threat for the status card on the villain.",
      kind: "bad",
    }),
    E("threat", { target: "main", amount: 1 }),
  ];
}
/** Horn of Proteus: when the attached character schemes, it gets a tough
 * status card. */
export function cwSchemes(
  s: GameState,
  p: Piece,
  ports: Pick<CivilWarPorts, "giveTough" | "log" | "discardPiece">,
) {
  if (s.villain && p.id === s.villain.id) densityControl(s, "scheme", ports);
  const horn = attached(s, p.id, [HORN_OF_PROTEUS])[0];
  if (!horn || p.tough) return;
  ports.giveTough(s, p);
  ports.log(s, `Horn of Proteus: ${name(p)} gets a tough status card.`, "bad");
}
/** Energy Channel: after an ally attacks Captain Marvel. */
export function cwAfterAllyAttack(
  s: GameState,
  ally: Piece,
  target: string,
  attack: boolean,
): Effect[] {
  if (!attack || !s.villain || target !== s.villain.id || !channel(s))
    return [];
  return [
    CW("channel-attacked", {
      attacker: ally.id,
      playerId: s.activePlayerId,
      actorId: s.activePlayerId,
    }),
  ];
}
/** After an enemy's attack: Paladin's Pistol is discarded, and Captain
 * Marvel's stages gain an energy counter when her attack defeats a
 * character. */
export function cwAfterAttack(
  s: GameState,
  r: {
    token: string;
    attackerId: string;
    defeated: boolean;
    targetId?: string;
    playerId?: string;
    damage?: number;
    identityDamage?: number;
    marker?: string;
  },
): MutagenForcedResponse[] {
  const responses: MutagenForcedResponse[] = [];
  // Paladin's Pistol and Super-Soldier Serum: discarded after the attack.
  const spent = s.attachments.filter(
    (a) =>
      a.attachedTo === r.attackerId &&
      (a.code === PALADINS_PISTOL ||
        a.code === SUPER_SOLDIER_SERUM ||
        a.code === SUPERHUMAN_STRENGTH ||
        a.code === CRESCENT_DART),
  );
  if (spent.length)
    responses.push({
      id: `${r.token}:cw-pistol`,
      title: name(spent[0]),
      effects: [CW("pistol-discard", { ids: spent.map((a) => a.id) })],
    });
  if (
    r.defeated &&
    s.villain &&
    r.attackerId === s.villain.id &&
    CAPTAIN_MARVEL_STAGES.includes(s.villain.code) &&
    !isTextBlank(s, s.villain) &&
    channel(s)
  )
    responses.push({
      id: `${r.token}:cw-energy`,
      sourceId: s.villain.id,
      title: name(s.villain),
      effects: [CW("energy", { amount: 1, source: s.villain.code })],
    });
  const heroId = r.playerId ? `hero:${r.playerId}` : "";
  const heroDamaged =
    (!!heroId && r.targetId === heroId && (r.damage || 0) > 0) ||
    (r.identityDamage || 0) > 0;
  // Heroic Strike: a character this attack damages is stunned.
  if (r.marker === "cw:heroic-done" && ((r.damage || 0) > 0 || heroDamaged))
    responses.push({
      id: `${r.token}:cw-heroic`,
      title: name(HEROIC_STRIKE),
      effects: [
        CW("heroic-stun", {
          targetId: r.targetId,
          hero: heroDamaged,
          playerId: r.playerId,
          actorId: r.playerId,
        }),
      ],
    });
  // Cap's Shield: back to Captain America after his attack damages the hero
  // it is attached to.
  if (
    s.villain &&
    r.attackerId === s.villain.id &&
    heroDamaged &&
    s.attachments.some((a) => a.code === CAPS_SHIELD && a.attachedTo === heroId)
  )
    responses.push({
      id: `${r.token}:cw-shield`,
      title: name(CAPS_SHIELD),
      effects: [CW("shield-attach", { actorId: r.playerId })],
    });
  return responses;
}

// --------------------------------------------------------------- triggers

/** Teamwork (Avenger): the entrant activates if another Avenger minion is
 * in play. Earth's Mightiest Heroes shares it with each Avenger minion. */
export function cwEngaged(s: GameState, p: Piece): Effect[] {
  if (!live(s, p)) return [];
  const teamwork =
    teamworkAvenger(card(p)) ||
    mightiestSources(s, p).some((o) => teamworkAvenger(card(o)));
  return teamwork ? [CW("teamwork", { id: p.id })] : [];
}
/** Dangerous Recruits: a defeated minion becomes a facedown boost card. */
export function cwMinionDefeated(s: GameState, m: Piece): Effect[] {
  const own = RESISTANCE_AVENGERS.includes(m.code) && !isTextBlank(s, m);
  return own || sideScheme(s, DANGEROUS_RECRUITS)
    ? [CW("recruit", { id: m.id })]
    : [];
}
/** Negative Zone Prison: after an ally is defeated by an enemy attack. */
export function cwAllyDefeated(
  s: GameState,
  m: Piece,
  enemyAttack: boolean,
): Effect[] {
  return enemyAttack && mainIs(s, NEGATIVE_ZONE_PRISON)
    ? [CW("prison", { id: m.id, ownerId: m.ownerId })]
    : [];
}
/** When Defeated: Stark Tower, The Fifty State Initiative and the
 * S.H.I.E.L.D. Helicarrier. */
export function cwSchemeDefeated(
  s: GameState,
  p: Piece,
  playerId: string,
): Effect[] {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code) || isTextBlank(s, p)) return [];
  if (p.code === STARK_TOWER)
    return [CW("search-attachment", { discard: true, actorId: playerId })];
  if (p.code === FIFTY_STATE_INITIATIVE) return [CW("fifty-state")];
  if (p.code === SHIELD_HELICARRIER && alive(s, playerId))
    return [CW("helicarrier", { playerId, actorId: playerId })];
  if (p.code === ALPHA_FLIGHT_STATION)
    return [CW("energy", { amount: 3, source: p.code, playerId })];
  if (p.code === ARREST_ORDER && alive(s, playerId))
    return [CW("arrest", { playerId, actorId: playerId })];
  if (p.code === HEROES_FOR_HIRE && alive(s, playerId))
    return [
      CW("deal-unregistered", { playerId, source: p.code, actorId: playerId }),
    ];
  if (p.code === FEARLESS_DETERMINATION)
    return [
      CW("shield-attach", { actorId: playerId }),
      CW("fearless", { playerId, actorId: playerId }),
    ];
  if (p.code === NEW_AVENGERS_SCHEME) return [CW("new-avengers")];
  if (p.code === SECRET_AVENGERS_SCHEME)
    return [CW("secret-avengers", { playerId, actorId: playerId })];
  if (p.code === CLOAK_AND_DAGGER_SCHEME)
    return [CW("heal-villain", { amount: 3, tough: true, source: p.code })];
  // Taskmaster's Academy: a tough status card and a facedown boost card
  // for the enemy leader.
  if (p.code === TASKMASTERS_ACADEMY)
    return [
      CW("villain-tough", { source: p.code }),
      CW("facedown-boost", { source: p.code }),
    ];
  // Deadly Duo: each player discards the top 8 cards of their deck.
  if (p.code === DEADLY_DUO) return [CW("deadly-duo")];
  // Just Passing Through: the defeating player is confused, otherwise
  // stunned.
  if (p.code === JUST_PASSING_THROUGH && alive(s, playerId))
    return [
      CW("status-or", {
        playerId,
        kind: "confused",
        otherwise: "stunned",
        source: p.code,
        actorId: playerId,
      }),
    ];
  // Superpowered Siblings: the defeating player discards 1 card from their
  // hand.
  if (p.code === SUPERPOWERED_SIBLINGS && alive(s, playerId))
    return [CW("hand-choose", { playerId, source: p.code, actorId: playerId })];
  // Khonshu's Avatar: discard until a treachery and resolve its When
  // Revealed ability.
  if (p.code === KHONSHUS_AVATAR)
    return [
      CW("khonshu-dig", {
        playerId,
        maximum: s.encounter.deck.length,
        actorId: playerId,
      }),
    ];
  // The Royal Guard: the defeating player is dealt a Blood Debt.
  if (p.code === THE_ROYAL_GUARD && alive(s, playerId))
    return [CW("deal-blood-debt", { playerId, actorId: playerId })];
  return [];
}
const RESPONSE_COSTS: Record<string, Resource[]> = {
  [POWERED_GAUNTLETS]: ["energy", "physical"],
  [ROCKET_BOOTS]: ["energy", "physical"],
  [MARK_V_HELMET]: ["mental", "physical"],
  [ARC_REACTOR]: ["mental", "physical"],
  [SOLAR_GEM]: ["energy", "physical"],
  [VISIONS_CAPE]: ["energy", "mental"],
};
/** Hero Responses of Iron Man's attachments after a basic attack against
 * him. */
export function cwAfterBasicAttack(
  s: GameState,
  targetId: string,
  ports?: Pick<CivilWarPorts, "canPay">,
): Effect[] {
  if (!s.civilWar || !s.villain || targetId !== s.villain.id) return [];
  if (s.player.form !== "hero") return [];
  return armorOptions(s, [], ports).length
    ? [
        CW("basic-response", {
          used: [],
          actorId: s.activePlayerId,
          mandatory: false,
        }),
      ]
    : [];
}
function armorOptions(
  s: GameState,
  used: string[],
  ports?: Pick<CivilWarPorts, "canPay">,
): Option[] {
  const out: Option[] = [];
  for (const a of s.attachments) {
    if (a.attachedTo !== s.villain.id || !live(s, a) || used.includes(a.id))
      continue;
    const cost = RESPONSE_COSTS[a.code];
    if (cost) {
      if (!ports || ports.canPay(s, 2, cost))
        out.push(
          O(
            a.id,
            `Spend ${cost.join(" and ")} · discard ${name(a)}`,
            [CW("armor-pay", { id: a.id, used, cost })],
            a.code,
          ),
        );
      continue;
    }
    // Captain Marvel's and Captain America's Helmets: 3 resources of the
    // same type.
    if (a.code !== CAPTAIN_MARVELS_HELMET && a.code !== CAPS_HELMET) continue;
    for (const type of ["energy", "mental", "physical"] as Resource[]) {
      const same: Resource[] = [type, type, type];
      if (ports && !ports.canPay(s, 3, same)) continue;
      out.push(
        O(
          `${a.id}:${type}`,
          `Spend 3 ${type} · discard ${name(a)}`,
          [CW("armor-pay", { id: a.id, used, cost: same })],
          a.code,
        ),
      );
    }
  }
  return out;
}

// ---------------------------------------------------------------- reveals

/** Entry and When Revealed abilities. */
export function cwReveal(s: GameState, p: Piece): Effect[] | null {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code)) return null;
  const playerId = s.activePlayerId;
  if (CW_ATTACHMENT_CODES.includes(p.code))
    return s.resolving.some((q) => q.id === p.id)
      ? [CW("attach", { piece: p, playerId, actorId: playerId })]
      : [];
  if (isTextBlank(s, p)) return [];
  const hero = isHero(s, playerId);
  switch (rules(p.code)) {
    case REPULSOR_BLAST:
      return [
        CW(hero ? "repulsor-hero" : "repulsor-alter", {
          playerId,
          actorId: playerId,
        }),
      ];
    case SUPERSONIC_PUNCH:
      return [CW("punch", { playerId, hero, actorId: playerId })];
    case YELLOW_JACKET:
      return [CW("villain-tough", { source: p.code })];
    case WASP:
      return [E("threat", { target: "main", amount: 1 })];
    case US_AGENT:
      return [CW("identity-damage", { playerId, amount: 1, source: p.code })];
    case DOC_SAMSON:
      return [CW("samson", { playerId, actorId: playerId })];
    case HELLCAT:
      return [CW("hellcat", { playerId, actorId: playerId })];
    case MARIA_HILL:
      return [CW("maria-hill", { id: p.id, actorId: playerId })];
    case VENOM:
      return [CW("venom", { id: p.id, playerId, actorId: playerId })];
    case BULLSEYE:
      return [CW("bullseye", { playerId, actorId: playerId })];
    case EXECUTIVE_ORDER:
      return [CW("executive-order")];
    case JUSTICE_LIKE_LIGHTNING:
      return [CW("justice", { playerId, actorId: playerId })];
    case EXCESSIVE_FORCE:
      return s.minions.length
        ? [E("threat", { target: "main", amount: s.minions.length })]
        : [];
    case PHOTONIC_BLAST:
      return [CW("photonic", { playerId, hero, actorId: playerId })];
    case CRISIS_INTERDICTION:
      return hero
        ? [CW("each-scheme", { amount: 2 })]
        : [CW("interdiction", { playerId, actorId: playerId })];
    case ENERGY_ABSORPTION:
      return [
        CW("energy", { amount: 1, source: p.code, playerId }),
        CW("absorption"),
      ];
    case BRING_THEM_IN:
      return [CW("bring-them-in", { playerId, actorId: playerId })];
    case SHIELD_SOLDIER:
      return [CW("soldier", { playerId, actorId: playerId })];
    case RAPID_RESPONSE:
      return [
        CW("rapid-response", {
          playerId,
          hero,
          maximum: s.encounter.deck.length,
          actorId: playerId,
        }),
      ];
    case COLLEEN_WING:
      return [
        CW("discard-controlled", {
          playerId,
          kind: "ally",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case SHANG_CHI:
      return [
        CW("discard-controlled", {
          playerId,
          kind: "upgrade",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case PALADIN:
      return [
        CW("hand-discard", {
          playerId,
          threat: false,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case SHIELD_BLOCK:
      return [CW("shield-block", { playerId, actorId: playerId })];
    case SHIELD_TOSS:
      return [CW("shield-toss", { playerId, hero, actorId: playerId })];
    case HEROIC_STRIKE:
      return hero
        ? [CW("heroic-strike", { playerId, actorId: playerId })]
        : [
            CW("discard-controlled", {
              playerId,
              kind: "ally-upgrade",
              source: p.code,
              actorId: playerId,
            }),
          ];
    case SWITCHING_SIDES:
      return [
        CW("discard-controlled", {
          playerId,
          kind: "ally",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case NAMOR:
      return [CW("namor", { id: p.id, playerId, actorId: playerId })];
    case IMPERIUS_REX:
      return [CW("imperius", { playerId, actorId: playerId })];
    case ATLANTEAN_GUARD:
      return [
        CW("atlantean-mill", {
          playerId,
          count: 3,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case ATLANTEANS:
      return [
        CW("atlantean-mill", {
          playerId,
          count: 3,
          mode: hero ? "indirect" : "threat",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case PHEROMONES:
      return [CW("pheromones", { playerId, actorId: playerId })];
    case VENOM_BLAST:
      return hero ? [CW("venom-blast", { playerId, actorId: playerId })] : [];
    case INCONSPICUOUS:
      return [CW("inconspicuous", { playerId, actorId: playerId })];
    case SPIDER_MAN_MINION:
      return [CW("spider-man", { id: p.id, playerId, actorId: playerId })];
    case SPECTACULAR:
      return [E("threat", { target: "main", amount: 2 })];
    case NEIGHBORHOOD_HERO:
      return [CW("neighborhood-hero", { id: p.id })];
    case LUKE_CAGE:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case JESSICA_JONES:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case PROTECT_THE_INNOCENT:
      return [CW("protect")];
    case DAREDEVIL_MINION:
      return [
        CW("spectrum-boost", {
          playerId,
          grim: true,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case IRON_FIST:
      return [
        CW("activate-against", { id: p.id, playerId, actorId: playerId }),
      ];
    case CLOAK:
      return [
        CW("threat-choose", {
          playerId,
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case DAGGER:
      return [
        CW("heal-villain", { amount: 2, source: p.code }),
        CW("damage-choose", {
          playerId,
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case LIGHTFORCE:
      return [
        CW("heal-villain", { amount: 3, source: p.code }),
        CW("indirect", {
          playerId,
          amount: 3,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case ATLANTIS_ATTACKS:
      return [
        CW("atlantean-mill", {
          playerId,
          count: s.playerCount,
          mode: "acceleration",
          id: p.id,
          source: p.code,
          actorId: playerId,
        }),
      ];
    // ------------------------------------------- Synthezoid Smackdown
    case ONE_TWO_PUNCH:
      return [
        CW("one-two", { playerId, hero, source: p.code, actorId: playerId }),
      ];
    case GROUND_STOMP:
      return [CW("ground-stomp", { playerId, actorId: playerId })];
    case GAMMA_SLAM:
      return [CW("gamma-slam", { playerId, actorId: playerId })];
    case SHIELD_OPERATOR:
      return [E("threat", { target: "main", amount: 2 })];
    case STRATEGIC_OVERWATCH:
      return [CW("overwatch")];
    case ATLAS:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case SONGBIRD:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case PENANCE:
      return [
        CW("damage-choose", {
          playerId,
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case TASKMASTER_MINION:
      return [
        CW("activate-against", { id: p.id, playerId, actorId: playerId }),
      ];
    case MIMICKED_MOVE:
      // He attacks your leader, which cannot be resolved: the otherwise
      // effect resolves instead.
      return [
        CW("villain-tough", { source: p.code }),
        CW("facedown-boost", { source: p.code }),
      ];
    case JESTER:
    case JACK_O_LANTERN:
      return [
        CW("atlantean-mill", {
          playerId,
          count: 3,
          mode: p.code === JESTER ? "indirect" : "threat",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case JESTERS_YO_YO:
      return [CW("yo-yo", { playerId, actorId: playerId })];
    case SOLAR_BEAM:
      return [CW("solar-beam", { playerId, hero, actorId: playerId })];
    case SUPERDENSE_STRIKE:
      return [CW("superdense", { playerId, actorId: playerId })];
    case PHASE_DISRUPTION:
      return [CW("phase-disruption", { playerId, actorId: playerId })];
    case PATRIOT_MINION:
      return [CW("villain-tough", { source: p.code })];
    case HAWKEYE_MINION:
    case STATURE:
      return [
        CW("discard-controlled", {
          playerId,
          kind: p.code === STATURE ? "support" : "upgrade",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case SPEED:
    case WICCAN_MINION:
      return [
        CW("status-or", {
          playerId,
          kind: p.code === SPEED ? "stunned" : "confused",
          otherwise: p.code === SPEED ? "damage" : "threat",
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case SUPERSPEED:
      return [CW("superspeed", { playerId, actorId: playerId })];
    case MOON_KNIGHT:
      return [CW("moon-knight", { playerId, actorId: playerId })];
    case FIST_OF_KHONSHU:
      return [
        CW("exhaust-character", {
          playerId,
          id: "hero",
          source: p.code,
          actorId: playerId,
        }),
        CW("identity-damage", {
          playerId,
          amount: 2,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case JANUS:
    case AMIR:
      return [
        CW("royal-guard", {
          id: p.id,
          playerId,
          source: p.code,
          actorId: playerId,
        }),
      ];
    default:
      if (MIGHTY_AVENGERS.includes(rules(p.code)))
        return [CW("mighty-avengers", { playerId, actorId: playerId })];
      if (FREEDOM_FIGHTERS.includes(p.code))
        return [
          CW("freedom-fighters", {
            playerId,
            engaged: false,
            source: p.code,
            actorId: playerId,
          }),
        ];
      if (STREET_DEFENDERS.includes(p.code))
        return [CW("street-defenders", { playerId, actorId: playerId })];
      if (BOUNTY_HUNTING.includes(p.code))
        return [
          CW("hand-discard", {
            playerId,
            threat: true,
            source: p.code,
            actorId: playerId,
          }),
        ];
      // Side schemes and Unregistered Super: hinder is generic, their
      // abilities constant.
      return [];
  }
}
/** A revealed card has entered play. Hunting Rebel Heroes: after another
 * card is revealed that gives heroes the Unregistered trait (Unregistered
 * Super, Government Contractor), 2 damage to each of them. */
export function cwEntered(s: GameState, p: Piece): Effect[] {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code) || isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  if (UNREGISTERED_SUPER.includes(p.code))
    return huntingResponse(s, isHero(s, playerId) ? [playerId] : []);
  if (p.code === GOVERNMENT_CONTRACTOR)
    return huntingResponse(
      s,
      playerOrder(s)
        .filter((seat) => !seat.eliminated && isHero(s, seat.id))
        .map((seat) => seat.id),
    );
  return [];
}
/** Hunting Rebel Heroes: after another card gives heroes the Unregistered
 * trait, 2 damage to each of them. */
function huntingResponse(s: GameState, playerIds: string[]): Effect[] {
  if (!mainIs(s, HUNTING_REBEL_HEROES) || !playerIds.length) return [];
  return [
    CW("log", {
      text: "Hunting Rebel Heroes: 2 damage to each hero given the Unregistered trait.",
      kind: "bad",
    }),
    ...playerIds.map((id) =>
      E("damage", {
        target: "hero",
        amount: 2,
        actorId: id,
        source: HUNTING_REBEL_HEROES,
      }),
    ),
  ];
}
/** Unregistered Super's Alter-Ego Action, for its player. */
const ATTACHMENT_ACTION_COSTS: Record<string, Resource[]> = {
  // High-Tech Suit (competitive mode): any player may trigger it.
  [HIGH_TECH_SUIT]: ["energy", "mental"],
  [NEPTUNES_TRIDENT]: ["energy", "physical"],
  [HORN_OF_PROTEUS]: ["mental", "physical"],
  [TASKMASTERS_SWORD]: ["mental", "physical"],
  [TASKMASTERS_SHIELD]: ["mental", "physical"],
};
export function cwActions(s: GameState, p: Piece): Option[] {
  const cost = ATTACHMENT_ACTION_COSTS[p.code];
  if (cost)
    return s.phase === "player" &&
      s.player.form === "hero" &&
      live(s, p) &&
      s.attachments.some((q) => q.id === p.id)
      ? [
          O(
            "discard",
            `Hero Action · spend ${cost.join(" and ")}: discard ${name(p)}`,
            [CW("attachment-pay", { id: p.id, actorId: s.activePlayerId })],
            p.code,
          ),
        ]
      : [];
  // Blood Debt: discard the top 8 cards of your deck to discard it.
  if (p.code === BLOOD_DEBT)
    return s.phase === "player" &&
      live(s, p) &&
      s.player.form === "alter" &&
      s.player.inPlay.some((q) => q.id === p.id)
      ? [
          O(
            "blood-debt",
            "Alter-Ego Action · discard the top 8 cards of your deck: discard Blood Debt",
            [CW("blood-debt-pay", { id: p.id, actorId: s.activePlayerId })],
            p.code,
          ),
        ]
      : [];
  if (
    !UNREGISTERED_SUPER.includes(p.code) ||
    s.phase !== "player" ||
    !live(s, p) ||
    s.player.form !== "alter" ||
    !s.player.inPlay.some((q) => q.id === p.id) ||
    !s.player.hand.some((q) => card(q).faction_code === "hero")
  )
    return [];
  return [
    O(
      "unregistered",
      "Alter-Ego Action · discard an identity-specific card: discard Unregistered Super",
      [CW("unregistered-pay", { id: p.id, actorId: s.activePlayerId })],
      p.code,
    ),
  ];
}
export function cwActionSource(s: GameState, id: string): Piece | undefined {
  return (
    s.player.inPlay.find(
      (p) =>
        p.id === id &&
        (UNREGISTERED_SUPER.includes(p.code) || p.code === BLOOD_DEBT),
    ) ||
    s.attachments.find((p) => p.id === id && !!ATTACHMENT_ACTION_COSTS[p.code])
  );
}
/** The ready characters a player controls: the identity and allies. */
function readyCharacters(s: GameState, playerId: string): string[] {
  if (!alive(s, playerId)) return [];
  const player = seatView(s, playerId).player;
  return [
    ...(player.exhausted ? [] : ["hero"]),
    ...player.inPlay
      .filter((q) => card(q).type_code === "ally" && !q.exhausted)
      .map((q) => q.id),
  ];
}
/** The highest printed cost among these cards, and the cards that have it. */
function highestCost(cards: Piece[]): { cost: number; cards: Piece[] } {
  const cost = Math.max(-1, ...cards.map((q) => card(q).cost ?? 0));
  return { cost, cards: cards.filter((q) => (card(q).cost ?? 0) === cost) };
}
/** Jester's Yo-Yo: the cards a player controls that can be discarded, as
 * for Inconspicuous. */
function yoyoCards(s: GameState, playerId: string): Piece[] {
  return alive(s, playerId)
    ? controlled(s, playerId, ["ally", "support", "upgrade"])
    : [];
}
/** The first minion revealed this round (whatever its set). */
function firstMinionOfRound(s: GameState, p: Piece): boolean {
  const shared = seatView(s, s.firstPlayerId).flags;
  const [round, id] = String(shared.cwFirstMinion || "").split(":");
  if (round === String(s.round)) return id === p.id;
  shared.cwFirstMinion = `${s.round}:${p.id}`;
  return true;
}
/** She-Hulk's Forced Response after an alter-ego changes to hero form, and
 * Legal Practice's Alter-Ego Response after a player changes form. */
export function cwFormChanged(s: GameState, previousForm: string): Effect[] {
  const playerId = s.activePlayerId;
  const out: Effect[] = [];
  if (
    previousForm === "alter" &&
    s.player.form === "hero" &&
    s.villain &&
    SHE_HULK_STAGES.includes(s.villain.code) &&
    !isTextBlank(s, s.villain)
  )
    out.push(
      CW("identity-damage", {
        playerId,
        amount: 1,
        source: s.villain.code,
        actorId: playerId,
      }),
    );
  const practice = s.sideSchemes.find(
    (q) => q.code === LEGAL_PRACTICE && live(s, q) && q.counters > 0,
  );
  if (practice && s.player.form === "alter" && !s.player.exhausted)
    out.push(
      E("optional", {
        title: name(practice),
        text: "Exhaust your identity to remove 3 threat from Legal Practice?",
        sourceId: practice.id,
        image: practice.code,
        effects: [
          E("exhaust", { id: "hero" }),
          E("thwart", { target: practice.id, amount: 3, source: practice.id }),
        ],
        actorId: playerId,
      }),
    );
  return out;
}
/** Focused Rage: discarded after She-Hulk schemes, a copy revealed as
 * a boost card for this scheme included. */
export function cwAfterScheme(s: GameState, enemyId: string): Effect[] {
  return s.villain &&
    s.villain.id === enemyId &&
    SHE_HULK_STAGES.includes(s.villain.code)
    ? [CW("rage-discard", { id: enemyId })]
    : [];
}
/** Taskmaster's Shield and Intangible: the attached character takes 1 less
 * damage. */
export function cwDamageReduction(s: GameState, target: string): number {
  return attached(s, target, [TASKMASTERS_SHIELD, INTANGIBLE]).length;
}
/** Vision's mass form attachment, whichever side is faceup. */
function massForm(s: GameState): Piece | undefined {
  return s.attachments.find((a) => a.code === DENSE || a.code === INTANGIBLE);
}
/** Homeland Security and its Young Avengers reprint. */
function homelandActive(s: GameState): boolean {
  return s.sideSchemes.some(
    (q) => rules(q.code) === HOMELAND_SECURITY_SCHEME && live(s, q),
  );
}
/** The character making an attack, from the damage's source: an ally, or
 * the identity of the player whose hero or card attacks. */
function attackingCharacter(s: GameState, source?: string): string {
  if (source?.startsWith("hero:")) return source;
  const ally =
    !!source &&
    playerOrder(s).some((seat) =>
      seatView(s, seat.id).player.inPlay.some(
        (q) => q.id === source && card(q).type_code === "ally",
      ),
    );
  return ally ? source! : `hero:${s.activePlayerId}`;
}
/** Blood Debt: its player has the Hunted trait. */
function hunted(s: GameState, playerId: string): boolean {
  return (
    alive(s, playerId) &&
    seatView(s, playerId).player.inPlay.some(
      (q) => q.code === BLOOD_DEBT && live(s, q),
    )
  );
}
/** Density Control: as Vision activates, his mass form attachment flips to
 * Dense for an attack and to Intangible for a scheme; a flip discards it. */
function densityControl(
  s: GameState,
  kind: "attack" | "scheme",
  ports: Pick<CivilWarPorts, "discardPiece" | "log">,
) {
  if (!s.villain || !VISION_STAGES.includes(s.villain.code)) return;
  const control = attached(s, s.villain.id, [DENSITY_CONTROL])[0];
  const mass = massForm(s);
  const to = kind === "attack" ? DENSE : INTANGIBLE;
  if (!control || !mass || mass.code === to) return;
  mass.code = to;
  ports.log(
    s,
    `Density Control: ${name(s.villain)}'s mass form flips to ${name(to)}, and Density Control is discarded.`,
    "bad",
  );
  ports.discardPiece(s, control.id);
}
/** Spellcasting: the next card its player plays is canceled and discarded,
 * and so is Spellcasting. */
export function cwSpellcasting(s: GameState): Piece | undefined {
  return s.player.inPlay.find((q) => q.code === SPELLCASTING && live(s, q));
}
/** Boost abilities. */
export function cwBoost(s: GameState, p: Piece): Effect[] | null {
  if (!CIVIL_WAR_SCRIPT_CODES.includes(p.code)) return null;
  if (isTextBlank(s, p)) return [];
  const playerId = s.activePlayerId;
  switch (p.code) {
    case POWERED_GAUNTLETS:
    case ROCKET_BOOTS:
    case MARK_V_ARMOR:
    case CAPTAIN_MARVELS_HELMET:
    case COSMIC_FLIGHT:
    case CAPS_HELMET:
    case SUPER_SOLDIER_SERUM:
    case CONTAMINANT_IMMUNITY:
    case SUPERHUMAN_STRENGTH:
    case FOCUSED_RAGE:
    case SOLAR_GEM:
    case VISIONS_CAPE: {
      const activation = s.attack || s.scheming;
      if (activation && !activation.retainedBoostIds?.includes(p.id))
        (activation.retainedBoostIds ||= []).push(p.id);
      return [CW("boost-reveal", { piece: p, playerId })];
    }
    case SHIELD_SOLDIER: {
      // Put this minion into play engaged with you.
      const activation = s.attack || s.scheming;
      if (activation && !activation.retainedBoostIds?.includes(p.id))
        (activation.retainedBoostIds ||= []).push(p.id);
      return [CW("soldier-boost", { piece: p, playerId })];
    }
    case ENERGY_ABSORPTION:
      return [CW("energy", { amount: 1, source: p.code, playerId })];
    case GROUND_STOMP:
      return [CW("stomp-boost", { playerId, actorId: playerId })];
    case STRATEGIC_OVERWATCH:
      return [CW("overwatch-boost")];
    case MIMICKED_MOVE:
      return [CW("imperius-boost", { source: p.code })];
    case ATLAS:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case SONGBIRD:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case PENANCE:
      return [
        CW("damage-choose", {
          playerId,
          amount: 1,
          source: p.code,
          actorId: playerId,
        }),
      ];
    case SUPERSPEED:
      return [
        CW("hand-choose", { playerId, source: p.code, actorId: playerId }),
      ];
    case FIST_OF_KHONSHU:
      return [
        CW("exhaust-character", {
          playerId,
          id: "hero",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case JESTERS_YO_YO:
      return [
        CW("discard-controlled", {
          playerId,
          kind: "upgrade",
          source: p.code,
          actorId: playerId,
        }),
      ];
    case FALCON:
    case HERCULES:
    case GOLIATH:
      return [CW("avenger-boost", { piece: p, playerId, actorId: playerId })];
    case BLACK_PANTHER:
      return [CW("panther-boost", { playerId, actorId: playerId })];
    case SPECTRUM:
      return [CW("spectrum-boost", { playerId, actorId: playerId })];
    case IMPERIUS_REX:
      return [CW("imperius-boost")];
    case PHEROMONES:
      return [CW("pheromones-boost", { playerId, actorId: playerId })];
    case TANGLED_UP:
    case CLOAK:
    case DAGGER: {
      // Tangled Up with the Spider-Man minion in play, Cloak with Dagger and
      // Dagger with Cloak: this card is revealed.
      const partner =
        p.code === TANGLED_UP
          ? SPIDER_MAN_MINION
          : p.code === CLOAK
            ? DAGGER
            : CLOAK;
      if (s.minions.some((m) => m.code === partner && !m.pendingDefeat)) {
        const activation = s.attack || s.scheming;
        if (activation && !activation.retainedBoostIds?.includes(p.id))
          (activation.retainedBoostIds ||= []).push(p.id);
        return [CW("boost-reveal", { piece: p, playerId })];
      }
      if (p.code === CLOAK)
        return [
          CW("threat-choose", {
            playerId,
            amount: 1,
            source: p.code,
            actorId: playerId,
          }),
        ];
      if (p.code === DAGGER)
        return [
          CW("damage-choose", {
            playerId,
            amount: 1,
            source: p.code,
            actorId: playerId,
          }),
        ];
      return [];
    }
    case LUKE_CAGE:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case JESSICA_JONES:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case DAREDEVIL_MINION:
      return [
        CW("spectrum-boost", { playerId, source: p.code, actorId: playerId }),
      ];
    case IRON_FIST:
      return [
        CW("log", {
          text: "Iron Fist's boost: your team has no leader for the enemy leader to attack.",
        }),
      ];
    case RESISTANCE_FIGHTER:
    case MAD_JACKS_PLATFORM: {
      // Attach this card to a minion engaged with you.
      const activation = s.attack || s.scheming;
      if (
        s.minions.some((m) => m.engagedWith === playerId && !m.pendingDefeat) &&
        activation &&
        !activation.retainedBoostIds?.includes(p.id)
      )
        (activation.retainedBoostIds ||= []).push(p.id);
      return [CW("fighter-boost", { piece: p, playerId, actorId: playerId })];
    }
    case YELLOW_JACKET:
      return [CW("villain-tough", { source: p.code })];
    case WASP:
      return [E("threat", { target: "main", amount: 1 })];
    case US_AGENT:
      return [CW("identity-damage", { playerId, amount: 1, source: p.code })];
    case DOC_SAMSON:
      return [CW("status", { playerId, kind: "confused", source: p.code })];
    case HELLCAT:
      return [CW("status", { playerId, kind: "stunned", source: p.code })];
    case EXCESSIVE_FORCE:
      return [
        CW("log", {
          text: "Excessive Force's boost: your team has no leader for the villain to attack.",
        }),
      ];
    default:
      if (FREEDOM_FIGHTERS.includes(p.code))
        return [
          CW("freedom-fighters", {
            playerId,
            engaged: true,
            source: p.code,
            actorId: playerId,
          }),
        ];
      // Executive Order's boost adds icons; the rest have none.
      return [];
  }
}

// ---------------------------------------------------------------- effects

/** Search the encounter deck (and discard pile) for a leader attachment:
 * the players choose it, and it is revealed. */
function searchAttachment(
  s: GameState,
  discard: boolean,
  playerId: string,
  ports: CivilWarPorts,
) {
  ports.revealHidden(s);
  const zones = discard
    ? [...s.encounter.deck, ...s.encounter.discard]
    : [...s.encounter.deck];
  const found = zones.filter((p) => IRON_MAN_ATTACHMENTS.includes(p.code));
  const distinct = found.filter(
    (p, i) => found.findIndex((q) => q.code === p.code) === i,
  );
  if (!distinct.length) {
    ports.shuffleEncounter(s);
    ports.log(s, "No Iron Man attachment is left to find.");
    return;
  }
  const take = (p: Piece) => [
    CW("reveal-attachment", { id: p.id, playerId, actorId: playerId }),
  ];
  if (distinct.length === 1) {
    ports.queue(s, ...take(distinct[0]));
    return;
  }
  ports.choose(
    s,
    "Iron Man attachment",
    "Grim rule: choose the Iron Man attachment an opponent would reveal.",
    distinct.map((p) => O(p.id, name(p), take(p), p.code)),
  );
}
/** Deal the chosen card of a type facedown to each remaining player. */
function dealSearch(s: GameState, e: Effect, ports: CivilWarPorts) {
  const remaining = (e.remaining as string[]).filter((id) => alive(s, id));
  const kind = String(e.kind);
  const zones = e.discard
    ? [...s.encounter.deck, ...s.encounter.discard]
    : [...s.encounter.deck];
  const found = zones.filter((p) => card(p).type_code === kind);
  if (!remaining.length || !found.length) {
    ports.revealHidden(s);
    ports.shuffleEncounter(s);
    if (remaining.length)
      ports.log(
        s,
        `${name(String(e.source))}: no ${kind === "minion" ? "minion" : "side scheme"} is left to deal.`,
      );
    return;
  }
  ports.revealHidden(s);
  const [playerId, ...rest] = remaining;
  const next = CW("deal-search", { ...e, remaining: rest });
  const deal = (p: Piece) => [CW("deal-card", { id: p.id, playerId }), next];
  const distinct = found.filter(
    (p, i) => found.findIndex((q) => q.code === p.code) === i,
  );
  if (distinct.length === 1) {
    ports.queue(s, ...deal(distinct[0]));
    return;
  }
  ports.choose(
    s,
    name(String(e.source)),
    `Grim rule: choose the ${kind === "minion" ? "minion" : "side scheme"} an opponent would deal facedown to ${ports.heroName(s, playerId)}.`,
    distinct.map((p) => O(p.id, name(p), deal(p), p.code)),
  );
}
/** An encounter card in the deck or discard pile. */
function findEncounter(s: GameState, id: string): Piece | undefined {
  for (const zone of [s.encounter.deck, s.encounter.discard]) {
    const i = zone.findIndex((p) => p.id === id);
    if (i >= 0) return zone[i];
  }
  return undefined;
}

/** A caption for the leaders' counters and damage on the table. */
export function cwAttachmentCaption(s: GameState, p: Piece) {
  if (p.code === ENERGY_CHANNEL)
    return `${plural(p.counters || 0, "energy counter")} · at 4 she attacks`;
  if (p.code === MARK_V_ARMOR) return `${p.damage || 0} of 5 damage`;
  if (p.code === CAPS_SHIELD)
    return "Retaliate 1 · attacks against its character lose piercing";
  if (p.code === FINESSE)
    return `${plural(p.counters || 0, "skill counter")} · 3 at most`;
  return "";
}
export function resolveCivilWarEffect(
  s: GameState,
  e: Effect,
  ports: CivilWarPorts,
): boolean {
  if (!e.type.startsWith("cw:")) return false;
  const st = s.civilWar;
  switch (e.type) {
    case "cw:log":
      ports.log(s, String(e.text), e.kind || "info");
      return true;
    // ------------------------------------------------------------ setup
    case "cw:leader-scheme": {
      // Superhero Registration Act or Superhero Resistance: find the chosen
      // leader's side scheme.
      const leader = leaderOf(s);
      if (!leader) return true;
      ports.revealHidden(s);
      // In competitive mode, the enemy team finds Choosing Sides and your
      // team reveals it instead.
      const sideScheme = competitiveLeaderScheme(s) || leader.sideScheme;
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === sideScheme,
      );
      ports.shuffleEncounter(s);
      if (!p) return true;
      ports.log(
        s,
        `${name(leader.stageOne.includes(RESISTANCE_STAGE_ONE[0]) ? SUPERHERO_RESISTANCE[0] : REGISTRATION_ACT[0])}: ${name(p)} is revealed.`,
        "bad",
      );
      ports.reveal(s, p, String(e.actorId || s.firstPlayerId));
      return true;
    }
    case "cw:search-attachment":
      searchAttachment(
        s,
        !!e.discard,
        String(e.actorId || s.activePlayerId),
        ports,
      );
      return true;
    case "cw:reveal-attachment": {
      const p = findEncounter(s, String(e.id));
      if (!p) return true;
      ports.shuffleEncounter(s);
      ports.reveal(s, p, String(e.playerId));
      return true;
    }
    case "cw:deal-search":
      dealSearch(s, e, ports);
      return true;
    case "cw:deal-card": {
      const p = findEncounter(s, String(e.id));
      if (!p || !alive(s, String(e.playerId))) return true;
      ports.dealCard(s, p, String(e.playerId));
      ports.log(
        s,
        `${name(p)} is dealt facedown to ${ports.heroName(s, String(e.playerId))}.`,
        "bad",
      );
      return true;
    }
    case "cw:outrage": {
      // Public Outrage: each player discards the top 3 cards of their deck.
      const playerId = String(e.playerId);
      if (!mainIs(s, PUBLIC_OUTRAGE) || !alive(s, playerId)) return true;
      const cards = ports.mill(s, playerId, 3);
      ports.log(
        s,
        `Public Outrage: ${ports.heroName(s, playerId)} discards ${plural(cards.length, "card")} from the top of their deck.`,
        "bad",
      );
      return true;
    }
    // ------------------------------------------------------- attachments
    case "cw:attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      if (
        [
          ...IRON_MAN_ATTACHMENTS,
          ...CAPTAIN_MARVEL_ATTACHMENTS,
          ENERGY_CHANNEL,
          ...CAPTAIN_AMERICA_ATTACHMENTS,
          FINESSE,
          CONTAMINANT_IMMUNITY,
          DARKFORCE,
          ...SHE_HULK_ATTACHMENTS,
          ...VISION_ATTACHMENTS,
        ].includes(p.code)
      ) {
        ports.attach(s, p, s.villain.id);
        ports.log(s, `${name(p)} attaches to ${name(s.villain)}.`, "bad");
        if (
          [MARK_V_HELMET, ARC_REACTOR, DARKFORCE].includes(p.code) &&
          live(s, p)
        )
          ports.giveTough(s, s.villain);
        return true;
      }
      if (p.code === TANGLED_UP) {
        // Attach to your leader; otherwise, to your hero.
        const playerId = String(e.playerId);
        ports.attach(s, p, `hero:${playerId}`);
        ports.log(
          s,
          `Tangled Up attaches to ${ports.heroName(s, playerId)}.`,
          "bad",
        );
        return true;
      }
      if (p.code === RESISTANCE_FIGHTER || p.code === MAD_JACKS_PLATFORM) {
        // Attach to a minion of the enemy team's choice; otherwise it gains
        // surge (the reveal handles that).
        const minions = s.minions.filter((m) => !m.pendingDefeat);
        if (!minions.length) {
          ports.discardPiece(s, p.id);
          return true;
        }
        const attach = (m: Piece) => [
          CW("fighter-attach", { piece: p, target: m.id }),
        ];
        if (minions.length === 1) {
          ports.queue(s, ...attach(minions[0]));
          return true;
        }
        ports.choose(
          s,
          name(p),
          `Grim rule: attach ${name(p)} to the minion an opponent would choose.`,
          minions.map((m) => O(m.id, name(m), attach(m), m.code)),
        );
        return true;
      }
      if (
        [
          PALADINS_PISTOL,
          NEPTUNES_TRIDENT,
          HORN_OF_PROTEUS,
          TASKMASTERS_SWORD,
          TASKMASTERS_SHIELD,
          CRESCENT_DART,
        ].includes(p.code)
      ) {
        // Attach to Paladin (Namor, Taskmaster, Moon Knight). Otherwise,
        // attach to the enemy leader.
        const owner =
          p.code === PALADINS_PISTOL
            ? PALADIN
            : p.code === TASKMASTERS_SWORD || p.code === TASKMASTERS_SHIELD
              ? TASKMASTER_MINION
              : p.code === CRESCENT_DART
                ? MOON_KNIGHT
                : NAMOR;
        const host =
          s.minions.find((m) => m.code === owner && !m.pendingDefeat) ||
          s.villain;
        ports.attach(s, p, host.id);
        ports.log(s, `${name(p)} attaches to ${name(host)}.`, "bad");
        return true;
      }
      if (p.code === CAPS_SHIELD) {
        ports.queue(s, CW("shield-attach", { actorId: e.actorId }));
        return true;
      }
      if (p.code === LIFE_MODEL_DECOY) {
        // The players attach it to a minion or the villain without one.
        const hosts = [s.villain, ...s.minions].filter(
          (q) =>
            !q.pendingDefeat && !attached(s, q.id, [LIFE_MODEL_DECOY]).length,
        );
        if (!hosts.length) {
          ports.discardPiece(s, p.id);
          ports.log(s, "Life Model Decoy has no character to attach to.");
          return true;
        }
        const attach = (q: Piece) => [
          CW("decoy-attach", { piece: p, target: q.id }),
        ];
        if (hosts.length === 1) {
          ports.queue(s, ...attach(hosts[0]));
          return true;
        }
        ports.choose(
          s,
          name(p),
          "Grim rule: attach Life Model Decoy to the minion or villain an opponent would choose.",
          hosts.map((q) => O(q.id, name(q), attach(q), q.code)),
        );
        return true;
      }
      if (p.code === DRAFTED) {
        ports.queue(
          s,
          CW("drafted-dig", {
            piece: p,
            playerId: e.playerId,
            maximum: s.encounter.deck.length,
          }),
        );
        return true;
      }
      return true;
    }
    case "cw:decoy-attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const target = String(e.target);
      const host =
        target === s.villain.id
          ? s.villain
          : s.minions.find((m) => m.id === target);
      if (!host || attached(s, target, [LIFE_MODEL_DECOY]).length) {
        ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, target);
      ports.log(s, `Life Model Decoy attaches to ${name(host)}.`, "bad");
      return true;
    }
    case "cw:drafted-dig": {
      // Discard cards from the encounter deck until a minion is discarded.
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const stop = () => {
        ports.discardPiece(s, p.id);
        ports.log(s, "Drafted: no minion was discarded.");
      };
      if (Number(e.maximum) <= 0) return (stop(), true);
      const { piece: top, emptied } = ports.discardTop(s);
      if (!top) return (stop(), true);
      if (card(top).type_code === "minion") {
        ports.log(s, `Drafted: ${name(top)} is discarded and revealed.`, "bad");
        ports.queue(s, CW("drafted-attach", { piece: p, id: top.id }));
        ports.reveal(s, top, String(e.playerId));
        return true;
      }
      if (emptied) return (stop(), true);
      ports.queue(
        s,
        CW("drafted-dig", { ...e, maximum: Number(e.maximum) - 1 }),
      );
      return true;
    }
    case "cw:drafted-attach": {
      const p = e.piece as Piece;
      if (!s.resolving.some((q) => q.id === p.id)) return true;
      const m = s.minions.find((q) => q.id === e.id);
      if (!m) {
        ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, m.id);
      ports.log(s, `Drafted attaches to ${name(m)}.`, "bad");
      return true;
    }
    case "cw:boost-reveal":
      ports.log(s, `${name(e.piece as Piece)}'s boost: it is revealed.`, "bad");
      ports.reveal(s, e.piece as Piece, String(e.playerId));
      return true;
    case "cw:basic-response": {
      const options = armorOptions(s, (e.used as string[]) || [], ports);
      if (!options.length) return true;
      const ironMan = IRON_MAN_STAGES.includes(s.villain.code);
      const vision = VISION_STAGES.includes(s.villain.code);
      const helmet = CAPTAIN_AMERICA_STAGES.includes(s.villain.code)
        ? "Captain America's Helmet"
        : "Captain Marvel's Helmet";
      ports.choose(
        s,
        ironMan ? "Iron Man's armor" : vision ? "Vision's items" : helmet,
        ironMan
          ? "Spend resources to discard one of Iron Man's attachments?"
          : vision
            ? "Spend resources to discard Solar Gem or Vision's Cape and flip his mass form attachment?"
            : `Spend 3 resources of the same type to discard ${helmet}?`,
        [...options, O("pass", "Do not respond", [])],
      );
      return true;
    }
    case "cw:armor-pay": {
      const p = s.attachments.find((q) => q.id === e.id);
      if (!p) return true;
      const cost = (e.cost as Resource[]) || RESPONSE_COSTS[p.code];
      ports.pay(
        s,
        cost.length,
        cost,
        [
          E("discardPiece", { id: p.id }),
          // Solar Gem and Vision's Cape also flip his mass form attachment.
          ...(p.code === SOLAR_GEM || p.code === VISIONS_CAPE
            ? [CW("mass-flip", { source: p.code })]
            : []),
          CW("basic-response", {
            used: [...((e.used as string[]) || []), p.id],
            actorId: s.activePlayerId,
          }),
        ],
        name(p),
        true,
      );
      return true;
    }
    // ----------------------------------------------------------- Iron Man
    case "cw:repulsor-alter": {
      // Discard an upgrade or support you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = controlled(s, playerId, ["upgrade", "support"]);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(REPULSOR_BLAST),
        "Discard an upgrade or support you control.",
        cards.map((p) =>
          O(p.id, name(p), [E("discardPiece", { id: p.id })], p.code),
        ),
      );
      return true;
    }
    case "cw:repulsor-hero": {
      // Discard the top 4 cards; 1 damage per printed energy and wild.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = ports.mill(s, playerId, 4);
      const n = cards.reduce(
        (sum, p) =>
          sum +
          ports.resources(p).filter((r) => r === "energy" || r === "wild")
            .length,
        0,
      );
      ports.log(
        s,
        `Repulsor Blast: ${plural(cards.length, "card")} discarded, ${plural(n, "damage")} to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      if (n > 0)
        ports.queue(
          s,
          E("damage", {
            target: "hero",
            amount: n,
            actorId: playerId,
            source: REPULSOR_BLAST,
          }),
        );
      return true;
    }
    case "cw:punch": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const tech = s.attachments.some(
        (a) => a.attachedTo === s.villain.id && traitsOf(a).includes("Tech"),
      );
      if (!e.hero) {
        ports.activate(s, {
          enemyId: s.villain.id,
          playerId,
          kind: "scheme",
          modifier: 0,
          after: CW("punch-confuse", { playerId, actorId: playerId }),
        });
        return true;
      }
      if (tech && st) st.piercing = true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "attack",
        modifier: 0,
        after: CW("punch-done"),
      });
      return true;
    }
    case "cw:punch-confuse": {
      const playerId = String(e.playerId);
      const tech = s.attachments.some(
        (a) => a.attachedTo === s.villain.id && traitsOf(a).includes("Tech"),
      );
      if (tech && alive(s, playerId)) ports.giveStatus(s, playerId, "confused");
      return true;
    }
    case "cw:punch-done":
      if (st) delete st.piercing;
      return true;
    // ---------------------------------------------------- modular minions
    case "cw:villain-tough":
      ports.giveTough(s, s.villain);
      ports.log(
        s,
        `${name(String(e.source))}: ${name(s.villain)} gets a tough status card.`,
        "bad",
      );
      return true;
    case "cw:identity-damage": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.queue(
        s,
        E("damage", {
          target: "hero",
          amount: Number(e.amount),
          actorId: playerId,
          source: e.source,
        }),
      );
      return true;
    }
    case "cw:status": {
      const playerId = String(e.playerId);
      if (alive(s, playerId))
        ports.giveStatus(s, playerId, e.kind as "stunned" | "confused");
      return true;
    }
    case "cw:samson": {
      // You are confused. If you were already confused, 2 threat.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const already = ports.hasStatus(s, playerId, "confused");
      ports.giveStatus(s, playerId, "confused");
      if (already) ports.queue(s, E("threat", { target: "main", amount: 2 }));
      return true;
    }
    case "cw:hellcat": {
      // You are stunned. If you were already stunned, 2 indirect damage.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const already = ports.hasStatus(s, playerId, "stunned");
      ports.giveStatus(s, playerId, "stunned");
      if (already) ports.indirect(s, playerId, 2, HELLCAT, name(HELLCAT));
      return true;
    }
    case "cw:maria-hill": {
      // Find a Life Model Decoy and attach it to her.
      const m = s.minions.find((q) => q.id === e.id);
      ports.revealHidden(s);
      const decoy = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === LIFE_MODEL_DECOY,
      );
      ports.shuffleEncounter(s);
      if (!m || !decoy) {
        if (m) ports.log(s, "Maria Hill: no Life Model Decoy is left.");
        return true;
      }
      if (attached(s, m.id, [LIFE_MODEL_DECOY]).length) return true;
      ports.attach(s, decoy, m.id);
      ports.log(s, "Life Model Decoy attaches to Maria Hill.", "bad");
      return true;
    }
    case "cw:venom": {
      // Otherwise, Venom activates against you.
      const m = s.minions.find((q) => q.id === e.id);
      const playerId = String(e.playerId);
      if (!m || !alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: m.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "cw:bullseye": {
      // Otherwise, discard an upgrade you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = controlled(s, playerId, ["upgrade"]);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(BULLSEYE),
        "Discard an upgrade you control.",
        cards.map((p) =>
          O(p.id, name(p), [E("discardPiece", { id: p.id })], p.code),
        ),
      );
      return true;
    }
    case "cw:teamwork": {
      const team = s.minions.filter(
        (m) => !m.pendingDefeat && live(s, m) && avenger(s, m),
      );
      const entered = team.find((m) => m.id === e.id);
      if (!entered || team.length < 2) return true;
      const playerId = entered.engagedWith || s.activePlayerId;
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: entered.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "cw:recruit": {
      // Dangerous Recruits: the defeated minion is a facedown boost card.
      const i = s.encounter.discard.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [p] = s.encounter.discard.splice(i, 1);
      (s.encounter.storedBoosts ||= []).push(p);
      ports.log(
        s,
        `Dangerous Recruits: ${name(p)} is given to ${name(s.villain)} as a facedown boost card.`,
        "bad",
      );
      return true;
    }
    // --------------------------------------------------- modular treacheries
    case "cw:mighty-avengers": {
      // Resolve the When Revealed ability of each minion in play.
      const playerId = String(e.playerId);
      const minions = s.minions.filter((m) => hasWhenRevealed(s, m));
      if (!minions.length) return true;
      ports.queue(
        s,
        ...minions.map((m) =>
          E("repeatWhenRevealed", {
            piece: m,
            whenRevealedOnly: true,
            actorId: playerId,
          }),
        ),
      );
      return true;
    }
    case "cw:executive-order":
      // Place 2 threat on each scheme.
      ports.queue(s, CW("each-scheme", { amount: 2 }));
      return true;
    case "cw:each-scheme": {
      const amount = Number(e.amount);
      ports.queue(
        s,
        E("threat", { target: "main", amount }),
        ...s.sideSchemes.map((p) => E("threat", { target: p.id, amount })),
      );
      return true;
    }
    // ------------------------------------------------------ Captain Marvel
    case "cw:energy-channel": {
      // Setup: find Energy Channel and attach it to Captain Marvel.
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === ENERGY_CHANNEL,
      );
      ports.shuffleEncounter(s);
      if (!p || !s.villain) return true;
      ports.attach(s, p, s.villain.id);
      ports.log(s, `Energy Channel attaches to ${name(s.villain)}.`, "bad");
      return true;
    }
    case "cw:energy": {
      const c = channel(s);
      const amount = Number(e.amount);
      if (!c || amount <= 0) return true;
      c.counters += amount;
      competitiveChannelFed(s);
      ports.log(
        s,
        `${name(String(e.source))}: ${plural(amount, "energy counter")} on Energy Channel (${c.counters}).`,
        "bad",
      );
      return true;
    }
    case "cw:channel-attacked": {
      // After a hero or ally attacks Captain Marvel: 1 energy counter; at 4
      // or more, remove them all and she attacks that character.
      const c = channel(s);
      if (!c) return true;
      c.counters += 1;
      competitiveChannelFed(s);
      const playerId = String(e.playerId);
      const attacker = String(e.attacker);
      ports.log(s, `Energy Channel: 1 energy counter (${c.counters}).`, "bad");
      if (c.counters < 4) return true;
      // The counters are removed only for an attack that can happen.
      const ally =
        attacker === "hero"
          ? undefined
          : seatView(s, playerId).player.inPlay.find((q) => q.id === attacker);
      if (!alive(s, playerId) || (attacker !== "hero" && !ally)) return true;
      c.counters = 0;
      ports.log(
        s,
        `Energy Channel: its counters are spent, and ${name(s.villain)} attacks ${ally ? name(ally) : ports.heroName(s, playerId)} with overkill.`,
        "bad",
      );
      ports.attackCharacter(
        s,
        s.villain.id,
        playerId,
        ally ? ally.id : "hero",
        CW("overkill-done"),
      );
      return true;
    }
    case "cw:overkill-done":
      // Marks Energy Channel's attack, which gains overkill.
      return true;
    case "cw:photonic": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      if (e.hero) {
        // Captain Marvel attacks you, then 1 energy counter.
        ports.activate(s, {
          enemyId: s.villain.id,
          playerId,
          kind: "attack",
          modifier: 0,
          after: CW("energy", { amount: 1, source: PHOTONIC_BLAST, playerId }),
        });
        return true;
      }
      // Discard an ally or support you control.
      const cards = controlled(s, playerId, ["ally", "support"]);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(PHOTONIC_BLAST),
        "Discard an ally or support you control.",
        cards.map((q) =>
          O(q.id, name(q), [E("discardPiece", { id: q.id })], q.code),
        ),
      );
      return true;
    }
    case "cw:interdiction": {
      // Captain Marvel schemes, then 1 energy counter.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "scheme",
        modifier: 0,
        after: CW("energy", {
          amount: 1,
          source: CRISIS_INTERDICTION,
          playerId,
        }),
      });
      return true;
    }
    case "cw:absorption": {
      // Heal 1 damage from Captain Marvel per energy counter.
      const n = channel(s)?.counters || 0;
      if (n > 0 && s.villain.hp < s.villain.maxHp) {
        ports.healVillain(s, n);
        ports.log(
          s,
          `Energy Absorption: ${name(s.villain)} heals ${n}.`,
          "bad",
        );
      }
      return true;
    }
    // --------------------------------------------- Cape-Killer, Martial Law
    case "cw:bring-them-in": {
      const playerId = String(e.playerId);
      // An Unregistered identity that is already exhausted is not
      // exhausted by it: with none to exhaust, the Otherwise part resolves.
      const ids = playerOrder(s)
        .filter(
          (seat) =>
            cwUnregistered(s, seat.id) &&
            !seatView(s, seat.id).player.exhausted,
        )
        .map((seat) => seat.id);
      if (ids.length) {
        for (const id of ids) seatView(s, id).player.exhausted = true;
        ports.log(
          s,
          `Bring Them In: ${ids.map((id) => ports.heroName(s, id)).join(", ")} exhausted.`,
          "bad",
        );
        return true;
      }
      // Otherwise, Unregistered Super is dealt to you facedown.
      ports.queue(
        s,
        CW("deal-unregistered", {
          playerId,
          source: BRING_THEM_IN,
          actorId: playerId,
        }),
      );
      return true;
    }
    case "cw:deal-unregistered": {
      const playerId = String(e.playerId);
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find((q) =>
        UNREGISTERED_SUPER.includes(q.code),
      );
      ports.shuffleEncounter(s);
      if (!p || !alive(s, playerId)) {
        if (!p)
          ports.log(
            s,
            `${name(String(e.source))}: no Unregistered Super left.`,
          );
        return true;
      }
      ports.dealCard(s, p, playerId);
      ports.log(
        s,
        `${name(String(e.source))}: Unregistered Super is dealt facedown to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:arrest": {
      // Arrest Order: the topmost S.H.I.E.L.D. minion in the discard pile is
      // dealt facedown to the defeating player.
      const playerId = String(e.playerId);
      const m = topShieldMinion(s);
      if (!m || !alive(s, playerId)) return true;
      ports.dealCard(s, m, playerId);
      ports.log(
        s,
        `Arrest Order: ${name(m)} is dealt facedown to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:soldier": {
      // The topmost S.H.I.E.L.D. minion in the discard pile enters play.
      const playerId = String(e.playerId);
      const m = topShieldMinion(s);
      if (!m || !alive(s, playerId)) return true;
      ports.putMinion(s, m, playerId);
      ports.log(
        s,
        `S.H.I.E.L.D. Soldier: ${name(m)} enters play engaged with ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:soldier-boost": {
      // Boost: this minion enters play engaged with you.
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || s.minions.some((m) => m.id === p.id))
        return true;
      ports.putMinion(s, p, playerId);
      ports.log(
        s,
        `S.H.I.E.L.D. Soldier's boost: it enters play engaged with ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:rapid-response": {
      // Discard cards from the encounter deck until a minion is discarded.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || Number(e.maximum) <= 0) return true;
      const { piece: top, emptied } = ports.discardTop(s);
      if (!top) return true;
      if (card(top).type_code === "minion") {
        const amount = Number(
          (e.hero ? card(top).attack : card(top).scheme) || 0,
        );
        ports.log(
          s,
          `Rapid Response: ${name(top)} is discarded: ${e.hero ? `${amount} damage to your hero` : `${amount} threat on the main scheme`}.`,
          "bad",
        );
        if (amount > 0)
          ports.queue(
            s,
            e.hero
              ? E("damage", {
                  target: "hero",
                  amount,
                  actorId: playerId,
                  source: RAPID_RESPONSE,
                })
              : E("threat", { target: "main", amount }),
          );
        return true;
      }
      if (emptied) return true;
      ports.queue(
        s,
        CW("rapid-response", { ...e, maximum: Number(e.maximum) - 1 }),
      );
      return true;
    }
    // ----------------------------------------------- Heroes for Hire, Paladin
    case "cw:discard-controlled": {
      // Colleen Wing, Shang-Chi and Switching Sides: the enemy team chooses
      // instead for an Unregistered identity (the grim rule).
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const kinds =
        e.kind === "ally-upgrade" ? ["ally", "upgrade"] : [String(e.kind)];
      const kind = kinds.join(" or ");
      const cards = controlled(s, playerId, kinds);
      if (!cards.length) return true;
      ports.choose(
        s,
        name(String(e.source)),
        cwUnregistered(s, playerId) &&
          [COLLEEN_WING, SHANG_CHI, SWITCHING_SIDES].includes(String(e.source))
          ? `You are Unregistered: the enemy team chooses. Grim rule: discard the ${kind} an opponent would choose.`
          : `Choose an ${kind} you control to discard.`,
        cards.map((q) =>
          O(
            q.id,
            name(q),
            [
              E("discardPiece", { id: q.id }),
              // Switching Sides, in competitive mode: the enemy team may
              // take the ally.
              ...(e.source === SWITCHING_SIDES && card(q).type_code === "ally"
                ? competitiveSwitchingSides(s, q, playerId)
                : []),
            ],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "cw:hand-discard": {
      // Discard 1 card from your hand, at random if you are Unregistered.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const hand = seatView(s, playerId).player.hand;
      if (!hand.length) return true;
      const next = (q: Piece) =>
        CW("hand-discarded", { ...e, id: q.id, type: "cw:hand-discarded" });
      if (cwUnregistered(s, playerId)) {
        const q = hand[ports.pick(s, hand.length)];
        ports.log(s, `${name(String(e.source))}: a random card is discarded.`);
        ports.queue(s, next(q));
        return true;
      }
      ports.choose(
        s,
        name(String(e.source)),
        e.threat
          ? "Discard 1 card from your hand: 1 threat for each of its resource icons."
          : "Discard 1 card from your hand.",
        hand.map((q) => O(q.id, name(q), [next(q)], q.code)),
      );
      return true;
    }
    case "cw:hand-discarded": {
      const playerId = String(e.playerId);
      const q = seatView(s, playerId).player.hand.find((x) => x.id === e.id);
      if (!q) return true;
      const icons = printedIcons(q);
      ports.discardHandCard(s, playerId, q.id);
      ports.log(
        s,
        `${name(String(e.source))}: ${ports.heroName(s, playerId)} discards ${name(q)}.`,
        "bad",
      );
      if (e.threat && icons > 0)
        ports.queue(s, E("threat", { target: "main", amount: icons }));
      return true;
    }
    // ------------------------------------------- Synthezoid Smackdown
    case "cw:find-attach": {
      // She-Hulk's Setup: the enemy team finds Superhuman Strength.
      if (!s.villain) return true;
      ports.revealHidden(s);
      const code = String(e.code);
      const found = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === code,
      );
      ports.shuffleEncounter(s);
      if (!found) return true;
      ports.attach(s, found, s.villain.id);
      ports.log(s, `${name(found)} attaches to ${name(s.villain)}.`, "bad");
      return true;
    }
    case "cw:one-two": {
      // She-Hulk schemes (attacks you), then a tough status card.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || !s.villain) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: e.hero ? "attack" : "scheme",
        modifier: 0,
        after: CW("villain-tough", { source: e.source }),
      });
      return true;
    }
    case "cw:ground-stomp": {
      // Exhaust each character you control.
      const playerId = String(e.playerId);
      const ids = readyCharacters(s, playerId);
      if (!ids.length) return true;
      const player = seatView(s, playerId).player;
      for (const id of ids)
        if (id === "hero") player.exhausted = true;
        else {
          const q = player.inPlay.find((x) => x.id === id);
          if (q) q.exhausted = true;
        }
      ports.log(
        s,
        `Ground Stomp: ${plural(ids.length, "character")} of ${ports.heroName(s, playerId)} exhausted.`,
        "bad",
      );
      return true;
    }
    case "cw:stomp-boost": {
      // Boost: exhaust a character you control.
      const playerId = String(e.playerId);
      const ids = readyCharacters(s, playerId);
      if (!ids.length) return true;
      const player = seatView(s, playerId).player;
      const exhaust = (id: string) => [
        CW("exhaust-character", { playerId, id, source: GROUND_STOMP }),
      ];
      if (ids.length === 1) {
        ports.queue(s, ...exhaust(ids[0]));
        return true;
      }
      ports.choose(
        s,
        name(GROUND_STOMP),
        "Exhaust a character you control.",
        ids.map((id) =>
          O(
            id,
            id === "hero"
              ? ports.heroName(s, playerId)
              : name(player.inPlay.find((q) => q.id === id)!),
            exhaust(id),
          ),
        ),
      );
      return true;
    }
    case "cw:gamma-slam": {
      // Discard the highest-cost ally or support you control: threat equal
      // to its cost.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const top = highestCost(controlled(s, playerId, ["ally", "support"]));
      if (!top.cards.length) return true;
      const slam = (q: Piece) => [
        E("discardPiece", { id: q.id }),
        ...(top.cost > 0
          ? [E("threat", { target: "main", amount: top.cost })]
          : []),
      ];
      if (top.cards.length === 1) {
        ports.queue(s, ...slam(top.cards[0]));
        return true;
      }
      ports.choose(
        s,
        name(GAMMA_SLAM),
        `Discard one of your highest-cost allies or supports (cost ${top.cost}).`,
        top.cards.map((q) => O(q.id, name(q), slam(q), q.code)),
      );
      return true;
    }
    case "cw:overwatch": {
      // A tough status card for the enemy leader and each minion.
      if (s.villain) ports.giveTough(s, s.villain);
      for (const m of s.minions.filter((q) => !q.pendingDefeat))
        ports.giveTough(s, m);
      ports.log(
        s,
        "Strategic Overwatch: the enemy leader and each minion get a tough status card.",
        "bad",
      );
      return true;
    }
    case "cw:overwatch-boost": {
      // Give the activating enemy a tough status card.
      const id = (s.attack || s.scheming)?.attacker;
      const enemy =
        s.villain && s.villain.id === id
          ? s.villain
          : s.minions.find((q) => q.id === id && !q.pendingDefeat);
      if (!enemy) return true;
      ports.giveTough(s, enemy);
      ports.log(
        s,
        `Strategic Overwatch's boost: ${name(enemy)} gets a tough status card.`,
        "bad",
      );
      return true;
    }
    case "cw:yo-yo": {
      // Discard the highest-cost card you control.
      const playerId = String(e.playerId);
      const top = highestCost(yoyoCards(s, playerId));
      if (!top.cards.length) return true;
      const discard = (q: Piece) => [E("discardPiece", { id: q.id })];
      if (top.cards.length === 1) {
        ports.queue(s, ...discard(top.cards[0]));
        return true;
      }
      ports.choose(
        s,
        name(JESTERS_YO_YO),
        `Discard one of your highest-cost cards (cost ${top.cost}).`,
        top.cards.map((q) => O(q.id, name(q), discard(q), q.code)),
      );
      return true;
    }
    case "cw:deadly-duo":
      // Each player discards the top 8 cards of their deck.
      for (const seat of playerOrder(s).filter((x) => !x.eliminated))
        ports.mill(s, seat.id, 8);
      ports.log(
        s,
        "Deadly Duo: each player discards the top 8 cards of their deck.",
        "bad",
      );
      return true;
    // ------------------------------------------------ Vision and his set
    case "cw:mass-flip": {
      // Flip Vision's mass form attachment.
      const mass = massForm(s);
      if (!mass) return true;
      mass.code = mass.code === DENSE ? INTANGIBLE : DENSE;
      ports.log(
        s,
        `${name(String(e.source || mass.code))}: Vision's mass form flips to ${name(mass)}.`,
        "bad",
      );
      return true;
    }
    case "cw:solar-beam": {
      // Vision attacks a hero, +1 ATK with Dense; or schemes against an
      // alter-ego, +1 SCH with Intangible.
      const playerId = String(e.playerId);
      if (!alive(s, playerId) || !s.villain) return true;
      const mass = massForm(s);
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: e.hero ? "attack" : "scheme",
        modifier: mass && mass.code === (e.hero ? DENSE : INTANGIBLE) ? 1 : 0,
      });
      return true;
    }
    case "cw:superdense": {
      // Exhaust a character you control: with Dense, 2 damage to it; with
      // Intangible, the attachment flips.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const player = seatView(s, playerId).player;
      const ready = readyCharacters(s, playerId);
      const ids = ready.length
        ? ready
        : [
            "hero",
            ...player.inPlay
              .filter((q) => card(q).type_code === "ally")
              .map((q) => q.id),
          ];
      const mass = massForm(s);
      const dense = mass?.code === DENSE;
      const flip =
        mass?.code === INTANGIBLE
          ? [CW("mass-flip", { source: SUPERDENSE_STRIKE })]
          : [];
      const strike = (id: string) => [
        CW("exhaust-character", { playerId, id, source: SUPERDENSE_STRIKE }),
        ...(dense
          ? [
              E("damage", {
                target: id,
                amount: 2,
                actorId: playerId,
                source: SUPERDENSE_STRIKE,
              }),
            ]
          : []),
        ...flip,
      ];
      if (ids.length === 1) {
        ports.queue(s, ...strike(ids[0]));
        return true;
      }
      ports.choose(
        s,
        name(SUPERDENSE_STRIKE),
        dense
          ? "Exhaust a character you control; it takes 2 damage."
          : "Exhaust a character you control.",
        ids.map((id) =>
          O(
            id,
            id === "hero"
              ? ports.heroName(s, playerId)
              : name(player.inPlay.find((q) => q.id === id)!),
            strike(id),
          ),
        ),
      );
      return true;
    }
    case "cw:phase-disruption": {
      // The enemy team exhausts an upgrade you control, or discards it with
      // Intangible; with Dense, the attachment flips.
      const playerId = String(e.playerId);
      const mass = massForm(s);
      const intangible = mass?.code === INTANGIBLE;
      const flip =
        mass?.code === DENSE
          ? [CW("mass-flip", { source: PHASE_DISRUPTION })]
          : [];
      const upgrades = !alive(s, playerId)
        ? []
        : intangible
          ? controlled(s, playerId, ["upgrade"])
          : seatView(s, playerId).player.inPlay.filter(
              (q) => card(q).type_code === "upgrade" && !q.exhausted,
            );
      const hit = (q: Piece) => [
        intangible
          ? E("discardPiece", { id: q.id })
          : E("exhaust", { id: q.id }),
        ...flip,
      ];
      if (upgrades.length <= 1) {
        ports.queue(s, ...(upgrades.length ? hit(upgrades[0]) : flip));
        return true;
      }
      ports.choose(
        s,
        name(PHASE_DISRUPTION),
        `Grim rule: ${intangible ? "discard" : "exhaust"} the upgrade an opponent would choose.`,
        upgrades.map((q) => O(q.id, name(q), hit(q), q.code)),
      );
      return true;
    }
    case "cw:status-or": {
      // You are stunned (or confused); otherwise, when you already are, the
      // card's other effect.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const kind = e.kind as "stunned" | "confused";
      if (!ports.hasStatus(s, playerId, kind)) {
        ports.giveStatus(s, playerId, kind);
        return true;
      }
      if (e.otherwise === "stunned" || e.otherwise === "confused")
        ports.giveStatus(s, playerId, e.otherwise);
      else if (e.otherwise === "damage")
        ports.queue(
          s,
          E("damage", {
            target: "hero",
            amount: Number(e.amount),
            actorId: playerId,
            source: e.source,
          }),
        );
      else if (e.otherwise === "threat")
        ports.queue(
          s,
          E("threat", { target: "main", amount: Number(e.amount) }),
        );
      return true;
    }
    case "cw:superspeed": {
      // Discard 1 random card from your hand: indirect damage equal to its
      // cost.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const hand = seatView(s, playerId).player.hand;
      if (!hand.length) return true;
      const q = hand[ports.pick(s, hand.length)];
      const cost = Math.max(0, card(q).cost ?? 0);
      ports.discardHandCard(s, playerId, q.id);
      ports.log(
        s,
        `Superspeed: ${name(q)} is discarded at random (cost ${cost}).`,
        "bad",
      );
      if (cost) ports.indirect(s, playerId, cost, SUPERSPEED, name(SUPERSPEED));
      return true;
    }
    case "cw:hand-choose": {
      // Discard 1 card from your hand.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const hand = seatView(s, playerId).player.hand;
      if (!hand.length) return true;
      if (hand.length === 1) {
        ports.discardHandCard(s, playerId, hand[0].id);
        return true;
      }
      ports.choose(
        s,
        name(String(e.source)),
        "Discard 1 card from your hand.",
        hand.map((q) =>
          O(
            q.id,
            name(q),
            [CW("hand-discard-id", { playerId, id: q.id })],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "cw:hand-discard-id": {
      const playerId = String(e.playerId);
      if (seatView(s, playerId).player.hand.some((q) => q.id === e.id))
        ports.discardHandCard(s, playerId, String(e.id));
      return true;
    }
    case "cw:moon-knight": {
      // Resolve the When Revealed ability of the topmost treachery in the
      // encounter discard pile, never again within its own resolution.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const shared = seatView(s, s.firstPlayerId).flags;
      if (shared.cwMoonKnight === phaseKey(s)) {
        ports.log(s, "Moon Knight: his ability is already resolving.");
        return true;
      }
      const top = [...s.encounter.discard]
        .reverse()
        .find((q) => card(q).type_code === "treachery");
      if (!top) {
        ports.log(
          s,
          "Moon Knight: no treachery in the encounter discard pile.",
        );
        return true;
      }
      shared.cwMoonKnight = phaseKey(s);
      ports.log(
        s,
        `Moon Knight: the When Revealed ability of ${name(top)} resolves.`,
        "bad",
      );
      ports.queue(
        s,
        E("repeatWhenRevealed", {
          piece: top,
          whenRevealedOnly: true,
          actorId: playerId,
        }),
        CW("moon-knight-done"),
      );
      return true;
    }
    case "cw:moon-knight-done":
      delete seatView(s, s.firstPlayerId).flags.cwMoonKnight;
      return true;
    case "cw:khonshu-dig": {
      // Khonshu's Avatar: discard until a treachery is discarded, and
      // resolve its When Revealed ability.
      const playerId = String(e.playerId);
      const none = () =>
        ports.log(s, "Khonshu's Avatar: no treachery was discarded.");
      if (Number(e.maximum) <= 0) return (none(), true);
      const { piece: top, emptied } = ports.discardTop(s);
      if (!top) return (none(), true);
      if (card(top).type_code === "treachery") {
        ports.log(
          s,
          `Khonshu's Avatar: ${name(top)} is discarded, and its When Revealed ability resolves.`,
          "bad",
        );
        if (alive(s, playerId))
          ports.queue(
            s,
            E("repeatWhenRevealed", {
              piece: top,
              whenRevealedOnly: true,
              actorId: playerId,
            }),
          );
        return true;
      }
      if (emptied) return (none(), true);
      ports.queue(
        s,
        CW("khonshu-dig", { ...e, maximum: Number(e.maximum) - 1 }),
      );
      return true;
    }
    case "cw:royal-guard": {
      // Janus and Amir activate against a Hunted player; otherwise the top
      // 2 cards of your deck are discarded.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      if (hunted(s, playerId)) {
        if (s.minions.some((q) => q.id === e.id && !q.pendingDefeat))
          ports.queue(
            s,
            CW("activate-against", { id: e.id, playerId, actorId: playerId }),
          );
        return true;
      }
      const discarded = ports.mill(s, playerId, 2);
      ports.log(
        s,
        `${name(String(e.source))}: ${plural(discarded.length, "card")} discarded from the top of the deck.`,
        "bad",
      );
      return true;
    }
    case "cw:deal-blood-debt": {
      // The Royal Guard: the enemy team finds a Blood Debt for the defeating
      // player.
      const playerId = String(e.playerId);
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === BLOOD_DEBT,
      );
      ports.shuffleEncounter(s);
      if (!p || !alive(s, playerId)) {
        if (!p) ports.log(s, "The Royal Guard: no Blood Debt left.");
        return true;
      }
      ports.dealCard(s, p, playerId);
      ports.log(
        s,
        `The Royal Guard: Blood Debt is dealt facedown to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:blood-debt-pay": {
      // Blood Debt's Alter-Ego Action: discard the top 8 cards of your deck,
      // then Blood Debt.
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p) return true;
      ports.mill(s, s.activePlayerId, 8);
      ports.discardPiece(s, p.id);
      ports.log(
        s,
        "Blood Debt: the top 8 cards of the deck are discarded, and so is Blood Debt.",
        "good",
      );
      return true;
    }
    case "cw:rage-discard": {
      // Focused Rage: discarded after She-Hulk schemes.
      const rage = attached(s, String(e.id), [FOCUSED_RAGE]);
      for (const a of rage) {
        ports.discardPiece(s, a.id);
        ports.log(s, `${name(a)} is discarded after the scheme.`);
      }
      return true;
    }
    case "cw:pistol-discard":
      // Paladin's Pistol, Super-Soldier Serum and Superhuman Strength:
      // discarded after the attack.
      for (const id of e.ids as string[]) {
        const a = s.attachments.find((q) => q.id === id);
        if (!a) continue;
        ports.discardPiece(s, id);
        ports.log(s, `${name(a)} is discarded after the attack.`);
      }
      return true;
    // --------------------------------------------------- Captain America
    case "cw:shield-attach": {
      // Attach Cap's Shield to Captain America; his stages' Forced Response
      // gives him a tough status card for it.
      if (!s.villain) return true;
      let shield = s.attachments.find((a) => a.code === CAPS_SHIELD);
      if (shield?.attachedTo === s.villain.id) return true;
      if (shield) shield.attachedTo = s.villain.id;
      else {
        ports.revealHidden(s);
        shield = [...s.encounter.deck, ...s.encounter.discard].find(
          (q) => q.code === CAPS_SHIELD,
        );
        if (!shield) return true;
        const searched = s.encounter.deck.some((q) => q.id === shield!.id);
        ports.attach(s, shield, s.villain.id);
        if (searched) ports.shuffleEncounter(s);
      }
      ports.log(s, `Cap's Shield attaches to ${name(s.villain)}.`, "bad");
      if (
        CAPTAIN_AMERICA_STAGES.includes(s.villain.code) &&
        !isTextBlank(s, s.villain) &&
        !s.villain.tough
      ) {
        ports.giveTough(s, s.villain);
        ports.log(s, `${name(s.villain)} gets a tough status card.`, "bad");
      }
      return true;
    }
    case "cw:shield-to-hero": {
      const shield = s.villain
        ? attached(s, s.villain.id, [CAPS_SHIELD])[0]
        : undefined;
      const playerId = String(e.playerId);
      if (!shield || !alive(s, playerId)) return true;
      shield.attachedTo = `hero:${playerId}`;
      ports.log(
        s,
        `Cap's Shield: ${ports.heroName(s, playerId)} takes it from ${name(s.villain)}, with retaliate 1.`,
        "good",
      );
      return true;
    }
    case "cw:shield-block": {
      // With the shield on him: a tough status card; otherwise the shield.
      // Either way, a facedown boost card.
      if (!s.villain) return true;
      if (attached(s, s.villain.id, [CAPS_SHIELD]).length) {
        if (!s.villain.tough) {
          ports.giveTough(s, s.villain);
          ports.log(
            s,
            `Shield Block: ${name(s.villain)} gets a tough status card.`,
            "bad",
          );
        }
        ports.queue(s, CW("facedown-boost", { source: SHIELD_BLOCK }));
        return true;
      }
      ports.queue(
        s,
        CW("shield-attach", { actorId: e.actorId }),
        CW("facedown-boost", { source: SHIELD_BLOCK }),
      );
      return true;
    }
    case "cw:facedown-boost":
      ports.giveBoost(s, s.villain.id, "next");
      ports.log(
        s,
        `${name(String(e.source))}: ${name(s.villain)} gets a facedown boost card.`,
        "bad",
      );
      return true;
    case "cw:shield-toss": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      if (!e.hero) {
        ports.activate(s, {
          enemyId: s.villain.id,
          playerId,
          kind: "scheme",
          modifier: 0,
        });
        return true;
      }
      if (!attached(s, s.villain.id, [CAPS_SHIELD]).length) {
        ports.queue(s, CW("shield-attach", { actorId: playerId }));
        return true;
      }
      // 2 damage to each character you control.
      ports.log(
        s,
        "Shield Toss: 2 damage to each character you control.",
        "bad",
      );
      ports.queue(
        s,
        E("damage", {
          target: "hero",
          amount: 2,
          actorId: playerId,
          source: SHIELD_TOSS,
        }),
        ...controlled(s, playerId, ["ally"]).map((q) =>
          E("damage", {
            target: q.id,
            amount: 2,
            actorId: playerId,
            source: SHIELD_TOSS,
          }),
        ),
      );
      return true;
    }
    case "cw:heroic-strike": {
      // Captain America attacks you; a character the attack damages is
      // stunned.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "attack",
        modifier: 0,
        after: CW("heroic-done"),
      });
      return true;
    }
    case "cw:heroic-done":
      // Marks Heroic Strike's attack.
      return true;
    case "cw:heroic-stun": {
      const playerId = String(e.playerId);
      const target = String(e.targetId || "");
      const ally = seatView(s, playerId).player.inPlay.find(
        (q) => q.id === target,
      );
      if (ally) {
        ports.queue(
          s,
          E("status", {
            target: ally.id,
            status: "stunned",
            actorId: playerId,
          }),
        );
        ports.log(s, `Heroic Strike: ${name(ally)} is stunned.`, "bad");
      }
      if (e.hero && alive(s, playerId)) {
        ports.giveStatus(s, playerId, "stunned");
        ports.log(
          s,
          `Heroic Strike: ${ports.heroName(s, playerId)} is stunned.`,
          "bad",
        );
      }
      return true;
    }
    case "cw:fearless": {
      // He activates against the player who defeated the scheme.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    // ------------------------------------------- New and Secret Avengers
    case "cw:avenger-boost": {
      // Falcon, Hercules and Goliath: a status, or 2 more boost icons when
      // it was already there.
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const activation = s.attack || s.scheming;
      const gain = () => {
        if (!activation) return;
        (activation.cwExtraIcons ||= {})[p.id] = 2;
        ports.log(s, `${name(p)}'s boost gains 2 boost icons.`, "bad");
      };
      if (p.code === GOLIATH) {
        if (s.villain.tough) gain();
        else {
          ports.giveTough(s, s.villain);
          ports.log(
            s,
            `${name(p)}'s boost: ${name(s.villain)} gets a tough status card.`,
            "bad",
          );
        }
        return true;
      }
      if (!alive(s, playerId)) return true;
      const kind = p.code === FALCON ? "confused" : "stunned";
      if (ports.hasStatus(s, playerId, kind)) gain();
      else {
        ports.giveStatus(s, playerId, kind);
        ports.log(
          s,
          `${name(p)}'s boost: ${ports.heroName(s, playerId)} is ${kind}.`,
          "bad",
        );
      }
      return true;
    }
    case "cw:panther-boost": {
      // Exhaust each upgrade you control.
      const playerId = String(e.playerId);
      const upgrades = controlled(s, playerId, ["upgrade"]).filter(
        (q) => !q.exhausted,
      );
      for (const q of upgrades) q.exhausted = true;
      if (upgrades.length)
        ports.log(
          s,
          `Black Panther's boost: ${upgrades.map((q) => name(q)).join(", ")} exhausted.`,
          "bad",
        );
      return true;
    }
    case "cw:spectrum-boost": {
      // Exhaust a character you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const player = seatView(s, playerId).player;
      const allies = controlled(s, playerId, ["ally"]).filter(
        (q) => !q.exhausted,
      );
      const options = [
        ...(player.exhausted
          ? []
          : [
              O("hero", ports.heroName(s, playerId), [
                CW("exhaust-character", {
                  playerId,
                  id: "hero",
                  source: e.source || SPECTRUM,
                }),
              ]),
            ]),
        ...allies.map((q) =>
          O(
            q.id,
            name(q),
            [
              CW("exhaust-character", {
                playerId,
                id: q.id,
                source: e.source || SPECTRUM,
              }),
            ],
            q.code,
          ),
        ),
      ];
      if (!options.length) return true;
      ports.choose(
        s,
        name(String(e.source || SPECTRUM)),
        e.grim
          ? "The enemy team exhausts a character you control. Grim rule: choose the one an opponent would exhaust."
          : "Exhaust a character you control.",
        options,
      );
      return true;
    }
    case "cw:exhaust-character": {
      const playerId = String(e.playerId);
      const player = seatView(s, playerId).player;
      if (e.id === "hero") player.exhausted = true;
      else {
        const q = player.inPlay.find((x) => x.id === e.id);
        if (q) q.exhausted = true;
      }
      ports.log(
        s,
        `${name(String(e.source || SPECTRUM))}: ${e.id === "hero" ? ports.heroName(s, playerId) : name(player.inPlay.find((x) => x.id === e.id) || SPECTRUM)} is exhausted.`,
        "bad",
      );
      return true;
    }
    case "cw:freedom-fighters": {
      // Resolve the Boost ability of each minion in play (engaged with you
      // for its boost).
      const playerId = String(e.playerId);
      const minions = s.minions.filter(
        (m) =>
          !m.pendingDefeat &&
          hasBoostAbility(s, m) &&
          (!e.engaged || m.engagedWith === playerId),
      );
      if (!minions.length) return true;
      ports.log(
        s,
        `Freedom Fighters: the Boost ability of ${minions.map((m) => name(m)).join(", ")} resolves.`,
        "bad",
      );
      ports.queue(
        s,
        ...minions
          .filter((m) => boostResolvesInPlay(m))
          .map((m) =>
            CW("minion-boost", { id: m.id, playerId, actorId: playerId }),
          ),
      );
      return true;
    }
    case "cw:minion-boost": {
      const m = s.minions.find((q) => q.id === e.id);
      if (m) ports.resolveBoost(s, m, String(e.playerId));
      return true;
    }
    case "cw:new-avengers": {
      // Shuffle each minion in the encounter discard pile into the deck.
      const minions = s.encounter.discard.filter(
        (q) => card(q).type_code === "minion",
      );
      for (const q of minions) ports.shuffleIntoEncounter(s, q);
      if (minions.length)
        ports.log(
          s,
          `New Avengers: ${plural(minions.length, "minion")} shuffled into the encounter deck.`,
          "bad",
        );
      return true;
    }
    case "cw:secret-avengers": {
      // The top 5 cards of the encounter deck: one becomes the villain's
      // facedown boost card.
      ports.revealHidden(s);
      const top = s.encounter.deck.slice(0, 5);
      if (!top.length) return true;
      ports.choose(
        s,
        name(SECRET_AVENGERS_SCHEME),
        "Grim rule: choose the card an opponent would give the villain as a facedown boost card.",
        top.map((q, i) =>
          O(
            `${q.id}:${i}`,
            name(q),
            [CW("secret-avengers-pick", { id: q.id })],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "cw:secret-avengers-pick": {
      const i = s.encounter.deck.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [q] = s.encounter.deck.splice(i, 1);
      (s.encounter.storedBoosts ||= []).push(q);
      ports.log(
        s,
        `Secret Avengers: ${name(s.villain)} gets a facedown boost card.`,
        "bad",
      );
      return true;
    }
    // ------------------------------------------------- Namor, Atlanteans
    case "cw:namor": {
      const playerId = String(e.playerId);
      const namor = s.minions.find((q) => q.id === e.id);
      if (!namor || !alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: namor.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "cw:imperius": {
      // Namor activates against you, otherwise the enemy leader does.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const namor = s.minions.find((q) => q.code === NAMOR && !q.pendingDefeat);
      ports.activate(s, {
        enemyId: namor ? namor.id : s.villain.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
      });
      return true;
    }
    case "cw:imperius-boost": {
      // Imperius Rex! and Mimicked Move: give the activating enemy an
      // additional boost card.
      const activation = s.attack || s.scheming;
      if (!activation?.attacker) return true;
      ports.giveBoost(s, activation.attacker, "current");
      ports.log(
        s,
        `${e.source ? name(String(e.source)) : "Imperius Rex!"}'s boost: an additional boost card.`,
        "bad",
      );
      return true;
    }
    case "cw:atlantean-mill": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const discarded = ports.mill(s, playerId, Number(e.count));
      const types = cardTypes(discarded);
      ports.log(
        s,
        `${name(String(e.source))}: ${plural(discarded.length, "card")} discarded, ${plural(types, "card type")}.`,
        e.mode ? "bad" : "info",
      );
      if (!types) return true;
      if (e.mode === "threat")
        ports.queue(s, E("threat", { target: "main", amount: types }));
      else if (e.mode === "indirect")
        ports.indirect(
          s,
          playerId,
          types,
          String(e.source),
          name(String(e.source)),
        );
      else if (e.mode === "acceleration") {
        const scheme = s.sideSchemes.find((q) => q.id === e.id);
        if (scheme)
          scheme.accelerationTokens = (scheme.accelerationTokens || 0) + types;
      }
      return true;
    }
    case "cw:jailbreak": {
      // Superhero Jailbreak: each player discards the top encounter card; a
      // minion enters play engaged with them.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const { piece } = ports.discardTop(s);
      if (!piece) return true;
      if (card(piece).type_code !== "minion") {
        ports.log(s, `Superhero Jailbreak: ${name(piece)} is discarded.`);
        return true;
      }
      ports.putMinion(s, piece, playerId);
      ports.log(
        s,
        `Superhero Jailbreak: ${name(piece)} enters play engaged with ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    // ------------------------------------------------------ Spider-Woman
    case "cw:finesse-setup": {
      // Setup: the enemy team finds Finesse and attaches it to her.
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === FINESSE,
      );
      ports.shuffleEncounter(s);
      if (!p || !s.villain) return true;
      ports.attach(s, p, s.villain.id);
      ports.log(s, `Finesse attaches to ${name(s.villain)}.`, "bad");
      return true;
    }
    case "cw:pheromones": {
      // You are stunned and confused; 1 skill counter on Finesse.
      const playerId = String(e.playerId);
      if (alive(s, playerId)) {
        ports.giveStatus(s, playerId, "stunned");
        ports.giveStatus(s, playerId, "confused");
        ports.log(
          s,
          `Pheromones: ${ports.heroName(s, playerId)} is stunned and confused.`,
          "bad",
        );
      }
      const finesse = finesseOf(s);
      if (finesse && finesse.counters < 3) finesse.counters += 1;
      return true;
    }
    case "cw:pheromones-boost": {
      // You are stunned. Otherwise, you are confused.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const kind = ports.hasStatus(s, playerId, "stunned")
        ? "confused"
        : "stunned";
      ports.giveStatus(s, playerId, kind);
      ports.log(
        s,
        `Pheromones' boost: ${ports.heroName(s, playerId)} is ${kind}.`,
        "bad",
      );
      return true;
    }
    case "cw:venom-blast": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: "attack",
        modifier: 0,
        after: CW("venom-blast-done"),
      });
      return true;
    }
    case "cw:venom-blast-done":
      // Marks Venom Blast's attack.
      return true;
    case "cw:inconspicuous": {
      // Choose: discard the highest-cost card you control, or she schemes.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const cards = controlled(s, playerId, ["ally", "upgrade", "support"]);
      const top = Math.max(-1, ...cards.map((q) => card(q).cost ?? 0));
      const highest = cards.filter((q) => (card(q).cost ?? 0) === top);
      ports.choose(s, name(INCONSPICUOUS), "Choose one.", [
        ...highest.map((q) =>
          O(
            q.id,
            `Discard ${name(q)} (cost ${card(q).cost ?? 0})`,
            [E("discardPiece", { id: q.id })],
            q.code,
          ),
        ),
        O("scheme", `${name(s.villain)} schemes`, [
          CW("activate-against", {
            id: s.villain.id,
            playerId,
            kind: "scheme",
            actorId: playerId,
          }),
        ]),
      ]);
      return true;
    }
    // ------------------------------------------------------- Spider-Man
    case "cw:spider-man": {
      // He attacks each character with Tangled Up attached; otherwise
      // Tangled Up is dealt to you facedown.
      const playerId = String(e.playerId);
      const tangled = playerOrder(s)
        .filter(
          (seat) =>
            alive(s, seat.id) &&
            s.attachments.some(
              (a) =>
                a.code === TANGLED_UP && a.attachedTo === `hero:${seat.id}`,
            ),
        )
        .map((seat) => seat.id);
      if (tangled.length) {
        ports.queue(
          s,
          ...tangled.map((id) =>
            CW("spider-man-attack", { id: e.id, playerId: id, actorId: id }),
          ),
        );
        return true;
      }
      ports.queue(s, CW("deal-tangled", { playerId, actorId: playerId }));
      return true;
    }
    case "cw:spider-man-attack": {
      const playerId = String(e.playerId);
      if (!s.minions.some((m) => m.id === e.id) || !alive(s, playerId))
        return true;
      ports.attackCharacter(s, String(e.id), playerId, "hero");
      return true;
    }
    case "cw:deal-tangled": {
      const playerId = String(e.playerId);
      ports.revealHidden(s);
      const p = [...s.encounter.deck, ...s.encounter.discard].find(
        (q) => q.code === TANGLED_UP,
      );
      ports.shuffleEncounter(s);
      if (!p || !alive(s, playerId)) return true;
      ports.dealCard(s, p, playerId);
      ports.log(
        s,
        `Spider-Man: Tangled Up is dealt facedown to ${ports.heroName(s, playerId)}.`,
        "bad",
      );
      return true;
    }
    case "cw:neighborhood-hero": {
      // Place 2 threat per player here.
      const scheme = s.sideSchemes.find((q) => q.id === e.id);
      if (scheme)
        ports.queue(
          s,
          E("threat", { target: scheme.id, amount: 2 * s.playerCount }),
        );
      return true;
    }
    // ---------------------------------------------------------- Defenders
    case "cw:protect": {
      // The enemy leader and each minion get a tough status card.
      if (!s.villain.tough) ports.giveTough(s, s.villain);
      for (const m of s.minions)
        if (!m.tough && !m.pendingDefeat) ports.giveTough(s, m);
      ports.log(
        s,
        "Protect the Innocent: the villain and each minion get a tough status card.",
        "bad",
      );
      return true;
    }
    case "cw:activate-against": {
      // A minion (or the villain) activates against the player.
      const playerId = String(e.playerId);
      const enemy =
        e.id === s.villain.id
          ? s.villain
          : s.minions.find((m) => m.id === e.id);
      if (!enemy || !alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: enemy.id,
        playerId,
        kind: e.kind === "scheme" || !isHero(s, playerId) ? "scheme" : "attack",
        modifier: 0,
        ...(e.noBoost ? { omitNormalBoost: true } : {}),
      });
      return true;
    }
    case "cw:street-defenders": {
      // Each minion activates against the player it is engaged with;
      // otherwise the enemy leader activates against you, with no boost card.
      const playerId = String(e.playerId);
      const minions = s.minions.filter(
        (m) => !m.pendingDefeat && m.engagedWith && alive(s, m.engagedWith),
      );
      if (minions.length) {
        ports.queue(
          s,
          ...minions.map((m) =>
            CW("activate-against", {
              id: m.id,
              playerId: m.engagedWith,
              actorId: m.engagedWith,
            }),
          ),
        );
        return true;
      }
      ports.queue(
        s,
        CW("activate-against", {
          id: s.villain.id,
          playerId,
          noBoost: true,
          actorId: playerId,
        }),
      );
      return true;
    }
    // --------------------------------------------- Hell's Kitchen, Cloak
    case "cw:fighter-attach": {
      const p = e.piece as Piece;
      const m = s.minions.find((q) => q.id === e.target);
      if (!m) {
        if (s.resolving.some((q) => q.id === p.id)) ports.discardPiece(s, p.id);
        return true;
      }
      ports.attach(s, p, m.id);
      ports.log(
        s,
        `${name(p)} attaches to ${name(m)}: +4 hit points and stalwart.`,
        "bad",
      );
      return true;
    }
    case "cw:fighter-boost": {
      // Boost: attach this card to a minion engaged with you.
      const p = e.piece as Piece;
      const playerId = String(e.playerId);
      const minions = s.minions.filter(
        (m) => m.engagedWith === playerId && !m.pendingDefeat,
      );
      if (!minions.length || s.attachments.some((q) => q.id === p.id))
        return true;
      const attach = (m: Piece) => [
        CW("fighter-attach", { piece: p, target: m.id }),
      ];
      if (minions.length === 1) {
        ports.queue(s, ...attach(minions[0]));
        return true;
      }
      ports.choose(
        s,
        name(p),
        `Attach ${name(p)} to a minion engaged with you.`,
        minions.map((m) => O(m.id, name(m), attach(m), m.code)),
      );
      return true;
    }
    case "cw:threat-choose": {
      // Place threat on a scheme (the enemy team's choice, by the grim rule).
      const amount = Number(e.amount);
      const targets = [
        O(
          "main",
          name(s.scheme.code),
          [E("threat", { target: "main", amount })],
          s.scheme.code,
        ),
        ...s.sideSchemes.map((q) =>
          O(q.id, name(q), [E("threat", { target: q.id, amount })], q.code),
        ),
      ];
      if (targets.length === 1) {
        ports.queue(s, ...targets[0].effects);
        return true;
      }
      ports.choose(
        s,
        name(String(e.source)),
        e.grim
          ? `Grim rule: place ${amount} threat on the scheme an opponent would choose.`
          : `Place ${amount} threat on a scheme.`,
        targets,
      );
      return true;
    }
    case "cw:damage-choose": {
      // Deal damage to a character you control.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const amount = Number(e.amount);
      const source = String(e.source);
      const options = [
        O("hero", ports.heroName(s, playerId), [
          E("damage", { target: "hero", amount, actorId: playerId, source }),
        ]),
        ...controlled(s, playerId, ["ally"]).map((q) =>
          O(
            q.id,
            name(q),
            [E("damage", { target: q.id, amount, actorId: playerId, source })],
            q.code,
          ),
        ),
      ];
      if (options.length === 1) {
        ports.queue(s, ...options[0].effects);
        return true;
      }
      ports.choose(
        s,
        name(source),
        `Deal ${amount} damage to a character you control.`,
        options,
      );
      return true;
    }
    case "cw:heal-villain": {
      const amount = Number(e.amount);
      if (s.villain.hp < s.villain.maxHp) {
        ports.healVillain(s, amount);
        ports.log(
          s,
          `${name(String(e.source))}: ${name(s.villain)} heals ${amount}.`,
          "bad",
        );
      }
      if (e.tough && !s.villain.tough) ports.giveTough(s, s.villain);
      return true;
    }
    case "cw:indirect": {
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      ports.indirect(
        s,
        playerId,
        Number(e.amount),
        String(e.source),
        name(String(e.source)),
      );
      return true;
    }
    case "cw:attachment-pay": {
      // Neptune's Trident and Horn of Proteus: Hero Action.
      const p = s.attachments.find((q) => q.id === e.id);
      const cost = p ? ATTACHMENT_ACTION_COSTS[p.code] : undefined;
      if (!p || !cost) return true;
      ports.pay(
        s,
        cost.length,
        cost,
        [
          E("discardPiece", { id: p.id }),
          CW("log", { text: `${name(p)} is discarded.`, kind: "good" }),
        ],
        name(p),
        true,
      );
      return true;
    }
    case "cw:unregistered-pay": {
      // Alter-Ego Action: discard an identity-specific card from your hand.
      const options = s.player.hand.filter(
        (q) => card(q).faction_code === "hero",
      );
      if (!options.length) return true;
      ports.choose(
        s,
        "Unregistered Super",
        "Discard an identity-specific card from your hand to discard Unregistered Super.",
        options.map((q) =>
          O(
            q.id,
            name(q),
            [CW("unregistered-discard", { id: e.id, card: q.id })],
            q.code,
          ),
        ),
      );
      return true;
    }
    case "cw:unregistered-discard": {
      const p = s.player.inPlay.find((q) => q.id === e.id);
      if (!p || !s.player.hand.some((q) => q.id === e.card)) return true;
      ports.discardHandCard(s, s.activePlayerId, String(e.card));
      ports.discardPiece(s, p.id);
      ports.log(s, "Unregistered Super is discarded.", "good");
      return true;
    }
    case "cw:justice": {
      const playerId = String(e.playerId);
      const ids = s.minions.filter((m) => !m.pendingDefeat).map((m) => m.id);
      if (ids.length) {
        ports.queue(s, CW("justice-step", { ids }));
        return true;
      }
      // Otherwise, the villain activates against you, without a boost card.
      if (!alive(s, playerId)) return true;
      ports.activate(s, {
        enemyId: s.villain.id,
        playerId,
        kind: isHero(s, playerId) ? "attack" : "scheme",
        modifier: 0,
        omitNormalBoost: true,
      });
      return true;
    }
    case "cw:justice-step": {
      // Each minion activates against the player it is engaged with.
      const [id, ...rest] = e.ids as string[];
      if (!id) return true;
      const m = s.minions.find((q) => q.id === id);
      const next = rest.length ? [CW("justice-step", { ids: rest })] : [];
      const playerId = m?.engagedWith;
      if (!m || !playerId || !alive(s, playerId)) {
        ports.queue(s, ...next);
        return true;
      }
      const kind = isHero(s, playerId) ? "attack" : "scheme";
      ports.queue(
        s,
        E(kind === "attack" ? "enemyAttack" : "enemyScheme", {
          id: m.id,
          actorId: playerId,
          activation: { enemyId: m.id, playerId, kind, modifier: 0 },
        }),
        ...next,
      );
      return true;
    }
    // ------------------------------------------------------ side schemes
    case "cw:fifty-state": {
      // Shuffle each Avenger minion in the discard pile into the deck.
      const back = s.encounter.discard.filter(
        (p) =>
          card(p).type_code === "minion" && traitsOf(p).includes("Avenger"),
      );
      if (!back.length) return true;
      s.encounter.discard = s.encounter.discard.filter(
        (p) => !back.includes(p),
      );
      for (const p of back) ports.shuffleIntoEncounter(s, p);
      ports.log(
        s,
        `The Fifty State Initiative: ${plural(back.length, "Avenger minion")} shuffled into the encounter deck.`,
        "bad",
      );
      return true;
    }
    case "cw:helicarrier": {
      // 1 damage to each character you control and each minion engaged
      // with you.
      const playerId = String(e.playerId);
      if (!alive(s, playerId)) return true;
      const view = seatView(s, playerId);
      ports.log(
        s,
        `S.H.I.E.L.D. Helicarrier: 1 damage to each character ${ports.heroName(s, playerId)} controls and each minion engaged with them.`,
      );
      ports.queue(
        s,
        E("damage", { target: "hero", amount: 1, actorId: playerId }),
        ...view.player.inPlay
          .filter((p) => card(p).type_code === "ally")
          .map((p) =>
            E("damage", { target: p.id, amount: 1, actorId: playerId }),
          ),
        ...s.minions
          .filter((m) => m.engagedWith === playerId)
          .map((m) =>
            E("damage", {
              target: m.id,
              amount: 1,
              source: `hero:${playerId}`,
              actorId: playerId,
            }),
          ),
      );
      return true;
    }
    case "cw:prison": {
      // Negative Zone Prison: the defeated ally goes facedown under it.
      if (!st || !mainIs(s, NEGATIVE_ZONE_PRISON)) return true;
      const owner = String(e.ownerId || "");
      if (!alive(s, owner)) return true;
      const pile = seatView(s, owner).player.discard;
      const i = pile.findIndex((q) => q.id === e.id);
      if (i < 0) return true;
      const [p] = pile.splice(i, 1);
      (st.prison ||= []).push(p);
      ports.log(
        s,
        `Negative Zone Prison: ${name(p)} goes facedown under the scheme (target threat ${ports.schemeLimit(s)}).`,
        "bad",
      );
      if (s.scheme.threat >= ports.schemeLimit(s))
        ports.endGame(
          s,
          false,
          "Negative Zone Prison is complete. The heroes are locked away.",
        );
      return true;
    }
    default:
      return false;
  }
}

// --------------------------------------------------------------------- ui

/** The chosen main schemes, for the table's scheme note. */
export function cwMainNote(s: GameState): string | undefined {
  if (!s.civilWar) return undefined;
  const [one, two] = s.civilWar.schemes;
  const next =
    s.scheme.index === 0
      ? ` · Stage 2: ${name(two)}`
      : ` · Stage 1 was ${name(one)}`;
  const held = s.civilWar.prison?.length || 0;
  const prison = held
    ? ` · ${held} ${held === 1 ? "ally" : "allies"} facedown under it`
    : "";
  return `Civil War${next}${prison}`;
}
