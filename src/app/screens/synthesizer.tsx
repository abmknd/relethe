import { useRef, useState, type ReactNode, type Ref } from 'react';
import { toast } from 'sonner';
import {
  Avatar, HOVER_GLYPH, HOVER_PRESS, Icon, NavItem, Sidebar, useDismiss,
  BODY_4A, BODY_5A, BODY_5B, BODY_6, BODY_6B, TITLE_2, TITLE_3, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowUp02SharpIcon, BookOpen02Icon, BulbIcon,
  Cancel01Icon, FireIcon, Mic02Icon, MoleculesIcon, PuzzleIcon, Target02Icon,
  Tick02Icon, ZapIcon,
} from '../../assets/system-icons';
import {
  COHORT, PROMPT, PROMPT_TOPICS, SYNTHESIZER_TABS,
  type FlashIntro, type IntroPart, type LogTone, type SignalPart, type SynthesizerTab,
} from './synthesizerData';
import { GoalsAside, GoalsView } from './synthesizerGoals';
import { IceBreakersAside, IceBreakersView } from './synthesizerIceBreakers';
import { InterestsAside, InterestsView } from './synthesizerInterests';
import { SignalLogAside, SignalLogView } from './synthesizerSignalLog';
import { SubscriptionView } from './subscription';
import { EmptyPanel } from './synthesizerKit';
import { answer, intros, todaysLog } from './synthesizerStore';
import { PassDialog } from './PassDialog';
import { shouldAskToPass } from './passing';

/**
 * SYNTHESIZER — `synthesizer / synthesizer` 1361:28066.
 *
 * Where the `Synthesizer` row of the header's dropdown goes. It was landing on
 * a "not built yet" card.
 *
 * THE NARROW GRID, like settings: `app-grid` is 1080 at x=180, not the 1200 the
 * profile frames use. 24 + 248 + 20 + 424 + 20 + 320 + 24.
 *
 *     Sidebar        1361:28079   248 x 324   Type=synthesizer
 *     main           1384:39525   424 x 842   Prompt Bar 224, signal-logs 602
 *     right-sidebar  1361:28126   320 x 898   task-rows 412, flash-intro 470
 *
 * Both column gaps are 16, not the grid's 20: the middle puts `signal-logs` at
 * y=240 under a 224 Prompt Bar, and the right puts `flash-intro` at y=428 under
 * a 412 `task-rows`.
 *
 * ONLY THIS FRAME IS BUILT. The other nine synthesizer frames are listed in
 * `SYNTHESIZER_NODE`, and the rail's five other rows say which one they are
 * waiting on rather than rendering something else under the name.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';
const RULE = 'border-b border-[var(--border-neutral-default)]';

/** The three tones a log stack and a cohort dot take. */
const TONE_BG = {
  success: 'bg-[var(--surface-success-subtle)]',
  secondary: 'bg-[var(--surface-secondary-subtle)]',
  warning: 'bg-[var(--surface-warning-subtle)]',
} as const;

const TONE_DOT = {
  success: 'bg-[var(--icons-success-default-hover)]',
  secondary: 'bg-[var(--icons-secondary-default)]',
  warning: 'bg-[var(--icons-warning-default)]',
} as const;

/**
 * `Badge Text` 860:3043 at `Size=sm` — the pill inside a log line.
 *
 * `px-8 py-4` on a radius 8, ink `text/default/heading` on the tone's
 * `on-color-hover` fill. NOT the `subtle` fill the banner behind it uses: the
 * pill has to read as a solid against a tinted card, so it is a step up the
 * same ramp.
 */
const TAG_FILL = {
  success: 'bg-[var(--surface-success-on-color-hover)]',
  secondary: 'bg-[var(--surface-secondary-on-color-hover)]',
  warning: 'bg-[var(--surface-warning-on-color-hover)]',
} as const;

