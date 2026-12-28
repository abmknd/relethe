/** Ordered (Bayer 8 x 8) thresholds, as the pictures are dithered. */
export const BAYER = (() => {
  let m = [[0]];
  while (m.length < 8) {
    const n = m.length;
    const next = Array.from({ length: n * 2 }, () => Array<number>(n * 2).fill(0));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = m[y][x] * 4;
      next[y][x] = v;
      next[y][x + n] = v + 2;
      next[y + n][x] = v + 3;
      next[y + n][x + n] = v + 1;
    }
    m = next;
  }
  return m;
})();

let made = '';
/** A slanted band of light as square dots, one dot to about a pixel and a third on the card,
 *  in Blue 700 on nothing: any lighter and the words
 *  over it get hard to read (owner, 2026-12-24). Drawn once and kept. */
export function ditheredGlow(): string {
  if (made) return made;
  const w = 510;
  const h = 375;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return '';
  g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-blue-700').trim();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    /* How far from the band's middle, which leans left as it goes down, and
       wider toward the foot. */
    const d = (x - (w * 0.62 - (y / h) * 126)) / (81 + (y / h) * 60);
    const light = Math.exp(-d * d) * (0.3 + (y / h) * 0.24);
    if (light > (BAYER[y % 8][x % 8] + 0.5) / 64) g.fillRect(x, y, 1, 1);
  }
  made = c.toDataURL();
  return made;
}
