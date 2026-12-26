import * as THREE from "three";
import { buildCampus, GROUNDS, LIMITS, route, START } from "./campus";
import { startingMen } from "./chessmen";
import { createGame, createMarkers } from "./games";
import { People } from "./people";
import { plays } from "./plays";
import { ballTextures } from "./textures";

// The walkable sports campus. createWorld(canvas, options) returns a small
// controller; React draws the headline, the buttons and the cards on top.

const NIGHT = "#0a1740";
const WALK = 6.4;
const SPRINT = 10.5;

// Opening used on the giant chess board: [from file, from rank, to file, to rank].
const OPENING = [
  [4, 1, 4, 3], [4, 6, 4, 4], [6, 0, 5, 2], [1, 7, 2, 5], [5, 0, 1, 4], [0, 6, 0, 5],
  [1, 4, 0, 3], [6, 7, 5, 5], [3, 1, 3, 2], [1, 6, 1, 4], [0, 3, 1, 2], [3, 6, 3, 5],
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const turn = (from, to, t) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * t;

function prepare(ground, people, scene) {
  const play = plays[ground.slug];
  if (!play) return null;
  const hw = ground.w / 2;
  const hd = ground.d / 2;
  const actors = play.players.map((p, i) => {
    const person = people.add({ ...p, x: ground.x + p.x * hw, z: ground.z + p.z * hd, yaw: p.x < 0 ? Math.PI / 2 : -Math.PI / 2 });
    return { person, home: [person.x, person.z], touches: [], i };
  });
  let clock = 0;
  const touches = play.touches.map(([who, x, z, h, move, flight, arc, style]) => {
    const t = { who, x: ground.x + x * hw, z: ground.z + z * hd, h, move, flight, arc, style, time: clock };
    clock += flight;
    return t;
  });
  touches.forEach((t) => {
    if (t.who >= 0) actors[t.who].touches.push(t);
  });

  const { art, colour, kind, r } = play.ball;
  let ball;
  if (kind === "disc") {
    ball = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, 0.05, 24), new THREE.MeshLambertMaterial({ color: "#f5b301", emissive: "#7a5200" }));
  } else if (kind === "shuttle") {
    ball = new THREE.Mesh(new THREE.ConeGeometry(r, 0.24, 12, 1, true).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#777777", side: THREE.DoubleSide }));
  } else {
    const skin = art ? { map: ballTextures(art).map } : { color: colour };
    ball = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshLambertMaterial({ ...skin, emissive: "#ffffff", emissiveMap: skin.map || null, emissiveIntensity: skin.map ? 0.25 : 0.15 }));
  }
  const shade = new THREE.Mesh(
    new THREE.CircleGeometry(r * 1.15, 16).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#02060f", transparent: true, opacity: 0.45, depthWrite: false }),
  );
  scene.add(ball, shade);
  return { slug: ground.slug, ground, actors, touches, length: clock, clock: Math.random() * clock, ball, shade, kind, r, last: -1 };
}

