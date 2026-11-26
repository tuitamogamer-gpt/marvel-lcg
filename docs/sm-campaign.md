# Sinister Motives: official campaign

Sinister Motives can be played as its official campaign: the five scenarios in order, the reputation track on the rulebook's page 22 and the campaign log on page 23, each scenario's campaign instructions and the expert campaign. The campaign's twenty-five cards are executable: Public Outcry (27174, both sides), Smear Campaign (27175), the five "Campaign - Community Service" side schemes (27176–27180), Snitches Get Stitches (27181) and the eight "Campaign - S.H.I.E.L.D. Tech" upgrades with their Enhanced sides (27182–27189). Venom (Eddie Brock) (27190) and Symbiote Suit (27191) were already playable; the campaign prohibits them in player decks and puts them into play itself.

The rules come from the Sinister Motives rulebook (campaign mode, prohibited cards, campaign-specific cards, the reputation track and its conditions, the campaign log, the expert campaign, and each scenario's campaign instructions). The engine module is `src/game/sm-campaign.ts`; the reputation track, the campaign log and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _Sinister Motives · official campaign_ as the campaign rules. The scenarios are fixed (Sandman, Venom, Mysterio, The Sinister Six, Venom Goblin); their modular sets can be changed, except for the prohibited Osborn Tech and Sinister Assault sets, which the builder does not offer. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage and resets to full hit points by facedown encounter cards.

The campaign card shows the reputation track and the campaign log: each player's (expert) hit points, S.H.I.E.L.D. Tech, Aspect Advantage and Planning Ahead; the nodes marked; the Community Service side schemes recorded; Waking Nightmare; Last Ones Standing; the Osborn Tech attachments; the final reputation score; and the track's boxes, checked as their nodes are marked. A loss changes nothing and can be retried, except Venom Goblin in an expert campaign.

## Setup

Every scenario puts **Public Outcry** into play (the Standard Mode side in standard mode, the Expert Mode side in expert mode) and shuffles **Smear Campaign** into the encounter deck. Then:

- **Sandman:** a random Community Service side scheme is shuffled in. Expert campaign: 2 more sand counters on City Streets, then its Surging Sands.
- **Venom:** a random Community Service side scheme not recorded in the log. Expert campaign: a facedown boost card on each identity.
- **Mysterio:** Venom (Eddie Brock) enters play under the first player's control; Snitches Get Stitches and a Community Service side scheme not recorded join the encounter deck. Expert campaign: in player order, each player shuffles the top 2 encounter cards into their deck.
- **The Sinister Six:** Venom, Snitches Get Stitches and a Community Service side scheme as for Mysterio; Light at the End gets the threat recorded as Waking Nightmare.
- **Venom Goblin:** the Sinister Assault minions named after the villains recorded as Last Ones Standing are shuffled in. Expert campaign: 1 more threat on each main scheme.

In scenarios 2–5 the marked nodes' Setup instructions follow, the left side of the track from top to bottom, then the right side (see below). The expert campaign's hit points and resets come last. The steps that touch decks, hands and players' play areas follow the opening hands.

## The reputation track

After each victory the group's reputation value is the victory points in the victory display plus 1 for each condition met: no side schemes in play, fewer than 1 acceleration token per player in play, no minions in play, no threat on the main scheme (Venom Goblin: on any main scheme) and no defeated identities. That many nodes are marked from the topmost unmarked node; a negative value marks none. Nodes beyond 25 count toward the final score.

| Node | Left box                                                                                                                                        | Right box                                                                                                                                                           |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **S.H.I.E.L.D. Tech:** each player in turn is dealt 3 upgrades at random from those no player has taken and may add 1 to their deck.            | **Osborn Tech:** one attachment recorded at random. _Setup:_ each recorded Osborn Tech joins the encounter deck.                                                    |
| 5    | Each player may take 1 additional mulligan.                                                                                                     | _Setup:_ 1 threat per player on the main scheme.                                                                                                                    |
| 9    | **Aspect Advantage:** each player chooses an aspect card from any aspect and adds its maximum copies to their deck.                             | _Setup:_ in player order, each player puts a minion from the encounter deck or discard pile into play engaged with themself, or is dealt a facedown encounter card. |
| 13   | _Setup:_ each S.H.I.E.L.D. Tech upgrade flips to its Enhanced side.                                                                             | **Osborn Tech:** another attachment at random.                                                                                                                      |
| 17   | **Planning Ahead:** each player chooses a card from their deck. _Setup:_ each player adds a copy from their deck or discard pile to their hand. | _Setup:_ the first player reveals a scenario-specific side scheme from the encounter deck or discard pile, with 1 threat per player on it.                          |
| 21   | _Setup:_ each player may put a Helicarrier into play.                                                                                           | **Osborn Tech:** a third attachment at random.                                                                                                                      |
| 25   | _Setup:_ each player may put a Symbiote Suit into play.                                                                                         | _Setup:_ a facedown encounter card for each player.                                                                                                                 |

White boxes resolve as their nodes are marked: the Osborn Tech attachments are chosen at once (with a seed derived from the game, so a recorded victory is reproducible), and the players' choices wait on the campaign card, one at a time, before the next scenario can start. A player defeated in an expert campaign's win does not take part in its rewards. S.H.I.E.L.D. Tech, Aspect Advantage and Planning Ahead cards do not count toward deck size: the Tech upgrade (Setup) begins each game in play and the Aspect Advantage copies are added to the deck.

## Victory instructions

- **Scenarios 1–4:** the reputation track is marked, and a Community Service side scheme in the victory display is recorded.
- **Mysterio:** Waking Nightmare records the Illusion cards in all player decks.
- **The Sinister Six:** Last Ones Standing records the name of each villain in play.
- **Venom Goblin:** the campaign is won; the reputation track is marked and the final reputation score records the nodes marked.

## Expert campaign

After each win, each player's remaining hit points are recorded, capped at their identity's base hit points; the next scenario starts there. Before scenarios 2–5, a wounded player may deal themself 1, 2, 2 or 3 facedown encounter cards to reset to full hit points. A player defeated in a scenario their team won skips its victory instructions and rejoins the next scenario that way, which is then required. Losing to Venom Goblin loses the campaign.

## The campaign's cards

- **Public Outcry** (Uses 2 or 3 notoriety counters per player, Victory 1): each defeated minion or side scheme removes 1 counter; without counters it enters the victory display. Its Standard side's acceleration icon counts in step one of the villain phase; its Expert side's hazard icon deals another encounter card.
- **Smear Campaign:** 2 notoriety counters on Public Outcry, then it is removed from the game; without Public Outcry, 2 threat on the main scheme. In expert mode it gains surge.
- **Back Alley Burglary:** after you thwart it, spend a physical resource or discard a random card from your hand.
- **Cat in a Tree:** as an additional cost to thwart it, take 2 indirect damage.
- **Henchmen Heist:** threat removed from it goes on the main scheme.
- **Off the Rails:** a speed counter each time the villain phase begins; at the second it is removed from the game and each player discards the top 3 cards of their deck.
- **Rubble Rescue:** a basic thwart against it uses ATK instead of THW when ATK is higher.
- **Snitches Get Stitches** (Victory -1): attaches to Venom (Eddie Brock), or gains surge. Each villain attack targets Venom, under whichever player's control; if that attack defeats him, Venom and Snitches Get Stitches enter the victory display. Its Action exhausts Venom and spends 2 resources of the same type to discard it.
- **S.H.I.E.L.D. Tech** (Permanent): Compact Darts (an Alter-Ego Action loads 3 darts once per round; after your hero attacks, a dart deals 1 damage to an enemy, Enhanced: to up to 2 different enemies), Impact-Dampening Suit (+2 hit points and, at the start of the villain phase, 1 resource to reduce each enemy attack's damage by 1; Enhanced: +3 hit points and the top card of your deck to prevent 1 attack damage), Laser Goggles (−1 THW, +1 ATK and overkill on basic attacks; Enhanced: +2 ATK, overkill and piercing), Propulsion Gauntlet (exhaust it and take 2 indirect damage to ready your hero; Enhanced: +1 THW, ATK and DEF this phase), Retinal Display (+1 THW; basic thwarts ignore crisis icons and target only the scheme with the most threat; Enhanced: +2 THW and patrol ignored too), Shock Knuckles (after a basic attack, discard the top encounter card and stun the enemy without boost icons on it; Enhanced: +1 ATK and 1 or fewer icons), Wave Bracers (−1 ATK, +1 DEF, retaliate 1 and steady; Enhanced: +2 DEF and stalwart) and Wrist Navigator (attaches to each minion or side scheme that enters play; when that card is defeated, draw 1 card, Enhanced: draw 2 and discard 1).

Public Outcry, Smear Campaign, the Community Service side schemes and Snitches Get Stitches are encounter cards (the catalog lists their faction as campaign): they have no owner and go to the encounter discard pile, the victory display or out of the game.

## Coverage boundaries

- Wrist Navigator's attachment is tracked by the campaign state; the upgrade stays shown in its controller's play area. It answers minions and side schemes entering play after setup, and returns when the attached card leaves play.
- Public Outcry's Response always benefits the players and resolves automatically.
- Back Alley Burglary answers the identity's thwarts; Cat in a Tree's cost applies to thwarts (basic thwarts, thwart events and allies' thwarts), not to effects that only remove threat.
- Aspect Advantage offers the aspect cards the deck builder supports for that hero, one per title.
- The optional expert deck restriction (keeping aspect and basic cards) is not enforced.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, NeXt Evolution, Mutant Genesis, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [mutgen-campaign.md](mutgen-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/sm-campaign.test.ts` exercises each scenario's campaign setup, Public Outcry in both modes, Smear Campaign, every Community Service side scheme, Snitches Get Stitches and Venom, each S.H.I.E.L.D. Tech upgrade and its Enhanced side, the reputation track's setups (Osborn Tech, threat, the additional mulligan, minions, a side scheme, Helicarrier, Symbiote Suit, Planning Ahead and facedown cards), Waking Nightmare, Last Ones Standing, the expert campaign and the reputation value. `tests/sm-campaign-log.test.ts` plays the log through all five scenarios: the reputation track, the rewards dealt one player at a time, a retried loss, persistent damage, resets by facedown encounter cards, defeated players, deck changes and Venom Goblin's stakes. `scripts/sm-campaign-check.mjs` (`npm run test:sm-campaign`) creates an expert campaign in the browser, wins Sandman, chooses a S.H.I.E.L.D. Tech upgrade, resets to full hit points and starts Venom with the upgrade in play.