function LogTag({ tone, children }: { tone: LogTone; children: string }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center rounded-[var(--border-radius-md)] px-[8px] py-[4px] ' +
        'text-[var(--text-default-heading)] ' + BODY_5A + ' ' + TAG_FILL[tone]
      }
      data-node="860:3045"
    >
      {children}
    </span>
  );
}

/**
 * `signal-banner` 1385:39941 — one line of a stack.
 *
 * `flex-wrap gap-4 p-8` on a radius 12, in the stack's tone. The text runs and
 * the pills are SIBLINGS in a wrapping row rather than one paragraph with
 * inline spans, which is what lets a pill keep its box when the line breaks
 * around it.
 */
function SignalLine({ parts, tone }: { parts: SignalPart[]; tone: LogTone }) {
  return (
    <div
      className={
        'flex w-full flex-wrap items-center gap-[4px] overflow-hidden rounded-[12px] p-[8px] ' +
        TONE_BG[tone]
      }
      data-node="1385:39941"
    >
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span
            key={i}
            className={
              'whitespace-pre ' + BODY_4A + ' ' +
              /* DEAL BREAKERS runs a step darker than the other two stacks.
                 The file's own, not evened out. */
              (tone === 'warning'
                ? 'text-[var(--text-default-caption)]'
                : 'text-[var(--text-default-subtle)]')
            }
          >
            {part.trim()}
          </span>
        ) : (
          <LogTag key={i} tone={tone}>{part.tag}</LogTag>
        ),
      )}
    </div>
  );
}

/** `log-stack` 1385:39937 — a tinted header over a `signal-list` of lines. */
function LogStackCard({
  label, tone, lines, last,
}: {
  label: string;
  tone: LogTone;
  lines: SignalPart[][];
  last: boolean;
}) {
  return (
    <div className={'flex w-full flex-col ' + (last ? '' : RULE)} data-node="1385:39937">
      {/* `stack-header` — `px-16 py-12`, the tone's subtle fill, and a 4px
          Badge Icon dot ahead of the label. */}
      <div className={'flex w-full flex-col items-start px-[16px] py-[12px] ' + TONE_BG[tone]}>
        <div className="flex w-full items-center gap-[6px]">
          <span className="flex min-w-0 flex-1 items-center gap-[4px]">
            <span aria-hidden className={'size-[4px] shrink-0 rounded-full ' + TONE_DOT[tone]} />
            <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + TITLE_5}>
              {label}
            </span>
          </span>
          <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
            <Icon as={ArrowDown01SharpIcon} size={16} />
          </span>
        </div>
      </div>
      <div className="flex w-full flex-col items-start gap-[12px] p-[16px]" data-node="1385:39940">
        {lines.map((parts, i) => (
          <SignalLine key={i} parts={parts} tone={tone} />
        ))}
      </div>
    </div>
  );
}

/**
 * `Prompt Bar` 1384:39526 — 424x224.
 *
 * THE TWO HALVES OVERLAP BY TWO PIXELS, and that is the point of the shape:
 * `info-rack` is a 40-tall tinted strip with `mb-[-2px]`, so the white
 * `prompt-container` below rides over its bottom edge and the two read as one
 * object with a coloured tab on top. 40 - 2 + 186 = 224.
 *
 * The rack is `px-8`, so the strip is inset 8 either side and the container is
 * not — the tab is narrower than the card under it.
 */
