import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { AVATARS, type AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { CARD_H, CARD_W, getPress, MARK_PATH, type Plate, type Press } from './letterpress';
import { TITLE_4B } from './type';
import { wavyEdge } from './wavyEdge';

/**
 * GREETING CARD: a room owner's words to whoever comes in (owner's draft,
 * 2026-12-26). A Blue 600 folder, its cover letterpressed with the owner's name,
 * and a Yellow 50 card half out of it. Hovering lifts the cover; pressing swings
 * it open, and the card slides out, turns over and settles in front with the
 * message, which signs itself. Pressing again, or Escape, puts it back.
 *
 * The rings on the card's other face are always full: the room's own people
 * first, then the rest of Relethe.
 *
 * The folder's edge ripples like our mark's. It fills a 276 band and stands 14
 * past it above and below. The signature is in the tertiary font, Kristi, which
 * is kept for special occasions.
 */
const RINGS = [
  { n: 13, r: 64, d: 26, by: '--o', from: 0, step: 360 / 13 },
  { n: 7, r: 32, d: 24, by: '--i', from: 0, step: 360 / 7 },
  { n: 5, r: 101, d: 26, by: '--a', from: -35, step: 17.5 },
  { n: 5, r: 101, d: 26, by: '--a', from: 145, step: 17.5 },
];
/* Thirty seats. When there are fewer faces than that, the arcs borrow from the
   far side of the outer ring, so nobody sits near themself. */
const FAR = [20, 6, 21, 7, 5, 0, 22, 12, 1, 11];
const SEATS = RINGS.flatMap(({ n, r, d, by, from, step }) =>
  Array.from({ length: n }, (_, i) => {
    const a = `calc(${(from + i * step).toFixed(2)}deg + var(${by}, 0deg))`;
    return { left: 93 - d / 2, top: 138 - d / 2, width: d, height: d, transform: `rotate(${a}) translateY(${-r}px) rotate(calc(-1 * ${a}))` } satisfies CSSProperties;
  }));

/* One number, p, runs the whole opening: 0 is at rest, 1 is open. Closing plays
   the same path backwards, so leaving halfway never jumps. */
const OPEN_MS = 1500;
const CLOSE_MS = 850;
const at = (p: number, keys: [number, number][]) => {
  let i = 1;
  while (i < keys.length - 1 && p > keys[i][0]) i++;
  const [t0, a] = keys[i - 1];
  const [t1, b] = keys[i];
  const t = Math.min(1, Math.max(0, (p - t0) / (t1 - t0)));
  return a + (b - a) * t * t * (3 - 2 * t);
};
/** `h`: how far the pointer has lifted it. `tx`, `ty`: where the pointer is. */
const pose = (p: number, h: number, tx: number, ty: number) => {
  const rest = Math.max(0, 1 - p * 4) * h;
  const lift = Math.max(0, p * 4 - 3);
  const up = lift * h;
  const x = at(p, [[0, 40], [0.28, 68], [0.4, 68], [0.76, -6], [1, -3]]) + rest * 5 - up * 2;
  const y = at(p, [[0, 2], [0.5, -8], [1, 0]]) - rest * 2 - up * 4;
  const turn = at(p, [[0, 3.5], [0.3, 2], [0.74, -9.5], [1, -7.5]]) + rest * 1.5 + up * 2.5;
  const size = at(p, [[0, 0.84], [0.3, 0.87], [0.72, 1.02], [1, 0.97]]) + up * 0.015;
  const swing = at(p, [[0, -36], [0.27, -84], [0.54, -84], [0.86, 0], [1, 0]]) - rest * 9 - up * 7;
  const over = at(p, [[0, 180], [0.42, 180], [0.8, 0], [1, 0]]);
  return {
    swing,
    cover: `perspective(1200px) rotateY(${swing.toFixed(2)}deg)`,
    sheet:
      `perspective(1100px) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${size.toFixed(4)}) ` +
      `rotateX(${(-ty * lift * 3.5).toFixed(2)}deg) rotateY(${(tx * lift * 3.5).toFixed(2)}deg) rotateY(${over.toFixed(2)}deg)`,
    spin: at(p, [[0, 0], [0.62, 34], [1, 34]]) + rest * 7,
    /* The card is clear of the cover by here, so it passes in front unseen. */
    z: p > 0.33 ? 3 : 1,
  };
};
/* The half-open cover stands off the page, so it throws a shadow on whatever it
   crosses, the bars above and below included: a tight line where it touches, a
   haze all round, and a longer one down and away from the light. It goes down
   with the cover, and lies almost flat when the cover does. */
const shade = (swing: number) => {
  const up = Math.min(1, Math.abs(Math.sin((swing * Math.PI) / 180)) / 0.588);
  const ink = (n: number) => `color-mix(in srgb, var(--color-blue-900) ${n}%, transparent)`;
  return (
    `drop-shadow(0 1px 1px ${ink(16)}) drop-shadow(0 0 ${(1 + 3 * up).toFixed(1)}px ${ink(12)}) ` +
    `drop-shadow(${(2 * up).toFixed(1)}px ${(1 + 6 * up).toFixed(1)}px ${(2 + 6 * up).toFixed(1)}px ${ink(22)})`
  );
};
const EDGE = wavyEdge(CARD_W, CARD_H);
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const FACE = 'absolute inset-0 rounded-[14px] bg-[var(--color-yellow-50)] shadow-[inset_0_0_0_1px_var(--color-blue-200)] [backface-visibility:hidden] ';

type Els = { cast: HTMLDivElement; cover: HTMLDivElement; sheet: HTMLDivElement; print: HTMLCanvasElement; back: HTMLCanvasElement };

/** Everything that moves, outside React: it runs every frame. */
class Motion {
  private p = 0;
  private h = 0;
  private v = 0;
  private tx = 0;
  private ty = 0;
  private aim = [0, 0];
  private open = false;
  private over = false;
  private last = 0;
  private raf = 0;
  private busy = false;
  private press?: Press;
  private plate?: Plate;
  private lit: number | null = null;
  private slow = false;
  private gone = false;
  constructor(private els: Els) {
    this.draw();
  }

  private draw() {
    const q = pose(this.p, this.h, this.tx, this.ty);
    const { cast, cover, sheet } = this.els;
    cast.style.filter = shade(q.swing);
    cover.style.transform = q.cover;
    sheet.style.transform = q.sheet;
    sheet.style.zIndex = String(q.z);
    sheet.style.setProperty('--o', `${q.spin.toFixed(2)}deg`);
    sheet.style.setProperty('--i', `${(-1.5 * q.spin).toFixed(2)}deg`);
    sheet.style.setProperty('--a', `${((q.spin - 24) / 4).toFixed(2)}deg`);
    return q.swing;
  }

  /** Until the print is ready, or where it can't be made, the flat ink shows. */
  async ink(name: string, line: string) {
    try {
      await document.fonts.load('500 16px Archivo', name);
      if (this.gone) return;
      const press = getPress();
      if (this.plate && this.press === press) press.free(this.plate);
      this.press = press;
      this.plate = press.plate(name, line);
      const t = performance.now();
      this.lit = null;
      this.relight(pose(this.p, this.h, 0, 0).swing, true);
      /* Reading a pixel back waits for the print, which times it. */
      this.els.print.getContext('2d')?.getImageData(0, 0, 1, 1);
      this.slow = performance.now() - t > 60;
      this.els.print.style.opacity = '1';
      press.pull(press.sheet(), this.els.back, token('--color-blue-600'), token('--color-yellow-50'), 0);
      this.els.back.style.opacity = '1';
    } catch {
      /* The flat ink stays. */
    }
  }

  private relight(swing: number, must: boolean) {
    if (!this.press || !this.plate || this.press.lost || (this.slow && !must)) return;
    if (this.lit !== null && Math.abs(swing - this.lit) < 0.4) return;
    this.lit = swing;
    this.press.pull(this.plate, this.els.print, token('--color-blue-600'), token('--color-yellow-50'), swing);
  }

  go(open: boolean) {
    this.open = open;
    this.run();
  }
  hover(on: boolean) {
    this.over = on;
    if (!on) this.aim = [0, 0];
    this.run();
  }
  lean(x: number, y: number) {
    this.aim = [x, y];
    if (this.open) this.run();
  }

  /** Joins a frame already on its way, so a fast pointer never starves it. */
  private run() {
    if (this.busy) return;
    this.busy = true;
    this.last = 0;
    this.raf = requestAnimationFrame(this.step);
  }

  private step = (t: number) => {
    const dt = this.last ? Math.min(40, t - this.last) : 16;
    this.last = t;
    const goal = Number(this.open);
    const want = Number(this.over);
    const calm = still();
    if (calm) {
      this.p = goal;
      this.h = this.v = this.tx = this.ty = 0;
    } else {
      this.p = goal ? Math.min(1, this.p + dt / OPEN_MS) : Math.max(0, this.p - dt / CLOSE_MS);
      const ease = 1 - Math.exp(-dt / 90);
      this.tx += (this.aim[0] - this.tx) * ease;
      this.ty += (this.aim[1] - this.ty) * ease;
      /* A loose spring, so the cover flaps a little as it lifts and settles. */
      for (let n = 0; n < 4; n++) {
        const s = dt / 4000;
        this.v += ((want - this.h) * 95 - this.v * 6.2) * s;
        this.h += this.v * s;
      }
    }
    const moving =
      this.p !== goal ||
      (!calm && (Math.abs(want - this.h) > 0.002 || Math.abs(this.v) > 0.01 || Math.abs(this.aim[0] - this.tx) + Math.abs(this.aim[1] - this.ty) > 0.01));
    if (!moving && !calm) {
      this.h = want;
      this.v = 0;
    }
    this.relight(this.draw(), !moving);
    this.busy = moving;
    if (moving) this.raf = requestAnimationFrame(this.step);
  };

  stop() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    if (this.plate && this.press && !this.press.lost) this.press.free(this.plate);
    this.plate = undefined;
  }
}

