# Civil War, cooperative mode: part one

`src/game/civil-war.ts` adds Marvel Champions: Civil War's cooperative mode
with its first leader. It covers 47 printed faces:

- **Iron Man's leader set:** Iron Man I–IV, Powered Gauntlets, Rocket Boots,
  Mark V Helmet, Arc Reactor, Mark V Armor, Repulsor Blast (×2), Supersonic
  Punch (×2) and Stark Tower. Iron Man's four player cards (The Futurist,
  Target Lock, High-Tech Suit and Suit Up) need "your Iron Man leader" and
  belong to competitive mode only; they stay unsupported, so deck building
  never offers them.
- **The Registration main schemes:** the four Superhero Registration Act (1A)
  faces with Cut Off Support, S.H.I.E.L.D. Recruits, Homeland Security and
  Public Outrage (1B), and the four Pro-Registration Tactics (2A) faces with
  Negative Zone Prison, Hunting Rebel Heroes, The Initiative and No Going
  Back (2B).
- **Four modular sets**, selectable in every scenario with modular sets:
  Mighty Avengers (Yellow Jacket, Wasp, U.S. Agent, Mighty Avengers, Earth's
  Mightiest Heroes), The Initiative (Doc Samson, Hellcat, Drafted, Mighty
  Avengers, The Fifty State Initiative), Maria Hill (Maria Hill, Life Model
  Decoy ×2, Executive Order, S.H.I.E.L.D. Helicarrier) and Dangerous Recruits
  (Venom, Bullseye, Justice Like Lightning, Excessive Force, Dangerous
  Recruits).

## The scenario

The Iron Man scenario (`cw_iron_man`) plays the leader as the villain:
stages I and II in Standard, III and IV in Expert, as the 1A face lists. The
encounter deck is Iron Man's leader set, the core Standard set (or Standard
II/III), the Expert set in Expert, and three modular sets; Mighty Avengers,
The Initiative and Maria Hill are preselected.

Each side's four stage 1 and four stage 2 main schemes share the same A
faces. The lobby offers each stage's four B faces; **Random** (the default)
picks them from the seed, so consecutive seeds cover all sixteen pairs, and a
rematch with the same seed keeps them. The chosen stage 1B starts with no
threat, plus hinder 2 per hero with more than one player.

Setup runs after the opening hands, as every scenario's setup does here:
Superhero Registration Act's cooperative Setup reveals Stark Tower, Iron Man
I's Setup (III's When Revealed in Expert) reveals the Iron Man attachment the
players choose from the encounter deck, and S.H.I.E.L.D. Recruits deals the
minions the players choose facedown, one to each player.

## Cooperative mode readings

- **The enemy team's choices** are made by the players: which Iron Man
  attachment Stark Tower or a stage finds, which minions S.H.I.E.L.D.
  Recruits deals, which side schemes The Initiative deals, and where a Life
  Model Decoy goes.
- **"Your leader"** does not exist on a cooperative team. Venom activates
  against you, Bullseye makes you discard an upgrade, and Excessive Force's
  boost, which has no Otherwise part, does nothing.
- **"Otherwise"** resolves when the first part could not: Justice Like
  Lightning has the villain activate against you, without a boost card, when
  no minion is in play, and Excessive Force gains surge when no minion is in
  play.
- **"The enemy leader"** on any other card is the villain, in this scenario
  and in every other scenario that uses these modular sets.
- **Surge** deals the next encounter card facedown to the player, as every
  gained surge does here.

## Rules notes

- Iron Man gets +1 SCH for each attachment with the Tech trait on him, up to
  +3; Life Model Decoy is a Tech attachment too.
- The armor's Hero Responses follow a basic attack against Iron Man: each
  attachment that shows a cost can be discarded for its two resources, one
  after another. Powered Gauntlets gives him ranged (his attacks ignore
  retaliate), Rocket Boots Aerial, Mark V Helmet stalwart and Arc Reactor
  retaliate 1; Helmet and Reactor arrive with a tough status card.
- Mark V Armor takes Iron Man's damage before tough, like Rhino's Armored
  Rhino Suit, and is discarded with 5 damage on it.
- Stages II and IV deal each player an encounter card and cannot take
  damage during the phase they are revealed in.
- Cut Off Support places its threat as an interrupt, before the treachery
  resolves, once per phase for each player.
- Public Outrage's response follows step 1 of the villain phase while it is
  still the main scheme.
- Negative Zone Prison takes the allies that enemy attacks defeat, facedown
  under it, and loses 1 from its target threat for each; an eliminated
  player's allies leave the game with their other cards. If its threat
  reaches the lowered target, the players lose.
- Hunting Rebel Heroes gives each identity in hero form the Unregistered
  trait. No card in this part gives heroes that trait, so its Forced Response
  waits for the later parts.
- No Going Back exhausts each ally as it enters play.
- Teamwork (Avenger) makes an entering minion activate when another Avenger
  minion is in play. Earth's Mightiest Heroes gives each Avenger minion
  (Drafted ones included) the printed keywords of each other Avenger minion:
  guard, quickstrike, toughness as it enters play, retaliate (adding up) and
  Teamwork.
- Mighty Avengers resolves the When Revealed ability of each minion in play,
  for the player who revealed it, and gains surge when none has one.
- Drafted discards cards from the encounter deck until it discards a minion,
  stopping where the deck runs out, reveals it and attaches to it: +2 hit
  points and the Avenger trait.
- Dangerous Recruits turns each defeated minion into a facedown boost card
  for the villain's next activation.
- Executive Order counts 3 boost icons while a minion or ally titled Maria
  Hill is in play.

## Verification

`tests/civil-war-engine.test.ts` exercises every card in 37 cases with the
original physical cards across JSON save/reload boundaries, conserving every
leader and modular card in exactly one zone. `scripts/civil-war-check.mjs`
(`npm run test:civil-war`) drives the lobby, the table, the armor's Hero
Response and a crowded board at four widths: 16 flows, 24 accessibility
audits and 24 layout checks against the production build. The source matrix adds the Iron Man scenario with every modular set
and the four modular sets to every other scenario: 670,572 configurations in
sixteen shards of 41,910 or 41,911, all 634,608 earlier names and seeds
hashing identically to the complete grid of `f83e060`. All 35,964 new cases
pass. One of them exposed a mission-driver gap: with Jubilee's Grounded in
play the driver tried to change to hero form without two resources of one
type, so it now skips that change when the cost cannot be paid.
