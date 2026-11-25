# Winter Soldier

Winter Soldier's hero pack is imported except its modular set: **Winter Soldier** and **Bucky Barnes** with his eleven signature cards, Red Room Programming and Crossbones' nemesis set, the aggression and basic cards of his original 40-card starter deck, and the pack's White Widow (protection) and S.H.I.E.L.D. Deputy (basic). The **Whiteout** modular set follows separately.

The engine module is `src/game/winter-soldier.ts`. Energy, Genius and Strength compile as exact equivalents of the core set's cards. Two cards reprint native ones and are registered as those rules codes, keeping their own printings: One by One (54015) reprints Ironheart's One by One (28014) and Nick Fury, Sr. (54021) reprints Nick Fury's (50054). The modules that hold those rules now read the rules code. The imported catalog, original starter list and artwork remain unchanged.

## Rules

- **Winter Soldier** (hero): Lethal Protector (Response) removes 2 threat from a scheme after you attack and defeat an enemy.
- **Bucky Barnes** (alter-ego): Cybernetically Enhanced (Action) spends 1 resource of any type to search your deck and discard pile for Cybernetic Arm and put it into play; the deck is shuffled.
- **Signature cards:** Cybernetic Arm exhausts for a wild resource that pays only for an Attack event; that event deals 1 additional damage. Arm Block (Hero Interrupt, attack/defense) is played as an enemy attacks: it deals 3 damage to that enemy, and when Cybernetic Arm paid for it, all damage from the attack is prevented; its player defends against the attack. Metal Punch deals 7 damage and gains overkill when Cybernetic Arm paid for it. Electrical Discharge deals 4 damage and stuns that enemy when an energy resource paid for it. Black Widow, after you play her from your hand, returns an Attack event from your discard pile to your hand. Safe House #30 (Alter-Ego Action) exhausts to put a minion from the encounter deck into play engaged with you, then you draw 1 card. Silent Infiltration (Hero Response) is discarded after you attack and defeat an enemy to ready your hero and confuse an enemy. Winter Armor gives +3 hit points and steady. Winter Mask gives the Spy trait and exhausts after you attack and defeat an enemy to draw 1 card. Winter Rifle (Restricted, Hero Interrupt) exhausts as Winter Soldier makes a basic attack: +2 ATK, piercing and ranged.
- **Red Room Programming** goes to the Bucky Barnes player, who may first flip to alter-ego form, then either exhausts Bucky Barnes to remove it from the game or discards the highest printed cost card from their hand, takes indirect damage equal to its cost and discards it.
- **Crossbones' nemesis set:** Crossbones (Quickstrike) places 2 threat on the main scheme after he attacks and defeats an ally. Hydra Hit Squad (3 threat) gives each Hydra minion +1 ATK and +2 hit points; when it is defeated, the player who defeated it finds a Hydra minion in the encounter deck or discard pile and reveals it. High-Tech Armament (+1 ATK) attaches to Crossbones, otherwise to the villain, and that enemy activates against you; its Hero Action exhausts a character you control to discard it. Hydra Mercenary ×2 (Guard).
- **Aggression cards:** Captain America (Toughness) readies a S.H.I.E.L.D. character after he enters play. Deathlok, after he enters play, attaches a S.H.I.E.L.D. Sidearm from your deck or discard pile to himself. Firepower exhausts up to 3 Weapon upgrades you control for 3 ranged damage to an enemy each. Spoiling for a Fight discards cards from the top of the encounter deck until it discards a minion, which engages you, then readies your hero. Aggressive Stance (Max 1 per player, Hero Response) is discarded after you engage a minion to search your deck for an Attack event. Bambino (3 ammo counters) attaches to a S.H.I.E.L.D. character and gains restricted on an identity; as that character makes a basic attack, an ammo counter comes off for 3 additional damage and overkill. Man on the Wall (Soldier identity only, Hero Action) exhausts: the next card you play this phase costs 1 less for each minion engaged with you. S.H.I.E.L.D. Sidearm (3 ammo counters, limit 1 per character) exhausts as its S.H.I.E.L.D. character makes a basic attack and spends an ammo counter to deal 1 damage to an enemy. Bambino and the Sidearm are discarded with their last counter. One by One resolves as its original.
- **Basic cards:** Nick Fury, Sr. resolves as his original. Super-Soldiers (Team-Up: Captain America and Winter Soldier) deals 6 damage and gives each of them a tough status card. Winter, Widow, Soldier, Spy (Team-Up: Black Widow and Winter Soldier) puts a Preparation upgrade from your discard pile into play and deals 4 damage. S.H.I.E.L.D. Deputy (S.H.I.E.L.D. identity only) attaches to a friendly character: +1 hit point and the S.H.I.E.L.D. trait.
- **White Widow** (protection) heals damage from herself equal to the printed cost of a Preparation card you control after you resolve its ability.

## Interface

- Bucky Barnes's Cybernetically Enhanced, Safe House #30, Man on the Wall and High-Tech Armament's Hero Action are card abilities; Cybernetic Arm is a payment source for Attack events.
- Arm Block is offered among the attack interrupts as an enemy attacks; Winter Rifle, Bambino and S.H.I.E.L.D. Sidearm in the basic attack interrupts, Bambino and the Sidearm also as their ally attacks. Lethal Protector, Silent Infiltration, Winter Mask, Aggressive Stance, Black Widow, Captain America, Deathlok and White Widow ask as optional responses.
- Bambino and S.H.I.E.L.D. Sidearm show their ammo counters; Bambino, the Sidearm and S.H.I.E.L.D. Deputy ask for the character they attach to when more than one can take them.

## Coverage boundaries

- Cybernetic Arm's additional damage applies to each damage instance of the Attack event it paid for, as Aggressive Energy's does.
- Arm Block's defense claims the attack only while no other defender has been declared.
- White Widow answers the Preparation cards whose abilities resolve through the engine's Preparation lifecycle: Black Widow's and Nick Fury's packs and this pack's Silent Infiltration and Aggressive Stance.
- Man on the Wall counts the minions engaged with you when its ability resolves.

## Verification

`tests/winter-soldier.test.ts` exercises every card of the pack except Whiteout in 35 cases, with his original starter deck, two-player games with Spider-Man, and Crossbones' nemesis set. `scripts/winter-soldier-check.mjs` (`npm run test:winter-soldier`) drives Bucky Barnes's Cybernetically Enhanced, Metal Punch paid with Cybernetic Arm, Winter Rifle on a basic attack and a crowded board at four widths against the production build.

The mission matrix plays Winter Soldier in 16,360 configurations, one per difficulty, scenario and supported encounter module.
