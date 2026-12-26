import * as THREE from "three";
import { menFromFen } from "./chessmen";
import { GAMES } from "./rules";

// The playable game at each ground. A game borrows the players it needs, sends
// the rest to the touchline, and hands everyone back when it is over.
//
// Every game answers to: press() for the main button, steer(x, z) for
// movement, choose(i) for picking an option, update(dt) and camera().

const EAST = Math.PI / 2;
const WEST = -Math.PI / 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Each position has exactly one mating move; it is listed first.
const PUZZLES = [
  ["6k1/5ppp/8/8/8/8/1r3PPP/4R1K1", ["Rook to e8", 4, 0, 4, 7], ["Rook to d1", 4, 0, 3, 0], ["Rook to a1", 4, 0, 0, 0]],
  ["r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR", ["Queen takes f7", 7, 4, 5, 6], ["Bishop takes f7", 2, 3, 5, 6], ["Queen takes e5", 7, 4, 4, 4]],
  ["6rk/6pp/8/6N1/8/8/5PPP/6K1", ["Knight to f7", 6, 4, 5, 6], ["Knight takes h7", 6, 4, 7, 6], ["Knight to e6", 6, 4, 4, 5]],
  ["6k1/R7/1R6/8/8/8/5PPP/6K1", ["Rook to b8", 1, 5, 1, 7], ["Rook to a8", 0, 6, 0, 7], ["Rook to g6", 1, 5, 6, 5]],
  ["7k/Q7/5K2/8/8/8/8/8", ["Queen to g7", 0, 6, 6, 6], ["Queen to a8", 0, 6, 0, 7], ["Queen to b8", 0, 6, 1, 7]],
  ["6k1/5p1p/5BpP/8/8/8/5PP1/3R2K1", ["Rook to d8", 3, 0, 3, 7], ["Bishop to e7", 5, 5, 4, 6], ["Rook to d7", 3, 0, 3, 6]],
];

// Shared 3D markers: timing ring, landing spot, aiming reticle and guide lines.
export function createMarkers(scene) {
  const flat = (inner, outer, color, opacity = 0.95) => {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(inner, outer, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthTest: false, depthWrite: false }),
    );
    m.renderOrder = 5;
    m.visible = false;
    scene.add(m);
    return m;
  };
  const line = (color) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.012, 0.025).translate(0.5, 0, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }),
    );
    m.visible = false;
    scene.add(m);
    return m;
  };
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 18, 12),
    new THREE.MeshLambertMaterial({ color: "#2f7bff", emissive: "#0d2f80" }),
  );
  ball.visible = false;
  scene.add(ball);
  const badges = [1, 2, 3].map((n) => {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#050d28";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(48, 48, 43, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 56px 'Archivo Variable', Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(n), 48, 52);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }));
    s.scale.setScalar(0.85);
    s.renderOrder = 6;
    s.visible = false;
    scene.add(s);
    return s;
  });
  const all = {
    cue: flat(0.86, 1, "#ffffff"),
    goal: flat(0.8, 1, "#f5b301"),
    aim: flat(0.7, 1, "#f5b301"),
    guide: line("#ffffff"),
    path: line("#f5b301"),
    ball,
    badges,
  };
  all.hide = () => {
    [all.cue, all.goal, all.aim, all.guide, all.path, all.ball, ...badges].forEach((o) => {
      o.visible = false;
    });
  };
  return all;
}

