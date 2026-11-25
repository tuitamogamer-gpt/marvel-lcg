# Black Panther (Shuri)

Black Panther (Shuri)'s hero pack is imported in full: **Black Panther** and **Shuri** with her twelve signature cards, T'Challa's Shadow and Klaw's nemesis set, the justice and basic cards of her original 40-card starter deck, Redemption, the pack's two other aspect cards, White Wolf (leadership) and Target Spotter (aggression), and its **Extreme Risk** modular set.

The engine modules are `src/game/black-panther-shuri.ts` and, for the modular set, `src/game/extreme-risk.ts`. Vibranium, Energy, Genius and Strength already compiled as exact equivalents. Two cards reprint native ones and are registered as those rules codes, keeping their own printings: Sonic Rifle (51020) and Build Support (51026) reprint Venom's Sonic Rifle (20015) and Cable's Build Support (40027). The modules that hold those rules now read the rules code. The imported catalog, original starter list and artwork remain unchanged.

## Special abilities

A "Special" ability resolves only when a card says so: Black Panther's response, T'Challa, Clawed Strike, On the Prowl, Wakanda Forever! and Heart of the Panther for the Black Panther upgrades; Aneka, Ayo, Okoye and the Dora Milaje support for the Dora Milaje allies.

- Shuri's Black Panther upgrades resolve their printed effect, then their controller may discard the upgrade for its stronger effect. Kimoyo Beads (thwart) removes 1 threat from a scheme, then may be discarded to confuse an enemy. Panther Claws (attack) deals 2 damage to an enemy, or, discarded, 5 with piercing. Spider Bites deals 1 damage to the villain and each minion engaged with a chosen player, then may be discarded to stun each of them. Vibranium Suit (attack) moves 1 damage from your hero to an enemy, then may be discarded to give your hero a tough status card.
- The core set's Black Panther upgrades keep their own Special and its final step: Heart of the Panther, played by the core set's Black Panther, resolves up to 4 of them in the order chosen, the last with its enhanced effect.
- Damage from a Black Panther upgrade's Special is damage from a Black Panther upgrade, which Killmonger cannot take.

## Rules

