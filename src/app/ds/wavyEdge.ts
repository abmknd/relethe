/** A rounded box whose edge ripples all the way round, as our mark's does: the
 *  greeting card's cover (owner, 2026-12-26). It is a `clip-path`, and every
 *  crest stays inside the box. */
export function wavyEdge(w: number, h: number, { radius = 14, depth = 1.5, waves = 32 } = {}): string {
  const W = w - 2 * depth;
  const H = h - 2 * depth;
  const r = radius - depth;
  const arc = (Math.PI / 2) * r;
  /* From the middle of the top, clockwise: each straight run, then the corner
     that ends it. */
  const runs = [
    { x: W / 2, y: 0, a: 0, len: W / 2 - r },
    { x: W, y: r, a: 90, len: H - 2 * r },
    { x: W - r, y: H, a: 180, len: W - 2 * r },
    { x: 0, y: H - r, a: 270, len: H - 2 * r },
    { x: r, y: 0, a: 360, len: W / 2 - r },
  ];
  const all = runs.reduce((t, k) => t + k.len, 0) + 4 * arc;
  const steps = waves * 10;
  const points: string[] = [];
  for (let i = 0; i < steps; i++) {
    let s = (i / steps) * all;
    const out = depth * Math.cos((2 * Math.PI * waves * i) / steps);
    for (const { x, y, a, len } of runs) {
      const t = (a * Math.PI) / 180;
      const on = Math.min(s, len);
      let px = x + Math.cos(t) * on;
      let py = y + Math.sin(t) * on;
      let n = t - Math.PI / 2;
      if (s > len + arc) {
        s -= len + arc;
        continue;
      }
      if (s > len) {
        const cx = px + Math.cos(t + Math.PI / 2) * r;
        const cy = py + Math.sin(t + Math.PI / 2) * r;
        n += (s - len) / r;
        px = cx + Math.cos(n) * r;
        py = cy + Math.sin(n) * r;
      }
      points.push(`${(px + Math.cos(n) * out + depth).toFixed(2)} ${(py + Math.sin(n) * out + depth).toFixed(2)}`);
      break;
    }
  }
  return `path('M${points.join('L')}Z')`;
}
