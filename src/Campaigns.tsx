import { useMemo, useRef, useState } from "react";
import { HEROES, VILLAINS, card, scenarioModules } from "./game/cards";
import {
  CAMPAIGNS_KEY,
  CAMPAIGN_LIMIT,
  CAMPAIGN_BACKUP_BYTES,
  RORS_CAMPAIGN_VILLAINS,
  campaignStage,
  defaultCampaignStage,
  parseCampaignBackup,
  rorsDeckCardOptions,
  rorsDeckNeedsCard,
  rorsHealing,
} from "./campaigns";
import { RORS_BASIC_UPGRADES, RORS_TECH_UPGRADES } from "./game/rors-campaign";
import type { Campaign, CampaignStage } from "./campaigns";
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

/** The Rise of Red Skull's campaign log (the rulebook's back cover). */
function RorsCampaignLog({ c }: { c: Campaign }) {
  const o = c.official!;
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
  const o = c.official!;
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
  const options = useMemo(() => rorsDeckCardOptions(c, seat), [c, seat]);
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
        An ally removed from the campaign leaves this deck below its minimum
        size. Add a card to the deck.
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

export function Campaigns({
  campaigns,
  teamLabel,
  difficulty,
  warning,
  onCreate,
  onOpen,
  onDelete,
  onNotes,
  onBack,
  onImport,
  onRewards,
  onDeckCard,
  onUpdateDecks,
}: {
  campaigns: Campaign[];
  teamLabel: string;
  difficulty: string;
  warning: string;
  onCreate: (
    name: string,
    stages: CampaignStage[],
    official?: { id: "rors"; expert: boolean },
  ) => boolean;
  onOpen: (id: string, heal?: boolean[]) => Promise<void>;
  onRewards: (id: string, choices: RewardChoices) => void;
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
  const [rules, setRules] = useState<"custom" | "rors">("custom");
  const [expertCampaign, setExpertCampaign] = useState(false);
  const [heal, setHeal] = useState<Record<string, boolean[]>>({});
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
      <header className="campaign-heading">
        <div>
          <span className="small-label">YOUR NEXT CHAPTER</span>
          <h1>Campaigns</h1>
        </div>
        <button className="secondary-button" onClick={onBack}>
          Choose team & decks
        </button>
      </header>
      <p>
        Build a sequence of standalone missions with the same heroes and decks.
        Win to advance, retry after a defeat, and resume your table at any time.
      </p>
      <p className="campaign-help">
        Saved on this device, including when signed in. A standalone sequence
        starts each mission fresh. The Rise of Red Skull can also be played with
        its official campaign rules: the campaign log, its rewards and the
        expert campaign's carry-over.
      </p>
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
                    stages,
                    rules === "rors"
                      ? { id: "rors", expert: expertCampaign }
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
                  const value = e.target.value as "custom" | "rors";
                  setRules(value);
                  if (value === "rors")
                    setStages(RORS_CAMPAIGN_VILLAINS.map(defaultCampaignStage));
                }}
              >
                <option value="custom">Standalone mission sequence</option>
                <option value="rors">
                  The Rise of Red Skull · official campaign
                </option>
              </select>
            </label>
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
            <label className="campaign-field" hidden={rules === "rors"}>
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
                      presets[e.target.value].map(defaultCampaignStage),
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
              {stages.map((stage, i) => (
                <li key={i}>
                  <label className="campaign-field">
                    Mission {i + 1}
                    <select
                      aria-label={`Mission ${i + 1} scenario`}
                      disabled={rules === "rors"}
                      value={stage.villainId}
                      onChange={(e) =>
                        update(i, defaultCampaignStage(e.target.value))
                      }
                    >
                      {VILLAINS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {stage.modules.map((id, slot) => (
                    <label key={slot} className="campaign-field">
                      Modular set {stage.modules.length > 1 ? slot + 1 : ""}
                      <select
                        aria-label={`Mission ${i + 1} modular set ${slot + 1}`}
                        value={id}
                        onChange={(e) => {
                          const modules = [...stage.modules];
                          const other = modules.indexOf(e.target.value);
                          if (other >= 0) modules[other] = modules[slot];
                          modules[slot] = e.target.value;
                          update(i, { ...stage, modules });
                        }}
                      >
                        {scenarioModules(stage.villainId).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <div
                    className="campaign-row-actions"
                    hidden={rules === "rors"}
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
                hidden={rules === "rors"}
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
            const healing = c.heroes.map((_, i) => rorsHealing(c, i));
            const chosen = heal[c.id] || [];
            const deckCards = c.heroes
              .map((_, i) => i)
              .filter((i) => rorsDeckNeedsCard(c, i));
            const waiting =
              !active && (!!c.official?.pending || deckCards.length > 0);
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
                {c.official && (
                  <p className="campaign-official">
                    The Rise of Red Skull · official campaign
                    {c.official.expert ? " · expert campaign" : ""}
                  </p>
                )}
                {c.official?.status === "won" && (
                  <p role="status">
                    Hydra is defeated: the heroes win the campaign!
                  </p>
                )}
                {lost && (
                  <p role="status">
                    Red Skull conquers the world: the expert campaign is lost.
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
                  {stage} of {c.stages.length} missions won
                  <progress max={c.stages.length} value={stage} />
                </label>
                <ol className="campaign-route">
                  {c.stages.map((s, i) => (
                    <li key={i}>
                      <span>{i < stage ? "✓" : i === stage ? "→" : "·"}</span>{" "}
                      {VILLAINS.find((v) => v.id === s.villainId)?.name}
                      <small>
                        {i < stage ? "Won" : i === stage ? "Current" : "Locked"}
                      </small>
                    </li>
                  ))}
                </ol>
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
                {c.official && <RorsCampaignLog c={c} />}
                {c.official && !active && !complete && (
                  <DeckUpdate
                    c={c}
                    teamLabel={teamLabel}
                    onUpdateDecks={onUpdateDecks}
                  />
                )}
                {c.official?.pending && !active && (
                  <RorsRewards
                    key={`${c.id}:${c.attempts.length}`}
                    c={c}
                    onRewards={onRewards}
                  />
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
                      disabled={busy || !!warning || waiting}
                      onClick={async () => {
                        setBusy(true);
                        try {
                          await onOpen(c.id, chosen);
                        } finally {
                          setBusy(false);
                        }
                      }}
                    >
                      {active
                        ? `Resume mission · round ${c.game!.round}`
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