- **Black Panther** (hero): after he uses a basic power (attack, thwart or defense), resolve the Special ability on 1 Black Panther upgrade you control.
- **Shuri** (alter-ego): Inventor — exhaust Shuri to search your deck for a Black Panther or Tech upgrade and play it, its resource cost reduced by 2, once per round. The deck is shuffled.
- **Signature cards:** T'Challa (Hero Response) resolves a Special after he uses a basic power. Clawed Strike deals 4 damage and On the Prowl removes 3 threat, each then resolving 1 Special; Wakanda Forever! resolves each Special in the order chosen. The Elephant's Trunk (Alter-Ego Action) exhausts with up to 2 other Wakanda allies and supports to draw 1 card for each card exhausted. Queen Ramonda (Alter-Ego Action) heals a Wakanda alter-ego equal to its REC. Aja-Adanna shuffles an identity-specific card from your discard pile into your deck.
- **T'Challa's Shadow** goes to the Shuri player and stays in play in their area with 4 doubt counters: each card that player plays costs 1 more, and after they thwart, attack or defend, 1 doubt counter comes off. Without counters it goes to the victory display (Victory 0).
- **Klaw's nemesis set:** Klaw (Elite) gets 1 boost card when he attacks. Manipulated M.U.S.I.C. (5 threat) finds M.U.S.I.C. and puts her into play engaged with you; when it is defeated, M.U.S.I.C. is discarded. M.U.S.I.C. finds Manipulated M.U.S.I.C. and puts it into play; when she is defeated, all its threat moves to the main scheme. The Scream stuns each character you control and deals 1 damage to each of those already stunned; as a boost, you are stunned, or take 1 damage if you already were.
- **Justice cards:** Manifold has a player search their deck and discard pile for a player side scheme and add it to their hand. Infiltration discards 1 to 5 encounter cards, removes 1 threat from a scheme for each and puts 1 minion discarded this way into play engaged with you (not revealed). Going Undercover (4 threat), when defeated, shows the defeating player the top 5 encounter cards: they may add 1 that is not scenario-specific to the victory display, then place the rest on the top and bottom of the encounter deck in the order chosen. Show of Empathy (6 threat) places the threat removed from it on a non-Elite minion; once that minion's threat equals its remaining hit points, Show of Empathy goes to the victory display and the set-aside Redemption attaches to the minion. The Raft tucks a minion that leaves play from the encounter discard pile and removes threat equal to its printed SCH; with 4 minions under it, 1 of them at random is dealt to a player as a facedown encounter card. Invisibility Gear (under any player's control) is discarded when an enemy would attack you: that enemy schemes instead. Sting Operation is discarded after a non-Elite minion schemes to discard that minion.
- **Redemption** (linked to Show of Empathy, Victory 0): its player takes control of the attached minion, a Redeemed ally with a blank text box whose THW is its printed SCH, which takes 1 consequential damage after it thwarts or attacks. A copy is set aside for each Show of Empathy in a deck; it never joins a deck, and when it leaves play it goes to the victory display.
- **Basic cards:** Aneka, Ayo and Okoye each resolve another Dora Milaje ally's Special after using a basic power. Aneka's Special removes 1 threat from a scheme, Ayo's deals 1 damage to an enemy, Okoye's gives a Wakanda hero or ally +1 THW and +1 ATK until the end of the phase. Heart of the Panther (Team-Up: Black Panther/T'Challa and Black Panther/Shuri) puts a Black Panther upgrade from your deck or discard pile into play and resolves up to 4 Specials. Dora Milaje costs nothing for a Wakanda identity and exhausts to resolve a Dora Milaje ally's Special and heal 1 damage from it.
- **The pack's other aspect cards:** White Wolf places 1 threat on the main scheme after he attacks. Target Spotter (2 target counters) answers a minion that would engage a player: it engages you instead and cannot activate until the end of the phase.

## Extreme Risk

Extreme Risk (Joystick, Energy Truncheon ×2, Playing for Keeps and Extreme Risk ×2) is selectable in every scenario with modular sets.

- **Joystick** (Elite, Thunderbolt; villainous, Victory 1): when she activates against you, you choose: she gets 1 additional boost card for that activation and you draw 1 card, or she gets a tough status card.
- **Energy Truncheon** attaches to Joystick, otherwise to the villain: the attached enemy gets +1 ATK and its attacks gain piercing. Its Hero Action has the attached enemy attack you; after that attack the Truncheon is discarded and you draw 1 card.
- **Playing for Keeps** gives each identity +1 hand size, and each enemy activation 1 boost card in addition to any others it gets.
- **Extreme Risk** finds Joystick in the encounter deck or discard pile and reveals her, or, when she is already in play, has her engage you; she then activates against you (attacks you in hero form, schemes in alter-ego form). When she cannot be found or does not activate, the card gains surge. As a boost card, you may give the activating enemy an additional boost card to draw 1 card.

## Interface

- Energy Truncheon's Hero Action is a card ability on the attachment. Joystick's choice asks as she activates against you, and Extreme Risk's boost as it is revealed.
- The minions tucked under The Raft show in the hero's area with their count against its 4; the review lists them faceup.
- A minion shows the threat Show of Empathy placed on it and the remaining hit points that bring Redemption, and a minion Target Spotter marked shows that it cannot activate this phase.
- Shuri's Inventor, The Elephant's Trunk, Queen Ramonda, Aja-Adanna and Dora Milaje are card abilities. Black Panther, T'Challa, the Dora Milaje allies, Manifold, the discard choices of the Specials and Show of Empathy's placement ask as you resolve them; Invisibility Gear is offered as an enemy would attack you, Sting Operation after a minion schemes, Target Spotter as a minion would engage a player and The Raft after a minion leaves play.

## Coverage boundaries

- Heart of the Panther's Team-Up counts identities: an ally named T'Challa is not Black Panther/T'Challa.
- T'Challa's Shadow answers each attack's damage by your identity, so an attack that damages several enemies removes a counter for each.
- Going Undercover's scenario-specific cards are those of the villain's and main scheme's encounter sets and the scenario's fixed sets.
- Target Spotter answers a minion entering play engaged with a player and a minion changing engagement.

## Verification

`tests/black-panther-shuri.test.ts` exercises every card of the pack except Extreme Risk in 35 cases, and `tests/extreme-risk.test.ts` the modular set in 10, with her original starter deck, two-player games with Spider-Man and the core set's Black Panther, and Klaw's nemesis set entering through Shadow of the Past. `scripts/black-panther-shuri-check.mjs` (`npm run test:black-panther-shuri`) drives Shuri's Inventor, Black Panther's Special after a basic attack, Show of Empathy's Redemption, Energy Truncheon's Hero Action against Joystick and a crowded board at four widths against the production build: 20 flows, 20 accessibility audits and 20 layout checks pass, every flow with an exact reload.

The mission matrix plays Black Panther (Shuri) in 16,112 configurations, one per difficulty, scenario and supported encounter module, and Extreme Risk in 7,192, one per hero, difficulty and scenario with modular sets; all of them pass. A first pass found The Scream's boost unwired: its engine test resolved the boost effect directly. The boost now resolves through the encounter boost chain, and the test plays it from an enemy attack.