function PromptBar({ inputRef }: { inputRef?: Ref<HTMLInputElement> }) {
  const [value, setValue] = useState('');
  const [topic, setTopic] = useState<(typeof PROMPT_TOPICS)[number]['topic']>('Goals');
  const [picking, setPicking] = useState(false);
  const pick = useRef<HTMLDivElement>(null);
  useDismiss(picking, () => setPicking(false), pick);
  const current = PROMPT_TOPICS.find((t) => t.topic === topic) ?? PROMPT_TOPICS[0];
  const send = () => {
    const text = value.trim();
    if (!text) return;
    answer(topic, text);
    setValue('');
    toast('Logged. Your matches learn from it.');
  };
  return (
    <div className="flex w-full flex-col items-center" data-node="1384:39526">
      <div className="-mb-[2px] flex w-full flex-col items-start px-[8px]" data-node="1384:39527">
        <div
          className={
            /* No overflow clip: the topic picker hangs out of this strip. */
            'flex h-[40px] w-full items-center justify-between rounded-t-[16px] ' +
            'bg-[var(--surface-primary-subtle)] py-[6px] pl-[12px] pr-[4px]'
          }
          data-node="1384:39528"
        >
          <div className="flex shrink-0 items-center gap-[6px]">
            {/* Body 5B — 13/16 Light. It reads against the `Goals` chip at
                the other end of the strip, which is Body 5A, so the two ends
                of the rack sit on one size and the count is the lighter of
                them. Body 6 made it a caption under a chip it is level with. */}
            <span className={'text-[var(--text-default-subtle)] ' + BODY_5B}>{PROMPT.count}</span>
            {/* `goal-progress-dots` 1384:39532 — 25x4: four 4px dots on a 3
                gap, the first filled. Drawn rather than exported; a row of
                dots has no design in it. */}
            <span className="flex shrink-0 items-center gap-[3px]" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={
                    'size-[4px] rounded-full ' +
                    (i === 0
                      ? 'bg-[var(--icons-primary-default)]'
                      : 'bg-[var(--border-primary-subtle-focus)]')
                  }
                />
              ))}
            </span>
          </div>
          {/* `Button` 1369:33106 — `px-8 py-2` round on the same tint as the
              strip, so it reads as a control cut out of it rather than a chip
              laid on top. */}
          <div ref={pick} className="relative flex shrink-0">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={picking}
              aria-label="What this session asks about"
              onClick={() => setPicking((o) => !o)}
              className={
                'flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-round)] ' +
                'bg-[var(--surface-primary-subtle)] px-[8px] py-[2px] transition-colors hover:bg-[var(--surface-primary-subtle-hover)]'
              }
              data-node="1384:39538"
            >
              <span className="flex items-center gap-[4px]">
                <span aria-hidden className={'size-[4px] shrink-0 rounded-full ' + TONE_DOT[current.tone]} />
                <span className={'text-[var(--text-default-heading)] ' + BODY_5A}>{current.topic}</span>
              </span>
              <span className={'flex shrink-0 text-[var(--icons-neutral-default)] transition-transform duration-200 ' + (picking ? 'rotate-180' : '')}>
                <Icon as={ArrowDown01SharpIcon} size={16} />
              </span>
            </button>
            {/* THE TOPIC PICKER (owner's sketch, audit item 23): the
                panel-dropdown's surface, one row per topic, a 6 dot in its
                log tone, the name over where it stands, a tick on the one
                being asked; then a ruled note on how a session picks. */}
            {picking && (
              <div
                role="listbox"
                aria-label="What this session asks about"
                className={
                  'absolute right-0 top-[calc(100%+8px)] z-50 flex w-[248px] flex-col overflow-hidden ' +
                  'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
                  'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
                  'origin-top-right motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
                }
              >
                {PROMPT_TOPICS.map((t) => (
                  <button
                    key={t.topic}
                    type="button"
                    role="option"
                    aria-selected={t.topic === topic}
                    onClick={() => {
                      setTopic(t.topic);
                      setValue('');
                      setPicking(false);
                    }}
                    className="flex w-full items-start gap-[10px] px-[16px] py-[10px] text-left transition-colors hover:bg-[var(--surface-primary-subtle)]"
                  >
                    <span aria-hidden className={'mt-[5px] size-[6px] shrink-0 rounded-full ' + TONE_DOT[t.tone]} />
                    <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                      <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>{t.topic}</span>
                      <span className={'text-[var(--text-default-subtle)] ' + BODY_6B}>{t.status}</span>
                    </span>
                    {t.topic === topic && (
                      <span className="mt-[1px] flex shrink-0 text-[var(--icons-primary-default)]">
                        <Icon as={Tick02Icon} size={16} />
                      </span>
                    )}
                  </button>
                ))}
                <p className={'border-t border-[var(--border-neutral-default)] px-[16px] py-[10px] text-[var(--text-default-subtle)] ' + BODY_6B}>
                  It starts on whichever is thinnest.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* `prompt-container` 1384:39539 — `py-16 gap-12` on a REAL 1px border:
          16 + 92 + 12 + 48 + 16 = 184 against a stated 186, and the missing 2
          is the hairline each side. */}
      <div
        className={
          'flex w-full flex-col items-start justify-center gap-[12px] overflow-hidden rounded-[16px] ' +
          'border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] py-[16px]'
        }
        data-node="1384:39539"
      >
        <div className="flex w-full flex-col items-start justify-center gap-[16px]" data-node="1384:39540">
          <div className="flex w-full items-center px-[16px]">
            <p className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + TITLE_3}>
              {current.question}
            </p>
          </div>
          {/* `answers` 1384:39543 — a wrapping 8-gap row of `Chip` 872:7981,
              each `min-w-[184px]`. Two fit a 392 row, so the four take two
              lines and the block is 56. */}
          <div className="flex w-full flex-wrap content-center items-center gap-[8px] px-[16px]" data-node="1384:39543">
            {current.answers.map((a) => (
              <button
                key={a}
                type="button"
                className={
                  'flex min-w-[184px] shrink-0 items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
                  'bg-[var(--surface-neutral-subtle)] shadow-[inset_0_0_0_1px_var(--border-disabled-deep)] ' +
                  'px-[8px] py-[4px] text-left text-[var(--text-default-body)] ' + BODY_5A
                }
                onClick={() => setValue(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* `Field Buttoned` with TWO trailing Badge Buttons — a 12px `mic-02`
            and a 12px `arrow-up-02-sharp`, both `p-4` round on
            `surface/primary/subtle`. */}
        <div className="flex w-full flex-col items-start justify-center px-[16px]" data-node="1384:39548">
          <div className="flex w-full items-start">
            <div
              className={
                'flex min-w-0 flex-1 items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
                'bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
                'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
              }
            >
              <div className="flex min-w-0 flex-1 items-center gap-[8px] py-[4px]">
                <div className="flex min-w-0 flex-1 items-center py-[2px]">
                  <input
                    ref={inputRef}
                    value={value}
                    onChange={(e) => setValue(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') send();
                    }}
                    placeholder={PROMPT.placeholder}
                    aria-label={current.question}
                    className={
                      'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
                      'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                    }
                  />
                </div>
              </div>
              <PromptBadge
                label="Answer by voice"
                glyph={Mic02Icon}
                onClick={() => toast('Voice answers aren’t ready yet. Type yours for now.')}
              />
              <PromptBadge label="Send answer" glyph={ArrowUp02SharpIcon} onClick={send} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * `Badge Button` 767:2791 as the prompt field places it — `Size=sm`, so `p-4`
 * round on `surface/primary/subtle` around a 12px glyph, 20 in all.
 *
 * THE GLYPHS ARE NOT BLUE, and they were. Sampled off the 3x export of
 * `synthesizer / synthesizer`, both marks are a flat #706c6c across their
 * strokes — `text/default/subtle`, Neutral 500 — on the Blue 50 fill. Not
 * anti-aliasing: 234 pixels of the mic sit at exactly that value, which is a
 * plateau, not an edge. `icons/primary/default` is #0000f2 and is drawn
 * nowhere in that field.
 *
 * It is a text token on an icon, which is the same oddity `FieldBadgeButton`'s
 * ring carries; no `icons/*` token in the set resolves to Neutral 500. Logged
 * rather than substituted, because the measured value is the fact and the
 * token name is the file's own filing.
 *
 * The reason it reads right: these two sit INSIDE a field, beside a
 * placeholder. A blue mark there claims to be the primary action of the row
 * while the row is still empty, which is the one thing the send control must
 * not do until there is something to send.
 */
function PromptBadge({ label, glyph, onClick }: {
  label: string;
  glyph: Parameters<typeof Icon>[0]['as'];
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={
        'grid shrink-0 place-items-center rounded-[var(--border-radius-round)] ' +
        'bg-[var(--surface-primary-subtle)] p-[4px] text-[var(--text-default-subtle)] ' +
        HOVER_PRESS
      }
      data-node="767:2791"
    >
      <Icon as={glyph} size={12} className={HOVER_GLYPH} />
    </button>
  );
}

/** `panel-bar` 1385:39929 — 52: `p-16` around a 20 line, and a rule. The
 *  trailing TODAY is `px-6 py-2` round on `surface/primary/subtle`. */
function PanelBar({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div
      className={
        'flex w-full items-center justify-between p-[16px] ' +
        'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]'
      }
      data-node="1385:39929"
    >
      <p className={'min-w-0 flex-1 truncate text-[var(--text-default-heading)] ' + TITLE_2}>{title}</p>
      {action}
    </div>
  );
}

export function SynthesizerView({ tab, empty = false, onTab }: {
  tab: SynthesizerTab;
  /** Lets an empty state's OPEN SYNTHESIZER move this rail. */
  onTab?: (t: SynthesizerTab) => void;
  /** PRODUCTION's new user: Synthesizer, Goals, Ice breakers and Signal log
   *  render the copy spec's empty state. */
  empty?: boolean;
}) {
  const promptRef = useRef<HTMLInputElement>(null);
  const stacks = todaysLog.use();
  if (tab === 'Goals') return <GoalsView empty={empty} />;
  // `synthesizer / subscription` 1545:51381 — 764 wide with no aside, which
  // `SynthesizerAside` already answers by returning null for this tab.
  if (tab === 'Subscription') return <SubscriptionView />;
  if (tab === 'Ice breakers') return <IceBreakersView empty={empty} />;
  if (tab === 'Interests') return <InterestsView />;
  if (tab === 'Signal log') {
    return <SignalLogView empty={empty} onAction={onTab && (() => onTab('Synthesizer'))} />;
  }
  // THE "NOT ASSEMBLED YET" CARD IS GONE, because every row of the rail now
  // renders its own frame: Subscription was the last one standing on it, and
  // a placeholder that no tab can reach is a placeholder that rots.
  // `SYNTHESIZER_NODE` stays in the data as the record of which node each tab
  // came from.

  return (
    /* The 16 is the frame's: `signal-logs` sits at y=240 under a 224 Prompt
       Bar, not at the grid's 20. */
    <div className="flex w-full flex-col gap-[16px]" data-node="1384:39525">
      <PromptBar inputRef={promptRef} />
      {empty ? (
        /* No sessions yet. The prompt bar stays, because it IS the session:
           START A SESSION puts the caret in it rather than opening anything. */
        <EmptyPanel
          title="Today’s log"
          headline="No sessions yet"
          line="One deep session tells the engine more than a month of scrolling."
          action="Start a session"
          onAction={() => promptRef.current?.focus()}
        />
      ) : (
      <div
        className={
          'flex w-full flex-col items-start overflow-hidden rounded-[16px] ' +
          'bg-[var(--surface-neutral-default)] ' +
          'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
        }
        data-node="1385:39928"
      >
        <PanelBar
          title="Today’s log"
          action={
            <span
              className={
                'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] ' +
                'px-[6px] py-[2px] uppercase text-[var(--text-default-body)] ' + TITLE_5
              }
            >
              Today
            </span>
          }
        />
        {stacks.map((s, i) => (
          <LogStackCard
            key={s.label}
            label={s.label}
            tone={s.tone}
            lines={s.lines}
            last={i === stacks.length - 1}
          />
        ))}
      </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------ right column

/**
 * `Badge Text` 860:3043 at `Size=sm` — the cohort delta.
 *
 * THE SIZE AXIS CHANGES MORE THAN THE PADDING. Between `xs` and `sm` this
 * component restyles its status as well:
 *
 *            xs                              sm
 *     box    px-8 py-2, radius 6             px-8 py-4, radius md 8
 *     type   12/16                           13/16, Body 5A
 *     fill   surface/<status>/subtle         surface/<status>/on-color-hover
 *     ink    text/<status>/deep              text/default/heading
 *
 * So the pill goes from a tinted whisper to a solid chip, and the number
 * stops carrying the colour — the fill does. Written out because changing
 * only the padding would have left it half-converted.
 */
const DELTA = {
  success: 'bg-[var(--surface-success-on-color-hover)]',
  warning: 'bg-[var(--surface-warning-on-color-hover)]',
  secondary: 'bg-[var(--surface-secondary-on-color-hover)]',
} as const;

function CohortPanel() {
  return (
    <div className={CARD} data-node="1399:41914">
      <PanelBar
        title="Your cohort"
        action={
          <span
            className={
              'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-success-subtle)] ' +
              'px-[6px] py-[2px] text-[var(--text-success-default)] ' + BODY_5A
            }
          >
            {COHORT.total}
          </span>
        }
      />
      <div className="flex w-full flex-col items-start justify-center">
        <div className="flex w-full flex-col items-start px-[16px] py-[12px]">
          <p
            className={
              'w-full rounded-[8px] bg-[var(--surface-success-subtle)] p-[8px] ' +
              'text-[var(--text-default-subtle)] ' + BODY_4A
            }
            data-node="1443:22366"
          >
            <span className="text-[var(--text-default-heading)]">{COHORT.lead}</span>
            {COHORT.rest}
          </p>
        </div>
        {/* `compact-items-container` 1399:42111 — `px-8 pb-8`, no top padding:
            the `info` block above already pays 12. */}
        <div className="flex w-full flex-col items-start overflow-hidden px-[8px] pb-[8px]">
          {COHORT.signals.map((s) => (
            <div key={s.label} className="flex w-full items-center gap-[8px] rounded-[8px] p-[8px]">
              {/* 6px, not the 4px the log headers use. */}
              <span aria-hidden className={'size-[6px] shrink-0 rounded-full ' + TONE_DOT[s.dot]} />
              <span className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_5A}>
                {s.label}
              </span>
              <span
                className={
                  'shrink-0 rounded-[var(--border-radius-md)] px-[8px] py-[4px] ' +
                  'text-[var(--text-default-heading)] ' + BODY_5A + ' ' +
                  /* The PILL follows the sign; the DOT follows the bucket.
                     `Ethical bio-hacking` is the one row where they differ. */
                  DELTA[s.delta.startsWith('-') ? 'warning' : 'success']
                }
              >
                {s.delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** `Chip` 863:4134 as a flash intro places it — `px-8 py-4` radius 8 on
 *  `surface/primary/subtle` behind a 1px `border/primary/subtle-hover`. A
 *  person chip adds a `Number Symbol` of initials and drops the left padding
 *  to 3 so the avatar sits tight against the edge. */
function IntroChip({ children, lead }: { children: string; lead?: ReactNode }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-center gap-[10px] rounded-[var(--border-radius-md)] ' +
        'border border-[var(--border-primary-subtle-hover)] bg-[var(--surface-primary-subtle)] ' +
        'py-[4px] pr-[8px] ' + (lead ? 'pl-[3px]' : 'pl-[8px]')
      }
      data-node="863:4134"
    >
      {lead}
      <span className={'text-[var(--text-default-highlight-blue)] ' + BODY_5A}>{children}</span>
    </span>
  );
}

/** `Meter` 1394:40395 — three bars at 4 / 7 / 10, 3 wide on a 2 gap, aligned
 *  to the baseline. Drawn, not exported: it is three rectangles. */
function ConfidenceMeter() {
  return (
    <span aria-hidden className="flex shrink-0 items-end gap-[2px] overflow-hidden">
      {[4, 7, 10].map((h) => (
        <span
          key={h}
          style={{ height: h }}
          className="w-[3px] rounded-[2px] bg-[var(--icons-success-default-hover)]"
        />
      ))}
    </span>
  );
}

/** Who an intro is about: the person in its sentence. */
const whoIn = (intro: FlashIntro) =>
  intro.body.reduce<string>((name, part) => (typeof part !== 'string' && 'person' in part ? part.person : name), '');

function FlashIntroPanel() {
  const waiting = intros.use();
  const [passing, setPassing] = useState<FlashIntro | null>(null);
  const drop = (id: string) => intros.set((xs) => xs.filter((x) => x.id !== id));
  return (
    <div className={CARD} data-node="1391:40148">
      {passing && (
        <PassDialog
          name={whoIn(passing)}
          onConfirm={() => {
            drop(passing.id);
            setPassing(null);
          }}
          onCancel={() => setPassing(null)}
        />
      )}
      <PanelBar
        title="Flash Intros"
        action={
          <span
            className={
              'flex shrink-0 items-center gap-[2px] rounded-[var(--border-radius-round)] ' +
              'bg-[var(--surface-primary-subtle)] px-[6px] py-[2px] ' +
              'uppercase text-[var(--text-default-body)] ' + TITLE_5
            }
          >
            <Icon as={ZapIcon} size={16} />
            New
          </span>
        }
      />
      {/* `bar-content` 1391:40154 — `pt-16 pb-20 px-16`, a 12 gap. The bottom
          gutter is 20 and the top is 16, like every other `bar-content`. */}
      <div className="flex w-full flex-col items-start gap-[12px] px-[16px] pb-[20px] pt-[16px]">
        {waiting.length === 0 && (
          <p className={'w-full text-[var(--text-default-placeholder)] ' + BODY_4A}>
            No intros waiting. New ones land here between your weekly five.
          </p>
        )}
        {waiting.map((intro) => (
          <div
            key={intro.id}
            className={
              'flex w-full flex-col items-start overflow-hidden rounded-[8px] ' +
              'border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]'
            }
            data-node="1391:40156"
          >
            <div className="flex w-full flex-wrap content-center items-center gap-x-[8px] gap-y-[4px] p-[12px]">
              {intro.body.map((part, i) => (
                <IntroPartView key={i} part={part} />
              ))}
            </div>
            {/* `intro-footer` 1394:40393 — `px-12 py-10` over a REAL top rule. */}
            <div
              className={
                'flex w-full items-center justify-between overflow-hidden border-t ' +
                'border-[var(--border-neutral-default)] px-[12px] py-[10px]'
              }
            >
              <span className="flex shrink-0 items-center gap-[7px] overflow-hidden">
                <ConfidenceMeter />
                <span className={'text-[var(--text-default-body)] ' + BODY_5A}>{intro.confidence}</span>
              </span>
              <span className="flex shrink-0 items-center justify-end gap-[10px]">
                <button
                  type="button"
                  aria-label={`Pass on ${whoIn(intro)}`}
                  onClick={() => (shouldAskToPass() ? setPassing(intro) : drop(intro.id))}
                  className={
                    /* Blue 50, the same 20 (owner, audit item 23). */
                    'grid shrink-0 place-items-center rounded-[var(--border-radius-round)] transition-colors ' +
                    'bg-[var(--surface-primary-subtle)] p-[4px] text-[var(--icons-neutral-default)] ' +
                    'hover:bg-[var(--surface-primary-subtle-hover)]'
                  }
                >
                  <Icon as={Cancel01Icon} size={12} />
                </button>
                {/* `Button` 1396:9513 — radius 8, NOT the round every other
                    Button in the kit takes, and `px-16 py-8` on
                    `surface/primary/default`. Its label is sentence case at
                    14/16 Regular, not the uppercase BUTTON_2A. */}
                <button
                  type="button"
                  onClick={() => {
                    drop(intro.id);
                    toast(`Accepted. We’ll find a time for you and ${whoIn(intro).split(' ')[0]}.`);
                  }}
                  className={
                    'shrink-0 rounded-[8px] bg-[var(--surface-primary-default)] px-[16px] py-[8px] ' +
                    'text-[var(--text-primary-on-color)] text-[14px] font-normal leading-[16px]'
                  }
                >
                  Accept
                </button>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function IntroPartView({ part }: { part: IntroPart }) {
  if (typeof part === 'string') {
    return (
      <span className={'max-w-[264px] py-[2px] text-[var(--text-default-heading)] ' + BODY_4A}>
        {part.trim()}
      </span>
    );
  }
  if ('chip' in part) return <IntroChip>{part.chip}</IntroChip>;
  return (
    <span className="flex shrink-0 items-center gap-[8px]">
      {/* `avatar-trigger` 1398:41666 — a 20 avatar ringed in
          `border/primary/highlight`, outside the chip rather than in it. */}
      <span className="flex shrink-0 rounded-full border border-[var(--border-primary-highlight)]">
        <Avatar name={part.avatar} person={part.person} size="xs" />
      </span>
      <IntroChip
        lead={
          <span className={'flex items-center px-[5px] text-[var(--text-default-highlight-blue)] ' + BODY_6}>
            {part.initials}
          </span>
        }
      >
        {part.person}
      </IntroChip>
    </span>
  );
}

export function SynthesizerAside({ tab }: { tab: SynthesizerTab }) {
  if (tab === 'Goals') return <GoalsAside />;
  if (tab === 'Ice breakers') return <IceBreakersAside />;
  if (tab === 'Interests') return <InterestsAside />;
  if (tab === 'Signal log') return <SignalLogAside />;
  // `subscription` has no right column, like `settings / availability`, so
  // returning null here is what drops the shell's grid to the full 764.
  if (tab !== 'Synthesizer') return null;
  return (
    <aside
      className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none"
      data-node="1361:28126"
    >
      <CohortPanel />
      <FlashIntroPanel />
    </aside>
  );
}

// ------------------------------------------------------------------- rail

/**
 * `Sidebar` 1334:39859 at `Type=synthesizer` — the same component the settings
 * group places, with a seventh type.
 *
 * ALL SIX GLYPHS WERE THE ROOMS SET and all six have since been
 * finished in the file. Read live:
 *
 *     Synthesizer   user-group           ->  molecules
 *     Goals         mail-open            ->  target-02
 *     Interests     volleyball           ->  book-open-02
 *     Ice breakers  calendar-favorite-02 ->  puzzle
 *     Signal log    setting-03           ->  bulb
 *     Subscription  plus-sign-circle     ->  fire
 *
 * Every one is the 20px draw, because every row is a `Nav Item` at `lg`.
 * `fire` is the exception: it is the 16px draw, because its other two
 * placements — the ice-breaker and signal-log count badges — are 16, and one
 * component per glyph is the point of `Icon`'s `grid`.
 */
const RAIL_ICON: Record<SynthesizerTab, typeof MoleculesIcon> = {
  Synthesizer: MoleculesIcon,
  Goals: Target02Icon,
  Interests: BookOpen02Icon,
  'Ice breakers': PuzzleIcon,
  'Signal log': BulbIcon,
  Subscription: FireIcon,
};

export function SynthesizerRail({
  tab,
  onTab,
}: {
  tab: SynthesizerTab;
  onTab: (t: SynthesizerTab) => void;
}) {
  return (
    <Sidebar>
      {SYNTHESIZER_TABS.map((t) => (
        <NavItem
          key={t}
          label={t}
          glyph={RAIL_ICON[t]}
          selected={t === tab}
          size="lg"
          onClick={() => onTab(t)}
        />
      ))}
    </Sidebar>
  );
}
