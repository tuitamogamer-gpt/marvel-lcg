# Online co-op

Choose two or three heroes in **Play**, configure their decks and select a scenario. Open **Online co-op** next to **Mission setup** and choose **Create room**. The host takes the first hero. Other players take the remaining seats in join order.

Select **Copy invite link** and send it privately. Opening the link fills in the invite code. A player must select **Join room** to take a seat. **Copy code** also works if a teammate prefers to enter the code in **Play → Online co-op**. If clipboard access is blocked, select and copy the text in the manual field.

An invite carries the 12-character room code in the URL fragment. The app removes the fragment from the address bar after reading it. An invite never contains a player’s private seat credential. Opening a different invitation while seated keeps the current seat. To switch tables, leave the current one first or use a separate browser profile. Closing a room as host ends that game for everyone.

## Playing and reconnecting

The table starts once every seat is taken. Each player controls their own hero, including reactions and the choices the engine directs to that hero. A player may offer a legal Action from their own hero during another hero’s turn. The active player handles reviews and tempo changes. Undo and redo are unavailable at a shared table.

All members receive the cooperative state including hands, decks and upcoming cards. The room is for trusted players. Use a separate browser profile or device per participant. The invite can fill a vacant seat but cannot replace a seated player.

Use **Mission control** to exit the view temporarily. Select **Resume online co-op** from the same browser profile to return after a refresh or disconnect. A browser stores a private credential for one room. Clearing site data loses the seat. A guest can choose **Leave room** to free their seat for another player. Gameplay pauses while any seat is unclaimed. **Close room** deletes the shared game for everyone.

Rooms expire 24 hours after creation. They use a separate save from device games, account slots, campaign logs and competitive matches. A room’s mission report is available in the room until it closes or expires.

## Server and verification

The Vite development server runs the API with local SQLite. Everyone must connect to the same server. A localhost link works only on the host device. For another device on a trusted network, open the server's network address and use the invite code. For production use HTTPS and configure the existing account API's Redis storage. An account is optional. A static build alone does not serve this endpoint. Use the same origin for the frontend and API.

The server accepts a validated setup and runs each move through the existing rules engine. Seat credentials are generated per browser and stored in hashed form on the server. A compare-and-swap update prevents concurrent commands from overwriting each other. Visible clients check for remote changes about every two seconds. A stale move is rejected and the latest version is fetched.

Run `npm test -- tests/online-rooms.test.ts` for server and seat tests. Run `npm run test:online` with Playwright Chromium installed for a desktop host, phone guest, turn handoff, reload, seat release and room closure.
