# MojoMania campaign

Choose one to three heroes in **Play**, open **Campaigns** and pick **MojoMania** under **Campaign rules**. The campaign uses the existing [MaGog](magog-integration.md), [Spiral](spiral-integration.md) and [Mojo](mojo-integration.md) scenarios. The [campaign instructions](https://images-cdn.fantasyflightgames.com/filer_public/68/b2/68b2b91c-cfc6-4d3d-84e2-fa4ed7cb1ae5/mc39_mojomania_rules_insert_v3-compressed.pdf) are on pages 4–5, 9, 13–14 and 17.

## Playing a campaign

1. Choose one genre for MaGog and three different genres for Spiral. Mojo takes the two remaining genres. For a second or third hero, choose one extra previously used genre per additional hero. Changing one of the first six choices swaps its position with the previous selection.
2. Longshot starts in the encounter deck. If he is in play when the group wins, the next setup lets a player reveal him and resolve his surge. You can also leave him in the encounter deck.
3. After either of the first two wins, each player can record one support or upgrade they control with a printed cost up to two. The limit rises to three if The Champion is still booing at MaGog's defeat or if the group finishes Spiral with less than ten main scheme threat per player. Choose **No reward** to pass.
4. Before the next mission, choose whether to take each recorded card and which player's deck to use. Both previous wins count against Mojo. After mulligans the game puts available, legal copies into play and adds their combined cost to the main scheme. A card already drawn or without a legal target stays where it is. The log explains a skipped choice. The original owner keeps ownership if a teammate controls the card.
5. An expert campaign carries each player's remaining health, capped at base health. A wounded player can take a facedown encounter card to return at full health. A defeated player rejoins that way automatically. Campaign difficulty is independent of the villain's difficulty.

A loss allows a retry and keeps the last victory's log. A new attempt can use different setup choices. **Use the decks selected in Play** updates decks between missions while preserving the hero identities. **Export saves** and **Restore a campaign backup** include the journal and current table.

## Checks

Run `npm test -- tests/mojo-campaign.test.ts` for progression, backup validation and setup interactions. With a production preview running on port 4173, run `npm run test:mojo-campaign`. The browser check launches all three stages and supplies a final decision to trigger each win. It also checks keyboard accessibility and layout at 320, 390 and 1280 pixels.
