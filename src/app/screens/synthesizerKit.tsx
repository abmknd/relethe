import { useEffect, useState, type ReactNode } from 'react';
import { CountNob, EmptyState, FieldAction, HOVER_GLYPH, HOVER_PRESS, Icon, RippleLabel, BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_3, TITLE_5 } from '../ds';
import {
  Cancel01Icon, Delete02Icon, Edit02Icon, PlusSignIcon, ViewIcon,
} from '../../assets/system-icons';
import type { Goal } from './synthesizerGoalsData';
import { PeekingCat } from '../../assets/spot-illustrations';
import type { SpotArt } from '../ds';

/**
 * THE SYNTHESIZER EDITOR KIT — what `goals` and `ice breakers` are both made
 * of, and what `interests` will be.
 *
 * The two frames draw the same card twice: a fixed-52 panel bar with a tinted
 * action, numbered rows of a title and dashed tags, a `dropped-open` editor
 * that replaces a row in place, and a visibility strip that closes the card.
 * `synthesizer / ice breakers` 1510:35957 is `synthesizer / goals` 1449:32169
 * with a different header badge and two empty rows on the end, so the pieces
 * live here rather than being written twice and drifting.
 *
 * The stroke rules are the ones the goals page established and they are the
 * whole reason this is shared: get one of them wrong in two places and the
 * two cards disagree by a pixel in different spots.
 */

export const CARD =
  'flex w-full flex-col items-start overflow-hidden rounded-[16px] ' +
  'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]';
export const RULE = 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]';

/**
 * `panel-bar` 1449:32170 — a FIXED 52, not a padded box.
 *
 * The title sits at y=16 and is 20; the action sits at y=14 and is 24. Both
 * are centred in 52, which a `p-16` box cannot be: the 24 button would make
 * it 56. So the height is stated and the children centre inside it.
 */
export function PanelBar({
  title, lead, count, action, height = 52, tone = 'default', border = false,
}: {
  title: string;
  /** Ahead of the title. The assistant's bar puts the `Brandmark` here,
   *  because the panel is Relethe speaking rather than a section of a page. */
  lead?: ReactNode;
  /**
   * A `CountNob` after the title. NOT a bare number beside a heading, which
   * reads as part of the heading — the nob is the kit's own marker for a
   * count, and it is what the months, the goals and the notification buckets
   * all put on their bars.
   */
  count?: number;
  action?: ReactNode;
  /**
   * 52 everywhere except `profile-preview` 1510:36079, which states 56 — its
   * title sits at y=18 and its button at y=16, both centred in 56 — and the
   * Billing history bar on `synthesizer / subscription` 1545:51381, which
   * states 60 and pads to 20 all round rather than 16. Same model either way:
   * the height is stated and the children centre inside it.
   */
  height?: 52 | 56 | 60;
  /**
   * `Your plan` 1545:51381 fills its bar with `surface/primary/subtle` and
   * draws no rule under it, because a Blue 50 block against the card's white
   * is already the division a hairline would be making. Every other bar in the
   * kit is white on a rule.
   */
  tone?: 'default' | 'primary';
  /**
   * THE RULE AS A BORDER rather than the usual inset shadow, for a bar whose
   * frame states ONE MORE PIXEL than its content: `billing-history`
   * 1545:51476 is 321 against a 60 bar and five 52 rows, so the hairline under
   * it occupies a row of its own. Same test the whole kit uses, opposite
   * answer, so it is a flag rather than a second component.
   */
  border?: boolean;
}) {
  return (
    <div
      // A border is INSIDE the box, so a bordered bar is stated one taller to
      // keep its content at `height` and put the hairline in its own row.
      style={{ height: border ? height + 1 : height }}
      className={
        'flex w-full shrink-0 items-center gap-[8px] ' +
        (height === 60 ? 'px-[20px] ' : 'px-[16px] ') +
        (tone === 'primary'
          ? 'bg-[var(--surface-primary-subtle)]'
          : border
            ? 'border-b border-[var(--border-neutral-default)]'
            : RULE)
      }
    >
      {lead}
      <p className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2}>{title}</p>
      {count ? <CountNob tone="secondary">{count}</CountNob> : null}
      {action && <span className="ml-auto flex shrink-0 items-center gap-[12px]">{action}</span>}
    </div>
  );
}

/** The bar's action `Button` — `px-12 py-4` round on `surface/primary/subtle`,
 *  13/16 Medium uppercase. */
