import { useState } from 'react';
import { BadgeButton, Chip, CountNob, Icon, Label, BODY_5A, BODY_6, TITLE_3 } from '../ds';
import { ArrowDown01SharpIcon, PlusSignIcon, ViewIcon } from '../../assets/system_icons';
import {
  BarButton, CARD, DroppedOpen, EditorChip, EditorField, PanelBar, RULE, VisibilityBar,
} from './synthesizerKit';
import {
  INTERESTS, INTEREST_CAP, addedTags, allTags, rowCount, type Interest, type Topic,
} from './synthesizerInterestsData';

/**
 * SYNTHESIZER / INTERESTS — `synthesizer / interests / opened` 1477:79990,
 * with 1499:92477 as the closed state.
 *
 *     main           1477:80044   424 x 5414   panel bar 52, seven rows, a strip
 *     right-sidebar  1477:80164   320 x 1500   `Interest log`, two sections
 *
 * TWO FRAMES, TWO STATES OF ONE PAGE. 1499:92477 draws all seven rows shut at
 * 56 each; 1477:79990 draws all seven open, which is 5414 of column. Neither is
 * a separate screen and the open one is a spec sheet rather than a sitting:
 * nobody opens seven accordions. SO THE PAGE ARRIVES CLOSED, which is the state
 * the shorter frame draws, and a row opens when you ask it to.
 *
 * IT IS THE GOALS CARD WITH A DIFFERENT ROW IN IT. `PanelBar` at the fixed 52,
 * a stack of rules, `DroppedOpen` for the editor, `VisibilityBar` to close it —
 * every one of those is already in `synthesizerKit`, which was written saying
 * it was "what `goals` and `ice breakers` are both made of, and what
 * `interests` will be". The only new drawing on the page is the dashed chip,
 * and that went into `ds/Chip.tsx` as `Style=dashed-fill`, because a chip is a
 * chip.
 *
 * THE ROW ARITHMETIC, which is why each piece is where it is:
 *
 *     Container          56    16 + a 24 label + 16
 *     interest-categories       two editors at a 12 gap
 *     pb                 16
 *     border-b            1    stated 831 against a content sum of 830
 *
 * NOT A SINGLE NUMBER ON THIS PAGE IS STORED. Every yellow `Nob` and the
 * aside's `36/40` are `picked + added`, summed per row or over the page, and
 * they reconcile against the frame exactly. See `synthesizerInterestsData.ts`.
 *
 * ONE ROW IS 40 SHORT AND IT IS FIGMA'S ROUNDING, NOT A MISTAKE HERE.
 * `Literature & Arts` measures 747 against a stated 787, all of it in the Arts
 * wrap: four rows in the frame, three here. The chips are not the wrong width —
 * every reported width is exactly `ceil()` of what Chrome lays out, checked
 * across all ten:
 *
 *     Painting 66.81 -> 67    Illustration 80.52 -> 81
 *     Photography 112.11 -> 113   Sculpture 75.86 -> 76
 *
 * Figma wraps on those CEILED widths, so its first row is 67 + 8 + 81 + 8 +
 * 113 = 277, and Sculpture at 8 + 76 = 361 does not fit in 360. CSS wraps on
 * the fractional ones, 275.44, and Sculpture at 359.30 does. A 1.56px
 * accumulation decides a whole row. Thirteen of the fourteen topics never get
 * near the boundary and are identical; forcing this one would mean pinning a
 * width the text does not have.
 *
 * THE CHIPS DO NOT TOGGLE, and that is deliberate rather than unfinished: the
 * goals and ice-breaker cards are the same, holding the state the frame draws
 * and letting you open and shut the editor over it. A chip that could be picked
 * here without the `Interest log` moving with it would be a page disagreeing
 * with itself; when the state is lifted, both read the same list.
 */

/** `interest-input` 1477:80070 — one topic's editor, which is `dropped-open`
 *  with a label, its vocabulary, the add field and whatever was typed in. */
