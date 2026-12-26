import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { courtFor } from "./courts";

// All ball and floor artwork is computed here, so the site ships no 3D assets.

const W = 640;
const H = 320;

const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Truncated icosahedron: 12 pentagon and 20 hexagon directions.
const PHI = (1 + Math.sqrt(5)) / 2;
const unit = (p) => {
  const l = Math.hypot(...p);
  return p.map((v) => v / l);
};
const signs = [-1, 1];
const pentagons = signs.flatMap((a) =>
  signs.flatMap((b) => [[0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]].map(unit)),
);
const hexagons = [
  ...signs.flatMap((a) => signs.flatMap((b) => signs.map((c) => unit([a, b, c])))),
  ...signs.flatMap((a) =>
    signs.flatMap((b) =>
      [[a / PHI, 0, b * PHI], [0, b * PHI, a / PHI], [b * PHI, a / PHI, 0]].map(unit),
    ),
  ),
];
const faces = [
  ...pentagons.map((n) => ({ n, d: 2.327, pentagon: true })),
  ...hexagons.map((n) => ({ n, d: 2.267, pentagon: false })),
];

// Closed seam that wraps a tennis ball.
const tennisSeam = Array.from({ length: 180 }, (_, i) => {
  const t = (i / 180) * Math.PI * 2;
  const a = 0.75;
  const b = 0.25;
  return unit([
    a * Math.cos(t) + b * Math.cos(3 * t),
    a * Math.sin(t) - b * Math.sin(3 * t),
    2 * Math.sqrt(a * b) * Math.sin(2 * t),
  ]);
});

const C = {
  white: hex("#f3f6ff"),
  navy: hex("#0a2472"),
  gold: hex("#f5b301"),
  orange: hex("#d9661f"),
  dark: hex("#24140f"),
  lime: hex("#cfe23a"),
  red: hex("#9f1620"),
  thread: hex("#f2e3c8"),
};

// Each painter returns [colour, relief] for a point on the unit sphere.
const painters = {
  football([x, y, z]) {
    let best = -9;
    let second = -9;
    let face = faces[0];
    for (const f of faces) {
      const s = (x * f.n[0] + y * f.n[1] + z * f.n[2]) / f.d;
      if (s > best) {
        second = best;
        best = s;
        face = f;
      } else if (s > second) second = s;
    }
    const seam = smooth(0.0015, 0.007, best - second);
    return [mix(hex("#8d97b5"), face.pentagon ? C.navy : C.white, seam), 80 + seam * 150];
  },
  basketball([x, y, z]) {
    const curve = Math.abs(Math.abs(x) - (0.5 + 0.32 * z * z));
    const d = Math.min(Math.abs(x), Math.abs(y), curve);
    const seam = smooth(0.014, 0.028, d);
    const pebble = Math.sin(x * 95) * Math.sin(y * 95) * Math.sin(z * 95);
    return [mix(C.dark, mix(C.orange, C.dark, 0.08 - pebble * 0.08), seam), 60 + seam * (140 + pebble * 45)];
  },
  cricket([x, y, z]) {
    const lon = Math.atan2(z, x);
    const a = Math.abs(y);
    const stitch =
      (a > 0.035 && a < 0.1 && Math.sin(lon * 46) > 0.25) || a < 0.012 ? 1 : 0;
    const ridge = 1 - smooth(0.1, 0.16, a);
    const quarter = smooth(0.004, 0.012, Math.min(Math.abs(x), 1));
    return [mix(mix(C.dark, C.red, 0.55 + 0.45 * quarter), C.thread, stitch), 110 + ridge * 70 + stitch * 60];
  },
  tennis(p) {
    let d = 9;
    for (const s of tennisSeam) {
      const v = (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2 + (p[2] - s[2]) ** 2;
      if (v < d) d = v;
    }
    const seam = smooth(0.045, 0.065, Math.sqrt(d));
    const fuzz = Math.random();
    return [mix(C.white, mix(C.lime, C.white, fuzz * 0.14), seam), 90 + seam * (90 + fuzz * 60)];
  },
  volleyball([x, y, z]) {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const az = Math.abs(z);
    const m = Math.max(ax, ay, az);
    const u = ax === m ? y / m : ay === m ? z / m : x / m;
    const v = ax === m ? z / m : ay === m ? x / m : y / m;
    const edge = Math.min(1 - Math.abs(u), 1 - Math.abs(v), Math.abs(Math.abs(u) - 0.34));
    const seam = smooth(0.008, 0.035, edge);
    const colour = Math.abs(u) < 0.34 ? C.white : u > 0 ? C.navy : C.gold;
    return [mix(mix(colour, C.dark, 0.55), colour, seam), 80 + seam * 150];
  },
};

function toTexture(canvas, srgb) {
  const texture = new CanvasTexture(canvas);
  if (srgb) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function ballTextures(sport) {
  const paint = painters[sport];
  const canvases = [0, 1].map(() => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  });
  const contexts = canvases.map((c) => c.getContext("2d"));
  const [colour, relief] = contexts.map((ctx) => ctx.createImageData(W, H));

  for (let j = 0; j < H; j += 1) {
    const lat = ((j + 0.5) / H) * Math.PI;
    for (let i = 0; i < W; i += 1) {
      const lon = ((i + 0.5) / W) * Math.PI * 2;
      const [rgb, height] = paint([
        -Math.cos(lon) * Math.sin(lat),
        Math.cos(lat),
        Math.sin(lon) * Math.sin(lat),
      ]);
      const k = (j * W + i) * 4;
      colour.data.set([rgb[0], rgb[1], rgb[2], 255], k);
      relief.data.set([height, height, height, 255], k);
    }
  }
  contexts[0].putImageData(colour, 0, 0);
  contexts[1].putImageData(relief, 0, 0);
  const textures = canvases.map((c, i) => toTexture(c, i === 0));
  textures.forEach((t) => {
    t.wrapS = RepeatWrapping;
  });
  return { map: textures[0], bumpMap: textures[1] };
}

export function courtTexture(sport, width = 1536) {
  const court = courtFor(sport);
  const canvas = document.createElement("canvas");
  const height = (width * 2) / 3;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = court.around;
  ctx.fillRect(0, 0, width, height);
  ctx.scale(width / 300, height / 200);
  ctx.fillStyle = court.floor;
  ctx.fill(new Path2D(court.lines[0]));

  // Mown turf or floorboards, clipped to the playing area.
  ctx.save();
  ctx.clip(new Path2D(court.lines[0]));
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  const step = sport === "basketball" ? 5 : 22;
  for (let x = 0; x < 300; x += step * 2) ctx.fillRect(x, 0, step, 200);
  if (sport === "chess") {
    ctx.fillStyle = "#c9d3ec";
    for (let i = 0; i < 64; i += 1) {
      if ((i + Math.floor(i / 8)) % 2) ctx.fillRect(70 + (i % 8) * 20, 20 + Math.floor(i / 8) * 20, 20, 20);
    }
  }
  ctx.restore();

  ctx.strokeStyle = "#f3f6ff";
  ctx.lineWidth = 1.5;
  court.lines.forEach((d) => ctx.stroke(new Path2D(d)));
  return toTexture(canvas, true);
}
