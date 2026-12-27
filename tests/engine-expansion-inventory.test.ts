import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BADOON_SCRIPT_CODES } from "../src/game/badoon";
import { COLLECTOR_SCRIPT_CODES } from "../src/game/collector";
import { ESCAPE_SCRIPT_CODES } from "../src/game/escape-museum";
import { NEBULA_VILLAIN_SCRIPT_CODES } from "../src/game/nebula-villain";
import { RONAN_SCRIPT_CODES } from "../src/game/ronan";
import { EBONY_MAW_SCRIPT_CODES } from "../src/game/ebony-maw";
import { TOWER_DEFENSE_SCRIPT_CODES } from "../src/game/tower-defense";
import { THANOS_SCRIPT_CODES } from "../src/game/thanos";
import { HELA_SCRIPT_CODES } from "../src/game/hela";
import { LOKI_SCRIPT_CODES } from "../src/game/loki";
import { WRECKING_CREW_SCRIPT_CODES } from "../src/game/wrecking-crew";
import { KANG_SCRIPT_CODES } from "../src/game/kang";
import { HOOD_SCRIPT_CODES } from "../src/game/hood";
import { HOOD_MODULAR_CODES } from "../src/game/hood-modular";
import { SANDMAN_SCRIPT_CODES } from "../src/game/sandman";
import { VENOM_VILLAIN_SCRIPT_CODES } from "../src/game/venom-villain";
import { MYSTERIO_SCRIPT_CODES } from "../src/game/mysterio";
import { SINISTER_SIX_SCRIPT_CODES } from "../src/game/sinister-six";
import { VENOM_GOBLIN_SCRIPT_CODES } from "../src/game/venom-goblin";
import { SINISTER_MODULAR_SCRIPT_CODES } from "../src/game/sinister-modulars";
import { KREE_FANATIC_SCRIPT_CODES } from "../src/game/kree-fanatic";
import { MOJO_GENRE_SCRIPT_CODES } from "../src/game/mojo-genres";
import { MAGOG_SCRIPT_CODES } from "../src/game/magog";
import { SPIRAL_SCRIPT_CODES } from "../src/game/spiral";
import { LONGSHOT_CODES, MOJO_SCRIPT_CODES } from "../src/game/mojo";
import {
  MILITARY_GRADE_CODES,
  MORLOCK_SIEGE_SCRIPT_CODES,
  MUTANT_SLAYERS_CODES,
} from "../src/game/morlock-siege";
import {
  NASTY_BOYS_CODES,
  ON_THE_RUN_SCRIPT_CODES,
} from "../src/game/on-the-run";
import {
  BLACK_TOM_CODES,
  HOPE_SUMMERS_CODES,
  JUGGERNAUT_SCRIPT_CODES,
} from "../src/game/juggernaut";
import {
  FLIGHT_CODES,
  MISTER_SINISTER_SCRIPT_CODES,
  SUPER_STRENGTH_CODES,
  TELEPATHY_CODES,
} from "../src/game/mister-sinister";
import {
  EXTREME_MEASURES_CODES,
  MUTANT_INSURRECTION_CODES,
  STRYFE_SCRIPT_CODES,
} from "../src/game/stryfe";
import {
  DYSTOPIAN_NIGHTMARE_CODES,
  INFINITES_CODES,
  UNUS_SCRIPT_CODES,
} from "../src/game/unus";
import {
  FOUR_HORSEMEN_SCRIPT_CODES,
  HOUNDS_CODES,
} from "../src/game/four-horsemen";
import {
  APOCALYPSE_SCRIPT_CODES,
  DARK_RIDERS_CODES,
  PRELATE_CODES,
} from "../src/game/apocalypse";
import {
  BLUE_MOON_CODES,
  DARK_BEAST_SCRIPT_CODES,
  GENOSHA_CODES,
  SAVAGE_LAND_CODES,
} from "../src/game/dark-beast";
import {
  CELESTIAL_TECH_CODES,
  CLAN_AKKABA_CODES,
  EN_SABAH_NUR_SCRIPT_CODES,
} from "../src/game/en-sabah-nur";
import { STANDARD_III_CODES } from "../src/game/standard-iii";
import {
  AIM_ABDUCTION_CODES,
  AIM_SCIENCE_CODES,
  BLACK_WIDOW_VILLAIN_CODES,
} from "../src/game/black-widow-villain";
import { BATROC_CODES, BATROCS_BRIGADE_CODES } from "../src/game/batroc";
import { MODOK_CODES, SCIENTIST_SUPREME_CODES } from "../src/game/modok";
import {
  ELITE_THUNDERBOLT_CODES,
  THUNDERBOLTS_CODES,
} from "../src/game/thunderbolts";
import { ZEMO_CODES } from "../src/game/baron-zemo";
import {
  ENCHANTRESS_CODES,
  TRICKSTER_MAGIC_CODES,
} from "../src/game/enchantress-villain";
import { GOD_OF_LIES_CODES } from "../src/game/god-of-lies";
import { FEAR_NO_EVIL_CODES } from "../src/game/fear-no-evil";
import { DAREDEVIL_SCRIPT_CODES } from "../src/game/daredevil";
import { ECHO_SCRIPT_CODES } from "../src/game/echo";
import { FNE_PLAYER_PACK_SCRIPT_CODES } from "../src/game/fne-player-pack";
import { CIVIL_WAR_CODES } from "../src/game/civil-war";
import { COMPETITIVE_SCRIPT_CODES } from "../src/game/competitive";
import { CW_HEROES_SCRIPT_CODES } from "../src/game/cw-heroes";
import { SILK_ALL_SCRIPT_CODES } from "../src/game/silk";
import { GROWING_STRONG_CODES } from "../src/game/growing-strong";
import { BPS_ALL_SCRIPT_CODES } from "../src/game/black-panther-shuri";
import { EXTREME_RISK_CODES } from "../src/game/extreme-risk";
import { FALCON_ALL_SCRIPT_CODES } from "../src/game/falcon";
import { TECHNO_CODES } from "../src/game/techno";
import { WINTER_ALL_SCRIPT_CODES } from "../src/game/winter-soldier";
import { WHITEOUT_CODES } from "../src/game/whiteout";
import { WONDER_ALL_SCRIPT_CODES } from "../src/game/wonder-man";
import { HERCULES_ALL_SCRIPT_CODES } from "../src/game/hercules";
import { ALL_VERSUS_ALL_CODES } from "../src/game/all-versus-all";
import { LUKE_CAGE_ALL_SCRIPT_CODES } from "../src/game/luke-cage";
import { JESSICA_JONES_ALL_SCRIPT_CODES } from "../src/game/jessica-jones";
import { RORS_CAMPAIGN_SCRIPT_CODES } from "../src/game/rors-campaign";
import { GMW_CAMPAIGN_SCRIPT_CODES } from "../src/game/gmw-campaign";
import { MTS_CAMPAIGN_SCRIPT_CODES } from "../src/game/mts-campaign";
import { SM_CAMPAIGN_SCRIPT_CODES } from "../src/game/sm-campaign";
import { NEC_CAMPAIGN_SCRIPT_CODES } from "../src/game/next-evol-campaign";
import { MGC_SCRIPT_CODES } from "../src/game/mutgen-campaign";
import { AOA_SCRIPT_CODES } from "../src/game/aoa-campaign";
import { FNE_CAMPAIGN_SCRIPT_CODES } from "../src/game/fne-campaign";
import { hasExecutableScript } from "../src/game/script-registry";
import {
  EXPLICIT_CARD_SCRIPTS,
  SCRIPTED_HERO_IDS,
} from "../src/game/engine-support";
import { CATALOG_CARDS, HEROES, MODULES, VILLAINS } from "../src/game/cards";
import {
  candidatePatterns,
  normalizeRules,
  printedKeywords,
  semanticFingerprint,
} from "../scripts/audit-engine-expansion.mjs";