export function createWorld(canvas, { still = false, onGround, onVisit, onEnter, onHud, onMeter, onGameEnd } = {}) {
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.Fog(NIGHT, 48, 125);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 260);
  scene.add(new THREE.HemisphereLight("#c4d3ff", "#2b5a45", 2.1));
  const sun = new THREE.DirectionalLight("#fff3d6", 2.3);
  sun.position.set(-18, 30, 24);
  scene.add(sun);

  const { trees, colliders, plates, lamps, special, cup, fans, fanMesh, fanHeads } = buildCampus(scene);
  const people = new People(scene, 96);
  const matches = GROUNDS.map((g) => prepare(g, people, scene)).filter(Boolean);

  // Swimmers, one to a lane.
  const pool = special.pool;
  const swimmers = Array.from({ length: 5 }, (_, i) => {
    const p = people.add({ shirt: "#c58a60", shorts: ["#c8323c", "#1d4fbf", "#f5b301", "#0ea5a5", "#e0559a"][i], socks: "#a86f49", shoes: "#a86f49" });
    p.swim = true;
    p.y = 0.2;
    p.z = pool.z0 + (pool.d / 6) * (i + 0.5);
    return { p, pace: 1.7 + ((i * 3) % 5) * 0.16, offset: i * 5 };
  });
  const chessGround = GROUNDS.find((g) => g.slug === "chess");
  const thinkers = [-1, 1].map((s) =>
    people.add({ shirt: s < 0 ? "#eef2ff" : "#f5b301", x: chessGround.x + s * 5, z: chessGround.z, yaw: s < 0 ? Math.PI / 2 : -Math.PI / 2 }),
  );
  // Students strolling along the walkways.
  const strollers = Array.from({ length: 9 }, (_, i) => {
    const lane = [-13.5, 7.5, 28][i % 3] + ((i % 2) * 2 - 1) * 1.3;
    const dir = i % 2 ? 1 : -1;
    const p = people.add({
      shirt: ["#8fb3ff", "#ffd166", "#f28ab2", "#9be0c3", "#ffffff"][i % 5],
      shorts: "#26335f",
      shoes: "#222222",
      x: -44 + i * 11,
      z: lane,
      yaw: (dir * Math.PI) / 2,
    });
    return { p, dir, pace: 1.2 + (i % 4) * 0.5 };
  });

  const hero = people.add({ shirt: "#f5b301", shorts: "#0a2472", socks: "#f3f6ff", shoes: "#e8501f", x: START.x, z: START.z, yaw: Math.PI, scale: 1.12 });
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#f5b301", transparent: true, opacity: 0.9, depthWrite: false }),
  );
  ring.position.y = 0.06;
  const flag = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.45, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }));
  flag.position.y = 0.07;
  flag.visible = false;
  scene.add(ring, flag);

  const markers = createMarkers(scene);
  let game = null;
  let mode = "tour";
  let yaw = 0;
  let near = null;
  let path = [];
  let hurry = 1;
  let air = 0;
  let stuck = 0;
  const visited = new Set();
  const keys = { x: 0, z: 0, sprint: false };
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const wantEye = new THREE.Vector3();
  const wantLook = new THREE.Vector3();
  let fresh = true;
  let blend = 3;
  const cheers = {};
  const matrix = new THREE.Matrix4();
  const hold = new THREE.Vector3();

  function cheer(slug, amount = 1) {
    cheers[slug] = Math.max(cheers[slug] || 0, amount);
  }

  function push() {
    colliders.forEach((c) => {
      if (c.r) {
        const dx = hero.x - c.x;
        const dz = hero.z - c.z;
        const d = Math.hypot(dx, dz) || 0.01;
        const gap = c.r + 0.35;
        if (d < gap) {
          hero.x = c.x + (dx / d) * gap;
          hero.z = c.z + (dz / d) * gap;
        }
        return;
      }
      const ox = c.hw + 0.3 - Math.abs(hero.x - c.x);
      const oz = c.hd + 0.3 - Math.abs(hero.z - c.z);
      if (ox > 0 && oz > 0) {
        if (ox < oz) hero.x += Math.sign(hero.x - c.x || 1) * ox;
        else hero.z += Math.sign(hero.z - c.z || 1) * oz;
      }
    });
    hero.x = clamp(hero.x, -LIMITS.x, LIMITS.x);
    hero.z = clamp(hero.z, LIMITS.north, LIMITS.south);
  }

  function walk(dt) {
    let dx = keys.x * Math.cos(yaw) + keys.z * Math.sin(yaw);
    let dz = -keys.x * Math.sin(yaw) + keys.z * Math.cos(yaw);
    let pace = Math.hypot(dx, dz);
    if (pace > 0.12) {
      path = [];
      const top = keys.sprint ? SPRINT : WALK;
      const k = Math.min(1, pace) / pace;
      dx *= k * top;
      dz *= k * top;
    } else if (path.length) {
      const [tx, tz] = path[0];
      const ax = tx - hero.x;
      const az = tz - hero.z;
      const d = Math.hypot(ax, az);
      const speed = Math.min(WALK * hurry, d / dt);
      dx = d ? (ax / d) * speed : 0;
      dz = d ? (az / d) * speed : 0;
      if (d < 0.35) path.shift();
    } else {
      dx = 0;
      dz = 0;
    }
    const swimming = hero.x > pool.x0 && hero.x < pool.x1 && hero.z > pool.z0 && hero.z < pool.z1;
    if (swimming) {
      dx *= 0.55;
      dz *= 0.55;
    }
    pace = Math.hypot(dx, dz);
    const bx = hero.x;
    const bz = hero.z;
    hero.x += dx * dt;
    hero.z += dz * dt;
    push();
    // A walk that is blocked by a tree or a table gives up instead of running on the spot.
    if (path.length && pace > 1 && Math.hypot(hero.x - bx, hero.z - bz) < pace * dt * 0.25) {
      stuck += dt;
      if (stuck > 0.6) path = [];
    } else stuck = 0;
    if (pace > 0.2) hero.yaw = turn(hero.yaw, Math.atan2(dx, dz), 1 - Math.exp(-dt * 12));
    hero.speed += (Math.min(pace, 11) - hero.speed) * (1 - Math.exp(-dt * 12));
    hero.swim = swimming;
    if (swimming) {
      hero.y = 0.22;
      air = 0;
    } else {
      if (hero.y > 0 || air > 0) {
        air -= 17 * dt;
        hero.y = Math.max(0, hero.y + air * dt);
        if (!hero.y) air = 0;
      }
    }
    flag.visible = path.length > 0;
    if (flag.visible) flag.position.set(path[path.length - 1][0], 0.07, path[path.length - 1][1]);
  }

  function locate() {
    let best = null;
    let least = 3.4;
    GROUNDS.forEach((g) => {
      const d = Math.hypot(Math.max(0, Math.abs(hero.x - g.x) - g.w / 2), Math.max(0, Math.abs(hero.z - g.z) - g.d / 2));
      if (d < least) {
        least = d;
        best = g;
      }
    });
    // Walking past on the way somewhere else should not swing the camera about.
    if (path.length > 1) best = null;
    if (best === near) return;
    near = best;
    onGround?.(best?.slug || null);
    if (best) {
      cheer(best.slug, 0.8);
      if (!visited.has(best.slug)) {
        visited.add(best.slug);
        onVisit?.(visited.size);
      }
    }
  }

  function playMatch(match, dt, time) {
    const { touches, length, ball, shade, ground } = match;
    match.clock = (match.clock + dt) % length;
    const now = match.clock;
    let i = touches.length - 1;
    while (touches[i].time > now) i -= 1;
    const a = touches[i];
    const b = touches[(i + 1) % touches.length];
    const t = (now - a.time) / a.flight;
    if (i !== match.last) {
      if (b.style === "goal" || a.style === "goal") cheer(ground.slug, a.style === "goal" ? 1.3 : 0.4);
      match.last = i;
    }

    let bx = a.x + (b.x - a.x) * t;
    let bz = a.z + (b.z - a.z) * t;
    let by = a.h + (b.h - a.h) * t + 4 * a.arc * t * (1 - t);
    const carrier = (a.style === "dribble" || a.style === "carry") && match.actors[a.who].person;
    if (a.style === "dribble" && a.h > 0.5) by = match.r + Math.abs(Math.cos(now * 7)) * 0.75;
    if (a.style === "carry") by = 1.05;
    ball.position.set(bx, Math.max(match.r, by), bz);
    shade.position.set(bx, 0.05, bz);
    shade.scale.setScalar(1 + by * 0.12);
    if (match.kind === "disc") ball.rotation.set(0.12, time * 14, 0);
    else if (match.kind === "shuttle") ball.lookAt(bx - (b.x - a.x), by - (b.h - a.h) - 4 * a.arc * (1 - 2 * t), bz - (b.z - a.z));
    else if (match.r > 0.08) {
      ball.rotation.x += dt * 5;
      ball.rotation.z -= dt * 3 * Math.sign(b.x - a.x);
    }

    match.actors.forEach((actor) => {
      const p = actor.person;
      let next = null;
      let wait = 99;
      let done = null;
      let since = 99;
      actor.touches.forEach((c) => {
        const ahead = (c.time - now + length) % length;
        const ago = (now - c.time + length) % length;
        if (ahead < wait) {
          wait = ahead;
          next = c;
        }
        if (ago < since) {
          since = ago;
          done = c;
        }
      });

      // Where to be: at the next touch in time for it, otherwise drifting with play.
      let tx = actor.home[0] + (bx - ground.x) * 0.13 + Math.sin(time * 0.7 + actor.i * 2) * 0.35;
      let tz = actor.home[1] + (bz - ground.z) * 0.13 + Math.cos(time * 0.6 + actor.i) * 0.35;
      let pace = ground.slug === "cricket" || ground.slug === "snooker" ? 1.4 : 2.4;
      if (ground.slug === "table-tennis" || ground.slug === "snooker") {
        [tx, tz] = actor.home;
      }
      if (next && wait < 2.6) {
        const after = touches[(touches.indexOf(next) + 1) % touches.length];
        const f = Math.atan2(after.x - next.x, after.z - next.z);
        const back = ground.slug === "snooker" ? 1.55 : next.h > 2 ? 0.12 : 0.42;
        tx = next.x - Math.sin(f) * back;
        tz = next.z - Math.cos(f) * back;
        pace = Math.hypot(tx - p.x, tz - p.z) / Math.max(0.12, wait - 0.12);
      }
      if (carrier === p) {
        const f = Math.atan2(b.x - a.x, b.z - a.z);
        tx = bx - Math.sin(f) * 0.35 - Math.cos(f) * 0.22;
        tz = bz - Math.cos(f) * 0.35 + Math.sin(f) * 0.22;
        pace = 12;
      }
      const dx = tx - p.x;
      const dz = tz - p.z;
      const d = Math.hypot(dx, dz);
      const go = Math.min(d, Math.min(pace, 12) * dt);
      if (d > 0.03) {
        p.x += (dx / d) * go;
        p.z += (dz / d) * go;
      }
      const speed = Math.min(go / dt, 7.5);
      p.speed += (speed - p.speed) * (1 - Math.exp(-dt * 10));

      p.move = null;
      let face = Math.atan2(bx - p.x, bz - p.z);
      if (next?.move && wait < 0.42) {
        p.move = next.move;
        p.at = -wait / 0.42;
        const after = touches[(touches.indexOf(next) + 1) % touches.length];
        if (wait < 0.25 && next.move !== "catch") face = Math.atan2(after.x - next.x, after.z - next.z);
      } else if (done?.move && since < 0.42) {
        p.move = done.move;
        p.at = since / 0.42;
      }
      if (carrier === p || (p.speed > 3.4 && !p.move)) face = Math.atan2(dx, dz);
      if (d > 0.02 || p.move || p.speed < 1) p.yaw = turn(p.yaw, face, 1 - Math.exp(-dt * 9));
      p.cheer = 0;
    });
  }

  const chess = { step: -1, clock: 1.5, men: startingMen(), from: null, mover: null };
  function playChess(dt, force) {
    chess.clock -= dt;
    if (chess.clock <= 0 || force) {
      chess.clock = 2.3;
      chess.step = (chess.step + 1) % (OPENING.length + 2);
      if (chess.step === 0) chess.men = startingMen();
      const mv = OPENING[chess.step - 1];
      chess.mover = mv ? chess.men.find((q) => q.file === mv[0] && q.rank === mv[1]) : null;
      chess.move = mv;
    }
    const t = clamp((2.3 - chess.clock) / 0.7, 0, 1);
    const e = t * t * (3 - 2 * t);
    if (chess.mover) {
      const [f0, r0, f1, r1] = chess.move;
      chess.mover.file = f0 + (f1 - f0) * e;
      chess.mover.rank = r0 + (r1 - r0) * e;
      chess.mover.lift = Math.sin(e * Math.PI) * 1.1;
    }
    special.chess.set(chess.men);
    thinkers.forEach((p, i) => {
      p.move = chess.mover && t < 1 && (chess.step - 1) % 2 === i ? "point" : null;
      p.at = t * 2 - 1;
    });
  }

  // Any tree standing between the camera and the player folds away.
  const folded = new Array(trees.spots.length).fill(1);
  function clearView(dt) {
    let changed = false;
    const vx = hero.x - eye.x;
    const vz = hero.z - eye.z;
    const span = vx * vx + vz * vz || 1;
    trees.spots.forEach(([x, z, size], i) => {
      const t = ((x - eye.x) * vx + (z - eye.z) * vz) / span;
      const gap = Math.hypot(eye.x + vx * t - x, eye.z + vz * t - z);
      const close = Math.hypot(eye.x - x, eye.z - z) < 6;
      const want = mode === "walk" && ((t > -0.1 && t < 0.97 && gap < 2.3) || close) ? 0.001 : 1;
      if (Math.abs(want - folded[i]) < 0.002) return;
      folded[i] += (want - folded[i]) * Math.min(1, dt * 9);
      if (Math.abs(want - folded[i]) < 0.004) folded[i] = want;
      changed = true;
      const s = size * folded[i];
      matrix.makeRotationY(i);
      matrix.scale(hold.set(s, s, s)).setPosition(x, 0, z);
      trees.trunks.setMatrixAt(i, matrix);
      trees.crowns.setMatrixAt(i, matrix);
    });
    if (changed) {
      trees.trunks.instanceMatrix.needsUpdate = true;
      trees.crowns.instanceMatrix.needsUpdate = true;
    }
  }

  function crowd(time) {
    fans.forEach(([x, y, z, slug], i) => {
      const c = Math.min(1, cheers[slug] || 0);
      const hop = c > 0.04 ? Math.abs(Math.sin(time * 8 + i * 1.3)) * 0.5 * c : 0;
      matrix.makeTranslation(x, y + hop, z);
      fanMesh.setMatrixAt(i, matrix);
      fanHeads.setMatrixAt(i, matrix);
    });
    fanMesh.instanceMatrix.needsUpdate = true;
    fanHeads.instanceMatrix.needsUpdate = true;
  }

  function film(dt, time) {
    const tall = camera.aspect < 0.95;
    if (game) {
      const { eye: from, look: to } = game.camera();
      wantLook.set(...to);
      wantEye.set(...from);
      // A tall screen needs more distance to fit the same width.
      if (tall) wantEye.sub(wantLook).multiplyScalar(1.45).add(wantLook);
    } else if (mode === "tour") {
      const a = still ? 0.25 : Math.sin(time * 0.07) * 0.55 + 0.2;
      const r = tall ? 66 : 52;
      wantEye.set(Math.sin(a) * r, tall ? 34 : 24, Math.cos(a) * r - 4);
      // Leaves the headline room on the left, or above on a phone.
      wantLook.set(tall ? 0 : -13 * Math.cos(a), tall ? 9 : 1, (tall ? -8 : -9) + (tall ? 0 : 13 * Math.sin(a)));
    } else if (near) {
      // Watch from a corner, so nets are seen across and not edge-on.
      const reach = Math.max(9, near.w * (tall ? 1 : 0.62));
      const angle = yaw + (tall ? 0.24 : 0.42);
      const fx = hero.x + (near.x - hero.x) * (tall ? 0.6 : 0.85);
      const fz = hero.z + (near.z - hero.z) * 0.68;
      const back = reach + Math.max(0, hero.z - fz) * 0.55;
      // On a wide screen the ground sits left of centre, clear of the card.
      const aside = tall ? 0 : reach * 0.13;
      const ax = Math.cos(angle) * aside;
      const az = -Math.sin(angle) * aside;
      wantLook.set(fx + ax, tall ? 2.2 : 0.9, fz + az);
      wantEye.set(fx + ax + Math.sin(angle) * back, reach * 0.52 + 1.6, fz + az + Math.cos(angle) * back);
    } else {
      const back = tall ? 12.5 : 10;
      wantLook.set(hero.x, 1.5, hero.z - 1.5 * Math.cos(yaw));
      wantEye.set(hero.x + Math.sin(yaw) * back, tall ? 7.4 : 5.4, hero.z + Math.cos(yaw) * back);
    }
    if (fresh) {
      eye.copy(wantEye);
      look.copy(wantLook);
      fresh = false;
    }
    blend += ((game ? 4.5 : mode === "tour" ? 1.4 : near ? 2.6 : 4.2) - blend) * Math.min(1, dt * 1.5);
    const k = 1 - Math.exp(-dt * blend);
    eye.lerp(wantEye, k);
    look.lerp(wantLook, k);
    camera.position.copy(eye);
    camera.lookAt(look);
    // Boards and lamps step aside before they can block the view.
    const ahead = (x, z) => Math.hypot(eye.x - x, eye.z - z);
    plates.forEach(({ sprite, x, z }) => {
      const blocks = game || (near && mode === "walk" && z > near.z);
      sprite.material.opacity = blocks ? 0 : clamp((ahead(x, z) - 10) / 4, 0, 1);
      sprite.visible = sprite.material.opacity > 0.02;
    });
    lamps.forEach(({ lamp, x, z }) => {
      lamp.visible = ahead(x, z) > (mode === "walk" ? 9 : 6) && !(near && mode === "walk" && z > near.z + 1) && !(game && ahead(x, z) < 16);
    });
  }

  function step(dt, time) {
    if (game) game.update(dt);
    else if (mode === "walk") {
      walk(dt);
      locate();
    }
    ring.position.set(hero.x, hero.swim ? 0.3 : 0.06, hero.z);
    ring.visible = mode === "walk" && !game;
    ring.scale.setScalar(1 + Math.sin(time * 4) * 0.06);
    Object.keys(cheers).forEach((k) => {
      cheers[k] *= Math.exp(-dt * 0.75);
    });
    matches.forEach((m) => {
      if (m.slug !== game?.slug) playMatch(m, dt, time);
    });
    if (game?.slug !== "chess") playChess(dt);
    special.water.value = time;
    if (game?.slug !== "swimming") swimmers.forEach(({ p, pace, offset }) => {
      const run = pool.x1 - pool.x0 - 2;
      const s = ((time * pace + offset) % (run * 2)) / run;
      p.x = pool.x0 + 1 + (s < 1 ? s : 2 - s) * run;
      p.yaw = s < 1 ? Math.PI / 2 : -Math.PI / 2;
      p.speed = 2;
    });
    strollers.forEach(({ p, dir, pace }) => {
      p.x += dir * pace * dt;
      if (Math.abs(p.x) > 49) p.x = -dir * 49;
      p.speed = pace;
    });
    cup.rotation.y = time * 0.5;
    hero.cheer *= Math.exp(-dt * 1.6);
    people.list.forEach((p) => people.draw(p, dt, time));
    people.flush();
    crowd(time);
    film(dt, time);
    clearView(dt);
  }

  function layout() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.95 ? 52 : 42;
    camera.updateProjectionMatrix();
  }

  let frame = 0;
  let last = 0;
  let clock = 0;
  let visible = true;
  let paused = false;
  const draw = () => renderer.render(scene, camera);

  function loop(now) {
    frame = requestAnimationFrame(loop);
    const dt = clamp((now - (last || now - 16)) / 1000, 0.001, 0.05);
    last = now;
    clock += dt;
    step(dt, clock);
    draw();
  }

  function sync() {
    const run = !paused && visible && !document.hidden && !(still && mode === "tour");
    if (run && !frame) {
      last = 0;
      frame = requestAnimationFrame(loop);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  const resize = new ResizeObserver(() => {
    layout();
    if (!frame) {
      fresh = true;
      film(0.001, clock);
      draw();
    }
  });
  resize.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      keys.x = 0;
      keys.z = 0;
    }
    sync();
  });
  sight.observe(canvas);
  document.addEventListener("visibilitychange", sync);

  layout();
  playChess(0, true);
  step(0.016, 0);
  draw();
  sync();

  const caster = new THREE.Raycaster();
  const flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();

  const controller = {
    get mode() {
      return mode;
    },
    get ground() {
      return near?.slug || null;
    },
    enter() {
      if (mode === "walk") return;
      mode = "walk";
      blend = 1.2;
      onEnter?.(true);
      sync();
    },
    leave() {
      controller.quit();
      mode = "tour";
      path = [];
      near = null;
      keys.x = 0;
      keys.z = 0;
      blend = 0.8;
      onGround?.(null);
      onEnter?.(false);
      sync();
      if (still) {
        fresh = true;
        film(0.001, 0);
        draw();
      }
    },
    steer(x, z, sprint = false) {
      keys.x = x;
      keys.z = z;
      keys.sprint = sprint;
      game?.steer(x, z);
    },
    jump() {
      if (game || hero.swim || hero.y > 0) return;
      air = 6.6;
      hero.y = 0.01;
      hero.cheer = 1.2;
      if (near) cheer(near.slug, 1.3);
    },
    turnBy(dx) {
      yaw = clamp(yaw - dx * 0.006, -1.1, 1.1);
    },
    // Screen point, in -1..1 on both axes.
    walkTo(x, y) {
      if (game) return;
      caster.setFromCamera(new THREE.Vector2(x, y), camera);
      if (!caster.ray.intersectPlane(flat, hit)) return;
      hurry = 1.25;
      path = [[clamp(hit.x, -LIMITS.x, LIMITS.x), clamp(hit.z, LIMITS.north, LIMITS.south)]];
    },
    goTo(slug) {
      const ground = GROUNDS.find((g) => g.slug === slug);
      if (!ground) return;
      controller.quit();
      controller.enter();
      path = route(hero, ground);
      let total = 0;
      path.reduce(
        (from, to) => {
          total += Math.hypot(to[0] - from[0], to[1] - from[1]);
          return to;
        },
        [hero.x, hero.z],
      );
      hurry = clamp(total / 4 / WALK, 1.2, 3.4);
    },
    // Starts the game at the ground the visitor is standing at.
    play() {
      if (!near) return;
      controller.quit();
      path = [];
      flag.visible = false;
      const { slug } = near;
      yaw = 0;
      hero.y = 0;
      hero.swim = false;
      game = createGame(slug, {
        ground: near,
        hero,
        match: matches.find((m) => m.slug === slug),
        markers,
        special,
        swimmers,
        hud: (patch) => onHud?.(patch),
        meter: (value) => onMeter?.(value),
        cheer: (amount) => {
          cheer(slug, amount);
          hero.cheer = 0;
        },
        end: (score) => {
          controller.quit();
          hero.cheer = 1.4;
          cheer(slug, 1.3);
          onGameEnd?.(slug, score);
        },
      });
      people.equip(hero, game.item);
      blend = 5;
      game.start();
    },
    quit() {
      if (!game) return;
      const { slug } = game;
      game.dispose();
      game = null;
      people.equip(hero, null);
      if (slug === "chess") playChess(0, true);
      const g = GROUNDS.find((o) => o.slug === slug);
      [hero.x, hero.z] = g.stand;
      hero.yaw = Math.PI;
      blend = 2;
    },
    press() {
      game?.press();
    },
    choose(i) {
      game?.choose(i);
    },
    setPaused(value) {
      paused = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", sync);
      scene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().filter(Boolean).forEach((m) => {
          m.map?.dispose();
          m.dispose();
        });
        if (o.isInstancedMesh) o.dispose();
      });
      renderer.dispose();
    },
  };
  return controller;
}
