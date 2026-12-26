import players from "../data/core-player.json" with { type: "json" };
import encounters from "../data/core-encounter.json" with { type: "json" };
import catalog from "../data/catalog-cards.json" with { type: "json" };
import type { Card, Piece } from "./types.js";
import { mechanicalSignature } from "./scripts/compiler.js";

const fingerprint = mechanicalSignature;
const originals = [...players, ...encounters] as Card[];
const originalCodes = new Set(originals.map((card) => card.code));
const fingerprints = new Map(
  originals.map((card) => [fingerprint(card), card.code]),
);
const aliases = new Map<string, string>();
// Exact non-Core reprints share an installed native handler while their
// physical cards retain the actual printing code.
const nativeAliases = new Map<string, string>([
  ["63027", "60031"],
  ["48017", "32014"],
  ["48022", "38018"],
  ["50047", "08011"],
  ["50048", "08012"],
  ["50049", "27043"],
  ["50053", "06031"],
  ["50057", "27055"],
  ["49023", "16024"],
  ["50021", "27047"],
  ["46017", "16043"],
  ["46021", "12024"],
  ["46022", "15031"],
  ["46023", "13024"],
  ["47020", "38019"],
  ["40052", "30014"],
  ["40055", "30019"],
  ["43027", "05023"],
  ["38013", "09020"],
  ["38015", "05014"],
  ["38017", "32018"],
  ["33017", "06032"],
  ["31018", "05017"],
  ["34019", "15014"],
  ["34024", "05033"],
  ["32015", "15030"],
  ["32016", "13033"],
  ["32046", "10015"],
  ["32051", "21022"],
  // Fear No Evil: Chance Encounter, Powerful Punch and Superpower Training.
  ["60025", "26034"],
  ["60051", "32014"],
  ["60056", "40059"],
  // Civil War: Spider-Girl, Suppressing Fire, "Bring It!" and Audacity.
  ["56011", "04040"],
  ["56018", "21046"],
  ["56014", "46014"],
  ["56015", "19030"],
  // Civil War: Brother Voodoo, The Night Nurse, Taunt, Preservation and
  // Assess the Situation.
  ["56042", "09012"],
  ["56044", "09019"],
  ["56048", "42016"],
  ["56051", "21064"],
  ["56053", "12033"],
  // Synthezoid Smackdown: Rapid Response and Justice Like Lightning.
  ["57015", "56110"],
  ["57020", "56089"],
  // Synthezoid Smackdown: Teenage Superheroes, Young Avengers and
  // Atlanteans.
  ["57058", "56076"],
  ["57059", "57016"],
  ["57071", "56166"],
  // Silk: Not Today!, Spider-Man and Across the Spider-Verse.
  ["52015", "38016"],
  ["52022", "27049"],
  ["52023", "27018"],
  // Black Panther (Shuri): Sonic Rifle and Build Support.
  ["51020", "20015"],
  ["51026", "40027"],
  // Falcon: Adam Warlock, Cloud 9 and The Power of Flight.
  ["53014", "17011"],
  ["53016", "29014"],
  ["53028", "42022"],
  // Winter Soldier: One by One and Nick Fury, Sr.
  ["54015", "28014"],
  ["54021", "50054"],
  // Wonder Man: Bombs Away.
  ["58017", "42029"],
  ["59021", "06032"],
  ["59022", "40018"],
  ["59027", "31023"],
  ["59032", "58034"],
  ["59034", "08023"],
  // Iron Fist reprints.
  ["64015", "26018"],
  ["64017", "09019"],
  ["64024", "62023"],
  // Luke Cage: Innovation.
  ["62016", "21058"],
  // Jessica Jones: Lay Down the Law, Lay the Trap and Determination; her
  // pack's Unbreakable Bond (the original printing) shares the handler
  // installed with Luke Cage's pack's.
  ["61018", "12031"],
  ["61021", "41016"],
  ["61022", "21052"],
  ["61027", "62024"],
]);
for (const card of catalog as Card[]) {
  const canonical = fingerprints.get(fingerprint(card));
  if (canonical && !originalCodes.has(card.code))
    aliases.set(card.code, canonical);
}
/** Rules identity only. A piece always retains its actual printing's code. */
export function rulesCode(
  card: string | Pick<Piece, "code"> | null | undefined,
): string {
  const code = typeof card === "string" ? card : card?.code || "";
  return nativeAliases.get(code) || aliases.get(code) || code;
}
export function hasCoreScript(card: string | Pick<Piece, "code">): boolean {
  return originalCodes.has(rulesCode(card));
}
export const CORE_SCRIPT_REPRINTS = Object.fromEntries(aliases);
export const NATIVE_SCRIPT_REPRINTS = Object.fromEntries(nativeAliases);
