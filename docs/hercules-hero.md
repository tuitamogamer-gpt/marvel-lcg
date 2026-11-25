# Hercules

Hercules's hero pack is imported in full: **Hercules** with his labor deck and gift deck, his ten signature cards, Appeal to Athena and Ares's nemesis set, the leadership and basic cards of his original 40-card starter deck, the pack's other cards: Deathcry, Namora, Thor, Teamwork, Call for Backup, Recruitment Drive and "Avenge Me!" (leadership), Gilgamesh, Ancient Rivalry, Limitless Stamina, Evaluate Threat, Avengers Compound, Helicarrier and Quincarrier (basic), and its **All Versus All** modular set.

The engine modules are `src/game/hercules.ts` and, for the modular set, `src/game/all-versus-all.ts`. Energy, Genius, Strength and Helicarrier compile as exact equivalents of the core set's cards. Teamwork (06032), Call for Backup (40018), Limitless Stamina (31023), Avengers Compound (58034) and Quincarrier (08023) reprint earlier cards: each is registered as that rules code, keeping its own printing, and the modules that handle the originals now read the rules code. The imported catalog, original starter list and artwork remain unchanged; God of War's printed **When Revealed** heading, missing from the imported text, is recorded with the other scan-verified printed metadata.

## Rules

- **The labor and gift decks:** at setup, the three labor cards and the three gift cards are each shuffled into a facedown deck in Hercules's play area (rules sheet). Labor and gift cards never enter a player deck, discard pile or hand.
- **New Labors of Hercules** (alter-ego Action): with no labor card in play, reveal the top card of the labor deck.
- **Find** searches every in- and out-of-play area except facedown encounter cards, the victory display and the cards removed from the game (rules sheet): the encounter deck and discard pile, the minions and side schemes in play, and the set-aside cards, including every player's nemesis set, so the Lernean Hydra is always a potential target for Defeat the Hydra.
- **Victory 0 on the labor cards** (Rules Reference): an attached labor card is added to the victory display when the card it is attached to is defeated; Protect Humanity, when its last labor counter is removed. A labor card that fails to find a target is discarded, and a labor card that leaves play other than into the victory display goes to the bottom of the labor deck (Rules Reference FAQ).
- **Hercules** (hero): Atonement (Response, Limit once per phase), after a labor card is added to the victory display, puts the top card of the gift deck into play, readies Hercules and lets him change to alter-ego form.
- **Defeat the Hydra** finds a non-Elite minion with at least 6 printed hit points, reveals it (a minion found in play engages its player and resolves its When Revealed ability), heals all its damage and attaches to it: +6 hit points, the Elite trait, and no damage except from Hercules's attacks.
- **Embody Pathos** finds an encounter side scheme that is not in play and reveals it, treating each per-hero icon on its starting threat as 1, then attaches to it and places 6 more threat on it: the scheme gains assault, and only Hercules's thwarts remove its threat.
- **Protect Humanity** (Uses 3 labor counters) finds Amadeus Cho and puts him into play. When the villain would attack Hercules, the attack goes to one of his allies instead; after that attack, if Hercules defended, a labor counter comes off.
- **The gift cards** (Permanent): Nemean Lion Skin gives +2 hit points and steady, Shield of Perseus +1 hit point and retaliate 1, Sword of Peleus (Restricted) +1 hit point and piercing basic attacks. Each lets its player draw 4 cards after it enters play, and raises Hercules's current hit points as it enters play.
- **Signature cards:** Amadeus Cho takes a minion's attack instead of his player and exhausts to draw a card. The Gift of Battle (5 damage, attack) and Wisdom of Athena (4 threat, thwart) cost 1 less for each Gift card you control. Son of Zeus readies Hercules and, with 1, 2 and 3 Gift cards, also readies an identity-specific upgrade, gives a tough status card and draws a card. Olympus exhausts for a wild resource for each Gift card. Gauntlets of Hercules give retaliate 1 for each Gift card for the attack Hercules defends; Golden Mace (Restricted) gives a basic attack +1 ATK for each Gift card and overkill; Herc's Helm (defense) reduces the villain's attack damage by 1 and, as a defense-labeled ability, makes Hercules the defender without a basic defense. Lion of Olympus (Temporary) gives +1 THW, ATK and DEF. Prince of Power heals 1 damage for each point of excess damage after Hercules attacks and defeats an enemy.
- **Appeal to Athena** goes to the Hercules player and stays in play: he is considered to control no Gift cards. Its Alter-Ego Action exhausts Hercules, or spends 2 mental resources, to remove it from the game.
- **Ares's nemesis set:** Ares (retaliate 1) deals his player a facedown encounter card after he schemes. Lernean Hydra, after a character attacks and damages it, makes that character's controller spend a physical resource or heals 2 damage. Olympic Feud places 1 more threat for each Olympus card in play. Ares's Axe (+2 ATK) attaches to Ares, otherwise the villain, and is discarded after an attack that damages no friendly character. God of War has each minion attack the player it is engaged with, even in alter-ego form; with no minion, encounter cards are discarded until a minion, which is revealed.
- **Leadership cards:** Deathcry deals her hero 1 damage as she attacks to take 1 less consequential damage. Namora gets +1 hit point for each other ally you control. Thor, after his basic thwart, discards encounter cards until a minion and puts it into play engaged with you. Recruitment Drive (alter-ego form only) discards itself so a player's next ally this phase costs 0. "Avenge Me!" (Avenger identity) attaches to an ally without one and draws 2 cards as that ally is defeated.
- **Basic cards:** Gilgamesh confuses an identity without the Eternal trait as an additional cost. Ancient Rivalry (Team-Up with Thor) returns an identity-specific upgrade from your discard pile and readies Hercules and Thor. Evaluate Threat (Avenger or S.H.I.E.L.D. identity), when defeated, lets each player find an Avenger or S.H.I.E.L.D. card that costs 2 less this phase.

