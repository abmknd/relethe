import { useState, type ReactNode } from 'react';
import { Icon, BODY_4A, BODY_4B, BODY_5A, BODY_6, TITLE_2, TITLE_3, TITLE_5 } from '../ds';
import {
  ArrowDown01SharpIcon, Cancel01Icon, CircleLock02Icon, Delete02Icon, Edit02Icon,
  PlusSignIcon, ViewIcon,
} from '../../assets/system_icons';
import {
  GOALS, OBJECTIVES, SYNTHESIZED, type Goal, type SignalPart,
} from './synthesizerGoalsData';

/**
 * SYNTHESIZER / GOALS — `synthesizer / goals` 1449:32091.
 *
 *     main           1449:32105   424 x 1245
 *       goals        1449:32169   642
 *       objectives   1458:71141   587   at y=658, so a 16 gap
 *     right-sidebar  1449:32227   320 x 380   one `task-rows`, "Synthesized"
 *
 * TWO CARDS THAT LOOK THE SAME AND ARE NOT. `Your goals` is a list you can
 * open one row of; `Objectives` is a list with an add panel above it. Both
 * use `dropped-open` 1475:79430 — a `surface/primary/subtle` panel with a
 * WHITE top rule over its button row — so that is a component here rather
 * than two near-identical blocks.
 *
 * THE PANEL BAR IS `py-14`, NOT `p-16`. 14 + 20 + 14 = 48, where the
 * synthesizer's and the settings' bars are 52. The action is a `Button` at
 * `px-12 py-4` on `surface/primary/subtle`, which is 24 tall, so the extra
 * four pixels of a 16 padding would push the bar past what the frame states.
 */

/* EVERY STROKE ON THIS PAGE IS INSET, and the frame is unambiguous about it:
   the card is 424 and so is every child, the panel bar is 52 and its content
   is 52, each goal row's stated height equals its own padding and content.
   A border anywhere in the chain adds a pixel the frame does not have, and
   they compound — the card came out 656 against 642 with four of them. */
const CARD =
  'flex w-full flex-col items-start overflow-hidden rounded-[16px] ' +
  'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]';
const RULE = 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]';

/**
 * `panel-bar` 1449:32170 — a FIXED 52, not a padded box.
 *
 * The title sits at y=16 and is 20; the action sits at y=14 and is 24. Both
 * are centred in 52, which a `p-16` box cannot be: the 24 button would make
 * it 56. So the height is stated and the children centre inside it.
 */
function PanelBar({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className={'flex h-[52px] w-full items-center justify-between px-[16px] ' + RULE}>
      <p className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2}>{title}</p>
      {action && <span className="flex shrink-0 items-center gap-[12px]">{action}</span>}
    </div>
  );
}

/** The bar's action `Button` — `px-12 py-4` round on `surface/primary/subtle`,
 *  13/16 Medium uppercase. */
