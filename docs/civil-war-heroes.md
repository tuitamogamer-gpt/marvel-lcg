# Civil War's heroes: Tigra

Civil War comes with two heroes and their starter decks. **Tigra** is imported, with her eight signature cards, In Too Deep, The Hood's nemesis set and the aggression and basic cards of her starter deck. Hulkling follows.

The engine module is `src/game/cw-heroes.ts`. Energy, Genius and Strength already compiled as exact equivalents. Spider-Girl (56011), Suppressing Fire (56014), "Bring It!" (56015) and Audacity (56018) reprint Spider-Woman's Spider-Girl (04040), Iceman's Suppressing Fire (46014), Drax's "Bring It!" (19030) and The Mad Titan's Shadow's Audacity (21046), and are registered as those native rules codes, keeping their own printings; the modules that hold those rules now read the rules code. The imported catalog, original starter list and artwork remain unchanged.

## Tigra

### Rules

- **Tigra** (hero): each minion with a copy of Hunted attached loses guard, from any player's Hunted, while a Tigra identity is in hero form with its text active. **On the Hunt** (Response): after the player phase begins, she may draw 1 card for each minion engaged with her, up to 3.
- **Greer Nelson** (alter-ego): **Undercover Work** (Action, once per round) adds a copy of Hunted from her deck or discard pile to her hand, then shuffles the deck.
- **Hunted** costs 0 and has an additional cost: the player chooses a minion in the encounter deck or its discard pile and puts it into play engaged with them (not revealed), and the encounter deck is shuffled. Hunted then attaches to that minion and stuns it. When the attached minion is defeated, the player may ready Tigra. Without a minion to find, Hunted cannot be played.
- **Signature cards:** Moon Knight's Forced Response finds a minion in the encounter deck or discard pile and puts it into play engaged with you, stunned and confused. Precinct HQ (Alter-Ego Action) removes 1 threat from a scheme, plus 1 for each minion engaged with you. Cat's Head Amulet (Resource) exhausts for a physical resource for each minion engaged with you, up to 3. Sharp Claws exhausts as you make a basic attack: +1 ATK and, by your choice, overkill or piercing. Cat-Like Reflexes is discarded when you would take damage to prevent 3 of it, and you may confuse a minion engaged with you. Tooth and Claw costs 1 less for each minion engaged with you and deals 4 damage to an enemy twice, as one attack. Feline Senses removes 3 threat and stuns a minion when it removes the last threat from that scheme.
- **In Too Deep** goes to the Greer Nelson player: change to alter-ego form and exhaust to remove it from the game, or each minion engaged with you activates against you (it gains surge when none does) and it is discarded.
- **The Hood's nemesis set:** The Hood (steady, villainous) places 1 threat on Criminal Underworld after he attacks. Criminal Underworld (4 threat, acceleration icon) keeps each Criminal minion from taking damage. The Hood's Mantle (+1 ATK, +1 SCH) attaches to The Hood, otherwise to the villain, as it is revealed and as a boost card; after your basic attack against its enemy, spending energy and physical discards it. Madame Masque places 2 threat on Criminal Underworld, otherwise finds and reveals it; as a boost card she places 2 threat on it, otherwise gains 2 boost icons. Jigsaw (quickstrike) places 2 threat on Criminal Underworld after his attack damages a character.
- **Aggression and basic cards:** Two-Gun Kid's basic attack can hit a second enemy. Air Cover (2 fuel counters, Max 1 per player) exhausts and spends a counter after a minion enters play to add a Tactic upgrade that can attach to it from your deck or discard pile to your hand, and is discarded with no counters left. Aggressive Conditioning (Max 1 per player, played under any player's control) gives you +3 hit points and your hero +1 ATK. Coup de Grâce defeats a non-Elite minion with an upgrade attached, ignoring its "When Defeated" abilities. Savage Strike gives a basic attack +6 ATK and piercing. Yellow Jacket (Avenger identities only) searches the top 5 cards of your deck for an upgrade. Spider-Girl, Suppressing Fire, "Bring It!" and Audacity resolve as their original printings.

### Interface

- Undercover Work and Precinct HQ are identity and card abilities; Cat's Head Amulet appears among the payment sources with its number of physical resources.
- Hunted's additional cost and Moon Knight's search are choices naming each minion and where it is found.
- Sharp Claws and Savage Strike are offered in the basic attack interrupt window; Cat-Like Reflexes in the incoming damage windows; On the Hunt, Air Cover, Hunted's interrupt and The Hood's Mantle as optional responses.

### Coverage boundaries

- Two-Gun Kid's attack resolves fully against the first enemy (consequential damage, stun and retaliate included); the second enemy takes his ATK as attack damage. A stunned Two-Gun Kid attacks neither.
- Coup de Grâce treats the minion's text box as blank while it is defeated, so a Victory keyword on that minion does not apply either.
- Air Cover answers any minion that enters play, revealed or put into play, when a Tactic upgrade is in your deck or discard pile.
- Hunted's interrupt is offered only while Tigra is exhausted.
- The nemesis The Hood and the villain of The Hood scenario share a title; both can be in play.

## Verification

`tests/tigra-engine.test.ts` exercises every card in 29 cases with the original starter deck. `scripts/tigra-check.mjs` (`npm run test:tigra`) drives Undercover Work, Hunted's additional cost, Sharp Claws and a crowded board at four widths against the production build: 16 flows, 16 accessibility audits and 16 layout checks pass, each with an exact reload.

The mission matrix plays Tigra in 14,512 of its 798,160 configurations; all of them pass. They found one real fault before release: Hunted stayed in the hand while its additional cost put a minion into play, so a minion's entry ability (a Quickstrike attack, a random discard) could take it away. Hunted now waits in the resolving zone while that cost is paid.
