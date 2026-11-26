# Age of Apocalypse: official campaign

Age of Apocalypse can be played as its official campaign: the five scenarios in order, the campaign log of the rulebook, the side missions with their mission area, MISSION side schemes, OVERSEER minions and Mission Team, each scenario's campaign instructions and the expert campaign. The campaign's twenty-six faces are executable: the Age of Apocalypse encounter set (Agent of Apocalypse and Worldwide Crisis, 45164–45165), the five MISSION side schemes and their Finished sides (45166–45170), Mission Team and its Finished side (45171), the campaign allies Destiny, Blink, Morph and X-Man (45172–45175), Desperate Measures (45176), North American Sea Wall (45177), Panicked Refugees (45178) and the five OVERSEER minions (45179a–45183a), whose other sides are the Prelates. All 220 of the box's faces are now executable.

The rules come from the Age of Apocalypse rulebook (campaign mode, side missions, mission attempts, the campaign log, the expert campaign rules and each scenario's campaign setup and victory instructions). The engine module is `src/game/aoa-campaign.ts`; the campaign log, the mission rewards and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _Age of Apocalypse · official campaign_ as the campaign rules. The scenarios are fixed (Unus, Four Horsemen, Apocalypse, Dark Beast, En Sabah Nur); their modular sets can be changed. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage and healing by threat on the MISSION side scheme.

The campaign card shows the log: each player's (expert) hit points and reward cards, the five MISSION side schemes (available, or struck as defeated or not defeated) and the available and struck OVERSEER minions. A lost game changes nothing and can be retried with no penalty, En Sabah Nur included.

## Side missions

Every campaign scenario shuffles the Age of Apocalypse encounter set into the encounter deck. Scenarios 1–4 reveal a MISSION side scheme chosen at random among those not struck from the log; En Sabah Nur reveals Protect the Professor. An OVERSEER minion chosen at random among those not struck joins it in the **mission area**, and the first player takes control of Mission Team. The board shows the mission area beside the side schemes: the MISSION side scheme's threat (5 per hero) and attempt counters, the minions at the mission and the allies at the mission with their stats and resource icons.

- Cards in the mission area are in play under no player's control, and only abilities that refer to the mission area affect them. Players cannot thwart a MISSION side scheme.
- While a MISSION side scheme is in play, a player who plays an ally chooses, before paying its cost, between their play area and the mission. An ally at the mission does not count against the ally limit and its text box is blank except for traits. Upgrades that attach to an ally may attach to an ally at the mission. A card leaving the mission area goes to its owner's discard pile.
- **Mission Team** (Action, exhaust): the next ally played to the mission this phase costs 2 less, or make a mission attempt. It cannot be discarded, and it follows the first player token.
- **Mission attempt:** discard a card from the top of your deck for each ally at the mission; assign each discarded card to a different ally (a matching resource icon makes that ally participate: a wild icon on the card matches any icon, and any icon matches a wild ally); deal the participants' total ATK to the enemies at the mission one at a time, and remove their total THW from the MISSION side scheme. The OVERSEER cannot take damage while another minion is at the mission, and the MISSION side scheme cannot be defeated while a minion is there.
- After each attempt the MISSION side scheme places an attempt counter and deals 1 damage to each ally at the mission. At 4 counters Mission Team is removed from the game and the mission flips to its Finished side, not defeated. Defeated, the player cards at the mission shuffle into their owners' decks and Mission Team flips (Action: a player draws 1 card).
- Either way the Finished side removes the mission area from the game and resolves its instruction:

| MISSION side scheme       | Not defeated                                   | Defeated                                                                      |
| ------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Liberate the Seattle Core | 2 per hero threat on the main scheme           | Each player adds a set-aside Desperate Measures to their hand                 |
| Evacuate Survivors        | Each player is dealt a facedown encounter card | Each player searches their deck and discard pile for 1 card                   |
| Sabotage the Sea Wall     | North American Sea Wall is revealed            | The Sea Wall is removed from the game; each player deals 3 damage to an enemy |
| Find Lost Mutants         | Each player discards 1 card from their hand    | Each player adds a set-aside campaign ally to their hand                      |
| Protect the Professor     | The players lose the game                      | Each player searches their deck and discard pile for an ally                  |

## The OVERSEER minions

Each has 5 hit points per hero and Victory 5, and its Mission Response follows the discards of each mission attempt:

- **Mister Sinister:** a resource icon can make only one ally participate in each attempt.
- **The Shadow King:** 2 threat on the MISSION side scheme for each mental resource discarded.
- **Abyss:** each discarded card with a wild resource attaches to him facedown and cannot be used for the attempt; they go to their owners' discard piles when he leaves play.
- **Sugar Man:** heals 3 damage for each physical resource discarded.
- **Mikhail Rasputin:** 1 damage to an ally at the mission for each energy resource discarded.

In Apocalypse the chosen OVERSEER's Prelate side is not among the set-aside Prelates.

## The other campaign cards

- **Agent of Apocalypse** (When Revealed): it joins the mission area, or it activates against you. Boost: 1 damage to an ally at the mission and an additional boost card.
- **Worldwide Crisis** (When Revealed): 3 threat on the MISSION side scheme, or take 1 damage and it gains surge. Boost: 1 threat on the MISSION side scheme and an additional boost card.
- **North American Sea Wall** (side scheme, Hinder 2 per hero, Surge, Victory 2): the villain cannot take damage. Boost: it is dealt to you as a facedown encounter card.
- **Panicked Refugees** (obligation in a player's deck): when it enters your hand it is revealed and stays in your play area with its acceleration icon, and you draw 1 card. Alter-Ego Action: exhaust your identity to remove it from the game.
- **Destiny, Blink, Morph and X-Man** (campaign allies, Response after one enters your hand): remove 2 threat from the main scheme, deal 2 damage to the villain, confuse the villain, or give your identity a tough status card.
- **Desperate Measures** (upgrade, limit 1 per ally): +1 THW, +1 ATK and +1 hit point, and a wild resource icon at the mission.

## Setup and victory instructions

- **Every scenario:** the Age of Apocalypse set; the MISSION side scheme's own setup (Liberate the Seattle Core sets Desperate Measures aside, Evacuate Survivors shuffles Panicked Refugees into each deck, Sabotage the Sea Wall shuffles North American Sea Wall into the encounter deck, Find Lost Mutants sets the campaign allies aside); the OVERSEER and Mission Team; then each player searches their deck for an ally and adds it to their hand, counted toward the opening hand (expert campaign: one sharing a trait with their hero).
- **The log's instructions for the rest of the campaign:** Liberate the Seattle Core defeated, each player may shuffle a copy of Desperate Measures into their deck (a checkbox on the campaign card); Evacuate Survivors defeated, each player chooses an upgrade from any aspect, and not defeated, Panicked Refugees joins each deck; Sabotage the Sea Wall defeated, each player chooses a support from any aspect, and not defeated, North American Sea Wall joins every encounter deck; Find Lost Mutants defeated, each player chooses a different campaign ally. The chosen cards are outside the deck size and are recorded when the next scenario starts.
- **En Sabah Nur:** Protect the Professor; Professor X cannot enter play.
- **After each win:** the MISSION side scheme is struck from the log as defeated or not; a defeated OVERSEER is struck; Expert campaign: each player's remaining hit points are recorded, capped at their identity's base hit points.
- **En Sabah Nur won:** Protect the Professor defeated wins the campaign; not defeated loses it.

## Expert campaign

After each win, each player's remaining hit points are recorded; the next scenario starts there. Before scenarios 2–5 a wounded player may place 3 threat on the MISSION side scheme to heal to full. A player defeated in a scenario their team won skips its hit point record and rejoins the next scenario that way, which is then required.

## Coverage boundaries

- A mission attempt is offered only while at least one ally is at the mission: with none, it could only add an attempt counter.
- An ally's stats at the mission come from its printed THW, ATK and hit points and the "Attached ally gets +N" bonuses of its upgrades; other abilities of an upgrade at the mission do not apply. Only upgrades that attach to an ally through the ordinary attachment prompt can target an ally at the mission.
- Mister Sinister's restriction counts each resource icon used to make an ally participate.
- Blink and Morph target the villain whose activation is current (in Four Horsemen, the active villain).
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Mutant Genesis, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/aoa-campaign.test.ts` exercises each scenario's campaign setup (the random mission and OVERSEER, each mission's setup, Apocalypse's Prelates, the expert healing and the opening hand's searched ally), playing allies to the mission and Mission Team's reduction, Desperate Measures, mission attempts with each OVERSEER's Mission Response, the defeated and failed Finished sides of every mission, the encounter cards, Panicked Refugees, the campaign allies, Professor X, Mission Team's control and the outcome. `tests/aoa-campaign-log.test.ts` plays the log: struck missions and OVERSEERs, each mission's rewards and penalties, the reward cards, En Sabah Nur's stakes and the expert campaign. `scripts/aoa-campaign-check.mjs` (`npm run test:aoa-campaign`) creates an expert campaign in the browser, starts Unus with its mission area, makes a mission attempt, plays an ally to the mission after Mission Team's reduction, wins Unus, chooses Evacuate Survivors' reward and heals with threat on the mission.
