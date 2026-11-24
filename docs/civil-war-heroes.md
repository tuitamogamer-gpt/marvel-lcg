# Civil War's heroes: Tigra and Hulkling

Civil War comes with two heroes and their starter decks, and both are imported: **Tigra**, with her eight signature cards, In Too Deep, The Hood's nemesis set and the aggression and basic cards of her starter deck, and **Hulkling**, with his eleven signature cards, Complicated Lineage, Super Skrull's nemesis set and the protection and basic cards of his starter deck.

The engine module is `src/game/cw-heroes.ts`. Energy, Genius, Strength and Tackle (56049, Ms. Marvel's 05015) already compiled as exact equivalents. Nine cards reprint native ones and are registered as those rules codes, keeping their own printings: Spider-Girl (56011), Suppressing Fire (56014), "Bring It!" (56015) and Audacity (56018) reprint Spider-Woman's Spider-Girl (04040), Iceman's Suppressing Fire (46014), Drax's "Bring It!" (19030) and The Mad Titan's Shadow's Audacity (21046); Brother Voodoo (56042), The Night Nurse (56044), Taunt (56048), Preservation (56051) and Assess the Situation (56053) reprint Doctor Strange's Brother Voodoo (09012) and The Night Nurse (09019), Angel's Taunt (42016), The Mad Titan's Shadow's Preservation (21064) and Ant-Man's Assess the Situation (12033). The modules that hold those rules now read the rules code. The imported catalog, original starter lists and artwork remain unchanged.

## Tigra

### Rules

- **Tigra** (hero): each minion with a copy of Hunted attached loses guard, from any player's Hunted, while a Tigra identity is in hero form with its text active. **On the Hunt** (Response): after the player phase begins, she may draw 1 card for each minion engaged with her, up to 3.
- **Greer Nelson** (alter-ego): **Undercover Work** (Action, once per round) adds a copy of Hunted from her deck or discard pile to her hand, then shuffles the deck.
- **Hunted** costs 0 and has an additional cost: the player chooses a minion in the encounter deck or its discard pile and puts it into play engaged with them (not revealed), and the encounter deck is shuffled. Hunted then attaches to that minion and stuns it. When the attached minion is defeated, the player may ready Tigra. Without a minion to find, Hunted cannot be played.
- **Signature cards:** Moon Knight's Forced Response finds a minion in the encounter deck or discard pile and puts it into play engaged with you, stunned and confused. Precinct HQ (Alter-Ego Action) removes 1 threat from a scheme, plus 1 for each minion engaged with you. Cat's Head Amulet (Resource) exhausts for a physical resource for each minion engaged with you, up to 3. Sharp Claws exhausts as you make a basic attack: +1 ATK and, by your choice, overkill or piercing. Cat-Like Reflexes is discarded when you would take damage to prevent 3 of it, and you may confuse a minion engaged with you. Tooth and Claw costs 1 less for each minion engaged with you and deals 4 damage to an enemy twice, as one attack. Feline Senses removes 3 threat and stuns a minion when it removes the last threat from that scheme.
- **In Too Deep** goes to the Greer Nelson player, whoever reveals it: change to alter-ego form and exhaust to remove it from the game, or each minion engaged with you activates against you (it gains surge when none does) and it is discarded.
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

## Hulkling

### Rules

- **Hulkling** (hero): **Chosen Shape** (Forced Response): after a Shapeshift upgrade enters play under your control, discard each other Shapeshift upgrade you control and ready Hulkling.
- **Teddy Altman** (alter-ego): you cannot have more than 1 Shapeshift upgrade in play. **Shape-Changer** (Action, once per round) adds a Shapeshift upgrade from the deck or discard pile to the hand, then shuffles the deck.
- **Shapeshift upgrades:** Winged Shape gives Hulkling +1 THW, +1 ATK, +1 DEF and the Aerial trait; Hulk Shape +2 ATK and +1 DEF; Armored Shape +1 ATK, +2 DEF and retaliate 1; Imitation Shape +2 THW, and an enemy that would attack you schemes instead. After you play an event, each can exhaust for its Hero Response: remove 2 threat from a scheme (Winged), deal 2 damage to an enemy (Hulk), heal 2 damage from Hulkling (Armored) or draw 1 card (Imitation).
- **Other signature cards:** Wiccan, after you play him from your hand, finds an identity-specific event in your deck or discard pile. Altman Residence (Alter-Ego Action) heals 2 damage from Teddy Altman and shuffles 1 Hulkling card from your discard pile into your deck. Alien Physiology exhausts for a wild resource, two when paying for a Hulkling card. Shapeshifter Strike deals 5 damage to an enemy and readies your Shapeshift upgrade. Armored Defense, when an enemy attacks, deals damage equal to your DEF to it, and Hulkling gains a tough status card after the attack. Impersonation removes 4 threat; if it removes the last threat from that scheme, you may change to alter-ego form. Shapeshifter finds a Shapeshift upgrade.
- **Complicated Lineage** goes to the Teddy Altman player, whoever reveals it: you may change to alter-ego form; then exhaust Teddy Altman to remove it from the game, or discard each Shapeshift upgrade you control and discard it.
- **Super Skrull's nemesis set:** Super Skrull (Elite, Skrull) discards the top card of your deck as he attacks you: energy gives him +2 ATK for this attack, mental makes you discard 1 card from your hand, physical gives him a tough status card and wild makes you discard an upgrade you control; a card with several resource types resolves each. Skrull Business (5 threat, acceleration icon) takes the cards discarded from the top of any player's deck facedown under it. Fantastic Powers (+1 ATK, +1 SCH, +3 hit points and retaliate 1) finds Super Skrull, puts him into play engaged with you and attaches to him; he then attacks you if you are in hero form. You're Coming With Me! discards the top 3 cards of your deck: 1 damage (hero) or 1 threat on the main scheme (alter-ego) for each different resource type among them.
- **Protection and basic cards:** Patriot gains a tough status card after you engage a minion. Hidden Base (3 stronghold counters) gives your identity a tough status card after you change to alter-ego form, and is discarded with its last counter. Excelsior (restricted) deals 2 damage to an enemy for an energy resource after your hero defends against an enemy attack. Defensive Conditioning (Max 1 per player, played under any player's control) gives you +3 hit points and your hero +1 DEF. "I Can Do This All Day" declares your hero the defender without exhausting them. Cuts Both Ways gives you retaliate 1 until the end of the phase. Iron Lad, as he uses a basic power, can exhaust another Avenger ally you control to add its matching power. Brother Voodoo, The Night Nurse, Taunt, Tackle, Preservation and Assess the Situation resolve as their original printings.

### Interface

- Shape-Changer and Altman Residence are identity and card abilities; Alien Physiology appears among the payment sources with one or two wild resources.
- Armored Defense, "I Can Do This All Day" and Cuts Both Ways are offered in the window as an enemy initiates an attack, before any defender is declared. The Shapeshift upgrades' responses are offered after each event you play; Wiccan, Patriot, Hidden Base and Excelsior ask as optional responses. Iron Lad's partner is chosen as he attacks or thwarts.

### Coverage boundaries

- Imitation Shape replaces the attacks against your identity, not those against your allies.
- Patriot answers a minion that enters play engaged with you, or that a player card engages with you.
- Skrull Business takes the discarded cards still in the discard pile; a card that a deck reset has already shuffled back stays in the deck.
- Fantastic Powers attaches to a Super Skrull already in play without changing whom he is engaged with; with no Super Skrull to find, it is discarded.
- The defense events follow the engine's event defense: the hero becomes the defender without exhausting, and only "I Can Do This All Day" applies the hero's DEF.
- The Crazy Gang deals each minion back at most once per phase, so a minion whose When Revealed attack Imitation Shape turns into a scheme stays in play the second time instead of looping.

## Verification

`tests/tigra-engine.test.ts` exercises every Tigra card in 30 cases and `tests/hulkling-engine.test.ts` every Hulkling card in 36, each with the original starter deck; both include a two-player game in which a teammate reveals the obligation. `scripts/tigra-check.mjs` (`npm run test:tigra`) drives Undercover Work, Hunted's additional cost, Sharp Claws and a crowded board, and `scripts/hulkling-check.mjs` (`npm run test:hulkling`) drives Shape-Changer, Chosen Shape with a paid Shapeshift upgrade, Armored Defense as an enemy attacks and a crowded board, each at four widths against the production build: 16 flows, 16 accessibility audits and 16 layout checks pass for each hero, every flow with an exact reload.

The mission matrix plays each hero in 14,512 configurations; all of them pass. They found two real faults before release. Hunted stayed in the hand while its additional cost put a minion into play, so a minion's entry ability (a Quickstrike attack, a random discard) could take it away; Hunted now waits in the resolving zone while that cost is paid. And with Imitation Shape in play, The Crazy Gang dealt Executioner back after his When Revealed attack became a scheme, revealing him again without end; The Crazy Gang now deals each minion back once per phase.
