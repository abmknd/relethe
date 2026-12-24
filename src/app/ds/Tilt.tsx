import { useEffect, useRef, type ReactNode } from 'react';

/**
 * TILT (owner's reference, 2026-12-14: animate-ui's `Tilt` with
 * `maxTilt=10`, `perspective=800`).
 *
 * The card leans toward the pointer: the side under it dips away, up to
 * `maxTilt` degrees on each axis, in an 800px perspective. Both axes ride a
 * spring (stiffness 300, damping 26, integrated per frame), so the card
 * follows the pointer softly instead of snapping to it, and settles back flat
 * with a small give when the pointer leaves. Touch and reduced motion get no
 * tilt at all.
 */
export function Tilt({
  children,
  maxTilt = 10,
  perspective = 800,
  className,
}: {
  children: ReactNode;
  maxTilt?: number;
  perspective?: number;
  className?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const sim = useRef({ x: 0, vx: 0, tx: 0, y: 0, vy: 0, ty: 0, raf: 0, last: 0 });

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), []);

  const run = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.last = performance.now();
    const k = 300;
    const c = 26;
    const frame = (now: number) => {
      const dt = Math.min((now - s.last) / 1000, 1 / 30);
      s.last = now;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        s.vx += (-k * (s.x - s.tx) - c * s.vx) * h;
        s.x += s.vx * h;
        s.vy += (-k * (s.y - s.ty) - c * s.vy) * h;
        s.y += s.vy * h;
      }
      if (inner.current) {
        /* Where it leans, -1 to 1, for what moves inside it. */
        inner.current.style.setProperty('--lean-x', (s.y / maxTilt).toFixed(3));
        inner.current.style.setProperty('--lean-y', (-s.x / maxTilt).toFixed(3));
        inner.current.style.transform = `rotateX(${s.x.toFixed(3)}deg) rotateY(${s.y.toFixed(3)}deg)`;
      }
      const settled =
        Math.abs(s.x - s.tx) < 0.01 && Math.abs(s.y - s.ty) < 0.01 &&
        Math.abs(s.vx) < 0.01 && Math.abs(s.vy) < 0.01;
      if (!settled) s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  };

  const still = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div
      ref={outer}
      className={className}
      style={{ perspective }}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch' || still()) return;
        const r = outer.current?.getBoundingClientRect();
        if (!r) return;
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        // The side under the pointer dips away. Pointer at the top: positive
        // rotateX, which sends the top edge back. Pointer on the right:
        // positive rotateY, which sends the right edge back.
        sim.current.tx = -py * 2 * maxTilt;
        sim.current.ty = px * 2 * maxTilt;
        run();
      }}
      onPointerLeave={() => {
        sim.current.tx = 0;
        sim.current.ty = 0;
        run();
      }}
    >
      <div ref={inner} className="h-full w-full [transform-style:preserve-3d] will-change-transform">
        {children}
      </div>
    </div>
  );
}
