# Civil War: competitive mode

Civil War and Synthezoid Smackdown can be played as their competitive mode: two teams of one or two players, the Registration team against the Resistance team. Each team brings a leader with its main scheme deck and encounter deck, and fights the other team's. The mode adds the Standard PvP set (Righteous Cause, Whatever It Takes, Targeted Strike ×2, Choosing Sides / Now It's Personal; four copies, one with each pair of leaders), the six leaders' competitive player cards, and the competitive readings of the Civil War encounter cards.

The rules come from the Civil War rulebook's competitive mode (team setup, the order of phases, "your leader", "the enemy leader" and "the enemy team", leader attacks, victory, the equal-phases rule and the tie-breaks) and from the cards. The engine modules are `src/game/competitive.ts` (one team's game area) and `src/game/competitive-match.ts` (the match).

## Playing a match

On the lobby, _Competitive match (Civil War)_ opens the setup: each team chooses its leader (Registration: Iron Man, Captain Marvel or She-Hulk; Resistance: Captain America, Spider-Woman or Vision), its stage 1 and stage 2 main schemes, one to four modular sets and one or two players with their heroes and aspects. An identity cannot share a title with its own team's leader, and every player chooses a different identity.

The match is played on one device. When the other team must act (its phase, an answer to its own game area's prompt, or a choice the enemy team makes), the board is hidden and the device passes to it. The match banner shows the round and phase, the team that acts, and both game areas at a glance (each enemy leader's hit points and main scheme); _View the other game area_ shows the other game area without its hands. The match is saved on the device apart from the cooperative mission.

## The match

- **Game areas.** Each team plays in its own game area against the enemy team's leader, main scheme deck and encounter deck, in which the leader's copy of the Standard PvP set replaces the Standard set. Each team's own leader's four competitive cards are set aside. Superhero Registration Act and Superhero Resistance find Choosing Sides instead of the leader's side scheme.
- **Rounds.** The Registration team plays its hero phase, then the Resistance team; then the Registration team's villain phase and the Resistance team's. A team's game area waits while the other team plays.
- **Your leader.** An ability that reaches your leader (your leader attacks, schemes, is stunned, gets an attachment or a facedown boost card, your leader's main scheme gains or loses threat) resolves in the other game area before the ability goes on; that team answers its own prompts there.
- **Leader attacks.** A leader attacking the other leader ignores guard and has no defender: it resolves in the attacker's game area, where that team's first player resolves the boost card from the attacker's encounter deck, and its damage is dealt to the other leader, whose caps apply there (Choosing Sides: 2 damage at most; Provoked Response: 3). Minions that attack your leader (Venom, Iron Fist, Taskmaster) do the same, without a boost card.
- **The enemy team's choices.** Targeted Strike, Choosing Sides, Calculated Risk, Recruited by Cap and every Civil War card the cooperative mode resolves by the grim rule (the Iron Man attachments, S.H.I.E.L.D. Recruits, The Initiative, Life Model Decoy, Colleen Wing and Shang-Chi for Unregistered identities, Daredevil, Resistance Fighter, Mad Jack's Platform, Phase Disruption, Secret Avengers and the others) are answered by the enemy team.

## The Standard PvP set

| Card                               | In the match                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Righteous Cause                    | The enemy leader schemes; with more than 1 player on your team, it gets an additional facedown boost card.                                                                                                                                                                                                                                                |
| Whatever It Takes                  | Hero form: the enemy leader attacks you. Alter-ego: it attacks your leader.                                                                                                                                                                                                                                                                               |
| Targeted Strike (×2)               | The enemy team deals you one of the top 5 encounter cards facedown. As a boost card, 1 boost icon for each player on your team.                                                                                                                                                                                                                           |
| Choosing Sides / Now It's Personal | Permanent; the enemy leader takes 2 damage at most from each attack. After its last threat is removed, the enemy team deals each player one of the top 5 encounter cards facedown and it flips to Now It's Personal, given to the first player; its Action removes it from the game for each player to take 2 of your leader's set-aside cards into hand. |

## The leaders' competitive cards