export function BarButton({ children, glyph, onClick }: { children: string; glyph?: typeof PlusSignIcon; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'flex shrink-0 items-center gap-[2px] rounded-[var(--border-radius-round)] ' + HOVER_PRESS + ' ' +
        'bg-[var(--surface-primary-subtle)] px-[12px] py-[4px] ' +
        'uppercase text-[var(--text-default-heading)] ' + TITLE_5
      }
    >
      {glyph && <Icon as={glyph} size={12} className={HOVER_GLYPH} />}
      <RippleLabel>{children}</RippleLabel>
    </button>
  );
}

/**
 * `Badge Text` 1094:13046 at `Type=outlined` — and the border is DASHED.
 *
 * That is the one thing separating it from the plain `Badge Text` the log
 * uses: a goal's tags are things the synthesizer inferred and you have not
 * confirmed, so the outline is drawn as provisional. Same `px-8 py-4` and
 * radius 8 otherwise.
 */
export function GoalTag({ children }: { children: string }) {
  return (
    <span
      className={
        /* A DASHED RING THAT DOES NOT GROW THE BOX. `box-shadow` cannot be
           dashed, so this is an `outline` pulled inside with a negative
           offset — outlines are not part of layout, so the tag stays 24 and
           the row stays 91. A real border made every goal row 2 too tall. */
        'inline-flex shrink-0 items-center rounded-[var(--border-radius-md)] ' +
        '[outline:1px_dashed_var(--border-neutral-default)] outline-offset-[-1px] ' +
        'bg-[var(--surface-neutral-subtle)] px-[8px] py-[4px] ' +
        'text-[var(--text-default-heading)] ' + BODY_5A
      }
      data-node="1094:13048"
    >
      {children}
    </span>
  );
}

/** `Badge Button` 865:5878 — `p-4` round around a 12px glyph, so 20. The
 *  delete one sits on `surface/error/subtle` where the edit one is neutral. */
export function RowButton({
  glyph, label, tone = 'neutral', onClick,
}: {
  glyph: typeof Edit02Icon;
  label: string;
  tone?: 'neutral' | 'danger';
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={
        'grid shrink-0 place-items-center rounded-[var(--border-radius-round)] p-[4px] ' +
        (tone === 'danger'
          ? 'bg-[var(--surface-error-subtle)] text-[var(--icons-error-default)]'
          : 'bg-[var(--surface-neutral-subtle)] text-[var(--icons-neutral-default)]')
      }
    >
      <Icon as={glyph} size={12} />
    </button>
  );
}

/**
 * `dropped-open` 1475:79430 — the editor that opens inside a row.
 *
 * `surface/primary/subtle` on a radius 8, `p-16 gap-12` of content over a
 * button row whose top rule is `border/primary/highlight` — WHITE, not the
 * neutral hairline. On a tinted panel a white line reads as a groove rather
 * than a border, which is why it is that token and not `border/neutral`.
 *
 * Its two buttons are `px-16 py-4` on a radius 4 and a WHITE fill, so they
 * are the only buttons in the kit that are neither round nor a tint.
 */
export function DroppedOpen({
  children, onCancel, onConfirm, confirm,
}: {
  children: ReactNode;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirm: string;
}) {
  return (
    <div
      className="flex w-full flex-col items-start rounded-[8px] bg-[var(--surface-primary-subtle)]"
      data-node="1475:79430"
    >
      <div className="flex w-full flex-col items-start gap-[12px] p-[16px]">{children}</div>
      <div
        className={
          'flex w-full items-center justify-between border-t border-[var(--border-primary-highlight)] p-[16px]'
        }
      >
        <button
          type="button"
          onClick={onCancel}
          className={
            'shrink-0 rounded-[4px] bg-[var(--surface-neutral-default)] px-[16px] py-[4px] ' +
            'text-[var(--text-default-heading)] ' + BODY_5A
          }
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={
            'shrink-0 rounded-[4px] bg-[var(--surface-neutral-default)] px-[16px] py-[4px] ' +
            'text-[var(--text-primary-default)] ' + BODY_5A
          }
        >
          {confirm}
        </button>
      </div>
    </div>
  );
}

/** `Chip` 875:17123 — the editor's removable answer. White on a 1px
 *  `border/primary/subtle-focus`, `px-12 py-6`, Body 4A in
 *  `text/primary/default`. */
