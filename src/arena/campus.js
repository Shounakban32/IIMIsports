import * as THREE from "three";
import { courtFor } from "./courts";
import { courtTexture } from "./textures";

// The map. `w` is the width of each ground; its depth is always two thirds.
// Visitors watch from the south side, so the walkways run in front of each row.
export const GROUNDS = [
  { slug: "cricket", x: -34, z: -28, w: 32 },
  { slug: "football", x: 0, z: -27.5, w: 28 },
  { slug: "frisbee", x: 33, z: -27, w: 25 },
  { slug: "basketball", x: -36, z: -3, w: 17 },
  { slug: "volleyball", x: -17, z: -3, w: 14 },
  { slug: "badminton", x: 17.5, z: -3, w: 12.5 },
  { slug: "tennis", x: 36, z: -3, w: 17.5 },
  { slug: "swimming", x: -33, z: 18.5, w: 20 },
  { slug: "throwball", x: -13.5, z: 18.5, w: 13 },
  { slug: "chess", x: 3.5, z: 18.5, w: 13 },
  { slug: "table-tennis", x: 18.5, z: 18.5, w: 9 },
  { slug: "snooker", x: 32, z: 18.5, w: 9 },
].map((g) => {
  const d = (g.w * 2) / 3;
  const row = g.z < -20 ? 0 : g.z < 5 ? 1 : 2;
  const lane = [-13.5, 7.5, 28][row];
  return { ...g, d, row, lane, stand: [g.x - g.w * 0.2, Math.min(lane, g.z + d / 2 + 2)] };
});

export const LIMITS = { x: 50, north: -42, south: 31 };
export const START = { x: 0, z: 7.5 };
const AISLE = -5;

// Corner points of a walk that sticks to the running-track paths.
export function route(from, ground) {
  const lanes = [-13.5, 7.5, 28];
  const near = lanes.reduce((a, b) => (Math.abs(b - from.z) < Math.abs(a - from.z) ? b : a));
  const points = [[from.x, near]];
  if (near !== ground.lane) points.push([AISLE, near], [AISLE, ground.lane]);
  points.push([ground.x, ground.lane], ground.stand);
  return points;
}

const mat = (color, more) => new THREE.MeshLambertMaterial({ color, ...more });

function groundTexture() {
  const W = 2048;
  const H = 1536;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  // World units: x -80..80, z -65..55
  ctx.scale(W / 160, H / 120);
  ctx.translate(80, 65);
  ctx.fillStyle = "#14452f";
  ctx.fillRect(-80, -65, 160, 120);
  ctx.fillStyle = "#174d35";
  for (let x = -80; x < 80; x += 8) ctx.fillRect(x, -65, 4, 120);

  const paths = new Path2D();
  [-13.5, 7.5, 28].forEach((z) => {
    paths.moveTo(-50, z);
    paths.lineTo(50, z);
  });
  [-50, AISLE, 50].forEach((x) => {
    paths.moveTo(x, -13.5);
    paths.lineTo(x, 28);
  });
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#f3f6ff";
  ctx.lineWidth = 4.5;
  ctx.stroke(paths);
  ctx.strokeStyle = "#b3402a";
  ctx.lineWidth = 4.2;
  ctx.stroke(paths);
  ctx.strokeStyle = "rgba(243,246,255,.75)";
  ctx.lineWidth = 1.5;
  ctx.stroke(paths);
  ctx.strokeStyle = "#b3402a";
  ctx.lineWidth = 1.3;
  ctx.stroke(paths);

  ctx.fillStyle = "#f3f6ff";
  ctx.beginPath();
  ctx.arc(0, -3, 8.2, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#0a2472";
  ctx.beginPath();
  ctx.arc(0, -3, 7.9, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "#f5b301";
  ctx.lineWidth = 0.25;
  [3.4, 6.6].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, -3, r, 0, 7);
    ctx.stroke();
  });

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function netTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = 5;
  ctx.strokeRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

function nameplate(text) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#050d28";
  ctx.beginPath();
  ctx.roundRect(4, 14, 504, 100, 14);
  ctx.fill();
  ctx.fillStyle = "#f5b301";
  ctx.fillRect(4, 104, 504, 10);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 58px 'Archivo Variable', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 61, 470);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }));
  s.scale.set(5.2, 1.3, 1);
  return s;
}

