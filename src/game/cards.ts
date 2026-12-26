import { zolaHealth } from "./zola.js";
import { hoodModularGlobal, hoodModularHealth } from "./hood-modular.js";
import { nickFuryAerial } from "./nick-fury.js";
import { bishopAllyHP, bishopCharacterBonus } from "./bishop.js";
import { nightcrawlerStats } from "./nightcrawler.js";
import { magnetoHeroStats, magnetoHeroNewModifiers } from "./magneto-hero.js";
import { magikStats } from "./magik.js";
import { icemanStats } from "./iceman.js";
import { jubileeStats, jubileeEnemyHealth } from "./jubilee.js";
import { cableStatBonus } from "./cable.js";
import { deadpoolAttackBonus, deadpoolHandBonus } from "./deadpool.js";
import { psylockeStats, psylockePowerOfMind } from "./psylocke.js";
import { rogueModifiers, rogueTraits } from "./rogue.js";
import { CARDS, CATALOG_CARDS, card } from "./card-definitions.js";
export { CARDS, CATALOG_CARDS, DB, card } from "./card-definitions.js";
import { cyclopsCharacterModifiers } from "./cyclops.js";
import { ghostSpiderEnemyModifiers } from "./ghost-spider.js";
import { zzzaxEnemyStats } from "./zzzax.js";
import { antManStats } from "./ant-man.js";
import { waspStats, waspHeroTraits, waspEnemyHP } from "./wasp.js";
import { waspPackAllyHP } from "./wasp-pack.js";
import { quicksilverStats } from "./quicksilver.js";
import { quicksilverPackHeroStatBonus } from "./quicksilver-pack.js";
import { rocketStats, rocketMaxHpBonus, rocketHeroTraits } from "./rocket.js";
import {
  starLordStats,
  starLordHeroTraits,
  starLordHandSizeBonus,
} from "./star-lord.js";
import { starLordPackModifiers } from "./star-lord-pack.js";
import { gamoraPackAllyHP } from "./gamora-pack.js";
import { draxStats } from "./drax.js";
import {
  antManPackAllyHP,
  antManPackStats,
  antManPackHandSize,
} from "./ant-man-pack.js";
import { thorStats } from "./thor.js";
import { isTextBlank, textActiveState } from "./card-text.js";
import { collectorIdentityStats } from "./collector.js";
import { hawkeyeStats, hawkeyeAllyMaxHP } from "./hawkeye.js";
import {
  spiderWomanStats,
  spiderWomanHasAerial,
  spiderWomanHandSize,
} from "./spider-woman.js";
import { blackWidowStats } from "./black-widow.js";
import {
  doctorStrangeHandSize,
  doctorStrangeStats,
  doctorStrangeTraits,
} from "./doctor-strange.js";
import { spectrumStats } from "./spectrum.js";
import { daredevilHasTrait, daredevilStats } from "./daredevil.js";
import { fnePackHeroStats } from "./fne-player-pack.js";
import { cwhHasTrait, cwhHealth, cwhHeroStats, cwhMaxHP } from "./cw-heroes.js";
import { silkHasTrait, silkHeroStats } from "./silk.js";
import { bpsHeroStats } from "./black-panther-shuri.js";
import { falconAllyHealth, falconHeroStats } from "./falcon.js";
import { winterHealth, winterMaxHP } from "./winter-soldier.js";
import { wonderHeroStats, wonderMaxHP, wonderRecover } from "./wonder-man.js";
import {
  herculesHealth,
  herculesHeroStats,
  herculesMaxHP,
} from "./hercules.js";
import { ironFistDefense, ironFistHandSize } from "./iron-fist.js";
import {
  lukeCageHealth,
  lukeCageHeroStats,
  lukeCageMaxHP,
} from "./luke-cage.js";
import { jessicaJonesHealth, jessicaJonesHeroStats } from "./jessica-jones.js";
import {
  rorsCampaignHandSize,
  rorsCampaignHeroStats,
  rorsCampaignMaxHP,
  rorsCampaignRecover,
} from "./rors-campaign.js";
import { mtsCampaignHeroStats } from "./mts-campaign.js";
import { smCampaignHeroStats, smCampaignMaxHP } from "./sm-campaign.js";
import { necCampaignHeroStats } from "./next-evol-campaign.js";
import { mgcHealth } from "./mutgen-campaign.js";
import { aoaAllyHealth } from "./aoa-campaign.js";
import { extremeRiskHandSize } from "./extreme-risk.js";
import { growingStrongHealth } from "./growing-strong.js";
import { warlockStats } from "./warlock.js";
import { mtsPlayerPackHeroStats } from "./mts-player-pack.js";
import { nebulaStats, nebulaNamedCharacterModifiers } from "./nebula.js";
import { nebulaPackModifiers } from "./nebula-pack.js";
import { valkyrieHPBonus, valkyrieStats, valkyrieTraits } from "./valkyrie.js";
import {
  visionAlterStats,
  visionDroneStats,
  visionStats,
  visionTraits,
} from "./vision.js";
import { warMachineTraits } from "./war-machine.js";
import { sinisterPlayerPackIdentityModifiers } from "./sinister-player-pack.js";
import { mysterioHandSize } from "./mysterio.js";
import { stryfeHandSize, stryfeIdentityPenalty } from "./stryfe.js";
import { thunderboltsIdentityStats } from "./thunderbolts.js";
import { unusHealth } from "./unus.js";
import { apocalypseHealth } from "./apocalypse.js";
import { darkBeastHealth } from "./dark-beast.js";
import { enchantressHealth } from "./enchantress-villain.js";
import { fneHealth } from "./fear-no-evil.js";
import { cwHealth } from "./civil-war.js";
import { venomGoblinHealth } from "./venom-goblin.js";
import {
  mojoGenreGlobal,
  mojoGenreHandSize,
  mojoGenreHealth,
} from "./mojo-genres.js";
import { novaHandSize, novaTraits } from "./nova.js";
import {
  ironheartIdentityCode,
  ironheartEnemyStats,
  ironheartSignatureHPBonus,
} from "./ironheart.js";
import { novaIronheartPackCharacterModifiers } from "./nova-ironheart-pack.js";
import { spiderHamStats, spiderHamTraits } from "./spider-ham.js";
import { spiderHamPackCharacterModifiers } from "./spider-ham-pack.js";
import { spdrPackCharacterModifiers } from "./spdr-pack.js";
import { ironspiderSinisterHealthBonus } from "./ironspider-sinister.js";
import { phoenixStats, phoenixAllyModifiers } from "./phoenix.js";
import { wolverineStats } from "./wolverine.js";
import { x23Stats, x23Mad } from "./x23.js";
import { angelIdentityCode, angelRecruitBonus } from "./angel.js";
import { stormGlobal, stormStats, stormAllyHP } from "./storm.js";
import { colossusStats } from "./colossus.js";
import { brotherhoodModifiers } from "./brotherhood.js";
import { masterMoldModifiers } from "./master-mold.js";
import { mansionAttackModifiers } from "./mansion-attack.js";
import {
  mutantGenesisPlayerPackCharacterModifiers,
  mutantGenesisPlayerPackMinionModifiers,
} from "./mutant-genesis-player-pack.js";
import { allInPlay, seatView } from "./team.js";
import { msMarvelStats } from "./ms-marvel.js";
import { identityMatch, uniqueMatches } from "./unique.js";
import { rulesCode } from "./rules-code.js";
import { captainStats } from "./captain-america.js";
import { hulkStats } from "./hulk.js";
import {
  captainPackModifiers,
  captainPackStats,
  captainPackHasTrait,
} from "./captain-pack.js";
import { scriptedModifier } from "./script-registry.js";
import catalogImages from "../data/catalog-images.json" with { type: "json" };
import { privateArt } from "../local-library.js";
import { textFace } from "../printed-face.js";
import sourceDecks from "../data/catalog-decks.json" with { type: "json" };
import type { Aspect, Card, GameState, Piece, Resource } from "./types.js";
export const plain = (text = "") =>
  text
    .replace(/<[^>]*>/g, "")
    .replace(/\[\[|\]\]/g, "")
    .replace(/\[per_hero\]/g, "per player");
const missingArtwork = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="419" viewBox="0 0 300 419"><rect width="300" height="419" rx="8" fill="#e8ece9"/><rect x="12" y="12" width="276" height="395" rx="6" fill="none" stroke="#a9b8be"/><text x="150" y="201" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#173657">Artwork unavailable</text><text x="150" y="225" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#45596b">Open card details to read the card</text></svg>')}`;
const coreImageCodes = new Set(CARDS.map((c) => c.code));
// These scans label the physical alter-ego side A and hero side B, while the
// pinned catalog gives the hero an "a" code. Retain the original scans/data.
const identityImageCodes: Readonly<Record<string, string>> = {
  "37001a": "37001b",
  "37001b": "37001a",
  "33001a": "33001b",
  "33001b": "33001a",
  "38001a": "38001b",
  "38001b": "38001a",
  "34001a": "34001b",
  "34001b": "34001a",
  "35001a": "35001b",
  "35001b": "35001a",
  "36001a": "36001b",
  "36001b": "36001a",
  "32001a": "32001b",
  "32001b": "32001a",
  "32030a": "32030b",
  "32030b": "32030a",
};
export const imageFor = (code: string) =>
  code === "drone"
    ? "/art/player-back.svg"
    : coreImageCodes.has(code)
      ? `/cards/${code}.png`
      : (catalogImages as Record<string, string>)[
          identityImageCodes[code] || code
        ] ||
        privateArt(code) ||
        (card(code)
          ? textFace(card(code), plain(card(code).text))
          : missingArtwork);
