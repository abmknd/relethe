import type { ReactNode } from 'react';
import { Panel } from './Panel';
import { useHoverTip } from './useHoverTip';
import { BODY_4A, BODY_5A } from './type';

/**
 * OVERVIEW: a right-column panel that counts things. A round count beside the
 * title, one tinted sentence, then a row per thing: a 6 dot, its name, and its
 * number in a tinted badge. The Synthesizer's cohort panel (1399:41914), and
 * the Rooms page's Overview (owner's reference, 2026-12-23).
 */
const DOT = {
  success: 'bg-[var(--icons-success-default-hover)]',
  secondary: 'bg-[var(--icons-secondary-default-hover)]',
  warning: 'bg-[var(--icons-warning-default)]',
  neutral: 'bg-[var(--icons-neutral-default)]',
} as const;
const COUNT = {
  success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success-deep)]',
  warning: 'bg-[var(--surface-warning-subtle)] text-[var(--text-warning-default-hover)]',
  neutral: 'bg-[var(--surface-neutral-subtle)] text-[var(--text-default-body)]',
} as const;
const LEAD = {
  primary: 'bg-[var(--surface-primary-subtle)]',
  success: 'bg-[var(--surface-success-subtle)]',
} as const;

export type OverviewRow = {
  label: string;
  dot: keyof typeof DOT;
  count: string;
  tone: keyof typeof COUNT;
  tip?: ReactNode;
  onOpen?: () => void;
};

/** The round count in a panel's header row: "28 rooms". */
export function PanelCount({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' }) {
  return (
    <span className={'shrink-0 rounded-[var(--border-radius-round)] px-[6px] py-[2px] ' + COUNT[tone] + ' ' + BODY_5A}>
      {children}
    </span>
  );
}

export function OverviewPanel({ title, count, lead, tone = 'primary', rows }: {
  title: string;
  count: string;
  /** Plain words are subtle; a `{ strong }` part is heading ink. */
  lead: (string | { strong: string })[];
  tone?: keyof typeof LEAD;
  rows: OverviewRow[];
}) {
  const { bind, tip } = useHoverTip();
  return (
    <Panel title={title} pad={0} action={<PanelCount tone={tone === 'success' ? 'success' : 'neutral'}>{count}</PanelCount>}>
      <p className={'mx-[16px] mt-[12px] rounded-[8px] p-[8px] text-[var(--text-default-subtle)] ' + LEAD[tone] + ' ' + BODY_4A}>
        {lead.map((part, i) =>
          typeof part === 'string' ? part : <span key={i} className="text-[var(--text-default-heading)]">{part.strong}</span>,
        )}
      </p>
      <div className="flex w-full flex-col px-[8px] pb-[8px] pt-[12px]">
        {rows.map((r) => {
          const inside = (
            <>
              <span aria-hidden className={'size-[6px] shrink-0 rounded-full ' + DOT[r.dot]} />
              <span className={'min-w-0 flex-1 truncate text-left text-[var(--text-default-body)] ' + BODY_5A}>{r.label}</span>
              <span className={'shrink-0 rounded-[var(--border-radius-md)] px-[8px] py-[4px] tabular-nums ' + BODY_5A + ' ' + COUNT[r.tone]}>
                {r.count}
              </span>
            </>
          );
          const box = 'flex w-full items-center gap-[8px] rounded-[8px] p-[8px]';
          const hover = r.tip ? bind(r.tip) : {};
          return r.onOpen ? (
            <button key={r.label} type="button" onClick={r.onOpen} className={'row-glare ' + box} {...hover}>{inside}</button>
          ) : (
            <div key={r.label} className={box} {...hover}>{inside}</div>
          );
        })}
      </div>
      {tip}
    </Panel>
  );
}
