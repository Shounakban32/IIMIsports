import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { homeStats, institute } from "../data";
import { courts } from "../arena/courts";
import { prefersStill } from "../motion";
import Icon from "./Icon";
import Scoreboard from "./Scoreboard";

const SPORTS = ["football", "basketball", "cricket", "tennis", "volleyball"];

// Breaks the headline into short lines so the big type never wraps mid-phrase.
function headlineLines(text) {
  const lines = [];
  text.split(" ").forEach((word) => {
    const line = lines[lines.length - 1];
    if (line && `${line} ${word}`.length <= 13) lines[lines.length - 1] = `${line} ${word}`;
    else lines.push(word);
  });
  return lines;
}

export default function Hero() {
  const canvas = useRef(null);
  const title = useRef(null);
  const arena = useRef(null);
  const drag = useRef(null);
  const [sport, setSport] = useState("football");
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(false);
  const [still] = useState(prefersStill);

  useEffect(() => {
    let gone = false;
    import("../arena/scene.js")
      .then(({ createArena }) => {
        if (gone || !canvas.current) return;
        arena.current = createArena(canvas.current, {
          still,
          onSport: setSport,
          // The headline takes the hit with the ball: wider and flatter, then back.
          onImpact: () =>
            title.current?.animate(
              [
                { fontStretch: "88%", transform: "scaleY(1)" },
                { fontStretch: "116%", transform: "scaleY(0.88)", offset: 0.18 },
                { fontStretch: "82%", transform: "scaleY(1.04)", offset: 0.5 },
                { fontStretch: "88%", transform: "scaleY(1)" },
              ],
              { duration: 620, easing: "ease-out" },
            ),
        });
        setLive(true);
      })
      .catch(() => {
        // No WebGL: the headline and navigation still work on the plain backdrop.
      });

    return () => {
      gone = true;
      arena.current?.dispose();
      arena.current = null;
    };
  }, [still]);

  const down = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    drag.current = { x: e.clientX, y: e.clientY, moved: d.moved + Math.abs(dx) + Math.abs(dy) };
    arena.current?.spinBy(dx, dy);
  };

  const up = () => {
    if (drag.current && drag.current.moved < 8) arena.current?.smash();
    drag.current = null;
  };

  return (
    <>
      <section className="arena">
        <canvas
          ref={canvas}
          className="arena-canvas"
          aria-hidden="true"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={() => {
            drag.current = null;
          }}
        />
        <div className="arena-shade" />

        <div className="pointer-events-none mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pb-6 pt-10 sm:px-6 md:justify-center lg:px-8">
          <h1 ref={title} className="arena-title">
            {headlineLines(institute.hero?.headline || "Building Excellence Through Sport").map(
              (line) => (
                <span key={line}>{line} </span>
              ),
            )}
          </h1>

          <p className="mt-5 max-w-md text-base text-white/85 sm:text-lg">
            {institute.hero?.subheading}
          </p>

          <div className="pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            <Link
              to="/events"
              className="rounded-md bg-gold px-6 py-3 font-bold text-brand-700 transition hover:brightness-110 active:scale-95"
            >
              See the events
            </Link>
            <Link
              to="/sports"
              className="rounded-md bg-night/50 px-6 py-3 font-bold text-white ring-1 ring-white/50 transition hover:bg-white hover:text-brand active:scale-95"
            >
              Find your sport
            </Link>
          </div>
        </div>

        {live && (
          <div className="mx-auto flex w-full max-w-7xl items-center gap-1 px-4 pb-5 sm:px-6 lg:px-8">
            <div role="group" aria-label="Change the ball" className="flex gap-1">
              {SPORTS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={sport === key}
                  onClick={() => arena.current?.setSport(key)}
                  className={`rounded-md px-2 py-2.5 text-[0.7rem] font-semibold transition sm:px-3 sm:text-sm ${
                    sport === key
                      ? "bg-white text-brand"
                      : "bg-night/50 text-white/85 hover:bg-night hover:text-white"
                  }`}
                >
                  {courts[key].label}
                </button>
              ))}
            </div>

            {!still && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    arena.current?.setPaused(!paused);
                    setPaused(!paused);
                  }}
                  aria-label={paused ? "Play the animation" : "Pause the animation"}
                  className="rounded-md bg-night/50 p-2 text-white/85 transition hover:bg-night hover:text-white"
                >
                  <Icon name={paused ? "play" : "pause"} className="h-5 w-5" />
                </button>
                <p className="ml-auto hidden text-sm text-white/75 lg:block">
                  Drag the ball to spin it, or click to smash it.
                </p>
              </>
            )}
          </div>
        )}
      </section>

      <Scoreboard items={homeStats} />
    </>
  );
}
