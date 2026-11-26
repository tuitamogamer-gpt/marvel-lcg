# Agents of S.H.I.E.L.D.: official campaign

Agents of S.H.I.E.L.D. can be played as its official campaign: the five scenarios in numerical order (Black Widow, Batroc, M.O.D.O.K., Thunderbolts, Baron Zemo), with the campaign log, the S.H.I.E.L.D. Executive Board in every scenario, the secret counters carried from one scenario to the next, the evidence that exposes the mole, each scenario's campaign instructions and the expert campaign. The campaign adds no faces of its own: the Board Members, A.I.M. Interference and the nine evidence cards are the Baron Zemo scenario's, already executable.

The rules come from the Agents of S.H.I.E.L.D. rulebook (Campaign Mode Rules, The S.H.I.E.L.D. Executive Board, Preparing the Evidence, Gathering Evidence, Board Member Betrayal, Expert Campaign, and each scenario's Campaign Instructions). The engine module is `src/game/aos-campaign.ts`; the campaign log, the evidence envelopes and the expert campaign's choices live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _Agents of S.H.I.E.L.D. · official campaign_ as the campaign rules. The five scenarios are fixed in order and their modular sets can be changed; Thunderbolts takes one modular set plus one for each hero, among the six sets with an Elite Thunderbolt minion. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage and healing by secret counters, and a lost Baron Zemo loses the campaign.

The campaign card shows the log: the Remaining Secret Counters by Scenario for each Board Member, the board members that joined the villain, each scenario's facts (minions and side schemes, rescued captives, Adaptoid environments, surviving Thunderbolts), the evidence gained, the cards left in the S.H.I.E.L.D. envelope and the evidence combinations still possible for each board member, and (expert campaign) each player's hit points. The A.I.M. envelope stays sealed.

## Campaign setup

When the campaign is created, the evidence is prepared: one card of each group (means, motive, opportunity) goes into the A.I.M. envelope at random, and the six others are shuffled into the S.H.I.E.L.D. envelope.

Each scenario then adds, after its own setup:

| Scenario     | Campaign setup                                                                                                                                                                                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Black Widow  | The three Board Members enter play with 2 secret counters each; the three A.I.M. Interference join the encounter deck.                                                                                                                                                                 |
| Batroc       | Alert Level takes threat equal to the minions and side schemes recorded for Black Widow.                                                                                                                                                                                               |
| M.O.D.O.K.   | The top Holding Cell takes 3 more lock counters, less the Rescued Captives recorded for Batroc.                                                                                                                                                                                        |
| Thunderbolts | —                                                                                                                                                                                                                                                                                      |
| Baron Zemo   | Each Adaptoid environment marked in play enters play; the four Adaptoids join the encounter deck, with each Surviving Thunderbolt and its encounter set (Jolt alone); the campaign's A.I.M. and S.H.I.E.L.D. envelopes and its gained evidence replace the scenario's own preparation. |

From Batroc on, each Board Member takes the secret counters recorded for it after the previous scenario instead of 2, flipping to its attachment side with 4 or more (3 or more in expert mode), and A.I.M. Interference joins the encounter deck in every scenario. A board member that joined the villain remains an attachment for the rest of the campaign, whatever its counters.

After the players resolve their mulligans, each evidence card the players have earned resolves its Setup ability, in the order gained. In turn, each player may place a secret counter on a Board Member environment to search their collection for a card of the evidence card's aspect and type whose title is not among their cards, and shuffle it into their deck; then, in turn, each player may place 1 threat on the main scheme to search their deck for such a card and add it to their hand.

| Evidence           | Kind        | Searches for          |
| ------------------ | ----------- | --------------------- |
| Medical Records    | Means       | a Protection ally     |
| Wiretap            | Means       | a Justice ally        |
| Security Scanner   | Means       | an Aggression ally    |
| Money              | Motive      | a Protection upgrade  |
| Blackmail          | Motive      | a Justice upgrade     |
| Ideology           | Motive      | an Aggression upgrade |
| Security Clearance | Opportunity | a Protection support  |
| Travel             | Opportunity | a Justice support     |
| Authority          | Opportunity | an Aggression support |

**Expert campaign:** from the second scenario on, each player starts with the hit points recorded after the last win. A wounded player may place a secret counter on a Board Member environment to heal damage equal to their identity's REC; a player defeated in the last win must do so to rejoin. The campaign card lists, for each player in turn, the board members that will still be environments: one that joined the villain, or that the recorded or earlier players' counters make join, is an attachment.

## Victory and defeat

- **A scenario won:** the secret counters on each Board Member card are recorded, and the board members on their attachment sides stay joined. If at least one Board Member environment in play has no secret counters, the players gain the top evidence card of the S.H.I.E.L.D. envelope, crossing out each combination with its icon. Black Widow records the minions and side schemes in play, Batroc the Rescued Captives in play, M.O.D.O.K. the Adaptoid environments in play and Thunderbolts the Thunderbolt minions in play.
- **Expert campaign:** after each win each player's remaining hit points are recorded, at most their base hit points; a defeated player is recorded at 0 and skips the victory instructions.
- **Scenarios #1–#4 lost:** the scenario is reset and retried with no penalty; the log is unchanged.
- **Baron Zemo won:** the mole is exposed and the campaign is won.
- **Baron Zemo lost:** in the expert campaign, the heroes are arrested and the campaign is lost. Otherwise the evidence is prepared as for a new campaign, the players gain one evidence card from the new S.H.I.E.L.D. envelope for each scenario in which a Board Member environment had no secret counters, and Baron Zemo is replayed with the same campaign setup.

## Coverage boundaries

- The expert campaign's healing counters are placed before the opening hands, in seat order, on the board member each player chose on the campaign card; the evidence cards' Setup abilities resolve after the mulligans.
- "Their collection" is every executable player card of the evidence card's aspect and type that the hero may include, excluding the titles already among the player's cards; a card added this way stays in the deck for that game only.
- "Side schemes in play" counts every side scheme, player side schemes included.
- Each Adaptoid's When Defeated lets the player choose which environment loses a counter when several have counters (the Board Members in Baron Zemo); a Holding Cell's lock counter still comes off through the Holding Cell's own rules.
- A Thunderbolt whose set was also chosen as one of Baron Zemo's modular sets joins only once.
- If all three board members have joined the villain, every scenario is lost at its first check, as the Board Member attachments say.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse and Fear No Evil have their own ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md)).

## Verification

`tests/aos-campaign.test.ts` exercises each scenario's campaign setup (the Executive Board's counters and joined board members, Alert Level, the Holding Cell, Baron Zemo's Adaptoids, Thunderbolts and evidence), the expert hit points and healing counters, the evidence cards' Setup abilities in turn order, the Adaptoids' choice in Baron Zemo, and the facts the victory instructions record. `tests/aos-campaign-log.test.ts` plays the log: the evidence preparation, the Thunderbolts modular sets per hero, each win's records and evidence, the retries, Baron Zemo's replay with the evidence prepared anew and the expert campaign's loss, the expert hit points and healing choices, and a tampered log. `scripts/aos-campaign-check.mjs` (`npm run test:aos-campaign`) creates an expert campaign in the browser, wins Black Widow with a Board Member exposed, heals with a secret counter, starts Batroc with the carried counters, Alert Level's threat and the evidence card's Setup ability, and loses it to retry.
