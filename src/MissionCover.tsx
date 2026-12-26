import { useEffect, useState, type CSSProperties } from "react";
import {
  BookOpen,
  CalendarBlank,
  CaretDown,
  Cards,
  DiceFive,
  Play,
  Shield,
  SlidersHorizontal,
  Sword,
  Users,
} from "@phosphor-icons/react";
import { imageFor } from "./game/cards";
import { jumpToRegion } from "./jump-to-region";
import { CityScene } from "./CityScene";

type Contender = { name: string; code: string };

function CoverCard({
  card,
  onInspect,
}: {
  card: Contender;
  onInspect: (code: string) => void;
}) {
  return (
    <button
      className="cover-card"
      onClick={() => onInspect(card.code)}
      aria-label={`Inspect ${card.name} card`}
      title={`Inspect ${card.name}`}
    >
      <img
        key={card.code}
        src={imageFor(card.code)}
        alt=""
        width={300}
        height={419}
        fetchPriority="high"
      />
    </button>
  );
}

/** Keep setup actions in reach between the two launch buttons. */
function SetupShortcuts({
  hero,
  villain,
  aspect,
  difficulty,
  blocked,
  onPlay,
}: {
  hero: Contender;
  villain: Contender;
  aspect: string;
  difficulty: string;
  blocked: boolean;
  onPlay: () => void;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const cover = document.querySelector(".hero-banner")!;
    const launch = document.getElementById("start-btn")!;
    const sync = () =>
      setVisible(
        cover.getBoundingClientRect().bottom <= 0 &&
          launch.getBoundingClientRect().bottom > innerHeight,
      );
    const observer = new ResizeObserver(sync);
    observer.observe(document.getElementById("main-content")!);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  if (!visible) return null;
  return (
    <nav className="setup-dock" aria-label="Mission shortcuts">
      {[
        {
          id: "hero-setup",
          label: "Hero",
          detail: hero.name,
          icon: Users,
          code: hero.code,
        },
        { id: "aspect-setup", label: "Aspect", detail: aspect, icon: Cards },
        {
          id: "scenario-setup",
          label: "Villain",
          detail: villain.name,
          icon: Sword,
          code: villain.code,
        },
        {
          id: "mission-settings",
          label: "Settings",
          detail: difficulty,
          icon: SlidersHorizontal,
        },
      ].map(({ id, label, detail, icon: Icon, code }) => (
        <button
          key={id}
          onClick={() => jumpToRegion(id)}
          aria-label={`${label} · ${detail}`}
        >
          {code && (
            <span className="dock-face">
              <img src={imageFor(code)} alt="" />
            </span>
          )}
          <Icon size={22} weight="fill" aria-hidden="true" />
          <span>
            <small>{label}</small>
            <b>{detail}</b>
          </span>
        </button>
      ))}
      <button
        className="dock-play"
        onClick={onPlay}
        disabled={blocked}
        aria-label="Play this setup"
      >
        <Play weight="fill" size={18} /> Play
      </button>
    </nav>
  );
}

export function MissionCover({
  hero,
  villain,
  teamSize,
  aspect,
  difficulty,
  daily,
  blocked,
  onPlay,
  onInspect,
  onDaily,
  onShuffle,
  onTutorial,
  onCompetitive,
}: {
  hero: Contender;
  villain: Contender;
  teamSize: number;
  aspect: string;
  difficulty: string;
  daily: boolean;
  blocked: boolean;
  onPlay: () => void;
  onInspect: (code: string) => void;
  onDaily: () => void;
  onShuffle: () => void;
  onTutorial: () => void;
  onCompetitive: () => void;
}) {
  const lead = teamSize === 1 ? hero.name : `${hero.name} +${teamSize - 1}`;
  const longest = Math.max(lead.length, villain.name.length + 3);
  return (
    <>
      <section className="hero-banner" aria-label="Mission preview">
        <CityScene name="golden-hour" />
        <div className="cover-inner">
          <div className="cover-brief">
            <span className="cover-label">
              {daily
                ? "Daily seed"
                : teamSize === 1
                  ? "Solo mission"
                  : "Team mission"}
            </span>
            <h1
              aria-live="polite"
              aria-atomic="true"
              style={
                {
                  "--title-size": `${Math.min(16.5, 184 / longest)}cqi`,
                } as CSSProperties
              }
            >
              <span>{lead}</span>
              <span className="cover-opponent">
                <em>vs</em> {villain.name}
              </span>
            </h1>
            <div className="cover-details">
              <button
                onClick={() => jumpToRegion("hero-setup")}
                aria-label="Jump to hero selection"
                title="Choose a hero"
              >
                <Users size={18} weight="fill" />{" "}
                {teamSize === 1 ? "1 hero" : `${teamSize} heroes`}
              </button>
              <button
                onClick={() => jumpToRegion("aspect-setup")}
                aria-label="Jump to aspect selection"
                title="Change aspect"
              >
                <Cards size={18} weight="fill" /> {aspect}
              </button>
              <button
                onClick={() => jumpToRegion("mission-settings")}
                aria-label="Jump to scenario settings"
                title="Mission settings"
              >
                <Shield size={17} weight="fill" /> {difficulty}
              </button>
            </div>
            <div className="cover-actions">
              <button
                className="cover-play"
                onClick={onPlay}
                disabled={blocked}
              >
                <Play size={20} weight="fill" /> Play now
              </button>
              <button
                className="cover-customize"
                onClick={() => jumpToRegion("mission-setup")}
              >
                Customize <CaretDown size={16} weight="bold" />
              </button>
            </div>
            {blocked && <p>Reduce starting captures in mission settings.</p>}
          </div>
          <div className="cover-duel">
            <CoverCard card={hero} onInspect={onInspect} />
            <CoverCard card={villain} onInspect={onInspect} />
          </div>
        </div>
      </section>
      <div
        className="quick-modes"
        role="group"
        aria-label="Quick setup and game modes"
      >
        <button
          onClick={onShuffle}
          title="Randomize this seat, villain and modular set"
        >
          <DiceFive weight="fill" /> Surprise me
        </button>
        <button onClick={onDaily} title="Load today's solo matchup and seed">
          <CalendarBlank weight="fill" /> Daily mission
        </button>
        <button
          onClick={onCompetitive}
          aria-label="Competitive match (Civil War)"
        >
          <Sword weight="fill" /> Competitive match
        </button>
        <button onClick={onTutorial} title="Guided tutorial">
          <BookOpen weight="fill" /> Play your first mission
        </button>
      </div>
      <SetupShortcuts
        hero={{ ...hero, name: lead }}
        villain={villain}
        aspect={aspect}
        difficulty={difficulty}
        blocked={blocked}
        onPlay={onPlay}
      />
    </>
  );
}
