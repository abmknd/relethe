import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { BadgeIcon } from './BadgeIcon';
import { RippleLabel } from './Hover';
import { BUTTON_2A } from './type';

/**
 * NAV BUTTON TEXT — Figma `Nav Button Text` 821:2524.
 * TOGGLE BUTTON — `Toggle Button` 844:3258.
 * TAB BAR — `Tab Bar` 843:3146.
 *
 * Three nested components, and it is worth keeping them nested because each one
 * owns exactly one decision:
 *
 *   Nav Button Text  the LABEL. Button 2A, uppercase, and its `Color` axis is
 *                    black / white / blue with `State=selected|unselected`
 *                    deciding weight and ink.
 *   Toggle Button    the BOX around it. px-12 py-8 on a 240 radius — 32 tall.
 *                    `Type=transparent|fill` and `Style=toggle|nav`.
 *   Tab Bar          the ROW. Toggle Buttons at a 2 gap, and it has a FILL of
 *                    its own.
 *
 * THE ROW'S FILL IS A VARIANT, AND IT WAS MISSING. `Tab Bar` 1128:15125 and
 * 1034:11855 are `p-4` on `surface/primary/subtle` at a 240 radius, so 40 tall
 * rather than 32: a Blue 50 track with a white pill sliding inside it. The
 * component rendered a bare row, which is why the activity Likes / Replies /
 * Echoes nav and the messages All / Direct / Unread nav both read as three
 * loose buttons instead of one control.
 *
 * Both forms are in the file and both are placed:
 *
 *     40   `fill`   p-4 on Blue 50     activity 1034:11855, messages 1128:15125
 *     32   bare     no track at all    app header, profile-nav 1241:56497
 *
 * The app header's tab bar is `Type=transparent, Style=nav`: no pill behind the
 * selected tab at all. It is marked by weight and ink only, which is the detail
 * that makes the header read as quiet rather than as a segmented control.
 */

const INK = {
  black: {
    selected: 'font-medium tracking-[0px] text-[var(--text-default-heading)]',
    unselected: 'font-normal text-[var(--text-default-placeholder)] hover:text-[var(--text-default-caption)]',
  },
  white: {
    selected: 'font-medium tracking-[0px] text-[var(--text-neutral-heading)]',
    unselected: 'font-normal text-[var(--text-neutral-hover)] hover:text-[var(--text-neutral-heading)]',
  },
  blue: {
    selected: 'font-medium tracking-[0px] text-[var(--text-primary-default)]',
    unselected: 'font-normal text-[var(--text-default-placeholder)] hover:text-[var(--text-primary-default)]',
  },
} as const;

export type NavButtonColor = keyof typeof INK;

export function NavButtonText({
  children,
  color = 'black',
  selected = false,
}: {
  children: ReactNode;
  color?: NavButtonColor;
  selected?: boolean;
}) {
  return (
    /* The FLOWY TEXT on hover, the same letter ripple the text buttons
       carry (owner's direction, 2026-12-14: top nav and every tab), and the
       ink eases between selected and resting so a switch is smooth. */
    <span
      className={
        'flex items-center justify-center whitespace-nowrap transition-colors duration-[300ms] ease-[cubic-bezier(.37,0,.63,1)] ' +
        BUTTON_2A + ' ' + INK[color][selected ? 'selected' : 'unselected']
      }
    >
      <RippleLabel>{children}</RippleLabel>
    </span>
  );
}

export function ToggleButton({
  children,
  color,
  active = false,
  fill = false,
  dot = false,
  pad = 12,
  onClick,
}: {
  children: ReactNode;
  color?: NavButtonColor;
  active?: boolean;
  /**
   * `Badge Icon` `Size=sm` (6px) before the label, at a 4 gap — the unread
   * mark on ALL in the messages nav 1128:15125.
   */
  dot?: boolean;
  /**
   * `Scale/400` (12) or `Scale/200` (6) on `btn-content`. The profile-nav
   * 1241:56497 sets 6 on its first three tabs, which is what fits FOR YOU /
   * MATCHES / COMMUNITIES / ECHOES into 358.
   */
  pad?: 6 | 12;
  /**
   * `Type=fill` (844:3296) paints the selected state as a WHITE pill with a
   * BLUE label — `surface/neutral/default` behind `Color=blue`. It is not a
   * Blue 50 pill, which is what this was; that read as a tinted chip rather
   * than a raised segment.
   *
   * `transparent` marks the selection with weight and ink only, which is what
   * the app header's tab bar uses.
   */
  fill?: boolean;
  onClick?: () => void;
}) {
  const ink = color ?? (fill && active ? 'blue' : 'black');
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      data-fill={fill ? '' : undefined}
      className={
        'inline-flex shrink-0 items-center justify-center gap-[4px] rounded-[var(--border-radius-round)] ' +
        (pad === 6 ? 'px-[6px] ' : 'px-[12px] ') + 'py-[8px] transition-colors ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
        (fill && active ? 'bg-[var(--surface-neutral-default)]' : '')
      }
    >
      {dot && <BadgeIcon size="sm" />}
      <NavButtonText color={ink} selected={active}>{children}</NavButtonText>
    </button>
  );
}