function TopicEditor({ topic }: { topic: Topic }) {
  return (
    <div className="flex w-full px-[16px]" data-node="1477:80070">
      <DroppedOpen confirm="Save changes">
        <Label caps>{topic.label}</Label>

        {/* `chips` 1477:80074 — a wrap at a 8 gap. Dashed until picked:
            `Chip` 872:11371 is the word on offer, `State=active` is the word
            taken.

            A PICKED CHIP IS `Type=tag`, NOT `Type=choice`, and the frame is
            what says so: Poetry, Memoir and Science Fiction measure 73, 80 and
            128 against the 57, 63 and 111 their text alone needs. That 16 is
            the trailing `cancel-01` plus its 4 gap, which `tag` carries when
            active and `choice` never does. Built as `choice`, those three sat
            16 narrow each, Literature's wrap fell from four rows to three, and
            the row came out 80 short of its stated 787. The two types draw
            identically otherwise, which is why it is invisible until measured.

            The cancel is inert here, as the theme switch in `Profile Menu` is:
            it renders because the frame draws it. Picking cannot move until
            the `Interest log` moves with it, and the log is a sibling. */}
        <div className="flex w-full flex-wrap content-start items-start gap-[8px]" data-node="1477:80074">
          {topic.options.map((o) =>
            topic.picked.includes(o) ? (
              <Chip key={o} size="md" type="tag" active onRemove={() => undefined}>
                {o}
              </Chip>
            ) : (
              <Chip key={o} size="md" type="choice" style="dashed-fill">
                {o}
              </Chip>
            ),
          )}
        </div>

        {/* The file names this glyph `add-01`. It draws the same symmetric
            cross `plus-sign` 671:1966 draws, which is what the library has, so
            that is what is placed — at 12 rather than the Badge Button's usual
            16, which is the one thing this instance changes. */}
        <EditorField
          label={`Add to ${topic.label}`}
          placeholder="Add yours..."
          trailing={
            <BadgeButton label={`Add to ${topic.label}`} glyph={PlusSignIcon} glyphSize={12} />
          }
        />

        {topic.added.length > 0 && (
          <div className="flex w-full flex-wrap content-start items-start gap-[8px]" data-node="1482:83464">
            {topic.added.map((a) => (
              <EditorChip key={a}>{a}</EditorChip>
            ))}
          </div>
        )}
      </DroppedOpen>
    </div>
  );
}

function InterestRow({ row, open, onToggle, last }: {
  row: Interest;
  open: boolean;
  onToggle: () => void;
  last: boolean;
}) {
  return (
    <div
      className={
        'flex w-full flex-col items-start ' + (open ? 'pb-[16px] ' : '') +
        /* A REAL border, as the goals rows carry: 830 of content inside a
           stated 831. The closed frame states each shut row at 56 and rules
           between them, so the closed stack is 7 x 57 less the last. */
        (last ? '' : 'border-b border-[var(--border-neutral-default)]')
      }
      data-node="1477:80055"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-col items-start p-[16px] text-left"
      >
        <span className="flex w-full items-center justify-between">
          <span className="flex shrink-0 items-center gap-[6px] py-[2px]">
            {/* `surface/neutral/deep` as INK, the same true black the goal
                titles are set in. Named as the file names it. */}
            <span className={'text-[var(--surface-neutral-deep)] ' + TITLE_3}>{row.title}</span>
            <CountNob tone="secondary">{rowCount(row)}</CountNob>
          </span>
          {/* The file calls the open glyph `arrow-up-01-sharp`. The library has
              `arrow-down-01-sharp` 644:14386, which is `M4 6 L8 10 L12 6` — a
              symmetric chevron, so its up is itself on its back rather than a
              second drawing. The kit already mirrors in the usage rather than
              in the export: see `ProfileMenuItem.flipped`. Rotating also makes
              the open and shut states one moving part. */}
          <span
            className={
              'flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-neutral-default)] ' +
              'transition-transform duration-150 ' + (open ? 'rotate-180' : '')
            }
          >
            <Icon as={ArrowDown01SharpIcon} size={20} />
          </span>
        </span>
      </button>

      {open && (
        <div className="flex w-full flex-col items-start gap-[12px]" data-node="1482:83463">
          {row.topics.map((t) => (
            <TopicEditor key={t.label} topic={t} />
          ))}
        </div>
      )}
    </div>
  );
}

