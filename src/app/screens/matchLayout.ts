import type { Rect } from './salonLayout';

/**
 * WHERE THE PICTURES IN A MATCH'S CALL GO (owner's design, `Match call.html`,
 * 2026-12-28). The other person fills the call and you are small in a corner of
 * their picture. Their shared screen has the frame to itself, with the two of you as
 * faces under it. Yours has the two of you small inside it, side by side; press one
 * and your screen takes its place.
 */
export type Big = 'them' | 'me' | 'screen';
export type Corner = 'tl' | 'tr' | 'bl' | 'br';
export type Places = { them?: Rect; me?: Rect; screen?: Rect };

const GAP = 8;
const WIDE = 16 / 9;

const fit = (w: number, h: number, a: number): [number, number] => {
  const x = Math.min(w, h * a);
  return [x, x / a];
};
/** A small picture in a corner of a large one. */
const pip = (box: Rect, at: Corner, w: number): Rect => {
  const m = Math.min(16, Math.round(box[2] * 0.03));
  const h = w / WIDE;
  return [at[1] === 'l' ? box[0] + m : box[0] + box[2] - w - m, at[0] === 't' ? box[1] + m : box[1] + box[3] - h - m, w, h];
};

export function matchLayout(W: number, H: number, { big, screen, mine, here, even, phone, corner }: { big: Big; screen: boolean; mine: boolean; here: boolean; even: boolean; phone: boolean; corner: Corner }): Places {
  if (!here) {
    const [w, h] = fit(W, H, phone ? 3 / 4 : WIDE);
    return { me: [(W - w) / 2, (H - h) / 2, w, h] };
  }
  if (screen && big === 'screen' && !mine) {
    const [w, h] = fit(W, H, WIDE);
    return { screen: [(W - w) / 2, (H - h) / 2, w, h] };
  }
  if (screen && big === 'screen' && phone) {
    const w = (W - GAP) / 2;
    const f = w / WIDE;
    const h0 = Math.min(W / WIDE, H - f - GAP);
    const w0 = h0 * WIDE;
    const y = (H - h0 - GAP - f) / 2;
    return { screen: [(W - w0) / 2, y, w0, h0], them: [0, y + h0 + GAP, w, f], me: [w + GAP, y + h0 + GAP, w, f] };
  }
  if (phone || even) {
    const stack = phone || W < H * 1.2;
    const a = phone ? 4 / 3 : WIDE;
    const [w, h] = stack ? fit(W, (H - GAP) / 2, a) : fit((W - GAP) / 2, H, a);
    const x = (W - (stack ? w : 2 * w + GAP)) / 2;
    const y = (H - (stack ? 2 * h + GAP : h)) / 2;
    const one: Rect = [x, y, w, h];
    const two: Rect = stack ? [x, y + h + GAP, w, h] : [x + w + GAP, y, w, h];
    const up = big === 'me';
    return { them: up ? two : one, me: up ? one : two, ...(screen ? { screen: pip(one, 'tr', Math.round(Math.max(Math.min(92, w * 0.4), w * 0.34))) } : {}) };
  }
  const [w, h] = fit(W, H, WIDE);
  const box: Rect = [(W - w) / 2, (H - h) / 2, w, h];
  const sw = Math.round(Math.max(132, Math.min(248, w * 0.2)));
  const small = pip(box, corner, sw);
  if (screen) {
    /* The two that aren't large, side by side in the corner. */
    const order: Big[] = ['screen', 'them', 'me'];
    const rest = order.filter((k) => k !== big);
    const x = corner[1] === 'l' ? small[0] : small[0] - sw - GAP;
    return { [big]: box, [rest[0]]: [x, small[1], sw, small[3]], [rest[1]]: [x + sw + GAP, small[1], sw, small[3]] };
  }
  return big === 'me' ? { me: box, them: small } : { them: box, me: small };
}