function BarButton({ children, glyph, onClick }: { children: string; glyph?: typeof PlusSignIcon; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'flex shrink-0 items-center gap-[2px] rounded-[var(--border-radius-round)] ' +
        'bg-[var(--surface-primary-subtle)] px-[12px] py-[4px] ' +
        'uppercase text-[var(--text-default-heading)] ' + TITLE_5
      }
    >
      {glyph && <Icon as={glyph} size={12} />}
      {children}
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
function GoalTag({ children }: { children: string }) {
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
function RowButton({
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
function DroppedOpen({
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
function EditorChip({ children, onRemove }: { children: string; onRemove?: () => void }) {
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

/** `Nob` 1449:37012 as a goal's number — 16 round on
 *  `surface/primary/subtle` behind a TEN pixel digit, which is its own step
 *  (`Scale/350`) and not a size on the type scale. */
function GoalNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className={
        'grid size-[16px] shrink-0 place-items-center rounded-[var(--border-radius-xxl)] ' +
        'bg-[var(--surface-primary-subtle)] text-[10px] font-normal leading-[16px] ' +
        'text-[var(--text-default-subtle)]'
      }
    >
      {n}
    </span>
  );
}

function GoalRow({ goal, n, open, onToggle, last }: {
  goal: Goal;
  n: number;
  open: boolean;
  onToggle: () => void;
  last: boolean;
}) {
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
          <span className="flex shrink-0 items-center gap-[6px] py-[2px]">
            <GoalNumber n={n} />
            {/* `surface/neutral/deep` as INK. A surface token on text is the
                file's own: it resolves to black, where `text/default/heading`
                is #100A0A, so the goal title is the one line on the page that
                is a true black. Named as the file names it. */}
            <span className={'text-[var(--surface-neutral-deep)] ' + TITLE_3}>{goal.title}</span>
            <RowButton glyph={Edit02Icon} label={`Edit ${goal.title}`} onClick={onToggle} />
          </span>
          <RowButton glyph={Delete02Icon} label={`Delete ${goal.title}`} tone="danger" />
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
          <DroppedOpen confirm="Save changes" onCancel={onToggle}>
            <p className={'w-full text-[var(--text-default-caption)] ' + TITLE_5}>{goal.prompt}</p>
            <div className="flex w-full flex-wrap content-start items-start gap-[8px]">
              {goal.tags.map((t) => (
                <EditorChip key={t}>{t}</EditorChip>
              ))}
            </div>
            <div className="flex w-full items-start">
              <div
                className={
                  'flex min-w-0 flex-1 items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
                  'bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
                  'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
                }
              >
                <span className="flex min-w-0 flex-1 items-center gap-[8px] py-[4px]">
                  <span className="flex min-w-0 flex-1 items-center py-[2px]">
                    <input
                      placeholder="Start typing..."
                      aria-label={goal.prompt}
                      className={
                        'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
                        'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                      }
                    />
                  </span>
                  <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
                    <Icon as={ArrowDown01SharpIcon} size={16} />
                  </span>
                </span>
              </div>
            </div>
          </DroppedOpen>
        </div>
      )}
    </div>
  );
}

/** `Tag` 863:5267 — the visibility strip that closes each card. `px-10 py-2`
 *  on `surface/primary/subtle` with a 16 glyph and a 12px uppercase label. */
function VisibilityBar({ glyph, label, hint }: { glyph: typeof ViewIcon; label: string; hint: string }) {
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

// -------------------------------------------------------------------- main

export function GoalsView() {
  /* Goal 1 opens on arrival, which is the state the frame draws. */
  const [openGoal, setOpenGoal] = useState<string | null>(GOALS[0].title);
  const [adding, setAdding] = useState(true);
  const [tab, setTab] = useState<'Active' | 'Archived'>('Active');

  return (
    <div className="flex w-full flex-col gap-[16px]">
      <div className={CARD} data-node="1449:32169">
        <PanelBar title="Your goals" action={<BarButton>Edit</BarButton>} />
        {/* 356 + 91 + 90 + 52 = 589 inside a stated 590, so the stack's own
            rule is real too. */}
        <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)]">
          {GOALS.map((g, i) => (
            <GoalRow
              key={g.title}
              goal={g}
              n={i + 1}
              open={openGoal === g.title}
              onToggle={() => setOpenGoal(openGoal === g.title ? null : g.title)}
              last={i === GOALS.length - 1}
            />
          ))}
          <VisibilityBar
            glyph={CircleLock02Icon}
            label="Private"
            hint="Nobody sees your private goals."
          />
        </div>
      </div>

      <div className={CARD} data-node="1458:71141">
        <PanelBar
          title="Objectives"
          action={
            <>
              {/* The counts are part of the segment, not badges beside it:
                  ACTIVE carries a yellow `Nob` and ARCHIVED a plain number,
                  so the one you are not looking at still says how much is
                  behind it. */}
              <span className="flex shrink-0 items-center gap-[8px] rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-subtle)] p-[2px]">
                {(['Active', 'Archived'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={
                      'flex items-center gap-[4px] rounded-[var(--border-radius-round)] px-[8px] py-[2px] ' +
                      'uppercase ' + TITLE_5 + ' ' +
                      (tab === t
                        ? 'bg-[var(--surface-neutral-default)] text-[var(--text-default-heading)]'
                        : 'text-[var(--text-default-placeholder)]')
                    }
                  >
                    {t}
                    <span
                      className={
                        'grid size-[16px] place-items-center rounded-[var(--border-radius-xxl)] ' +
                        'text-[10px] font-normal leading-[16px] ' +
                        (t === 'Active'
                          ? 'bg-[var(--surface-secondary-default-hover)] text-[var(--text-neutral-heading)]'
                          : 'text-[var(--text-default-placeholder)]')
                      }
                    >
                      {t === 'Active' ? OBJECTIVES.length : 4}
                    </span>
                  </button>
                ))}
              </span>
              <BarButton glyph={PlusSignIcon} onClick={() => setAdding(true)}>Add</BarButton>
            </>
          }
        />
        {/* The same `goals-stack` wrapper the card above has, and it carries
            the same real bottom rule: 482 + 52 = 534 inside a stated 535. */}
        <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)]">
        {adding && (
          <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)] p-[16px]">
            <DroppedOpen confirm="Add objective" onCancel={() => setAdding(false)}>
              <p className={'w-full text-[var(--text-default-caption)] ' + BODY_4A}>
                A benchmark you could hold yourself to, and would not mind a stranger reading.
              </p>
              <textarea
                rows={5}
                placeholder="Start typing..."
                aria-label="New objective"
                className={
                  'w-full resize-none rounded-[8px] bg-[var(--surface-neutral-default)] px-[16px] py-[12px] ' +
                  'text-[var(--text-default-body)] outline-none ' +
                  'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                }
              />
            </DroppedOpen>
          </div>
        )}
        {/* `Container` 1458:71165 — 184: `px-8 py-16` around three `obj-row`
            at a 10 gap. Each row is `p-8` and sizes to its text, so a
            two-line objective is 48 and a one-line one is 36. The text is
            Body 4B — 14 on a SIXTEEN line, which is what makes two lines 32
            rather than the 40 Body 4A would give. */}
        <div className="flex w-full flex-col items-start gap-[10px] px-[8px] py-[16px]">
          {OBJECTIVES.map((o) => (
            <div key={o} className="flex w-full items-start gap-[8px] rounded-[8px] p-[8px]">
              <span aria-hidden className="mt-[5px] size-[6px] shrink-0 rounded-full bg-[var(--icons-primary-default)]" />
              <span className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_4B}>{o}</span>
              <span className="flex shrink-0 items-center gap-[10px]">
                <RowButton glyph={Edit02Icon} label="Edit objective" />
                <RowButton glyph={Delete02Icon} label="Delete objective" tone="danger" />
              </span>
            </div>
          ))}
        </div>
        <VisibilityBar glyph={ViewIcon} label="Shown on profile" hint="Others can see these." />
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ right column

