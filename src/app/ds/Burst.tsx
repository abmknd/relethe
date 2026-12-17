/**
 * BURST — the ring of dots a toggle throws when it turns ON (owner's
 * reference, 2026-12-17: a liked heart pops and sprays particles). Eight
 * dots in the button's own ink run out from the glyph's centre, shrink and
 * fade inside 550ms (`rb-burst`, surface.css). Mount it with a `key` that
 * changes per press so every press replays it. Motion-safe only.
 */
const DOTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + 0.2;
  const r = i % 2 ? 18 : 14;
  return { dx: `${(Math.cos(a) * r).toFixed(2)}px`, dy: `${(Math.sin(a) * r).toFixed(2)}px`, big: i % 2 === 0 };
});

export function Burst() {
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-0">
      {DOTS.map((d, i) => (
        <span
          key={i}
          className={
            'absolute rounded-full bg-current opacity-0 ' +
            (d.big ? '-left-[2.5px] -top-[2.5px] size-[5px] ' : '-left-[2px] -top-[2px] size-[4px] ') +
            'motion-safe:animate-[rb-burst_550ms_cubic-bezier(.22,1,.36,1)_both]'
          }
          style={{ ['--dx' as string]: d.dx, ['--dy' as string]: d.dy }}
        />
      ))}
    </span>
  );
}

/** The glyph's own move: squash in when turned on, a dip when turned off. */
export const POP_ON = 'motion-safe:animate-[rb-squash_520ms_cubic-bezier(.37,0,.63,1)_both]';
export const POP_OFF = 'motion-safe:animate-[rb-dip_300ms_cubic-bezier(.37,0,.63,1)_both]';
