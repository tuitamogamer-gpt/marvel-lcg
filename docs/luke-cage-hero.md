# Luke Cage

Luke Cage's hero pack is imported in full: **Luke Cage** with his ten signature cards, Internal Injury and Cottonmouth's nemesis set, the leadership and basic cards of his original 40-card starter deck, and the pack's other cards: Iron Fist, Misty Knight, Valkyrie, Take a Stand, Innovation, The Power of Leadership, Defensive Formation and Righteous Purpose (leadership), Hulk, She-Hulk, Dynamic Duo, Power Man and Iron Fist and Unbreakable Bond (basic), Size Advantage and Observe (justice), Toughen Up (protection) and Black Belt (basic).

The engine module is `src/game/luke-cage.ts`. Energy, Genius, Strength and The Power of Leadership compile as exact equivalents of the core set's cards, and Innovation (62016) reprints Mad Titan's Shadow's (21058): it is registered as that rules code, keeping its own printing, and the module that holds its rules now reads the rules code. Unbreakable Bond's original printing (Jessica Jones's pack, 61027) is registered as this pack's 62024 and shares its handler. The imported catalog, original starter list and artwork remain unchanged.

## Rules

- **Unbreakable Skin** (both forms): Luke Cage can have any number of tough status cards, and attacks against him lose piercing. Each tough status card prevents one instance of damage; a tough status card discarded from Luke Cage in hero form deals him 1 unpreventable damage (Forced Response).
- **Unpreventable damage** ignores tough status cards and cannot be prevented or reduced: the pack's preview article notes that Metal Bracer cannot reduce it. The identity takes it directly.
- **Luke Cage** (alter-ego Action, Limit once per phase): search your deck and discard pile for Burstein Process and add it to your hand; the deck is shuffled.
- **Signature cards:** Jessica Jones gets +1 THW for each tough status card on your identity (at most +4). Harlem's Hero gives Luke Cage a tough status card, then readies a character you control for each one. Knuckle Sandwich deals 3 damage and returns to your hand if you discard one of Luke Cage's tough status cards. "Stand with Me!" gives him a tough status card and removes 1 threat for each (at most 5). "Sweet Christmas!" costs 1 less for each tough status card on him and deals 5 damage to the villain and each minion engaged with you. Fogwell's Gym readies a Defender character after a tough status card is discarded from it. Burstein Process (alter-ego Action) gives him a tough status card, or 2 if he has none. Cruisin' for a Bruisin' attaches to a minion, whose attackers deal 2 additional damage with overkill, and engages it as you play it. Metal Bracer gives him retaliate 1 and reduces damage dealt to him by 1. Power Man draws a card after a tough status card is discarded from him.
- **Internal Injury** goes to the Luke Cage player and stays in play: after the player phase ends he takes 3 unpreventable damage; after he recovers in alter-ego form, he may remove it from the game.
- **Cottonmouth's nemesis set:** Cottonmouth, after he attacks, attacks the same character 2 additional times (Limit once per phase); as a boost card he is dealt to the Luke Cage player facedown. Venomous Whispers keeps each Serpent Society minion from being attacked; when defeated, the defeating player discards encounter cards until a Serpent Society minion and reveals it; its boost confuses you. Augmented Jaws attaches to Cottonmouth, otherwise the villain, discards each tough status card from the character its enemy attacks, and is discarded for 2 mental resources. Asp stuns you after it schemes against you, and its boost stuns you. Sidewinder (quickstrike), when attacked, discards the top encounter card; with a Boost ability, he is dealt to the attacking player facedown.
- **Leadership cards:** Iron Fist prevents damage equal to his ATK as he defends. Misty Knight (toughness) gets +2 THW and +2 ATK while she has a tough status card. Valkyrie (toughness) is discarded to heal another ally to 1 hit point instead of its defeat. Take a Stand, after your hero defends, gives your allies +1 THW and +1 ATK until the end of the player phase. Defensive Formation (Uses 3 block counters) exhausts to give a Defender ally a tough status card. Righteous Purpose (Max 1 per player, any player's control) gives +2 THW and +2 ATK to each character you control with exactly 1 hit point remaining.
- **Basic and aspect cards:** Hulk gets a rage counter after the villain attacks you and +1 ATK for each. She-Hulk (toughness) gives your identity a tough status card as she enters play. Dynamic Duo finds a Team-Up card and an ally its keyword names. Power Man and Iron Fist (Team-Up) deals 2 damage and gives a character a tough status card. Unbreakable Bond (Team-Up) removes 3 threat and heals 3 damage among Jessica Jones and Luke Cage. Size Advantage deals 3 damage, or 6 with the Giant trait or more remaining hit points than the enemy. Observe has the villain scheme and gives your hero a tough status card. Toughen Up gives your identity a tough status card after you recover to at least your base hit points. Black Belt (a Martial Artist card must be in play) gives a friendly character +1 hit point and the Martial Artist trait.

## Interface

- Luke Cage's tough status cards show their count on his identity.
- The Burstein Process search is Luke Cage's alter-ego identity ability; Burstein Process, Defensive Formation and Augmented Jaws are card abilities.
- Power Man and Fogwell's Gym ask after a tough status card is discarded; Metal Bracer is offered as damage would be dealt to Luke Cage, Iron Fist as he defends, Valkyrie before another ally is defeated, Take a Stand after your hero defends, and Knuckle Sandwich's return, She-Hulk, Hulk, Toughen Up and Internal Injury as optional responses.

## Coverage boundaries

- Cottonmouth's additional attacks are made against the same character: an identity can still be defended, and an ally is attacked directly.
- Augmented Jaws discards the tough status cards as its enemy's attack deals damage, where piercing applies.
- Sidewinder's Forced Interrupt resolves once per attack, before its damage; a Sidewinder dealt away takes no damage from that attack.
- Take a Stand's boost goes to the allies in play as it resolves.
- Cruisin' for a Bruisin' moves the minion's engagement to you.

## Verification

`tests/luke-cage.test.ts` exercises every card of the pack with his original starter deck: Unbreakable Skin and unpreventable damage, his signature cards, Internal Injury, Cottonmouth's nemesis set and the pack's player cards. `scripts/luke-cage-check.mjs` (`npm run test:luke-cage`) drives the Burstein Process search, Knuckle Sandwich returned for a tough status card and a crowded board at four widths against the production build: 12 flows, 12 accessibility audits and 12 layout checks pass, every flow with an exact reload.

The mission matrix plays Luke Cage in 16,608 configurations, one per difficulty, scenario and supported encounter module.
