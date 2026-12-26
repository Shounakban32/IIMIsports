import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { GAMES, medalFor } from "../arena/rules";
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

const MEDAL = { gold: "#f5b301", silver: "#d3dcf2", bronze: "#cd7f45" };
const STORE = "iimi-campus-medals";

function readBest() {
  try {
    return JSON.parse(window.localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
}

function MedalDot({ medal }) {
  if (!medal) return null;
  return (
    <i
      className="inline-block h-3 w-3 shrink-0 rounded-full ring-1 ring-black/30"
      style={{ background: MEDAL[medal] }}
      title={`${medal} medal`}
    />
  );
}

const ordinal = (n) => ["", "1st", "2nd", "3rd"][n] || `${n}th`;
const result = (slug, score) =>
  slug === "swimming" ? `${ordinal(score)} place` : `${score} ${GAMES[slug].unit}`;

function GroundCard({ sport, best, onPlay }) {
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
        {best && (
          <div className="flex items-center justify-between gap-6 border-t border-white/20 py-1.5">
            <dt className="text-white/80">Your best</dt>
            <dd className="flex items-center gap-2 font-semibold">
              <MedalDot medal={best.medal} />
              {result(sport.slug, best.score)}
            </dd>
          </div>
        )}
      </dl>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPlay}
          className="rounded-md bg-gold px-5 py-2.5 text-sm font-bold text-brand-700 transition hover:brightness-110 active:scale-95"
        >
          Play<span className="campus-key"> (E)</span>
        </button>
        <Link
          to={`/sports?sport=${sport.slug}`}
          className="rounded-md px-3 py-2.5 text-sm font-semibold ring-1 ring-white/40 transition hover:bg-white hover:text-brand"
        >
          {sport.name} page
        </Link>
      </div>
    </div>
  );
}

