import * as THREE from "three";

// Every person on the campus is drawn from the same few shapes, so a hundred
// people cost about a dozen draw calls. One shared skeleton is posed for each
// person in turn and its joints are copied into the instanced shapes.
// People face +z. A limb swings forwards with a negative x rotation.

const PARTS = {
  torso: { geometry: () => new THREE.CapsuleGeometry(0.19, 0.3, 4, 10).scale(1.12, 1, 0.78), each: 1, tint: "shirt" },
  hips: { geometry: () => new THREE.CapsuleGeometry(0.17, 0.08, 4, 10).scale(1.1, 1, 0.85), each: 1, tint: "shorts" },
  head: { geometry: () => new THREE.SphereGeometry(0.155, 16, 12).scale(0.94, 1.1, 1), each: 1, tint: "skin" },
  hair: { geometry: () => new THREE.SphereGeometry(0.168, 16, 8, 0, Math.PI * 2, 0, 1.55).scale(1, 1.12, 1.04).rotateX(-0.38), each: 1, tint: "hair" },
  upper: { geometry: () => new THREE.CapsuleGeometry(0.068, 0.2, 3, 8), each: 2, tint: "shirt" },
  fore: { geometry: () => new THREE.CapsuleGeometry(0.052, 0.22, 3, 8), each: 2, tint: "skin" },
  thigh: { geometry: () => new THREE.CapsuleGeometry(0.095, 0.27, 3, 8), each: 2, tint: "shorts" },
  shin: { geometry: () => new THREE.CapsuleGeometry(0.066, 0.3, 3, 8), each: 2, tint: "socks" },
  foot: { geometry: () => new THREE.CapsuleGeometry(0.06, 0.13, 3, 8).rotateX(Math.PI / 2), each: 2, tint: "shoes" },
};

const ITEMS = {
  racket: () => {
    const g = new THREE.TorusGeometry(0.15, 0.018, 6, 20).scale(1, 1.25, 1).translate(0, -0.52, 0);
    return merge([g, new THREE.CylinderGeometry(0.018, 0.022, 0.36, 6).translate(0, -0.16, 0)]);
  },
  paddle: () =>
    merge([
      new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16).rotateX(Math.PI / 2).translate(0, -0.2, 0),
      new THREE.CylinderGeometry(0.018, 0.018, 0.14, 6).translate(0, -0.06, 0),
    ]),
  bat: () =>
    merge([
      new THREE.BoxGeometry(0.12, 0.56, 0.06).translate(0, -0.55, 0),
      new THREE.CylinderGeometry(0.022, 0.022, 0.32, 6).translate(0, -0.12, 0),
    ]),
  cue: () => new THREE.CylinderGeometry(0.018, 0.01, 1.5, 6).translate(0, -0.45, 0),
};