// Faces registered after the historical snapshots below were pinned.
const badoonCodes = new Set<string>([
  ...BADOON_SCRIPT_CODES,
  ...COLLECTOR_SCRIPT_CODES,
  ...ESCAPE_SCRIPT_CODES,
  ...NEBULA_VILLAIN_SCRIPT_CODES,
  ...RONAN_SCRIPT_CODES,
  ...EBONY_MAW_SCRIPT_CODES,
  ...TOWER_DEFENSE_SCRIPT_CODES,
  ...THANOS_SCRIPT_CODES,
  ...HELA_SCRIPT_CODES,
  ...LOKI_SCRIPT_CODES,
  ...WRECKING_CREW_SCRIPT_CODES,
  ...KANG_SCRIPT_CODES,
  ...HOOD_SCRIPT_CODES,
  // Armored Guard (Guard, Toughness) was already executable from its keywords.
  ...HOOD_MODULAR_CODES.filter((code) => code !== "24041"),
  ...SANDMAN_SCRIPT_CODES,
  ...VENOM_VILLAIN_SCRIPT_CODES,
  ...MYSTERIO_SCRIPT_CODES,
  ...SINISTER_SIX_SCRIPT_CODES,
  ...VENOM_GOBLIN_SCRIPT_CODES,
  ...SINISTER_MODULAR_SCRIPT_CODES,
  ...KREE_FANATIC_SCRIPT_CODES,
  ...MOJO_GENRE_SCRIPT_CODES,
  ...MAGOG_SCRIPT_CODES,
  ...SPIRAL_SCRIPT_CODES,
  ...MOJO_SCRIPT_CODES,
  ...LONGSHOT_CODES,
  ...MORLOCK_SIEGE_SCRIPT_CODES,
  ...MILITARY_GRADE_CODES,
  ...MUTANT_SLAYERS_CODES,
  ...ON_THE_RUN_SCRIPT_CODES,
  ...NASTY_BOYS_CODES,
  ...JUGGERNAUT_SCRIPT_CODES,
  ...HOPE_SUMMERS_CODES,
  ...BLACK_TOM_CODES,
  ...MISTER_SINISTER_SCRIPT_CODES,
  ...FLIGHT_CODES,
  ...SUPER_STRENGTH_CODES,
  ...TELEPATHY_CODES,
  ...STRYFE_SCRIPT_CODES,
  ...EXTREME_MEASURES_CODES,
  ...MUTANT_INSURRECTION_CODES,
  ...UNUS_SCRIPT_CODES,
  ...INFINITES_CODES,
  ...DYSTOPIAN_NIGHTMARE_CODES,
  ...FOUR_HORSEMEN_SCRIPT_CODES,
  ...HOUNDS_CODES,
  ...APOCALYPSE_SCRIPT_CODES,
  ...PRELATE_CODES,
  ...DARK_RIDERS_CODES,
  ...DARK_BEAST_SCRIPT_CODES,
  ...SAVAGE_LAND_CODES,
  ...GENOSHA_CODES,
  ...BLUE_MOON_CODES,
  ...EN_SABAH_NUR_SCRIPT_CODES,
  ...CELESTIAL_TECH_CODES,
  ...CLAN_AKKABA_CODES,
  ...STANDARD_III_CODES,
  ...BLACK_WIDOW_VILLAIN_CODES,
  ...AIM_ABDUCTION_CODES,
  ...AIM_SCIENCE_CODES,
  ...BATROC_CODES,
  ...BATROCS_BRIGADE_CODES,
  ...MODOK_CODES,
  ...SCIENTIST_SUPREME_CODES,
  ...THUNDERBOLTS_CODES,
  ...ELITE_THUNDERBOLT_CODES,
  ...ZEMO_CODES,
  ...ENCHANTRESS_CODES,
  ...TRICKSTER_MAGIC_CODES,
  ...GOD_OF_LIES_CODES,
  ...FEAR_NO_EVIL_CODES,
  // Fear No Evil's heroes: Daredevil and Echo, their starter decks' aspect
  // and basic cards and the Chance Encounter, Powerful Punch and Superpower
  // Training reprints.
  ...DAREDEVIL_SCRIPT_CODES,
  ...ECHO_SCRIPT_CODES,
  ...FNE_PLAYER_PACK_SCRIPT_CODES,
  "60025",
  "60051",
  "60056",
  // Civil War in cooperative mode, part one.
  ...CIVIL_WAR_CODES,
  // Civil War's heroes: Tigra and Hulkling, their starter decks' aspect and
  // basic cards and their nine reprints.
  ...CW_HEROES_SCRIPT_CODES,
  // Silk, her starter deck's protection and basic cards, the pack's other
  // aspect cards and three reprints.
  ...SILK_ALL_SCRIPT_CODES,
  // Silk's pack: the Growing Strong modular set.
  ...GROWING_STRONG_CODES,
  // Black Panther (Shuri), her starter deck's justice and basic cards, the
  // pack's other aspect cards and two reprints.
  ...BPS_ALL_SCRIPT_CODES,
  // Black Panther (Shuri)'s pack: the Extreme Risk modular set.
  ...EXTREME_RISK_CODES,
  // Falcon, his starter deck's leadership and basic cards, the pack's other
  // aspect cards and three reprints.
  ...FALCON_ALL_SCRIPT_CODES,
  // Falcon's pack: the Techno modular set.
  ...TECHNO_CODES,
  // Winter Soldier, his starter deck's aggression and basic cards, the pack's
  // other cards and two reprints. Electrical Discharge, One by One and Hydra
  // Mercenary were already executable.
  ...WINTER_ALL_SCRIPT_CODES.filter(
    (code) => !["54006", "54015", "54031"].includes(code),
  ),
  // Winter Soldier's pack: the Whiteout modular set.
  ...WHITEOUT_CODES,
  // Wonder Man, his starter deck's justice and basic cards, the energy
  // events from other aspects, the pack's other cards and a reprint.
  ...WONDER_ALL_SCRIPT_CODES,
  // Hercules, his labor and gift decks, his starter deck's leadership and
  // basic cards, the pack's other cards and five reprints.
  ...HERCULES_ALL_SCRIPT_CODES,
  // Hercules's pack: the All Versus All modular set.
  ...ALL_VERSUS_ALL_CODES,
  // Luke Cage, his starter deck's leadership and basic cards, the pack's
  // other cards and a reprint.
  ...LUKE_CAGE_ALL_SCRIPT_CODES,
  // Jessica Jones, her starter deck's justice and basic cards, the pack's
  // other cards and four reprints.
  ...JESSICA_JONES_ALL_SCRIPT_CODES,
  // The Rise of Red Skull campaign's cards.
  ...RORS_CAMPAIGN_SCRIPT_CODES,
  // The Galaxy's Most Wanted campaign's Market, challenge and Badoon
  // Headhunter cards.
  ...GMW_CAMPAIGN_SCRIPT_CODES,
  // The Mad Titan's Shadow campaign's set and Odin's King side.
  ...MTS_CAMPAIGN_SCRIPT_CODES,
  // The Sinister Motives campaign's cards.
  ...SM_CAMPAIGN_SCRIPT_CODES,
  // The NeXt Evolution campaign's cards and Hope Summers.
  ...NEC_CAMPAIGN_SCRIPT_CODES,
  // The Mutant Genesis campaign's cards and the Future Past set.
  ...MGC_SCRIPT_CODES,
  // The Age of Apocalypse campaign's cards.
  ...AOA_SCRIPT_CODES,
  // The Fear No Evil campaign's cards.
  ...FNE_CAMPAIGN_SCRIPT_CODES,
  // Civil War's competitive mode: the Standard PvP set and the leaders'
  // competitive cards.
  ...COMPETITIVE_SCRIPT_CODES,
]);
const read = (file: string) =>
  JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8"));
const cards = read("src/data/catalog-cards.json");
// Products imported after the retained executable baselines were recorded.
const laterProductCodes = new Set<string>(
  (cards as { code: string; pack_code: string }[])
    .filter((c) => ["elektra", "iron_fist"].includes(c.pack_code))
    .map((c) => c.code),
);
const inventory = read("docs/engine-expansion-inventory.json");
const byCode = new Map<string, object>(
  cards.map((card: { code: string }) => [card.code, card]),
);
interface AuditedCard {
  code: string;
  mechanics: string[];
  installedRegistry: {
    code: string;
    executable: boolean;
    mechanism: string;
    compilerStatus: string;
  };
}
const audited = new Map<string, AuditedCard>(
  inventory.cards.map((card: AuditedCard) => [card.code, card]),
);