export function InterestsView() {
  /* Arrival is the closed frame. A row is independent of its neighbours — the
     open frame draws all seven at once, so they are not an exclusive set. */
  const [open, setOpen] = useState<string[]>([]);

  return (
    <div className={CARD} data-node="1477:80044">
      <PanelBar
        title="Your Interests"
        action={<BarButton glyph={PlusSignIcon}>Add</BarButton>}
      />
      {INTERESTS.map((row, i) => (
        <InterestRow
          key={row.title}
          row={row}
          open={open.includes(row.title)}
          onToggle={() =>
            setOpen((o) =>
              o.includes(row.title) ? o.filter((t) => t !== row.title) : [...o, row.title],
            )
          }
          last={i === INTERESTS.length - 1}
        />
      ))}
      <VisibilityBar glyph={ViewIcon} label="Shown on profile" hint="Others can see these" />
    </div>
  );
}

// ------------------------------------------------------------ right column

/** `log-detail` 1482:89789 — the hint and its tally, 16 tall, both at 12. The
 *  tally is the darker of the two: it is the fact, the hint is the caption. */
function LogDetail({ hint, tally }: { hint: string; tally: string }) {
  return (
    <div className="flex w-full items-center justify-between">
      <span className={'text-[var(--text-default-placeholder)] ' + BODY_6}>{hint}</span>
      <span className={'text-[var(--text-default-caption)] ' + BODY_6}>{tally}</span>
    </div>
  );
}

/** One section of the log: a detail line over a tinted panel of chips. Both
 *  sections are `p-16 gap-12`, and the panel inside is `dropped-open`'s own
 *  surface at its own `p-16`. */
function LogSection({ hint, tally, children }: {
  hint: string;
  tally: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col items-start gap-[12px] p-[16px]" data-node="1482:88792">
      <LogDetail hint={hint} tally={tally} />
      <div className="flex w-full flex-wrap content-start items-start gap-[8px] rounded-[8px] bg-[var(--surface-primary-subtle)] p-[16px]">
        {children}
      </div>
    </div>
  );
}

export function InterestsAside() {
  const added = addedTags();
  const all = allTags();

  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      <div className={CARD} data-node="1477:80164">
        <PanelBar
          title="Interest log"
          /* `Button` 1477:80170 at 46x20 — the same grey pill the goals aside
             puts its "N new" in, reading a total against its ceiling. */
          action={
            <span
              className={
                'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default-hover)] ' +
                'px-[6px] py-[2px] text-[var(--text-default-placeholder)] ' + BODY_5A
              }
            >
              {`${all.length}/${INTEREST_CAP}`}
            </span>
          }
        />

        {/* The typed-in ones, drawn as the editor draws them: white, blue, a
            cancel. They are yours rather than the vocabulary's. */}
        <div className={'w-full ' + RULE}>
          <LogSection
            hint="Added just now"
            tally={`${added.length} new interest${added.length === 1 ? '' : 's'}`}
          >
            {added.map((t) => (
              <EditorChip key={t}>{t}</EditorChip>
            ))}
          </LogSection>
        </div>

        {/* Everything chosen, ADDED FIRST then PICKED, each in page order —
            1482:90531's own ordering, which puts what you wrote yourself at the
            top of the list you would prune from. Filled blue here, where the
            section above is outlined: in this panel they are all simply taken. */}
        <LogSection hint="All interest tags" tally={`${all.length} total interests`}>
          {all.map((t) => (
            <Chip key={t} size="md" type="tag" active onRemove={() => undefined}>
              {t}
            </Chip>
          ))}
        </LogSection>
      </div>
    </aside>
  );
}