export function GreetingCard({ from, avatar, message, people = [] }: {
  /** The owner, whose card it is. */
  from: string;
  avatar?: AvatarName;
  /** A blank line starts a new paragraph. */
  message: string;
  /** The room's people, who sit in the rings first. */
  people?: AvatarName[];
}) {
  const [open, setOpen] = useState(false);
  const shadow = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const print = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion | null>(null);

  useLayoutEffect(() => {
    if (!shadow.current || !cover.current || !sheet.current || !print.current || !back.current) return undefined;
    const m = new Motion({ cast: shadow.current, cover: cover.current, sheet: sheet.current, print: print.current, back: back.current });
    motion.current = m;
    return () => {
      m.stop();
      motion.current = null;
    };
  }, []);
  useEffect(() => void motion.current?.ink(from, LINE), [from]);

  /* A wrapped block keeps its full width, so its ragged side looks off centre.
     Draw it in to its longest line, and the block itself can be centred. */
  useLayoutEffect(() => {
    const hug = () => {
      const e = note.current;
      if (!e) return;
      e.style.width = '100%';
      const tall = e.offsetHeight;
      let lo = 40;
      let hi = e.offsetWidth;
      while (hi - lo > 1) {
        const w = (lo + hi) >> 1;
        e.style.width = `${w}px`;
        if (e.offsetHeight > tall || e.scrollWidth > w) lo = w;
        else hi = w;
      }
      e.style.width = `${hi}px`;
    };
    hug();
    void document.fonts.ready.then(hug);
  }, [message]);

  const every = Object.keys(AVATARS) as AvatarName[];
  const faces = [...new Set([...people, ...every])];
  const cast = faces.length >= SEATS.length ? faces : [...faces.slice(0, 20), ...FAR.map((i) => faces[i % faces.length])];
  const long = message.length > 180;
  const mid = !long && message.length > 100;
  const flip = (on: boolean) => {
    setOpen(on);
    motion.current?.go(on);
  };
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse';
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    e.preventDefault();
    e.stopPropagation();
    flip(false);
  };
  return (
    <div className="flex h-[276px] w-full justify-center text-[var(--text-default-heading)]" data-component="greeting-card" data-open={open}>
      <div className="relative isolate -mt-[14px] h-[304px] w-[280px] shrink-0">
        <div className="absolute left-[24px] top-[14px] bg-[var(--color-blue-700)]" style={{ width: CARD_W, height: CARD_H, clipPath: EDGE }}>
          <canvas ref={back} aria-hidden className="block size-full opacity-0 brightness-[.76]" />
        </div>
        <div ref={sheet} className="absolute left-[14px] top-[14px] [transform-style:preserve-3d]" style={{ width: CARD_W, height: CARD_H }}>
          <div aria-hidden className={FACE + '[transform:rotateY(180deg)]'}>
            {SEATS.map((style, i) => (
              <img key={i} src={AVATARS[cast[i]]} alt="" className="absolute rounded-full object-cover" style={style} />
            ))}
            <span className={'absolute inset-y-[1px] right-[3px] grid w-[27px] place-items-center whitespace-nowrap border-l-2 border-dashed border-[var(--color-blue-200)] pl-[2px] ' + TITLE_4B}>
              <span className="[writing-mode:vertical-rl]">GREETING CARD</span>
            </span>
          </div>
          <article
            aria-label={`Greeting card from ${from}`}
            aria-hidden={!open}
            className={FACE + 'flex flex-col ' + (long ? 'gap-[9px] px-[16px] pb-[8px] pt-[14px]' : 'gap-[14px] px-[18px] pb-[14px] pt-[18px]')}
          >
            <Avatar name={avatar} person={from} size="lg" />
            <div
              ref={note}
              className={
                'm-auto flex max-w-full flex-col ' +
                (long ? 'gap-[8px] text-[12px] leading-[15px]' : mid ? 'gap-[10px] text-[14px] leading-[18px]' : 'type-display gap-[10px] text-[16px] font-normal leading-[22px]')
              }
            >
              {message.split(/\n\s*\n/).map((text, i) => <p key={i} className="whitespace-pre-line text-pretty">{text}</p>)}
            </div>
            <p
              className={
                'mr-[2px] self-end whitespace-nowrap leading-[22px] ' +
                (open
                  ? '[clip-path:inset(-20px_-20px_-20px_-20px)] motion-safe:[transition:clip-path_800ms_cubic-bezier(.45,.1,.4,1)_1180ms]'
                  : '[clip-path:inset(-20px_115%_-20px_-20px)]')
              }
              style={{ fontFamily: 'var(--font-tertiary)', fontSize: Math.min(22, 150 / (from.length * 0.34)) }}
            >
              {from}
            </p>
          </article>
        </div>
        {/* The cover is cut to its wavy edge, which would cut its shadow too, so
            the shadow is the wrapper's. */}
        <div ref={shadow} aria-hidden className="pointer-events-none absolute inset-0 z-[2]">
          <div
            ref={cover}
            className="absolute left-[24px] top-[14px] flex origin-left flex-col justify-between bg-[var(--color-blue-600)] p-[18px] text-[var(--color-yellow-50)]"
            style={{ width: CARD_W, height: CARD_H, clipPath: EDGE }}
          >
            <svg width="28" height="28" viewBox="26.8 26.8 446.4 446.4" fill="currentColor"><path d={MARK_PATH} /></svg>
            <span className="flex flex-col gap-[2px] font-medium">
              <span className="truncate text-[16px] uppercase leading-[20px]">{from}</span>
              <span className="text-[12px] leading-[16px]">{LINE}</span>
            </span>
            <canvas ref={print} className="absolute inset-0 size-full opacity-0" />
          </div>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Close the greeting card' : `Open the greeting card from ${from}`}
          className="absolute -inset-x-[2px] inset-y-0 z-[5] rounded-[16px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-blue-600)]"
          onClick={() => flip(!open)}
          onPointerEnter={(e) => mouse(e) && motion.current?.hover(true)}
          onPointerMove={(e) => {
            if (!mouse(e)) return;
            const b = e.currentTarget.getBoundingClientRect();
            motion.current?.lean(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1);
          }}
          onPointerLeave={(e) => mouse(e) && motion.current?.hover(false)}
          onFocus={(e) => e.target.matches(':focus-visible') && motion.current?.hover(true)}
          onBlur={(e) => !e.currentTarget.matches(':hover') && motion.current?.hover(false)}
          onKeyDown={onKey}
        />
      </div>
    </div>
  );
}
const LINE = 'To room members.';
