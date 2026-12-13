import { Orbit } from '../../assets/spot-illustrations';
import {
  Avatar, BadgeText, EmptyState, ButtonText, ColumnChart, KarmaGlyph, MeterRow, MetricCard,
  Panel, Section, StatTile, Tag, TrendBadge,
  BODY_5A, BODY_6, TITLE_2, TITLE_5,
} from '../ds';
import { ENDORSEMENTS, KARMA_EVENTS, COMMUNITY_RANK, SYNTH_TILES } from './appDemo';

/**
 * HOME / INSIGHTS — `home / insights` 1001:4623.
 *
 * The one page in the app that is a dashboard. Four sections in a single
 * rounded card, separated by their own inset rules rather than by gaps, which
 * is why they are `Section`s and not four cards: the frame draws
 * `main-content` as ONE 424x1178 surface and divides it from the inside.
 *
 *     section-profile-overview     244   four metric cards, 2x2
 *     section-network-velocity     312   three stat tiles + an 8-week chart
 *     section-signal-strength      268   five meter rows
 *     section-endorsement-impact   354   three stat tiles + three people
 *                                 ----
 *                                 1178   ✓ 1001:4637
 *
 * THE SIX STAT-TILE TREND BADGES ARE ALL HIDDEN IN FIGMA. Every `trend` frame
 * inside a `tile-header` carries `hidden="true"` — "Top 20%", "+4", "+8" and
 * three more are drawn and switched off. They are not rendered here. The four
 * badges that ARE visible all live in `section-profile-overview`, on the metric
 * cards, which is a different component.
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

/** `chart-bars` 1004:4079. Heights are Figma's own pixels against a 72 ceiling,
 *  and the two lit columns are the two tallest. */
const WEEKS = [
  { label: 'W1', h: 24 },
  { label: 'W2', h: 40 },
  { label: 'W3', h: 32 },
  { label: 'W4', h: 56, lit: true },
  { label: 'W5', h: 48 },
  { label: 'W6', h: 64 },
  { label: 'W7', h: 56 },
  { label: 'W8', h: 72, lit: true },
];

/** `interests-list` 1004:4108. */
const SIGNALS = [
  { label: 'Systems Thinking', pct: 90 },
  { label: 'Design Ethics', pct: 78 },
  { label: 'Decision Science', pct: 67 },
  { label: 'Cities', pct: 50 },
  { label: 'Coffee', pct: 33 },
];

