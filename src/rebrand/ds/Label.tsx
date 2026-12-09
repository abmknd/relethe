import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { HelpCircleIcon } from '../../assets/system_icons';
import { BODY_6B, TITLE_5 } from './type';

/**
 * LABEL — Figma `Label` 771:4946, and `Label` 1281:25239.
 *
 * TWO NODES, ONE NAME. The original is Title 5 in `text/default/subtle`. The
 * settings and `Text Input` frames place a different component with the same
 * name — 12px regular, UPPERCASE, in `text/default/caption`. Rather than guess
 * which is canonical, both are here: `caps` picks the second.
 *
 * `Type=default | required` and an optional 16px `help-circle` at a 6 gap are
 * common to both.
 *
 * The required marker is an `*` in `text/error/default`, and Figma hangs it in
 * the MARGIN at `left: -7` rather than after the text — so a column of labels
 * still aligns down its left edge whether or not a field is required. That is
 * the whole point of it being placed the way it is, and it is why this is an
 * absolutely positioned span rather than a suffix.
 */
export function Label({
  children,
  type = 'default',
  help,
  htmlFor,
  caps = false,
  trailing,
}: {
  children: ReactNode;
  type?: 'default' | 'required';
  /** Renders the `help-circle` affordance. Pass a string for its tooltip. */
  help?: string;
  htmlFor?: string;
  /** `Label` 1281:25239 — the uppercase settings variant. */
  caps?: boolean;
  /**
   * The right end of the row, where the `help-circle` otherwise goes.
   * `settings / availability` puts "0/5 weekly slots" there on MEETING TIMES,
   * in `text/default/placeholder` — the only Label in the file that carries a
   * value rather than an affordance, and the two never appear together.
   */
  trailing?: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="relative flex w-full items-center gap-[6px]">
      <span
        className={
          'relative min-w-0 flex-1 ' +
          (caps ? 'uppercase text-[var(--text-default-caption)] ' + BODY_6B : 'text-[var(--text-default-subtle)] ' + TITLE_5)
        }
      >
        {type === 'required' && (
          <span aria-hidden className="absolute left-[-7px] top-0 text-[var(--text-error-default)]">
            *
          </span>
        )}
        {children}
      </span>
      {/* `flex`, not an inline wrapper. The glyph is `inline-grid`, so inline it
          sits on the text baseline and the line box grows by the font's descent
          — a 16 icon in a 16 row measured 24. A flex box blockifies it. */}
      {help !== undefined && (
        <span className="flex shrink-0 text-[var(--icons-neutral-default)]" title={help || undefined}>
          <Icon as={HelpCircleIcon} size={16} label={help || 'More information'} />
        </span>
      )}
      {trailing}
    </label>
  );
}

/**
 * WHAT GOES IN A LABEL'S `trailing` SLOT — `text/default/placeholder` at Body
 * 6B, which is how `settings / availability` sets "0/5 weekly slots", the one
 * Label in the file that carries a value rather than an affordance.
 *
 * It lives here rather than beside the first modal that needed it, because
 * three surfaces now place one — the bio counter on `profile / setting`, the
 * note counter and the two hints in the invite modal — and a counter rendered
 * three times from three copies of the same two utilities is how one of them
 * ends up a shade off.
 *
 * It is NOT `Hint`. `Hint` is Body 6 Light and sits UNDER a field as help
 * text; this is 6B Regular and sits beside a label, in the row. Same colour,
 * different weight and different place, so they stay two things.
 */
export function LabelNote({ children }: { children: ReactNode }) {
  return (
    <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6B}>{children}</span>
  );
}
