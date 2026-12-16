import { useState } from 'react';
import { Orbit } from '../../assets/spot-illustrations';
import { ArrowDown01SharpIcon, ArrowRight01SharpIcon, KarmaFilledIcon } from '../../assets/system_icons';
import {
  ButtonText, ChartHead, ChartKey, Collapse, DayGrid, DisclosureRow, EmptyState, Gauge, Icon, InsightCard, InsightPanel,
  KarmaRow, KpiRow, MeterRow, MetricRow, PillBar, Podium, RangeRows, RankRows, ReadBack, Rhythm,
  Section, Sieve, StatTile, StatTiles, Stream, TabBar, Tag, TipLines, ToggleButton, TraitGrid, TraitTile, TrendBadge,
  BODY_5L, BODY_6B, DATA_1, TITLE_4B,
  type DayCell,
} from '../ds';
import {
  BOOKED, CONVERSATIONS, CONVERSATIONS_KEY, DAY_NAMES, DAYPICK, DAYS_CLOSED, ENDORSE, FIRST_MOVE, GROUPS,
  INITIATIVE, KARMA_OF, KARMA_SOURCES, KPI, MORE, ORBIT, ORBIT_SCOPES, OUTCOMES, PARTS, PATTERNS_KEY, PERIODS,
  RHYTHM, RHYTHM_KEY, SESSIONS, SIEVE_KEY, SIGNAL_STREAM, SIGNALS, STAGES, WHEN_CELLS, WK12, endorseLine,
  type InsightsLink, type OrbitScope, type Period,
} from './insightsData';

/**
 * HOME / INSIGHTS — rebuilt 2026-12-16 to the owner's Insights redesign
 * (`Relethe Insights redesign.html`), which replaces `home / insights`
 * 1001:4623.
 *
 * Five cards in the middle column, each one question:
 *
 *     1 Patterns        who you ask for against who you meet, and four traits
 *     2 At a glance     three KPIs by period, and every other number on demand
 *     3 Meeting rhythm  twelve weeks of days, with the sessions that moved them
 *     4 Signals         which shared tags pulled people into meetings
 *     5 Endorsements    what you give against what comes back
 *
 * and three panels in the right column: Primary orbit (a podium), the
 * Synthesizer (what the engine did with your cohort) and Karma (where it came
 * from). Every piece is a library component (`ds/Stat.tsx`, `ds/Charts.tsx`);
 * this file only arranges them and hands them the data in `insightsData.ts`.
 */

const go = (onGo: ((to: InsightsLink) => void) | undefined, to: InsightsLink) => () => onGo?.(to);

/** A read-back or panel link: our Button Text with the trailing chevron. */
function Link({ children, onClick }: { children: string; onClick?: () => void }) {
  return (
    <ButtonText trail={ArrowRight01SharpIcon} onClick={onClick}>
      {children}
    </ButtonText>
  );
}

/** A segmented choice on our Tab Bar track: Week / Month / Quarter, or
 *  Month / All time. */
function Segmented<K extends string>({ items, value, onPick, label }: {
  items: { key: K; label: string }[];
  value: K;
  onPick: (k: K) => void;
  label: string;
}) {
  return (
    <TabBar track label={label}>
      {items.map((i) => (
        <ToggleButton key={i.key} fill pad={6} active={value === i.key} onClick={() => onPick(i.key)}>
          {i.label}
        </ToggleButton>
      ))}
    </TabBar>
  );
}

/** A: each meeting day coloured by when it happened. */
const WHEN_GRID: DayCell[] = WHEN_CELLS.flatMap((week, w) =>
  Array.from({ length: 6 }, (_, d) => {
    const c = week.find((x) => x.d === d);
    return c
      ? { color: PARTS[c.part].color, tip: <TipLines title={`${DAY_NAMES[d]}, week of ${WK12[w]}`} lines={[PARTS[c.part].label]} /> }
      : null;
  }),
);

/** B: each meeting day coloured by who made the first move. */
const MOVE_GRID: DayCell[] = (() => {
  let q = 0;
  return DAYPICK.flatMap((days, w) =>
    Array.from({ length: 6 }, (_, d) => {
      if (!days.includes(d)) return null;
      const t = Number(FIRST_MOVE[q++]);
      return { color: INITIATIVE[t].color, tip: <TipLines title={`${DAY_NAMES[d]}, week of ${WK12[w]}`} lines={[INITIATIVE[t].label]} /> };
    }),
  );
})();