| Leader          | Cards                                                                                                                                                                                                                                                                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Iron Man        | The Futurist (he schemes without a boost card), Target Lock (he attacks; with a mental resource, an attachment on the enemy leader with a Hero Response or Hero Interrupt is discarded), High-Tech Suit (attaches to him as a Tech attachment; any player there may spend energy and mental resources to discard it), Suit Up (he gets a tough status card). |
| Captain Marvel  | Provoked Response (the enemy leader's attack against you goes to her, 3 damage at most), You Started This (she attacks; with an energy resource, the enemy leader is confused), Alpha Flight Recruit (heals its ally after energy counters are placed on her Energy Channel), Raw Power (2 energy counters on Energy Channel).                               |
| She-Hulk        | You're Out of Order! (prevents 3 of the threat that would be placed on the main scheme), She-Hulk Smash (she attacks; with a physical resource, the enemy leader is stunned), Make Me Angry (attaches to her; after a hero or leader attacks her, she attacks back), Legal Counsel (moves 1 threat to her main scheme).                                      |
| Captain America | No, You Move! (Cap's Shield attaches to him and he takes the enemy leader's attack against you), Fighting Dirty (he attacks; with a physical resource, the enemy leader is stunned), Recruited by Cap (a minion engaged with you engages a player of the enemy team's choice), The People's Hero (he gets a facedown boost card).                            |
| Spider-Woman    | Double Agent (2 threat off the main scheme, 2 on her main scheme), Spider-Blast (she attacks; with a mental resource, the enemy leader is confused), Hard to Hit (attaches to her with a tough status card; after her attack, 2 skill counters on Finesse), Secret Contact (2 skill counters on Finesse).                                                    |
| Vision          | Calculated Risk (his encounter deck's top 5 cards: one dealt facedown to the enemy team's first player), Synthezoid Strike (he attacks; Dense: +1 ATK and piercing; Intangible: it flips to Dense first), Phased Out (discards an attachment with a Hero Response or Hero Interrupt from the enemy leader), Android Assistance (his mass form flips).        |

The resources' abilities are Hero Responses (Android Assistance a Hero Interrupt): they are offered in hero form after the resource is spent. A card that attaches to your leader goes back to its owner's discard pile when it leaves play there.

## Competitive readings

| Card                                       | In competitive mode                                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Venom, Iron Fist                           | Attack your leader.                                                                                                        |
| Mimicked Move                              | Taskmaster in play attacks your leader; otherwise the enemy leader gets a tough status card and a facedown boost card.     |
| Bullseye                                   | The enemy team discards an attachment from your leader; otherwise you discard an upgrade you control.                      |
| Luke Cage, Atlas / Jessica Jones, Songbird | Stun / confuse your leader, revealed and as boost cards.                                                                   |
| Penance                                    | 2 damage to your leader, revealed and as a boost card.                                                                     |
| Excessive Force, Iron Fist (boost)         | The enemy leader attacks your leader after the activation, without a boost card.                                           |
| Spectacular!, Cloak                        | Also remove 2 threat from your leader's main scheme.                                                                       |
| Neighborhood Hero                          | Moves 2 threat from your leader's main scheme to itself.                                                                   |
| Tangled Up                                 | Attaches to your leader; when it would scheme or attack, Tangled Up is discarded instead.                                  |
| Spider-Man                                 | Also attacks your leader while Tangled Up is attached to it; Tangled Up is dealt to you only when he attacks no one.       |
| Darkforce                                  | After the attached leader schemes, as much threat comes off your leader's main scheme; then Darkforce is discarded.        |
| Drafted                                    | The enemy team sends you a minion engaged with them, with Drafted attached; otherwise its cooperative effect.              |
| Switching Sides                            | A player on the enemy team may spend resources equal to the discarded ally's cost to put it into play under their control. |

## Victory

A team wins by defeating the enemy leader, by its leader completing its main scheme 2B, or by its leader defeating every identity of the enemy team. The match ends only once both teams have played an equal number of phases: after a game area ends during a Registration phase, the Resistance team still plays its matching phase, and a defeated Resistance leader stays in play for it (its attacks still resolve). Two teams that both win tie, broken in order by: the enemy main scheme deck did not advance past stage 1B; fewer minions and side schemes in the game area; less threat on the main scheme; more remaining identity hit points; fewer attachments on the leader. Two teams that both lose both lose.

## Coverage boundaries

- The match is a hotseat match on one device; there is no online play.
- A minion that moves to the other game area (Drafted, Recruited by Cap) keeps its damage and status cards; its attachments are discarded as it leaves.
- A card that leaves the other game area is rebuilt in its owner's discard pile (or that encounter discard pile), as the same card.
- When a game area ends during the other team's phase, that team plays no more phases in it.

## Verification

`tests/competitive.test.ts` plays matches through the controller: the setup of both game areas, the order of the phases, every leader's competitive cards, the Standard PvP set, Choosing Sides and Now It's Personal, the competitive readings, the enemy team's prompts, the end of the match after the matching phase, a defeated leader's last attack, the tie-break and both teams losing. `scripts/competitive-check.mjs` (`npm run test:competitive`) sets up a match in the browser, plays both teams' mulligans with the handoff between them, plays a hero phase and checks the match banner and the other game area's summary.
