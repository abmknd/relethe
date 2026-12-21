import { useRef, useState } from 'react';
import { CountNob, Icon, PanelDropdown, useDismiss, BODY_4A, BODY_4B, BODY_5A, BODY_6, BODY_6B, TITLE_2, TITLE_5 } from '../ds';
import {
  ArrowDown01SharpIcon, FireIcon, SearchIcon, ViewIcon,
} from '../../assets/system-icons';
import { CARD, EmptyPanel, PanelBar, RULE } from './synthesizerKit';
import { Orbit } from '../../assets/spot-illustrations';
import { createStore } from './store';
import { downloadText } from './downloadText';
import {
  LOGGED_TOTAL, LOG_MONTHS, TRACK_RECORD, WHERE_FROM,
  type LogTone, type ProsePart, type SignalPart,
} from './synthesizerSignalLogData';

/**
 * SYNTHESIZER / SIGNAL LOG — `synthesizer / signal log` 1533:28710.
 *
 *     main           1533:28724   424 x 1017   one `signal-log-container`
 *     right-sidebar  1533:28846   320 x 1260
 *       Search bar   1533:46310   320 x 40
 *       where-from   1537:42483   320 x 360   at y=56
 *       how-connect  1537:42564   320 x 828   at y=432
 *
 * THE AUDIT TRAIL. Every other synthesizer page lets you change something;
 * this one only shows you what the system has concluded and where each
 * conclusion came from, which is why every row carries a source and a date
 * and nothing on the page is editable.
 *
 * ONLY "THIS MONTH" IS OPEN IN THE FRAME, and the three closed months carry
 * counts with no entries behind them. They stay empty here: filling them in
 * would be inventing the record this page exists to show.
 */

const TONE_BG = {
  success: 'bg-[var(--surface-success-subtle)]',
  secondary: 'bg-[var(--surface-secondary-subtle)]',
  warning: 'bg-[var(--surface-warning-subtle)]',
} as const;

const TONE_TAG = {
  success: 'bg-[var(--surface-success-on-color-hover)]',
  secondary: 'bg-[var(--surface-secondary-on-color-hover)]',
  warning: 'bg-[var(--surface-warning-on-color-hover)]',
} as const;

const TONE_DOT = {
  success: 'bg-[var(--icons-success-default-hover)]',
  secondary: 'bg-[var(--icons-secondary-default)]',
  warning: 'bg-[var(--icons-warning-default)]',
} as const;

/** The same wrapping run of text and pills the synthesizer's own log draws. */
function SignalLine({ parts, tone }: { parts: SignalPart[]; tone: LogTone }) {
  return (
    <div
      className={
        'flex w-full flex-wrap items-center gap-[4px] overflow-hidden rounded-[12px] p-[8px] ' +
        TONE_BG[tone]
      }
    >
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i} className={'whitespace-pre text-[var(--text-default-subtle)] ' + BODY_4A}>
            {part.trim()}
          </span>
        ) : (
          <span
            key={i}
            className={
              'inline-flex shrink-0 items-center rounded-[var(--border-radius-md)] px-[8px] py-[4px] ' +
              'text-[var(--text-default-heading)] ' + BODY_5A + ' ' + TONE_TAG[tone]
            }
          >
            {part.tag}
          </span>
        ),
      )}
    </div>
  );
}

/** A run with blue phrases. */
function Prose({ parts, className }: { parts: ProsePart[]; className: string }) {
  return (
    <p className={className}>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i}>{part}</span>
        ) : (
          <span key={i} className="text-[var(--text-default-highlight-blue)]">{part.link}</span>
        ),
      )}
    </p>
  );
}

/** The aside's search, read by the list in the middle. */
const logQuery = createStore('');

const plain = (parts: SignalPart[]) => parts.map((p) => (typeof p === 'string' ? p : p.tag)).join('');

/** Everything logged with its words, as a text file. The months that carry a
 *  count and no entries say only the count, like the page does. */
