import type { ReactNode } from 'react';

/**
 * COUNT NOB — Figma `Nob` 1449:37012.
 *
 * A 16 round carrying a number. NOT `Nob` 799:5376 in `ds/Nob.tsx`, which is
 * the moving part of a Switch Button: same name in the file, different
 * component. This one is the small numeric marker the synthesizer uses
 * everywhere a count sits beside a label — a goal's position, an ice
 * breaker's slot, a month's entry count, the ACTIVE tab's tally.
 *
 * ITS DIGIT IS TEN PIXELS, which is not a step on the type scale: the file
 * calls it `Scale/350` and uses it nowhere else. A 12 would not fit a
 * two-digit count inside 16, which is presumably why it exists.
 *
 * THIS IS HOW A COUNT IS SHOWN, AND A BARE NUMBER BESIDE A TITLE IS NOT.
 * A panel bar that wants to say "five of these are new" puts the five in one
 * of these, so it reads as a marker attached to the title rather than as a
 * second word in it.
 *
 *     primary     surface/primary/subtle behind text/default/subtle
 *                 the quiet one: a position or an index
 *     secondary   surface/secondary/default-hover behind white
 *                 the loud one: something that wants counting
 *     empty       a dashed border/neutral/highlight ring, no fill
 *                 a slot you have not filled
 */

const TONE = {
  primary: 'bg-[var(--surface-primary-subtle)] text-[var(--text-default-subtle)]',
  secondary: 'bg-[var(--surface-secondary-default-hover)] text-[var(--text-neutral-heading)]',
  empty:
    'border border-dashed border-[var(--border-neutral-highlight)] text-[var(--text-default-subtle)]',
} as const;

export function CountNob({
  children,
  tone = 'primary',
}: {
  children: ReactNode;
  tone?: keyof typeof TONE;
}) {
  return (
    <span
      aria-hidden
      className={
        /* Three digits (a full room) make it a pill. */
        'grid h-[16px] min-w-[16px] shrink-0 place-items-center rounded-[var(--border-radius-xxl)] px-[2px] ' +
        'text-[10px] font-normal leading-[16px] ' + TONE[tone]
      }
      data-node="1449:37012"
    >
      {/* The dashed ring eats a pixel of the line box, so the digit in an
          empty slot hangs high unless it is nudged — which is what the file
          does, at `top:-1`. */}
      {tone === 'empty' ? <span className="-mt-px">{children}</span> : children}
    </span>
  );
}
