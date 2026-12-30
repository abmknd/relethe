import { useRef, useState, type ReactNode } from 'react';
import { BadgeButton } from './BadgeButton';
import { Button } from './Button';
import { Check } from './Check';
import { Chip } from './Chip';
import type { BannerPart } from './Banner';
import { CompactIcon } from './Compact';
import { CountNob } from './CountNob';
import { Icon, type Glyph } from './Icon';
import { Label, LabelNote } from './Label';
import {
  ArrowDown01SharpIcon, ArrowLeft02RoundIcon, Cancel01Icon, HelpCircleIcon, MailAtSign01Icon, PlusSignIcon,
} from '../../assets/system-icons';
import { Tooltip } from './Tooltip';
import { useDismiss } from './useDismiss';
import { isEmail } from './email';
import { BODY_4A, BODY_5A, BODY_6, BUTTON_2A, BUTTON_3A, TITLE_2, TITLE_5 } from './type';

/**
 * THE SETTINGS KIT — what all six `settings / *` frames are made of.
 *
 * ONE SHELL, SIX PAGES. Every settings frame is the same three things:
 *
 *     modal-bar               64, a title and a SAVE button
 *     input  x N              p-16, a Label over a bordered list, a rule below
 *     right-sidebar           an illustrated card over Recommendations
 *
 * Which is why these are components and the six pages are data. The frames
 * differ in how many blocks they have and what is inside the lists, and in
 * nothing else — except `settings / availability`, which is 764 wide and does
 * not use this shell.
 *
 * THE ROW HERE IS NOT `Compact Item` 817:2126. Settings places 1299:43402,
 * whose icon tile is `p-8` on a radius 4 over a GREY fill, against 817:2126's
 * `p-12` on a radius 8 over blue. The trailing control also varies — a Switch,
 * a Check, or a pill — where 817:2126 always draws a circular Check. Same
 * name in Figma, different component; kept separate rather than overloading
 * the one the Suggested flow already uses.
 */

/** `modal-bar` 1328:32806 — 64 tall: `p-16` and a rule, inset per the stroke
 *  rule. The back arrow is drawn on all six frames and `hidden` on all six. */
export function SettingsBar({
  title,
  count,
  onBack,
  backLabel,
  action,
}: {
  title: string;
  /** How many are in the list below, in the yellow `CountNob`, as on a panel. */
  count?: number;
  /** Shows `arrow-left-02-round`. Figma hides it everywhere; passing a handler
   *  is what turns it on, so the hidden state stays the default. */
  onBack?: () => void;
  /**
   * The word beside the arrow: "Back". A form modal's SUCCESS state carries
   * it (owner, 2026-12-17): the form is done, so the bar is only a way out,
   * and it says so in words. With a label the bar has no title; the success
   * state below carries its own heading.
   */
  backLabel?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className="flex w-full items-center justify-between bg-[var(--surface-neutral-default)] p-[16px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]"
      data-node="1328:32806"
    >
      <div className="flex min-w-0 flex-1 items-center gap-[8px]">
        {/* THE ARROW IS A 20 BOX ON THE TITLE'S 20 LINE. As a bare block
            button it inherited the surface's 24px line, came out 27 tall and
            sat 3.5px above the title. `flex size-20` makes the box the glyph,
            so `items-center` lines the arrow up with Title 2's 20 line. */}
        {onBack && backLabel ? (
          <button
            type="button"
            onClick={onBack}
            className={'flex shrink-0 items-center gap-[8px] text-[var(--text-default-heading)] ' + TITLE_2}
          >
            <span className="flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)]">
              <Icon as={ArrowLeft02RoundIcon} size={20} />
            </span>
            {backLabel}
          </button>
        ) : onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-neutral-default)]"
          >
            <Icon as={ArrowLeft02RoundIcon} size={20} />
          </button>
        ) : null}
        {!backLabel && (
          <h1 className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2 + (count === undefined ? ' flex-1' : '')}>{title}</h1>
        )}
        {count !== undefined && (
          <>
            <CountNob tone="secondary">{count}</CountNob>
            <span className="sr-only">{count} in all</span>
          </>
        )}
      </div>
      {action}
    </div>
  );
}

/**
 * The SAVE control on every `modal-bar` — `Button` at `Status=disabled`, which
 * is what "nothing has changed yet" looks like. `px-16 py-8` on a round radius
 * over `surface/neutral/subtle-hover`, label in `text/default/placeholder`.
 */
export function SaveButton({ onClick, disabled = true, tone = 'neutral', children = 'Save' }: {
  onClick?: () => void;
  disabled?: boolean;
  /** `danger`: LEAVE ROOM, Red 50 behind Red 700. */
  tone?: 'neutral' | 'danger';
  children?: ReactNode;
}) {
  const red = tone === 'danger' && !disabled;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        'shrink-0 rounded-[var(--border-radius-round)] px-[16px] py-[8px] ' +
        (red ? 'bg-[var(--surface-error-subtle)] ' : 'bg-[var(--surface-neutral-subtle-hover)] ') +
        (red ? 'text-[var(--color-red-700)]' : disabled ? 'text-[var(--text-default-placeholder)]' : 'text-[var(--text-default-heading)]') + ' ' + BUTTON_2A
      }
    >
      {children}
    </button>
  );
}

/**
 * REFRESH, on every See all bar (owner, 2026-12-22): SAVE's shape in Blue 50
 * with Blue 600 ink. While the list is being fetched again it is inert.
 */
