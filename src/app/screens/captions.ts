import { useEffect, useState } from 'react';

/**
 * CAPTIONS ARE ONE LINE, ALWAYS (owner, 2026-12-28), and they move at the speed
 * of speech. A longer sentence is said in parts, each up for as long as it takes
 * to say, broken where a speaker would breathe.
 */
/** About 155 words a minute. */
const MS_A_LETTER = 70;
const BREATH = 700;
export const spoken = (line: string) => line.length * MS_A_LETTER + BREATH;

/** Halved until each part fits, at the space nearest the middle, with a pull
 *  towards one that follows a comma or a full stop. */
export function cues(line: string, most: number): string[] {
  if (line.length <= most) return [line];
  const mid = line.length / 2;
  let at = -1;
  let best = Infinity;
  for (let i = line.indexOf(' '); i > 0; i = line.indexOf(' ', i + 1)) {
    const off = Math.abs(i - mid) - (/[.,:;?!]/.test(line[i - 1]) ? line.length / 4 : 0);
    if (off < best) [best, at] = [off, i];
  }
  return at < 0 ? [line] : [...cues(line.slice(0, at), most), ...cues(line.slice(at + 1), most)];
}

/** The part being said now. `most`: how many letters fit on the line. */
export function useCue(line: string | undefined, most: number) {
  const [now, setNow] = useState({ line, i: 0 });
  useEffect(() => {
    if (!line) return undefined;
    let ms = 0;
    const waits = cues(line, most).slice(0, -1).map((x, i) => {
      ms += (x.length + 1) * MS_A_LETTER;
      return window.setTimeout(() => setNow({ line, i: i + 1 }), ms);
    });
    return () => {
      waits.forEach((x) => window.clearTimeout(x));
      setNow({ line: undefined, i: 0 });
    };
  }, [line, most]);
  if (!line) return undefined;
  const parts = cues(line, most);
  return parts[now.line === line ? Math.min(now.i, parts.length - 1) : 0];
}
