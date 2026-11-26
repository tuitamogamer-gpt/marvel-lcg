# The Rise of Red Skull: official campaign

The Rise of Red Skull can be played as its official campaign: the five scenarios in order, the campaign log on the rulebook's back cover, each victory's instructions and the expert campaign. The campaign's sixteen cards are executable: the Hydra Campaign set's four Tech upgrades and four double-sided Condition upgrades (04155–04162) and the four obligations of the Expert Campaign Sets (04163–04166).

The rules come from the scanned [Rise of Red Skull rulebook](https://hallofheroeslcg.com/wp-content/uploads/2020/09/rorsrulesspoilers.pdf) (campaign rules p. 3, campaign instructions pp. 5, 7, 10, 12 and 15, expert campaign rules p. 17, campaign log p. 20). The engine module is `src/game/rors-campaign.ts`; the campaign log, its rewards and its expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _The Rise of Red Skull · official campaign_ as the campaign rules. The scenarios are fixed (Crossbones, Absorbing Man, Taskmaster, Zola, Red Skull); their modular sets can be changed under the scenario customization rules. The heroes and decks are those selected in Play, and each player keeps their identity for the whole campaign. Between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play (the deck customization rules), without the allies removed from the campaign. _Expert campaign_ adds persistent damage and the Expert Campaign Sets; each player uses the set matching their seat (#1–#3).

The campaign card shows the campaign log: each player's hit points (expert), obligations, Tech upgrade, Condition upgrade and rescued allies, the Experimental Weapons added to the encounter deck, the delay counters, the players engaged with minions and the allies removed from the campaign. A victory whose instructions need choices holds the next scenario until they are recorded. A loss changes nothing and can be retried, except Red Skull in an expert campaign.

## Victory instructions

- **Crossbones:** the Experimental attachments that entered the game are recorded and shuffled into every later scenario's encounter deck. Each player chooses a different Tech upgrade.
- **Absorbing Man:** the delay counters on None Shall Pass are recorded. Each player may choose a different Basic Condition upgrade.
- **Taskmaster:** each player adds the captive allies they rescued to their deck.
- **Zola:** each player engaged with an enemy is recorded. If Hydra Prison is still in play, the allies underneath it are removed from the campaign and from their decks; a deck that falls below 40 cards gains a card the player chooses. Otherwise each player in hero form may flip their Basic Condition upgrade to its Improved side.
- **Red Skull:** the main scheme starts with threat equal to the recorded delay counters (per player in an expert campaign). In an expert campaign each player recorded as engaged is dealt an encounter card, and a loss loses the campaign. Winning wins the campaign.

Cards added by the campaign do not count toward deck size. Tech and Condition upgrades (Setup) begin each game in play.

## Expert campaign

After each win, each player's remaining hit points are recorded, capped at their identity's base hit points; the next scenario starts there. Before a scenario, a player may add a random obligation from their Expert Campaign Set to their deck to heal to full; a player defeated in a scenario their team won skips its victory instructions and must heal this way to rejoin. Setup choices are committed to the log only when the scenario is won.

## Campaign cards

- **Tech upgrades** (Hero Action: discard the card and remove it from the campaign log): Adrenal Stims readies your hero and heals 5 damage, Tactical Scanner draws 5 cards, Emergency Teleporter puts an ally from your deck or discard pile into play with a tough status card, and Laser Cannon deals 5 damage to the villain and each enemy engaged with you.
- **Condition upgrades** (Permanent): +2/+1/+3/+4 hit points with +1 THW/ATK/DEF/REC. Their Improved sides exhaust to draw a card after you defeat a side scheme, after you defeat a minion (Hero Response), after you defend (Hero Response) and after you use your REC.
- **Expert obligations:** drawn from a deck, one is put into play in that player's area and no card replaces it. Zola's Algorithm carries an acceleration icon (printed on the card; the imported text omits it); Medical Emergency deals 1 damage at the end of your turn in hero form; Martial Law reduces your hand size by 1; Anti-Hero Propaganda gives your hero −1 THW, ATK and DEF. Each Alter-Ego Action pays its resource and the rest of its cost (exhaust your alter-ego; discard the top 5 cards of your deck; deal yourself an encounter card; take 2 damage) to discard the card.

## Coverage boundaries

- The expert obligations are encounter cards with player backs: a discarded one goes to the encounter discard pile, and if it is later revealed from the encounter deck it stays in the revealing player's area, as when drawn (no published ruling covers these cases).
- A Tech upgrade used during a lost attempt stays in the campaign log: the rulebook resets a lost scenario "with no penalty".
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/rors-campaign.test.ts` exercises every campaign card, the campaign setup (Setup cards, expert hit points, Experimental Weapons, Red Skull's threat and encounter cards) and the victory facts. `tests/rors-campaign-log.test.ts` plays the log through all five scenarios, a retried loss, the expert campaign's persistent damage, healing obligations, defeated players and Red Skull's stakes, and Hydra Prison's removed allies. `scripts/rors-campaign-check.mjs` (`npm run test:rors-campaign`) creates an expert campaign in the browser, wins Crossbones, records a Tech upgrade and starts Absorbing Man with the campaign's setup.
