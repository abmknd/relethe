import { vec } from './zones';

/** THE GLOBE'S CONTOUR LINES: made-up relief, three layers of gradient noise sampled once
 *  at each corner of a sphere's mesh, and the shader that draws lines through it. */
export function relief() {
  const hash = (x: number, y: number, z: number) => {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1103515245);
    return (n ^ (n >>> 16)) & 15;
  };
  const slope = (k: number, x: number, y: number, z: number) => {
    const u = k < 8 ? x : y;
    const v = k < 4 ? y : k === 12 || k === 14 ? x : z;
    return (k & 1 ? -u : u) + (k & 2 ? -v : v);
  };
  const f = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const noise = (x: number, y: number, z: number) => {
    const [X, Y, Z] = [Math.floor(x), Math.floor(y), Math.floor(z)];
    const [a, b, c] = [x - X, y - Y, z - Z];
    const [u, v, w] = [f(a), f(b), f(c)];
    const q = (i: number, j: number, k: number) => slope(hash(X + i, Y + j, Z + k), a - i, b - j, c - k);
    return mix(
      mix(mix(q(0, 0, 0), q(1, 0, 0), u), mix(q(0, 1, 0), q(1, 1, 0), u), v),
      mix(mix(q(0, 0, 1), q(1, 0, 1), u), mix(q(0, 1, 1), q(1, 1, 1), u), v),
      w,
    );
  };
  const cols = 256;
  const rows = 128;
  const at = new Float32Array((cols + 1) * (rows + 1) * 4);
  const idx = new Uint16Array(cols * rows * 6);
  let k = 0;
  let m = 0;
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const v = vec(90 - (180 * y) / rows, -180 + (360 * x) / cols);
      let e = 0;
      let a = 0.68;
      let s = 2.2;
      for (let o = 0; o < 3; o++) {
        e += a * noise(v[0] * s + 42.2, v[1] * s + 0.35, v[2] * s + 7.1);
        s *= 2.02;
        a *= 0.42;
      }
      at.set([...v, e], k);
      k += 4;
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = y * (cols + 1) + x;
      const b = a + cols + 1;
      idx.set([a, b, a + 1, b, b + 1, a + 1], m);
      m += 6;
    }
  }
  return { at, idx };
}

export const RELIEF_VERT = `#version 300 es
in vec4 a; uniform mat3 uTurn; uniform vec4 uFit; out float e; out float n;
void main() { vec3 p = uTurn * a.xyz; e = a.w; n = p.z; gl_Position = vec4(p.x * uFit.x, uFit.z + p.y * uFit.y, -p.z * .5, 1.); }`;

/** Lines an even width in pixels, a heavier one every fourth, and a brighter band that
 *  drifts across them. */
export const RELIEF_FRAG = `#version 300 es
precision highp float; in float e; in float n; uniform float uTime; uniform vec3 uBase, uLine; out vec4 c;
float line(float v, float w) { float d = abs(fract(v) - .5) / max(fwidth(v), 1e-4); return 1. - smoothstep(w - .5, w + .5, d); }
void main() {
  float v = e * 20. + uTime * .1, f = max(n, 0.), thin = line(v, .5), big = line(v * .25, .9);
  float band = smoothstep(.55, 1., sin(e * 5. - uTime * .45) * .5 + .5);
  float ink = (max(thin * .2, big * .36) + thin * band * .26) * smoothstep(0., .35, f) + pow(1. - f, 2.5) * .22;
  c = vec4(mix(uBase, uLine, clamp(ink, 0., 1.)), 1.);
}`;
