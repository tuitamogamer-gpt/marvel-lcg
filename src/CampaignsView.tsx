import { Fragment, useMemo, useRef, useState } from "react";
import { CityScene } from "./CityScene";
import { HEROES, MODULES, VILLAINS, card, scenarioModules } from "./game/cards";
import {
  AOA_CAMPAIGN_VILLAINS,
  AOS_CAMPAIGN_VILLAINS,
  FNE_CAMPAIGN_VILLAINS,
  CAMPAIGNS_KEY,
  CAMPAIGN_LIMIT,
  CAMPAIGN_BACKUP_BYTES,
  GMW_CAMPAIGN_VILLAINS,
  MTS_CAMPAIGN_VILLAINS,
  MUT_GEN_CAMPAIGN_VILLAINS,
  NEXT_EVOL_CAMPAIGN_VILLAINS,
  RORS_CAMPAIGN_VILLAINS,
  SM_CAMPAIGN_VILLAINS,
  SM_PROHIBITED_SETS,
  campaignStage,
  campaignStageFor,
  fitCampaignStage,
  aoaHealing,
  aoaRewardOptions,
  aosBoardCounters,
  aosHealOptions,
  aosHealing,
  aosJoinsAt,
  aosRecover,
  aosRemainingCombinations,
  defaultCampaignStage,
  fneAvailableScenarios,
  fneHealing,
  fneRecover,
  fneVillainOptions,
  gmwHealing,
  gmwMarketOptions,
  mgcHealing,
  mgcNeedsRoles,
  mgcRemainingUpgrades,
  mgcRoleCardOptions,
  mgcUpgradesEarned,
  mojoCampaignStages,
  mojoHealing,
  mojoSources,
  mtsHealing,
  necForcedScheme,
  necHealing,
  necSchemeOptions,
  parseCampaignBackup,
  campaignDeckCardOptions,
  campaignDeckNeedsCard,
  rorsHealing,
  smAspectOptions,
  smHealing,
  smPlanningOptions,
} from "./campaigns";
import { RORS_BASIC_UPGRADES, RORS_TECH_UPGRADES } from "./game/rors-campaign";
import { gmwUnitCost } from "./game/gmw-campaign";
import { SM_NODES, SM_RESET_CARDS } from "./game/sm-campaign";
import {
  NEC_ENCOUNTER_CARD,
  NEC_ENVIRONMENT,
  NEC_SCHEMES,
} from "./game/next-evol-campaign";
import {
  MGC_ROLES,
  MGC_ROLE_ASPECTS,
  MGC_ROLE_NAMES,
  MGC_SCHEMES,
  MGC_SCHEME_BACK,
  type MgcRole,
} from "./game/mutgen-campaign";
import type {
  AoaLaunchChoices,
  AoaOfficialCampaign,
  AosLaunchChoices,
  AosOfficialCampaign,
  Campaign,
  CampaignStage,
  FneLaunchChoices,
  FneOfficialCampaign,
  GmwOfficialCampaign,
  MgcLaunchChoices,
  MgcOfficialCampaign,
  MojoLaunchChoices,
  MtsOfficialCampaign,
  NecOfficialCampaign,
  OfficialCampaign,
  RorsOfficialCampaign,
  SmOfficialCampaign,
} from "./campaigns";
import type { MtsCampaignRecord } from "./game/mts-campaign";
import {
  AOA_MISSIONS,
  AOA_OVERSEERS,
  PROFESSOR,
  SEATTLE,
} from "./game/aoa-campaign";
import {
  FNE_CAMPAIGN_SCENARIOS,
  FNE_ENVIRONMENTS,
  FNE_KINGPIN,
} from "./game/fne-campaign";
import { UNDERLINGS } from "./game/fear-no-evil";
import { AOS_BOARD_MEMBERS } from "./game/aos-campaign";
import { MOJO_GENRE_SETS } from "./game/mojo-genres";
import { COMBINATIONS, MEANS, MOTIVES } from "./game/baron-zemo";
import { readStorage } from "./browser-storage";
import "./campaigns.css";

const difficultyLabel = (difficulty: string) =>
  difficulty === "expert" ? "Expert" : "Standard";
const cardName = (code: string) => card(code)?.name || code;
const heroName = (heroId: string) =>
  HEROES.find((h) => h.id === heroId)?.name || heroId;
const list = (codes: string[]) =>
  codes.length ? codes.map(cardName).join(", ") : "—";
const TECH_HINTS: Record<string, string> = {
  "04155": "ready your hero and heal 5 damage",
  "04156": "draw 5 cards",
  "04157": "put an ally into play with a tough status card",
  "04158": "deal 5 damage to the villain and each engaged enemy",
};
const CONDITION_HINTS: Record<string, string> = {
  "04159a": "+2 hit points, +1 THW",
  "04160a": "+1 hit point, +1 ATK",
  "04161a": "+3 hit points, +1 DEF",
  "04162a": "+4 hit points, +1 REC",
};
type RewardChoices = Record<number, string | boolean | null>;
type CampaignRules = "custom" | OfficialCampaign["id"];
const OFFICIAL_NAMES = {
  rors: "The Rise of Red Skull",
  gmw: "The Galaxy's Most Wanted",
  mts: "The Mad Titan's Shadow",
  sm: "Sinister Motives",
  next_evol: "NeXt Evolution",
  mut_gen: "Mutant Genesis",
  aoa: "Age of Apocalypse",
  fne: "Fear No Evil",
  aos: "Agents of S.H.I.E.L.D.",
  mojo: "MojoMania",
} as const;
const scenarioName = (id: string) =>
  VILLAINS.find((v) => v.id === id)?.name || id;
const underlingName = (id: string) =>
  UNDERLINGS[id as keyof typeof UNDERLINGS]?.name || id;
/** A Fear No Evil scenario's campaign environment, by its side. */
const fneEnvironment = (id: string, side: "a" | "b" = "a") =>
  cardName(`${FNE_ENVIRONMENTS[id]}${side}`);
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
/** A Mutant Genesis campaign role and its aspects. */
const roleLabel = (role: MgcRole) =>
  `${MGC_ROLE_NAMES[role]} (${MGC_ROLE_ASPECTS[role].map(capital).join(" + ")})`;
/** The Mad Titan's Shadow campaign log's checkboxes, by scenario. */
const MTS_LOG: { scenario: string; boxes: [MtsCampaignRecord, string][] }[] = [
  {
    scenario: "Ebony Maw",
    boxes: [
      ["cosmo", "Cosmo was added to the campaign pool"],
      ["securityBreach", "Security Breach was added to the campaign pool"],
    ],
  },
  {
    scenario: "Tower Defense",
    boxes: [
      ["shawarma", "Shawarma was added to the campaign pool"],
      ["blackSwan", "Black Swan was added to the campaign pool"],
      ["towerDamaged", "Avengers Tower has the Damaged trait"],
    ],
  },
  {
    scenario: "Thanos",
    boxes: [
      ["systemShock", "System Shock was added to the campaign pool"],
      ["stones", "The Infinity Stones 1B was completed"],
    ],
  },
  {
    scenario: "Hela",
    boxes: [
      ["nornStone", "Norn Stone was added to the campaign pool"],
      ["odin", "Odin was added to the campaign pool"],
    ],
  },
];
const SCENARIO_NAMES = [
  "Brotherhood of Badoon",
  "Infiltrate the Museum",
  "Escape the Museum",
  "Nebula",
];

/** The Rise of Red Skull's campaign log (the rulebook's back cover). */
function RorsCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as RorsOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by adding an obligation"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
              <dl>
                <dt>Tech upgrade</dt>
                <dd>{p.tech ? cardName(p.tech) : "—"}</dd>
                <dt>Condition upgrade</dt>
                <dd>{p.condition ? cardName(p.condition) : "—"}</dd>
                <dt>Rescued allies</dt>
                <dd>{list(p.rescued)}</dd>
                {o.expert && (
                  <>
                    <dt>Obligations (Expert Campaign Set #{i + 1})</dt>
                    <dd>{list(p.obligations)}</dd>
                  </>
                )}
              </dl>
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts">
        <dt>Experimental Weapons added to the encounter deck</dt>
        <dd>{list(log.experimental)}</dd>
        <dt>Delay counters on the main scheme</dt>
        <dd>{log.delay ?? "—"}</dd>
        <dt>Players engaged with minions</dt>
        <dd>
          {log.engaged.length
            ? log.engaged.map((i) => heroName(c.heroes[i].heroId)).join(", ")
            : "—"}
        </dd>
        <dt>Allies removed from the campaign</dt>
        <dd>{list(log.removedAllies.map((a) => a.code))}</dd>
        {!!log.removed.length && (
          <>
            <dt>Removed from the campaign log</dt>
            <dd>{list(log.removed)}</dd>
          </>
        )}
      </dl>
    </details>
  );
}

/** A victory's choices: the Tech upgrades after Crossbones, the Basic
 * Condition upgrades after Absorbing Man, and the Improved sides after Zola. */
