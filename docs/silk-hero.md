# Silk

Silk's hero pack is imported in full: **Silk** and **Cindy Moon** with her eleven signature cards, Silk Sense Overload and Morlun's nemesis set, the protection and basic cards of her original 40-card starter deck, the pack's three other aspect cards, Spider-Man 2099 (leadership), Spider-Woman (aggression) and Quick Quip (justice), and its **Growing Strong** modular set.

The engine modules are `src/game/silk.ts` and, for the modular set, `src/game/growing-strong.ts`. Energy, Genius and Strength already compiled as exact equivalents. Three cards reprint native ones and are registered as those rules codes, keeping their own printings: Not Today! (52015), Spider-Man (52022) and Across the Spider-Verse (52023) reprint Rogue's Not Today! (38016) and Sinister Motives' Spider-Man (27049) and Across the Spider-Verse (27018). The modules that hold those rules now read the rules code. The imported catalog, original starter list and artwork remain unchanged.

## Tucked cards

The pack's rules insert: a tucked card is placed faceup under another card and is not in play; when the card it is under leaves play, the cards tucked under it are discarded. The engine keeps the encounter cards tucked under an identity beside that player's zones and returns them to the encounter discard pile when they are discarded, whatever discards them.

- Any identity can have encounter cards tucked under it: Hunting the Spider-Bride tucks itself under the identity of the player who reveals it. Only Silk keeps no more than 4; when a fifth arrives, her player chooses which cards to discard until 4 remain.
- A card tucked "by a player card effect" is one that a player card moves, the identity included: Silk Sense, Smooth as Silk, Get the Scoop, Albert Moon, Eidetic Memory and Spider Reflexes. Silk Sense Overload takes those instead. Hunting the Spider-Bride tucks itself by its own encounter effect.
- A card discarded from under an identity "by a player card effect" is one that Cindy Moon's ability, Swinging Silk Kick, Wallcrawl, Organic Webbing or Silk's own limit discards. A discarded Hunting the Spider-Bride then deals 2 damage to that identity. Its own random discard and Morlun's When Defeated are encounter effects.
- Encounter sets are compared by the set printed on each card; a villain's stages and main schemes share their scenario's set.

## Rules

- **Silk** (hero): **Silk Sense** (Response): after you defeat a minion or side scheme, or resolve a treachery card, tuck that card under Silk from the encounter discard pile. The response is offered while the card is in that pile: a treachery that stays in play, or a minion that goes to the victory display, cannot be tucked.
- **Cindy Moon** (alter-ego): discard a card tucked under her to draw 2 cards, once per round.
- **Signature cards:** Smooth as Silk (Hero Action) chooses an enemy or encounter scheme in play and discards encounter cards from the top of the deck until one from the same set is discarded, then tucks it; it stops when the deck runs out. Swinging Silk Kick deals 7 damage to an enemy, or 9 with overkill after discarding a tucked card from that enemy's set. Wallcrawl removes 2 threat from a scheme, then 3 more from a scheme after discarding a tucked card from its set. Get the Scoop (player side scheme, 4 threat) loses 2 threat when any player's alter-ego exhausts, and when defeated the Cindy Moon player looks at the top 2 encounter cards and tucks 1. Albert Moon (Alter-Ego Action) tucks the top encounter card under Cindy Moon or heals 1 damage from her for each tucked card. J. Jonah Jameson finds Get the Scoop and puts it into play (Alter-Ego Action) and removes 2 threat from a side scheme (Action). Eidetic Memory exhausts when you reveal a card from the same set as a tucked card: that card is tucked and the tucked one is revealed instead. Organic Webbing gives Silk +1 THW and, discarding a tucked card, readies her with the Aerial trait until the end of the round. Outwit, Spider Claws and Spider Reflexes exhaust as she makes a basic thwart, a basic attack (with piercing) or defends, for +1 to that power for each tucked card from the target's or attacker's set; after that attack, Spider Reflexes tucks the top card of the encounter discard pile.
- **Silk Sense Overload** goes to the Cindy Moon player and stays in play in their area: a card a player card effect would tuck under her identity is tucked under it instead. With 2 cards under it she may discard it; with 3 or more, remove it from the game. Either way its cards are discarded.
- **Morlun's nemesis set:** Morlun (Elite, Inheritor) gets +1 SCH and +1 ATK for each encounter card tucked under each identity, and when defeated discards each Hunting the Spider-Bride tucked under each identity. The Great Hunt (2 threat, hazard icon) places 1 additional threat for each card tucked under each identity. Hunting the Spider-Bride (surge) discards 1 of your tucked cards at random if you have 4, then tucks itself under your identity.
- **Protection and basic cards:** Scarlet Spider takes the damage another Web-Warrior identity would take. Spider-Byte costs 1 less for each Tech card you control. "Stop Hitting Yourself" deals damage equal to your DEF for that attack to the attacker after you defend and take no damage. Dr. Sinclair (Alter-Ego Action, any player) spends a mental resource to heal damage equal to your REC, and you may discard 1 status card from your identity. Energy Shield (Max 1 per character) attaches to an identity and spends X energy resources to prevent X damage to it. Ready for a Fight (Requirement physical, Max 1 per player) is discarded when an enemy would scheme: change to hero form, and that enemy attacks you instead. Stun Gun (2 charge counters) stuns a minion for 1 counter or the villain for 2. Madame Web looks at the top X encounter cards, where X is your Web-Warrior cards, discards up to 1 and puts the rest back in the order you choose. Investigative Journalism (Team-Up: Cindy Moon and Peter Parker) cancels an enemy's scheme activation while you are in alter-ego form and confuses that enemy. Not Today!, Spider-Man and Across the Spider-Verse resolve as their original printings.
- **The pack's other aspect cards:** Spider-Man 2099 returns a Web-Warrior ally in play to its owner's hand after he uses a basic power. Spider-Woman deals 1 damage to an enemy after a Web-Warrior ally, herself included, enters play. Quick Quip (Requirement mental) deals 1 damage to a Web-Warrior character you control as its additional cost and places 2 confused status cards on up to 2 enemies.

