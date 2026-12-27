export type Aspect =
  "justice" | "aggression" | "leadership" | "protection" | "pool";
export type Resource = "energy" | "mental" | "physical" | "wild";
/** How often guided play pauses for Proceed. Decisions always pause. */
export type Pacing = "guided" | "brisk" | "expert";
export interface Card {
  code: string;
  name: string;
  type_code: string;
  faction_code: string;
  /** Retail/downloadable product containing this printing. */
  pack_code?: string;
  set_code?: string;
  text?: string;
  errata?: { reference: string; url: string };
  traits?: string;
  quantity: number;
  cost?: number;
  cost_star?: boolean;
  permanent?: boolean;
  health_per_hero?: boolean;
  health_per_group?: boolean;
  cost_per_hero?: boolean;
  base_threat_per_group?: boolean;
  threat_per_group?: boolean;
  attack?: number;
  attack_star?: boolean;
  thwart?: number;
  thwart_star?: boolean;
  defense?: number;
  recover?: number;
  health?: number;
  hand_size?: number;
  attack_cost?: number;
  thwart_cost?: number;
  scheme?: number;
  scheme_star?: boolean;
  boost?: number;
  boost_star?: boolean;
  stage?: number;
  base_threat?: number;
  threat?: number;
  escalation_threat?: number;
  scheme_crisis?: number;
  scheme_amplify?: number;
  scheme_hazard?: number;
  scheme_acceleration?: number;
  resource_energy?: number;
  resource_mental?: number;
  resource_physical?: number;
  resource_wild?: number;
  is_unique?: boolean;
  hidden?: boolean;
  back_link?: string;
  deck_limit?: number;
  position: number;
  subname?: string;
  base_threat_fixed?: boolean;
  threat_fixed?: boolean;
  escalation_threat_fixed?: boolean;
}
/** Running mission totals for the result screen; never used by the rules. */
export interface MissionStats {
  damageDealt: number;
  damageTaken: number;
  threatRemoved: number;
  threatPlaced: number;
  cardsPlayed: number;
  enemiesDefeated: number;
}
export interface Piece {
  /** Competitive mode: a card from the other game area, which goes back to
   * its owner there (or to that encounter discard pile) when it leaves
   * play here. */
  pvpHome?: { ownerId?: string; encounter?: boolean };
  deadpoolSpaces?: number[];
  deadpoolMinion?: boolean;
  /** Fallen Warrior: this ally is an Undead minion. */
  helaUndead?: boolean;
  deadpoolController?: string;
  /** Original controller of the physical ally transformed by Lost Child. */
  jubileeLostController?: string;
  /** Cross-type Super Spies placements never pay the receiving card’s other costs. */
  nickAllPurposeCounters?: number;
  nickThreatTokens?: number;
  /** Player side schemes live in the common scheme area under owner control. */
  playerSideSchemeController?: string;
  /** Beguiled changes the actual ally's current type without changing its face. */
  treatedAsMinion?: boolean;
  /** Manipulated Mind: this ally is treated as a minion. */
  mysterioManipulated?: boolean;
  /** Converted: this ally is treated as an Influenced minion. */
  fneConverted?: boolean;
  /** Baron Zemo (Prisoner): this ally with threat on it is a Deceived minion. */
  fneDeceived?: boolean;
  /** Threat on this ally (Baron Zemo's Deceived allies). */
  fneThreat?: number;
  /** Fear No Evil: threat on Black Cat; at 4 she is an ally. */
  fneCatThreat?: number;
  /** Fear No Evil: Black Cat, treated as an ally under a player's control. */
  fneCatAlly?: boolean;
  /** Fear No Evil: Spot's and Stilt-Man's counters were placed as they
   * entered play. */
  fneArrived?: boolean;
  /** Mind Control changes the same physical minion into a blank Controlled ally. */
  treatedAsAlly?: boolean;
  /** Coup de Grâce: the minion's "When Defeated" abilities are ignored. */
  cwhIgnoreText?: boolean;
  /** Encounter cards tucked faceup under this card (Silk Sense Overload,
   * The Raft). */
  silkTucked?: Piece[];
  /** Show of Empathy: threat placed on this minion. */
  bpsThreat?: number;
  /** Target Spotter: the phase ("round:phase") in which this minion cannot
   * activate. */
  bpsSpotted?: string;
  /** Redemption: this controlled minion is a Redeemed ally. */
  bpsRedeemed?: boolean;
  /** Possessed turns this physical ally into a Controlled minion. */
  stormControlled?: boolean;
  /** Malice (NeXt Evolution campaign): the controlled minion is Possessed. */
  necPossessed?: boolean;
  /** Nimrod: the damage taken this phase (at most 3). */
  mgcTaken?: { key: string; n: number };
  /** Monotonic entry order of a physical control-changing attachment. */
  controlOrder?: number;
  /** Karma is a continuing control source, not an attached upgrade. */
  controlTargetId?: string;
  karmaControllerId?: string;
  controlConsequential?: number;
  /** Actual owned cards tucked beneath this instance; faces stay private. */
  storedCards?: Piece[];
  /** Physical facedown boosts assigned to this enemy; consumed only on activation. */
  inheritorBoosts?: Piece[];
  /** Physical acceleration tokens on this side scheme leave with its instance. */
  accelerationTokens?: number;
  /** MojoMania: threat on this character. */
  mojoThreat?: number;
  pendingDefeat?: boolean;
  id: string;
  code: string;
  exhausted: boolean;
  damage: number;
  counters: number;
  tough: boolean;
  stunned: boolean;
  confused: boolean;
  attachedTo?: string;
  /** Actual hand card attached as an out-of-play resource by Electro. */
  electroResource?: boolean;
  /** Steady requires two status cards; booleans mean the status is active. */
  stunCards?: number;
  confuseCards?: number;
  toughCards?: number;
  /** Actual owned player card facedown as a Controlled Innocent. */
  mariaControlled?: boolean;
  droneCard?: Piece;
  captured?: Piece[];
  bonusAtk?: number;
  bonusThw?: number;
  used?: boolean;
  ownerId?: string;
  engagedWith?: string;
  dealtTo?: string;
  /** Encounter card placed in this player's play area (Ebony Maw's Spells). */
  playAreaOf?: string;
  /** The Thunderbolt minion attached to Thunderbolt Backup: in play, engaged
   * with no player. */
  thunderboltBackup?: boolean;
  /** A hero from the players' collection treated as an Elite minion, with
   * Reluctant Foe attached. */
  reluctantFoe?: boolean;
}
export interface Effect {
  type: string;
  [key: string]: any;
}
export interface Option {
  id: string;
  label: string;
  detail?: string;
  image?: string;
  effects: Effect[];
}
export interface Prompt {
  nickWatchSelections?: Record<string, number>;
  context?: ActionReview;
  kind: "choice" | "payment" | "select";
  /** Competitive mode: the enemy team answers this prompt. */
  enemyTeam?: boolean;
  title: string;
  text: string;
  /** Explicit per-icon E/M/P/W declarations, before any resource is spent. */
  jubileeWildAssignments?: Resource[];
  jubileePaymentSourceIds?: string[];
  options: Option[];
  min?: number;
  max?: number;
  cost?: number;
  requirements?: Resource[];
  card?: Piece;
  after?: Effect[];
  /** Costs committed before resource-spend responses open. */
  paymentCommit?: Effect[];
  cancelable?: boolean;
  /** A canceled optional payment resumes the already initiated activation. */
  cancellationQueue?: Effect[];
  paymentTarget?: string;
  /** Printed costs such as Blade must spend cards from hand. */
  handOnly?: boolean;
  /** Printed Alliance permits contributions from other surviving seats. */
  alliance?: boolean;
  /** At least one actual additional-cost hand ally must remain unspent. */
  retainOneOfIds?: string[];
  /** At least one whole alternative group of actual hand cards must remain. */
  retainAlternatives?: string[][];
  /** Selected resource abilities must also fund the pending additional cost. */
  sourceRequirement?: { ids: string[]; minimum: number; label: string };
  /** The physical payment subject is using an ability, not being played. */
  abilityCost?: boolean;
  /** Actual already generated sources whose paid ability costs completed. */
  committedResources?: import("./payment.js").PaymentSource[];
  /** Whether an actual cost icon came from a selected resource-type hand card. */
  mariaFundingPayment?: { sourceIds: string[]; fundingIds: string[] };
  bishopResourcePayment?: { sourceIds: string[]; usedResourceCard: boolean };
  wildAs?: Resource;
  selectAction?: Effect;
}
export interface Attack {
  /** Determined Defense: this attack removes threat from the main scheme
   * instead of dealing damage. */
  mgcDetermined?: boolean;
  tonfaRetaliate?: number;
  tonfaPass?: boolean;
  mgcDeterminedHandled?: boolean;
  /** Brazen Defense was used against this attack. */
  mgcBrazen?: boolean;
  /** Civil War: boost icons that boost cards gained by their abilities. */
  cwExtraIcons?: Record<string, number>;
  /** Civil War: Finesse's skill counters this attack removed. */
  cwFinesse?: number;
  /** Armored Defense: these players' identities gain a tough status card
   * after this attack. */
  cwhToughAfter?: string[];
  /** Badoon Assassin's boost grants these keywords to this actual attack. */
  badoonKeywords?: string[];
  /** Laser Rifle grants Ranged to the actual attack at initiation. */
  experimentalWeaponsRanged?: boolean;
  /** Hydra Sidearm grants Ranged to this actual attack at initiation. */
  redSkullModulesRanged?: boolean;
  /** Supersonic's boost gives this actual attack ranged. */
  ranged?: boolean;
  angelIgnoreBoosts?: boolean;
  angelRetaliatePlayerId?: string;
  angelRetaliate?: number;
  angelTauntPlayerId?: string;
  primaryTargetControllerId?: string;
  /** Original owner survives the damaged ally leaving play (Lady Deathstrike). */
  primaryTargetOwnerId?: string;
  /** Actual Sabretooth Strikes boost sources retained for this attack only. */
  sabretoothAllyDefeatBoostIds?: string[];
  /** Stable identity of this native enemy attack across saved interrupts. */
  id?: string;
  /** A played Defense event has already declared the current hero/ally defender. */
  eventDefense?: boolean;
  /** Each actual attacked character receives Piercing once during this attack. */
  piercingTargets?: string[];
  mutantProtectorsDefender?: { allyId: string; playerId: string };
  colossusToughDiscardReceipts?: import("./colossus.js").ColossusToughDiscardReceipt[];
  /** This activation reached its actual attack damage step. */
  completionRecorded?: boolean;
  /** Flora Colossus applies once to each incoming identity damage packet. */
  grootDamageHandled?: boolean;
  grootOverkillHandled?: boolean;
  /** Wide Stance reduces each native identity attack packet once. */
  nebulaDamageHandled?: boolean;
  nebulaOverkillHandled?: boolean;
  /** The declared defender returned to hand before its damage was placed. */
  gmwReturnedDefender?: string;
  /** Printed boost grants and whole-attack prevention survive defender choice. */
  piercing?: boolean;
  preventAllDamage?: boolean;
  interruptsUsed?: string[];
  identityPrevented?: number;
  retainedBoostIds?: string[];
  modifier?: number;
  omitNormalBoost?: boolean;
  noNewBoostCards?: boolean;
  extraBoostIcons?: number;
  /** Tooth and Nail's boost: this attack gains piercing. */
  venomPiercing?: boolean;
  /** Delusion of Collusion's boost: allies defeated by this attack hurt. */
  mysterioCollusion?: boolean;
  /** Symbiotic Monstrosity's boost: this attack deals indirect damage. */
  vgobIndirect?: boolean;
  /** Bring the Hammer Down's boost: a defeat deals the first player a card. */
  kfanHammer?: boolean;
  kfanHammerDealt?: boolean;
  /** You Dare Oppose Me?'s boost: this attack gains overkill. */
  kfanOverkill?: boolean;
  /** Incessant Pursuit redirected this attack to the attached ally. */
  fnePursuit?: string;
  /** Raise the Stakes gave Bullseye this attack's additional boost card. */
  fneStakes?: string;
  /** Lady Bullseye's additional boost card for an undefended attack. */
  fneLady?: boolean;
  /** Fear No Evil's additional boost cards, dealt with the attack's boosts. */
  fneExtraBoosts?: number;
  /** Man-Bull's boost: threat for this attack's excess damage. */
  fneManBull?: number;
  afterActivation?: Effect[];
  /** Effects tied to this actual attack, before optional aftermath responses. */
  visionAfterAttack?: Effect[];
  activationAfter?: Effect;
  attackerSnapshot?: Piece;
  identityDamage?: number;
  damagePlaced?: number;
  /** Actual per-character attack damage after a simultaneous replacement. */
  attackDamageReceipts?: { target: string; actualDamage: number }[];
  defenseBonus?: number;
  originalTarget?: string;
  /** Competitive mode: the most damage this leader attack deals. */
  pvpCap?: number;
  targetPlayerId?: string;
  originalPlayerId?: string;
  basicDefense?: boolean;
  /** Shieldmaiden declares a defense without performing the basic power. */
  valkyrieDefense?: boolean;
  /** The Best Defense replaces DEF with current ATK for this defender only. */
  valkyriePackAttackDefensePlayerId?: string;
  visionPackManchaHandled?: boolean;
  magnetoAllyDefeatBoostIds?: string[];
  magnetoAllyDefeated?: boolean;
  attacker: string;
  base: number;
  boostCodes: string[];
  /** Committed numeric counts for original physical activation boost cards. */
  boostValues?: Record<string, number>;
  boostIds?: string[];
  pendingBoosts?: Piece[];
  boostEffects: Effect[];
  defender?: string;
  defense: number;
  prevented: number;
  damage: number;
  overkill: boolean;
  extra?: string;
  isVillain: boolean;
}
export interface GameState {
  /** Local standalone campaign link; the journal is stored outside the engine. */
  campaign?: { id: string; stage: number };
  /** The Rise of Red Skull campaign's state for this game. */
  rorsCampaign?: import("./rors-campaign.js").RorsCampaignState;
  /** The Galaxy's Most Wanted campaign: this game's setup and reductions. */
  gmwCampaign?: import("./gmw-campaign.js").GmwCampaignState;
  mtsCampaign?: import("./mts-campaign.js").MtsCampaignState;
  /** The Sinister Motives campaign's per-game state. */
  smCampaign?: import("./sm-campaign.js").SmCampaignState;
  /** The NeXt Evolution campaign's state for this game. */
  necCampaign?: import("./next-evol-campaign.js").NecCampaignState;
  /** The Mutant Genesis campaign's state for this game. */
  mutgenCampaign?: import("./mutgen-campaign.js").MgcCampaignState;
  /** The Age of Apocalypse campaign: the mission area and this game's
   * campaign setup. */
  aoaCampaign?: import("./aoa-campaign.js").AoaCampaignState;
  /** The Fear No Evil campaign: this game's campaign setup. */
  fneCampaign?: import("./fne-campaign.js").FneCampaignState;
  /** The Agents of S.H.I.E.L.D. campaign's setup for this game. */
  aosCampaign?: import("./aos-campaign.js").AosCampaignState;
  /** MojoMania choices waiting for the post-mulligan setup step. */
  mojoCampaign?: import("./mojo-campaign.js").MojoCampaignState;
  /** Civil War's competitive mode: this team's game area. */
  competitive?: import("./competitive.js").CompetitiveAreaState;
  redSkull?: import("./red-skull.js").RedSkullState;
  zola?: import("./zola.js").ZolaState;
  /** Original Drang stages and Brotherhood of Badoon main schemes. */
  badoon?: import("./badoon.js").BadoonState;
  /** Original Collector stages and The Collection. */
  collector?: import("./collector.js").CollectorState;
  escape?: import("./escape-museum.js").EscapeState;
  nebulaVillain?: import("./nebula-villain.js").NebulaVillainState;
  ronan?: import("./ronan.js").RonanState;
  ebonyMaw?: import("./ebony-maw.js").EbonyMawState;
  /** Proxima Midnight and Corvus Glaive: the pair out of focus and both
   * villains' remaining stages. */
  towerDefense?: import("./tower-defense.js").TowerDefenseState;
  /** Jessica Jones's pack: Run Them to Ground's lasting effects. */
  jessicaJones?: import("./jessica-jones.js").JessicaJonesState;
  /** Extra encounter cards supplied by Elektra and Double-Cross. */
  elektra?: import("./elektra.js").ElektraState;
  /** Original Thanos stages and main schemes, and the Infinity Stone deck. */
  thanos?: import("./thanos.js").ThanosState;
  /** Hela: Odin, the set-aside Journey Through Hel cards and the Victory
   * bonus counted in Mystic Hela's hit points. */
  hela?: import("./hela.js").HelaState;
  /** Loki: the set-aside Lokis, the victory condition and the Infinity
   * Stone deck. */
  loki?: import("./loki.js").LokiState;
  /** The Wrecking Crew: the villains out of focus, the active counter and
   * the encounter decks of the villains who are not active. */
  wreckingCrew?: import("./wrecking-crew.js").WreckingCrewState;
  kang?: import("./kang.js").KangState;
  hood?: import("./hood.js").HoodState;
  sandman?: import("./sandman.js").SandmanState;
  venomVillain?: import("./venom-villain.js").VenomVillainState;
  mysterio?: import("./mysterio.js").MysterioState;
  sinisterSix?: import("./sinister-six.js").SinisterSixState;
  horsemen?: import("./four-horsemen.js").HorsemenState;
  apocalypse?: import("./apocalypse.js").ApocalypseState;
  darkBeast?: import("./dark-beast.js").DarkBeastState;
  enSabahNur?: import("./en-sabah-nur.js").EnSabahNurState;
  blackWidowVillain?: import("./black-widow-villain.js").BlackWidowVillainState;
  batroc?: import("./batroc.js").BatrocState;
  modok?: import("./modok.js").ModokState;
  thunderbolts?: import("./thunderbolts.js").ThunderboltsState;
  zemo?: import("./baron-zemo.js").ZemoState;
  /** The S.H.I.E.L.D. Executive Board in play, in Baron Zemo or added to any
   * other scenario. */
  executiveBoard?: import("./baron-zemo.js").ExecutiveBoardState;
  enchantress?: import("./enchantress-villain.js").EnchantressState;
  /** Trickster Magic: its linked allies, set aside. */
  tricksterMagic?: import("./enchantress-villain.js").TricksterMagicState;
  /** God of Lies: Loki, God of Lies, Worlds Collide, the shatter counters
   * and the set-aside Avatars of Loki. */
  godOfLies?: import("./god-of-lies.js").GodOfLiesState;
  /** Fear No Evil: the mission, the chosen Underling and its counters. */
  fearNoEvil?: import("./fear-no-evil.js").FearNoEvilState;
  /** Civil War in cooperative mode: the leader, its stage cards, the chosen
   * main schemes and the allies under Negative Zone Prison. */
  civilWar?: import("./civil-war.js").CivilWarState;
  venomGoblin?: import("./venom-goblin.js").VenomGoblinState;
  /** Across the Mojoverse: the show deck. */
  spiral?: import("./spiral.js").SpiralState;
  /** MojoMania: the set-aside modular sets. */
  mojo?: import("./mojo.js").MojoState;
  /** Morlock Siege: the villain deck, the villains under Routed, the
   * set-aside Morlocks and Hide!, and the knock counters. */
  morlockSiege?: import("./morlock-siege.js").MorlockSiegeState;
  sinister?: import("./mister-sinister.js").SinisterState;
  taskmaster?: import("./taskmaster.js").TaskmasterState;
  absorbingMan?: import("./absorbing-man.js").AbsorbingManState;
  /** Original Crossbones stages and the separate hidden Experimental Weapons deck. */
  crossbones?: import("./crossbones.js").CrossbonesState;
  /** Original Magneto main stages, future villains and set-aside Orbital Decay. */
  magneto?: import("./magneto.js").MagnetoState;
  /** Original Mansion Attack hidden piles and physical active main scheme. */
  mansionAttack?: import("./mansion-attack.js").MansionAttackState;
  /** Physical Magneto stays in an ordinary ally zone; these are saved receipts. */
  masterMold?: import("./master-mold.js").MasterMoldState;
  /** Actual set-aside Captive allies and saved Project Wideawake receipts. */
  projectWideawake?: import("./project-wideawake.js").ProjectWideawakeState;
  /** Saved confirmed defeat metadata, never another physical card zone. */
  zeroToleranceDefeats?: Record<
    string,
    import("./zero-tolerance.js").ZeroToleranceAllyDefeatReceipt[]
  >;
  /** One physical scenario ally, with independent control and saved receipts. */
  sabretooth?: import("./sabretooth.js").SabretoothState;
  /** Encounter cards with Victory remain outside every discard/recycle pile. */
  victoryDisplay?: Piece[];
  /** Last observed physical Shapeshifter hand entries, shared across seats. */
  mystiqueHandPresence?: Record<string, string[]>;
  /** Actual side-scheme entry receipt, independent of cooperative actor swaps. */
  brotherhoodEntered?: Record<string, boolean>;
  /** Actual completed enemy attacks by physical attacker, across defending seats. */
  enemyAttackCounts?: Record<string, number>;
  /** Physical source event for the currently resolving effect only. */
  currentEventId?: string;
  /** Independent nested attack: preserves printed clauses before its aftermath. */
  currentAttackProgramId?: string;
  /** Resolving attack aftermath. Queued effects retain this context across saves. */
  currentResponseGroup?: string;
  currentResponseMandatory?: boolean;
  currentRevealWindowId?: string;
  /** Controller of a delegated player-side-scheme ability, separate from its recipient. */
  currentAbilityControllerId?: string;
  boostCancellations?: Record<string, { icons?: boolean; ability?: boolean }>;
  revealWindows?: Record<string, import("./reveal-window").RevealWindow>;
  pendingMainCompletion?: boolean;
  scriptCheckpoints?: Record<
    string,
    {
      target: string;
      code?: string;
      stage?: number;
      threat?: number;
      existed: boolean;
    }[]
  >;
  accountMission?: { id: string; startedAt: string };
  /** Presentation events from the latest command; never used by the rules. */
  combatEvents?: CombatEvent[];
  deadpool?: { poolSetAside: Piece[]; initializedPoolSeats: string[] };
  version: 1;
  seed: number;
  /** The seed the mission started with; `seed` itself advances with every shuffle. */
  startSeed?: number;
  nextId: number;
  heroId: string;
  aspect: Aspect;
  villainId: string;
  difficulty: "standard" | "expert";
  module: string;
  /** Exact selected modular sets; the primary module preserves old saves. */
  modules?: string[];
  phase: "mulligan" | "player" | "villain" | "won" | "lost";
  /** The part of the villain phase currently resolving. */
  villainStep?: VillainStep;
  round: number;
  players: PlayerSeat[];
  activePlayerId: string;
  firstPlayerId: string;
  turnPlayerId: string;
  playerCount: number;
  guided: boolean;
  pacing?: Pacing;
  /** Meaningful results that resolved without a pause in the faster tempos. */
  timeline?: ActionReview[];
  /** Heroic mode: additional encounter cards dealt to each player every villain phase. */
  heroic?: number;
  /** The Hood scenario pack's alternative encounter sets are in use. */
  standardII?: boolean;
  /** Age of Apocalypse's Standard III replaces the core Standard set. */
  standardIII?: boolean;
  expertII?: boolean;
  /** Increases whenever hidden information is revealed or the RNG advances; undo stops there. */
  hiddenInfo?: number;
  stats?: MissionStats;
  review: ActionReview | null;
  reviewCount: number;
  player: {
    form: "hero" | "alter";
    /** Three-sided identities retain their selected hero face through saves. */
    heroForm?: "tiny" | "giant";
    angelForm?: "angel" | "archangel";
    /** Ironheart's current physical identity. Its two other physical versions
     * remain set aside and swap with this instance without leaving play. */
    ironheartIdentity?: Piece;
    /** Spider-Ham's actual identity retains its physical ID and toon counters
     * when its face changes and through JSON saves. */
    spiderHamIdentity?: Piece;
    /** Active physical SP//dr identity; the other card occupies inPlay once. */
    spdrIdentity?: Piece;
    spdrSuitId?: string;
    spdrPilotId?: string;
    hp: number;
    /** MojoMania: threat on this identity. */
    mojoThreat?: number;
    /** Iron Fist keeps chi on the identity through both forms. */
    ironFistChi?: number;
    exhausted: boolean;
    flipped: boolean;
    stunned: boolean;
    confused: boolean;
    tough: boolean;
    hand: Piece[];
    stunCards?: number;
    confuseCards?: number;
    toughCards?: number;
    deck: Piece[];
    discard: Piece[];
    inPlay: Piece[];
    /** Actual owned cards set aside by setup. These remain outside the player
     * and encounter decks until a card ability moves that physical instance. */
    setAside?: Piece[];
    /** Doctor Strange's separate physical supplementary deck. Never part of the
     * player draw pile or its exhaustion rule. Only its current top is faceup. */
    invocationDeck?: Piece[];
    invocationDiscard?: Piece[];
    /** Daredevil's faceup Sense deck (top first). Its order is open
     * information; Sense upgrades leaving play return to its bottom. */
    senseDeck?: Piece[];
    /** Events tucked under Echo (Watch and Learn): faceup, not in play, at
     * most three. Each keeps its owner. */
    echoTucked?: Piece[];
    /** Hercules's labor deck and gift deck (top first): facedown, three
     * cards each at setup. Labor cards return to the bottom of the labor
     * deck when they leave play other than into the victory display. */
    laborDeck?: Piece[];
    giftDeck?: Piece[];
    /** Encounter cards tucked faceup under this identity (Silk's pack):
     * not in play, discarded to the encounter discard pile. */
    encounterTucked?: Piece[];
  };
  villain: Piece & { hp: number; maxHp: number; stage: number };
  scheme: { code: string; threat: number; index: number };
  minions: Piece[];
  sideSchemes: Piece[];
  attachments: Piece[];
  /** Persistent scenario environments, distinct from encounter attachments. */
  environments?: Piece[];
  encounter: {
    storedBoosts?: Piece[];
    knownTop?: { id: string; playerId: string };
    deck: Piece[];
    discard: Piece[];
    dealt: Piece[];
    acceleration: number;
  };
  removed: Piece[];
  resolving: Piece[];
  scheming?: {
    /** Civil War: boost icons that boost cards gained by their abilities. */
    cwExtraIcons?: Record<string, number>;
    noNewBoostCards?: boolean;
    nickStealthSuit?: string;
    nickInformant?: boolean;
    id?: string;
    retainedBoostIds?: string[];
    modifier?: number;
    extraBoostIcons?: number;
    afterActivation?: Effect[];
    /** Effects tied to this actual attack, before optional aftermath responses. */
    visionAfterAttack?: Effect[];
    activationAfter?: Effect;
    threatBefore?: number;
    attacker: string;
    boostCodes: string[];
    boostValues?: Record<string, number>;
    boostIds: string[];
    pendingBoosts: Piece[];
    extra?: string;
  };
  prompt: Prompt | null;
  queue: Effect[];
  log: {
    id: number;
    round: number;
    text: string;
    kind: "info" | "good" | "bad" | "phase";
  }[];
  flags: Record<string, number | boolean | string>;
  /** Consequential-damage receipts remain attached to the actual ally until
   * its defeat window finishes, including saves during an interrupt. */
  spiderHamConsequentialReceipts?: Record<
    string,
    {
      token: string;
      playerId: string;
      consequential: boolean;
      amount: number;
      remainingHP: number;
      textBlank: boolean;
    }
  >;
  attack: Attack | null;
  lastEncounter?: string;
  result?: string;
  error?: string;
}
export interface CombatEvent {
  attacker: { code: string; name: string };
  target: { code: string; name: string };
  blocked: boolean;
  enemy: boolean;
}
export interface PlayerSeat {
  deckCards?: string[];
  deckAspects?: Aspect[];
  id: string;
  heroId: string;
  aspect: Aspect;
  player: GameState["player"];
  flags: GameState["flags"];
  ended: boolean;
  eliminated: boolean;
  mulliganDone: boolean;
}
export interface ReviewCard {
  id: string;
  code?: string;
  back?: "hero";
  name: string;
  label: string;
  detail: string;
  kind:
    | "spent"
    | "drawn"
    | "discarded"
    | "played"
    | "revealed"
    | "moved"
    | "ability"
    | "boost"
    | "dealt";
  resources?: Resource[];
}
/** The villain phase runs threat, then each villain activation, then encounters, then the new round. */
export type VillainStep = "threat" | "activation" | "encounters" | "newRound";
export interface ActionReview {
  id: number;
  title: string;
  actor: string;
  phase: string;
  /** Which part of the villain phase this step belongs to, when it is one. */
  step?: VillainStep;
  source?: string;
  attack?: {
    attacker: { code: string; name: string };
    target: { code: string; name: string; playerId: string };
    identity: { code: string; name: string };
    label: string;
  };
  cards?: ReviewCard[];
  payment?: { title: string; cost: number; total: number };
  calculation?: {
    label: string;
    unit?: "damage" | "threat";
    parts: { label: string; value: number }[];
    total: number;
    note: string;
  };
  messages: string[];
  changes: {
    key?: string;
    label: string;
    before: string | number;
    after: string | number;
    kind: "health" | "threat" | "cards" | "status";
  }[];
}
export type Command =
  | { type: "PROCEED" }
  | { type: "MULLIGAN"; ids: string[] }
  | { type: "CHOOSE"; id: string }
  | { type: "SELECT"; ids: string[] }
  | { type: "PAY"; ids: string[]; wildAs?: Resource }
  | { type: "PLAY"; id: string; playerId?: string }
  | { type: "BASIC"; action: "attack" | "thwart" | "recover" }
  | {
      type: "FLIP";
      target?: "alter" | "tiny" | "giant" | "angel" | "archangel";
    }
  | { type: "ABILITY"; id: string; action?: string; playerId?: string }
  | { type: "END_TURN"; discard?: string[] }
  | { type: "CANCEL" }
  | { type: "SET_PACING"; pacing: Pacing }
  /** The player opens the app's rules help (Watch Me Play). */
  | { type: "LOOK_UP_RULE" }
  /** Competitive mode: effects from the other game area, or the release of
   * this game area's pause. */
  | {
      type: "PVP_INJECT";
      effects?: Effect[];
      release?: boolean;
      /** An ended game area resolves its leader's attack. */
      revive?: boolean;
    };
