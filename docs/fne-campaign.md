# Fear No Evil: official campaign

Fear No Evil can be played as its official campaign: the five interchangeable scenarios (Protection Racket, The Getaway, Art Museum Heist, The Raft Breakout, Stop the Presses!) in the order the group chooses, then Kingpin, with the campaign log of the rulebook, the campaign environments, each scenario's campaign instructions and the expert campaign. The campaign's twelve faces are executable: the five campaign environments on their Completed and Failed sides (60205–60209) and the Typhoid Mary campaign ally with its Bloody Mary side (60210).

The rules come from the Fear No Evil rulebook's campaign mode (campaign setup steps 1–14, each scenario's campaign setup, victory and defeat instructions, Kingpin's and the expert campaign's rules), read from a third-party transcription because the publisher's PDF could not be fetched; the Kingpin instructions there were only available summarized. The engine module is `src/game/fne-campaign.ts`; the campaign log, the environment draws, the scenario and Underling choices and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _Fear No Evil · official campaign_ as the campaign rules. The six scenarios are listed in the campaign log's order and their modular sets can be changed; the order of play is the group's choice. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage, healing by facedown encounter cards, progress for lost scenarios and Kingpin's flipped environments.

The campaign card shows the log: each scenario's status (not resolved, Completed or Failed), its progress marks and its recorded Underling, the environments drawn at the latest campaign setup, Trust Established, Mary Defeated, the allies and supports removed from the campaign and (expert campaign) each player's hit points.

## Campaign setup

Before each game (the first included), the campaign card has already performed steps 1–3:

1. The environments of the scenarios not yet Completed or Failed are shuffled and two are drawn (the last one alone).
2. Each drawn scenario gains a progress mark (two when only one was drawn). A scenario with three marks has Failed.

Then, on the campaign card:

- **Scenario:** the group chooses any scenario not Completed or Failed; once all five are resolved, Kingpin is the only choice. Each progress mark beside the chosen scenario makes its campaign setup harder.
- **Underling:** a villain already recorded next to the scenario must be played again; otherwise the next Underling in the rulebook's list for a first playthrough (Hammerhead, Bullseye, Electro, then Purple Man or Typhoid Mary), or one not yet recorded at random. The chosen villain is recorded next to the scenario.
- **Typhoid Mary:** with Trust Established and Mary not defeated, the group chooses which player controls the Typhoid Mary campaign ally.
- **Expert campaign:** each player starts with the hit points recorded after the last game; a wounded player may deal themself a facedown encounter card to heal damage equal to their identity's REC, and a player defeated in the last game must do so to rejoin.

When the game starts, each deck loses every card whose title was removed from the campaign; a deck that falls below 40 cards gains a card on the campaign card first. Each resolved scenario's environment begins the game on its Completed or Failed side and resolves its Setup ability, and Typhoid Mary begins the game under the chosen player's control.

| Environment       | Completed (Setup)                                                                                                | Failed (Setup)                                                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Art Museum Heist  | Each identity gets a tough status card                                                                           | Each player stuns or confuses their identity (expert mode: both)                                                                                                     |
| The Getaway       | After mulligans, each player may search their deck and discard pile for an upgrade (expert mode: then discard 1) | Each player reveals an attachment from the encounter deck, or is dealt a facedown encounter card; in expert mode, attachments cannot be discarded in the first round |
| Protection Racket | After mulligans, each player may search for a support (expert mode: then discard 1)                              | Each player discards 1 card (expert mode: 2)                                                                                                                         |
| The Raft Breakout | After mulligans, each player may search for an ally (expert mode: then discard 1)                                | Its six Prisoners join the encounter deck (expert mode: one is first dealt to each player)                                                                           |
| Stop the Presses! | Each player puts a Daily Bugle support not removed from the campaign into play                                   | Each player is dealt a facedown encounter card (expert mode: 2)                                                                                                      |

## Each scenario's campaign setup

After the scenario's own setup:

- **Protection Racket:** 1 threat (2 in expert mode) on each player's main scheme per check mark.
- **The Getaway:** with a check mark, Jackknifed Tanker Truck is found and revealed; with two, 1 more threat on it (2 in expert mode).
- **Art Museum Heist:** 1 threat (2 in expert mode) on the main scheme per check mark.
- **The Raft Breakout:** with a check mark, each Prisoner minion in play gets a tough status card; with two, a facedown boost card too.
- **Stop the Presses!:** 1 stamina counter comes off each Daily Bugle support per check mark.
- **Kingpin:** with at least 3 Completed environments in play, each minion gets a tough status card; with 4, James Wesley is found and revealed.

## The Typhoid Mary campaign ally

Typhoid Mary (THW 2, ATK 1, 3 hit points) flips to Bloody Mary (THW 1, ATK 2) after her controller reveals a minion, and back after they reveal a side scheme, removing all damage each time. Victory -1: defeated, she enters the victory display, which checks Mary Defeated.

## Victory and defeat

- **A scenario won:** Disturbed Psyche in play with at least 2 threat checks Trust Established; Typhoid Mary in the victory display checks Mary Defeated; the title of each unique ally and support removed from the game is recorded as removed from the campaign; the scenario is Completed.
- **A scenario lost:** expert campaign only, the scenario gains a progress mark.
- Either way the next campaign setup draws two environments.
- **Kingpin won:** the campaign is won. **Lost:** Kingpin is replayed; in the expert campaign a Completed environment the group chooses first flips to its Failed side, and with none left the campaign is lost.
- **Expert campaign:** after each game each player's remaining hit points are recorded, at most their base hit points; a defeated player is recorded at 0 and rejoins by healing.

## Coverage boundaries

- As written, the last open scenario is drawn alone and gains two marks, so at least one scenario always fails.
- The environments' Setup abilities, the "after resolving mulligans" ones included, resolve after the mulligans, in the log's order; the encounter deck changes and facedown cards of The Raft Breakout and Stop the Presses! (Failed) are made when the game is set up.
- "Find" searches the encounter deck and its discard pile.
- The unique allies and supports removed from the game include the Daily Bugle supports Stop the Presses! removes at setup; an eliminated player's cards are not recorded.
- Typhoid Mary leaving play other than by being defeated goes to her controller's discard pile, like a card they own.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Mutant Genesis, Age of Apocalypse and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/fne-campaign.test.ts` exercises the campaign setup (the environments on their sides and every Setup ability, the removed titles, the expert hit points and healing), each scenario's campaign setup by its check marks and Kingpin's by the Completed environments, Typhoid Mary's control, flips and victory display, and the facts the victory instructions record. `tests/fne-campaign-log.test.ts` plays the log: the draws and progress marks, failing scenarios, the scenario and Underling choices, the victory and defeat instructions, Kingpin's flips and the campaign's end, the expert hit points and healing, Typhoid Mary and the deck that loses a removed card. `scripts/fne-campaign-check.mjs` (`npm run test:fne-campaign`) creates an expert campaign in the browser, chooses Art Museum Heist against Hammerhead, wins it with Trust Established and a removed ally, adds a card to the shortened deck, starts the next scenario with its Completed environment, Typhoid Mary and the healing, and loses it to progress the scenario.
