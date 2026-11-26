# The Mad Titan's Shadow: official campaign

The Mad Titan's Shadow can be played as its official campaign: the five scenarios in order, the campaign log on the rulebook's back cover with its campaign pool, each scenario's campaign instructions and the expert campaign. The campaign's twenty cards are executable: the campaign set (21180–21193; Shawarma, 21183, is a plain resource and already was) and Odin's King side (21139b), the back of the Hela scenario's Odin.

The rules come from The Mad Titan's Shadow rulebook (campaign mode, campaign log, expert campaign and campaign-only cards; the campaign instructions of each scenario; the expert campaign rules and the campaign log on the back cover). The engine module is `src/game/mts-campaign.ts`; the campaign log and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _The Mad Titan's Shadow · official campaign_ as the campaign rules. The scenarios are fixed (Ebony Maw, Tower Defense, Thanos, Hela, Loki); their modular sets can be changed under the scenario customization rules. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play, in an expert campaign too. _Expert campaign_ adds persistent damage and healing by an acceleration token.

The campaign card shows the campaign log: each player's (expert) hit points and the log's checkboxes, scenario by scenario: Cosmo and Security Breach added to the campaign pool (Ebony Maw); Shawarma and Black Swan added and Avengers Tower Damaged (Tower Defense); System Shock added and The Infinity Stones 1B completed (Thanos); Norn Stone and Odin added (Hela). A loss changes nothing and can be retried, except Loki in an expert campaign.

## Setup

- **Ebony Maw:** Secure the Landing Pad enters play; Security Breach is shuffled into the encounter deck.
- **Tower Defense:** Save the Shawarma Place enters play; Security Breach is shuffled in if it is in the campaign pool.
- **Thanos:** Hack Sanctuary's Computer enters play; Cosmo enters play under the first player's control, Security Breach is shuffled in, each player shuffles a Shawarma into their deck and Black Swan enters play engaged with the first player, each if it is in the campaign pool; a Damaged Avengers Tower deals 3 damage to each identity, after the expert campaign's healing.
- **Hela:** Find the Norn Stones enters play and Summoned Back is shuffled in; each player shuffles a Shawarma and a System Shock into their deck if they are in the campaign pool; if The Infinity Stones 1B was completed, each player discards the top half of their deck (rounded up).
- **Loki:** Open the Dungeons enters play and Summoned Back is shuffled in; Shawarma, System Shock and the top half of each deck as for Hela; each player puts a Norn Stone into play on its Setup side and Odin enters play on his King side, if they are in the campaign pool.

The campaign side schemes enter play with their printed threat and hinder. The steps that touch decks, hands and players' play areas follow the opening hands, in the order of the campaign instructions.

## Victory instructions

- **Ebony Maw:** Cosmo joins the campaign pool if Secure the Landing Pad was defeated, and Security Breach if Attack on Knowhere 1B was completed.
- **Tower Defense:** Shawarma joins if Save the Shawarma Place was defeated, Black Swan unless she is in the victory display, and a Damaged Avengers Tower is recorded.
- **Thanos:** System Shock joins unless Defensive Protocols is in the victory display, and the completion of The Infinity Stones 1B is recorded.
- **Hela:** Norn Stone joins if Find the Norn Stones was defeated, and Odin if Retrieve Odin's Armor is in the victory display.
- **Loki:** the campaign is won.

## Expert campaign

After each win, each player's remaining hit points are recorded, capped at their identity's base hit points; the next scenario starts there. Before scenarios 2–5, a wounded player may place an acceleration token on the main scheme to heal to full; in Tower Defense, the player chooses which of the two main schemes gets it, and only that scheme's step one counts it. A player defeated in a scenario their team won skips its victory instructions and rejoins the next scenario the same way, which is then required. Losing to Loki loses the campaign.

## The campaign's cards

- **Flips:** Secure the Landing Pad becomes Cosmo, Save the Shawarma Place shuffles a Shawarma into each deck and becomes Black Swan, Hack Sanctuary's Computer lets each player search their deck and discard pile for a card and becomes Defensive Protocols, Find the Norn Stones gives each player a Norn Stone and becomes Retrieve Odin's Armor, and Open the Dungeons lets each player, in player order, choose a Captive ally and becomes Jormungand, attached to Loki.
- **Security Breach** (Victory 2) takes a random card from each hand facedown; defeating it returns them to their owners' hands.
- **Black Swan** (Toughness, Victory 2) engages the first player, following the first player token; each player she engages discards a card.
- **Defensive Protocols** (Victory 2) takes a crash counter each time the player phase ends; at the second, each player adds System Shock to their hand and the card is removed from the game.
- **System Shock** cannot be chosen to discard; its Alter-Ego Action from the hand spends a mental resource to remove it from the game.
- **Find the Norn Stones** loses threat only while Hela is Wounded; **Retrieve Odin's Armor** (Victory 1) only while the first player controls Odin, and defeating it heals Odin and turns him to his King side.
- **Norn Stone** (Permanent): +1 THW, ATK and DEF; its Hero Action readies the hero and flips it, and the other side's Alter-Ego Action exhausts it to heal 1 damage.
- **Summoned Back** (Peril, Surge) puts the player's nemesis minion into play engaged with them from the encounter deck, discard pile or set-aside cards.
- **Jormungand** gives Loki 4 hit points per player and is removed from the game when that Loki is defeated.
- **Cosmo** and **Odin (King)** follow the first player, do not count against the ally limit and are removed from the game when they leave play; King Odin refuses encounter attachments only, and his leaving play no longer loses the Hela scenario.
- **Captive allies:** Lady Sif readies for a physical resource, Fandral's thwart ignores crisis icons (patrol still applies), Hogun's attacks have piercing and Volstagg has retaliate 1 and toughness.

The set's side schemes, Black Swan, Summoned Back and Jormungand are encounter cards (the catalog lists their faction as campaign): they have no owner and go to the encounter discard pile, the victory display or out of the game.

## Coverage boundaries

- System Shock's restriction covers payment, the hand-size discard, Black Swan's discard and the engine's card selection prompts; a random discard can still take it, and so can a hero card whose own prompt lists every card in hand.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/mts-campaign.test.ts` exercises each scenario's campaign setup, every flip, Security Breach, Black Swan, Defensive Protocols, System Shock, the Norn Stones and their locks, Odin's King side, Summoned Back, Jormungand, the Captive allies, Cosmo's control and the victory facts. `tests/mts-campaign-log.test.ts` plays the log through all five scenarios, a retried loss, the expert campaign's persistent damage, healing by an acceleration token, defeated players, deck changes and Loki's stakes. `scripts/mts-campaign-check.mjs` (`npm run test:mts-campaign`) creates an expert campaign in the browser, wins Ebony Maw with Secure the Landing Pad defeated, heals by an acceleration token and starts Tower Defense with the token on the chosen main scheme.