const logAsText = () =>
  ['RELETHE SIGNAL LOG', `${LOGGED_TOTAL} logged`, '']
    .concat(
      LOG_MONTHS.flatMap((m) => [
        `${m.label} (${m.count})`,
        ...m.signals.map((s) => `  ${s.date}  ${s.kind}: ${plain(s.parts)}  [${s.source}]`),
        '',
      ]),
    )
    .join('\n');

/** The buckets a signal lands in, as the filter names them. */
const BUCKETS = [
  { label: 'All', kind: null, dot: 'bg-[var(--icons-primary-default)]' },
  { label: 'Goals', kind: 'Goal', dot: TONE_DOT.success },
  { label: 'Interests', kind: 'Interests', dot: TONE_DOT.secondary },
  { label: 'Deal-breakers', kind: 'Deal-breaker', dot: TONE_DOT.warning },
] as const;

export function SignalLogView({ empty = false, onAction }: {
  /** PRODUCTION's new user: nothing read yet. */
  empty?: boolean;
  /** OPEN SYNTHESIZER, which is the Synthesizer tab of this same rail. */
  onAction?: () => void;
}) {
  const [open, setOpen] = useState<string>(LOG_MONTHS[0].label);
  const [bucket, setBucket] = useState<(typeof BUCKETS)[number]>(BUCKETS[0]);
  const [picking, setPicking] = useState(false);
  const pick = useRef<HTMLSpanElement>(null);
  useDismiss(picking, () => setPicking(false), pick);
  const q = logQuery.use().trim().toLowerCase();

  /* `Signal log` in the copy spec, verbatim. Orbit (#2) rather than the cat:
     nothing is missing here, the engine simply has not read enough yet. */
  if (empty) {
    return (
      <EmptyPanel
        title="Signal log"
        headline="No signals yet"
        line="What the engine reads about you appears here as you use Relethe."
        action="Open Synthesizer"
        onAction={onAction}
        art={Orbit}
      />
    );
  }

  return (
    <div className={CARD} data-node="1533:28725">
      <PanelBar
        title="Signal log"
        action={
          <>
            <span
              className={
                'flex shrink-0 items-center gap-[4px] rounded-[6px] bg-[var(--surface-secondary-subtle)] px-[8px] py-[4px]'
              }
            >
              <span className="flex shrink-0 text-[var(--icons-secondary-default-hover)]">
                <Icon as={FireIcon} size={16} />
              </span>
              <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>
                {`${LOGGED_TOTAL} logged`}
              </span>
            </span>
            {/* The bucket filter. A `Badge Icon` dot then the label, the same
                shape the Prompt Bar's `prompt-type` takes. */}
            <span ref={pick} className="relative flex">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={picking}
              aria-label={`Showing ${bucket.label}. Filter the log`}
              onClick={() => setPicking((o) => !o)}
              className={
                'flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-round)] px-[8px] py-[2px] ' +
                'text-[var(--text-default-heading)] ' + BODY_5A
              }
            >
              <span aria-hidden className={'size-[4px] shrink-0 rounded-full ' + bucket.dot} />
              {bucket.label}
              <Icon as={ArrowDown01SharpIcon} size={16} />
            </button>
            {picking && (
              <PanelDropdown
                label="Filter the log"
                width={200}
                onClose={() => setPicking(false)}
                rows={BUCKETS.map((b) => ({ label: b.label, checked: b.label === bucket.label, onSelect: () => setBucket(b) }))}
              />
            )}
            </span>
          </>
        }
      />

      {/* `signal-log-card` 1537:41707 — 917: `px-12 pt-16` and NO bottom
          padding, with each month its own bordered card at a 16 gap. The
          months are four separate boxes, not rows of one list, which is what
          lets a closed one be a flat 48 rather than a list header. */}
      <div className="flex w-full flex-col items-start gap-[16px] px-[12px] pt-[16px]">
        {LOG_MONTHS.map((m) => {
          const isOpen = open === m.label && m.signals.length > 0;
          const shown = m.signals.filter(
            (s) => (!bucket.kind || s.kind === bucket.kind) && plain(s.parts).toLowerCase().includes(q),
          );
          return (
            <div
              key={m.label}
              className={
                'flex w-full flex-col items-start overflow-hidden rounded-[12px] ' +
                'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
              }
              data-node="1533:48042"
            >
              {/* `log-bar` 1533:48043 — 48: `px-16 py-12` around a 24 row. */}
              <button
                type="button"
                onClick={() => setOpen(open === m.label ? '' : m.label)}
                className={
                  /* `dated-log` is 24 inside a 48 bar, and the tallest thing
                     in the row is a 20 line, so the row carries `py-2` the
                     way `goal-title` does. Without it every month bar came
                     out 44 and the card 16 short. */
                  'flex w-full items-center gap-[8px] px-[16px] py-[12px] text-left ' +
                  (isOpen ? RULE : '')
                }
              >
                <span className={'py-[2px] text-[var(--text-default-heading)] ' + TITLE_2}>{m.label}</span>
                <CountNob tone="secondary">{m.count}</CountNob>
                <span
                  className={
                    'ml-auto flex shrink-0 text-[var(--icons-neutral-default)] transition-transform ' +
                    (isOpen ? 'rotate-180' : '')
                  }
                >
                  <Icon as={ArrowDown01SharpIcon} size={16} />
                </span>
              </button>
              {isOpen && (
                /* `log-stack` 1533:48052 — 661 against 660 of entries, so the
                   stack carries one real rule of its own at the bottom. */
                <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)]">
                  {shown.length === 0 && (
                    <p className={'w-full p-[16px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A}>
                      Nothing matches that.
                    </p>
                  )}
                  {shown.map((sig, i) => (
                    <div
                      key={i}
                      className={
                        'flex w-full flex-col items-start gap-[8px] p-[16px] ' +
                        (i === shown.length - 1 ? '' : RULE)
                      }
                      data-node="1533:48055"
                    >
                      <SignalLine parts={sig.parts} tone={sig.tone} />
                      {/* Which bucket, where it came from, when — and the one
                          control on the page, which only shows you the source
                          rather than changing anything. */}
                      <div className="flex w-full items-center gap-[6px]">
                        <span aria-hidden className={'size-[4px] shrink-0 rounded-full ' + TONE_DOT[sig.tone]} />
                        <span className={'shrink-0 text-[var(--text-default-caption)] ' + BODY_6}>{sig.kind}</span>
                        <Dot />
                        <span className={'shrink-0 text-[var(--text-default-caption)] ' + BODY_6}>{sig.source}</span>
                        <Dot />
                        <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>{sig.date}</span>
                        {/* Every entry here came from a session, so it opens
                            the page sessions are held on. */}
                        <button
                          type="button"
                          onClick={onAction}
                          className="ml-auto flex shrink-0 items-center gap-[4px] text-[var(--text-default-caption)]"
                        >
                          <span className={BODY_6}>View</span>
                          <Icon as={ViewIcon} size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* `card-footer-note` 1533:49561 — its own 48 block, `p-16` around a 16
          line, outside the padded card above. */}
      <p className={'w-full p-[16px] text-center text-[var(--text-default-placeholder)] ' + BODY_6}>
        Nothing more to see
      </p>
    </div>
  );
}

function Dot() {
  return <span aria-hidden className="size-[3px] shrink-0 rounded-full bg-[var(--border-neutral-deep)]" />;
}

// ------------------------------------------------------------ right column

export function SignalLogAside() {
  const query = logQuery.use();
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      {/* `Search bar` 1533:46310 — 40, not the 48 the settings field is. */}
      <div
        className={
          'flex h-[40px] w-full items-center gap-[8px] rounded-[var(--border-radius-round)] ' +
          'bg-[var(--surface-neutral-default)] px-[16px] ' +
          'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
        }
      >
        <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
          <Icon as={SearchIcon} size={16} />
        </span>
        <input
          value={query}
          onChange={(e) => logQuery.set(e.currentTarget.value)}
          placeholder="Search all logs"
          aria-label="Search all logs"
          className={
            'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
          }
        />
      </div>

      {/* `where-from-card` 1537:42483 — 360: bar 52, lede 120, sources 144,
          download-footer 44. The lede's tint is the BLOCK, full width with
          `px-16 py-12`, not a card inset inside a padded block. */}
      <div className={CARD} data-node="1537:42483">
        <PanelBar title="Where it comes from" />
        <Prose
          parts={WHERE_FROM.lead}
          className={
            'w-full bg-[var(--surface-primary-subtle)] px-[16px] py-[12px] ' +
            'text-[var(--text-default-heading)] ' + BODY_4A
          }
        />
        {/* `sources` 1533:49603 — 144, four 36 rows at `px-8` and no padding
            of its own: 4 x 36 is the whole block. */}
        <div className="flex w-full flex-col items-start px-[8px]">
          {WHERE_FROM.sources.map((src) => (
            <div key={src.label} className="flex h-[36px] w-full items-center gap-[8px] px-[8px]">
              <span aria-hidden className="size-[6px] shrink-0 rounded-full bg-[var(--icons-primary-default)]" />
              <span className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_4B}>{src.label}</span>
              {/* A `Badge Text`, not a bare number: the frame puts a 29x20
                  pill here. At `Size=sm` it is `px-8 py-4` on a radius 8. */}
              <span
                className={
                  'shrink-0 rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle)] ' +
                  'px-[8px] py-[4px] text-[var(--text-default-heading)] ' + BODY_5A
                }
              >
                {src.count}
              </span>
            </div>
          ))}
        </div>
        {/* `download-footer` 1537:42512 — 44, and its padding is UNEVEN: the
            button sits at y=8 and the block ends 16 below it. */}
        <div className="flex w-full items-center px-[16px] pb-[16px] pt-[8px]">
          <button
            type="button"
            onClick={() => downloadText('relethe-signal-log.txt', logAsText())}
            className={'text-[var(--text-default-highlight-blue)] ' + BODY_4A}
          >
            {WHERE_FROM.action}
          </button>
        </div>
      </div>

      {/* `how-connect-card` 1537:42564 — 828: bar 52, record-card 180, three
          `key-read` at 172 / 188 / 172, footer-note 64. */}
      <div className={CARD} data-node="1537:42564">
        <PanelBar
          title="Your track record"
          action={
            <span className={'shrink-0 text-[var(--text-success-default-hover)] ' + BODY_4A}>
              {TRACK_RECORD.verdict}
            </span>
          }
        />
        <p className={'w-full px-[16px] py-[12px] text-[var(--text-default-body)] ' + BODY_4A}>
          {TRACK_RECORD.summary}
        </p>
        {TRACK_RECORD.sections.map((sec) => (
          <div key={sec.label} className="flex w-full flex-col items-start gap-[8px] p-[16px]">
            <span className={'w-full uppercase text-[var(--text-default-placeholder)] ' + BODY_6B}>
              {sec.label}
            </span>
            {/* `read-card-blue` — `px-16 py-12` with a 12 gap, so 116 for a
                four-line summary and 132 for a five-line one. */}
            <div
              className={
                'flex w-full flex-col items-start gap-[12px] rounded-[8px] ' +
                'bg-[var(--surface-primary-subtle)] px-[16px] py-[12px]'
              }
            >
              <Prose parts={sec.body} className={'w-full text-[var(--text-default-body)] ' + BODY_4B} />
              <div className="flex w-full items-center justify-between">
                <span className={'text-[var(--text-default-placeholder)] ' + BODY_6}>
                  {`Updated: ${sec.updated}`}
                </span>
                <span className={'text-[var(--text-default-caption)] ' + BODY_6}>{`From: ${sec.from}`}</span>
              </div>
            </div>
          </div>
        ))}
        <p className={'w-full p-[16px] text-[var(--text-default-placeholder)] ' + BODY_6}>
          {TRACK_RECORD.note}
        </p>
      </div>
    </aside>
  );
}