export function EditorChip({ children, onRemove }: { children: string; onRemove?: () => void }) {
  return (
    <span
      className={
        /* Inset, like every other ring on the page: two of these stack in
           the editor and a real border made the open row 360 against 356. */
        'inline-flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-md)] ' +
        'bg-[var(--surface-neutral-default)] px-[12px] py-[6px] ' +
        'shadow-[inset_0_0_0_1px_var(--border-primary-subtle-focus)] ' +
        'text-[var(--text-primary-default)] ' + BODY_4A
      }
      data-node="875:17123"
    >
      <span className="pr-[2px]">{children}</span>
      <button type="button" aria-label={`Remove ${children}`} onClick={onRemove} className="flex shrink-0">
        <Icon as={Cancel01Icon} size={12} />
      </button>
    </span>
  );
}

/**
 * `Fields` 1280:24527 — the editor's own text box, which is NOT `FieldNormal`.
 *
 * The kit's `Field Normal` is a 1.5px `border/primary/subtle-hover` on a 240
 * radius. This one is a 1px `border/neutral/default` on a radius 8 at
 * `px-16 py-8`, and it is 48 rather than 40. It was written inline inside
 * `GoalRow`; `synthesizer / interests` places the identical box, so it moves
 * here rather than being typed a second time and drifting by a pixel.
 *
 *     48 = 8 + 4 + 2 + 20 + 2 + 4 + 8, and the 1px ring is INSIDE that.
 *
 * `trailing` is what the file puts at the end of it: the goals editor a 16
 * `arrow-down-01-sharp`, the interests editor a `Badge Button`.
 */
export function EditorField({
  placeholder = 'Start typing...',
  label,
  value,
  onChange,
  onSubmit,
  trailing,
}: {
  placeholder?: string;
  label: string;
  value?: string;
  onChange?: (v: string) => void;
  onSubmit?: () => void;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex w-full items-start">
      <div
        className={
          'flex min-w-0 flex-1 items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
          'bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
          'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
        }
        data-node="1280:24527"
      >
        {/* `Placeholder` 1278:26471 and the trailing control are SIBLINGS
            inside `field-content`, not nested. The Placeholder is 32 (4 + 2 +
            20 + 2 + 4) and so is a `Badge Button`, so the box is 8 + 32 + 8 =
            48 either way. Nested, the 32 button lands inside the Placeholder's
            own `py-4` and the field measures 56 — which is exactly what it did
            on the first pass, and it carried 8 into every editor and 16 into
            every interest row. */}
        <span className="flex min-w-0 flex-1 items-center gap-[8px] py-[4px]">
          <span className="flex min-w-0 flex-1 items-center py-[2px]">
            <input
              value={value}
              onChange={(e) => onChange?.(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSubmit?.();
                }
              }}
              placeholder={placeholder}
              aria-label={label}
              className={
                'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
                'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
              }
            />
          </span>
        </span>
        {trailing}
      </div>
    </div>
  );
}

