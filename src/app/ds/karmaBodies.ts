import { BAYER } from './ditheredGlow';

/**
 * THE SIX BODIES OF KARMA, one a tier: Stardust, Crescent, Equinox, Corona,
 * Supernova, Singularity. Each is a brightness from 0 to 1 at a point, which
 * `paintSky` turns into square dots the way our pictures are dithered.
 *
 * `u` and `v` are the distance from the body's middle, where 1 is its radius.
 * `t` is seconds.
 */
type Body = (u: number, v: number, t: number) => number;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ease = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const noise = (x: number, y: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = ease(0, 1, x - i);
  const g = ease(0, 1, y - j);
  return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g;
};

const MOTES = Array.from({ length: 26 }, (_, i) => {
  const a = i * 2.39996;
  const r = 0.14 + 0.94 * Math.sqrt(i / 26);
  return { x: Math.cos(a) * r * 1.08, y: Math.sin(a) * r * 0.86, s: 0.028 + hash(i, 3) * 0.055, p: hash(i, 9) * 6.28 };
});

/** Loose motes in a thin cloud. */
const stardust: Body = (u, v, t) => {
  const r = Math.hypot(u, v);
  let l = Math.max(0, noise(u * 2.6 + 4 + t * 0.03, v * 2.6 + 9) - 0.34) * 0.75 * (1 - ease(0.35, 1.25, r));
  for (const m of MOTES) {
    const d = Math.hypot(u - m.x, v - m.y) / m.s;
    if (d < 4) l += Math.exp(-d * d * 0.7) * (0.8 + 0.35 * Math.sin(t * 0.8 + m.p));
  }
  return l;
};

/** A sliver of light on a dark round. */
const crescent: Body = (u, v, t) => {
  const r = Math.hypot(u, v);
  const k = 0.5 + Math.sin(t * 0.25) * 0.02;
  if (r > 1) return 0.34 * Math.exp(-(r - 1) * 5) * ease(-0.7, 0.9, -u * 0.8 + v * 0.55);
  const lit = ease(0.92, 1.12, Math.hypot(u - k * 0.82, v + k * 0.56));
  return 0.07 + lit * (0.62 + 0.45 * r) + noise(u * 5, v * 5) * 0.07;
};

/** Day and night in equal halves, inside a ring. */
const equinox: Body = (u, v, t) => {
  const r = Math.hypot(u, v);
  const ring = Math.exp(-(((r - 1.24) / 0.022) ** 2)) * 0.62;
  if (r > 1) return ring + 0.16 * Math.exp(-(r - 1) * 6);
  const z = Math.sqrt(Math.max(0, 1 - r * r));
  const day = ease(-0.05, 0.05, -(u * Math.cos(-0.42) + v * Math.sin(-0.42)));
  return day * (0.6 + 0.42 * z + (noise(u * 4 + t * 0.05, v * 4) - 0.5) * 0.2) + (1 - day) * (0.05 + 0.13 * (1 - z));
};

/** An eclipse, its light streaming out around the dark. */
const corona: Body = (u, v, t) => {
  const r = Math.hypot(u, v) / 0.74;
  if (r < 1) return 0;
  const a = Math.atan2(v, u);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const ray = noise(c * 3.2 + 7 + t * 0.05, s * 3.2 + 3) * 0.65 + noise(c * 9 + 2, s * 9 + 5 - t * 0.07) * 0.45;
  return Math.exp(-(r - 1) * 26) * 1.1 + Math.exp(-(r - 1) * (4.6 - ray * 3.9)) * (0.4 + ray * 0.72);
};