## Growing Strong

Growing Strong (Atlas, Grow Invulnerable, Growing Strong ×2 and Titanic Proportions ×2) is selectable in every scenario with modular sets.

- **Atlas** (Elite, Thunderbolt; villainous, Victory 1) gets +2 hit points for each growth counter on him, and after each villain phase ends he gains one.
- **Grow Invulnerable** (5 threat, crisis icon) places 1 additional threat for each growth counter on Atlas. While it is in play, the players lose the game as soon as Atlas has 10 or more growth counters.
- **Growing Strong** finds Atlas in the encounter deck or discard pile and reveals him, or, when he is already in play, has him engage you; he then activates against you (attacks you in hero form, schemes in alter-ego form). When he cannot be found or does not activate, the card gains surge. As a boost card it gives the activating enemy a tough status card.
- **Titanic Proportions** deals the players as a group X indirect damage, where X is the number of growth counters on Atlas in play; in a multiplayer game they assign each point to a player. With X under 3 it gains surge. As a boost card it places a growth counter on Atlas in play.

## Interface

- Atlas shows his growth counters, the hit points they give him and, with Grow Invulnerable in play, the count at which the players lose.
- The encounter cards tucked under the identity show in the hero's area with the count against Silk's limit; Silk Sense Overload's cards show under it, and a teammate's tucked cards are counted in their summary. The review lists both piles faceup.
- Cindy Moon's ability, Albert Moon, J. Jonah Jameson, Organic Webbing, Stun Gun and Dr. Sinclair are card abilities, Get the Scoop's on the scheme. Silk Sense, Madame Web, Spider-Woman, Spider-Man 2099, Silk Sense Overload and "Stop Hitting Yourself" ask as optional responses; Eidetic Memory is offered as you reveal; Outwit and Spider Claws in the basic power windows; Spider Reflexes and Not Today! as you defend; Scarlet Spider and Energy Shield in the incoming damage windows; Ready for a Fight and Investigative Journalism as an enemy would scheme.

## Coverage boundaries

- Scarlet Spider and Energy Shield answer damage to an identity: the engine has no damage interrupt for allies, so Energy Shield attaches to identities only.
- Ready for a Fight and Investigative Journalism answer an enemy scheming during your activation; the enemy then attacks you.
- Investigative Journalism's Team-Up counts an identity by its current form's name, so Spider-Man's identity is Peter Parker in alter-ego form, as are allies by title or subtitle.
- Silk Sense answers a minion defeated by your damage or your card's effect, and a side scheme you defeat, but not one defeated by an encounter card.

## Verification

`tests/silk-engine.test.ts` exercises every card of the pack except Growing Strong in 41 cases, and `tests/growing-strong.test.ts` the modular set in 9, with her original starter deck and a two-player game in which a teammate reveals Hunting the Spider-Bride. `scripts/silk-check.mjs` (`npm run test:silk`) drives Cindy Moon's ability, Swinging Silk Kick spending a tucked card, Organic Webbing, a crowded board and Atlas with his growth counters at four widths against the production build: 20 flows, 20 accessibility audits and 20 layout checks pass, every flow with an exact reload.

The mission matrix plays Silk in 15,988 configurations and Growing Strong in 7,068, one per hero, difficulty and scenario with modular sets; all of them pass. Its first run found a gap in the harness, not the rules: the audit of each scenario's original cards did not yet count the cards tucked under an identity or under Silk Sense Overload.
