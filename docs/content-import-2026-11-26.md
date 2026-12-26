# Released-content import — 26 November 2026

This continuation adds the two Hero Packs released on 13 November 2026, **Elektra** and **Iron Fist**, to the [30 September 2026 import](content-import-2026-09-30.md). They add 74 card faces on 120 physical cards: Elektra's 40 faces (her identity, the six-card Ninja deck, her signature cards, her Aggression starter cards, Double-Cross with its three treacheries, Moondragon, Moon Knight, Conditioned by the Hand and the Hand's nemesis set) and Iron Fist's 34 (his identity, his signature cards and five Techniques, his Protection starter cards, Death by a Thousand Cuts, Zen-Like Calm, Sensei, The Defenders, Lack of Chi and Davos's nemesis set). The catalog now has **4,625 card faces** from **65 products** (64 retail products and the free Ronan modular set), with **71 hero identities** and **71 source starter lists**: Elektra's Aggression deck and Iron Fist's Protection deck have 40 cards each, Elektra's Ninja cards listed apart like the other special hero decks.

Shadowland (16 October 2026, per Hall of Heroes' release list) is released but not imported: neither the MarvelCDB data (as of its 16 November 2026 revision) nor the DragnCards fixtures contain its cards.

## Sources

- [MarvelCDB data repository, revision 055b6b4](https://github.com/zzorba/marvelsdb-json-data/tree/055b6b427854287943ffa025adf8c39b44494fbf): the two packs' records, sets and product metadata. Every other record keeps the pinned revision 44b7f2c; `scripts/sync-cards.mjs` reads the later revision only for the added products and the corrections below (`--addendum-revision`, or `--addendum-dir` for a local checkout), so a full re-run reproduces the catalog. Rerunning the previous import from local checkouts of the pinned sources reproduced the cards, products, sets and starter lists byte for byte before the addendum was added.
- The later revision also carries complete Fear No Evil encounter records. The catalog keeps the OCTGN/Cerebro-completed records the engine was written against.
- Rules: the two packs' rules inserts (photographed by Hall of Heroes: [Elektra](https://hallofheroeslcg.com/wp-content/uploads/2026/11/elektra-pdf.jpg), [Iron Fist](https://hallofheroeslcg.com/wp-content/uploads/2026/11/iron-fist-pdf.jpg)) and FFG's rulings collected on [Hall of Heroes](https://hallofheroeslcg.com/latest-ffg-rulings-post-rrg-1-7/). They define the Ninja deck, the updated villainous keyword (a character with villainous is given a facedown boost card when it uses a basic power, resolves it and applies its boost icons, then discards it), Discount X, Prerequisite (form or trait), "exactly defeat" and "exactly defend".

## Corrections from the later revision

The same source corrected eight earlier cards; the catalog takes the corrected records and keeps `correction_revision` and `corrected_fields` on each:

| Card                                                                  | Correction                                                                                                                                          |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vandarian Power Wand (16126)                                          | Its name (was "Vandarian Power Stone").                                                                                                             |
| Rain Fire (21109)                                                     | Marked with its boost ability (the engine already resolved it).                                                                                     |
| War in Asgard (21167)                                                 | No amplify icon: it no longer adds to the amplify count.                                                                                            |
| Soul Sisters (34035)                                                  | Two copies in the Phoenix pack (deck limit 1).                                                                                                      |
| Side Step (14015, and its reprint 26019)                              | "If you paid for this card using a [energy] resource, deal 1 damage to **an enemy**": the player chooses any enemy, instead of the attacking enemy. |
| Electrostatic Armor (10031), Pip the Troll (21032), Cornered! (39017) | Wording only.                                                                                                                                       |

## Artwork

The new faces' artwork comes from MarvelCDB (the four identity faces), Hall of Heroes' preview scans (33 faces), Skilled Investigator's scans (Resurrection Altar, Stealth Mastery, White Tiger, Shuriken, Colleen Wing, Embody the Dragon, Keep 'Em Coming, and a photograph of Lack of Chi), and the Luke Cage pack's Power Man and Iron Fist. The exact URLs are in `scripts/catalog-art-overrides.json` and the image provenance. A reprint without a scan of its own (Energy, Genius, Strength, Defiance, The Night Nurse) shows its original printing's artwork. The catalog uses a text view with printed values and rules for the following 23 faces without scans. Stone, Conditioned by the Hand, Aka, The Fist Fits in the Hand, Hand Katana, Hand Blademaster, Hand Archer, Double-Cross, Backstab, Misdirect, Sabotage, Moondragon, Moon Knight, Iron Fist (Lin Lie), Punch, Reverse Punch, Thunder Dojo, Davos, Crane Daughter, Steel Serpent, Death by a Thousand Cuts, Zen-Like Calm, Sensei and The Defenders. Players can add their own images in [My card files](local-card-files.md). 4,602 of the 4,625 faces have artwork.

## Automation

Importing the packs gives their cards text, artwork and provenance. The three resource reprints (Energy, Genius, Strength) are executable as Core equivalents; the remaining 71 faces were pending at import time. The December update adds both hero modules and tests in `tests/elektra.test.ts` and `tests/iron-fist.test.ts`.
