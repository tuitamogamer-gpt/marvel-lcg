# Civil War, cooperative mode: parts one and two

`src/game/civil-war.ts` adds Marvel Champions: Civil War's cooperative mode
with its first two leaders. It covers 74 printed faces, 47 in part one and 27
in part two.

Part one:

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

Part two:

- **Captain Marvel's leader set:** Captain Marvel I–IV, Energy Channel,
  Captain Marvel's Helmet, Cosmic Flight (×2), Photonic Blast (×2), Crisis
  Interdiction (×2), Energy Absorption and Alpha Flight Station. Her four
  player cards (Provoked Response, You Started This, Alpha Flight Recruit and
  Raw Power) belong to competitive mode and stay unsupported.
- **Four more modular sets**, selectable in every scenario with modular sets:
  Cape-Killer (Cape-Killer ×2, Unregistered Super, Bring Them In, Arrest
  Order), Martial Law (S.H.I.E.L.D. Soldier ×3, Rapid Response, S.H.I.E.L.D.
  Patrol), Heroes for Hire (Colleen Wing, Shang-Chi, Unregistered Super,
  Bounty Hunting, Heroes for Hire) and Paladin (Paladin, Paladin's Pistol ×2,
  Bounty Hunting, Government Contractor).

## The scenarios

The Iron Man (`cw_iron_man`) and Captain Marvel (`cw_captain_marvel`)
scenarios play the leader as the villain: stages I and II in Standard, III and
IV in Expert, as the 1A face lists. The encounter deck is the leader's set,
the core Standard set (or Standard II/III), the Expert set in Expert, and three
modular sets. Mighty Avengers, The Initiative and Maria Hill are preselected
for Iron Man; Cape-Killer, Martial Law and Heroes for Hire for Captain Marvel.

Each side's four stage 1 and four stage 2 main schemes share the same A
faces. The lobby offers each stage's four B faces; **Random** (the default)
picks them from the seed, so consecutive seeds cover all sixteen pairs, and a
rematch with the same seed keeps them. Captain Marvel's lobby help names her
preconstructed pair, S.H.I.E.L.D. Recruits and Hunting Rebel Heroes. The
chosen stage 1B starts with no threat, plus hinder 2 per hero with more than
one player.

Setup runs after the opening hands, as every scenario's setup does here:
Superhero Registration Act's cooperative Setup reveals the leader's side
scheme (Stark Tower or Alpha Flight Station). Iron Man I's Setup (III's When
Revealed in Expert) reveals the Iron Man attachment the players choose from
the encounter deck; Captain Marvel I's and III's Setup attaches Energy
Channel to her. S.H.I.E.L.D. Recruits deals the minions the players choose
facedown, one to each player.

## Cooperative mode readings

