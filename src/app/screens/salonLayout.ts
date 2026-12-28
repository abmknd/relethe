import { useLayoutEffect, useState, type RefObject } from 'react';
import { ME } from './roomsSeed';
import { camOn, type Live } from './roomsStore';

/**
 * WHERE EVERYONE ON A SALON'S STAGE GOES (owner's design, 2026-12-27). Every
 * picture keeps the 16:9 a desktop camera sends, so nobody is cropped. One is
 * large, the rest stack beside it, and the two always end level. Narrow, the
 * rest go under it. `even` gives everyone the same size. `slots`: size those beside
 * it as if there were this many, from the top down.
 */
export type Rect = [x: number, y: number, w: number, h: number];
const GAP = 8;
export const WIDE = 16 / 9;
/** How many are on the stage at most, and on a phone. */
const MOST = 6;
const MOST_PHONE = 5;

function layout(W: number, H: number, up: string[], { share, even, narrow, phone, slots = 0 }: { slots?: number; share: boolean; even: boolean; narrow: boolean; phone: boolean }) {
  const out: Record<string, Rect> = {};
  const side = share ? up : up.slice(1);
  const k = side.length;
  const grid = (list: string[], cols: number, w: number, y0: number) => list.forEach((x, i) => {
    const row = Math.floor(i / cols);
    const n = Math.min(cols, list.length - row * cols);
    out[x] = [(W - n * w - (n - 1) * GAP) / 2 + (i % cols) * (w + GAP), y0 + row * (w / WIDE + GAP), w, w / WIDE];
  });
  if (even && !share) {
    let best = [0, 1];
    for (let c = 1; c <= up.length; c++) {
      const rows = Math.ceil(up.length / c);
      const w = Math.min((W - GAP * (c - 1)) / c, ((H - GAP * (rows - 1)) / rows) * WIDE);
      if (w > best[0] + 1) best = [w, c];
    }
    const rows = Math.ceil(up.length / best[1]);
    grid(up, best[1], best[0], (H - (rows * best[0]) / WIDE - (rows - 1) * GAP) / 2);
    return { out };
  }
  if (narrow) {
    const cols = Math.min(phone && !share && (k === 4 || (k < 4 && H > 420)) ? 2 : 3, Math.max(k, 2));
    const rows = Math.ceil(k / cols);
    let w = (W - GAP * (cols - 1)) / cols;
    if (rows) w = Math.min(w, ((H * 0.5) / rows) * WIDE);
    const under = rows * (w / WIDE + GAP);
    const h = Math.min(W / (4 / 3), H - under);
    const bw = Math.min(W, h * WIDE);
    const y = (H - h - under) / 2;
    const big: Rect = [(W - bw) / 2, y, bw, h];
    if (!share && up[0]) out[up[0]] = big;
    grid(side, cols, w, y + h + GAP);
    return { out, screen: big };
  }
  const s = Math.max(k, slots);
  const h = k ? Math.min(H, ((W - GAP) / WIDE + (GAP * (s - 1)) / s) / (1 + 1 / s)) : Math.min(H, W / WIDE);
  const sh = k ? (h - GAP * (s - 1)) / s : 0;
  const bw = h * WIDE;
  const sw = sh * WIDE;
  const x = (W - bw - (k ? sw + GAP : 0)) / 2;
  const y = (H - h) / 2;
  const big: Rect = [x, y, bw, h];
  if (!share && up[0]) out[up[0]] = big;
  side.forEach((p, i) => {
    out[p] = [x + bw + GAP, y + i * (sh + GAP), sw, sh];
  });
  return { out, screen: big };
}

/** How wide a salon's pictures get in the same window, one large with four beside
 *  it. A match's call keeps to it, so two pictures don't run to the edges. Its own
 *  field is taller by the salon's name and listeners rows. */
const SALON_ROWS = 104;
const salonWide = (W: number, H: number) => {
  const h = Math.min(H - SALON_ROWS, ((W - GAP) / WIDE + (GAP * 3) / 4) / 1.25);
  return Math.min(W, h * WIDE + GAP + ((h - GAP * 3) / 4) * WIDE);
};

/** Them large and your frame smaller: beside each other, or one over the other
 *  where it is narrow. */
function pair(W: number, H: number, narrow: boolean): [Rect, Rect] {
  const part = narrow ? 0.45 : 0.28;
  const big = narrow ? Math.min(W, ((H - GAP) / (1 + part)) * WIDE) : Math.min((W - GAP) * (1 - part), H * WIDE);
  const small = narrow ? big * part : Math.min((W - GAP) * part, big * 0.4);
  const [a, b] = [small, big];
  if (narrow) {
    const y = (H - (a + b) / WIDE - GAP) / 2;
    return [[(W - a) / 2, y, a, a / WIDE], [(W - b) / 2, y + a / WIDE + GAP, b, b / WIDE]];
  }
  const x = (W - a - b - GAP) / 2;
  return [[x, (H - a / WIDE) / 2, a, a / WIDE], [x + a + GAP, (H - b / WIDE) / 2, b, b / WIDE]];
}

/** The stage's own size, and the whole call's width. */
export function useSizes(root: RefObject<HTMLElement>, stage: RefObject<HTMLElement>, ready: boolean) {
  const [size, setSize] = useState({ W: 0, H: 0, vw: window.innerWidth });
  useLayoutEffect(() => {
    if (!ready || !root.current || !stage.current) return undefined;
    const look = () => {
      if (!root.current || !stage.current) return;
      const next = { W: stage.current.clientWidth, H: stage.current.clientHeight, vw: root.current.clientWidth };
      setSize((s) => (s.W === next.W && s.H === next.H && s.vw === next.vw ? s : next));
    };
    const eye = new ResizeObserver(look);
    eye.observe(root.current);
    eye.observe(stage.current);
    look();
    return () => eye.disconnect();
  }, [root, stage, ready]);
  return size;
}

