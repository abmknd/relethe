import { useState, type ReactNode } from 'react';
import {
  Avatar, Collapse, Icon, NavItem, Sidebar, toast,
  BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, BookOpen02Icon, BulbIcon, Cancel01Icon, FireIcon, PuzzleIcon,
  SynthesizerOutlinedIcon, Target02Icon, ZapIcon,
} from '../../assets/system-icons';
import {
  COHORT, SYNTHESIZER_TABS,
  type FlashIntro, type IntroPart, type LogTone, type SignalPart, type SynthesizerTab,
} from './synthesizerData';
import { GoalsAside, GoalsView } from './synthesizerGoals';
import { IceBreakersAside, IceBreakersView } from './synthesizerIceBreakers';
import { InterestsAside, InterestsView } from './synthesizerInterests';
import { SignalLogAside, SignalLogView } from './synthesizerSignalLog';
import { SubscriptionView } from './subscription';
import { SynthChat } from './synthChat';
import { intros, todaysLog } from './synthesizerStore';
import { PassDialog } from './PassDialog';
import { shouldAskToPass } from './passing';

/**
 * SYNTHESIZER — `synthesizer / synthesizer` 1361:28066, as the owner redrew it
 * (2026-12-21).
 *
 * THE NARROW GRID, like settings: the 1080 mainframe.
 *
 *     Sidebar        248   Type=synthesizer
 *     main           432   the chat with Synth, as tall as the window
 *                          (`synthChat.tsx`)
 *     right-sidebar  320   Flash Intros, Today's log, 16 apart
 *
 * The prompt bar that stood over Today's log is gone: its question is the
 * chat's QUESTIONNAIRE mode, and the log moved to the right column.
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
 * `flex-wrap gap-10 p-8` on a radius 8, in the stack's tone: the numbers of
 * the Goals sidebar's insight (owner, 2026-12-22; the frame's 4 ran the words
 * into the pills). The text runs and
 * the pills are SIBLINGS in a wrapping row rather than one paragraph with
 * inline spans, which is what lets a pill keep its box when the line breaks
 * around it.
 */
function SignalLine({ parts, tone }: { parts: SignalPart[]; tone: LogTone }) {
  return (
    <div
      className={
        'flex w-full flex-wrap items-center gap-[10px] overflow-hidden rounded-[8px] p-[8px] ' +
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

/** `log-stack` 1385:39937 — a tinted header over a `signal-list` of lines. The
 *  header opens and closes its list. */
function LogStackCard({
  label, tone, lines, last,
}: {
  label: string;
  tone: LogTone;
  lines: SignalPart[][];
  last: boolean;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className={'flex w-full flex-col ' + (last ? '' : RULE)} data-node="1385:39937">
      {/* `stack-header` — `px-16 py-12`, the tone's subtle fill, and a 4px
          Badge Icon dot ahead of the label. */}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={'flex w-full flex-col items-start px-[16px] py-[12px] text-left ' + TONE_BG[tone]}
      >
        <div className="flex w-full items-center gap-[6px]">
          <span className="flex min-w-0 flex-1 items-center gap-[4px]">
            <span aria-hidden className={'size-[4px] shrink-0 rounded-full ' + TONE_DOT[tone]} />
            <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + TITLE_5}>
              {label}
            </span>
          </span>
          <span className={'flex shrink-0 text-[var(--icons-neutral-default)] transition-transform duration-200 ' + (open ? '' : '-rotate-90')}>
            <Icon as={ArrowDown01SharpIcon} size={16} />
          </span>
        </div>
      </button>
      <Collapse open={open}>
        <div className="flex w-full flex-col items-start gap-[12px] p-[16px]" data-node="1385:39940">
          {lines.map((parts, i) => (
            <SignalLine key={i} parts={parts} tone={tone} />
          ))}
        </div>
      </Collapse>
    </div>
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
  if (tab === 'Goals') return <GoalsView empty={empty} />;
  // `synthesizer / subscription` 1545:51381 — 764 wide with no aside, which
  // `SynthesizerAside` already answers by returning null for this tab.
  if (tab === 'Subscription') return <SubscriptionView />;
  if (tab === 'Ice breakers') return <IceBreakersView empty={empty} />;
  if (tab === 'Interests') return <InterestsView />;
  if (tab === 'Signal log') {
    return <SignalLogView empty={empty} onAction={onTab && (() => onTab('Synthesizer'))} />;
  }
  return <SynthChat empty={empty} onTab={onTab} />;
}

/** `signal-logs` 1385:39928 — "Today's log", three stacks. In the right column
 *  since 2026-12-21, so a pill that does not fit beside its words takes the
 *  next line rather than being cut at the card's edge. */
function TodaysLogPanel() {
  const stacks = todaysLog.use();
  return (
    <div className={CARD} data-node="1385:39928">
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
        <LogStackCard key={s.label} label={s.label} tone={s.tone} lines={s.lines} last={i === stacks.length - 1} />
      ))}
    </div>
  );
}

