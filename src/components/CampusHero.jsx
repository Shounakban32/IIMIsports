import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { homeStats, institute, sports } from "../data";
import { confetti, prefersStill } from "../motion";
import Icon from "./Icon";
import Scoreboard from "./Scoreboard";

const CODES = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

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

function Joystick({ onMove }) {
  const pad = useRef(null);
  const [knob, setKnob] = useState([0, 0]);

  const track = (e) => {
    const r = pad.current.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * 2 - 1;
    let y = ((e.clientY - r.top) / r.height) * 2 - 1;
    const d = Math.hypot(x, y);
    if (d > 1) {
      x /= d;
      y /= d;
    }
    setKnob([x, y]);
    onMove(x, y, d > 0.92);
  };
  const stop = () => {
    setKnob([0, 0]);
    onMove(0, 0);
  };

  return (
    <div
      ref={pad}
      className="joystick"
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        track(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && track(e)}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <i style={{ transform: `translate(${knob[0] * 32}px, ${knob[1] * 32}px)` }} />
    </div>
  );
}

function GroundCard({ sport }) {
  return (
    <div key={sport.slug} className="campus-card">
      <h2 className="text-3xl font-extrabold sm:text-4xl">{sport.name}</h2>
      <dl className="mt-2 text-sm sm:mt-3">
        {sport.champions.map((c) => (
          <div key={c.id} className="flex items-baseline justify-between gap-6 border-t border-white/20 py-1.5">
            <dt className="text-white/80">
              {{ Men: "Men's league champions", Women: "Women's league champions" }[
                c.sport.replace(sport.name, "").trim()
              ] || "League champions"}
            </dt>
            <dd className="font-display text-lg font-extrabold text-gold">{c.winner}</dd>
          </div>
        ))}
      </dl>
      <Link
        to={`/sports?sport=${sport.slug}`}
        className="mt-3 inline-block rounded-md bg-gold px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:brightness-110"
      >
        Open the {sport.name.toLowerCase()} page
      </Link>
    </div>
  );
}