/** A burst: long points and thrown fragments. */
const supernova: Body = (u, v, t) => {
  const r = Math.hypot(u, v) + 0.001;
  const a = Math.atan2(v, u) + 0.2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const pulse = 1 + Math.sin(t * 0.7) * 0.03;
  const long = Math.abs(Math.cos(a * 2)) ** 26;
  const short = Math.abs(Math.cos(a * 4 + 0.5)) ** 12;
  const fine = noise(c * 11 + 20, s * 11 + 20) ** 2;
  const shell = Math.exp(-(((r - 0.98 - noise(c * 3 + 5, s * 3 + 5) * 0.24) / 0.075) ** 2)) * (0.18 + fine * 1.1);
  return Math.exp(-((r / (0.27 * pulse)) ** 2)) * 1.3 + long * Math.exp(-r * 1.55) * 1.05 + short * Math.exp(-r * 3) * 0.95 +
    fine * Math.exp(-r * 2.4) * 1.1 + shell;
};

/** A hole, the light bent round it, and the disc it is pulling in. */
const singularity: Body = (u, v, t) => {
  const x = u * Math.cos(-0.26) - v * Math.sin(-0.26);
  const y = u * Math.sin(-0.26) + v * Math.cos(-0.26);
  const r = Math.hypot(x, y);
  const e = Math.hypot(x, y * 5.6);
  const swirl = 0.72 + 0.5 * (noise(e * 9 - t * 0.12, 4 + x * 0.6) - 0.5);
  const disc = ease(0.6, 0.74, e) * (1 - ease(1.1, 1.62, e)) * swirl * 1.15 * (1.05 - x * 0.28);
  const front = y > 0 || r > 0.5 ? disc : 0;
  if (r < 0.54) return front;
  const halo = Math.exp(-(((r - 0.6) / 0.05) ** 2)) * (1.05 - x * 0.35) + (r > 0.6 ? Math.exp(-(r - 0.6) * 5.5) * 0.42 : 0);
  return Math.max(front, halo);
};

const BODIES = [stardust, crescent, equinox, corona, supernova, singularity];

/** Dark to bright, on Blue 900: Blue 700, 500, 300, then white. */
const INK_VARS = ['--color-blue-700', '--color-blue-500', '--color-blue-300', '--surface-neutral-default'];
let inks: number[][] | null = null;
function readInks(): number[][] {
  if (inks) return inks;
  const css = getComputedStyle(document.documentElement);
  const g = document.createElement('canvas').getContext('2d');
  if (!g) return [];
  inks = INK_VARS.map((v) => {
    g.fillStyle = css.getPropertyValue(v).trim();
    g.fillRect(0, 0, 1, 1);
    return [...g.getImageData(0, 0, 1, 1).data];
  });
  return inks;
}

/** One frame, a pixel a dot. `weights` is how much of each body is showing, so
 *  one tier can dissolve into the next. `stars` fills the empty sky, except the
 *  top left corner, where words sit. */
export function paintSky(g: CanvasRenderingContext2D, { w, h, cx, cy, radius, weights, t, stars }: {
  w: number; h: number; cx: number; cy: number; radius: number; weights: number[]; t: number; stars: boolean;
}) {
  const ink = readInks();
  const img = g.createImageData(w, h);
  const showing = weights.map((k, i) => [i, k]).filter(([, k]) => k > 0.004);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let l = 0;
    for (const [i, k] of showing) l += BODIES[i]((x + 0.5 - cx) / radius, (y + 0.5 - cy) / radius, t) * k;
    if (stars && l < 0.1 && !(x < 90 && y < 48) && (x - cx) ** 2 + (y - cy) ** 2 > radius * radius * 1.3) {
      const s = hash(x, y * 1.7);
      if (s > 0.9965) l = 0.35 + 0.5 * hash(y, x) + 0.2 * Math.sin(t * 0.9 + s * 9000);
    }
    const q = Math.min(3.999, Math.max(0, l) * 4);
    const n = Math.floor(q) + (q % 1 > (BAYER[y % 8][x % 8] + 0.5) / 64 ? 1 : 0);
    if (n > 0) img.data.set(ink[n - 1], (y * w + x) * 4);
  }
  g.putImageData(img, 0, 0);
}