export function buildCampus(scene) {
  const colliders = [];
  const plates = [];
  const lamps = [];
  const box = (parent, w, h, d, x, y, z, material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const post = (parent, r, h, x, z, material) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), material);
    m.position.set(x, h / 2, z);
    parent.add(m);
    return m;
  };

  const white = mat("#f3f6ff");
  const steel = mat("#93a0c4");
  const wood = mat("#6a3b1d");
  const gold = new THREE.MeshStandardMaterial({ color: "#f5b301", metalness: 0.55, roughness: 0.3, emissive: "#6b4300" });
  const mesh = netTexture();
  const net = (parent, w, h, x, y, z, turn = 0, tilt = 0) => {
    const map = mesh.clone();
    map.repeat.set(w * 3, h * 3);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }),
    );
    m.position.set(x, y, z);
    m.rotation.set(tilt, turn, 0);
    parent.add(m);
  };

  const land = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshLambertMaterial({ map: groundTexture() }));
  land.rotation.x = -Math.PI / 2;
  land.position.z = -5;
  scene.add(land);

  // ---- grounds ----
  const special = {};
  const glowMap = (() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(210,224,255,.55)");
    g.addColorStop(1, "rgba(160,190,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const glowMaterial = new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false });

  GROUNDS.forEach((g) => {
    const group = new THREE.Group();
    group.position.set(g.x, 0, g.z);
    scene.add(group);
    // Table games stand on a plain mat; everything else gets its court drawn.
    const mats = { "table-tennis": "#8f2f25", snooker: "#1b2f78" };
    const map = mats[g.slug] ? null : courtTexture(g.slug, 768);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(g.w, g.d),
      new THREE.MeshLambertMaterial(
        map ? { map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.42 } : { color: mats[g.slug] },
      ),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.035;
    group.add(floor);

    const X = (v) => (v - 150) * (g.w / 300);
    const plate = nameplate(courtFor(g.slug).label);
    plate.position.set(0, g.row === 0 ? 6.6 : 5.1, -g.d / 2 - 0.6);
    group.add(plate);
    plates.push({ sprite: plate, x: g.x, z: g.z - g.d / 2 - 0.6 });

    [[-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const h = g.row === 0 ? 8.5 : 6.2;
      const px = sx * (g.w / 2 + 0.4);
      const pz = sz * (g.d / 2 + 0.4);
      const lamp = new THREE.Group();
      group.add(lamp);
      post(lamp, 0.09, h, px, pz, steel);
      box(lamp, 1.1, 0.5, 0.16, px, h, pz, new THREE.MeshBasicMaterial({ color: "#f7f9ff" }));
      const glow = new THREE.Sprite(glowMaterial);
      glow.scale.setScalar(g.row === 0 ? 5 : 3.2);
      glow.position.set(px, h, pz + 0.2);
      lamp.add(glow);
      lamps.push({ lamp, x: g.x + px, z: g.z + pz });
    });

    const netAcross = (h, low, reach = 0.86) => {
      const span = g.d * reach;
      net(group, span, h - low, 0, (h + low) / 2, 0, Math.PI / 2);
      box(group, 0.05, 0.09, span, 0, h, 0, white);
      [-1, 1].forEach((s) => post(group, 0.06, h + 0.05, 0, (s * span) / 2, steel));
    };

    if (g.slug === "football") {
      [-1, 1].forEach((s) => {
        const x = s * X(285);
        [-1.9, 1.9].forEach((z) => post(group, 0.08, 2.3, x, z, white));
        const bar = box(group, 0.16, 0.16, 3.96, x, 2.3, 0, white);
        bar.castShadow = false;
        net(group, 3.8, 2.3, x + s * 1.1, 1.15, 0, Math.PI / 2);
        [-1.9, 1.9].forEach((z) => net(group, 1.1, 2.3, x + s * 0.55, 1.15, z));
      });
    }
    if (g.slug === "basketball") {
      [-1, 1].forEach((s) => {
        const x = s * g.w * 0.405;
        post(group, 0.13, 3.3, x + s * 1.3, 0, steel);
        box(group, 1.1, 0.14, 0.14, x + s * 0.8, 3.1, 0, steel);
        box(group, 0.07, 1.15, 1.9, x + s * 0.32, 3.25, 0, white);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), mat("#e8501f", { emissive: "#7a1d00" }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(x - s * 0.08, 2.78, 0);
        group.add(ring);
        const hoop = mesh.clone();
        hoop.repeat.set(8, 2);
        const basket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.2, 0.55, 16, 1, true),
          new THREE.MeshBasicMaterial({ map: hoop, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
        );
        basket.position.set(x - s * 0.08, 2.5, 0);
        group.add(basket);
      });
    }
    if (g.slug === "volleyball") netAcross(2.4, 1.45, 0.78);
    if (g.slug === "throwball") netAcross(2.15, 1.25, 0.72);
    if (g.slug === "badminton") netAcross(1.55, 0.8, 0.66);
    if (g.slug === "tennis") netAcross(1.05, 0, 0.76);
    if (g.slug === "cricket") {
      [-1, 1].forEach((s) => {
        [-0.16, 0, 0.16].forEach((z) => post(group, 0.03, 0.78, s * X(192), z, mat("#f5b301")));
      });
    }
    if (g.slug === "table-tennis") {
      box(group, 3.3, 0.08, 1.85, 0, 0.8, 0, mat("#1450a8", { emissive: "#0a2a63" }));
      box(group, 3.34, 0.02, 0.05, 0, 0.85, 0, white);
      box(group, 0.05, 0.02, 1.85, 1.64, 0.85, 0, white);
      box(group, 0.05, 0.02, 1.85, -1.64, 0.85, 0, white);
      net(group, 1.95, 0.2, 0, 0.95, 0, Math.PI / 2);
      [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]].forEach(([x, z]) => post(group, 0.05, 0.78, x, z, steel));
      colliders.push({ x: g.x, z: g.z, hw: 1.9, hd: 1.15 });
    }
    if (g.slug === "snooker") {
      box(group, 4.2, 0.22, 2.3, 0, 0.78, 0, wood);
      box(group, 3.8, 0.04, 1.9, 0, 0.88, 0, mat("#0f7d49", { emissive: "#064a29" }));
      [[-1.8, -0.9], [1.8, -0.9], [-1.8, 0.9], [1.8, 0.9]].forEach(([x, z]) => post(group, 0.11, 0.7, x, z, wood));
      const reds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshLambertMaterial(), 13);
      const m = new THREE.Matrix4();
      const tone = new THREE.Color();
      let n = 0;
      for (let row = 0; row < 4; row += 1) {
        for (let k = 0; k <= row; k += 1) {
          m.setPosition(0.75 + row * 0.135, 0.97, (k - row / 2) * 0.155);
          reds.setMatrixAt(n, m);
          reds.setColorAt(n, tone.set("#c81e2c"));
          n += 1;
        }
      }
      [["#f5d90a", -1.2, 0.35], ["#1f9d55", -1.2, -0.35], ["#111111", 1.6, 0]].forEach(([c, x, z]) => {
        m.setPosition(x, 0.97, z);
        reds.setMatrixAt(n, m);
        reds.setColorAt(n, tone.set(c));
        n += 1;
      });
      group.add(reds);
      colliders.push({ x: g.x, z: g.z, hw: 2.3, hd: 1.4 });
    }
    if (g.slug === "swimming") {
      const w = g.w * 0.9;
      const d = g.d * 0.8;
      const water = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d, 60, 32),
        new THREE.ShaderMaterial({
          transparent: true,
          uniforms: { time: { value: 0 } },
          vertexShader: `uniform float time; varying vec2 vP;
            void main(){ vP = position.xy; vec3 p = position;
              p.z += sin(p.x*1.3+time*2.)*.05 + cos(p.y*1.9+time*1.6)*.04;
              gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
          fragmentShader: `uniform float time; varying vec2 vP;
            void main(){
              float c = sin(vP.x*3.+time*1.7+sin(vP.y*2.6+time))*sin(vP.y*3.4-time*1.3+cos(vP.x*2.1));
              vec3 col = mix(vec3(.02,.30,.52), vec3(.25,.78,.95), smoothstep(.2,.95,c)*.75+.18);
              gl_FragColor = vec4(col,.9);
              #include <colorspace_fragment>
            }`,
        }),
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.16;
      group.add(water);
      special.water = water.material.uniforms.time;
      special.pool = { x0: g.x - w / 2, x1: g.x + w / 2, z0: g.z - d / 2, z1: g.z + d / 2, d };
      const edge = mat("#dfe8ff");
      [-1, 1].forEach((s) => {
        box(group, w + 1, 0.24, 0.45, 0, 0.1, s * (d / 2 + 0.22), edge);
        box(group, 0.45, 0.24, d, s * (w / 2 + 0.22), 0.1, 0, edge);
      });
      for (let i = 1; i < 6; i += 1) {
        const z = -d / 2 + (d / 6) * i;
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, w, 8), mat(i % 2 ? "#e23b4a" : "#f5b301"));
        rope.rotation.z = Math.PI / 2;
        rope.position.set(0, 0.22, z);
        group.add(rope);
      }
    }
    if (g.slug === "chess") {
      const profile = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 18);
      const tall = profile([[0, 0], [0.27, 0], [0.27, 0.1], [0.13, 0.28], [0.1, 0.85], [0.2, 0.95], [0.12, 1.02], [0.17, 1.2], [0, 1.36]]);
      const pawn = profile([[0, 0], [0.22, 0], [0.22, 0.08], [0.1, 0.22], [0.08, 0.5], [0.15, 0.6], [0.14, 0.74], [0, 0.82]]);
      const unit = g.w / 300;
      const pieces = [];
      const back = new THREE.InstancedMesh(tall, new THREE.MeshLambertMaterial(), 16);
      const front = new THREE.InstancedMesh(pawn, new THREE.MeshLambertMaterial(), 16);
      const tone = new THREE.Color();
      const heights = [0.72, 0.84, 0.95, 1.12, 1.25, 0.95, 0.84, 0.72];
      for (let file = 0; file < 8; file += 1) {
        [0, 1, 6, 7].forEach((rank) => {
          const light = rank < 2;
          const big = rank === 0 || rank === 7;
          const inst = big ? back : front;
          const id = file + (light ? 0 : 8);
          inst.setColorAt(id, tone.set(light ? "#f3f6ff" : "#f5b301"));
          pieces.push({ inst, id, file, rank, size: big ? heights[file] : 0.95 });
        });
      }
      group.add(back, front);
      special.chess = {
        pieces,
        at: (file, rank) => [(70 + 20 * (rank + 0.5) - 150) * unit, (20 + 20 * (7.5 - file) - 100) * unit],
      };
    }
  });

  // ---- plaza ----
  const plaza = new THREE.Group();
  plaza.position.set(0, 0, -3);
  scene.add(plaza);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2, 0.8, 32), mat("#13296b"));
  base.position.y = 0.4;
  plaza.add(base);
  const cup = new THREE.Group();
  cup.position.y = 0.8;
  const cupShape = [[0, 0], [0.75, 0], [0.75, 0.16], [0.3, 0.4], [0.16, 0.9], [0.22, 1.1], [0.72, 1.6], [0.95, 2.3], [1, 2.9], [0.92, 2.9], [0.85, 2.3], [0.6, 1.7], [0, 1.4]];
  cup.add(new THREE.Mesh(new THREE.LatheGeometry(cupShape.map(([x, y]) => new THREE.Vector2(x, y)), 40), gold));
  [-1, 1].forEach((s) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.085, 10, 24, Math.PI * 1.15), gold);
    handle.position.set(s * 0.95, 2.2, 0);
    handle.rotation.z = s > 0 ? -Math.PI / 2 - 0.2 : Math.PI / 2 - 0.25;
    cup.add(handle);
  });
  plaza.add(cup);
  colliders.push({ x: 0, z: -3, r: 2.3 });

  // ---- stands behind the two big grounds ----
  const fans = [];
  const seat = mat("#1b2f78");
  [GROUNDS[0], GROUNDS[1], GROUNDS[2]].forEach((g) => {
    const w = g.w * 0.72;
    for (let step = 0; step < 4; step += 1) {
      const z = g.z - g.d / 2 - 2 - step * 0.95;
      box(scene, w, 0.5 + step * 0.5, 0.95, g.x, (0.5 + step * 0.5) / 2, z, seat);
      for (let x = -w / 2 + 0.5; x < w / 2 - 0.3; x += 0.72) {
        if (Math.random() < 0.82) fans.push([g.x + x, 0.5 + step * 0.5, z, g.slug]);
      }
    }
  });
  const fanMesh = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.2, 0.42, 3, 8).translate(0, 0.42, 0),
    new THREE.MeshLambertMaterial(),
    fans.length,
  );
  const fanHeads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.15, 10, 8).translate(0, 0.98, 0),
    new THREE.MeshLambertMaterial(),
    fans.length,
  );
  const tone = new THREE.Color();
  const shirts = ["#f5b301", "#eef2ff", "#1d4fbf", "#c8323c", "#0ea5a5"];
  fans.forEach((f, i) => {
    fanMesh.setColorAt(i, tone.set(shirts[Math.floor(Math.random() * 5)]));
    fanHeads.setColorAt(i, tone.set(["#8d5a3b", "#a86f49", "#c58a60"][i % 3]));
  });
  fanMesh.frustumCulled = false;
  fanHeads.frustumCulled = false;
  scene.add(fanMesh, fanHeads);

  // ---- trees, buildings and hills ----
  const spots = [];
  const free = (x, z) =>
    GROUNDS.every((g) => Math.abs(x - g.x) > g.w / 2 + 1.8 || z > g.z + g.d / 2 + 1.2 || z < g.z - g.d / 2 - (g.row ? 1.6 : 7)) &&
    [-13.5, 7.5, 28].every((l) => Math.abs(z - l) > 3) &&
    [-50, AISLE, 50].every((l) => Math.abs(x - l) > 3 || z < -16 || z > 31) &&
    // Nothing between a ground and the people watching it.
    GROUNDS.every((g) => Math.abs(x - g.x) > g.w / 2 + 3 || z < g.z || z > g.lane + 4) &&
    (z < 24 || Math.abs(x) > 54) &&
    Math.hypot(x, z + 3) > 9.5;
  for (let i = 0; i < 900 && spots.length < 130; i += 1) {
    const x = Math.random() * 140 - 70;
    const z = Math.random() * 84 - 50;
    if (free(x, z) && spots.every((s) => Math.hypot(s[0] - x, s[1] - z) > 2.4)) {
      spots.push([x, z, 0.75 + Math.random() * 0.75]);
    }
  }
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.17, 1.6, 7).translate(0, 0.8, 0), mat("#4a2f1d"), spots.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.15, 1).scale(1, 1.15, 1).translate(0, 2.5, 0), new THREE.MeshLambertMaterial({ flatShading: true }), spots.length);
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z, s], i) => {
    m4.makeRotationY(i).scale(new THREE.Vector3(s, s, s)).setPosition(x, 0, z);
    trunks.setMatrixAt(i, m4);
    crowns.setMatrixAt(i, m4);
    crowns.setColorAt(i, tone.set(["#1f6b45", "#2a7d4a", "#18593f", "#3b8a4c"][i % 4]));
    if (Math.abs(x) < 53 && z < 33) colliders.push({ x, z, r: 0.55 });
  });
  scene.add(trunks, crowns);

  const wall = (() => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1a2752";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = Math.random() < 0.55 ? "#ffd77a" : "#26356b";
        ctx.fillRect(4 + x * 16, 8 + y * 32, 8, 14);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  [[-48, 14, 7], [-30, 18, 5], [-9, 20, 9], [14, 16, 6], [33, 18, 8], [52, 14, 5]].forEach(([x, w, h]) => {
    box(scene, w, h, 7, x, h / 2, -57, new THREE.MeshBasicMaterial({ map: wall }));
  });
  const hills = mat("#0c1c46");
  [[-60, 30, 13], [-15, 40, 16], [35, 36, 14], [75, 26, 12]].forEach(([x, r, h]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), hills);
    hill.scale.set(r, h, 12);
    hill.position.set(x, -1, -76);
    scene.add(hill);
  });

  const stars = new Float32Array(900);
  for (let i = 0; i < 300; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const e = 0.12 + Math.random() * 1.1;
    stars.set([Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150], i * 3);
  }
  const sky = new THREE.BufferGeometry();
  sky.setAttribute("position", new THREE.BufferAttribute(stars, 3));
  scene.add(new THREE.Points(sky, new THREE.PointsMaterial({ color: "#c9d6ff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 })));

  const trees = { spots, trunks, crowns };
  return { trees, colliders, plates, lamps, special, cup, fans, fanMesh, fanHeads };
}
