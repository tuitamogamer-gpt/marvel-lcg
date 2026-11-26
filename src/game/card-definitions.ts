// Pure card definitions and physical type overlays: no rules or registry imports.
import { expansionErrata } from "./expansion-errata.js";
import { printedCardMetadata } from "./printed-card-metadata.js";
import playerData from "../data/core-player.json" with { type: "json" };
import encounterData from "../data/core-encounter.json" with { type: "json" };
import errata from "../data/core-errata.json" with { type: "json" };
import catalogData from "../data/catalog-cards.json" with { type: "json" };
import type { Card, Piece } from "./types.js";

// Keep the downloaded snapshots intact; official corrections survive data syncs.
export const CARDS = ([...playerData, ...encounterData] as Card[]).map((c) => {
  const correction = errata.find((e) => e.code === c.code);
  if (correction)
    return {
      ...c,
      text: correction.text,
      errata: { reference: correction.reference, url: correction.url },
    };
  const text = c.text?.replace(
    /(Surge\.? )<i>\([^<]*additional encounter card[^<]*\)<\/i>/,
    "$1<i>(When revealed, deal yourself 1 facedown encounter card.)</i>",
  );
  return text !== c.text
    ? {
        ...c,
        text,
        errata: {
          reference: "FFG Rules Reference 1.8, p. 42",
          url: errata[0].url.replace("#page=65", "#page=42"),
        },
      }
    : c;
});
/** Read-only collection: imported cards do not gain rules handlers by being in the database. */
export const CATALOG_CARDS = [
  ...CARDS,
  ...(catalogData as Card[])
    .map(printedCardMetadata)
    .map(expansionErrata)
    .filter((c) => !CARDS.some((core) => core.code === c.code)),
];
export const DB = Object.fromEntries(
  CATALOG_CARDS.map((c) => [c.code, c]),
) as Record<string, Card>;
DB.drone = {
  code: "drone",
  name: "Ultron Drone",
  type_code: "minion",
  faction_code: "encounter",
  quantity: 1,
  position: 0,
  attack: 1,
  scheme: 1,
  health: 1,
  traits: "Drone.",
  text: "Facedown card from your deck. When defeated, return it to your discard pile.",
};
export const card = (piece: Piece | string): Card => {
  const printed = DB[typeof piece === "string" ? piece : piece.code];
  if (typeof piece !== "string" && piece.mariaControlled)
    return {
      ...printed,
      name: "Controlled Innocent",
      subname: undefined,
      faction_code: "",
      cost: undefined,
      resource_energy: 0,
      resource_mental: 0,
      resource_physical: 0,
      resource_wild: 0,
      type_code: "minion",
      text: "",
      traits: "Controlled.",
      attack: 1,
      scheme: 1,
      health: 1,
      attack_star: false,
      scheme_star: false,
      is_unique: false,
    };
  // Reluctant Foe: a hero treated as an Elite minion with SCH equal to its
  // printed THW and a new text box.
  if (typeof piece !== "string" && piece.reluctantFoe)
    return {
      ...printed,
      type_code: "minion",
      faction_code: "encounter",
      text: "Villainous.\n<b>When Defeated</b>: Remove this hero and Reluctant Foe from the game.",
      traits: `${printed.traits || ""} Elite.`.trim(),
      scheme: printed.thwart || 0,
      scheme_star: false,
      cost: undefined,
      resource_energy: 0,
      resource_mental: 0,
      resource_physical: 0,
      resource_wild: 0,
    };
  // Fear No Evil's Black Cat with 4 threat: an ally that takes 2
  // consequential damage after she attacks or thwarts, still villainous.
  if (typeof piece !== "string" && piece.fneCatAlly)
    return {
      ...printed,
      type_code: "ally",
      text: "Villainous.\nWhile there is 4 threat here, treat Black Cat as an ally that takes 2 consequential damage after she attacks or thwarts.",
      thwart: printed.scheme || 0,
      attack_cost: 2,
      thwart_cost: 2,
      cost: undefined,
    };
  if (typeof piece !== "string" && piece.treatedAsAlly)
    return {
      ...printed,
      type_code: "ally",
      text: "",
      traits: `${printed.traits || ""} ${piece.bpsRedeemed ? "Redeemed" : "Controlled"}.`,
      thwart: printed.scheme || 0,
      attack_cost: piece.controlConsequential || 1,
      thwart_cost: piece.controlConsequential || 1,
    };
  return typeof piece !== "string" && piece.treatedAsMinion
    ? {
        ...printed,
        type_code: "minion",
        text: "",
        scheme: printed.thwart || 0,
        // Manipulated Mind keeps the printed traits alone.
        traits: piece.mysterioManipulated
          ? printed.traits || ""
          : piece.fneConverted
            ? `${printed.traits || ""} Influenced.`
            : piece.fneDeceived
              ? `${printed.traits || ""} Deceived.`
              : `${printed.traits || ""} ${piece.helaUndead ? "Undead" : piece.deadpoolMinion ? "Pool" : piece.stormControlled ? (piece.necPossessed ? "Possessed" : "Controlled") : "Enthralled"}.`,
      }
    : printed;
};