## All Versus All

All Versus All (All Versus All, Hecate, Kyknos, Bewitched Officer and Roving Mobs) is selectable in every scenario with modular sets.

- **All Versus All** (2 threat, hinder 2 per player, hazard icon) gets 2 threat after each character is defeated: an identity, a villain stage, an ally or a minion (Rules Reference, Defeat). When it is defeated, it is set aside instead of discarded.
- **Hecate** (When Revealed/Defeated) finds the All Versus All side scheme and reveals it: "find" searches the set-aside cards, the encounter deck (shuffled afterwards) and the encounter discard pile (Rules Reference). After Hecate activates, by attacking or scheming, 2 threat go on All Versus All. Her combined When Revealed/Defeated heading resolves as a When Revealed ability when she is revealed and as a When Defeated ability when she is defeated.
- **Kyknos** (retaliate 1, toughness, Victory 0), after he activates, places 2 threat on All Versus All, or 1 on the main scheme when it is not in play.
- **Bewitched Officer** (retaliate 1): its attacks gain piercing and ranged.
- **Roving Mobs** (3 threat, crisis icon, Victory 0), when defeated, finds All Versus All and reveals it; the first player orders that ability and Victory 0.

## Interface

- The labor deck and the gift deck show their facedown cards beside Hercules, with the Gift cards in play and the labor card in play.
- New Labors of Hercules is Hercules's alter-ego identity ability; Amadeus Cho, Recruitment Drive and Appeal to Athena are card abilities.
- Atonement and each gift card's draw ask as optional responses; Golden Mace is offered as Hercules makes a basic attack, Gauntlets of Hercules and Herc's Helm as he defends, Herc's Helm (defense) as a defender choice against the villain, Deathcry as she attacks, Prince of Power after a defeat and "Avenge Me!" before its ally is defeated.

## Coverage boundaries

- Embody Pathos treats the per-hero icon on its scheme's starting threat as 1; other per-hero values in the scheme's text resolve as printed for the number of players.
- God of War counts a minion as activating when it begins its attack.
- An All Versus All already in play stays as it is when Hecate or Roving Mobs finds it: the Rules Reference describes finding and revealing a minion already in play, not a side scheme. A stunned Hecate or Kyknos whose attack is canceled does not activate.

## Verification

`tests/hercules.test.ts` exercises every card of the hero, his labor and gift decks, his signature cards, Ares's nemesis set and the pack's player cards with his original starter deck; `tests/all-versus-all.test.ts` covers the modular set in 13 cases. `scripts/hercules-check.mjs` (`npm run test:hercules`) drives New Labors, a labor's completion with Atonement, a crowded board, Roving Mobs finding the set-aside All Versus All and Hecate's defeat adding to it at four widths against the production build: 20 flows, 20 accessibility audits and 20 layout checks pass, every flow with an exact reload.

The mission matrix plays Hercules in 16,608 configurations, one per difficulty, scenario and supported encounter module, and All Versus All in 7,688, one per hero, difficulty and scenario with modular sets.
