# The Galaxy's Most Wanted: official campaign

The Galaxy's Most Wanted can be played as its official campaign: the five scenarios in order, the campaign log on the rulebook's pages 22 and 23, units and The Market, each victory's instructions and the expert campaign. The campaign's forty-three cards are executable: The Market's twenty-eight player cards (16150–16177), the five challenge side schemes with their Standard and Expert sides (16178–16182) and the Badoon Headhunter set (16183–16187).

The rules come from The Galaxy's Most Wanted rulebook (campaign mode p. 4, units, The Market and the expert campaign p. 5, campaign instructions pp. 8, 10, 12, 14–15 and 18, rules clarifications p. 21, campaign log pp. 22–23). The engine module is `src/game/gmw-campaign.ts`; the campaign log, The Market and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _The Galaxy's Most Wanted · official campaign_ as the campaign rules. The scenarios are fixed (Brotherhood of Badoon, Infiltrate the Museum, Escape the Museum, Nebula, Ronan the Accuser); their modular sets can be changed under the scenario customization rules. Each player keeps their identity for the whole campaign; between scenarios of a standard campaign, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage, healing for a unit and the deck customization restriction.

The campaign card shows the campaign log: each player's unspent units, Market cards and (expert) hit points, the cards in The Collection, the Galactic Artifacts side schemes, Power Stone control, the "Headhunter Defeated?" marks and the evasion counters. A loss changes nothing and can be retried, except Ronan in an expert campaign.

## Setup

- Every scenario reveals its challenge side scheme (the A side in Standard mode, the B side in Expert mode): Badoon Blitz, Gallery of Splendor, "There Is No Escape", Guerrilla Tactics, and Kree Supremacy, which is optional against Ronan (a checkbox before the scenario).
- Badoon Headhunter joins every encounter deck; from the second scenario On the Hunt, Dead to Rights, Headhunter's Henchman and Fugitive Recovery join it for one, two, three and four marks.
- **Escape the Museum:** each player's cards recorded in The Collection are removed from the game.
- **Nebula:** the recorded Galactic Artifacts side schemes are shuffled into the encounter deck with their setup effects (an evasion counter on Nebula's Ship, an encounter card for the first player, a facedown boost card and a tough status card for Nebula).
- **Ronan:** the player recorded under Power Stone Control is dealt "You Stand Accused!" facedown; Pincer Maneuver is revealed with 3 minus the recorded evasion counters as extra threat.
- **Expert campaign:** each player puts a minion into play engaged with them (Brotherhood of Badoon), puts a card from hand into The Collection (Infiltrate the Museum) or reveals the first attachment discarded from the encounter deck (Escape the Museum); Nebula gets the first Technique discarded; Ronan's main scheme gets 1 more threat.

## Victory instructions

Each victory records 1 unit for each player, plus the victory values of the encounter cards in the victory display (up to 3), plus each scenario's bonus:

- **Brotherhood of Badoon:** 1 unit with no minions in play and 1 with the main scheme on stage 1B.
- **Infiltrate the Museum:** 1 unit with 1 or fewer cards in The Collection and 1 with no threat on the main scheme; the player cards in The Collection are recorded.
- **Escape the Museum:** 1 unit for every 2 Galactic Artifacts side schemes in the victory display, which are recorded.
- **Nebula:** 1 unit with 1 or fewer evasion counters on Nebula's Ship and 1 with the main scheme on stage 1B; the Power Stone's controller and the evasion counters are recorded.
- **Ronan the Accuser:** the campaign is won.

Badoon Headhunter in the victory display marks its scenario under "Headhunter Defeated?".

## Units and The Market

Between scenarios each player may spend unspent units on Market cards whose Unit Cost they can pay. A bought card joins that player's deck for the rest of the campaign without counting toward deck size, and the group can buy each Market card once.

## Expert campaign

After each win, each player's remaining hit points are recorded, capped at their identity's base hit points; the next scenario starts there. Before scenarios 2–5, a wounded player may spend 1 unit to heal to full (the unit leaves the log when that scenario is won). A player defeated in a scenario their team won skips its victory instructions and rejoins the next scenario at full hit points. Decks keep their aspect and basic cards for the whole campaign.

## The Market's cards

- **Events:** Brainstorm, By Any Means, Contingency Plan, Calculate the Odds, Creative Solution, Grapple, Wing It, Defy Danger, In Harm's Way, Take the Fight to Them, Ardent Resolve, Safeguard and Sure Gamble resolve their printed text; Grand Strategy, Power Unleashed, Tried and True and Triple Threat also remove themselves from the game (for that game; the campaign log keeps them).
- **Interrupts:** In Defiance (an attack's damage to an identity), Close Call (a boost card turned faceup) and Onrush (a card revealed from the encounter deck) are offered in their windows to any player in hero form.
- **Milano Mods:** Armor Plating prevents damage to any identity; Heavy Cannon, Hyper Thrusters, Reactor Core, Cargo Hold, Mounted Laser, Navigation Column and Targeting Screen exhaust for their Hero Actions. Each improves while its controller controls the Milano.

## Coverage boundaries

- Attack events follow the engine's stun rule: a stunned hero who plays one discards the stun status card instead, and the event's effects do not resolve.
- Take the Fight to Them places the looked-at cards one at a time; a card placed on top goes above those placed before it.
- Triple Threat may ready any exhausted character, friendly or not.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/gmw-campaign.test.ts` exercises every Market card, the interrupts in their windows, the challenge side schemes, the Badoon Headhunter set, each scenario's campaign setup and the victory facts. `tests/gmw-campaign-log.test.ts` plays the log through all five scenarios, units and The Market, a retried loss, the expert campaign's persistent damage, healing for a unit, defeated players, deck restrictions and Ronan's stakes. `scripts/gmw-campaign-check.mjs` (`npm run test:gmw-campaign`) creates an expert campaign in the browser, wins Brotherhood of Badoon, buys a Market card, heals for a unit and starts Infiltrate the Museum with the campaign's setup.