function merge(list) {
  const position = [];
  const normal = [];
  list.forEach((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    position.push(...flat.attributes.position.array);
    normal.push(...flat.attributes.normal.array);
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return out;
}

const SKIN = ["#8d5a3b", "#a86f49", "#c58a60", "#6f452d", "#d6a27a"];
const HAIR = ["#17110e", "#231812", "#0e0c0d"];

const joint = (parent, x, y, z) => {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
};

function skeleton() {
  const root = new THREE.Object3D();
  const hips = joint(root, 0, 0.92, 0);
  const spine = joint(hips, 0, 0.08, 0);
  const head = joint(spine, 0, 0.72, 0.01);
  const limb = (side) => {
    const shoulder = joint(spine, side * 0.26, 0.47, 0);
    const elbow = joint(shoulder, 0, -0.29, 0);
    const hip = joint(hips, side * 0.105, -0.04, 0);
    const knee = joint(hip, 0, -0.42, 0);
    return {
      shoulder,
      elbow,
      hip,
      knee,
      upper: joint(shoulder, 0, -0.13, 0),
      fore: joint(elbow, 0, -0.13, 0),
      hand: joint(elbow, 0, -0.28, 0.02),
      thigh: joint(hip, 0, -0.2, 0),
      shin: joint(knee, 0, -0.2, 0),
      foot: joint(knee, 0, -0.41, 0.06),
    };
  };
  return { root, hips, spine, head, torso: joint(spine, 0, 0.26, 0), sides: [limb(-1), limb(1)] };
}

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

// Wind-up, contact and follow-through for each move. Values are
// [wind-up, contact, follow-through] and are blended over the running pose.
const MOVES = {
  kick: { legR: [0.95, -0.7, -1.25], kneeR: [1.3, 0.15, 0.1], armL: [-1, 0.2, 0.7], armR: [0.7, -0.3, -0.8], lean: [0.1, -0.1, -0.2] },
  swing: { armR: [0.5, -1.15, -1.9], outR: [1.3, 0.75, -0.5], elbowR: [-0.5, -0.1, -1], twist: [-0.9, 0.15, 0.8], armL: [-0.9, -0.5, 0.2] },
  smash: { armR: [-2.7, -2.9, -0.7], elbowR: [-1.9, -0.1, -0.2], armL: [-2.3, -1, 0.1], lean: [-0.25, 0.1, 0.4], twist: [-0.5, 0.1, 0.4], jump: [0.1, 0.42, 0] },
  lift: { armR: [0.5, -0.9, -2.4], elbowR: [-0.2, -0.1, -0.5], crouch: [0.16, 0.12, 0], twist: [-0.4, 0, 0.3] },
  set: { armL: [-2.4, -2.75, -2.9], armR: [-2.4, -2.75, -2.9], elbowL: [-1.3, -0.6, -0.1], elbowR: [-1.3, -0.6, -0.1], crouch: [0.16, 0.02, 0] },
  bump: { armL: [-0.7, -1.15, -1.5], armR: [-0.7, -1.15, -1.5], outL: [-0.32, -0.32, -0.3], outR: [-0.32, -0.32, -0.3], crouch: [0.26, 0.2, 0.05], lean: [0.4, 0.3, 0.1] },
  throw: { armL: [-2.5, -2, -1.1], armR: [-2.5, -2, -1.1], elbowL: [-1.5, -0.6, 0], elbowR: [-1.5, -0.6, 0], lean: [-0.2, 0.05, 0.3] },
  pass: { armL: [-1.1, -1.5, -1.5], armR: [-1.1, -1.5, -1.5], elbowL: [-1.7, -0.9, 0], elbowR: [-1.7, -0.9, 0] },
  shoot: { armL: [-2, -2.7, -2.9], armR: [-2, -2.8, -3], elbowL: [-1.6, -0.9, -0.3], elbowR: [-1.7, -0.7, 0], crouch: [0.22, 0, 0], jump: [0, 0.4, 0.1] },
  bowl: { armR: [1.2, -2.9, -5.4], armL: [-2.6, -0.6, 0.9], legL: [-0.9, -0.5, 0.2], legR: [0.7, 0.5, -0.3], lean: [-0.25, 0.1, 0.5], jump: [0.2, 0, 0] },
  bat: { armR: [0.5, -0.8, -2.3], armL: [-0.1, -0.9, -2.2], outR: [0.6, -0.25, -0.5], outL: [-0.5, -0.4, 0.2], twist: [-0.8, 0.1, 0.9], legL: [-0.1, -0.55, -0.5], kneeL: [0.2, 0.4, 0.4] },
  flick: { armR: [-0.9, -1.35, -1.5], outR: [-1.2, 0.3, 1.1], elbowR: [-1.4, -0.3, 0], twist: [0.8, 0, -0.5] },
  catch: { armL: [-1.4, -1.5, -1.1], armR: [-1.4, -1.5, -1.1], elbowL: [-0.4, -0.7, -1.5], elbowR: [-0.4, -0.7, -1.5], crouch: [0.05, 0.12, 0.04] },
  cue: { lean: [1.05, 1.05, 1], armL: [-2.2, -2.2, -2.1], armR: [0.1, -0.5, -0.65], elbowR: [-1.3, -1.1, -0.9], elbowL: [-0.05, -0.05, -0.05] },
  point: { armR: [-0.6, -1.5, -1.3], elbowR: [-1.2, -0.1, -0.2], lean: [0, 0.2, 0.1] },
};

const KEYS = ["lean", "twist", "crouch", "jump", "armL", "armR", "outL", "outR", "elbowL", "elbowR", "legL", "legR", "kneeL", "kneeR"];

export class People {
  constructor(scene, capacity) {
    this.capacity = capacity;
    this.list = [];
    this.bones = skeleton();
    this.meshes = {};
    this.items = {};
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    const add = (geometry, count, material) => {
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.frustumCulled = false;
      for (let i = 0; i < count; i += 1) mesh.setMatrixAt(i, zero);
      scene.add(mesh);
      return mesh;
    };
    Object.entries(PARTS).forEach(([key, part]) => {
      this.meshes[key] = add(part.geometry(), capacity * part.each, new THREE.MeshLambertMaterial());
    });
    Object.entries(ITEMS).forEach(([key, geometry]) => {
      this.items[key] = add(geometry(), 12, new THREE.MeshLambertMaterial({ color: key === "racket" ? "#f3f6ff" : key === "paddle" ? "#c8202f" : "#d8b27a" }));
      this.items[key].userData.used = 0;
    });
    this.shadow = add(
      new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2),
      capacity,
      new THREE.MeshBasicMaterial({ color: "#02060f", transparent: true, opacity: 0.38, depthWrite: false }),
    );
    this.pose = Object.fromEntries(KEYS.map((k) => [k, 0]));
    this.matrix = new THREE.Matrix4();
  }

  add({ shirt, shorts = "#101a3d", socks, shoes = "#f3f6ff", item, x = 0, z = 0, yaw = 0, scale }) {
    const index = this.list.length;
    if (index >= this.capacity) throw new Error("Too many people for this campus");
    const looks = {
      shirt,
      shorts,
      socks: socks || shirt,
      shoes,
      skin: SKIN[index % SKIN.length],
      hair: HAIR[index % HAIR.length],
    };
    const colour = new THREE.Color();
    Object.entries(PARTS).forEach(([key, part]) => {
      for (let i = 0; i < part.each; i += 1) {
        this.meshes[key].setColorAt(index * part.each + i, colour.set(looks[part.tint]));
      }
    });
    let slot = -1;
    if (item) {
      slot = this.items[item].userData.used;
      this.items[item].userData.used += 1;
    }
    const person = {
      index, item, slot, x, z, yaw, y: 0, speed: 0,
      phase: index * 1.7, scale: scale || 0.98 + ((index * 7) % 5) * 0.018,
      move: null, at: 0, swim: false, cheer: 0, tilt: 0,
    };
    this.list.push(person);
    return person;
  }

  // Hands someone a racket, bat or cue, or takes it away again.
  equip(p, item) {
    if (p.item === item) return;
    if (p.item) this.items[p.item].setMatrixAt(p.slot, this.matrix.makeScale(0, 0, 0));
    p.item = item || undefined;
    if (!item) return;
    p.slots ??= {};
    p.slots[item] ??= this.items[item].userData.used++;
    p.slot = p.slots[item];
  }

  // `at` runs from -1 (wind-up) through 0 (contact) to 1 (done).
  draw(p, dt, time) {
    const { pose, bones } = this;
    p.phase += dt * (2.2 + p.speed * 1.75);
    const run = Math.min(1, p.speed / 5);
    const s = Math.sin(p.phase);
    const stride = (0.28 + run * 0.62) * Math.min(1, p.speed * 1.4);
    const idle = 1 - Math.min(1, p.speed * 1.4);
    const breath = Math.sin(time * 2 + p.index) * 0.03;

    pose.lean = run * 0.2 + idle * 0.05;
    pose.twist = s * 0.12 * run;
    pose.crouch = idle * 0.035;
    pose.jump = Math.abs(Math.cos(p.phase)) * 0.06 * run;
    pose.legL = s * stride;
    pose.legR = -s * stride;
    pose.kneeL = Math.max(0, Math.cos(p.phase)) * stride * 1.5 + idle * 0.12;
    pose.kneeR = Math.max(0, -Math.cos(p.phase)) * stride * 1.5 + idle * 0.12;
    pose.armL = -s * stride * 0.95 - idle * 0.12;
    pose.armR = s * stride * 0.95 - idle * 0.12;
    pose.outL = 0.14 + breath;
    pose.outR = 0.14 + breath;
    pose.elbowL = -0.35 - run * 1.05;
    pose.elbowR = -0.35 - run * 1.05;

    const move = MOVES[p.move];
    if (move) {
      const a = Math.max(-1, Math.min(1, p.at));
      const weight = ease(Math.min(1, (1 - Math.abs(a)) * 2.6));
      KEYS.forEach((k) => {
        const v = move[k];
        if (!v) return;
        const target = a < 0 ? lerp(v[0], v[1], ease(1 + a)) : lerp(v[1], v[2], ease(a));
        pose[k] = lerp(pose[k], target, weight);
      });
    }
    if (p.cheer > 0.05) {
      const c = Math.min(1, p.cheer);
      pose.armL = lerp(pose.armL, -2.85 + Math.sin(time * 14) * 0.2, c);
      pose.armR = lerp(pose.armR, -2.85 - Math.sin(time * 14) * 0.2, c);
      pose.outL = lerp(pose.outL, 0.4, c);
      pose.outR = lerp(pose.outR, 0.4, c);
      pose.jump += Math.abs(Math.sin(time * 8 + p.index)) * 0.28 * c;
    }

    const { root, hips, spine, sides } = bones;
    root.scale.setScalar(p.scale);
    root.position.set(p.x, p.y + pose.jump, p.z);
    root.rotation.set(0, p.yaw, p.tilt || 0);
    hips.position.y = 0.92 - pose.crouch;
    hips.rotation.set(0, 0, 0);
    spine.rotation.set(pose.lean, pose.twist, 0);

    if (p.swim) {
      root.position.y = p.y;
      hips.position.y = 0;
      hips.rotation.x = 1.5;
      spine.rotation.set(-0.08, Math.sin(p.phase) * 0.3, 0);
      pose.armL = -p.phase;
      pose.armR = -p.phase - Math.PI;
      pose.elbowL = -0.25;
      pose.elbowR = -0.25;
      pose.legL = Math.sin(time * 13) * 0.25;
      pose.legR = -pose.legL;
      pose.kneeL = 0.1;
      pose.kneeR = 0.1;
    }

    ["L", "R"].forEach((k, i) => {
      const b = sides[i];
      const side = i ? 1 : -1;
      b.shoulder.rotation.set(pose[`arm${k}`], 0, pose[`out${k}`] * side);
      b.elbow.rotation.x = pose[`elbow${k}`];
      const bend = pose.crouch * 3.1;
      b.hip.rotation.set(pose[`leg${k}`] - bend, 0, 0);
      b.knee.rotation.x = pose[`knee${k}`] + bend * 1.9;
    });

    root.updateMatrixWorld(true);
    const { meshes } = this;
    const n = p.index;
    meshes.torso.setMatrixAt(n, bones.torso.matrixWorld);
    meshes.hips.setMatrixAt(n, hips.matrixWorld);
    meshes.head.setMatrixAt(n, bones.head.matrixWorld);
    meshes.hair.setMatrixAt(n, bones.head.matrixWorld);
    sides.forEach((b, i) => {
      ["upper", "fore", "thigh", "shin", "foot"].forEach((k) => meshes[k].setMatrixAt(n * 2 + i, b[k].matrixWorld));
    });
    if (p.item) this.items[p.item].setMatrixAt(p.slot, sides[1].hand.matrixWorld);
    this.matrix.makeTranslation(p.x, p.swim ? -1 : 0.045, p.z);
    this.shadow.setMatrixAt(n, this.matrix);
  }

  flush() {
    [...Object.values(this.meshes), ...Object.values(this.items), this.shadow].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
    });
  }
}