export function RefreshButton({ onClick, busy = false }: { onClick: () => void; busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-disabled={busy}
      className={
        'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] px-[16px] py-[8px] ' +
        'text-[var(--text-primary-default)] ' + BUTTON_2A
      }
    >
      Refresh
    </button>
  );
}

/**
 * `input` 1328:32814 — `p-16` with a rule below, holding a Label over one list.
 *
 *     16 + 16 (label) + gap + list + 16 + 1 = the frame's height
 *
 * THE GAP IS NOT THE SAME ON EVERY FRAME. `settings / security` puts its list
 * at y=28 under a 16-tall Label, so 12; `settings / account` puts both of its
 * lists at y=24, so 8. Nothing else about the two differs, so the gap is a prop
 * rather than two components.
 *
 * The rule is a BORDER, not the inset shadow `modal-bar` takes, by the same
 * test: `modal-bar` is 64 and its content sums to 64, while every ruled `input`
 * is 1 MORE than its content, so the hairline is part of the box.
 *
 * `last` drops the rule for the same reason `Section` does: the blocks sit in
 * one rounded card and the bottom one would draw over its edge. `settings /
 * account` agrees — its final block is 170, with no pixel for a rule — while
 * `settings / security` keeps the rule on its last block and is 191 twice.
 * Account is the one followed here; security's bottom block is 1px short of the
 * frame as a result, and that pixel is the hairline being dropped.
 */
export function SettingsBlock({
  label,
  help,
  trailing,
  gap = 12,
  last = false,
  children,
}: {
  label: string;
  /** Figma gives nearly every settings Label the `help-circle` affordance. */
  help?: string;
  /** The Label's right end. `settings / availability` puts "0/5 weekly slots"
   *  there instead of a `help-circle`. */
  trailing?: ReactNode;
  /** Label-to-list gap. 12 on `security`, 8 on `account`. */
  gap?: 8 | 12;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={
        'flex w-full flex-col items-start p-[16px] ' +
        (last ? '' : 'border-b border-[var(--border-neutral-default)]')
      }
      data-node="1328:32814"
    >
      <div
        className={
          'flex w-full flex-col items-start ' + (gap === 8 ? 'gap-[8px]' : 'gap-[12px]')
        }
      >
        <Label caps help={help} trailing={trailing}>{label}</Label>
        {children}
      </div>
    </div>
  );
}

/**
 * `compact-items-container` 1328:32817 — a white box with a 1px edge on a
 * radius 8, clipping its rows so their rules stop at the corner.
 *
 * A REAL BORDER, not the inset ring the rest of the kit uses. The rule is that
 * a frame whose stated size already equals its content takes an inset shadow,
 * because a border would grow it. Here the size EXCEEDS the content by exactly
 * 2: three 56 rows at y=1, 57 and 113 inside a 170 box, two 64 rows at y=1 and
 * 65 inside a 130 box. That is border-box layout — content 168 or 128 plus a
 * pixel each side — and an inset shadow would leave the block 2 short and paint
 * over the first and last row instead of beside them. The 392 width is no
 * evidence either way: the container fills its parent.
 */
export function SettingsList({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex w-full flex-col items-start overflow-hidden rounded-[8px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]"
      data-node="1328:32817"
    >
      {children}
    </div>
  );
}

/**
 * `Radio Selection` 1328:33843 — the "Auto-delete messages after" picker on
 * `settings / privacy`, and the only place in the app that puts a radio group
 * inside a settings block.
 *
 * 392x227, and the three edges are three DIFFERENT things, which is the whole
 * reason this is its own component rather than a `SettingsList` with rows:
 *
 *     2    the container's own border, one pixel each side (REAL)
 *     33   the head: 32 of content plus its bottom rule (REAL)
 *     192  four 48 rows, the first three ruled INSET
 *
 * The container and the head rule are real borders because the frame's stated
 * height exceeds its content by exactly those pixels — 227 against 225 of rows
 * and head content. The row rules are inset because each row is stated at 48
 * and `px-16 py-8` already sums to 48, so a border would make it 49 and the
 * block 231. Same test as everywhere else in the kit, three different answers
 * in one component.
 *
 * The head's label is Title 5A in `text/default/caption` — TITLE_5's size on
 * `Label caps`'s ink, which is neither of the two `Label` variants. Rather
 * than add a third to a component that already apologises for having two, the
 * row is written out here; the `help-circle` keeps `Label`'s `flex shrink-0`
 * wrapper for the line-box reason given there.
 *
 * The rows ARE `Field Buttoned` 1328:29080, the same component
 * `SettingsField` below builds — `px-16 py-8`, `py-4` on `Placeholder`, `py-2`
 * on `field-placeholder` around a 20 line. But its value is a real `<input>`
 * and these are fixed choices with a `Check` in the trailing slot, so the
 * geometry is repeated rather than threaded through a `readOnly` flag.
 */