function GamePanel({ slug, game, onStart, onClose }) {
  const rules = GAMES[slug];
  const done = game.phase === "done";
  const { low } = rules;
  return (
    <div className="game-panel" role="dialog" aria-label={rules.title}>
      {done ? (
        <>
          <p className="text-white/80">{rules.title}</p>
          <p className="font-display text-5xl font-extrabold text-gold">{result(slug, game.score)}</p>
          <p className="mt-2 flex items-center justify-center gap-2 text-lg font-semibold">
            <MedalDot medal={game.medal} />
            {game.medal
              ? `${game.medal[0].toUpperCase()}${game.medal.slice(1)} medal`
              : `${low ? "Finish in the top three" : `${rules.medals[0]} ${rules.unit}`} for bronze`}
          </p>
        </>
      ) : (
        <>
          <h2 className="text-3xl font-extrabold sm:text-4xl">{rules.title}</h2>
          <p className="mx-auto mt-3 max-w-sm text-white/90">{rules.how}</p>
          <p className="game-controls">
            {rules.choices
              ? "Click a move, or press 1, 2 or 3"
              : rules.strokes
                ? "A and D, or the left and right arrows"
                : rules.free
                  ? "WASD or the arrow keys to run"
                  : rules.move
                    ? "A and D to move, Space to play"
                    : "Space or click to play"}
          </p>
        </>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onStart}
          className="rounded-md bg-gold px-6 py-3 font-bold text-brand-700 transition hover:brightness-110 active:scale-95"
        >
          {done ? "Play again" : "Start"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-5 py-3 font-semibold ring-1 ring-white/40 transition hover:bg-white hover:text-brand"
        >
          Back to the ground
        </button>
      </div>
    </div>
  );
}

function GameHud({ slug, game, meter, world }) {
  const rules = GAMES[slug];
  const count = { football: 5, basketball: 5, volleyball: 5, frisbee: 5, snooker: 5, cricket: 6, throwball: 8, chess: 3 }[slug];
  return (
    <>
      <div className="game-score">
        <p className="font-display text-3xl font-extrabold text-gold sm:text-4xl">
          {slug === "swimming" ? ordinal(game.place || 6) : game.score}
          <span className="ml-1.5 text-base font-semibold text-white">{slug === "swimming" ? "place" : rules.unit}</span>
        </p>
        {count && (
          <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <i
                key={i}
                className={`h-2.5 w-5 rounded-sm ${
                  game.marks[i] === undefined ? "bg-white/25" : game.marks[i] ? "bg-gold" : "bg-[#e0463a]"
                }`}
              />
            ))}
          </div>
        )}
        {game.lives !== null && (
          <p className="mt-1 text-sm">{game.lives === 1 ? "1 life left" : `${game.lives} lives left`}</p>
        )}
      </div>

      {game.message && (
        <p key={game.stamp} className={`game-call ${game.good ? "" : "is-bad"}`} role="status">
          {game.message}
        </p>
      )}

      <div ref={meter} className="game-meter" aria-hidden="true">
        <b />
        <i />
      </div>

      {game.options && (
        <div className="game-options">
          {game.options.map((label, i) => (
            <button key={label} type="button" onClick={() => world.current?.choose(i)}>
              <span>{i + 1}</span>
              {label}
            </button>
          ))}
        </div>
      )}

      {rules.strokes && (
        <div className="game-strokes">
          {[-1, 1].map((side) => (
            <button
              key={side}
              type="button"
              onPointerDown={() => world.current?.steer(side, 0)}
              onPointerUp={() => world.current?.steer(0, 0)}
              onPointerCancel={() => world.current?.steer(0, 0)}
            >
              {side < 0 ? "Left" : "Right"}
            </button>
          ))}
        </div>
      )}

      {(rules.move || rules.action) && (
        <div className="campus-touch">
          {rules.move ? <Joystick onMove={(x, z) => world.current?.steer(x, z)} /> : <span />}
          {rules.action && (
            <button type="button" className="jump-button" onPointerDown={() => world.current?.press()}>
              {rules.action}
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default function CampusHero() {
  const canvas = useRef(null);
  const section = useRef(null);
  const world = useRef(null);
  const drag = useRef(null);
  const meter = useRef(null);
  const phase = useRef("");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [walking, setWalking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ground, setGround] = useState(null);
  const [visits, setVisits] = useState(0);
  const [game, setGame] = useState(null);
  const [best, setBest] = useState(readBest);
  const [still] = useState(prefersStill);
  const sport = sports.find((s) => s.slug === ground);
  const medals = Object.values(best).filter((b) => b.medal).length;
  const playing = game?.phase === "play";

  // The key handler lives outside React's render, so it reads the phase here.
  useEffect(() => {
    phase.current = game?.phase || "";
  }, [game?.phase]);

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
          onGround: (slug) => {
            setGround(slug);
            setGame(null);
          },
          onHud: (patch) => setGame((g) => (g ? { ...g, ...patch } : g)),
          onMeter: (m) => {
            const bar = meter.current;
            if (!bar) return;
            bar.style.opacity = m ? 1 : 0;
            if (!m) return;
            bar.lastChild.style.left = `${m.value * 100}%`;
            bar.firstChild.style.left = `${m.zone[0] * 100}%`;
            bar.firstChild.style.width = `${(m.zone[1] - m.zone[0]) * 100}%`;
          },
          onGameEnd: (slug, score) => {
            const medal = medalFor(slug, score);
            setGame({ phase: "done", score, medal });
            if (medal === "gold") confetti(window.innerWidth / 2, window.innerHeight * 0.5);
            setBest((old) => {
              const last = old[slug];
              const better = !last || (GAMES[slug].low ? score < last.score : score > last.score);
              if (!better) return old;
              const next = { ...old, [slug]: { score, medal } };
              try {
                window.localStorage.setItem(STORE, JSON.stringify(next));
              } catch {
                // Private windows may refuse storage; the medal still counts for this visit.
              }
              return next;
            });
          },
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

  const offer = useCallback(() => setGame({ phase: "ready" }), []);

  const begin = useCallback(() => {
    play(true);
    // Set before the world starts, so its first score update has somewhere to go.
    setGame({ phase: "play", score: 0, marks: [], lives: null, place: null, options: null, message: "" });
    world.current?.play();
  }, [play]);

  const closeGame = useCallback(() => {
    world.current?.quit();
    setGame(null);
  }, []);

  const travel = (slug) => {
    setGame(null);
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
      const stage = phase.current;
      if (stage) {
        if (e.code === "Escape") {
          e.preventDefault();
          release();
          closeGame();
          return;
        }
        const main = e.code === "Space" || e.code === "Enter";
        if (main && !e.target.closest?.("a, button")) {
          e.preventDefault();
          if (e.repeat) return;
          if (stage === "play") w.press();
          else begin();
          return;
        }
        if (stage === "play" && /^(Digit|Numpad)[123]$/.test(e.code)) {
          w.choose(Number(e.code.slice(-1)) - 1);
          return;
        }
        if (stage !== "play" && CODES[e.code]) closeGame();
      } else if (e.code === "KeyE" && inside && w.ground) {
        offer();
        return;
      }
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
  }, [enter, begin, closeGame, offer]);

  const pointerDown = (e) => {
    if (playing) {
      world.current?.press();
      return;
    }
    if (game) return;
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

        {walking && playing && sport && (
          <GameHud slug={sport.slug} game={game} meter={meter} world={world} />
        )}
        {walking && game && !playing && sport && (
          <GamePanel slug={sport.slug} game={game} onStart={begin} onClose={closeGame} />
        )}

        {walking && (
          <>
            <div className="campus-top">
              <p className="rounded-md bg-night/80 px-3 py-2 text-sm font-semibold">
                {visits === sports.length
                  ? "You have visited every ground"
                  : `${visits} of ${sports.length} grounds visited`}
                {medals > 0 && `, ${medals} ${medals === 1 ? "medal" : "medals"}`}
              </p>
              <button
                type="button"
                onClick={() => (game ? closeGame() : world.current?.leave())}
                className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-night/80 px-3 py-2 text-sm font-semibold transition hover:bg-white hover:text-brand"
              >
                <Icon name="close" className="h-4 w-4" />
                {playing ? "Stop playing" : "Leave"}
              </button>
            </div>
            {sport && !game && <GroundCard sport={sport} best={best[sport.slug]} onPlay={offer} />}
            {!game && <div className="campus-touch">
              <Joystick onMove={(x, z, sprint) => world.current?.steer(x, z, sprint)} />
              <button type="button" className="jump-button" onClick={() => world.current?.jump()}>
                Jump
              </button>
            </div>}
          </>
        )}
        <p className="sr-only" role="status">
          {sport ? `You are at the ${sport.name} ground` : ""}
        </p>

        {ready && !game && (
          <div className="campus-bar">
            <div role="group" aria-label="Run to a ground" className="scrollbar-thin flex min-w-0 gap-1 overflow-x-auto pb-1">
              {sports.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  aria-pressed={ground === s.slug}
                  onClick={() => travel(s.slug)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition ${
                    ground === s.slug ? "bg-white text-brand" : "bg-night/75 text-white/90 hover:bg-night hover:text-white"
                  }`}
                >
                  <MedalDot medal={best[s.slug]?.medal} />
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
              {walking ? "WASD to move, Shift to sprint, Space to jump, E to play" : "Choose a sport to run there"}
            </p>
          </div>
        )}
      </section>

      <Scoreboard items={homeStats} />
    </>
  );
}