- **The enemy team's choices** are made by the players, who resolve them as
  an opponent would (the rulebook's grim rule, which the prompts state): which
  Iron Man attachment Stark Tower or a stage finds, which minions S.H.I.E.L.D.
  Recruits deals, which side schemes The Initiative deals, where a Life Model
  Decoy goes, and which ally or upgrade Colleen Wing or Shang-Chi discards
  from an Unregistered identity.
- **"Your leader"** does not exist on a cooperative team. Venom activates
  against you, Bullseye makes you discard an upgrade, and Excessive Force's
  boost, which has no Otherwise part, does nothing.
- **"Otherwise"** resolves when the first part could not: Justice Like
  Lightning has the villain activate against you, without a boost card, when
  no minion is in play, Excessive Force gains surge when no minion is in play,
  Paladin's Pistol attaches to the villain when Paladin is not in play, and
  Bring Them In deals you Unregistered Super when no Unregistered identity is
  ready to be exhausted.
- **"The enemy leader"** on any other card is the villain, in these scenarios
  and in every other scenario that uses these modular sets. Energy Channel's
  "a leader, hero, or ally" means the heroes and allies.
- **Surge** deals the next encounter card facedown to the player, as every
  gained surge does here.

## Rules notes: Iron Man and the Registration schemes

- Iron Man gets +1 SCH for each attachment with the Tech trait on him, up to
  +3; Life Model Decoy is a Tech attachment too.
- The armor's Hero Responses follow a basic attack against Iron Man: each
  attachment that shows a cost can be discarded for its two resources, one
  after another. Powered Gauntlets gives him ranged (his attacks ignore
  retaliate), Rocket Boots Aerial, Mark V Helmet stalwart and Arc Reactor
  retaliate 1; Helmet and Reactor arrive with a tough status card.
- Mark V Armor takes Iron Man's damage before tough, like Rhino's Armored
  Rhino Suit, and is discarded with 5 damage on it.
- Stages II and IV of both leaders deal each player an encounter card and
  cannot take damage during the phase they are revealed in.
- Cut Off Support places its threat as an interrupt, before the treachery
  resolves, once per phase for each player.
- Public Outrage's response follows step 1 of the villain phase while it is
  still the main scheme.
- Negative Zone Prison takes the allies that enemy attacks defeat, facedown
  under it, and loses 1 from its target threat for each; an eliminated
  player's allies leave the game with their other cards. If its threat
  reaches the lowered target, the players lose.
- Hunting Rebel Heroes gives each identity in hero form the Unregistered
  trait. Its Forced Response follows the reveal of Unregistered Super or
  Government Contractor: 2 damage to each hero that card gives the trait
  (the revealing player's hero, or every identity in hero form), even though
  the stage already gives it to them.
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

## Rules notes: Captain Marvel

- Energy Channel is permanent. After each hero or ally attack against her,
  basic or not, it gains an energy counter; with 4 or more, she spends them
  all and attacks that character, and that attack gains overkill. When the
  character has left play the counters stay. Her stages gain a counter after
  her attack defeats a character, an ally or an identity.
- Photonic Blast has her attack a hero, then adds a counter, or makes an
  alter-ego discard an ally or support. Crisis Interdiction places 2 threat on
  each scheme against a hero, or has her scheme against an alter-ego, then
  adds a counter. Energy Absorption adds a counter and heals her 1 per counter;
  its boost adds a counter. Her attacks and schemes from these cards are
  activations with boost cards.
- Cosmic Flight (+1 ATK): when she would take more than 3 damage from an
  attack, the damage drops to 3 and one copy is discarded. Damage she would
  not take anyway (her stage II or IV this phase, tough, a decoy) leaves it in
  play.
- Captain Marvel's Helmet (+1 SCH) gives her stalwart. After a basic attack
  against her, a hero can spend 3 resources of one type to discard it.
- Alpha Flight Station has an amplify icon; when defeated, it places 3
  counters on Energy Channel.

## Rules notes: Cape-Killer, Martial Law, Heroes for Hire and Paladin

- Unregistered Super stays in its player's area and gives that identity the
  Unregistered trait. Its Alter-Ego Action discards one of the hero's own
  (identity-specific) cards from hand to discard it. Government Contractor
  (hinder 1 per hero, acceleration icon) gives every identity the trait.
- Cape-Killer has quickstrike and gets +2 ATK when it attacks an Unregistered
  identity.
- Bring Them In exhausts each ready Unregistered identity; otherwise
  Unregistered Super is found in the encounter deck or discard pile and dealt
  to you facedown. Heroes for Hire (hinder 1 per hero) deals one to the
  defeating player.
- Arrest Order (crisis icon) deals the defeating player the topmost
  S.H.I.E.L.D. minion of the encounter discard pile facedown. S.H.I.E.L.D.
  Soldier puts that minion into play engaged with you, and as a boost card it
  enters play engaged with you itself.
- Rapid Response discards cards from the encounter deck until it discards a
  minion, stopping where the deck runs out: damage to a hero equal to its
  printed ATK, or threat on the main scheme equal to its printed SCH against
  an alter-ego.
- S.H.I.E.L.D. Patrol (hinder 1 per hero, amplify icon) gives each minion
  guard.
- Colleen Wing and Shang-Chi discard an ally or an upgrade you control.
  Paladin (quickstrike, toughness) and Bounty Hunting discard a card from your
  hand, at random for an Unregistered identity; Bounty Hunting places 1
  threat on the main scheme per printed resource icon of that card.
- Paladin's Pistol (+2 ATK) attaches to Paladin, otherwise to the villain.
  The attached character's attack gains ranged and overkill, and the pistol is
  discarded after that attack.

## The table

Energy Channel shows its counters and Mark V Armor its damage, and Unregistered
Super offers its Alter-Ego Action as a button on the card.

## Verification

`tests/civil-war-engine.test.ts` exercises every card in 61 cases with the
original physical cards across JSON save/reload boundaries, conserving every
leader and modular card in exactly one zone. `scripts/civil-war-check.mjs`
(`npm run test:civil-war`) drives both lobbies, both tables, the Hero
Responses against Iron Man's armor and Captain Marvel's Helmet, Unregistered
Super's Alter-Ego Action and two crowded boards at four widths: 36 flows, 52
accessibility audits and 52 layout checks against the production build.

The source matrix adds the Captain Marvel scenario with every modular set and
the four part-two modular sets to every other scenario: 707,400
configurations in twenty shards of 35,370 (the CI matrix grows from sixteen
shards to keep each well inside its time limit). All 670,572 earlier names and
seeds hash identically to the complete grid of `8f2f56b`, and those of part
one to the complete grid of `f83e060`. All 36,828 new cases (12,204 for the
Captain Marvel scenario and 24,624 for the part-two sets elsewhere) pass on
the first run.