export default function CampusHero() {
  const canvas = useRef(null);
  const section = useRef(null);
  const world = useRef(null);
  const drag = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [walking, setWalking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ground, setGround] = useState(null);
  const [visits, setVisits] = useState(0);
  const [still] = useState(prefersStill);
  const sport = sports.find((s) => s.slug === ground);

  useEffect(() => {
    let gone = false;
    // The place names are painted on canvas, so the typeface has to be in first.
    Promise.all([
      import("../arena/world.js"),
      Promise.race([
        document.fonts?.load("800 58px 'Archivo Variable'"),
        new Promise((r) => window.setTimeout(r, 1500)),
      ]).catch(() => {}),
    ])
      .then(([{ createWorld }]) => {
        if (gone || !canvas.current) return;
        world.current = createWorld(canvas.current, {
          still,
          onGround: setGround,
          onEnter: setWalking,
          onVisit: (count) => {
            setVisits(count);
            if (count === sports.length) confetti(window.innerWidth / 2, window.innerHeight * 0.5);
          },
        });
        setReady(true);
      })
      .catch(() => setFailed(true));

    return () => {
      gone = true;
      world.current?.dispose();
      world.current = null;
    };
  }, [still]);

  const play = useCallback((value) => {
    world.current?.setPaused(!value);
    setPaused(!value);
  }, []);

  const enter = useCallback(() => {
    play(true);
    world.current?.enter();
    section.current?.scrollIntoView({ behavior: prefersStill() ? "auto" : "smooth", block: "start" });
  }, [play]);

  const travel = (slug) => {
    play(true);
    world.current?.goTo(slug);
    section.current?.scrollIntoView({ behavior: prefersStill() ? "auto" : "smooth", block: "start" });
  };

  useEffect(() => {
    const held = new Set();
    let sprint = false;

    const onScreen = () => {
      const r = section.current?.getBoundingClientRect();
      return r && r.bottom > window.innerHeight * 0.35 && r.top < window.innerHeight * 0.65;
    };
    const steer = () => {
      let x = 0;
      let z = 0;
      held.forEach((code) => {
        x += CODES[code][0];
        z += CODES[code][1];
      });
      world.current?.steer(Math.sign(x), Math.sign(z), sprint);
    };
    const release = () => {
      held.clear();
      sprint = false;
      steer();
    };

    const down = (e) => {
      const w = world.current;
      if (!w || e.ctrlKey || e.metaKey || e.altKey || !onScreen()) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable], dialog")) return;
      const inside = w.mode === "walk";
      if (e.code === "Escape" && inside) {
        release();
        w.leave();
        return;
      }
      if (e.key === "Shift") {
        sprint = true;
        steer();
        return;
      }
      if (e.code === "Space" && inside && !e.target.closest?.("a, button")) {
        e.preventDefault();
        w.jump();
        return;
      }
      if (!CODES[e.code]) return;
      // Arrow keys keep scrolling the page until the visitor has stepped inside.
      if (!inside) {
        if (e.code.startsWith("Arrow")) return;
        enter();
      }
      e.preventDefault();
      held.add(e.code);
      steer();
    };
    const up = (e) => {
      if (e.key === "Shift") sprint = false;
      held.delete(e.code);
      steer();
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", release);
    };
  }, [enter]);

  const pointerDown = (e) => {
    drag.current = { x: e.clientX, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const pointerMove = (e) => {
    const d = drag.current;
    if (!d || !walking) return;
    const dx = e.clientX - d.x;
    drag.current = { x: e.clientX, moved: d.moved + Math.abs(dx) };
    if (drag.current.moved > 6) world.current?.turnBy(dx);
  };
  const pointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved > 6) return;
    if (!walking) {
      enter();
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    world.current?.walkTo(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  };

  return (
    <>
      <section ref={section} className={`arena campus ${walking ? "is-walking" : ""}`} aria-label="Sports campus">
        <canvas
          ref={canvas}
          className="arena-canvas"
          aria-hidden="true"
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
        />
        <div className="arena-shade" />

        <div className="campus-intro" inert={walking}>
          <h1 className="arena-title">
            {headlineLines(institute.hero?.headline || "Building Excellence Through Sport").map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <p className="mt-5 max-w-md text-base text-white/90 sm:text-lg">{institute.hero?.subheading}</p>
          <div className="pointer-events-auto mt-6 flex w-fit flex-wrap gap-3">
            {!failed && (
              <button
                type="button"
                disabled={!ready}
                onClick={enter}
                className="rounded-md bg-gold px-6 py-3 font-bold text-brand-700 transition hover:brightness-110 active:scale-95 disabled:cursor-wait disabled:opacity-70"
              >
                {ready ? "Walk the campus" : "Opening the campus…"}
              </button>
            )}
            <Link
              to="/events"
              className="rounded-md bg-night/60 px-6 py-3 font-bold text-white ring-1 ring-white/50 transition hover:bg-white hover:text-brand active:scale-95"
            >
              See the events
            </Link>
          </div>
        </div>

        {walking && (
          <>
            <div className="campus-top">
              <p className="rounded-md bg-night/80 px-3 py-2 text-sm font-semibold">
                {visits === sports.length
                  ? "You have visited every ground"
                  : `${visits} of ${sports.length} grounds visited`}
              </p>
              <button
                type="button"
                onClick={() => world.current?.leave()}
                className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-night/80 px-3 py-2 text-sm font-semibold transition hover:bg-white hover:text-brand"
              >
                <Icon name="close" className="h-4 w-4" />
                Leave
              </button>
            </div>
            {sport && <GroundCard sport={sport} />}
            <div className="campus-touch">
              <Joystick onMove={(x, z, sprint) => world.current?.steer(x, z, sprint)} />
              <button type="button" className="jump-button" onClick={() => world.current?.jump()}>
                Jump
              </button>
            </div>
          </>
        )}
        <p className="sr-only" role="status">
          {sport ? `You are at the ${sport.name} ground` : ""}
        </p>

        {ready && (
          <div className="campus-bar">
            <div role="group" aria-label="Run to a ground" className="scrollbar-thin flex min-w-0 gap-1 overflow-x-auto pb-1">
              {sports.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  aria-pressed={ground === s.slug}
                  onClick={() => travel(s.slug)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition ${
                    ground === s.slug ? "bg-white text-brand" : "bg-night/75 text-white/90 hover:bg-night hover:text-white"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => play(paused)}
              aria-label={paused ? "Play the campus" : "Pause the campus"}
              className="mb-1 shrink-0 rounded-md bg-night/75 p-2 transition hover:bg-night"
            >
              <Icon name={paused ? "play" : "pause"} className="h-5 w-5" />
            </button>
            <p className="campus-keys">
              {walking ? "WASD or arrows to move, Shift to sprint, Space to jump, click to walk" : "Choose a sport to run there"}
            </p>
          </div>
        )}
      </section>

      <Scoreboard items={homeStats} />
    </>
  );
}