export function GoalRow({ goal, n, open, onToggle, onDelete, onSave, cap = 6, last, hint, tight }: {
  goal: Goal;
  /** The bin. The page asks first, in its own words. */
  onDelete: () => void;
  /** SAVE CHANGES, with the answers as edited. */
  onSave: (tags: string[]) => void;
  /** How many answers the row holds. An ice breaker holds one. */
  cap?: number;
  n: number;
  open: boolean;
  onToggle: () => void;
  last: boolean;
  /** `Hint` 1281:25833 — the "1/1" the ice-breaker editor puts at the end of
   *  its Label. The goals editor has no cap, so it passes nothing. */
  hint?: string;
  /**
   * `goal-title` carries `py-2` on the goals frame and on the OPEN ice
   * breaker, and not on the two closed ice breakers. Four pixels, and it is
   * the whole difference between a row stated 91 and one stated 87, so it is
   * a flag rather than something to average out.
   */
  tight?: boolean;
}) {
  /* The answers being edited. CANCEL and closing the row drop them. */
  const [tags, setTags] = useState(goal.tags);
  const [text, setText] = useState('');
  useEffect(() => {
    setTags(goal.tags);
    setText('');
  }, [goal.tags, open]);
  const fits = (t: string) => t !== '' && !tags.includes(t) && tags.length < cap;
  const add = () => {
    if (!fits(text.trim())) return;
    setTags([...tags, text.trim()]);
    setText('');
  };
  /* Words left in the field when SAVE is pressed count as an answer. */
  const save = () => onSave(fits(text.trim()) ? [...tags, text.trim()] : tags);
  return (
    <div
      className={
        'flex w-full flex-col items-start ' + (open ? 'pb-[16px] ' : '') +
        /* A REAL border here, where everything else on the page is inset.
           The frame states row 2 at 91 and its own content sums to 90, so
           this one pixel is part of the box. Row 3 carries no rule and is
           stated at 90, which is the control. */
        (last ? '' : 'border-b border-[var(--border-neutral-default)]')
      }
    >
      <div className="flex w-full flex-col items-start gap-[10px] p-[16px]">
        <div className="flex w-full items-center justify-between">
          <span className={'flex shrink-0 items-center gap-[6px] ' + (tight ? '' : 'py-[2px]')}>
            <CountNob>{n}</CountNob>
            {/* `surface/neutral/deep` as INK. A surface token on text is the
                file's own: it resolves to black, where `text/default/heading`
                is #100A0A, so the goal title is the one line on the page that
                is a true black. Named as the file names it. */}
            <span className={'text-[var(--surface-neutral-deep)] ' + TITLE_3}>{goal.title}</span>
            <RowButton glyph={Edit02Icon} label={`Edit ${goal.title}`} onClick={onToggle} />
          </span>
          <RowButton glyph={Delete02Icon} label={`Delete ${goal.title}`} tone="danger" onClick={onDelete} />
        </div>
        {/* `pl-22` — 16 of Nob plus the 6 gap, so the tags hang under the
            title rather than under its number. */}
        <div className="flex w-full flex-wrap content-start items-start gap-[8px] pl-[22px]">
          {goal.tags.map((t) => (
            <GoalTag key={t}>{t}</GoalTag>
          ))}
        </div>
      </div>
      {open && (
        <div className="flex w-full flex-col items-start px-[16px]">
          <DroppedOpen confirm="Save changes" onCancel={onToggle} onConfirm={save}>
            <div className="flex w-full items-center gap-[6px]">
              <p className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + TITLE_5}>{goal.prompt}</p>
              {hint && (
                <span className={'shrink-0 text-right text-[var(--text-default-placeholder)] ' + BODY_6}>
                  {hint}
                </span>
              )}
            </div>
            <div className="flex w-full flex-wrap content-start items-start gap-[8px]">
              {tags.map((t) => (
                <EditorChip key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</EditorChip>
              ))}
            </div>
            <EditorField
              label={goal.prompt}
              value={text}
              onChange={setText}
              onSubmit={add}
              placeholder={tags.length >= cap ? 'Remove one to add another' : undefined}
              trailing={<FieldAction glyph={PlusSignIcon} label="Add this answer" onClick={add} />}
            />
          </DroppedOpen>
        </div>
      )}
    </div>
  );
}

/** `Tag` 863:5267 — the visibility strip that closes each card. `px-10 py-2`
 *  on `surface/primary/subtle` with a 16 glyph and a 12px uppercase label. */
export function VisibilityBar({ glyph, label, hint }: { glyph: typeof ViewIcon; label: string; hint: string }) {
  return (
    <div
      className={
        'flex w-full items-center gap-[10px] p-[16px] ' +
        'shadow-[inset_0_1px_0_0_var(--border-neutral-default)]'
      }
    >
      <span
        className={
          'flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-md)] ' +
          'bg-[var(--surface-primary-subtle)] px-[10px] py-[2px] ' +
          'uppercase text-[var(--text-default-caption)] text-[12px] font-normal leading-[16px]'
        }
      >
        <Icon as={glyph} size={16} />
        {label}
      </span>
      <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + BODY_6}>{hint}</span>
    </div>
  );
}

/**
 * THE PRODUCTION EMPTY STATE of a synthesizer card: the card's own panel bar,
 * then `EmptyState` with the copy `Empty States: Copy Spec` gives that page.
 *
 * Synthesizer, Goals and Ice breakers take `PeekingCat` per the spec's build
 * table (#1), which is the default; Signal log passes `Orbit` (#2). The bar keeps its title and drops its actions, because
 * EDIT and ADD over nothing are two doors into the same room the empty
 * state's own button already opens.
 */
export function EmptyPanel({
  title, headline, line, action, onAction, art = PeekingCat,
}: {
  title: string;
  headline: string;
  line: string;
  action: string;
  onAction?: () => void;
  art?: SpotArt;
}) {
  return (
    <div className={CARD}>
      <PanelBar title={title} />
      <EmptyState
        kind="empty"
        art={art}
        title={headline}
        body={line}
        action={action}
        onAction={onAction}
      />
    </div>
  );
}
