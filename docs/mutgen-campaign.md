# Mutant Genesis: official campaign

Mutant Genesis can be played as its official campaign: the five scenarios in order, the campaign log of the rulebook, the campaign roles and role-building, each scenario's campaign instructions and the expert campaign. The campaign's thirty-four faces are executable: the Future Past modular set (Nimrod, Bastion, Nimrod's Portal, Bastion's Machinations and Nano-Sentinel Tech, 32166–32170), the five campaign side schemes and their other sides (Frightened Police and Metro P.D., Enemy of My Enemy and Magneto, Find the Prisoners and Rescue Captives, Surprise Attack and Reactive Defense, Magneto's Fortress and Magneto's Power, 32171–32175) and the twenty role upgrades (32176–32195). All 224 of the box's faces are now executable.

The rules come from the Mutant Genesis rulebook (campaign mode, campaign roles, role-building, the Future Past deck, the campaign log, the expert campaign and each scenario's campaign setup and victory instructions). The engine module is `src/game/mutgen-campaign.ts`; the campaign log, the roles, the role upgrades' campaign pool and the expert campaign live in `src/campaigns.ts`.

## Playing the campaign

In **Campaigns**, choose _Mutant Genesis · official campaign_ as the campaign rules. The scenarios are fixed (Sabretooth, Project Wideawake, Master Mold, Mansion Attack, Magneto); their modular sets can be changed. Each player keeps their identity for the whole campaign; between scenarios, _Use the decks selected in Play_ takes each hero's current aspect and deck from Play. _Expert campaign_ adds persistent damage and healing at a cost.

Before Sabretooth each player chooses a **campaign role** on the campaign card: Brawler (Aggression + Protection), Commander (Aggression + Leadership), Defender (Justice + Protection) or Peacekeeper (Justice + Leadership). Each player's role must be different, whatever their aspect; while Sabretooth is unwon, the roles may be chosen again. Before each scenario, each player may also choose a **role-building** event and upgrade from their role's two aspects: one copy of each joins their deck for that scenario, outside the deck size, unless the deck already holds it.

The campaign card shows the log: each player's role, (expert) hit points, the role upgrades used and the allies lost; the four campaign side scheme boxes; the Future Past cards recorded and removed; Jubilee; and the Captive allies. A loss changes nothing and can be retried, except Magneto: losing the last scenario loses the campaign, standard or expert.

## Role upgrades

Each role has five upgrades, its campaign pool. When the players have earned their role upgrades (always in Sabretooth, and in each later scenario if the previous scenario's campaign side scheme was defeated), each player takes a random upgrade from their pool and puts it into play under their control at the start of the game. After a win, each upgrade that began the game in play leaves the campaign, used or not; a lost game leaves the pool unchanged and the next attempt draws again. Each upgrade removes itself from the game when its ability is used.

| Role        | Upgrades                                                                                                                                                                                                                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brawler     | Coup de Grâce (when you attack: +3 damage and overkill), Swagger (basic defense: +3 DEF, ready your hero), Brazen Defense (when an enemy attacks, spend 1: prevent 3 damage, deal 3 to that enemy), Ferocious Attack (spend 3: 6 damage, ready your hero), War Cry (2 wild for an Attack or Defense event, tough)                              |
| Commander   | Coup de Grâce, Compassion (after you recover: heal 3 among your characters, draw 1), Group Assault (no consequential damage from attacking this phase), Shock and Awe (spend 3: 6 damage, ready your allies), Improvisation (2 wild for an Attack or Tactic event, ready an ally and heal 2 from it)                                           |
| Defender    | Swagger, Surprise! (after you thwart: remove 3 threat among schemes, confuse an enemy), Heroic Intervention (spend 3: remove 5 threat among schemes, tough), Determined Defense (when you defend, spend 2: the attack removes threat from the main scheme instead of dealing damage), Bodyguard (2 wild for a Defense or Thwart event, draw 1) |
| Peacekeeper | Surprise!, Compassion, Rescue Operation (no consequential damage from thwarting this phase), Mentorship (spend 3: remove 5 threat among schemes, ready your allies), Fortitude (2 wild for a Tactic or Thwart event, stun an enemy)                                                                                                            |

Coup de Grâce is offered when the hero's attack deals its damage; Swagger, Determined Defense and Brazen Defense in the defense window before the boost cards; Surprise! after the hero thwarts; Compassion after a basic recovery in alter-ego form. The (attack) and (thwart) abilities follow stun and confusion: a stunned hero's Ferocious Attack or Shock and Awe discards the stun instead of dealing damage, a confused hero's Heroic Intervention, Mentorship or Determined Defense discards the confusion instead of removing threat, and the rest of the ability resolves. The Hero Resource upgrades appear as payment sources only for an event with one of their traits.

## The Future Past deck

The Future Past set is the campaign's own deck, not a modular set: in Sabretooth its five cards are shuffled and set aside. Each campaign side scheme's When Defeated shuffles the top card of the Future Past deck into the encounter deck. After each win, the Future Past cards in the victory display leave the campaign and those in the encounter deck, discard pile or in play (dealt facedown cards included) are recorded; in each later scenario the recorded cards are shuffled into the encounter deck and the others are set aside again.

- **Nimrod** (Elite Sentinel minion, Stalwart, Victory 1): cannot take more than 3 damage each phase.
- **Bastion** (Elite Sentinel minion, Toughness, Villainous, Victory 1): its boost deals it to the player as a facedown encounter card.
- **Nimrod's Portal** (side scheme, Victory 1): when defeated, in player order, each player discards the top 2 encounter cards and takes as much indirect damage as their boost icons.
- **Bastion's Machinations** (side scheme, Victory 1): when revealed, each player places the top 9 cards of their deck facedown under it; they go to their owners' discard piles when it leaves play.
- **Nano-Sentinel Tech** (attachment, Victory 1): when revealed, your nemesis minion enters play engaged with you from the encounter deck, discard pile or your set-aside nemesis set, and it attaches there: +4 hit points and the Sentinel trait. With no nemesis minion to put into play, it is discarded; when its minion is defeated it joins the victory display.

## The campaign side schemes

| Scenario          | Campaign side scheme | Other side                                                                                                                                                 |
| ----------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sabretooth        | Frightened Police    | Metro P.D. (support, Permanent): the first player controls it; Action: exhaust → 1 damage to an enemy or remove 1 threat from a scheme.                    |
| Project Wideawake | Enemy of My Enemy    | Magneto (ally, Victory 1): the first player controls him, outside the ally limit; he heals 1 after attacking and defeating a Sentinel minion.              |
| Master Mold       | Find the Prisoners   | Rescue Captives (environment): keeps the facedown allies; after you defeat a Sentinel minion, spend 1 resource → put one into play under your control.     |
| Mansion Attack    | Surprise Attack      | Reactive Defense, in the defeater's play area: Alter-Ego Action, spend energy, mental and physical resources → 5 damage to each enemy; it leaves the game. |
| Magneto           | Magneto's Fortress   | Magneto's Power, attached to Magneto: +1 ATK and +1 SCH.                                                                                                   |

Each scenario reveals its campaign side scheme after the scenario's own setup. Find the Prisoners' When Revealed has each player place an ally from their deck facedown under it, in player order. Metro P.D., Magneto and Jubilee follow the first player when the first player token passes. Reactive Defense and Rescue Captives are removed from the game when they leave play.

## Setup and victory instructions

- **Every scenario:** the recorded Future Past cards join the encounter deck and the others are set aside; the role upgrades, if earned; role-building; then the campaign side scheme is revealed. Expert campaign: from Project Wideawake on, each player may place an acceleration token on the main scheme to heal to full.
- **Master Mold, Mansion Attack and Magneto:** Jubilee (88B) enters play under the first player's control if she is recorded; each recorded Captive ally may be shuffled into any player's deck (chosen on the campaign card); the allies lost in Master Mold leave their owners' decks.
- **After each win:** the campaign side scheme box is checked if it was defeated; the Future Past bookkeeping; the role upgrades that began the game leave the campaign; Expert campaign: each player's remaining hit points are recorded, capped at their identity's base hit points.
- **Project Wideawake:** Jubilee is recorded if she is in play; each Captive ally that entered play is recorded.
- **Master Mold and Mansion Attack:** Jubilee is recorded if she is in play, otherwise removed from the log. Master Mold: each ally under Find the Prisoners or Rescue Captives is recorded and cannot be used for the rest of the campaign.
- **Magneto:** the campaign is won.

## Expert campaign

After each win, each player's remaining hit points are recorded; the next scenario starts there. Before scenarios 2–5 a wounded player may place an acceleration token on the main scheme to heal to full. A player defeated in a scenario their team won skips its hit point record and rejoins the next scenario that way, which is then required.

## Coverage boundaries

- The Future Past set plays in the campaign; it is not offered as a standalone modular set in Play.
- Role-building offers each event and upgrade of the role's aspects that the hero's deck builder offers; the campaign does not track a personal collection.
- Brazen Defense's 3 damage to the attacking enemy is not treated as an attack. Coup de Grâce applies to one damage packet of an attack that damages several enemies.
- A role upgrade discarded by another effect goes to its owner's discard pile and can be drawn and played (cost 0); it still leaves the campaign after a win only if it began the game in play.
- Civil War's competitive mode has its own page ([civil-war-competitive.md](civil-war-competitive.md)); The Rise of Red Skull, The Galaxy's Most Wanted, The Mad Titan's Shadow, Sinister Motives, NeXt Evolution, Age of Apocalypse, Fear No Evil and Agents of S.H.I.E.L.D. have their own official campaigns ([rors-campaign.md](rors-campaign.md), [gmw-campaign.md](gmw-campaign.md), [mts-campaign.md](mts-campaign.md), [sm-campaign.md](sm-campaign.md), [next-evol-campaign.md](next-evol-campaign.md), [aoa-campaign.md](aoa-campaign.md), [fne-campaign.md](fne-campaign.md), [aos-campaign.md](aos-campaign.md)).

## Verification

`tests/mutgen-campaign.test.ts` exercises each scenario's campaign setup, the Future Past deck, the flips and other sides (Metro P.D. and the first player, Magneto, Find the Prisoners and Rescue Captives, Reactive Defense, Magneto's Power), every Future Past card, the role upgrades' abilities and windows, and the outcome. `tests/mutgen-campaign-log.test.ts` plays the log through all five scenarios: the roles and role-building, the role upgrade pool and the earned upgrades, the Future Past bookkeeping, Jubilee and the Captive allies, the lost allies, Magneto's stakes and the expert campaign. `scripts/mutgen-campaign-check.mjs` (`npm run test:mutgen-campaign`) creates an expert campaign in the browser, chooses a role and a role-building event, wins Sabretooth, heals with an acceleration token, starts Project Wideawake with the earned upgrade and uses Group Assault's Hero Action.
