import * as THREE from "three";
import { ballTextures, courtTexture } from "./textures";

// The floodlit arena behind the home page headline.
// createArena(canvas, options) returns a small controller; React owns the rest.

export const ARENA_SPORTS = ["football", "basketball", "cricket", "tennis", "volleyball"];

const NIGHT = "#050d28";
const GRAVITY = 13;
const BOUNCES_PER_SPORT = 4;
const RADIUS = { football: 0.86, basketball: 0.92, cricket: 0.62, tennis: 0.62, volleyball: 0.86 };

const floorVertex = `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const floorFragment = `
  uniform sampler2D from;
  uniform sampler2D to;
  uniform vec3 night;
  uniform vec2 ball;
  uniform float ballHeight;
  uniform float ballRadius;
  uniform float spread;
  uniform float ripple;
  varying vec3 vWorld;

  void main() {
    vec2 uv = (vWorld.xz - vec2(ball.x - 1.2, -0.6)) / vec2(17.0, 11.4) + 0.5;
    uv.y = 1.0 - uv.y;
    vec2 c = clamp(uv, 0.002, 0.998);
    float d = distance(vWorld.xz, ball);

    // The new court spreads out from the point of impact.
    float wave = smoothstep(spread, spread - 0.35, d);
    vec3 col = mix(texture2D(from, c).rgb, texture2D(to, c).rgb, wave);

    float pool = exp(-d * d * 0.035);
    col *= 0.05 + 1.25 * pool;

    float shadow = 1.0 - smoothstep(ballRadius * 0.45, ballRadius * (1.05 + ballHeight * 0.45), d);
    col *= 1.0 - shadow * (0.82 / (1.0 + ballHeight * 0.9));

    float edge = exp(-pow((d - spread) * 3.2, 2.0)) * step(spread, 21.0);
    col += vec3(1.0, 0.62, 0.05) * edge * exp(-spread * 0.16) * 1.1;
    float r = ripple * 5.0;
    col += vec3(0.8, 0.87, 1.0) * exp(-pow((d - r) * 7.0, 2.0)) * (1.0 - ripple) * 0.28;

    col = mix(col, night, smoothstep(5.0, 15.0, length(vWorld.xz - vec2(ball.x, 1.0))));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function crowd() {
  const count = 3600;
  const position = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const tier = Math.floor(Math.random() * 15);
    const angle = Math.PI * (1.02 + Math.random() * 0.96);
    const r = 17 + tier * 0.55;
    position.set([Math.cos(angle) * r * 1.35, 1.1 + tier * 0.36 + (tier > 7 ? 0.9 : 0), Math.sin(angle) * r], i * 3);
    seed[i] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, cheer: { value: 0 }, dpr: { value: 1 } },
    vertexShader: `
      attribute float seed;
      uniform float time; uniform float cheer; uniform float dpr;
      varying float vGlow; varying float vSeed;
      void main() {
        vSeed = seed;
        float flash = pow(max(0.0, sin(time * (0.6 + seed * 1.7) + seed * 90.0)), 24.0);
        vGlow = 0.34 + flash * 0.9 + cheer * step(0.45, fract(seed * 7.0 + time * 3.0));
        vec3 p = position;
        p.y += cheer * 0.35 * abs(sin(time * 9.0 + seed * 20.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = dpr * (3.4 + 3.4 * vGlow) * (22.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vGlow; varying float vSeed;
      void main() {
        float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
        vec3 c = mix(vec3(0.35, 0.5, 1.0), vec3(1.0, 0.76, 0.25), step(0.72, vSeed));
        gl_FragColor = vec4(c, a * vGlow);
      }`,
  });
  return new THREE.Points(geometry, material);
}

