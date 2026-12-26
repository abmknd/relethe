import type { ReactNode } from 'react';
import { ditheredGlow } from './ditheredGlow';
import { Tilt } from './Tilt';

/**
 * PASS CARD: the Blue 900 card a salon and an Open-house are opened on (owner,
 * 2026-12-24 and 25). While there is something to come to, it leans a little
 * toward the pointer and a dithered light moves across it: never on touch,
 * never under reduced motion. `over`: it is plain and holds still, in Blue 900 for
 * a salon and Blue 800 for an Open-house (owner, 2026-12-26).
 *
 * It stands on Blue 50, 488 at its widest.
 */
export function PassCard({ over = false, soft = false, name, children }: { over?: boolean; soft?: boolean; name: string; children: ReactNode }) {
  const card = (
    <article
      className={'relative w-full overflow-hidden rounded-[20px] text-[var(--text-neutral-heading)] ' + (soft ? 'bg-[var(--color-blue-800)]' : 'bg-[var(--color-blue-900)]')}
      data-component={name}
      data-select="brand"
    >
      {!over && (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-x-[96px] inset-y-0 [image-rendering:pixelated]"
          style={{
            backgroundImage: `url(${ditheredGlow()})`,
            backgroundSize: '100% 100%',
            transform: 'translateX(calc(var(--lean-x, 0) * 72px))',
          }}
        />
      )}
      {children}
    </article>
  );
  const box = 'mx-auto w-full max-w-[488px]';
  return over ? <div className={box}>{card}</div> : <Tilt maxTilt={2} className={box}>{card}</Tilt>;
}
