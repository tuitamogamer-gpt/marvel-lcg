import type { CSSProperties } from "react";
import {
  BookOpen,
  CalendarBlank,
  CaretDown,
  Cards,
  DiceFive,
  Play,
  Shield,
  Sword,
  Users,
} from "@phosphor-icons/react";
import { imageFor } from "./game/cards";
import { jumpToRegion } from "./jump-to-region";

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
        src={imageFor(card.code)}
        alt=""
        width={300}
        height={419}
        fetchPriority="high"
      />
    </button>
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
    </>
  );
}
