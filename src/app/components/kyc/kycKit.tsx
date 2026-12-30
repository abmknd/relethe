import type { ReactNode } from 'react';
import { BODY_4A, BODY_5A, Check, Chip, SettingsList } from '../../ds';

/**
 * WHAT THE SIGN-UP STEPS ARE MADE OF, beyond the design system's own fields.
 *
 * The step's name is the title bar's (`KYCFlow`), so a step opens on its
 * question: the display face at the 30 every state heading uses, then at most
 * ONE line in Body 4A. Under it, `FieldGroup`s 24 apart, exactly as a form
 * modal stacks them.
 */
export function Step({ heading, body, art, children }: { heading: ReactNode; body?: string; art?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-[24px] px-[20px] pb-[20px] pt-[4px]">
      {art && <div className="flex w-full justify-center">{art}</div>}
      <div className="flex flex-col gap-[8px]">
        <h2 className="type-display text-[30px] font-normal leading-[110%] text-[var(--text-default-heading)]">{heading}</h2>
        {body && <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>{body}</p>}
      </div>
      {children}
    </div>
  );
}

/** The word a heading turns on. */
export function Em({ children }: { children: ReactNode }) {
  return <span className="text-[var(--text-default-highlight-blue)]">{children}</span>;
}

/** Pick from short words. Dashed until picked, blue once it is: the chip
 *  Synth / Interests draws. */
export function Choices<T extends string>({
  options, isOn, onToggle,
}: {
  options: readonly T[];
  isOn: (option: T, index: number) => boolean;
  onToggle: (option: T, index: number) => void;
}) {
  return (
    <div className="flex w-full flex-wrap gap-[8px]">
      {options.map((o, i) => (
        <Chip key={o} size="md" toggle style="dashed-fill" active={isOn(o, i)} onClick={() => onToggle(o, i)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

/** A row under the pointer: the palest grey, eased in. It was Blue 50 across
 *  the whole row, which reads as picked (owner, 2026-12-21). */
const ROW_HOVER = ' row-glare ';

/** Pick from whole phrases: ruled 44 rows with a square Check, in the
 *  settings list's own box. */
export function ChoiceRows({
  rows,
  one = false,
}: {
  /** Only one can be picked, so the check is round. */
  one?: boolean;
  rows: { label: string; note?: string; on: boolean; onToggle: () => void }[];
}) {
  return (
    <SettingsList>
      {rows.map((r, i) => (
        <label
          key={r.label}
          className={
            'flex w-full cursor-pointer items-center gap-[12px] p-[12px] ' + ROW_HOVER +
            (i === rows.length - 1 ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
          }
        >
          <span className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_4A}>{r.label}</span>
          {r.note && <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_5A}>{r.note}</span>}
          <Check shape={one ? 'circle' : undefined} checked={r.on} onChange={r.onToggle} />
        </label>
      ))}
    </SettingsList>
  );
}

/** Midnight to midnight, under or over a `DaylightBand`. */
export function DayAxis() {
  return (
    <span aria-hidden className={'flex w-full justify-between text-[var(--text-default-placeholder)] ' + BODY_5A}>
      {['12a', '6a', '12p', '6p', '12a'].map((t, i) => <span key={i}>{t}</span>)}
    </span>
  );
}