export const CORE_HEROES = [
  {
    id: "spider_man",
    code: "01001a",
    alter: "01001b",
    name: "Spider-Man",
    identity: "Peter Parker",
    aspect: "justice" as Aspect,
    color: "#e94146",
    tag: "Your friendly neighborhood hero.",
    description:
      "Outwit your enemies with Spider-Sense. Dodge their attacks, then swing in for a spectacular finish.",
    style: "Agile · Defensive",
    complexity: 1,
  },
  {
    id: "captain_marvel",
    code: "01010a",
    alter: "01010b",
    name: "Captain Marvel",
    identity: "Carol Danvers",
    aspect: "leadership" as Aspect,
    color: "#eab959",
    tag: "Higher. Further. Faster.",
    description:
      "Channel cosmic energy into devastating blasts. Keep your hand full and take the fight to the villain.",
    style: "Energy · Explosive",
    complexity: 1,
  },
  {
    id: "iron_man",
    code: "01029a",
    alter: "01029b",
    name: "Iron Man",
    identity: "Tony Stark",
    aspect: "aggression" as Aspect,
    color: "#ea6753",
    tag: "Genius. Inventor. Avenger.",
    description:
      "Build your suit one upgrade at a time, then take to the skies with an arsenal of powerful technology.",
    style: "Engine · Technical",
    complexity: 3,
  },
  {
    id: "black_panther",
    code: "01040a",
    alter: "01040b",
    name: "Black Panther",
    identity: "T’Challa",
    aspect: "protection" as Aspect,
    color: "#af9ce5",
    tag: "Wakanda forever.",
    description:
      "Assemble your vibranium upgrades and unleash a carefully sequenced flurry of attacks.",
    style: "Combos · Versatile",
    complexity: 2,
  },
  {
    id: "she_hulk",
    code: "01019a",
    alter: "01019b",
    name: "She-Hulk",
    identity: "Jennifer Walters",
    aspect: "aggression" as Aspect,
    color: "#8fb979",
    tag: "You wouldn’t like her angry.",
    description:
      "Balance courtroom control with incredible strength. Turn damage into a game-ending Gamma Slam.",
    style: "Strength · Resilient",
    complexity: 2,
  },
];
export const HEROES = [
  ...CORE_HEROES,
  {
    id: "captain_america",
    code: "03001a",
    alter: "03001b",
    name: "Captain America",
    identity: "Steve Rogers",
    aspect: "leadership" as Aspect,
    color: "#588dcc",
    tag: "I can do this all day.",
    description:
      "Lead your allies, block damage with your shield, and ready Captain America for another action.",
    style: "Leadership · Resilient",
    complexity: 2,
  },
  {
    id: "hulk",
    code: "10001a",
    alter: "10001b",
    name: "Hulk",
    identity: "Bruce Banner",
    aspect: "aggression" as Aspect,
    color: "#6baa65",
    tag: "Hulk smash!",
    description:
      "Build physical resources and turn a basic attack into a devastating Hulk Smash. Spend your hand before Hulk's turn ends.",
    style: "Strength · Explosive",
    complexity: 2,
  },
  {
    id: "ms_marvel",
    code: "05001a",
    alter: "05001b",
    name: "Ms. Marvel",
    identity: "Kamala Khan",
    aspect: "protection" as Aspect,
    color: "#dbb649",
    tag: "Embiggen!",
    description:
      "Stretch your event cards with Embiggen and Shrink, then return them with Morphogenetics.",
    style: "Events · Flexible",
    complexity: 3,
  },
  {
    id: "thor",
    code: "06001a",
    alter: "06001b",
    name: "Thor",
    identity: "Odinson",
    aspect: "aggression" as Aspect,
    color: "#cf5b50",
    tag: "Have at thee!",
    description:
      "Bring Mjolnir to the battle, engage minions, and turn energy into Lightning Strike.",
    style: "Minions · Thunder",
    complexity: 2,
  },
  {
    id: "black_widow",
    code: "08001a",
    alter: "08001b",
    name: "Black Widow",
    identity: "Natasha Romanoff",
    aspect: "justice" as Aspect,
    color: "#bd4b48",
    tag: "Always prepared.",
    description:
      "Prepare for enemy actions, cancel their plans, and answer each resolved Preparation with Widowmaker.",
    style: "Preparations · Control",
    complexity: 3,
  },
  {
    id: "doctor_strange",
    code: "09001a",
    alter: "09001b",
    name: "Doctor Strange",
    identity: "Stephen Strange",
    aspect: "protection" as Aspect,
    color: "#647dbe",
    tag: "Master of the Mystic Arts.",
    description:
      "Resolve spells from your separate Invocation deck, protect your allies, and ready with the Cloak of Levitation.",
    style: "Invocations · Protection",
    complexity: 3,
  },
  {
    id: "hawkeye",
    code: "04001a",
    alter: "04001b",
    name: "Hawkeye",
    identity: "Clint Barton",
    aspect: "leadership" as Aspect,
    color: "#9777bd",
    tag: "Every arrow counts.",
    description:
      "Find your Bow, keep Arrows in your Quiver, and lead your allies while taking precise shots.",
    style: "Arrows · Leadership",
    complexity: 2,
  },
  {
    id: "spider_woman",
    code: "04031a",
    alter: "04031b",
    name: "Spider-Woman",
    identity: "Jessica Drew",
    aspect: "aggression" as Aspect,
    color: "#cf5753",
    tag: "Double agent. Four ways to fight.",
    description:
      "Combine two aspects and play different aspect cards to build Superhuman Agility throughout the round.",
    style: "Two aspects · Versatile",
    complexity: 3,
  },
  {
    id: "ant",
    code: "12001a",
    alter: "12001b",
    name: "Ant-Man",
    identity: "Scott Lang",
    aspect: "leadership" as Aspect,
    color: "#c74e48",
    tag: "Small hero. Giant impact.",
    description:
      "Switch between Tiny and Giant forms, command your ants, and lead a team of upgraded allies.",
    style: "Three forms · Leadership",
    complexity: 3,
  },
  {
    id: "wsp",
    code: "13001a",
    alter: "13001b",
    name: "Wasp",
    identity: "Nadia van Dyne",
    aspect: "aggression" as Aspect,
    color: "#d9af43",
    tag: "Small but mighty.",
    description:
      "Strike precisely in Tiny form, or grow Giant to divide one basic attack or thwart among several targets.",
    style: "Three forms · Precision",
    complexity: 3,
  },
  {
    id: "qsv",
    code: "14001a",
    alter: "14001b",
    name: "Quicksilver",
    identity: "Pietro Maximoff",
    aspect: "protection" as Aspect,
    color: "#49a7c9",
    tag: "Super speed. Look it up.",
    description:
      "Ready after a basic power, build your speed, and protect the team with repeated defenses.",
    style: "Ready effects · Protection",
    complexity: 3,
  },
  {
    id: "scw",
    code: "15001a",
    alter: "15001b",
    name: "Scarlet Witch",
    identity: "Wanda Maximoff",
    aspect: "justice" as Aspect,
    color: "#c61d22",
    tag: "Change the odds.",
    description:
      "Control boost icons, cast unpredictable spells, and keep the villain's plans in check.",
    style: "Chaos magic · Justice",
    complexity: 3,
  },
  {
    id: "groot",
    code: "16001a",
    alter: "16001b",
    name: "Groot",
    identity: "Groot",
    aspect: "protection" as Aspect,
    color: "#729b57",
    tag: "I am Groot.",
    description:
      "Grow counters to absorb damage, protect your friends, and power your strongest attacks and thwarts.",
    style: "Growth counters · Protection",
    complexity: 3,
  },
  {
    id: "rocket",
    code: "16029a",
    alter: "16029b",
    name: "Rocket Raccoon",
    identity: "Rocket Raccoon",
    aspect: "aggression" as Aspect,
    color: "#c58045",
    tag: "A weapon for every problem.",
    description:
      "Build a Tech arsenal, move charge counters between upgrades, and profit from excess damage.",
    style: "Tech upgrades · Aggression",
    complexity: 3,
  },
  {
    id: "stld",
    code: "17001a",
    alter: "17001b",
    name: "Star-Lord",
    identity: "Peter Quill",
    aspect: "leadership" as Aspect,
    color: "#c45a57",
    tag: "What could go wrong?",
    description:
      "Lead a team of Guardians, take bold risks with encounter cards, and power up your signature attacks and thwarts.",
    style: "Encounter cards · Leadership",
    complexity: 3,
  },
  {
    id: "gam",
    code: "18001a",
    alter: "18001b",
    name: "Gamora",
    identity: "Gamora",
    aspect: "aggression" as Aspect,
    color: "#77a862",
    tag: "The deadliest woman in the galaxy.",
    description:
      "Combine Attack and Thwart events, answer incoming damage with Crosscounter, and choose up to six events from other aspects.",
    style: "Events · Flexible",
    complexity: 3,
  },
  {
    id: "drax",
    code: "19001a",
    alter: "19001b",
    name: "Drax",
    identity: "Drax",
    aspect: "protection" as Aspect,
    color: "#87a48a",
    tag: "Fight me, coward!",
    description:
      "Build vengeance when the villain attacks, strike back with your knives, and recover by changing to alter-ego form.",
    style: "Vengeance counters · Protection",
    complexity: 3,
  },
  {
    id: "vnm",
    code: "20001a",
    alter: "20001b",
    name: "Venom",
    identity: "Flash Thompson",
    aspect: "justice" as Aspect,
    color: "#648cab",
    tag: "Armed and ready.",
    description:
      "Equip an arsenal of Weapons, spend health for a resource, and use your pistols to strengthen each basic power.",
    style: "Weapon upgrades · Justice",
    complexity: 3,
  },
  {
    id: "spectrum",
    code: "21001a",
    alter: "21001b",
    name: "Spectrum",
    identity: "Monica Rambeau",
    aspect: "leadership" as Aspect,
    color: "#b9a976",
    tag: "Energy in every form.",
    description:
      "Change between Gamma, Photon and Pulsar energy forms to strengthen each basic power and answer the threat in front of you.",
    style: "Energy forms · Leadership",
    complexity: 3,
  },
  {
    id: "warlock",
    code: "21031a",
    alter: "21031b",
    name: "Adam Warlock",
    identity: "Adam Warlock",
    aspect: "aggression" as Aspect,
    color: "#cba558",
    tag: "Master of all four aspects.",
    description:
      "Build an equal mix of four aspects, use Battle Mage to shape each turn, and recover cards through Quantum Magic.",
    style: "Battle Mage · Four aspects",
    complexity: 4,
  },
  {
    id: "nebu",
    code: "22001a",
    alter: "22001b",
    name: "Nebula",
    identity: "Nebula",
    aspect: "justice" as Aspect,
    color: "#8675a8",
    tag: "Combat protocols engaged.",
    description:
      "Build a set of Techniques, resolve their Special abilities when your turn begins, and adapt to the villain's next move.",
    style: "Technique upgrades · Justice",
    complexity: 3,
  },
  {
    id: "warm",
    code: "23001a",
    alter: "23001b",
    name: "War Machine",
    identity: "James Rhodes",
    aspect: "leadership" as Aspect,
    color: "#8c969f",
    tag: "Arsenal ready.",
    description:
      "Load ammo when you change to War Machine, deploy Tech weapons, and coordinate allies to answer enemy attacks and schemes.",
    style: "Ammo counters · Leadership",
    complexity: 3,
  },
  {
    id: "valk",
    code: "25001a",
    alter: "25001b",
    name: "Valkyrie",
    identity: "Brunnhilde",
    aspect: "aggression" as Aspect,
    color: "#86a9b7",
    tag: "Choose the fallen.",
    description:
      "Mark an enemy with Death-Glow, wield Asgardian weapons, and turn each marked defeat into a new opportunity.",
    style: "Death-Glow · Aggression",
    complexity: 3,
  },
  {
    id: "vision",
    code: "26001a",
    alter: "26001b",
    name: "Vision",
    identity: "Vision",
    aspect: "protection" as Aspect,
    color: "#85ad98",
    tag: "Change the shape of the battle.",
    description:
      "Change between Intangible and Dense mass forms, prevent attack damage, and control the board with Android allies.",
    style: "Mass forms · Protection",
    complexity: 3,
  },
  {
    id: "ghost_spider",
    code: "27001a",
    alter: "27001b",
    name: "Ghost-Spider",
    identity: "Gwen Stacy",
    aspect: "protection" as Aspect,
    color: "#aa91ae",
    tag: "React, recover, repeat.",
    description:
      "Ready after your event responses, protect your team, and keep useful events with George Stacy.",
    style: "Event responses · Protection",
    complexity: 3,
  },
  {
    id: "spider_man_morales",
    code: "27030a",
    alter: "27030b",
    name: "Spider-Man",
    identity: "Miles Morales",
    aspect: "justice" as Aspect,
    color: "#cb686c",
    tag: "A different kind of Spider-Man.",
    description:
      "Combine Venom Blast and Spider Camouflage with your events, Web-Shooters, and basic powers.",
    style: "Venom Blast · Justice",
    complexity: 2,
  },
  {
    id: "nova",
    code: "28001a",
    alter: "28001b",
    name: "Nova",
    identity: "Sam Alexander",
    aspect: "aggression" as Aspect,
    color: "#d1ab66",
    tag: "The helmet chose you.",
    description:
      "Generate wild resources with the Supernova Helmet, ready it after basic powers, and chain enemy defeats with Unleash Nova Force.",
    style: "Wild resources · Aggression",
    complexity: 2,
  },
  {
    id: "ironheart",
    code: "29001a",
    alter: "29001b",
    name: "Ironheart",
    identity: "Riri Williams",
    aspect: "leadership" as Aspect,
    color: "#b77e9d",
    tag: "Always improving.",
    description:
      "Build progress, develop three versions of your armor, and coordinate Champions allies while upgrading your identity.",
    style: "Progress counters · Leadership",
    complexity: 3,
  },
  {
    id: "spiderham",
    code: "30001a",
    alter: "30001b",
    name: "Spider-Ham",
    identity: "Peter Porker",
    aspect: "justice" as Aspect,
    color: "#d16c7e",
    tag: "A cartoon answer to every problem.",
    description:
      "Turn damage and recovery into toon counters, spend them as wild resources, and coordinate Web-Warrior allies.",
    style: "Toon counters · Justice",
    complexity: 2,
  },
  {
    id: "spdr",
    code: "31001a",
    alter: "31002a",
    name: "SP//dr",
    identity: "Peni Parker",
    aspect: "protection" as Aspect,
    color: "#bd665e",
    tag: "The pilot and the machine.",
    description:
      "Coordinate Peni Parker and the SP//dr Suit, generate resources through Interface upgrades, and redirect your technology into basic powers.",
    style: "Interface resources · Protection",
    complexity: 3,
  },
  {
    id: "cyclops",
    code: "33001a",
    alter: "33001b",
    name: "Cyclops",
    identity: "Scott Summers",
    aspect: "leadership" as Aspect,
    color: "#d9b447",
    tag: "Lead the X-Men into battle.",
    description:
      "Coordinate X-Men from every aspect, mark enemies with Tactics, and unleash precise Optic Blasts.",
    style: "Tactics and X-Men · Leadership",
    complexity: 3,
  },
  {
    id: "colossus",
    code: "32001a",
    alter: "32001b",
    name: "Colossus",
    identity: "Piotr Rasputin",
    aspect: "protection" as Aspect,
    color: "#a17f46",
    tag: "Strength forged in steel.",
    description:
      "Turn Tough status cards into strength, survive heavy attacks, and rebuild your defenses with Organic Steel.",
    style: "Tough status cards · Protection",
    complexity: 2,
  },
  {
    id: "shadowcat",
    code: "32030a",
    alter: "32030b",
    name: "Shadowcat",
    identity: "Kitty Pryde",
    aspect: "aggression" as Aspect,
    color: "#8b79bd",
    tag: "Nothing stands in your way.",
    description:
      "Change between Solid and Phased mass forms, bypass enemy restrictions, and defend while attacks pass through you.",
    style: "Mass forms · Aggression",
    complexity: 3,
  },
  {
    id: "phoenix",
    code: "34001a",
    alter: "34001b",
    name: "Phoenix",
    identity: "Jean Grey",
    aspect: "justice" as Aspect,
    color: "#c57935",
    tag: "Power beyond restraint.",
    description:
      "Channel Phoenix Force into resources, then unleash your psionic power while holding Dark Phoenix at bay.",
    style: "Phoenix Force · Justice",
    complexity: 3,
  },
  {
    id: "wolverine",
    code: "35001a",
    alter: "35001b",
    name: "Wolverine",
    identity: "Logan",
    aspect: "aggression" as Aspect,
    color: "#c7a336",
    tag: "The best at what he does.",
    description:
      "Pay for attacks with your health, cut through Tough with adamantium claws, and recover with your healing factor.",
    style: "Claws and healing · Aggression",
    complexity: 2,
  },
  {
    id: "storm",
    code: "36001a",
    alter: "36001b",
    name: "Storm",
    identity: "Ororo Munroe",
    aspect: "leadership" as Aspect,
    color: "#6c85a4",
    tag: "The elements answer your call.",
    description:
      "Change the weather for every character, unleash powerful Specials, and lead your X-Men allies.",
    style: "Weather control · Leadership",
    complexity: 3,
  },
  {
    id: "gambit",
    code: "37001a",
    alter: "37001b",
    name: "Gambit",
    identity: "Remy LeBeau",
    aspect: "justice" as Aspect,
    color: "#a6408d",
    tag: "Play your cards right.",
    description:
      "Build charge counters, throw explosive cards, and outwit enemies as the master thief Remy LeBeau.",
    style: "Charged attacks and theft · Justice",
    complexity: 3,
  },
  {
    id: "rogue",
    code: "38001a",
    alter: "38001b",
    name: "Rogue",
    identity: "Anna Marie",
    aspect: "protection" as Aspect,
    color: "#c69b37",
    tag: "Your power is my power.",
    description:
      "Borrow traits with Touched, absorb powers, and protect your team.",
    style: "Borrowed powers · Protection",
    complexity: 3,
  },
  {
    id: "domino",
    code: "40037a",
    alter: "40037b",
    name: "Domino",
    identity: "Neena Thurman",
    aspect: "justice" as Aspect,
    color: "#8ad2bc",
    tag: "Make your own luck.",
    description:
      "Swap and discard cards to shape your luck, lead the Posse, and turn printed resources into powerful effects.",
    style: "Top-deck luck · Justice",
    complexity: 3,
  },
  {
    id: "psylocke",
    code: "41001a",
    alter: "41001b",
    name: "Psylocke",
    identity: "Betsy Braddock",
    aspect: "justice" as Aspect,
    color: "#b158bb",
    tag: "Master your psionic weapons.",
    description:
      "Switch Psi-Knives and Psi-Katanas to control threats, strike enemies, and shape your resources.",
    style: "Psi-Energy · Justice",
    complexity: 3,
  },
  {
    id: "angel",
    code: "42001a",
    alter: "42001b",
    name: "Angel",
    identity: "Warren Worthington III",
    aspect: "protection" as Aspect,
    color: "#5684b2",
    tag: "Choose the wings of life or death.",
    description:
      "Change between Angel, Archangel and Warren, then combine Aerial events with powerful flight responses.",
    style: "Three forms and Aerial events · Protection",
    complexity: 3,
  },
  {
    id: "cable",
    code: "40001a",
    alter: "40001b",
    name: "Cable",
    identity: "Nathan Summers",
    aspect: "leadership" as Aspect,
    color: "#376779",
    tag: "Change the future.",
    description:
      "Complete player side schemes, cure the technovirus, and build a victory display that powers your psionic abilities.",
    style: "Player side schemes · Leadership",
    complexity: 3,
  },
  {
    id: "x23",
    code: "43001a",
    alter: "43001b",
    name: "X-23",
    identity: "Laura Kinney",
    aspect: "aggression" as Aspect,
    color: "#c6a82d",
    tag: "Turn pain into purpose.",
    description:
      "Ready through damage, strike with adamantium claws, and fight alongside Honey Badger.",
    style: "Living Weapon · Aggression",
    complexity: 3,
  },
  {
    id: "deadpool",
    code: "44001a",
    alter: "44001b",
    name: "Deadpool",
    identity: "Wade Wilson",
    aspect: "pool" as Aspect,
    color: "#c72026",
    tag: "The Regeneratin’ Degenerate.",
    description:
      "Spend health for maximum effort, regenerate in alter-ego form, and manage the chaos of the Pool aspect.",
    style: "Health and acceleration · Pool",
    complexity: 3,
  },
  {
    id: "bishop",
    code: "45001a",
    alter: "45001b",
    name: "Bishop",
    identity: "Lucas Bishop",
    aspect: "leadership" as Aspect,
    color: "#d4a82c",
    tag: "Turn their power against them.",
    description:
      "Absorb attack damage into stored resources, lead your Temporal allies, and unleash charged attacks.",
    style: "Energy Absorption · Leadership",
    complexity: 3,
  },
  {
    id: "magik",
    code: "45030a",
    alter: "45030b",
    name: "Magik",
    identity: "Illyana Rasputin",
    aspect: "aggression" as Aspect,
    color: "#e4bd38",
    tag: "There are no snowflakes in Limbo.",
    description:
      "Reveal the top of your deck, play through Limbo, and empower spells with its resources.",
    style: "Top-deck spells · Aggression",
    complexity: 3,
  },
  {
    id: "iceman",
    code: "46001a",
    alter: "46001b",
    name: "Iceman",
    identity: "Bobby Drake",
    aspect: "aggression" as Aspect,
    color: "#72b9d4",
    tag: "Freeze!",
    description:
      "Attach Frostbite to slow enemies, build ice defenses, and strike with your frozen powers.",
    style: "Frostbite and Ice powers · Aggression",
    complexity: 2,
  },
  {
    id: "jubilee",
    code: "47001a",
    alter: "47001b",
    name: "Jubilee",
    identity: "Jubilation Lee",
    aspect: "justice" as Aspect,
    color: "#dba72c",
    tag: "Make every spark count.",
    description:
      "Combine different resources, dazzle your enemies, and find the perfect Item on a Shopping Spree.",
    style: "Resource types · Justice",
    complexity: 2,
  },
  {
    id: "nightcrawler",
    code: "48001a",
    alter: "48001b",
    name: "Nightcrawler",
    identity: "Kurt Wagner",
    aspect: "protection" as Aspect,
    color: "#4554a0",
    tag: "Bamf!",
    description:
      "Teleport between enemies, defend without exhausting, and answer every attack with your X-Men allies.",
    style: "Teleportation and defense · Protection",
    complexity: 2,
  },
  {
    id: "magneto",
    code: "49001a",
    alter: "49001b",
    name: "Magneto",
    identity: "Erik Lehnsherr",
    aspect: "leadership" as Aspect,
    color: "#a53d56",
    tag: "Master of magnetism.",
    description:
      "Pull Magnetic cards from your deck, shape the battlefield, and lead the next generation of mutants.",
    style: "Magnetic powers · Leadership",
    complexity: 2,
  },
  {
    id: "maria_hill",
    code: "50001a",
    alter: "50001b",
    name: "Maria Hill",
    identity: "Maria Hill",
    aspect: "leadership" as Aspect,
    color: "#245d77",
    tag: "Reassignment",
    description:
      "Command S.H.I.E.L.D. supports, move their counters, and coordinate your team.",
    style: "S.H.I.E.L.D. supports · Leadership",
    complexity: 3,
  },
  {
    id: "nick_fury",
    code: "50034a",
    alter: "50034b",
    name: "Nick Fury",
    identity: "Nick Fury",
    aspect: "justice" as Aspect,
    color: "#426a79",
    tag: "One eye on the mission.",
    description:
      "Gather intelligence in Stealth, then spend suit threat on an Assault.",
    style: "Suit forms · Justice",
    complexity: 3,
  },
  {
    id: "daredevil",
    code: "60001a",
    alter: "60001b",
    name: "Daredevil",
    identity: "Matt Murdock",
    aspect: "justice" as Aspect,
    color: "#981d1f",
    tag: "The Man Without Fear.",
    description:
      "Play Sense upgrades from your Sense deck onto enemies and schemes, then spend them for bursts of damage and thwart.",
    style: "Sense deck · Justice",
    complexity: 3,
  },
  {
    id: "echo",
    code: "60037a",
    alter: "60037b",
    name: "Echo",
    identity: "Maya Lopez",
    aspect: "protection" as Aspect,
    color: "#2f6f8f",
    tag: "Watch and learn.",
    description:
      "Tuck the events your team plays under Echo, then replay them with Photographic Reflexes.",
    style: "Tucked events · Protection",
    complexity: 3,
  },
  {
    id: "tigra",
    code: "56001a",
    alter: "56001b",
    name: "Tigra",
    identity: "Greer Nelson",
    aspect: "aggression" as Aspect,
    color: "#c2661f",
    tag: "On the hunt.",
    description:
      "Hunt minions with Hunted, then turn every minion engaged with you into cards, resources and claws.",
    style: "Minion hunting · Aggression",
    complexity: 2,
  },
  {
    id: "hulkling",
    code: "56029a",
    alter: "56029b",
    name: "Hulkling",
    identity: "Teddy Altman",
    aspect: "protection" as Aspect,
    color: "#5eae46",
    tag: "Choose your shape.",
    description:
      "Wear one Shapeshift upgrade at a time, change it to ready yourself, and turn every event into its response.",
    style: "Shapeshifting · Protection",
    complexity: 2,
  },
  {
    id: "silk",
    code: "52001a",
    alter: "52001b",
    name: "Silk",
    identity: "Cindy Moon",
    aspect: "protection" as Aspect,
    color: "#b72126",
    tag: "Sense it, tuck it, use it.",
    description:
      "Tuck the encounter cards you defeat and resolve under Silk, then spend them against enemies and schemes from the same encounter set.",
    style: "Tucked encounter cards · Protection",
    complexity: 3,
  },
  {
    id: "black_panther_shuri",
    code: "51001a",
    alter: "51001b",
    name: "Black Panther",
    identity: "Shuri",
    aspect: "justice" as Aspect,
    color: "#7a4fd1",
    tag: "The heart of the panther.",
    description:
      "Resolve the Special abilities of your Black Panther upgrades after each basic power, then discard them for a stronger effect when it counts.",
    style: "Specials · Justice",
    complexity: 3,
  },
  {
    id: "falcon",
    code: "53001a",
    alter: "53001b",
    name: "Falcon",
    identity: "Sam Wilson",
    aspect: "leadership" as Aspect,
    color: "#c8372d",
    tag: "Eyes on the sky.",
    description:
      "Play with the top encounter card faceup, discard it after every Aerial card you play and turn its boost icons into damage, threat removal and ready allies.",
    style: "Encounter deck control · Leadership",
    complexity: 3,
  },
  {
    id: "winter_soldier",
    code: "54001a",
    alter: "54001b",
    name: "Winter Soldier",
    identity: "Bucky Barnes",
    aspect: "aggression" as Aspect,
    color: "#4d6a86",
    tag: "Strike from the shadows.",
    description:
      "Fuel Attack events with Cybernetic Arm, defeat enemies to remove threat and ready again, and arm S.H.I.E.L.D. characters with Bambino and Sidearms.",
    style: "Attack events · Aggression",
    complexity: 2,
  },
  {
    id: "wonder_man",
    code: "58001a",
    alter: "58001b",
    name: "Wonder Man",
    identity: "Simon Williams",
    aspect: "justice" as Aspect,
    color: "#c8323c",
    tag: "Power up, then let it all out.",
    description:
      "Tuck energy events under Ionic Physiology for ATK and healing, overpay for bigger blasts, and spend his health through Energy Siphon.",
    style: "Overpaid energy events · Justice",
    complexity: 3,
  },
  {
    id: "hercules",
    code: "59001a",
    alter: "59001b",
    name: "Hercules",
    identity: "Hercules",
    aspect: "leadership" as Aspect,
    color: "#c9962e",
    tag: "Complete the labors, claim the gifts.",
    description:
      "Reveal labors in alter-ego form, complete them with his own attacks and thwarts, and earn gifts that power up his Olympus cards.",
    style: "Labors and gifts · Leadership",
    complexity: 3,
  },
  {
    id: "iron_fist",
    code: "64001a",
    alter: "64001b",
    name: "Iron Fist",
    identity: "Danny Rand",
    aspect: "protection" as Aspect,
    color: "#425728",
    tag: "Channel your chi.",
    description:
      "Build chi with every card you play. Spend it on Techniques, keep four for next round or switch to Danny Rand to preserve your training.",
    style: "Chi and Techniques · Protection",
    complexity: 2,
  },
  {
    id: "luke_cage",
    code: "62001a",
    alter: "62001b",
    name: "Luke Cage",
    identity: "Luke Cage",
    aspect: "leadership" as Aspect,
    color: "#d4a017",
    tag: "Unbreakable.",
    description:
      'Stack any number of tough status cards, power Harlem\'s Hero, "Stand with Me!" and "Sweet Christmas!" with them, and lead Heroes for Hire allies.',
    style: "Tough status cards · Leadership",
    complexity: 2,
  },
  {
    id: "jessica_jones",
    code: "61001a",
    alter: "61001b",
    name: "Jessica Jones",
    identity: "Jessica Jones",
    aspect: "justice" as Aspect,
    color: "#6d3a8c",
    tag: "On the case.",
    description:
      'Gather evidence on Alias Investigations with every basic power, spend it on "Big Mistake" and 4K Digital Camcorder, and defeat the villain outright once you have enough.',
    style: "Evidence counters · Justice",
    complexity: 3,
  },
  {
    id: "elektra",
    code: "63001a",
    alter: "63001b",
    name: "Elektra",
    identity: "Elektra Natchios",
    aspect: "aggression" as Aspect,
    color: "#a91e39",
    tag: "Killer Instinct.",
    description:
      "Seed the encounter deck with Ninja cards and turn boost cards into more powerful attacks, thwarts and defenses.",
    style: "Ninja deck · Aggression",
    complexity: 3,
  },
];
export const VILLAINS = [
  {
    id: "rhino",
    name: "Rhino",
    codes: ["01094", "01095", "01096"],
    schemes: ["01097b"],
    module: "bomb_scare",
    difficulty: 1,
    title: "The Break-In!",
    location: "New York City",
    description:
      "A rampage. A stolen weapon. One very bad day for anyone in his way.",
    color: "#bc9b7c",
  },
  {
    id: "klaw",
    name: "Klaw",
    codes: ["01113", "01114", "01115"],
    schemes: ["01116b", "01117b"],
    module: "masters_of_evil",
    difficulty: 2,
    title: "Underground Distribution",
    location: "Covert weapons facility",
    description:
      "Uncover a shadowy arms operation before Klaw unleashes his sonic arsenal.",
    color: "#b1699c",
  },
  {
    id: "ultron",
    name: "Ultron",
    codes: ["01134", "01135", "01136"],
    schemes: ["01137b", "01138b", "01139b"],
    module: "under_attack",
    difficulty: 3,
    title: "The Crimson Cowl",
    location: "NORAD command center",
    description:
      "An army that never stops growing. A plan to end humanity. No second chances.",
    color: "#89a1aa",
  },
  {
    id: "mutagen_formula",
    name: "Mutagen Formula",
    codes: ["02014", "02015", "02016"],
    schemes: ["02017b", "02018b"],
    module: "goblin_gimmicks",
    difficulty: 3,
    title: "Mutagen Formula",
    location: "New York City",
    color: "#93bb74",
    description:
      "Face Green Goblin and his growing mutagen army. Goblin minions reinforce each other and the main scheme.",
  },
  {
    id: "risky_business",
    name: "Risky Business",
    codes: ["02001a", "02002a", "02003a"],
    schemes: ["02004b", "02005b"],
    module: "goblin_gimmicks",
    difficulty: 2,
    title: "Hostile Takeover",
    location: "Oscorp",
    color: "#93bb74",
    description:
      "Expose Norman Osborn's criminal enterprise and face Green Goblin as his influence and madness change the battlefield.",
  },
  {
    id: "sabretooth",
    name: "Sabretooth",
    codes: ["32060", "32061", "32062"],
    schemes: ["32063b", "32064b"],
    module: "brotherhood",
    moduleCount: 2,
    defaultModules: ["brotherhood", "mystique"],
    difficulty: 3,
    title: "Stalked by Sabretooth",
    location: "Washington, D.C.",
    color: "#d6a44d",
    description:
      "Find Senator Robert Kelly, then defend him while Sabretooth relentlessly heals and attacks.",
  },
  {
    id: "project_wideawake",
    name: "Project Wideawake",
    codes: ["32084", "32085", "32086"],
    schemes: ["32087b"],
    module: "sentinels",
    fixedSets: ["zero_tolerance"],
    difficulty: 3,
    title: "Night of the Sentinels",
    location: "New York City",
    color: "#8c709b",
    description:
      "Rescue captive mutants while the Sentinels seize allies and player cards under Operation Zero Tolerance.",
  },
  {
    id: "master_mold",
    name: "Master Mold",
    codes: ["32109", "32110", "32111"],
    schemes: ["32112b", "32113b"],
    module: "zero_tolerance",
    fixedSets: ["sentinels"],
    difficulty: 3,
    title: "The Sentinel Factory",
    location: "Sentinel manufacturing facility",
    color: "#9b6ba4",
    description:
      "Join forces with Magneto to stop Master Mold and its growing army of Sentinel minions.",
  },
  {
    id: "mansion_attack",
    name: "Mansion Attack",
    codes: ["32121a", "32122a", "32123a", "32124a"],
    schemes: ["32125b", "32126b", "32127b", "32128b", "32129b"],
    module: "mystique",
    fixedSets: ["brotherhood"],
    difficulty: 3,
    title: "Attack on Xavier's",
    location: "Xavier's School for Gifted Youngsters",
    color: "#bd7656",
    description:
      "Defend the school against a hidden deck of Brotherhood villains as the battle moves through the mansion.",
  },
  {
    id: "magneto",
    name: "Magneto",
    codes: ["32138", "32139", "32140"],
    schemes: ["32141b", "32142b", "32143b"],
    module: "acolytes",
    difficulty: 4,
    title: "Asteroid M",
    location: "Earth orbit",
    color: "#a35b91",
    description:
      "Board Asteroid M, sabotage Master Mold and survive Magneto's magnetic assault.",
  },
  {
    id: "crossbones",
    name: "Crossbones",
    codes: ["04058", "04059", "04060"],
    schemes: ["04061b", "04062b", "04063b"],
    module: "hydra_assault",
    moduleCount: 3,
    defaultModules: ["hydra_assault", "weap_master", "legions_of_hydra"],
    reservedSets: ["exper_weapon"],
    difficulty: 2,
    title: "Attack on Mount Athena",
    location: "Project P.E.G.A.S.U.S.",
    description:
      "Stop Hydra's assault before Crossbones escapes with the Reality Stone. Experimental weapons arm his forces as the battle advances.",
    color: "#b9a28a",
  },
  {
    id: "absorbing_man",
    name: "Absorbing Man",
    codes: ["04076", "04077", "04078"],
    schemes: ["04079b"],
    module: "hydra_patrol",
    difficulty: 2,
    title: "None Shall Pass",
    location: "The wilderness",
    description:
      "Race past Crusher Creel as he absorbs his surroundings. Every delay makes the environment more dangerous.",
    color: "#95b2a1",
  },
  {
    id: "taskmaster",
    name: "Taskmaster",
    codes: ["04093", "04094", "04095"],
    schemes: ["04096b"],
    module: "weap_master",
    fixedSets: ["hydra_patrol"],
    difficulty: 3,
    title: "Hunting Down Heroes",
    location: "Hydra-controlled New York",
    description:
      "Rescue captured heroes while Taskmaster mirrors your attacks and hunts each change of form.",
    color: "#bca88e",
  },
  {
    id: "zola",
    name: "Zola",
    codes: ["04109", "04110", "04111"],
    schemes: ["04112b", "04113b"],
    module: "under_attack",
    difficulty: 4,
    title: "The Island of Dr. Zola",
    location: "Hydra Island",
    description:
      "Free your imprisoned allies and stop Zola's army of genetically enhanced minions before his tests are complete.",
    color: "#9ca36b",
  },
  {
    id: "red_skull",
    name: "Red Skull",
    codes: ["04125", "04126", "04127"],
    schemes: ["04128b", "04129b"],
    module: "hydra_assault",
    moduleCount: 2,
    defaultModules: ["hydra_assault", "hydra_patrol"],
    difficulty: 4,
    title: "The Rise of Red Skull",
    location: "The Red House",
    description:
      "Break Hydra's grip on the world. Confront a separate deck of side schemes and awaken the Sleeper before Red Skull bends reality to his will.",
    color: "#be6865",
  },
  {
    id: "brotherhood_of_badoon",
    name: "Drang",
    codes: ["16058", "16059", "16060"],
    schemes: ["16061b", "16062b"],
    module: "band_of_badoon",
    fixedSets: ["ship_command"],
    difficulty: 3,
    title: "Brotherhood of Badoon",
    location: "Low orbit",
    description:
      "Fly the Milano against Drang's armada. Every Badoon scheme charges the ship's barrage until it fires on the heroes below.",
    color: "#7f9c6c",
  },
  {
    id: "infiltrate_the_museum",
    name: "Collector",
    codes: ["16070", "16071", "16072"],
    schemes: ["16073b"],
    module: "menagerie_medley",
    fixedSets: ["galactic_artifacts"],
    difficulty: 3,
    title: "Infiltrate the Museum",
    location: "Knowhere",
    description:
      "Slip through the Collector's museum before he adds you to The Collection. Every card discarded from play becomes one of his exhibits.",
    color: "#a88c5b",
  },
  {
    id: "escape_the_museum",
    name: "Escape the Museum",
    codes: ["16080a", "16081a"],
    schemes: ["16082b"],
    module: "menagerie_medley",
    fixedSets: ["galactic_artifacts", "ship_command"],
    difficulty: 3,
    title: "Escape the Museum",
    location: "Knowhere",
    description:
      "Find the Milano and break out of the Collector's museum. Remove every threat from each stage to advance; the Collector cannot be defeated, only slowed down.",
    color: "#5f87a3",
  },
  {
    id: "nebula",
    name: "Nebula",
    codes: ["16088", "16089", "16090"],
    schemes: ["16091b"],
    module: "space_pirates",
    fixedSets: ["power_stone", "ship_command"],
    difficulty: 3,
    title: "Nebula",
    location: "Deep space",
    description:
      "Chase Nebula and the Power Stone across space. Her Techniques strike whenever she activates, and every evasion counter on her ship speeds up her escape.",
    color: "#4b6fb8",
  },
  {
    id: "ronan",
    name: "Ronan the Accuser",
    codes: ["16103", "16104", "16105"],
    schemes: ["16106b"],
    module: "kree_militant",
    fixedSets: ["power_stone", "ship_command"],
    difficulty: 4,
    title: "Ronan the Accuser",
    location: "Kree Command Ship",
    description:
      "Keep the Power Stone out of Ronan's hands. He hits harder against whoever holds it, and once he claims it the final scheme cannot be slowed.",
    color: "#2f6d63",
  },
  {
    id: "ebony_maw",
    name: "Ebony Maw",
    codes: ["21071", "21072", "21073"],
    schemes: ["21074b"],
    module: "armies_of_titan",
    moduleCount: 2,
    defaultModules: ["armies_of_titan", "black_order"],
    difficulty: 3,
    title: "Attack on Knowhere",
    location: "Knowhere",
    description:
      "Ebony Maw turns stolen sorcery against you. Every Spell in your play area is a ticking clock that runs down each time he activates against you.",
    color: "#5b4a8b",
  },
  {
    id: "tower_defense",
    name: "Tower Defense",
    codes: ["21092", "21093", "21094"],
    schemes: ["21098b", "21099b"],
    module: "armies_of_titan",
    difficulty: 4,
    title: "Under Siege",
    location: "Avengers Tower",
    description:
      "Proxima Midnight and Corvus Glaive strike together, each with a scheme of their own. Only one of them activates each round, but both can be attacked, and they fall only together. Lose Avengers Tower and you lose the game.",
    color: "#8a4b3c",
  },
  {
    id: "thanos",
    name: "Thanos",
    codes: ["21111", "21112", "21113"],
    schemes: ["21114b", "21115b"],
    module: "black_order",
    moduleCount: 2,
    defaultModules: ["black_order", "children_of_thanos"],
    fixedSets: ["infinity_gauntlet"],
    difficulty: 4,
    title: "The Infinity Stones",
    location: "Sanctuary",
    description:
      "Thanos wields the Infinity Gauntlet. Every time he activates against you, each Infinity Stone in play unleashes its power, and while Sanctuary stands no player card can hurt him.",
    color: "#6d4c8f",
  },
  {
    id: "hela",
    name: "Hela",
    codes: ["21136a", "21137a"],
    schemes: ["21138b"],
    module: "legions_of_hel",
    moduleCount: 2,
    defaultModules: ["legions_of_hel", "frost_giants"],
    difficulty: 4,
    title: "Odin's Torment",
    location: "Hel",
    description:
      "Hela holds Odin captive in Hel. Fight through Gnipahellir, Gjallerbru and the Hall of Nastrond to free the All-Father: until he is free, the goddess of death only falls wounded and rises again.",
    color: "#2f6b5a",
  },
  {
    id: "loki",
    name: "Loki",
    codes: ["21160", "21161", "21162", "21163", "21164"],
    schemes: ["21165b"],
    module: "enchantress",
    moduleCount: 2,
    defaultModules: ["enchantress", "frost_giants"],
    fixedSets: ["infinity_gauntlet"],
    difficulty: 4,
    title: "All Hail King Loki",
    location: "Asgard",
    description:
      "Loki sits on the throne of Asgard with the Infinity Gauntlet. Five different Lokis trade places at random; defeat enough of them before his reign is complete.",
    color: "#3f6f3a",
  },
  {
    id: "the_wrecking_crew",
    name: "The Wrecking Crew",
    codes: ["07002", "07003"],
    schemes: ["07001b"],
    module: "",
    moduleCount: 0,
    difficulty: 3,
    title: "Breakout",
    location: "Ryker's Island",
    description:
      "Wrecker, Thunderball, Piledriver and Bulldozer break out of Ryker's Island together. Only the villain with the active counter activates and deals the encounter cards, from his own deck; defeat all four before the breakout is complete.",
    color: "#6b5a3a",
  },
  {
    id: "kang",
    name: "Kang",
    codes: ["11001", "11034"],
    schemes: ["11007b"],
    module: "temporal",
    difficulty: 4,
    title: "The Once and Future Kang",
    location: "Across time",
    description:
      "Kang the Conqueror arrives to claim the present. Defeat him and he scatters the heroes through time: each hero faces a different Kang alone in their own game area, then all return for Kang's Wrath.",
    color: "#4b3f86",
  },
  {
    id: "the_hood",
    name: "The Hood",
    codes: ["24001", "24002", "24003"],
    schemes: ["24004b", "24005b", "24006b"],
    module: "streets_of_mayhem",
    moduleCount: 7,
    // The rules insert's sets ranked 1-7 by difficulty, for a lower-difficulty
    // game (ranks 2-8 for moderate and 3-9 for higher difficulty).
    defaultModules: [
      "streets_of_mayhem",
      "brothers_grimm",
      "ransacked_armory",
      "state_of_emergency",
      "beasty_boys",
      "mister_hyde",
      "sinister_syndicate",
    ],
    difficulty: 3,
    title: "Making Connections",
    location: "New York City",
    description:
      "The Hood unites the city's criminals under his banner. Seven modular sets wait set aside and join the encounter deck one by one as his empire grows, and his Foul Play keeps dealing the heroes the cards he discards.",
    color: "#5b2a3a",
  },
  {
    id: "sandman",
    name: "Sandman",
    codes: ["27061", "27062", "27063"],
    schemes: ["27064b"],
    module: "down_to_earth",
    fixedSets: ["city_in_chaos"],
    difficulty: 2,
    title: "Hapless Pedestrians",
    location: "New York City",
    description:
      "Sandman turns the streets into a storm of sand. Every surge of sand buries more of the encounter deck, and each acceleration token it causes falls on the first player.",
    color: "#b08a4e",
  },
  {
    id: "venom",
    name: "Venom",
    codes: ["27073", "27074", "27075"],
    schemes: ["27076b"],
    module: "down_to_earth",
    fixedSets: ["symbiotic_strength"],
    difficulty: 3,
    title: "“Leave Us Alone!”",
    location: "New York City",
    description:
      "Every blow that lands on Venom leaves facedown boost cards on your identity, and all of them strike back the next time he activates against you. Ring the Bell Tower to make the symbiote vulnerable.",
    color: "#3b3f5c",
  },
  {
    id: "mysterio",
    name: "Mysterio",
    codes: ["27084", "27085", "27086"],
    schemes: ["27087b", "27088b"],
    module: "whispers_of_paranoia",
    fixedSets: ["personal_nightmare"],
    difficulty: 3,
    title: "Maze of Mirrors",
    location: "New York City",
    description:
      "Mysterio's illusions seep into your own deck. Encounter cards shuffled among your cards are dealt to you when you draw them, and his Illusion boosts return to haunt you.",
    color: "#4a6b5d",
  },
  {
    id: "sinister_six",
    name: "The Sinister Six",
    codes: ["27094", "27094"],
    schemes: ["27100b", "27101b"],
    module: "",
    moduleCount: 0,
    fixedSets: ["guerrilla_tactics"],
    difficulty: 4,
    title: "Sinister Synchronization",
    location: "New York City",
    description:
      "Six villains take turns with the active counter, and every defeated one waits to ambush you again. You can only win by escaping: clear the Light at the End, then outrun the Chase.",
    color: "#2f4b3c",
  },
  {
    id: "venom_goblin",
    name: "Venom Goblin",
    codes: ["27113", "27114", "27115"],
    schemes: ["27118a"],
    module: "goblin_gear",
    fixedSets: ["symbiotic_strength"],
    difficulty: 4,
    title: "Skies Over New York",
    location: "Manhattan",
    description:
      "Venom Goblin's glider hunts over three Manhattan main schemes at once, and each one gathers threat on its own. Let two districts fall to the symbiote and the city is lost.",
    color: "#3d2a52",
  },
  {
    id: "magog",
    name: "MaGog",
    codes: ["39001a", "39001b"],
    schemes: ["39002b"],
    // The rulebook adds one random MojoMania genre set.
    module: "crime",
    difficulty: 3,
    title: "Melee in the Mojo-seum",
    location: "Mojoworld",
    description:
      "MaGog never stays down: every knockout resets him and wows the crowd. Win the ratings war as The Challengers before The Champion's fans cheer him to victory again.",
    color: "#7a3b1f",
  },
  {
    id: "spiral",
    name: "Spiral",
    // Each stage starts on her Escaped side.
    codes: ["39012a", "39013a", "39014a"],
    schemes: ["39015b"],
    // The rulebook uses three MojoMania modular sets.
    module: "crime",
    moduleCount: 3,
    defaultModules: ["crime", "fantasy", "horror"],
    difficulty: 4,
    title: "Across the Mojoverse",
    location: "The Mojoverse",
    description:
      "Spiral teleports from Show to Show. Search the show deck to corner her, then strike before her teleport counters carry her away again.",
    color: "#5e2a6b",
  },
  {
    id: "mojo",
    name: "Mojo",
    codes: ["39022", "39023", "39024"],
    schemes: ["39025b"],
    // The rulebook sets aside one MojoMania modular set plus one per player.
    module: "crime",
    moduleCount: 1,
    moduleCountPerHero: 1,
    defaultModules: [
      "crime",
      "fantasy",
      "horror",
      "sci-fi",
      "sitcom",
      "western",
    ],
    difficulty: 4,
    title: "MojoMania",
    location: "Mojoworld",
    description:
      "Mojo piles threat onto your heroes and allies and keeps the Wheel of Genres spinning. Every flip or fallen ally hands that threat to his main scheme, and when the wheel runs out of genres, the show is over.",
    color: "#8a2f6b",
  },
  {
    id: "morlock_siege",
    name: "Marauders",
    // A shuffled villain deck of seven Marauders: side A in Standard, side B
    // in Expert. Rout three of them to win.
    codes: [
      "40070a",
      "40071a",
      "40072a",
      "40073a",
      "40074a",
      "40075a",
      "40076a",
    ],
    schemes: ["40077b", "40078b"],
    module: "military_grade",
    moduleCount: 2,
    defaultModules: ["military_grade", "mutant_slayers"],
    difficulty: 3,
    title: "Morlock Siege",
    location: "The Morlock Tunnels",
    description:
      "Mister Sinister's Marauders storm the tunnels beneath New York. Hold the line with the Morlocks and rout three of the killers before the massacre is complete.",
    color: "#4f5d3a",
  },
  {
    id: "on_the_run",
    name: "On the Run",
    // One random Marauder, side A in Standard and B in Expert, holds Hope
    // with Hope's Captor; Mutant Slayers is required.
    codes: [
      "40070a",
      "40071a",
      "40072a",
      "40073a",
      "40074a",
      "40075a",
      "40076a",
    ],
    schemes: ["40103b", "40104b"],
    module: "military_grade",
    moduleCount: 2,
    defaultModules: ["military_grade", "nasty_boys"],
    fixedSets: ["mutant_slayers"],
    difficulty: 3,
    title: "Gotta Get Away",
    location: "Muir Island",
    description:
      "A Marauder has taken Hope and her captor will not stay down. Beat the villain twice, through a wall of Marauder minions, before they get away.",
    color: "#3d5566",
  },
  {
    id: "juggernaut",
    name: "Juggernaut",
    // Juggernaut (I) and (II) in Standard, (II) and (III) in Expert; Hope
    // Summers fights beside the first player.
    codes: ["40118", "40119", "40120"],
    schemes: ["40121b"],
    module: "black_tom_cassidy",
    fixedSets: ["hope_summers"],
    difficulty: 3,
    title: "The Unstoppable Juggernaut",
    location: "In Juggernaut's path",
    description:
      "Nothing stops the Juggernaut. Every charge builds his momentum, his scheme only sends him crashing through every hero in turn, and Hope Summers must stay in the fight.",
    color: "#7a3b2a",
  },
  {
    id: "mister_sinister",
    name: "Mister Sinister",
    // Mister Sinister (I) and (II) in Standard, (II) and (III) in Expert; the
    // main scheme passes through two of three random stage 2 schemes, each
    // bringing in a set-aside superpower set.
    codes: ["40136", "40137", "40138"],
    schemes: ["40139b", "40140b", "40141b", "40142b", "40143b"],
    module: "nasty_boys",
    fixedSets: ["flight", "super_strength", "telepathy", "hope_summers"],
    difficulty: 4,
    title: "Sinister Intent",
    location: "Under Sinister's eye",
    description:
      "Mister Sinister gains a new superpower with each stage of his plan, every status card you land feeds his scheme, and at the end he goes after Hope Summers herself.",
    color: "#4b2d5c",
  },
  {
    id: "stryfe",
    name: "Stryfe",
    // Stryfe (I) and (II) in Standard, (II) and (III) in Expert; Stryfe's
    // Grasp holds Hope Summers until it becomes the Living Bomb.
    codes: ["40163", "40164", "40165"],
    schemes: ["40166b", "40167b"],
    module: "extreme_measures",
    moduleCount: 2,
    defaultModules: ["extreme_measures", "mutant_insurrection"],
    fixedSets: ["hope_summers"],
    difficulty: 4,
    title: "Uncontrollable Power",
    location: "In Stryfe's grasp",
    description:
      "Stryfe reads your hand: his attacks and his scheme grow with the most common card type you hold, and Hope Summers is trapped in his grasp until it turns into a Living Bomb.",
    color: "#5a3a2e",
  },
  {
    id: "unus",
    name: "Unus",
    // Unus (I) and (II) in Standard, (II) and (III) in Expert; Gene Pool
    // starts in play with the required Infinites set.
    codes: ["45059", "45060", "45061"],
    schemes: ["45062b"],
    module: "dystopian_nightmare",
    moduleCount: 1,
    defaultModules: ["dystopian_nightmare"],
    fixedSets: ["infinites"],
    difficulty: 3,
    title: "Hunting Gene Traitors",
    location: "The ruins of the X-Mansion",
    description:
      "Unus and his Infinites grow stronger with the threat on Gene Pool, and every ally you lose feeds it.",
    color: "#3f6b3a",
  },
  {
    id: "four_horsemen",
    name: "Four Horsemen",
    // War, Famine, Pestilence and Death in a random row: side A in
    // Standard, side B in Expert.
    codes: ["45081a", "45081b"],
    schemes: ["45085b"],
    module: "dystopian_nightmare",
    moduleCount: 2,
    defaultModules: ["dystopian_nightmare", "hounds"],
    difficulty: 4,
    title: "The Horsemen of Apocalypse",
    location: "Magneto's secret headquarters",
    description:
      "War, Famine, Pestilence and Death ride together. Only the Horseman with the active counter activates, and none of them falls while another still has hit points.",
    color: "#6b3a3a",
  },
  {
    id: "apocalypse",
    name: "Apocalypse",
    // Apocalypse (II) in Standard, (III) in Expert; each completed main
    // scheme reveals the next one, up to (IV).
    codes: ["45101b", "45102a", "45102b"],
    schemes: ["45103b"],
    module: "dark_riders",
    moduleCount: 2,
    defaultModules: ["dark_riders", "infinites"],
    fixedSets: ["prelates"],
    difficulty: 5,
    title: "The Age of Apocalypse",
    location: "Apocalypse's citadel",
    description:
      "Apocalypse heals instead of falling and grows stronger each time his scheme is completed, until you fight through his citadel and prove him No Longer Worthy.",
    color: "#4a3a6b",
  },
  {
    id: "dark_beast",
    name: "Dark Beast",
    // Dark Beast (I) and (II) in Standard, (II) and (III) in Expert. The
    // Savage Land, Genosha and Blue Moon sets are set aside; each stage
    // brings one of them in.
    codes: ["45118", "45119", "45120"],
    schemes: ["45121b"],
    module: "dystopian_nightmare",
    moduleCount: 1,
    defaultModules: ["dystopian_nightmare"],
    fixedSets: ["savage_land", "genosha", "blue_moon"],
    difficulty: 4,
    title: "Dark Beast's Bogus Journey",
    location: "Adrift through time",
    description:
      "Dark Beast drags the heroes through time: each of his stages reveals the Savage Land, Genosha or the Blue Area of the Moon, whose Special ability his attacks keep unleashing.",
    color: "#2f5d50",
  },
  {
    id: "en_sabah_nur",
    name: "En Sabah Nur",
    // Apocalypse (I) and (II) in Standard, (II) and (III) in Expert, each
    // entering in his Biomorph form (a); b is Cyberpath and c is Giant.
    codes: ["45184a", "45185a", "45186a"],
    schemes: ["45147b", "45148b"],
    module: "celestial_tech",
    moduleCount: 2,
    defaultModules: ["celestial_tech", "clan_akkaba"],
    difficulty: 5,
    title: "En Sabah Nur's Pyramid",
    location: "Akkaba, ancient Egypt",
    description:
      "The first mutant rises: Apocalypse shifts between his Biomorph, Cyberpath and Giant forms while power counters on his pyramid dig out his Superpowers.",
    color: "#a8792a",
  },
  {
    id: "black_widow_villain",
    name: "Black Widow",
    // Black Widow (I) and (II) in Standard, (II) and (III) in Expert.
    codes: ["50064", "50065", "50066"],
    schemes: ["50067b"],
    module: "a.i.m._abduction",
    moduleCount: 2,
    defaultModules: ["a.i.m._abduction", "a.i.m._science"],
    difficulty: 3,
    title: "The Widow's Web",
    location: "A disused subway tunnel",
    description:
      "Yelena Belova is always one step ahead: every attack on her draws a Preparation from the encounter deck, while A.I.M. abducts your allies.",
    color: "#7a2230",
  },
  {
    id: "batroc",
    name: "Batroc",
    // Batroc (A) in Standard, (B) in Expert: the two sides of one card.
    codes: ["50086a", "50086b"],
    schemes: ["50087b"],
    module: "a.i.m._science",
    moduleCount: 2,
    defaultModules: ["a.i.m._science", "batrocs_brigade"],
    difficulty: 3,
    title: "Infiltrate A.I.M. Island Embassy",
    location: "The A.I.M. Island embassy, Washington, D.C.",
    description:
      "Batroc cannot be beaten, only slowed down: break into the A.I.M. embassy, free the captives and escape with them before the Alert Level peaks.",
    color: "#2f5d8a",
  },
  {
    id: "modok",
    name: "M.O.D.O.K.",
    // M.O.D.O.K. (A) in Standard, (B) in Expert: the two sides of one card.
    codes: ["50103a", "50103b"],
    schemes: ["50104b"],
    module: "scientist_supreme",
    moduleCount: 1,
    defaultModules: ["scientist_supreme"],
    difficulty: 4,
    title: "Upgrading Adaptoids",
    location: "A.I.M. Island",
    description:
      "Free the four Inhumans from M.O.D.O.K.'s Holding Cells before his Adaptoids copy every one of their powers, then bring him down for good.",
    color: "#6b5a1e",
  },
  {
    id: "thunderbolts",
    name: "Thunderbolts",
    // Citizen V (A) in Standard, (B) in Expert: the two sides of one card.
    codes: ["50129a", "50129b"],
    schemes: ["50130b"],
    // One modular set plus one per player, each with an Elite Thunderbolt
    // minion: only the six Thunderbolt sets qualify.
    module: "gravitational_pull",
    moduleCount: 1,
    moduleCountPerHero: 1,
    defaultModules: [
      "gravitational_pull",
      "hard_sound",
      "pale_little_spider",
      "power_of_the_atom",
      "supersonic",
      "the_leaper",
    ],
    onlySets: [
      "gravitational_pull",
      "hard_sound",
      "pale_little_spider",
      "power_of_the_atom",
      "supersonic",
      "the_leaper",
    ],
    difficulty: 4,
    title: "Apprehending Rogue Agents",
    location: "Washington, D.C.",
    description:
      "Citizen V's Thunderbolts have come to arrest you. Defeat one Thunderbolt per hero to break their ranks before Citizen V can fall.",
    color: "#2b4a7a",
  },
  {
    id: "baron_zemo",
    name: "Baron Zemo",
    // Baron Zemo (A1) in Standard, (B1) in Expert, each unmasked on his
    // back when the players reach Fighting Zemo.
    codes: ["50165a", "50166a"],
    schemes: ["50167b"],
    module: "scientist_supreme",
    moduleCount: 2,
    defaultModules: ["scientist_supreme", "s.h.i.e.l.d."],
    // The S.H.I.E.L.D. Executive Board starts in play; the evidence is
    // prepared at setup.
    fixedSets: ["s.h.i.e.l.d._executive_board"],
    difficulty: 5,
    title: "Zemo's Manipulations",
    location: "S.H.I.E.L.D. headquarters",
    description:
      "Gather the evidence that unmasks the mole on the S.H.I.E.L.D. Executive Board before Baron Zemo turns it against you, then make your accusation and bring Zemo down unmasked.",
    color: "#5b2a6e",
  },
  {
    id: "enchantress_villain",
    name: "Enchantress",
    // Enchantress (I) and (II) in Standard, (II) and (III) in Expert.
    codes: ["55001", "55002", "55003"],
    schemes: ["55004b", "55005b"],
    module: "trickster_magic",
    moduleCount: 1,
    defaultModules: ["trickster_magic"],
    difficulty: 3,
    title: "Prime Real Estate",
    location: "South America",
    description:
      "Enchantress casts a hypnotic gaze on every hero. Break free before her charm puts you in a trance, and stop her from crowning herself queen.",
    color: "#2f7d4f",
  },
  {
    id: "god_of_lies",
    name: "God of Lies",
    // Single Group Mode. Loki, God of Lies stays outside the game area;
    // setup puts a random Avatar of Loki into play as the villain.
    codes: ["55027a", "55027a"],
    schemes: ["55033b"],
    module: "trickster_magic",
    moduleCount: 1,
    defaultModules: ["trickster_magic"],
    difficulty: 4,
    title: "Mischief and Mayhem",
    location: "Europe",
    description:
      "Loki hides behind his illusions. Shatter each Avatar of Loki to wound the God of Lies, and coordinate your synergy before his worlds collide.",
    color: "#4f6d1f",
  },
  {
    id: "fne_the_getaway",
    name: "The Getaway",
    // Fear No Evil mission, played against a chosen Underling (Bullseye,
    // Electro or Hammerhead) whose stage cards replace these at setup.
    codes: ["60065", "60066", "60067"],
    schemes: ["60128b"],
    module: "fne_cops",
    moduleCount: 2,
    defaultModules: ["fne_cops", "fne_drive"],
    difficulty: 3,
    title: "The Getaway",
    location: "Hell's Kitchen",
    description:
      "An Underling races through Hell's Kitchen out front of the chase. Clear the main scheme to pull up alongside, strike while you can, and end it before the speed counters pile up.",
    color: "#8c2f23",
  },
  {
    id: "fne_art_museum_heist",
    name: "Art Museum Heist",
    // Fear No Evil mission, played against a chosen Underling.
    codes: ["60065", "60066", "60067"],
    schemes: ["60121b"],
    module: "fne_cops",
    moduleCount: 2,
    defaultModules: ["fne_cops", "fne_the_owl"],
    difficulty: 3,
    title: "Art Museum Heist",
    location: "Manhattan",
    description:
      "An Underling is looting the museum. Each Art piece on the villain speeds up the heist: take the art back with your Hero Actions and defend your hero before the thieves walk out with the collection.",
    color: "#9a7a2c",
  },
  {
    id: "fne_stop_the_presses",
    name: "Stop the Presses!",
    // Fear No Evil mission, played against a chosen Underling.
    codes: ["60065", "60066", "60067"],
    schemes: ["60151b"],
    module: "fne_tombstone",
    moduleCount: 2,
    defaultModules: ["fne_tombstone", "fne_tracksuit_mafia"],
    difficulty: 3,
    title: "Stop the Presses!",
    location: "The Daily Bugle",
    description:
      "An Underling wants the Daily Bugle's story buried. Each hero protects a Bugle reporter whose stamina fuels their help; keep every one of them in the game and defend against the attacks that wear them down.",
    color: "#3b5f8a",
  },
  {
    id: "fne_the_raft_breakout",
    name: "The Raft Breakout",
    // Fear No Evil mission, played against a chosen Underling.
    codes: ["60065", "60066", "60067"],
    schemes: ["60142b"],
    module: "fne_the_owl",
    moduleCount: 2,
    defaultModules: ["fne_the_owl", "fne_tombstone"],
    difficulty: 3,
    title: "The Raft Breakout",
    location: "The Raft",
    description:
      "An Underling holds the Master Key to every cell in the Raft. Each hero faces an escaped Prisoner from the start; defeat the escapees to pull threat back off the breakout before the prison empties.",
    color: "#4d5b6e",
  },
  {
    id: "fne_protection_racket",
    name: "Protection Racket",
    // Fear No Evil mission, played against a chosen Underling. Each player
    // protects a main scheme of their own.
    codes: ["60065", "60066", "60067"],
    schemes: ["60134b"],
    module: "fne_disasters",
    moduleCount: 2,
    defaultModules: ["fne_disasters", "fne_tracksuit_mafia"],
    difficulty: 3,
    title: "Protection Racket",
    location: "Hell's Kitchen",
    description:
      "An Underling shakes down the neighborhood's shops. Each hero protects a business of their own, a main scheme with its own trouble; if any of them falls or any hero goes down, the racket wins.",
    color: "#7a4b32",
  },
  {
    id: "fne_kingpin",
    name: "Kingpin",
    // Fear No Evil's final scenario: Kingpin (A1) in Standard, (B1) in
    // Expert, each flipping once Public Support is garnered. It uses no
    // Standard set.
    codes: ["60159a", "60160a"],
    schemes: ["60161b"],
    module: "fne_tombstone",
    moduleCount: 2,
    defaultModules: ["fne_tombstone", "fne_tracksuit_mafia"],
    difficulty: 4,
    title: "The King's Gambit",
    location: "Fisk Tower",
    description:
      "The Kingpin of crime is untouchable until the city turns against him. Bring down his minions to garner Public Support, then face Wilson Fisk himself before his gambit pays off.",
    color: "#5b4636",
  },
  {
    id: "cw_iron_man",
    name: "Iron Man",
    // Civil War in cooperative mode: Iron Man leads the Registration side
    // through stages I and II (III and IV in Expert), with one of the four
    // stage 1 and one of the four stage 2 Registration main schemes.
    codes: ["56059", "56060", "56061", "56062"],
    schemes: ["56063b", "56064b"],
    fixedSets: ["iron_man_leader"],
    module: "mighty_avengers",
    moduleCount: 3,
    defaultModules: ["mighty_avengers", "the_initiative", "maria_hill_modular"],
    difficulty: 4,
    title: "Superhero Registration Act",
    location: "Stark Tower",
    description:
      "Iron Man enforces registration with Stark tech. Every armor piece he wears powers his schemes, so spend your resources after a basic attack to strip it away before the Registration Act locks the heroes up.",
    color: "#a8342c",
  },
  {
    id: "cw_captain_marvel",
    name: "Captain Marvel",
    // Civil War in cooperative mode: Captain Marvel leads the Registration
    // side with Energy Channel; S.H.I.E.L.D. Recruits and Hunting Rebel
    // Heroes are her preconstructed main schemes.
    codes: ["56092", "56093", "56094", "56095"],
    schemes: ["56096b", "56097b"],
    fixedSets: ["captain_marvel_leader"],
    module: "cape_killer",
    moduleCount: 3,
    defaultModules: ["cape_killer", "martial_law", "heroes_for_hire"],
    difficulty: 4,
    title: "Superhero Registration Act",
    location: "Alpha Flight Station",
    description:
      "Captain Marvel hunts the unregistered heroes. Every attack against her charges Energy Channel, and at four counters she strikes back with overkill, so pick your fights while S.H.I.E.L.D. closes in on anyone without a badge.",
    color: "#2c4f8c",
  },
  {
    id: "cw_captain_america",
    name: "Captain America",
    // Civil War in cooperative mode: Captain America leads the Resistance
    // side with Cap's Shield; Gathering Support and Secret Avengers are his
    // preconstructed main schemes.
    codes: ["56137", "56138", "56139", "56140"],
    schemes: ["56141b", "56142b"],
    fixedSets: ["captain_america_leader"],
    module: "new_avengers",
    moduleCount: 3,
    defaultModules: ["new_avengers", "secret_avengers", "namor_modular"],
    difficulty: 4,
    title: "Superhero Resistance",
    location: "Fearless Determination",
    description:
      "Captain America leads the heroes who refuse to register. His shield makes him tough and hits back, so land a basic attack that damages him and take it for yourself, before the Resistance rallies its Avengers against you.",
    color: "#355c9e",
  },
  {
    id: "cw_spider_woman",
    name: "Spider-Woman",
    // Civil War in cooperative mode: Spider-Woman leads the Resistance side
    // with Finesse; Open Rebellion and Neighborhood Protectors are her
    // preconstructed main schemes.
    codes: ["56168", "56169", "56170", "56171"],
    schemes: ["56172b", "56173b"],
    fixedSets: ["spider_woman_leader"],
    module: "spider_man_modular",
    moduleCount: 3,
    defaultModules: ["spider_man_modular", "defenders", "hells_kitchen"],
    difficulty: 4,
    title: "Superhero Resistance",
    location: "Self-propelled Glide",
    description:
      "Spider-Woman fights for the Resistance with venom and finesse. Every treachery adds a skill counter to Finesse, and each one makes her next attack harder to survive, so keep the encounter deck quiet while the Defenders hold the streets.",
    color: "#a8273b",
  },
  {
    id: "cw_she_hulk",
    name: "She-Hulk",
    // Synthezoid Smackdown in cooperative mode: She-Hulk leads the
    // Registration side with Superhuman Strength; Enforce the Law and
    // Mighty Avengers are her preconstructed main schemes.
    codes: ["57001", "57002", "57003", "57004"],
    schemes: ["57005b", "57006b"],
    fixedSets: ["she_hulk_leader"],
    module: "shield_ops",
    moduleCount: 3,
    defaultModules: [
      "shield_ops",
      "thunderbolts_modular",
      "taskmaster_modular",
    ],
    difficulty: 4,
    title: "Superhero Registration Act",
    location: "Legal Practice",
    description:
      "She-Hulk argues for registration with gamma strength. Every alter-ego that changes to hero form takes a hit, Superhuman Strength gives her attacks overkill, and only an alter-ego can clear Legal Practice, so choose when to change form before the Mighty Avengers close the case.",
    color: "#3f8f4a",
  },
  {
    id: "cw_vision",
    name: "Vision",
    // Synthezoid Smackdown in cooperative mode: Vision leads the
    // Resistance side with his mass form attachment; Protect Secret
    // Identities and Expose Overreach are his preconstructed main
    // schemes.
    codes: ["57040", "57041", "57042", "57043"],
    schemes: ["57044b", "57045b"],
    fixedSets: ["vision_leader"],
    module: "young_avengers",
    moduleCount: 3,
    defaultModules: ["young_avengers", "scarlet_twins", "moon_knight_modular"],
    difficulty: 4,
    title: "Superhero Resistance",
    location: "Just Passing Through",
    description:
      "Vision shifts his density between every villain phase: Dense hits harder and turns your attacks back on you with Mass Increase, Intangible schemes harder and shrugs off a point of every hit. Strike when his form suits you, and strip his Solar Gem and Cape after a basic attack before Expose Overreach runs out the clock.",
    color: "#b8323f",
  },
];
export const MODULES = [
  { id: "a_mess_of_things", name: "A Mess of Things", difficulty: 2 },
  { id: "power_drain", name: "Power Drain", difficulty: 3 },
  { id: "running_interference", name: "Running Interference", difficulty: 3 },
  { id: "goblin_gimmicks", name: "Goblin Gimmicks", difficulty: 2 },
  { id: "bomb_scare", name: "Bomb Scare", difficulty: 1 },
  { id: "masters_of_evil", name: "Masters of Evil", difficulty: 2 },
  { id: "under_attack", name: "Under Attack", difficulty: 3 },
  { id: "legions_of_hydra", name: "Legions of Hydra", difficulty: 4 },
  { id: "the_doomsday_chair", name: "The Doomsday Chair", difficulty: 5 },
  { id: "armadillo", name: "Armadillo", difficulty: 3 },
  { id: "zzzax", name: "Zzzax", difficulty: 3 },
  { id: "inheritors", name: "The Inheritors", difficulty: 5 },
  {
    id: "ironspider_sinister",
    name: "Iron Spider's Sinister Six",
    difficulty: 5,
  },
  { id: "brotherhood", name: "Brotherhood", difficulty: 3 },
  { id: "mystique", name: "Mystique", difficulty: 3 },
  { id: "zero_tolerance", name: "Zero Tolerance", difficulty: 3 },
  { id: "sentinels", name: "Sentinels", difficulty: 3 },
  { id: "acolytes", name: "Acolytes", difficulty: 4 },
  { id: "deathstrike", name: "Lady Deathstrike", difficulty: 3 },
  { id: "shadow_king", name: "Shadow King", difficulty: 3 },
  { id: "exodus", name: "Exodus", difficulty: 3 },
  {
    id: "reavers",
    name: "Reavers",
    difficulty: 4,
    description:
      "Cybernetic mercenaries coordinate attacks and reinforce each other.",
  },
  { id: "sauron", name: "Sauron", difficulty: 3 },
  { id: "arcade", name: "Arcade", difficulty: 3 },
  { id: "crazy_gang", name: "The Crazy Gang", difficulty: 3 },
  { id: "hellfire", name: "Hellfire", difficulty: 3 },
  { id: "exper_weapon", name: "Experimental Weapons", difficulty: 2 },
  { id: "hydra_assault", name: "Hydra Assault", difficulty: 3 },
  { id: "weap_master", name: "Weapon Master", difficulty: 3 },
  { id: "hydra_patrol", name: "Hydra Patrol", difficulty: 2 },
  { id: "band_of_badoon", name: "Band of Badoon", difficulty: 3 },
  { id: "menagerie_medley", name: "Menagerie Medley", difficulty: 3 },
  { id: "space_pirates", name: "Space Pirates", difficulty: 2 },
  { id: "kree_militant", name: "Kree Militants", difficulty: 3 },
  { id: "black_order", name: "Black Order", difficulty: 3 },
  { id: "armies_of_titan", name: "Armies of Titan", difficulty: 2 },
  { id: "children_of_thanos", name: "Children of Thanos", difficulty: 3 },
  { id: "legions_of_hel", name: "Legions of Hel", difficulty: 2 },
  { id: "frost_giants", name: "Frost Giants", difficulty: 3 },
  { id: "enchantress", name: "Enchantress", difficulty: 3 },
  { id: "temporal", name: "Temporal", difficulty: 2 },
  { id: "mot", name: "Master of Time", difficulty: 3 },
  { id: "anachronauts", name: "Anachronauts", difficulty: 4 },
  // The Hood scenario pack's nine modular sets.
  { id: "beasty_boys", name: "Beasty Boys", difficulty: 3 },
  { id: "brothers_grimm", name: "Brothers Grimm", difficulty: 2 },
  { id: "crossfire_crew", name: "Crossfire's Crew", difficulty: 4 },
  { id: "mister_hyde", name: "Mister Hyde", difficulty: 3 },
  { id: "ransacked_armory", name: "Ransacked Armory", difficulty: 2 },
  { id: "sinister_syndicate", name: "Sinister Syndicate", difficulty: 4 },
  { id: "state_of_emergency", name: "State of Emergency", difficulty: 3 },
  { id: "streets_of_mayhem", name: "Streets of Mayhem", difficulty: 1 },
  { id: "wrecking_crew_modular", name: "Wrecking Crew", difficulty: 5 },
  // Sinister Motives modular sets.
  { id: "city_in_chaos", name: "City in Chaos", difficulty: 3 },
  { id: "down_to_earth", name: "Down to Earth", difficulty: 2 },
  { id: "symbiotic_strength", name: "Symbiotic Strength", difficulty: 2 },
  { id: "personal_nightmare", name: "Personal Nightmare", difficulty: 3 },
  { id: "whispers_of_paranoia", name: "Whispers of Paranoia", difficulty: 2 },
  { id: "guerrilla_tactics", name: "Guerrilla Tactics", difficulty: 2 },
  { id: "goblin_gear", name: "Goblin Gear", difficulty: 3 },
  { id: "osborn_tech", name: "Osborn Tech", difficulty: 3 },
  { id: "sinister_assault", name: "Sinister Assault", difficulty: 4 },
  { id: "kree_fanatic", name: "Kree Fanatic", difficulty: 3 },
  { id: "crime", name: "Crime", difficulty: 3 },
  { id: "fantasy", name: "Fantasy", difficulty: 3 },
  { id: "western", name: "Western", difficulty: 3 },
  { id: "horror", name: "Horror", difficulty: 3 },
  { id: "sci-fi", name: "Sci-Fi", difficulty: 3 },
  { id: "sitcom", name: "Sitcom", difficulty: 3 },
  { id: "longshot", name: "Longshot", difficulty: 1 },
  { id: "military_grade", name: "Military Grade", difficulty: 2 },
  { id: "mutant_slayers", name: "Mutant Slayers", difficulty: 3 },
  { id: "nasty_boys", name: "Nasty Boys", difficulty: 3 },
  { id: "black_tom_cassidy", name: "Black Tom Cassidy", difficulty: 2 },
  { id: "extreme_measures", name: "Extreme Measures", difficulty: 3 },
  { id: "mutant_insurrection", name: "Mutant Insurrection", difficulty: 3 },
  { id: "infinites", name: "Infinites", difficulty: 3 },
  { id: "dystopian_nightmare", name: "Dystopian Nightmare", difficulty: 2 },
  { id: "hounds", name: "Hounds", difficulty: 3 },
  { id: "dark_riders", name: "Dark Riders", difficulty: 3 },
  { id: "savage_land", name: "Savage Land", difficulty: 3 },
  { id: "genosha", name: "Genosha", difficulty: 3 },
  { id: "blue_moon", name: "Blue Moon", difficulty: 3 },
  { id: "celestial_tech", name: "Celestial Tech", difficulty: 3 },
  { id: "clan_akkaba", name: "Clan Akkaba", difficulty: 3 },
  { id: "a.i.m._abduction", name: "A.I.M. Abduction", difficulty: 3 },
  { id: "a.i.m._science", name: "A.I.M. Science", difficulty: 2 },
  { id: "batrocs_brigade", name: "Batroc's Brigade", difficulty: 3 },
  { id: "scientist_supreme", name: "Scientist Supreme", difficulty: 3 },
  { id: "gravitational_pull", name: "Gravitational Pull", difficulty: 3 },
  { id: "hard_sound", name: "Hard Sound", difficulty: 3 },
  { id: "pale_little_spider", name: "Pale Little Spider", difficulty: 3 },
  { id: "power_of_the_atom", name: "Power of the Atom", difficulty: 4 },
  { id: "supersonic", name: "Supersonic", difficulty: 3 },
  { id: "the_leaper", name: "The Leaper", difficulty: 3 },
  { id: "s.h.i.e.l.d.", name: "S.H.I.E.L.D.", difficulty: 2 },
  { id: "trickster_magic", name: "Trickster Magic", difficulty: 3 },
  { id: "fne_cops", name: "Cops", difficulty: 2 },
  { id: "fne_drive", name: "Drive", difficulty: 2 },
  { id: "fne_the_owl", name: "The Owl", difficulty: 3 },
  { id: "fne_tombstone", name: "Tombstone", difficulty: 3 },
  { id: "fne_tracksuit_mafia", name: "Tracksuit Mafia", difficulty: 3 },
  { id: "fne_disasters", name: "Disasters", difficulty: 2 },
  { id: "mighty_avengers", name: "Mighty Avengers", difficulty: 3 },
  { id: "the_initiative", name: "The Initiative", difficulty: 3 },
  { id: "maria_hill_modular", name: "Maria Hill", difficulty: 2 },
  { id: "dangerous_recruits", name: "Dangerous Recruits", difficulty: 3 },
  { id: "cape_killer", name: "Cape-Killer", difficulty: 3 },
  { id: "martial_law", name: "Martial Law", difficulty: 2 },
  { id: "heroes_for_hire", name: "Heroes for Hire", difficulty: 3 },
  { id: "paladin", name: "Paladin", difficulty: 3 },
  { id: "new_avengers", name: "New Avengers", difficulty: 3 },
  { id: "secret_avengers", name: "Secret Avengers", difficulty: 3 },
  { id: "namor_modular", name: "Namor", difficulty: 4 },
  { id: "atlanteans", name: "Atlanteans", difficulty: 2 },
  { id: "spider_man_modular", name: "Spider-Man", difficulty: 3 },
  { id: "defenders", name: "Defenders", difficulty: 3 },
  { id: "hells_kitchen", name: "Hell's Kitchen", difficulty: 3 },
  { id: "cloak_and_dagger_modular", name: "Cloak and Dagger", difficulty: 3 },
  { id: "shield_ops", name: "S.H.I.E.L.D. Ops", difficulty: 2 },
  { id: "thunderbolts_modular", name: "Thunderbolts", difficulty: 3 },
  { id: "taskmaster_modular", name: "Taskmaster", difficulty: 3 },
  { id: "deadly_duo", name: "Deadly Duo", difficulty: 3 },
  { id: "young_avengers", name: "Young Avengers", difficulty: 3 },
  { id: "scarlet_twins", name: "Scarlet Twins", difficulty: 3 },
  { id: "moon_knight_modular", name: "Moon Knight", difficulty: 3 },
  { id: "royal_guard", name: "Royal Guard", difficulty: 2 },
  // Silk's hero pack.
  { id: "growing_strong", name: "Growing Strong", difficulty: 3 },
  // Black Panther (Shuri)'s hero pack.
  { id: "extreme_risk", name: "Extreme Risk", difficulty: 3 },
  // Falcon's hero pack.
  { id: "techno", name: "Techno", difficulty: 3 },
  // Winter Soldier's hero pack.
  { id: "whiteout", name: "Whiteout", difficulty: 3 },
  // Hercules's hero pack.
  { id: "all_versus_all", name: "All Versus All", difficulty: 3 },
];
/** How many modular sets a scenario uses with this many players. */
export function scenarioModuleCount(
  scenario: { moduleCount?: number; moduleCountPerHero?: number } | undefined,
  players: number,
) {
  return (
    (scenario?.moduleCount ?? 1) + (scenario?.moduleCountPerHero ?? 0) * players
  );
}
/** Required encounter sets are separate from this scenario's modular slot. */
export function scenarioModules(villainId: string) {
  const scenario = VILLAINS.find((v) => v.id === villainId);
  // The Wrecking Crew uses no other encounter sets.
  if (scenario?.moduleCount === 0) return [];
  // Thunderbolts uses only the modular sets with an Elite Thunderbolt minion.
  if (scenario?.onlySets)
    return MODULES.filter((module) => scenario.onlySets!.includes(module.id));
  const fixed = [
    ...(scenario?.fixedSets || []),
    ...(scenario?.reservedSets || []),
  ];
  return MODULES.filter((module) => !fixed.includes(module.id));
}
export const ASPECTS: {
  id: Aspect;
  name: string;
  color: string;
  description: string;
}[] = [
  {
    id: "justice",
    name: "Justice",
    color: "#e4b84e",
    description: "Control threat. Outsmart the villain.",
  },
  {
    id: "aggression",
    name: "Aggression",
    color: "#ea5755",
    description: "Hit hard. Take down enemies.",
  },
  {
    id: "leadership",
    name: "Leadership",
    color: "#659be5",
    description: "Assemble allies. Fight together.",
  },
  {
    id: "protection",
    name: "Protection",
    color: "#72b27d",
    description: "Stay standing. Protect your hero.",
  },
  {
    id: "pool",
    name: "'Pool",
    color: "#ed8cb3",
    description:
      "Take risks and bend the fourth wall. Adds Crisis of Infinite Deadpools to the encounter deck.",
  },
];
const basics: Record<string, number> = {
  "01083": 1,
  "01084": 1,
  "01085": 1,
  "01086": 1,
  "01087": 1,
  "01088": 1,
  "01089": 1,
  "01090": 1,
  "01091": 1,
  "01092": 1,
  "01093": 1,
};
const aspects: Record<Aspect, Record<string, number>> = {
  pool: {
    "44017": 3,
    "44021": 3,
    "44025": 1,
    "44026": 1,
    "44027": 1,
    "44029": 3,
    "44030": 1,
    "44048": 1,
  },
  aggression: {
    "01050": 1,
    "01051": 1,
    "01052": 2,
    "01053": 2,
    "01054": 2,
    "01055": 2,
    "01056": 2,
    "01057": 2,
  },
  justice: {
    "01058": 1,
    "01059": 1,
    "01060": 2,
    "01061": 2,
    "01062": 2,
    "01063": 2,
    "01064": 2,
    "01065": 2,
  },
  leadership: {
    "01066": 1,
    "01067": 1,
    "01068": 1,
    "01069": 2,
    "01070": 2,
    "01071": 2,
    "01072": 2,
    "01073": 1,
    "01074": 2,
  },
  protection: {
    "01075": 1,
    "01076": 1,
    "01077": 2,
    "01078": 2,
    "01079": 2,
    "01080": 2,
    "01081": 2,
    "01082": 2,
  },
};
export function deckCodes(
  hero: string,
  aspect: Aspect,
  chosenAspects?: Aspect[],
) {
  const sourceStarter = sourceDecks.find(
    (deck) => deck.heroCode === HEROES.find((h) => h.id === hero)?.code,
  );
  const pair = chosenAspects || [
    aspect,
    aspect === "aggression" ? "justice" : "aggression",
  ];
  if (hero === "warlock" && sourceStarter) {
    const selected =
      chosenAspects ||
      (aspect === "pool"
        ? ["pool", "justice", "leadership", "protection"]
        : ["aggression", "justice", "leadership", "protection"]);
    if (
      selected.length !== 4 ||
      new Set(selected).size !== 4 ||
      selected.some((value) => !ASPECTS.some((a) => a.id === value))
    )
      throw Error("Adam Warlock must choose four distinct aspects.");
    const codes = Object.entries(sourceStarter.cards).flatMap(
      ([code, quantity]) => Array<string>(quantity).fill(code),
    );
    if (!selected.includes("pool")) return codes;
    const pool = ["44017", "44021", "44025", "44026", "44027", "44029"];
    let replacement = 0;
    return codes.map((code) => {
      const faction = card(code).faction_code;
      return ASPECTS.some((a) => a.id === faction) &&
        !selected.includes(faction as Aspect)
        ? pool[replacement++]
        : code;
    });
  }
  if (
    sourceStarter &&
    (((hero === "hawkeye" || hero === "ant") && aspect === "leadership") ||
      (hero === "wsp" && aspect === "aggression") ||
      (hero === "qsv" && aspect === "protection") ||
      (hero === "scw" && aspect === "justice") ||
      (hero === "groot" && aspect === "protection") ||
      (hero === "rocket" && aspect === "aggression") ||
      (hero === "stld" && aspect === "leadership") ||
      (hero === "gam" && aspect === "aggression") ||
      (hero === "drax" && aspect === "protection") ||
      (hero === "vnm" && aspect === "justice") ||
      (hero === "spectrum" && aspect === "leadership") ||
      (hero === "nebu" && aspect === "justice") ||
      (hero === "warm" && aspect === "leadership") ||
      (hero === "valk" && aspect === "aggression") ||
      (hero === "vision" && aspect === "protection") ||
      (hero === "ghost_spider" && aspect === "protection") ||
      (hero === "spider_man_morales" && aspect === "justice") ||
      (hero === "nova" && aspect === "aggression") ||
      (hero === "ironheart" && aspect === "leadership") ||
      (hero === "spiderham" && aspect === "justice") ||
      (hero === "spdr" && aspect === "protection") ||
      (hero === "cyclops" && aspect === "leadership") ||
      (hero === "storm" && aspect === "leadership") ||
      (hero === "bishop" && aspect === "leadership") ||
      (hero === "maria_hill" && aspect === "leadership") ||
      (hero === "magik" && aspect === "aggression") ||
      (hero === "magneto" && aspect === "leadership") ||
      (hero === "cable" && aspect === "leadership") ||
      (hero === "angel" && aspect === "protection") ||
      (hero === "x23" && aspect === "aggression") ||
      (hero === "iceman" && aspect === "aggression") ||
      (hero === "deadpool" && String(aspect) === "pool") ||
      (hero === "jubilee" && aspect === "justice") ||
      (hero === "nightcrawler" && aspect === "protection") ||
      (hero === "nick_fury" && aspect === "justice") ||
      (hero === "daredevil" && aspect === "justice") ||
      (hero === "echo" && aspect === "protection") ||
      (hero === "tigra" && aspect === "aggression") ||
      (hero === "hulkling" && aspect === "protection") ||
      (hero === "silk" && aspect === "protection") ||
      (hero === "black_panther_shuri" && aspect === "justice") ||
      (hero === "falcon" && aspect === "leadership") ||
      (hero === "winter_soldier" && aspect === "aggression") ||
      (hero === "wonder_man" && aspect === "justice") ||
      (hero === "hercules" && aspect === "leadership") ||
      (hero === "iron_fist" && aspect === "protection") ||
      (hero === "luke_cage" && aspect === "leadership") ||
      (hero === "jessica_jones" && aspect === "justice") ||
      (hero === "elektra" && aspect === "aggression") ||
      (hero === "colossus" && aspect === "protection") ||
      (hero === "shadowcat" && aspect === "aggression") ||
      (hero === "rogue" && aspect === "protection") ||
      (hero === "phoenix" && aspect === "justice") ||
      (hero === "psylocke" && aspect === "justice") ||
      (hero === "gambit" && aspect === "justice") ||
      (hero === "domino" && aspect === "justice") ||
      (hero === "wolverine" && aspect === "aggression") ||
      hero === "warlock" ||
      (hero === "spider_woman" &&
        pair.length === 2 &&
        pair.includes("aggression") &&
        pair.includes("justice")))
  )
    return Object.entries(sourceStarter.cards).flatMap(([code, quantity]) =>
      Array(quantity).fill(code),
    ) as string[];
  const source = CORE_HEROES.some((h) => h.id === hero) ? CARDS : CATALOG_CARDS;
  const a = source
    .filter(
      (c) =>
        c.set_code === hero &&
        (c.faction_code === "hero" ||
          (hero === "spider_woman" &&
            ["ally", "event", "resource", "support", "upgrade"].includes(
              c.type_code,
            ))) &&
        !["hero", "alter_ego"].includes(c.type_code) &&
        (!c.permanent ||
          hero === "spectrum" ||
          (hero === "wolverine" && c.code === "35002") ||
          (hero === "x23" && c.code === "43002") ||
          (hero === "psylocke" && c.code === "41002a") ||
          (hero === "shadowcat" && c.code === "32031a") ||
          (hero === "phoenix" && c.code === "34002a") ||
          (hero === "nick_fury" && c.code === "50035a") ||
          // Ionic Physiology begins in play through Simon Williams's Setup.
          (hero === "wonder_man" && c.code === "58002") ||
          // Alias Investigations begins in play through Jessica Jones's
          // Setup.
          (hero === "jessica_jones" && c.code === "61002") ||
          (hero === "vision" && c.code === "26002")),
    )
    .flatMap((c) => Array(c.quantity).fill(c.code)) as string[];
  if (hero === "spider_woman") {
    const selected = pair.filter(
      (value, index) => pair.indexOf(value) === index,
    );
    if (selected.length !== 2)
      throw Error("Spider-Woman must choose two distinct aspects.");
    const signatureCounts = selected.map(
      (color) => a.filter((code) => card(code).faction_code === color).length,
    );
    const cardsPerAspect = (14 + signatureCounts[0] + signatureCounts[1]) / 2;
    return a.concat(
      Object.entries(basics).flatMap(([code, quantity]) =>
        Array(quantity).fill(code),
      ),
      ...selected.map((selectedAspect, index) =>
        Object.entries(aspects[selectedAspect])
          .flatMap(([code, quantity]) => Array(quantity).fill(code))
          .slice(0, cardsPerAspect - signatureCounts[index]),
      ),
    );
  }
  const starter = a.concat(
    Object.entries({ ...basics, ...aspects[aspect] }).flatMap(([c, n]) =>
      Array(n).fill(c),
    ),
  );
  // An identity cannot include its matching unique ally. Uppercut preserves
  // the existing Aggression starter; Emergency is legal in every other aspect
  // and its second copy remains below the printed three-copy limit.
  return starter.map((code) =>
    identityMatch(hero, card(code)) ||
    (!a.includes(code) &&
      card(code).is_unique &&
      a.some((signatureCode) => uniqueMatches(card(signatureCode), card(code))))
      ? aspect === "aggression"
        ? "01054"
        : "01085"
      : code,
  );
}
export function resources(c: Card, target?: Card): Resource[] {
  const psionic = psylockePowerOfMind(c, target);
  if (psionic) return psionic;
  let r: Resource[] = [];
  for (const k of ["energy", "mental", "physical", "wild"] as Resource[])
    r.push(...Array(c[`resource_${k}`] || 0).fill(k));
  if (
    (rulesCode(c) === "42022" &&
      !!target?.traits?.toLowerCase().includes("aerial.")) ||
    (rulesCode(c) !== "42022" &&
      c.name.startsWith("The Power of ") &&
      target?.faction_code === c.faction_code) ||
    (c.name === "The Power in All of Us" && target?.faction_code === "basic")
  )
    r = r.concat(r);
  return r;
}
export function heroCard(s: GameState) {
  if (s.heroId === "angel") return card(angelIdentityCode(s));
  const h = HEROES.find((h) => h.id === s.heroId)!;
  if (s.heroId === "ant" && s.player.form === "hero")
    return card(s.player.heroForm === "giant" ? "12001c" : "12001a");
  if (s.heroId === "wsp" && s.player.form === "hero")
    return card(s.player.heroForm === "giant" ? "13001c" : "13001a");
  if (s.heroId === "ironheart") return card(ironheartIdentityCode(s));
  return card(s.player.form === "hero" ? h.code : h.alter);
}
function novaIronheartCharacterModifiers(s: GameState, target: string) {
  return novaIronheartPackCharacterModifiers(s, target, {
    isTextBlank,
    hasTrait(state, id, trait) {
      if (id.startsWith("hero:")) {
        const seat = state.players.find((p) => p.id === id.slice(5));
        if (!seat || seat.eliminated) return false;
        const view = seatView(state, seat);
        return (
          (trait === "Aerial" && aerial(view)) ||
          !!heroCard(view).traits?.includes(`${trait}.`)
        );
      }
      const p = allInPlay(state).find((piece) => piece.id === id);
      return (
        !!p &&
        (!!card(p).traits?.includes(`${trait}.`) ||
          (trait === "Aerial" &&
            p.code === "29023" &&
            p.counters === 2 &&
            !isTextBlank(state, p)))
      );
    },
  });
}
export function has(s: GameState, code: string) {
  return s.player.inPlay.some(
    (p) => rulesCode(p) === rulesCode(code) && !isTextBlank(s, p),
  );
}
export function maxHP(s: GameState) {
  s = textActiveState(s);
  return (
    card(HEROES.find((h) => h.id === s.heroId)!.code).health! +
    s.player.inPlay.reduce(
      (n, p) =>
        n + (rulesCode(p) === "01036" ? 6 : rulesCode(p) === "01039" ? 1 : 0),
      0,
    ) +
    scriptedModifier(s, "health") +
    angelRecruitBonus(s, "hero") +
    cyclopsCharacterModifiers(s, "hero").health +
    wolverineStats(s).health +
    x23Stats(s).health +
    icemanStats(s).health +
    hulkStats(s).health +
    msMarvelStats(s).health +
    rocketMaxHpBonus(s) +
    nebulaPackModifiers(s, "hero").health +
    valkyrieHPBonus(s) +
    ironheartSignatureHPBonus(s, { isTextBlank }) +
    novaIronheartCharacterModifiers(s, "hero").health +
    sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).health +
    captainPackModifiers(s, "hero").hp +
    cwhMaxHP(s) +
    // Winter Armor and S.H.I.E.L.D. Deputy.
    winterMaxHP(s) +
    // Heroic Conditioning.
    wonderMaxHP(s) +
    // The Rise of Red Skull campaign's Condition upgrades.
    rorsCampaignMaxHP(s) +
    // Nemean Lion Skin, Shield of Perseus and Sword of Peleus.
    herculesMaxHP(s) +
    // Black Belt.
    lukeCageMaxHP(s) +
    // Impact-Dampening Suit (Sinister Motives campaign).
    smCampaignMaxHP(s)
  );
}
export function aerial(s: GameState, visited: string[] = []): boolean {
  return (
    (s.player.form === "hero" &&
      (has(s, "01017") || !!s.flags.aerial || thorStats(s).aerial)) ||
    (s.heroId === "angel" && s.player.form === "hero") ||
    daredevilHasTrait(s, "hero", "Aerial") ||
    nickFuryAerial(s) ||
    icemanStats(s).aerial ||
    magnetoHeroStats(s).aerial ||
    rogueModifiers(s).aerial ||
    rogueTraits(
      s,
      (state, id, seen) => {
        const seatId =
          id === "hero"
            ? state.activePlayerId
            : id.startsWith("hero:")
              ? id.slice(5)
              : undefined;
        const seat =
          seatId && state.players.find((p) => p.id === seatId && !p.eliminated);
        if (seat) return aerial(seatView(state, seat), seen) ? ["Aerial"] : [];
        return captainPackHasTrait(state, id, "Aerial") ? ["Aerial"] : [];
      },
      visited,
    ).includes("Aerial") ||
    stormStats(s).aerial ||
    doctorStrangeTraits(s).includes("Aerial") ||
    spiderWomanHasAerial(s) ||
    rocketHeroTraits(s).includes("Aerial") ||
    starLordHeroTraits(s).includes("Aerial") ||
    warMachineTraits(s).includes("Aerial") ||
    valkyrieTraits(s).includes("Aerial") ||
    visionTraits(s).includes("Aerial") ||
    novaTraits(s, { isTextBlank }).includes("Aerial") ||
    spiderHamTraits(s).includes("Aerial") ||
    (s.heroId === "ironheart" &&
      s.player.form === "hero" &&
      !!heroCard(s).traits?.includes("Aerial.")) ||
    waspHeroTraits(textActiveState(s)).includes("Aerial") ||
    cwhHasTrait(s, "hero", "Aerial") ||
    silkHasTrait(s, "hero", "Aerial")
  );
}
const silkCwhStats = <
  T extends { attack: number; thwart: number; defense: number },
