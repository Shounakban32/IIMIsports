import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A giant chess set. `set` places any list of men, so the same pieces serve
// the ongoing match and the puzzles.

const turnShape = (points) =>
  new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 20);
const block = (w, h, d, x, y, z, tilt = 0) =>
  new THREE.BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z);
const foot = [[0, 0], [0.27, 0], [0.27, 0.09], [0.14, 0.24]];

const shapes = {
  p: () => turnShape([...foot, [0.09, 0.48], [0.16, 0.56], [0.16, 0.68], [0.09, 0.78], [0, 0.8]]),
  r: () =>
    mergeGeometries([
      turnShape([...foot, [0.14, 0.7], [0.22, 0.76], [0.22, 0.92], [0, 0.92]]),
      ...[0, 1, 2, 3].map((i) => block(0.12, 0.12, 0.12, 0, 0.97, 0.15).rotateY((i * Math.PI) / 2)),
    ]),
  n: () =>
    mergeGeometries([
      turnShape([...foot, [0.17, 0.36], [0, 0.4]]),
      block(0.24, 0.56, 0.18, -0.02, 0.62, 0, -0.2),
      block(0.4, 0.2, 0.17, 0.13, 0.88, 0, -0.35),
      block(0.07, 0.14, 0.14, -0.06, 1.04, 0),
    ]),
  b: () => turnShape([...foot, [0.09, 0.7], [0.17, 0.78], [0.15, 0.95], [0.05, 1.12], [0.06, 1.18], [0, 1.22]]),
  q: () =>
    mergeGeometries([
      turnShape([...foot, [0.1, 0.85], [0.17, 0.93], [0.13, 0.99], [0.24, 1.25], [0.12, 1.22], [0, 1.24]]),
      new THREE.SphereGeometry(0.075, 12, 8).translate(0, 1.32, 0),
    ]),
  k: () =>
    mergeGeometries([
      turnShape([...foot, [0.11, 0.9], [0.18, 0.98], [0.14, 1.04], [0.2, 1.3], [0, 1.36]]),
      block(0.07, 0.28, 0.07, 0, 1.48, 0),
      block(0.21, 0.07, 0.07, 0, 1.5, 0),
    ]),
};

const LIGHT = new THREE.Color("#f3f6ff");
const DARK = new THREE.Color("#f5b301");

export function chessmen(group, unit) {
  const meshes = {};
  Object.entries(shapes).forEach(([type, shape]) => {
    const mesh = new THREE.InstancedMesh(shape(), new THREE.MeshLambertMaterial(), 16);
    for (let i = 0; i < 16; i += 1) mesh.setColorAt(i, LIGHT);
    mesh.frustumCulled = false;
    group.add(mesh);
    meshes[type] = mesh;
  });
  const m = new THREE.Matrix4();
  const spin = new THREE.Matrix4();
  // White plays from the west, so its a-file is to the north.
  const at = (file, rank) => [(20 * (rank + 0.5) - 80) * unit, (20 * (file + 0.5) - 80) * unit];

  function set(men) {
    const used = {};
    men.forEach(({ type, light, file, rank, lift = 0 }) => {
      const i = used[type] || 0;
      used[type] = i + 1;
      const [x, z] = at(file, rank);
      m.makeScale(1.25, 1.25, 1.25);
      if (!light) m.multiply(spin.makeRotationY(Math.PI));
      m.setPosition(x, 0.05 + lift, z);
      meshes[type].setMatrixAt(i, m);
      meshes[type].setColorAt(i, light ? LIGHT : DARK);
    });
    Object.entries(meshes).forEach(([type, mesh]) => {
      mesh.count = used[type] || 0;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    });
  }

  return { set, at };
}

export function startingMen() {
  return [..."rnbqkbnr"].flatMap((type, file) => [
    { type, light: true, file, rank: 0 },
    { type: "p", light: true, file, rank: 1 },
    { type: "p", light: false, file, rank: 6 },
    { type, light: false, file, rank: 7 },
  ]);
}

export function menFromFen(fen) {
  return fen.split("/").flatMap((row, i) => {
    let file = 0;
    const men = [];
    [...row].forEach((c) => {
      if (c >= "1" && c <= "8") file += Number(c);
      else {
        men.push({ type: c.toLowerCase(), light: c !== c.toLowerCase(), file, rank: 7 - i });
        file += 1;
      }
    });
    return men;
  });
}
