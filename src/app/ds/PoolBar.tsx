import { BODY_6, TITLE_6 } from './type';

/**
 * POOL-BAR (owner's name, 2026-12-24): "you have x out of x left", as
 * `progress-stack` 1101:15944 draws it on Upcoming. A line in capitals, an 8
 * tall track holding a segment each, and a quiet line under it.
 *
 * THE TRACK AND THE FILL ARE ONE HUE, and an empty segment is WHITE, so what is
 * left reads as a gap in a coloured bar and not as a grey one.
 */
const TONE = {
  green: ['bg-[var(--surface-success-on-color-hover)]', 'bg-[var(--surface-success-default-hover)]'],
  blue: ['bg-[var(--color-blue-200)]', 'bg-[var(--surface-primary-default)]'],
  yellow: ['bg-[var(--color-yellow-200)]', 'bg-[var(--color-yellow-700)]'],
} as const;

export function PoolBar({ value, of, label, note, tone = 'green' }: {
  value: number;
  of: number;
  /** What is counted: "meetings this week". */
  label: string;
  note?: string;
  tone?: keyof typeof TONE;
}) {
  const [track, fill] = TONE[tone];
  return (
    <div className="flex w-full flex-col gap-[10px] overflow-hidden px-[16px] py-[12px]" data-component="pool-bar">
      <p className={'uppercase text-[var(--text-default-subtle)] ' + TITLE_6}>{`${value}/${of} ${label}`}</p>
      <div
        className={'flex h-[8px] w-full items-center gap-[3px] rounded-[var(--border-radius-round)] p-[2px] ' + track}
        role="meter"
        aria-label={`${value} of ${of} ${label}`}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={of}
      >
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={'h-[4px] min-w-0 flex-1 rounded-[4px] ' + (i < value ? fill : 'bg-[var(--surface-neutral-default)]')} />
        ))}
      </div>
      {note && <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_6}>{note}</p>}
    </div>
  );
}
