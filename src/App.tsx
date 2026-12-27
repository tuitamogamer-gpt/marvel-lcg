import { Campaigns } from "./CampaignsView";
import { useSyncExternalStore } from "react";
import { listenForCards, localCards, refreshLibrary } from "./local-library";
import {
  AreaSummary,
  CompetitiveSetup,
  MatchBanner,
  MatchHandoff,
  matchTitle,
} from "./Competitive";
import {
  competitiveActiveTeam,
  competitiveAnsweringTeam,
  competitiveDispatch,
  competitiveTeamName,
  newCompetitiveMatch,
  type CompetitiveMatch,
} from "./game/competitive-match";
import {
  CAMPAIGN_LIMIT,
  addCampaignDeckCard,
  campaignStage,
  chooseMojoRewards,
  chooseRorsRewards,
  chooseSmReward,
  createCampaign,
  updateOfficialDecks,
  buyGmwMarketCard,
  launchCampaign,
  mergeCampaignBackup,
  readCampaigns,
  restoreCampaignTable,
  recordCampaignGame,
  writeCampaigns,
  type Campaign,
  type CampaignStage,
  type CampaignLibrary,
  type OfficialCampaign,
  type MojoLaunchChoices,
  type MgcLaunchChoices,
  type AoaLaunchChoices,
  type FneLaunchChoices,
  type AosLaunchChoices,
} from "./campaigns";
import {
  magikRevealedTop,
  magikTopPlayable,
  magikHasPending,
} from "./game/magik";
import { rogueTouched } from "./game/rogue";
import { gambitCharges } from "./game/gambit";
import { shadowcatCanDefend, shadowcatMassForm } from "./game/shadowcat";
import { basicPower, handOptions } from "./turn-guide";
import { TurnGuide } from "./TurnGuide";
import { ironheartProgress, ironheartVersion } from "./game/ironheart";
import { spdrSuit, spdrPilot } from "./game/spdr";
import { spiderHamToonCounters } from "./game/spider-ham";
import {
  doctorStrangeAbilityOptions,
  doctorStrangeTopInvocation,
} from "./game/doctor-strange";
import { daredevilStoredPlayable } from "./game/daredevil";
import { fnePackStoredPlayable } from "./game/fne-player-pack";
import { echoStoredPlayable, ECHO_TUCK_LIMIT } from "./game/echo";
import { SILK_ID, SILK_TUCK_LIMIT } from "./game/silk";
import { ATLAS, ATLAS_LIMIT, GROW_INVULNERABLE } from "./game/growing-strong";
import { ENERGY_TRUNCHEON } from "./game/extreme-risk";
import { TECH_PAC } from "./game/techno";
import { HIGH_TECH_ARMAMENT } from "./game/winter-soldier";
import {
  AVENGERS_COMPOUND,
  IONIC_PHYSIOLOGY,
  TUCK_LIMIT,
} from "./game/wonder-man";
import { ENCASED_IN_ICE, ICE_LIMIT } from "./game/whiteout";
import {
  AVENGERS_COMPOUND as COMPOUND_REPRINT,
  HERCULES_ID,
  herculesGiftCount,
  herculesLaborInPlay,
} from "./game/hercules";
import {
  RESOURCE_RESERVE,
  SPECTRUM_ALLY,
  falconTopFaceup,
} from "./game/falcon";
import {
  msMarvelAbilityOptions,
  msMarvelDiscardPlayable,
} from "./game/ms-marvel";
import { thorAbilityOptions } from "./game/thor";
import { hawkeyeStoredPlayable } from "./game/hawkeye";
import {
  heroDeckAspects,
  heroDeckRule,
  heroSetupCards,
} from "./game/hero-runtime";
import { deckSizeFor } from "./game/decks";
import { resourcesFor } from "./game/payment";
import { inheritorsModifiers } from "./game/inheritors";
import { zolaKeyword } from "./game/zola";
import { redSkullProtected } from "./game/red-skull";
import { escapeStage, escapeWounded } from "./game/escape-museum";
import {
  SPECTRUM_FORM_CODES,
  spectrumEnergyForm,
  spectrumFormFaceup,
} from "./game/spectrum";
import { zeroToleranceIsPermanent } from "./game/zero-tolerance";
import { projectWideawakeBombCount } from "./game/project-wideawake";
import { magnetoDamageCap } from "./game/magneto";
import { isTextBlank } from "./game/card-text";
import { mutagenAttachmentActions } from "./game/mutagen-formula";
import {
  goblinModuleAttachmentActions,
  goblinIdentityLocked,
} from "./game/goblin-modules";
import {
  Component,
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CardPreview } from "./CardPreview";
import { CardReader, PrintedRules, PrintedStats } from "./CardReader";
import { MissionJournal } from "./MissionJournal";
import {
  Collection,
  ContentBrowser,
  DeckProvenance,
  ProductSource,
} from "./ContentBrowser";
import { CATALOG_SUMMARY, productForCard } from "./game/catalog";
import { captainAbilityOptions } from "./game/captain-america";
import { hulkAbilityOptions, hulkTurnEnds } from "./game/hulk";
import "./hand-selection.css";
import { AccountPage } from "./account/AccountPage";
import { useAccount, useMissionSync } from "./account/useAccount";
import type { SavedDeck, MissionRecord } from "./account/types";
import { significantEvent, type Milestone } from "./milestones";
import { useMilestoneAudio } from "./useMilestoneAudio";
import "./milestone-audio.css";
const MilestoneAnimation = lazy(() => import("./MilestoneAnimation"));
/**
 * The ribbon is decoration loaded on demand. When its chunk cannot be fetched
 * (offline, or a tab left open across a deploy) the mission simply continues
 * without it instead of replacing the table with the crash screen.
 */
class MilestoneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
import { HeroEmblem } from "./HeroEmblem";
import { ResumeMission } from "./ResumeMission";
import { SetupDeck } from "./SetupDeck";
import { MissionCover } from "./MissionCover";
import { SavedSetups } from "./SavedSetups";
import { OnlineTable, OnlineWaiting } from "./OnlineTable";
import { CompareCards } from "./CompareCards";
import { useOnlineRoom } from "./useOnlineRoom";
import { roomFinished } from "./online-room";
import { Broadcast } from "@phosphor-icons/react";
import { MissionRecords, ReportTotals } from "./MissionRecords";
import { useAwards } from "./RecordInsights";
import { useTeammates, TeammateControls } from "./Teammates";
import { challenges } from "./record-insights";
import { missionResults } from "./mission-records";
import { Trophy } from "@phosphor-icons/react";
import type { SetupDraft, SetupSeat } from "./saved-setups";
import { CityScene } from "./CityScene";
import { jumpToRegion } from "./jump-to-region";
import { emptyHistory, recordTurn, restoreTurn } from "./turn-history";
import { matchesSearch, searchTerms, searchText } from "./search";
import { HeroRoster } from "./HeroRoster";
import { readStorage, writeStorage } from "./browser-storage";
import {
  missionRecord,
  readHistory,
  replaySetup,
  writeHistory,
  type GuestRecord,
  type MissionSetup,
} from "./mission-history";
import { KeywordGuide, TutorialCoach } from "./Onboarding";
import { readTutorial, saveTutorial, TUTORIAL_SETUP } from "./tutorial";
import { shortReason } from "./game/glossary";
import { DefenseCrest, DefensePlaque } from "./DefenseCrest";
import "./minion-damage.css";
import { createPortal } from "react-dom";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowsClockwise,
  ArrowsOut,
  BookOpen,
  BookmarkSimple,
  Check,
  CheckCircle,
  CaretDown,
  CaretRight as ChevronRight,
  Clock,
  Crosshair,
  Eye,
  HandFist as Fist,
  Heart,
  Lightning,
  ListBullets,
  Lock,
  LockOpen,
  Play,
  Shield,
  ShieldCheck,
  Skull,
  Sparkle,
  Stack,
  Target,
  Trash,
  User,
  Users,
  Warning,
  X,
  MagnifyingGlass,
  Atom,
  Spiral,
  StarFour,
  ShootingStar,
  Brain,
  Star,
  SpeakerHigh,
  SpeakerSlash,
  CaretRight,
  Cards,
  Info,
  Palette,
  FastForward,
  ClockCounterClockwise,
  ArrowCounterClockwise,
  ArrowClockwise,
  Copy,
  DiceFive,
  Lightbulb,
} from "@phosphor-icons/react";
import {
  PLAYMATS,
  TABLE_STYLE_KEY,
  readPlaymat,
  playmatForHero,
} from "./tabletop-assets";
import type { PlaymatPreference } from "./tabletop-assets";
import { aoaMissionView } from "./game/aoa-campaign";
import {
  ASPECTS,
  HEROES,
  MODULES,
  VILLAINS,
  card,
  deckCodes,
  handSize,
  heroCard,
  heroStats,
  imageFor,
  maxHP,
  pieceHP,
  plain,
  resources,
  scenarioModules,
  scenarioModuleCount,
} from "./game/cards";
import {
  SAVE_KEY,
  abilityOptions,
  allyLimit,
  allyCount,
  dispatch,
  enemyStats,
  newGame,
  paymentSources,
  canPay,
  warMachinePackStoredPlayable,
  visionPackStoredPlayable,
  ghostSpiderStoredPlayable,
  playable,
  cardCost,
  summarize,
  schemeLimit,
  villainStepOneThreat,
  nativeHeroAbilityOptions,
  canChangeIdentityForm,
} from "./game/engine";
import { seatView, upgradeSave } from "./game/team";
import { grootGrowthCounters } from "./game/groot";
import { warMachineAmmo } from "./game/war-machine";
import { isEbonyMawSpell } from "./game/ebony-maw";
import { isInfinityStone } from "./game/thanos";
import {
  HELA_JOURNEY,
  ODIN,
  helaMystic,
  helaOdin,
  helaOdinCaptive,
  helaSchemeLocked,
  helaWounded,
} from "./game/hela";
import { lokiDamageProhibited, lokiVictories } from "./game/loki";
import {
  DEFENSIVE_PROTOCOLS,
  FIND_THE_NORN_STONES,
  SECURITY_BREACH,
  mtsCampaignCanChooseDiscard,
  mtsCampaignThwartLocked,
} from "./game/mts-campaign";
import {
  OFF_THE_RAILS,
  PUBLIC_OUTCRY,
  PUBLIC_OUTCRY_EXPERT,
} from "./game/sm-campaign";
import {
  kangAreaOf,
  kangAreaView,
  kangDamageProhibited,
  kangVillainAbsent,
} from "./game/kang";
import { hoodSetAsideSets } from "./game/hood";
import { CITY_STREETS as SANDMAN_CITY_STREETS } from "./game/sandman";
import { order as sixOrder, sixVillains } from "./game/sinister-six";
import {
  BELL_TOWER as VENOM_BELL_TOWER,
  RINGING_TOWER as VENOM_RINGING_TOWER,
  identityBoosts as venomIdentityBoosts,
} from "./game/venom-villain";
import {
  CREW_KEYS,
  CREW_VILLAINS,
  crewDeckCounts,
  crewSchemeKey,
  crewScheme,
  crewVillain,
} from "./game/wrecking-crew";
import {
  AVENGERS_TOWER,
  DAMAGED_TOWER,
  FOCUSED_DEFENSE,
  towerDefenseSchemeLimit,
  towerDefenseTowerLimit,
  towerScheme,
  towerVillain,
  type TowerKey,
} from "./game/tower-defense";
import {
  GLIDER_KEYS,
  MANHATTAN_FLIPPED,
  vgScheme,
  vgSchemeLimit,
} from "./game/venom-goblin";
import {
  MOJO_GENRE_OBLIGATION_CAPTIONS,
  MOJO_GENRE_SCHEME_CAPTIONS,
  MOJO_GENRE_SHOW_CAPTIONS,
  mojoGenreKeyword,
  mojoGenreLooksUpRule,
} from "./game/mojo-genres";
import {
  THE_CHALLENGERS,
  THE_CHALLENGERS_CHEERING,
  THE_CHAMPION,
  THE_CHAMPION_CHEERING,
  magogCheering,
  magogCrowd,
  magogFinishAt,
  magogFlipAt,
  magogRatings,
  magogScenario,
} from "./game/magog";
import {
  THE_SEARCH_FOR_SPIRAL,
  spiralCornered,
  spiralEscaped,
  spiralTeleportLimit,
} from "./game/spiral";
import {
  MAJOR_DOMO,
  PAPARAZZI,
  STINGER_TAIL,
  UNDERCOVER_MOJO,
  WHEEL_SPINNING,
  WHEEL_STOPPED,
  characterThreat,
  mojoDiscards,
} from "./game/mojo";
import {
  BOLSTERED_BY_WRATH,
  INHIBITOR_COLLAR,
  KNOCK_KNOCK,
  MUTANT_MASSACRE,
  PUSHED_TO_THE_LIMIT,
  ROUTED_A,
  ROUTED_B,
  ROUTED_TO_WIN,
  TITANIUM_EXOSKELETON,
  morlockRouted,
} from "./game/morlock-siege";
import {
  CAPTOR_CONFIDENT,
  HIDDEN_IN_THE_CLUTTER,
  SLAB,
  onTheRun,
  otrCaptor,
} from "./game/on-the-run";
import {
  EXPOSED,
  HEAD_OF_STEAM,
  HELMET,
  jugHelmet,
  juggernaut,
  momentum,
} from "./game/juggernaut";
import {
  LEFT_TO_YOUR_FATE,
  LIVING_BOMB,
  MIND_TRAP,
  PSYCHIC_INERTIA,
  SAMURAI,
  UNCONTROLLABLE_POWER,
  commonType,
  stryfe,
} from "./game/stryfe";
import {
  GENE_POOL,
  HUNTING_GENE_TRAITORS,
  INFINITE_SOLDIER,
  genePoolLevel,
  genePoolThreat,
  soldierGains,
  unus,
  unusCaption,
} from "./game/unus";
import {
  HORSEMEN_OF_APOCALYPSE,
  horsemanStanding,
  horsemanVillain,
  horsemenVillains,
} from "./game/four-horsemen";
import {
  ABYSS,
  AGE_OF_APOCALYPSE,
  CITADEL_NEXT,
  apocalypse,
  apocalypseCaption,
  apocalypseCitadel,
  apocalypseRoman,
  apocalypseStage,
  apocalypseThwartLocked,
  noLongerWorthy,
} from "./game/apocalypse";
import {
  DARK_BEAST_SETTING_CAPTIONS,
  darkBeast,
  darkBeastCaption,
  darkBeastSettingLabel,
} from "./game/dark-beast";
import {
  ANCIENT_RITUAL,
  ANCIENT_RITUAL_CAPTION,
  POWER_LIMIT,
  PYRAMID,
  RISE,
  enSabahNur,
  esnCaption,
  esnFormLabel,
  esnPower,
} from "./game/en-sabah-nur";
import { pursued, pursuedCaption } from "./game/standard-iii";
import {
  ABDUCT_SUPERHUMANS,
  BLACK_WIDOW_CAPTION,
  STUN_NET,
  WIDOWS_WEB,
  blackWidowVillain,
  widowsWebNote,
} from "./game/black-widow-villain";
import {
  ALERT_HIGH,
  ALERT_LOW,
  BATROC_CAPTION,
  alertCaption,
  batroc,
  batrocMainNote,
  batrocStage,
} from "./game/batroc";
import {
  ADAPTOID_UPGRADE_CAPTIONS,
  CELLS,
  HOSTAGE_SITUATION,
  MODOK_CAPTION,
  cellCaption,
  hostageCaption,
  modok,
  modokMainNote,
  modokObjective,
} from "./game/modok";
import {
  BACKUP,
  BYSTANDERS,
  JOLT,
  backupCaption,
  bystanderCaption,
  citizenCaption,
  parleyCaption,
  thunderbolts,
  thunderboltsMainNote,
  thunderboltsObjective,
} from "./game/thunderbolts";
import {
  BOARD,
  BOARD_BACKS,
  SWORD as ZEMO_SWORD,
  boardCaption,
  zemoCaption,
  zemoMainNote,
  zemoObjective,
} from "./game/baron-zemo";
import {
  CROWN as ENCHANTRESS_CROWN,
  TEMPTATIONS,
  TRANCES,
  TRIANGLE as LOVE_TRIANGLE,
  enchantmentCaption,
  enchantressCaption,
  enchantressMainNote,
  enchantressObjective,
  GAZES as HYPNOTIC_GAZES,
} from "./game/enchantress-villain";
import {
  CHAINS as WRAPPED_IN_CHAINS,
  LOKI as GOD_OF_LIES_LOKI,
  SYNERGY as GOD_OF_LIES_SYNERGY,
  WORLDS as WORLDS_COLLIDE,
  godOfLiesCaption,
  godOfLiesMainNote,
  godOfLiesObjective,
  godOfLiesPanel,
  synergyUse,
} from "./game/god-of-lies";
import {
  NEC_ACTION_ENVIRONMENTS,
  NEC_COUNTER_NAME,
  NEC_ENVIRONMENTS,
  PRACTICED_MANEUVERS,
} from "./game/next-evol-campaign";
import {
  BLACK_CAT,
  FNE_ACTION_CODES,
  FNE_ENVIRONMENT_ACTION_CODES,
  UNDERLINGS,
  UNDERLING_IDS,
  fneAttachmentCaption,
  fneCounterLabel,
  fneEnvironmentCaption,
  fneInPlayCaption,
  fneMainActionPiece,
  fneMainNote,
  fneMinionCaption,
  fneMission,
  fneObjective,
  fneRacketNote,
  fneSideSchemeCaption,
} from "./game/fear-no-evil";
import { jessicaJonesCaption } from "./game/jessica-jones";
import {
  HORN_OF_PROTEUS,
  NEPTUNES_TRIDENT,
  TASKMASTERS_SHIELD,
  TASKMASTERS_SWORD,
  cwAttachmentCaption,
  cwMainNote,
  cwPreviewCode,
  cwScenario,
  cwSchemeChoices,
} from "./game/civil-war";
import {
  AERIAL_BOMBARDMENT,
  IMPERVIOUS,
  OUT_OF_REACH,
  SINISTER_ENDS,
  STAGE_TWO,
  misterSinister,
  superpowers,
  villainHas,
} from "./game/mister-sinister";
import { effectTitle, pacingOf } from "./game/review";
import { paymentGroup, paymentSubject } from "./game/payment";
import {
  editPayment,
  planPayment,
  previewPayment,
  type PaymentDraft,
} from "./payment-plan";
import "./payment-plan.css";
import { dailySeedText, parseSeed } from "./game/seed";
import { advisePrompt } from "./game/advisor";
import type { Advice } from "./game/advisor";
import { planAction } from "./game/lookahead";
import { attachmentsFor, attackContext } from "./game/presentation";
import type {
  ActionReview,
  Aspect,
  Command,
  GameState,
  Pacing,
  VillainStep,
  Piece,
  Resource,
} from "./game/types";

type Screen =
  | "lobby"
  | "game"
  | "collection"
  | "account"
  | "campaigns"
  | "match"
  | "online";
/** The device's competitive match (Civil War), saved apart from the
 * cooperative mission. */
const MATCH_KEY = "champions.competitive.v1";
function readMatch(): CompetitiveMatch | null {
  try {
    const m = JSON.parse(localStorage.getItem(MATCH_KEY) || "null");
    return m?.version === 1 && Array.isArray(m.areas) && m.areas.length === 2
      ? m
      : null;
  } catch {
    return null;
  }
}
type Inspect = {
  code: string;
  piece?: Piece;
  hand?: boolean;
  playerId?: string;
  visibleIds?: string[];
};
const resIcon = {
  energy: Lightning,
  mental: Atom,
  physical: Fist,
  wild: StarFour,
};
const aspectStyle = (color: string) => ({ "--accent": color }) as CSSProperties;
const PACING_KEY = "champions.pacing";
const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;
const PACINGS: { id: Pacing; name: string; text: string }[] = [
  {
    id: "guided",
    name: "Guided",
    text: "Pause after every resolved step. Best while learning the game.",
  },
  {
    id: "brisk",
    name: "Brisk",
    text: "Pause for decisions, damage to your side, revealed encounters, placed threat and villain stage changes.",
  },
  {
    id: "expert",
    name: "Expert",
    text: "Pause only for decisions and damage to your side. Everything else flows into the recent-steps timeline.",
  },
];
/** One line for a resolved step: the most consequential change, else its first message. */
function timelineSummary(entry: ActionReview) {
  const change =
    entry.changes.find((c) => c.kind === "health" || c.kind === "threat") ||
    entry.changes[0];
  return change
    ? `${change.label}: ${change.before} → ${change.after}`
    : entry.messages[0] || entry.actor;
}
function missionSummary(g: GameState) {
  const heroes = g.players
    .map(
      (p) =>
        `${HEROES.find((h) => h.id === p.heroId)!.name} (${ASPECTS.find((a) => a.id === p.aspect)!.name})`,
    )
    .join(", ");
  const villain = VILLAINS.find((v) => v.id === g.villainId)!.name;
  const st = g.stats;
  return [
    `Marvel Champions · ${heroes} vs ${villain} · ${g.difficulty}${g.heroic ? ` · Heroic ${g.heroic}` : ""}`,
    `${g.phase === "won" ? "Victory" : "Defeat"} in ${g.round} round${g.round === 1 ? "" : "s"}`,
    st
      ? `Damage dealt ${st.damageDealt} · taken ${st.damageTaken} · threat removed ${st.threatRemoved} · placed ${st.threatPlaced} · cards played ${st.cardsPlayed} · enemies defeated ${st.enemiesDefeated}`
      : "",
    `Seed ${g.startSeed || "?"} · https://marvel-lcg.vercel.app`,
  ]
    .filter(Boolean)
    .join("\n");
}
function readPacing(): Pacing {
  try {
    const value = localStorage.getItem(PACING_KEY);
    return PACINGS.some((p) => p.id === value) ? (value as Pacing) : "guided";
  } catch {
    return "guided";
  }
}
function TempoMenu({
  value,
  onChange,
}: {
  value: Pacing;
  onChange: (pacing: Pacing) => void;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const current = PACINGS.find((p) => p.id === value) || PACINGS[0];
  return (
    <details className="tempo-menu" ref={details}>
      <summary
        aria-label={`Tempo: ${current.name}. Change how often the game pauses`}
      >
        <FastForward size={14} weight="fill" />
        TEMPO · {current.name.toUpperCase()}
        <CaretDown size={12} />
      </summary>
      <div className="tempo-options" role="radiogroup" aria-label="Tempo">
        {PACINGS.map((p) => (
          <button
            key={p.id}
            role="radio"
            aria-checked={p.id === value}
            className={p.id === value ? "selected" : ""}
            onClick={() => {
              onChange(p.id);
              if (details.current) details.current.open = false;
            }}
          >
            <b>{p.name}</b>
            <small>{p.text}</small>
          </button>
        ))}
        <p>
          Decisions always pause. Skipped steps stay in the log and timeline.
        </p>
      </div>
    </details>
  );
}
const VILLAIN_STEPS: { id: VillainStep; name: string; icon: typeof Target }[] =
  [
    { id: "threat", name: "Threat", icon: Target },
    { id: "activation", name: "Villain acts", icon: Skull },
    { id: "encounters", name: "Encounters", icon: Cards },
    { id: "newRound", name: "New round", icon: ArrowsClockwise },
  ];
/** The spine of the villain phase: the same four stops in every round. */
function VillainSteps({
  current,
  compact = false,
}: {
  current?: VillainStep;
  compact?: boolean;
}) {
  const at = VILLAIN_STEPS.findIndex((step) => step.id === current);
  return (
    <ol
      className={`villain-steps ${compact ? "compact" : ""} ${current ? "" : "upcoming"}`}
      aria-label="Villain phase progress"
    >
      {VILLAIN_STEPS.map((step, i) => {
        const Icon = step.icon;
        const state = i < at ? "done" : i === at ? "current" : "next";
        return (
          <li
            key={step.id}
            className={state}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="villain-step-mark">
              {state === "done" ? (
                <Check size={11} weight="bold" />
              ) : (
                <Icon
                  size={12}
                  weight={state === "current" ? "fill" : "bold"}
                />
              )}
            </span>
            <span className="villain-step-name">{step.name}</span>
          </li>
        );
      })}
    </ol>
  );
}
function ResourceIcons({ items }: { items: Resource[] }) {
  return (
    <span
      className="resources"
      role="img"
      aria-label={
        items.length ? items.join(", ") + " resources" : "No resources"
      }
    >
      {items.map((r, i) => {
        const Icon = resIcon[r];
        return (
          <span key={i} className={`resource ${r}`} title={r}>
            <Icon size={13} weight="fill" />
          </span>
        );
      })}
    </span>
  );
}
function CardImage({
  code,
  className = "",
  onClick,
  lazy = false,
}: {
  code: string;
  className?: string;
  onClick?: () => void;
  lazy?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loadedCode, setLoadedCode] = useState<string | null>(null);
  useEffect(() => setFailed(false), [code]);
  const landscape = [
    "main_scheme",
    "side_scheme",
    "player_side_scheme",
  ].includes(card(code)?.type_code);
  return (
    <div
      className={`card-image ${className}`}
      data-card-preview={code}
      onClick={onClick}
    >
      {!failed ? (
        <>
          <img
            draggable={false}
            loading={lazy ? "lazy" : undefined}
            decoding="async"
            width={landscape ? 419 : 300}
            height={landscape ? 300 : 419}
            src={imageFor(code)}
            alt={card(code)?.name || "Card"}
            onLoad={() => setLoadedCode(code)}
            onError={() => setFailed(true)}
          />
          {loadedCode !== code && (
            <span className="card-loading" aria-hidden="true">
              <Shield size={24} weight="duotone" />
              <span>{card(code)?.name || "Card"}</span>
              <small>Loading artwork…</small>
            </span>
          )}
        </>
      ) : (
        <div className="card-fallback">
          <Shield size={32} />
          <strong>{card(code)?.name}</strong>
          <p>{plain(card(code)?.text)}</p>
        </div>
      )}
    </div>
  );
}
function spectrumEnergyFormInfo(s: GameState, p: Piece) {
  if (!(Object.values(SPECTRUM_FORM_CODES) as string[]).includes(p.code))
    return null;
  const owner =
    s.players.find((seat) => seat.id === p.ownerId) ||
    s.players.find(
      (seat) =>
        seat.heroId === "spectrum" &&
        seatView(s, seat).player.inPlay.some((piece) => piece.id === p.id),
    );
  if (!owner) return { faceup: false, current: "None" };
  const view = seatView(s, owner),
    form = spectrumEnergyForm(view);
  return {
    faceup: spectrumFormFaceup(view, p),
    current: form ? card(SPECTRUM_FORM_CODES[form]).name : "None",
  };
}
/** The physical owner's saved form determines the face in every table view. */
export function PlayerCardImage({
  game,
  piece,
}: {
  game: GameState;
  piece: Piece;
}) {
  return spectrumEnergyFormInfo(game, piece)?.faceup === false ? (
    <CardBack kind="hero" />
  ) : (
    <CardImage code={piece.code} />
  );
}
function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="brand"
      onClick={onClick}
      aria-label="Marvel Champions home"
    >
      <span className="marvel-logo">MARVEL</span>
      <span className="brand-title">
        CHAMPIONS<small>THE CARD GAME</small>
      </span>
    </button>
  );
}
function Modal({
  title,
  children,
  onClose,
  wide = false,
  className = "",
  eyebrow = "MARVEL CHAMPIONS",
  headingArt,
  initialFocus = "first",
  hidden = false,
}: {
  title: string;
  children: ReactNode;
  onClose?: () => void;
  wide?: boolean;
  className?: string;
  eyebrow?: string;
  headingArt?: ReactNode;
  /**
   * "dialog" focuses the dialog itself, so a held or repeated Enter from the
   * previous step cannot activate the first choice unseen.
   */
  initialFocus?: "first" | "dialog";
  /** Kept mounted (and its state kept) under a dialog opened from it. */
  hidden?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const target =
      initialFocus === "dialog"
        ? ref.current
        : ref.current?.querySelector<HTMLElement>(
            "button:not(:disabled), input:not(:disabled), select:not(:disabled), summary, a[href]",
          );
    target?.focus();
    const key = (e: KeyboardEvent) => {
      const dialogs = Array.from(
        document.querySelectorAll('[role="dialog"]'),
      ).filter((node) => node.getClientRects().length);
      if (dialogs.at(-1) !== ref.current) return;
      if (e.key === "Escape") closeRef.current?.();
      if (e.key === "Tab") {
        const nodes = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),input:not(:disabled):not([type="hidden"]),select:not(:disabled),textarea:not(:disabled),summary,a[href],[tabindex="0"]',
          ) || [],
        ).filter(
          (node) =>
            node.getClientRects().length &&
            getComputedStyle(node).visibility !== "hidden",
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (document.activeElement === ref.current) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      if (prev?.isConnected) prev.focus();
    };
  }, []);
  return createPortal(
    <div
      className="modal-backdrop"
      hidden={hidden}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className={`modal ${wide ? "wide" : ""} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={initialFocus === "dialog" ? -1 : undefined}
        ref={ref}
      >
        <div className="modal-heading">
          {headingArt}
          <div>
            <span className="modal-eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
          </div>
          {onClose && (
            <button
              className="icon-button"
              aria-label="Close dialog"
              onClick={onClose}
            >
              <X size={21} />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
function Difficulty({ level, max = 3 }: { level: number; max?: number }) {
  return (
    <span className="difficulty" data-max={max}>
      {Array.from({ length: max }, (_, i) => (
        <i key={i} className={i < level ? "on" : ""} />
      ))}
    </span>
  );
}
/** Scenarios grouped by the product that contains them, in release order.
 * Display only: the VILLAINS order itself stays untouched. */
const SCENARIO_GROUPS = (() => {
  const groups: {
    code: string;
    name: string;
    released: string;
    scenarios: (typeof VILLAINS)[number][];
  }[] = [];
  for (const scenario of VILLAINS) {
    const product = productForCard(scenario.codes[0]);
    const code = product?.code || "core";
    let group = groups.find((entry) => entry.code === code);
    if (!group) {
      group = {
        code,
        name: product?.name || "Core Set",
        released: product?.date_release || "",
        scenarios: [],
      };
      groups.push(group);
    }
    group.scenarios.push(scenario);
  }
  return groups.sort((a, b) => a.released.localeCompare(b.released));
})();
const SCENARIO_LEVELS = [
  "",
  "A good first fight",
  "A tactical challenge",
  "An all-out war",
  "A brutal showdown",
];
const SCENARIO_FAVORITES = "champions.scenario-favorites.v1";

function readFavoriteScenarios() {
  try {
    const saved: unknown = JSON.parse(readStorage(SCENARIO_FAVORITES) ?? "[]");
    if (Array.isArray(saved))
      return new Set(
        VILLAINS.filter((v) => saved.includes(v.id)).map((v) => v.id),
      );
  } catch {
    // A damaged preference must not block mission setup.
  }
  return new Set<string>();
}

/** The lobby's scenario list: one row per scenario under its product. */
function ScenarioPicker({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (scenario: (typeof VILLAINS)[number]) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState(0);
  const [favorites, setFavorites] = useState(readFavoriteScenarios);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const selectedName = VILLAINS.find((v) => v.id === selected)!.name;
  const toggleFavorite = () => {
    const next = new Set(favorites);
    if (next.has(selected)) next.delete(selected);
    else next.add(selected);
    setFavorites(next);
    setSaveFailed(!writeStorage(SCENARIO_FAVORITES, JSON.stringify([...next])));
  };
  const terms = searchTerms(query);
  const groups = SCENARIO_GROUPS.map((group) => ({
    ...group,
    scenarios: group.scenarios.filter(
      (v) =>
        (!level || v.difficulty === level) &&
        (!onlyFavorites || favorites.has(v.id)) &&
        matchesSearch(
          searchText([v.name, v.title, v.location, group.name].join(" ")),
          terms,
        ),
    ),
  })).filter((group) => group.scenarios.length > 0);
  const count = groups.reduce((sum, group) => sum + group.scenarios.length, 0);
  const tabStop = groups.some((group) =>
    group.scenarios.some((v) => v.id === selected),
  )
    ? selected
    : groups[0]?.scenarios[0]?.id;
  const clear = () => {
    setQuery("");
    setLevel(0);
    setOnlyFavorites(false);
    input.current?.focus();
  };
  // A scenario chosen elsewhere (a saved setup, a campaign) may sit outside
  // the visible rows. Only the list scrolls to it, never the page.
  useEffect(() => {
    const box = list.current;
    const active = box?.querySelector<HTMLElement>("button.active");
    if (!box) return;
    if (!active) {
      box.scrollTop = 0;
      return;
    }
    const frame = box.getBoundingClientRect();
    const row = active.getBoundingClientRect();
    const label = 34;
    if (row.top < frame.top + label)
      box.scrollTop -= frame.top + label - row.top;
    else if (row.bottom > frame.bottom - 14)
      box.scrollTop += row.bottom - frame.bottom + 14;
  }, [selected, query, level, onlyFavorites, favorites]);
  return (
    <>
      <div className="scenario-tools">
        <div className="scenario-find">
          <MagnifyingGlass size={19} aria-hidden />
          <input
            ref={input}
            aria-label="Search scenarios"
            type="search"
            placeholder="Find a villain, set or location…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.nativeEvent.isComposing ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey
              )
                return;
              if (event.key === "ArrowDown" && count) {
                event.preventDefault();
                list.current
                  ?.querySelector<HTMLButtonElement>("button")
                  ?.focus();
              }
              if (event.key === "Enter" && count === 1)
                onSelect(groups[0].scenarios[0]);
              if (event.key === "Escape") {
                event.preventDefault();
                clear();
              }
            }}
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              aria-label="Clear scenario search"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <div className="scenario-filters">
          <select
            aria-label="Scenario challenge"
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
          >
            <option value={0}>All levels</option>
            {["Introductory", "Tactical", "Hard", "Brutal"].map((name, i) => (
              <option key={name} value={i + 1}>
                {i + 1} · {name}
              </option>
            ))}
          </select>
          <button
            className="scenario-favorites"
            aria-pressed={onlyFavorites}
            aria-label="Favorite scenarios"
            onClick={() => setOnlyFavorites(!onlyFavorites)}
          >
            <Star size={16} weight={favorites.size ? "fill" : "bold"} />{" "}
            Favorites
          </button>
          <span role="status">
            {count} / {VILLAINS.length} scenarios
          </span>
        </div>
      </div>
      <div
        className="villain-tabs"
        role="group"
        aria-label="Scenario"
        ref={list}
        onKeyDown={(event) => {
          if (event.ctrlKey || event.metaKey || event.altKey || !count) return;
          if (event.key === "Escape") {
            input.current?.focus();
            return;
          }
          const items = Array.from(
            event.currentTarget.querySelectorAll("button"),
          );
          const index = items.indexOf(event.target as HTMLButtonElement);
          if (index < 0) return;
          const next = {
            ArrowDown: index + 1,
            ArrowUp: index - 1,
            ArrowRight: index + 1,
            ArrowLeft: index - 1,
            Home: 0,
            End: items.length - 1,
          }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          items[next]?.focus();
        }}
      >
        {!count && (
          <div className="scenario-empty">
            <p>
              {onlyFavorites && favorites.size === 0
                ? "Use the star below to save a scenario."
                : "No matching scenarios."}
            </p>
            <button onClick={clear}>Show all scenarios</button>
          </div>
        )}
        {groups.map((group) => (
          <div className="villain-group" key={group.code}>
            <span className="villain-group-label">
              {group.name}
              <small>{group.scenarios.length}</small>
            </span>
            <div className="villain-group-list">
              {group.scenarios.map((v) => (
                <button
                  key={v.id}
                  tabIndex={v.id === tabStop ? 0 : -1}
                  className={v.id === selected ? "active" : ""}
                  aria-pressed={v.id === selected}
                  title={`${v.title} · ${SCENARIO_LEVELS[v.difficulty] || ""}`}
                  onClick={() => onSelect(v)}
                >
                  <span className="villain-thumb">
                    <img
                      src={imageFor(v.codes[0])}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="villain-tab-name">
                    {v.name}
                    {favorites.has(v.id) && (
                      <Star size={14} weight="fill" aria-hidden="true" />
                    )}
                  </span>
                  <Difficulty level={v.difficulty} max={4} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="scenario-selection">
        <button
          aria-label="Favorite selected scenario"
          aria-pressed={favorites.has(selected)}
          onClick={toggleFavorite}
          title={
            favorites.has(selected)
              ? "Remove from favorites"
              : "Add to favorites"
          }
        >
          <Star size={20} weight={favorites.has(selected) ? "fill" : "bold"} />
        </button>
        <button
          aria-label="Find selected scenario"
          onClick={() => {
            if (tabStop !== selected) clear();
            requestAnimationFrame(() =>
              list.current
                ?.querySelector<HTMLButtonElement>("button.active")
                ?.focus(),
            );
          }}
        >
          <span>
            Selected <b>{selectedName}</b>
          </span>{" "}
          <Crosshair size={17} />
        </button>
      </div>
      {saveFailed && (
        <span role="status">
          Favorites are only available while this picker is open.
        </span>
      )}
    </>
  );
}
function Status({
  piece,
}: {
  piece: {
    tough?: boolean;
    stunned?: boolean;
    confused?: boolean;
    toughCards?: number;
    stunCards?: number;
    confuseCards?: number;
  };
}) {
  const statuses = [
    {
      key: "tough",
      name: "Tough",
      Icon: ShieldCheck,
      hint: "Prevent next damage",
      rule: "Prevents the next instance of damage, then discard this status.",
    },
    {
      key: "stunned",
      name: "Stunned",
      Icon: ShootingStar,
      hint: "Skip next attack",
      rule: "Your next attack removes this status instead of attacking. Pay its costs as usual.",
    },
    {
      key: "confused",
      name: "Confused",
      Icon: Spiral,
      hint: "Skip next THW / SCH",
      rule: "Your next thwart or scheme removes this status instead. Pay its costs as usual.",
    },
  ] as const;
  return (
    <span className="statuses">
      {statuses
        .filter(
          ({ key }) =>
            piece[key] ||
            (key === "stunned"
              ? piece.stunCards
              : key === "confused"
                ? piece.confuseCards
                : piece.toughCards),
        )
        .map(({ key, name, Icon, hint, rule }) => (
          <span
            className={`status-card ${key}`}
            key={key}
            title={rule}
            aria-label={`${name}: ${rule}`}
          >
            <span className="status-emblem">
              <Icon size={23} weight="bold" />
            </span>
            <span className="status-copy">
              <b>
                {name}
                {(
                  key === "stunned"
                    ? piece.stunCards
                    : key === "confused"
                      ? piece.confuseCards
                      : piece.toughCards
                )
                  ? ` ×${key === "stunned" ? piece.stunCards : key === "confused" ? piece.confuseCards : piece.toughCards}`
                  : ""}
              </b>
              <small>{piece[key] ? hint : "Steady · one more required"}</small>
            </span>
          </span>
        ))}
    </span>
  );
}
function readSave(
  library: CampaignLibrary = readCampaigns(),
): GameState | null {
  try {
    const a = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (
      a?.version === 1 &&
      HEROES.some((h) => h.id === a.heroId) &&
      a.player?.hand &&
      a.attachments
    )
      return restoreCampaignTable(upgradeSave(a), library);
    return null;
  } catch {
    return null;
  }
}
const fanCards: Record<string, [string, string]> = {
  spider_man: ["01005", "01009"],
  captain_marvel: ["01013", "01018"],
  iron_man: ["01036", "01032"],
  black_panther: ["01043a", "01047"],
  she_hulk: ["01021", "01028"],
  captain_america: ["03004", "03006"],
  hulk: ["10003", "10005"],
};
export default function App() {
  const account = useAccount();
  useSyncExternalStore(listenForCards, localCards);
  useEffect(() => {
    void refreshLibrary().catch(() => {});
  }, []);
  const audio = useMilestoneAudio();
  const soundSettings = useRef<HTMLDetailsElement>(null);
  const [combat, setCombat] = useState<{
    id: number;
    event: Milestone;
  } | null>(null);
  const combatId = useRef(0);
  const finishCombat = useCallback(() => setCombat(null), []);
  const [screen, setScreen] = useState<Screen>("lobby");
  const online = useOnlineRoom(screen === "online", () => setScreen("online"));
  const onlinePlaying =
    screen === "online" &&
    online.room &&
    online.room.occupied.every(Boolean) &&
    !roomFinished(online.room.game);
  const [game, setGame] = useState<GameState | null>(readSave);
  // Civil War's competitive mode: two game areas on one device.
  const [match, setMatch] = useState<CompetitiveMatch | null>(readMatch);
  const [matchSetup, setMatchSetup] = useState(false);
  const [matchHandoff, setMatchHandoff] = useState<0 | 1 | null>(null);
  const [matchViewOther, setMatchViewOther] = useState(false);
  const [matchEndTurn, setMatchEndTurn] = useState(false);
  useEffect(() => {
    try {
      if (match) localStorage.setItem(MATCH_KEY, JSON.stringify(match));
      else localStorage.removeItem(MATCH_KEY);
    } catch {
      // A full device storage keeps the match in memory only.
    }
  }, [match]);
  function sendMatch(command: Command) {
    if (!match) return;
    const next = competitiveDispatch(match, command);
    if (next.error) {
      setToast(next.error);
      return;
    }
    const before = competitiveAnsweringTeam(match);
    const after = competitiveAnsweringTeam(next);
    setMatch(next);
    setMatchViewOther(false);
    // Hotseat: the board stays hidden until the other team takes the device.
    if (after !== before && !next.result) setMatchHandoff(after);
  }
  const [gameOwner, setGameOwner] = useState<string | null>(null);
  const missionSync = useMissionSync(account, game, gameOwner);
  const [campaignLibrary, setCampaignLibrary] = useState(readCampaigns);
  const campaignsRef = useRef(campaignLibrary.campaigns);
  const [campaignSaveError, setCampaignSaveError] = useState(false);
  function saveCampaignLibrary(next: Campaign[]) {
    campaignsRef.current = next;
    setCampaignLibrary({ campaigns: next, warning: "" });
    const saved = writeCampaigns(next);
    setCampaignSaveError(!saved);
    return saved;
  }
  useEffect(() => {
    if (!game?.campaign || gameOwner || campaignLibrary.warning) return;
    const current = campaignsRef.current.find(
      (c) => c.id === game.campaign!.id,
    );
    if (!current) return;
    try {
      const updated = recordCampaignGame(current, game);
      if (updated !== current)
        saveCampaignLibrary(
          campaignsRef.current.map((c) => (c.id === updated.id ? updated : c)),
        );
    } catch {
      setCampaignSaveError(true);
    }
  }, [game, gameOwner]);
  useEffect(() => {
    if (!campaignSaveError) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [campaignSaveError]);
  const [team, setTeam] = useState<SetupSeat[]>([
    { heroId: HEROES[0].id, aspect: "justice" },
  ]);
  const [setupLibrary, setSetupLibrary] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [setupSeat, setSetupSeat] = useState(0);
  const hero = HEROES.find((h) => h.id === team[setupSeat].heroId)!;
  const aspect = team[setupSeat].aspect;
  const allFourAspects =
    heroDeckRule(hero.id)?.aspects === "four-equal-singleton";
  const setupDeckCards =
    team[setupSeat].deckCards || deckCodes(hero.id, aspect);
  const setupDeckSize = deckSizeFor(setupDeckCards);
  const setupCardCount = Object.values(heroSetupCards(hero.id)).reduce(
    (total, count) => total + count,
    0,
  );
  const chosenAspects =
    team[setupSeat].deckAspects ||
    heroDeckAspects(
      hero.id,
      team[setupSeat].deckCards || deckCodes(hero.id, aspect),
      aspect,
    );
  const setHero = (h: (typeof HEROES)[number]) =>
    setTeam((a) =>
      a.map((p, i) =>
        i === setupSeat ? { heroId: h.id, aspect: h.aspect } : p,
      ),
    );
  const setAspect = (aspect: Aspect, second?: Aspect) =>
    setTeam((a) =>
      a.map((p, i) => {
        if (i !== setupSeat) return p;
        if (p.heroId === "spider_woman") {
          const previous =
            p.deckAspects ||
            (heroDeckAspects(
              p.heroId,
              p.deckCards || deckCodes(p.heroId, p.aspect),
              p.aspect,
            ) as Aspect[]);
          const other =
            second ||
            previous.find((value) => value !== aspect) ||
            (aspect === "aggression" ? "justice" : "aggression");
          const source =
            [aspect, other].includes("aggression") &&
            [aspect, other].includes("justice");
          return {
            heroId: p.heroId,
            aspect,
            deckCards: deckCodes(p.heroId, aspect, [aspect, other]),
            deckAspects: [aspect, other],
            deckName: source
              ? "Spider-Woman Starter Deck"
              : "Two-aspect starter deck",
            ...(source ? { deckOrigin: "source" as const } : {}),
          };
        }
        return (["hawkeye", "ant"].includes(p.heroId) &&
          aspect === "leadership") ||
          (p.heroId === "wsp" && aspect === "aggression") ||
          (p.heroId === "qsv" && aspect === "protection") ||
          (p.heroId === "scw" && aspect === "justice")
          ? {
              heroId: p.heroId,
              aspect,
              deckCards: deckCodes(p.heroId, aspect),
              deckName: `${HEROES.find((h) => h.id === p.heroId)!.name} Starter Deck`,
              deckOrigin: "source" as const,
            }
          : { heroId: p.heroId, aspect };
      }),
    );
  function setTeamSize(size: number) {
    bots.setSetupSeats(bots.setupSeats.filter((i) => i < size));
    setCaptureAllocation(["", "", ""]);
    setTeam((prev) => {
      const next = prev.slice(0, size);
      while (next.length < size) {
        const h = HEROES.find((h) => !next.some((p) => p.heroId === h.id))!;
        next.push({ heroId: h.id, aspect: h.aspect });
      }
      return next;
    });
    setSetupSeat((i) => Math.min(i, size - 1));
    // Mojo sets aside one more modular set for each hero.
    if (villain.moduleCountPerHero)
      selectScenarioModules(villain, selectedModules, size);
  }
  const [villain, setVillain] = useState(VILLAINS[0]);
  const [difficulty, setDifficulty] = useState<"standard" | "expert">(
    "standard",
  );
  const [module, setModule] = useState("bomb_scare");
  const [additionalModules, setAdditionalModules] = useState<string[]>([]);
  // The Wrecking Crew uses no modular encounter sets; Mojo uses one more
  // for each hero.
  const moduleCount = scenarioModuleCount(villain, team.length);
  const selectedModules = moduleCount ? [module, ...additionalModules] : [];
  const [senatorDamage, setSenatorDamage] = useState("");
  const [captureAllocation, setCaptureAllocation] = useState(["", "", ""]);
  function selectScenarioModules(
    scenario: (typeof VILLAINS)[number],
    preferred: string[] = scenario.defaultModules || [scenario.module],
    players = team.length,
  ) {
    const legal = scenarioModules(scenario.id).map((entry) => entry.id);
    const chosen = [
      ...new Set([
        ...preferred,
        ...(scenario.defaultModules || [scenario.module]),
        ...legal,
      ]),
    ]
      .filter((id) => legal.includes(id))
      .slice(0, scenarioModuleCount(scenario, players));
    setModule(chosen[0] ?? "");
    setAdditionalModules(chosen.slice(1));
  }
  function selectModule(id: string, index = 0) {
    if (!scenarioModules(villain.id).some((m) => m.id === id)) return;
    const next = [...selectedModules];
    const other = next.indexOf(id);
    if (other >= 0 && other !== index) next[other] = next[index];
    next[index] = id;
    setModule(next[0]);
    setAdditionalModules(next.slice(1, moduleCount));
  }
  const [inspect, setInspect] = useState<Inspect | null>(null);
  const [comparison, setComparison] = useState<string[] | null>(null);
  // Hand previews and their Play buttons belong to the table and seat being
  // inspected. A hot-seat match can coexist with a saved solo mission.
  const inspectedTable = onlinePlaying
    ? online.room?.game
    : screen === "match" && match
      ? match.areas[competitiveActiveTeam(match)]
      : screen === "game"
        ? game
        : null;
  const inspectedSeat =
    inspect &&
    inspectedTable &&
    (inspect.playerId
      ? seatView(inspectedTable, inspect.playerId)
      : inspectedTable);
  const controlsInspection =
    screen !== "online" ||
    (onlinePlaying &&
      online.room &&
      inspectedSeat?.activePlayerId ===
        online.room.game.players[online.room.seat].id);
  const inspectedReason =
    inspect?.hand && inspect.piece && inspectedSeat
      ? controlsInspection
        ? playable(inspectedSeat, inspect.piece)
        : "This is your teammate’s hand."
      : undefined;
  const inspectedCard = inspect && card(inspect.piece || inspect.code);
  // Some stored events and revealed cards can be played as if in hand.
  // Only browse the actual hand of the inspected seat, respecting its filter.
  const inspectedHand =
    inspect?.hand && inspectedSeat
      ? inspectedSeat.player.hand.filter(
          (p) => !inspect.visibleIds || inspect.visibleIds.includes(p.id),
        )
      : [];
  const inHand = inspectedHand.some((p) => p.id === inspect?.piece?.id);
  // abilityOptions also offers attacks, thwarts and support actions that
  // require a card to already be in play. Use the hand handlers here.
  const handActions =
    controlsInspection &&
    inHand &&
    inspect?.piece &&
    inspectedSeat?.phase === "player" &&
    !inspectedSeat.prompt &&
    !inspectedSeat.review
      ? nativeHeroAbilityOptions(inspectedSeat, inspect.piece.id)
      : [];
  const sendInspected =
    screen === "online" ? online.send : screen === "match" ? sendMatch : send;
  const inspectedEnergyForm =
    inspectedSeat && inspect?.piece
      ? spectrumEnergyFormInfo(inspectedSeat, inspect.piece)
      : null;
  const [help, setHelp] = useState(false);
  const [deckView, setDeckView] = useState(false);
  const [contentView, setContentView] = useState(false);
  const [endTurn, setEndTurn] = useState(false);
  const [restart, setRestart] = useState(false);
  const [tutorialRequested, setTutorialRequested] = useState(false);
  const [tutorialMissionId, setTutorialMissionId] = useState(
    () => readTutorial()?.missionId || null,
  );
  const [toast, setToast] = useState("");
  const [logOpen, setLogOpen] = useState(true);
  const [pacing, setPacingState] = useState<Pacing>(readPacing);
  const [heroic, setHeroic] = useState(0);
  // The Hood scenario pack's Standard II and Expert II encounter sets.
  const [alternativeSets, setAlternativeSets] = useState<
    "original" | "ii" | "iii"
  >("original");
  // Agents of S.H.I.E.L.D.'s Executive Board, added to any scenario.
  const [executiveBoard, setExecutiveBoard] = useState(false);
  // Fear No Evil missions: the chosen Underling, or "" for one from the seed.
  const [underling, setUnderling] = useState("");
  // Civil War: the stage 1B and 2B main schemes, or "" for ones from the seed.
  const [cwStageOne, setCwStageOne] = useState("");
  const [cwStageTwo, setCwStageTwo] = useState("");
  const recommendedSenatorDamage =
    heroic > 0 ? 3 : difficulty === "expert" ? 2 : 1;
  const resolvedCaptureAllocation = team.map((_, index) =>
    captureAllocation[index]
      ? Number(captureAllocation[index])
      : index === 0
        ? recommendedSenatorDamage
        : 0,
  );
  const captureSetupValid =
    resolvedCaptureAllocation.reduce((sum, n) => sum + n, 0) <= team.length + 2;
  const [seedText, setSeedText] = useState("");
  const [history, setHistory] = useState(emptyHistory);
  const [guestHistory, setGuestHistory] = useState<GuestRecord[]>(readHistory);
  const results = missionResults(account.session, guestHistory);
  const awards = useAwards(results, account.session?.user?.id ?? "guest");
  const bots = useTeammates(
    game,
    screen === "game",
    !!inspect || help || endTurn || restart,
    send,
  );
  const clearHistory = () => setHistory(emptyHistory);
  function choosePacing(next: Pacing) {
    setPacingState(next);
    try {
      localStorage.setItem(PACING_KEY, next);
    } catch {
      // Blocked storage only loses the preference for the next visit.
    }
    if (game && game.pacing !== next && !["won", "lost"].includes(game.phase)) {
      const updated = dispatch(game, { type: "SET_PACING", pacing: next });
      if (!updated.error) setGame(updated);
    }
  }
  const [storageError, setStorageError] = useState(false);
  const gameRef = useRef(game);
  gameRef.current = game;
  const sendRef = useRef<(command: Command) => void>(() => {});
  sendRef.current = send;
  const restoreRef = useRef(restore);
  restoreRef.current = restore;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);
  useEffect(() => {
    if (screen !== "game") {
      audio.stop();
      // An interrupted ribbon must not replay when the table is reopened.
      setCombat(null);
    }
    soundSettings.current?.removeAttribute("open");
  }, [screen, audio.stop]);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const settings = soundSettings.current;
      if (settings?.open && !settings.contains(event.target as Node))
        settings.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  useEffect(() => {
    if (game && !gameOwner)
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(game));
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
  }, [game, gameOwner]);
  useEffect(() => {
    if (!storageError || gameOwner) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [storageError, gameOwner]);
  useEffect(() => {
    if (
      gameOwner &&
      account.session &&
      account.session.user?.id !== gameOwner
    ) {
      audio.resetSession();
      setGame(
        readSave({
          campaigns: campaignsRef.current,
          warning: campaignLibrary.warning,
        }),
      );
      setGameOwner(null);
      setScreen("account");
      missionSync.reset();
      // Undo steps belong to the account mission that just left the table.
      clearHistory();
    }
  }, [account.session?.user?.id, gameOwner, audio.resetSession]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.key?.toLowerCase() === "f" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(
          (e.target as HTMLElement).tagName,
        )
      ) {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen().catch(() => {});
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    // Enter or Space acknowledges the current step when focus is not on a control.
    const key = (e: KeyboardEvent) => {
      if (
        (e.key !== "Enter" && e.key !== " ") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      const target = e.target as HTMLElement;
      if (
        ["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A", "SUMMARY"].includes(
          target.tagName,
        ) ||
        target.isContentEditable
      )
        return;
      if (screen !== "game" || !gameRef.current?.review) return;
      // A help, inspection or nested dialog must not advance the table behind it.
      const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
      if (dialogs.some((dialog) => !dialog.querySelector("[data-proceed]")))
        return;
      e.preventDefault();
      sendRef.current({ type: "PROCEED" });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen]);
  useEffect(() => {
    // Leave text editing to the browser.
    const key = (e: KeyboardEvent) => {
      const shortcut = e.key?.toLowerCase();
      const redo =
        (shortcut === "z" && e.shiftKey) || (shortcut === "y" && e.ctrlKey);
      if (!(e.metaKey || e.ctrlKey) || e.altKey || (!redo && shortcut !== "z"))
        return;
      const target = e.target as HTMLElement;
      if (
        ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName) ||
        target.isContentEditable ||
        Array.from(document.querySelectorAll('[role="dialog"]')).some(
          (dialog) => !dialog.querySelector("[data-proceed]"),
        ) ||
        screen !== "game"
      )
        return;
      e.preventDefault();
      if (!e.repeat) restoreRef.current(redo ? "redo" : "undo");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen]);
  useEffect(() => {
    // Guests keep a local record of finished missions; accounts record theirs on the server.
    if (
      !game ||
      gameOwner ||
      !["won", "lost"].includes(game.phase) ||
      !game.accountMission
    )
      return;
    const record = missionRecord(game);
    setGuestHistory((list) => {
      if (list.some((r) => r.id === record.id)) return list;
      const next = [record, ...list].slice(0, 30);
      writeHistory(next);
      return next;
    });
  }, [game?.phase, game?.accountMission?.id, gameOwner]);
  useEffect(() => {
    (window as any).render_game_to_text = () =>
      JSON.stringify(
        screen === "online" && online.room
          ? {
              screen,
              seat: online.room.seat,
              revision: online.room.revision,
              occupied: online.room.occupied,
              game: summarize(online.room.game),
            }
          : gameRef.current && screen === "game"
            ? {
                ...summarize(gameRef.current),
                aiTeammates: bots.seats.map(
                  (i) => gameRef.current!.players[i].id,
                ),
                aiPaused: bots.paused,
              }
            : {
                screen,
                selectedHero: hero.name,
                team,
                aiSeats: bots.setupSeats.map((i) => i + 1),
                selectedVillain: villain.name,
                aspect,
                difficulty,
                catalogOpen: contentView,
                comparing: comparison ?? undefined,
                catalogSummary: CATALOG_SUMMARY,
              },
      );
    (window as any).advanceTime = () => {};
  }, [
    screen,
    hero,
    villain,
    aspect,
    difficulty,
    team,
    contentView,
    comparison,
    online.room,
    bots.setupSeats,
    bots.seats,
    bots.paused,
  ]);
  // Watch Me Play: opening the rules help or a keyword explanation during a
  // mission looks up a rule, and the penalty cannot be undone.
  function lookUpRule() {
    if (screen === "online") {
      const view = online.room;
      if (
        view &&
        view.game.activePlayerId === view.game.players[view.seat].id &&
        mojoGenreLooksUpRule(view.game)
      )
        online.send({ type: "LOOK_UP_RULE" });
      return;
    }
    if (screen === "match") {
      if (
        match &&
        mojoGenreLooksUpRule(match.areas[competitiveActiveTeam(match)])
      )
        sendMatch({ type: "LOOK_UP_RULE" });
      return;
    }
    if (!game || !mojoGenreLooksUpRule(game)) return;
    const next = dispatch(game, { type: "LOOK_UP_RULE" });
    if (next.error) return;
    clearHistory();
    setGame(next);
  }
  useEffect(() => {
    // Only opening the help counts, not later state changes.
    if (help) lookUpRule();
  }, [help]);
  function send(command: Command) {
    if (!game) return;
    const next = dispatch(game, command);
    if (next.error) {
      setToast(next.error);
      return;
    }
    setHistory(recordTurn(history, game, next, command.type));
    setGame(next);
    const milestone = significantEvent(game, next);
    if (milestone) {
      const id = ++combatId.current;
      setCombat({ id, event: milestone });
      audio.play(milestone, id);
    }
  }
  function restore(direction: "undo" | "redo") {
    const restored = game && restoreTurn(history, game, direction);
    if (!restored) return;
    bots.stop();
    audio.stop();
    setHistory(restored.history);
    setCombat(null);
    setGame(restored.game);
  }
  function chooseScenario(
    scenario: (typeof VILLAINS)[number],
    modules?: string[],
    players = team.length,
  ) {
    setVillain(scenario);
    selectScenarioModules(scenario, modules, players);
    // A new matchup starts with its own defaults. In particular, the two
    // Civil War factions have disjoint lists of main schemes.
    setUnderling("");
    setCwStageOne("");
    setCwStageTwo("");
    setSenatorDamage("");
    setCaptureAllocation(["", "", ""]);
  }
  function currentSetup(): SetupDraft {
    const alternate = villain.moduleCount !== 0 && villain.id !== "fne_kingpin";
    return {
      heroes: team,
      villainId: villain.id,
      difficulty,
      heroic,
      modules: selectedModules,
      seedText,
      ...(villain.id === "sabretooth" && senatorDamage !== ""
        ? { senatorDamage: Number(senatorDamage) }
        : {}),
      ...(villain.id === "project_wideawake"
        ? {
            captureAllocation: resolvedCaptureAllocation,
            captureInputs: team.map((_, i) => captureAllocation[i] || ""),
          }
        : {}),
      ...(alternate && alternativeSets === "ii"
        ? { standardII: true, expertII: difficulty === "expert" }
        : {}),
      ...(alternate && alternativeSets === "iii" ? { standardIII: true } : {}),
      ...(villain.moduleCount !== 0 &&
      villain.id !== "baron_zemo" &&
      executiveBoard
        ? { executiveBoard: true }
        : {}),
      ...(fneMission(villain.id) && underling
        ? { underling: underling as MissionSetup["underling"] }
        : {}),
      ...(cwScenario(villain.id) && cwStageOne ? { cwStageOne } : {}),
      ...(cwScenario(villain.id) && cwStageTwo ? { cwStageTwo } : {}),
    };
  }
  function applySetup(setup: SetupDraft) {
    bots.setSetupSeats([]);
    setTeam(setup.heroes);
    setSetupSeat(0);
    chooseScenario(
      VILLAINS.find((v) => v.id === setup.villainId)!,
      setup.modules,
      setup.heroes.length,
    );
    setDifficulty(setup.difficulty);
    setHeroic(setup.heroic);
    setAlternativeSets(
      setup.standardIII
        ? "iii"
        : setup.standardII || setup.expertII
          ? "ii"
          : "original",
    );
    setExecutiveBoard(!!setup.executiveBoard);
    setSenatorDamage(
      setup.senatorDamage === undefined ? "" : String(setup.senatorDamage),
    );
    setCaptureAllocation(
      setup.captureInputs ??
        setup.captureAllocation?.map(String) ?? ["", "", ""],
    );
    setUnderling(setup.underling || "");
    setCwStageOne(setup.cwStageOne || "");
    setCwStageTwo(setup.cwStageTwo || "");
    setSeedText(setup.seedText);
    requestAnimationFrame(() => jumpToRegion("mission-setup"));
  }
  function loadResult(r: GuestRecord) {
    setRecordsOpen(false);
    const setup = replaySetup(r);
    applySetup({
      ...setup,
      heroes: setup.heroes.map((seat) => ({
        ...seat,
        ...(seat.deckCards ? { deckName: "Replayed deck" } : {}),
      })),
      modules: setup.modules || [setup.module],
      seedText: r.seed ? String(r.seed) : "",
    });
    setToast(
      r.seed &&
        (r.modules ||
          r.module ||
          VILLAINS.find((v) => v.id === r.villainId)?.moduleCount === 0) &&
        r.heroes.every((seat) => seat.deckCards)
        ? "Original team, decks, modular encounters and seed loaded. Start the mission to replay it."
        : "Loaded the recorded setup. Missing details use the defaults.",
    );
  }
  function randomizeSetup() {
    const pick = <T,>(list: readonly T[]) =>
      list[Math.floor(Math.random() * list.length)];
    const free = HEROES.filter(
      (h) => !team.some((p, i) => i !== setupSeat && p.heroId === h.id),
    );
    if (seedText === dailySeedText()) setSeedText("");
    const h = pick(free);
    const a = pick(ASPECTS).id;
    const v = pick(VILLAINS);
    setTeam((list) =>
      list.map((p, i) => (i === setupSeat ? { heroId: h.id, aspect: a } : p)),
    );
    const modules = scenarioModules(v.id);
    chooseScenario(v, modules.length ? [pick(modules).id] : []);
  }
  function loadChallenge(draft: SetupDraft) {
    setRecordsOpen(false);
    applySetup(draft);
    setToast("Challenge loaded. Win this matchup solo before the reset.");
  }
  function dailySetup() {
    loadChallenge(challenges()[0].setup);
  }
  async function copyResult() {
    if (!game) return;
    const summary = missionSummary(game);
    try {
      await navigator.clipboard.writeText(summary);
      setToast("Result copied. Paste it anywhere.");
    } catch {
      setToast(summary);
    }
  }
  // A save the server keeps refusing (for example a mission finished on
  // another device) must not trap the player at this table.
  function keepUnsaved(next: string) {
    return (
      missionSync.hasUnsaved() &&
      !window.confirm(
        `Your account mission has changes that could not be saved. Discard them and ${next}?`,
      )
    );
  }
  async function start(replay = false, sameSeed = false, tutorial = false) {
    audio.stop();
    await missionSync.flush();
    if (keepUnsaved("start a new mission")) {
      setToast(
        "Save the current mission before starting another. Use Retry save or open your profile.",
      );
      return;
    }
    let mission: GameState & {
      accountMission: { id: string; startedAt: string };
    };
    try {
      mission = {
        ...newGame(
          tutorial
            ? { ...TUTORIAL_SETUP, guided: true, pacing: "guided" }
            : replay && game
              ? {
                  heroId: game.players[0].heroId,
                  aspect: game.players[0].aspect,
                  heroes: game.players.map((p) => ({
                    heroId: p.heroId,
                    aspect: p.aspect,
                    deckCards: p.deckCards,
                    deckAspects: p.deckAspects,
                  })),
                  villainId: game.villainId,
                  difficulty: game.difficulty,
                  module: game.module,
                  modules: game.modules,
                  senatorDamage: game.sabretooth?.startingDamage,
                  captureAllocation: game.projectWideawake?.captureAllocation
                    ? [...game.projectWideawake.captureAllocation]
                    : undefined,
                  guided: true,
                  pacing,
                  heroic: game.heroic || 0,
                  standardII: game.standardII,
                  expertII: game.expertII,
                  standardIII: game.standardIII,
                  executiveBoard:
                    !!game.executiveBoard && game.villainId !== "baron_zemo",
                  underling: game.fearNoEvil?.underling,
                  cwStageOne: game.civilWar?.schemes[0],
                  cwStageTwo: game.civilWar?.schemes[1],
                  seed: sameSeed ? game.startSeed || undefined : undefined,
                }
              : {
                  ...currentSetup(),
                  heroId: hero.id,
                  aspect,
                  guided: true,
                  module,
                  pacing,
                  seed: parseSeed(seedText),
                },
        ),
        accountMission: {
          id: crypto.randomUUID(),
          startedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      // The current table and its owner stay as they were.
      setToast(
        error instanceof Error
          ? `This mission could not be set up: ${error.message}`
          : "This mission could not be set up.",
      );
      return;
    }
    audio.resetSession();
    setCombat(null);
    clearHistory();
    missionSync.reset();
    setGameOwner(account.session?.user?.id || null);
    if (tutorial) {
      setPacingState("guided");
      try {
        localStorage.setItem(PACING_KEY, "guided");
      } catch {
        /* The mission still uses guided pacing. */
      }
      saveTutorial({ missionId: mission.accountMission.id, index: 0 });
      setTutorialMissionId(mission.accountMission.id);
    } else {
      saveTutorial(null);
      setTutorialMissionId(null);
    }
    bots.start(mission.accountMission.id, mission.playerCount, replay);
    setGame(mission);
    setTutorialRequested(false);
    setScreen("game");
    setRestart(false);
  }
  function addCampaign(
    name: string,
    stages: CampaignStage[],
    official?: Pick<OfficialCampaign, "id" | "expert">,
  ) {
    if (campaignLibrary.warning) throw Error(campaignLibrary.warning);
    if (campaignsRef.current.length >= CAMPAIGN_LIMIT)
      throw Error("Ten campaigns are already saved.");
    const c = createCampaign({
      name,
      heroes: team,
      stages,
      difficulty,
      heroic,
      ...(official ? { official } : {}),
    });
    const saved = saveCampaignLibrary([c, ...campaignsRef.current]);
    setToast(
      saved
        ? "Campaign created on this device."
        : "Campaign created, but not saved. Keep this tab open and retry saving.",
    );
    return true;
  }
  function importCampaigns(
    incoming: Campaign[],
    replaceExisting: boolean,
    replaceUnreadable: boolean,
  ) {
    if (campaignLibrary.warning && !replaceUnreadable)
      throw Error(
        "Confirm replacement of the unreadable campaign library first.",
      );
    const next = mergeCampaignBackup(
      campaignsRef.current,
      incoming,
      replaceExisting,
    );
    const replacedActive =
      !gameOwner &&
      game?.campaign &&
      incoming.some((c) => c.id === game.campaign!.id) &&
      (replaceExisting || campaignLibrary.warning);
    saveCampaignLibrary(next);
    if (replacedActive) {
      // Replace the guest view in the same render so its older snapshot cannot
      // overwrite the imported campaign checkpoint in the persistence effect.
      setGame(restoreCampaignTable(game, { campaigns: next, warning: "" }));
      audio.resetSession();
      setCombat(null);
      clearHistory();
    }
  }
  async function openCampaign(
    id: string,
    heal: boolean[] = [],
    kreeSupremacy = false,
    scheme?: string,
    mgc?: MgcLaunchChoices,
    aoa?: AoaLaunchChoices,
    fne?: FneLaunchChoices,
    aos?: AosLaunchChoices,
    mojo?: MojoLaunchChoices,
  ) {
    const c = campaignsRef.current.find((c) => c.id === id);
    if (!c || campaignLibrary.warning) return;
    await missionSync.flush();
    if (keepUnsaved("open this campaign")) {
      setToast("Save your current account mission before opening a campaign.");
      return;
    }
    // While an account mission is on the table, the guest mission saved on
    // this device is out of sight but would be replaced just the same.
    const guest =
      gameOwner || !game
        ? readSave({
            campaigns: campaignsRef.current,
            warning: campaignLibrary.warning,
          })
        : game;
    if (
      guest &&
      !guest.campaign &&
      !["won", "lost"].includes(guest.phase) &&
      !window.confirm(
        gameOwner
          ? "Opening a campaign replaces the guest mission saved on this device. Continue?"
          : "Opening a campaign replaces the current guest table. Continue?",
      )
    )
      return;
    try {
      // Save an active campaign table before switching to another one.
      if (game?.campaign && !gameOwner) {
        const prior = campaignsRef.current.find(
          (entry) => entry.id === game.campaign!.id,
        );
        if (prior) {
          const updated = recordCampaignGame(prior, game);
          saveCampaignLibrary(
            campaignsRef.current.map((entry) =>
              entry.id === prior.id ? updated : entry,
            ),
          );
        }
      }
      const latest = campaignsRef.current.find((entry) => entry.id === id)!;
      const next =
        latest.game && !["won", "lost"].includes(latest.game.phase)
          ? latest
          : launchCampaign(latest, pacing, {
              heal,
              kreeSupremacy,
              scheme,
              mgc,
              aoa,
              fne,
              aos,
              mojo,
            });
      saveCampaignLibrary(
        campaignsRef.current.map((entry) => (entry.id === id ? next : entry)),
      );
      audio.resetSession();
      setCombat(null);
      clearHistory();
      missionSync.reset();
      setGameOwner(null);
      setGame(upgradeSave(structuredClone(next.game!)));
      setTutorialMissionId(null);
      setScreen("game");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Unable to open campaign.");
    }
  }
  function startRequest(tutorial = false) {
    setTutorialRequested(tutorial);
    if (game && !["won", "lost"].includes(game.phase)) setRestart(true);
    else void start(false, false, tutorial);
  }
  function useSavedDeck(deck: SavedDeck) {
    const existing = team.findIndex((p) => p.heroId === deck.heroId);
    const seat = existing >= 0 ? existing : setupSeat;
    setTeam((a) =>
      a.map((p, i) =>
        i === seat
          ? {
              heroId: deck.heroId,
              aspect: deck.aspect,
              deckCards: [...deck.cards],
              deckAspects: deck.aspects,
              deckName: deck.name,
            }
          : p,
      ),
    );
    setSetupSeat(seat);
    setScreen("lobby");
    setToast(
      `${deck.name} loaded for ${HEROES.find((h) => h.id === deck.heroId)?.name}. Choose a villain and start your mission.`,
    );
  }
  async function resumeAccountMission(record: MissionRecord) {
    if (!record.state) return;
    audio.stop();
    await missionSync.flush();
    if (
      missionSync.hasUnsaved() &&
      !window.confirm(
        "There are unsaved changes at this table. Discard them and load the selected saved mission?",
      )
    )
      return;
    missionSync.adopt(record);
    audio.resetSession();
    clearHistory();
    setGameOwner(account.session!.user!.id);
    setGame(
      upgradeSave({
        ...structuredClone(record.state),
        accountMission: { id: record.id, startedAt: record.startedAt },
      }),
    );
    setCombat(null);
    setScreen("game");
  }
  async function signOut() {
    audio.stop();
    await missionSync.flush();
    if (keepUnsaved("sign out"))
      throw Error(
        "Your mission has unsaved changes. Retry saving before signing out.",
      );
    await account.request("logout");
    audio.resetSession();
    // A guest table already on screen stays; it may be newer than the device
    // copy when storage is failing.
    if (gameOwner) {
      setGame(
        readSave({
          campaigns: campaignsRef.current,
          warning: campaignLibrary.warning,
        }),
      );
      clearHistory();
    }
    setGameOwner(null);
    missionSync.reset();
  }
  async function saveSetupDeck() {
    if (!account.session?.user) {
      setDeckView(false);
      setScreen("account");
      return;
    }
    try {
      await account.request("deck.save", {
        name:
          team[setupSeat].deckName ||
          `${hero.name} / ${allFourAspects ? "Four chosen aspects" : ASPECTS.find((a) => a.id === aspect)!.name}`,
        heroId: hero.id,
        aspect,
        aspects: chosenAspects,
        cards: team[setupSeat].deckCards || deckCodes(hero.id, aspect),
      });
      setToast("Deck saved to your profile.");
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Could not save deck.");
    }
  }
  const active = game && !["won", "lost"].includes(game.phase);
  // Without a configured database the account features would only show an apology.
  const accountsAvailable = account.session?.storage !== "unavailable";
  return (
    <div
      className={`app ${screen === "game" || screen === "match" || onlinePlaying ? "playing" : ""}`}
      style={
        {
          "--hero-color": (screen === "game" && game
            ? HEROES.find((h) => h.id === game.heroId)
            : hero
          )?.color,
        } as CSSProperties
      }
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="topbar">
        <Brand onClick={() => setScreen("lobby")} />
        <nav aria-label="Main navigation">
          <button
            className={screen === "lobby" ? "active" : ""}
            onClick={() => setScreen("lobby")}
          >
            <Shield size={17} /> Play<small>01</small>
          </button>
          <button
            className={screen === "collection" ? "active" : ""}
            onClick={() => setScreen("collection")}
          >
            <Cards size={17} /> Card library<small>02</small>
          </button>
          <button
            className={screen === "campaigns" ? "active" : ""}
            onClick={() => setScreen("campaigns")}
          >
            <BookOpen size={17} /> Campaigns
          </button>
          <button onClick={() => setHelp(true)}>
            How to play
            <ArrowUpRight size={13} />
          </button>
        </nav>
        <div className="top-tools">
          {accountsAvailable && (
            <button
              className="account-nav"
              aria-label={
                account.session?.user
                  ? "Open player profile"
                  : "Sign in or create account"
              }
              onClick={() => setScreen("account")}
            >
              <User size={18} />
              <span>{account.session?.user?.displayName || "Sign in"}</span>
            </button>
          )}
          <span className="edition">
            <span>CARD GAME</span>
            <b>LCG</b>
          </span>
          <details
            className="sound-settings"
            ref={soundSettings}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              event.stopPropagation();
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node))
                event.currentTarget.open = false;
            }}
          >
            <summary
              className="icon-button"
              aria-label="Sound settings"
              title="Sound settings"
              data-sound-enabled={audio.enabled && audio.volume > 0}
            >
              {audio.enabled && audio.volume > 0 ? (
                <SpeakerHigh size={19} aria-hidden="true" />
              ) : (
                <SpeakerSlash size={19} aria-hidden="true" />
              )}
            </summary>
            <div
              className="sound-settings-panel"
              role="group"
              aria-label="Mission audio"
            >
              <strong>Mission audio</strong>
              <label className="sound-enable">
                <input
                  type="checkbox"
                  checked={audio.enabled}
                  onChange={(event) => audio.setEnabled(event.target.checked)}
                />
                <span>Enable sound</span>
                <b aria-hidden="true">{audio.enabled ? "ON" : "OFF"}</b>
              </label>
              <div className="sound-volume-heading">
                <label htmlFor="milestone-sound-volume">Sound volume</label>
                <output htmlFor="milestone-sound-volume" aria-hidden="true">
                  {Math.round(audio.volume * 100)}%
                </output>
              </div>
              <input
                id="milestone-sound-volume"
                type="range"
                min="0"
                max="100"
                step="1"
                value={Math.round(audio.volume * 100)}
                aria-valuetext={`${Math.round(audio.volume * 100)}%`}
                onChange={(event) =>
                  audio.setVolume(Number(event.target.value) / 100)
                }
              />
              <p>
                Short cues for victory, defeat, villain stages and suit
                upgrades.
              </p>
            </div>
          </details>
          {(screen === "game" || screen === "match" || onlinePlaying) && (
            <button
              className="icon-button"
              aria-label="Toggle battle log"
              onClick={() => setLogOpen(!logOpen)}
            >
              <ListBullets size={20} />
            </button>
          )}
        </div>
      </header>
      {storageError && !gameOwner && (
        <div className="storage-notice" role="alert">
          <Warning size={19} aria-hidden="true" />
          <span>
            Progress is not saved. Browser storage is full or unavailable. Keep
            this tab open to continue playing.
          </span>
          <button
            onClick={() => {
              if (game && writeStorage(SAVE_KEY, JSON.stringify(game))) {
                setStorageError(false);
                setToast("Mission saved on this device.");
              }
            }}
          >
            Retry save
          </button>
        </div>
      )}
      {campaignSaveError && (
        <div className="storage-notice" role="alert">
          <span>
            Campaign progress is not saved. Keep this tab open or export your
            campaign saves.
          </span>
          <button
            onClick={() => {
              if (writeCampaigns(campaignsRef.current))
                setCampaignSaveError(false);
            }}
          >
            Retry campaign save
          </button>
        </div>
      )}
      {screen === "campaigns" && (
        <Campaigns
          campaigns={campaignLibrary.campaigns}
          warning={campaignLibrary.warning}
          teamLabel={team
            .map((seat) => HEROES.find((h) => h.id === seat.heroId)!.name)
            .join(" · ")}
          teamSize={team.length}
          difficulty={`${difficulty}${heroic ? ` · Heroic ${heroic}` : ""}`}
          onCreate={addCampaign}
          onImport={importCampaigns}
          onOpen={openCampaign}
          onMojoRewards={(id, choices) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = chooseMojoRewards(c, choices);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
          }}
          onRewards={(id, choices) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = chooseRorsRewards(c, choices);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
          }}
          onSmReward={(id, choice) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = chooseSmReward(c, choice);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
          }}
          onUpdateDecks={(id) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = updateOfficialDecks(c, team);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
            setToast("The campaign now uses the decks selected in Play.");
          }}
          onBuyMarket={(id, seat, code) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = buyGmwMarketCard(c, seat, code);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
            setToast(
              `${HEROES.find((h) => h.id === c.heroes[seat].heroId)!.name} adds a Market card to their deck.`,
            );
          }}
          onDeckCard={(id, seat, code) => {
            const c = campaignsRef.current.find((entry) => entry.id === id);
            if (!c) return;
            const next = addCampaignDeckCard(c, seat, code);
            saveCampaignLibrary(
              campaignsRef.current.map((entry) =>
                entry.id === id ? next : entry,
              ),
            );
          }}
          onBack={() => setScreen("lobby")}
          onNotes={(id, notes) =>
            saveCampaignLibrary(
              campaignsRef.current.map((c) =>
                c.id === id ? { ...c, notes } : c,
              ),
            )
          }
          onDelete={(id) => {
            saveCampaignLibrary(
              campaignsRef.current.filter((c) => c.id !== id),
            );
            if (!gameOwner && game?.campaign?.id === id) {
              setGame(null);
              writeStorage(SAVE_KEY, "null");
              clearHistory();
            }
          }}
        />
      )}
      {gameOwner && (
        <div
          className={`account-sync ${missionSync.status === "error" ? "error" : ""}`}
          role="status"
        >
          <ShieldCheck size={15} />
          {missionSync.status === "error"
            ? missionSync.error
            : missionSync.status === "saving"
              ? "Saving mission to your account…"
              : missionSync.status === "saved"
                ? "Mission saved to your account"
                : "Account autosave is ready"}
          {missionSync.status === "error" && (
            <>
              <button onClick={missionSync.retry}>Retry save</button>
              <button onClick={() => setScreen("account")}>Open profile</button>
            </>
          )}
        </div>
      )}
      {screen === "account" && (
        <AccountPage
          key={account.session?.user?.id || "guest"}
          account={account}
          onUseDeck={useSavedDeck}
          onResume={resumeAccountMission}
          onSignOut={signOut}
          onMissionDeleted={(id) => {
            if (gameOwner && game?.accountMission?.id === id) {
              // Like signing out: the guest table saved on this device returns.
              audio.resetSession();
              setCombat(null);
              setGame(
                readSave({
                  campaigns: campaignsRef.current,
                  warning: campaignLibrary.warning,
                }),
              );
              setGameOwner(null);
              clearHistory();
              missionSync.reset();
            }
          }}
          onImportGuest={
            game &&
            !gameOwner &&
            !game.campaign &&
            account.session?.user &&
            !["won", "lost"].includes(game.phase)
              ? async () => {
                  const snapshot = {
                    ...structuredClone(game),
                    accountMission: {
                      id: crypto.randomUUID(),
                      startedAt: new Date().toISOString(),
                    },
                  };
                  const response = await account.request("mission.save", {
                    ...snapshot.accountMission,
                    revision: 0,
                    state: snapshot,
                  });
                  const record = response.library.missions.find(
                    (m) => m.id === snapshot.accountMission.id,
                  )!;
                  missionSync.adopt(record);
                  audio.resetSession();
                  // Earlier undo steps still carry the guest table's identity
                  // and would be saved as a second account mission.
                  clearHistory();
                  setGame(snapshot);
                  setGameOwner(response.user!.id);
                  // The mission now lives in the account. Leaving the device
                  // copy behind would bring the pre-import table back as a
                  // second guest mission after a reload or sign-out.
                  writeStorage(SAVE_KEY, "null");
                }
              : undefined
          }
        />
      )}
      {screen === "lobby" && (
        <main id="main-content" className="lobby page-width">
          {active && game && (
            <ResumeMission
              game={game}
              onResume={() => {
                audio.resetSession();
                setScreen("game");
              }}
            />
          )}
          {match && !match.result && (
            <button
              className="resume-banner"
              onClick={() => {
                setMatchHandoff(competitiveAnsweringTeam(match));
                setScreen("match");
              }}
            >
              <div>
                <Clock size={18} />
                <span>
                  Competitive match{" "}
                  <strong>
                    {matchTitle(match)} · Round {match.round}
                  </strong>
                </span>
              </div>
              <span>
                Resume match <ArrowRight size={18} />
              </span>
            </button>
          )}
          <MissionCover
            hero={hero}
            villain={{
              name: villain.name,
              code:
                cwPreviewCode(villain.id, difficulty === "expert") ??
                (fneMission(villain.id) && underling
                  ? UNDERLINGS[underling as keyof typeof UNDERLINGS].codes
                  : villain.codes)[difficulty === "expert" ? 1 : 0] ??
                villain.codes[0],
            }}
            teamSize={team.length}
            aspect={
              allFourAspects
                ? "Four aspects"
                : ASPECTS.find((a) => a.id === aspect)!.name
            }
            difficulty={
              (difficulty === "expert" ? "Expert" : "Standard") +
              (heroic ? " · Heroic " + heroic : "")
            }
            daily={seedText === dailySeedText()}
            blocked={villain.id === "project_wideawake" && !captureSetupValid}
            onPlay={() => startRequest()}
            onInspect={(code) => setInspect({ code })}
            onDaily={dailySetup}
            onShuffle={randomizeSetup}
            onTutorial={() => startRequest(true)}
            onCompetitive={() => setMatchSetup(true)}
          />
          <section
            id="mission-setup"
            tabIndex={-1}
            className="team-builder"
            aria-label="Team size and hero seats"
          >
            <div className="team-builder-top">
              <h2>Mission setup</h2>
              <div className="mission-files">
                <button
                  type="button"
                  className="open-online"
                  aria-label={
                    online.seat ? "Resume online co-op" : "Online co-op"
                  }
                  title={online.seat ? "Resume online co-op" : "Online co-op"}
                  onClick={() => setScreen("online")}
                >
                  <Broadcast size={18} weight="bold" aria-hidden />
                  <span>{online.seat ? "Resume online" : "Online co-op"}</span>
                </button>
                <button
                  type="button"
                  className="open-records"
                  aria-label="Mission records"
                  title="Mission records"
                  aria-haspopup="dialog"
                  onClick={() => setRecordsOpen(true)}
                >
                  <Trophy size={18} weight="fill" aria-hidden />
                  <span>Records</span>
                </button>
                <button
                  className="open-setups"
                  aria-label="Saved setups"
                  title="Saved setups"
                  aria-haspopup="dialog"
                  onClick={() => setSetupLibrary(true)}
                >
                  <BookmarkSimple size={18} weight="fill" />{" "}
                  <span>Saved setups</span>
                </button>
              </div>
              <div className="team-size" aria-label="Number of heroes">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    aria-pressed={team.length === n}
                    onClick={() => setTeamSize(n)}
                  >
                    {n === 1 ? (
                      <User size={17} weight="fill" />
                    ) : (
                      <Users size={18} weight="fill" />
                    )}
                    {n} {n === 1 ? "hero" : "heroes"}
                  </button>
                ))}
              </div>
            </div>
            {team.length > 1 && (
              <div className="setup-seats">
                {team.map((p, i) => {
                  const h = HEROES.find((h) => h.id === p.heroId)!;
                  return (
                    <button
                      key={i}
                      className={`setup-seat ${setupSeat === i ? "selected" : ""}`}
                      style={aspectStyle(h.color)}
                      aria-pressed={setupSeat === i}
                      onClick={() => setSetupSeat(i)}
                      aria-label={`Configure hero ${i + 1}: ${h.name}`}
                    >
                      <span className="seat-number">0{i + 1}</span>
                      <img
                        data-card-preview={h.code}
                        src={imageFor(h.code)}
                        alt=""
                      />
                      <span>
                        <b>{h.name}</b>
                        <small>
                          {p.heroId === "warlock"
                            ? "Four chosen aspects"
                            : ASPECTS.find((a) => a.id === p.aspect)?.name}{" "}
                          ·{" "}
                          {deckSizeFor(
                            p.deckCards || deckCodes(p.heroId, p.aspect),
                          )}{" "}
                          cards
                        </small>
                      </span>
                      {setupSeat === i ? (
                        <CheckCircle size={20} weight="fill" />
                      ) : (
                        <ChevronRight size={20} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            <TeammateControls
              team={team}
              seats={bots.setupSeats}
              onChange={bots.setSetupSeats}
            />
          </section>
          <div className="setup-grid">
            <section id="hero-setup" tabIndex={-1} className="hero-setup">
              <div className="section-heading">
                <div>
                  <span className="step-number">01</span>
                  <h2>
                    CHOOSE{" "}
                    {team.length > 1 ? "HERO " + (setupSeat + 1) : "YOUR HERO"}
                  </h2>
                </div>
                <button
                  className="text-button jump-villain"
                  onClick={() => jumpToRegion("scenario-setup")}
                >
                  Villain <CaretDown size={15} />
                </button>
              </div>
              <HeroRoster
                selectedId={hero.id}
                assignedIds={team
                  .filter((_, i) => i !== setupSeat)
                  .map((seat) => seat.heroId)}
                onChoose={(next) => {
                  setHero(next);
                  setAspect(next.aspect);
                }}
              />
              <button
                className="content-entry"
                onClick={() => setContentView(true)}
              >
                <BookOpen size={24} weight="duotone" />
                <span>
                  <b>All heroes & starter decks</b>
                  <small>
                    {CATALOG_SUMMARY.heroes} heroes · Core Set, expansions &
                    standalone Hero Packs · Explore where each deck comes from
                  </small>
                </span>
                <ArrowUpRight size={18} />
              </button>
              <div className="hero-details">
                <div>
                  <div className="hero-name">
                    <h3>{hero.name}</h3>
                    <span className="hero-style">{hero.style}</span>
                  </div>
                  <p>{hero.description}</p>
                  <div className="signature-links">
                    <button
                      className="text-button"
                      onClick={() => setInspect({ code: hero.code })}
                    >
                      <Eye size={15} /> Identity card
                    </button>
                    <button
                      className="text-button"
                      onClick={() =>
                        setInspect({
                          code:
                            fanCards[hero.id]?.[0] ||
                            deckCodes(hero.id, aspect).find(
                              (code) =>
                                card(code).type_code === "event" &&
                                card(code).faction_code === "hero",
                            ) ||
                            hero.code,
                        })
                      }
                    >
                      <Lightning size={15} /> Signature move
                    </button>
                    <span className="complexity-label">
                      <Difficulty level={hero.complexity} />{" "}
                      {hero.complexity === 1
                        ? "Easy to learn"
                        : hero.complexity === 2
                          ? "A little strategy"
                          : "Plan your combos"}
                    </span>
                  </div>
                </div>
                <div className="hero-stat-group">
                  {[
                    ["ATK", card(hero.code).attack],
                    ["THW", card(hero.code).thwart],
                    ["DEF", card(hero.code).defense],
                    ["HP", card(hero.code).health],
                  ].map(([name, n]) => (
                    <div key={name}>
                      <strong>{n}</strong>
                      <small>{name}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div className="hero-product-source">
                <ProductSource code={hero.code} compact />
              </div>
              <div id="aspect-setup" tabIndex={-1} className="aspect-heading">
                <div>
                  <span className="step-number">02</span>
                  <h2>CHOOSE YOUR APPROACH</h2>
                </div>
                <button
                  className="text-button"
                  onClick={() => setDeckView(true)}
                >
                  View {setupDeckSize}-card deck <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="aspect-grid">
                {ASPECTS.map((a) => {
                  const selected = allFourAspects
                    ? chosenAspects.includes(a.id)
                    : aspect === a.id;
                  const I =
                    a.id === "justice"
                      ? Target
                      : a.id === "aggression"
                        ? Fist
                        : a.id === "leadership"
                          ? Users
                          : a.id === "pool"
                            ? DiceFive
                            : Shield;
                  return (
                    <button
                      style={aspectStyle(a.color)}
                      key={a.id}
                      className={`aspect-option ${selected ? "selected" : ""}`}
                      onClick={() => setAspect(a.id)}
                      aria-pressed={selected}
                      disabled={allFourAspects}
                    >
                      <I size={21} weight={selected ? "fill" : "regular"} />
                      <span>{a.name}</span>
                      {selected && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
              {allFourAspects && (
                <label className="aspect-description">
                  Aspect to leave out{" "}
                  <select
                    aria-label="Adam Warlock excluded aspect"
                    value={
                      ASPECTS.find((a) => !chosenAspects.includes(a.id))?.id ||
                      "pool"
                    }
                    onChange={(event) => {
                      const selected = ASPECTS.filter(
                        (a) => a.id !== event.target.value,
                      ).map((a) => a.id);
                      setTeam((list) =>
                        list.map((p, i) => {
                          if (i !== setupSeat) return p;
                          const primary = selected.includes(p.aspect)
                            ? p.aspect
                            : selected[0];
                          return {
                            heroId: p.heroId,
                            aspect: primary,
                            deckAspects: selected,
                            deckCards: deckCodes(p.heroId, primary, selected),
                            deckName: selected.includes("pool")
                              ? "Four-aspect starter deck"
                              : "Adam Warlock Starter Deck",
                            ...(!selected.includes("pool")
                              ? { deckOrigin: "source" as const }
                              : {}),
                          };
                        }),
                      );
                    }}
                  >
                    {ASPECTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {hero.id === "spider_woman" && (
                <label className="aspect-description">
                  Second aspect{" "}
                  <select
                    aria-label="Spider-Woman second aspect"
                    value={chosenAspects.find((value) => value !== aspect)}
                    onChange={(event) =>
                      setAspect(aspect, event.target.value as Aspect)
                    }
                  >
                    {ASPECTS.filter((value) => value.id !== aspect).map(
                      (value) => (
                        <option key={value.id} value={value.id}>
                          {value.name}
                        </option>
                      ),
                    )}
                  </select>
                  <span>
                    Equal cards from both chosen aspects, including their
                    signature cards.
                  </span>
                </label>
              )}
              <p className="aspect-description">
                {allFourAspects
                  ? "Adam Warlock chooses four aspects with equal card totals and only one copy of each non-signature card."
                  : ASPECTS.find((a) => a.id === aspect)!.description}{" "}
                {setupCardCount > 0 &&
                  (["vision", "shadowcat"].includes(hero.id)
                    ? `One Permanent mass card stays outside the ${setupDeckSize}-card deck and enters play after you keep your opening hand. `
                    : hero.id === "psylocke"
                      ? `Your two Permanent Psi-Energy upgrades enter play Psi-Knife side up after your mulligan, outside the ${setupDeckSize}-card deck. `
                      : hero.id === "spectrum"
                        ? `${setupCardCount} Permanent energy forms start in play outside the ${setupDeckSize}-card deck. `
                        : `${setupCardCount} Permanent cards start in play outside the ${setupDeckSize}-card deck. `)}
                {hero.id === "rogue" &&
                  "Touched counts toward deck size and is set aside after your opening hand and mulligan. "}
                {hero.id === "cable" &&
                  "Cable may include player side schemes from any aspect. "}
                {allFourAspects &&
                  chosenAspects.includes("pool") &&
                  "Choosing 'Pool adds Crisis of Infinite Deadpools to the encounter deck. "}
                <span>
                  {team[setupSeat].deckName
                    ? `${team[setupSeat].deckName} is ready to play.`
                    : "A complete starter deck is ready to play."}
                </span>
              </p>
              {accountsAvailable && (
                <div className="account-setup-deck">
                  <span>
                    {team[setupSeat].deckName || `${hero.name} starter deck`}
                  </span>
                  <div>
                    <button
                      className="text-button"
                      onClick={() => void saveSetupDeck()}
                    >
                      <Cards size={16} /> Save deck
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setScreen("account")}
                    >
                      My decks <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </section>
            <section
              id="scenario-setup"
              tabIndex={-1}
              className="mission-panel"
            >
              <div className="section-heading">
                <div>
                  <span className="step-number">03</span>
                  <h2>CHOOSE YOUR VILLAIN</h2>
                </div>
              </div>
              <div className="mission-overview">
                <ScenarioPicker
                  selected={villain.id}
                  onSelect={chooseScenario}
                />
                <div className="mission-preview">
                  <div className="mission-portrait">
                    <img
                      data-card-preview={villain.codes[0]}
                      tabIndex={0}
                      src={imageFor(villain.codes[0])}
                      alt={villain.name}
                    />
                  </div>
                  <div className="mission-info">
                    <span className="small-label">{villain.location}</span>
                    <h3
                      style={
                        {
                          "--title-chars": Math.max(
                            ...villain.name
                              .split(" ")
                              .map((word) => word.length),
                          ),
                        } as CSSProperties
                      }
                    >
                      {villain.name.toUpperCase()}
                    </h3>
                    <span className="mission-subtitle">{villain.title}</span>
                    <div className="mission-level">
                      <Difficulty level={villain.difficulty} max={4} />
                      {SCENARIO_LEVELS[villain.difficulty]}
                    </div>
                  </div>
                </div>
                <p className="mission-description">{villain.description}</p>
              </div>
              <div
                className="mission-settings"
                tabIndex={-1}
                id="mission-settings"
              >
                <div className="setting-line">
                  <span>Difficulty</span>
                  <div className="segmented">
                    {(["standard", "expert"] as const).map((d) => (
                      <button
                        key={d}
                        className={difficulty === d ? "selected" : ""}
                        aria-pressed={difficulty === d}
                        onClick={() => setDifficulty(d)}
                      >
                        {d === "standard" ? "Standard" : "Expert"}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="setting-help">
                  {difficulty === "expert"
                    ? "Villain stages II → III. Includes the Expert encounter set."
                    : "Villain stages I → II. Recommended for your first mission."}
                </p>
                {villain.id === "fne_kingpin" && (
                  <p className="setting-help">
                    Kingpin uses no Standard set; in Expert, the Expert set
                    stays.
                  </p>
                )}
                {villain.moduleCount !== 0 && (
                  <>
                    <div
                      className="setting-line"
                      hidden={villain.id === "fne_kingpin"}
                    >
                      <span>Encounter sets</span>
                      <div className="segmented">
                        {(["original", "ii", "iii"] as const).map((sets) => (
                          <button
                            key={sets}
                            className={
                              alternativeSets === sets ? "selected" : ""
                            }
                            aria-pressed={alternativeSets === sets}
                            onClick={() => setAlternativeSets(sets)}
                          >
                            {sets === "ii"
                              ? "Standard II"
                              : sets === "iii"
                                ? "Standard III"
                                : "Original"}
                          </button>
                        ))}
                      </div>
                    </div>
                    {alternativeSets === "ii" && (
                      <p className="setting-help">
                        Standard II replaces the core Standard set and puts
                        Formidable Foe into play; in Expert, Expert II replaces
                        the Expert set. Both are harder than the originals.
                      </p>
                    )}
                    {alternativeSets === "iii" && (
                      <p className="setting-help">
                        Standard III replaces the core Standard set. Pursued by
                        the Past starts in play and collects pursuit counters;
                        at 3 more than the number of players, the player who
                        placed the last one is attacked by their nemesis minion
                        or brings their nemesis set in. In Expert, the core
                        Expert set stays.
                      </p>
                    )}
                    {villain.id !== "baron_zemo" && (
                      <>
                        <div className="setting-line">
                          <span>Executive Board</span>
                          <div className="segmented">
                            {[false, true].map((on) => (
                              <button
                                key={String(on)}
                                className={
                                  executiveBoard === on ? "selected" : ""
                                }
                                aria-pressed={executiveBoard === on}
                                onClick={() => setExecutiveBoard(on)}
                              >
                                {on ? "Added" : "Off"}
                              </button>
                            ))}
                          </div>
                        </div>
                        {executiveBoard && (
                          <p className="setting-help">
                            The S.H.I.E.L.D. Executive Board joins the encounter
                            without counting as a modular set. Its three board
                            members start in play with 2 secret counters each,
                            A.I.M. Interference joins the encounter deck, and a
                            board member with 4 secret counters (3 in Expert)
                            joins the villain. With all three on his side, the
                            players lose.
                          </p>
                        )}
                      </>
                    )}
                  </>
                )}
                <div className="setting-line tempo-line">
                  <span>Tempo</span>
                  <div className="segmented">
                    {PACINGS.map((p) => (
                      <button
                        key={p.id}
                        className={pacing === p.id ? "selected" : ""}
                        aria-pressed={pacing === p.id}
                        title={p.text}
                        onClick={() => choosePacing(p.id)}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="setting-help">
                  {PACINGS.find((p) => p.id === pacing)!.text} Decisions always
                  pause.
                </p>
                <div className="setting-line heroic-line">
                  <span>Heroic</span>
                  <div className="segmented">
                    {[0, 1, 2, 3].map((n) => (
                      <button
                        key={n}
                        className={heroic === n ? "selected" : ""}
                        aria-pressed={heroic === n}
                        title={
                          n
                            ? `Each hero is dealt ${n} extra encounter card${n === 1 ? "" : "s"} every villain phase.`
                            : "Standard dealing: one encounter card per hero."
                        }
                        onClick={() => setHeroic(n)}
                      >
                        {n === 0 ? "Off" : n}
                      </button>
                    ))}
                  </div>
                </div>
                {heroic > 0 && (
                  <p className="setting-help">
                    Each hero receives {heroic} extra encounter{" "}
                    {heroic === 1 ? "card" : "cards"} every villain phase.
                  </p>
                )}
                <div className="seed-line">
                  <label>
                    Seed
                    <input
                      id="mission-seed"
                      value={seedText}
                      maxLength={40}
                      placeholder="Optional · same seed, same shuffles"
                      onChange={(e) => setSeedText(e.target.value)}
                    />
                  </label>
                </div>
                <div className="module-label">
                  {selectedModules.map((selected, index) => (
                    <label key={index}>
                      {moduleCount > 1
                        ? `Modular encounter ${index + 1}`
                        : "Modular encounter"}
                      <select
                        aria-label={
                          moduleCount > 1
                            ? `Modular encounter ${index + 1}`
                            : "Modular encounter"
                        }
                        value={selected}
                        onChange={(e) => selectModule(e.target.value, index)}
                      >
                        {scenarioModules(villain.id).map((m) => (
                          <option
                            value={m.id}
                            key={m.id}
                            disabled={
                              index > 0 &&
                              selectedModules.some(
                                (id, slot) => slot !== index && id === m.id,
                              )
                            }
                          >
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  {villain.id === "the_hood" && (
                    <p className="setting-help">
                      Choose seven modular sets. One starts in the encounter
                      deck and the others wait set aside; another one joins the
                      deck each time The Hood or his main scheme advances. His
                      Foul Play discards encounter cards and deals you each one
                      that is not from his own set.
                    </p>
                  )}
                  {villain.id === "venom_goblin" && (
                    <p className="setting-help">
                      Symbiotic Strength is always included. Three Manhattan
                      main schemes gather threat at once; encounter cards affect
                      the one with the glider counter. A completed main scheme
                      becomes a Symbiote environment, and a second one loses the
                      game.
                    </p>
                  )}
                  {villain.id === "spiral" && (
                    <p className="setting-help">
                      Spiral starts Escaped: she cannot take damage, schemes
                      instead of attacking and keeps her threat on the main
                      scheme. Empty The Search for Spiral to reveal the show
                      deck, the Shows of your three modular sets and Cornered!.
                      Cornered, she can be damaged, but each activation gives
                      her a teleport counter until she escapes again. The
                      rulebook uses three MojoMania genre sets; Crime, Fantasy
                      and Horror are preselected.
                    </p>
                  )}
                  {villain.id === "mojo" && (
                    <p className="setting-help">
                      Choose one modular set plus one per hero. They wait set
                      aside and one joins the encounter deck at random. Each
                      time the encounter deck resets the Wheel of Genres stops
                      and brings in another set at the next villain phase; with
                      no set left, a reset loses the game. Mojo puts threat on
                      your identities and allies, and it moves to the main
                      scheme when a character flips or leaves play. The rulebook
                      uses MojoMania genre sets, preselected in order.
                    </p>
                  )}
                  {villain.id === "morlock_siege" && (
                    <p className="setting-help">
                      Seven Marauders are shuffled into a villain deck and only
                      the top one is in play. Rout three of them to win: each
                      defeated Marauder goes under Routed and the next one
                      activates against each of you at once. After three knock
                      counters or a completed first scheme, the Morlocks join
                      you and take the enemies&rsquo; attacks; lose them all and
                      the Mutant Massacre is complete. Military Grade and Mutant
                      Slayers are preselected.
                    </p>
                  )}
                  {villain.id === "on_the_run" && (
                    <p className="setting-help">
                      One random Marauder holds Hope with Hope&rsquo;s Captor.
                      The first time you would defeat it, its hit points reset
                      and the Captor turns Desperate; defeat it again to win.
                      While a Marauder minion is engaged with you, the villain
                      schemes instead of attacking you. Mutant Slayers is always
                      included; Military Grade and Nasty Boys are preselected.
                    </p>
                  )}
                  {villain.id === "stryfe" && (
                    <p className="setting-help">
                      Stryfe reads your hand: while he attacks you he gets +1
                      ATK for each card of your most common card type, and his
                      main scheme gains that much threat from each player after
                      step one of the villain phase. Stryfe&rsquo;s Grasp holds
                      Hope Summers until you clear it or defeat Stryfe; then it
                      becomes the Living Bomb, and Stryfe cannot be defeated
                      until it is gone. Extreme Measures and Mutant Insurrection
                      are preselected.
                    </p>
                  )}
                  {villain.id === "baron_zemo" && (
                    <p className="setting-help">
                      A mole on the S.H.I.E.L.D. Executive Board works for
                      A.I.M. After each player phase, place 2 secret counters on
                      a board member without any to gain 2 evidence cards, and
                      cross out the combinations they rule out. Baron Zemo
                      resets instead of being defeated while masked; accuse a
                      board member when you are ready, then defeat him unmasked.
                      A board member with 4 secret counters (3 in Expert) joins
                      Zemo, and with all three on his side you lose. Scientist
                      Supreme and S.H.I.E.L.D. are preselected.
                    </p>
                  )}
                  {villain.id === "enchantress_villain" && (
                    <p className="setting-help">
                      Each hero starts with a random Hypnotic Gaze. Enchantress
                      and her minions place charm counters on it, and at five it
                      flips to a Trance: your hero becomes Enthralled, and every
                      charm counter after that is threat on the main scheme.
                      Trances and Temptations have Forced Actions, resolved
                      before your turn ends. Defeat the Trickster Magic minions
                      to turn them into allies. Trickster Magic is preselected.
                    </p>
                  )}
                  {villain.id === "god_of_lies" && (
                    <p className="setting-help">
                      Loki, God of Lies stays out of reach while a random Avatar
                      of Loki fights you. An Avatar that would be defeated gains
                      5 shatter counters per hero and flips: the shatter
                      counters wound Loki, and another Avatar takes his place.
                      Minions and side schemes add shatter and synergy counters.
                      Mischief and Mayhem never completes and heroes are never
                      defeated: each places threat on Worlds Collide instead,
                      and at 2 you lose. Single Group Mode; Trickster Magic is
                      preselected.
                    </p>
                  )}
                  {fneMission(villain.id) && (
                    <>
                      <div className="setting-line">
                        <span>Underling</span>
                        <div className="segmented segmented-wrap">
                          {["", ...UNDERLING_IDS].map((id) => (
                            <button
                              key={id || "random"}
                              className={underling === id ? "selected" : ""}
                              aria-pressed={underling === id}
                              onClick={() => setUnderling(id)}
                            >
                              {id
                                ? UNDERLINGS[id as keyof typeof UNDERLINGS].name
                                : "Random"}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="setting-help">
                        {villain.id === "fne_the_getaway"
                          ? "A Fear No Evil mission against the chosen Underling. Out Front, the villain cannot be hurt: damage removes main scheme threat instead, and with no threat left you pull up Alongside and the villain takes 2 damage per hero. Each round that ends with threat adds speed counters, which drive Burning Rubber, Pedestrians and the Escort Vehicle. Cops and Drive are preselected."
                          : villain.id === "fne_stop_the_presses"
                            ? "A Fear No Evil mission against the chosen Underling. Each hero controls a random Daily Bugle support with 3 stamina counters; if one leaves play, or the main scheme completes, you lose. After an undefended attack against you, place 2 threat on the main scheme (3 in Expert) or spend a stamina counter. In alter-ego form, exhaust a Bugle support at the Daily Bugle to give it a stamina counter back. Tombstone and Tracksuit Mafia are preselected."
                            : villain.id === "fne_the_raft_breakout"
                              ? "A Fear No Evil mission against the chosen Underling. The villain holds the Master Key: each hero starts against an escaped Elite Prisoner, and after the villain schemes, its minion boost cards are dealt to you facedown. Every defeated minion takes 1 threat off the breakout (2 for an Elite). The Owl and Tombstone are preselected."
                              : villain.id === "fne_protection_racket"
                                ? "A Fear No Evil mission against the chosen Underling. Each hero protects a shop: one of five main schemes in their own play area (dealt at random in Expert), each with its own Forced Response and a limit of 10 threat. Step one adds the same threat to every main scheme, the villain schemes against the active player's, and if any of them completes or any hero is eliminated, you lose. Disasters and Tracksuit Mafia are preselected."
                                : "A Fear No Evil mission against the chosen Underling. One random Art piece starts on the villain, and the main scheme gains 1 more threat each villain phase for every Art on the villain. Use each Art's Hero Action to take it to your hero, and defend: an undefended attack moves an Art back to the villain. Cops and The Owl are preselected."}
                      </p>
                      {underling === "typhoid_mary" && (
                        <p className="setting-help">
                          Typhoid Mary is never defeated: each time she would
                          be, a damage token goes on Disturbed Psyche and her
                          hit points reset. Clearing Establish Trust adds a
                          threat token and attaches Mary Walker, who keeps her
                          from activating until she takes damage or the round
                          ends. She flips sides as each villain phase ends;
                          three tokens win.
                        </p>
                      )}
                    </>
                  )}
                  {cwScenario(villain.id) && (
                    <>
                      {(
                        [
                          [
                            "Stage 1 scheme",
                            cwSchemeChoices(villain.id)!.stageOne,
                            cwStageOne,
                            setCwStageOne,
                          ],
                          [
                            "Stage 2 scheme",
                            cwSchemeChoices(villain.id)!.stageTwo,
                            cwStageTwo,
                            setCwStageTwo,
                          ],
                        ] as const
                      ).map(([label, codes, value, set]) => (
                        <div className="setting-line" key={label}>
                          <span>{label}</span>
                          <div className="segmented segmented-wrap">
                            {["", ...codes].map((code) => (
                              <button
                                key={code || "random"}
                                className={value === code ? "selected" : ""}
                                aria-pressed={value === code}
                                onClick={() => set(code)}
                              >
                                {code ? card(code).name : "Random"}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      {villain.id === "cw_spider_woman" ? (
                        <p className="setting-help">
                          Civil War in cooperative mode: Spider-Woman is the
                          villain, through stages I and II (III and IV in
                          Expert). A stage 1 and a stage 2 Resistance scheme is
                          played, at random from the Civil War box&apos;s four
                          unless one is chosen; her preconstructed pair is Open
                          Rebellion and Neighborhood Protectors, and with more
                          than one player stage 1 starts with 2 threat per hero.
                          Self-propelled Glide starts in play and Finesse on
                          her: each revealed treachery adds a skill counter (3
                          at most), and her next attack gets +1 ATK for each and
                          removes them. Stages II and IV deal each player an
                          encounter card and cannot be damaged in the phase they
                          arrive. Spider-Man, Defenders and Hell&apos;s Kitchen
                          are preselected.
                        </p>
                      ) : villain.id === "cw_vision" ? (
                        <p className="setting-help">
                          Civil War in cooperative mode, from Synthezoid
                          Smackdown: Vision is the villain, through stages I and
                          II (III and IV in Expert). One of five stage 1 and one
                          of five stage 2 Resistance schemes is played; his
                          preconstructed pair is Protect Secret Identities and
                          Expose Overreach, and with more than one player stage
                          1 starts with 2 threat per hero. Just Passing Through
                          starts in play and his mass form attachment on him,
                          Dense side up (+1 ATK); after step 1 of every villain
                          phase it flips to Intangible (+1 SCH, 1 less damage
                          from each hit) and back. After a basic attack against
                          him, spend the resources Solar Gem or his Cape shows
                          to discard it and flip his mass form. Stages II and IV
                          deal each player an encounter card and cannot be
                          damaged in the phase they arrive. Young Avengers,
                          Scarlet Twins and Moon Knight are preselected.
                        </p>
                      ) : villain.id === "cw_she_hulk" ? (
                        <p className="setting-help">
                          Civil War in cooperative mode, from Synthezoid
                          Smackdown: She-Hulk is the villain, through stages I
                          and II (III and IV in Expert). One of five stage 1 and
                          one of five stage 2 Registration schemes is played;
                          her preconstructed pair is Enforce the Law and Mighty
                          Avengers, and with more than one player stage 1 starts
                          with 2 threat per hero. Legal Practice starts in play
                          and Superhuman Strength on her, giving her next attack
                          overkill. Each alter-ego that changes to hero form
                          takes 1 damage, and only Legal Practice&apos;s own
                          response (exhaust your identity after changing to
                          alter-ego form) removes its threat. Stages II and IV
                          deal each player an encounter card and cannot be
                          damaged in the phase they arrive. S.H.I.E.L.D. Ops,
                          Thunderbolts and Taskmaster are preselected.
                        </p>
                      ) : villain.id === "cw_captain_america" ? (
                        <p className="setting-help">
                          Civil War in cooperative mode: Captain America is the
                          villain, through stages I and II (III and IV in
                          Expert). A stage 1 and a stage 2 Resistance scheme is
                          played, at random from the Civil War box&apos;s four
                          unless one is chosen; his preconstructed pair is
                          Gathering Support and Secret Avengers, and with more
                          than one player stage 1 starts with 2 threat per hero.
                          Fearless Determination starts in play and Cap&apos;s
                          Shield on him: it gives him a tough status card and
                          retaliate 1 whenever it attaches to him, and a hero
                          whose basic attack damages him takes it. Stages II and
                          IV deal each player an encounter card and cannot be
                          damaged in the phase they arrive. New Avengers, Secret
                          Avengers and Namor are preselected.
                        </p>
                      ) : villain.id === "cw_captain_marvel" ? (
                        <p className="setting-help">
                          Civil War in cooperative mode: Captain Marvel is the
                          villain, through stages I and II (III and IV in
                          Expert). A stage 1 and a stage 2 Registration scheme
                          is played, at random from the Civil War box&apos;s
                          four unless one is chosen; her preconstructed pair is
                          S.H.I.E.L.D. Recruits and Hunting Rebel Heroes, and
                          with more than one player stage 1 starts with 2 threat
                          per hero. Alpha Flight Station starts in play and
                          Energy Channel on her: each attack against her adds an
                          energy counter, and at 4 she spends them to attack
                          that character with overkill. Several of her cards
                          punish Unregistered identities. Stages II and IV deal
                          each player an encounter card and cannot be damaged in
                          the phase they arrive. Cape-Killer, Martial Law and
                          Heroes for Hire are preselected.
                        </p>
                      ) : (
                        <p className="setting-help">
                          Civil War in cooperative mode: Iron Man is the
                          villain, through stages I and II (III and IV in
                          Expert). A stage 1 and a stage 2 Registration scheme
                          is played, at random from the Civil War box&apos;s
                          four unless one is chosen; with more than one player
                          stage 1 starts with 2 threat per hero. Stark Tower and
                          an Iron Man attachment start in play, and each Tech
                          attachment gives him +1 SCH: after a basic attack
                          against him, spend the resources an attachment shows
                          to discard it. Stages II and IV deal each player an
                          encounter card and cannot be damaged in the phase they
                          arrive. Mighty Avengers, The Initiative and Maria Hill
                          are preselected.
                        </p>
                      )}
                    </>
                  )}
                  {villain.id === "fne_kingpin" && (
                    <p className="setting-help">
                      Kingpin cannot be damaged until the heroes garner Public
                      Support: each defeated minion adds a support counter, and
                      with 2 per hero plus 2 as a villain phase begins he flips,
                      the main scheme advances to Endgame and he can be fought.
                      Each hero starts against their nemesis minion. The
                      King&apos;s Gambit&apos;s Hero Action removes 5 threat (4
                      in Expert) but reveals a minion. Tombstone and Tracksuit
                      Mafia are preselected.
                    </p>
                  )}
                  {villain.id === "thunderbolts" && (
                    <p className="setting-help">
                      Choose one modular set with an Elite Thunderbolt, plus one
                      more for each hero. Each hero faces one of those
                      Thunderbolts at setup, and the last one waits on
                      Thunderbolt Backup, swapping in for the most-damaged
                      Thunderbolt at the end of each round. Citizen V cannot be
                      defeated until one Thunderbolt per hero is in the victory
                      display, and he heals instead of activating against a hero
                      engaged with a Thunderbolt.
                    </p>
                  )}
                  {villain.id === "modok" && (
                    <p className="setting-help">
                      Four Inhumans are locked in the Holding Cell deck, each
                      Holding Cell with 2 lock counters per player. Remove the
                      locks with each Holding Cell&apos;s Hero Action, by
                      defeating Adaptoids, or by knocking M.O.D.O.K. to 0: with
                      a Holding Cell in play he resets instead and 2 locks come
                      off. Each freed Inhuman fights beside you; with every
                      Inhuman free, defeat M.O.D.O.K. to win. Each completed
                      main scheme brings in another Adaptoid upgrade, and the
                      last one loses the game. Scientist Supreme is preselected.
                    </p>
                  )}
                  {villain.id === "batroc" && (
                    <p className="setting-help">
                      Batroc cannot be defeated: when he would be, his hit
                      points reset and 6 threat comes off the main scheme. Win
                      by removing every threat from each stage: break into the
                      embassy, free the Rescued Captives, then escape with at
                      least one of them. Alert Level rises as characters fall
                      and Batroc attacks; at 4 threat per player it flips to
                      High, and on High it loses the game. A.I.M. Science and
                      Batroc&apos;s Brigade are preselected.
                    </p>
                  )}
                  {villain.id === "black_widow_villain" && (
                    <p className="setting-help">
                      Whenever a hero or ally attacks Black Widow, she removes 1
                      threat from her main scheme and the attacking player
                      discards the top encounter card and resolves its
                      Preparation before the attack: her gadgets, her A.I.M.
                      guards or a trick that stops the attack. Each villain
                      phase her scheme gains threat equal to her stage per
                      player. Each player starts with a minion from the
                      encounter deck engaged with them. A.I.M. Abduction and
                      A.I.M. Science are preselected.
                    </p>
                  )}
                  {villain.id === "en_sabah_nur" && (
                    <p className="setting-help">
                      Apocalypse begins in his Biomorph form and shifts to his
                      Cyberpath or Giant form when his Superpower cards say so.
                      A form change keeps his damage, statuses and attachments
                      and resolves the new form&rsquo;s Forced Response. After
                      step one of each villain phase his main scheme gains a
                      power counter, and the fourth digs a Superpower card out
                      of the encounter deck. Each player starts with a facedown
                      encounter card. Celestial Tech and Clan Akkaba are
                      preselected; with Clan Akkaba, Ancient Ritual starts in
                      play.
                    </p>
                  )}
                  {villain.id === "dark_beast" && (
                    <p className="setting-help">
                      The Savage Land, Genosha and Blue Moon sets are set aside.
                      Each stage of Dark Beast reveals one of their Setting
                      environments at random and shuffles the rest of its set
                      into the encounter deck; stages II and III also deal each
                      player an encounter card. Only one Setting stays in play,
                      and its Special ability resolves for you whenever he
                      attacks you. In Expert, High-Tech Goggles start attached
                      to him. Dystopian Nightmare is preselected.
                    </p>
                  )}
                  {villain.id === "apocalypse" && (
                    <p className="setting-help">
                      Each time The Age of Apocalypse is completed, its threat
                      is removed and a stronger Apocalypse rises; the scheme
                      completes at his printed hit points per player, and once
                      Apocalypse (IV) completes it you lose. At 0 hit points he
                      heals and the scheme loses that much threat instead. Clear
                      Heart of the Empire, The Towering Citadel and The
                      Tyrant&rsquo;s Throne, each locked while a Prelate is in
                      play, to attach No Longer Worthy; then defeat him to win.
                      Dark Riders and Infinites are preselected.
                    </p>
                  )}
                  {villain.id === "four_horsemen" && (
                    <p className="setting-help">
                      War, Famine, Pestilence and Death enter play in a random
                      row. Only the Horseman with the active counter activates,
                      and the counter moves to the next one after each villain
                      activation. Each Horseman resolves his Forced Response
                      after attacking you while he has hit points, and none of
                      them is defeated while another still has any. Dystopian
                      Nightmare and Hounds are preselected.
                    </p>
                  )}
                  {villain.id === "unus" && (
                    <p className="setting-help">
                      Gene Pool starts in play with 4 threat. It gains 3 threat
                      whenever an ally is defeated by anything other than
                      consequential damage, and 1 after step one of each villain
                      phase. At 3, 6 and 9 threat Unus gains retaliate 1,
                      stalwart and an amplify icon, and each Infinite Soldier
                      gains quickstrike, surge and 3 hit points. The Infinites
                      set is always included; Dystopian Nightmare is
                      preselected.
                    </p>
                  )}
                  {villain.id === "mister_sinister" && (
                    <p className="setting-help">
                      Sinister&rsquo;s plan runs through two of three random
                      stage 2 schemes, each attaching a superpower from a
                      set-aside set. Every status card placed on him puts threat
                      on the main scheme, and once Sinister Ends is reached he
                      attacks Hope Summers instead of you. You lose if she
                      leaves play. Nasty Boys is preselected.
                    </p>
                  )}
                  {villain.id === "juggernaut" && (
                    <p className="setting-help">
                      Juggernaut gets +1 ATK for each momentum counter, and his
                      Helmet keeps him stalwart until you spend 3 resources of
                      one type to knock it off. His main scheme never ends the
                      game: when completed it resets and he attacks each player.
                      Hope Summers fights beside the first player, and you lose
                      if she leaves play. Black Tom Cassidy is preselected.
                    </p>
                  )}
                  {villain.id === "magog" && (
                    <p className="setting-help">
                      MaGog cannot be defeated: each time he would be, his hit
                      points reset, The Challengers gain ratings counters and
                      each player is dealt an encounter card. At 5 ratings
                      counters per player a crowd flips to its Cheering side; at
                      10 per player there, The Challengers win you the game and
                      The Champion loses it. A completed main scheme only wows
                      The Champion. The rulebook adds one random MojoMania genre
                      set; Crime is preselected.
                    </p>
                  )}
                  {villain.id === "sinister_six" && (
                    <p className="setting-help">
                      No modular set: Guerrilla Tactics and the Standard set
                      join the Sinister Six. One more villain than players
                      starts in play; defeated villains are set aside and can
                      ambush you again. Win only by escaping through the Light
                      at the End.
                    </p>
                  )}
                  {villain.id === "mysterio" && (
                    <p className="setting-help">
                      Personal Nightmare is always included. Mysterio shuffles
                      encounter cards into your deck; when you would draw or
                      discard one, it is dealt to you facedown and you draw
                      another card. His Illusion boosts end up among your own
                      cards.
                    </p>
                  )}
                  {villain.id === "venom" && (
                    <p className="setting-help">
                      Symbiotic Strength is always included. Each attack that
                      damages Venom leaves a facedown boost card on your
                      identity, and they all join his next activation against
                      you. The Bell Tower can soak attacks as chime counters;
                      once it rings, Venom takes more damage.
                    </p>
                  )}
                  {villain.id === "sandman" && (
                    <p className="setting-help">
                      City in Chaos is always included. City Streets starts with
                      4 sand counters; each Surging Sands adds one and discards
                      that many encounter cards, and every acceleration token
                      deals the first player 3 indirect damage.
                    </p>
                  )}
                  {villain.id === "the_wrecking_crew" && (
                    <p className="setting-help">
                      No modular sets: Wrecker, Thunderball, Piledriver and
                      Bulldozer each bring their own encounter deck and side
                      scheme. Standard uses their A sides, Expert their B sides.
                      Only the villain with the active counter activates and
                      deals encounter cards, but you can attack or thwart any of
                      them. Defeat all four to win.
                    </p>
                  )}
                  {villain.id === "infiltrate_the_museum" && (
                    <p className="setting-help">
                      Every card discarded from play goes into The Collection
                      instead; with 5 cards per player there, you lose. Use the
                      main scheme's Hero Action once per round to free a
                      collected card. Galactic Artifacts is always included;
                      Menagerie Medley is the recommended modular set.
                    </p>
                  )}
                  {villain.id === "ronan" && (
                    <p className="setting-help">
                      The first player starts with the Power Stone; Ronan gets
                      an additional boost card against whoever holds it, and
                      once he takes it the final scheme cannot lose threat. The
                      Kree Command Ship lets the first player exhaust the Milano
                      to cancel a revealed treachery. Power Stone and Ship
                      Command are always included; Kree Militants is the
                      recommended modular set.
                    </p>
                  )}
                  {villain.id === "ebony_maw" && (
                    <p className="setting-help">
                      Every player starts with a Spell in their play area. Each
                      time Ebony Maw activates against you, every Spell of yours
                      loses an invocation counter, and a Spell without counters
                      goes off. Black Order and Armies of Titan are the
                      recommended modular sets.
                    </p>
                  )}
                  {villain.id === "loki" && (
                    <p className="setting-help">
                      Loki has five different villain cards: one is in play, the
                      rest wait set aside, and they trade places at random.
                      Defeat two Lokis in Standard, three in Expert or four in
                      Heroic before All Hail King Loki is complete. Loki wears
                      the Infinity Gauntlet, so each time he activates against
                      you every Infinity Stone in play resolves against you. The
                      Infinity Gauntlet set is always included; Enchantress and
                      Frost Giants are the recommended modular sets.
                    </p>
                  )}
                  {villain.id === "hela" && (
                    <p className="setting-help">
                      Odin starts as Hela's captive on the main scheme. While he
                      is captive, defeating Hela only flips her to her Wounded
                      side, which cannot be defeated until a side scheme falls.
                      Fight through Gnipahellir, Gjallerbru and the Hall of
                      Nastrond, each guarded by a minion, to free Odin, then
                      defeat her Mystic side. If Odin leaves play, you lose.
                      Legions of Hel and Frost Giants are the recommended
                      modular sets.
                    </p>
                  )}
                  {villain.id === "thanos" && (
                    <p className="setting-help">
                      Thanos wears the Infinity Gauntlet. Each time he activates
                      against you, every Infinity Stone in play resolves its
                      Special ability against you, or the next Stone enters play
                      if none is there. While Sanctuary stands, player cards
                      cannot damage him; defeat it and spend physical resources
                      to hurt him. The Infinity Gauntlet set is always included;
                      Black Order and Children of Thanos are the recommended
                      modular sets.
                    </p>
                  )}
                  {villain.id === "tower_defense" && (
                    <p className="setting-help">
                      Proxima Midnight and Corvus Glaive each have their own
                      main scheme. Only the villain whose scheme holds Focused
                      Defense activates, and Focused Defense moves after every
                      player phase. Attack and thwart either side: the villains
                      fall only together. A completed main scheme damages
                      Avengers Tower or deals you encounter cards, and you lose
                      when the damaged Tower falls. Armies of Titan is the
                      recommended modular set.
                    </p>
                  )}
                  {villain.id === "nebula" && (
                    <p className="setting-help">
                      Whenever Nebula activates against you, every Technique
                      attached to her resolves its Special ability before some
                      are discarded. Each evasion counter on Nebula's Ship adds
                      1 threat per player each villain phase; the first player
                      can exhaust the Milano and spend resources to remove them.
                      Power Stone and Ship Command are always included; Space
                      Pirates is the recommended modular set.
                    </p>
                  )}
                  {villain.id === "escape_the_museum" && (
                    <p className="setting-help">
                      Collector cannot be defeated: at 0 hit points he flips,
                      removes 3 threat per player and recovers when the round
                      ends. Remove every threat from each main scheme stage to
                      advance and win. Library Labyrinth removes 5 threat once
                      per round for a facedown encounter card; the Milano joins
                      you at stage 2. Galactic Artifacts and Ship Command are
                      always included.
                    </p>
                  )}
                  {villain.id === "brotherhood_of_badoon" && (
                    <p className="setting-help">
                      The first player controls the Milano: exhaust it for a
                      wild resource, or to remove 3 threat with a First Player
                      Action. Badoon schemes charge the Badoon Ship; at 4
                      barrage counters it deals 2 indirect damage to each
                      player. Ship Command is always included; Band of Badoon is
                      the recommended modular set.
                    </p>
                  )}
                  {villain.id === "red_skull" && (
                    <p className="setting-help">
                      Side schemes have their own deck. Reveal one each villain
                      phase; each side scheme in play increases Red Skull's
                      attack. Defeat the Red House to damage him. Hydra Assault
                      and Hydra Patrol are the recommended modular sets.
                    </p>
                  )}
                  {villain.id === "zola" && (
                    <p className="setting-help">
                      Hydra Prison captures hero-specific allies. Test counters
                      build on the main scheme; at three counters, Zola brings
                      another minion into play. Under Attack is the recommended
                      modular set.
                    </p>
                  )}
                  {villain.id === "absorbing_man" && (
                    <p className="setting-help">
                      Absorbing Man gains traits from the current environment.
                      At five delay counters, undefended attacks become more
                      dangerous. Hydra Patrol is the recommended modular set.
                    </p>
                  )}
                  {villain.id === "crossbones" && (
                    <p>
                      Choose three different modular sets. Hydra Assault, Weapon
                      Master and Legions of Hydra are recommended. Experimental
                      Weapons has its own four-card deck; one weapon starts
                      attached to Crossbones.
                    </p>
                  )}
                  {villain.id === "master_mold" && (
                    <p>
                      Sentinels is included with this scenario. Choose one
                      additional modular set; Zero Tolerance is recommended.
                    </p>
                  )}
                  {villain.id === "mansion_attack" && (
                    <p>
                      Brotherhood is included with this scenario. Choose one
                      additional modular set; Mystique is recommended. Defeat
                      two villains in Standard or three in Expert before two
                      rooms are completed.
                    </p>
                  )}
                  {villain.id === "project_wideawake" && (
                    <>
                      <p>
                        Zero Tolerance is included with this scenario. Choose
                        one additional modular set; Sentinels is recommended.
                      </p>
                      <details className="capture-setup">
                        <summary>Starting captures</summary>
                        <p>
                          We recommend {recommendedSenatorDamage} facedown{" "}
                          {recommendedSenatorDamage === 1 ? "card" : "cards"}{" "}
                          for the whole team. Choose which decks contribute
                          before opening hands are drawn, or choose zero for an
                          easier start.
                        </p>
                        {team.map((seat, index) => (
                          <label className="seed-field" key={seat.heroId}>
                            Starting captures for{" "}
                            {HEROES.find((h) => h.id === seat.heroId)!.name}
                            <input
                              type="number"
                              min={0}
                              max={team.length + 2}
                              step={1}
                              value={captureAllocation[index] || ""}
                              placeholder={String(
                                index === 0 ? recommendedSenatorDamage : 0,
                              )}
                              onChange={(event) => {
                                const value = event.target.value;
                                const next = [...captureAllocation];
                                next[index] = value;
                                const total = team.reduce(
                                  (sum, _, i) =>
                                    sum +
                                    (next[i]
                                      ? Number(next[i])
                                      : i === 0
                                        ? recommendedSenatorDamage
                                        : 0),
                                  0,
                                );
                                if (
                                  (value === "" ||
                                    (Number.isInteger(Number(value)) &&
                                      Number(value) >= 0 &&
                                      Number(value) <= team.length + 2)) &&
                                  total <= team.length + 2
                                )
                                  setCaptureAllocation(next);
                              }}
                            />
                          </label>
                        ))}
                        <p role="status">
                          {resolvedCaptureAllocation.reduce(
                            (sum, n) => sum + n,
                            0,
                          )}{" "}
                          starting captures · loss at {team.length + 3}.
                          {!captureSetupValid &&
                            " Choose fewer starting captures before starting the mission."}
                        </p>
                      </details>
                    </>
                  )}
                  {villain.id === "sabretooth" && (
                    <>
                      <details>
                        <summary>Robert Kelly setup</summary>
                        <p>
                          Keep the recommended {recommendedSenatorDamage}{" "}
                          starting damage, or adjust the challenge.
                        </p>
                        <label className="seed-field">
                          Robert Kelly starting damage
                          <input
                            type="number"
                            min={0}
                            max={8}
                            step={1}
                            value={senatorDamage}
                            placeholder={`Recommended: ${recommendedSenatorDamage}`}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (
                                value === "" ||
                                (Number.isInteger(Number(value)) &&
                                  Number(value) >= 0 &&
                                  Number(value) <= 8)
                              )
                                setSenatorDamage(value);
                            }}
                          />
                        </label>
                      </details>
                    </>
                  )}
                </div>
              </div>
              <div className="mission-team-summary">
                {team.map((p, i) => (
                  <div className="mission-loadout" key={p.heroId}>
                    <span className="seat-number">0{i + 1}</span>
                    <span>
                      <b>{HEROES.find((h) => h.id === p.heroId)!.name}</b>
                      <small>
                        {p.heroId === "warlock"
                          ? "Four chosen aspects"
                          : ASPECTS.find((a) => a.id === p.aspect)?.name}{" "}
                        ·{" "}
                        {deckSizeFor(
                          p.deckCards || deckCodes(p.heroId, p.aspect),
                        )}
                        -card deck
                      </small>
                    </span>
                    <CheckCircle size={19} weight="fill" />
                  </div>
                ))}
                <div className="scaling-summary">
                  <span>
                    <Heart size={16} />
                    {villain.id === "mansion_attack"
                      ? `${difficulty === "expert" ? 3 : 2} villains to defeat`
                      : villain.id === "god_of_lies"
                        ? `${(card("55029a").health! + (difficulty === "expert" ? 2 : 0)) * team.length} Avatar HP · Loki ${card(GOD_OF_LIES_LOKI).health! * team.length}`
                        : cwScenario(villain.id)
                          ? `${card(cwPreviewCode(villain.id, difficulty === "expert")!).health! * team.length} villain HP`
                          : fneMission(villain.id) && !underling
                            ? "Underling HP varies"
                            : `${card((fneMission(villain.id) && underling ? UNDERLINGS[underling as keyof typeof UNDERLINGS].codes : villain.codes)[difficulty === "expert" ? 1 : 0]).health! * team.length} villain HP`}
                  </span>
                  <span>
                    <Target size={16} />
                    {villain.id === "mansion_attack"
                      ? `${7 * team.length} room threat limit`
                      : card(villain.schemes[0]).threat
                        ? `${card(villain.schemes[0]).threat! * team.length} threat limit`
                        : "No threat limit"}
                  </span>
                </div>
              </div>
              <button
                id="start-btn"
                className="primary-button start-button"
                disabled={
                  villain.id === "project_wideawake" && !captureSetupValid
                }
                onClick={() => startRequest()}
              >
                <Play size={17} weight="fill" /> START MISSION{" "}
                <ArrowRight size={20} />
              </button>
              {villain.id === "project_wideawake" && !captureSetupValid && (
                <p className="setting-help" role="alert">
                  Reduce the starting captures before starting this mission. The
                  team loses at {team.length + 3} facedown cards.
                </p>
              )}
              <span className="save-note">
                <ShieldCheck size={13} />
                {storageError && !gameOwner
                  ? "Saving is unavailable on this device."
                  : "Your progress saves automatically."}
              </span>
            </section>
          </div>
          {(account.session || account.loadError) &&
            !account.session?.user &&
            guestHistory.length > 0 && (
              <section className="recent-missions" aria-label="Recent missions">
                <div>
                  <span className="small-label">ON THIS DEVICE</span>
                  <h2>
                    RECENT MISSIONS{" "}
                    <span>
                      {guestHistory.filter((r) => r.outcome === "won").length} /{" "}
                      {guestHistory.length} won
                    </span>
                  </h2>
                  <button
                    className="text-button"
                    onClick={() => setRecordsOpen(true)}
                  >
                    View all results <ArrowRight size={15} />
                  </button>
                </div>
                <ol>
                  {guestHistory.slice(0, 5).map((r) => (
                    <li key={r.id} className={r.outcome}>
                      <b>{r.outcome === "won" ? "WIN" : "LOSS"}</b>
                      <span>
                        {r.heroes
                          .map(
                            (p) => HEROES.find((h) => h.id === p.heroId)?.name,
                          )
                          .join(", ")}{" "}
                        vs {VILLAINS.find((v) => v.id === r.villainId)?.name}
                        <small>
                          {r.difficulty}
                          {r.heroic ? ` · Heroic ${r.heroic}` : ""} · {r.round}{" "}
                          round{r.round === 1 ? "" : "s"} ·{" "}
                          {new Date(r.date).toLocaleDateString()}
                        </small>
                      </span>
                      <button
                        className="text-button"
                        title="Load this mission's team, decks, modular set and seed"
                        onClick={() => loadResult(r)}
                      >
                        Replay <ArrowRight size={14} />
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          <section className="field-guide">
            <div>
              <BookOpen size={29} />
              <span className="small-label">YOUR MISSION, AT A GLANCE</span>
              <h2>
                GREAT POWER.
                <br /> YOUR CALL.
              </h2>
              <button className="text-button" onClick={() => setHelp(true)}>
                Read the field guide <ArrowUpRight size={17} />
              </button>
            </div>
            <article>
              <Fist size={28} />
              <h3>Take down the villain.</h3>
              <p>
                Fight through both villain stages. Your cards and allies are
                your greatest weapons.
              </p>
            </article>
            <article>
              <Target size={28} />
              <h3>Keep the city safe.</h3>
              <p>
                Remove threat before the main scheme completes. Every turn is a
                balancing act.
              </p>
            </article>
            <article>
              <ArrowsClockwise size={28} />
              <h3>Embrace both identities.</h3>
              <p>
                Switch between hero and alter-ego to fight, recover, and use
                your unique abilities.
              </p>
            </article>
          </section>
          <section
            className="official-resources"
            aria-labelledby="official-resources-title"
          >
            <div className="official-resources-heading">
              <BookOpen size={26} weight="duotone" />
              <div>
                <span className="small-label">FROM THE ORIGINAL CREATORS</span>
                <h2 id="official-resources-title">
                  THE GAME BEHIND THE HEROES.
                </h2>
              </div>
            </div>
            <nav aria-label="Official Marvel Champions resources">
              <a
                href="https://images-cdn.fantasyflightgames.com/filer_public/ab/be/abbef836-d5ef-4241-b2bd-1062df73f367/mvc01_learn_to_play_eng-compressed.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                <BookOpen size={21} />
                <span>
                  <b>Learn to Play</b>
                  <small>Official introductory rulebook · PDF</small>
                </span>
                <ArrowUpRight size={18} />
              </a>
              <a
                href="https://www.fantasyflightgames.com/en/products/marvel-champions-the-card-game/#support-section"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ListBullets size={21} />
                <span>
                  <b>Official rules &amp; updates</b>
                  <small>Rules Reference and current rulings · FFG</small>
                </span>
                <ArrowUpRight size={18} />
              </a>
              <a
                href="https://www.fantasyflightgames.com/en/products/marvel-champions-the-card-game/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Cards size={21} />
                <span>
                  <b>Discover the original game</b>
                  <small>Marvel Champions: The Card Game · FFG</small>
                </span>
                <ArrowUpRight size={18} />
              </a>
            </nav>
            <p className="fan-project-note">
              <strong>An unofficial fan project.</strong> Made out of love for
              Marvel Champions. This project is not affiliated with, endorsed
              by, or sponsored by Marvel, Fantasy Flight Games, or Asmodee. Card
              artwork, characters, names, and game content belong to their
              respective owners. Support the creators by playing the original
              tabletop game.
            </p>
          </section>
          <footer className="footer">
            <span>Built for the love of the game.</span>
            <span>
              Unofficial fan project · © Marvel / Fantasy Flight Games
            </span>
            <a
              href="https://marvelcdb.com/api/"
              target="_blank"
              rel="noreferrer"
            >
              Card data by MarvelCDB <ArrowUpRight size={12} />
            </a>
          </footer>
        </main>
      )}
      {screen === "collection" && (
        <Collection
          onInspect={(code) => setInspect({ code })}
          onCompare={setComparison}
          renderCard={(code) => <CardImage code={code} lazy />}
        />
      )}
      {screen === "online" && (
        <OnlineTable
          online={online}
          setup={currentSetup()}
          pacing={pacing}
          onTeamSize={setTeamSize}
          onHome={() => setScreen("lobby")}
        >
          {(view, myTurn) => {
            const area = view.game;
            return (
              <>
                <Tabletop
                  game={area}
                  onlineView={view}
                  saveLabel={
                    online.offline
                      ? "Reconnecting…"
                      : "Saved in the shared room"
                  }
                  send={online.send}
                  inspect={setInspect}
                  logOpen={logOpen}
                  onEnd={() => online.send({ type: "END_TURN" })}
                  onHome={() => setScreen("lobby")}
                  onHelp={() => setHelp(true)}
                  pacing={pacingOf(area)}
                  onPacing={(pacing) =>
                    online.send({ type: "SET_PACING", pacing })
                  }
                  canUndo={false}
                  onUndo={() => undefined}
                />
                {myTurn &&
                  area.phase === "mulligan" &&
                  !area.review &&
                  !area.prompt && (
                    <CardSelection
                      key={area.activePlayerId}
                      title={`${HEROES.find((h) => h.id === area.heroId)!.name} · opening hand`}
                      text="Keep the cards you want. Select any cards to replace once before your first turn."
                      pieces={area.player.hand}
                      min={0}
                      max={area.player.hand.length}
                      mode="mulligan"
                      onConfirm={(ids) =>
                        online.send({ type: "MULLIGAN", ids })
                      }
                    />
                  )}
                {myTurn && area.prompt && !area.review && (
                  <Decision
                    key={view.revision}
                    game={area}
                    send={online.send}
                    inspect={setInspect}
                    covered={!!inspect}
                  />
                )}
              </>
            );
          }}
        </OnlineTable>
      )}
      {screen === "game" && game && (
        <Tabletop
          game={game}
          saveLabel={
            gameOwner
              ? missionSync.status === "saved"
                ? "Progress saved to your account"
                : missionSync.status === "error"
                  ? "Account save needs attention"
                  : "Saving to your account…"
              : storageError
                ? "Device save needs attention"
                : "Progress saved on this device"
          }
          send={send}
          inspect={setInspect}
          logOpen={logOpen}
          onEnd={() =>
            game.playerCount > 1 ? send({ type: "END_TURN" }) : setEndTurn(true)
          }
          onHome={() => setScreen("lobby")}
          onHelp={() => setHelp(true)}
          pacing={pacingOf(game)}
          onPacing={choosePacing}
          canUndo={history.past.length > 0}
          onUndo={() => restore("undo")}
          onRedo={history.future.length > 0 ? () => restore("redo") : undefined}
          coach={
            tutorialMissionId === game.accountMission?.id ? (
              <TutorialCoach
                key={tutorialMissionId}
                game={game}
                onClose={() => {
                  saveTutorial(null);
                  setTutorialMissionId(null);
                }}
              />
            ) : (
              bots.bar
            )
          }
        />
      )}
      {screen === "match" &&
        match &&
        (() => {
          const team = competitiveActiveTeam(match);
          const answering = competitiveAnsweringTeam(match);
          const area = match.areas[team];
          const other = (1 - team) as 0 | 1;
          if (matchHandoff !== null && !match.result)
            return (
              <MatchHandoff
                team={matchHandoff}
                onReady={() => setMatchHandoff(null)}
              />
            );
          return (
            <div className="match-screen">
              <MatchBanner
                match={match}
                viewingOther={matchViewOther}
                onToggleView={() => setMatchViewOther((v) => !v)}
              />
              {matchViewOther ? (
                <AreaSummary
                  area={match.areas[other]}
                  title={`${competitiveTeamName(other)} game area`}
                />
              ) : answering !== team ? (
                <>
                  <AreaSummary
                    area={area}
                    title={`${competitiveTeamName(team)} game area`}
                  />
                  {area.review && (
                    <button
                      className="primary-button"
                      onClick={() => sendMatch({ type: "PROCEED" })}
                    >
                      Continue
                    </button>
                  )}
                </>
              ) : (
                <Tabletop
                  game={area}
                  saveLabel="Match saved on this device"
                  send={sendMatch}
                  inspect={setInspect}
                  logOpen={logOpen}
                  onEnd={() =>
                    area.playerCount > 1
                      ? sendMatch({ type: "END_TURN" })
                      : setMatchEndTurn(true)
                  }
                  onHome={() => setScreen("lobby")}
                  onHelp={() => setHelp(true)}
                  pacing={pacingOf(area)}
                  onPacing={(pacing) =>
                    sendMatch({ type: "SET_PACING", pacing })
                  }
                  canUndo={false}
                  onUndo={() => undefined}
                />
              )}
              {!matchViewOther &&
                area.phase === "mulligan" &&
                !area.review &&
                !area.prompt && (
                  <CardSelection
                    key={`match-${team}-${area.activePlayerId}`}
                    title={`${competitiveTeamName(team)} · ${HEROES.find((h) => h.id === area.heroId)!.name} · opening hand`}
                    text="Keep the cards you want. Select any cards to replace once before your first turn."
                    pieces={area.player.hand}
                    min={0}
                    max={area.player.hand.length}
                    mode="mulligan"
                    onConfirm={(ids) => sendMatch({ type: "MULLIGAN", ids })}
                  />
                )}
              {!matchViewOther && area.prompt && !area.review && (
                <Decision
                  key={`match-${team}-${area.prompt.title}-${area.prompt.kind}-${area.nextId}`}
                  game={area}
                  send={sendMatch}
                  inspect={setInspect}
                  covered={!!inspect}
                />
              )}
              {matchEndTurn && (
                <CardSelection
                  title="Ready for the other team?"
                  text={`Choose any cards to discard, then draw up to your ${handSize(area)}-card hand size. The ${competitiveTeamName(other).toLowerCase()} team plays its phase next.`}
                  pieces={area.player.hand.filter(mtsCampaignCanChooseDiscard)}
                  handCount={area.player.hand.length}
                  handLimit={handSize(area)}
                  enraged={hulkTurnEnds(area).length > 0}
                  min={Math.min(
                    area.player.hand.filter(mtsCampaignCanChooseDiscard).length,
                    Math.max(0, area.player.hand.length - handSize(area)),
                  )}
                  max={
                    area.player.hand.filter(mtsCampaignCanChooseDiscard).length
                  }
                  onClose={() => setMatchEndTurn(false)}
                  onConfirm={(ids) => {
                    setMatchEndTurn(false);
                    sendMatch({ type: "END_TURN", discard: ids });
                  }}
                  mode="end"
                  handoff="End hero phase"
                />
              )}
              {match.result && (
                <Modal
                  title={
                    match.result.bothLost
                      ? "BOTH TEAMS FALL."
                      : match.result.winner !== undefined
                        ? `${competitiveTeamName(match.result.winner).toUpperCase()} WINS.`
                        : "A TIE."
                  }
                  eyebrow="CIVIL WAR · COMPETITIVE MODE"
                >
                  <p>{match.result.reason}</p>
                  <div className="modal-actions">
                    <button
                      className="primary-button"
                      onClick={() => {
                        setMatch(null);
                        setScreen("lobby");
                      }}
                    >
                      Back to the lobby
                    </button>
                  </div>
                </Modal>
              )}
            </div>
          );
        })()}
      {matchSetup && (
        <Modal
          title="Competitive match"
          eyebrow="CIVIL WAR · COMPETITIVE MODE"
          wide
          onClose={() => setMatchSetup(false)}
        >
          {match && !match.result && (
            <p className="competitive-warning">
              Starting a new match replaces the unfinished {matchTitle(match)}{" "}
              match.
            </p>
          )}
          <CompetitiveSetup
            onStart={(teams) => {
              try {
                const next = newCompetitiveMatch({ teams });
                setMatch(next);
                setMatchSetup(false);
                setMatchViewOther(false);
                setMatchEndTurn(false);
                setMatchHandoff(competitiveAnsweringTeam(next));
                setScreen("match");
              } catch (e) {
                setToast(e instanceof Error ? e.message : String(e));
              }
            }}
          />
        </Modal>
      )}
      {game?.error && <span className="sr-only">{game.error}</span>}
      {screen === "game" &&
        !bots.playing &&
        game?.phase === "mulligan" &&
        !game.review &&
        !game.prompt && (
          <CardSelection
            key={game.activePlayerId}
            title={`${HEROES.find((h) => h.id === game.heroId)!.name} · opening hand`}
            text="Keep the cards you want. Select any cards to replace once before your first turn."
            pieces={game.player.hand}
            min={0}
            max={game.player.hand.length}
            mode="mulligan"
            onConfirm={(ids) => send({ type: "MULLIGAN", ids })}
          />
        )}
      {screen === "game" && !bots.playing && game?.prompt && !game.review && (
        <Decision
          key={`${game.prompt.title}-${game.prompt.kind}-${game.nextId}`}
          game={game}
          send={send}
          inspect={setInspect}
          covered={!!inspect}
        />
      )}
      {endTurn && game && (
        <CardSelection
          title="Ready for the villain?"
          text={`Choose any cards to discard, then draw up to your ${handSize(game)}-card hand size and ready your cards. The villain will ${game.player.form === "hero" ? "attack" : "scheme"}.`}
          pieces={game.player.hand.filter(mtsCampaignCanChooseDiscard)}
          handCount={game.player.hand.length}
          handLimit={handSize(game)}
          enraged={hulkTurnEnds(game).length > 0}
          min={Math.min(
            game.player.hand.filter(mtsCampaignCanChooseDiscard).length,
            Math.max(0, game.player.hand.length - handSize(game)),
          )}
          max={game.player.hand.filter(mtsCampaignCanChooseDiscard).length}
          onClose={() => setEndTurn(false)}
          onConfirm={(ids) => {
            setEndTurn(false);
            send({ type: "END_TURN", discard: ids });
          }}
          mode="end"
        />
      )}
      {recordsOpen && screen === "lobby" && (
        <Modal
          title="Mission records"
          eyebrow={
            account.session?.user
              ? "Account · Last 100 results"
              : "On this device · Last 30 results"
          }
          className="records-modal"
          headingArt={<CityScene name="trophy-room" />}
          onClose={() => setRecordsOpen(false)}
        >
          {account.session || account.loadError ? (
            <MissionRecords
              key={account.session?.user?.id ?? "guest"}
              entries={results}
              awards={awards}
              onChallenge={loadChallenge}
              onReplay={loadResult}
            />
          ) : (
            <p role="status">Loading results…</p>
          )}
        </Modal>
      )}
      {setupLibrary && (
        <Modal
          title="Saved setups"
          eyebrow="MISSION CONTROL"
          className="setup-library"
          onClose={() => setSetupLibrary(false)}
        >
          <SavedSetups
            current={currentSetup()}
            blocked={villain.id === "project_wideawake" && !captureSetupValid}
            onLoad={(preset) => {
              applySetup(preset);
              setSetupLibrary(false);
              setToast(preset.name + " loaded.");
            }}
          />
        </Modal>
      )}
      {contentView && (
        <Modal
          title="All heroes & starter decks"
          wide
          className="content-browser-modal"
          eyebrow="HERO CATALOG"
          onClose={() => setContentView(false)}
        >
          <ContentBrowser
            initialHeroCode={hero.code}
            assignedHeroIds={team
              .filter((_, index) => index !== setupSeat)
              .map((seat) => seat.heroId)}
            onInspect={(code) => setInspect({ code })}
            onChooseHero={(id, selectedAspect, codes, deckName) => {
              const selected = HEROES.find((h) => h.id === id);
              if (selected) {
                const nextAspect =
                  ASPECTS.find((a) => a.id === selectedAspect)?.id ||
                  selected.aspect;
                setTeam((list) =>
                  list.map((seat, index) =>
                    index === setupSeat
                      ? {
                          heroId: id,
                          aspect: nextAspect,
                          ...(codes
                            ? {
                                deckCards: [...codes],
                                deckName,
                                deckOrigin: "source" as const,
                              }
                            : {}),
                        }
                      : seat,
                  ),
                );
                setContentView(false);
              }
            }}
          />
        </Modal>
      )}
      {screen === "collection" && comparison && (
        <Modal
          title="Compare cards"
          eyebrow="CARD LIBRARY"
          wide
          className="comparison-modal"
          hidden={!!inspect}
          onClose={() => setComparison(null)}
        >
          <CompareCards
            codes={comparison}
            inspect={(code) => setInspect({ code })}
          />
        </Modal>
      )}
      {inspect && inspectedCard && (
        <Modal
          title={inspectedCard.name}
          className="card-inspector"
          eyebrow={inHand ? "YOUR HAND" : "CARD DETAILS"}
          onClose={() => setInspect(null)}
        >
          <CardReader
            hand={inspectedHand}
            current={inspect.piece}
            onBrowse={(piece) =>
              setInspect({ ...inspect, code: piece.code, piece })
            }
            reason={inspectedReason}
            cost={
              inspect.hand && inspectedSeat && inspect.piece && !inspectedReason
                ? cardCost(inspectedSeat, inspectedCard, inspect.piece)
                : undefined
            }
            onPlay={
              controlsInspection &&
              inspect.hand &&
              inspectedSeat &&
              inspect.piece
                ? () => {
                    setInspect(null);
                    sendInspected({
                      type: "PLAY",
                      id: inspect.piece!.id,
                      playerId: inspect.playerId,
                    });
                  }
                : undefined
            }
          >
            {inspect.piece?.mariaControlled ? (
              <CardBack kind="hero" />
            ) : (
              <CardImage code={inspect.code} />
            )}
            <div>
              <span className="card-type">
                {[inspectedCard.faction_code, inspectedCard.type_code]
                  .filter(
                    (value, index, all) =>
                      value && all.indexOf(value) === index,
                  )
                  .join(" · ")
                  .replace(/_/g, " ") || "card"}
              </span>
              {!inspect.piece?.mariaControlled && (
                <PrintedStats face={inspectedCard} />
              )}
              {inspectedEnergyForm && (
                <p className="modal-intro" role="status">
                  {inspectedEnergyForm.faceup ? "Faceup" : "Facedown"} energy
                  form. Current energy form: {inspectedEnergyForm.current}.
                  {!inspectedEnergyForm.faceup &&
                    " Its text is inactive while facedown."}
                </p>
              )}
              {(inspect.piece?.accelerationTokens || 0) > 0 && (
                <p className="modal-intro" role="status">
                  Acceleration tokens: {inspect.piece!.accelerationTokens}
                </p>
              )}
              <p className="rules-text">
                {inspectedCard.text ? (
                  <PrintedRules text={inspectedCard.text} />
                ) : inspectedCard.type_code === "resource" ? (
                  "A resource card. Spend it when paying a resource cost."
                ) : (
                  "No printed rules text on this face."
                )}
              </p>
              {handActions.map((action) => (
                <button
                  key={action.id}
                  className="secondary-button"
                  onClick={() => {
                    setInspect(null);
                    sendInspected({
                      type: "ABILITY",
                      id: inspect.piece!.id,
                      action: action.id,
                      playerId: inspect.playerId,
                    });
                  }}
                >
                  {action.label}
                </button>
              ))}
              <KeywordGuide text={inspectedCard.text} onLookUp={lookUpRule} />
              <div className="inspect-resources">
                <ResourceIcons
                  items={
                    inHand && inspectedSeat && inspect.piece
                      ? resourcesFor(inspectedSeat, inspect.piece)
                      : resources(inspectedCard)
                  }
                />
                <span>{inspectedCard.traits}</span>
              </div>
              {!inspect.piece?.mariaControlled && (
                <>
                  {inspectedCard.errata && (
                    <p className="hint">
                      Updated card text ·{" "}
                      <a
                        className="text-link"
                        href={inspectedCard.errata.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {inspectedCard.errata.reference}
                      </a>
                      . The card image shows the original printing.
                    </p>
                  )}
                  <ProductSource code={inspect.code} />
                  <a
                    className="text-link"
                    href={`https://marvelcdb.com/card/${inspect.code}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on MarvelCDB <ArrowUpRight size={15} />
                  </a>
                </>
              )}
            </div>
          </CardReader>
        </Modal>
      )}
      {deckView && (
        <Modal
          title={`${hero.name} / ${chosenAspects.map((value) => ASPECTS.find((a) => a.id === value)?.name).join(" + ")}`}
          wide
          eyebrow="YOUR DECK"
          className="setup-deck"
          onClose={() => setDeckView(false)}
        >
          <p className="modal-intro">
            {setupDeckSize} cards ·{" "}
            {team[setupSeat].deckName || "App starter deck"}. Includes the
            complete required hero set.
          </p>
          {setupCardCount > 0 && (
            <p className="modal-intro">
              {hero.id === "vision"
                ? `One reversible Intangible / Dense mass card stays outside the ${setupDeckSize}-card deck and enters play after you keep your opening hand.`
                : hero.id === "shadowcat"
                  ? `One reversible Solid / Phased mass card stays outside the ${setupDeckSize}-card deck and enters play Solid after you keep your opening hand.`
                  : hero.id === "psylocke"
                    ? `Your two reversible Psi-Energy upgrades stay outside the ${setupDeckSize}-card deck and enter play Psi-Knife side up after your mulligan.`
                    : hero.id === "spectrum"
                      ? `${setupCardCount} Permanent energy forms start in play and stay outside the deck count.`
                      : `${setupCardCount} Permanent cards start in play and stay outside the deck count.`}
            </p>
          )}
          {hero.id === "rogue" && (
            <p className="modal-intro">
              Touched counts toward deck size. Set it aside after your opening
              hand and mulligan; setup does not draw a replacement card.
            </p>
          )}
          <SetupDeck
            codes={setupDeckCards}
            initialHand={card(hero.alter)?.hand_size}
            onInspect={(code) => setInspect({ code })}
          />
          <DeckProvenance
            codes={setupDeckCards}
            custom={!!team[setupSeat].deckCards}
            sourceName={
              team[setupSeat].deckOrigin === "source"
                ? team[setupSeat].deckName
                : undefined
            }
          />
          <div className="modal-actions">
            <button
              className="primary-button"
              onClick={() => void saveSetupDeck()}
            >
              <Cards size={18} /> Save to my decks
            </button>
          </div>
        </Modal>
      )}
      {help && (
        <Help onClose={() => setHelp(false)} accounts={accountsAvailable} />
      )}
      {restart && (
        <Modal title="Start a new mission?" onClose={() => setRestart(false)}>
          <p className="modal-intro">
            {gameOwner
              ? "Your current mission will remain in your profile. Open a new table for "
              : "Your current guest mission will be replaced by "}
            {tutorialRequested
              ? "Spider-Man vs. Rhino (first mission)"
              : `${hero.name} vs. ${villain.name}`}
            .
          </p>
          <div className="modal-actions">
            <button
              className="secondary-button"
              onClick={() => {
                setRestart(false);
                setScreen("game");
              }}
            >
              Resume current mission
            </button>
            <button
              className="primary-button"
              onClick={() => void start(false, false, tutorialRequested)}
            >
              Start new mission <ArrowRight size={18} />
            </button>
          </div>
        </Modal>
      )}
      {screen === "game" &&
        game &&
        ["won", "lost"].includes(game.phase) &&
        !game.review && (
          <Modal
            className={`mission-report ${game.phase}`}
            initialFocus="dialog"
            title={game.phase === "won" ? "MISSION COMPLETE" : "MISSION FAILED"}
            eyebrow={`Round ${game.round} · ${game.difficulty}${game.heroic ? " · Heroic " + game.heroic : ""}`}
            headingArt={
              <CityScene
                name={game.phase === "won" ? "daybreak" : "red-storm"}
              />
            }
          >
            <div className={`result-banner ${game.phase}`}>
              <h3>
                {game.players
                  .map((p) => HEROES.find((h) => h.id === p.heroId)!.name)
                  .join(", ")}{" "}
                <em>vs</em>{" "}
                {VILLAINS.find((v) => v.id === game.villainId)?.name}
              </h3>
              <p>{game.result}</p>
              {game.stats && <ReportTotals stats={game.stats} />}
              <div className="result-journal">
                {game.startSeed ? (
                  <span className="result-rounds">
                    Mission seed · {game.startSeed}
                  </span>
                ) : null}
                <JournalButton entries={game.log} report />
              </div>
              {game.campaign && (
                <p>
                  {game.fneCampaign
                    ? `${VILLAINS.find((v) => v.id === game.villainId)?.name || "Campaign mission"} · ${game.phase === "won" ? "Victory recorded in your campaign log." : "Defeat recorded in your campaign log: choose the next scenario in your campaign."}`
                    : game.aosCampaign
                      ? `Campaign mission ${game.campaign.stage + 1} · ${game.phase === "won" ? "Victory recorded in your campaign log." : game.campaign.stage < 4 ? "Your team can retry this mission with no penalty." : game.aosCampaign.setup.expert ? "The heroes are arrested by S.H.I.E.L.D.: the expert campaign is lost." : "The evidence is prepared anew: your team can replay Baron Zemo."}`
                      : `Campaign mission ${game.campaign.stage + 1} · ${game.phase === "won" ? "Victory recorded in your campaign journal." : "Your team can retry this mission."}`}
                </p>
              )}
              <div className="modal-actions">
                {game.campaign && (
                  <button
                    className="primary-button"
                    onClick={() => setScreen("campaigns")}
                  >
                    {(() => {
                      const c = campaignsRef.current.find(
                        (c) => c.id === game.campaign!.id,
                      );
                      return c && campaignStage(c) === c.stages.length
                        ? "View completed campaign"
                        : "Continue campaign";
                    })()}
                  </button>
                )}
                <button
                  className="secondary-button"
                  onClick={() => setScreen("lobby")}
                >
                  Choose a mission
                </button>
                <button
                  className="secondary-button"
                  onClick={() => void copyResult()}
                >
                  <Copy size={16} /> Copy result
                </button>
                <button
                  className="secondary-button"
                  title="Same setup and the same shuffles"
                  onClick={() => void start(true, true)}
                >
                  <ArrowCounterClockwise size={16} /> Replay this seed
                </button>
                <button
                  className="primary-button"
                  onClick={() => void start(true)}
                >
                  <ArrowsClockwise size={17} />{" "}
                  {game.campaign ? "Play outside campaign" : "Play again"}
                </button>
              </div>
            </div>
          </Modal>
        )}
      <CardPreview />
      {screen === "game" && combat && (
        <MilestoneBoundary key={combat.id} onError={finishCombat}>
          <Suspense fallback={null}>
            <MilestoneAnimation
              event={combat.event}
              onComplete={finishCombat}
            />
          </Suspense>
        </MilestoneBoundary>
      )}
      {toast && (
        <div className="toast" role="status">
          <Info size={20} />
          {toast}
          <button aria-label="Dismiss message" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
function CardSelection({
  title,
  text,
  pieces,
  handCount = pieces.length,
  handLimit = pieces.length,
  enraged = false,
  min,
  max,
  onConfirm,
  onClose,
  mode,
  handoff,
}: {
  title: string;
  text: string;
  pieces: Piece[];
  /** End-of-turn totals include cards excluded from voluntary discards. */
  handCount?: number;
  handLimit?: number;
  enraged?: boolean;
  min: number;
  max: number;
  onConfirm: (ids: string[]) => void;
  onClose?: () => void;
  mode: "mulligan" | "end";
  /** Competitive mode: the hero phase ends and the other team plays next. */
  handoff?: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const opening = mode === "mulligan";
  const locked = handCount - pieces.length;
  const kept = enraged ? 0 : handCount - selected.length;
  // Show room in the current hand, never forecast hidden cards or promise
  // a draw count. Forced effects and hand-size changes can still intervene.
  const slots = Math.max(0, handLimit - kept);
  const remaining = Math.max(0, min - selected.length);
  const action = opening ? "Replace" : "Discard";
  const ActionIcon = opening ? ArrowsClockwise : Trash;
  return (
    <Modal
      title={title}
      className="hand-selection"
      initialFocus="dialog"
      wide
      onClose={onClose}
      eyebrow={
        opening
          ? `MULLIGAN · ${plural(handCount, "card").toUpperCase()}`
          : handoff
            ? "THE OTHER TEAM PLAYS NEXT"
            : "THE VILLAIN STRIKES NEXT"
      }
    >
      <div
        className="hand-selection-body"
        role="region"
        aria-label="Choose cards"
        tabIndex={pieces.length ? undefined : 0}
      >
        <p className="modal-intro">{text}</p>
        {!opening && !handoff && <VillainSteps />}
        {enraged ? (
          <p className="selection-note">
            <Warning size={17} weight="fill" /> Hulk’s Enraged discards your
            whole hand before you refill, regardless of your selections.
          </p>
        ) : locked > 0 ? (
          <p className="selection-note">
            <Lock size={17} weight="fill" />
            {plural(locked, "protected card")} cannot be chosen for discard.
          </p>
        ) : null}
        {pieces.length ? (
          <div
            className="selection-cards"
            style={{ "--hand-count": pieces.length } as CSSProperties}
          >
            {pieces.map((p) => {
              const checked = selected.includes(p.id);
              const face = card(p);
              const printed = resources(face);
              return (
                <button
                  key={p.id}
                  className={`selection-card ${checked ? "selected" : ""}`}
                  aria-pressed={checked}
                  aria-label={`${action} ${face.name}${printed.length ? ` · ${printed.join(", ")}` : ""}`}
                  disabled={!checked && selected.length >= max}
                  onClick={() =>
                    setSelected((previous) =>
                      previous.includes(p.id)
                        ? previous.filter((id) => id !== p.id)
                        : previous.length < max
                          ? [...previous, p.id]
                          : previous,
                    )
                  }
                >
                  <CardImage code={p.code} />
                  <span className="selection-name">{face.name}</span>
                  <span className="selection-state">
                    <strong>
                      {checked ? (
                        <ActionIcon size={15} weight="bold" />
                      ) : enraged ? (
                        <Warning size={15} weight="fill" />
                      ) : (
                        <Check size={15} weight="bold" />
                      )}
                      {checked ? action : enraged ? "Enraged" : "Keep"}
                    </strong>
                    <ResourceIcons items={printed} />
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="selection-empty">
            {handCount
              ? "No cards available to discard."
              : "Your hand is empty."}
          </p>
        )}
      </div>
      <div className="selection-footer">
        <div className="selection-totals" aria-live="polite" aria-atomic="true">
          <div>
            <span>
              <b>{kept}</b> kept
            </span>
            <span>
              <b>{selected.length}</b> {opening ? "to replace" : "to discard"}
            </span>
            {!opening && (
              <span>
                <b>{slots}</b> {slots === 1 ? "open slot" : "open slots"}
              </span>
            )}
          </div>
          {min > 0 && (
            <p className={remaining ? "selection-required" : ""}>
              {remaining ? (
                <>
                  You must discard at least {min}. Choose {remaining} more.
                </>
              ) : (
                <>
                  Minimum met.
                  {selected.length < max && " You can discard more."}
                </>
              )}
            </p>
          )}
        </div>
        {pieces.length > 0 && (
          <button
            className="selection-reset"
            aria-label="Reset card selection"
            aria-disabled={!selected.length}
            onClick={() => setSelected([])}
          >
            <ArrowCounterClockwise size={16} weight="bold" /> Reset
          </button>
        )}
        <button
          className="primary-button"
          disabled={selected.length < min || selected.length > max}
          onClick={() => {
            // A campaign can grant a second mulligan to this same seat.
            setSelected([]);
            onConfirm(selected);
          }}
        >
          {mode === "mulligan"
            ? selected.length
              ? `Replace ${selected.length} & begin`
              : "Keep hand & begin"
            : handoff || "Begin villain phase"}{" "}
          <ArrowRight size={18} />
        </button>
      </div>
    </Modal>
  );
}
function PaymentDecision({
  game: s,
  send,
}: {
  game: GameState;
  send: (c: Command) => void;
}) {
  const p = s.prompt!;
  const [edits, setEdits] = useState<PaymentDraft[]>([]);
  const initial = useMemo<PaymentDraft>(
    () => ({ selected: [], kept: [], wild: p.wildAs || "energy" }),
    [p],
  );
  const draft = edits.at(-1) ?? initial;
  const { selected, kept, wild } = draft;
  const edit = (next: PaymentDraft) =>
    setEdits((history) => [...history.slice(-31), next]);
  const [preview, setPreview] = useState<string | null>(null);
  const [showHand, setShowHand] = useState(false);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const undoButton = useRef<HTMLButtonElement | null>(null);
  const readCard = (code: string, trigger: HTMLButtonElement) => {
    returnFocus.current = trigger;
    setPreview(code);
  };
  useEffect(() => {
    if (preview) return;
    returnFocus.current?.focus({ preventScroll: true });
    returnFocus.current = null;
    const undoEdit = (event: KeyboardEvent) => {
      if (
        !(event.ctrlKey || event.metaKey) ||
        event.shiftKey ||
        event.altKey ||
        event.key?.toLowerCase() !== "z" ||
        !(event.target instanceof HTMLElement) ||
        !event.target.closest(".payment-modal")
      )
        return;
      event.preventDefault();
      if (!event.repeat) setEdits((history) => history.slice(0, -1));
    };
    window.addEventListener("keydown", undoEdit);
    return () => window.removeEventListener("keydown", undoEdit);
  }, [preview]);
  const sources = useMemo(
    () =>
      paymentSources(s, p.card?.id, p.paymentTarget, p.handOnly, p.alliance),
    [s, p],
  );
  const status = previewPayment(p, sources, draft);
  const subject = paymentSubject(s, p);
  const magikPaymentTop = magikHasPending(s) ? magikRevealedTop(s) : undefined;
  const suggestion = useMemo(() => {
    const open = { ...s, prompt: null, review: null };
    return planPayment(p, sources, kept, wild, (x) => {
      if (x.id === "scientist") return 0;
      // Preserve teammates' cards and prefer simple discards to damage costs.
      if (x.playerId && x.playerId !== s.activePlayerId) return 12;
      if (x.id.startsWith("wonder-siphon:")) return 16 + x.resources.length;
      const piece = s.player.hand.find((h) => h.id === x.id);
      if (!piece) return x.name === "Pepper Potts" ? 1.5 : 4;
      const c = card(piece);
      if (c.type_code === "resource") return 1;
      // playable returns the reason a card cannot be played, or null.
      return (playable(open, piece) ? 2 : 3) + (c.cost || 0) / 100;
    });
  }, [s, p, sources, kept, wild]);
  const sharedHand = sources.some(
    (x) => x.kind === "card" && x.playerId && x.playerId !== s.activePlayerId,
  );
  const discards = status.selected.filter((x) => x.kind === "card");
  const abilities = status.selected.length - discards.length;
  // An alternate mode spends one physical card. Alliance sources can come
  // from other seats, and a played card need not have started in this hand.
  const ownDiscards = new Set(
    discards
      .filter((x) => !x.playerId || x.playerId === s.activePlayerId)
      .map(paymentGroup),
  );
  const teammates = discards.length - ownDiscards.size;
  const unspent = s.player.hand.filter(
    (piece) =>
      (p.abilityCost || piece.id !== p.card?.id) && !ownDiscards.has(piece.id),
  );
  const blocked =
    !status.ready &&
    !suggestion &&
    kept.length > 0 &&
    !!planPayment(p, sources, [], wild, () => 0);
  // Trimming can only remove selected sources. It is distinct from Suggest,
  // which may propose different cards. Intentional overpayments stay legal.
  const excess = status.ready && status.extra > 0;
  const trimmed = excess
    ? planPayment(p, status.selected, [], wild, () => 0)
    : null;
  const condition =
    p.sourceRequirement?.label ||
    (p.card?.code === "10002"
      ? "Only physical resources count. Set any wilds to Physical."
      : p.retainAlternatives?.length
        ? "Keep an Avenger and a Guardian in hand"
        : p.retainOneOfIds?.length
          ? p.card?.code === "03006"
            ? "Keep a card for the additional discard"
            : "Keep an eligible ally in hand"
          : p.handOnly
            ? "Spend cards from hand only"
            : null);
  return (
    <>
      <Modal
        key="payment"
        hidden={!!preview}
        title={`Pay for ${p.title}`}
        className="payment-modal"
        wide
        eyebrow={`${HEROES.find((h) => h.id === s.heroId)!.name.toUpperCase()} · RESOURCE PAYMENT`}
        onClose={p.cancelable ? () => send({ type: "CANCEL" }) : undefined}
      >
        <div className="payment-workspace">
          <aside
            className="payment-target"
            // A payment without a card to read keeps its scrollable summary
            // reachable from the keyboard.
            {...(subject
              ? {}
              : { tabIndex: 0, "aria-label": `Paying for ${p.title}` })}
          >
            <span className="small-label">
              {p.abilityCost
                ? "YOU ARE USING AN ABILITY"
                : p.card
                  ? "YOU ARE PLAYING"
                  : "YOU ARE PAYING FOR"}
            </span>
            {subject && (
              <button
                className="payment-target-card"
                aria-label={`Read ${card(subject).name}`}
                onClick={(event) => readCard(subject, event.currentTarget)}
              >
                <CardImage code={subject} />
                <span>
                  <ArrowsOut size={13} /> Read card
                </span>
              </button>
            )}
            <h3>{p.title}</h3>
            <div className="payment-cost">
              <span>
                <Lightning size={19} weight="fill" /> RESOURCE COST
              </span>
              <b>{p.cost || 0}</b>
            </div>
            {magikPaymentTop && (
              <div
                className="magik-payment-top"
                aria-label="Magik · revealed next top card"
              >
                <button
                  aria-label={`Read faceup ${card(magikPaymentTop).name}`}
                  onClick={(event) =>
                    readCard(magikPaymentTop.code, event.currentTarget)
                  }
                >
                  <CardImage code={magikPaymentTop.code} />
                </button>
                <span>
                  <small>Top of your deck</small>
                  <b>{card(magikPaymentTop).name}</b>
                  <ResourceIcons items={resources(card(magikPaymentTop))} />
                </span>
              </div>
            )}
            {!!p.requirements?.length && (
              <div
                className={`payment-required ${status.missing.length ? "pending" : "covered"}`}
              >
                <span>
                  {status.missing.length ? "Still needed" : "Covered"}
                </span>
                <ResourceIcons
                  items={
                    status.missing.length ? status.missing : p.requirements
                  }
                />
              </div>
            )}
          </aside>
          <section
            className="payment-pool"
            aria-label="Available resource cards"
            tabIndex={0}
          >
            <div className="payment-pool-heading">
              <div>
                <h3>Choose what to spend</h3>
                <p>Select to spend. Keep protects a source from suggestions.</p>
              </div>
              <button
                className="payment-hand-toggle"
                aria-expanded={showHand}
                onClick={() => setShowHand((open) => !open)}
              >
                <Cards size={18} weight="fill" />
                {unspent.length} left in hand
                <CaretDown size={14} weight="bold" />
              </button>
            </div>
            {showHand && (
              <section
                className="payment-hand-preview"
                aria-label="Unspent cards in your hand"
              >
                <p>
                  {unspent.length
                    ? "Your unspent cards"
                    : "No cards left in hand"}{" "}
                  before additional costs and effects.
                </p>
                {unspent.map((piece) => (
                  <button
                    key={piece.id}
                    aria-label={`Read unspent ${card(piece).name}`}
                    onClick={(event) =>
                      readCard(piece.code, event.currentTarget)
                    }
                  >
                    <CardImage code={piece.code} />
                    <span>{card(piece).name}</span>
                    {kept.includes(piece.id) && (
                      <Lock size={14} weight="fill" />
                    )}
                  </button>
                ))}
              </section>
            )}
            {condition && (
              <p className="payment-condition">
                <Info size={16} weight="fill" /> {condition}
              </p>
            )}
            {(["ability", "card"] as const).map((kind) => {
              const group = sources.filter((x) => x.kind === kind);
              if (!group.length) return null;
              return (
                <div
                  className={`payment-source-group ${kind}-sources`}
                  key={kind}
                >
                  <div className="payment-group-heading">
                    {kind === "card" ? (
                      <Trash size={14} />
                    ) : (
                      <Lightning size={14} />
                    )}
                    <b>
                      {kind === "card"
                        ? sharedHand
                          ? "FROM PLAYERS’ HANDS"
                          : "FROM YOUR HAND"
                        : "RESOURCE ABILITIES"}
                    </b>
                    <span>
                      {kind === "card"
                        ? sharedHand
                          ? "Selected cards go to their owner’s discard pile"
                          : "Selected cards go to your discard pile"
                        : "Check each ability’s cost before you confirm"}
                    </span>
                  </div>
                  <div className="payment-sources">
                    {group.map((x) => {
                      const locked = kept.includes(paymentGroup(x));
                      return (
                        <div
                          className={`resource-option${locked ? " kept" : ""}`}
                          key={x.id}
                        >
                          <button
                            className={`payment-source ${selected.includes(x.id) ? "selected" : ""}`}
                            aria-label={`${x.name} · ${x.resources.join(" + ")} · ${x.description}`}
                            aria-pressed={selected.includes(x.id)}
                            disabled={locked}
                            onClick={() =>
                              edit(editPayment(draft, sources, x, "select"))
                            }
                          >
                            <span className="payment-art">
                              <CardImage code={x.code} />
                              <span className="resource-value">
                                <ResourceIcons items={x.resources} />
                              </span>
                              <span className="payment-mark">
                                {locked ? (
                                  <Lock size={17} weight="bold" />
                                ) : (
                                  <Check size={17} weight="bold" />
                                )}
                              </span>
                            </span>
                            <span className="payment-source-caption">
                              <b>
                                {x.id === "scientist"
                                  ? "Peter Parker · Scientist"
                                  : x.name}
                              </b>
                              {(kind === "ability" || x.group) && (
                                <small>{x.description}</small>
                              )}
                              <span className="payment-selection-label">
                                {locked
                                  ? "PROTECTED"
                                  : selected.includes(x.id)
                                    ? kind === "card"
                                      ? "WILL BE DISCARDED"
                                      : "ABILITY SELECTED"
                                    : x.overpayOnly
                                      ? "OVERPAY ONLY"
                                      : `${x.resources.length} RESOURCE${x.resources.length === 1 ? "" : "S"}`}
                              </span>
                            </span>
                          </button>
                          <button
                            className="resource-zoom"
                            aria-label={`Read resource card ${x.name}`}
                            onClick={(event) =>
                              readCard(x.code, event.currentTarget)
                            }
                          >
                            <ArrowsOut size={16} weight="bold" />
                          </button>
                          <button
                            className="resource-keep"
                            aria-label={`Keep ${x.name} out of this payment`}
                            aria-pressed={locked}
                            onClick={() =>
                              edit(editPayment(draft, sources, x, "keep"))
                            }
                          >
                            {locked ? (
                              <Lock size={14} weight="fill" />
                            ) : (
                              <LockOpen size={14} />
                            )}
                            {locked ? "Kept" : "Keep"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {!sources.length && (
              <p className="payment-empty">
                No resources are available for this payment.
              </p>
            )}
          </section>
        </div>
        <div className="payment-footer">
          <div className="payment-plan">
            <div
              className="spend-tray"
              role="group"
              aria-label="Selected resources"
            >
              {status.selected.length ? (
                status.selected.map((x) => (
                  <button
                    key={x.id}
                    className={`spend-${x.kind}`}
                    aria-label={`Remove ${x.name} from payment`}
                    title={`${x.name} · ${x.description}`}
                    onClick={() => {
                      edit(editPayment(draft, sources, x, "select"));
                      undoButton.current?.focus({ preventScroll: true });
                    }}
                  >
                    {x.kind === "card" ? (
                      <Trash size={15} />
                    ) : (
                      <Lightning size={15} weight="fill" />
                    )}
                    <ResourceIcons items={x.resources} />
                    {x.name}
                    <X size={13} weight="bold" />
                  </button>
                ))
              ) : (
                <span>
                  {kept.length
                    ? `${kept.length} kept · None selected`
                    : "No resources selected"}
                </span>
              )}
            </div>
            <button
              ref={undoButton}
              aria-label="Undo payment edit"
              title="Undo payment edit (Ctrl+Z or ⌘Z)"
              aria-keyshortcuts="Control+z Meta+z"
              disabled={!edits.length}
              onClick={() => setEdits((history) => history.slice(0, -1))}
            >
              <ArrowCounterClockwise size={16} weight="bold" />
              <span>Undo</span>
            </button>
            <button
              aria-label="Reset payment selections"
              title="Reset payment selections"
              disabled={
                !selected.length && !kept.length && wild === initial.wild
              }
              onClick={() => edit(initial)}
            >
              <ArrowsClockwise size={16} weight="bold" />
              <span>Reset</span>
            </button>
          </div>
          <div
            className={`payment-summary ${status.ready ? "ready" : ""} ${excess ? "overpay" : ""}`}
            role="status"
          >
            <span className="payment-meter">
              <strong>{status.total}</strong>
              <span>
                / {p.cost || 0}
                <small>RESOURCES</small>
              </span>
            </span>
            <span>
              <b>
                {excess ? (
                  <Warning size={17} weight="fill" />
                ) : (
                  status.ready && <CheckCircle size={17} weight="fill" />
                )}
                {blocked
                  ? "Release a kept source to pay this cost"
                  : excess
                    ? `${plural(status.extra, "extra resource")} will be spent`
                    : status.message}
              </b>
              <small>
                {plural(discards.length, "card")} to discard
                {teammates > 0 && ` · ${teammates} from teammates`}
                {abilities > 0 &&
                  ` · ${plural(abilities, "ability", "abilities")}`}
                {" · "}
                {unspent.length} left in hand
              </small>
            </span>
            {trimmed && trimmed.length < selected.length && (
              <button
                className="payment-trim"
                title="Remove unnecessary sources from this selection. Undo restores them."
                onClick={() => {
                  edit({ ...draft, selected: trimmed });
                  undoButton.current?.focus({ preventScroll: true });
                }}
              >
                Trim excess
              </button>
            )}
            {status.selected.some((x) => x.resources.includes("wild")) && (
              <label className="wild-label">
                Optional wild type
                <select
                  value={wild}
                  onChange={(e) =>
                    edit({ ...draft, wild: e.target.value as Resource })
                  }
                >
                  <option value="energy">Energy</option>
                  <option value="mental">Mental</option>
                  <option value="physical">Physical</option>
                </select>
              </label>
            )}
          </div>
          <div className="payment-confirm-row">
            <span>
              <ShieldCheck size={16} /> Nothing is spent until you confirm.
            </span>
            <div>
              {p.cancelable && (
                <button
                  className="secondary-button"
                  onClick={() => send({ type: "CANCEL" })}
                >
                  Cancel
                </button>
              )}
              <button
                className="secondary-button"
                disabled={!suggestion}
                title={
                  suggestion
                    ? "Replace your selection with a suggested payment. Kept sources stay protected."
                    : blocked
                      ? "Release a kept source to pay this cost."
                      : "Your available resources cannot pay this cost."
                }
                onClick={() => {
                  if (
                    suggestion &&
                    (suggestion.length !== selected.length ||
                      suggestion.some((id, i) => id !== selected[i]))
                  )
                    edit({ ...draft, selected: suggestion });
                }}
              >
                <Sparkle size={15} /> Suggest resources
              </button>
              <button
                className="primary-button"
                disabled={!status.ready}
                onClick={() =>
                  send({ type: "PAY", ids: selected, wildAs: wild })
                }
              >
                Confirm payment <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </Modal>
      {preview && (
        <Modal
          title={card(preview).name}
          eyebrow="CARD INSPECTION · PAYMENT PAUSED"
          onClose={() => setPreview(null)}
          className="resource-inspection"
        >
          <CardImage code={preview} />
          <button className="primary-button" onClick={() => setPreview(null)}>
            <ArrowLeft size={18} /> Back to payment
          </button>
        </Modal>
      )}
    </>
  );
}
function Decision({
  game: s,
  send,
  inspect,
  covered = false,
}: {
  game: GameState;
  send: (c: Command) => void;
  inspect: (c: Inspect) => void;
  /** A card opened from this decision is on top; picks are kept meanwhile. */
  covered?: boolean;
}) {
  const p = s.prompt!;
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (id: string) =>
    setSelected(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id],
    );
  if (p.kind === "payment")
    return covered ? null : <PaymentDecision game={s} send={send} />;
  const hint = advisePrompt(s);
  return (
    <Modal
      hidden={covered}
      initialFocus="dialog"
      title={p.title}
      className={`action-decision ${s.attack ? "attack-decision" : ""}`}
      eyebrow={
        s.phase === "villain"
          ? `${HEROES.find((h) => h.id === s.heroId)!.name.toUpperCase()} · YOUR RESPONSE`
          : `${HEROES.find((h) => h.id === s.heroId)!.name.toUpperCase()} · YOUR DECISION`
      }
      onClose={p.cancelable ? () => send({ type: "CANCEL" }) : undefined}
    >
      {s.phase === "villain" && (
        <VillainSteps current={p.context?.step || s.villainStep || "threat"} />
      )}
      <p className="modal-intro">{p.text}</p>
      {hint && (
        <div className="advisor-hint" role="note">
          <Lightbulb size={16} weight="fill" />
          <span>
            <b>Advisor: {hint.title}.</b> <small>{hint.reason}</small>
          </span>
          <button className="text-button" onClick={() => send(hint.command)}>
            Choose this <ArrowRight size={14} />
          </button>
        </div>
      )}
      {p.context ? (
        <ReviewDetails review={p.context} inspect={inspect} decision />
      ) : (
        <AttackParticipants attack={attackContext(s)} inspect={inspect} />
      )}
      {p.kind === "select" ? (
        <>
          <div className="decision-options">
            {p.options.map((o) => (
              <button
                key={o.id}
                className={`decision-option ${selected.includes(o.id) ? "selected" : ""}`}
                aria-pressed={selected.includes(o.id)}
                onClick={() => toggle(o.id)}
              >
                {o.image && (
                  <img
                    data-card-preview={o.image}
                    src={imageFor(o.image)}
                    alt=""
                  />
                )}
                <span>
                  <strong>{o.label}</strong>
                  <small>{o.detail}</small>
                </span>
                <span className="check-square">
                  {selected.includes(o.id) && <Check size={14} />}
                </span>
              </button>
            ))}
          </div>
          <div className="selection-footer">
            <span>
              {selected.length} selected · {p.min}–{p.max}
            </span>
            <button
              className="primary-button"
              disabled={
                selected.length < (p.min || 0) || selected.length > (p.max || 0)
              }
              onClick={() => send({ type: "SELECT", ids: selected })}
            >
              Confirm selection <ArrowRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <div className="decision-options">
          {p.options.map((o) => (
            <button
              key={o.id}
              className="decision-option"
              disabled={o.effects.some(
                (e) =>
                  ((e.type === "defender" && e.id === "hero") ||
                    e.type === "shadowcat:quick-shift-play") &&
                  !shadowcatCanDefend(e.actorId ? seatView(s, e.actorId) : s),
              )}
              onClick={() => send({ type: "CHOOSE", id: o.id })}
            >
              {o.image && (
                <img
                  data-card-preview={o.image}
                  src={imageFor(o.image)}
                  alt=""
                />
              )}
              <span>
                <strong>{o.label}</strong>
                {o.detail && <small>{o.detail}</small>}
              </span>
              <ArrowRight size={19} />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
function PremiumToken({
  kind,
}: {
  kind: "health" | "threat" | "defense" | "counter";
}) {
  const Icon = {
    health: Heart,
    threat: Warning,
    defense: Shield,
    counter: Star,
  }[kind];
  return (
    <span className={`premium-token token-${kind}`} aria-hidden="true">
      {kind === "defense" ? <DefenseCrest /> : <Icon weight="fill" />}
    </span>
  );
}

function CardBack({ kind }: { kind: "hero" | "encounter" }) {
  return (
    <span
      className={`premium-card-back back-${kind}`}
      data-card-preview={`back:${kind}`}
      aria-hidden="true"
    >
      <span className="card-back-mark">MARVEL</span>
    </span>
  );
}

function TableStylePicker({
  selected,
  heroId,
  onSelect,
  onClose,
}: {
  selected: PlaymatPreference;
  heroId: string;
  onSelect: (id: PlaymatPreference) => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title="Make the table yours."
      eyebrow="YOUR PLAY AREA"
      className="table-style-modal"
      wide
      onClose={onClose}
    >
      <p className="table-style-intro">
        A home for every hero. Follow your team, or keep a favorite on the
        table.
      </p>
      <button
        className={`playmat-auto ${selected === "match-hero" ? "selected" : ""}`}
        aria-pressed={selected === "match-hero"}
        onClick={() => onSelect("match-hero")}
      >
        <span className="playmat-auto-emblem">
          <HeroEmblem heroId={heroId} />
        </span>
        <span>
          <strong>Match your hero</strong>
          <small>
            Follows the play area you’re viewing · {playmatForHero(heroId).name}
          </small>
        </span>
        {selected === "match-hero" ? (
          <CheckCircle size={24} weight="fill" />
        ) : (
          <ArrowsClockwise size={24} />
        )}
      </button>
      <div
        className="playmat-options"
        role="group"
        aria-label="Choose a playmat"
      >
        {[
          ...PLAYMATS.filter((mat) => mat.heroId),
          ...PLAYMATS.filter((mat) => !mat.heroId),
        ].map((mat) => (
          <button
            key={mat.id}
            className={`playmat-option ${selected === mat.id ? "selected" : ""}`}
            aria-pressed={selected === mat.id}
            onClick={() => onSelect(mat.id)}
          >
            <span className="playmat-option-art">
              <img src={mat.image} alt="" width={640} height={360} />
              <span className="playmat-edition">{mat.hero}</span>
              {selected === mat.id && <CheckCircle size={23} weight="fill" />}
            </span>
            <span className="playmat-option-copy">
              <strong>{mat.name}</strong>
              <small>{mat.detail}</small>
              {mat.heroId === heroId && (
                <span className="playmat-match">YOUR HERO’S PLAYMAT</span>
              )}
            </span>
          </button>
        ))}
      </div>
      <div className="table-accessories">
        <div className="sleeve-collection">
          <div className="sleeve-pair" aria-hidden="true">
            <CardBack kind="hero" />
            <CardBack kind="encounter" />
          </div>
          <div>
            <span className="accessory-eyebrow">PLAYER & ENCOUNTER DECKS</span>
            <h3>Two sides. One battle.</h3>
            <p>Blue for your heroes. Orange for the encounter deck.</p>
          </div>
        </div>
        <div className="token-collection">
          <span className="accessory-eyebrow">TOKENS & COUNTERS</span>
          <h3>Every point matters.</h3>
          <div className="token-collection-row">
            {(
              [
                ["health", "Health"],
                ["threat", "Threat"],
                ["defense", "Defense"],
                ["counter", "Counters"],
              ] as const
            ).map(([kind, label]) => (
              <span key={kind}>
                <PremiumToken kind={kind} />
                <small>{label}</small>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="table-style-footer">
        <span>
          <Check size={14} /> Your table, remembered on this device.
        </span>
        <button className="primary-button" onClick={onClose}>
          Back to the game <ArrowRight size={17} />
        </button>
      </div>
    </Modal>
  );
}

function StatToken({
  kind,
  value,
  max,
  label,
  compact = false,
}: {
  kind: "health" | "threat" | "attack" | "defense" | "counter";
  value: number;
  max?: number;
  label: string;
  compact?: boolean;
}) {
  const Icon =
    kind === "health"
      ? Heart
      : kind === "attack"
        ? Fist
        : kind === "defense"
          ? Shield
          : Target;
  return (
    <div
      className={`stat-token ${kind} ${compact ? "compact" : ""}`}
      aria-label={`${label}: ${value}${max !== undefined ? ` of ${max}` : ""}`}
    >
      <span className="token-emblem" aria-hidden="true">
        {kind === "attack" ? (
          <Icon size={compact ? 15 : 22} weight="fill" />
        ) : (
          <PremiumToken kind={kind} />
        )}
      </span>
      <span className="token-value">
        <strong>{value}</strong>
        {max !== undefined && <small>/ {max}</small>}
      </span>
      <span className="token-label">{label}</span>
    </div>
  );
}
function AttackParticipants({
  attack,
  inspect,
}: {
  attack?: ActionReview["attack"];
  inspect?: (c: Inspect) => void;
}) {
  if (!attack) return null;
  return (
    <div
      className="attack-participants"
      role="group"
      aria-label="Current attack"
    >
      {[attack.attacker, attack.target].map((participant, i) => (
        <div
          className={`attack-participant ${i ? "attack-target" : "attack-enemy"}`}
          key={i}
        >
          <small>{i ? attack.label : "ATTACKER"}</small>
          {participant.code === "back:hero" ? (
            <CardBack kind="hero" />
          ) : inspect ? (
            <button
              aria-label={`Inspect ${participant.name} · ${i ? "attack target" : "attacker"}`}
              onClick={() => inspect({ code: participant.code })}
            >
              <CardImage code={participant.code} />
            </button>
          ) : (
            <CardImage code={participant.code} />
          )}
          <b>
            {participant.code === "back:hero"
              ? "Face-down card"
              : participant.name}
          </b>
          {i === 1 && attack.target.code !== attack.identity.code && (
            <span>Protecting {attack.identity.name}</span>
          )}
        </div>
      ))}
      <ArrowRight
        className="attack-direction"
        size={24}
        weight="bold"
        aria-hidden="true"
      />
    </div>
  );
}
function ReviewDetails({
  review,
  inspect,
  decision = false,
}: {
  review: ActionReview;
  decision?: boolean;
  inspect: (c: Inspect) => void;
}) {
  const participantSource =
    !!review.attack &&
    [review.attack.attacker.code, review.attack.target.code].includes(
      review.source || "",
    );
  // The headline belongs to the card shown beside it: a merged step may open with
  // another card's line (the hero readying before the villain places threat).
  const sourceName =
    review.source && !participantSource ? card(review.source).name : undefined;
  const headline = sourceName
    ? Math.max(
        0,
        review.messages.findIndex((m) => m.includes(sourceName)),
      )
    : -1;
  const messages = review.messages.filter((_, i) => i !== headline);
  const calculation = review.calculation;
  const incoming = calculation?.label.startsWith("Incoming");
  const resolvedAttack = calculation?.label === "Attack resolved";
  return (
    <div
      className={`review-details ${review.cards?.length ? "has-cards" : ""} ${review.cards?.length === 1 ? "one-card" : ""} ${review.attack ? "attack-review" : ""}`}
    >
      {review.attack && (
        <div className="review-combat">
          <AttackParticipants attack={review.attack} inspect={inspect} />
          {messages.length > 0 && (
            <ul className="review-messages">
              {messages.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="review-explanation">
        {!decision && (
          <div className="resolution-paused" role="status">
            <CheckCircle size={14} />{" "}
            {incoming ? "Review before resolving" : "Action summary"}
          </div>
        )}
        {review.source && !participantSource && (
          <div className="review-source">
            <button
              className="review-source-image"
              aria-label={`Read action card ${card(review.source).name}`}
              onClick={() => inspect({ code: review.source! })}
            >
              <img
                data-card-preview={review.source}
                src={imageFor(review.source)}
                alt={card(review.source).name}
              />
              <ArrowsOut size={13} />
            </button>
            <span>
              <small>IN THIS ACTION</small>
              <b>{card(review.source).name}</b>
              <span>
                {review.messages[headline] ||
                  "The table has updated. Review the changes below."}
              </span>
            </span>
          </div>
        )}
        {!review.attack && messages.length > 0 && (
          <ul className="review-messages">
            {messages.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        )}
        {review.payment && (
          <div className="review-payment">
            <Lightning size={22} weight="fill" />
            <span>
              <b>
                {review.payment.total} / {review.payment.cost} resources paid
              </b>
              <small>Payment confirmed · included in this action.</small>
            </span>
          </div>
        )}
        {calculation && (
          <div
            className="review-calculation"
            role="group"
            aria-label={`${calculation.unit === "threat" ? "Threat" : "Damage"} calculation`}
          >
            <div className="calculation-heading">
              <span>{calculation.label}</span>
              <b>
                {calculation.total}
                <small>
                  {resolvedAttack
                    ? "CALCULATED DAMAGE"
                    : (calculation.unit || "damage").toUpperCase()}
                </small>
              </b>
            </div>
            <div className="calculation-parts">
              {calculation.parts.map((part, i) => (
                <span
                  key={part.label}
                  className={part.value < 0 ? "reduction" : undefined}
                >
                  <b>
                    {i > 0 && part.value > 0 ? "+" : ""}
                    {part.value}
                  </b>
                  <small>{part.label}</small>
                </span>
              ))}
            </div>
            <p>
              {resolvedAttack &&
              !review.changes.some((c) => c.kind === "health")
                ? "This total is before Tough and other final effects. No HP or damage counter change was recorded in this step."
                : calculation.note}
            </p>
          </div>
        )}
        {review.changes.length > 0 && (
          <div className="review-changes">
            <div className="change-heading">
              <span>WHAT CHANGED</span>
              <span>BEFORE → AFTER</span>
            </div>
            {review.changes.map((c, i) => {
              const delta =
                typeof c.before === "number" && typeof c.after === "number"
                  ? c.after - c.before
                  : 0;
              const Icon =
                c.kind === "health"
                  ? Heart
                  : c.kind === "threat"
                    ? Target
                    : c.kind === "cards"
                      ? Cards
                      : ArrowsClockwise;
              return (
                <div className={`change-row ${c.kind}`} key={i}>
                  <Icon size={16} />
                  <span>{c.label}</span>
                  <div>
                    <del>{c.before}</del>
                    <ArrowRight size={14} aria-hidden="true" />
                    <span className="sr-only">to</span>
                    <b>{c.after}</b>
                    {delta !== 0 && (
                      <span className="change-delta">
                        {delta > 0 ? "+" : ""}
                        {delta}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {!!review.cards?.length && (
        <div className="review-card-section">
          <div className="change-heading">
            <span>RELATED CARDS</span>
            <span>
              {review.cards.length}{" "}
              {review.cards.length === 1 ? "CARD" : "CARDS"}
            </span>
          </div>
          <div className="review-cards">
            {review.cards.map((c) => (
              <div className={`review-card ${c.kind}`} key={c.id}>
                {c.code ? (
                  <button
                    aria-label={`Read ${c.name} · ${c.label}`}
                    onClick={() => inspect({ code: c.code! })}
                  >
                    <CardImage code={c.code} />
                    <span className="review-card-zoom">
                      <ArrowsOut size={13} />
                    </span>
                  </button>
                ) : (
                  <div className="review-card-back">
                    <CardBack kind={c.back || "encounter"} />
                    <span>FACE DOWN</span>
                  </div>
                )}
                <span className="review-card-label">{c.label}</span>
                <b>{c.name}</b>
                {c.resources && <ResourceIcons items={c.resources} />}
                <small>{c.detail}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
function ActionDirector({
  game: s,
  saveLabel,
  send,
  inspect,
  pacing,
  onPacing,
  onEnd,
}: {
  game: GameState;
  saveLabel: string;
  send: (c: Command) => void;
  inspect: (c: Inspect) => void;
  pacing: Pacing;
  onPacing: (pacing: Pacing) => void;
  onEnd: () => void;
}) {
  const review = s.review;
  const button = useRef<HTMLButtonElement>(null);
  const focusButton = useRef<HTMLButtonElement>(null);
  // Focus stays on Proceed across consecutive reviews. Holding Enter must
  // not acknowledge the next review until the player presses it again.
  const ignoreRepeat = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  const director = useRef<HTMLElement>(null);
  const [collapsedId, setCollapsedId] = useState<number | null>(null);
  const [timelineOpen, setTimelineOpen] = useState<ActionReview | null>(null);
  const timeline = (s.timeline || []).slice(-5).reverse();
  const [suggestion, setSuggestion] = useState<Advice | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [thinking, setThinking] = useState(false);
  const thought = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advisorState = useRef(s);
  advisorState.current = s;
  const canAct =
    s.phase === "player" &&
    !s.prompt &&
    !s.review &&
    s.activePlayerId === s.turnPlayerId;
  useEffect(() => {
    setSuggestion(null);
    setThinking(false);
    if (thought.current) clearTimeout(thought.current);
    return () => {
      if (thought.current) clearTimeout(thought.current);
    };
  }, [s]);
  const think = () => {
    setThinking(true);
    // Let the button repaint before the planner runs its rollouts.
    thought.current = setTimeout(() => {
      if (advisorState.current !== s) return;
      const advice = planAction(s, { rollouts: 3 }) || {
        command: { type: "END_TURN" } as Command,
        title: "End the hero phase",
        reason:
          "Nothing left in hand or in play is clearly better than ending the turn now.",
      };
      setSuggestion(advice);
      setThinking(false);
    }, 30);
  };
  const focused = !!review && collapsedId !== review.id;
  const next = s.prompt
    ? s.prompt.title
    : s.phase === "mulligan"
      ? "The next opening hand"
      : ["won", "lost"].includes(s.phase)
        ? "Mission results"
        : effectTitle(s.queue[0]);
  useEffect(() => {
    const resize = () => {
      const node = director.current;
      if (node)
        node.style.setProperty(
          "--director-height",
          `${Math.max(280, innerHeight - Math.max(18, node.getBoundingClientRect().top) - 18)}px`,
        );
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", resize, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", resize);
    };
  }, [review?.id]);
  useEffect(() => {
    if (review)
      (focused ? focusButton : button).current?.focus({ preventScroll: true });
  }, [review?.id, focused]);
  const activeHero = HEROES.find((h) => h.id === s.heroId)!;
  // The new-round step closes the villain phase even though the table has moved on.
  const villainPhase = s.phase === "villain" || !!review?.step;
  const waiting =
    s.phase === "mulligan" ? (
      "Confirm your opening hand"
    ) : s.prompt ? (
      "A decision needs you"
    ) : ["won", "lost"].includes(s.phase) ? (
      "Mission complete"
    ) : (
      <>
        Your move,{" "}
        {`${activeHero.name}.`.split(" ").flatMap((word, i) => [
          i ? " " : "",
          <span key={i} className="keep-word">
            {word}
          </span>,
        ])}
      </>
    );
  return (
    <>
      <section
        ref={director}
        id="table-director"
        tabIndex={-1}
        aria-hidden={focused || undefined}
        className={`action-director ${review ? "has-review" : ""}`}
        aria-label="Action resolution"
      >
        <div className="director-top">
          <span>
            <Eye size={17} />
            ACTION RESOLUTION
          </span>
          <div className="director-tools">
            <TempoMenu value={pacing} onChange={onPacing} />
          </div>
        </div>
        <div
          className="director-body"
          key={review?.id || "idle"}
          tabIndex={0}
          role="region"
          aria-label="Current action details"
        >
          <div className="director-actor">
            <span className={`resolution-dot ${villainPhase ? "enemy" : ""}`} />
            {review?.actor || activeHero.name}
            {review && <b>{`STEP ${String(review.id).padStart(2, "0")}`}</b>}
            <small>{villainPhase ? "VILLAIN PHASE" : "HERO PHASE"}</small>
          </div>
          {villainPhase && (
            <VillainSteps
              compact
              current={review?.step || s.villainStep || "threat"}
            />
          )}
          <h2>{review?.title || waiting}</h2>
          {review ? (
            focused ? (
              <p className="director-idle">
                Read the current action in the focus window. The mission is
                paused until you click Proceed.
              </p>
            ) : (
              <ReviewDetails review={review} inspect={inspect} />
            )
          ) : (
            <div className="director-idle">
              <ShieldCheck size={34} weight="duotone" />
              <p>
                {pacing === "guided"
                  ? "Play a card, use an ability, or change form. Every resolved action will appear here."
                  : "Play a card, use an ability, or change form. Steps that need no pause are listed below as recent steps."}
              </p>
              <span>
                <CheckCircle size={14} />
                No timers. You control the pace.
              </span>
              {suggestion && (
                <div className="advisor-box">
                  <span className="advisor-title">
                    <Lightbulb size={15} weight="fill" /> {suggestion.title}
                  </span>
                  <p>{suggestion.reason}</p>
                </div>
              )}
              {timeline.length > 0 && (
                <div className="director-timeline">
                  <div className="change-heading">
                    <span>
                      <ClockCounterClockwise size={13} /> RECENT STEPS
                    </span>
                    <span>NO PAUSE NEEDED</span>
                  </div>
                  {timeline.map((entry) => (
                    <button
                      key={entry.id}
                      className="timeline-item"
                      onClick={() => setTimelineOpen(entry)}
                    >
                      <b>{entry.title}</b>
                      <small>{timelineSummary(entry)}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="director-footer">
          {review ? (
            <>
              <button
                className="review-expand"
                onClick={() => setCollapsedId(null)}
              >
                <ArrowsOut size={14} /> Open action details
              </button>
              <div className="next-step">
                <small>UP NEXT</small>
                <span>{next}</span>
              </div>
              <button
                ref={button}
                data-proceed
                className="primary-button proceed-button"
                onKeyDown={ignoreRepeat}
                onClick={() => send({ type: "PROCEED" })}
              >
                Proceed <ArrowRight size={21} />
              </button>
              <span className="pace-note">
                Continue only when you’re ready.
              </span>
            </>
          ) : (
            <>
              <div className="director-advisor-controls">
                {suggestion ? (
                  <div className="advisor-actions">
                    <button
                      className="primary-button"
                      disabled={!canAct}
                      onClick={() => {
                        if (suggestion.command.type === "END_TURN") onEnd();
                        else send(suggestion.command);
                        setSuggestion(null);
                      }}
                    >
                      Do it <ArrowRight size={16} />
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setSuggestion(null)}
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <div className="advisor-tools">
                    <button
                      className="secondary-button advisor-button"
                      disabled={thinking || !canAct}
                      title="The advisor plays the round out on a copy of the table with the hidden cards reshuffled, then suggests the move that scored best."
                      onClick={think}
                    >
                      <Lightbulb size={15} weight="fill" />{" "}
                      {thinking ? "Thinking…" : "Suggest a move"}
                    </button>
                    <button
                      className="secondary-button guide-button"
                      aria-haspopup="dialog"
                      disabled={thinking || !canAct}
                      onClick={() => setGuideOpen(true)}
                    >
                      <Crosshair size={15} weight="bold" /> Turn guide
                    </button>
                  </div>
                )}
              </div>
              <span className="pace-note">
                <ShieldCheck size={14} /> {saveLabel}
              </span>
            </>
          )}
        </div>
      </section>
      {guideOpen && canAct && (
        <Modal
          title="Turn guide"
          eyebrow={`${activeHero.name.toUpperCase()} · ROUND ${s.round}`}
          className="guide-modal"
          onClose={() => setGuideOpen(false)}
        >
          <TurnGuide
            game={s}
            act={(command) => {
              setGuideOpen(false);
              send(command);
            }}
            inspect={(piece) => {
              setGuideOpen(false);
              inspect({
                piece,
                code: piece.code,
                playerId: s.activePlayerId,
                hand: true,
              });
            }}
          />
        </Modal>
      )}
      {timelineOpen && (
        <Modal
          key={`timeline-${timelineOpen.id}`}
          title={timelineOpen.title}
          wide={!!timelineOpen.cards?.length}
          className={`review-focus ${timelineOpen.cards?.length ? "with-cards" : ""} ${timelineOpen.attack ? "with-attack" : ""}`}
          eyebrow={`RECENT STEP ${String(timelineOpen.id).padStart(2, "0")} · ${timelineOpen.actor.toUpperCase()} · ALREADY RESOLVED`}
          onClose={() => setTimelineOpen(null)}
        >
          <div
            className="review-focus-body"
            tabIndex={0}
            role="region"
            aria-label="Resolved step details and cards"
          >
            <ReviewDetails
              review={timelineOpen}
              inspect={(c) => {
                setTimelineOpen(null);
                inspect(c);
              }}
            />
          </div>
          <div className="review-focus-footer">
            <div className="next-step">
              <small>THIS STEP</small>
              <span>Already resolved · nothing to confirm</span>
            </div>
            <div>
              <button
                className="primary-button"
                onClick={() => setTimelineOpen(null)}
              >
                Back to the table
              </button>
            </div>
          </div>
        </Modal>
      )}
      {focused && review && (
        // One window stays open across consecutive steps so each Proceed
        // swaps the content instead of re-opening the dialog.
        <Modal
          key="review-focus"
          title={review.title}
          wide={!!review.cards?.length}
          className={`review-focus ${review.cards?.length ? "with-cards" : ""} ${review.attack ? "with-attack" : ""} ${review.step ? "villain-step" : ""}`}
          eyebrow={`STEP ${String(review.id).padStart(2, "0")} · ${review.actor.toUpperCase()} · ${review.phase === "villain" || review.step ? "VILLAIN PHASE" : "HERO PHASE"}`}
          onClose={() => setCollapsedId(review.id)}
        >
          {review.step && <VillainSteps current={review.step} />}
          <div
            className="review-focus-body"
            key={review.id}
            tabIndex={0}
            role="region"
            aria-label="Action details and cards"
          >
            <ReviewDetails
              review={review}
              inspect={(c) => {
                setCollapsedId(review.id);
                inspect(c);
              }}
            />
          </div>
          <div className="review-focus-footer">
            <div className="next-step">
              <small>UP NEXT</small>
              <span>{next}</span>
            </div>
            <div>
              <button
                className="secondary-button"
                onClick={() => setCollapsedId(review.id)}
              >
                View table <kbd aria-hidden="true">Esc</kbd>
              </button>
              <button
                ref={focusButton}
                data-proceed
                className="primary-button"
                onKeyDown={ignoreRepeat}
                onClick={() => send({ type: "PROCEED" })}
              >
                Proceed <kbd aria-hidden="true">Enter</kbd>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
// Physical components keep public cards face up and hidden decks face down.
function HealthDial({
  value,
  max,
  label,
  villain = false,
  infinite = false,
}: {
  value: number;
  max: number;
  label: string;
  villain?: boolean;
  infinite?: boolean;
}) {
  if (infinite)
    return (
      <div
        className={`health-dial ${villain ? "villain-dial" : "hero-dial"} infinite`}
        role="img"
        aria-label={`${label}: infinite`}
      >
        <PremiumToken kind="health" />
        <strong>∞</strong>
        <span>
          <b>HP</b>
          <small>/ ∞</small>
        </span>
      </div>
    );
  return (
    <div
      className={`health-dial ${villain ? "villain-dial" : "hero-dial"} ${value <= max * 0.25 ? "low" : ""}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.max(0, value)}
    >
      <PremiumToken kind="health" />
      <strong>{String(Math.max(0, value)).padStart(2, "0")}</strong>
      <span>
        <b>HP</b>
        <small>/ {max}</small>
      </span>
    </div>
  );
}
function TablePile({
  kind,
  count,
  top,
  onOpen,
  label,
}: {
  kind: "hero" | "encounter" | "discard";
  count: number;
  top?: Piece;
  onOpen?: () => void;
  label: string;
}) {
  const face = (
    <>
      <span className={`pile-face ${count ? "has-cards" : "empty-pile"}`}>
        {top ? (
          <CardImage code={top.code} />
        ) : kind === "discard" ? (
          <Trash size={23} weight="thin" />
        ) : count === 0 ? (
          <Stack size={23} weight="thin" />
        ) : (
          <CardBack kind={kind} />
        )}
        <b className="pile-count">{count}</b>
      </span>
      <span className="table-pile-label">
        {label}
        {onOpen && <Eye size={11} />}
      </span>
    </>
  );
  return onOpen ? (
    <button
      className={`table-pile ${kind}-pile`}
      onClick={onOpen}
      aria-label={`${label}, ${plural(count, "card")}. Inspect pile`}
    >
      {face}
    </button>
  ) : (
    <div
      className={`table-pile ${kind}-pile`}
      aria-label={`${label}, ${plural(count, "card")}${count ? ", face down" : ", empty"}`}
    >
      {face}
    </div>
  );
}
/** The hero name of a seat, for cards placed in that player's play area. */
function heroOf(s: GameState, playerId: string) {
  return (
    HEROES.find(
      (h) => h.id === s.players.find((seat) => seat.id === playerId)?.heroId,
    )?.name || "a hero"
  );
}
/** Tower Defense: Proxima Midnight and Corvus Glaive side by side, each
 * with its attachments, and the active villain marked. */
/** The Journey Through Hel: a compact track of the three side schemes, each
 * locked by its minion, then Odin. */
function HelaJourney({ game }: { game: GameState }) {
  const odin = helaOdin(game);
  const free = !!odin && !helaOdinCaptive(game);
  const holder = free
    ? game.players.find((seat) =>
        seatView(game, seat).player.inPlay.some((p) => p.id === odin.id),
      )
    : undefined;
  const hero = HEROES.find((h) => h.id === holder?.heroId)?.name;
  const steps = HELA_JOURNEY.map(({ scheme, minion }, index) => {
    const inPlay = game.sideSchemes.find((p) => p.code === scheme);
    const cleared = (game.victoryDisplay || []).some((p) => p.code === scheme);
    const locked = !!inPlay && helaSchemeLocked(game, inPlay.id);
    const state = cleared
      ? "cleared"
      : locked
        ? "locked"
        : inPlay
          ? "active"
          : "ahead";
    return {
      scheme,
      index,
      state,
      description: `${card(scheme).name}: ${
        state === "locked"
          ? `locked by ${card(minion).name}`
          : state === "active"
            ? `in play, ${inPlay!.counters} threat`
            : state === "cleared"
              ? "cleared"
              : `set aside with ${card(minion).name}`
      }`,
    };
  });
  const odinLabel = !odin
    ? "Odin: lost"
    : free
      ? `Odin: free, controlled by ${hero || "the first player"}`
      : "Odin: captive";
  return (
    <div className="hela-journey">
      <span className="small-label">JOURNEY THROUGH HEL</span>
      <ol aria-label="Journey Through Hel">
        {steps.map((step) => (
          <li
            className={step.state}
            key={step.scheme}
            aria-label={step.description}
            title={step.description}
          >
            <i aria-hidden="true">{step.index + 1}</i>
          </li>
        ))}
        <li
          className={`odin ${free ? "free" : ""}`}
          aria-label={odinLabel}
          title={odinLabel}
        >
          <span aria-hidden="true">
            ODIN · {!odin ? "LOST" : free ? "FREE" : "CAPTIVE"}
          </span>
        </li>
      </ol>
    </div>
  );
}
function TowerVillains({
  game: s,
  inspect,
  send,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
  send?: (c: Command) => void;
}) {
  const td = s.towerDefense!;
  return (
    <div
      className="villain-area tower-villains"
      role="group"
      aria-label="Villains"
    >
      {(["proxima", "corvus"] as TowerKey[]).map((key) => {
        const v = towerVillain(s, key)!;
        const partner = towerVillain(
          s,
          key === "proxima" ? "corvus" : "proxima",
        )!;
        const active = td.active === key;
        const name = card(v).name;
        const stats = enemyStats(s, v);
        return (
          <div
            className={`tower-villain${active ? " active" : ""}`}
            key={key}
            data-piece-id={v.id}
            role="group"
            aria-label={active ? `${name}, the active villain` : name}
          >
            <div className="host-card-stack">
              <button
                className="table-card villain-card"
                onClick={() => inspect({ code: v.code })}
                aria-label={`Inspect ${name}`}
              >
                <CardImage code={v.code} />
                <span className="inspect-hint">
                  <Eye size={13} /> Inspect
                </span>
              </button>
              <AttachedCards game={s} host={v} inspect={inspect} send={send} />
            </div>
            <div className="villain-info">
              <span className="small-label">
                {active ? "ACTIVE VILLAIN" : "VILLAIN"} · STAGE{" "}
                {["", "I", "II", "III"][v.stage]}
              </span>
              <VillainName className="villain-name-long" name={name} />
              <HealthDial
                value={v.hp}
                max={v.maxHp}
                label={`${name} HP`}
                villain
              />
              <div className="enemy-stats stat-row">
                <StatToken
                  kind="attack"
                  value={stats.attack}
                  label="ATK"
                  compact
                />
                <StatToken
                  kind="threat"
                  value={stats.scheme}
                  label="SCH"
                  compact
                />
              </div>
              <Status piece={v} />
              {v.hp === 0 && (
                <span className="stat-caption" role="status">
                  Cannot be defeated while {card(partner).name} has hit points
                  remaining
                </span>
              )}
              {active && s.phase === "villain" && (
                <span className="stat-caption">
                  Activates this villain phase
                </span>
              )}
              {!active && s.phase !== "villain" && (
                <span className="stat-caption">
                  Activates in the next villain phase
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
/** The Wrecking Crew: four villains, the active one lit, each with his
 * side scheme's threat and his own encounter deck. */
/** Every Kang shares the title: the subtitle names this version. */
/** A villain's name in capitals that shrinks until its longest word fits on
 * one line, instead of breaking inside a word ("SANDMA / N"). */
function VillainName({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const heading = ref.current;
    if (!heading) return;
    const fit = () => {
      heading.style.fontSize = "";
      const width = heading.clientWidth;
      const widest = Math.max(
        0,
        ...[...heading.querySelectorAll(".villain-name-word")].map(
          (word) => word.getBoundingClientRect().width,
        ),
      );
      if (!width || widest <= width) return;
      const size = parseFloat(getComputedStyle(heading).fontSize);
      heading.style.fontSize = `${Math.max(12, Math.floor((size * width * 10) / widest) / 10)}px`;
    };
    fit();
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    if (typeof ResizeObserver === "undefined")
      return () => {
        live = false;
      };
    const observer = new ResizeObserver(fit);
    observer.observe(heading);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [name]);
  return (
    <h2 ref={ref} className={className}>
      {name
        .toUpperCase()
        .split(/\s+/)
        .map((word, i) => (
          <Fragment key={i}>
            {i ? " " : ""}
            <span className="villain-name-word">{word}</span>
          </Fragment>
        ))}
    </h2>
  );
}
function KangName({ name }: { name: string }) {
  const m = /^(.*?) \((.*)\)$/.exec(name);
  if (!m) return <>{name.toUpperCase()}</>;
  return (
    <>
      {m[1].toUpperCase()}{" "}
      <span className="villain-subtitle">({m[2].toUpperCase()})</span>
    </>
  );
}
/** Kang: the stage, the villain gaps and the other game areas. */
function kangObjective(s: GameState) {
  const k = s.kang!;
  if (k.stage === 1)
    return k.advancing
      ? "Kang (I) is defeated · stage 2 at the end of the phase"
      : "Defeat Kang (I)";
  if (k.stage === 3)
    return kangVillainAbsent(s)
      ? "Join another game area at the end of the phase"
      : `Defeat ${card(s.villain).name} in your game area`;
  return "Defeat Kang (III)";
}
function KangTimeline({ game: s }: { game: GameState }) {
  const k = s.kang!;
  const mine = kangAreaOf(s, s.activePlayerId);
  const others = (k.areas || []).filter((a) => a !== mine);
  const absent = kangVillainAbsent(s);
  const prohibited = absent ? undefined : kangDamageProhibited(s, s.villain.id);
  return (
    <div className="kang-timeline" role="group" aria-label="Kang's timeline">
      <span className="stat-caption kang-stage">
        {k.stage === 1
          ? "Stage 1 · Kang's Arrival"
          : k.stage === 3
            ? `Stage 3 · ${k.areas!.length} separate game area${k.areas!.length === 1 ? "" : "s"}`
            : "Stage 4 · Kang's Wrath"}
      </span>
      {absent && (
        <span className="stat-caption" role="status">
          {k.stage === 1
            ? "Defeated · no villain in play until the main scheme advances at the end of the phase"
            : "Defeated · this game area joins another at the end of the phase"}
        </span>
      )}
      {prohibited && (
        <span className="stat-caption" role="status">
          {prohibited}
        </span>
      )}
      {k.stage === 3 && (
        <span
          className="stat-caption"
          aria-label={`Kang's Dominion facedown under Kang's Wrath: ${k.underWrath.length}; acceleration tokens on The Master of Time: ${s.encounter.acceleration}`}
        >
          Dominions under Kang's Wrath · {k.underWrath.length} · acceleration on
          The Master of Time · {s.encounter.acceleration}
        </span>
      )}
      {others.map((a) => {
        const v = kangAreaView(s, a);
        const scheme = card(v.scheme.code);
        const limit =
          (scheme.threat || 0) * (scheme.threat_fixed ? 1 : s.playerCount);
        const heroes = a.players
          .map((id) => heroCard(seatView(s, id)).name)
          .join(" & ");
        return (
          <div
            className="kang-area"
            key={a.id}
            role="group"
            aria-label={`${heroes}'s game area: ${a.villainGone ? "Kang defeated" : `${card(v.villain).name}, ${v.villain.hp} of ${v.villain.maxHp} hit points`}; ${scheme.name}, ${v.scheme.threat} of ${limit} threat`}
          >
            <b>{heroes}</b>
            <span>
              {a.villainGone
                ? "Kang defeated"
                : `${card(v.villain).name} · ${v.villain.hp}/${v.villain.maxHp}`}
            </span>
            <span>
              {scheme.name} · {v.scheme.threat}/{limit}
              {a.leaving ? " · leaving" : ""}
            </span>
            {(v.sideSchemes.length > 0 || v.minions.length > 0) && (
              <span>
                {v.sideSchemes.length} side scheme
                {v.sideSchemes.length === 1 ? "" : "s"} · {v.minions.length}{" "}
                minion{v.minions.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
/** The Sinister Six: the villains in play by activation order. */
function SixVillains({
  game: s,
  inspect,
  send,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
  send?: (c: Command) => void;
}) {
  const st = s.sinisterSix!;
  const villains = sixVillains(s);
  return (
    <div
      className="villain-area tower-villains crew-villains"
      role="group"
      aria-label="Villains"
    >
      <p className="crew-objective" role="status">
        {villains.length} in play · {st.setAside.length} set aside, ready to
        ambush
      </p>
      {!villains.length && (
        <p className="stat-caption">
          No villain is in play: the next activation ambushes you.
        </p>
      )}
      {villains.map((v) => {
        const name = card(v).name;
        const active = st.active === v.code;
        const stats = enemyStats(s, v);
        return (
          <div
            className={`tower-villain${active ? " active" : ""}`}
            key={v.id}
            data-piece-id={v.id}
            role="group"
            aria-label={active ? `${name}, the active villain` : name}
          >
            <div className="host-card-stack">
              <button
                className="table-card villain-card"
                onClick={() => inspect({ code: v.code })}
                aria-label={`Inspect ${name}`}
              >
                <CardImage code={v.code} />
                <span className="inspect-hint">
                  <Eye size={13} /> Inspect
                </span>
              </button>
              <AttachedCards game={s} host={v} inspect={inspect} send={send} />
            </div>
            <div className="villain-info">
              <span className="small-label">
                {active ? "ACTIVE VILLAIN" : "VILLAIN"} · ORDER{" "}
                {sixOrder(v.code)}
              </span>
              <VillainName className="villain-name-long" name={name} />
              <HealthDial
                value={v.hp}
                max={v.maxHp}
                label={`${name} HP`}
                villain
              />
              <div className="enemy-stats stat-row">
                <StatToken
                  kind="attack"
                  value={stats.attack}
                  label="ATK"
                  compact
                />
                <StatToken
                  kind="threat"
                  value={stats.scheme}
                  label="SCH"
                  compact
                />
              </div>
              <Status piece={v} />
              {active && (
                <span className="stat-caption">
                  Has the active counter · passes it on after damaging a hero
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function HorsemenVillains({
  game: s,
  inspect,
  send,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
  send?: (c: Command) => void;
}) {
  const st = s.horsemen!;
  return (
    <div
      className="villain-area tower-villains crew-villains"
      role="group"
      aria-label="Villains"
    >
      <p className="crew-objective" role="status">
        None falls while another has hit points
      </p>
      {st.row.map((key) => {
        const v = horsemanVillain(s, key)!;
        const name = card(v).name;
        const active = st.active === key;
        const stats = enemyStats(s, v);
        return (
          <div
            className={`tower-villain${active ? " active" : ""}`}
            key={key}
            data-piece-id={v.id}
            role="group"
            aria-label={active ? `${name}, the active villain` : name}
          >
            <div className="host-card-stack">
              <button
                className="table-card villain-card"
                onClick={() => inspect({ code: v.code })}
                aria-label={`Inspect ${name}`}
              >
                <CardImage code={v.code} />
                <span className="inspect-hint">
                  <Eye size={13} /> Inspect
                </span>
              </button>
              <AttachedCards game={s} host={v} inspect={inspect} send={send} />
            </div>
            <div className="villain-info">
              <span className="small-label">
                {active ? "ACTIVE VILLAIN" : "VILLAIN"} · SIDE{" "}
                {v.code.endsWith("b") ? "B" : "A"}
              </span>
              <VillainName className="villain-name-long" name={name} />
              <HealthDial
                value={v.hp}
                max={v.maxHp}
                label={`${name} HP`}
                villain
              />
              <div className="enemy-stats stat-row">
                <StatToken
                  kind="attack"
                  value={stats.attack}
                  label="ATK"
                  compact
                />
                <StatToken
                  kind="threat"
                  value={stats.scheme}
                  label="SCH"
                  compact
                />
              </div>
              <Status piece={v} />
              {active && (
                <span className="stat-caption">
                  Has the active counter · passes it on after activating
                </span>
              )}
              {!horsemanStanding(s, v) && (
                <span className="stat-caption">
                  At 0 · falls once all four are at 0
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function CrewVillains({
  game: s,
  inspect,
  send,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
  send?: (c: Command) => void;
}) {
  const wc = s.wreckingCrew!;
  return (
    <div
      className="villain-area tower-villains crew-villains"
      role="group"
      aria-label="Villains"
    >
      <p className="crew-objective" role="status">
        Defeat all four villains · {wc.defeated.length} of 4 defeated
      </p>
      {CREW_KEYS.map((key) => {
        const v = crewVillain(s, key);
        const name = card(CREW_VILLAINS[key][0]).name;
        if (!v)
          return (
            <div
              className="tower-villain crew-defeated"
              key={key}
              role="group"
              aria-label={`${name}, defeated`}
            >
              <span className="small-label">DEFEATED</span>
              <VillainName className="villain-name-long" name={name} />
            </div>
          );
        const active = wc.active === key;
        const stats = enemyStats(s, v);
        const scheme = crewScheme(s, key);
        const deck = crewDeckCounts(s, key);
        return (
          <div
            className={`tower-villain${active ? " active" : ""}`}
            key={key}
            data-piece-id={v.id}
            role="group"
            aria-label={active ? `${name}, the active villain` : name}
          >
            <div className="host-card-stack">
              <button
                className="table-card villain-card"
                onClick={() => inspect({ code: v.code })}
                aria-label={`Inspect ${name}`}
              >
                <CardImage code={v.code} />
                <span className="inspect-hint">
                  <Eye size={13} /> Inspect
                </span>
              </button>
              <AttachedCards game={s} host={v} inspect={inspect} send={send} />
            </div>
            <div className="villain-info">
              <span className="small-label">
                {active ? "ACTIVE VILLAIN" : "VILLAIN"} ·{" "}
                {s.difficulty === "expert" ? "B" : "A"}
              </span>
              <VillainName className="villain-name-long" name={name} />
              <HealthDial
                value={v.hp}
                max={v.maxHp}
                label={`${name} HP`}
                villain
              />
              <div className="enemy-stats stat-row">
                <StatToken
                  kind="attack"
                  value={stats.attack}
                  label="ATK"
                  compact
                />
                <StatToken
                  kind="threat"
                  value={stats.scheme}
                  label="SCH"
                  compact
                />
              </div>
              <Status piece={v} />
              {scheme && (
                <span
                  className="stat-caption"
                  aria-label={`${card(scheme).name}: ${scheme.counters} threat of 10`}
                >
                  {card(scheme).name} · {scheme.counters}/10 threat
                </span>
              )}
              <span
                className="stat-caption"
                aria-label={`${name}'s encounter deck: ${deck.deck} cards, ${deck.discard} in the discard pile`}
              >
                Deck {deck.deck} · discard {deck.discard}
              </span>
              {active && (
                <span className="stat-caption">
                  {s.phase === "villain"
                    ? "Activates and deals encounter cards this villain phase"
                    : "Has the active counter"}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
/** Tower Defense: both main schemes, Focused Defense on the active one. */
const MAGOG_CROWDS = [
  THE_CHAMPION,
  THE_CHAMPION_CHEERING,
  THE_CHALLENGERS,
  THE_CHALLENGERS_CHEERING,
];
/** Melee in the Mojo-seum: The Challengers and The Champion together, each
 * with its ratings counters toward its flip and the end of the game. */
/** God of Lies: Loki, God of Lies and Worlds Collide, outside the group's
 * game area. */
function GodOfLiesPanel({
  game: s,
  inspect,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
}) {
  const panel = godOfLiesPanel(s);
  if (!panel) return null;
  return (
    <div
      className="scenario-environment magog-crowds god-of-lies"
      role="group"
      aria-label="Loki, God of Lies and Worlds Collide"
    >
      <span className="small-label">OUTSIDE YOUR GAME AREA</span>
      <div className="crowd-row champion">
        <button
          className="environment-card"
          onClick={() => inspect({ code: panel.loki })}
          aria-label="Inspect Loki, God of Lies"
        >
          <CardImage code={panel.loki} />
        </button>
        <div>
          <span className="small-label">
            {panel.loki === GOD_OF_LIES_LOKI ? "VILLAIN" : "VILLAIN · FLIPPED"}
          </span>
          <strong>Loki, God of Lies</strong>
          <span
            className="environment-counter tower-damage"
            aria-label={`Loki, God of Lies health: ${panel.hp} of ${panel.maxHp}`}
          >
            <PremiumToken kind="health" />
            {panel.hp} / {panel.maxHp} HP
          </span>
          <span className="tower-meter" aria-hidden="true">
            <i style={{ width: `${(100 * panel.hp) / panel.maxHp}%` }} />
          </span>
          <span className="stat-caption">
            Only shatter counters wound him · {panel.shatter} on the Avatar
            {panel.loki === GOD_OF_LIES_LOKI
              ? ` · flips at ${panel.flipAt}`
              : ""}
          </span>
        </div>
      </div>
      <div className="crowd-row challengers">
        <button
          className="environment-card"
          onClick={() => inspect({ code: WORLDS_COLLIDE })}
          aria-label="Inspect Worlds Collide"
        >
          <CardImage code={WORLDS_COLLIDE} />
        </button>
        <div>
          <span className="small-label">MAIN SCHEME</span>
          <strong>Worlds Collide</strong>
          <span
            className="environment-counter"
            aria-label={`Worlds Collide threat: ${panel.worlds} of ${panel.target}`}
          >
            <PremiumToken kind="threat" />
            {panel.worlds} / {panel.target} threat
          </span>
          <span
            className="stat-caption"
            role={panel.doomed ? "status" : undefined}
          >
            {panel.doomed
              ? "Complete: defeat Loki before the player phase ends"
              : "A completed scheme or a defeated hero adds 1 · at 2 you lose"}
          </span>
        </div>
      </div>
      {panel.avatars.length > 0 && (
        <span className="stat-caption">
          Set aside: {panel.avatars.map((code) => card(code).name).join(" · ")}
        </span>
      )}
    </div>
  );
}
function MagogCrowds({
  game: s,
  inspect,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
}) {
  return (
    <div
      className="scenario-environment magog-crowds"
      role="group"
      aria-label="Ratings war"
    >
      <span className="small-label">RATINGS WAR</span>
      {(["challengers", "champion"] as const).map((side) => {
        const p = magogCrowd(s, side);
        if (!p) return null;
        const cheering = magogCheering(s, side);
        const counters = `${p.counters} ratings ${p.counters === 1 ? "counter" : "counters"}`;
        return (
          <div className={`crowd-row ${side}`} key={p.id}>
            <button
              className="environment-card"
              onClick={() => inspect({ code: p.code, piece: p })}
              aria-label={`Inspect ${card(p).name}`}
            >
              <CardImage code={p.code} />
            </button>
            <div>
              <span className="small-label">
                {cheering ? "CHEERING" : "BOOING"}
              </span>
              <strong>{card(p).name}</strong>
              <span
                className="environment-counter"
                aria-label={`${card(p).name}: ${counters}`}
              >
                <PremiumToken kind="counter" />
                {p.counters} {p.counters === 1 ? "rating" : "ratings"}
              </span>
              <span className={`ratings-meter ${side}`} aria-hidden="true">
                <i
                  style={{
                    width: `${Math.min(100, (100 * p.counters) / magogFinishAt(s))}%`,
                  }}
                />
              </span>
              <span className="stat-caption">
                {!cheering
                  ? `Flips at ${magogFlipAt(s)}`
                  : side === "champion"
                    ? `You lose at ${magogFinishAt(s)}`
                    : `You win at ${magogFinishAt(s)}`}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
function TowerMainSchemes({
  game: s,
  inspect,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
}) {
  const td = s.towerDefense!;
  const acceleration =
    s.encounter.acceleration +
    s.sideSchemes.reduce(
      (n, p) =>
        n + (card(p).scheme_acceleration || 0) + (p.accelerationTokens || 0),
      0,
    );
  return (
    <>
      {(["proxima", "corvus"] as TowerKey[]).map((key) => {
        const scheme = towerScheme(s, key)!;
        const c = card(scheme.code);
        const limit = towerDefenseSchemeLimit(s, scheme.code);
        const focused = td.active === key;
        const escalation =
          (c.escalation_threat || 0) *
          (c.escalation_threat_fixed ? 1 : s.playerCount);
        return (
          <div
            className={`main-scheme tower-main${focused ? " focused" : ""}${scheme.threat >= limit - 2 ? " critical" : ""}`}
            key={key}
            role="group"
            aria-label={`${c.name}, ${key === "proxima" ? "Proxima Midnight" : "Corvus Glaive"}'s scheme`}
          >
            <div className="scheme-heading">
              <span className="small-label">
                {key === "proxima" ? "PROXIMA" : "CORVUS"}
              </span>
              {focused ? (
                <button
                  className="scheme-stage tower-focus-chip"
                  onClick={() => inspect({ code: FOCUSED_DEFENSE })}
                  aria-label={`Focused Defense is attached to ${c.name}. Inspect Focused Defense`}
                >
                  FOCUSED · {key === "proxima" ? "1B" : "2B"}
                </button>
              ) : (
                <span className="scheme-stage">
                  {key === "proxima" ? "1B" : "2B"}
                </span>
              )}
            </div>
            <button
              onClick={() => inspect({ code: scheme.code })}
              className="scheme-card"
              aria-label={`Inspect ${c.name}`}
            >
              <CardImage code={scheme.code} />
            </button>
            {s.attachments.some(
              (a) =>
                a.attachedTo === `main:${scheme.code}` &&
                a.code !== FOCUSED_DEFENSE,
            ) && (
              <AttachedCards
                game={s}
                host={{
                  ...s.villain,
                  id: `main:${scheme.code}`,
                  code: scheme.code,
                }}
                inspect={inspect}
              />
            )}
            <StatToken
              kind="threat"
              value={scheme.threat}
              max={limit}
              label={`${c.name} threat`}
            />
            <div className="threat-track">
              {Array.from({ length: limit }, (_, i) => (
                <i className={i < scheme.threat ? "filled" : ""} key={i} />
              ))}
            </div>
            <p
              title={
                key === "proxima"
                  ? `When Under Siege would be completed, its threat is removed and Avengers Tower takes ${6 * s.playerCount} damage.`
                  : "When The Armies of Thanos would be completed, its threat is removed and each player is dealt a facedown encounter card."
              }
            >
              +{escalation + acceleration} threat each villain phase
            </p>
          </div>
        );
      })}
    </>
  );
}
/** Venom Goblin: the Manhattan main schemes still in play and the glider
 * counter. Completed ones are shown with the environments. */
function VenomGoblinMainSchemes({
  game: s,
  inspect,
}: {
  game: GameState;
  inspect: (c: Inspect) => void;
}) {
  const st = s.venomGoblin!;
  const sideAcceleration = s.sideSchemes.reduce(
    (n, p) =>
      n + (card(p).scheme_acceleration || 0) + (p.accelerationTokens || 0),
    0,
  );
  return (
    <>
      {GLIDER_KEYS.filter((key) => !st.flipped.includes(key)).map((key) => {
        const scheme = vgScheme(s, key)!;
        const c = card(scheme.code);
        const limit = vgSchemeLimit(s, key);
        const glider = st.glider === key;
        const escalation =
          (c.escalation_threat || 0) *
          (c.escalation_threat_fixed ? 1 : s.playerCount);
        return (
          <div
            className={`main-scheme tower-main${glider ? " focused" : ""}${scheme.threat >= limit - 2 ? " critical" : ""}`}
            key={key}
            role="group"
            aria-label={glider ? `${c.name}, with the glider counter` : c.name}
          >
            <div className="scheme-heading">
              <span className="small-label">{key.toUpperCase()}</span>
              <span
                className={`scheme-stage${glider ? " tower-focus-chip vg-glider-chip" : ""}`}
              >
                {glider ? "GLIDER" : "MAIN"}
              </span>
            </div>
            <button
              onClick={() => inspect({ code: scheme.code })}
              className="scheme-card"
              aria-label={`Inspect ${c.name}`}
            >
              <CardImage code={scheme.code} />
            </button>
            <StatToken
              kind="threat"
              value={scheme.threat}
              max={limit}
              label={`${c.name} threat`}
            />
            <div className="threat-track">
              {Array.from({ length: limit }, (_, i) => (
                <i className={i < scheme.threat ? "filled" : ""} key={i} />
              ))}
            </div>
            <p
              title={
                glider
                  ? "Encounter cards that affect the main scheme affect this one."
                  : "This main scheme gathers its own threat each villain phase."
              }
            >
              +
              {escalation +
                scheme.acceleration +
                (glider ? sideAcceleration : 0)}{" "}
              threat each villain phase
            </p>
          </div>
        );
      })}
    </>
  );
}
/** Age of Apocalypse campaign: the mission area (the MISSION side scheme,
 * the minions and the allies at the mission). */
function AoaMissionArea({
  game,
  inspect,
}: {
  game: GameState;
  inspect: (target: { code: string; piece?: Piece }) => void;
}) {
  const view = aoaMissionView(game);
  if (!view) return null;
  const owner = (id?: string) => {
    const seat = game.players.find((p) => p.id === id);
    return seat ? HEROES.find((h) => h.id === seat.heroId)?.name : undefined;
  };
  return (
    <section className="aoa-mission-area" aria-label="Mission area">
      <span className="table-group-label">MISSION AREA</span>
      {view.scheme ? (
        <div className="aoa-mission-scheme" data-piece-id={view.scheme.id}>
          <button
            className="scheme-card"
            onClick={() =>
              inspect({ code: view.scheme!.code, piece: view.scheme })
            }
            aria-label={`Inspect ${card(view.scheme.code).name}`}
          >
            <CardImage code={view.scheme.code} />
          </button>
          <div className="side-scheme-counter">
            <span className="threat-chip">
              <PremiumToken kind="threat" />
              <b>{view.scheme.counters}</b>
            </span>
            <span>
              Attempts {view.attempts}/{view.limit}
            </span>
            {view.reduction > 0 && (
              <span>Next ally to the mission −{view.reduction}</span>
            )}
          </div>
        </div>
      ) : (
        <p className="aoa-mission-result" role="status">
          {view.mission ? card(view.mission).name : "Mission"}:{" "}
          {view.defeated ? "defeated" : "not defeated"}
          {view.finished ? " · finished" : ""}
        </p>
      )}
      {view.minions.map(({ piece, hp, immune }) => (
        <div
          key={piece.id}
          className="aoa-mission-card"
          data-piece-id={piece.id}
        >
          <button
            className="scheme-card"
            onClick={() => inspect({ code: piece.code, piece })}
            aria-label={`Inspect ${card(piece.code).name}`}
          >
            <CardImage code={piece.code} />
          </button>
          <span>
            {card(piece.code).name} · {Math.max(0, hp - piece.damage)}/{hp} hit
            points
          </span>
          {immune && (
            <small>
              Cannot take damage while another minion is at the mission
            </small>
          )}
        </div>
      ))}
      {view.allies.map(({ piece, attack, thwart, hp, icons, upgrades }) => (
        <div
          key={piece.id}
          className="aoa-mission-card"
          data-piece-id={piece.id}
        >
          <button
            className="scheme-card"
            onClick={() => inspect({ code: piece.code, piece })}
            aria-label={`Inspect ${card(piece.code).name} at the mission`}
          >
            <CardImage code={piece.code} />
          </button>
          <span>
            {card(piece.code).name}
            {owner(piece.ownerId) ? ` (${owner(piece.ownerId)})` : ""} · THW{" "}
            {thwart} · ATK {attack} · {Math.max(0, hp - piece.damage)}/{hp} hit
            points
          </span>
          <small>
            {icons.length ? icons.join(", ") : "no resource icon"}
            {upgrades.length
              ? ` · ${upgrades.map((u) => card(u.code).name).join(", ")}`
              : ""}
          </small>
        </div>
      ))}
    </section>
  );
}
function AttachedCards({
  game,
  host,
  inspect,
  send,
}: {
  game: GameState;
  host: Piece;
  inspect: (c: Inspect) => void;
  send?: (c: Command) => void;
}) {
  const attachments = attachmentsFor(game, host.id);
  if (!attachments.length) return null;
  return (
    <div
      className="attached-cards"
      aria-label={`Attached to ${card(host).name}`}
    >
      <span className="attachment-connection">
        ATTACHED · {attachments.length}
      </span>
      <div className="attached-card-list">
        {attachments.map((p) => (
          <div className="attached-piece" key={p.id}>
            <button
              className="attached-card"
              onClick={() => inspect({ code: p.code, piece: p })}
              aria-label={`Inspect ${card(p).name}, attached to ${card(host).name}`}
            >
              <CardImage code={p.code} />
              <span>{card(p).name}</span>
            </button>
            {p.code === ODIN && (p.attachedTo || "").startsWith("main") && (
              <small>Captive</small>
            )}
            {p.code === "32149" && (
              <small aria-label={`Magnetic Bubble damage: ${p.damage} of 8`}>
                {p.damage}/8 damage
              </small>
            )}
            {p.code === "04064" && (
              <small aria-label={`Machine Gun ammo: ${p.counters}`}>
                {p.counters} ammo
              </small>
            )}
            {p.code === "04065" && (
              <small aria-label={`Crossbones' Armor damage: ${p.damage} of 5`}>
                {p.damage}/5 damage
              </small>
            )}
            {p.code === ENCASED_IN_ICE && (
              <small
                aria-label={`Encased in Ice damage: ${p.damage} of ${ICE_LIMIT}`}
              >
                {p.damage}/{ICE_LIMIT} damage
              </small>
            )}
            {["27137", "27138", "27139"].includes(p.code) && (
              <small
                aria-label={`${card(p).name}: ${p.counters} bomb counters`}
              >
                {p.counters} {p.counters === 1 ? "bomb" : "bombs"}
              </small>
            )}
            {p.code === "39018" && (
              <small
                aria-label={`${card(p).name}: ${p.counters} sword counters`}
              >
                {p.counters} {p.counters === 1 ? "sword" : "swords"} · +
                {p.counters} ATK
              </small>
            )}
            {BOARD_BACKS.includes(p.code) && (
              <small aria-label={`${card(p).name}: ${boardCaption(game, p)}`}>
                {p.counters} {p.counters === 1 ? "secret" : "secrets"}
              </small>
            )}
            {!!fneAttachmentCaption(game, p) && (
              <small
                aria-label={`${card(p).name}: ${fneAttachmentCaption(game, p)}`}
              >
                {fneAttachmentCaption(game, p)}
              </small>
            )}
            {!!cwAttachmentCaption(game, p) && (
              <small
                aria-label={`${card(p).name}: ${cwAttachmentCaption(game, p)}`}
              >
                {cwAttachmentCaption(game, p)}
              </small>
            )}
            {(!!HYPNOTIC_GAZES[p.code] ||
              TRANCES.includes(p.code) ||
              TEMPTATIONS.includes(p.code)) && (
              <small aria-label={`${card(p).name}: ${enchantmentCaption(p)}`}>
                {enchantmentCaption(p)}
              </small>
            )}
            {p.code === HEAD_OF_STEAM && (
              <small aria-label={`Head of Steam: retaliate ${momentum(game)}`}>
                retaliate {momentum(game)}
              </small>
            )}
            {p.code === HIDDEN_IN_THE_CLUTTER && (
              <small
                aria-label={`Hidden in the Clutter damage: ${p.damage || 0} of 3`}
              >
                {p.damage || 0}/3 damage
              </small>
            )}
            {p.code === STINGER_TAIL && (
              <small aria-label={`Stinger Tail damage: ${p.damage} of 5`}>
                {p.damage}/5 damage · retaliate 2
              </small>
            )}
            {p.code === "39048" && (
              <small
                aria-label={`${card(p).name}: ${p.counters} stake counters`}
              >
                {p.counters} {p.counters === 1 ? "stake" : "stakes"} · +1 ATK
                and piercing
              </small>
            )}
            {game.playerCount > 1 && p.ownerId && (
              <small>
                {
                  HEROES.find(
                    (h) =>
                      h.id ===
                      game.players.find((seat) => seat.id === p.ownerId)
                        ?.heroId,
                  )?.name
                }
              </small>
            )}
            {[
              "01100",
              "01118",
              "01119",
              "01141",
              "01142",
              "01152",
              "01153",
            ].includes(p.code) && (
              <button
                className="text-button"
                disabled={!send || game.player.form !== "hero"}
                onClick={() => send?.({ type: "ABILITY", id: p.id })}
              >
                Remove
              </button>
            )}
            {[
              ...mutagenAttachmentActions(game, p),
              ...goblinModuleAttachmentActions(game, p),
              ...([
                "04072",
                "04073",
                "04074",
                "04075",
                "04132",
                "04133",
                "16064",
                "16109",
                "16131",
                "16122",
                "16123",
                "16124",
                "16125",
                "16126",
                "04148",
                "04149",
                "25032",
                "21179",
                "29038",
                "32059",
                "32067",
                "32068",
                "32094",
                "32095",
                "32096",
                "32107",
                "32150",
                "21083",
                "21103",
                "21104",
                "21158",
                // The Wrecking Crew: Held Hostage, Magic Crowbar, Wrecker's
                // Command, Ball and Chain and Bulldozer's Helmet.
                "07005",
                "07006",
                "07007",
                "07020",
                "07021",
                "07036",
                "07049",
                "07050",
                // The Hood: Established Dominance, his Mantle and Pistol.
                "24007",
                "24008",
                "24009",
                // Symbiotic Strength: Improvised Weapons.
                "27164",
                // Mysterio: Humongous Hallucination, Induced Panic and
                // Delusion of Collusion.
                "27089",
                "27153",
                "27170",
                // Venom Goblin: We Are One; Goblin Gear: Advanced Glider.
                "27120",
                "27136",
                // Osborn Tech: all six attachments.
                "27147",
                "27148",
                "27149",
                "27150",
                "27151",
                "27152",
                // Spiral's Swords; Mojo's Major Domo; Morlock Siege and
                // Military Grade.
                "39018",
                MAJOR_DOMO,
                BOLSTERED_BY_WRATH,
                PUSHED_TO_THE_LIMIT,
                TITANIUM_EXOSKELETON,
                INHIBITOR_COLLAR,
                // Juggernaut's Helmet; Mister Sinister's superpower sets.
                HELMET,
                AERIAL_BOMBARDMENT,
                OUT_OF_REACH,
                IMPERVIOUS,
                // Stryfe's identity conditions.
                MIND_TRAP,
                PSYCHIC_INERTIA,
                // Dark Beast's High-Tech Goggles and Genetic Enhancement;
                // Genosha's Escaped Mutant.
                "45122",
                "45123",
                "45137",
                // Black Widow's Stun Net.
                STUN_NET,
                // Baron Zemo's Sword.
                ZEMO_SWORD,
                // Enchantress: the Trances, Temptations, Seduced, her Crown;
                // Trickster Magic's Love Triangle.
                ...TRANCES,
                ...TEMPTATIONS,
                "55015",
                ENCHANTRESS_CROWN,
                LOVE_TRIANGLE,
                // God of Lies: Wrapped in Chains.
                WRAPPED_IN_CHAINS,
                // Fear No Evil: the Art pieces, Electric Charge, Hardheaded
                // and Flight Serum.
                ...FNE_ACTION_CODES,
                // Civil War: Neptune's Trident and Horn of Proteus;
                // Synthezoid Smackdown: Taskmaster's Sword and Shield.
                NEPTUNES_TRIDENT,
                HORN_OF_PROTEUS,
                TASKMASTERS_SWORD,
                TASKMASTERS_SHIELD,
                // Black Panther (Shuri)'s pack: Energy Truncheon.
                ENERGY_TRUNCHEON,
                // Falcon's pack: Tech-Pac.
                TECH_PAC,
                // Winter Soldier's nemesis set: High-Tech Armament.
                HIGH_TECH_ARMAMENT,
              ].includes(p.code)
                ? abilityOptions(game, p)
                : []),
            ].map((a) => (
              <button
                key={a.id}
                className="text-button"
                disabled={!send}
                aria-label={
                  [
                    "04072",
                    "04073",
                    "04074",
                    "04075",
                    "04132",
                    "04133",
                    "16064",
                    "16109",
                    "16122",
                    "16123",
                    "16124",
                    "16125",
                    "16126",
                    "04148",
                    "04149",
                    "29038",
                    "21083",
                    "21103",
                    "21104",
                    "21158",
                  ].includes(p.code)
                    ? a.label
                    : undefined
                }
                title={
                  [
                    "04072",
                    "04073",
                    "04074",
                    "04075",
                    "04132",
                    "04133",
                    "16064",
                    "16109",
                    "16122",
                    "16123",
                    "16124",
                    "16125",
                    "16126",
                    "04148",
                    "04149",
                    "29038",
                    "21083",
                    "21103",
                    "21104",
                    "21158",
                  ].includes(p.code)
                    ? a.label
                    : undefined
                }
                onClick={() =>
                  send?.({ type: "ABILITY", id: p.id, action: a.id })
                }
              >
                {[
                  "04072",
                  "04073",
                  "04074",
                  "04075",
                  "04132",
                  "04133",
                  "16064",
                  "16109",
                  "16122",
                  "16123",
                  "16124",
                  "16125",
                  "16126",
                  "04148",
                  "04149",
                  "29038",
                  "21103",
                  "21104",
                ].includes(p.code)
                  ? "Remove"
                  : a.label}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function JournalButton({
  entries,
  report = false,
}: {
  entries: GameState["log"];
  report?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const label = report ? "Review mission journal" : "Open mission journal";
  return (
    <>
      <button
        className="journal-button"
        title={label}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <BookOpen size={17} weight="bold" />
        <span>{report ? "Mission journal" : "Journal"}</span>
      </button>
      {open && (
        <Modal
          title="Mission journal"
          eyebrow="MISSION COMMS"
          className="journal-modal"
          onClose={() => setOpen(false)}
        >
          <MissionJournal entries={entries} />
        </Modal>
      )}
    </>
  );
}

function Tabletop({
  game,
  onlineView,
  saveLabel,
  send,
  inspect,
  logOpen,
  onEnd,
  onHome,
  onHelp,
  pacing,
  onPacing,
  canUndo,
  onUndo,
  onRedo,
  coach,
}: {
  game: GameState;
  onlineView?: import("./online-room").RoomView;
  saveLabel: string;
  send: (c: Command) => void;
  inspect: (c: Inspect) => void;
  logOpen: boolean;
  onEnd: () => void;
  onHome: () => void;
  onHelp: () => void;
  pacing: Pacing;
  onPacing: (pacing: Pacing) => void;
  canUndo: boolean;
  onUndo: () => void;
  onRedo?: () => void;
  coach?: ReactNode;
}) {
  const onlineSeat = onlineView && game.players[onlineView.seat].id;
  const [viewId, setViewId] = useState(onlineSeat ?? game.activePlayerId);
  const [playmatId, setPlaymatId] = useState(readPlaymat);
  const [tableStyleOpen, setTableStyleOpen] = useState(false);
  const selectPlaymat = (id: PlaymatPreference) => {
    setPlaymatId(id);
    try {
      localStorage.setItem(TABLE_STYLE_KEY, id);
    } catch {
      // A blocked storage API must not prevent table customization or play.
    }
  };
  const s = seatView(
    game,
    game.players.some((p) => p.id === viewId) ? viewId : game.activePlayerId,
  );
  useEffect(() => {
    setViewId(onlineSeat ?? game.activePlayerId);
    setHandFilter("all");
  }, [game.activePlayerId, game.review?.id, onlineSeat]);
  const h = HEROES.find((h) => h.id === s.heroId)!;
  const playmat =
    playmatId === "match-hero"
      ? playmatForHero(s.heroId)
      : PLAYMATS.find((mat) => mat.id === playmatId)!;
  const v = VILLAINS.find((v) => v.id === s.villainId)!;
  const stats = heroStats(s);
  const touched = rogueTouched(s);
  const touchedIdentity = s.players.find(
    (seat) => touched?.attachedTo === `hero:${seat.id}`,
  );
  const touchedHost = [
    s.villain,
    ...s.minions,
    ...s.players.flatMap((seat) => seatView(s, seat).player.inPlay),
  ].find((piece) => piece.id === touched?.attachedTo);
  const touchedHostName = touchedIdentity
    ? heroCard(seatView(s, touchedIdentity)).name
    : touchedHost
      ? card(touchedHost).name
      : "a character";
  const acting =
    (!onlineSeat || onlineSeat === s.activePlayerId) &&
    s.phase === "player" &&
    !s.prompt &&
    !s.review &&
    game.activePlayerId === s.activePlayerId &&
    s.turnPlayerId === s.activePlayerId &&
    !game.players.find((p) => p.id === s.activePlayerId)!.eliminated;
  const heroActing = acting && s.player.form === "hero";
  const attackReason = heroActing && basicPower(s, "attack").reason;
  const thwartReason = heroActing && basicPower(s, "thwart").reason;
  const recoverReason =
    acting && !heroActing && basicPower(s, "recover").reason;
  const canUseAction =
    (!onlineSeat || onlineSeat === s.activePlayerId) &&
    game.phase === "player" &&
    !game.review &&
    !game.prompt &&
    !game.players.find((p) => p.id === s.activePlayerId)!.eliminated;
  const sendAction = (c: Command) =>
    send(
      c.type === "PLAY" || c.type === "ABILITY"
        ? { ...c, playerId: s.activePlayerId }
        : c,
    );
  const [handFilter, setHandFilter] = useState<"all" | "playable">("all");
  const [resourceHelp, setResourceHelp] = useState(false);
  const combat = attackContext(game);
  // Count the same symbols shown on the cards, even when the hand is
  // filtered. The payment window still evaluates target-specific resources.
  const hand = handOptions(s).map((entry) => ({
    ...entry,
    symbols: resourcesFor(s, entry.piece),
  }));
  const symbolCounts: Record<Resource, number> = {
    energy: 0,
    mental: 0,
    physical: 0,
    wild: 0,
  };
  for (const { symbols } of hand)
    for (const symbol of symbols) symbolCounts[symbol]++;
  const playableHand = hand.filter((entry) => !entry.reason);
  const visibleHand = handFilter === "playable" ? playableHand : hand;
  const scientistPlays = playableHand.filter((entry) => entry.cost > 0);
  const threatLimit = schemeLimit(s);
  const hasThreatLimit = Number.isFinite(threatLimit) && threatLimit > 0;
  const threatCritical = hasThreatLimit && s.scheme.threat >= threatLimit - 2;
  // Main schemes whose printed actions are offered on the table.
  const mainActionPiece =
    s.badoon?.currentMain ||
    s.collector?.currentMain ||
    s.escape?.currentMain ||
    s.ronan?.currentMain ||
    fneMainActionPiece(s);
  const [pile, setPile] = useState<{ title: string; cards: Piece[] } | null>(
    null,
  );
  const logRef = useRef<HTMLDivElement>(null);
  // The engine caps history at 350 entries, so its length eventually stops
  // changing even as new actions arrive. Reopening the log also needs a sync.
  const latestEntry = s.log.at(-1)?.id;
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [latestEntry, logOpen]);
  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const resize = new ResizeObserver(() => {
      log.scrollTop = log.scrollHeight;
    });
    resize.observe(log);
    return () => resize.disconnect();
  }, [logOpen]);
  useEffect(() => {
    // Warm the browser cache for the cards this hero is about to look at.
    const codes = new Set([
      s.villain.code,
      s.scheme.code,
      ...s.player.hand.map((p) => p.code),
      ...s.player.inPlay.map((p) => p.code),
      ...s.minions.map((p) => p.code),
      ...s.sideSchemes.map((p) => p.code),
      ...(s.environments || []).map((p) => p.code),
    ]);
    for (const code of codes) {
      const img = new Image();
      img.decoding = "async";
      img.src = imageFor(code);
    }
  }, [s.round, s.activePlayerId, s.player.hand.length]);
  const importedIdentityAbilities = [
    ...nativeHeroAbilityOptions(s),
    ...doctorStrangeAbilityOptions(s, "identity"),
    ...thorAbilityOptions(s, "identity"),
    ...msMarvelAbilityOptions(s, "identity"),
  ];
  const importedIdentityAbility = importedIdentityAbilities[0];
  const magikTop = magikRevealedTop(s);
  const magikTopReason = magikTop
    ? magikTopPlayable(s)?.id === magikTop.id
      ? playable(s, magikTop)
      : "Magik’s top-card play is used this phase."
    : null;
  const visibleInvocation = doctorStrangeTopInvocation(s);
  const spellUnavailable =
    importedIdentityAbility?.id === "spell" &&
    (!visibleInvocation ||
      !canPay(
        s,
        card(visibleInvocation).cost || 0,
        [],
        undefined,
        visibleInvocation.code,
      ));
  const shadowcatPhaseControl =
    s.heroId === "shadowcat" && s.player.form === "alter";
  const phaseControlUnavailable =
    shadowcatPhaseControl && importedIdentityAbility?.id !== "phase-control";
  const massFormPiece =
    s.heroId === "shadowcat"
      ? s.player.inPlay.find((p) => ["32031a", "32031b"].includes(p.code))
      : undefined;
  const abilityActive =
    !!importedIdentityAbility ||
    captainAbilityOptions(s, "identity").length > 0 ||
    hulkAbilityOptions(s, "identity").length > 0 ||
    (s.player.form === "alter" &&
      ((s.heroId === "iron_man" && !s.flags.futurist) ||
        (s.heroId === "captain_marvel" && !s.flags.commander))) ||
    (s.player.form === "hero" &&
      s.heroId === "captain_marvel" &&
      !s.flags.rechannel &&
      s.player.hp < maxHP(s));
  return (
    <main id="main-content" className="tabletop physical-table">
      <div className="tabletop-top">
        <button className="back-button" onClick={onHome}>
          <ArrowLeft size={16} /> Mission control
        </button>
        <div className="round-tracker">
          <span className="round-number">
            ROUND <b>{String(s.round).padStart(2, "0")}</b>
          </span>
          <span
            className={
              s.phase === "player" || s.phase === "mulligan" ? "current" : ""
            }
          >
            <User size={14} /> Hero phase
          </span>
          <ChevronRight size={12} />
          <span className={s.phase === "villain" ? "current" : ""}>
            <Skull size={14} /> Villain phase
          </span>
        </div>
        <span className="table-game-meta">
          {s.difficulty}
          {(s.modules || [s.module]).filter(Boolean).length ? (
            <>
              {" "}
              <span>·</span>{" "}
              {(s.modules || [s.module]).length > 3
                ? `${(s.modules || []).length} modular sets`
                : (s.modules || [s.module])
                    .map((id) => MODULES.find((m) => m.id === id)?.name)
                    .join(" + ")}
            </>
          ) : null}
          {s.standardII ? (
            <>
              {" "}
              <span>·</span> Standard II
            </>
          ) : null}
          {s.expertII ? (
            <>
              {" "}
              <span>·</span> Expert II
            </>
          ) : null}
          {s.standardIII ? (
            <>
              {" "}
              <span>·</span> Standard III
            </>
          ) : null}
          {s.executiveBoard && s.villainId !== "baron_zemo" ? (
            <>
              {" "}
              <span>·</span> Executive Board
            </>
          ) : null}
          {s.heroic ? (
            <>
              {" "}
              <span>·</span> Heroic {s.heroic}
            </>
          ) : null}
          {s.startSeed ? (
            <>
              {" "}
              <span>·</span>{" "}
              <span title="Mission seed: replay it from the result screen or the lobby">
                #{s.startSeed}
              </span>
            </>
          ) : null}
        </span>
      </div>
      <div
        className={`table-heading ${game.playerCount === 1 ? "solo-heading" : ""}`}
      >
        <div className="mission-brief">
          <div>
            <span className="small-label">
              {v.location} · MISSION IN PROGRESS
            </span>
            <h1>
              {s.playerCount > 1 ? "The team" : h.name} <span>vs.</span>{" "}
              {v.name}
            </h1>
          </div>
          <div className="mission-objectives">
            <span>
              <Crosshair size={18} />
              <b>
                {s.escape
                  ? `Clear all threat · stage ${escapeStage(s)} of 3`
                  : s.batroc
                    ? `Clear all threat · stage ${batrocStage(s)} of 3`
                    : s.modok
                      ? modokObjective(s)
                      : s.thunderbolts
                        ? thunderboltsObjective(s)
                        : s.zemo
                          ? zemoObjective(s)
                          : s.enchantress
                            ? enchantressObjective(s)
                            : s.godOfLies
                              ? godOfLiesObjective(s)
                              : s.fearNoEvil
                                ? fneObjective(s)
                                : s.hela
                                  ? helaOdinCaptive(s)
                                    ? "Free Odin, then defeat Hela"
                                    : "Defeat Hela's Mystic side"
                                  : s.loki
                                    ? `Defeat ${s.loki.victoryCondition} Lokis · ${lokiVictories(s)} defeated`
                                    : s.horsemen
                                      ? `Bring all four Horsemen to 0 · ${horsemenVillains(s).filter((v) => !horsemanStanding(s, v)).length} of 4 at 0`
                                      : apocalypse(s)
                                        ? noLongerWorthy(s)
                                          ? "Defeat Apocalypse · No Longer Worthy"
                                          : `Storm the citadel · ${apocalypseCitadel(s)} of 3 cleared`
                                        : s.sinisterSix
                                          ? "Escape: clear the Light at the End"
                                          : s.wreckingCrew
                                            ? `Defeat all four villains · ${s.wreckingCrew.defeated.length} defeated`
                                            : s.kang
                                              ? kangObjective(s)
                                              : magogScenario(s)
                                                ? `Wow the crowd · ${magogRatings(s, "challengers")} of ${magogFinishAt(s)} ratings`
                                                : s.spiral
                                                  ? `Corner Spiral · defeat stage ${s.difficulty === "expert" ? "III" : "II"}`
                                                  : s.morlockSiege
                                                    ? `Rout ${ROUTED_TO_WIN} Marauders · ${morlockRouted(s)} routed`
                                                    : onTheRun(s)
                                                      ? `Defeat ${card(s.villain).name} twice · ${otrCaptor(s)?.code === CAPTOR_CONFIDENT ? 0 : 1} of 2`
                                                      : `Defeat stage ${s.difficulty === "expert" ? "III" : "II"}`}
              </b>
            </span>
            <span
              className={
                (
                  magogScenario(s)
                    ? magogCheering(s, "champion")
                    : threatCritical
                )
                  ? "danger"
                  : ""
              }
            >
              <Target size={18} />
              <b>
                {magogScenario(s)
                  ? `The Champion · ${magogRatings(s, "champion")} of ${magogFinishAt(s)} ratings`
                  : s.villainId === "project_wideawake"
                    ? `Keep captured cards below ${3 + s.playerCount}`
                    : s.venomGoblin
                      ? `${s.venomGoblin.flipped.length} of 2 districts infested`
                      : juggernaut(s)
                        ? "Keep Hope Summers in play"
                        : hasThreatLimit
                          ? `Keep threat below ${threatLimit}`
                          : "No main-scheme threat limit"}
              </b>
            </span>
          </div>
        </div>
        <div
          className={`team-strip ${game.playerCount === 1 ? "solo-strip" : ""}`}
          aria-label="Hero team"
        >
          {game.players.map((seat) => {
            const view = seatView(game, seat),
              h = HEROES.find((h) => h.id === seat.heroId)!;
            const current = seat.id === game.activePlayerId;
            return (
              <button
                key={seat.id}
                className={`team-seat ${current ? "acting" : ""} ${seat.id === viewId ? "viewing" : ""} ${seat.eliminated ? "eliminated" : ""}`}
                style={aspectStyle(h.color)}
                aria-pressed={seat.id === viewId}
                onClick={() => {
                  setViewId(seat.id);
                  setHandFilter("all");
                }}
                aria-label={`View ${h.name}${current ? ", active hero" : ""}`}
              >
                <img data-card-preview={h.code} src={imageFor(h.code)} alt="" />
                <div className="team-seat-copy">
                  <span className="team-seat-state">
                    {seat.eliminated
                      ? "DEFEATED"
                      : current
                        ? s.phase === "villain"
                          ? "RESOLVING"
                          : "ACTIVE HERO"
                        : seat.ended && s.phase === "player"
                          ? "TURN COMPLETE"
                          : "TEAMMATE"}
                    {seat.id === s.firstPlayerId && (
                      <span
                        className="first-player-token"
                        title="First player this round"
                      >
                        <span className="first-player-mark" aria-hidden="true">
                          !!!
                        </span>
                        1ST
                      </span>
                    )}
                  </span>
                  <strong>{h.name}</strong>
                  <span className="seat-vitals">
                    <span>
                      <Heart size={13} weight="fill" />
                      {view.player.hp}
                      <small>/{maxHP(view)}</small>
                    </span>
                    <span>
                      <Cards size={13} />
                      {view.player.hand.length}
                    </span>
                    {game.mojo &&
                      characterThreat(game, `hero:${seat.id}`) > 0 && (
                        <span
                          className="seat-threat"
                          title="Threat on this identity · moves to the main scheme when it flips"
                          aria-label={`${characterThreat(game, `hero:${seat.id}`)} threat on this identity`}
                        >
                          <Target size={13} weight="fill" />
                          {characterThreat(game, `hero:${seat.id}`)}
                        </span>
                      )}
                    <small>
                      {view.player.form === "hero" ? "Hero" : "Alter-ego"} ·{" "}
                      {view.player.exhausted ? "Exhausted" : "Ready"}
                    </small>
                  </span>
                  <div className="seat-health-bar">
                    <i
                      style={{
                        width: `${(Math.max(0, view.player.hp) / maxHP(view)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
          {game.playerCount === 1 && (
            <div className="team-strip-note">
              <span className="table-mode-label">
                <Cards size={17} /> TABLETOP VIEW
              </span>
              <span>
                <b>A seat at the table.</b>
                <small>Click any face-up card to take a closer look.</small>
              </span>
            </div>
          )}
        </div>
      </div>
      {s.activePlayerId !== game.activePlayerId && (
        <div className="viewing-banner">
          <Eye size={17} />
          <span>
            Viewing {h.name}’s cards.{" "}
            {HEROES.find((h) => h.id === game.heroId)!.name} is resolving the
            current action.
          </span>
          <button onClick={() => setViewId(game.activePlayerId)}>
            Return to active hero <ArrowRight size={15} />
          </button>
        </div>
      )}
      <div className="table-layout with-director">
        <div
          className="playmat illustrated-playmat"
          data-playmat={playmat.id}
          style={
            {
              "--playmat-art": `url("${playmat.image}")`,
              "--playmat-accent": playmat.accent,
            } as CSSProperties
          }
        >
          <div className="table-finish-bar" id="table-villain" tabIndex={-1}>
            <span className="table-finish-name">
              <span className="table-finish-dot" />
              {playmat.name}
              <small>PLAYMAT</small>
            </span>
            <button
              className="table-customize-button"
              onClick={() => setTableStyleOpen(true)}
            >
              <Palette size={15} /> Customize table
            </button>
          </div>
          <div className="table-play-area">
            <div className="zone-label">
              <span>
                <Skull size={17} weight="fill" /> VILLAIN PLAY AREA
              </span>
              <span>
                {s.kang?.areas && s.playerCount > 1
                  ? `YOUR GAME AREA · ${s.kang.areas.length} SEPARATE AREA${s.kang.areas.length === 1 ? "" : "S"}`
                  : `${s.playerCount} ${s.playerCount === 1 ? "HERO" : "HEROES"} · SHARED PLAY AREA`}
              </span>
            </div>
            <section className="opposition">
              {s.towerDefense ? (
                <TowerVillains
                  game={s}
                  inspect={inspect}
                  send={canUseAction ? sendAction : undefined}
                />
              ) : s.sinisterSix ? (
                <SixVillains
                  game={s}
                  inspect={inspect}
                  send={canUseAction ? sendAction : undefined}
                />
              ) : s.horsemen ? (
                <HorsemenVillains
                  game={s}
                  inspect={inspect}
                  send={canUseAction ? sendAction : undefined}
                />
              ) : s.wreckingCrew ? (
                <CrewVillains
                  game={s}
                  inspect={inspect}
                  send={canUseAction ? sendAction : undefined}
                />
              ) : (
                <div className="villain-area">
                  <div className="host-card-stack">
                    <button
                      className="table-card villain-card"
                      onClick={() => inspect({ code: s.villain.code })}
                    >
                      <CardImage code={s.villain.code} />
                      <span className="inspect-hint">
                        <Eye size={13} /> Inspect
                      </span>
                    </button>
                    <AttachedCards
                      game={s}
                      host={s.villain}
                      inspect={inspect}
                      send={canUseAction ? sendAction : undefined}
                    />
                  </div>
                  <div className="villain-info">
                    <span className="small-label">
                      {s.villainId === "mansion_attack"
                        ? `VILLAIN · SIDE ${s.difficulty === "expert" ? "B" : "A"}`
                        : s.escape
                          ? `VILLAIN · ${s.difficulty === "expert" ? "B1" : "A1"}${escapeWounded(s) ? " · WOUNDED" : ""}`
                          : s.batroc
                            ? `VILLAIN · ${s.difficulty === "expert" ? "B" : "A"} · RESETS`
                            : s.modok || s.thunderbolts
                              ? `VILLAIN · ${s.difficulty === "expert" ? "B" : "A"}`
                              : s.zemo
                                ? `VILLAIN · ${card(s.villain.code).stage || ""}${card(s.villain.code).traits?.includes("Unmasked") ? " · UNMASKED" : ""}`
                                : s.hela
                                  ? `VILLAIN · ${s.difficulty === "expert" ? "B" : "A"} · ${helaWounded(s) ? "WOUNDED" : "MYSTIC"}`
                                  : magogScenario(s)
                                    ? `VILLAIN · ${s.villain.code === "39001b" ? "B" : "A"}`
                                    : s.spiral
                                      ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · ${spiralCornered(s) ? "CORNERED" : "ESCAPED"}`
                                      : s.morlockSiege
                                        ? `VILLAIN · ${s.villain.code.endsWith("b") ? "B" : "A"} · ${morlockRouted(s)} OF ${ROUTED_TO_WIN} ROUTED`
                                        : onTheRun(s)
                                          ? `VILLAIN · ${s.villain.code.endsWith("b") ? "B" : "A"} · ${otrCaptor(s)?.code === CAPTOR_CONFIDENT ? "CONFIDENT" : "DESPERATE"}`
                                          : juggernaut(s)
                                            ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · ${momentum(s)} MOMENTUM`
                                            : stryfe(s)
                                              ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · +${commonType(s, s.activePlayerId)} ATK VS YOU`
                                              : unus(s)
                                                ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · GENE POOL ${genePoolThreat(s)}`
                                                : apocalypse(s)
                                                  ? `VILLAIN · STAGE ${apocalypseRoman(apocalypseStage(s))} · ${noLongerWorthy(s) ? "NO LONGER WORTHY" : "REGENERATES"}`
                                                  : enSabahNur(s)
                                                    ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · ${esnFormLabel(s)}`
                                                    : darkBeast(s)
                                                      ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · ${darkBeastSettingLabel(s)}`
                                                      : misterSinister(s)
                                                        ? `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]} · ${superpowers(s)} ${superpowers(s) === 1 ? "SUPERPOWER" : "SUPERPOWERS"}`
                                                        : `VILLAIN · STAGE ${["", "I", "II", "III"][s.villain.stage]}`}
                    </span>
                    {s.kang ? (
                      <h2>
                        <KangName name={card(s.villain).name} />
                      </h2>
                    ) : (
                      <VillainName
                        className={
                          Math.max(
                            ...card(s.villain)
                              .name.split(/\s+/)
                              .map((word) => word.length),
                          ) >= 9 || card(s.villain).name.length >= 15
                            ? "villain-name-long"
                            : undefined
                        }
                        name={card(s.villain).name}
                      />
                    )}
                    <HealthDial
                      value={s.villain.hp}
                      max={s.villain.maxHp}
                      label="Villain HP"
                      villain
                      infinite={helaWounded(s)}
                    />
                    <div className="enemy-stats stat-row">
                      <StatToken
                        kind="attack"
                        value={enemyStats(s, s.villain).attack}
                        label="ATK"
                        compact
                      />
                      <StatToken
                        kind="threat"
                        value={enemyStats(s, s.villain).scheme}
                        label="SCH"
                        compact
                      />
                    </div>
                    <span className="stat-caption">
                      Before boosts & triggered abilities
                    </span>
                    <Status piece={s.villain} />
                    {redSkullProtected(s) && (
                      <span className="stat-caption" role="status">
                        Protected by the Red House · cannot take damage
                      </span>
                    )}
                    {escapeWounded(s) && (
                      <span className="stat-caption" role="status">
                        Wounded · cannot be defeated until the round ends
                      </span>
                    )}
                    {spiralEscaped(s) && (
                      <span className="stat-caption" role="status">
                        Escaped · cannot take damage or be stunned · schemes
                        instead of attacking · main scheme threat stays
                      </span>
                    )}
                    {spiralCornered(s) && (
                      <span
                        className="stat-caption"
                        role="status"
                        aria-label={`Cornered: ${s.villain.counters} of ${spiralTeleportLimit(s)} teleport counters`}
                      >
                        Cornered · {s.villain.counters} of{" "}
                        {spiralTeleportLimit(s)} teleport counters
                      </span>
                    )}
                    {magogScenario(s) && (
                      <span className="stat-caption">
                        Cannot be defeated · resets to {10 * s.playerCount} hit
                        points and wows The Challengers
                      </span>
                    )}
                    {onTheRun(s) && (
                      <span className="stat-caption">
                        {otrCaptor(s)?.code === CAPTOR_CONFIDENT
                          ? "Hope's Captor · resets instead of being defeated once"
                          : "Desperate · defeat the villain to win"}
                      </span>
                    )}
                    {stryfe(s) && (
                      <span className="stat-caption">
                        Your most common card type:{" "}
                        {commonType(s, s.activePlayerId)}
                        {(s.sideSchemes || []).some(
                          (q) => q.code === LIVING_BOMB,
                        )
                          ? " · Living Bomb: he cannot be defeated"
                          : ""}
                      </span>
                    )}
                    {unus(s) && (
                      <span className="stat-caption">{unusCaption(s)}</span>
                    )}
                    {apocalypse(s) && (
                      <span className="stat-caption">
                        {apocalypseCaption(s)}
                      </span>
                    )}
                    {darkBeast(s) && (
                      <span className="stat-caption">
                        {darkBeastCaption(s)}
                      </span>
                    )}
                    {enSabahNur(s) && (
                      <span className="stat-caption">{esnCaption(s)}</span>
                    )}
                    {blackWidowVillain(s) && (
                      <span className="stat-caption">
                        {BLACK_WIDOW_CAPTION}
                      </span>
                    )}
                    {batroc(s) && (
                      <span className="stat-caption">{BATROC_CAPTION}</span>
                    )}
                    {modok(s) && (
                      <span className="stat-caption">{MODOK_CAPTION}</span>
                    )}
                    {thunderbolts(s) && (
                      <span className="stat-caption">{citizenCaption(s)}</span>
                    )}
                    {!!s.zemo && zemoCaption(s) && (
                      <span className="stat-caption">{zemoCaption(s)}</span>
                    )}
                    {!!s.enchantress && enchantressCaption(s) && (
                      <span className="stat-caption">
                        {enchantressCaption(s)}
                      </span>
                    )}
                    {!!s.godOfLies && godOfLiesCaption(s) && (
                      <span className="stat-caption">
                        {godOfLiesCaption(s)}
                      </span>
                    )}
                    {misterSinister(s) && (
                      <span className="stat-caption">
                        {(["Aerial", "Brute", "Psionic"] as const)
                          .filter((t) => villainHas(s, t))
                          .join(" · ") || "No superpower yet"}{" "}
                        · each status card places {s.villain.stage} threat
                      </span>
                    )}
                    {juggernaut(s) && (
                      <span className="stat-caption">
                        +{momentum(s)} ATK from momentum ·{" "}
                        {jugHelmet(s)?.code === EXPOSED
                          ? "Exposed: +1 damage from cards with a mental resource"
                          : "Helmet: stalwart, overkill"}
                      </span>
                    )}
                    {s.morlockSiege && (
                      <span className="stat-caption">
                        {s.morlockSiege.villainDeck.length} Marauder
                        {s.morlockSiege.villainDeck.length === 1 ? "" : "s"} in
                        the villain deck · each one routed brings the next
                      </span>
                    )}
                    {s.mojo && mojoDiscards(s) > 0 && (
                      <span className="stat-caption">
                        After each turn in hero form · discards{" "}
                        {mojoDiscards(s)} encounter cards, 1 threat on that hero
                        for each from another set
                      </span>
                    )}
                    {helaWounded(s) && (
                      <span className="stat-caption" role="status">
                        Wounded · cannot be defeated · flips back when a side
                        scheme is defeated
                      </span>
                    )}
                    {helaMystic(s) && (
                      <span className="stat-caption" role="status">
                        {helaOdinCaptive(s)
                          ? "Odin is captive · defeat flips her to her Wounded side"
                          : "Odin is free · defeat her to win"}
                      </span>
                    )}
                    {s.hela && <HelaJourney game={s} />}
                    {s.loki && (
                      <span
                        className="stat-caption"
                        aria-label={`Lokis in the victory display: ${lokiVictories(s)} of ${s.loki.victoryCondition}; ${s.loki.setAside.length} set aside`}
                      >
                        Lokis defeated · {lokiVictories(s)} of{" "}
                        {s.loki.victoryCondition} · {s.loki.setAside.length} set
                        aside
                      </span>
                    )}
                    {s.loki && lokiDamageProhibited(s, s.villain.id) && (
                      <span className="stat-caption" role="status">
                        Cannot take damage while a side scheme is in play
                      </span>
                    )}
                    {s.kang && <KangTimeline game={s} />}
                    {s.hood && (
                      <span
                        className="stat-caption"
                        aria-label={`Modular encounter sets set aside: ${hoodSetAsideSets(s).length}`}
                      >
                        {hoodSetAsideSets(s).length} modular set
                        {hoodSetAsideSets(s).length === 1 ? "" : "s"} set aside
                        · one joins the deck when The Hood or the main scheme
                        advances
                      </span>
                    )}
                    {s.magneto &&
                      magnetoDamageCap(s, { isTextBlank }) !== undefined && (
                        <span
                          className="stat-caption"
                          aria-label={`Magneto damage limit: ${magnetoDamageCap(s, { isTextBlank })}`}
                        >
                          Can sustain up to{" "}
                          {magnetoDamageCap(s, { isTextBlank })} damage
                        </span>
                      )}
                    {s.mansionAttack && (
                      <span className="stat-caption">
                        {
                          (s.victoryDisplay || []).filter(
                            (p) => card(p).type_code === "villain",
                          ).length
                        }
                        /{s.mansionAttack.winTarget} villains defeated ·{" "}
                        {s.mansionAttack.villainDeck.length} in the villain deck
                      </span>
                    )}
                    {(s.thanos ?? s.loki) && (
                      <span
                        className="stat-caption"
                        aria-label={`Infinity Stone deck: ${(s.thanos ?? s.loki)!.stoneDeck.length} cards, ${(s.thanos ?? s.loki)!.stoneDiscard.length} discarded`}
                      >
                        Infinity Stones ·{" "}
                        {(s.thanos ?? s.loki)!.stoneDeck.length} in the deck ·{" "}
                        {(s.thanos ?? s.loki)!.stoneDiscard.length} discarded
                      </span>
                    )}
                    {projectWideawakeBombCount(s, s.villain.id) > 0 && (
                      <span
                        className="stat-caption"
                        aria-label={`Bomb counters on ${card(s.villain).name}: ${projectWideawakeBombCount(s, s.villain.id)}`}
                      >
                        {projectWideawakeBombCount(s, s.villain.id)} bomb{" "}
                        {projectWideawakeBombCount(s, s.villain.id) === 1
                          ? "counter"
                          : "counters"}{" "}
                        · 2 damage each at the end of the player phase
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div
                className="scheme-area"
                style={
                  s.sideSchemes.some((p) => p.code === "47003")
                    ? { flexWrap: "wrap" }
                    : undefined
                }
              >
                {s.towerDefense ? (
                  <TowerMainSchemes game={s} inspect={inspect} />
                ) : s.venomGoblin ? (
                  <VenomGoblinMainSchemes game={s} inspect={inspect} />
                ) : (
                  <div
                    className={`main-scheme ${threatCritical ? "critical" : ""}${magogScenario(s) || s.morlockSiege || juggernaut(s) || misterSinister(s) || stryfe(s) || unus(s) || !!s.horsemen || apocalypse(s) || enSabahNur(s) || blackWidowVillain(s) || batroc(s) || modok(s) || thunderbolts(s) || !!s.zemo || !!s.enchantress || !!s.godOfLies || !!s.fearNoEvil ? " magog-scheme" : ""}`}
                    style={
                      {
                        "--scheme-actions": mainActionPiece
                          ? abilityOptions(s, mainActionPiece).length
                          : 0,
                      } as CSSProperties
                    }
                  >
                    <div className="scheme-heading">
                      <span className="small-label">MAIN SCHEME</span>
                      <span className="scheme-stage">
                        {s.villainId === "mansion_attack" &&
                        s.scheme.code !== "32125b"
                          ? "2B"
                          : `${s.scheme.index + 1}B`}
                      </span>
                    </div>
                    <button
                      onClick={() => inspect({ code: s.scheme.code })}
                      className="scheme-card"
                    >
                      <CardImage code={s.scheme.code} />
                    </button>
                    <AttachedCards
                      game={s}
                      host={{
                        ...s.villain,
                        id: `main:${s.scheme.code}`,
                        code: s.scheme.code,
                      }}
                      inspect={inspect}
                    />
                    <StatToken
                      kind="threat"
                      value={s.scheme.threat}
                      max={hasThreatLimit ? threatLimit : undefined}
                      label="Main scheme threat"
                    />
                    {s.magneto && (
                      <p
                        className="stat-caption"
                        aria-label={`Magnet counters: ${s.magneto.magnetCounters}`}
                      >
                        <strong>{s.magneto.magnetCounters}</strong> magnet{" "}
                        {s.magneto.magnetCounters === 1
                          ? "counter"
                          : "counters"}{" "}
                        · 3 trigger a Magnetic card
                      </p>
                    )}
                    {hasThreatLimit ? (
                      <div className="threat-track">
                        {Array.from({ length: threatLimit }, (_, i) => (
                          <i
                            className={i < s.scheme.threat ? "filled" : ""}
                            key={i}
                          />
                        ))}
                      </div>
                    ) : (
                      <span className="small-label">NO LIMIT</span>
                    )}
                    <p>+{villainStepOneThreat(s)} threat each villain phase</p>
                    {magogScenario(s) && (
                      <p className="magog-scheme-note">
                        Completed: The Champion +{2 * s.playerCount}
                      </p>
                    )}
                    {s.morlockSiege && s.scheme.code === KNOCK_KNOCK && (
                      <p
                        className="magog-scheme-note"
                        aria-label={`Knock, Knock: ${s.morlockSiege.knocks} of 3 knock counters`}
                      >
                        {s.morlockSiege.knocks} of 3 knock counters
                      </p>
                    )}
                    {s.morlockSiege && s.scheme.code === MUTANT_MASSACRE && (
                      <p className="magog-scheme-note">
                        Lose with no Morlock in play
                      </p>
                    )}
                    {juggernaut(s) && (
                      <p className="magog-scheme-note">
                        Completed: Juggernaut charges
                      </p>
                    )}
                    {misterSinister(s) && STAGE_TWO.includes(s.scheme.code) && (
                      <p className="magog-scheme-note">
                        Completed:{" "}
                        {(s.sinister?.visited.length || 0) < 2
                          ? "the other stage 2"
                          : "Sinister Ends"}
                      </p>
                    )}
                    {stryfe(s) && s.scheme.code === UNCONTROLLABLE_POWER && (
                      <p className="magog-scheme-note">
                        After step one: +{commonType(s, s.activePlayerId)} from
                        you
                      </p>
                    )}
                    {stryfe(s) && s.scheme.code === LEFT_TO_YOUR_FATE && (
                      <p className="magog-scheme-note">
                        +2 hand size · cards cost 1 more
                      </p>
                    )}
                    {s.horsemen && s.scheme.code === HORSEMEN_OF_APOCALYPSE && (
                      <p className="magog-scheme-note">
                        Active:{" "}
                        {card(horsemanVillain(s, s.horsemen.active)!).name} ·
                        moves on after each activation
                      </p>
                    )}
                    {modok(s) && modokMainNote(s) && (
                      <p className="magog-scheme-note">{modokMainNote(s)}</p>
                    )}
                    {thunderbolts(s) && thunderboltsMainNote(s) && (
                      <p className="magog-scheme-note">
                        {thunderboltsMainNote(s)}
                      </p>
                    )}
                    {!!s.zemo && zemoMainNote(s) && (
                      <p className="magog-scheme-note">{zemoMainNote(s)}</p>
                    )}
                    {!!s.enchantress && enchantressMainNote(s) && (
                      <p className="magog-scheme-note">
                        {enchantressMainNote(s)}
                      </p>
                    )}
                    {!!s.godOfLies && godOfLiesMainNote(s) && (
                      <p className="magog-scheme-note">
                        {godOfLiesMainNote(s)}
                      </p>
                    )}
                    {!!s.fearNoEvil && fneMainNote(s) && (
                      <p className="magog-scheme-note">{fneMainNote(s)}</p>
                    )}
                    {!!s.fearNoEvil?.racket && fneRacketNote(s) && (
                      <p className="magog-scheme-note">{fneRacketNote(s)}</p>
                    )}
                    {!!s.civilWar && cwMainNote(s) && (
                      <p className="magog-scheme-note">{cwMainNote(s)}</p>
                    )}

                    {batroc(s) && batrocMainNote(s) && (
                      <p className="magog-scheme-note">{batrocMainNote(s)}</p>
                    )}
                    {blackWidowVillain(s) && s.scheme.code === WIDOWS_WEB && (
                      <p className="magog-scheme-note">{widowsWebNote(s)}</p>
                    )}
                    {enSabahNur(s) &&
                      [PYRAMID, RISE].includes(s.scheme.code) && (
                        <p className="magog-scheme-note">
                          Power {esnPower(s)} of {POWER_LIMIT} · the{" "}
                          {POWER_LIMIT}th after step one digs out a Superpower
                          {s.scheme.code === RISE
                            ? " · completed: you lose"
                            : ""}
                        </p>
                      )}
                    {apocalypse(s) && s.scheme.code === AGE_OF_APOCALYPSE && (
                      <p className="magog-scheme-note">
                        {apocalypseStage(s) < 4
                          ? `Completed: Apocalypse ${apocalypseRoman(apocalypseStage(s) + 1)} rises`
                          : "Completed: you lose"}
                      </p>
                    )}
                    {unus(s) && s.scheme.code === HUNTING_GENE_TRAITORS && (
                      <p className="magog-scheme-note">
                        After step one: +1 on Gene Pool
                      </p>
                    )}
                    {misterSinister(s) && s.scheme.code === SINISTER_ENDS && (
                      <p className="magog-scheme-note">
                        Sinister attacks Hope Summers
                      </p>
                    )}
                    {mainActionPiece &&
                      abilityOptions(s, mainActionPiece).length > 0 && (
                        <div className="in-play-actions">
                          {abilityOptions(s, mainActionPiece).map((a) => (
                            <button
                              key={a.id}
                              disabled={!canUseAction || !!a.disabled}
                              title={a.disabled || a.label}
                              onClick={() =>
                                sendAction({
                                  type: "ABILITY",
                                  id: mainActionPiece.id,
                                  action: a.id,
                                })
                              }
                            >
                              {a.id === "kp-gambit"
                                ? a.label
                                : a.id === "milano-minion"
                                  ? "Milano · 3 damage to a minion"
                                  : a.id === "release-exhaust"
                                    ? "Exhaust · free 1 collected card"
                                    : a.id === "release-pay"
                                      ? "Pay 2 · free 1 collected card"
                                      : "Milano · remove 3 threat"}
                            </button>
                          ))}
                        </div>
                      )}
                    {s.mansionAttack && (
                      <>
                        <p className="stat-caption">
                          {
                            (s.victoryDisplay || []).filter(
                              (p) =>
                                card(p).type_code === "main_scheme" &&
                                p.code !== "32125b",
                            ).length
                          }
                          /2 rooms completed ·{" "}
                          {plural(s.mansionAttack.mainDeck.length, "room")} in
                          the main scheme deck
                        </p>
                        <details>
                          <summary>
                            Victory display ({(s.victoryDisplay || []).length})
                          </summary>
                          {(s.victoryDisplay || []).map((p) => (
                            <button
                              className="text-button"
                              key={p.id}
                              onClick={() =>
                                inspect({ code: p.code, piece: p })
                              }
                            >
                              {card(p).name}
                            </button>
                          ))}
                        </details>
                      </>
                    )}
                    {!s.mansionAttack && !!s.victoryDisplay?.length && (
                      <details>
                        <summary>
                          Victory display ({s.victoryDisplay.length})
                        </summary>
                        {s.victoryDisplay.map((p) => (
                          <button
                            className="text-button"
                            key={p.id}
                            onClick={() => inspect({ code: p.code, piece: p })}
                          >
                            {card(p).name}
                          </button>
                        ))}
                      </details>
                    )}
                    {threatCritical && (
                      <span className="threat-warning">
                        <Warning size={15} weight="fill" /> Threat is critical
                      </span>
                    )}
                  </div>
                )}
                {s.sabretooth?.kelly && (
                  <div
                    className="scenario-environment"
                    role="group"
                    data-scenario-ally={s.sabretooth.kelly.id}
                    data-piece-id={s.sabretooth.kelly.id}
                    aria-label="Robert Kelly scenario ally"
                  >
                    <button
                      className="environment-card"
                      onClick={() =>
                        inspect({
                          code: s.sabretooth!.kelly!.code,
                          piece: s.sabretooth!.kelly,
                        })
                      }
                      aria-label="Inspect Robert Kelly"
                    >
                      <CardImage code={s.sabretooth.kelly.code} />
                    </button>
                    <div>
                      <span className="small-label">SCENARIO ALLY</span>
                      <strong>Robert Kelly</strong>
                      <span
                        aria-label={`Robert Kelly health: ${9 - s.sabretooth.kelly.damage} of 9`}
                      >
                        <Heart size={12} /> {9 - s.sabretooth.kelly.damage} / 9
                        HP
                      </span>
                      <span>{s.sabretooth.kelly.damage} damage</span>
                      <small>
                        {s.sabretooth.kelly.attachedTo
                          ? "Attached to Find the Senator · text blank · no controller"
                          : `Controlled by ${HEROES.find((h) => h.id === s.players.find((p) => p.id === s.sabretooth?.controllerId)?.heroId)?.name || "the first player"}`}
                      </small>
                      <Status piece={s.sabretooth.kelly} />
                    </div>
                  </div>
                )}
                {!!s.godOfLies && <GodOfLiesPanel game={s} inspect={inspect} />}
                {magogScenario(s) && <MagogCrowds game={s} inspect={inspect} />}
                {(s.environments || [])
                  .filter((p) => !MAGOG_CROWDS.includes(p.code))
                  .map((p) => (
                    <div
                      className={`scenario-environment${p.code === AVENGERS_TOWER || p.code === DAMAGED_TOWER ? " tower-strip" : ""}`}
                      key={p.id}
                    >
                      <button
                        className="environment-card"
                        onClick={() => inspect({ code: p.code, piece: p })}
                        aria-label={`Inspect ${card(p).name}`}
                      >
                        <CardImage code={p.code} />
                      </button>
                      <div>
                        <span
                          className="small-label"
                          aria-label={
                            p.playAreaOf
                              ? `Spell in ${heroOf(s, p.playAreaOf)}'s play area`
                              : undefined
                          }
                        >
                          {p.playAreaOf
                            ? `SPELL · ${heroOf(s, p.playAreaOf).toUpperCase()}`
                            : p.code === AVENGERS_TOWER
                              ? "ENVIRONMENT · STRONGHOLD"
                              : p.code === DAMAGED_TOWER
                                ? "ENVIRONMENT · DAMAGED"
                                : isInfinityStone(p)
                                  ? "INFINITY STONE"
                                  : p.code === ROUTED_A || p.code === ROUTED_B
                                    ? `ENVIRONMENT · ${morlockRouted(s)} ROUTED`
                                    : p.code === WHEEL_SPINNING
                                      ? "ENVIRONMENT · SPINNING"
                                      : p.code === WHEEL_STOPPED
                                        ? "ENVIRONMENT · STOPPED"
                                        : MOJO_GENRE_SHOW_CAPTIONS[p.code]
                                          ? "SETTING · SHOW"
                                          : DARK_BEAST_SETTING_CAPTIONS[p.code]
                                            ? "ENVIRONMENT · SETTING"
                                            : p.code === BACKUP
                                              ? "ENVIRONMENT · BACKUP"
                                              : BOARD[p.code]
                                                ? "ENVIRONMENT · BOARD MEMBER"
                                                : CELLS.includes(p.code)
                                                  ? "ENVIRONMENT · HOLDING CELL"
                                                  : ADAPTOID_UPGRADE_CAPTIONS[
                                                        p.code
                                                      ]
                                                    ? "ENVIRONMENT · ADAPTOID UPGRADE"
                                                    : p.code === ALERT_LOW
                                                      ? "ENVIRONMENT · LOW ALERT"
                                                      : p.code === ALERT_HIGH
                                                        ? "ENVIRONMENT · HIGH ALERT"
                                                        : p.id ===
                                                            pursued(s)?.id
                                                          ? "ENVIRONMENT · PERMANENT"
                                                          : Object.values(
                                                                MANHATTAN_FLIPPED,
                                                              ).includes(p.code)
                                                            ? "ENVIRONMENT · SYMBIOTE"
                                                            : GOD_OF_LIES_SYNERGY.includes(
                                                                  p.code,
                                                                )
                                                              ? "ENVIRONMENT · SYNERGY"
                                                              : NEC_ENVIRONMENTS.includes(
                                                                    p.code,
                                                                  )
                                                                ? "ENVIRONMENT · CAMPAIGN"
                                                                : "ENVIRONMENT"}
                        </span>
                        <strong>{card(p).name}</strong>
                        {p.id === pursued(s)?.id && (
                          <span className="stat-caption">
                            {pursuedCaption(s)}
                          </span>
                        )}
                        {DARK_BEAST_SETTING_CAPTIONS[p.code] && (
                          <span className="stat-caption">
                            {DARK_BEAST_SETTING_CAPTIONS[p.code]} · another
                            Setting discards it
                          </span>
                        )}
                        {fneEnvironmentCaption(s, p) && (
                          <span className="stat-caption">
                            {fneEnvironmentCaption(s, p)}
                          </span>
                        )}
                        {NEC_ENVIRONMENTS.includes(p.code) && (
                          <span className="stat-caption">
                            {(
                              NEC_ACTION_ENVIRONMENTS as readonly string[]
                            ).includes(p.code)
                              ? `${p.counters} ${NEC_COUNTER_NAME[p.code]} counter${p.counters === 1 ? "" : "s"} · earned for the campaign when the players win with it in play`
                              : p.code === PRACTICED_MANEUVERS
                                ? "Events with a printed cost of 3 or more cost 1 less"
                                : "Each hero gets +1 DEF and retaliate 1"}
                          </span>
                        )}
                        {(FNE_ENVIRONMENT_ACTION_CODES.includes(p.code) ||
                          (
                            NEC_ACTION_ENVIRONMENTS as readonly string[]
                          ).includes(p.code)) &&
                          abilityOptions(s, p).map((a) => (
                            <button
                              key={a.id}
                              className="ability-button"
                              disabled={!canUseAction}
                              aria-label={a.label}
                              title={a.label}
                              onClick={() =>
                                sendAction({
                                  type: "ABILITY",
                                  id: p.id,
                                  action: a.id,
                                })
                              }
                            >
                              {a.label.replace(
                                /^(Alter-Ego|Hero) Action · /,
                                "",
                              )}
                            </button>
                          ))}
                        {MOJO_GENRE_SHOW_CAPTIONS[p.code] && (
                          <span className="stat-caption">
                            {MOJO_GENRE_SHOW_CAPTIONS[p.code]} · another Setting
                            discards it
                          </span>
                        )}
                        {Object.values(MANHATTAN_FLIPPED).includes(p.code) && (
                          <span className="stat-caption">
                            Infested · a second Symbiote environment loses the
                            game
                          </span>
                        )}
                        {GOD_OF_LIES_SYNERGY.includes(p.code) && (
                          <>
                            <span
                              className="environment-counter"
                              aria-label={`${card(p).name}: ${p.counters} of ${s.playerCount} synergy counters`}
                            >
                              <PremiumToken kind="counter" />
                              {p.counters} / {s.playerCount} synergy
                            </span>
                            <span className="stat-caption">
                              Remove 1: {synergyUse(p)}
                            </span>
                          </>
                        )}
                        {(p.code === ROUTED_A || p.code === ROUTED_B) && (
                          <span className="stat-caption">
                            {morlockRouted(s)} of {ROUTED_TO_WIN} Marauders
                            routed · the next one activates against each player
                            {p.code === ROUTED_B
                              ? ` · villain retaliate ${morlockRouted(s)}`
                              : ""}
                          </span>
                        )}
                        {p.code === WHEEL_SPINNING && (
                          <span className="stat-caption">
                            {s.mojo?.setAside.length || 0} set
                            {s.mojo?.setAside.length === 1 ? "" : "s"} set aside
                            ·{" "}
                            {s.mojo?.setAside.length
                              ? "stops when the encounter deck resets"
                              : "the next reset loses the game"}
                          </span>
                        )}
                        {p.code === WHEEL_STOPPED && (
                          <span className="stat-caption" role="status">
                            Brings in a set-aside set at the next villain phase
                            · {s.mojo?.setAside.length || 0} left
                          </span>
                        )}
                        {(p.code === AVENGERS_TOWER ||
                          p.code === DAMAGED_TOWER) && (
                          <>
                            <span
                              className="environment-counter tower-damage"
                              aria-label={`Avengers Tower damage: ${p.damage} of ${towerDefenseTowerLimit(s)}`}
                            >
                              <PremiumToken kind="health" />
                              {p.damage} / {towerDefenseTowerLimit(s)} damage
                            </span>
                            <span className="tower-meter" aria-hidden="true">
                              <i
                                style={{
                                  width: `${Math.min(100, (100 * p.damage) / towerDefenseTowerLimit(s))}%`,
                                }}
                              />
                            </span>
                            <span
                              className="stat-caption"
                              role={
                                p.code === DAMAGED_TOWER ? "status" : undefined
                              }
                            >
                              {p.code === AVENGERS_TOWER
                                ? `Flips to its Damaged side at ${towerDefenseTowerLimit(s)} damage`
                                : `The players lose at ${towerDefenseTowerLimit(s)} damage`}
                            </span>
                          </>
                        )}
                        {isInfinityStone(p) && (
                          <span className="stat-caption">
                            Its Special resolves when{" "}
                            {s.loki ? "Loki" : "Thanos"} next activates against
                            a player
                          </span>
                        )}
                        {/* Only environments that use counters show them. */}
                        {(isEbonyMawSpell(p) ||
                          [
                            "02006a",
                            "02006b",
                            "16063",
                            "16093",
                            SANDMAN_CITY_STREETS,
                            VENOM_BELL_TOWER,
                            VENOM_RINGING_TOWER,
                            PUBLIC_OUTCRY,
                            PUBLIC_OUTCRY_EXPERT,
                          ].includes(p.code)) && (
                          <span className="environment-counter">
                            <PremiumToken kind="counter" />
                            {p.counters}{" "}
                            {isEbonyMawSpell(p)
                              ? p.counters === 1
                                ? "invocation counter"
                                : "invocation counters"
                              : p.code === "02006a"
                                ? "Infamy"
                                : p.code === "16063"
                                  ? `Barrage · fires at 4`
                                  : p.code === "16093"
                                    ? "Evasion"
                                    : p.code === SANDMAN_CITY_STREETS
                                      ? p.counters === 1
                                        ? "sand counter"
                                        : "sand counters"
                                      : p.code === VENOM_BELL_TOWER ||
                                          p.code === VENOM_RINGING_TOWER
                                        ? p.counters === 1
                                          ? "chime counter"
                                          : "chime counters"
                                        : p.code === PUBLIC_OUTCRY ||
                                            p.code === PUBLIC_OUTCRY_EXPERT
                                          ? p.counters === 1
                                            ? "notoriety counter"
                                            : "notoriety counters"
                                          : "Madness"}
                          </span>
                        )}
                        {(p.code === PUBLIC_OUTCRY ||
                          p.code === PUBLIC_OUTCRY_EXPERT) && (
                          <span className="stat-caption">
                            Each defeated minion or side scheme removes 1; the
                            last one sends it to the victory display
                          </span>
                        )}
                        {p.code === SANDMAN_CITY_STREETS && (
                          <>
                            <span className="stat-caption">
                              Surging Sands adds a counter, then discards that
                              many encounter cards
                            </span>
                            {abilityOptions(s, p).map((a) => (
                              <button
                                key={a.id}
                                className="ability-button"
                                disabled={!canUseAction}
                                aria-label={a.label}
                                title={a.label}
                                onClick={() =>
                                  sendAction({
                                    type: "ABILITY",
                                    id: p.id,
                                    action: a.id,
                                  })
                                }
                              >
                                Exhaust a character · remove sand
                              </button>
                            ))}
                          </>
                        )}
                        {CELLS.includes(p.code) && (
                          <>
                            <span className="stat-caption">
                              {cellCaption(s)}
                            </span>
                            {abilityOptions(s, p).map((a) => (
                              <button
                                key={a.id}
                                className="ability-button"
                                disabled={!canUseAction}
                                aria-label={a.label}
                                title={a.label}
                                onClick={() =>
                                  sendAction({
                                    type: "ABILITY",
                                    id: p.id,
                                    action: a.id,
                                  })
                                }
                              >
                                {a.id === "unlock-any"
                                  ? "Spend 3 · remove a lock"
                                  : `${a.label.replace(/^Hero Action · spend /, "Spend ").replace(/ · remove 1 lock counter$/, "")} · remove a lock`}
                              </button>
                            ))}
                          </>
                        )}
                        {ADAPTOID_UPGRADE_CAPTIONS[p.code] && (
                          <span className="stat-caption">
                            {ADAPTOID_UPGRADE_CAPTIONS[p.code]}
                          </span>
                        )}
                        {p.code === BACKUP && (
                          <span className="stat-caption">
                            {backupCaption(s)}
                          </span>
                        )}
                        {BOARD[p.code] && (
                          <>
                            <span
                              className="stat-caption"
                              aria-label={`${card(p).name}: ${boardCaption(s, p)}`}
                            >
                              {boardCaption(s, p)}
                            </span>
                            {abilityOptions(s, p).map((a) => (
                              <button
                                key={a.id}
                                className="ability-button"
                                disabled={!canUseAction}
                                aria-label={a.label}
                                title={a.label}
                                onClick={() =>
                                  sendAction({
                                    type: "ABILITY",
                                    id: p.id,
                                    action: a.id,
                                  })
                                }
                              >
                                {`Spend 2 ${BOARD[p.code].cost} · remove a secret`}
                              </button>
                            ))}
                          </>
                        )}
                        {(p.code === ALERT_LOW || p.code === ALERT_HIGH) && (
                          <>
                            <span className="stat-caption">
                              {alertCaption(s)}
                            </span>
                            {abilityOptions(s, p).map((a) => (
                              <button
                                key={a.id}
                                className="ability-button"
                                disabled={!canUseAction}
                                aria-label={a.label}
                                title={a.label}
                                onClick={() =>
                                  sendAction({
                                    type: "ABILITY",
                                    id: p.id,
                                    action: a.id,
                                  })
                                }
                              >
                                Spend 1 resource · remove 1 threat
                              </button>
                            ))}
                          </>
                        )}
                        {p.code === VENOM_BELL_TOWER && (
                          <span className="stat-caption">
                            Quiet · an attack on Venom may place chime counters
                            instead of damage; rings at {3 * s.playerCount}
                          </span>
                        )}
                        {p.code === VENOM_RINGING_TOWER && (
                          <span className="stat-caption">
                            Ringing · Venom takes +1 damage; counters prevent
                            his attack damage to identities
                          </span>
                        )}
                        {p.code === "16108" && (
                          <span className="stat-caption">
                            Treachery revealed: the first player may exhaust the
                            Milano and spend 1 resource to cancel its When
                            Revealed
                          </span>
                        )}
                        {p.code === "16085b" && (
                          <span className="stat-caption">
                            Villain phase: exhaust the Milano or take indirect
                            damage
                          </span>
                        )}
                        {(p.code === "29039" ||
                          p.code === "31037" ||
                          p.code === "32065b" ||
                          p.code === "16143" ||
                          p.code === "16085a" ||
                          p.code === "16093") &&
                          abilityOptions(s, p).map((a) => (
                            <button
                              key={a.id}
                              disabled={!canUseAction}
                              aria-label={a.label}
                              title={a.label}
                              onClick={() =>
                                sendAction({
                                  type: "ABILITY",
                                  id: p.id,
                                  action: a.id,
                                })
                              }
                            >
                              {p.code === "32065b"
                                ? a.label
                                : p.code === "16143"
                                  ? "Discard with the Milano"
                                  : p.code === "16085a"
                                    ? "This way? · remove 5 threat"
                                    : p.code === "16093"
                                      ? `Thrusters · remove ${a.id.slice(-1)}`
                                      : "Remove"}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                {s.sideSchemes.map((p) => (
                  <div
                    className="table-side-scheme"
                    key={p.id}
                    data-piece-id={p.id}
                  >
                    <span className="table-group-label">
                      {card(p).type_code === "player_side_scheme"
                        ? "PLAYER SIDE SCHEME"
                        : s.wreckingCrew && crewSchemeKey(p.code)
                          ? `${card(crewVillain(s, crewSchemeKey(p.code)!)?.code || p.code).name.toUpperCase()}'S SIDE SCHEME`
                          : "SIDE SCHEME"}
                    </span>
                    <button
                      className="scheme-card"
                      onClick={() => inspect({ code: p.code, piece: p })}
                      aria-label={`Inspect ${card(p).name}`}
                    >
                      <CardImage code={p.code} />
                    </button>
                    <AttachedCards
                      game={s}
                      host={p}
                      inspect={inspect}
                      send={canUseAction ? sendAction : undefined}
                    />
                    <div className="side-scheme-counter">
                      <span className="threat-chip">
                        <PremiumToken kind="threat" />
                        <b>{p.counters}</b>
                      </span>
                      <span>
                        {card(p).scheme_crisis
                          ? "CRISIS"
                          : card(p).scheme_hazard
                            ? "HAZARD"
                            : card(p).scheme_acceleration
                              ? "ACCELERATION"
                              : "THREAT"}
                      </span>
                      {(p.accelerationTokens || 0) > 0 && (
                        <span>Acceleration tokens: {p.accelerationTokens}</span>
                      )}
                      {s.wreckingCrew && crewSchemeKey(p.code) && (
                        <span
                          className={`crew-threshold${p.counters >= 7 ? " near" : ""}`}
                          aria-label={`${card(p).name}: Forced Response at 10 threat, ${Math.max(0, 10 - p.counters)} to go`}
                        >
                          Forced Response at 10 · stays in play
                        </span>
                      )}
                      {s.hela && helaSchemeLocked(s, p.id) && (
                        <span className="scheme-lock">
                          Locked by{" "}
                          {
                            card(
                              HELA_JOURNEY.find(
                                (step) => step.scheme === p.code,
                              )?.minion || p.code,
                            ).name
                          }
                        </span>
                      )}
                      {p.code === "04122" && (
                        <span
                          aria-label={`Hydra Prison: ${p.captured?.length || 0} captive ${p.captured?.length === 1 ? "ally" : "allies"}, face down`}
                        >
                          {p.captured?.length || 0} captive{" "}
                          {p.captured?.length === 1 ? "ally" : "allies"} ·
                          facedown
                        </span>
                      )}
                      {MOJO_GENRE_SCHEME_CAPTIONS[p.code] && (
                        <span className="stat-caption">
                          {MOJO_GENRE_SCHEME_CAPTIONS[p.code]}
                        </span>
                      )}
                      {fneSideSchemeCaption(s, p) && (
                        <span className="stat-caption">
                          {fneSideSchemeCaption(s, p)}
                        </span>
                      )}
                      {p.code === THE_SEARCH_FOR_SPIRAL && (
                        <span className="stat-caption">
                          Permanent · its last threat reveals the show deck (
                          {s.spiral?.showDeck.length || 0}{" "}
                          {s.spiral?.showDeck.length === 1 ? "card" : "cards"})
                        </span>
                      )}
                      {p.code === UNDERCOVER_MOJO && (
                        <span className="stat-caption">
                          Damage to Mojo removes threat here instead
                        </span>
                      )}
                      {p.code === ANCIENT_RITUAL && (
                        <span className="stat-caption">
                          {ANCIENT_RITUAL_CAPTION}
                        </span>
                      )}
                      {p.code === HOSTAGE_SITUATION && (
                        <span className="stat-caption">
                          {hostageCaption(s, p)}
                        </span>
                      )}
                      {p.code === SECURITY_BREACH && (
                        <span className="stat-caption">
                          {p.storedCards?.length || 0} facedown{" "}
                          {p.storedCards?.length === 1 ? "card" : "cards"} ·
                          back to their owners' hands when it is defeated
                        </span>
                      )}
                      {p.code === OFF_THE_RAILS && (
                        <span className="stat-caption">
                          Speed counters: {s.smCampaign?.speed?.[p.id] || 0} of
                          2 · each villain phase adds one
                        </span>
                      )}
                      {p.code === DEFENSIVE_PROTOCOLS && (
                        <span className="stat-caption">
                          Crash counters: {s.mtsCampaign?.crash?.[p.id] || 0} of
                          2 · each player phase end adds one
                        </span>
                      )}
                      {mtsCampaignThwartLocked(s, p.id) && (
                        <span className="scheme-lock">
                          {p.code === FIND_THE_NORN_STONES
                            ? "Locked until Hela is Wounded"
                            : "Locked until the first player controls Odin"}
                        </span>
                      )}
                      {p.code === ABDUCT_SUPERHUMANS && (
                        <span className="stat-caption">
                          {p.storedCards?.length
                            ? `Abducted: ${p.storedCards.map((q) => card(q).name).join(", ")} · freed when it is defeated`
                            : "Allies that leave play are tucked here"}
                        </span>
                      )}
                      {apocalypseThwartLocked(s, p.id) && (
                        <span className="scheme-lock">Locked by a Prelate</span>
                      )}
                      {s.apocalypse && CITADEL_NEXT[p.code] && (
                        <span className="stat-caption">
                          Clear it: a Prelate · then {CITADEL_NEXT[p.code]}
                        </span>
                      )}
                      {p.code === GENE_POOL && (
                        <span className="stat-caption">
                          Permanent ·{" "}
                          {genePoolLevel(s) < 3
                            ? `next at ${[3, 6, 9][genePoolLevel(s)]}`
                            : "all reached"}
                        </span>
                      )}
                      {p.code === "27102a" && (
                        <span className="stat-caption">
                          Trap! · clearing it ambushes you and starts the Chase
                        </span>
                      )}
                      {p.code === "27102b" && (
                        <span className="stat-caption">
                          Chase! · clear it to escape and win
                        </span>
                      )}
                      {p.code === "32104" && (
                        <>
                          {zeroToleranceIsPermanent(s, p) && (
                            <span>PERMANENT</span>
                          )}
                          <span
                            aria-label={`Operation Zero Tolerance: ${p.captured?.length || 0} facedown cards; lose at ${s.playerCount + 3}`}
                          >
                            {p.captured?.length || 0} / {s.playerCount + 3}{" "}
                            facedown cards
                          </span>
                        </>
                      )}
                    </div>
                    <div className="in-play-actions">
                      {abilityOptions(s, p).map((a) => (
                        <button
                          key={a.id}
                          disabled={!canUseAction || !!a.disabled}
                          title={a.disabled || a.label}
                          onClick={() =>
                            sendAction({
                              type: "ABILITY",
                              id: p.id,
                              action: a.id,
                            })
                          }
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {s.aoaCampaign && <AoaMissionArea game={s} inspect={inspect} />}
              <div className="encounter-zone">
                <span className="table-group-label">
                  ENCOUNTER DECK
                  {s.wreckingCrew
                    ? ` · ${card(crewVillain(s, s.wreckingCrew.active)?.code || s.villain.code).name.toUpperCase()}`
                    : ""}
                </span>
                <div className="table-piles">
                  {/* Falcon: the top card is faceup during the player
                      phase. */}
                  <TablePile
                    kind="encounter"
                    count={s.encounter.deck.length}
                    top={falconTopFaceup(s)}
                    label={
                      falconTopFaceup(s)
                        ? `Draw pile · ${card(falconTopFaceup(s)!).name} faceup`
                        : "Draw pile"
                    }
                    onOpen={
                      falconTopFaceup(s)
                        ? () =>
                            inspect({
                              code: falconTopFaceup(s)!.code,
                              piece: falconTopFaceup(s)!,
                            })
                        : undefined
                    }
                  />
                  <TablePile
                    kind="discard"
                    count={s.encounter.discard.length}
                    top={s.encounter.discard.at(-1)}
                    label="Encounter discard"
                    onOpen={() =>
                      setPile({
                        title: "Encounter discard",
                        cards: s.encounter.discard,
                      })
                    }
                  />
                </div>
                {s.redSkull && (
                  <>
                    <span className="table-group-label">SIDE-SCHEME DECK</span>
                    <div className="table-piles">
                      <TablePile
                        kind="encounter"
                        count={s.redSkull.sideDeck.length}
                        label="Side-scheme draw pile"
                      />
                      <TablePile
                        kind="discard"
                        count={s.redSkull.sideDiscard.length}
                        top={s.redSkull.sideDiscard.at(-1)}
                        label="Side-scheme discard"
                        onOpen={() =>
                          setPile({
                            title: "Side-scheme discard",
                            cards: s.redSkull!.sideDiscard,
                          })
                        }
                      />
                    </div>
                  </>
                )}
                {s.collector && (
                  <>
                    <span className="table-group-label">THE COLLECTION</span>
                    <div className="table-piles">
                      <TablePile
                        kind="discard"
                        count={s.collector.collection.length}
                        top={s.collector.collection.at(-1)}
                        label={`The Collection · lose at ${5 * s.playerCount}`}
                        onOpen={() =>
                          setPile({
                            title: `The Collection · ${s.collector!.collection.length} of ${5 * s.playerCount}`,
                            cards: s.collector!.collection,
                          })
                        }
                      />
                    </div>
                  </>
                )}
                {s.zola && (
                  <span
                    className="encounter-dealt"
                    role="status"
                    aria-label={`Test counters: ${s.zola.currentMain.counters}`}
                    title="After threat is placed each villain phase, add a test counter. At three or more counters, put a minion into play and remove three counters."
                  >
                    Test counters · {s.zola.currentMain.counters} / 3
                  </span>
                )}
                {s.absorbingMan && (
                  <p
                    role="status"
                    aria-label={`Delay counters: ${s.absorbingMan.delay}`}
                  >
                    Delay counters · {s.absorbingMan.delay}
                    {s.absorbingMan.delay >= 5
                      ? " · Environments strengthened"
                      : ""}
                  </p>
                )}
                {s.crossbones && (
                  <span
                    className="encounter-dealt"
                    aria-label={`Experimental Weapons deck: ${s.crossbones.weaponDeck.length} cards, face down`}
                  >
                    Experimental Weapons · {s.crossbones.weaponDeck.length}{" "}
                    facedown
                  </span>
                )}
                {s.encounter.dealt.length > 0 && (
                  <span className="encounter-dealt">
                    {s.encounter.dealt.length} dealt across the team
                  </span>
                )}
                {s.encounter.acceleration > 0 && (
                  <span className="encounter-dealt">
                    +{s.encounter.acceleration} acceleration
                  </span>
                )}
              </div>
              {s.minions.length > 0 && (
                <div className="encounter-field" aria-label="Engaged minions">
                  <span className="table-group-label">ENGAGED MINIONS</span>
                  {s.minions.map((p) => (
                    <div className="enemy-unit" key={p.id} data-piece-id={p.id}>
                      <button
                        className="enemy-tile"
                        key={p.id}
                        onClick={() => inspect({ code: p.code, piece: p })}
                      >
                        <span className="minion-card-face">
                          {p.mariaControlled ? (
                            <CardBack kind="hero" />
                          ) : (
                            <CardImage code={p.code} />
                          )}
                          {p.damage > 0 && (
                            <span
                              className="minion-damage"
                              key={p.damage}
                              aria-label={`${p.damage} damage`}
                            >
                              <img
                                src="/art/tabletop/damage-counter.png"
                                alt=""
                                width={192}
                                height={192}
                              />
                              <b aria-hidden="true">{p.damage}</b>
                              <span aria-hidden="true">DAMAGE</span>
                            </span>
                          )}
                        </span>
                        <span className="minion-info">
                          <strong>{card(p).name}</strong>
                          <span className="engagement-label">
                            {p.thunderboltBackup ? (
                              "On Thunderbolt Backup · engaged with no hero"
                            ) : (
                              <>
                                Engaged with{" "}
                                {
                                  HEROES.find(
                                    (h) =>
                                      h.id ===
                                      game.players.find(
                                        (seat) =>
                                          seat.id ===
                                          (p.engagedWith ||
                                            game.activePlayerId),
                                      )?.heroId,
                                  )?.name
                                }
                              </>
                            )}
                          </span>
                          {p.code === JOLT && (
                            <span
                              className="engagement-label"
                              aria-label={`Parley counters on Jolt: ${p.counters || 0} of 3`}
                            >
                              {parleyCaption(p)}
                            </span>
                          )}
                          {fneMinionCaption(s, p) && (
                            <span className="engagement-label">
                              {fneMinionCaption(s, p)}
                            </span>
                          )}
                          {projectWideawakeBombCount(s, p.id) > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Bomb counters on ${card(p).name}: ${projectWideawakeBombCount(s, p.id)}`}
                            >
                              {projectWideawakeBombCount(s, p.id)} bomb{" "}
                              {projectWideawakeBombCount(s, p.id) === 1
                                ? "counter"
                                : "counters"}{" "}
                              · 2 damage each at the end of the player phase
                            </span>
                          )}
                          {p.code === "39056" && p.counters > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Magnetic counters on ${card(p).name}: ${p.counters}`}
                            >
                              {p.counters} magnetic{" "}
                              {p.counters === 1 ? "counter" : "counters"} ·
                              discard that many after it activates against you
                            </span>
                          )}
                          {p.code === INFINITE_SOLDIER &&
                            soldierGains(s).length > 0 && (
                              <span
                                className="engagement-label"
                                aria-label={`Gene Pool gives ${card(p).name} ${soldierGains(s).join(", ")}`}
                              >
                                Gene Pool: {soldierGains(s).join(" · ")}
                              </span>
                            )}
                          {p.code === ABYSS && !!p.storedCards?.length && (
                            <span
                              className="engagement-label"
                              aria-label={`Abyss: ${p.storedCards.length} facedown ${p.storedCards.length === 1 ? "card" : "cards"}, +${2 * p.storedCards.length} hit points`}
                            >
                              {p.storedCards.length} facedown{" "}
                              {p.storedCards.length === 1 ? "card" : "cards"} ·
                              +{2 * p.storedCards.length} hit points
                            </span>
                          )}
                          {p.code === SAMURAI && p.counters > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Charge counters on Samurai: ${p.counters}`}
                            >
                              {p.counters} charge{" "}
                              {p.counters === 1 ? "counter" : "counters"}
                            </span>
                          )}
                          {p.code === ATLAS && p.counters > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Growth counters on Atlas: ${p.counters}`}
                            >
                              {p.counters} growth{" "}
                              {p.counters === 1 ? "counter" : "counters"} · +
                              {2 * p.counters} hit points
                              {s.sideSchemes.some(
                                (q) => q.code === GROW_INVULNERABLE,
                              )
                                ? ` · the players lose at ${ATLAS_LIMIT}`
                                : ""}
                            </span>
                          )}
                          {p.code === SLAB && p.counters > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Growth counters on Slab: ${p.counters}`}
                            >
                              {p.counters} growth{" "}
                              {p.counters === 1 ? "counter" : "counters"} · +
                              {p.counters} ATK when he attacks
                            </span>
                          )}
                          {(p.mojoThreat || 0) > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Threat on ${card(p).name}: ${p.mojoThreat}`}
                            >
                              {p.mojoThreat} threat · moves to the main scheme
                              when it leaves play
                            </span>
                          )}
                          {(p.bpsThreat || 0) > 0 && (
                            <span
                              className="engagement-label"
                              aria-label={`Show of Empathy threat on ${card(p).name}: ${p.bpsThreat}`}
                            >
                              {p.bpsThreat} threat · Redemption at{" "}
                              {pieceHP(s, p) - p.damage}
                            </span>
                          )}
                          {p.bpsSpotted === `${s.round}:${s.phase}` && (
                            <span
                              className="engagement-label"
                              aria-label={`${card(p).name} cannot activate this phase`}
                            >
                              Target Spotter · cannot activate this phase
                            </span>
                          )}
                          {!!p.captured?.length &&
                            ["39052", "39058"].includes(p.code) && (
                              <span className="minion-keyword">
                                {p.captured.length} FACEDOWN{" "}
                                {p.code === "39052"
                                  ? p.captured.length === 1
                                    ? "ALLY"
                                    : "ALLIES"
                                  : p.captured.length === 1
                                    ? "UPGRADE"
                                    : "UPGRADES"}{" "}
                                UNDER
                              </span>
                            )}
                          <span className="minion-stats">
                            <span
                              className="minion-health"
                              aria-label={`${pieceHP(s, p) - p.damage} of ${pieceHP(s, p)} hit points remaining`}
                            >
                              <b>{pieceHP(s, p) - p.damage}</b>
                              <span>
                                / {pieceHP(s, p)}
                                <small>HP LEFT</small>
                              </span>
                            </span>
                            <span className="minion-attack">
                              <b>{enemyStats(s, p).attack}</b>
                              <small>ATK</small>
                            </span>
                          </span>
                          {(card(p).text?.includes("Guard.") ||
                            inheritorsModifiers(s, p).guard ||
                            zolaKeyword(s, p, "Guard") > 0 ||
                            mojoGenreKeyword(s, p, "Guard")) && (
                            <span className="minion-keyword">GUARD</span>
                          )}
                          {mojoGenreKeyword(s, p, "Patrol") && (
                            <span className="minion-keyword">PATROL</span>
                          )}
                          {!!p.inheritorBoosts?.length && (
                            <span className="minion-keyword">
                              {p.inheritorBoosts.length} FACEDOWN{" "}
                              {p.inheritorBoosts.length === 1
                                ? "BOOST"
                                : "BOOSTS"}
                            </span>
                          )}
                          <Status piece={p} />
                        </span>
                      </button>
                      <AttachedCards
                        game={s}
                        host={p}
                        inspect={inspect}
                        send={canUseAction ? sendAction : undefined}
                      />
                      {msMarvelAbilityOptions(s, p.id).map((a) => (
                        <button
                          key={a.id}
                          className="ability-button"
                          disabled={!canUseAction}
                          onClick={() =>
                            sendAction({
                              type: "ABILITY",
                              id: p.id,
                              action: a.id,
                            })
                          }
                        >
                          {a.label}
                        </button>
                      ))}
                      {/* Jolt's Hero Action. */}
                      {p.code === JOLT &&
                        abilityOptions(s, p).map((a) => (
                          <button
                            key={a.id}
                            className="ability-button"
                            disabled={!canUseAction}
                            aria-label={a.label}
                            title={a.label}
                            onClick={() =>
                              sendAction({
                                type: "ABILITY",
                                id: p.id,
                                action: a.id,
                              })
                            }
                          >
                            Parley · exhaust your hero
                          </button>
                        ))}
                      {/* Kingpin: Black Cat's Hero Action. */}
                      {p.code === BLACK_CAT &&
                        abilityOptions(s, p).map((a) => (
                          <button
                            key={a.id}
                            className="ability-button"
                            disabled={!canUseAction}
                            title={a.label}
                            onClick={() =>
                              sendAction({
                                type: "ABILITY",
                                id: p.id,
                                action: a.id,
                              })
                            }
                          >
                            {a.label}
                          </button>
                        ))}
                      {/* Down to Earth: Common Criminal's Alter-Ego Action. */}
                      {p.code === "27131" &&
                        abilityOptions(s, p).map((a) => (
                          <button
                            key={a.id}
                            className="ability-button"
                            disabled={!canUseAction}
                            onClick={() =>
                              sendAction({
                                type: "ABILITY",
                                id: p.id,
                                action: a.id,
                              })
                            }
                          >
                            {a.label}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </section>
            <div className="battle-divider" id="table-hero" tabIndex={-1}>
              <i />
              <span>
                <Shield size={13} /> {h.name.toUpperCase()}’S PLAY AREA{" "}
                <span className="table-form-label">
                  {s.player.form === "hero" ? "HERO" : "ALTER-EGO"}
                </span>
              </span>
              <i />
            </div>
            <section className="player-area">
              <div className="identity-area">
                <div
                  className={`identity-card-space ${combat?.target.playerId === s.activePlayerId ? "under-attack" : ""}`}
                >
                  {combat?.target.playerId === s.activePlayerId && (
                    <span className="attack-identity-label">
                      {combat.target.code === combat.identity.code
                        ? combat.label
                        : "ALLY DEFENDING"}
                    </span>
                  )}
                  <button
                    data-identity-id={
                      s.player.spdrIdentity?.id ||
                      s.player.spiderHamIdentity?.id
                    }
                    className={`table-card identity-card ${s.player.exhausted ? "is-exhausted" : ""}`}
                    onClick={() => inspect({ code: heroCard(s).code })}
                  >
                    <CardImage code={heroCard(s).code} />
                    {s.player.exhausted && (
                      <span className="exhausted-badge">EXHAUSTED</span>
                    )}
                  </button>
                  <AttachedCards
                    game={s}
                    host={{
                      ...s.villain,
                      id:
                        s.player.spdrIdentity?.id || `hero:${s.activePlayerId}`,
                      code: heroCard(s).code,
                    }}
                    inspect={inspect}
                    send={canUseAction ? sendAction : undefined}
                  />
                  <span
                    className={`readiness-label ${s.player.exhausted ? "spent" : ""}`}
                  >
                    {s.player.exhausted ? "EXHAUSTED" : "READY"}
                  </span>
                </div>
                <div className="identity-info">
                  <span className="small-label">
                    {s.heroId === "ironheart"
                      ? `VERSION ${ironheartVersion(s)} ${s.player.form === "hero" ? "HERO" : "ALTER-EGO"}`
                      : s.player.form === "hero"
                        ? ["ant", "wsp"].includes(s.heroId)
                          ? `${(s.player.heroForm || "tiny").toUpperCase()} HERO`
                          : "YOUR HERO"
                        : "YOUR ALTER-EGO"}
                  </span>
                  <h2>{heroCard(s).name}</h2>
                  <HealthDial
                    value={s.player.hp}
                    max={maxHP(s)}
                    label="Hero HP"
                  />
                  <div className="identity-stats stat-row">
                    {s.player.form === "hero" ? (
                      <>
                        <StatToken
                          kind="attack"
                          value={stats.attack}
                          label="ATK"
                          compact
                        />
                        <StatToken
                          kind="threat"
                          value={stats.thwart}
                          label="THW"
                          compact
                        />
                        <StatToken
                          kind="defense"
                          value={stats.defense}
                          label="DEF"
                          compact
                        />
                      </>
                    ) : (
                      <StatToken
                        kind="health"
                        value={stats.recover}
                        label="REC"
                        compact
                      />
                    )}
                  </div>
                  <Status piece={s.player} />
                  {s.mojo &&
                    characterThreat(s, `hero:${s.activePlayerId}`) > 0 && (
                      <>
                        <div className="identity-stats stat-row">
                          <StatToken
                            kind="threat"
                            value={characterThreat(
                              s,
                              `hero:${s.activePlayerId}`,
                            )}
                            label="THREAT"
                            compact
                          />
                        </div>
                        <span className="stat-caption">
                          Moves to the main scheme when you flip
                        </span>
                      </>
                    )}
                  {venomIdentityBoosts(s, s.activePlayerId).length > 0 && (
                    <span className="stat-caption venom-boost-caption">
                      {venomIdentityBoosts(s, s.activePlayerId).length} facedown
                      boost card
                      {venomIdentityBoosts(s, s.activePlayerId).length === 1
                        ? ""
                        : "s"}{" "}
                      · join Venom&rsquo;s next activation against you
                    </span>
                  )}
                  {s.heroId === "groot" && (
                    <div className="identity-stats stat-row">
                      <StatToken
                        kind="counter"
                        value={grootGrowthCounters(s)}
                        label="GROWTH"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "warm" && (
                    <div className="identity-stats stat-row">
                      <StatToken
                        kind="counter"
                        value={warMachineAmmo(s)}
                        label="AMMO"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "ironheart" && (
                    <div className="identity-stats stat-row">
                      <StatToken
                        kind="counter"
                        value={ironheartProgress(s)}
                        label="PROGRESS"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "elektra" && s.elektra && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Ninja deck and boost cards"
                    >
                      <StatToken
                        kind="counter"
                        value={s.elektra.ninja.length}
                        label="NINJA"
                        compact
                      />
                      <StatToken
                        kind="counter"
                        value={s.elektra.boosts.length}
                        label="BOOST"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "iron_fist" && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Chi counters"
                    >
                      <StatToken
                        kind="counter"
                        value={s.player.ironFistChi || 0}
                        label="CHI"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "gambit" && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Charge counters"
                    >
                      <StatToken
                        kind="counter"
                        value={gambitCharges(s)}
                        label="CHARGE"
                        compact
                      />
                    </div>
                  )}
                  {touched && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Touched status"
                      style={{ gridColumn: "1 / -1" }}
                      data-touched-id={touched.id}
                    >
                      <button
                        className="text-button"
                        data-card-preview={touched.code}
                        aria-label="Inspect Touched"
                        onClick={() =>
                          inspect({ code: touched.code, piece: touched })
                        }
                      >
                        {`Touched · ${
                          touched.attachedTo
                            ? `Attached to ${touchedHostName}`
                            : s.player.setAside?.some(
                                  (piece) => piece.id === touched.id,
                                )
                              ? "Set aside"
                              : "Not attached"
                        }`}
                      </button>
                    </div>
                  )}
                  {s.heroId === "spiderham" && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Toon counters"
                      data-identity-id={s.player.spiderHamIdentity?.id}
                    >
                      <StatToken
                        kind="counter"
                        value={spiderHamToonCounters(s)}
                        label="TOON"
                        compact
                      />
                    </div>
                  )}
                  {s.heroId === "spdr" && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="SP//dr physical identity cards"
                      data-suit-id={s.player.spdrSuitId}
                      data-pilot-id={s.player.spdrPilotId}
                    >
                      <span>
                        Suit: {spdrSuit(s)?.exhausted ? "exhausted" : "ready"}
                      </span>
                      <span>
                        Peni: {spdrPilot(s)?.exhausted ? "exhausted" : "ready"}
                      </span>
                    </div>
                  )}
                  {massFormPiece && (
                    <div
                      className="identity-stats stat-row"
                      role="group"
                      aria-label="Shadowcat physical mass form"
                      data-mass-id={massFormPiece.id}
                      data-mass-form={shadowcatMassForm(s)}
                    >
                      <span>{card(massFormPiece).name} mass form</span>
                      <span
                        className={`readiness-label ${massFormPiece.exhausted ? "spent" : ""}`}
                      >
                        {massFormPiece.exhausted ? "EXHAUSTED" : "READY"}
                      </span>
                    </div>
                  )}
                  <p className="identity-power">{plain(heroCard(s).text)}</p>
                  {(abilityActive || shadowcatPhaseControl) && (
                    <button
                      className="ability-button"
                      title={
                        phaseControlUnavailable
                          ? s.flags.shadowcatPhaseControlRound === s.round
                            ? "Phase Control has been used this round."
                            : "Kitty Pryde cannot change mass form right now."
                          : spellUnavailable
                            ? "Not enough resources to pay this Invocation's printed cost."
                            : undefined
                      }
                      disabled={
                        !canUseAction ||
                        spellUnavailable ||
                        phaseControlUnavailable
                      }
                      onClick={() =>
                        sendAction({
                          type: "ABILITY",
                          id: "identity",
                          action: shadowcatPhaseControl
                            ? "phase-control"
                            : importedIdentityAbility?.id,
                        })
                      }
                    >
                      <Sparkle size={13} />
                      {shadowcatPhaseControl
                        ? s.flags.shadowcatPhaseControlRound === s.round
                          ? "Phase Control · used this round"
                          : "Phase Control · flip mass form"
                        : importedIdentityAbility
                          ? importedIdentityAbility.label
                          : s.heroId === "iron_man"
                            ? "Use Futurist"
                            : s.heroId === "hulk"
                              ? "Experimental Research"
                              : s.heroId === "captain_america"
                                ? "I Can Do This All Day!"
                                : s.player.form === "hero"
                                  ? "Use Rechannel"
                                  : "Use Commander"}
                    </button>
                  )}
                  {importedIdentityAbilities.slice(1).map((ability) => (
                    <button
                      key={ability.id}
                      className="ability-button"
                      disabled={!canUseAction}
                      onClick={() =>
                        sendAction({
                          type: "ABILITY",
                          id: "identity",
                          action: ability.id,
                        })
                      }
                    >
                      <Sparkle size={13} /> {ability.label}
                    </button>
                  ))}
                  <button
                    className="flip-button hero-form-button"
                    data-form={s.player.form}
                    style={{ "--hero-accent": h.color } as CSSProperties}
                    disabled={
                      !acting || s.player.flipped || !canChangeIdentityForm(s)
                    }
                    onClick={() => send({ type: "FLIP" })}
                  >
                    <span className="hero-form-emblem">
                      <HeroEmblem heroId={s.heroId} />
                      <span className="hero-form-switch">
                        <ArrowsClockwise size={12} weight="bold" />
                      </span>
                    </span>
                    <span className="hero-form-copy">
                      <strong>
                        {["ant", "wsp", "angel"].includes(s.heroId)
                          ? "Change form"
                          : s.player.form === "hero"
                            ? `Become ${h.identity}`
                            : "Suit up"}
                      </strong>
                      <small>
                        {s.player.flipped ? "Used this turn" : "Once per turn"}
                      </small>
                    </span>
                  </button>
                </div>
                {s.heroId === "spider_man" && (
                  <div
                    className={`identity-resource ${s.flags.scientist ? "used" : ""}`}
                  >
                    <div className="scientist-art" aria-hidden="true">
                      <img
                        data-card-preview="01001b"
                        src={imageFor("01001b")}
                        alt=""
                      />
                    </div>
                    <div className="scientist-copy">
                      <span className="ability-kicker">
                        PETER PARKER · RESOURCE
                      </span>
                      <b>
                        Scientist{" "}
                        <span className="scientist-output">
                          <ResourceIcons items={["mental"]} />
                          <span>+1</span>
                        </span>
                      </b>
                      <small>
                        {s.flags.scientist
                          ? "Used · returns next round"
                          : s.player.form === "hero"
                            ? "Available in alter-ego form"
                            : "Once per round · no exhaust"}
                      </small>
                      <button
                        className="ability-button"
                        disabled={
                          !canUseAction ||
                          s.player.form !== "alter" ||
                          !!s.flags.scientist
                        }
                        onClick={() => setResourceHelp(true)}
                      >
                        Use Scientist… <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>{" "}
              <div className="in-play-area">
                <div className="zone-label">
                  <span>
                    <Shield size={15} /> YOUR PLAY AREA
                  </span>
                  <span>
                    {allyCount(s)} / {allyLimit(s)} allies
                  </span>
                </div>
                {s.player.discard
                  .filter((p) => msMarvelDiscardPlayable(s, p))
                  .map((p) => (
                    <button
                      className="ability-button discard-play-action"
                      key={p.id}
                      disabled={!canUseAction || !!playable(s, p)}
                      onClick={() => sendAction({ type: "PLAY", id: p.id })}
                    >
                      <CardImage code={p.code} />
                      <span>
                        Play Lockjaw from discard ·{" "}
                        {plural(cardCost(s, card(p)), "resource")}
                      </span>
                    </button>
                  ))}
                <div className="tableau-groups">
                  {[
                    {
                      key: "allies",
                      title: "ALLIES",
                      pieces: s.player.inPlay.filter(
                        (p) => card(p).type_code === "ally",
                      ),
                      empty: "Your allies join you here",
                    },
                    {
                      key: "setup",
                      title: "UPGRADES & SUPPORTS",
                      pieces: s.player.inPlay.filter(
                        (p) => card(p).type_code !== "ally" && !p.attachedTo,
                      ),
                      empty: "Build your hero’s setup",
                    },
                  ].map((group) => (
                    <div
                      className={`tableau-group ${group.key}`}
                      key={group.key}
                    >
                      <span className="table-group-label">
                        {group.title}
                        <b>
                          {group.key === "allies"
                            ? allyCount(s)
                            : group.pieces.length}
                          {group.key === "allies" && ` / ${allyLimit(s)}`}
                        </b>
                      </span>
                      <div className="in-play-cards">
                        {group.pieces.map((p) => (
                          <div
                            className={`in-play-card ${p.exhausted ? "exhausted" : ""}`}
                            key={p.id}
                            data-piece-id={p.id}
                            data-card-code={p.code}
                          >
                            <button
                              className="in-play-image"
                              onClick={() =>
                                inspect({
                                  code: p.code,
                                  piece: p,
                                  playerId: s.activePlayerId,
                                })
                              }
                              aria-label={
                                spectrumEnergyFormInfo(s, p)?.faceup === false
                                  ? `${card(p).name} · facedown energy form`
                                  : `Inspect ${card(p).name}`
                              }
                            >
                              <PlayerCardImage game={s} piece={p} />

                              {card(p).type_code === "ally" && (
                                <span className="mini-token">
                                  <PremiumToken kind="health" />
                                  {pieceHP(s, p) - p.damage}
                                </span>
                              )}
                              {(p.mojoThreat || 0) > 0 && (
                                <span
                                  className="mini-token mojo-threat-token"
                                  role="img"
                                  aria-label={`Threat on ${card(p).name}: ${p.mojoThreat}`}
                                  title={`Threat on ${card(p).name} · moves to the main scheme when it leaves play`}
                                >
                                  <PremiumToken kind="threat" />
                                  {p.mojoThreat}
                                </span>
                              )}
                              {p.code === PAPARAZZI && (
                                <span
                                  className="mini-token counter-token"
                                  role="img"
                                  aria-label={`Threat on Paparazzi: ${p.counters}`}
                                  title="Threat on Paparazzi · moves to the main scheme when your turn ends"
                                >
                                  <PremiumToken kind="threat" />
                                  {p.counters}
                                  <small>THREAT</small>
                                </span>
                              )}
                              {["46008", "49006"].includes(p.code) && (
                                <span
                                  className="mini-token"
                                  role="img"
                                  aria-label={`${card(p).name} damage: ${p.damage} of ${p.code === "46008" ? 8 : 6}`}
                                  title={`${card(p).name} damage: ${p.damage} of ${p.code === "46008" ? 8 : 6}`}
                                >
                                  {p.damage}/{p.code === "46008" ? 8 : 6}
                                  <small>DMG</small>
                                </span>
                              )}
                              {!!p.storedCards?.length && (
                                <span className="mini-token stored-token">
                                  <PremiumToken kind="counter" />
                                  {p.storedCards.length}
                                  <small>STORED</small>
                                </span>
                              )}
                              {p.code !== PAPARAZZI &&
                                (p.counters > 0 ||
                                  ["50035a", "50035b"].includes(p.code)) && (
                                  <span
                                    className="mini-token counter-token"
                                    role={
                                      ["50035a", "50035b"].includes(p.code)
                                        ? "img"
                                        : undefined
                                    }
                                    aria-label={
                                      ["50035a", "50035b"].includes(p.code)
                                        ? `Suit threat: ${p.counters}`
                                        : undefined
                                    }
                                    title={
                                      ["50035a", "50035b"].includes(p.code)
                                        ? `Suit threat: ${p.counters}`
                                        : undefined
                                    }
                                  >
                                    <PremiumToken
                                      kind={
                                        ["50035a", "50035b"].includes(p.code)
                                          ? "threat"
                                          : "counter"
                                      }
                                    />
                                    {p.counters}
                                    <small>
                                      {["50035a", "50035b"].includes(p.code)
                                        ? "THREAT"
                                        : p.code === "01066"
                                          ? "ARROWS"
                                          : p.code === "01018"
                                            ? "ENERGY"
                                            : p.code === "39036"
                                              ? "CLUES"
                                              : [
                                                    "16034",
                                                    "16036",
                                                    "16037",
                                                    "16038",
                                                    "16046",
                                                  ].includes(p.code)
                                                ? "CHARGES"
                                                : fneCounterLabel(p.code)
                                                  ? fneCounterLabel(p.code)
                                                  : card(p).type_code ===
                                                        "support" &&
                                                      card(p).traits?.includes(
                                                        "S.H.I.E.L.D.",
                                                      ) &&
                                                      !/Uses\s*\(/.test(
                                                        card(p).text || "",
                                                      )
                                                    ? "ALL-PURPOSE"
                                                    : "USES"}
                                    </small>
                                  </span>
                                )}
                              {!!p.nickAllPurposeCounters && (
                                <span
                                  className="mini-token"
                                  role="img"
                                  aria-label={`All-purpose counters: ${p.nickAllPurposeCounters}`}
                                  title={`All-purpose counters: ${p.nickAllPurposeCounters}`}
                                >
                                  {p.nickAllPurposeCounters}
                                  <small>AP</small>
                                </span>
                              )}
                              {!!p.nickThreatTokens && (
                                <span
                                  className="mini-token"
                                  role="img"
                                  aria-label={`Threat tokens: ${p.nickThreatTokens}`}
                                  title={`Threat tokens: ${p.nickThreatTokens}`}
                                >
                                  <PremiumToken kind="threat" />
                                  {p.nickThreatTokens}
                                </span>
                              )}
                            </button>
                            <AttachedCards
                              game={s}
                              host={p}
                              inspect={inspect}
                              send={canUseAction ? sendAction : undefined}
                            />
                            <span className="in-play-name">{card(p).name}</span>
                            {MOJO_GENRE_OBLIGATION_CAPTIONS[p.code] && (
                              <span className="in-play-caption">
                                {MOJO_GENRE_OBLIGATION_CAPTIONS[p.code]}
                              </span>
                            )}
                            {p.code === BYSTANDERS && (
                              <span className="in-play-caption">
                                {bystanderCaption(s, p)}
                              </span>
                            )}
                            {fneInPlayCaption(s, p) && (
                              <span className="in-play-caption">
                                {fneInPlayCaption(s, p)}
                              </span>
                            )}
                            {/* Jessica Jones: evidence, pheromone, limb and
                                squirrel counters. */}
                            {jessicaJonesCaption(s, p) && (
                              <span className="in-play-caption">
                                {jessicaJonesCaption(s, p)}
                              </span>
                            )}
                            {p.exhausted && (
                              <span className="card-spent-label">
                                EXHAUSTED
                              </span>
                            )}
                            <Status piece={p} />
                            <div className="in-play-actions">
                              {abilityOptions(s, p).map((a) => (
                                <button
                                  key={a.id}
                                  disabled={
                                    !canUseAction ||
                                    !!a.disabled ||
                                    (!acting &&
                                      (["attack", "thwart"].includes(a.id) ||
                                        !card(p).text?.includes("Action")))
                                  }
                                  title={a.disabled || a.label}
                                  onClick={() =>
                                    sendAction({
                                      type: "ABILITY",
                                      id: p.id,
                                      action: a.id,
                                    })
                                  }
                                >
                                  {a.id === "attack" ? (
                                    <Fist size={13} weight="fill" />
                                  ) : a.id === "thwart" ? (
                                    <Target size={13} weight="bold" />
                                  ) : (
                                    <Sparkle size={13} />
                                  )}
                                  {a.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                        {!group.pieces.length && (
                          <div className="table-empty-slot">
                            <span>
                              {group.key === "allies" ? (
                                <Users size={22} weight="thin" />
                              ) : (
                                <Stack size={22} weight="thin" />
                              )}
                            </span>
                            <small>{group.empty}</small>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="hero-pile-area">
                <span className="table-group-label">
                  {h.name.toUpperCase()}’S DECK
                </span>
                <div className="table-piles">
                  <TablePile
                    kind="hero"
                    count={s.player.deck.length}
                    label="Draw pile"
                  />
                  <TablePile
                    kind="discard"
                    count={s.player.discard.length}
                    top={s.player.discard.at(-1)}
                    label="Your discard"
                    onOpen={() =>
                      setPile({
                        title: "Your discard pile",
                        cards: s.player.discard,
                      })
                    }
                  />
                </div>
                {magikTop && s.phase !== "mulligan" && (
                  <section
                    className="invocation-area magik-top-card"
                    aria-label="Magik · top card of deck"
                  >
                    <span className="table-group-label">
                      MAGIK · FACEUP TOP CARD
                    </span>
                    <div className="attached-card-list">
                      <div className="attached-piece">
                        <button
                          className="attached-card"
                          aria-label={`Inspect faceup ${card(magikTop).name}`}
                          onClick={() =>
                            inspect({
                              code: magikTop.code,
                              piece: magikTop,
                              hand: true,
                              playerId: s.activePlayerId,
                            })
                          }
                        >
                          <CardImage code={magikTop.code} />
                          <span>{card(magikTop).name}</span>
                        </button>
                        <button
                          className="ability-button"
                          disabled={!canUseAction || !!magikTopReason}
                          title={
                            magikTopReason ||
                            "Play the top card as if in your hand, reducing its cost by 1."
                          }
                          onClick={() =>
                            sendAction({ type: "PLAY", id: magikTop.id })
                          }
                        >
                          Play from top · cost{" "}
                          {cardCost(s, card(magikTop), magikTop)}
                        </button>
                        <small>
                          {magikTopReason ||
                            "Once per phase · reduce this play’s cost by 1."}
                        </small>
                      </div>
                    </div>
                  </section>
                )}
                {hawkeyeStoredPlayable(s).length > 0 && (
                  <section
                    className="invocation-area"
                    aria-label="Hawkeye's Quiver"
                  >
                    <span className="table-group-label">
                      FACEUP ARROWS · QUIVER
                    </span>
                    <div className="attached-card-list">
                      {hawkeyeStoredPlayable(s).map((arrow) => {
                        const reason = playable(s, arrow);
                        return (
                          <div className="attached-piece" key={arrow.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(arrow).name} in Quiver`}
                              onClick={() =>
                                inspect({
                                  code: arrow.code,
                                  piece: arrow,
                                  hand: true,
                                  playerId: s.activePlayerId,
                                })
                              }
                            >
                              <CardImage code={arrow.code} />
                              <span>{card(arrow).name}</span>
                            </button>
                            <button
                              className="ability-button"
                              aria-label={`Play from Quiver: ${card(arrow).name}`}
                              title={
                                reason ||
                                `Pay ${plural(cardCost(s, card(arrow)), "resource")}`
                              }
                              disabled={!canUseAction || !!reason}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: arrow.id })
                              }
                            >
                              Play Arrow · {cardCost(s, card(arrow))}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {warMachinePackStoredPlayable(s).length > 0 && (
                  <section
                    className="invocation-area"
                    aria-label="Black Panther attached events"
                  >
                    <span className="table-group-label">
                      ATTACHED EVENTS · BLACK PANTHER
                    </span>
                    <div className="attached-card-list">
                      {warMachinePackStoredPlayable(s).map((event) => {
                        const reason = playable(s, event);
                        return (
                          <div className="attached-piece" key={event.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(event).name} attached to Black Panther`}
                              onClick={() =>
                                inspect({
                                  code: event.code,
                                  piece: event,
                                  hand: true,
                                  playerId: s.activePlayerId,
                                })
                              }
                            >
                              <CardImage code={event.code} />
                              <span>{card(event).name}</span>
                            </button>
                            <button
                              className="ability-button"
                              aria-label={`Play from Black Panther: ${card(event).name}`}
                              title={
                                reason ||
                                `Pay ${plural(cardCost(s, card(event)), "resource")}`
                              }
                              disabled={!canUseAction || !!reason}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: event.id })
                              }
                            >
                              Play Event · {cardCost(s, card(event))}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {ghostSpiderStoredPlayable(s).length > 0 && (
                  <section
                    className="attached-event-area"
                    aria-label="George Stacy stored events"
                  >
                    <span className="table-group-label">
                      GEORGE STACY · STORED EVENTS
                    </span>
                    <div className="attached-card-list">
                      {ghostSpiderStoredPlayable(s).map((event) => {
                        const reason = playable(s, event);
                        const cost = cardCost(s, card(event), event);
                        return (
                          <div className="attached-piece" key={event.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(event).name} stored with George Stacy`}
                              onClick={() =>
                                inspect({
                                  code: event.code,
                                  piece: event,
                                  hand: true,
                                  playerId: s.activePlayerId,
                                })
                              }
                            >
                              <CardImage code={event.code} />
                              <span>{card(event).name}</span>
                            </button>
                            <button
                              className="ability-button"
                              aria-label={`Play from George Stacy: ${card(event).name}`}
                              title={
                                reason || `Pay ${plural(cost, "resource")}`
                              }
                              disabled={!canUseAction || !!reason}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: event.id })
                              }
                            >
                              Play Event · {cost}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {visionPackStoredPlayable(s).length > 0 && (
                  <section
                    className="attached-event-area"
                    aria-label="Jocasta attached Defense events"
                  >
                    <span className="table-group-label">
                      JOCASTA · ATTACHED DEFENSE
                    </span>
                    <div className="attached-card-list">
                      {visionPackStoredPlayable(s).map((event) => {
                        const reason = playable(s, event);
                        const cost = cardCost(s, card(event), event);
                        return (
                          <div className="attached-piece" key={event.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(event).name} attached to Jocasta`}
                              onClick={() =>
                                inspect({
                                  code: event.code,
                                  piece: event,
                                  playerId: s.activePlayerId,
                                })
                              }
                            >
                              <CardImage code={event.code} />
                              <span>{card(event).name}</span>
                            </button>
                            <button
                              className="ability-button"
                              aria-label={`Play from Jocasta: ${card(event).name}`}
                              title={
                                reason || `Pay ${plural(cost, "resource")}`
                              }
                              disabled={!canUseAction || !!reason}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: event.id })
                              }
                            >
                              Play Event · {cost}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {s.heroId === "doctor_strange" &&
                  s.phase !== "mulligan" &&
                  doctorStrangeTopInvocation(s) && (
                    <section
                      className="invocation-area"
                      aria-label="Invocation deck"
                    >
                      <span className="table-group-label">INVOCATION DECK</span>
                      <div className="table-piles">
                        <TablePile
                          kind="hero"
                          count={s.player.invocationDeck?.length || 0}
                          top={doctorStrangeTopInvocation(s)}
                          label="Faceup Invocation"
                          onOpen={() =>
                            inspect({
                              code: doctorStrangeTopInvocation(s)!.code,
                              piece: doctorStrangeTopInvocation(s),
                            })
                          }
                        />
                        <TablePile
                          kind="discard"
                          count={s.player.invocationDiscard?.length || 0}
                          top={s.player.invocationDiscard?.at(-1)}
                          label="Invocation discard"
                          onOpen={() =>
                            setPile({
                              title: "Invocation discard",
                              cards: s.player.invocationDiscard || [],
                            })
                          }
                        />
                      </div>
                      <small>
                        {card(doctorStrangeTopInvocation(s)!).name} ·{" "}
                        {plural(
                          card(doctorStrangeTopInvocation(s)!).cost || 0,
                          "resource",
                        )}
                      </small>
                    </section>
                  )}
                {s.heroId === HERCULES_ID &&
                  s.phase !== "mulligan" &&
                  (s.player.laborDeck || s.player.giftDeck) && (
                    <section
                      className="invocation-area labor-area"
                      aria-label="Labor and gift decks"
                    >
                      <span className="table-group-label">
                        LABOR · GIFT DECKS
                      </span>
                      <div className="table-piles">
                        <TablePile
                          kind="hero"
                          count={s.player.laborDeck?.length || 0}
                          label="Labor deck"
                        />
                        <TablePile
                          kind="hero"
                          count={s.player.giftDeck?.length || 0}
                          label="Gift deck"
                        />
                      </div>
                      <small>
                        {plural(
                          herculesGiftCount(s, s.activePlayerId),
                          "Gift card",
                        )}
                        {herculesLaborInPlay(s)
                          ? ` · ${card(herculesLaborInPlay(s)!).name} in play`
                          : ""}
                      </small>
                    </section>
                  )}
                {s.heroId === "daredevil" &&
                  s.phase !== "mulligan" &&
                  (s.player.senseDeck || []).length > 0 && (
                    <section
                      className="invocation-area sense-area"
                      aria-label="Sense deck"
                    >
                      <span className="table-group-label">
                        SENSE DECK · FACEUP
                      </span>
                      <div className="table-piles">
                        <TablePile
                          kind="hero"
                          count={s.player.senseDeck!.length}
                          top={s.player.senseDeck![0]}
                          label="Top of the Sense deck"
                          onOpen={() =>
                            setPile({
                              title: "Sense deck · top first",
                              cards: s.player.senseDeck || [],
                            })
                          }
                        />
                      </div>
                      <small>
                        {card(s.player.senseDeck![0]).name} ·{" "}
                        {plural(
                          cardCost(s, card(s.player.senseDeck![0])),
                          "resource",
                        )}
                      </small>
                      {daredevilStoredPlayable(s).map((top) => {
                        const reason = playable(s, top);
                        return (
                          <button
                            key={top.id}
                            className="ability-button"
                            aria-label={`Superhuman Senses: play ${card(top).name}`}
                            title={
                              reason ||
                              `Pay ${plural(cardCost(s, card(top)), "resource")}`
                            }
                            disabled={!canUseAction || !!reason}
                            onClick={() =>
                              sendAction({ type: "PLAY", id: top.id })
                            }
                          >
                            Superhuman Senses · {cardCost(s, card(top))}
                          </button>
                        );
                      })}
                    </section>
                  )}
                {fnePackStoredPlayable(s).length > 0 && (
                  <section
                    className="attached-event-area"
                    aria-label="Contingency Planning tucked upgrade"
                  >
                    <span className="table-group-label">
                      CONTINGENCY PLANNING · TUCKED
                    </span>
                    <div className="attached-card-list">
                      {fnePackStoredPlayable(s).map((upgrade) => {
                        const reason = playable(s, upgrade);
                        const cost = cardCost(s, card(upgrade), upgrade);
                        return (
                          <div className="attached-piece" key={upgrade.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(upgrade).name} tucked under Contingency Planning`}
                              onClick={() =>
                                inspect({
                                  code: upgrade.code,
                                  piece: upgrade,
                                  hand: true,
                                  playerId: s.activePlayerId,
                                })
                              }
                            >
                              <CardImage code={upgrade.code} />
                              <span>{card(upgrade).name}</span>
                            </button>
                            <button
                              className="ability-button"
                              aria-label={`Play from Contingency Planning: ${card(upgrade).name}`}
                              title={
                                reason || `Pay ${plural(cost, "resource")}`
                              }
                              disabled={!canUseAction || !!reason}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: upgrade.id })
                              }
                            >
                              Play Upgrade · {cost}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
                {s.heroId === "echo" &&
                  (s.player.echoTucked || []).length > 0 && (
                    <section
                      className="attached-event-area echo-tucked-area"
                      aria-label="Events tucked under Echo"
                    >
                      <span className="table-group-label">
                        TUCKED UNDER ECHO · {(s.player.echoTucked || []).length}
                        /{ECHO_TUCK_LIMIT}
                      </span>
                      <div className="attached-card-list">
                        {(s.player.echoTucked || []).map((event) => {
                          const ready = echoStoredPlayable(s).some(
                            (p) => p.id === event.id,
                          );
                          const reason = ready
                            ? playable(s, event)
                            : s.player.form !== "hero"
                              ? "Change to hero form first."
                              : "Photographic Reflexes must be in your hand.";
                          const cost = cardCost(s, card(event), event);
                          return (
                            <div className="attached-piece" key={event.id}>
                              <button
                                className="attached-card"
                                aria-label={`Inspect ${card(event).name} tucked under Echo`}
                                onClick={() =>
                                  inspect({
                                    code: event.code,
                                    piece: event,
                                    hand: true,
                                    playerId: s.activePlayerId,
                                  })
                                }
                              >
                                <CardImage code={event.code} />
                                <span>{card(event).name}</span>
                              </button>
                              <button
                                className="ability-button"
                                aria-label={`Photographic Reflexes: play ${card(event).name}`}
                                title={
                                  reason ||
                                  `Discard Photographic Reflexes and pay ${plural(cost, "resource")}`
                                }
                                disabled={!canUseAction || !!reason}
                                onClick={() =>
                                  sendAction({ type: "PLAY", id: event.id })
                                }
                              >
                                Replay · {cost}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}
                {(s.player.encounterTucked || []).length > 0 && (
                  <section
                    className="attached-event-area silk-tucked-area"
                    aria-label={`Encounter cards tucked under ${heroCard(s).name}`}
                  >
                    <span className="table-group-label">
                      TUCKED UNDER {heroCard(s).name.toUpperCase()} ·{" "}
                      {(s.player.encounterTucked || []).length}
                      {s.heroId === SILK_ID ? `/${SILK_TUCK_LIMIT}` : ""}
                    </span>
                    <div className="attached-card-list">
                      {(s.player.encounterTucked || []).map((p) => (
                        <div className="attached-piece" key={p.id}>
                          <button
                            className="attached-card"
                            aria-label={`Inspect ${card(p).name} tucked under ${heroCard(s).name}`}
                            onClick={() => inspect({ code: p.code, piece: p })}
                          >
                            <CardImage code={p.code} />
                            <span>{card(p).name}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
                {s.player.inPlay
                  .filter((p) => (p.silkTucked || []).length > 0)
                  .map((host) => (
                    <section
                      key={host.id}
                      className="attached-event-area silk-tucked-area"
                      aria-label={`${[RESOURCE_RESERVE, SPECTRUM_ALLY, IONIC_PHYSIOLOGY, AVENGERS_COMPOUND, COMPOUND_REPRINT].includes(host.code) ? "Cards" : "Encounter cards"} tucked under ${card(host).name}`}
                    >
                      <span className="table-group-label">
                        TUCKED UNDER {card(host).name.toUpperCase()} ·{" "}
                        {(host.silkTucked || []).length}
                        {host.code === "51018" ? " OF 4 MINIONS" : ""}
                        {host.code === IONIC_PHYSIOLOGY ? `/${TUCK_LIMIT}` : ""}
                      </span>
                      <div className="attached-card-list">
                        {(host.silkTucked || []).map((p) => (
                          <div className="attached-piece" key={p.id}>
                            <button
                              className="attached-card"
                              aria-label={`Inspect ${card(p).name} tucked under ${card(host).name}`}
                              onClick={() =>
                                inspect({ code: p.code, piece: p })
                              }
                            >
                              <CardImage code={p.code} />
                              <span>{card(p).name}</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                {s.encounter.dealt.filter((p) => p.dealtTo === s.activePlayerId)
                  .length > 0 && (
                  <div
                    className="dealt-encounters"
                    aria-label="Facedown encounters"
                  >
                    <CardBack kind="encounter" />
                    <span>
                      {plural(
                        s.encounter.dealt.filter(
                          (p) => p.dealtTo === s.activePlayerId,
                        ).length,
                        "facedown encounter",
                      )}
                    </span>
                  </div>
                )}
              </div>
            </section>
            {game.playerCount > 1 && (
              <section
                className="teammate-tableaux"
                aria-label="Other heroes at the table"
              >
                {game.players
                  .filter((seat) => seat.id !== s.activePlayerId)
                  .map((seat) => {
                    const view = seatView(game, seat);
                    const teammate = HEROES.find(
                      (hero) => hero.id === seat.heroId,
                    )!;
                    return (
                      <div
                        className={`teammate-tableau ${seat.eliminated ? "eliminated" : ""}`}
                        key={seat.id}
                      >
                        <button
                          className="teammate-identity"
                          onClick={() => {
                            setViewId(seat.id);
                            setHandFilter("all");
                          }}
                          aria-label={`Switch to ${teammate.name}’s play area`}
                        >
                          <CardImage code={heroCard(view).code} />
                          <span>
                            <strong>{teammate.name}</strong>
                            <small>
                              <Heart size={11} weight="fill" />
                              {view.player.hp}/{maxHP(view)} ·{" "}
                              {view.player.exhausted ? "Exhausted" : "Ready"}
                            </small>
                            <small>
                              {view.player.hand.length} in hand ·{" "}
                              {view.player.deck.length} in deck
                            </small>
                            {(view.player.encounterTucked || []).length > 0 && (
                              <small>
                                {plural(
                                  (view.player.encounterTucked || []).length,
                                  "tucked encounter card",
                                )}
                              </small>
                            )}
                          </span>
                          <ArrowRight size={14} />
                        </button>
                        <AttachedCards
                          game={s}
                          host={{
                            ...s.villain,
                            id: `hero:${seat.id}`,
                            code: heroCard(view).code,
                            counters: 0,
                            damage: 0,
                            exhausted: view.player.exhausted,
                          }}
                          inspect={inspect}
                          send={canUseAction ? sendAction : undefined}
                        />
                        <div className="teammate-cards">
                          {view.player.inPlay
                            .filter((p) => !p.attachedTo)
                            .map((p) => (
                              <div className="teammate-card-stack" key={p.id}>
                                <button
                                  key={p.id}
                                  className={p.exhausted ? "spent" : ""}
                                  onClick={() =>
                                    inspect({
                                      code: p.code,
                                      piece: p,
                                      playerId: seat.id,
                                    })
                                  }
                                  aria-label={
                                    spectrumEnergyFormInfo(game, p)?.faceup ===
                                    false
                                      ? `${teammate.name}’s ${card(p).name} · facedown energy form`
                                      : `Inspect ${teammate.name}’s ${card(p).name}`
                                  }
                                >
                                  <PlayerCardImage game={game} piece={p} />
                                </button>
                                <AttachedCards
                                  game={game}
                                  host={p}
                                  inspect={inspect}
                                  send={canUseAction ? sendAction : undefined}
                                />
                              </div>
                            ))}
                          {!view.player.inPlay.length && (
                            <small>No cards in play yet</small>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </section>
            )}
          </div>
          <div className="table-bottom" id="table-hand" tabIndex={-1}>
            <div className="action-bar">
              <div className="basic-actions">
                {s.player.form === "hero" ? (
                  <>
                    <button
                      className="attack-action"
                      title={
                        attackReason ||
                        "Attack an enemy. Exhaust your identity."
                      }
                      disabled={!acting || !!attackReason}
                      onClick={() => send({ type: "BASIC", action: "attack" })}
                    >
                      <span className="action-emblem">
                        <Fist size={25} weight="fill" />
                      </span>
                      <span className="action-copy">
                        Attack{" "}
                        <small>
                          {s.player.stunned ? "Clear Stunned" : "Deal damage"}
                        </small>
                      </span>
                      <b className="action-value">{stats.attack}</b>
                    </button>
                    <button
                      className="thwart-action"
                      title={
                        thwartReason ||
                        "Remove threat from a scheme. Exhaust your identity."
                      }
                      disabled={!acting || !!thwartReason}
                      onClick={() => send({ type: "BASIC", action: "thwart" })}
                    >
                      <span className="action-emblem">
                        <Target size={25} weight="bold" />
                      </span>
                      <span className="action-copy">
                        Thwart{" "}
                        <small>
                          {s.player.confused
                            ? "Clear Confused"
                            : "Remove threat"}
                        </small>
                      </span>
                      <b className="action-value">{stats.thwart}</b>
                    </button>
                    <DefensePlaque
                      value={stats.defense}
                      exhausted={s.player.exhausted}
                    />
                  </>
                ) : (
                  <button
                    className="recover-action"
                    title={
                      recoverReason ||
                      "Heal your identity. Exhaust your identity."
                    }
                    disabled={!acting || !!recoverReason}
                    onClick={() => send({ type: "BASIC", action: "recover" })}
                  >
                    <span className="action-emblem">
                      <Heart size={20} weight="fill" />
                    </span>
                    <span className="action-copy">
                      Recover
                      <small>
                        {s.player.exhausted
                          ? "Exhausted"
                          : recoverReason && s.player.hp >= maxHP(s)
                            ? "Full health"
                            : recoverReason
                              ? "Unavailable"
                              : "Heal damage"}
                      </small>
                    </span>
                    <b className="action-value">{stats.recover}</b>
                  </button>
                )}
              </div>
              <div className="turn-action">
                <span>
                  {s.phase === "villain"
                    ? "The villain is acting"
                    : s.player.exhausted
                      ? "Your identity is exhausted"
                      : "Choose your next move"}
                </span>
                <button
                  className="secondary-button undo-button"
                  disabled={!canUndo || s.phase !== "player"}
                  title="Take back your last action (Ctrl+Z or ⌘Z). Not available once a hidden card was revealed."
                  onClick={onUndo}
                >
                  <ArrowCounterClockwise size={15} /> Undo
                </button>
                {onRedo && (
                  <button
                    className="secondary-button undo-button redo-button"
                    title="Redo your last action (Ctrl+Y or Ctrl/⌘+Shift+Z)"
                    onClick={onRedo}
                  >
                    <ArrowClockwise size={15} /> Redo
                  </button>
                )}
                <button
                  className="primary-button"
                  disabled={!acting}
                  onClick={onEnd}
                >
                  {s.playerCount > 1 ? "End hero turn" : "End hero phase"}{" "}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
            <section className="hand-section">
              <div className="zone-label">
                <span>
                  <Cards size={17} weight="fill" /> YOUR HAND
                </span>
                <button
                  className="icon-button"
                  aria-label="Open rules"
                  title="How to play"
                  onClick={onHelp}
                >
                  <Info size={16} />
                </button>
              </div>
              <div
                className="hand-symbols"
                role="group"
                aria-label="Resource symbols on all cards in hand"
                title="Symbols on all cards in hand. A card cannot pay for itself. Some resources depend on the card you play."
              >
                {(Object.keys(symbolCounts) as Resource[]).map((type) => {
                  const Icon = resIcon[type];
                  return (
                    <span
                      key={type}
                      role="img"
                      aria-label={`${symbolCounts[type]} ${type}`}
                    >
                      <span className={`resource ${type}`}>
                        <Icon size={12} weight="fill" />
                      </span>
                      {symbolCounts[type]}
                    </span>
                  );
                })}
              </div>
              <div className="hand-tools">
                <div
                  className="hand-filter"
                  role="group"
                  aria-label="Filter hand"
                >
                  <button
                    className={handFilter === "all" ? "selected" : ""}
                    aria-pressed={handFilter === "all"}
                    onClick={() => setHandFilter("all")}
                  >
                    All cards <b>{s.player.hand.length}</b>
                  </button>
                  <button
                    className={handFilter === "playable" ? "selected" : ""}
                    aria-pressed={handFilter === "playable"}
                    onClick={() => setHandFilter("playable")}
                  >
                    Ready to play <b>{playableHand.length}</b>
                  </button>
                </div>
              </div>
              <div className="hand-layout">
                <div className="hand-cards">
                  {visibleHand.map(
                    ({ piece: p, reason: disabled, cost, symbols }, i) => {
                      return (
                        <div
                          className={`hand-slot ${!disabled ? "playable" : ""}`}
                          style={
                            {
                              "--tilt": `${(i - (visibleHand.length - 1) / 2) * 1.2}deg`,
                            } as CSSProperties
                          }
                          key={p.id}
                        >
                          <button
                            className={`hand-card ${!disabled ? "playable" : ""}`}
                            aria-keyshortcuts="ArrowLeft ArrowRight Home End"
                            onKeyDown={(event) => {
                              if (
                                event.altKey ||
                                event.ctrlKey ||
                                event.metaKey ||
                                event.shiftKey
                              )
                                return;
                              const next = {
                                ArrowRight: i + 1,
                                ArrowLeft: i - 1,
                                Home: 0,
                                End: visibleHand.length - 1,
                              }[event.key];
                              if (next === undefined) return;
                              event.preventDefault();
                              event.currentTarget
                                .closest(".hand-cards")
                                ?.querySelectorAll<HTMLButtonElement>(
                                  ".hand-card",
                                )
                                [next]?.focus();
                            }}
                            onClick={() =>
                              inspect({
                                code: p.code,
                                piece: p,
                                hand: true,
                                playerId: s.activePlayerId,
                                visibleIds: visibleHand.map(
                                  ({ piece }) => piece.id,
                                ),
                              })
                            }
                            aria-label={`Inspect ${card(p).name}`}
                            title={disabled || `Read ${card(p).name}`}
                          >
                            <CardImage code={p.code} />
                            <span className="hand-card-name">
                              {card(p).name}
                            </span>
                            <span className="hand-card-footer">
                              <ResourceIcons items={symbols} />
                              {!disabled ? (
                                <span className="hand-card-cost">
                                  COST {cost}
                                </span>
                              ) : (
                                <span
                                  className="hand-reason"
                                  aria-label={disabled || undefined}
                                >
                                  {shortReason(disabled || "")}
                                </span>
                              )}
                            </span>
                          </button>
                          {!disabled && (
                            <button
                              className="hand-play"
                              aria-label={`Play now: ${card(p).name}`}
                              title={`Play ${card(p).name} · cost ${cost}`}
                              onClick={() =>
                                sendAction({ type: "PLAY", id: p.id })
                              }
                            >
                              PLAY <CaretRight size={11} weight="fill" />
                            </button>
                          )}
                        </div>
                      );
                    },
                  )}
                  {!visibleHand.length && (
                    <div className="empty-hand">
                      <Cards size={30} />
                      <strong>
                        {handFilter === "playable"
                          ? "No cards ready to play"
                          : "Your hand is empty"}
                      </strong>
                      <span>
                        {handFilter === "playable"
                          ? "You can still use basic powers, change form, or activate cards in play."
                          : "End your hero phase to draw a new hand."}
                      </span>
                      {handFilter === "playable" && (
                        <button
                          className="text-button"
                          onClick={() => setHandFilter("all")}
                        >
                          Show all cards <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
        <aside className="mission-rail">
          {coach}
          {onlineView && game.activePlayerId !== onlineSeat ? (
            <OnlineWaiting room={onlineView} />
          ) : (
            <ActionDirector
              game={game}
              saveLabel={saveLabel}
              send={send}
              inspect={inspect}
              pacing={pacing}
              onPacing={onPacing}
              onEnd={onEnd}
            />
          )}
          {logOpen && (
            <section className="battle-log">
              <div className="log-heading">
                <span>
                  <ListBullets size={17} /> MISSION COMMS
                </span>
                <JournalButton entries={s.log} />
              </div>
              <div
                className="log-entries"
                ref={logRef}
                tabIndex={0}
                role="region"
                aria-label="Mission history"
              >
                {s.log.map((l) => (
                  <div className={`log-entry ${l.kind}`} key={l.id}>
                    {l.kind === "phase" ? (
                      <span className="log-phase">{l.text}</span>
                    ) : (
                      <>
                        <span className="log-round">
                          {String(l.round).padStart(2, "0")}
                        </span>
                        <p>{l.text}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {game.review && (
                <div className="log-footer">
                  <ShieldCheck size={14} /> {saveLabel}
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
      <nav className="table-jumps" aria-label="Table shortcuts">
        <button onClick={() => jumpToRegion("table-villain")}>
          <span>
            <Skull weight="fill" />
            {!s.towerDefense &&
              !s.sinisterSix &&
              !s.horsemen &&
              !s.wreckingCrew &&
              !s.kang?.areas && <b>{helaWounded(s) ? "∞" : s.villain.hp} HP</b>}
          </span>
          Villain
        </button>
        <button onClick={() => jumpToRegion("table-hero")}>
          <span>
            <Shield weight="fill" /> <b>{s.player.hp} HP</b>
          </span>
          Hero
        </button>
        <button onClick={() => jumpToRegion("table-hand")}>
          <span>
            <Cards weight="fill" />
            {canUseAction && <b>{playableHand.length} ready</b>}
          </span>
          Hand ({s.player.hand.length})
        </button>
        <button onClick={() => jumpToRegion("table-director")}>
          <span>
            <Lightning weight="fill" />
            <b>R{String(s.round).padStart(2, "0")}</b>
          </span>
          {game.review ? "Review" : "Actions"}
        </button>
      </nav>
      {tableStyleOpen && (
        <TableStylePicker
          selected={playmatId}
          heroId={s.heroId}
          onSelect={selectPlaymat}
          onClose={() => setTableStyleOpen(false)}
        />
      )}
      {resourceHelp && (
        <Modal
          title="Use Peter Parker’s Scientist"
          eyebrow="RESOURCE ABILITY · ONCE PER ROUND"
          onClose={() => setResourceHelp(false)}
        >
          <p className="modal-intro">
            Choose a card to play, then select Scientist in the payment window
            to generate 1 mental resource. Scientist does not exhaust Peter. The
            ability is used only when you confirm payment.
          </p>
          <div className="decision-options">
            {scientistPlays.map(({ piece: p, cost }) => (
              <button
                className="decision-option"
                key={p.id}
                onClick={() => {
                  setResourceHelp(false);
                  sendAction({ type: "PLAY", id: p.id });
                }}
              >
                <img data-card-preview={p.code} src={imageFor(p.code)} alt="" />
                <span>
                  <strong>Play {card(p).name}</strong>
                  <small>
                    Pay {plural(cost, "resource")} · Scientist can provide 1
                    mental
                  </small>
                </span>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
          {!scientistPlays.length && (
            <p className="modal-intro">
              No card in your hand can use this resource right now. Scientist is
              also available when another ability asks you to pay a resource
              cost.
            </p>
          )}
        </Modal>
      )}
      {pile && (
        <Modal title={pile.title} wide onClose={() => setPile(null)}>
          {pile.cards.length ? (
            <div className="pile-grid">
              {[...pile.cards].reverse().map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setPile(null);
                    inspect({ code: p.code });
                  }}
                >
                  <CardImage code={p.code} />
                  <span>{card(p).name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="modal-intro">
              There are no cards in this discard pile yet.
            </p>
          )}
        </Modal>
      )}
    </main>
  );
}
function Help({
  onClose,
  accounts = true,
}: {
  onClose: () => void;
  accounts?: boolean;
}) {
  return (
    <Modal title="YOUR FIRST MISSION" wide onClose={onClose}>
      <p className="modal-intro">
        Defeat both villain stages before your hit points reach zero or the
        final main scheme completes. The table handles the bookkeeping.
      </p>
      <div className="help-grid">
        {[
          {
            icon: ArrowsClockwise,
            title: "Two sides of a hero",
            text: "You begin as your alter-ego. Change form once each turn. Hero form lets you attack and thwart; alter-ego form lets you recover.",
          },
          {
            icon: Lightning,
            title: "Your hand is your fuel",
            text: "Click a card, choose Play, then select other cards to spend as resources. Double-resource cards pay for two. Unspent cards stay in your hand.",
          },
          {
            icon: Target,
            title: "Control the battlefield",
            text: "Attack enemies, or thwart to remove threat. Guard minions protect the villain. Crisis side schemes stop you thwarting the main scheme.",
          },
          {
            icon: Shield,
            title: "Ready for the villain",
            text: "After every hero has taken a turn, choose each hero’s discards, refill all hands, and ready all cards. The villain then activates against each hero and reveals each hero’s encounters.",
          },
          {
            icon: Users,
            title: "One to three heroes",
            text: "Control the team yourself, assign local AI teammates, or invite friends to Online co-op. Select a portrait to inspect that hero’s hand and play area.",
          },
          {
            icon: BookOpen,
            title: "Read. React. Repeat.",
            text: "The action panel summarizes each action. Click Proceed or press Enter to continue. Use Brisk or Expert for fewer pauses. Pause AI to take over a teammate’s decisions.",
          },
        ].map(({ icon: Icon, title, text }, i) => (
          <div className="help-step" key={title}>
            <span>
              <Icon size={24} />
              <small>0{i + 1}</small>
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="help-bottom">
        <a
          className="text-link"
          href="https://images-cdn.fantasyflightgames.com/filer_public/ab/be/abbef836-d5ef-4241-b2bd-1062df73f367/mvc01_learn_to_play_eng-compressed.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Official Learn to Play <ArrowUpRight size={16} />
        </a>
        <button className="primary-button" onClick={onClose}>
          Let’s play <ArrowRight size={18} />
        </button>
      </div>
      <p className="help-scope">
        Local missions support one to three heroes.
        {accounts
          ? " Create a player account to build and save decks, resume missions, and keep your results."
          : ""}{" "}
        For online co-op, choose two or three heroes in Play. Open Online co-op
        to create a room and share the invite link or code with your group.
      </p>
    </Modal>
  );
}