export function InsightsView({ empty = false, onAction, onGo }: {
  /** PRODUCTION's new user, before a first meeting. */
  empty?: boolean;
  /** SEE YOUR MATCHES. */
  onAction?: () => void;
  /** A read-back or panel link was followed. */
  onGo?: (to: InsightsLink) => void;
}) {
  const [period, setPeriod] = useState<Period>('week');
  const [allNumbers, setAllNumbers] = useState(false);
  const [allSignals, setAllSignals] = useState(false);

  /* `Insights` in the copy spec, verbatim, with Orbit (#2): the numbers are
     not missing, they have not been produced yet. */
  if (empty) {
    return (
      <div className="overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
        <EmptyState
          kind="empty"
          art={Orbit}
          title="Nothing to measure yet"
          body="Your numbers appear after your first meeting."
          action="See your matches"
          onAction={onAction}
        />
      </div>
    );
  }

  const e = endorseLine(ENDORSE);
  const eTotal = ENDORSE.given + ENDORSE.received;
  const share = (n: number) => `${n} of ${eTotal}, ${Math.round((n / eTotal) * 100)}%`;

  return (
    <div className="flex min-w-0 flex-col gap-[20px]">
      {/* 1 · YOUR PATTERNS. Declared against behavioural: the two signal
          layers the engine reads, side by side. The gap is the insight. */}
      <InsightCard>
        <Section heading="h1" lead title="What your patterns and preferences say about you" meta="38 meetings since you joined">
          <ChartKey items={PATTERNS_KEY} className="mt-[20px] gap-x-[20px]!" />
          <RangeRows rows={GROUPS} max={60} ticks={[0, 20, 40, 60]} />

          <TraitGrid>
            <TraitTile
              label="When you connect best"
              period="Past 12 weeks"
              value="Tuesday"
              unit="afternoons"
              sub={{ lead: '6', tone: 'primary', rest: 'of your 38 meetings, more than any other slot' }}
            >
              <DayGrid cells={WHEN_GRID} label="Twelve weeks, Monday to Saturday, coloured by time of day" />
              <div className="mt-[16px] flex h-[40px] flex-col justify-between">
                <ChartKey items={PARTS} className="gap-x-[20px]!" />
                <p className={'flex items-center justify-between gap-[12px] text-[var(--text-default-subtle)] ' + BODY_6B}>
                  <span>You can adjust your meeting times</span>
                  <Link onClick={go(onGo, 'availability')}>Calendar</Link>
                </p>
              </div>
            </TraitTile>
            <TraitTile
              label="Who took initiative"
              period="Past 12 weeks"
              value="24"
              unit="meetings you set in motion"
              sub={{ lead: '64%', tone: 'positive', rest: 'started with a move of yours' }}
            >
              <DayGrid cells={MOVE_GRID} label="Twelve weeks, Monday to Saturday, one square per day" />
              <ChartKey items={INITIATIVE} columns className="mt-[16px]" />
            </TraitTile>
            <TraitTile
              label="Second conversations"
              period="Past 12 weeks"
              value="42%"
              unit="kept talking after"
              sub={{ lead: '+9 pts', tone: 'positive', rest: 'on the 12 weeks before' }}
            >
              <Gauge runs={CONVERSATIONS} value="16" caption="of 38 meetings" />
              <ChartKey items={CONVERSATIONS_KEY} ruled className="mt-[16px]" />
            </TraitTile>
            <TraitTile
              label="Top signals"
              period="Past 12 weeks"
              value="47%"
              unit="of meetings ran on Systems"
              sub={{ lead: '+7', tone: 'positive', rest: 'for Strategy since October' }}
            >
              <Stream series={SIGNAL_STREAM} weeks={WK12} />
              <ChartKey items={SIGNAL_STREAM.map((s) => ({ label: s.label, color: s.color }))} ruled className="mt-[16px]" />
            </TraitTile>
          </TraitGrid>
          <ReadBack flush action={<Link onClick={go(onGo, 'goals')}>Goals</Link>}>
            Investors are <b>30%</b> of what you asked for and <b>8%</b> of who you met. Either the ask is out of date
            or your standards rule them out.
          </ReadBack>
        </Section>
      </InsightCard>

      {/* 2 · AT A GLANCE */}
      <InsightCard>
        <Section
          title="At a glance"
          action={<Segmented label="Period" items={PERIODS} value={period} onPick={setPeriod} />}
        >
          <KpiRow items={KPI[period]} />
          <DisclosureRow
            label="All numbers"
            count={`${MORE[period].length} more`}
            open={allNumbers}
            onToggle={() => setAllNumbers((o) => !o)}
          />
          <Collapse open={allNumbers}>
            <div className="pt-[8px]">
              {MORE[period].map((m) => (
                <MetricRow key={m.label} m={m} />
              ))}
            </div>
          </Collapse>
        </Section>
      </InsightCard>

      {/* 3 · MEETING RHYTHM. Each week is your days; what fills them is the
          engine's work, whether they were open at all is yours. */}
      <InsightCard>
        <Section title="Meeting rhythm" meta="Past 12 weeks">
          <StatTiles>
            <StatTile value="38" label="Meetings" />
            <StatTile value="2" label="Full weeks" />
            <StatTile value={DAYS_CLOSED} label="Days left closed" />
          </StatTiles>
          <Rhythm
            flags={SESSIONS}
            flagLabel="Deep session"
            weeks={RHYTHM.map((w) => ({
              label: w.label,
              days: w.days,
              tip: <TipLines title={`Week of ${w.label}`} lines={[w.summary]} />,
            }))}
          />
          <ChartKey items={RHYTHM_KEY} className="mt-[16px] gap-x-[20px]!" />
          <ReadBack action={<Link onClick={go(onGo, 'availability')}>Availability</Link>}>
            Both full weeks came the week after a <b>deep session</b>. Days you leave closed are taken out before
            matching starts.
          </ReadBack>
        </Section>
      </InsightCard>

      {/* 4 · SIGNALS THAT LAND */}
      <InsightCard>
        <Section
          title="Signals that land"
          meta="Pull on your meetings"
          note="How much each tag you share with someone moved them into a meeting."
        >
          <div className="mt-[20px]">
            {SIGNALS.slice(0, 4).map((s) => (
              <MeterRow key={s.label} label={s.label} pct={s.pct} meetings={s.meetings} broad={s.broad} />
            ))}
            <Collapse open={allSignals}>
              {SIGNALS.slice(4).map((s) => (
                <MeterRow key={s.label} label={s.label} pct={s.pct} meetings={s.meetings} broad={s.broad} />
              ))}
            </Collapse>
            <span className="mt-[8px] flex">
              <ButtonText
                trail={ArrowDown01SharpIcon}
                turned={allSignals}
                expanded={allSignals}
                onClick={() => setAllSignals((o) => !o)}
              >
                {allSignals ? 'Show fewer' : `Show ${SIGNALS.length - 4} more`}
              </ButtonText>
            </span>
          </div>
          <ReadBack action={<Link onClick={go(onGo, 'interests')}>Interests</Link>}>
            Your broadest tags, <b>Cities</b> and <b>Coffee</b>, sit on most profiles in your cohort and almost never
            decide a meeting.
          </ReadBack>
        </Section>
      </InsightCard>

      {/* 5 · ENDORSEMENTS */}
      <InsightCard>
        <Section title="Endorsements" action={<Link onClick={go(onGo, 'endorsed')}>See all</Link>}>
          <p className={'mt-[8px] text-[var(--text-default-subtle)] ' + BODY_6B}>
            {e.lead && (
              <b
                className={
                  'font-medium ' + (e.nudge ? 'text-[var(--text-default-heading)]' : 'text-[var(--data-positive)]')
                }
              >
                {e.lead}
              </b>
            )}{' '}
            {e.rest}
          </p>
          <StatTiles>
            <StatTile value={ENDORSE.given} label="Given" />
            <StatTile value={ENDORSE.received} label="Received" />
            <StatTile value={ENDORSE.led} label="Led to meetings" />
          </StatTiles>
          {eTotal ? (
            <>
              <PillBar
                className="mt-[20px]"
                parts={[
                  { value: ENDORSE.given, color: 'var(--data-primary)', tip: <TipLines title="Given" lines={[share(ENDORSE.given)]} /> },
                  { value: ENDORSE.received, color: 'var(--data-soft)', tip: <TipLines title="Received" lines={[share(ENDORSE.received)]} /> },
                ]}
              />
              <ChartKey
                className="mt-[12px]"
                items={[
                  { label: 'Given', color: 'var(--data-primary)' },
                  { label: 'Received', color: 'var(--data-soft)' },
                ]}
              />
            </>
          ) : (
            <>
              <PillBar className="mt-[20px]" parts={[{ value: 1, color: 'var(--surface-primary-subtle)' }]} />
              <p className={'mt-[12px] text-[var(--text-default-body)] ' + BODY_6B}>Nothing either way yet</p>
            </>
          )}
        </Section>
      </InsightCard>
    </div>
  );
}

