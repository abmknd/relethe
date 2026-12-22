/**
 * AN OUTER EDGE FOR A SHADER. Walks round an SVG's filled paths from the centre
 * and records how far out the art reaches at each angle, so a mark can take its
 * outline from a file instead of a formula that resembles it.
 *
 * It is one row of numbers: the shader reads it with one texture lookup and the
 * prelude's `profile(angle)`. Measured once in JavaScript, in a few
 * milliseconds.
 */

export type Profile = { size: number; data: Uint8Array };

type Pt = [number, number];

/** M, L, H, V, C and Z in absolute coordinates, which is what our logo files
 *  are written in. */
function flatten(d: string): Pt[] {
  const t = d.match(/[MLHVCZ]|-?\d*\.?\d+/g) ?? [];
  const out: Pt[] = [];
  let i = 0;
  let cmd = '';
  let cur: Pt = [0, 0];
  const num = () => Number(t[i++]);
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z') continue;
    if (cmd === 'C') {
      const q: Pt[] = [cur, [num(), num()], [num(), num()], [num(), num()]];
      for (let n = 1; n <= 12; n++) {
        const u = n / 12;
        const v = 1 - u;
        const at = (a: 0 | 1) =>
          v ** 3 * q[0][a] + 3 * v * v * u * q[1][a] + 3 * v * u * u * q[2][a] + u ** 3 * q[3][a];
        out.push([at(0), at(1)]);
      }
      cur = q[3];
    } else {
      cur = cmd === 'H' ? [num(), cur[1]] : cmd === 'V' ? [cur[0], num()] : [num(), num()];
      out.push(cur);
    }
  }
  return out;
}

/** `centre` and `width` are the art's own, in the SVG's units. `size` has to be
 *  a power of two, or the row cannot wrap round from 360 to 0. */
export function outerProfile(svg: string, centre: number, width: number, size = 512): Profile {
  const shapes = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) =>
    flatten(m[1]).map(([x, y]): Pt => [(x - centre) / width, (centre - y) / width]),
  );
  const data = new Uint8Array(size * 2);
  for (let i = 0; i < size; i++) {
    const a = ((i + 0.5) / size) * 2 * Math.PI;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    let reach = 0;
    for (const pts of shapes) {
      for (let j = 0, k = pts.length - 1; j < pts.length; k = j++) {
        /* Where the ray from the centre crosses this edge, if it does. */
        const [ax, ay] = pts[k];
        const ex = pts[j][0] - ax;
        const ey = pts[j][1] - ay;
        const det = ex * dy - ey * dx;
        if (Math.abs(det) < 1e-9) continue;
        const along = (ay * dx - ax * dy) / det;
        if (along >= 0 && along <= 1) reach = Math.max(reach, (ax + ex * along) * dx + (ay + ey * along) * dy);
      }
    }
    /* Two bytes, high then low; the shader adds them back together. */
    const v = Math.round(Math.min(reach, 1) * 65535);
    data[i * 2] = v >> 8;
    data[i * 2 + 1] = v & 255;
  }
  return { size, data };
}