export function RadioSelection({
  label,
  help,
  options,
  value,
  onChange,
  name,
}: {
  label: string;
  help?: string;
  options: readonly string[];
  value: string;
  onChange?: (v: string) => void;
  /** Groups the radios, so only one of the four can be picked. */
  name: string;
}) {
  return (
    <div
      className="flex w-full flex-col items-start overflow-hidden rounded-[var(--border-radius-md)] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]"
      data-node="1328:33843"
    >
      <div
        className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)] bg-[var(--surface-neutral-subtle)] px-[16px] py-[8px]"
        data-node="1328:28996"
      >
        <div className="flex w-full items-center gap-[6px]">
          <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + TITLE_5}>{label}</span>
          {help !== undefined && (
            <span className="flex shrink-0 text-[var(--icons-neutral-default)]" title={help || undefined}>
              <Icon as={HelpCircleIcon} size={16} label={help || 'More information'} />
            </span>
          )}
        </div>
      </div>
      {options.map((option, i) => (
        <label
          key={option}
          className={
            'flex w-full cursor-pointer items-center gap-[8px] bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
            (i === options.length - 1 ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
          }
          data-node="1328:29972"
        >
          <span className="flex min-w-0 flex-1 items-center gap-[8px] py-[4px]" data-node="1328:29973">
            <span className="flex min-w-0 flex-1 items-center py-[2px]" data-node="872:14802">
              <span className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_4A}>{option}</span>
            </span>
          </span>
          <Check
            shape="circle"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange?.(option)}
          />
        </label>
      ))}
    </div>
  );
}

/**
 * `Tag Selection` — the collapsed picker `settings / preferences` places twice
 * ("Timeline mode" / Editorial, "Timeline ranking" / Chronological) and
 * `settings / availability` places beside `Day Selection`.
 *
 * 392x83, and like `RadioSelection` its three edges are three different things:
 *
 *     2    the container's own border, one pixel each side (REAL)
 *     33   the head: 32 of content plus its bottom rule (REAL)
 *     48   the value row
 *
 * 1 + 32 + 1 + 48 + 1 = 83, so both rules are borders: the stated height
 * EXCEEDS the content by exactly the three pixels.
 *
 * THE HEAD IS `RadioSelection`'s HEAD, measured independently and landing on
 * the same numbers: `px-16 py-8` around a 16 line of TITLE_5. Two things
 * differ, and both were read off the export rather than assumed — the fill is
 * `surface/neutral/default` where the radio head is `surface/neutral/subtle`,
 * and the trailing affordance is a 16px `arrow-down-01-sharp` where the radio
 * head has a `help-circle`. The ink is the same `text/default/caption` #403b3b,
 * which is NOT `text/default/heading` #100a0a: the two titles in the frame
 * sample 60 against the 16 of "Preferences" and of the switch rows above them.
 *
 * THE CHEVRON IS 16, NOT 20. Its ink measures 9.0 x 4.67 in the 3x export; the
 * icon is drawn on a 16 grid with its path at x 4..12 and a 1px stroke, which
 * is 9 x 4.86 at size 16 and 11.25 at size 20. It matters beyond the glyph: a
 * 20 box would drive the `py-8` head to 36 and the whole box to 87.
 *
 * The value row is `Field Buttoned`'s 8 + 4 + 2 + 20 + 2 + 4 + 8 = 48 with the
 * value in `text/default/placeholder` #9c9c9c — the frame shows both pickers
 * unset, so what is drawn is the hint, not a chosen value.
 *
 * THE VALUE ROW HOLDS TEXT OR A CHIP, and `settings / availability` is where
 * both appear. Text is the 8 + 4 + 2 + 20 + 2 + 4 + 8 above at `px-16`. A chip
 * is 8 + 4 + 24 + 4 + 8 — the same 48 — at `px-12`, because the chip carries
 * its own 12 and 16 from the edge would read as 28. `SettingsField` takes the
 * identical `tight` dodge for the Languages field, and for the same reason:
 * the chip's left edge measures 501 in the export against the box's 488, which
 * is 1 of border and 12 of padding.
 *
 * The chip is `Type=choice` at `Size=sm` and ACTIVE: `px-8` on a radius 8, 24
 * tall, `surface/primary/default` #0000f2 under white. NOT `input`, whose
 * pill shape it superficially resembles — the export settles both numbers.
 * The fill reaches the box's left edge 6 rows below its top, where a 240
 * radius on a 24-tall chip would still be 2.6 short at that row and only
 * arrive at row 12; and "Every week" measures 82.67 wide against 66.28 of
 * 13px text, which is 8 a side, not 12.
 *
 * `Day Selection` IS THIS COMPONENT WITH A DIFFERENT GLYPH. The six day boxes
 * on `settings / availability` are 360x83 with the same 33 head over the same
 * 48 value row, the same `text/default/caption` title and the same
 * `text/default/placeholder` value ("Select a time"); only the trailing glyph
 * changes, to a 16px `plus-sign` measuring 11.67 square in the export against
 * the chevron's 9.0 x 4.67. Two names in Figma, one drawing, so `glyph` is a
 * prop rather than a second component.
 *
 * THE OPEN STATE IS NOT DRAWN. Only the collapsed box exists in the file, and
 * a chevron that does nothing is worse than one that opens something, so
 * `options` renders as a wrapped row of `Chip type="choice"` — the component
 * the app already uses to pick from a set, on `synthesizer / interests`. The
 * padding there (`p-16`, `gap-8`) is the kit's, not Figma's. Pass no options
 * and the box is exactly the frame.
 */