describe("complete expansion rules inventory", () => {
  it("records scan-verified printed metadata separately from text errata", () => {
    const corrections = inventory.runtimeMetadataCorrections;
    expect(corrections.map((entry: { code: string }) => entry.code)).toEqual([
      "04061b",
      "04145",
      "04150",
      "07006",
      "07034",
      "13018",
      "19025",
      "19026",
      "19027",
      "19028",
      "19029",
      "21141",
      "21142",
      "22030",
      "29001a",
      "32048",
      "32086",
      "32088a",
      "32092",
      "32106",
      "32126a",
      "32127a",
      "32128a",
      "32129a",
      "32153",
      "34028",
      "34031",
      "35021",
      "59040",
    ]);
    for (const [code, boost] of [
      ["04145", 1],
      ["19025", 2],
      ["19026", 2],
      ["19027", 3],
      ["19028", 1],
      ["19029", 2],
    ] as const) {
      const correction = corrections.find(
        (entry: { code: string }) => entry.code === code,
      );
      expect(correction.source).toBe("Original English card scan");
      expect(correction.url).toContain(`/official/${code}.jpg`);
      expect(correction.changes).toContainEqual({
        field: "boost",
        imported: null,
        runtime: boost,
      });
    }
    // Gjallerbru and Hall of Nastrond were transcribed under each other's
    // printed numbers.
    for (const [code, name] of [
      ["21141", "Gjallerbru"],
      ["21142", "Hall of Nastrond"],
    ] as const)
      expect(
        corrections.find((entry: { code: string }) => entry.code === code)
          .changes,
      ).toContainEqual(
        expect.objectContaining({ field: "name", runtime: name }),
      );
    expect(
      corrections.find((entry: { code: string }) => entry.code === "04061b"),
    ).toMatchObject({
      source: "Original English card scan",
      url: "https://cerebrodatastorage.blob.core.windows.net/cerebro-cards/official/04061B.jpg",
      changes: [
        {
          field: "text",
          imported: null,
          runtime:
            "<b>When Revealed</b>: Reveal the top card of the Experimental Weapons deck.",
        },
      ],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "04150"),
    ).toMatchObject({
      source: "Original English card scan",
      url: "https://cerebrodatastorage.blob.core.windows.net/cerebro-cards/official/04150.jpg",
      changes: [
        {
          field: "text",
          imported: cards.find(
            (entry: { code: string }) => entry.code === "04150",
          ).text,
          runtime:
            "<b>When Revealed (Alter-Ego)</b>: The villain schemes. If they have a [[Weapon]] attachment, this card gains surge.\n<b>When Revealed (Hero)</b>: The villain attacks you. If they have a [[Weapon]] attachment, this card gains surge.",
        },
      ],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "19028")
        .changes,
    ).toContainEqual({
      field: "attack",
      imported: null,
      runtime: 2,
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "22030")
        .changes,
    ).toEqual([{ field: "attack", imported: null, runtime: 1 }]);
    expect(
      corrections.find((entry: { code: string }) => entry.code === "13018"),
    ).toMatchObject({
      url: "https://hallofheroeslcg.com/wp-content/uploads/2020/12/a8.jpg",
      changes: [{ field: "subname", imported: null, runtime: "Riri Williams" }],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "29001a"),
    ).toMatchObject({
      url: "https://hallofheroeslcg.com/wp-content/uploads/2022/05/i0d.jpg",
      changes: [{ field: "is_unique", imported: false, runtime: true }],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "32048"),
    ).toMatchObject({
      url: "https://cerebrodatastorage.blob.core.windows.net/cerebro-cards/official/32048.jpg",
      changes: [
        { field: "subname", imported: null, runtime: "Piotr Rasputin" },
      ],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "35021"),
    ).toMatchObject({
      url: "https://cerebrodatastorage.blob.core.windows.net/cerebro-cards/official/35021.jpg",
      changes: [
        { field: "subname", imported: null, runtime: "Piotr Rasputin" },
      ],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "32088a"),
    ).toMatchObject({
      changes: [{ field: "boost", imported: null, runtime: 1 }],
    });
    expect(
      corrections.find((entry: { code: string }) => entry.code === "32106"),
    ).toMatchObject({
      changes: [{ field: "health", imported: 6, runtime: 5 }],
    });
    for (const code of ["32086", "32092", "34028", "34031"]) {
      const correction = inventory.runtimeRuleCorrections.find(
        (entry: { code: string }) => entry.code === code,
      );
      expect(correction.reference).toBe("Original English card scan");
      expect(correction.url).toContain(`/official/${code}.jpg`);
    }
    expect(
      corrections.some((entry: { code: string }) =>
        entry.code.startsWith("20"),
      ),
    ).toBe(false);
  });
  it("separates live installed registry, compiler recognition, hero/scenario registration and campaign gaps", () => {
    const coverage = inventory.installedRegistryCoverage;
    expect(coverage.total).toBe(cards.length);
    expect(coverage.executableFaces + coverage.unsupportedFaces).toBe(
      cards.length,
    );
    expect(coverage.faces).toHaveLength(cards.length);
    expect(coverage.dedicatedCodes).toEqual([...EXPLICIT_CARD_SCRIPTS].sort());
    expect(coverage.registeredHeroIds).toEqual([...SCRIPTED_HERO_IDS].sort());
    expect(coverage.registeredScenarioIds).toEqual(
      VILLAINS.map((scenario) => scenario.id).sort(),
    );
    expect(
      coverage.registeredHeroes
        .map((hero: { code: string }) => hero.code)
        .sort(),
    ).toEqual(
      HEROES.filter((hero) => SCRIPTED_HERO_IDS.has(hero.id))
        .map((hero) => hero.code)
        .sort(),
    );
    expect(coverage.campaignSupport).toEqual([
      "aoa",
      "aos",
      "fne",
      "gmw",
      "mojo",
      "mts",
      "mut_gen",
      "next_evol",
      "sm",
      "trors",
    ]);
    expect(coverage.products).toHaveLength(65);
    expect(
      coverage.products.reduce(
        (n: number, pack: { faceCount: number }) => n + pack.faceCount,
        0,
      ),
    ).toBe(cards.length);
    const goblin = coverage.products.find(
      (pack: { code: string }) => pack.code === "gob",
    );
    expect(goblin).toMatchObject({
      faceCount: 57,
      executableFaces: 57,
      installedCardClosure: true,
      unsupportedFaceCodes: [],
    });
    for (const [code, faceCount] of [
      ["bkw", 34],
      ["ant", 35],
      ["wsp", 36],
      ["qsv", 33],
      ["scw", 32],
      ["drs", 40],
      ["stld", 32],
      ["gam", 33],
      ["drax", 34],
      ["vnm", 30],
      ["nebu", 36],
      ["warm", 36],
      ["valk", 37],
      ["vision", 38],
      ["nova", 33],
      ["ironheart", 43],
      ["spiderham", 39],
      ["spdr", 39],
      ["cyclops", 36],
      ["phoenix", 37],
      ["wolv", 38],
      ["storm", 40],
      ["gambit", 36],
      ["rogue", 36],
      ["psylocke", 35],
      ["angel", 34],
      ["x23", 41],
      ["deadpool", 59],
      ["ncrawler", 39],
      ["magneto", 43],
    ] as const) {
      expect(
        coverage.products.find((pack: { code: string }) => pack.code === code),
      ).toMatchObject({
        faceCount,
        executableFaces: faceCount,
        installedCardClosure: true,
        unsupportedFaceCodes: [],
      });
    }
    const gmw = coverage.products.find(
      (pack: { code: string }) => pack.code === "gmw",
    );
    // Brotherhood of Badoon adds its 14 scenario faces, the seven Ship Command
    // faces and the five Band of Badoon faces. Infiltrate the Museum adds its
    // ten scenario faces, nine Galactic Artifacts and three Menagerie Medley,
    // Escape the Museum its fourteen scenario faces, and Nebula its 17
    // scenario faces, the Power Stone and four Space Pirates faces. The
    // campaign's Market, challenge side schemes and Badoon Headhunter set
    // joined with its official campaign rules.
    expect(gmw).toMatchObject({
      faceCount: 207,
      executableFaces: 207,
    });
    expect(gmw.unsupportedFaceCodes).toEqual([]);
    const gmwPlayerFaces = cards.filter(
      (entry: { pack_code: string; position: number }) =>
        entry.pack_code === "gmw" && entry.position <= 57,
    );
    expect(gmwPlayerFaces).toHaveLength(59);
    for (const entry of gmwPlayerFaces)
      expect(gmw.unsupportedFaceCodes, entry.code).not.toContain(entry.code);
    for (const id of ["groot", "rocket"])
      expect(
        inventory.heroes.find(
          (hero: { id: string }) => hero.id === `gmw:${id}`,
        ),
      ).toMatchObject({
        registeredHeroIds: [id],
        installedCardClosure: true,
        installedUnsupportedDependencies: [],
      });
    for (const id of [
      "stld",
      "gam",
      "drax",
      "vnm",
      "nebu",
      "warm",
      "valk",
      "vision",
    ])
      expect(
        inventory.heroes.find(
          (hero: { id: string }) => hero.id === `${id}:${id}`,
        ),
      ).toMatchObject({
        registeredHeroIds: [id],
        installedCardClosure: true,
        installedUnsupportedDependencies: [],
      });
    const mts = coverage.products.find(
      (pack: { code: string }) => pack.code === "mts",
    );
    // Ebony Maw, Black Order and Armies of Titan add 23 faces, Tower Defense
    // 22, Thanos with the Infinity Gauntlet and Children of Thanos 27, Hela
    // with Legions of Hel and Frost Giants 27, and Loki with Enchantress 21;
    // the campaign set and Odin's King side joined with the official
    // campaign rules.
    expect(mts).toMatchObject({
      faceCount: 213,
      executableFaces: 213,
      installedCardClosure: true,
    });
    expect(mts.unsupportedFaceCodes).toEqual([]);
    const mtsHeroFaces = cards.filter(
      (entry: { pack_code: string; position: number }) =>
        entry.pack_code === "mts" && entry.position <= 70,
    );
    expect(mtsHeroFaces).toHaveLength(72);
    for (const entry of mtsHeroFaces)
      expect(mts.unsupportedFaceCodes, entry.code).not.toContain(entry.code);
    for (const id of ["spectrum", "warlock"])
      expect(
        inventory.heroes.find(
          (hero: { id: string }) => hero.id === `mts:${id}`,
        ),
      ).toMatchObject({
        registeredHeroIds: [id],
        installedCardClosure: true,
        installedUnsupportedDependencies: [],
      });
    for (const [pack, hero] of [
      ["cyclops", "cyclops"],
      ["phoenix", "phoenix"],
      ["wolv", "wolverine"],
      ["storm", "storm"],
      ["gambit", "gambit"],
      ["rogue", "rogue"],
      ["psylocke", "psylocke"],
      ["angel", "angel"],
      ["next_evol", "cable"],
      ["next_evol", "domino"],
      ["x23", "x23"],
      ["deadpool", "deadpool"],
      ["aoa", "bishop"],
      ["aoa", "magik"],
      ["iceman", "iceman"],
      ["jubilee", "jubilee"],
      ["ncrawler", "nightcrawler"],
      ["magneto", "magneto"],
      ["aos", "maria_hill"],
      ["aos", "nick_fury"],
      ["fne", "daredevil"],
      ["fne", "echo"],
      ["cw", "tigra"],
      ["cw", "hulkling"],
      ["silk", "silk"],
      ["bp", "black_panther_shuri"],
      ["falcon", "falcon"],
      ["winter", "winter_soldier"],
    ])
      expect(
        inventory.heroes.find(
          (entry: { id: string }) => entry.id === `${pack}:${hero}`,
        ),
      ).toMatchObject({
        registeredHeroIds: [hero],
        installedCardClosure: true,
        installedUnsupportedDependencies: [],
      });
    expect(MODULES).toHaveLength(131);
    expect(MODULES.map((module) => module.id)).toEqual(
      expect.arrayContaining([
        "temporal",
        "mot",
        "anachronauts",
        "black_order",
        "armies_of_titan",
        "children_of_thanos",
        "legions_of_hel",
        "frost_giants",
        "enchantress",
        "deathstrike",
        "shadow_king",
        "exodus",
        "reavers",
        "sauron",
        "arcade",
        "crazy_gang",
        "hellfire",
        "exper_weapon",
        "hydra_assault",
        "weap_master",
        "hydra_patrol",
        "band_of_badoon",
        "menagerie_medley",
        "space_pirates",
        "kree_militant",
      ]),
    );
    expect(coverage.executableFaces).toBe(4625);
    expect(coverage.unsupportedFaces).toBe(0);
    expect(coverage.dedicatedFaces).toBe(4187);
    expect(coverage.registeredHeroIds).toHaveLength(71);
    for (const [id, faces] of [
      ["elektra", 40],
      ["iron_fist", 34],
    ] as const) {
      expect(coverage.registeredHeroIds).toContain(id);
      expect(
        coverage.products.find((p: { code: string }) => p.code === id),
      ).toMatchObject({
        faceCount: faces,
        executableFaces: faces,
        unsupportedFaceCodes: [],
        installedCardClosure: true,
      });
    }
    const mutant = coverage.products.find(
      (pack: { code: string }) => pack.code === "mut_gen",
    );
    // The campaign's cards and the Future Past set complete the box.
    expect(mutant).toMatchObject({
      faceCount: 224,
      executableFaces: 224,
      installedCardClosure: true,
    });
    expect(mutant.unsupportedFaceCodes).toEqual([]);
    for (const id of ["colossus", "shadowcat"])
      expect(
        inventory.heroes.find(
          (hero: { id: string }) => hero.id === `mut_gen:${id}`,
        ),
      ).toMatchObject({
        registeredHeroIds: [id],
        installedCardClosure: true,
        installedUnsupportedDependencies: [],
      });
    for (const id of ["hawkeye", "spider_woman"]) {
      expect(
        coverage.registeredHeroes.some(
          (hero: { id: string }) => hero.id === id,
        ),
      ).toBe(true);
      expect(
        inventory.heroes.find(
          (hero: { id: string }) => hero.id === `trors:${id}`,
        ).installedCardClosure,
      ).toBe(true);
    }
    expect(goblin.automationCertification).toContain(
      "registration_closure_only",
    );
    expect(coverage.scope).toContain(
      "does not certify the full imported collection",
    );
    for (const face of coverage.faces)
      expect(face.executable, face.code).toBe(hasExecutableScript(face.code));
    for (const code of coverage.dedicatedCodes)
      expect(byCode.has(code), code).toBe(true);
    const hulk = inventory.heroes.find(
      (hero: { id: string }) => hero.id === "hlk:hulk",
    );
    expect(hulk.registeredHeroIds).toEqual(["hulk"]);
    expect(hulk.installedCardClosure).toBe(true);
    expect(hulk.compiledCardClosure).toBe(false);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "mutagen_formula",
      ).registered,
    ).toBe(true);
  });
  it("closes Civil War part one: Iron Man, the Registration main schemes and four modular sets", () => {
    const products = inventory.installedRegistryCoverage.products;
    const civilWar = products.find(
      (pack: { code: string }) => pack.code === "cw",
    );
    expect(civilWar).toMatchObject({
      faceCount: 234,
      // Part one's 51 faces, part two's 27, part three's 45, part four's
      // 29, Tigra's 26 and Hulkling's 30, each with their starter deck's
      // aspect and basic cards; competitive mode's 26.
      executableFaces: 234,
      installedCardClosure: true,
    });
    const sets = [
      "iron_man_leader",
      "registration",
      "mighty_avengers",
      "the_initiative",
      "maria_hill_modular",
      "dangerous_recruits",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(51);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_iron_man",
      )?.registered ?? true,
    ).toBe(true);
  });
  it("closes Civil War part two: Captain Marvel and the Cape-Killer, Martial Law, Heroes for Hire and Paladin modular sets", () => {
    const sets = [
      "captain_marvel_leader",
      "cape_killer",
      "martial_law",
      "heroes_for_hire",
      "paladin",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(31);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_captain_marvel",
      )?.registered ?? true,
    ).toBe(true);
    for (const set of sets.slice(1))
      expect(
        inventory.installedRegistryCoverage.registeredModules.some(
          (module: { id: string }) => module.id === set,
        ),
        set,
      ).toBe(true);
  });
  it("closes Civil War part three: Captain America, the Resistance main schemes and the New Avengers, Secret Avengers, Namor and Atlanteans modular sets", () => {
    const sets = [
      "captain_america_leader",
      "resistance",
      "new_avengers",
      "secret_avengers",
      "namor_modular",
      "atlanteans",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(49);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_captain_america",
      )?.registered ?? true,
    ).toBe(true);
    for (const set of sets.slice(2))
      expect(
        inventory.installedRegistryCoverage.registeredModules.some(
          (module: { id: string }) => module.id === set,
        ),
        set,
      ).toBe(true);
  });
  it("closes Civil War part four: Spider-Woman and the Spider-Man, Defenders, Hell's Kitchen and Cloak and Dagger modular sets", () => {
    const sets = [
      "spider_woman_leader",
      "spider_man_modular",
      "defenders",
      "hells_kitchen",
      "cloak_and_dagger_modular",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(33);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_spider_woman",
      )?.registered ?? true,
    ).toBe(true);
    for (const set of sets.slice(1))
      expect(
        inventory.installedRegistryCoverage.registeredModules.some(
          (module: { id: string }) => module.id === set,
        ),
        set,
      ).toBe(true);
  });
  it("closes Synthezoid Smackdown part one: She-Hulk, its Registration main schemes and the S.H.I.E.L.D. Ops, Thunderbolts, Taskmaster and Deadly Duo modular sets", () => {
    const synthezoid = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "synthezoid",
    );
    expect(synthezoid).toMatchObject({
      faceCount: 88,
      // Part one's 33 faces and part two's 37; competitive mode's 18.
      executableFaces: 88,
      installedCardClosure: true,
    });
    const sets = [
      "she_hulk_leader",
      "synthezoid_registration",
      "shield_ops",
      "thunderbolts_modular",
      "taskmaster_modular",
      "deadly_duo",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(37);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_she_hulk",
      )?.registered ?? true,
    ).toBe(true);
    for (const set of sets.slice(2))
      expect(
        inventory.installedRegistryCoverage.registeredModules.some(
          (module: { id: string }) => module.id === set,
        ),
        set,
      ).toBe(true);
  });
  it("closes Synthezoid Smackdown part two: Vision, his Resistance main schemes and the Young Avengers, Scarlet Twins, Moon Knight and Royal Guard modular sets", () => {
    const sets = [
      "vision_leader",
      "synthezoid_resistance",
      "young_avengers",
      "scarlet_twins",
      "moon_knight_modular",
      "royal_guard",
    ];
    const faces = cards.filter((entry: { set_code?: string }) =>
      sets.includes(entry.set_code || ""),
    );
    expect(faces).toHaveLength(41);
    for (const entry of faces as { code: string }[])
      expect(hasExecutableScript(entry.code), entry.code).toBe(true);
    expect(
      inventory.scenarioSets.find(
        (scenario: { id: string }) => scenario.id === "cw_vision",
      )?.registered ?? true,
    ).toBe(true);
    for (const set of sets.slice(2))
      expect(
        inventory.installedRegistryCoverage.registeredModules.some(
          (module: { id: string }) => module.id === set,
        ),
        set,
      ).toBe(true);
  });
  it("closes Silk's hero pack: Silk, her nemesis set, her starter deck, the pack's other aspect cards and the Growing Strong modular set", () => {
    const silk = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "silk",
    );
    expect(silk).toMatchObject({
      faceCount: 39,
      executableFaces: 39,
      installedCardClosure: true,
    });
    expect(silk.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (module: { id: string }) => module.id === "growing_strong",
      ),
    ).toMatchObject({
      faceCodes: GROWING_STRONG_CODES,
      installedCardClosure: true,
    });
    expect(
      inventory.heroes.find((hero: { id: string }) => hero.id === "silk:silk"),
    ).toMatchObject({
      registeredHeroIds: ["silk"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of SILK_ALL_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Black Panther (Shuri)'s hero pack: her nemesis set, her starter deck, the pack's other aspect cards and the Extreme Risk modular set", () => {
    const bp = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "bp",
    );
    expect(bp).toMatchObject({
      faceCount: 43,
      executableFaces: 43,
      installedCardClosure: true,
    });
    expect(bp.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (module: { id: string }) => module.id === "extreme_risk",
      ),
    ).toMatchObject({
      faceCodes: EXTREME_RISK_CODES,
      installedCardClosure: true,
    });
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "bp:black_panther_shuri",
      ),
    ).toMatchObject({
      registeredHeroIds: ["black_panther_shuri"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of [...BPS_ALL_SCRIPT_CODES, ...EXTREME_RISK_CODES])
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Falcon's hero pack: his nemesis set, his starter deck, the pack's other aspect cards and the Techno modular set", () => {
    const falcon = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "falcon",
    );
    expect(falcon).toMatchObject({
      faceCount: 43,
      executableFaces: 43,
      installedCardClosure: true,
    });
    expect(falcon.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (module: { id: string }) => module.id === "techno",
      ),
    ).toMatchObject({
      faceCodes: TECHNO_CODES,
      installedCardClosure: true,
    });
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "falcon:falcon",
      ),
    ).toMatchObject({
      registeredHeroIds: ["falcon"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of [...FALCON_ALL_SCRIPT_CODES, ...TECHNO_CODES])
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Winter Soldier's hero pack: his nemesis set, his starter deck, the pack's other cards and the Whiteout modular set", () => {
    const winter = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "winter",
    );
    expect(winter).toMatchObject({
      faceCount: 38,
      executableFaces: 38,
      installedCardClosure: true,
    });
    expect(winter.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (module: { id: string }) => module.id === "whiteout",
      ),
    ).toMatchObject({
      faceCodes: WHITEOUT_CODES,
      installedCardClosure: true,
    });
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "winter:winter_soldier",
      ),
    ).toMatchObject({
      registeredHeroIds: ["winter_soldier"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of [...WINTER_ALL_SCRIPT_CODES, ...WHITEOUT_CODES])
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Wonder Man's hero pack: his nemesis set, his starter deck and the pack's other cards", () => {
    const wonder = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "wonder_man",
    );
    expect(wonder).toMatchObject({
      faceCount: 35,
      executableFaces: 35,
      installedCardClosure: true,
    });
    expect(wonder.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "wonder_man:wonder_man",
      ),
    ).toMatchObject({
      registeredHeroIds: ["wonder_man"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of WONDER_ALL_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Hercules's hero pack: his labor and gift decks, his nemesis set, his starter deck, the pack's other cards and the All Versus All modular set", () => {
    const hercules = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "hercules",
    );
    expect(hercules).toMatchObject({
      faceCount: 46,
      executableFaces: 46,
      installedCardClosure: true,
    });
    expect(hercules.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (module: { id: string }) => module.id === "all_versus_all",
      ),
    ).toMatchObject({
      faceCodes: ALL_VERSUS_ALL_CODES,
      installedCardClosure: true,
    });
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "hercules:hercules",
      ),
    ).toMatchObject({
      registeredHeroIds: ["hercules"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of [...HERCULES_ALL_SCRIPT_CODES, ...ALL_VERSUS_ALL_CODES])
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Luke Cage's hero pack: his nemesis set, his starter deck and the pack's other cards", () => {
    const luke = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "luke_cage",
    );
    expect(luke).toMatchObject({
      faceCount: 38,
      executableFaces: 38,
      installedCardClosure: true,
    });
    expect(luke.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "luke_cage:luke_cage",
      ),
    ).toMatchObject({
      registeredHeroIds: ["luke_cage"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of LUKE_CAGE_ALL_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes Jessica Jones's hero pack: her nemesis set, her starter deck and the pack's other cards", () => {
    const jj = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "jj",
    );
    expect(jj).toMatchObject({
      faceCount: 43,
      executableFaces: 43,
      installedCardClosure: true,
    });
    expect(jj.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "jj:jessica_jones",
      ),
    ).toMatchObject({
      registeredHeroIds: ["jessica_jones"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
    for (const code of JESSICA_JONES_ALL_SCRIPT_CODES)
      expect(hasExecutableScript(code), code).toBe(true);
  });
  it("closes the Age of Apocalypse hero slice, Standard III, Unus, Four Horsemen, Apocalypse, Dark Beast, En Sabah Nur and both complete retail Hero Packs", () => {
    const products = inventory.installedRegistryCoverage.products;
    const apocalypse = products.find(
      (pack: { code: string }) => pack.code === "aoa",
    );
    expect(apocalypse).toMatchObject({
      faceCount: 220,
      executableFaces: 220,
      installedCardClosure: true,
    });
    // Unus with the Infinites and Dystopian Nightmare sets fills positions
    // 59 to 74; Standard III and the other scenarios remain.
    const unusFaces = new Set<string>([
      ...UNUS_SCRIPT_CODES,
      ...INFINITES_CODES,
      ...DYSTOPIAN_NIGHTMARE_CODES,
    ]);
    expect(unusFaces.size).toBe(17);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            entry.position > 58 &&
            entry.position <= 74,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...unusFaces].sort());
    // Four Horsemen with the Hounds set fills positions 81 to 100.
    const horsemenFaces = new Set<string>([
      ...FOUR_HORSEMEN_SCRIPT_CODES,
      ...HOUNDS_CODES,
    ]);
    expect(horsemenFaces.size).toBe(25);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            entry.position > 80 &&
            entry.position <= 100,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...horsemenFaces].sort());
    // Apocalypse with the Dark Riders set fills positions 101 to 117. The
    // Prelates are the reverse sides of positions 179 to 183, whose Overseer
    // fronts belong to the campaign.
    const apocalypseFaces = new Set<string>([
      ...APOCALYPSE_SCRIPT_CODES,
      ...DARK_RIDERS_CODES,
    ]);
    expect(apocalypseFaces.size).toBe(22);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            entry.position > 100 &&
            entry.position <= 117,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...apocalypseFaces].sort());
    // Dark Beast with the Savage Land, Genosha and Blue Moon sets fills
    // positions 118 to 146.
    const darkBeastFaces = new Set<string>([
      ...DARK_BEAST_SCRIPT_CODES,
      ...SAVAGE_LAND_CODES,
      ...GENOSHA_CODES,
      ...BLUE_MOON_CODES,
    ]);
    expect(darkBeastFaces.size).toBe(30);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            entry.position > 117 &&
            entry.position <= 146,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...darkBeastFaces].sort());
    // En Sabah Nur with the Celestial Tech and Clan Akkaba sets fills
    // positions 147 to 163, and Apocalypse's three stage cards 184 to 186.
    const enSabahNurFaces = new Set<string>([
      ...EN_SABAH_NUR_SCRIPT_CODES,
      ...CELESTIAL_TECH_CODES,
      ...CLAN_AKKABA_CODES,
    ]);
    expect(enSabahNurFaces.size).toBe(28);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            ((entry.position > 146 && entry.position <= 163) ||
              (entry.position >= 184 && entry.position <= 186)),
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...enSabahNurFaces].sort());
    // Standard III fills positions 75 to 80.
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aoa" &&
            entry.position >= 75 &&
            entry.position <= 80,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...STANDARD_III_CODES].sort());
    const prelates = new Set<string>(PRELATE_CODES);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number; set_code: string }) =>
            entry.pack_code === "aoa" &&
            entry.position >= 179 &&
            entry.position <= 183 &&
            entry.set_code === "prelates",
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...prelates].sort());
    // The campaign's 26 faces (positions 164 to 183 but the Prelates) have
    // the campaign's rules.
    const campaignFaces = cards
      .filter(
        (entry: { pack_code: string; position: number; code: string }) =>
          entry.pack_code === "aoa" &&
          entry.position > 163 &&
          !(entry.position >= 184 && entry.position <= 186) &&
          !prelates.has(entry.code),
      )
      .map((entry: { code: string }) => entry.code)
      .sort();
    expect(campaignFaces).toEqual([...AOA_SCRIPT_CODES].sort());
    expect(apocalypse.unsupportedFaceCodes).toEqual([]);
    for (const code of [
      "45075a",
      "45080",
      "45081a",
      "45101a",
      "45118",
      "45147a",
      "45163",
      "45184c",
      "45179b",
    ])
      expect(apocalypse.unsupportedFaceCodes).not.toContain(code);
    for (const [code, count] of [
      ["iceman", 33],
      ["jubilee", 41],
    ] as const)
      expect(
        products.find((pack: { code: string }) => pack.code === code),
      ).toMatchObject({
        faceCount: count,
        executableFaces: count,
        unsupportedFaceCodes: [],
        installedCardClosure: true,
      });
  });
  it("closes all 81 Trickster Takeover faces: Enchantress, God of Lies and the Trickster Magic set", () => {
    const coverage = inventory.installedRegistryCoverage;
    const trickster = coverage.products.find(
      (pack: { code: string }) => pack.code === "tt",
    );
    expect(trickster).toMatchObject({
      faceCount: 81,
      executableFaces: 81,
      unsupportedFaceCodes: [],
      installedCardClosure: true,
    });
    const faces = new Set<string>([
      ...ENCHANTRESS_CODES,
      ...TRICKSTER_MAGIC_CODES,
      ...GOD_OF_LIES_CODES,
    ]);
    expect(faces.size).toBe(81);
    expect(
      cards
        .filter((entry: { pack_code: string }) => entry.pack_code === "tt")
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...faces].sort());
    for (const code of faces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    for (const id of ["enchantress_villain", "god_of_lies"])
      expect(
        coverage.registeredScenarios.find(
          (entry: { id: string }) => entry.id === id,
        ),
        id,
      ).toBeTruthy();
    expect(
      coverage.registeredModules.find(
        (entry: { id: string }) => entry.id === "trickster_magic",
      ),
    ).toMatchObject({ faceCount: 7, installedCardClosure: true });
  });
  it("closes all 148 fifth-batch source faces and every Agents of SHIELD scenario: Black Widow, Batroc, M.O.D.O.K., Thunderbolts and Baron Zemo", () => {
    const coverage = inventory.installedRegistryCoverage;
    const shield = coverage.products.find(
      (pack: { code: string }) => pack.code === "aos",
    );
    expect(shield).toMatchObject({
      faceCount: 221,
      executableFaces: 221,
      installedCardClosure: true,
    });
    // Black Widow with the A.I.M. Abduction and A.I.M. Science sets fills
    // positions 64 to 85.
    const blackWidowFaces = new Set<string>([
      ...BLACK_WIDOW_VILLAIN_CODES,
      ...AIM_ABDUCTION_CODES,
      ...AIM_SCIENCE_CODES,
    ]);
    expect(blackWidowFaces.size).toBe(23);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aos" &&
            entry.position >= 64 &&
            entry.position <= 85,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...blackWidowFaces].sort());
    for (const code of blackWidowFaces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    // Batroc with the Batroc's Brigade set fills positions 86 to 102.
    const batrocFaces = new Set<string>([
      ...BATROC_CODES,
      ...BATROCS_BRIGADE_CODES,
    ]);
    expect(batrocFaces.size).toBe(22);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aos" &&
            entry.position >= 86 &&
            entry.position <= 102,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...batrocFaces].sort());
    for (const code of batrocFaces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    // M.O.D.O.K. with the Scientist Supreme set fills positions 103 to 128.
    const modokFaces = new Set<string>([
      ...MODOK_CODES,
      ...SCIENTIST_SUPREME_CODES,
    ]);
    expect(modokFaces.size).toBe(32);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aos" &&
            entry.position >= 103 &&
            entry.position <= 128,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...modokFaces].sort());
    for (const code of modokFaces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    // Thunderbolts with the six Elite Thunderbolt sets fills positions 129
    // to 164.
    const thunderboltsFaces = new Set<string>([
      ...THUNDERBOLTS_CODES,
      ...ELITE_THUNDERBOLT_CODES,
    ]);
    expect(thunderboltsFaces.size).toBe(39);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aos" &&
            entry.position >= 129 &&
            entry.position <= 164,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...thunderboltsFaces].sort());
    for (const code of thunderboltsFaces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    // Baron Zemo with the S.H.I.E.L.D. and Executive Board sets and the
    // evidence fills positions 165 to 193.
    const zemoFaces = new Set<string>(ZEMO_CODES);
    expect(zemoFaces.size).toBe(39);
    expect(
      cards
        .filter(
          (entry: { pack_code: string; position: number }) =>
            entry.pack_code === "aos" && entry.position >= 165,
        )
        .map((entry: { code: string }) => entry.code)
        .sort(),
    ).toEqual([...zemoFaces].sort());
    for (const code of zemoFaces)
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    expect(shield.unsupportedFaceCodes).toEqual([]);
    const slice = cards.filter(
      (entry: { pack_code: string; position: number }) =>
        ["ncrawler", "magneto"].includes(entry.pack_code) ||
        (entry.pack_code === "aos" && entry.position <= 63),
    );
    expect(slice).toHaveLength(148);
    for (const face of slice)
      expect(
        audited.get(face.code)?.installedRegistry.executable,
        face.code,
      ).toBe(true);
    // These eleven source faces were executable in the batch-four audit.
    const alreadyRegistered = new Set([
      "48019",
      "48023",
      "48024",
      "48025",
      "49011",
      "49024",
      "49025",
      "49026",
      "50025",
      "50026",
      "50027",
    ]);
    expect(
      slice.filter(
        (entry: { code: string }) => !alreadyRegistered.has(entry.code),
      ),
    ).toHaveLength(137);
    const laterModularFaces = coverage.registeredModules
      .filter((module: { id: string }) =>
        [
          "exper_weapon",
          "hydra_assault",
          "weap_master",
          "hydra_patrol",
        ].includes(module.id),
      )
      .flatMap((module: { faceCodes: string[] }) => module.faceCodes);
    expect(
      coverage.executableFaces -
        laterModularFaces.length -
        16 -
        18 -
        17 -
        18 -
        22 -
        // Brotherhood of Badoon, Ship Command and Band of Badoon.
        26 -
        // Infiltrate the Museum, Galactic Artifacts and Menagerie Medley.
        22 -
        // Escape the Museum.
        14 -
        // Nebula, Power Stone and Space Pirates.
        22 -
        // Ronan the Accuser and Kree Militants.
        20 -
        // Ebony Maw, Black Order and Armies of Titan.
        23 -
        // Tower Defense.
        22 -
        // Thanos, the Infinity Gauntlet and Children of Thanos.
        27 -
        // Hela, Legions of Hel and Frost Giants.
        27 -
        // Loki and Enchantress.
        21 -
        // The Wrecking Crew.
        60 -
        // The Once and Future Kang, Temporal, Master of Time, Anachronauts.
        58 -
        // The Hood, Standard II and Expert II.
        26 -
        // The Hood's nine modular sets; Armored Guard was already native.
        46 -
        // Sandman, City in Chaos and Down to Earth.
        22 -
        // Venom and Symbiotic Strength.
        19 -
        // Mysterio, Personal Nightmare and Whispers of Paranoia.
        21 -
        // The Sinister Six and Guerrilla Tactics.
        27 -
        // Venom Goblin and Goblin Gear.
        24 -
        // Osborn Tech and Sinister Assault.
        12 -
        // Kree Fanatic.
        5 -
        // MojoMania's Crime, Fantasy and Western genre sets.
        17 -
        // MojoMania's Horror, Sci-Fi and Sitcom genre sets.
        19 -
        // Melee in the Mojo-seum: MaGog.
        15 -
        // Across the Mojoverse: Spiral.
        14 -
        // MojoMania: Mojo and Longshot.
        16 -
        // NeXt Evolution: Morlock Siege, Military Grade and Mutant Slayers.
        43 -
        // NeXt Evolution: On the Run and Nasty Boys.
        18 -
        // NeXt Evolution: Juggernaut, Hope Summers and Black Tom Cassidy.
        20 -
        // NeXt Evolution: Mister Sinister and his three superpower sets.
        32 -
        // NeXt Evolution: Stryfe, Extreme Measures and Mutant Insurrection.
        30 -
        // Age of Apocalypse: Unus, Infinites and Dystopian Nightmare.
        17 -
        // Age of Apocalypse: Four Horsemen and Hounds.
        25 -
        // Age of Apocalypse: Apocalypse, the Prelates and Dark Riders.
        27 -
        // Age of Apocalypse: Dark Beast, Savage Land, Genosha and Blue Moon.
        30 -
        // Age of Apocalypse: En Sabah Nur, Celestial Tech and Clan Akkaba.
        28 -
        // Age of Apocalypse: Standard III.
        7 -
        // Agents of S.H.I.E.L.D.: Black Widow, A.I.M. Abduction and A.I.M.
        // Science.
        23 -
        // Agents of S.H.I.E.L.D.: Batroc and Batroc's Brigade.
        22 -
        // Agents of S.H.I.E.L.D.: M.O.D.O.K. and Scientist Supreme.
        32 -
        // Agents of S.H.I.E.L.D.: Thunderbolts and the six Elite Thunderbolt
        // sets.
        39 -
        // Agents of S.H.I.E.L.D.: Baron Zemo, S.H.I.E.L.D., the Executive
        // Board and the evidence.
        39 -
        // Trickster Takeover: Enchantress and Trickster Magic.
        44 -
        // Trickster Takeover: God of Lies.
        37 -
        // Fear No Evil, part one: The Getaway, Art Museum Heist, Bullseye,
        // Electro, Hammerhead, Cops, Drive and The Owl.
        62 -
        // Fear No Evil, part two: Stop the Presses!, Purple Man, Typhoid
        // Mary, Tombstone and Tracksuit Mafia.
        46 -
        // Fear No Evil, part three: The Raft Breakout and Disasters.
        15 -
        // Fear No Evil, part three: Protection Racket.
        13 -
        // Fear No Evil, part four: Kingpin.
        23 -
        // Fear No Evil's heroes: Daredevil, his justice and basic cards and
        // the Chance Encounter reprint.
        36 -
        // Echo, her protection and basic cards and the Powerful Punch and
        // Superpower Training reprints.
        28 -
        // Civil War, part one: Iron Man, the Registration main schemes,
        // Mighty Avengers, The Initiative, Maria Hill and Dangerous Recruits.
        47 -
        // Civil War, part two: Captain Marvel, Cape-Killer, Martial Law,
        // Heroes for Hire and Paladin.
        27 -
        // Civil War, part three: Captain America, the Resistance main
        // schemes, New Avengers, Secret Avengers, Namor and Atlanteans.
        45 -
        // Civil War, part four: Spider-Woman, Spider-Man, Defenders, Hell's
        // Kitchen and Cloak and Dagger.
        29 -
        // Civil War's Tigra, her nemesis set and her starter deck's aspect
        // and basic cards, with four reprints.
        26 -
        // Civil War's Hulkling, his nemesis set and his starter deck's
        // protection and basic cards, with five reprints.
        30 -
        // Synthezoid Smackdown, part one: She-Hulk, the Registration main
        // schemes, S.H.I.E.L.D. Ops, Thunderbolts, Taskmaster and Deadly Duo,
        // with two reprints.
        33 -
        // Synthezoid Smackdown, part two: Vision, the Resistance main
        // schemes, Young Avengers, Scarlet Twins, Moon Knight and Royal
        // Guard, with three reprints.
        37 -
        // Silk, her nemesis set, her starter deck's protection and basic
        // cards and the pack's other aspect cards, with three reprints.
        32 -
        // Silk's pack: the Growing Strong modular set.
        4 -
        // Black Panther (Shuri), her nemesis set, her starter deck's justice
        // and basic cards and the pack's other aspect cards, with two
        // reprints.
        35 -
        // Black Panther (Shuri)'s pack: the Extreme Risk modular set.
        4 -
        // Falcon, his nemesis set, his starter deck's leadership and basic
        // cards and the pack's other aspect cards, with three reprints.
        34 -
        // Falcon's pack: the Techno modular set.
        5 -
        // Winter Soldier, his nemesis set, his starter deck's aggression and
        // basic cards and the pack's other cards, with two reprints.
        28 -
        // Winter Soldier's pack: the Whiteout modular set.
        4 -
        // Wonder Man, his nemesis set, his starter deck's justice and basic
        // cards and the pack's other cards, with a reprint.
        34 -
        // Hercules, his labor and gift decks, his nemesis set, his starter
        // deck's leadership and basic cards and the pack's other cards, with
        // five reprints.
        37 -
        // Hercules's pack: the All Versus All modular set.
        5 -
        // Luke Cage, his nemesis set, his starter deck's leadership and basic
        // cards and the pack's other cards, with a reprint.
        34 -
        // Jessica Jones, her nemesis set, her starter deck's justice and
        // basic cards and the pack's other cards, with four reprints.
        43 -
        // The Rise of Red Skull campaign's Hydra Campaign and Expert
        // Campaign Set cards.
        16 -
        // The Galaxy's Most Wanted campaign's Market, challenge and Badoon
        // Headhunter cards.
        43 -
        // The Mad Titan's Shadow campaign's set and Odin's King side.
        20 -
        // The Sinister Motives campaign's cards.
        25 -
        // The NeXt Evolution campaign's cards and Hope Summers.
        20 -
        // The Mutant Genesis campaign's cards and the Future Past set.
        34 -
        // The Age of Apocalypse campaign's cards.
        26 -
        // The Fear No Evil campaign's cards.
        12 -
        // Civil War's competitive mode.
        44 -
        // Elektra and Iron Fist, including the Core resource reprints.
        74 -
        2135,
    ).toBe(137);
    expect(MODULES.slice(24, 26).map((module) => module.id)).toEqual([
      "crazy_gang",
      "hellfire",
    ]);
    // Linked allies and Nick's reversible suit remain native dependencies even
    // when the immutable import has no supplementary-map entry for Linked.
    for (const code of [
      "49033",
      "49034",
      "49035",
      "49036",
      "50024",
      "50035a",
      "50035b",
    ])
      expect(audited.get(code)?.installedRegistry.executable, code).toBe(true);
    expect(coverage.campaignSupport).toEqual([
      "aoa",
      "aos",
      "fne",
      "gmw",
      "mojo",
      "mts",
      "mut_gen",
      "next_evol",
      "sm",
      "trors",
    ]);
  });
  it("closes both NeXt Evolution hero sections, all five scenarios and the campaign", () => {
    const next = inventory.installedRegistryCoverage.products.find(
      (pack: { code: string }) => pack.code === "next_evol",
    );
    expect(next).toMatchObject({
      faceCount: 235,
      executableFaces: 235,
      installedCardClosure: true,
      unsupportedFaceCodes: [],
    });
    // Morlock Siege with its Military Grade and Mutant Slayers sets, and On
    // the Run with Nasty Boys.
    const morlockFaces = new Set<string>([
      ...MORLOCK_SIEGE_SCRIPT_CODES,
      ...MILITARY_GRADE_CODES,
      ...MUTANT_SLAYERS_CODES,
    ]);
    expect(morlockFaces.size).toBe(43);
    const onTheRunFaces = new Set<string>([
      ...ON_THE_RUN_SCRIPT_CODES,
      ...NASTY_BOYS_CODES,
    ]);
    expect(onTheRunFaces.size).toBe(18);
    // Juggernaut with the Hope Summers and Black Tom Cassidy sets.
    const juggernautFaces = new Set<string>([
      ...JUGGERNAUT_SCRIPT_CODES,
      ...HOPE_SUMMERS_CODES,
      ...BLACK_TOM_CODES,
    ]);
    expect(juggernautFaces.size).toBe(20);
    // Mister Sinister with the Flight, Super Strength and Telepathy sets.
    const sinisterFaces = new Set<string>([
      ...MISTER_SINISTER_SCRIPT_CODES,
      ...FLIGHT_CODES,
      ...SUPER_STRENGTH_CODES,
      ...TELEPATHY_CODES,
    ]);
    expect(sinisterFaces.size).toBe(32);
    // Stryfe with the Extreme Measures and Mutant Insurrection sets.
    const stryfeFaces = new Set<string>([
      ...STRYFE_SCRIPT_CODES,
      ...EXTREME_MEASURES_CODES,
      ...MUTANT_INSURRECTION_CODES,
    ]);
    expect(stryfeFaces.size).toBe(30);
    const heroFaces = cards.filter(
      (entry: { pack_code: string; position: number }) =>
        entry.pack_code === "next_evol" && entry.position <= 69,
    );
    expect(heroFaces).toHaveLength(71);
    for (const entry of heroFaces) {
      expect(next.unsupportedFaceCodes, entry.code).not.toContain(entry.code);
      expect(
        audited.get(entry.code)?.installedRegistry.executable,
        entry.code,
      ).toBe(true);
    }
    // Pouches keeps its declarative resource registration; the campaign's
    // other faces and Hope Summers (40204) have dedicated rules.
    expect(audited.get("40196")?.installedRegistry).toMatchObject({
      executable: true,
      mechanism: "declarative",
    });
    const campaignFaces = cards.filter(
      (entry: { pack_code: string; position: number; code: string }) =>
        entry.pack_code === "next_evol" &&
        entry.position > 69 &&
        entry.code !== "40196" &&
        !morlockFaces.has(entry.code) &&
        !onTheRunFaces.has(entry.code) &&
        !juggernautFaces.has(entry.code) &&
        !sinisterFaces.has(entry.code) &&
        !stryfeFaces.has(entry.code),
    );
    expect(campaignFaces).toHaveLength(20);
    for (const entry of campaignFaces)
      expect(
        audited.get(entry.code)?.installedRegistry.executable,
        entry.code,
      ).toBe(true);
    expect(MODULES.map((module) => module.id)).not.toContain("dreadpool");
  });
  it("retains the independent nine-card Inheritors closure beside the complete Spider-Ham pack", () => {
    const codes = [
      "30030",
      "30031",
      "30032",
      "30033",
      "30034",
      "30035",
      "30036",
      "30037",
      "30038",
    ];
    const source = cards.filter(
      (entry: { set_code?: string }) => entry.set_code === "inheritors",
    );
    expect(source.map((entry: { code: string }) => entry.code)).toEqual(codes);
    expect(
      source.reduce(
        (n: number, entry: { quantity: number }) => n + entry.quantity,
        0,
      ),
    ).toBe(9);
    for (const code of codes) {
      const record = audited.get(code);
      if (!record) throw new Error(`Missing audited Inheritors face ${code}`);
      expect(record.installedRegistry).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
        compilerStatus: "unsupported",
      });
      expect(EXPLICIT_CARD_SCRIPTS.has(code), code).toBe(true);
    }
    expect(MODULES.filter((module) => module.id === "inheritors")).toEqual([
      { id: "inheritors", name: "The Inheritors", difficulty: 5 },
    ]);
    expect(
      MODULES.filter((module) =>
        ["inheritors", "ironspider_sinister"].includes(module.id),
      ).map((module) => module.id),
    ).toEqual(["inheritors", "ironspider_sinister"]);
    const pack = inventory.installedRegistryCoverage.products.find(
      (entry: { code: string }) => entry.code === "spiderham",
    );
    expect(pack).toMatchObject({
      faceCount: 39,
      executableFaces: 39,
      installedCardClosure: true,
    });
    expect(pack.unsupportedFaceCodes).toEqual([]);
    expect(
      inventory.heroes.find(
        (hero: { id: string }) => hero.id === "spiderham:spiderham",
      ),
    ).toMatchObject({
      registeredHeroIds: ["spiderham"],
      installedCardClosure: true,
      installedUnsupportedDependencies: [],
    });
  });
  it("records selectable modular closure and all four original Experimental Weapons cards", () => {
    const coverage = inventory.installedRegistryCoverage;
    expect(coverage.registeredModuleIds).toEqual(
      MODULES.map((module) => module.id).sort(),
    );
    expect(coverage.registeredModules).toHaveLength(131);
    for (const module of coverage.registeredModules) {
      const source = cards
        .filter(
          (entry: { faction_code: string; set_code: string }) =>
            entry.faction_code === "encounter" && entry.set_code === module.id,
        )
        .map((entry: { code: string }) => entry.code)
        .sort();
      expect(module.faceCodes, module.id).toEqual(source);
      expect(module.faceCount, module.id).toBe(source.length);
      expect(module.unsupportedFaceCodes, module.id).toEqual(
        source.filter((code: string) => !hasExecutableScript(code)),
      );
      expect(module.installedCardClosure, module.id).toBe(true);
    }
    const codes = ["04072", "04073", "04074", "04075"];
    const source = cards.filter(
      (entry: { set_code: string }) => entry.set_code === "exper_weapon",
    );
    expect(source.map((entry: { code: string }) => entry.code).sort()).toEqual(
      codes,
    );
    expect(
      source.every(
        (entry: { pack_code: string; quantity: number }) =>
          entry.pack_code === "trors" && entry.quantity === 1,
      ),
    ).toBe(true);
    expect(MODULES[26]?.id).toBe("exper_weapon");
    expect(
      coverage.registeredModules.find(
        (module: { id: string }) => module.id === "exper_weapon",
      ),
    ).toMatchObject({
      name: "Experimental Weapons",
      faceCount: 4,
      faceCodes: codes,
      unsupportedFaceCodes: [],
      installedCardClosure: true,
    });
    for (const code of codes) {
      expect(EXPLICIT_CARD_SCRIPTS.has(code), code).toBe(true);
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    }
    expect(inventory.sourceHashes["src/game/experimental-weapons.ts"]).toMatch(
      /^[a-f0-9]{64}$/,
    );
  });
  it("closes all three remaining Rise of Red Skull modules with their original physical quantities", () => {
    const expected = [
      ["hydra_assault", ["04145", "04146", "04147"], [3, 2, 1]],
      ["weap_master", ["04148", "04149", "04150", "04151"], [1, 1, 2, 1]],
      ["hydra_patrol", ["04152", "04153", "04154"], [2, 3, 1]],
    ] as const;
    expect(MODULES.slice(27, 30).map((module) => module.id)).toEqual(
      expected.map(([id]) => id),
    );
    let faces = 0;
    let physical = 0;
    for (const [id, codes, quantities] of expected) {
      const source = cards
        .filter((entry: { set_code: string }) => entry.set_code === id)
        .sort((a: { code: string }, b: { code: string }) =>
          a.code.localeCompare(b.code),
        );
      expect(
        source.map((entry: { code: string }) => entry.code),
        id,
      ).toEqual(codes);
      expect(
        source.map((entry: { quantity: number }) => entry.quantity),
        id,
      ).toEqual(quantities);
      expect(
        source.every(
          (entry: { pack_code: string }) => entry.pack_code === "trors",
        ),
        id,
      ).toBe(true);
      expect(
        inventory.installedRegistryCoverage.registeredModules.find(
          (module: { id: string }) => module.id === id,
        ),
      ).toMatchObject({
        faceCount: codes.length,
        faceCodes: [...codes],
        unsupportedFaceCodes: [],
        installedCardClosure: true,
      });
      for (const code of codes) {
        expect(EXPLICIT_CARD_SCRIPTS.has(code), code).toBe(true);
        expect(audited.get(code)?.installedRegistry, code).toMatchObject({
          executable: true,
          mechanism: "dedicated-module",
        });
      }
      faces += codes.length;
      physical += quantities.reduce<number>(
        (sum, quantity) => sum + quantity,
        0,
      );
    }
    expect(faces).toBe(10);
    expect(physical).toBe(17);
    const newCodes = new Set<string>(
      expected.flatMap(([, codes]) => [...codes]),
    );
    const retainedExecutable = inventory.cards
      .filter(
        (entry: AuditedCard) =>
          entry.installedRegistry.executable &&
          !(entry.code >= "04076" && entry.code <= "04144") &&
          !badoonCodes.has(entry.code) &&
          !laterProductCodes.has(entry.code) &&
          !newCodes.has(entry.code) &&
          !(
            entry.code >= "04058" &&
            entry.code <= "04071" &&
            entry.code !== "04066"
          ),
      )
      .map((entry: AuditedCard) => entry.code)
      .sort();
    expect(retainedExecutable).toHaveLength(2276);
    expect(
      createHash("sha256").update(retainedExecutable.join("\n")).digest("hex"),
    ).toBe("280993fb6807622a1e4f2d8e7e00e4bb9969c0fd74e0a0a33c84aaab5a34cae2");
    expect(inventory.sourceHashes["src/game/red-skull-modules.ts"]).toMatch(
      /^[a-f0-9]{64}$/,
    );
    const product = inventory.installedRegistryCoverage.products.find(
      (entry: { code: string }) => entry.code === "trors",
    );
    // The campaign's sixteen cards (04155–04166) joined with its official
    // campaign rules.
    expect(product).toMatchObject({
      faceCount: 181,
      executableFaces: 181,
    });
    expect(product.unsupportedFaceCodes).toEqual([]);
    for (const entry of cards.filter(
      (entry: { pack_code: string; code: string }) =>
        entry.pack_code === "trors" && entry.code >= "04155",
    ))
      expect(
        audited.get(entry.code)?.installedRegistry.executable,
        entry.code,
      ).toBe(true);
    expect(inventory.installedRegistryCoverage.campaignSupport).toEqual([
      "aoa",
      "aos",
      "fne",
      "gmw",
      "mojo",
      "mts",
      "mut_gen",
      "next_evol",
      "sm",
      "trors",
    ]);
  });
  it("registers exactly the Crossbones scenario while preserving every prior executable face", () => {
    const source = cards.filter(
      (entry: { set_code: string }) => entry.set_code === "crossbones",
    );
    const codes = new Set<string>(
      source.map((entry: { code: string }) => entry.code),
    );
    expect(codes.size).toBe(17);
    for (const code of codes) {
      expect(EXPLICIT_CARD_SCRIPTS.has(code), code).toBe(true);
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    }
    const retained = inventory.cards
      .filter(
        (entry: AuditedCard) =>
          entry.installedRegistry.executable &&
          !(entry.code >= "04076" && entry.code <= "04144") &&
          !badoonCodes.has(entry.code) &&
          !laterProductCodes.has(entry.code) &&
          (!codes.has(entry.code) || entry.code === "04066"),
      )
      .map((entry: AuditedCard) => entry.code)
      .sort();
    expect(retained).toHaveLength(2286);
    expect(createHash("sha256").update(retained.join("\n")).digest("hex")).toBe(
      "ea2fc0b75068a1f7044abbe840aafcad024d8aea3d2ffe6dc96baaf1537440cb",
    );
    expect(
      inventory.installedRegistryCoverage.registeredScenarioIds,
    ).toHaveLength(65);
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "venom_goblin",
      ),
    ).toMatchObject({
      codes: ["27113", "27114", "27115"],
      schemes: ["27118a"],
      defaultModule: "goblin_gear",
      fixedSets: ["symbiotic_strength"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "sinister_six",
      ),
    ).toMatchObject({
      schemes: ["27100b", "27101b"],
      moduleCount: 0,
      fixedSets: ["guerrilla_tactics"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "mysterio",
      ),
    ).toMatchObject({
      codes: ["27084", "27085", "27086"],
      schemes: ["27087b", "27088b"],
      defaultModule: "whispers_of_paranoia",
      fixedSets: ["personal_nightmare"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "venom",
      ),
    ).toMatchObject({
      codes: ["27073", "27074", "27075"],
      schemes: ["27076b"],
      defaultModule: "down_to_earth",
      moduleCount: 1,
      defaultModules: ["down_to_earth"],
      fixedSets: ["symbiotic_strength"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredModules.find(
        (entry: { id: string }) => entry.id === "symbiotic_strength",
      ),
    ).toMatchObject({ faceCount: 6, unsupportedFaceCodes: [] });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "sandman",
      ),
    ).toMatchObject({
      codes: ["27061", "27062", "27063"],
      schemes: ["27064b"],
      defaultModule: "down_to_earth",
      moduleCount: 1,
      defaultModules: ["down_to_earth"],
      fixedSets: ["city_in_chaos"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredModules
        .filter((entry: { id: string }) =>
          ["city_in_chaos", "down_to_earth"].includes(entry.id),
        )
        .map(
          (entry: { faceCodes: string[]; unsupportedFaceCodes: string[] }) => [
            entry.faceCodes.length,
            entry.unsupportedFaceCodes.length,
          ],
        ),
    ).toEqual([
      [4, 0],
      [5, 0],
    ]);
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "the_hood",
      ),
    ).toMatchObject({
      codes: ["24001", "24002", "24003"],
      schemes: ["24004b", "24005b", "24006b"],
      defaultModule: "streets_of_mayhem",
      moduleCount: 7,
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "kang",
      ),
    ).toMatchObject({
      codes: ["11001", "11034"],
      schemes: ["11007b"],
      defaultModule: "temporal",
      moduleCount: 1,
      defaultModules: ["temporal"],
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "the_wrecking_crew",
      ),
    ).toMatchObject({
      codes: ["07002", "07003"],
      schemes: ["07001b"],
      defaultModule: "",
      moduleCount: 0,
      defaultModules: [],
    });
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "crossbones",
      ),
    ).toMatchObject({
      codes: ["04058", "04059", "04060"],
      schemes: ["04061b", "04062b", "04063b"],
      defaultModule: "hydra_assault",
      moduleCount: 3,
      defaultModules: ["hydra_assault", "weap_master", "legions_of_hydra"],
      fixedSets: [],
      reservedSets: ["exper_weapon"],
    });
    expect(inventory.sourceHashes["src/game/crossbones.ts"]).toMatch(
      /^[a-f0-9]{64}$/,
    );
    expect(inventory.installedRegistryCoverage.campaignSupport).toEqual([
      "aoa",
      "aos",
      "fne",
      "gmw",
      "mojo",
      "mts",
      "mut_gen",
      "next_evol",
      "sm",
      "trors",
    ]);
  });
  it("registers the complete Red Skull scenario while preserving the previous 2,355 executable faces", () => {
    const codes = [
      "04125",
      "04126",
      "04127",
      "04128a",
      "04128b",
      "04129a",
      "04129b",
      "04130",
      "04131",
      "04132",
      "04133",
      "04134",
      "04135",
      "04136",
      "04137",
      "04138",
      "04139",
      "04140",
      "04141",
      "04142",
      "04143",
      "04144",
    ];
    const source = cards.filter(
      (entry: { set_code: string }) => entry.set_code === "red_skull",
    );
    expect(source.map((entry: { code: string }) => entry.code).sort()).toEqual(
      codes,
    );
    expect(
      source
        .filter((entry: { code: string }) => !entry.code.endsWith("b"))
        .reduce(
          (count: number, entry: { quantity: number }) =>
            count + entry.quantity,
          0,
        ),
    ).toBe(28);
    for (const code of codes) {
      expect(EXPLICIT_CARD_SCRIPTS.has(code), code).toBe(true);
      expect(audited.get(code)?.installedRegistry, code).toMatchObject({
        executable: true,
        mechanism: "dedicated-module",
      });
    }
    const retained = inventory.cards
      .filter(
        (entry: AuditedCard) =>
          entry.installedRegistry.executable &&
          !codes.includes(entry.code) &&
          !badoonCodes.has(entry.code) &&
          !laterProductCodes.has(entry.code),
      )
      .map((entry: AuditedCard) => entry.code)
      .sort();
    expect(retained).toHaveLength(2355);
    expect(createHash("sha256").update(retained.join("\n")).digest("hex")).toBe(
      "2544d53831d10806923660e7cc4b2681efcec978fc933bd59f783916f3604f31",
    );
    expect(
      inventory.installedRegistryCoverage.registeredScenarios.find(
        (entry: { id: string }) => entry.id === "red_skull",
      ),
    ).toMatchObject({
      codes: ["04125", "04126", "04127"],
      schemes: ["04128b", "04129b"],
      defaultModule: "hydra_assault",
      moduleCount: 2,
      defaultModules: ["hydra_assault", "hydra_patrol"],
      fixedSets: [],
      reservedSets: [],
    });
    expect(inventory.sourceHashes["src/game/red-skull.ts"]).toMatch(
      /^[a-f0-9]{64}$/,
    );
    expect(inventory.installedRegistryCoverage.campaignSupport).toEqual([
      "aoa",
      "aos",
      "fne",
      "gmw",
      "mojo",
      "mts",
      "mut_gen",
      "next_evol",
      "sm",
      "trors",
    ]);
  });
  it("records live compiler outcomes separately from inventory and whole-game certification", () => {
    const coverage = inventory.compilerCoverage;
    expect(coverage.total).toBe(cards.length);
    expect(coverage.native + coverage.declarative + coverage.unsupported).toBe(
      cards.length,
    );
    expect(coverage.faces).toHaveLength(cards.length);
    expect(coverage.scope).toContain("Neither compiled-card closure");
    for (const record of inventory.cards) {
      expect(record.compiler.code).toBe(record.code);
      expect(["supported", "unsupported"]).toContain(record.compiler.status);
      if (record.compiler.status === "unsupported")
        expect(record.compiler.reason).toBeTruthy();
    }
    for (const hero of inventory.heroes) {
      expect(hero.automationCertification).toBe(
        "requires_dedicated_rules_and_integration_evidence",
      );
      expect(hero.compiledCardClosure).toBe(
        hero.compilerUnsupportedDependencies.length === 0,
      );
    }
  });
  it("accounts for every imported face exactly once without implying playability", () => {
    expect(inventory.interpretation.inventoryOnly).toBe(true);
    expect(inventory.cards).toHaveLength(cards.length);
    expect(audited.size).toBe(cards.length);
    expect([...audited.keys()].sort()).toEqual([...byCode.keys()].sort());
    expect(inventory.summary.faces).toBe(4625);
    expect(inventory.summary.products).toBe(65);
    expect(inventory.summary.heroes).toBe(71);
    expect(inventory.importSnapshot).toMatchObject({
      asOf: "2026-11-26",
      provenanceFile: "src/data/catalog-provenance.json",
    });
    expect(
      inventory.cards.every((card: { baseline: string }) =>
        ["native_core_baseline", "imported_requires_implementation"].includes(
          card.baseline,
        ),
      ),
    ).toBe(true);
  });

  it("pins data and runtime hashes so the checked inventory cannot silently drift", () => {
    expect(Object.keys(inventory.sourceHashes)).toHaveLength(211);
    for (const [file, expected] of Object.entries(inventory.sourceHashes)) {
      const actual = createHash("sha256")
        .update(
          readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(
            /\r\n/g,
            "\n",
          ),
        )
        .digest("hex");
      expect(actual, file).toBe(expected);
    }
  });

  it("records runtime rules corrections without rewriting the imported printing", () => {
    const runtime = new Map(CATALOG_CARDS.map((card) => [card.code, card]));
    for (const code of ["08001a", "08009"]) {
      const correction = inventory.runtimeRuleCorrections.find(
        (entry: { code: string }) => entry.code === code,
      );
      expect(correction).toMatchObject({
        code,
        reference: "FFG Rules Reference 1.8, p. 66",
      });
      expect(correction.importedText).toContain(
        "After you trigger the ability",
      );
      expect(correction.runtimeText).toContain("After you resolve the ability");
      expect(correction.runtimeText).not.toContain(
        "After you trigger the ability",
      );
      expect(correction.url).toContain("#page=66");
      expect(normalizeRules(runtime.get(code)?.text)).toBe(
        correction.runtimeText,
      );
      expect(normalizeRules((byCode.get(code) as { text: string }).text)).toBe(
        correction.importedText,
      );
    }
    const eros = inventory.runtimeRuleCorrections.find(
      (entry: { code: string }) => entry.code === "22011",
    );
    expect(eros).toMatchObject({
      code: "22011",
      reference: "FFG Rules Reference 1.8, p. 67",
    });
    expect(eros.url).toContain("#page=67");
    expect(eros.importedText).toContain("confuse a minion for each");
    expect(eros.runtimeText).toContain(
      "for each [mental] resource you used to pay for him, choose a minion and confuse it",
    );
    expect(normalizeRules(runtime.get("22011")?.text)).toBe(eros.runtimeText);
    expect(normalizeRules((byCode.get("22011") as { text: string }).text)).toBe(
      eros.importedText,
    );
    const steelFist = inventory.runtimeRuleCorrections.find(
      (entry: { code: string }) => entry.code === "32008",
    );
    expect(steelFist).toMatchObject({
      code: "32008",
      reference: "FFG Rules Reference 1.8, p. 67",
    });
    expect(steelFist.url).toContain("#page=67");
    expect(steelFist.importedText).not.toContain("(attack)");
    expect(steelFist.runtimeText).toContain("Hero Action (attack):");
    expect(normalizeRules(runtime.get("32008")?.text)).toBe(
      steelFist.runtimeText,
    );
    for (const file of [
      "src/game/black-widow.ts",
      "src/game/doctor-strange.ts",
      "src/game/wasp.ts",
      "src/game/wasp-pack.ts",
      "src/game/quicksilver.ts",
      "src/game/quicksilver-pack.ts",
      "src/game/scarlet-witch.ts",
      "src/game/scarlet-witch-pack.ts",
      "src/game/groot.ts",
      "src/game/rocket.ts",
      "src/game/gmw-player-pack.ts",
      "src/game/star-lord.ts",
      "src/game/gamora.ts",
      "src/game/star-lord-pack.ts",
      "src/game/gamora-pack.ts",
      "src/game/drax.ts",
      "src/game/drax-pack.ts",
      "src/game/venom.ts",
      "src/game/venom-pack.ts",
      "src/game/spectrum.ts",
      "src/game/warlock.ts",
      "src/game/mts-player-pack.ts",
      "src/game/nebula.ts",
      "src/game/nebula-pack.ts",
      "src/game/war-machine.ts",
      "src/game/war-machine-pack.ts",
      "src/game/valkyrie.ts",
      "src/game/valkyrie-pack.ts",
      "src/game/vision.ts",
      "src/game/vision-pack.ts",
      "src/game/armadillo.ts",
      "src/game/zzzax.ts",
      "src/game/inheritors.ts",
      "src/game/spider-ham.ts",
      "src/game/spider-ham-pack.ts",
      "src/game/spdr.ts",
      "src/game/spdr-pack.ts",
      "src/game/ironspider-sinister.ts",
      "src/game/colossus.ts",
      "src/game/shadowcat.ts",
      "src/game/cyclops.ts",
      "src/game/phoenix.ts",
      "src/game/wolverine.ts",
      "src/game/storm.ts",
      "src/game/gambit.ts",
      "src/game/rogue.ts",
      "src/game/psylocke.ts",
      "src/game/angel.ts",
      "src/game/cable.ts",
      "src/game/domino.ts",
      "src/game/x23.ts",
      "src/game/deadpool.ts",
      "src/game/player-side-schemes.ts",
      "src/game/mutant-genesis-player-pack.ts",
      "src/game/sabretooth.ts",
      "src/game/brotherhood.ts",
      "src/game/mystique.ts",
      "src/game/master-mold.ts",
      "src/game/mansion-attack.ts",
      "src/game/card-definitions.ts",
      "src/game/printed-card-metadata.ts",
      "src/game/expansion-errata.ts",
      "src/game/reveal-window.ts",
      "src/game/payment.ts",
      "src/game/team.ts",
      "src/game/review.ts",
      "src/game/lookahead.ts",
      "src/game/types.ts",
    ])
      expect(inventory.sourceHashes[file], file).toMatch(/^[a-f0-9]{64}$/);
  });

  it("links every ability block back to its source card", () => {
    const abilities = new Map(
      inventory.abilityBlocks.map((ability: { id: string }) => [
        ability.id,
        ability,
      ]),
    );
    for (const card of inventory.cards) {
      for (const id of card.abilityIds) {
        expect((abilities.get(id) as { codes: string[] }).codes).toContain(
          card.code,
        );
      }
    }
  });

  it("keeps multi-form identities and actual setup/supplementary dependencies", () => {
    expect(inventory.heroes).toHaveLength(71);
    expect(
      new Set(inventory.heroes.map((hero: { id: string }) => hero.id)).size,
    ).toBe(71);
    const ironheart = inventory.heroes.find(
      (hero: { id: string }) => hero.id === "ironheart:ironheart",
    );
    expect(ironheart.identityCodes).toHaveLength(6);
    const spdr = inventory.heroes.find(
      (hero: { id: string }) => hero.id === "spdr:spdr",
    );
    expect(spdr.starterDependencyCodes).toEqual(
      expect.arrayContaining(["31001a", "31001b", "31002a", "31002b"]),
    );
    const strange = inventory.heroes.find(
      (hero: { id: string }) => hero.id === "drs:doctor_strange",
    );
    expect(strange.requiredMechanics).toContain("special_decks");
    expect(strange.starterDependencyCodes).toEqual(
      expect.arrayContaining(["09032", "09033", "09034", "09035", "09036"]),
    );
    expect(
      inventory.heroes.filter(
        (hero: { name: string }) => hero.name === "Black Panther",
      ),
    ).toHaveLength(2);
  });

  it("rejects partial event interpretation and a global trigger mistaken for self entrance", () => {
    expect(candidatePatterns(byCode.get("03002")!)).toContain(
      "simple_self_entrance_ally",
    );
    expect(candidatePatterns(byCode.get("52033")!)).not.toContain(
      "simple_self_entrance_ally",
    );
    expect(candidatePatterns(byCode.get("01013")!)).not.toContain(
      "simple_attack_event",
    );
    expect(candidatePatterns(byCode.get("60040a")!)).toEqual([]);
    expect(
      printedKeywords({ text: "Hero Action: This attack gains overkill." }),
    ).not.toContain("Overkill");
    expect(
      printedKeywords({
        text: "While in this form, ignore the guard and patrol keywords.",
      }),
    ).toEqual([]);
  });

  it("distinguishes mechanical scaling, amplification and deck metadata in reprint keys", () => {
    const base = { ...(byCode.get("01054") as object) };
    expect(semanticFingerprint(base)).not.toBe(
      semanticFingerprint({ ...base, cost_per_hero: true }),
    );
    expect(semanticFingerprint(base)).not.toBe(
      semanticFingerprint({ ...base, health_per_hero: true }),
    );
    expect(semanticFingerprint(base)).not.toBe(
      semanticFingerprint({ ...base, scheme_amplify: 1 }),
    );
    expect(semanticFingerprint(base)).not.toBe(
      semanticFingerprint({ ...base, deck_options: [{ aspect: "justice" }] }),
    );
    expect(semanticFingerprint(base)).toBe(
      semanticFingerprint({
        ...base,
        code: "reprint",
        quantity: 2,
        position: 99,
        image_url: "different",
      }),
    );
  });

  it("retains unimplemented structural rule types and concrete hard dependencies", () => {
    const mechanics = (code: string) =>
      (audited.get(code) as { mechanics: string[] }).mechanics;
    expect(mechanics("60001a")).toEqual(
      expect.arrayContaining([
        "special_decks",
        "copying_play_permissions",
        "interrupt_replacement",
      ]),
    );
    expect(mechanics("60037a")).toContain("cards_under");
    expect(mechanics("62001b")).toContain("status_cards");
    expect(mechanics("33001a")).toContain("structured_deck_rules");
    expect(mechanics("55041")).toContain("printed_scaling");
    expect(inventory.summary.types.environment).toBe(108);
    expect(inventory.summary.types.player_side_scheme).toBe(40);
    expect(inventory.summary.types.leader).toBe(24);
    expect(inventory.campaignProducts).toHaveLength(10);
    // The nine story campaigns and MojoMania are implemented: The
    // Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow,
    // Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse,
    // Agents of S.H.I.E.L.D. and Fear No Evil.
    for (const product of inventory.campaignProducts)
      expect(product.status, product.code).toBe("official_campaign_rules");
  });
});