function RorsRewards({
  c,
  onRewards,
}: {
  c: Campaign;
  onRewards: (id: string, choices: RewardChoices) => void;
}) {
  const o = c.official as RorsOfficialCampaign;
  const pending = o.pending!;
  const [choices, setChoices] = useState<RewardChoices>({});
  const [error, setError] = useState("");
  const taken = (code: string, seat: number) =>
    Object.entries(choices).some(
      ([other, value]) => Number(other) !== seat && value === code,
    ) ||
    o.log.players.some(
      (p, i) => i !== seat && p.condition?.slice(0, 5) === code.slice(0, 5),
    );
  const heading =
    pending.kind === "tech"
      ? "Victory over Crossbones"
      : pending.kind === "basic"
        ? "Victory over Absorbing Man"
        : "Victory over Zola";
  const help =
    pending.kind === "tech"
      ? "Each player chooses one Tech upgrade from the Hydra Campaign set. It begins each game in play; using it removes it from the campaign log."
      : pending.kind === "basic"
        ? "Each player may choose one Basic Condition upgrade. It begins each game in play for the rest of the campaign."
        : "Hydra Prison is no longer in play: each player in hero form may replace their Basic Condition upgrade with its Improved side.";
  return (
    <form
      className="campaign-rewards"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        try {
          onRewards(c.id, choices);
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to record the rewards.",
          );
        }
      }}
    >
      <h4>{heading}</h4>
      <p>{help}</p>
      {pending.seats.map((seat) => {
        const hero = heroName(c.heroes[seat].heroId);
        if (pending.kind === "improved") {
          const condition = o.log.players[seat].condition!;
          return (
            <label key={seat} className="campaign-import-choice">
              <input
                type="checkbox"
                checked={choices[seat] === true}
                onChange={(e) =>
                  setChoices((all) => ({ ...all, [seat]: e.target.checked }))
                }
              />
              {hero}: improve {cardName(condition)}
            </label>
          );
        }
        const codes =
          pending.kind === "tech" ? RORS_TECH_UPGRADES : RORS_BASIC_UPGRADES;
        const hints = pending.kind === "tech" ? TECH_HINTS : CONDITION_HINTS;
        return (
          <label key={seat} className="campaign-field">
            {hero}
            <select
              aria-label={`${hero} ${pending.kind === "tech" ? "Tech" : "Condition"} upgrade`}
              required={pending.kind === "tech"}
              value={String(choices[seat] ?? "")}
              onChange={(e) =>
                setChoices((all) => ({
                  ...all,
                  [seat]: e.target.value || null,
                }))
              }
            >
              <option value="">
                {pending.kind === "tech"
                  ? "Choose a Tech upgrade"
                  : "No Condition upgrade"}
              </option>
              {codes.map((code) => (
                <option key={code} value={code} disabled={taken(code, seat)}>
                  {cardName(code)} · {hints[code]}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      <button className="primary-button">Record in the campaign log</button>
      {error && (
        <p className="campaign-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/** The Galaxy's Most Wanted's campaign log (rulebook pp. 22–23). */
function GmwCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as GmwOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins at full hit points"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
              <dl>
                <dt>Unspent units</dt>
                <dd>{p.units}</dd>
                <dt>Market cards in deck</dt>
                <dd>{list(p.market)}</dd>
              </dl>
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts">
        <dt>Cards in The Collection</dt>
        <dd>{list(log.collection.map((x) => x.code))}</dd>
        <dt>Galactic Artifacts side schemes in the victory display</dt>
        <dd>{list(log.artifacts)}</dd>
        <dt>Power Stone control</dt>
        <dd>
          {log.powerStone !== undefined
            ? heroName(c.heroes[log.powerStone].heroId)
            : "—"}
        </dd>
        <dt>Headhunter defeated?</dt>
        <dd>
          {log.headhunter.length
            ? [...log.headhunter]
                .sort()
                .map((i) => SCENARIO_NAMES[i])
                .join(", ")
            : "—"}
        </dd>
        <dt>Evasion counters</dt>
        <dd>{log.evasion ?? "—"}</dd>
      </dl>
    </details>
  );
}

/** The Mad Titan's Shadow's campaign log (the rulebook's back cover). */
function MtsCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as MtsOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins with an acceleration token"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {MTS_LOG.map((section) => (
        <dl
          key={section.scenario}
          className="campaign-log-facts campaign-log-boxes"
        >
          <dt>{section.scenario}</dt>
          {section.boxes.map(([record, label]) => (
            <dd key={record}>
              {log.records.includes(record) ? "☑" : "☐"} {label}
            </dd>
          ))}
        </dl>
      ))}
    </details>
  );
}

/** The reputation track's boxes (rulebook p. 22), by node. */
const SM_TRACK: [number, string][] = [
  [SM_NODES.tech, "S.H.I.E.L.D. Tech · Osborn Tech shuffled in"],
  [SM_NODES.mulligan, "An additional mulligan · 1 threat per player"],
  [SM_NODES.aspect, "Aspect Advantage · a minion engages each player"],
  [SM_NODES.enhanced, "S.H.I.E.L.D. Tech flips to Enhanced · Osborn Tech"],
  [SM_NODES.planning, "Planning Ahead · a scenario side scheme is revealed"],
  [SM_NODES.helicarrier, "A Helicarrier for each player · Osborn Tech"],
  [SM_NODES.symbiote, "A Symbiote Suit for each player · a facedown card each"],
];
/** Sinister Motives's reputation track and campaign log (pp. 22–23). */
function SmCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as SmOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Reputation track and campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins with facedown encounter cards"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
              <dl>
                <dt>S.H.I.E.L.D. Tech</dt>
                <dd>{p.tech ? cardName(p.tech) : "—"}</dd>
                <dt>Aspect Advantage</dt>
                <dd>{p.aspect ? cardName(p.aspect) : "—"}</dd>
                <dt>Planning Ahead</dt>
                <dd>{p.planning ? cardName(p.planning) : "—"}</dd>
              </dl>
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts">
        <dt>Reputation</dt>
        <dd>
          {log.reputation} {log.reputation === 1 ? "node" : "nodes"} marked
        </dd>
        <dt>Community Service</dt>
        <dd>{list(log.communityService)}</dd>
        <dt>Waking Nightmare</dt>
        <dd>{log.wakingNightmare ?? "—"}</dd>
        <dt>Last Ones Standing</dt>
        <dd>
          {log.lastOnesStanding?.length ? log.lastOnesStanding.join(", ") : "—"}
        </dd>
        <dt>Osborn Tech</dt>
        <dd>{list(log.osbornTech)}</dd>
        {log.finalScore !== undefined && (
          <>
            <dt>Final Reputation Score</dt>
            <dd>{log.finalScore}</dd>
          </>
        )}
      </dl>
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Reputation track</dt>
        {SM_TRACK.map(([node, label]) => (
          <dd key={node}>
            {log.reputation >= node ? "☑" : "☐"} {node}: {label}
          </dd>
        ))}
      </dl>
    </details>
  );
}

/** NeXt Evolution's campaign log (the back cover of the rulebook). */
function NecCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as NecOfficialCampaign;
  const log = o.log;
  const marauders = [0, 1, 2].map((i) => log.marauders[i] || "—");
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by healing to full"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts">
        <dt>Marauders Defeated</dt>
        <dd>{marauders.join(" · ")}</dd>
        <dt>Morlocks Saved</dt>
        <dd>{log.morlocks ?? "—"}</dd>
        <dt>Hope Summers's damage</dt>
        <dd>
          Juggernaut {log.hopeJuggernaut ?? "—"} · Mister Sinister{" "}
          {log.hopeSinister ?? "—"}
        </dd>
      </dl>
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Player side schemes</dt>
        {NEC_SCHEMES.map((code) => {
          const row = log.schemes[code];
          return (
            <dd key={code}>
              {row?.earned ? "☑" : "☐"} {cardName(code)} ·{" "}
              {cardName(NEC_ENCOUNTER_CARD[code])} ·{" "}
              {cardName(NEC_ENVIRONMENT[code])}
              {row
                ? ` · chosen for scenario ${row.stage + 1}${row.earned ? ", earned" : ""}`
                : ""}
            </dd>
          );
        })}
      </dl>
    </details>
  );
}