export function TagSelection({
  title,
  placeholder,
  value,
  chip,
  glyph = ArrowDown01SharpIcon,
  options,
  open = false,
  onToggle,
  onPick,
}: {
  title: string;
  /** What the frame draws when nothing is chosen: the hint, in
   *  `text/default/placeholder`. */
  placeholder: string;
  /** A chosen value as TEXT, which moves the ink to `text/default/body`. */
  value?: string;
  /** A chosen value as a CHIP, which is how `meeting-preferences` draws it.
   *  Takes precedence over `value`. */
  chip?: string;
  /** `arrow-down-01-sharp` on a Tag Selection, `plus-sign` on a Day Selection. */
  glyph?: Glyph;
  options?: readonly string[];
  open?: boolean;
  onToggle?: () => void;
  onPick?: (v: string) => void;
}) {
  return (
    <div
      className="flex w-full flex-col items-start overflow-hidden rounded-[var(--border-radius-md)] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]"
      data-node="1323:48725"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-[6px] border-b border-[var(--border-neutral-default)] px-[16px] py-[8px] text-left"
      >
        <span className={'min-w-0 flex-1 truncate text-[var(--text-default-caption)] ' + TITLE_5}>{title}</span>
        <span
          className={
            'flex shrink-0 text-[var(--icons-neutral-default)] transition-transform duration-150 ' +
            (open && glyph === ArrowDown01SharpIcon ? 'rotate-180' : '')
          }
        >
          <Icon as={glyph} size={16} />
        </span>
      </button>
      <div className={'flex w-full items-center py-[8px] ' + (chip ? 'px-[12px]' : 'px-[16px]')}>
        <span className="flex min-w-0 flex-1 items-center py-[4px]">
          {chip ? (
            <Chip size="sm" type="choice" active>{chip}</Chip>
          ) : (
            <span className="flex min-w-0 flex-1 items-center py-[2px]">
              <span
                className={
                  'min-w-0 flex-1 truncate ' +
                  (value ? 'text-[var(--text-default-body)]' : 'text-[var(--text-default-placeholder)]') +
                  ' ' + BODY_4A
                }
              >
                {value || placeholder}
              </span>
            </span>
          )}
        </span>
      </div>
      {open && options && options.length > 0 && (
        <div className="flex w-full flex-wrap content-start items-start gap-[8px] px-[16px] pb-[16px]">
          {options.map((o) => (
            <Chip key={o} size="md" type="choice" active={o === (chip || value)} onClick={() => onPick?.(o)}>
              {o}
            </Chip>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * `signal-banner` 1317:46939 — the blue note `settings / availability` puts
 * under MEETING TIMES, and the same drawing every settings aside stacks as a
 * tip.
 *
 *     12 + 20 + 12 = 44, at px-14 on a radius 8 over `surface/primary/subtle`
 *
 * The 14 is Figma's: the banner's text frame sits at x=14 inside a 732 box.
 * Named parts render in `text/default/highlight-blue`, which is how "EST."
 * and "30 mins" read as the two values the sentence is about.
 *
 * NOT `BannerInfo` 908:23131 in `ds/Banner.tsx`, which takes the same
 * `parts` and the same `px-14 py-12` and then differs on the one thing that
 * is not a prop: its radius is 12 where this is 8. Measured, not assumed —
 * the availability banner's fill reaches its left edge 7 rows below its top,
 * and 12 would take 11. One pixel of difference in a name would have been
 * worse than two names, so this is `SettingsBanner`, named for where it is
 * placed, the way `FieldChip` and `SettingRow` already are.
 */
export function SettingsBanner({ parts }: { parts: readonly BannerPart[] }) {
  return (
    <div
      className={
        'flex w-full items-center rounded-[8px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px] ' +
        'text-[var(--text-default-heading)] ' + BODY_4A
      }
      data-node="1317:46939"
    >
      <p className="min-w-0 flex-1">
        {parts.map((part, i) =>
          typeof part === 'string' ? (
            part
          ) : (
            <span key={i} className="text-[var(--text-default-highlight-blue)]">{part.link}</span>
          ),
        )}
      </p>
    </div>
  );
}

/**
 * MODAL FORM — the body every form modal opens under its `SettingsBar`:
 * `p-20` around a column of field groups.
 *
 * THE SPACING SAYS WHAT BELONGS TOGETHER (owner, 2026-12-17; groups sat 16
 * apart, the same as a field and its own ADD ANOTHER, so nothing grouped):
 *
 *     between groups (and the art, the banner)   24
 *     inside a group: label to field, row to row  8
 *     a field to its hint or its error            8
 *     the last row to the group's own action     16
 *
 * Every step up the hierarchy is a step up in space.
 */
export function ModalForm({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-[24px] p-[20px]">{children}</div>;
}

/**
 * FIELD GROUP — a caps `Label` over its field, 8 apart, with the hint in the
 * label's trailing slot (a counter, a cap, a reassurance). The block
 * `profile / setting`, the invite and start-a-room modals repeat field by
 * field.
 */
export function FieldGroup({
  label,
  note,
  htmlFor,
  hint,
  error,
  errorId,
  children,
}: {
  label: string;
  /** Right of the label, in `LabelNote` ink: "0/140", "Up to 3 at a time". */
  note?: ReactNode;
  htmlFor?: string;
  /** Under the field: what to put in it, in `Hint`'s ink. Hidden while an
   *  error stands in its place. */
  hint?: ReactNode;
  /** Under the field: what is wrong. Body 5A in `text/error/default`, the
   *  field's own ring red (design.md 6, error). */
  error?: string;
  /** For the field's `aria-describedby`. */
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-[8px]">
      <Label caps htmlFor={htmlFor} trailing={note === undefined ? undefined : <LabelNote>{note}</LabelNote>}>
        {label}
      </Label>
      {children}
      {error ? (
        <p id={errorId} role="alert" className={'text-[var(--text-error-default)] ' + BODY_5A}>{error}</p>
      ) : (
        hint && <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>{hint}</p>
      )}
    </div>
  );
}

/** A field's lead glyph, in the placeholder's grey whether or not the field
 *  is filled: it says what goes in, like the placeholder did (owner,
 *  2026-12-17; it was black, which made it read as content). */
export function FieldLead({ glyph }: { glyph: Glyph }) {
  return (
    <span className="flex shrink-0 text-[var(--icons-neutral-placeholder)]">
      <Icon as={glyph} size={16} />
    </span>
  );
}

/**
 * `field-content` 1278:26470, inside `Field Buttoned` 1280:24527 — the field
 * the five `settings / account` Text Inputs place.
 *
 * NOT `Field Normal` 771:5115, which `ds/Field.tsx` already has. That one is 40
 * tall, round, and ringed in 1.5px `border/primary/subtle-hover` — the blue
 * hairline that makes a form read as part of the blue system. This one is 48,
 * radius 8, and ringed in 1px `border/neutral/default`. Three differences on
 * the same axis is a different component, not a variant, so it is here rather
 * than a sixth size on `FieldNormal`.
 *
 *     8 + 4 + 2 + 20 + 2 + 4 + 8 = 48
 *
 * py-8 on the box, py-4 on `Placeholder` 1278:26471, py-2 on `field-placeholder`
 * 872:14802, around a 20 line of Body 4A. The box equals that sum, so the ring
 * is inset per the folder's rule 3 — unlike `SettingsList` above, whose box
 * exceeds its rows by 2.
 *
 * THE TRAILING SLOTS ARE AT TWO DEPTHS, and the file is deliberate about it:
 * `iconRight` sits inside `Placeholder`, so it rides with the value, while
 * `action` sits beside it inside `field-content`. A dropdown arrow belongs to
 * the value; a button does not.
 */
export function SettingsField({
  value,
  onChange,
  placeholder,
  type = 'text',
  lead,
  iconRight,
  action,
  id,
  /** `field-content` 874:4324 — the Languages field, whose padding drops to 12
   *  so a chip's own 12 does not read as 28 from the edge. */
  tight = false,
  rows,
  invalid = false,
  onBlur,
  describedBy,
  label,
  autoComplete,
  children,
}: {
  value?: string;
  /** What the browser may fill in: `name`, `email`. */
  autoComplete?: string;
  /** Names the input where no `Label` stands over it (a dialog's field). */
  label?: string;
  onChange?: (v: string) => void;
  /** ERROR: the ring goes `border/error/default` (Red 600), and Red 500
   *  while typed in; the message is `FieldGroup`'s `error`. */
  invalid?: boolean;
  onBlur?: () => void;
  /** The error's id, so a reader hears it with the field. */
  describedBy?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'password';
  /** Ahead of the value, inside `placeholder-content` 872:14800. */
  lead?: ReactNode;
  iconRight?: Glyph;
  action?: ReactNode;
  id?: string;
  tight?: boolean;
  /**
   * THE BIO FIELD, and the height of its text area in pixels.
   *
   * `profile / setting` 1258:23425 draws one multi-line field among five
   * single-line ones, and it is the same box: radius 8, the same 1px
   * `border/neutral/default`, the same `px-16`. Only two things change, and
   * both are what a text area needs rather than new design:
   *
   *   - the two INNER wrappers go. `py-4` and `py-2` exist to centre one 20px
   *     line inside 48; a block of lines centres itself, and the frame agrees
   *     — its first baseline sits 9 below the box edge, not 14.
   *   - the area takes a stated height. 132 total in the file, which is this
   *     116 inside the `py-8`.
   *   - THE TEXT STARTS 16 IN ON EVERY SIDE (owner, 2026-12-21). At the file's
   *     `py-8` the placeholder sat 8 below the top edge and 16 in from the
   *     left, and read as jammed against the ring. The box keeps its height:
   *     `rows` is still the area inside an 8 inset, and the area itself gives
   *     up the 16 the extra padding takes.
   *
   * A prop rather than a second component, because everything that makes a
   * settings field a settings field is shared, and a `SettingsTextArea` would
   * be the same forty characters of ring and radius waiting to drift.
   */
  rows?: number;
  /** Replaces the input, for the Languages field's `Chips` 1297:35909. */
  children?: ReactNode;
}) {
  if (rows !== undefined) {
    return (
      <div className="flex w-full items-start" data-node="1280:24544">
        <div
          className="flex min-w-0 flex-1 rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] p-[16px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]"
          data-node="1278:26470"
        >
          <textarea
            id={id}
            aria-label={label}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange?.(e.currentTarget.value)}
            style={{ height: rows - 16 }}
            className={
              'min-w-0 flex-1 resize-none bg-transparent text-[var(--text-default-body)] outline-none ' +
              'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
            }
          />
        </div>
      </div>
    );
  }
  return (
    <div className="flex w-full items-start" data-node="1280:24544">
      <div
        className={
          'flex min-w-0 flex-1 items-center gap-[8px] rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] py-[8px] ' +
          (tight ? 'px-[12px] ' : 'px-[16px] ') +
          (invalid
            ? 'shadow-[inset_0_0_0_1px_var(--border-error-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-error-default-focus)]'
            : 'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
              /* FOCUS: the ring takes `border/primary/default` while the field
                 is typed in, the same step `Field` 771:5115 takes (2026-12-16). */
              'focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]')
        }
        data-node="1278:26470"
      >
        <div className="flex min-w-0 flex-1 items-center gap-[8px] py-[4px]" data-node="1278:26471">
          <div className="flex min-w-0 flex-1 items-center gap-[8px]" data-node="872:14800">
            {lead}
            {children ?? (
              <div className="flex min-w-0 flex-1 items-center py-[2px]" data-node="872:14802">
                <input
                  id={id}
                  type={type}
                  name={autoComplete}
                  autoComplete={autoComplete}
                  value={value}
                  placeholder={placeholder}
                  aria-invalid={invalid || undefined}
                  aria-describedby={describedBy}
                  aria-label={label}
                  onBlur={onBlur}
                  onChange={(e) => onChange?.(e.currentTarget.value)}
                  className={
                    'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
                    'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                  }
                />
              </div>
            )}
          </div>
          {iconRight && (
            <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
              <Icon as={iconRight} size={16} />
            </span>
          )}
        </div>
        {action}
      </div>
    </div>
  );
}

/**
 * FIELD ACTION — the control at the end of an input: add, edit, copy, send. A
 * bare 16 glyph (owner, 2026-12-21, and it was not the first time of asking).
 * NO CIRCLE, NO RING, NO TILE: inside a field the field is already the
 * container. `BadgeButton` and `CompactIcon` never go in one.
 */
export function FieldAction({
  glyph, label, onClick, done = false, doneGlyph, doneLabel, size = 16,
}: {
  size?: 16 | 20;
  glyph: Glyph;
  label: string;
  onClick?: () => void;
  /** The moment after it worked: Copy turns into a blue tick. */
  done?: boolean;
  doneGlyph?: Glyph;
  doneLabel?: string;
}) {
  const said = done && doneLabel ? doneLabel : label;
  return (
    <Tooltip label={said}>
      <button
        type="button"
        aria-label={said}
        onClick={onClick}
        className={
          /* The glyph is 16; the target reaches 8 past it on every side. */
          'relative flex shrink-0 items-center justify-center transition-colors ' + (size === 20 ? 'size-[20px] ' : 'size-[16px] ') +
          'before:absolute before:-inset-[8px] before:content-[""] hover:text-[var(--icons-primary-default)] ' +
          (done ? 'text-[var(--icons-primary-default)]' : 'text-[var(--icons-neutral-default)]')
        }
      >
        <Icon as={done && doneGlyph ? doneGlyph : glyph} size={size} />
      </button>
    </Tooltip>
  );
}

/** The cross that clears or removes what a field holds. */
/** `size` 20 where it closes a whole page rather than a field: the waiting room's bar. */
export function FieldCancel({ label, onClick, size }: { label: string; onClick?: () => void; size?: 16 | 20 }) {
  return <FieldAction glyph={Cancel01Icon} label={label} onClick={onClick} size={size} />;
}

/**
 * `Badge Button` at `Size=sm` — `p-4` round around a 12px glyph, so 20 — which
 * is what the camera on the Edit Profile avatar is. NOT for inside a field,
 * whatever its name says: that is `FieldAction`.
 *
 * IT IS NO LONGER A SECOND DRAWING. `BadgeButton` carries the size axis now,
 * and this is the name the settings surfaces already call it by: the two
 * components had the same radius, the same two fills and the same two inks,
 * which is one object with a smaller box, and keeping two copies of it is how
 * a ring or a hover ends up on one and not the other.
 *
 * The ring is `text/neutral/deep`, a TEXT token used as a border. Both it and
 * `border/neutral/default` resolve to Grey 100, so this is almost certainly
 * the wrong token picked off a list with the right value; it is reproduced as
 * the file has it rather than quietly corrected, and flagged instead.
 */
export function FieldBadgeButton({
  glyph,
  label,
  tone = 'outline',
  onClick,
  doneGlyph,
  doneLabel,
  done,
}: {
  glyph: Glyph;
  label: string;
  tone?: 'outline' | 'subtle';
  onClick?: () => void;
  /** The success state, as `BadgeButton` takes it. */
  doneGlyph?: Glyph;
  doneLabel?: string;
  done?: boolean;
}) {
  return (
    <BadgeButton
      size="sm"
      glyph={glyph}
      label={label}
      tone={tone}
      onClick={onClick}
      doneGlyph={doneGlyph}
      doneLabel={doneLabel}
      done={done}
    />
  );
}

/**
 * `Chip` 872:15946 inside `Chips` 1297:35909 — the Languages field's chips.
 *
 * NOT `Chip` 863:4043, which `ds/Chip.tsx` builds out of five axes. This one
 * reads closest to that component's `Type=input`, and then disagrees with it on
 * four things at once: radius 8 where input is round, fill
 * `surface/primary/subtle-hover`, border `border/primary/subtle-focus`, ink
 * `text/primary/default`. Rather than add a fifth value to an axis to describe
 * one field, it is its own small component, named for where it is placed.
 *
 *     4 + 16 + 4 = 24, which is what makes the Languages field 48 like its
 *     siblings — a 24 chip row and a 24 text line come to the same thing.
 *
 * `Chips` 1297:35909 carries a hand-set `h-44` in the file. Both chips fit on
 * one line at this width, so 44 matches neither one row (24) nor two (58), and
 * honouring it would make the field 68 inside a frame Figma states as 72. The
 * row is left to size itself; see the note in `app/settings.tsx`.
 */
export function FieldChip({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle-hover)] px-[12px] py-[4px] ' +
        'text-[var(--text-primary-default)] shadow-[inset_0_0_0_1px_var(--border-primary-subtle-focus)] ' + BODY_5A
      }
      data-node="872:15946"
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${typeof children === 'string' ? children : 'item'}`}
          className="flex shrink-0"
        >
          <Icon as={Cancel01Icon} size={12} />
        </button>
      )}
    </span>
  );
}

/** The sub-line's three inks, as the frames use them. */
const SUB_TONE = {
  subtle: 'text-[var(--text-default-subtle)]',
  active: 'text-[var(--text-default-highlight-blue)]',
  idle: 'text-[var(--text-warning-default)]',
} as const;

/**
 * `Compact Item` 1299:43402 as settings places it — `p-12`, a 32 icon tile,
 * two lines of copy, and whatever control the row needs.
 *
 *     12 + 40 + 12 = 64   with a sub-line
 *     12 + 32 + 12 = 56   without one
 *
 * The 40 is `py-px` around a 20 title line and a 16 sub-line on a 2 gap. That
 * single pixel each side is the difference between 64 and 62, so it is in the
 * markup rather than rounded away.
 *
 * WITHOUT A SUB-LINE THE ICON SETS THE HEIGHT, not the copy. The copy block is
 * 1 + 2 + 20 + 2 + 1 = 26, but the tile beside it is `p-8` around a 16 glyph,
 * so 32, and the row comes out 56. `settings / preferences` is where this is
 * visible: its `compact-items-container` is 114, which is two 56 rows inside
 * the container's own two pixels.
 *
 * THE TILE IS 32 ON THE 424 PAGES AND 40 ON `settings / availability`, where
 * it is `p-12` on a radius 8 and still GREY. Measured, not assumed — the
 * availability tile samples #f2f2f2 across a 40 box whose corner reaches full
 * width 7 rows down. `CompactIcon` could not make that combination while its
 * box and its fill were one axis, which is why this row used to draw its own
 * span; the axes are split now and the row calls the component.
 */
export function SettingRow({
  glyph,
  title,
  sub,
  subTone = 'subtle',
  tone = 'grey',
  tile = 32,
  trailing,
  last = false,
}: {
  glyph: Glyph;
  title: ReactNode;
  sub?: ReactNode;
  subTone?: keyof typeof SUB_TONE;
  /** The icon tile. Grey on most rows, `surface/primary/subtle` on the two
   *  session rows of `settings / security`. */
  tone?: 'grey' | 'blue';
  /** 32 is `p-8` on a radius 4; 40 is `p-12` on a radius 8. */
  tile?: 32 | 40;
  trailing?: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={
        'flex w-full items-center bg-[var(--surface-neutral-default)] p-[12px] ' +
        (last ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
      }
      data-node="1299:43402"
    >
      <div className="flex min-w-0 flex-1 items-start gap-[24px]">
        <div className="flex min-w-0 flex-1 items-center gap-[8px]">
          {/* `CompactIcon`, not a second copy of it. The two drawings were
              identical once that component's box and fill stopped being one
              axis, and two copies of a tile is how a radius ends up on one
              surface and not the next. */}
          <CompactIcon glyph={glyph} tile={tile} tone={tone === 'blue' ? 'primary' : 'neutral'} />
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-[2px] py-px">
            <span className={'flex w-full items-center py-[2px] text-[var(--text-default-heading)] ' + TITLE_5}>
              {title}
            </span>
            {sub && <span className={'flex w-full items-center ' + SUB_TONE[subTone] + ' ' + BODY_6}>{sub}</span>}
          </div>
        </div>
        {trailing}
      </div>
    </div>
  );
}

/** The four pill tones a settings row's trailing Button takes, on a radius 8
 *  with a 1px ring — NOT the round radius `Button` uses elsewhere. 24 tall:
 *  Button 3A in `px-12 py-4` (owner, 2026-12-24; it was 2A in `py-8`). */
const PILL = {
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-default)] shadow-[inset_0_0_0_1px_var(--border-success-subtle-focus)]',
  primary: 'bg-[var(--surface-primary-subtle)] text-[var(--color-blue-500)] shadow-[inset_0_0_0_1px_var(--border-primary-subtle-hover)]',
  danger: 'bg-[var(--surface-error-subtle)] text-[var(--text-error-default)] shadow-[inset_0_0_0_1px_var(--border-error-highlight)]',
  neutral: 'bg-[var(--surface-neutral-subtle-hover)] text-[var(--text-default-placeholder)]',
} as const;

export function PillButton({
  children,
  tone = 'neutral',
  label,
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  tone?: keyof typeof PILL;
  /** What pressing it does, where the word shown is a state (Connected). */
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={'shrink-0 whitespace-nowrap rounded-[8px] px-[12px] py-[4px] ' + BUTTON_3A + ' ' + (disabled ? 'cursor-not-allowed bg-[var(--surface-neutral-subtle-hover)] text-[var(--text-default-placeholder)]' : PILL[tone])}
    >
      {children}
    </button>
  );
}

/**
 * EMAIL FIELDS — one to `max` address rows, added with ADD ANOTHER and taken
 * away with the field's cancel badge. The invite modal's list, lifted here so
 * every "put names forward" form (invite, create a room) is the same control.
 *
 * The cancel badge shows only from the second row down: on a one-row form it
 * would clear the field you are typing in, which the keyboard already does.
 * `ADD ANOTHER` is `Button` at `tone="subtle"` with a plus, EDIT AVATAR's
 * drawing, wrapped in `flex` so it hugs its label.
 */
export function EmailFields({
  emails,
  onChange,
  max = 3,
  idPrefix,
}: {
  emails: readonly string[];
  onChange: (next: string[]) => void;
  max?: number;
  /** The first row's id is `${idPrefix}-email`, for a `FieldGroup` htmlFor. */
  idPrefix?: string;
}) {
  const list = emails.length ? [...emails] : [''];
  /* A row is checked once it has been LEFT, never while it is being typed:
     an address is wrong until its last letter, and a form that says so at
     every keystroke is shouting at someone halfway through a word. */
  const [left, setLeft] = useState<boolean[]>([]);
  const wrong = (i: number) => Boolean(left[i]) && list[i].trim() !== '' && !isEmail(list[i]);
  return (
    <>
      <div className="flex w-full flex-col gap-[8px]">
        {list.map((v, i) => {
          const errId = idPrefix ? `${idPrefix}-email-${i}-error` : undefined;
          return (
            <div key={i} className="flex w-full flex-col gap-[8px]">
              <SettingsField
                // Index as the key: the rows ARE positions, with no id of their own.
                id={i === 0 && idPrefix ? `${idPrefix}-email` : undefined}
                type="email"
                value={v}
                invalid={wrong(i)}
                describedBy={wrong(i) ? errId : undefined}
                onBlur={() => setLeft((l) => Object.assign([...l], { [i]: true }))}
                onChange={(next) => onChange(list.map((x, j) => (j === i ? next : x)))}
                placeholder="name@company.com"
                lead={<FieldLead glyph={MailAtSign01Icon} />}
                action={
                  list.length > 1 ? (
                    <FieldCancel
                      label={`Remove address ${i + 1}`}
                      onClick={() => {
                        onChange(list.filter((_, j) => j !== i));
                        setLeft((l) => l.filter((_, j) => j !== i));
                      }}
                    />
                  ) : undefined
                }
              />
              {wrong(i) && (
                <p id={errId} role="alert" className={'text-[var(--text-error-default)] ' + BODY_5A}>
                  That isn’t a full email address. It needs an @ and a domain, like name@company.com.
                </p>
              )}
            </div>
          );
        })}
      </div>
      {list.length < max && (
        /* 16 below the last row (the group's gap of 8, plus 8): the action
           belongs to the list, a step further off than one row from the
           next (ModalForm's spacing rule). */
        <span className="mt-[8px] flex">
          <Button tone="subtle" glyph={PlusSignIcon} onClick={() => onChange([...list, ''])}>
            ADD ANOTHER
          </Button>
        </span>
      )}
    </>
  );
}

/**
 * WHO IT WENT TO — a form modal's success state names the addresses it sent
 * to in one Blue 50, 32-tall pill (owner, 2026-12-21):
 *
 *     one address     the address itself. Not a button: there is nothing to open
 *     several         "Sent to 3 emails" and a chevron that turns as it opens a
 *                     white card of the addresses
 *
 * The list takes the panel-dropdown's surface and row spacing, not its role:
 * nothing in it is chosen, so it is a list.
 */
const RECIPIENT_PILL =
  'inline-flex h-[32px] items-center gap-[6px] rounded-[var(--border-radius-round)] ' +
  'bg-[var(--surface-primary-subtle)] px-[12px] text-[var(--text-primary-default)] ' + BODY_5A;

export function RecipientsDropdown({ emails, asking = false }: {
  emails: readonly string[];
  /** Nothing has gone yet: "3 emails", not "Sent to 3 emails". */
  asking?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  useDismiss(open, () => setOpen(false), wrap);
  if (emails.length === 0) return null;
  if (emails.length === 1) {
    return (
      <span className={RECIPIENT_PILL + ' max-w-full'}>
        <Icon as={MailAtSign01Icon} size={16} />
        <span className="min-w-0 truncate">{emails[0]}</span>
      </span>
    );
  }
  return (
    <span ref={wrap} className="relative inline-flex flex-col items-center">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={RECIPIENT_PILL + ' transition-colors hover:bg-[var(--surface-primary-subtle-hover)]'}
      >
        <Icon as={MailAtSign01Icon} size={16} />
        {asking ? '' : 'Sent to '}{emails.length} emails
        <span className={'flex transition-transform duration-200 ' + (open ? 'rotate-180' : '')}>
          <Icon as={ArrowDown01SharpIcon} size={16} />
        </span>
      </button>
      {open && (
        <span
          role="list"
          aria-label={asking ? 'Going to' : 'Sent to'}
          className={
            /* UPWARD: the pill sits near the foot of its modal, which would cut a
               list opened under it. */
            'absolute bottom-[calc(100%+8px)] z-50 flex w-[280px] flex-col gap-[2px] overflow-hidden p-[8px] text-left ' +
            'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
            'origin-bottom motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
          }
        >
          {emails.map((e) => (
            <span
              key={e}
              role="listitem"
              className={'flex items-center gap-[10px] px-[12px] py-[10px] text-[var(--text-default-heading)] ' + BODY_4A}
            >
              <span className="flex shrink-0 text-[var(--icons-neutral-placeholder)]">
                <Icon as={MailAtSign01Icon} size={16} />
              </span>
              <span className="min-w-0 flex-1 truncate">{e}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
