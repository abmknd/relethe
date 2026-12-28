import { useEffect, useRef } from 'react';
import { paintSky } from './karmaBodies';

const DOT = 2;
const FRAME = 1000 / 12;

/**
 * KARMA SKY: a tier's body in square dots on Blue 900 (owner's draft,
 * 2026-12-25). It fills whatever box it is put in.
 *
 * `live` moves it, twelve frames a second and only while it is on screen, and
 * leans it a little toward the pointer. A new tier dissolves in. Under reduced
 * motion, and without `live`, it is one still picture. `round` is a tier's badge:
 * a disc, with no stars.
 */
export function KarmaSky({ tier, live = false, round = false, at = 0.5, radius = 60 }: {
  /** 1 to 6. */
  tier: number;
  live?: boolean;
  round?: boolean;
  /** Where the body sits across the box, 0 to 1. */
  at?: number;
  radius?: number;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const weights = useRef<number[] | null>(null);
  useEffect(() => {
    const b = box.current;
    const c = canvas.current;
    const g = c?.getContext('2d');
    if (!b || !c || !g) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const target = (i: number) => (i === tier - 1 ? 1 : 0);
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let t = 6;
    let seen = false;
    let timer = 0;
    const moving = () => live && !still.matches;
    if (!weights.current || !moving()) weights.current = Array.from({ length: 6 }, (_, i) => target(i));
    const draw = () => {
      const w = Math.ceil(b.clientWidth / DOT);
      const h = Math.ceil(b.clientHeight / DOT);
      if (!w || !h || !weights.current) return;
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
        c.style.width = `${w * DOT}px`;
        c.style.height = `${h * DOT}px`;
      }
      paintSky(g, { w, h, cx: w * at + lean.x * 2, cy: h * 0.5 + lean.y * 1.5, radius: radius / DOT, weights: weights.current, t, stars: !round });
    };
    const step = () => {
      t += 1 / 12;
      weights.current = (weights.current ?? []).map((k, i) => k + (target(i) - k) * 0.22);
      lean.x += (lean.tx - lean.x) * 0.2;
      lean.y += (lean.ty - lean.y) * 0.2;
      draw();
      timer = window.setTimeout(step, FRAME);
    };
    const wake = () => {
      clearTimeout(timer);
      if (moving() && seen) step();
      else if (still.matches) {
        weights.current = Array.from({ length: 6 }, (_, i) => target(i));
        Object.assign(lean, { x: 0, y: 0, tx: 0, ty: 0 });
        draw();
      }
    };
    const size = new ResizeObserver(draw);
    size.observe(b);
    const sight = new IntersectionObserver((e) => {
      seen = e[e.length - 1].isIntersecting;
      wake();
    });
    sight.observe(b);
    still.addEventListener('change', wake);
    /* The card it is on leans it, not only the sky's own box. */
    const host = b.parentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !host) return;
      const r = host.getBoundingClientRect();
      lean.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      lean.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const leave = () => {
      lean.tx = 0;
      lean.ty = 0;
    };
    if (live) {
      host?.addEventListener('pointermove', move);
      host?.addEventListener('pointerleave', leave);
    }
    return () => {
      clearTimeout(timer);
      size.disconnect();
      sight.disconnect();
      still.removeEventListener('change', wake);
      host?.removeEventListener('pointermove', move);
      host?.removeEventListener('pointerleave', leave);
    };
  }, [tier, live, round, at, radius]);
  return (
    <span ref={box} aria-hidden className={'absolute inset-0 block overflow-hidden bg-[var(--color-blue-900)] ' + (round ? 'rounded-full' : '')}>
      <canvas ref={canvas} className="block max-w-none [image-rendering:pixelated]" />
    </span>
  );
}