/** Mutant Genesis's campaign log. */
const AOA_REWARDS = [
  ["upgrade", "Evacuate Survivors reward: an upgrade from any aspect"],
  ["support", "Sabotage the Sea Wall reward: a support from any aspect"],
  ["ally", "Find Lost Mutants reward: a campaign ally"],
] as const;
function AoaCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as AoaOfficialCampaign;
  const log = o.log;
  const result = (code: string) =>
    log.missions[code] === "defeated"
      ? "struck · defeated"
      : log.missions[code] === "failed"
        ? "struck · not defeated"
        : "available";
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          const cards = [p.upgrade, p.support, p.ally].filter(
            (code): code is string => !!code,
          );
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by healing to full"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
              <span className="campaign-log-hp">Rewards: {list(cards)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Mission side schemes</dt>
        {AOA_MISSIONS.map((code) => (
          <dd key={code}>
            {log.missions[code] ? "☑" : "☐"} {cardName(code)} · {result(code)}
          </dd>
        ))}
        <dd>☐ {cardName(PROFESSOR)} · En Sabah Nur</dd>
      </dl>
      <dl className="campaign-log-facts">
        <dt>Available Overseers</dt>
        <dd>
          {list(AOA_OVERSEERS.filter((code) => !log.overseers.includes(code)))}
        </dd>
        <dt>Struck Overseers</dt>
        <dd>{list(log.overseers)}</dd>
      </dl>
    </details>
  );
}
/** Age of Apocalypse: the mission rewards' cards and Desperate Measures. */
function AoaSetup({
  c,
  choices,
  onChange,
}: {
  c: Campaign;
  choices: AoaLaunchChoices;
  onChange: (next: AoaLaunchChoices) => void;
}) {
  const o = c.official as AoaOfficialCampaign;
  const seattle = o.log.missions[SEATTLE] === "defeated";
  const rows = c.heroes.map((seat, i) => ({
    seat,
    i,
    open: AOA_REWARDS.filter(
      ([kind]) =>
        !o.log.players[i][kind] && aoaRewardOptions(c, i, kind).length,
    ),
  }));
  if (!seattle && rows.every((r) => !r.open.length)) return null;
  const setReward = (
    i: number,
    kind: "upgrade" | "support" | "ally",
    code: string,
  ) => {
    const rewards = c.heroes.map((_, j) => ({ ...choices.rewards?.[j] }));
    if (code) rewards[i][kind] = code;
    else delete rewards[i][kind];
    onChange({ ...choices, rewards });
  };
  return (
    <fieldset className="campaign-heal aoa-setup">
      <legend>Campaign setup</legend>
      {rows.map(({ seat, i, open }) => (
        <div key={i} className="mgc-seat">
          <strong>{heroName(seat.heroId)}</strong>
          {open.map(([kind, label]) => (
            <label key={kind} className="campaign-field">
              {label}
              <select
                aria-label={`${heroName(seat.heroId)}: ${label}`}
                value={choices.rewards?.[i]?.[kind] || ""}
                onChange={(e) => setReward(i, kind, e.target.value)}
              >
                <option value="">Not chosen yet</option>
                {aoaRewardOptions(c, i, kind)
                  .filter(
                    (x) =>
                      kind !== "ally" ||
                      !choices.rewards?.some(
                        (r, j) => j !== i && r?.ally === x.code,
                      ),
                  )
                  .map((x) => (
                    <option key={x.code} value={x.code}>
                      {x.name}
                      {"aspect" in x && x.aspect
                        ? ` · ${capital(x.aspect)}`
                        : ""}
                    </option>
                  ))}
              </select>
              <small>
                Included for the rest of the campaign, outside the deck size.
              </small>
            </label>
          ))}
          {seattle && (
            <label className="campaign-import-choice">
              <input
                type="checkbox"
                checked={choices.desperate?.[i] !== false}
                onChange={(e) => {
                  const desperate = c.heroes.map(
                    (_, j) => choices.desperate?.[j] !== false,
                  );
                  desperate[i] = e.target.checked;
                  onChange({ ...choices, desperate });
                }}
              />
              Shuffle a copy of {cardName("45176")} into the deck
            </label>
          )}
        </div>
      ))}
    </fieldset>
  );
}
function MgcCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as MgcOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      <ul className="campaign-log-players">
        {c.heroes.map((seat, i) => {
          const p = log.players[i];
          return (
            <li key={i}>
              <strong>{heroName(seat.heroId)}</strong>
              <span className="campaign-log-hp">
                {p.role
                  ? roleLabel(p.role)
                  : "Role chosen when setting up Sabretooth"}
              </span>
              {o.expert && (
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by healing to full"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              )}
              <span className="campaign-log-hp">
                Role upgrades used: {list(p.usedUpgrades)}
              </span>
              {!!p.lostAllies.length && (
                <span className="campaign-log-hp">
                  Allies lost: {list(p.lostAllies)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Campaign side schemes</dt>
        {MGC_SCHEMES.slice(0, 4).map((code, i) => (
          <dd key={code}>
            {log.defeated[i] ? "☑" : "☐"} {cardName(code)} defeated (
            {cardName(MGC_SCHEME_BACK[code])})
          </dd>
        ))}
      </dl>
      <dl className="campaign-log-facts">
        <dt>Future Past</dt>
        <dd>{list(log.futurePast)}</dd>
        <dt>Removed</dt>
        <dd>{list(log.removedFuturePast)}</dd>
        <dt>Jubilee</dt>
        <dd>{log.jubilee ? "Recorded: she enters play" : "—"}</dd>
        <dt>Captive allies</dt>
        <dd>{list(log.captives)}</dd>
      </dl>
    </details>
  );
}
/** Mutant Genesis: roles, role-building and the Captive allies. */
function MgcSetup({
  c,
  choices,
  onChange,
}: {
  c: Campaign;
  choices: MgcLaunchChoices;
  onChange: (next: MgcLaunchChoices) => void;
}) {
  const o = c.official as MgcOfficialCampaign;
  const stage = campaignStage(c);
  const needsRoles = mgcNeedsRoles(c);
  const roles = c.heroes.map(
    (_, i) =>
      (needsRoles ? choices.roles?.[i] : undefined) || o.log.players[i].role,
  );
  const earned = mgcUpgradesEarned(c);
  const setCard = (i: number, kind: "event" | "upgrade", code: string) => {
    const roleCards = c.heroes.map((_, j) => ({ ...choices.roleCards?.[j] }));
    if (code) roleCards[i][kind] = code;
    else delete roleCards[i][kind];
    onChange({ ...choices, roleCards });
  };
  return (
    <fieldset className="campaign-heal mgc-setup">
      <legend>Campaign setup</legend>
      {c.heroes.map((seat, i) => {
        const role = roles[i];
        const cards = choices.roleCards?.[i] || {};
        const pool = role ? mgcRemainingUpgrades(c, i, role) : [];
        return (
          <div key={i} className="mgc-seat">
            <strong>{heroName(seat.heroId)}</strong>
            {needsRoles ? (
              <label className="campaign-field">
                Campaign role
                <select
                  aria-label={`${heroName(seat.heroId)}: campaign role`}
                  value={role || ""}
                  onChange={(e) => {
                    const next = c.heroes.map(
                      (_, j) =>
                        (choices.roles?.[j] ||
                          o.log.players[j].role) as MgcRole,
                    );
                    next[i] = e.target.value as MgcRole;
                    onChange({ ...choices, roles: next, roleCards: [] });
                  }}
                >
                  <option value="">Choose a role</option>
                  {MGC_ROLES.map((r) => (
                    <option
                      key={r}
                      value={r}
                      disabled={roles.some((x, j) => j !== i && x === r)}
                    >
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              role && <span className="campaign-log-hp">{roleLabel(role)}</span>
            )}
            {role && (
              <small>
                {!earned
                  ? "No role upgrade this scenario: the last campaign side scheme was not defeated."
                  : pool.length
                    ? `A random ${MGC_ROLE_NAMES[role]} upgrade (${pool.length} left) begins the game in play.`
                    : "Every role upgrade has been used."}
              </small>
            )}
            {role &&
              (["event", "upgrade"] as const).map((kind) => (
                <label key={kind} className="campaign-field">
                  Role-building {kind}
                  <select
                    aria-label={`${heroName(seat.heroId)}: role-building ${kind}`}
                    value={cards[kind] || ""}
                    onChange={(e) => setCard(i, kind, e.target.value)}
                  >
                    <option value="">None</option>
                    {mgcRoleCardOptions(c, i, kind, role).map((x) => (
                      <option key={x.code} value={x.code}>
                        {x.name} · {capital(x.aspect)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
          </div>
        );
      })}
      {stage >= 2 &&
        o.log.captives.map((code) => (
          <label key={code} className="campaign-field">
            {cardName(code)} (Captive ally)
            <select
              aria-label={`${cardName(code)}: shuffle into a deck`}
              value={choices.captives?.[code] ?? ""}
              onChange={(e) => {
                const captives = { ...choices.captives };
                if (e.target.value === "") delete captives[code];
                else captives[code] = Number(e.target.value);
                onChange({ ...choices, captives });
              }}
            >
              <option value="">Not used</option>
              {c.heroes.map((seat, i) => (
                <option key={i} value={i}>
                  Shuffle into {heroName(seat.heroId)}'s deck
                </option>
              ))}
            </select>
          </label>
        ))}
      <small>
        Role-building cards join the deck for this scenario only, outside the
        deck size.
      </small>
    </fieldset>
  );
}

/** The first reputation reward waiting for a player's choice. */
function SmRewards({
  c,
  onSmReward,
}: {
  c: Campaign;
  onSmReward: (id: string, choice: string | null) => void;
}) {
  const o = c.official as SmOfficialCampaign;
  const step = o.pending![0];
  const hero = heroName(c.heroes[step.seat].heroId);
  const options =
    step.kind === "tech"
      ? step.offered || []
      : step.kind === "aspect"
        ? smAspectOptions(c, step.seat)
        : smPlanningOptions(c, step.seat);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState("");
  const heading =
    step.kind === "tech"
      ? "S.H.I.E.L.D. Tech"
      : step.kind === "aspect"
        ? "Aspect Advantage"
        : "Planning Ahead";
  const help =
    step.kind === "tech"
      ? `${hero} is dealt 3 S.H.I.E.L.D. Tech upgrades at random and may add 1 to their deck for the rest of the campaign. It begins each game in play.`
      : step.kind === "aspect"
        ? `${hero} chooses an aspect card from any aspect and adds its maximum number of copies to their deck for the rest of the campaign.`
        : `${hero} chooses a card from their deck. At the start of each remaining scenario, a copy is added to their hand.`;
  return (
    <form
      className="campaign-rewards"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        try {
          onSmReward(c.id, choice || null);
          setChoice("");
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to record the reward.",
          );
        }
      }}
    >
      <h4>Reputation track · {heading}</h4>
      <p>{help}</p>
      <label className="campaign-field">
        {hero}
        <select
          aria-label={`${hero} ${heading}`}
          required={step.kind !== "tech"}
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
        >
          <option value="">
            {step.kind === "tech"
              ? "No S.H.I.E.L.D. Tech upgrade"
              : `Choose a card for ${heading}`}
          </option>
          {options.map((code) => (
            <option key={code} value={code}>
              {cardName(code)}
            </option>
          ))}
        </select>
      </label>
      <button className="primary-button">Record in the campaign log</button>
      {error && (
        <p className="campaign-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/** Between scenarios, each player spends units on cards from The Market. */
function GmwMarket({
  c,
  onBuy,
}: {
  c: Campaign;
  onBuy: (id: string, seat: number, code: string) => void;
}) {
  const o = c.official as GmwOfficialCampaign;
  const [choices, setChoices] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  return (
    <div className="campaign-market">
      <h4>The Market</h4>
      <p>
        Spend unspent units on Market cards. Each card joins that player's deck
        for the rest of the campaign, outside its deck size; the group can buy
        each card once.
      </p>
      {c.heroes.map((seat, i) => {
        const hero = heroName(seat.heroId);
        const options = gmwMarketOptions(c, i);
        const code = choices[i] || "";
        return (
          <form
            key={i}
            className="campaign-market-row"
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              if (!code) return;
              try {
                onBuy(c.id, i, code);
                setChoices((all) => ({ ...all, [i]: "" }));
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : "Unable to buy this card.",
                );
              }
            }}
          >
            <label className="campaign-field">
              {hero} · {o.log.players[i].units} unit
              {o.log.players[i].units === 1 ? "" : "s"}
              <select
                aria-label={`${hero} Market card`}
                value={code}
                disabled={!options.length}
                onChange={(e) =>
                  setChoices((all) => ({ ...all, [i]: e.target.value }))
                }
              >
                <option value="">
                  {options.length
                    ? "Choose a Market card"
                    : "Nothing affordable"}
                </option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {cardName(option)} · Unit Cost {gmwUnitCost(option)}
                  </option>
                ))}
              </select>
            </label>
            <button className="secondary-button" disabled={!code}>
              Buy for {hero}
            </button>
          </form>
        );
      })}
      {error && (
        <p className="campaign-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Between scenarios, decks and aspects can change; identities cannot. */
function DeckUpdate({
  c,
  teamLabel,
  onUpdateDecks,
}: {
  c: Campaign;
  teamLabel: string;
  onUpdateDecks: (id: string) => void;
}) {
  const [error, setError] = useState("");
  return (
    <div className="campaign-deck-update">
      <p>
        Between scenarios each player may change aspects and deck contents;
        identities stay the same. Selected in Play: <strong>{teamLabel}</strong>
        .
      </p>
      <button
        type="button"
        className="secondary-button"
        onClick={() => {
          setError("");
          try {
            onUpdateDecks(c.id);
          } catch (e) {
            setError(
              e instanceof Error ? e.message : "Unable to change the decks.",
            );
          }
        }}
      >
        Use the decks selected in Play
      </button>
      {error && (
        <p className="campaign-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Fear No Evil's campaign log. */
function FneCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as FneOfficialCampaign;
  const log = o.log;
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      {o.expert && (
        <ul className="campaign-log-players">
          {c.heroes.map((seat, i) => {
            const p = log.players[i];
            return (
              <li key={i}>
                <strong>{heroName(seat.heroId)}</strong>
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by healing"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Scenarios</dt>
        {FNE_CAMPAIGN_SCENARIOS.map((id) => {
          const row = log.scenarios[id] || {};
          const marks = Math.min(3, row.marks || 0);
          return (
            <dd key={id}>
              {row.status === "completed"
                ? "☑"
                : row.status === "failed"
                  ? "☒"
                  : "☐"}{" "}
              {scenarioName(id)} ·{" "}
              {row.status === "completed"
                ? "Completed"
                : row.status === "failed"
                  ? "Failed"
                  : "Not resolved"}{" "}
              · {marks} of 3 progress marks
              {row.villain ? ` · ${underlingName(row.villain)}` : ""}
            </dd>
          );
        })}
        <dd>
          {o.status === "won" ? "☑" : "☐"} {scenarioName(FNE_KINGPIN)} · the
          final scenario
        </dd>
      </dl>
      <dl className="campaign-log-facts">
        <dt>Latest campaign setup</dt>
        <dd>
          {log.drawn.length
            ? `Drew ${log.drawn.map((id) => fneEnvironment(id)).join(" and ")}; ${log.drawn.length === 1 ? "two progress marks" : "a progress mark each"}`
            : "No environment left to draw"}
        </dd>
        <dt>Trust Established?</dt>
        <dd>{log.trust ? "☑ Yes" : "☐ No"}</dd>
        <dt>Mary Defeated?</dt>
        <dd>{log.maryDefeated ? "☑ Yes" : "☐ No"}</dd>
        <dt>Allies/Supports Removed from the Campaign</dt>
        <dd>{log.removed.length ? log.removed.join(", ") : "—"}</dd>
      </dl>
    </details>
  );
}
/** An evidence card's kind, as its back shows. */
const evidenceKind = (code: string) =>
  MEANS.includes(code)
    ? "means"
    : MOTIVES.includes(code)
      ? "motive"
      : "opportunity";
/** Agents of S.H.I.E.L.D.: the Remaining Secret Counters by Scenario, each
 * scenario's facts, the evidence gained and the combinations it has not
 * crossed out. The A.I.M. envelope stays sealed. */
function AosCampaignLog({ c }: { c: Campaign }) {
  const o = c.official as AosOfficialCampaign;
  const log = o.log;
  const left = aosRemainingCombinations(c);
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      {o.expert && (
        <ul className="campaign-log-players">
          {c.heroes.map((seat, i) => {
            const p = log.players[i];
            return (
              <li key={i}>
                <strong>{heroName(seat.heroId)}</strong>
                <span className="campaign-log-hp">
                  {p.defeated
                    ? "Defeated · rejoins by healing"
                    : p.hp !== undefined
                      ? `${p.hp} hit points`
                      : "Full hit points"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <dl className="campaign-log-facts campaign-log-boxes">
        <dt>Remaining Secret Counters by Scenario</dt>
        {AOS_BOARD_MEMBERS.map((code) => (
          <dd key={code}>
            {cardName(code)} ·{" "}
            {[0, 1, 2, 3]
              .map((i) => `#${i + 1}: ${log.secrets[i]?.[code] ?? "—"}`)
              .join(" · ")}
            {log.joined.includes(code)
              ? " · joined the villain (attachment side)"
              : ""}
          </dd>
        ))}
      </dl>
      <dl className="campaign-log-facts">
        <dt>Scenario 1 · minions and side schemes in play</dt>
        <dd>{log.threats ?? "—"}</dd>
        <dt>Scenario 2 · rescued captives</dt>
        <dd>{log.captives ?? "—"}</dd>
        <dt>Scenario 3 · Adaptoid environments</dt>
        <dd>{log.adaptoids ? list(log.adaptoids) : "—"}</dd>
        <dt>Scenario 4 · surviving Thunderbolts</dt>
        <dd>{log.thunderbolts ? list(log.thunderbolts) : "—"}</dd>
        <dt>Evidence gained</dt>
        <dd>
          {log.gained.length
            ? log.gained
                .map((code) => `${cardName(code)} (${evidenceKind(code)})`)
                .join(", ")
            : "—"}{" "}
          · {log.shield.length} in the S.H.I.E.L.D. envelope · the A.I.M.
          envelope stays sealed
        </dd>
        <dt>Evidence combinations</dt>
        <dd>
          {left.length} of {COMBINATIONS.length} left ·{" "}
          {AOS_BOARD_MEMBERS.map(
            (code) =>
              `${cardName(code)}: ${left.filter((x) => x[3] === code).length}`,
          ).join(" · ")}
        </dd>
      </dl>
    </details>
  );
}
/** Agents of S.H.I.E.L.D., expert campaign: each wounded player may place a
 * secret counter on a Board Member environment to heal their REC; a player
 * defeated in the last scenario must, to rejoin. */
function AosHealing({
  c,
  choices,
  onChange,
}: {
  c: Campaign;
  choices: AosLaunchChoices;
  onChange: (next: AosLaunchChoices) => void;
}) {
  const healing = c.heroes.map((_, i) => aosHealing(c, i));
  if (!healing.some((h) => h !== "none")) return null;
  const counts = aosBoardCounters(c);
  const heal = choices.heal || [];
  return (
    <fieldset className="campaign-heal">
      <legend>Before the next scenario</legend>
      {healing.map((h, i) => {
        if (h === "none") return null;
        const hero = heroName(c.heroes[i].heroId);
        const options = aosHealOptions(c, i, heal);
        const value = options.includes(heal[i] || "") ? heal[i] : "";
        return (
          <label key={i} className="campaign-field">
            {hero}: place a secret counter on a Board Member environment to heal{" "}
            {aosRecover(c.heroes[i].heroId)} damage (REC)
            {h === "required" ? " (defeated in the last scenario)" : ""}
            <select
              aria-label={`${hero}'s healing secret counter`}
              value={value}
              onChange={(e) => {
                const next = c.heroes.map((_, j) => heal[j]);
                next[i] = e.target.value || undefined;
                onChange({ ...choices, heal: next });
              }}
            >
              <option value="">
                {h === "required" ? "Choose a Board Member" : "Do not heal"}
              </option>
              {options.map((code) => (
                <option key={code} value={code}>
                  {cardName(code)} · {counts[code]} secret counter
                  {counts[code] === 1 ? "" : "s"} (joins the villain at{" "}
                  {aosJoinsAt(c)})
                </option>
              ))}
            </select>
          </label>
        );
      })}
    </fieldset>
  );
}
/** Fear No Evil: the scenario the group chooses, its Underling, Typhoid
 * Mary's controller and, after Kingpin defeats an expert campaign, the
 * environment that flips. */
function FneSetup({
  c,
  choices,
  onChange,
}: {
  c: Campaign;
  choices: FneLaunchChoices;
  onChange: (next: FneLaunchChoices) => void;
}) {
  const o = c.official as FneOfficialCampaign;
  const open = fneAvailableScenarios(c);
  const scenario = fneChosenScenario(c, choices);
  const villains = scenario
    ? fneVillainOptions(c, scenario)
    : { next: [], remaining: [] };
  const completed = FNE_CAMPAIGN_SCENARIOS.filter(
    (id) => o.log.scenarios[id]?.status === "completed",
  );
  return (
    <fieldset className="campaign-heal fne-setup">
      <legend>Campaign setup</legend>
      {o.flip && (
        <label className="campaign-field">
          Kingpin defeated the heroes: flip a Completed environment
          <select
            aria-label="Environment to flip to its Failed side"
            value={choices.flip || ""}
            onChange={(e) => onChange({ ...choices, flip: e.target.value })}
          >
            <option value="">Choose an environment</option>
            {completed.map((id) => (
              <option key={id} value={id}>
                {fneEnvironment(id)} → Failed side
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="campaign-field">
        Scenario
        <select
          aria-label="Fear No Evil scenario"
          value={scenario}
          disabled={open.length === 1}
          onChange={(e) =>
            onChange({ ...choices, scenario: e.target.value, villain: "" })
          }
        >
          {open.length > 1 && <option value="">Choose a scenario</option>}
          {open.map((id) => {
            const marks = o.log.scenarios[id]?.marks || 0;
            return (
              <option key={id} value={id}>
                {scenarioName(id)}
                {id !== FNE_KINGPIN && marks
                  ? ` · ${marks} progress ${marks === 1 ? "mark" : "marks"}`
                  : ""}
              </option>
            );
          })}
        </select>
        <small>
          {open.length === 1 && open[0] === FNE_KINGPIN
            ? "Every scenario is completed or failed: the heroes take on Kingpin."
            : "Each progress mark beside the chosen scenario makes its setup harder."}
        </small>
      </label>
      {scenario &&
        scenario !== FNE_KINGPIN &&
        (villains.forced ? (
          <p>
            {scenarioName(scenario)} is played against{" "}
            {underlingName(villains.forced)}, recorded in the campaign log.
          </p>
        ) : (
          <label className="campaign-field">
            Underling villain
            <select
              aria-label="Underling villain"
              value={choices.villain || ""}
              onChange={(e) =>
                onChange({ ...choices, villain: e.target.value })
              }
            >
              <option value="">At random, among those not recorded</option>
              {villains.next.map((u) => (
                <option key={u} value={u}>
                  {underlingName(u)} · first playthrough order
                </option>
              ))}
            </select>
          </label>
        ))}
      {o.log.trust && !o.log.maryDefeated && c.heroes.length > 1 && (
        <label className="campaign-field">
          Typhoid Mary campaign ally
          <select
            aria-label="Typhoid Mary's controller"
            value={String(choices.mary ?? 0)}
            onChange={(e) =>
              onChange({ ...choices, mary: Number(e.target.value) })
            }
          >
            {c.heroes.map((seat, i) => (
              <option key={i} value={i}>
                Under {heroName(seat.heroId)}'s control
              </option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}
/** The scenario the launch will play: the choice, or the only one open. */
function fneChosenScenario(c: Campaign, choices: FneLaunchChoices) {
  const open = fneAvailableScenarios(c);
  return choices.scenario && open.includes(choices.scenario)
    ? choices.scenario
    : open.length === 1
      ? open[0]
      : "";
}
/** A deck that lost an ally to Hydra Prison below its minimum gains a card. */
function RorsDeckCard({
  c,
  seat,
  onDeckCard,
}: {
  c: Campaign;
  seat: number;
  onDeckCard: (id: string, seat: number, code: string) => void;
}) {
  const options = useMemo(() => campaignDeckCardOptions(c, seat), [c, seat]);
  const [code, setCode] = useState("");
  const hero = heroName(c.heroes[seat].heroId);
  return (
    <form
      className="campaign-rewards"
      onSubmit={(e) => {
        e.preventDefault();
        if (code) onDeckCard(c.id, seat, code);
      }}
    >
      <h4>{hero}'s deck</h4>
      <p>
        {c.official?.id === "fne"
          ? "Cards removed from the campaign leave this deck below its minimum size. Add a card to the deck."
          : "An ally removed from the campaign leaves this deck below its minimum size. Add a card to the deck."}
      </p>
      <label className="campaign-field">
        Card to add
        <select
          aria-label={`Card to add to ${hero}'s deck`}
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        >
          <option value="">Choose a card</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {cardName(option)}
            </option>
          ))}
        </select>
      </label>
      <button className="primary-button" disabled={!code}>
        Add to deck
      </button>
    </form>
  );
}

// The first six slots use all six genres. Only the extra slots for Mojo
// can repeat genres that appeared in the first two scenarios.
function fitMojoRoute(stages: CampaignStage[], teamSize: number) {
  const [magog, spiral, mojo] = stages;
  const modules = [
    ...new Set([...mojo.modules, ...magog.modules, ...spiral.modules]),
  ];
  return [magog, spiral, { ...mojo, modules: modules.slice(0, teamSize + 1) }];
}

function swapMojoGenre(
  stages: CampaignStage[],
  index: number,
  slot: number,
  next: string,
) {
  const previous = stages[index].modules[slot];
  const repeat = index === 2 && slot >= 2;
  return stages.map((stage, i) => ({
    ...stage,
    modules: stage.modules.map((id) => {
      if (repeat && i !== 2) return id;
      return id === next ? previous : id === previous ? next : id;
    }),
  }));
}

function MojoCampaignLog({ c }: { c: Campaign }) {
  const o = c.official;
  if (o?.id !== "mojo") return null;
  const wins = campaignStage(c);
  return (
    <details className="campaign-log" open>
      <summary>Campaign log</summary>
      {!wins && (
        <p>
          Longshot starts in the encounter deck. Win to record used genres and
          rewards.
        </p>
      )}
      {c.stages.slice(0, wins).map((s, i) => {
        const result = o.log.results[i];
        return (
          <dl key={s.villainId} className="campaign-log-facts">
            <dt>
              <strong>{scenarioName(s.villainId)}</strong>
            </dt>
            <dd>
              {s.modules
                .map((id) => MODULES.find((m) => m.id === id)?.name)
                .join(", ")}
            </dd>
            {result && (
              <>
                <dt>Longshot</dt>
                <dd>
                  {result.longshot
                    ? "Available at next setup"
                    : "Returns to the encounter deck"}
                </dd>
                {result.players.map((p, seat) => (
                  <Fragment key={seat}>
                    <dt>{heroName(c.heroes[seat].heroId)}</dt>
                    <dd>
                      {p.reward
                        ? cardName(p.reward)
                        : o.pending &&
                            i === o.log.results.length - 1 &&
                            p.eligible.length
                          ? "Choose a reward"
                          : "No reward"}
                      {o.expert && p.hp !== undefined && ` · ${p.hp} HP`}
                    </dd>
                  </Fragment>
                ))}
              </>
            )}
          </dl>
        );
      })}
    </details>
  );
}

function MojoRewards({
  c,
  onRewards,
}: {
  c: Campaign;
  onRewards: (id: string, choices: (string | null)[]) => void;
}) {
  const [choices, setChoices] = useState<(string | null)[]>(() =>
    c.heroes.map(() => null),
  );
  const [error, setError] = useState("");
  const o = c.official;
  if (o?.id !== "mojo" || !o.pending) return null;
  const result = o.log.results.at(-1)!;
  return (
    <form
      className="campaign-rewards"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        try {
          onRewards(c.id, choices);
        } catch (e) {
          setError(
            e instanceof Error ? e.message : "Unable to record these rewards.",
          );
        }
      }}
    >
      <h4>
        Victory over{" "}
        {scenarioName(c.stages[o.log.results.length - 1].villainId)}
      </h4>
      <p>
        Each hero may record one support or upgrade costing up to {result.limit}
        . At a later setup, put it into play by adding threat equal to its cost.
      </p>
      {result.players.map((p, i) => {
        if (!p.eligible.length) return null;
        const hero = heroName(c.heroes[i].heroId);
        return (
          <label key={i} className="campaign-field">
            {hero}
            <select
              aria-label={`${hero} reward`}
              value={choices[i] || ""}
              onChange={(e) =>
                setChoices(
                  choices.map((code, seat) =>
                    seat === i ? e.target.value || null : code,
                  ),
                )
              }
            >
              <option value="">No reward</option>
              {p.eligible.map((code) => (
                <option key={code} value={code}>
                  {cardName(code)} · cost {card(code).cost ?? 0}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      <button className="primary-button">Record in the campaign log</button>
      {error && (
        <p className="campaign-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/** A deck update can remove a copy already selected for a reward. */
function fitMojoChoices(
  c: Campaign,
  previous?: MojoLaunchChoices,
): MojoLaunchChoices {
  if (!previous || c.official?.id !== "mojo") return {};
  const cards: NonNullable<MojoLaunchChoices["cards"]> = [];
  for (const row of previous.cards || []) {
    if (mojoSources(c, row.seat, row.result, cards).includes(row.from))
      cards.push(row);
  }
  const longshot = c.official.log.results.at(-1)?.longshot
    ? previous.longshot
    : undefined;
  return { cards, longshot };
}

function MojoSetup({
  c,
  choices,
  onChange,
  heal,
  onHeal,
}: {
  c: Campaign;
  choices: MojoLaunchChoices;
  onChange: (choices: MojoLaunchChoices) => void;
  heal: boolean[];
  onHeal: (heal: boolean[]) => void;
}) {
  const o = c.official;
  if (o?.id !== "mojo") return null;
  const results = o.log.results;
  const last = results.at(-1);
  const cards = choices.cards || [];
  const healing = c.heroes.map((_, seat) => mojoHealing(c, seat));
  const rewards = results.flatMap((r, result) =>
    r.players.flatMap(({ reward }, seat) =>
      reward ? [{ reward, seat, result }] : [],
    ),
  );
  if (
    !last ||
    (!last.longshot && !rewards.length && healing.every((h) => h === "none"))
  )
    return null;
  const threat = cards.reduce(
    (sum, { seat, result }) =>
      sum + (card(results[result].players[seat].reward!).cost ?? 0),
    0,
  );
  return (
    <fieldset className="campaign-heal">
      <legend>Before the next scenario</legend>
      {last.longshot && (
        <label className="campaign-field">
          Longshot controller
          <select
            value={choices.longshot ?? ""}
            aria-label="Longshot controller"
            onChange={(e) =>
              onChange({
                ...choices,
                longshot:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          >
            <option value="">Shuffle into the encounter deck</option>
            {c.heroes.map((h, i) => (
              <option key={i} value={i}>
                {heroName(h.heroId)}
              </option>
            ))}
          </select>
        </label>
      )}
      {rewards.length > 0 && (
        <p>
          Choose a deck for each reward. After mulligans, only cards still in
          that deck with a legal target enter play and add threat.
        </p>
      )}
      {rewards.map(({ reward, seat, result }) => {
        const hero = heroName(c.heroes[seat].heroId);
        const scenario = scenarioName(c.stages[result].villainId);
        const otherCards = cards.filter(
          (row) => row.seat !== seat || row.result !== result,
        );
        const sources = mojoSources(c, seat, result, otherCards);
        const source = cards.find(
          (row) => row.seat === seat && row.result === result,
        );
        return (
          <label className="campaign-field" key={`${seat}-${result}`}>
            {hero} · {scenario} · {cardName(reward)} (+{card(reward).cost ?? 0}{" "}
            threat)
            <select
              aria-label={`${hero} · ${scenario} reward deck`}
              value={source?.from ?? ""}
              disabled={!sources.length}
              onChange={(e) =>
                onChange({
                  ...choices,
                  cards:
                    e.target.value === ""
                      ? otherCards
                      : [
                          ...otherCards,
                          { seat, result, from: Number(e.target.value) },
                        ],
                })
              }
            >
              <option value="">
                {sources.length
                  ? "Skip this reward"
                  : "No available copy in the current decks"}
              </option>
              {sources.map((from) => (
                <option key={from} value={from}>
                  {heroName(c.heroes[from].heroId)} deck
                </option>
              ))}
            </select>
          </label>
        );
      })}
      {rewards.length > 0 && (
        <p role="status">Maximum extra threat on the main scheme · {threat}</p>
      )}
      {healing.map((mode, seat) =>
        mode === "none" ? null : (
          <label key={seat} className="campaign-import-choice">
            <input
              type="checkbox"
              checked={mode === "required" || !!heal[seat]}
              disabled={mode === "required"}
              onChange={(e) => {
                const next = [...heal];
                next[seat] = e.target.checked;
                onHeal(next);
              }}
            />
            {heroName(c.heroes[seat].heroId)} · Take one facedown encounter card
            to heal to full
            {mode === "required" ? " (defeated in the last scenario)" : ""}
          </label>
        ),
      )}
    </fieldset>
  );
}

export function Campaigns({
  campaigns,
  teamLabel,
  teamSize = 1,
  difficulty,
  warning,
  onCreate,
  onOpen,
  onDelete,
  onNotes,
  onBack,
  onImport,
  onRewards,
  onMojoRewards,
  onDeckCard,
  onUpdateDecks,
  onBuyMarket,
  onSmReward,
}: {
  campaigns: Campaign[];
  teamLabel: string;
  /** The heroes chosen in Play: Mojo and Thunderbolts use one more modular
   * set for each. */
  teamSize?: number;
  difficulty: string;
  warning: string;
  onCreate: (
    name: string,
    stages: CampaignStage[],
    official?: Pick<OfficialCampaign, "id" | "expert">,
  ) => boolean;
  onOpen: (
    id: string,
    heal?: boolean[],
    kreeSupremacy?: boolean,
    scheme?: string,
    mgc?: MgcLaunchChoices,
    aoa?: AoaLaunchChoices,
    fne?: FneLaunchChoices,
    aos?: AosLaunchChoices,
    mojo?: MojoLaunchChoices,
  ) => Promise<void>;
  onBuyMarket: (id: string, seat: number, code: string) => void;
  onSmReward: (id: string, choice: string | null) => void;
  onRewards: (id: string, choices: RewardChoices) => void;
  onMojoRewards: (id: string, choices: (string | null)[]) => void;
  onDeckCard: (id: string, seat: number, code: string) => void;
  onUpdateDecks: (id: string) => void;
  onDelete: (id: string) => void;
  onNotes: (id: string, notes: string) => void;
  onBack: () => void;
  onImport: (
    campaigns: Campaign[],
    replaceExisting: boolean,
    replaceUnreadable: boolean,
  ) => void;
}) {
  const [name, setName] = useState("");
  const [stages, setStages] = useState<CampaignStage[]>(
    ["rhino", "klaw", "ultron"].map(defaultCampaignStage),
  );
  const [rules, setRules] = useState<CampaignRules>("custom");
  const route = rules === "mojo" ? fitMojoRoute(stages, teamSize) : stages;
  const [expertCampaign, setExpertCampaign] = useState(false);
  const [heal, setHeal] = useState<Record<string, boolean[]>>({});
  const [kree, setKree] = useState<Record<string, boolean>>({});
  const [schemes, setSchemes] = useState<Record<string, string>>({});
  const [mgcChoices, setMgcChoices] = useState<
    Record<string, MgcLaunchChoices>
  >({});
  const [aoaChoices, setAoaChoices] = useState<
    Record<string, AoaLaunchChoices>
  >({});
  const [fneChoices, setFneChoices] = useState<
    Record<string, FneLaunchChoices>
  >({});
  const [aosChoices, setAosChoices] = useState<
    Record<string, AosLaunchChoices>
  >({});
  const [mojoChoices, setMojoChoices] = useState<
    Record<string, MojoLaunchChoices>
  >({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [backup, setBackup] = useState<Campaign[] | null>(null);
  const [backupError, setBackupError] = useState("");
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [replaceUnreadable, setReplaceUnreadable] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const backupRead = useRef(0);
  const collisions =
    backup?.filter((c) => campaigns.some((saved) => saved.id === c.id)) || [];
  const update = (index: number, stage: CampaignStage) =>
    setStages((list) => list.map((s, i) => (i === index ? stage : s)));
  return (
    <main id="main-content" className="page-width campaigns-page">
      <header className="campaign-cover">
        <CityScene name="operations-room" />
        <div className="campaign-cover-title">
          <span className="small-label">OPERATIONS ROOM</span>
          <h1>Campaigns</h1>
          <span>
            {campaigns.length} saved ·{" "}
            {
              campaigns.filter(
                (c) =>
                  campaignStage(c) === c.stages.length &&
                  c.official?.status !== "lost",
              ).length
            }{" "}
            completed
          </span>
          <button className="secondary-button" onClick={onBack}>
            Choose team & decks
          </button>
        </div>
      </header>
      <div className="campaign-notes">
        <span>Campaigns are saved on this device, even when signed in.</span>
        <details className="campaign-help">
          <summary>How campaigns work</summary>
          <p>
            Build a sequence of missions with the same heroes and decks. Each
            standalone mission starts fresh. Win to advance or try again after a
            defeat.
          </p>
          <p>
            Choose an official campaign to use its rewards, obligations and
            campaign log. In Expert mode, some effects carry over between
            missions.
          </p>
        </details>
      </div>
      {warning && (
        <p role="alert" className="campaign-error">
          {warning}
        </p>
      )}
      <div className="campaign-layout">
        <section
          className="campaign-panel"
          aria-labelledby="new-campaign-title"
        >
          <h2 id="new-campaign-title">New campaign</h2>
          <p>
            <strong>{teamLabel}</strong>
            <br />
            {difficultyLabel(difficulty)} · Uses the decks selected in Play.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              try {
                if (
                  onCreate(
                    name,
                    route,
                    rules !== "custom"
                      ? { id: rules, expert: expertCampaign }
                      : undefined,
                  )
                )
                  setName("");
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : "Unable to create campaign.",
                );
              }
            }}
          >
            <label className="campaign-field">
              Campaign name
              <input
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Our next adventure"
              />
            </label>
            <label className="campaign-field">
              Campaign rules
              <select
                aria-label="Campaign rules"
                value={rules}
                onChange={(e) => {
                  const value = e.target.value as CampaignRules;
                  setRules(value);
                  if (value === "mojo") setStages(mojoCampaignStages(teamSize));
                  if (value === "rors")
                    setStages(RORS_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "gmw")
                    setStages(GMW_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "mts")
                    setStages(MTS_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "sm")
                    setStages(SM_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "next_evol")
                    setStages(
                      NEXT_EVOL_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
                    );
                  if (value === "mut_gen")
                    setStages(
                      MUT_GEN_CAMPAIGN_VILLAINS.map(defaultCampaignStage),
                    );
                  if (value === "aoa")
                    setStages(AOA_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "fne")
                    setStages(FNE_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                  if (value === "aos")
                    setStages(
                      AOS_CAMPAIGN_VILLAINS.map((id) =>
                        campaignStageFor(id, teamSize),
                      ),
                    );
                }}
              >
                <option value="custom">Standalone mission sequence</option>
                <option value="rors">
                  The Rise of Red Skull · official campaign
                </option>
                <option value="gmw">
                  The Galaxy's Most Wanted · official campaign
                </option>
                <option value="mts">
                  The Mad Titan's Shadow · official campaign
                </option>
                <option value="sm">Sinister Motives · official campaign</option>
                <option value="next_evol">
                  NeXt Evolution · official campaign
                </option>
                <option value="mut_gen">
                  Mutant Genesis · official campaign
                </option>
                <option value="aoa">
                  Age of Apocalypse · official campaign
                </option>
                <option value="fne">Fear No Evil · official campaign</option>
                <option value="aos">
                  Agents of S.H.I.E.L.D. · official campaign
                </option>
                <option value="mojo">MojoMania · official campaign</option>
              </select>
            </label>
            {rules === "mojo" && (
              <>
                <p>
                  Choose the order of all six genres. Changing a genre swaps it
                  with its previous slot.
                  {teamSize > 1 &&
                    " Choose a returning genre for each extra hero in the finale."}
                </p>
                <label className="campaign-import-choice">
                  <input
                    type="checkbox"
                    checked={expertCampaign}
                    onChange={(e) => setExpertCampaign(e.target.checked)}
                  />
                  Expert campaign · Keep your remaining hit points between
                  missions or take one facedown encounter card to heal to full.
                </label>
              </>
            )}
            {rules === "rors" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, and healing adds an
                obligation to your deck
              </label>
            )}
            {rules === "gmw" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, healing costs 1 unit,
                and decks keep their aspect and basic cards
              </label>
            )}
            {rules === "mts" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, and healing places an
                acceleration token on the main scheme
              </label>
            )}
            {rules === "sm" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, and resetting to full
                hit points deals you facedown encounter cards
              </label>
            )}
            {rules === "next_evol" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, and healing places an
                acceleration token or deals you a facedown encounter card
              </label>
            )}
            {rules === "mut_gen" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, and healing places an
                acceleration token on the main scheme
              </label>
            )}
            {rules === "aoa" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, healing places 3 threat
                on the mission side scheme, and the ally searched during setup
                shares a trait with your hero
              </label>
            )}
            {rules === "fne" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, healing deals you a
                facedown encounter card, a lost scenario progresses, and Kingpin
                flips a Completed environment when he wins
              </label>
            )}
            {rules === "aos" && (
              <label className="campaign-import-choice">
                <input
                  type="checkbox"
                  checked={expertCampaign}
                  onChange={(e) => setExpertCampaign(e.target.checked)}
                />
                Expert campaign: hit points carry over, healing places a secret
                counter on a Board Member, and losing to Baron Zemo loses the
                campaign
              </label>
            )}
            <label className="campaign-field" hidden={rules !== "custom"}>
              Mission preset
              <select
                aria-label="Mission preset"
                defaultValue="core"
                onChange={(e) => {
                  const presets: Record<string, string[]> = {
                    core: ["rhino", "klaw", "ultron"],
                    mutant: [
                      "sabretooth",
                      "project_wideawake",
                      "master_mold",
                      "mansion_attack",
                      "magneto",
                    ],
                    hydra: [
                      "crossbones",
                      "absorbing_man",
                      "taskmaster",
                      "zola",
                      "red_skull",
                    ],
                  };
                  if (presets[e.target.value])
                    setStages(
                      presets[e.target.value].map((id) =>
                        campaignStageFor(id, teamSize),
                      ),
                    );
                }}
              >
                <option value="core">Core Set missions</option>
                <option value="mutant">
                  Mutant Genesis standalone missions
                </option>
                <option value="hydra">
                  Rise of Red Skull standalone missions
                </option>
              </select>
            </label>
            <ol className="campaign-stage-editor">
              {route.map((stage, i) => (
                <li key={i}>
                  <label className="campaign-field">
                    Mission {i + 1}
                    <select
                      aria-label={`Mission ${i + 1} scenario`}
                      disabled={rules !== "custom"}
                      value={stage.villainId}
                      onChange={(e) =>
                        update(i, campaignStageFor(e.target.value, teamSize))
                      }
                    >
                      {VILLAINS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {fitCampaignStage(stage, teamSize).modules.map(
                    (id, slot, shown) => (
                      <label key={slot} className="campaign-field">
                        Modular set {shown.length > 1 ? slot + 1 : ""}
                        <select
                          aria-label={`Mission ${i + 1} modular set ${slot + 1}`}
                          value={id}
                          onChange={(e) => {
                            if (rules === "mojo") {
                              setStages(
                                swapMojoGenre(route, i, slot, e.target.value),
                              );
                              return;
                            }
                            const modules = [...shown];
                            const other = modules.indexOf(e.target.value);
                            if (other >= 0) modules[other] = modules[slot];
                            modules[slot] = e.target.value;
                            update(i, { ...stage, modules });
                          }}
                        >
                          {scenarioModules(stage.villainId)
                            .filter(
                              (m) =>
                                rules !== "mojo" ||
                                (i === 2 && slot >= 2
                                  ? [
                                      ...route[0].modules,
                                      ...route[1].modules,
                                    ].includes(m.id)
                                  : MOJO_GENRE_SETS.some(
                                      (genre) => genre === m.id,
                                    )),
                            )
                            .filter(
                              (m) =>
                                rules !== "sm" ||
                                !(
                                  SM_PROHIBITED_SETS as readonly string[]
                                ).includes(m.id),
                            )
                            .map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name}
                              </option>
                            ))}
                        </select>
                      </label>
                    ),
                  )}
                  <div
                    className="campaign-row-actions"
                    hidden={rules !== "custom"}
                  >
                    <button
                      type="button"
                      disabled={i === 0}
                      aria-label={`Move mission ${i + 1} up`}
                      onClick={() =>
                        setStages((list) => {
                          const next = [...list];
                          [next[i - 1], next[i]] = [next[i], next[i - 1]];
                          return next;
                        })
                      }
                    >
                      Move up
                    </button>
                    <button
                      type="button"
                      disabled={stages.length === 1}
                      aria-label={`Remove mission ${i + 1}`}
                      onClick={() =>
                        setStages((list) =>
                          list.filter((_, index) => index !== i),
                        )
                      }
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <div className="campaign-row-actions">
              <button
                type="button"
                className="secondary-button"
                hidden={rules !== "custom"}
                disabled={stages.length >= 12}
                onClick={() =>
                  setStages((list) => [...list, defaultCampaignStage("rhino")])
                }
              >
                Add mission
              </button>
              <button
                className="primary-button"
                disabled={!!warning || campaigns.length >= CAMPAIGN_LIMIT}
              >
                Create campaign
              </button>
            </div>
            {campaigns.length >= CAMPAIGN_LIMIT && (
              <p>
                Ten campaigns are saved. Export your journal and remove a
                campaign to make room.
              </p>
            )}
            {error && (
              <p className="campaign-error" role="alert">
                {error}
              </p>
            )}
          </form>
        </section>
        <section
          className="campaign-library"
          aria-labelledby="campaign-library-title"
        >
          <div className="campaign-heading">
            <h2 id="campaign-library-title">Your campaigns</h2>
            <button
              className="secondary-button"
              onClick={() => {
                const content = warning
                  ? readStorage(CAMPAIGNS_KEY) || "[]"
                  : JSON.stringify(campaigns, null, 2);
                const url = URL.createObjectURL(
                  new Blob([content], { type: "application/json" }),
                );
                const a = document.createElement("a");
                a.href = url;
                a.download = "marvel-campaigns.json";
                a.click();
                // Some browsers cancel a download whose URL is revoked at once.
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}
            >
              Export saves
            </button>
          </div>
          <details className="campaign-backup">
            <summary>Restore a campaign backup</summary>
            <p>
              Choose an exported JSON file to restore campaigns and their saved
              tables.
            </p>
            <label className="campaign-field">
              Campaign backup file
              <input
                type="file"
                accept=".json,application/json"
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  const read = ++backupRead.current;
                  e.currentTarget.value = "";
                  setBackup(null);
                  setBackupError("");
                  setImportMessage("");
                  setReplaceExisting(false);
                  setReplaceUnreadable(false);
                  if (!file) return;
                  try {
                    if (file.size > CAMPAIGN_BACKUP_BYTES)
                      throw Error(
                        "Choose a campaign backup smaller than 10 MB.",
                      );
                    const parsed = parseCampaignBackup(await file.text());
                    if (!parsed.length)
                      throw Error("The backup contains no campaigns.");
                    if (read === backupRead.current) setBackup(parsed);
                  } catch (e) {
                    if (read === backupRead.current)
                      setBackupError(
                        e instanceof Error
                          ? e.message
                          : "Unable to read this backup.",
                      );
                  }
                }}
              />
            </label>
            {backup && (
              <div>
                <p>
                  {backup.length} campaign{backup.length === 1 ? "" : "s"} in
                  this backup · {backup.length - collisions.length} new ·{" "}
                  {collisions.length} already saved.
                </p>
                <ul>
                  {backup.map((c) => (
                    <li key={c.id}>
                      {c.name} · {campaignStage(c)} of {c.stages.length}{" "}
                      missions won
                    </li>
                  ))}
                </ul>
                {!!collisions.length && (
                  <label className="campaign-import-choice">
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                    />
                    Replace matching campaigns with the backup versions,
                    including their progress and saved tables.
                  </label>
                )}
                {warning && (
                  <label className="campaign-import-choice">
                    <input
                      type="checkbox"
                      checked={replaceUnreadable}
                      onChange={(e) => setReplaceUnreadable(e.target.checked)}
                    />
                    Replace the unreadable campaign library. Export its saved
                    data first if you need a copy.
                  </label>
                )}
                <button
                  className="primary-button"
                  disabled={!!warning && !replaceUnreadable}
                  onClick={() => {
                    setBackupError("");
                    try {
                      onImport(backup, replaceExisting, replaceUnreadable);
                      setBackup(null);
                      setImportMessage(
                        "Backup restored. Your campaigns are available below.",
                      );
                    } catch (e) {
                      setBackupError(
                        e instanceof Error
                          ? e.message
                          : "Unable to restore this backup.",
                      );
                    }
                  }}
                >
                  Restore backup
                </button>
              </div>
            )}
            {backupError && (
              <p role="alert" className="campaign-error">
                {backupError}
              </p>
            )}
            {importMessage && <p role="status">{importMessage}</p>}
          </details>
          {!campaigns.length && (
            <div className="campaign-panel">
              <h3>A story starts with a team.</h3>
              <p>
                Choose your heroes in Play, then create your first campaign
                here.
              </p>
            </div>
          )}
          {campaigns.map((c) => {
            const stage = campaignStage(c);
            const lost = c.official?.status === "lost";
            const complete = stage === c.stages.length || lost;
            const active = c.game && !["won", "lost"].includes(c.game.phase);
            const official = c.official;
            const gmw = official?.id === "gmw";
            const mts = official?.id === "mts";
            const sm = official?.id === "sm";
            const nec = official?.id === "next_evol";
            const mgcc = official?.id === "mut_gen";
            const aoac = official?.id === "aoa";
            const fnec = official?.id === "fne";
            const aosc = official?.id === "aos";
            const mojo = official?.id === "mojo";
            const mojoPending = mojo && !!official.pending;
            const mojoKey = `${c.id}:${c.attempts.length}`;
            const mojoChoice = fitMojoChoices(c, mojoChoices[mojoKey]);
            const aosChoice = aosChoices[c.id] || {};
            const aosMissing =
              aosc &&
              c.heroes.some(
                (_, i) =>
                  aosHealing(c, i) === "required" &&
                  !aosHealOptions(c, i, aosChoice.heal).includes(
                    aosChoice.heal?.[i] || "",
                  ),
              );
            const fneHeal = c.heroes.map((_, i) => fneHealing(c, i));
            const fneChoice = fneChoices[c.id] || {};
            const fneMissing =
              fnec &&
              (!fneChosenScenario(c, fneChoice) ||
                (official.flip &&
                  official.log.scenarios[fneChoice.flip || ""]?.status !==
                    "completed"));
            const aoaHeal = c.heroes.map((_, i) => aoaHealing(c, i));
            const aoaChoice = aoaChoices[c.id] || {};
            const mgcHeal = c.heroes.map((_, i) => mgcHealing(c, i));
            const mgcChoice = mgcChoices[c.id] || {};
            const mgcRoles = c.heroes.map(
              (_, i) =>
                mgcChoice.roles?.[i] ||
                (mgcc ? official.log.players[i].role : undefined),
            );
            const mgcRolesMissing =
              mgcc &&
              mgcNeedsRoles(c) &&
              (mgcRoles.some((r) => !r) ||
                new Set(mgcRoles).size !== mgcRoles.length);
            const necHeal = c.heroes.map((_, i) => necHealing(c, i));
            const necForced = necForcedScheme(c);
            const necOptions = necSchemeOptions(c);
            const necScheme = nec
              ? necForced ||
                (necOptions.includes(schemes[c.id]) ? schemes[c.id] : "")
              : undefined;
            const smHeal = c.heroes.map((_, i) => smHealing(c, i));
            const smPending = sm && !!official.pending?.length;
            const healing = c.heroes.map((_, i) => rorsHealing(c, i));
            const gmwHeal = c.heroes.map((_, i) => gmwHealing(c, i));
            const mtsHeal = c.heroes.map((_, i) => mtsHealing(c, i));
            const chosen = heal[mojo ? mojoKey : c.id] || [];
            const deckCards = c.heroes
              .map((_, i) => i)
              .filter((i) => campaignDeckNeedsCard(c, i));
            const pending = official?.id === "rors" && !!official.pending;
            const waiting =
              !active &&
              (pending || smPending || mojoPending || deckCards.length > 0);
            return (
              <article key={c.id} className="campaign-panel">
                <span className="small-label">
                  {lost
                    ? "CAMPAIGN LOST"
                    : complete
                      ? "CAMPAIGN COMPLETE"
                      : active
                        ? "MISSION IN PROGRESS"
                        : waiting
                          ? "CAMPAIGN LOG TO UPDATE"
                          : "READY FOR A MISSION"}
                </span>
                <h3>{c.name}</h3>
                {official && (
                  <p className="campaign-official">
                    {OFFICIAL_NAMES[official.id]} · official campaign
                    {official.expert ? " · expert campaign" : ""}
                  </p>
                )}
                {official?.status === "won" && (
                  <p role="status">
                    {mojo
                      ? "The heroes defeated Mojo and won all three scenarios!"
                      : aosc
                        ? "Baron Zemo is defeated and the mole is exposed: the heroes are exonerated and win the campaign!"
                        : fnec
                          ? "Kingpin is defeated: his empire crumbles, and the heroes win the campaign!"
                          : aoac
                            ? "Protect the Professor is defeated: the heroes save Professor X and win the campaign!"
                            : mgcc
                              ? "Magneto is defeated: the heroes win the campaign!"
                              : nec
                                ? "Stryfe is defeated: the heroes win the campaign!"
                                : sm
                                  ? "Venom Goblin is defeated: the heroes save New York and win the campaign!"
                                  : mts
                                    ? "Loki is defeated: the heroes win the campaign!"
                                    : gmw
                                      ? "Ronan the Accuser is defeated: the Guardians win the campaign!"
                                      : "Hydra is defeated: the heroes win the campaign!"}
                  </p>
                )}
                {lost && (
                  <p role="status">
                    {aosc
                      ? "The heroes are arrested by S.H.I.E.L.D. and convicted of their alleged crimes: the expert campaign is lost."
                      : fnec
                        ? "Kingpin keeps his grip on the city: the expert campaign is lost."
                        : aoac
                          ? "The heroes failed to save Professor X: the campaign is lost."
                          : mgcc
                            ? "Magneto rules the world with an iron fist: the campaign is lost."
                            : nec
                              ? "Stryfe escapes into the past: the expert campaign is lost."
                              : sm
                                ? "Venom Goblin takes control of New York City: the expert campaign is lost."
                                : mts
                                  ? "Loki exerts his rule over all the universe: the expert campaign is lost."
                                  : gmw
                                    ? "Ronan the Accuser claims the Power Stone: the expert campaign is lost."
                                    : "Red Skull conquers the world: the expert campaign is lost."}
                  </p>
                )}
                <p>
                  {c.heroes
                    .map((s) => HEROES.find((h) => h.id === s.heroId)?.name)
                    .join(" · ")}
                  <br />
                  {difficultyLabel(c.difficulty)}
                  {c.heroic ? ` · Heroic ${c.heroic}` : ""}
                </p>
                <label className="campaign-progress">
                  {fnec
                    ? `${stage} of ${c.stages.length} scenarios resolved`
                    : `${stage} of ${c.stages.length} missions won`}
                  <progress max={c.stages.length} value={stage} />
                </label>
                {fnec ? (
                  <ol className="campaign-route">
                    {c.stages.map((s, i) => {
                      const row = official.log.scenarios[s.villainId];
                      const current = active && c.game?.campaign?.stage === i;
                      const done =
                        row?.status ||
                        (s.villainId === FNE_KINGPIN &&
                          official.status === "won");
                      return (
                        <li key={i}>
                          <span>
                            {row?.status === "failed"
                              ? "✗"
                              : done
                                ? "✓"
                                : current
                                  ? "→"
                                  : "·"}
                          </span>{" "}
                          {VILLAINS.find((v) => v.id === s.villainId)?.name}
                          <small>
                            {row?.status === "completed"
                              ? "Completed"
                              : row?.status === "failed"
                                ? "Failed"
                                : done
                                  ? "Won"
                                  : current
                                    ? "Current"
                                    : s.villainId === FNE_KINGPIN
                                      ? "Final scenario"
                                      : `${row?.marks || 0} of 3 progress marks`}
                          </small>
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <ol className="campaign-route">
                    {c.stages.map((s, i) => (
                      <li key={i}>
                        <span>{i < stage ? "✓" : i === stage ? "→" : "·"}</span>{" "}
                        {VILLAINS.find((v) => v.id === s.villainId)?.name}
                        <small>
                          {i < stage
                            ? "Won"
                            : i === stage
                              ? "Current"
                              : "Locked"}
                        </small>
                      </li>
                    ))}
                  </ol>
                )}
                {!!c.attempts.length && (
                  <details>
                    <summary>
                      Journal · {c.attempts.length}{" "}
                      {c.attempts.length === 1 ? "attempt" : "attempts"}
                    </summary>
                    <ul className="campaign-journal">
                      {c.attempts.map((a) => (
                        <li key={a.missionId}>
                          {
                            VILLAINS.find(
                              (v) => v.id === c.stages[a.stage].villainId,
                            )?.name
                          }{" "}
                          · {a.outcome === "won" ? "Victory" : "Defeat"} · round{" "}
                          {a.round}
                          <small>
                            {new Date(a.finishedAt).toLocaleDateString()} · seed{" "}
                            {a.seed}
                          </small>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                {official?.id === "rors" && <RorsCampaignLog c={c} />}
                {gmw && <GmwCampaignLog c={c} />}
                {mts && <MtsCampaignLog c={c} />}
                {sm && <SmCampaignLog c={c} />}
                {nec && <NecCampaignLog c={c} />}
                {mgcc && <MgcCampaignLog c={c} />}
                {aoac && <AoaCampaignLog c={c} />}
                {fnec && <FneCampaignLog c={c} />}
                {aosc && <AosCampaignLog c={c} />}
                {mojo && <MojoCampaignLog c={c} />}
                {gmw && !active && !complete && (
                  <GmwMarket
                    key={`${c.id}:market:${c.attempts.length}`}
                    c={c}
                    onBuy={onBuyMarket}
                  />
                )}
                {official &&
                  !active &&
                  !complete &&
                  !mojoPending &&
                  !(gmw && official.expert) && (
                    <DeckUpdate
                      c={c}
                      teamLabel={teamLabel}
                      onUpdateDecks={onUpdateDecks}
                    />
                  )}
                {smPending && !active && (
                  <SmRewards
                    key={`${c.id}:${c.attempts.length}:${official.pending!.length}`}
                    c={c}
                    onSmReward={onSmReward}
                  />
                )}
                {pending && !active && (
                  <RorsRewards
                    key={`${c.id}:${c.attempts.length}`}
                    c={c}
                    onRewards={onRewards}
                  />
                )}
                {mojoPending && !active && (
                  <MojoRewards key={mojoKey} c={c} onRewards={onMojoRewards} />
                )}
                {!active &&
                  deckCards.map((seat) => (
                    <RorsDeckCard
                      key={`${c.id}:${seat}:${c.heroes[seat].deckCards.length}`}
                      c={c}
                      seat={seat}
                      onDeckCard={onDeckCard}
                    />
                  ))}
                {!active &&
                  !complete &&
                  !waiting &&
                  healing.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {healing.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}: add a random
                            obligation from Expert Campaign Set #{i + 1} to heal
                            to full
                            {h === "required"
                              ? " (defeated in the last scenario)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {!active && !complete && gmwHeal.some((h) => h !== "none") && (
                  <fieldset className="campaign-heal">
                    <legend>Before the next scenario</legend>
                    {gmwHeal.map((h, i) =>
                      h === "none" ? null : h === "free" ? (
                        <p key={i}>
                          {heroName(c.heroes[i].heroId)} was defeated and
                          rejoins at full hit points.
                        </p>
                      ) : (
                        <label key={i} className="campaign-import-choice">
                          <input
                            type="checkbox"
                            checked={!!chosen[i]}
                            onChange={(e) =>
                              setHeal((all) => {
                                const next = [...(all[c.id] || [])];
                                next[i] = e.target.checked;
                                return { ...all, [c.id]: next };
                              })
                            }
                          />
                          {heroName(c.heroes[i].heroId)}: spend 1 unit to heal
                          to full hit points
                        </label>
                      ),
                    )}
                  </fieldset>
                )}
                {!active && !complete && mtsHeal.some((h) => h !== "none") && (
                  <fieldset className="campaign-heal">
                    <legend>Before the next scenario</legend>
                    {mtsHeal.map((h, i) =>
                      h === "none" ? null : (
                        <label key={i} className="campaign-import-choice">
                          <input
                            type="checkbox"
                            checked={h === "required" || !!chosen[i]}
                            disabled={h === "required"}
                            onChange={(e) =>
                              setHeal((all) => {
                                const next = [...(all[c.id] || [])];
                                next[i] = e.target.checked;
                                return { ...all, [c.id]: next };
                              })
                            }
                          />
                          {heroName(c.heroes[i].heroId)}: place an acceleration
                          token on the main scheme to heal to full hit points
                          {h === "required"
                            ? " (defeated in the last scenario)"
                            : ""}
                        </label>
                      ),
                    )}
                  </fieldset>
                )}
                {!active &&
                  !complete &&
                  !waiting &&
                  smHeal.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {smHeal.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}: deal yourself{" "}
                            {SM_RESET_CARDS[stage]} facedown encounter{" "}
                            {SM_RESET_CARDS[stage] === 1 ? "card" : "cards"} to
                            reset to full hit points
                            {h === "required"
                              ? " (defeated in the last scenario)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {!active &&
                  !complete &&
                  !waiting &&
                  necHeal.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {necHeal.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}:{" "}
                            {stage % 2
                              ? "place an acceleration token on the main scheme"
                              : "deal yourself a facedown encounter card"}{" "}
                            to heal to full hit points
                            {h === "required"
                              ? " (defeated in the last scenario)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {!active &&
                  !complete &&
                  !waiting &&
                  mgcHeal.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {mgcHeal.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}: place an
                            acceleration token on the main scheme to heal to
                            full hit points
                            {h === "required"
                              ? " (defeated in the last scenario)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {!active &&
                  !complete &&
                  !waiting &&
                  aoaHeal.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {aoaHeal.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}: place 3 threat on
                            the mission side scheme to heal to full hit points
                            {h === "required"
                              ? " (defeated in the last scenario)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {!active &&
                  !complete &&
                  !waiting &&
                  fneHeal.some((h) => h !== "none") && (
                    <fieldset className="campaign-heal">
                      <legend>Before the next scenario</legend>
                      {fneHeal.map((h, i) =>
                        h === "none" ? null : (
                          <label key={i} className="campaign-import-choice">
                            <input
                              type="checkbox"
                              checked={h === "required" || !!chosen[i]}
                              disabled={h === "required"}
                              onChange={(e) =>
                                setHeal((all) => {
                                  const next = [...(all[c.id] || [])];
                                  next[i] = e.target.checked;
                                  return { ...all, [c.id]: next };
                                })
                              }
                            />
                            {heroName(c.heroes[i].heroId)}: deal yourself a
                            facedown encounter card to heal{" "}
                            {fneRecover(c.heroes[i].heroId)} damage (REC)
                            {h === "required"
                              ? " (defeated in the last game)"
                              : ""}
                          </label>
                        ),
                      )}
                    </fieldset>
                  )}
                {aosc && !active && !complete && !waiting && (
                  <AosHealing
                    c={c}
                    choices={aosChoice}
                    onChange={(next) =>
                      setAosChoices((all) => ({ ...all, [c.id]: next }))
                    }
                  />
                )}
                {mojo && !active && !complete && !waiting && (
                  <MojoSetup
                    c={c}
                    choices={mojoChoice}
                    onChange={(next) =>
                      setMojoChoices((all) => ({ ...all, [mojoKey]: next }))
                    }
                    heal={chosen}
                    onHeal={(next) =>
                      setHeal((all) => ({ ...all, [mojoKey]: next }))
                    }
                  />
                )}
                {fnec && !active && !complete && (
                  <FneSetup
                    c={c}
                    choices={fneChoice}
                    onChange={(next) =>
                      setFneChoices((all) => ({ ...all, [c.id]: next }))
                    }
                  />
                )}
                {aoac && !active && !complete && (
                  <AoaSetup
                    c={c}
                    choices={aoaChoice}
                    onChange={(next) =>
                      setAoaChoices((all) => ({ ...all, [c.id]: next }))
                    }
                  />
                )}
                {mgcc && !active && !complete && (
                  <MgcSetup
                    c={c}
                    choices={mgcChoice}
                    onChange={(next) =>
                      setMgcChoices((all) => ({ ...all, [c.id]: next }))
                    }
                  />
                )}
                {nec && !active && !complete && (
                  <label className="campaign-field">
                    Campaign player side scheme
                    <select
                      aria-label="Campaign player side scheme"
                      value={necScheme}
                      disabled={!!necForced}
                      onChange={(e) =>
                        setSchemes((all) => ({
                          ...all,
                          [c.id]: e.target.value,
                        }))
                      }
                    >
                      {!necForced && (
                        <option value="">Choose a player side scheme</option>
                      )}
                      {necOptions.map((code) => (
                        <option key={code} value={code}>
                          {cardName(code)} → {cardName(NEC_ENVIRONMENT[code])}
                        </option>
                      ))}
                    </select>
                    <small>
                      {necForced
                        ? "A lost scenario is replayed with the same player side scheme."
                        : "It does not count against the player side scheme limit; its encounter card joins the encounter deck for the rest of the campaign."}
                    </small>
                  </label>
                )}
                {gmw && !active && !complete && stage === 4 && (
                  <label className="campaign-import-choice">
                    <input
                      type="checkbox"
                      checked={!!kree[c.id]}
                      onChange={(e) =>
                        setKree((all) => ({ ...all, [c.id]: e.target.checked }))
                      }
                    />
                    Reveal the optional Kree Supremacy challenge against Ronan
                  </label>
                )}
                <label className="campaign-field">
                  Campaign notes
                  <textarea
                    key={`${c.id}:${c.notes}`}
                    maxLength={4000}
                    defaultValue={c.notes}
                    onBlur={(e) => onNotes(c.id, e.target.value)}
                    placeholder="Plans and memories for your next session"
                  />
                </label>
                <div className="campaign-row-actions">
                  {!complete && (
                    <button
                      className="primary-button"
                      disabled={
                        busy ||
                        !!warning ||
                        waiting ||
                        (nec && !active && !necScheme) ||
                        (!active && mgcRolesMissing) ||
                        (!active && fneMissing) ||
                        (!active && aosMissing)
                      }
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await onOpen(
                            c.id,
                            chosen,
                            !!kree[c.id],
                            necScheme,
                            mgcc
                              ? {
                                  ...mgcChoice,
                                  ...(mgcNeedsRoles(c)
                                    ? { roles: mgcRoles as MgcRole[] }
                                    : {}),
                                }
                              : undefined,
                            aoac ? aoaChoice : undefined,
                            fnec
                              ? {
                                  ...fneChoice,
                                  scenario: fneChosenScenario(c, fneChoice),
                                  ...(fneChoice.villain
                                    ? {}
                                    : { villain: undefined }),
                                }
                              : undefined,
                            aosc ? aosChoice : undefined,
                            mojo ? mojoChoice : undefined,
                          );
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {active
                        ? `Resume mission · round ${c.game!.round}`
                        : fnec
                          ? c.attempts.length
                            ? "Start next mission"
                            : "Start campaign"
                          : c.game?.phase === "lost"
                            ? "Retry mission"
                            : stage > 0
                              ? "Start next mission"
                              : "Start campaign"}
                    </button>
                  )}
                  <button
                    className="secondary-button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete “${c.name}” and its saved campaign table?`,
                        )
                      )
                        onDelete(c.id);
                    }}
                  >
                    Delete campaign
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