/**
 * The right column: Primary orbit, Synthesizer, Karma. NO SEARCH BAR, as
 * before: Insights is the page whose column opens straight on its panels.
 */
export function InsightsAside({ onGo }: { onGo?: (to: InsightsLink) => void }) {
  const [scope, setScope] = useState<OrbitScope>('month');
  const people = ORBIT[scope];
  const outTotal = OUTCOMES.reduce((t, o) => t + o.value, 0);
  const net = KARMA_SOURCES.reduce((t, k) => t + k.points, 0);

  return (
    <aside className="flex w-full min-w-0 flex-col gap-[20px]">
      {/* PRIMARY ORBIT. A ranking, so a podium: the top three stand, the rest
          line up beneath them. */}
      <InsightPanel
        title="Primary orbit"
        flush
        trailing={<Segmented label="Window" items={ORBIT_SCOPES} value={scope} onPick={setScope} />}
      >
        <p className={'mt-[4px] text-[var(--text-default-subtle)] ' + BODY_6B}>Who you meet, reply to and endorse most.</p>
        <Podium people={people} unit="touchpoints" />
        <RankRows people={people.slice(3)} />
      </InsightPanel>

      {/* SYNTHESIZER. What the engine did with your cohort: this week as one
          bar, then four weeks as a sieve. */}
      <InsightPanel
        title="Synthesizer"
        trailing={<Tag tone="success" size="sm" live>Active</Tag>}
        foot={{
          text: '2 deep sessions, 8 preferences logged',
          action: <Link onClick={go(onGo, 'synthesizer')}>Open</Link>,
        }}
      >
        <div className="flex items-baseline gap-[8px]">
          <span className={'text-[var(--text-default-heading)] ' + DATA_1}>14</span>
          <span className={'text-[var(--text-default-subtle)] ' + BODY_5L}>profiles read this week</span>
        </div>
        <p className={'mt-[8px] text-[var(--text-default-subtle)] ' + BODY_6B}>
          <b className="font-medium text-[var(--data-positive)]">8 met your standards.</b> 2 are booked.
        </p>
        <PillBar
          className="mt-[16px]"
          parts={OUTCOMES.map((o) => ({
            value: o.value,
            color: o.color,
            tip: <TipLines title={o.label} lines={[`${o.value} of ${outTotal} this week`]} />,
          }))}
        />
        <ChartKey items={OUTCOMES} columns className="mt-[16px] gap-y-[12px]!" />
        <ChartHead left="Last 4 weeks" right="53 profiles read" />
        <div className="mt-[16px] flex items-center gap-[24px]">
          <Sieve stages={STAGES} core={BOOKED} of={53} />
          <ChartKey items={SIEVE_KEY} stack />
        </div>
      </InsightPanel>

      {/* KARMA. Where it came from: each source as a bar against the largest,
          lost points in warning orange, and the net at the foot. */}
      <InsightPanel
        title="Karma"
        trailing={<span className={'whitespace-nowrap text-[var(--text-default-subtle)] ' + BODY_6B}>Last 30 days</span>}
      >
        <div className="flex items-baseline gap-[8px]">
          <span className={'inline-flex items-center gap-[8px] text-[var(--text-default-heading)] ' + DATA_1}>
            156
            <span className="flex text-[var(--icons-primary-default)]">
              <Icon as={KarmaFilledIcon} size={20} />
            </span>
          </span>
          <span className="ml-auto flex">
            <TrendBadge delta={String(net)} />
          </span>
          <span className={'whitespace-nowrap text-[var(--text-default-subtle)] ' + BODY_6B}>in 30 days</span>
        </div>
        <div className="mt-[20px] flex flex-col gap-[16px]">
          {KARMA_SOURCES.map((k) => (
            <KarmaRow key={k.label} label={k.label} points={k.points} of={KARMA_OF} />
          ))}
        </div>
        <div
          className={
            'mt-[20px] flex items-baseline border-t border-[var(--border-neutral-subtle)] pt-[16px] ' +
            'text-[var(--text-default-heading)] ' + TITLE_4B
          }
        >
          <span>Net, last 30 days</span>
          <b className="ml-auto tabular-nums text-[var(--data-positive)]">+{net}</b>
        </div>
      </InsightPanel>
    </aside>
  );
}