export function InsightsView({ empty = false, onAction }: {
  /** PRODUCTION's new user, before a first meeting. */
  empty?: boolean;
  /** SEE YOUR MATCHES. */
  onAction?: () => void;
}) {
  /* `Insights` in the copy spec, verbatim, with Orbit (#2): the numbers are
     not missing, they have not been produced yet. */
  if (empty) {
    return (
      <div className={'overflow-hidden ' + CARD}>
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
  return (
    <div className={'overflow-hidden ' + CARD} data-node="1001:4637">
      <Section title="Profile Overview" meta="Last 30 days">
        <div className="flex w-full flex-wrap content-start items-start gap-[12px]">
          <MetricCard label="Profile Views" value="2,847" trend={<TrendBadge delta="12.4%" />} />
          <MetricCard label="Post Views" value="18.3K" trend={<TrendBadge delta="8.1%" />} />
          <MetricCard label="Engagements" value="1,204" trend={<TrendBadge delta="3.2%" down />} />
          <MetricCard label="Net Reach" value="50.1K" trend={<TrendBadge delta="5%" />} />
        </div>
      </Section>

      <Section title="Network Velocity" meta="Past 8 weeks">
        <div className="flex w-full items-start gap-[12px]">
          <StatTile value="5" label="Weekly Meetings" />
          <StatTile value="73%" label="Invite Acceptance" />
          <StatTile value="42" label="Active Mutuals" />
        </div>
        <ColumnChart title="Meeting activity - past 8 weeks" bars={WEEKS} />
      </Section>

      <Section title="Signal Strength" note="Which shared tags have contributed to meetings.">
        <div className="flex w-full flex-col gap-[12px]">
          {SIGNALS.map((s) => (
            <MeterRow key={s.label} label={s.label} pct={s.pct} />
          ))}
        </div>
      </Section>

      <Section title="Endorsement Impact" action={<ButtonText>See all</ButtonText>} last>
        <div className="flex w-full items-start gap-[12px]">
          <StatTile value="12" label="Given" />
          <StatTile value="8" label="Received" />
          <StatTile value="34" label="Led to meetings" />
        </div>
        {/* `recent-endorsements` 1004:4160 — 64-tall rows, avatar 40 at x=14,
            the name column at x=62, and a `Badge Text` pinned right. Close to
            `FollowRow` and not the same: the badge is a SIBLING of the name
            column here, where `FollowRow` stacks it underneath and grows to 84. */}
        <div className="flex w-full flex-col">
          {ENDORSEMENTS.map((p) => (
            <div key={p.handle} className="flex w-full items-center gap-[8px] px-[14px] py-[12px]">
              <Avatar name={p.avatar} person={p.name} size="lg" />
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_5}>{p.name}</span>
                <span className={'truncate text-[var(--text-default-subtle)] ' + BODY_6}>{p.handle}</span>
              </span>
              <BadgeText>{p.note}</BadgeText>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

/**
 * `right-sidebar` 1001:4865 — karma ledger, community footprint, synthesizer.
 *
 * NO SEARCH BAR. Every other page in the app opens its right column with one;
 * this frame starts at y=0 with the karma card. Insights is the exception and
 * the `Aside` helper is not used here for exactly that reason.
 */
export function InsightsAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1001:4865">
      {/* `karma-ledger-card` 1004:4322. The header is `pt-20 pb-16 px-16`, not
          the `p-16` every other panel header uses, so `Panel` does not fit. */}
      <div className={'flex w-full flex-col overflow-hidden ' + CARD}>
        <div className="flex w-full items-center justify-between px-[16px] pb-[16px] pt-[20px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]">
          <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Karma Ledger</span>
          <span
            className={
              'flex shrink-0 items-start rounded-[240px] bg-[var(--surface-primary-subtle)] px-[12px] py-[4px] ' +
              'text-[var(--text-default-highlight-blue)] ' + TITLE_5
            }
          >
            156
            <KarmaGlyph />
          </span>
        </div>
        <div className="flex w-full flex-col pb-[8px]">
          {KARMA_EVENTS.map((e, i) => (
            <div
              key={e.what}
              className={
                'flex w-full items-center gap-[10px] px-[16px] py-[12px] ' +
                (i < KARMA_EVENTS.length - 1 ? 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]' : '')
              }
            >
              <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className="flex items-center gap-[6px]">
                  <span className={'text-[var(--text-success-deep)] ' + BODY_6.replace('font-light', 'font-normal')}>
                    +{e.karma} Karma
                  </span>
                  <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>· {e.when}</span>
                </span>
                <span className={'text-[var(--text-default-body)] ' + BODY_5A}>{e.what}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* `community-footprint-card` 1004:4393 — a standard panel header over
          48-tall rows: a 20x28 rank box, a name over a 4px activity bar, and a
          right-aligned count. */}
      <Panel title="Community Footprint" pad={4}>
        {COMMUNITY_RANK.map((c, i) => (
          <div key={c.name} className="flex w-full items-center px-[16px] py-[10px]">
            <span className={'w-[20px] shrink-0 text-center text-[var(--text-default-subtle)] ' + BODY_6}>{i + 1}</span>
            <span className="ml-[10px] flex min-w-0 flex-1 flex-col gap-[8px]">
              <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_5}>{c.name}</span>
              <span className="h-[4px] w-full overflow-hidden rounded-[100px] bg-[var(--surface-primary-subtle)]">
                <span
                  className="block h-full rounded-[100px] bg-[var(--surface-primary-default-focus)]"
                  style={{ width: `${c.share}%` }}
                />
              </span>
            </span>
            <span className={'ml-[10px] w-[56px] shrink-0 text-right text-[var(--text-default-subtle)] ' + BODY_5A}>
              {c.count}
            </span>
          </div>
        ))}
      </Panel>

      {/* `superconnector-card` 1004:4350. Figma names the four tile captions
          `stat-label-1`..`stat-label-4` and never fills them, so the labels
          below are written to match the numbers the frame does carry and the
          body copy above them. Flagged, not silently passed off as the file's. */}
      <div className={'flex w-full flex-col overflow-hidden ' + CARD}>
        <div className="flex flex-col gap-[12px] p-[16px]">
          <span className="flex items-center gap-[8px]">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Synthesizer</span>
            <Tag>Active</Tag>
          </span>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>
            Engine filtered 14 profiles this week based on your standards. 3 high-signal matches pending review.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-[12px] p-[16px] pt-0">
          {SYNTH_TILES.map((t) => (
            <StatTile key={t.label} value={t.value} label={t.label} />
          ))}
        </div>
      </div>
    </aside>
  );
}