// ------------------------------------------------------------ right column

/** The cohort delta: a tinted pill with the number in the tone's own ink
 *  (owner, 2026-12-21; it was a solid chip with a black number). */
const DELTA = {
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
  warning: 'bg-[var(--surface-warning-subtle)] text-[var(--text-warning-default-hover)]',
} as const;

/**
 * YOUR COHORT IS NOT PLACED (owner, 2026-12-22). Reading a cohort is the admin
 * side's work, so the panel waits here, exported, for the admin screens.
 */
export function CohortPanel() {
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
                  BODY_5A + ' ' +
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

/** `Chip` 863:4134 as a flash intro places it: radius 8 on
 *  `surface/primary/subtle` behind a 1px `border/primary/subtle-hover`. A
 *  person chip leads with their initials. */
function IntroChip({ children, lead }: { children: string; lead?: ReactNode }) {
  return (
    <span
      className={
        'mr-[4px] inline-flex items-center gap-[4px] rounded-[var(--border-radius-md)] align-middle ' +
        'border border-[var(--border-primary-subtle-hover)] bg-[var(--surface-primary-subtle)] ' +
        'px-[8px] py-[3px] ' + (lead ? '!mr-0' : '')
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
            {/* ONE SENTENCE with chips in it, on a 28 line, so the words run on
                past a chip instead of starting a line of their own. */}
            <p className={'w-full p-[12px] text-[var(--text-default-heading)] ' + BODY_4A + ' !leading-[28px]'}>
              {intro.body.map((part, i) => (
                <IntroPartView key={i} part={part} />
              ))}
            </p>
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
                    /* Grey 50, the same 20 (owner's screen, 2026-12-21). */
                    'grid shrink-0 place-items-center rounded-[var(--border-radius-round)] transition-colors ' +
                    'bg-[var(--surface-neutral-subtle)] p-[4px] text-[var(--icons-neutral-default)] ' +
                    'hover:bg-[var(--surface-neutral-subtle-hover)]'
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
  if (typeof part === 'string') return <>{part}</>;
  if ('chip' in part) return <IntroChip>{part.chip}</IntroChip>;
  return (
    <span className="inline-flex items-center gap-[8px] align-middle">
      {/* `avatar-trigger` 1398:41666 — a 20 avatar ringed in
          `border/primary/highlight`, outside the chip rather than in it. */}
      <span className="flex shrink-0 rounded-full border border-[var(--border-primary-highlight)]">
        <Avatar name={part.avatar} person={part.person} size="xs" />
      </span>
      <IntroChip
        lead={
          <span className={'flex items-center text-[var(--text-default-highlight-blue)] ' + BODY_6}>
            {part.initials}
          </span>
        }
      >
        {part.person}
      </IntroChip>
    </span>
  );
}

export function SynthesizerAside({ tab, empty = false }: { tab: SynthesizerTab; empty?: boolean }) {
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
      <FlashIntroPanel />
      {/* Nothing is logged before the first session. */}
      {!empty && <TodaysLogPanel />}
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
 *     Synthesizer   user-group           ->  synthesizer-outlined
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
const RAIL_ICON: Record<SynthesizerTab, typeof SynthesizerOutlinedIcon> = {
  Synthesizer: SynthesizerOutlinedIcon,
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