/** Who has their screen up and is still here, unless you do. */
export const presenterOf = (l: Live) => (!l.sharing && l.presenting && l.h.on.includes(l.presenting) ? l.presenting : undefined);
export const handUp = (l: Live, n: string) => (n === ME ? l.hand : Boolean(l.hands?.includes(n)));

/** Who is on the stage, where, and who is listening. On it: whoever has a camera
 *  on, whoever speaks, and whoever you pinned. */
export function useStage(l: Live, { W, H, phone, pin, even, flipped }: { W: number; H: number; phone: boolean; pin: string | null; even: boolean; flipped: boolean }) {
  const { on } = l.h;
  const sharing = Boolean(l.sharing);
  const showing = sharing || Boolean(presenterOf(l));
  let up = on.filter((n) => !(sharing && n === ME) && (Boolean(l.h.meet) || camOn(l, n) || n === l.talking || n === pin));
  if (up.length === 0 && !showing) up = on.includes(l.h.host) ? [l.h.host] : on.slice(0, 1);
  const most = phone ? (showing && H < 330 ? 3 : MOST_PHONE) : MOST;
  while (up.length > most) {
    const last = up.filter((n) => n !== l.talking && n !== pin && n !== ME).pop();
    if (!last) break;
    up = up.filter((n) => n !== last);
  }
  /* Whoever speaks trades places with whoever was large. Nobody else moves. */
  const [was, setWas] = useState<string[]>([]);
  const kept = was.filter((n) => up.includes(n));
  const spots = [...kept, ...up.filter((n) => !kept.includes(n))];
  const lead = pin && up.includes(pin) ? pin : l.talking && up.includes(l.talking) ? l.talking : spots[0];
  if (!showing && !even) {
    const i = spots.indexOf(lead);
    if (i > 0) [spots[0], spots[i]] = [spots[i], spots[0]];
  }
  if (spots.join('|') !== was.join('|')) setWas(spots);

  /* A match's call is two people: side by side, or whoever you pressed large
     with the other in the corner. On a phone, one over the other. */
  const corner = l.h.meet && !showing && pin && spots.length === 2 && spots.includes(pin) ? spots.find((n) => n !== pin) : undefined;
  const narrow = phone || W < H * 1.15;
  const wide = l.h.meet && !narrow ? salonWide(W, H) : W;
  /* Sharing in a match's call: them large, or your frame large with them in its
     bottom left corner. */
  const theirs = l.h.meet && sharing ? spots[0] : undefined;
  const guest = pin === ME ? theirs : undefined;
  const two = theirs && pin === theirs ? pair(wide, H, narrow) : undefined;
  const all = Math.min(wide, H * WIDE);
  const placed = guest ? { out: {}, screen: [(wide - all) / 2, (H - all / WIDE) / 2, all, all / WIDE] as Rect } : two && theirs ? { out: { [theirs]: two[1] }, screen: two[0] } : layout(wide, H, corner && pin ? [pin] : spots, { share: showing, even: even || (Boolean(l.h.meet) && phone && !corner), narrow, phone, slots: l.h.meet && !sharing && showing ? 3 : 0 });
  const over = (r: Rect): Rect => [r[0] + (W - wide) / 2, r[1], r[2], r[3]];
  const out = Object.fromEntries(Object.entries(placed.out).map(([n, r]) => [n, over(r)]));
  const screen = placed.screen && over(placed.screen);
  /* While you share, you and your screen share one frame: one of you large, the
     other in its corner. */
  const frame: Rect = screen ?? [0, 0, 0, 0];
  const mw = Math.round(Math.min(frame[2] * 0.4, Math.max(phone ? 108 : 132, Math.min(232, frame[2] * 0.25))));
  const inset = phone ? 8 : 16;
  const mini: Rect = [frame[0] + frame[2] - mw - inset, frame[1] + inset, mw, Math.round(mw / WIDE)];
  if (sharing) out[ME] = flipped ? frame : mini;
  if (corner) out[corner] = mini;
  if (guest) out[guest] = [frame[0] + inset, frame[1] + frame[3] - mini[3] - inset, mw, mini[3]];
  /* The room's name and the clock line up with the pictures' outer edges, and
     the captions sit close under them. */
  const boxes = [...spots.map((n) => out[n]), screen].filter((r): r is Rect => Boolean(r));
  const slack = boxes.length ? Math.max(0, Math.min(...boxes.map((b) => b[0]), (W - 300) / 2)) : 0;
  const rise = boxes.length ? -Math.round(Math.max(0, H - Math.max(...boxes.map((b) => b[1] + b[3]))) / 2) : 0;
  return { up, lead, corner: corner ?? guest, out, frame, mini, showing, slack: Math.round(slack), rise };
}

/** Everyone who isn't on the stage. You sit first, then a raised hand, then an
 *  open mic. */
export function seatsOf(l: Live, up: string[], micOn: (l: Live, n: string) => boolean) {
  const rank = (n: string) => (n === ME ? 0 : handUp(l, n) ? 1 : micOn(l, n) ? 2 : 3);
  const order = [...l.h.on].sort((a, b) => rank(a) - rank(b));
  return { order, down: order.filter((n) => !up.includes(n) && !(l.sharing && n === ME)) };
}
