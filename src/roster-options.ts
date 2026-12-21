import { card, HEROES } from "./game/cards";
import { productForCard } from "./game/catalog";
import { matchesSearch, searchTerms, searchText } from "./search";

export const rosterFilters = {
  all: "All heroes",
  easy: "Easy to learn",
  core: "Core set",
  favorites: "Favorites",
};

export const rosterSorts = {
  roster: "Roster order",
  name: "Name A–Z",
  attack: "Highest attack",
  thwart: "Highest thwart",
  defense: "Highest defense",
  health: "Most health",
};

export type RosterFilter = keyof typeof rosterFilters;
export type RosterSort = keyof typeof rosterSorts;
export const statLabels = {
  attack: "ATK",
  thwart: "THW",
  defense: "DEF",
  health: "HP",
};

const entries = HEROES.map((hero) => {
  const face = card(hero.code);
  return {
    hero,
    face,
    text: searchText(
      `${hero.name} ${hero.identity} ${hero.style} ${face.traits || ""} ${productForCard(hero.code)?.name || ""} ${hero.code} ${hero.alter}`,
    ),
  };
});

// Shared names can belong to multiple playable identities.
export function parseFavoriteIds(raw: string | null): Set<string> {
  try {
    const ids: unknown = JSON.parse(raw ?? "[]");
    return new Set(
      Array.isArray(ids)
        ? ids.filter((id) => HEROES.some((hero) => hero.id === id))
        : [],
    );
  } catch {
    return new Set();
  }
}

export function rosterChoices(
  query: string,
  filter: RosterFilter,
  sort: RosterSort,
  favorites: ReadonlySet<string>,
) {
  const terms = searchTerms(query);
  const matches = entries.filter(
    ({ hero, face, text }) =>
      matchesSearch(text, terms) &&
      (filter !== "easy" || hero.complexity === 1) &&
      (filter !== "core" || face.pack_code === "core") &&
      (filter !== "favorites" || favorites.has(hero.id)),
  );
  if (sort === "roster") return matches;
  return matches.sort((a, b) => {
    const byStat =
      sort === "name" ? 0 : (b.face[sort] ?? -1) - (a.face[sort] ?? -1);
    return (
      byStat ||
      a.hero.name.localeCompare(b.hero.name, "en") ||
      a.hero.identity.localeCompare(b.hero.identity, "en")
    );
  });
}
