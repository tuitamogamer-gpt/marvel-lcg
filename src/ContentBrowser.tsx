import { DOCTOR_STRANGE_INVOCATIONS } from "./game/doctor-strange";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cards,
  CheckCircle,
  Columns,
  Eye,
  MagnifyingGlass,
  Package,
  SortAscending,
  Star,
  X,
} from "@phosphor-icons/react";
import { readStorage, writeStorage } from "./browser-storage";
import { ASPECTS, CATALOG_CARDS, card, imageFor, plain } from "./game/cards";
import { deckErrors } from "./game/decks";
import { hasExecutableScript } from "./game/script-registry";
import { matchesSearch, searchTerms, searchText } from "./search";
import {
  heroStarterAspects,
  heroSetupCards,
  heroSupplementaryCards,
} from "./game/hero-runtime";
import {
  CATALOG_HEROES,
  CATALOG_SUMMARY,
  PRODUCTS,
  catalogDeckCodes,
  productForCard,
  productsForDeck,
} from "./game/catalog";
import type { CatalogDeck, Product } from "./game/catalog";
import "./content-browser.css";
import { LocalLibrary } from "./LocalLibrary";
import { localCards } from "./local-library";
import { CompareTray } from "./CompareCards";

const label = (value: string) => value.replaceAll("_", " ");
const releaseDate = (value?: string) =>
  value
    ? new Date(`${value.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Release date not listed";
const cardProducts = new Map(
  CATALOG_CARDS.map((c) => [c.code, productForCard(c.code)]),
);
const heroProductTypes = [
  ...new Set(CATALOG_HEROES.map((h) => h.product.typeLabel)),
];
const cardFactions = [
  ...new Set(CATALOG_CARDS.map((c) => c.faction_code).filter(Boolean)),
].sort();
const cardTypes = [
  ...new Set(CATALOG_CARDS.map((c) => c.type_code).filter(Boolean)),
].sort();
const heroSearchIndex = new Map(
  CATALOG_HEROES.map((hero) => [
    hero.code,
    searchText(
      `${hero.name} ${hero.identity} ${hero.product.name} ${card(hero.code)?.traits || ""}`,
    ),
  ]),
);
// Build the larger text index only when the card library is first opened.
let cardSearchIndex:
  | {
      card: (typeof CATALOG_CARDS)[number];
      name: string;
      text: string;
      supported: boolean;
    }[]
  | undefined;
function indexedCards() {
  return (cardSearchIndex ??= CATALOG_CARDS.map((card) => ({
    card,
    name: searchText(card.name),
    text: searchText(
      `${card.code} ${card.name} ${card.subname || ""} ${card.traits || ""} ${plain(card.text)} ${cardProducts.get(card.code)?.name || ""}`,
    ),
    supported: hasExecutableScript(card),
  })));
}
const HERO_PAGE_SIZE = 14;
const CARD_PAGE_SIZE = 36;
const CARD_FAVORITES = "champions.card-favorites.v1";
function readFavoriteCards(): Set<string> {
  try {
    const codes: unknown = JSON.parse(readStorage(CARD_FAVORITES) ?? "[]");
    return new Set(
      Array.isArray(codes)
        ? codes.filter((code) => cardProducts.has(code))
        : [],
    );
  } catch {
    return new Set();
  }
}

function ProductDetails({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <div className={`product-source ${compact ? "compact" : ""}`}>
      <Package size={compact ? 15 : 19} aria-hidden="true" />
      <div>
        <strong>
          <a href={product.url} target="_blank" rel="noreferrer">
            {product.name}
            <ArrowUpRight size={12} aria-label="Product reference" />
          </a>
        </strong>
        <span>
          {product.typeLabel}
          {product.pack_type_code === "encounter"
            ? " · Free downloadable set"
            : product.soldSeparately
              ? " · Sold separately"
              : " · Included in this product"}
          {!compact &&
            (product.date_release
              ? ` · Released ${releaseDate(product.date_release)}`
              : " · Release date not listed")}
        </span>
      </div>
    </div>
  );
}

export function ProductSource({
  code,
  compact = false,
}: {
  code: string;
  compact?: boolean;
}) {
  const product = productForCard(code);
  return product ? (
    <ProductDetails product={product} compact={compact} />
  ) : null;
}

export function DeckProvenance({
  codes,
  custom = false,
  sourceName,
}: {
  codes: string[];
  custom?: boolean;
  sourceName?: string;
}) {
  const products = productsForDeck(codes);
  return (
    <div className="deck-provenance">
      <span className="small-label">DECK ORIGIN</span>
      <p>
        {sourceName
          ? `Source preconstructed list: ${sourceName}. The products below supply its cards.`
          : custom
            ? "Your saved deck. The products below supply its cards."
            : "App-constructed starter deck. The products below supply its cards; this list may differ from the source preconstructed deck."}
      </p>
      <div className="deck-product-list">
        {products.map((product) => (
          <ProductDetails key={product.code} product={product} compact />
        ))}
      </div>
    </div>
  );
}

function Pagination({
  page,
  count,
  size,
  onChange,
  noun,
}: {
  page: number;
  count: number;
  size: number;
  onChange: (page: number) => void;
  noun: string;
}) {
  const pages = Math.max(1, Math.ceil(count / size));
  return (
    <nav className="catalog-pagination" aria-label={`${noun} pages`}>
      <button
        className="secondary-button"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        aria-label={`Previous ${noun} page`}
      >
        <ArrowLeft size={16} /> Previous
      </button>
      {noun === "card" && pages > 1 ? (
        <label className="catalog-jump">
          <span>Page</span>
          <select
            aria-label="Card page"
            value={page}
            onChange={(event) => onChange(Number(event.target.value))}
          >
            {Array.from({ length: pages }, (_, i) => (
              <option key={i} value={i}>
                {i + 1}
              </option>
            ))}
          </select>
          of {pages}
        </label>
      ) : (
        <span aria-live="polite">
          {count
            ? `${page * size + 1}–${Math.min((page + 1) * size, count)} of ${count}`
            : "0 results"}
        </span>
      )}
      <button
        className="secondary-button"
        disabled={page >= pages - 1}
        onClick={() => onChange(page + 1)}
        aria-label={`Next ${noun} page`}
      >
        Next <ArrowRight size={16} />
      </button>
    </nav>
  );
}

function CatalogArtwork({
  code,
  onInspect,
}: {
  code: string;
  onInspect: (code: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      className="catalog-identity-art"
      data-card-preview={code}
      onClick={() => onInspect(code)}
      aria-label={`Inspect ${card(code)?.name || "identity card"}`}
    >
      {failed ? (
        <span className="catalog-art-fallback">
          <Cards size={36} />
          <b>{card(code)?.name}</b>
          <small>Open card details</small>
        </span>
      ) : (
        <img
          src={imageFor(code)}
          alt={card(code)?.name || "Identity card"}
          width="300"
          height="419"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      <span>
        <Eye size={14} /> Read identity card
      </span>
    </button>
  );
}

function DeckDescription({ deck }: { deck: CatalogDeck }) {
  const constructed =
    /app|constructed/i.test(deck.sourceType) &&
    !/preconstructed/i.test(deck.sourceType);
  return (
    <p className="catalog-deck-description">
      {constructed
        ? "App-constructed starter deck. Its cards come from the products shown below."
        : "Imported preconstructed deck list for this hero’s product."}
      {deck.sourceUrl && (
        <>
          {" "}
          <a
            className="text-link"
            href={deck.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            Deck list source <ArrowUpRight size={13} />
          </a>
        </>
      )}
    </p>
  );
}

function DeckCardList({
  counts,
  setupCards = {},
  onInspect,
  className,
}: {
  counts: Record<string, number>;
  setupCards?: Record<string, number>;
  onInspect: (code: string) => void;
  className: string;
}) {
  return (
    <div className={className}>
      {Object.entries(counts).map(([code, quantity]) => (
        <button
          key={code}
          data-card-preview={code}
          onClick={() => onInspect(code)}
        >
          <span>
            <b>{card(code)?.name || code}</b>
            <small>
              {label(card(code)?.faction_code || "")} ·{" "}
              {productForCard(code)?.name || "Product not listed"}
              {setupCards[code] ? " · Starts in play" : ""}
            </small>
          </span>
          <strong>×{quantity}</strong>
        </button>
      ))}
    </div>
  );
}

export function ContentBrowser({
  initialHeroCode,
  assignedHeroIds,
  onChooseHero,
  onInspect,
}: {
  initialHeroCode: string;
  assignedHeroIds: string[];
  onChooseHero: (
    id: string,
    aspect: string,
    codes?: string[],
    deckName?: string,
  ) => void;
  onInspect: (code: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [productType, setProductType] = useState("all");
  const [productCode, setProductCode] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(0);
  const [heroCode, setHeroCode] = useState(initialHeroCode);
  const [deckId, setDeckId] = useState("");
  const [form, setForm] = useState<"hero" | "alter">("hero");
  const [identityCode, setIdentityCode] = useState("");
  const detailRef = useRef<HTMLElement>(null);
  const filtered = useMemo(() => {
    const terms = searchTerms(query);
    return CATALOG_HEROES.filter(
      (hero) =>
        matchesSearch(heroSearchIndex.get(hero.code) || "", terms) &&
        (productType === "all" || hero.product.typeLabel === productType) &&
        (productCode === "all" || hero.packCode === productCode) &&
        (availability === "all" ||
          hero.automated === (availability === "ready")),
    );
  }, [query, productType, productCode, availability]);
  const hero =
    CATALOG_HEROES.find((h) => h.code === heroCode) || CATALOG_HEROES[0];
  const deck = hero.decks.find((d) => d.id === deckId) || hero.decks[0];
  const codes = deck ? catalogDeckCodes(deck) : [];
  const setupCount = Object.values(deck?.setupCards || {}).reduce(
    (a, b) => a + b,
    0,
  );
  const supplementaryCount = Object.values(
    deck?.supplementaryCards || {},
  ).reduce((a, b) => a + b, 0);
  const nativeSupplementary = heroSupplementaryCards(hero.id);
  const supplementaryReady =
    !supplementaryCount ||
    (hero.id === "doctor_strange" &&
      Object.keys(deck?.supplementaryCards || {}).length ===
        DOCTOR_STRANGE_INVOCATIONS.length &&
      Object.entries(deck?.supplementaryCards || {}).every(
        ([code, count]) =>
          (DOCTOR_STRANGE_INVOCATIONS as readonly string[]).includes(code) &&
          count === 1,
      )) ||
    (hero.id === "ironheart" &&
      Object.keys(deck?.supplementaryCards || {}).length === 2 &&
      Object.entries(deck?.supplementaryCards || {}).every(
        ([code, count]) => ["29002a", "29003a"].includes(code) && count === 1,
      )) ||
    (["storm", "iceman", "daredevil", "hercules", "elektra"].includes(
      hero.id,
    ) &&
      Object.entries(deck?.supplementaryCards || {}).every(
        ([code, count]) => nativeSupplementary[code] === count,
      ) &&
      Object.entries(nativeSupplementary).every(
        ([code, count]) => deck?.supplementaryCards?.[code] === count,
      ));
  const deckSize = deck?.deckSize ?? codes.length - setupCount;
  const deckAspect =
    ASPECTS.find((aspect) => aspect.id === deck?.aspect)?.id ||
    ([
      "spider_woman",
      "gam",
      "warlock",
      "cyclops",
      "cable",
      "maria_hill",
    ].includes(hero.id) && deck?.aspect === "multi"
      ? ASPECTS.find((aspect) => aspect.id === heroStarterAspects(hero.id)[0])
          ?.id
      : undefined);
  const validationErrors =
    hero.automated && deck && deckAspect
      ? deckErrors(hero.id, deckAspect, codes)
      : [];
  const appStarter = deck?.sourceType === "app-starter";
  const nativeSetup = heroSetupCards(hero.id);
  const setupReady =
    !setupCount ||
    ([
      "spectrum",
      "vision",
      "shadowcat",
      "phoenix",
      "wolverine",
      "psylocke",
      "x23",
      "nick_fury",
    ].includes(hero.id) &&
      Object.entries(deck?.setupCards || {}).every(
        ([code, count]) => nativeSetup[code] === count,
      ) &&
      Object.entries(nativeSetup).every(
        ([code, count]) => deck?.setupCards?.[code] === count,
      ));
  const canLaunchDeck = !!(
    hero.automated &&
    deck &&
    deckAspect &&
    !validationErrors.length &&
    setupReady &&
    supplementaryReady
  );
  const fallbackReason =
    !setupReady || !supplementaryReady
      ? "This list requires additional setup or special decks."
      : !deckAspect
        ? "This list requires deckbuilding rules that are not yet available for missions."
        : validationErrors[0];
  const deckAspects = deck?.aspects?.length
    ? deck.aspects.map(label)
    : [label(deck?.aspect || "Hero")];
  const deckProducts = productsForDeck([
    ...codes,
    ...Object.keys(deck?.supplementaryCards || {}),
  ]);
  const assigned = assignedHeroIds.includes(hero.id);
  const shownCode =
    identityCode && hero.identityCodes.includes(identityCode)
      ? identityCode
      : form === "hero"
        ? hero.code
        : hero.alter;
  const heroProducts = PRODUCTS.filter((p) =>
    CATALOG_HEROES.some((h) => h.packCode === p.code),
  );
  const resetFilters = () => {
    setQuery("");
    setProductType("all");
    setProductCode("all");
    setAvailability("all");
    setPage(0);
  };
  return (
    <div className="content-browser">
      <p className="catalog-intro">
        <b>
          {CATALOG_SUMMARY.heroes} heroes across {CATALOG_SUMMARY.products}{" "}
          imported products.
        </b>{" "}
        Explore identities, starter decks and where their cards come from.
      </p>
      <div className="catalog-layout">
        <section className="catalog-roster" aria-label="Browse imported heroes">
          <label className="search-box">
            <MagnifyingGlass size={18} aria-hidden="true" />
            <input
              aria-label="Search heroes and products"
              placeholder="Hero, alter ego or product…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
            />
            {query && (
              <button
                className="icon-button"
                aria-label="Clear hero search"
                onClick={() => {
                  setQuery("");
                  setPage(0);
                }}
              >
                <X size={15} />
              </button>
            )}
          </label>
          <div className="catalog-roster-filters">
            <select
              aria-label="Filter hero product type"
              value={productType}
              onChange={(e) => {
                setProductType(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">All product types</option>
              {heroProductTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter hero product"
              value={productCode}
              onChange={(e) => {
                setProductCode(e.target.value);
                setPage(0);
              }}
            >
              <option value="all">All hero products</option>
              {heroProducts.map((product) => (
                <option key={product.code} value={product.code}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          <label className="catalog-availability-filter">
            Mission availability
            <select
              aria-label="Filter hero availability"
              value={availability}
              onChange={(event) => {
                setAvailability(event.target.value);
                setPage(0);
              }}
            >
              <option value="all">All imported heroes</option>
              <option value="ready">
                Ready for missions (
                {CATALOG_HEROES.filter((hero) => hero.automated).length})
              </option>
              <option value="catalog">Catalog only</option>
            </select>
          </label>
          <span className="catalog-result-count" aria-live="polite">
            {filtered.length} heroes
          </span>
          <div className="catalog-hero-list">
            {filtered
              .slice(page * HERO_PAGE_SIZE, (page + 1) * HERO_PAGE_SIZE)
              .map((h) => (
                <button
                  className={`catalog-hero-row ${h.code === hero.code ? "selected" : ""}`}
                  key={h.code}
                  aria-pressed={h.code === hero.code}
                  onClick={() => {
                    setHeroCode(h.code);
                    setDeckId("");
                    setForm("hero");
                    setIdentityCode("");
                    requestAnimationFrame(() =>
                      detailRef.current?.scrollIntoView({ block: "start" }),
                    );
                  }}
                >
                  <span className="catalog-portrait" aria-hidden="true">
                    <img
                      src={imageFor(h.code)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span>
                    <b>{h.name}</b>
                    <small>{h.identity}</small>
                    <em>{h.product.name}</em>
                  </span>
                  {h.automated ? (
                    <CheckCircle
                      size={17}
                      aria-label="Automated for missions"
                    />
                  ) : (
                    <BookOpen size={17} aria-label="Catalog preview" />
                  )}
                </button>
              ))}
            {!filtered.length && (
              <div className="catalog-empty">
                <p>No matching heroes.</p>
                <button className="text-button" onClick={resetFilters}>
                  Clear filters <X size={14} />
                </button>
              </div>
            )}
          </div>
          <Pagination
            page={page}
            count={filtered.length}
            size={HERO_PAGE_SIZE}
            onChange={setPage}
            noun="hero"
          />
        </section>
        <section
          className="catalog-hero-detail"
          aria-label={`${hero.name} product and deck`}
          ref={detailRef}
        >
          <div className="catalog-detail-heading">
            <span className="small-label">HERO DOSSIER</span>
            <h3>{hero.name}</h3>
            <p>{hero.identity}</p>
          </div>
          <ProductDetails product={hero.product} />
          <div className="catalog-identity-section">
            <div>
              <CatalogArtwork
                key={shownCode}
                code={shownCode}
                onInspect={onInspect}
              />
              <div
                className="catalog-form-switch"
                role="group"
                aria-label="Identity side"
              >
                <button
                  aria-pressed={shownCode === hero.code}
                  onClick={() => {
                    setForm("hero");
                    setIdentityCode("");
                  }}
                >
                  Hero
                </button>
                <button
                  aria-pressed={shownCode === hero.alter}
                  onClick={() => {
                    setForm("alter");
                    setIdentityCode("");
                  }}
                >
                  Alter ego
                </button>
              </div>
              {hero.identityCodes.length > 2 && (
                <select
                  className="catalog-identity-select"
                  aria-label="Choose identity form"
                  value={shownCode}
                  onChange={(e) => setIdentityCode(e.target.value)}
                >
                  {hero.identityCodes.map((code) => (
                    <option key={code} value={code}>
                      {card(code)?.name}
                      {card(code)?.subname
                        ? ` · ${card(code).subname}`
                        : ""} · {label(card(code)?.type_code || "identity")}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="catalog-mission-status">
              <span
                className={`catalog-status ${hero.automated ? "automated" : ""}`}
              >
                {hero.automated ? (
                  <CheckCircle size={16} />
                ) : (
                  <BookOpen size={16} />
                )}
                {hero.automated
                  ? "Ready for automated missions"
                  : "Imported · rules automation pending"}
              </span>
              <p>
                {hero.automated
                  ? "This hero’s identity, signature set, obligation and nemesis are supported. Each deck list is checked before mission setup."
                  : "The identity and deck list are available to explore. This hero’s abilities and expansion cards are not yet automated for missions."}
              </p>
              {hero.automated && (
                <button
                  className="primary-button"
                  disabled={assigned}
                  onClick={() =>
                    canLaunchDeck
                      ? onChooseHero(
                          hero.id,
                          deckAspect!,
                          appStarter ? undefined : [...codes],
                          appStarter ? undefined : deck.name,
                        )
                      : onChooseHero(hero.id, hero.aspect || "")
                  }
                >
                  {assigned
                    ? "Already assigned to another seat"
                    : canLaunchDeck
                      ? `Choose ${hero.name} for mission`
                      : `Choose ${hero.name} with app starter`}{" "}
                  {!assigned && <ArrowRight size={16} />}
                </button>
              )}
              {hero.automated && (
                <small className="catalog-default-deck-note">
                  {canLaunchDeck
                    ? appStarter
                      ? "Mission setup uses the app starter deck shown below."
                      : `Mission setup will load this exact ${deckSize}-card source preconstructed list.`
                    : `The displayed source list cannot launch yet. ${fallbackReason || "This deck is not ready for the rules engine."} Mission setup can use this hero’s default app starter deck.`}
                </small>
              )}
            </div>
          </div>
          <div className="catalog-deck-heading">
            <Cards size={20} />
            <h4>STARTER DECK</h4>
          </div>
          {hero.decks.length > 1 && (
            <select
              className="catalog-deck-select"
              aria-label="Choose starter deck"
              value={deck?.id || ""}
              onChange={(e) => setDeckId(e.target.value)}
            >
              {hero.decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
          {deck ? (
            <>
              <div className="catalog-deck-title">
                <b>{deck.name}</b>
                <span>
                  {deckSize} cards in deck ·{" "}
                  {deckAspects.length > 1 ? "Card aspects: " : ""}
                  {deckAspects.join(" / ")}
                </span>
              </div>
              {!!setupCount && (
                <p className="catalog-deck-composition">
                  {codes.length} cards in the starter composition, including{" "}
                  {setupCount} that start in play.
                </p>
              )}
              {hero.id === "rogue" && (
                <p className="catalog-deck-composition">
                  Touched counts toward your deck size. After your opening hand
                  and mulligan, set it aside during setup.
                </p>
              )}
              <DeckDescription deck={deck} />
              {deck.sourceNote && (
                <div className="catalog-source-note">
                  <b>Source notes</b>
                  <p>{deck.sourceNote}</p>
                </div>
              )}
              <div className="catalog-deck-products">
                <span className="small-label">CARDS SUPPLIED BY</span>
                {deckProducts.map((product) => (
                  <ProductDetails
                    key={product.code}
                    product={product}
                    compact
                  />
                ))}
              </div>
              <DeckCardList
                counts={deck.cards}
                setupCards={deck.setupCards}
                onInspect={onInspect}
                className="catalog-deck-list"
              />
              {!!setupCount && (
                <section className="catalog-starts-in-play">
                  <h4>
                    STARTS IN PLAY · {setupCount}{" "}
                    {setupCount === 1 ? "CARD" : "CARDS"}
                  </h4>
                  <p>
                    {hero.id === "vision"
                      ? "Your one mass form card is included in the composition above and does not count toward deck-size limits. It enters play Intangible after your mulligan."
                      : hero.id === "shadowcat"
                        ? "Your one reversible Solid / Phased mass card is included in the composition above and does not count toward deck-size limits. It enters play Solid after your mulligan."
                        : hero.id === "psylocke"
                          ? "Your two reversible Psi-Energy upgrades are included in the composition above and do not count toward deck-size limits. They enter play Psi-Knife side up after your mulligan."
                          : "These Permanent cards are included in the composition above. They begin in play and do not count toward deck-size limits."}
                  </p>
                  <DeckCardList
                    counts={deck.setupCards || {}}
                    onInspect={onInspect}
                    className="catalog-auxiliary-list"
                  />
                </section>
              )}
              {!!supplementaryCount && (
                <section className="catalog-supplementary-cards">
                  <h4>HERO’S ADDITIONAL CARDS · {supplementaryCount}</h4>
                  <p>
                    This hero’s special cards are supplied separately from the
                    starter composition above. Inspect each card for its setup
                    instructions.
                  </p>
                  <DeckCardList
                    counts={deck.supplementaryCards || {}}
                    onInspect={onInspect}
                    className="catalog-auxiliary-list"
                  />
                </section>
              )}
            </>
          ) : (
            <p className="catalog-deck-description">
              A starter deck list is not available from the imported source for
              this hero. The identity and cards remain available in the
              Collection.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export function Collection({
  onInspect,
  onCompare,
  renderCard,
}: {
  onInspect: (code: string) => void;
  onCompare: (codes: string[]) => void;
  renderCard: (code: string) => ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [faction, setFaction] = useState("all");
  const [type, setType] = useState("all");
  const [product, setProduct] = useState("all");
  const [support, setSupport] = useState("all");
  const [sort, setSort] = useState("default");
  const [favorites, setFavorites] = useState(readFavoriteCards);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);
  const local = localCards();
  const textOnly = useMemo(
    () =>
      new Set(
        CATALOG_CARDS.filter((c) => imageFor(c.code).startsWith("data:")).map(
          (c) => c.code,
        ),
      ),
    [local],
  );
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [page, setPage] = useState(0);
  const search = useRef<HTMLInputElement>(null);
  const favoritesButton = useRef<HTMLButtonElement>(null);
  const [index] = useState(indexedCards);
  // Counted from the registry, so the note below never goes out of date.
  const supportedCount = useMemo(
    () => index.filter((entry) => entry.supported).length,
    [index],
  );
  const cards = useMemo(() => {
    const terms = searchTerms(query);
    const matches = index.filter(
      ({ card: c, text, supported }) =>
        (!favoritesOnly || favorites.has(c.code)) &&
        (faction === "all" || c.faction_code === faction) &&
        (type === "all" || c.type_code === type) &&
        (product === "all" || cardProducts.get(c.code)?.code === product) &&
        (support === "all" ||
          (support === "text"
            ? textOnly.has(c.code)
            : supported === (support === "supported"))) &&
        matchesSearch(text, terms),
    );
    if (sort === "name") {
      matches.sort((a, b) => a.name.localeCompare(b.name, "en"));
    } else if (sort === "cost") {
      // Cards without a numeric printed cost (including X) go last.
      const cost = (n?: number) => (n !== undefined && n >= 0 ? n : Infinity);
      matches.sort((a, b) => cost(a.card.cost) - cost(b.card.cost));
    } else if (terms.length) {
      // Put title matches before mentions in rules, preserving catalog
      // order within each group.
      const queryName = terms.join("");
      const rank = ({ card, name }: (typeof matches)[number]) =>
        name.replaceAll(" ", "") === queryName || card.code === queryName
          ? 0
          : matchesSearch(name, terms)
            ? 1
            : 2;
      matches.sort((a, b) => rank(a) - rank(b));
    }
    return matches;
  }, [
    index,
    query,
    faction,
    type,
    product,
    support,
    textOnly,
    favoritesOnly,
    favorites,
    sort,
  ]);
  const toggleFavorite = (code: string, position: number) => {
    const next = new Set(favorites);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    setFavorites(next);
    setStorageBlocked(!writeStorage(CARD_FAVORITES, JSON.stringify([...next])));
    if (favoritesOnly) {
      // Removing the last item on a page should never strand an empty grid.
      if (cards.length === page * CARD_PAGE_SIZE + 1 && page > 0)
        setPage(page - 1);
      requestAnimationFrame(() => {
        const buttons =
          document.querySelectorAll<HTMLButtonElement>(".collection-star");
        (
          buttons[position] ??
          buttons[buttons.length - 1] ??
          favoritesButton.current
        )?.focus();
      });
    }
  };
  const reset = () => {
    setQuery("");
    setFaction("all");
    setType("all");
    setProduct("all");
    setSupport("all");
    setFavoritesOnly(false);
    setPage(0);
    search.current?.focus();
  };
  const changePage = (next: number) => {
    setPage(next);
    document
      .getElementById("catalog-cards-heading")
      ?.scrollIntoView({ block: "start" });
  };
  return (
    <main
      id="main-content"
      className="collection catalog-collection page-width"
    >
      <div className="collection-title">
        <span className="comic-caption">THE S.H.I.E.L.D. ARCHIVES</span>
        <h1>
          CARD <span>LIBRARY</span>
        </h1>
        <p>
          {CATALOG_SUMMARY.cardFaces.toLocaleString()} card faces across{" "}
          {CATALOG_SUMMARY.products} released products
        </p>
      </div>
      <div id="catalog-cards-heading" className="collection-toolbar">
        <div className="search-box">
          <MagnifyingGlass size={19} />
          <input
            ref={search}
            placeholder="Name, code, trait or rules…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
                setPage(0);
              } else if (e.key === "Enter" && cards.length === 1) {
                e.preventDefault();
                onInspect(cards[0].card.code);
              }
            }}
            aria-label="Search cards"
          />
          {query && (
            <button
              className="icon-button"
              onClick={() => {
                setQuery("");
                setPage(0);
                search.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button
          className="secondary-button collection-favorites"
          ref={favoritesButton}
          aria-pressed={favoritesOnly}
          onClick={() => {
            setFavoritesOnly(!favoritesOnly);
            setPage(0);
          }}
          title="Show only your favorite cards on this device"
        >
          <Star size={17} weight={favoritesOnly ? "fill" : "bold"} />
          Favorites <b>{favorites.size}</b>
        </button>
        <label className="collection-sort">
          <SortAscending size={18} aria-hidden="true" />
          <select
            aria-label="Sort cards"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(0);
            }}
          >
            <option value="default">
              {query.trim() ? "Best match" : "Catalog order"}
            </option>
            <option value="name">Name A–Z</option>
            <option value="cost">Lowest cost</option>
          </select>
        </label>
        <div className="collection-filters">
          <select
            value={product}
            onChange={(e) => {
              setProduct(e.target.value);
              setPage(0);
            }}
            aria-label="Filter card product"
          >
            <option value="all">All products</option>
            {PRODUCTS.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name} · {p.typeLabel}
              </option>
            ))}
          </select>
          <select
            value={faction}
            onChange={(e) => {
              setFaction(e.target.value);
              setPage(0);
            }}
            aria-label="Filter card faction"
          >
            <option value="all">All factions</option>
            {cardFactions.map((f) => (
              <option key={f} value={f}>
                {label(f)}
              </option>
            ))}
          </select>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(0);
            }}
            aria-label="Filter card type"
          >
            <option value="all">All card types</option>
            {cardTypes.map((t) => (
              <option key={t} value={t}>
                {label(t)}
              </option>
            ))}
          </select>
          <select
            value={support}
            onChange={(event) => {
              setSupport(event.target.value);
              setPage(0);
            }}
            aria-label="Filter rules support"
          >
            <option value="all">Rules &amp; artwork</option>
            <option value="supported">Rules supported</option>
            <option value="catalog">Catalog only</option>
            <option value="text">Text only ({textOnly.size})</option>
          </select>
        </div>
        <div className="collection-count">
          <span aria-live="polite">
            {cards.length.toLocaleString()} card{" "}
            {cards.length === 1 ? "face" : "faces"}
          </span>
          {(favoritesOnly ||
            query ||
            faction !== "all" ||
            type !== "all" ||
            product !== "all" ||
            support !== "all") && (
            <button className="text-button" onClick={reset}>
              Clear filters <X size={14} />
            </button>
          )}
        </div>
        <details className="collection-catalog-note">
          <summary>Rules support</summary>
          <p>
            {supportedCount.toLocaleString()} card faces have rules in the game.
            Your hero, aspect and deckbuilding rules determine which cards you
            can use. You can read catalog-only cards here.
          </p>
        </details>
      </div>
      <LocalLibrary />
      {storageBlocked && (
        <p role="status">
          Card favorites are temporary because device storage is unavailable.
        </p>
      )}
      {cards.length ? (
        <>
          <Pagination
            page={page}
            count={cards.length}
            size={CARD_PAGE_SIZE}
            onChange={changePage}
            noun="card"
          />
          <div className="collection-grid">
            {cards
              .slice(page * CARD_PAGE_SIZE, (page + 1) * CARD_PAGE_SIZE)
              .map(({ card: c, supported }, position) => (
                <div
                  key={c.code}
                  className="collection-entry"
                  data-picked={picks.includes(c.code)}
                >
                  <button
                    className="collection-card"
                    onClick={() => onInspect(c.code)}
                  >
                    {renderCard(c.code)}
                    <strong>{c.name}</strong>
                    <span>
                      <small
                        title={supported ? "Rules supported" : "Catalog only"}
                        className={`collection-support ${supported ? "supported" : ""}`}
                      >
                        {supported ? (
                          <CheckCircle
                            size={16}
                            weight="fill"
                            aria-label="Rules supported"
                          />
                        ) : (
                          <BookOpen size={16} aria-label="Catalog only" />
                        )}
                      </small>
                      {label(c.type_code)}
                      <small>#{c.code}</small>
                    </span>
                    <small className="collection-product">
                      {cardProducts.get(c.code)?.name || "Product not listed"}
                    </small>
                  </button>
                  <button
                    type="button"
                    className="compare-pick"
                    data-code={c.code}
                    aria-pressed={picks.includes(c.code)}
                    aria-label={`Compare ${c.name} #${c.code}`}
                    disabled={picks.length === 2 && !picks.includes(c.code)}
                    onClick={() =>
                      setPicks((current) =>
                        current.includes(c.code)
                          ? current.filter((x) => x !== c.code)
                          : [...current, c.code].slice(0, 2),
                      )
                    }
                  >
                    {picks.includes(c.code) ? (
                      <CheckCircle size={17} weight="fill" />
                    ) : (
                      <Columns size={17} />
                    )}
                    {picks.includes(c.code) ? "Selected" : "Compare"}
                  </button>
                  <button
                    className="collection-star"
                    aria-label={`Favorite ${c.name} #${c.code}`}
                    aria-pressed={favorites.has(c.code)}
                    title={
                      favorites.has(c.code)
                        ? "Remove from favorites"
                        : "Save to favorites on this device"
                    }
                    onClick={() => toggleFavorite(c.code, position)}
                  >
                    <Star
                      size={19}
                      weight={favorites.has(c.code) ? "fill" : "bold"}
                    />
                  </button>
                </div>
              ))}
          </div>
          <Pagination
            page={page}
            count={cards.length}
            size={CARD_PAGE_SIZE}
            onChange={changePage}
            noun="card"
          />
        </>
      ) : (
        <div className="empty-results">
          {favoritesOnly && !favorites.size ? (
            <>
              <Star size={40} />
              <h2>No favorites yet</h2>
              <p>Use the star on a card to save it here on this device.</p>
            </>
          ) : (
            <>
              <MagnifyingGlass size={40} />
              <h2>No cards found</h2>
              <p>Try a different name or clear the filters.</p>
            </>
          )}
          <button className="secondary-button" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
      {!!picks.length && (
        <CompareTray
          codes={picks}
          remove={(code) => {
            setPicks(picks.filter((c) => c !== code));
            requestAnimationFrame(() => {
              const pick = document.querySelector<HTMLButtonElement>(
                `.compare-pick[data-code="${code}"]`,
              );
              (pick ?? search.current)?.focus();
            });
          }}
          find={() => {
            search.current?.focus();
            search.current?.select();
          }}
          show={() => onCompare(picks)}
        />
      )}
    </main>
  );
}