function beam(from, target) {
  const length = from.distanceTo(target) + 2;
  const geometry = new THREE.CylinderGeometry(0.35, 3.6, length, 40, 1, true);
  geometry.translate(0, -length / 2, 0);
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { power: { value: 1 } },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          vUv = uv;
          vN = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float power; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          float soft = pow(abs(dot(normalize(vN), normalize(vV))), 2.4);
          gl_FragColor = vec4(0.72, 0.82, 1.0, soft * pow(vUv.y, 1.7) * 0.2 * power);
        }`,
    }),
  );
  mesh.position.copy(from);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, -1, 0),
    target.clone().sub(from).normalize(),
  );
  return mesh;
}

function lampRig(position, target) {
  const lamps = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.12, 20),
    new THREE.MeshBasicMaterial({ color: "#f4f7ff" }),
    15,
  );
  const m = new THREE.Matrix4();
  for (let i = 0; i < 15; i += 1) {
    m.setPosition(((i % 5) - 2) * 0.3, (Math.floor(i / 5) - 1) * 0.3, 0);
    lamps.setMatrixAt(i, m);
  }
  lamps.position.copy(position);
  lamps.lookAt(target);
  return lamps;
}

function dust(count) {
  const position = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    position.set([Math.random() * 14 - 7, Math.random() * 6, Math.random() * 8 - 5], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: "#cdd9ff",
      size: 0.028,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );
}

export function createArena(canvas, { still = false, onSport, onImpact } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const small = window.innerWidth < 768;
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

  const cache = new Map();
  const art = (sport) => {
    if (!cache.has(sport)) cache.set(sport, { ...ballTextures(sport), court: courtTexture(sport) });
    return cache.get(sport);
  };

  let index = 0;
  let sport = ARENA_SPORTS[0];
  const first = art(sport);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 50),
    new THREE.ShaderMaterial({
      vertexShader: floorVertex,
      fragmentShader: floorFragment,
      uniforms: {
        from: { value: first.court },
        to: { value: first.court },
        night: { value: new THREE.Color(NIGHT) },
        ball: { value: new THREE.Vector2() },
        ballHeight: { value: 0 },
        ballRadius: { value: 0.86 },
        spread: { value: 40 },
        ripple: { value: 1 },
      },
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const u = floor.material.uniforms;

  const ballMaterial = new THREE.MeshStandardMaterial({
    map: first.map,
    bumpMap: first.bumpMap,
    bumpScale: 2.2,
    roughness: 0.58,
  });
  const squash = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), ballMaterial);
  ball.rotation.set(0.35, 0.4, 0.12);
  squash.add(ball);
  scene.add(squash);

  scene.add(new THREE.HemisphereLight("#a9bfff", "#2d6b4a", 1.15));
  const key = new THREE.DirectionalLight("#ffffff", 3.4);
  const rim = new THREE.DirectionalLight("#ffd27a", 2.2);
  scene.add(key, key.target, rim, rim.target);

  const stands = crowd();
  stands.material.uniforms.dpr.value = dpr;
  const motes = dust(small ? 90 : 220);
  scene.add(stands, motes);

  const lights = new THREE.Group();
  const beams = [];
  scene.add(lights);

  let ballX = 0;
  let base = 2.05;

  function layout() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tall = camera.aspect < 0.95;
    ballX = tall ? 0.55 : Math.min(3.1, 1.75 * camera.aspect);
    base = tall ? 1.35 : 2.05;
    camera.fov = tall ? 48 : 36;
    camera.position.set(0, tall ? 3.1 : 2.7, tall ? 10.2 : 9.6);
    camera.lookAt(0, tall ? 3.1 : 1.75, 0);
    camera.updateProjectionMatrix();
    u.ball.value.set(ballX, 0);
    squash.position.x = ballX;
    motes.position.x = ballX;
    key.position.set(ballX - 5, 9, 6);
    key.target.position.set(ballX, 1, 0);
    rim.position.set(ballX + 5, 5, -6);
    rim.target.position.set(ballX, 1, 0);

    lights.children.forEach((c) => {
      c.geometry.dispose();
      c.material.dispose();
    });
    lights.clear();
    beams.length = 0;
    const target = new THREE.Vector3(ballX, 0, 0);
    [-1, 1].forEach((side) => {
      const from = new THREE.Vector3(ballX + side * (tall ? 4 : 4.7), tall ? 9.4 : 5.5, -7);
      const b = beam(from, target);
      beams.push(b);
      lights.add(b);
      if (!tall) lights.add(lampRig(from, new THREE.Vector3(ballX, 2, 9)));
    });
  }

  let radius = RADIUS[sport];
  let y = 2;
  let v = 0;
  let boost = 0;
  let squeeze = 0;
  let cheer = 0;
  let shake = 0;
  let bounces = 0;
  let pending = null;
  let auto = true;
  const spin = new THREE.Vector3(0.5, 1.1, 0);

  function wear(next) {
    const look = art(next);
    u.from.value = u.to.value;
    u.to.value = look.court;
    u.spread.value = 0;
    ballMaterial.map = look.map;
    ballMaterial.bumpMap = look.bumpMap;
    sport = next;
    index = ARENA_SPORTS.indexOf(next);
    radius = RADIUS[next];
    onSport?.(next);
  }

  function impact() {
    bounces += 1;
    v = Math.sqrt(2 * GRAVITY * base) * (1 + boost);
    squeeze = 0.2 + boost * 0.18;
    u.ripple.value = 0;
    const big = boost > 0.2;
    boost *= 0.45;
    if (boost < 0.05) boost = 0;
    if (auto && bounces % BOUNCES_PER_SPORT === 0) {
      pending = ARENA_SPORTS[(index + 1) % ARENA_SPORTS.length];
    }
    const changed = pending && pending !== sport;
    if (changed) {
      wear(pending);
      spin.set(Math.random() * 2 - 1, 1 + Math.random() * 1.4, Math.random() - 0.5);
    }
    pending = null;
    if (changed || big) {
      onImpact?.();
      if (big) shake = 1;
    }
  }

  function place() {
    const s = 1 - squeeze;
    squash.scale.set(radius * (1 + squeeze * 0.55), radius * s, radius * (1 + squeeze * 0.55));
    squash.position.y = y + radius * s;
    u.ballHeight.value = y;
    u.ballRadius.value = radius;
  }

  function step(dt, time) {
    v -= GRAVITY * dt;
    y += v * dt;
    if (y <= 0) {
      y = 0;
      impact();
    }
    squeeze *= Math.exp(-dt * 13);
    cheer *= Math.exp(-dt * 0.9);
    shake *= Math.exp(-dt * 6);
    u.spread.value = Math.min(40, u.spread.value + dt * (4 + u.spread.value * 1.7));
    u.ripple.value = Math.min(1, u.ripple.value + dt * 1.5);
    ball.rotation.x += spin.x * dt;
    ball.rotation.y += spin.y * dt;
    spin.y += (0.9 * Math.sign(spin.y || 1) - spin.y) * dt * 0.5;
    spin.x += (0.35 * Math.sign(spin.x || 1) - spin.x) * dt * 0.5;
    stands.material.uniforms.time.value = time;
    stands.material.uniforms.cheer.value = cheer;
    motes.rotation.y = time * 0.02;
    // Floodlights strike up when the page opens, the way stadium lamps do.
    const strike = time < 1.1 ? (Math.sin(time * 47) > 0.1 ? time : 0.12) : 1;
    beams.forEach((b) => {
      b.material.uniforms.power.value = strike * (1 + cheer * 0.8);
    });
    camera.rotation.z = Math.sin(time * 60) * 0.006 * shake;
    place();
  }

  let frame = 0;
  let last = 0;
  let clock = 0;
  let visible = true;
  let paused = false;

  const draw = () => renderer.render(scene, camera);

  function loop(now) {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.033, (now - (last || now)) / 1000);
    last = now;
    clock += dt;
    step(dt, clock);
    draw();
  }

  function sync() {
    const run = !still && !paused && visible && !document.hidden;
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
    place();
    draw();
  });
  resize.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  sight.observe(canvas);
  document.addEventListener("visibilitychange", sync);

  layout();
  if (still) y = 1.1;
  place();
  draw();
  sync();

  // Paint the other sports while the browser is idle, so a change never stutters.
  const queue = ARENA_SPORTS.slice(1);
  let warm = 0;
  const warmNext = () => {
    const next = queue.shift();
    if (!next) return;
    const look = art(next);
    [look.map, look.bumpMap, look.court].forEach((t) => renderer.initTexture(t));
    warm = window.setTimeout(warmNext, 260);
  };
  warm = window.setTimeout(warmNext, 700);

  return {
    setSport(next) {
      auto = false;
      if (still || paused) {
        wear(next);
        u.spread.value = 40;
        place();
        draw();
      } else pending = next;
    },
    smash() {
      if (still || paused) return;
      boost = 0.5;
      cheer = 1;
      v = -9;
    },
    spinBy(dx, dy) {
      ball.rotation.y += dx * 0.012;
      ball.rotation.x += dy * 0.012;
      spin.set(dy * 0.5, dx * 0.5, 0);
      if (still || paused) draw();
    },
    setPaused(value) {
      paused = value;
      sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.clearTimeout(warm);
      resize.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cache.forEach((look) => Object.values(look).forEach((t) => t.dispose()));
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
