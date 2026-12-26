import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, Pause, Play } from "@phosphor-icons/react";

type Scene =
  "golden-hour" | "daybreak" | "red-storm" | "operations-room" | "trophy-room";

/** The print is always present. A short silent clip can play over it once. */
export function CityScene({ name }: { name: Scene }) {
  const cover = name === "golden-hour";
  const scene = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<
    "loading" | "playing" | "paused" | "ended" | "failed"
  >("loading");

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const network = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const sync = () => {
      setEnabled(navigator.onLine && !network?.saveData && !motion.matches);
      setState("loading");
    };
    sync();
    motion.addEventListener("change", sync);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(scene.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  useEffect(() => {
    const clip = video.current;
    if (!clip || state === "ended" || state === "failed") return;
    if (!visible || state === "paused") {
      clip.pause();
      return;
    }
    let cancelled = false;
    clip.play().catch(() => {
      if (!cancelled) setState("failed");
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, visible, state]);

  const label =
    state === "playing"
      ? "Pause animation"
      : state === "paused"
        ? "Continue animation"
        : "Replay animation";
  return (
    <div className="city-scene" ref={scene}>
      <img src={`/art/${name}.webp`} fetchPriority="high" alt="" />
      {enabled && state !== "failed" && (
        <video
          ref={video}
          className={state === "playing" || state === "paused" ? "on-air" : ""}
          src={`/motion/${name}.mp4`}
          muted
          playsInline
          aria-hidden="true"
          disablePictureInPicture
          preload="none"
          onPlaying={() => setState("playing")}
          onError={() => setState("failed")}
          onEnded={() => setState("ended")}
        />
      )}
      {cover && enabled && state !== "failed" && state !== "loading" && (
        <button
          className="scene-playback"
          onClick={() => setState(state === "playing" ? "paused" : "playing")}
          aria-label={label}
          title={label}
        >
          {state === "ended" ? (
            <ArrowCounterClockwise weight="bold" />
          ) : state === "paused" ? (
            <Play weight="fill" />
          ) : (
            <Pause weight="fill" />
          )}
        </button>
      )}
    </div>
  );
}