// env: { ground, hero, match, people, markers, special, swimmers, hud, meter, cheer, end }
export function createGame(slug, env) {
  const { ground: g, hero, match, markers, hud, meter, cheer } = env;
  const hw = g.w / 2;
  const hd = g.d / 2;
  const at = (x, z) => [g.x + x * hw, g.z + z * hd];
  const ball = match?.ball;
  const shade = match?.shade;
  const cast = match ? match.actors.map((a) => a.person) : [];
  const roles = new Set();
  const timers = [];
  const swings = new Map();
  const input = { x: 0, z: 0 };
  let flight = null;
  let marks = [];
  let score = 0;
  let over = false;

  const later = (t, fn) => timers.push({ t, fn });
  const say = (message, good) => hud({ message, good, stamp: performance.now() });
  const swing = (p, move, from = -0.45) => swings.set(p, { move, k: from });
  const note = (ok, message, points = ok ? 1 : 0) => {
    score += points;
    marks = [...marks, ok];
    hud({ score, marks });
    say(message, ok);
    if (ok) cheer(1.4);
  };
  const finish = (delay = 1.5) => {
    if (over) return;
    over = true;
    later(delay, () => {
      markers.hide();
      meter(null);
      env.end(score);
    });
  };

  const stand = (p, x, z, yaw) => {
    p.x = x;
    p.z = z;
    p.yaw = yaw;
    p.speed = 0;
    p.move = null;
    p.tilt = 0;
    p.y = 0;
  };
  const run = (p, x, z, speed, dt, yaw) => {
    const dx = x - p.x;
    const dz = z - p.z;
    const d = Math.hypot(dx, dz);
    const go = Math.min(d, speed * dt);
    if (d > 0.02) {
      p.x += (dx / d) * go;
      p.z += (dz / d) * go;
    }
    p.speed += (Math.min(go / dt, 8) - p.speed) * Math.min(1, dt * 12);
    p.yaw = yaw ?? (d > 0.1 ? Math.atan2(dx, dz) : p.yaw);
    return d;
  };
  // Everyone without a part in the game lines up along the far touchline.
  const bench = (dt) => {
    const idle = cast.filter((p) => !roles.has(p));
    idle.forEach((p, i) => {
      const spread = (i - (idle.length - 1) / 2) * 1.15;
      const [x, z] = game.sideline?.(spread) || [g.x + spread, g.z - hd - 0.75];
      const d = run(p, x, z, 7, dt);
      if (d < 0.1) p.yaw = game.sideline ? EAST : 0;
      p.move = null;
    });
  };

  const show = (o, x, y, z, size) => {
    o.visible = true;
    o.position.set(x, y, z);
    o.scale.setScalar(size);
  };
  const lay = (o) => o.rotation.set(-Math.PI / 2, 0, 0);
  const rise = (o) => o.rotation.set(0, EAST, 0);

  // Sends the ball from one point to another, with an optional bounce.
  const send = (a, b, time, arc, { bounce = 0, done } = {}) => {
    flight = { a, b, time, arc, bounce, done, t: 0 };
  };
  const place = (x, y, z) => {
    if (!ball) return;
    const old = ball.position;
    if (match.kind === "shuttle" && Math.hypot(x - old.x, y - old.y, z - old.z) > 0.01) {
      ball.lookAt(old.x * 2 - x, old.y * 2 - y, old.z * 2 - z);
    }
    old.set(x, y, z);
    shade.position.set(x, 0.05, z);
    shade.scale.setScalar(1 + y * 0.12);
  };
  const point = (f, t) => {
    const u = t / f.time;
    const lerp = (i) => f.a[i] + (f.b[i] - f.a[i]) * u;
    let y;
    if (f.bounce && u < f.bounce) {
      const k = u / f.bounce;
      y = f.a[1] + (f.floor - f.a[1]) * k + 4 * f.arc * k * (1 - k);
    } else if (f.bounce) {
      const k = (u - f.bounce) / (1 - f.bounce);
      y = f.floor + (f.b[1] - f.floor) * k + 1.1 * k * (1 - k);
    } else y = f.a[1] + (f.b[1] - f.a[1]) * u + 4 * f.arc * u * (1 - u);
    return [lerp(0), y, lerp(2)];
  };
  const fly = (dt) => {
    if (!flight) return;
    const f = flight;
    f.floor ??= slug === "table-tennis" ? 0.9 : 0.12;
    f.t += dt;
    const t = f.done ? Math.min(f.t, f.time) : f.t;
    const [x, y, z] = point(f, t);
    place(x, Math.max(match.r, y), z);
    if (!match.kind) ball.rotation.z -= dt * 7;
    if (f.done && f.t >= f.time) {
      flight = null;
      f.done();
    }
  };

  // Closing ring that shows when to act; `left` is the time still to go.
  const ringUp = (x, y, z, left, span, size = 0.45) => {
    show(markers.goal, x, y, z, size);
    show(markers.cue, x, y, z, size * (1 + Math.max(0, left / span) * 2.6));
  };

  const base = {
    slug,
    steer(x, z) {
      input.x = x;
      input.z = z;
    },
    press() {},
    choose() {},
    camera: () => ({ eye: [g.x - hw, 6, g.z + hd], look: [g.x, 1, g.z] }),
    start() {},
    tick() {},
    dispose() {},
  };

  const builders = {
    football() {
      const goalX = g.x + 0.9 * hw;
      const spot = [goalX - 6.2, g.z];
      const keeper = cast[5];
      roles.add(keeper);
      let stage = "";
      let clock = 0;
      let aimZ = 0;
      let aimY = 0;
      let dive = null;
      const ready = () => {
        stage = "side";
        clock = rand(0, 3);
        dive = null;
        place(spot[0], 0.2, spot[1]);
        stand(hero, spot[0] - 1.5, spot[1] - 0.45, EAST);
        stand(keeper, goalX - 0.3, g.z, WEST);
      };
      return {
        start: ready,
        press() {
          if (stage === "side") {
            stage = "height";
            clock = 0;
            return;
          }
          if (stage !== "height") return;
          stage = "run";
          const hitZ = aimZ;
          const hitY = aimY;
          later(0.34, () => {
            swing(hero, "kick", -0.2);
          });
          later(0.45, () => {
            stage = "flight";
            const reads = Math.random() < 0.38 + marks.length * 0.05;
            const to = clamp((reads ? Math.sign(hitZ || 1) : pick([-1, 1])) * rand(0.45, 1.45), -1.5, 1.5);
            dive = { to, high: reads ? hitY : rand(0.4, 1.6) };
            const inside = Math.abs(hitZ) < 1.78 && hitY < 2.16;
            const saved = inside && Math.abs(to - hitZ) < 0.55 && hitY < 1.85;
            const endX = saved ? goalX - 0.45 : goalX + (inside ? 0.85 : 3);
            send([spot[0], 0.2, spot[1]], [endX, saved ? Math.min(hitY, 1.5) : hitY * (inside ? 0.9 : 1.25), g.z + hitZ * (inside ? 1 : 1.35)], 0.44, 0.12, {
              done() {
                if (saved) send([...ball.position], [goalX - 3, 0.2, g.z + hitZ * 1.8], 0.8, 0.5, { done() {} });
                else if (inside) send([...ball.position], [goalX + 0.9, 0.2, g.z + hitZ * 0.95], 0.35, 0, { done() {} });
                note(!saved && inside, saved ? "Saved" : inside ? "Goal!" : hitY >= 2.16 ? "Over the bar" : "Wide");
                if (marks.length === 5) finish();
                else later(1.5, ready);
              },
            });
          });
        },
        tick(dt) {
          clock += dt;
          const pace = 1.7 + marks.length * 0.25;
          if (stage === "side") {
            aimZ = Math.sin(clock * pace) * 2.15;
            aimY = 1.1;
          }
          if (stage === "height") aimY = 1.3 - Math.cos(clock * pace * 1.15) * 1.1;
          const aiming = stage === "side" || stage === "height";
          markers.aim.visible = aiming;
          if (aiming) {
            rise(markers.aim);
            show(markers.aim, goalX, aimY, g.z + aimZ, 0.36);
          }
          if (stage === "run") run(hero, spot[0] - 0.42, spot[1] - 0.18, 4, dt, EAST);
          else hero.speed *= 0.8;
          if (dive) {
            const k = Math.min(1, (dive.k = (dive.k || 0) + dt * 2.6));
            keeper.z = g.z + dive.to * k;
            keeper.tilt = -Math.sign(dive.to) * k * 1.15;
            keeper.y = Math.sin(k * Math.PI) * 0.35 + dive.high * 0.18 * k;
            keeper.move = "set";
            keeper.at = 0;
          } else if (stage !== "run") {
            keeper.z = g.z + Math.sin(clock * 3) * 0.25;
            keeper.move = "catch";
            keeper.at = -0.35;
          }
        },
        camera: () => ({ eye: [spot[0] - 5.4, 2.7, g.z + 1.5], look: [goalX, 1.15, g.z] }),
      };
    },

    cricket() {
      const bowler = cast[0];
      const keeper = cast[2];
      [bowler, keeper, cast[4], cast[5], cast[6], cast[7]].forEach((p) => roles.add(p));
      const [crease, mid] = at(-0.2, 0);
      const [arm] = at(0.2, 0);
      let due = 0;
      let span = 1;
      let live = false;
      let swung = false;
      const deliver = () => {
        stand(bowler, at(0.42, 0)[0], g.z + 0.3, WEST);
        stand(hero, crease - 0.1, mid - 0.62, EAST - 0.5);
        swung = false;
        live = false;
        later(1.05, () => {
          swing(bowler, "bowl", -0.7);
          later(0.27, () => {
            span = rand(0.8, 1.15);
            due = span;
            live = true;
            flight = { a: [arm, 2.05, g.z + 0.15], b: [crease, 0.62, mid], time: span, arc: 0.22, bounce: 0.7, t: 0 };
          });
        });
      };
      const next = () => {
        if (marks.length === 6) finish(1.8);
        else later(1.9, deliver);
      };
      return {
        start: () => later(0.5, deliver),
        press() {
          if (swung || !live) return;
          swung = true;
          swing(hero, "bat", -0.3);
          const off = due;
          const miss = Math.abs(off);
          const from = () => [crease + 0.2, 0.62, mid];
          later(Math.max(0, off), () => {
            live = false;
            if (miss > 0.24) {
              send(from(), [crease - 3.4, 0.5, mid], 0.25, 0, { done() {} });
              note(false, off > 0 ? "Too early" : "Too late");
              next();
              return;
            }
            const runs = miss < 0.035 ? 6 : miss < 0.08 ? 4 : miss < 0.14 ? 2 : 1;
            const angle = clamp(off * 7, -1.1, 1.1) + rand(-0.25, 0.25);
            const reach = { 6: 1.28, 4: 1.02, 2: 0.7, 1: 0.45 }[runs] * hw;
            const end = [crease + Math.cos(angle) * reach * 1.15, runs === 6 ? 1.4 : 0.13, mid + Math.sin(angle) * reach * 0.72];
            send(from(), end, runs === 6 ? 1.7 : 1.25, runs === 6 ? 7 : runs === 4 ? 0.5 : 0.25, { done() {} });
            note(true, { 6: "Six!", 4: "Four!", 2: "Two runs", 1: "One run" }[runs], runs);
            next();
          });
        },
        tick(dt) {
          if (live) {
            due -= dt;
            if (!swung) {
              rise(markers.goal);
              rise(markers.cue);
              ringUp(crease, 0.65, mid, due, span, 0.36);
              if (due < -0.22) {
                live = false;
                const straight = Math.random() < 0.6;
                send([...ball.position], [crease - 3.6, 0.5, mid], 0.15, 0, { done() {} });
                note(false, straight ? "Bowled" : "Missed");
                next();
              }
            }
          }
          if (!live || swung) {
            markers.goal.visible = false;
            markers.cue.visible = false;
          }
          if (!live && bowler.x > arm) run(bowler, arm - 0.1, g.z + 0.3, 4.6, dt, WEST);
          else bowler.speed *= 0.85;
          // Standing well back, behind the camera, so the view stays clear.
          run(keeper, crease - 7.5, mid, 6, dt, EAST);
          keeper.move = "catch";
          keeper.at = -0.3;
          [[0.3, -0.55], [0.55, 0.45], [-0.1, 0.7], [0.1, -0.8]].forEach(([x, z], i) => {
            const p = cast[4 + i];
            const [tx, tz] = at(x, z);
            const chase = marks.at(-1) && Math.hypot(ball.position.x - p.x, ball.position.z - p.z) < 8;
            run(p, chase ? ball.position.x : tx, chase ? ball.position.z : tz, chase ? 5 : 3, dt);
          });
          if (!swings.has(hero)) {
            hero.move = "bat";
            hero.at = -0.72;
          }
        },
        camera: () => ({ eye: [crease - 5.6, 2.9, mid + 1.7], look: [crease + 7, 0.6, mid] }),
        item: "bat",
      };
    },

    basketball() {
      const hoop = [g.x + g.w * 0.405 - 0.08, 2.78, g.z];
      const angles = [-1.15, -0.6, 0, 0.6, 1.15];
      let clock = 0;
      let live = false;
      let spot = [0, 0];
      let zone = [0, 0];
      let value = 0;
      const ready = () => {
        const n = marks.length;
        const reach = 4.1 + n * 0.25;
        spot = [hoop[0] - Math.cos(angles[n]) * reach, hoop[2] + Math.sin(angles[n]) * reach];
        const width = 0.2 - n * 0.02;
        const mid = rand(0.58, 0.84);
        zone = [mid - width / 2, mid + width / 2];
        clock = 0;
        live = true;
        stand(hero, spot[0], spot[1], Math.atan2(hoop[0] - spot[0], hoop[2] - spot[1]));
      };
      return {
        start: ready,
        press() {
          if (!live || clock < 0.25) return;
          live = false;
          const mid = (zone[0] + zone[1]) / 2;
          const half = (zone[1] - zone[0]) / 2;
          const off = value - mid;
          const good = Math.abs(off) <= half;
          const rim = !good && Math.abs(off) < half + 0.05;
          swing(hero, "shoot", -0.4);
          later(0.16, () => {
            const ux = Math.sin(hero.yaw);
            const uz = Math.cos(hero.yaw);
            const long = good ? 0 : Math.sign(off) * (rim ? 0.3 : 0.45 + Math.abs(off) * 1.6);
            const end = [hoop[0] + ux * long, hoop[1], hoop[2] + uz * long];
            send([spot[0] + ux * 0.3, 2.3, spot[1] + uz * 0.3], end, 0.95, 1.55, {
              done() {
                const out = good ? [end[0], 0.2, end[2]] : [end[0] - ux * 1.4, 0.2, end[2] - uz * 1.4 + rand(-1, 1)];
                send(end, out, good ? 0.45 : 0.8, good ? 0 : 0.5, { done() {} });
                note(good, good ? (Math.abs(off) < half * 0.35 ? "Nothing but net!" : "Basket!") : rim ? "Off the rim" : off < 0 ? "Short" : "Long");
                if (marks.length === 5) finish();
                else later(1.35, ready);
              },
            });
          });
        },
        tick(dt) {
          clock += dt;
          if (live) {
            value = 0.5 - Math.cos(clock * (2.5 + marks.length * 0.35)) * 0.5;
            meter({ value, zone });
            place(hero.x + Math.sin(hero.yaw) * 0.32, 1.35, hero.z + Math.cos(hero.yaw) * 0.32);
            if (!swings.has(hero)) {
              hero.move = "pass";
              hero.at = -0.55;
            }
          }
        },
        // The shooting spots reach both touchlines, so the others wait at the far end.
        sideline: (spread) => [g.x - hw * 0.72, g.z + spread],
        camera() {
          const ux = Math.sin(hero.yaw);
          const uz = Math.cos(hero.yaw);
          return { eye: [hero.x - ux * 4.2 - uz * 1.5, 2.9, hero.z - uz * 4.2 + ux * 1.5], look: [hoop[0], 2.1, hoop[2]] };
        },
      };
    },

    rally(kind) {
      const table = kind === "table-tennis";
      const shuttle = kind === "badminton";
      const rival = shuttle ? cast[2] : cast[1];
      roles.add(rival);
      const spec = {
        tennis: { x: 0.84, wide: 0.52, h: 0.9, time: 1.4, fast: 0.72, arc: 1.5, reach: 1.25, speed: 6.6, move: "swing", item: "racket" },
        badminton: { x: 0.56, wide: 0.44, h: 1.7, time: 1.45, fast: 0.74, arc: 2.3, reach: 1.1, speed: 5.4, move: "smash", item: "racket" },
        "table-tennis": { x: 0.5, wide: 0.24, h: 1.12, time: 1.05, fast: 0.46, arc: 0.3, reach: 0.55, speed: 3.4, move: "swing", item: "paddle" },
      }[kind];
      const [homeX] = at(-spec.x, 0);
      const [awayX] = at(spec.x, 0);
      const bounce = shuttle ? 0 : table ? 0.62 : 0.74;
      let target = 0;
      let due = 0;
      let span = 1;
      let live = false;
      let used = false;
      let lives = 3;
      let rivalZ = g.z;
      const front = 0.45;
      const incoming = () => {
        target = g.z + rand(-1, 1) * spec.wide * hd * Math.min(1, 0.45 + score * 0.08);
        span = Math.max(spec.fast, spec.time - score * 0.06);
        due = span;
        live = true;
        used = false;
        swing(rival, spec.move, -0.15);
        const from = [awayX - front, spec.h, rival.z];
        flight = { a: from, b: [homeX + front, spec.h, target], time: span, arc: spec.arc, bounce, t: 0 };
      };
      const serve = () => {
        rival.z = g.z;
        place(awayX - front, spec.h, g.z);
        flight = null;
        later(0.7, incoming);
      };
      const lose = (message) => {
        live = false;
        lives -= 1;
        hud({ lives });
        say(message, false);
        if (lives === 0) finish(1.2);
        else later(1.2, serve);
      };
      return {
        start() {
          stand(hero, homeX, g.z, EAST);
          stand(rival, awayX, g.z, WEST);
          hud({ lives });
          serve();
        },
        press() {
          if (!live || used) return;
          swing(hero, spec.move, -0.2);
          // An early wild swing does not use up the chance to hit this ball.
          if (due > 0.45) return;
          used = true;
          const slack = Math.max(0.11, 0.19 - score * 0.006);
          const early = due > slack;
          const far = Math.abs(hero.z - target) > spec.reach;
          if (early || due < -slack || far) {
            later(Math.max(0, due) + 0.12, () => lose(far ? "Out of reach" : early ? "Too early" : "Too late"));
            return;
          }
          later(Math.max(0, due * 0.6), () => {
            live = false;
            score += 1;
            hud({ score });
            say(Math.abs(due) < 0.07 ? "Perfect" : "Good", true);
            if (score % 5 === 0) cheer(1.4);
            const top = GAMES[kind].medals[2] + 4;
            rivalZ = g.z + rand(-1, 1) * spec.wide * hd * 0.9;
            const winner = score >= top;
            const time = Math.max(spec.fast, spec.time - score * 0.04) * 0.9;
            send([...ball.position], [awayX - front + (winner ? 2 : 0), spec.h, rivalZ], time, spec.arc, {
              bounce,
              done() {
                if (winner) {
                  say("You win the rally!", true);
                  cheer(1.6);
                  finish(1.4);
                } else incoming();
              },
            });
          });
        },
        tick(dt) {
          const limit = spec.wide * hd + (table ? 0.3 : 0.8);
          const z = clamp(hero.z + input.x * spec.speed * dt, g.z - limit, g.z + limit);
          hero.speed += (Math.abs(z - hero.z) / dt - hero.speed) * Math.min(1, dt * 12);
          hero.z = z;
          hero.x = homeX;
          hero.yaw = EAST;
          run(rival, awayX, live ? g.z : rivalZ, table ? 3.2 : 6.5, dt, WEST);
          if (live) {
            due -= dt;
            if (!table) {
              lay(markers.goal);
              lay(markers.cue);
              ringUp(homeX, 0.08, target, due, span, 0.62);
            } else {
              rise(markers.goal);
              rise(markers.cue);
              ringUp(homeX + front, spec.h, target, due, span, 0.24);
            }
            if (!used && due < -0.24) lose("Missed");
          } else {
            markers.goal.visible = false;
            markers.cue.visible = false;
          }
        },
        camera: () =>
          table
            ? { eye: [homeX - 2.3, 4.1, g.z], look: [g.x + 0.1, 0.75, g.z] }
            : { eye: [homeX - 5.4, 4.3, g.z], look: [homeX + hw * 0.62, 0.1, g.z] },
        item: spec.item,
      };
    },

    volleyball() {
      const setter = cast[2];
      const blockers = [cast[6], cast[7]];
      [setter, ...blockers].forEach((p) => roles.add(p));
      const netX = g.x;
      let due = 0;
      let span = 1;
      let live = false;
      let used = false;
      let wall = 0;
      const ready = () => {
        stand(hero, netX - 2.6, g.z, EAST);
        stand(setter, netX - 1.1, g.z - 2.1, 0.5);
        place(setter.x, 1.9, setter.z);
        wall = pick([-1, 0, 1]);
        used = false;
        later(0.75, () => {
          swing(setter, "set", -0.25);
          span = Math.max(0.95, 1.35 - marks.length * 0.09);
          due = span;
          live = true;
          flight = { a: [setter.x, 2.1, setter.z], b: [netX - 0.75, 2.75, g.z], time: span, arc: 1.5, t: 0 };
        });
      };
      const next = () => {
        if (marks.length === 5) finish();
        else later(1.4, ready);
      };
      return {
        start: ready,
        press() {
          if (!live || used || due > 0.5) return;
          used = true;
          swing(hero, "smash", -0.4);
          const off = due;
          later(Math.max(0, due * 0.7), () => {
            live = false;
            if (Math.abs(off) > 0.17) {
              send([...ball.position], [netX - 0.5, 0.2, g.z + 0.5], 0.5, 0, { done() {} });
              note(false, off > 0 ? "Too early" : "Too late");
              next();
              return;
            }
            const side = Math.abs(input.x) > 0.3 ? Math.sign(input.x) : 0;
            const blocked = side === wall;
            const from = [...ball.position];
            if (blocked) {
              send(from, [netX + 0.25, 2.5, g.z + side * 1.5], 0.14, 0, {
                done: () => send([...ball.position], [netX - 2.4, 0.2, g.z + side * 2.2], 0.45, 0.1, { done() {} }),
              });
            } else {
              send(from, [netX + hw * 0.6, 0.2, g.z + side * hd * 0.62], 0.42, 0, {
                done: () => send([...ball.position], [netX + hw * 1.1, 0.2, g.z + side * hd * 0.9], 0.6, 1, { done() {} }),
              });
            }
            note(!blocked, blocked ? "Blocked" : Math.abs(off) < 0.08 ? "Thunderous!" : "Point!");
            next();
          });
        },
        tick(dt) {
          run(hero, netX - 0.95 - Math.min(1.6, Math.max(0, due) * 1.6), g.z, 4, dt, EAST);
          blockers.forEach((p, i) => {
            run(p, netX + 0.55, g.z + wall * 1.6 + (i - 0.5) * 0.8, 5, dt, WEST);
            const up = live && due < 0.22;
            p.y += ((up ? 0.5 : 0) - p.y) * Math.min(1, dt * 14);
            p.move = "set";
            p.at = up ? 0 : -0.5;
          });
          if (live) {
            due -= dt;
            rise(markers.goal);
            rise(markers.cue);
            ringUp(netX - 0.75, 2.75, g.z, due, span, 0.34);
            // Shows where a hit would go right now.
            const side = Math.abs(input.x) > 0.3 ? Math.sign(input.x) : 0;
            lay(markers.aim);
            show(markers.aim, netX + hw * 0.6, 0.08, g.z + side * hd * 0.62, 0.5);
            if (!used && due < -0.26) {
              live = false;
              note(false, "Missed it");
              next();
            }
          } else {
            markers.goal.visible = false;
            markers.cue.visible = false;
            markers.aim.visible = false;
          }
        },
        camera: () => ({ eye: [netX - 7.2, 3.9, g.z + 0.9], look: [netX + 1.8, 1.55, g.z] }),
      };
    },

    throwball() {
      const throwers = [cast[3], cast[4], cast[5]];
      throwers.forEach((p) => roles.add(p));
      const homes = [[0.5, -0.4], [0.5, 0.4], [0.3, 0]].map(([x, z]) => at(x, z));
      let target = [0, 0];
      let due = 0;
      let span = 1;
      let live = false;
      let holder = 0;
      const total = 8;
      const launch = () => {
        const p = throwers[holder];
        swing(p, "throw", -0.4);
        later(0.18, () => {
          const n = marks.length;
          span = Math.max(1.05, 1.75 - n * 0.1);
          let x;
          let z;
          let tries = 0;
          // Always reachable at a run, but never where you already are.
          do {
            [x, z] = at(rand(-0.72, -0.14), rand(-0.6, 0.6));
            tries += 1;
          } while (tries < 60 && (Math.hypot(x - hero.x, z - hero.z) > span * 4.9 || Math.hypot(x - hero.x, z - hero.z) < 1.6));
          target = [x, z];
          due = span;
          live = true;
          send([p.x - 0.3, 2.1, p.z], [x, 1.25, z], span, 2, {
            done() {
              live = false;
              const caught = Math.hypot(hero.x - x, hero.z - z) < 0.95;
              if (caught) swing(hero, "catch", -0.1);
              else send([...ball.position], [x - 1.2, 0.2, z], 0.35, 0, { done() {} });
              note(caught, caught ? "Caught" : "Dropped");
              if (marks.length === total) {
                finish();
                return;
              }
              holder = Math.floor(Math.random() * 3);
              later(caught ? 0.35 : 0.8, () => {
                const q = throwers[holder];
                if (caught) swing(hero, "throw", -0.4);
                send([hero.x, 1.9, hero.z], [q.x - 0.3, 1.4, q.z], 0.75, 1.3, { done: () => later(0.25, launch) });
              });
            },
          });
        });
      };
      return {
        start() {
          stand(hero, ...at(-0.42, 0), EAST);
          throwers.forEach((p, i) => stand(p, ...homes[i], WEST));
          place(throwers[0].x - 0.3, 1.4, throwers[0].z);
          later(0.6, launch);
        },
        tick(dt) {
          // The camera looks east, so "up" runs towards the net.
          const mx = -input.z;
          const mz = input.x;
          const l = Math.max(1, Math.hypot(mx, mz));
          const [x0, z0] = at(-0.85, -0.78);
          const [x1, z1] = at(-0.07, 0.78);
          const x = clamp(hero.x + (mx / l) * 5.8 * dt, x0, x1);
          const z = clamp(hero.z + (mz / l) * 5.8 * dt, z0, z1);
          const speed = Math.hypot(x - hero.x, z - hero.z) / dt;
          if (speed > 0.5) hero.yaw = Math.atan2(x - hero.x, z - hero.z);
          else hero.yaw = EAST;
          hero.speed += (speed - hero.speed) * Math.min(1, dt * 12);
          hero.x = x;
          hero.z = z;
          throwers.forEach((p, i) => run(p, ...homes[i], 3, dt, WEST));
          if (live) {
            due -= dt;
            lay(markers.goal);
            lay(markers.cue);
            ringUp(target[0], 0.08, target[1], due, span, 0.85);
          } else {
            markers.goal.visible = false;
            markers.cue.visible = false;
          }
        },
        camera: () => ({ eye: [g.x - hw - 2.4, 5.4, g.z], look: [g.x + 0.3, 0.6, g.z] }),
      };
    },

    frisbee() {
      const mate = cast[1];
      const guard = cast[5];
      [mate, guard].forEach((p) => roles.add(p));
      const [hx, hz] = at(-0.5, 0);
      let target = [0, 0];
      let dir = 1;
      let speed = 4;
      let live = false;
      let stage = "wait";
      const time = 1.05;
      // Long enough a run-up that there is always time to see him coming.
      let reach = 6.5;
      const sprint = () => {
        dir = -dir;
        stand(mate, target[0], target[1] - dir * reach, dir > 0 ? 0 : Math.PI);
        stage = "run";
      };
      const ready = () => {
        target = at(rand(0.1, 0.5), rand(-0.15, 0.15));
        speed = 3.4 + marks.length * 0.4;
        reach = Math.max(6.5, speed * 1.95);
        stand(hero, hx, hz, Math.atan2(target[0] - hx, target[1] - hz));
        place(hx + 0.4, 1.15, hz);
        flight = null;
        live = true;
        sprint();
      };
      return {
        start: ready,
        press() {
          if (!live) return;
          live = false;
          swing(hero, "flick", -0.35);
          later(0.13, () =>
            send([hx + 0.4, 1.15, hz], [target[0], 1.3, target[1]], time, 0.7, {
              done() {
                const gap = (target[1] - mate.z) * dir;
                const caught = Math.abs(gap) < 0.95 && stage === "run";
                if (caught) {
                  swing(mate, "catch", -0.1);
                  stage = "hold";
                } else {
                  const ux = target[0] - hx;
                  const uz = target[1] - hz;
                  send([...ball.position], [target[0] + ux * 0.3, 0.1, target[1] + uz * 0.3], 0.5, 0, { done() {} });
                }
                note(caught, caught ? "Caught!" : gap > 0 ? "Too early" : "Too late");
                if (marks.length === 5) finish();
                else later(1.4, ready);
              },
            }),
          );
        },
        tick(dt) {
          lay(markers.goal);
          show(markers.goal, target[0], 0.08, target[1], 0.95);
          if (stage === "run") {
            run(mate, target[0], mate.z + dir * 4, speed, dt);
            if ((mate.z - target[1]) * dir > reach) {
              if (live) sprint();
              else stage = "wait";
            }
          } else if (stage === "hold") {
            place(mate.x, 1.25, mate.z + dir * 0.35);
            mate.speed *= 0.9;
          }
          run(guard, mate.x + 1.4, mate.z - dir * 1.6, speed * 0.95, dt);
          if (match) ball.rotation.set(0.1, ball.rotation.y + dt * 14, 0);
        },
        camera: () => ({ eye: [hx - 5, 3.7, hz + 1.7], look: [hx + 7.5, 0.7, hz] }),
      };
    },

    swimming() {
      const { pool } = env.special;
      const lane = pool.z0 + (pool.d / 6) * 5.5;
      const begin = pool.x0 + 1;
      const finishX = pool.x1 - 1;
      const rivals = env.swimmers.map((s, i) => ({ p: s.p, x: begin, pace: [1.75, 1.95, 2.12, 2.3, 2.48][i] * rand(0.96, 1.04), home: false }));
      let speed = 0;
      let last = 0;
      let going = false;
      let place_ = 1;
      let count = 3;
      const tick3 = () => {
        if (count === 0) {
          going = true;
          say("Go!", true);
          return;
        }
        say(String(count), true);
        count -= 1;
        later(0.65, tick3);
      };
      return {
        start() {
          hero.swim = true;
          hero.y = 0.22;
          hero.x = begin;
          hero.z = lane;
          hero.yaw = EAST;
          hud({ place: 6 });
          tick3();
        },
        steer(x) {
          const s = Math.abs(x) > 0.3 ? Math.sign(x) : 0;
          if (s && going && !over) {
            if (s === last) speed *= 0.72;
            else speed = Math.min(3.5, speed + 0.5);
            last = s;
          }
        },
        tick(dt) {
          rivals.forEach((r) => {
            if (going) r.x = Math.min(finishX, r.x + r.pace * dt * (0.9 + Math.sin(r.x * 1.3) * 0.12));
            r.p.x = r.x;
            r.p.yaw = EAST;
            r.p.speed = going && r.x < finishX ? 2.2 : 0;
          });
          if (!over) {
            speed *= Math.exp(-dt * 0.95);
            hero.x = Math.min(finishX, hero.x + speed * dt);
          }
          hero.speed = speed * 1.5;
          hero.swim = true;
          hero.y = 0.22;
          hero.z = lane;
          hero.yaw = EAST;
          const now = 1 + rivals.filter((r) => r.x > hero.x).length;
          if (!over && now !== place_) {
            place_ = now;
            hud({ place: now });
          }
          if (going && !over && hero.x >= finishX) {
            score = 1 + rivals.filter((r) => r.x >= finishX).length;
            hud({ place: score });
            say(score === 1 ? "You win!" : `Finished in place ${score}`, score < 4);
            if (score < 4) cheer(1.6);
            finish(1.6);
          }
        },
        camera: () => ({ eye: [hero.x - 4.6, 4, lane + 4.4], look: [hero.x + 2.8, 0.2, lane - 2.6] }),
        dispose() {
          hero.swim = false;
          hero.y = 0;
          hero.x = g.x;
          hero.z = g.z + hd + 0.8;
        },
      };
    },

    snooker() {
      const Y = 0.975;
      const X = (v) => g.x + v;
      const Z = (v) => g.z + v;
      const halfX = 1.82;
      const halfZ = 0.87;
      // [cue ball, object ball, pocket], measured from the middle of the table.
      const shots = [
        [[-0.6, 0.15], [0.6, -0.3], [halfX, -halfZ]],
        [[-1, -0.3], [0.1, 0.35], [halfX, halfZ]],
        [[0.7, 0.45], [0.25, -0.3], [0, -halfZ]],
        [[-0.2, -0.5], [0.95, 0.15], [halfX, halfZ]],
        [[0.9, 0.35], [-0.5, -0.05], [-halfX, -halfZ]],
      ];
      let shot;
      let angle = 0;
      let ideal = 0;
      let clock = 0;
      let live = false;
      let cueRun = null;
      let objRun = null;
      const D = 0.15;

      // Where the object ball heads for a given aim, or null for a miss.
      const contact = (a) => {
        const [c, o] = shot;
        const ux = Math.cos(a);
        const uz = Math.sin(a);
        const along = (o[0] - c[0]) * ux + (o[1] - c[1]) * uz;
        const off = (o[1] - c[1]) * ux - (o[0] - c[0]) * uz;
        if (Math.abs(off) >= D) return null;
        const d = along - Math.sqrt(D * D - off * off);
        const hit = [c[0] + ux * d, c[1] + uz * d];
        return { hit, d, dir: Math.atan2(o[1] - hit[1], o[0] - hit[0]) };
      };
      const cushion = (from, a) => {
        const ux = Math.cos(a);
        const uz = Math.sin(a);
        const tx = ux ? (Math.sign(ux) * halfX - from[0]) / ux : 99;
        const tz = uz ? (Math.sign(uz) * halfZ - from[1]) / uz : 99;
        const t = Math.min(tx, tz);
        return { end: [from[0] + ux * t, from[1] + uz * t], t };
      };
      const ready = () => {
        shot = shots[marks.length];
        const [c, o, p] = shot;
        const l = Math.hypot(p[0] - o[0], p[1] - o[1]);
        const ghost = [o[0] - ((p[0] - o[0]) / l) * D, o[1] - ((p[1] - o[1]) / l) * D];
        ideal = Math.atan2(ghost[1] - c[1], ghost[0] - c[0]);
        clock = rand(0, 4);
        live = true;
        cueRun = null;
        objRun = null;
        place(X(c[0]), Y, Z(c[1]));
        show(markers.ball, X(o[0]), Y, Z(o[1]), 1);
        lay(markers.goal);
        show(markers.goal, X(p[0]), Y, Z(p[1]), 0.15);
      };
      const drawLine = (line, a, b) => {
        line.visible = true;
        line.position.set(X(a[0]), Y - 0.03, Z(a[1]));
        line.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        line.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]);
      };
      return {
        start() {
          env.special.reds.visible = false;
          ready();
        },
        press() {
          if (!live) return;
          live = false;
          markers.guide.visible = false;
          markers.path.visible = false;
          swing(hero, "cue", -0.25);
          later(0.1, () => {
            const c = shot[0];
            const o = shot[1];
            const p = shot[2];
            const hit = contact(angle);
            if (!hit) {
              const wall = cushion(c, angle);
              cueRun = { a: c, b: wall.end, t: 0, time: wall.t / 3 };
              later(0.7, () => {
                note(false, "Missed the ball");
                if (marks.length === 5) finish();
                else later(1.1, ready);
              });
              return;
            }
            cueRun = { a: c, b: hit.hit, t: 0, time: hit.d / 3.2 };
            cueRun.done = () => {
              const l = Math.hypot(p[0] - o[0], p[1] - o[1]);
              const gap = Math.abs((p[1] - o[1]) * Math.cos(hit.dir) - (p[0] - o[0]) * Math.sin(hit.dir));
              const ahead = (p[0] - o[0]) * Math.cos(hit.dir) + (p[1] - o[1]) * Math.sin(hit.dir) > 0;
              const potted = ahead && gap < 0.19;
              const wall = cushion(o, hit.dir);
              const end = potted ? p : wall.end;
              objRun = { a: o, b: end, t: 0, time: (potted ? l : wall.t) / 2.4 };
              objRun.done = () => {
                if (potted) markers.ball.visible = false;
                note(potted, potted ? (gap < 0.05 ? "Clean pot!" : "Potted!") : "Off the cushion");
                if (marks.length === 5) finish();
                else later(1.2, ready);
              };
            };
          });
        },
        tick(dt) {
          clock += dt;
          const c = shot[0];
          if (live) {
            const sway = 0.1 + marks.length * 0.006;
            angle = ideal + Math.sin(clock * 1.55) * sway;
            const hit = contact(angle);
            if (hit) {
              drawLine(markers.guide, c, hit.hit);
              drawLine(markers.path, shot[1], cushion(shot[1], hit.dir).end);
            } else {
              drawLine(markers.guide, c, cushion(c, angle).end);
              markers.path.visible = false;
            }
          }
          // The player leans in from the rail nearest to the cue ball's line.
          const back = Math.min(cushion(c, angle + Math.PI).t + 0.75, 4);
          const hx = X(c[0] - Math.cos(angle) * back);
          const hz = Z(c[1] - Math.sin(angle) * back);
          hero.x = hx;
          hero.z = hz;
          hero.speed = 0;
          hero.yaw = Math.PI / 2 - angle;
          if (!swings.has(hero)) {
            hero.move = "cue";
            hero.at = -0.5;
          }
          [
            [cueRun, (x, z) => place(x, Y, z)],
            [objRun, (x, z) => markers.ball.position.set(x, Y, z)],
          ].forEach(([r, put]) => {
            if (!r || r.over) return;
            r.t += dt / r.time;
            const k = Math.min(1, r.t);
            put(X(r.a[0] + (r.b[0] - r.a[0]) * k), Z(r.a[1] + (r.b[1] - r.a[1]) * k));
            if (k === 1) {
              r.over = true;
              r.done?.();
            }
          });
        },
        camera() {
          const c = shot ? shot[0] : [0, 0];
          const a = ideal + 0.42;
          return {
            eye: [X(c[0] - Math.cos(a) * 3), 3.35, Z(c[1] - Math.sin(a) * 3)],
            look: [X(c[0] + Math.cos(ideal) * 0.55), 0.8, Z(c[1] + Math.sin(ideal) * 0.55)],
          };
        },
        item: "cue",
        dispose() {
          env.special.reds.visible = true;
        },
      };
    },

    chess() {
      const { set, at: square } = env.special.chess;
      const order = [...PUZZLES].sort(() => Math.random() - 0.5).slice(0, 3);
      let men = [];
      let options = [];
      let glide = null;
      const ready = () => {
        const [fen, ...moves] = order[marks.length];
        men = menFromFen(fen);
        set(men);
        const best = moves[0];
        options = moves.sort(() => Math.random() - 0.5);
        options.best = best;
        options.forEach(([, , , f, r], i) => {
          const [x, z] = square(f, r);
          // Two moves can share a square, so their numbers sit side by side.
          const twins = options.filter((o) => o[3] === f && o[4] === r);
          const shift = (twins.indexOf(options[i]) - (twins.length - 1) / 2) * 0.8;
          show(markers.badges[i], g.x + x, 0.75, g.z + z + shift, 0.8);
        });
        hud({ options: options.map((o) => o[0]) });
      };
      return {
        start() {
          stand(hero, g.x - hw * 0.86, g.z + 1.6, EAST);
          ready();
        },
        choose(i) {
          const move = options[i];
          if (!move || glide || over) return;
          hud({ options: null });
          markers.badges.forEach((b) => {
            b.visible = false;
          });
          const [, f0, r0, f1, r1] = move;
          const man = men.find((m) => m.file === f0 && m.rank === r0);
          swing(hero, "point", -0.6);
          glide = { man, f0, r0, f1, r1, t: 0, right: move === options.best };
        },
        tick(dt) {
          if (!glide) return;
          const q = glide;
          q.t = Math.min(1, q.t + dt * 1.5);
          const e = q.t * q.t * (3 - 2 * q.t);
          q.man.file = q.f0 + (q.f1 - q.f0) * e;
          q.man.rank = q.r0 + (q.r1 - q.r0) * e;
          q.man.lift = Math.sin(e * Math.PI) * 1.2;
          if (q.t < 1) {
            set(men);
            return;
          }
          men = men.filter((m) => m === q.man || m.file !== q.f1 || m.rank !== q.r1);
          set(men);
          glide = null;
          note(q.right, q.right ? "Checkmate!" : `Not mate. It was ${options.best[0].toLowerCase()}`);
          if (marks.length === 3) finish(2);
          else later(2, ready);
        },
        camera: () => ({ eye: [g.x - hw * 1.02, 8.8, g.z], look: [g.x - 0.75, 0, g.z] }),
      };
    },
  };

  const kind = ["tennis", "badminton", "table-tennis"].includes(slug) ? "rally" : slug;
  const game = { ...base, ...builders[kind](slug) };

  return {
    slug,
    item: game.item,
    press: () => !over && game.press(),
    steer: (x, z) => {
      base.steer(x, z);
      if (game.steer !== base.steer) game.steer(x, z);
    },
    choose: (i) => game.choose(i),
    camera: () => game.camera(),
    start() {
      hud({ score: 0, marks: [], lives: null, place: null, options: null, message: "" });
      game.start();
    },
    update(dt) {
      for (let i = timers.length - 1; i >= 0; i -= 1) {
        timers[i].t -= dt;
      }
      timers.filter((t) => t.t <= 0).forEach((t) => {
        timers.splice(timers.indexOf(t), 1);
        t.fn();
      });
      bench(dt);
      [hero, ...roles].forEach((p) => {
        p.move = null;
      });
      swings.forEach((s, p) => {
        s.k += dt * 2.7;
        if (s.k > 1) swings.delete(p);
      });
      game.tick(dt);
      swings.forEach((s, p) => {
        p.move = s.move;
        p.at = s.k;
      });
      fly(dt);
    },
    dispose() {
      timers.length = 0;
      markers.hide();
      meter(null);
      cast.forEach((p) => {
        p.tilt = 0;
        p.y = 0;
        p.move = null;
      });
      hero.move = null;
      hero.tilt = 0;
      hero.y = 0;
      hero.speed = 0;
      game.dispose();
    },
  };
}