>(
  s: GameState,
  stats: T,
): T =>
  necCampaignHeroStats(
    s,
    smCampaignHeroStats(
      s,
      mtsCampaignHeroStats(
        s,
        rorsCampaignHeroStats(
          s,
          jessicaJonesHeroStats(
            s,
            lukeCageHeroStats(
              s,
              herculesHeroStats(
                s,
                wonderHeroStats(
                  s,
                  falconHeroStats(
                    s,
                    bpsHeroStats(s, silkHeroStats(s, cwhHeroStats(s, stats))),
                    () =>
                      aerial(s) ||
                      (heroCard(s).traits || "")
                        .split(/\.\s*/)
                        .includes("Aerial"),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
export function heroStats(s: GameState) {
  const h =
    s.heroId === "ironheart"
      ? card(ironheartIdentityCode(s, "hero"))
      : ["ant", "wsp", "angel"].includes(s.heroId) && s.player.form === "hero"
        ? heroCard(s)
        : card(HEROES.find((h) => h.id === s.heroId)!.code);
  s = textActiveState(s);
  // Innate Reflexes, Ronin and The Best Offense... (Fear No Evil); Organic
  // Webbing (Silk).
  return silkCwhStats(
    s,
    fnePackHeroStats(s, {
      attack:
        h.attack! +
        collectorIdentityStats(s).attack +
        stormGlobal(s).attack +
        hoodModularGlobal(s).attack +
        mojoGenreGlobal(s).attack +
        s.attachments
          .filter(
            (p) =>
              p.code === "22030" && p.attachedTo === `hero:${s.activePlayerId}`,
          )
          .reduce((n, p) => n + (card(p).attack || 0), 0) -
        // Inhibitor Collar: -1 ATK.
        s.attachments.filter(
          (p) =>
            p.code === "40092" &&
            p.attachedTo === `hero:${s.activePlayerId}` &&
            !isTextBlank(s, p),
        ).length +
        (has(s, "01057") ? 1 : 0) +
        s.player.inPlay.filter((p) => rulesCode(p) === "01028").length * 2 +
        Number(s.flags.lead || 0) +
        scriptedModifier(s, "attack") -
        // Psychic Inertia: -1 ATK.
        stryfeIdentityPenalty(s, s.activePlayerId) +
        hulkStats(s).atk +
        msMarvelStats(s).atk +
        thorStats(s).atk +
        doctorStrangeStats(s).attack +
        daredevilStats(s).attack +
        hawkeyeStats(s).atk +
        antManStats(s).attack +
        waspStats(s).attack +
        quicksilverStats(s).attack +
        rocketStats(s).attack +
        starLordStats(s).attack +
        starLordPackModifiers(s, "hero").attack +
        draxStats(s).attack +
        spectrumStats(s).attack +
        warlockStats(s).attack +
        mtsPlayerPackHeroStats(s).attack +
        nebulaStats(s).attack +
        valkyrieStats(s).attack +
        visionStats(s).attack +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).attack +
        novaIronheartCharacterModifiers(s, "hero").attack +
        spiderHamStats(s, { isTextBlank }).attack +
        spiderHamPackCharacterModifiers(s, "hero").attack +
        spdrPackCharacterModifiers(s, "hero").attack +
        deadpoolAttackBonus(s) +
        colossusStats(s, { isTextBlank }).attack +
        rogueModifiers(s).attack +
        phoenixStats(s).attack +
        wolverineStats(s).attack +
        psylockeStats(s).attack +
        bishopCharacterBonus(s, "hero") +
        cableStatBonus(s) +
        magikStats(s).attack +
        magnetoHeroStats(s).attack +
        x23Stats(s).attack +
        icemanStats(s).attack +
        jubileeStats(s).attack +
        nightcrawlerStats(s).attack +
        x23Mad(s, card(HEROES.find((h) => h.id === s.heroId)!.code).health!) +
        nebulaNamedCharacterModifiers(s, h.name).attack +
        quicksilverPackHeroStatBonus(s, "attack") +
        antManPackStats(s).attack +
        spiderWomanStats(s).attack +
        captainPackStats(s).attack +
        mansionAttackModifiers(s, "hero", { isTextBlank }).attack +
        thunderboltsIdentityStats(
          s,
          s.activePlayerId,
          h.traits || "",
          s.player.form === "hero",
        ).attack,
      thwart:
        h.thwart! +
        thunderboltsIdentityStats(
          s,
          s.activePlayerId,
          h.traits || "",
          s.player.form === "hero",
        ).thwart -
        // Psychic Inertia: -1 THW.
        stryfeIdentityPenalty(s, s.activePlayerId) +
        collectorIdentityStats(s).thwart +
        stormStats(s).thwart +
        hoodModularGlobal(s).thwart +
        mojoGenreGlobal(s).thwart +
        (has(s, "01065") ? 1 : 0) +
        Number(s.flags.lead || 0) +
        captainStats(s).thw +
        msMarvelStats(s).thw +
        doctorStrangeStats(s).thwart +
        spiderWomanStats(s).thwart +
        antManPackStats(s).thwart +
        waspStats(s).thwart +
        quicksilverStats(s).thwart +
        rocketStats(s).thwart +
        starLordStats(s).thwart +
        spectrumStats(s).thwart +
        warlockStats(s).thwart +
        mtsPlayerPackHeroStats(s).thwart +
        nebulaStats(s).thwart +
        valkyrieStats(s).thwart +
        visionStats(s).thwart +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).thwart +
        novaIronheartCharacterModifiers(s, "hero").thwart +
        spiderHamStats(s, { isTextBlank }).thwart +
        spdrPackCharacterModifiers(s, "hero").thwart +
        colossusStats(s, { isTextBlank }).thwart +
        rogueModifiers(s).thwart +
        phoenixStats(s).thwart +
        psylockeStats(s).thwart +
        bishopCharacterBonus(s, "hero") +
        cableStatBonus(s) +
        magikStats(s).thwart +
        magnetoHeroStats(s).thwart +
        icemanStats(s).thwart +
        jubileeStats(s).thwart +
        x23Stats(s).thwart -
        x23Mad(s, card(HEROES.find((h) => h.id === s.heroId)!.code).health!) +
        nebulaNamedCharacterModifiers(s, h.name).thwart +
        starLordPackModifiers(s, "hero").thwart +
        quicksilverPackHeroStatBonus(s, "thwart") +
        scriptedModifier(s, "thwart") +
        captainPackStats(s).thwart,
      defense:
        h.defense! +
        ironFistDefense(s, h) +
        collectorIdentityStats(s).defense +
        stormStats(s).defense +
        psylockeStats(s).defense +
        cableStatBonus(s) +
        magikStats(s).defense +
        magnetoHeroStats(s).defense +
        x23Stats(s).defense +
        icemanStats(s).defense +
        nightcrawlerStats(s).defense +
        (has(s, "01081") ? 1 : 0) +
        (has(s, "01016") ? (aerial(s) ? 2 : 1) : 0) +
        captainStats(s).def +
        msMarvelStats(s).def +
        blackWidowStats(s).defense +
        doctorStrangeStats(s).defense +
        spiderWomanStats(s).defense +
        antManPackStats(s).defense +
        quicksilverStats(s).defense +
        spectrumStats(s).defense +
        warlockStats(s).defense +
        mtsPlayerPackHeroStats(s).defense +
        nebulaStats(s).defense +
        valkyrieStats(s).defense +
        visionStats(s).defense +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).defense +
        novaIronheartCharacterModifiers(s, "hero").defense +
        spdrPackCharacterModifiers(s, "hero").defense +
        nebulaNamedCharacterModifiers(s, h.name).defense +
        quicksilverPackHeroStatBonus(s, "defense") +
        scriptedModifier(s, "defense"),
      recover:
        card(HEROES.find((h) => h.id === s.heroId)!.alter).recover! +
        scriptedModifier(s, "recover") +
        daredevilStats(s).recover +
        nightcrawlerStats(s).recover +
        hulkStats(s).recover +
        msMarvelStats(s).recover +
        visionAlterStats(s).recover +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).recover +
        // Jarvis: +2 REC until the end of the phase.
        wonderRecover(s) +
        // Recovery Upgrade (The Rise of Red Skull campaign).
        rorsCampaignRecover(s),
    }),
  );
}
export function handSize(s: GameState) {
  const base =
    s.player.form === "hero" &&
    s.heroId === "iron_man" &&
    !isTextBlank(s, heroCard(s))
      ? heroCard(s).hand_size! +
        Math.min(
          6,
          s.player.inPlay.filter(
            (p) =>
              card(p).type_code === "upgrade" &&
              card(p).traits?.includes("Tech."),
          ).length,
        ) +
        scriptedModifier(s, "hand_size") +
        doctorStrangeHandSize(s) +
        spiderWomanHandSize(s) +
        starLordHandSizeBonus(s) +
        antManPackHandSize(s) +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).handSize +
        mysterioHandSize(s) +
        mojoGenreHandSize(s) +
        stryfeHandSize(s)
      : heroCard(s).hand_size! +
        scriptedModifier(s, "hand_size") +
        doctorStrangeHandSize(s) +
        spiderWomanHandSize(s) +
        starLordHandSizeBonus(s) +
        antManPackHandSize(s) +
        visionAlterStats(s).handSize +
        sinisterPlayerPackIdentityModifiers(s, { isTextBlank }).handSize +
        mysterioHandSize(s) +
        mojoGenreHandSize(s) +
        stryfeHandSize(s);
  // Playing for Keeps: each identity gets +1 hand size.
  // Martial Law (The Rise of Red Skull's expert campaign).
  return novaHandSize(
    s,
    base +
      ironFistHandSize(s) +
      deadpoolHandBonus(s) +
      s.player.inPlay.filter((p) => p.code === "63013" && !isTextBlank(s, p))
        .length +
      extremeRiskHandSize(s) +
      rorsCampaignHandSize(s),
    { isTextBlank },
  );
}
/** Printed encounter attachment modifiers apply to their attached enemy.
 * Player cards attached as resources retain their physical printed values,
 * but those character values do not modify the enemy's ATK or SCH. */
export function enemyAttachmentModifier(
  s: GameState,
  enemyId: string,
  stat: "attack" | "scheme" = "attack",
): number {
  return [
    ...s.attachments.filter(
      (p) => p.attachedTo === enemyId && card(p).type_code === "attachment",
    ),
    // The board members who joined the villain: their printed ATK and SCH.
    ...(s.villain && enemyId === s.villain.id
      ? s.executiveBoard?.joined || []
      : []),
  ].reduce((total, p) => total + Number(card(p)[stat] || 0), 0);
}

export function pieceHP(s: GameState, p: Piece) {
  return (
    zolaHealth(s, p) +
    hoodModularHealth(s, p) +
    jubileeEnemyHealth(s, p) +
    magnetoHeroNewModifiers(s, p, captainPackHasTrait).health +
    (p.code === "drone"
      ? (visionDroneStats(s, p)?.health ?? 1) +
        s.attachments.filter(
          (p) => rulesCode(p) === "01142" && !isTextBlank(s, p),
        ).length
      : (card(p).health || 0) * (card(p).health_per_hero ? s.playerCount : 1)) +
    (rulesCode(s.villain) === "01136" && card(p).traits?.includes("Drone.")
      ? 1
      : 0) +
    s.attachments.filter(
      (a) =>
        a.attachedTo === p.id && rulesCode(a) === "01163" && !isTextBlank(s, a),
    ).length *
      3 +
    (p.code === "40068" && !isTextBlank(s, p) ? p.counters : 0) +
    scriptedModifier(s, "health", p) +
    angelRecruitBonus(s, p.id) +
    bishopAllyHP(s, p) +
    phoenixAllyModifiers(s, p).health +
    stormAllyHP(s, p) +
    hawkeyeAllyMaxHP(s, p) +
    antManPackAllyHP(s, p) +
    waspPackAllyHP(s, p) +
    waspEnemyHP(s, p) +
    ghostSpiderEnemyModifiers(s, p).health +
    ironheartEnemyStats(s, p, { isTextBlank }).health +
    zzzaxEnemyStats(s, p).health +
    ironspiderSinisterHealthBonus(s, p) +
    cyclopsCharacterModifiers(s, p.id).health +
    mutantGenesisPlayerPackCharacterModifiers(s, p.id, { isTextBlank }).health +
    mutantGenesisPlayerPackMinionModifiers(s, p, { isTextBlank }).health +
    brotherhoodModifiers(s, p, {
      isTextBlank,
      hasTrait: (_s, _target, trait) =>
        (card(p).traits || "").split(/\.\s*/).includes(trait),
    }).health +
    masterMoldModifiers(s, p, {
      isTextBlank,
      hasTrait: (_s, _target, trait) =>
        (card(p).traits || "").split(/\.\s*/).includes(trait),
    }).health +
    gamoraPackAllyHP(s, p) +
    nebulaPackModifiers(s, p.id).health +
    novaIronheartCharacterModifiers(s, p.id).health +
    captainPackModifiers(textActiveState(s), p.id).hp +
    venomGoblinHealth(s, p) +
    mojoGenreHealth(s, p) +
    unusHealth(s, p) +
    apocalypseHealth(s, p) +
    darkBeastHealth(s, p) +
    enchantressHealth(s, p) +
    fneHealth(s, p) +
    cwHealth(s, p) +
    cwhHealth(s, p) +
    growingStrongHealth(s, p) +
    // Spectrum: an energy resource on her tucked card.
    falconAllyHealth(s, p) +
    // Hydra Hit Squad and S.H.I.E.L.D. Deputy.
    winterHealth(s, p) +
    // Defeat the Hydra and Namora.
    herculesHealth(s, p) +
    // Black Belt.
    lukeCageHealth(s, p) +
    // Innate Inspiration.
    jessicaJonesHealth(s, p) +
    // Nano-Sentinel Tech.
    mgcHealth(s, p) +
    // Desperate Measures.
    aoaAllyHealth(s, p)
  );
}
