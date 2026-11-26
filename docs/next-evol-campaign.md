# NeXt Evolution: official campaign

NeXt Evolution can be played as its official campaign: the five scenarios in order, the campaign log on the back cover of the rulebook, each scenario's campaign instructions and the expert campaign. The campaign's twenty cards are executable: the six campaign player side schemes and the campaign environments on their other sides (40190–40195), Safehouse (40197), Lady Mastermind, Malice, Scrambler, Vanisher, Under Pressure and Overburdened (40198–40203) and Hope Summers (40204), the basic ally the campaign prohibits in player decks. Pouches (40196) keeps its declarative resource registration.

The rules come from the NeXt Evolution rulebook (campaign mode, the campaign player side schemes and environments, the campaign log, the expert campaign and each scenario's campaign instructions). The engine module is `src/game/next-evol-campaign.ts`; the campaign log, the scheme choice and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _NeXt Evolution · official campaign_ as the campaign rules. The scenarios are fixed (Morlock Siege, whose villains are the Marauders, On the Run, Juggernaut, Mister Sinister, Stryfe); their modular sets can be changed. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage and healing at a cost.

Before each scenario the group chooses a **campaign player side scheme** on the campaign card, from those not chosen before. The choice is marked in the campaign log for that scenario: a lost scenario is replayed with the same scheme, which must be defeated again to earn its environment. The campaign card shows the log: each player's (expert) hit points, Marauders Defeated, Morlocks Saved, Hope Summers's damage after Juggernaut and Mister Sinister, and the player side scheme table (scheme, encounter card, environment, the scenario it was chosen for and whether it was earned). A loss changes nothing else and can be retried, except Stryfe in an expert campaign.

## The campaign player side schemes

| Scheme              | Encounter card  | Environment                                                                                                   |
| ------------------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| Assemble the Team   | Malice          | Team Assembled: each player may put an ally with a printed cost of 3 or less into play from deck or discard.  |
| Establish Safehouse | Vanisher        | Safehouse Established: the first player puts the Safehouse support into play.                                 |
| Gear Up             | Overburdened    | Geared Up: each player shuffles a Pouches into their deck.                                                    |
| Mission Prep        | Scrambler       | Mission Prepped: each player puts an upgrade with a printed cost of 2 or less into play from deck or discard. |
| Practice Maneuvers  | Lady Mastermind | Practiced Maneuvers: each event with a printed cost of 3 or more costs 1 less.                                |
| Prepare Defenses    | Under Pressure  | Prepared Defenses: each hero gets +1 DEF and retaliate 1.                                                     |

The chosen scheme enters play with 4 threat per player and does not count against the player side scheme limit. When it is defeated it flips: its environment enters play (the first four with 1 counter, spent by their Action, which any player may trigger). Every scheme marked as chosen adds its encounter card to the encounter deck, this scenario's included. If the players win with a campaign environment in play, it is marked _Earned_ and enters play at the start of every later scenario; a scheme left undefeated at the win is removed from the campaign.

## Setup

- **Morlock Siege:** the chosen scheme and its encounter card.
- **On the Run:** the villains recorded as Marauders Defeated leave the game before Gotta Get Away's Setup chooses the villain (their minions stay in the encounter deck); for each Morlock saved, a player the group chooses searches their deck for one card; with an earned environment, each enemy gets a tough status card. Expert campaign: healing places an acceleration token on the main scheme.
- **Juggernaut:** 1 momentum counter on Juggernaut for each campaign environment in play; Black Tom Cassidy and a Creeping Willow, shuffled together, are dealt one to each player as facedown encounter cards, and a card left over is shuffled into the encounter deck. Expert campaign: healing deals you a facedown encounter card.
- **Mister Sinister:** Teleported Away enters play with 1 additional threat for each campaign environment; the players choose to place the damage recorded for Hope Summers on her or as much threat on Teleported Away. Expert campaign: healing places an acceleration token.
- **Stryfe:** 1 threat on Stryfe's Grasp for each campaign environment; Hope Summers's damage or as much threat on Stryfe's Grasp; in player order, each player discards encounter cards until a minion or a Psionic attachment and reveals it; the encounter discard pile is shuffled back. Expert campaign: healing deals you a facedown encounter card.

The earned environments enter play with the scenario's setup. The other steps follow the scenario's own setup and the opening hands, in the order above; the chosen scheme and the encounter cards come after them (in Stryfe, after the discard step), then the expert campaign's healing.

## Victory instructions

- **Morlock Siege:** the title of each villain under Routed is recorded as Marauders Defeated, and the Morlock allies still in play as Morlocks Saved.
- **Juggernaut and Mister Sinister:** the damage on Hope Summers is recorded.
- **Every scenario:** each campaign environment in play is marked _Earned_.
- **Stryfe:** the campaign is won.

## Expert campaign

After each win, each player's remaining hit points are recorded, capped at their identity's base hit points; the next scenario starts there. Before On the Run and Mister Sinister a wounded player may place an acceleration token on the main scheme to heal to full; before Juggernaut and Stryfe, deal themself a facedown encounter card. A player defeated in a scenario their team won skips its victory instructions and rejoins the next scenario that way, which is then required. Losing to Stryfe loses the campaign.

## The campaign's encounter cards and Hope Summers

- **Lady Mastermind** (Surge): you take damage equal to the printed cost of the most expensive event in your hand; her boost discards an event from your hand.
- **Malice** (Surge): when defeated, it attaches to the non-Psionic ally with the highest cost (ties: the active player chooses); that ally becomes a Possessed minion engaged with its controller, with a blank text box, SCH equal to its THW and no consequential damage. The ally returns to its owner if Malice leaves play.
- **Scrambler** (Surge): discard an upgrade you control.
- **Vanisher** (Surge): return the support you control with the highest cost to your hand; its boost does the same.
- **Under Pressure** (Surge, side scheme): its boost gives the villain an additional boost card for the activation.
- **Overburdened** (Surge): discard a resource card from your hand or take 2 damage; its boost does the same.
- **Safehouse** (support): Alter-Ego Action, once per round per player: heal 2 damage from your identity or draw 1 card.
- **Hope Summers** (40204, basic ally): she gains each trait on your identity; after you play her from your hand you may search your deck for a Superpower card. The campaign removes her from player decks.

Lady Mastermind, Malice, Scrambler, Vanisher, Under Pressure and Overburdened are encounter cards (the catalog lists their faction as campaign). The campaign player side schemes and environments are removed from the game when they leave play.

## Coverage boundaries

- Black Tom Cassidy and Creeping Willow come from the encounter deck when the Black Tom Cassidy set is in it, and are added otherwise.
- Team Assembled and Mission Prepped offer one card per title; an upgrade that attaches asks for its target.
- Safehouse's Alter-Ego Action is printed for any player; the board offers it to its controller, since other players' cards are shown for inspection only.
- Hope Summers's gained traits answer trait checks made through the engine's trait rules; cards that read printed traits alone do not see them.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, Mutant Genesis, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/next-evol-campaign.test.ts` exercises each scenario's campaign setup, the chosen scheme and its encounter card, the player side scheme limit, the flip to the environment, each environment and Safehouse, each encounter card, Malice's possession, Hope Summers and the outcome. `tests/next-evol-campaign-log.test.ts` plays the log through all five scenarios: the scheme choice and its replay after a loss, Marauders Defeated and Morlocks Saved, earned environments, Hope Summers's damage, persistent damage, healing, defeated players and Stryfe's stakes. `scripts/next-evol-campaign-check.mjs` (`npm run test:next-evol-campaign`) creates an expert campaign in the browser, chooses a scheme, wins Morlock Siege, heals with an acceleration token and uses Team Assembled's Action in On the Run.
