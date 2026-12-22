import { BODY_5A, TITLE_5 } from './type';

/**
 * THE THREE LOADERS (owner, 2026-12-22). Which one is decided by what is
 * being waited for, never by taste:
 *
 *     DotField     a page, a list or search results on their way
 *     Progress     a task that moves toward done: an upload, an import
 *     BrokenRing   one row's own tile, while its switch is being saved
 *
 * All three stand still under `prefers-reduced-motion`; the shape alone still
 * says "wait". The keyframes are in `surface.css` (`rb-field`, `rb-ring-*`,
 * `rb-progress`).
 */

/** Three by three dots; a swell crosses them corner to corner. */
export function DotField({ size = 56, label = 'Loading' }: { size?: number; label?: string }) {
  return (
    <span
      role="status"
      aria-label={label}
      className="grid shrink-0 grid-cols-3 gap-[9%] p-[8px] text-[var(--icons-primary-default)]"
      style={{ width: size, height: size }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className="dot-field-cell rounded-full bg-current"
          // The diagonal a dot sits on is its place in the queue.
          style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 140}ms` }}
        />
      ))}
    </span>
  );
}

/** A dashed ring that turns and breathes, drawn at a glyph's size. */
export function BrokenRing({ size = 16, label = 'Loading' }: { size?: number; label?: string }) {
  return (
    <svg role="status" aria-label={label} viewBox="0 0 16 16" width={size} height={size} className="broken-ring shrink-0">
      <circle
        cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5"
        pathLength={80} strokeDasharray="6 4"
      />
    </svg>
  );
}

/**
 * A bar that fills. `value` is 0 to 100; `null` means the size of the task is
 * not known, so the fill travels instead and no number is shown.
 */
export function Progress({ label, value }: { label: string; value: number | null }) {
  const at = value === null ? null : Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className="flex w-full flex-col gap-[8px]">
      <div className="flex items-center justify-between gap-[16px]">
        <span className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_5}>{label}</span>
        {at !== null && (
          <span className={'shrink-0 tabular-nums text-[var(--text-default-subtle)] ' + BODY_5A}>{at}%</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={at ?? undefined}
        className="h-[8px] w-full overflow-hidden rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle-hover)]"
      >
        <div
          className={
            'h-full rounded-[var(--border-radius-round)] bg-[var(--surface-primary-default)] ' +
            (at === null ? 'progress-travel w-[40%]' : 'transition-[width] duration-300 ease-out motion-reduce:transition-none')
          }
          style={at === null ? undefined : { width: `${at}%` }}
        />
      </div>
    </div>
  );
}