/** One line of a Synthesized insight: text runs and `Badge Text` pills, the
 *  same shape the synthesizer log uses. */
function Insight({ parts }: { parts: SignalPart[] }) {
  return (
    <div className="flex w-full flex-wrap content-center items-center gap-[10px] rounded-[8px] bg-[var(--surface-success-subtle)] p-[8px]">
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i} className={'whitespace-pre text-[var(--text-default-subtle)] ' + BODY_4A}>
            {part.trim()}
          </span>
        ) : (
          <span
            key={i}
            className={
              'inline-flex shrink-0 items-center rounded-[var(--border-radius-md)] ' +
              'bg-[var(--surface-success-on-color-hover)] px-[8px] py-[4px] ' +
              'text-[var(--text-default-heading)] ' + BODY_5A
            }
          >
            {part.tag}
          </span>
        ),
      )}
    </div>
  );
}

export function GoalsAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      <div
        className="flex w-full flex-col items-start overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]"
        data-node="1449:32228"
      >
        <div className={'flex h-[52px] w-full items-center justify-between px-[16px] ' + RULE}>
          <p className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2}>Synthesized</p>
          <span
            className={
              'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default-hover)] ' +
              'px-[6px] py-[2px] text-[var(--text-default-placeholder)] ' + BODY_5A
            }
          >
            {`${SYNTHESIZED.length} new`}
          </span>
        </div>
        {SYNTHESIZED.map((s, i) => (
          <div
            key={i}
            className={'flex w-full flex-col items-start gap-[10px] p-[16px] ' + RULE}
            data-node="1449:32235"
          >
            <div className="flex w-full items-center justify-between">
              <span className={'flex h-[16px] min-w-0 flex-1 items-center text-[var(--text-default-caption)] text-[12px] font-normal leading-[16px]'}>
                From&nbsp;
                <span className="text-[var(--text-default-heading)]">{s.session}</span>
                &nbsp;session.
              </span>
              <button type="button" className="flex shrink-0 items-center gap-[4px] text-[var(--text-default-caption)]">
                <span className={BODY_6}>View source</span>
                <Icon as={ViewIcon} size={16} />
              </button>
            </div>
            <Insight parts={s.parts} />
            {/* `py-4` on the action row, not a padded bar: the two are
                `Button Text`, the kit's bare action, so the row is the text's
                own line box plus four. */}
            <div className="flex w-full items-center justify-between py-[4px]">
              <button type="button" className={'text-[var(--text-error-default-hover)] ' + BODY_5A}>
                Dismiss
              </button>
              <button type="button" className={'text-[var(--text-default-heading)] ' + BODY_5A}>
                Add to objectives
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