/**
 * THE SLIDING PILL (owner's direction, 2026-12-14, after the "Tab Pill"
 * motion reference). A `fill` tab bar's white pill no longer jumps to the new
 * tab: it SLIDES there, and stretches on the way.
 *
 * Two springs, one per edge, as the reference runs them. The edge facing the
 * move is stiff (620 / 40) and gets there first; the trailing edge is soft
 * (170 / 19) and catches up, so the pill stretches toward the new tab and then
 * pulls its tail in. Springs are "stiffness damping", integrated in 4 substeps
 * a frame with the frame clamped to 1/30s, which is the reference's engine.
 *
 * The pill is painted by the BAR, under the buttons, and the active
 * ToggleButton's own white fill is switched off inside it; a bar whose active
 * tab is not `fill` (the header) draws no pill at all. Reduced motion snaps.
 */
type Spring = { x: number; v: number; t: number; k: number; c: number };
const spring = (x: number): Spring => ({ x, v: 0, t: x, k: 400, c: 30 });
const tune = (s: Spring, k: number, c: number, still: boolean) => {
  s.k = k;
  s.c = still ? 2 * Math.sqrt(k) : c;
};
const step = (s: Spring, dt: number) => {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
};

function useSlidingPill(nav: React.RefObject<HTMLElement | null>, pill: React.RefObject<HTMLSpanElement | null>) {
  const sim = useRef<{ a: Spring; b: Spring; raf: number; last: number } | null>(null);

  useLayoutEffect(() => {
    const el = nav.current;
    const p = pill.current;
    if (!el || !p) return;
    const target = el.querySelector<HTMLElement>(':scope > button[aria-current="page"][data-fill]');
    if (!target) {
      p.style.opacity = '0';
      return;
    }
    const left = target.offsetLeft;
    const right = left + target.offsetWidth;
    p.style.opacity = '1';
    p.style.top = target.offsetTop + 'px';
    p.style.height = target.offsetHeight + 'px';

    const paint = (a: number, b: number) => {
      p.style.transform = `translateX(${a.toFixed(2)}px)`;
      p.style.width = Math.max(0, b - a).toFixed(2) + 'px';
    };

    if (!sim.current) {
      // First measure: no slide in from nowhere.
      sim.current = { a: spring(left), b: spring(right), raf: 0, last: 0 };
      paint(left, right);
      return;
    }
    const s = sim.current;
    if (s.a.t === left && s.b.t === right) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const forward = left > s.a.t;
    s.a.t = left;
    s.b.t = right;
    if (still) {
      s.a.x = left; s.b.x = right; s.a.v = s.b.v = 0;
      paint(left, right);
      return;
    }
    if (forward) { tune(s.b, 620, 40, still); tune(s.a, 170, 19, still); }
    else { tune(s.a, 620, 40, still); tune(s.b, 170, 19, still); }

    cancelAnimationFrame(s.raf);
    s.last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      for (let k = 0; k < 4; k++) { step(s.a, dt / 4); step(s.b, dt / 4); }
      paint(s.a.x, s.b.x);
      const settled =
        Math.abs(s.a.x - s.a.t) < 0.05 && Math.abs(s.b.x - s.b.t) < 0.05 &&
        Math.abs(s.a.v) < 0.05 && Math.abs(s.b.v) < 0.05;
      if (settled) {
        s.a.x = s.a.t; s.b.x = s.b.t; s.a.v = s.b.v = 0;
        paint(s.a.x, s.b.x);
      } else {
        s.raf = requestAnimationFrame(frame);
      }
    };
    s.raf = requestAnimationFrame(frame);
  });

  // Webfont swaps change tab widths after the first measure; re-snap once.
  useLayoutEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => {
      const el = nav.current;
      const p = pill.current;
      const s = sim.current;
      const t = el?.querySelector<HTMLElement>(':scope > button[aria-current="page"][data-fill]');
      if (!alive || !p || !s || !t) return;
      s.a.x = s.a.t = t.offsetLeft;
      s.b.x = s.b.t = t.offsetLeft + t.offsetWidth;
      p.style.transform = `translateX(${s.a.x}px)`;
      p.style.width = s.b.x - s.a.x + 'px';
    });
    return () => {
      alive = false;
      if (sim.current) cancelAnimationFrame(sim.current.raf);
    };
  }, [nav, pill]);
}

export function TabBar({
  children,
  label,
  track = false,
}: {
  children: ReactNode;
  label?: string;
  /**
   * The row's own fill: `p-4` on `surface/primary/subtle`, 240 radius. Turns a
   * 32-tall row of buttons into a 40-tall segmented control. See the note at
   * the top of this file for which frames place it.
   */
  track?: boolean;
}) {
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  useSlidingPill(nav, pill);
  return (
    <nav
      ref={nav}
      aria-label={label}
      className={
        'relative flex w-fit items-center gap-[2px] ' +
        '[&>button]:relative [&>button]:z-[1] [&>button[data-fill]]:bg-transparent! ' +
        (track ? 'rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] p-[4px]' : '')
      }
    >
      <span
        ref={pill}
        aria-hidden="true"
        /* Always WHITE: every fill tab bar sits on Blue 50, either its own
           track or (profile-nav) a Blue 50 row. */
        className="pointer-events-none absolute left-0 top-0 z-0 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)] opacity-0 will-change-[transform,width]"
      />
      {children}
    </nav>
  );
}
