import type { AvatarName } from '../../assets/avatars';
import { sumOf, type KarmaLine } from './karmaData';
import { categoryOf, PROTOCOLS } from './karmaProtocols';
import type {
  DayState, GaugeRun, KeyItem, KpiSpec, MetricSpec, RangeRow, RankedPerson, SieveStage, StreamSeries,
} from '../ds';

/**
 * INSIGHTS — the demo data, ported verbatim from the owner's Insights
 * redesign (2026-12-16). Numbers, labels and copy are the file's; only the
 * colours are renamed onto our `--data-*` tokens and the people onto our
 * avatar set (all ten are members of it).
 */

const who = (...names: AvatarName[]) =>
  names.map((n) => ({ name: n, person: n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') }));

// ---------------------------------------------------------------- 1 · patterns

export const PATTERNS_KEY: KeyItem[] = [
  { label: 'What you asked for in your goals', color: 'var(--data-highlight)' },
  { label: 'Who you actually met', color: 'var(--data-primary)' },
];

export const GROUPS: RangeRow[] = [
  { group: 'Technical founders', sub: 'Building, ML and infra', ask: 35, met: 58, total: 22, people: who('kai-shore', 'daniel-hartmann', 'marcus-webb') },
  { group: 'Designers', sub: 'Product and brand', ask: 10, met: 16, total: 6, people: who('sofia-mendes', 'elena-voss') },
  { group: 'Operators', sub: 'Ops, growth, GTM', ask: 15, met: 13, total: 5, people: who('anya-kurosawa', 'priya-nair') },
  { group: 'Researchers', sub: 'Academic and applied', ask: 10, met: 5, total: 2, people: who('theo-lark') },
  { group: 'Investors', sub: 'Angels and funds', ask: 30, met: 8, total: 3, people: who('river-castellano') },
];

export const WK12 = ['Sep 28', 'Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23', 'Nov 30', 'Dec 7', 'Dec 14'];
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Which weekdays (0 = Monday) had a meeting, week by week. Every chart on the
 *  page that shows days reads from this, so they agree. */
export const DAYPICK = [[1, 3], [0, 3], [1, 2, 5], [1, 3], [0, 1, 3, 4], [1, 2, 3], [0, 1, 2, 3, 5], [1, 3, 4], [1, 3], [0, 1, 3, 4], [0, 1, 3, 4, 5], [0, 1, 3]];

/** A · when you connect best: each meeting day coloured by its time of day. */
export const PARTS: KeyItem[] = [
  { label: 'Morning', color: 'var(--data-faint)' },
  { label: 'Afternoon', color: 'var(--data-primary)' },
  { label: 'Evening', color: 'var(--data-mid)' },
];
const WHEN: Record<number, string> = { 0: 'AMAEMA', 1: 'AMAAEAMAAEM', 2: 'MAE', 3: 'EAMEAMAEEAM', 4: 'MAME', 5: 'AEA' };
export const WHEN_CELLS: { part: number; w: number; d: number }[][] = (() => {
  const seen = [0, 0, 0, 0, 0, 0];
  return Array.from({ length: 12 }, (_, w) =>
    Array.from({ length: 6 }, (_, d) =>
      DAYPICK[w].includes(d) ? { part: 'MAE'.indexOf(WHEN[d][seen[d]++]), w, d } : null,
    ).filter(Boolean) as { part: number; w: number; d: number }[],
  );
})();

/** B · who took initiative: each meeting day coloured by who moved first. */
export const INITIATIVE: KeyItem[] = [
  { label: 'You messaged', color: 'var(--data-primary)' },
  { label: 'You endorsed', color: 'var(--data-mid)' },
  { label: 'They reached out', color: 'var(--data-faint)' },
  { label: 'No first move', color: 'var(--data-quiet)' },
];
export const FIRST_MOVE = '02103220123212200200011020100231200011';

/** C · second conversations. */
export const CONVERSATIONS: GaugeRun[] = [
  { label: 'Kept going', value: 16, color: 'var(--data-primary)' },
  { label: 'Too soon to tell', value: 5, color: 'var(--data-faint)' },
  { label: 'One and done', value: 17, color: 'var(--data-quiet)' },
];
/** The gauge's key names the middle run shorter than its tooltip does. */
export const CONVERSATIONS_KEY: KeyItem[] = [
  { label: 'Kept going', color: 'var(--data-primary)' },
  { label: 'Too soon', color: 'var(--data-faint)' },
  { label: 'One and done', color: 'var(--data-quiet)' },
];

/** D · top signals, stacked across the same twelve weeks. */
export const SIGNAL_STREAM: StreamSeries[] = [
  { label: 'Systems', color: 'var(--data-faint)', values: [1, 1, 2, 1, 2, 2, 3, 1, 1, 1, 2, 1] },
  { label: 'Design', color: 'var(--data-mid)', values: [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1] },
  { label: 'Strategy', color: 'var(--data-primary)', values: [0, 0, 0, 0, 1, 0, 1, 1, 1, 2, 2, 1] },
];

// ---------------------------------------------------------------- 2 · at a glance

export type Period = 'week' | 'month' | 'quarter' | 'year';
export const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'year', label: 'Year' },
];

export const KPI: Record<Period, KpiSpec[]> = {
  week: [
    { label: 'Meetings', value: '3', unit: 'of 5', delta: '+1', vs: 'vs. last week', pct: 60 },
    { label: 'Mutual accept', value: '73%', delta: '+6 pts', vs: 'vs. last week', pct: 73 },
    { label: 'Cohort', value: '28', unit: 'people', delta: '+6', vs: 'this week', pct: 56 },
  ],
  month: [
    { label: 'Meetings', value: '14', unit: 'of 20', delta: '+3', vs: 'vs. November', pct: 70 },
    { label: 'Mutual accept', value: '71%', delta: '+4 pts', vs: 'vs. November', pct: 71 },
    { label: 'Cohort', value: '28', unit: 'people', delta: '+11', vs: 'this month', pct: 56 },
  ],
  quarter: [
    { label: 'Meetings', value: '38', unit: 'of 60', delta: '+9', vs: 'vs. last quarter', pct: 63 },
    { label: 'Mutual accept', value: '68%', delta: '2 pts', down: true, vs: 'vs. last quarter', pct: 68 },
    { label: 'Cohort', value: '28', unit: 'people', delta: '+19', vs: 'this quarter', pct: 56 },
  ],
  // The persona joined in September, so the year is everything since.
  year: [
    { label: 'Meetings', value: '41', unit: 'of 70', delta: '+41', vs: 'since you joined', pct: 59 },
    { label: 'Mutual accept', value: '69%', delta: '+5 pts', vs: 'vs. first month', pct: 69 },
    { label: 'Cohort', value: '28', unit: 'people', delta: '+28', vs: 'since you joined', pct: 56 },
  ],
};

const m = (label: string, detail: string, value: string, delta: string, trend: number[], dir: 'up' | 'down' | 'flat' = 'up'): MetricSpec =>
  ({ label, detail, value, delta, trend, down: dir === 'down', flat: dir === 'flat' });

export const MORE: Record<Period, MetricSpec[]> = {
  week: [
    m('Profile views', 'People who opened your profile', '712', '9.1%', [4, 5, 4, 6, 5, 6, 6, 7]),
    m('Post views', 'Across 3 posts', '4.6K', '2.4%', [5, 6, 5, 6, 6, 7, 6, 7]),
    m('Engagements', 'Replies, echoes and saves', '288', '3.2%', [7, 7, 6, 7, 6, 6, 6, 5], 'down'),
    m('Net reach', 'Unique accounts reached', '12.4K', '5%', [5, 6, 5, 6, 6, 7, 7, 8]),
    m('Active mutuals', 'Followed both ways, active', '42', '0', [6, 6, 6, 6, 6, 6, 6, 6], 'flat'),
  ],
  month: [
    m('Profile views', 'People who opened your profile', '2,847', '12.4%', [4, 5, 4, 6, 5, 7, 6, 6, 8, 7, 9]),
    m('Post views', 'Across 11 posts', '18.3K', '8.1%', [6, 5, 7, 6, 6, 7, 8, 7, 7, 8, 8]),
    m('Engagements', 'Replies, echoes and saves', '1,204', '3.2%', [7, 8, 6, 7, 8, 7, 6, 6, 7, 6, 5], 'down'),
    m('Net reach', 'Unique accounts reached', '50.1K', '5%', [5, 5, 6, 5, 6, 7, 6, 7, 7, 8, 9]),
    m('Active mutuals', 'Followed both ways, active', '42', '+4', [5, 5, 5, 6, 5, 6, 6, 6, 7, 7, 7]),
  ],
  quarter: [
    m('Profile views', 'People who opened your profile', '7,930', '21%', [3, 4, 4, 5, 5, 6, 6, 7, 8, 8, 9]),
    m('Post views', 'Across 29 posts', '49.2K', '14%', [4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9]),
    m('Engagements', 'Replies, echoes and saves', '3,511', '1.1%', [6, 6, 5, 6, 6, 7, 6, 7, 6, 7, 7]),
    m('Net reach', 'Unique accounts reached', '131K', '9%', [4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9]),
    m('Active mutuals', 'Followed both ways, active', '42', '+12', [3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8]),
  ],
  year: [
    m('Profile views', 'People who opened your profile', '8,604', '24%', [2, 3, 4, 4, 5, 6, 6, 7, 8, 8, 9]),
    m('Post views', 'Across 32 posts', '53.8K', '17%', [3, 4, 4, 5, 6, 6, 7, 7, 8, 9, 9]),
    m('Engagements', 'Replies, echoes and saves', '3,902', '2.4%', [5, 6, 5, 6, 6, 7, 6, 7, 7, 7, 8]),
    m('Net reach', 'Unique accounts reached', '142K', '11%', [3, 4, 5, 5, 6, 7, 7, 8, 8, 9, 9]),
    m('Active mutuals', 'Followed both ways, active', '42', '+42', [1, 2, 3, 4, 5, 5, 6, 6, 7, 7, 8]),
  ],
};

// ---------------------------------------------------------------- 3 · rhythm

/** [week, met, booked, open-not-filled]; the rest of the six were closed. */
const WEEKS: [string, number, number, number][] = [
  ['Sep 28', 2, 0, 2], ['Oct 5', 2, 0, 1], ['Oct 12', 3, 0, 1], ['Oct 19', 2, 0, 0], ['Oct 26', 4, 0, 1], ['Nov 2', 3, 0, 0],
  ['Nov 9', 5, 0, 0], ['Nov 16', 3, 0, 2], ['Nov 23', 2, 0, 1], ['Nov 30', 4, 0, 0], ['Dec 7', 5, 0, 0], ['Dec 14', 3, 1, 1],
];
/** The weeks a deep session landed in. */
export const SESSIONS = [5, 9];
/** The order spare days are handed to booked and open slots. */
const ORDER = [4, 2, 0, 5, 1, 3];

export const RHYTHM = WEEKS.map(([label, met, booked, open], i) => {
  const days: DayState[] = Array(6).fill('');
  DAYPICK[i].forEach((d) => (days[d] = 'met'));
  let b = booked;
  let o = open;
  ORDER.forEach((d) => {
    if (days[d]) return;
    if (b) {
      days[d] = 'booked';
      b--;
    } else if (o) {
      days[d] = 'open';
      o--;
    }
  });
  const closed = 6 - met - booked - open;
  const parts = [`${met} met`, booked && `${booked} booked`, open && `${open} open`, closed && `${closed} closed`].filter(Boolean);
  return { label, days, summary: parts.join(', ') };
});
export const DAYS_CLOSED = RHYTHM.reduce((t, w) => t + w.days.filter((d) => !d).length, 0);

export const RHYTHM_KEY: KeyItem[] = [
  { label: 'Met', color: 'var(--data-primary)' },
  { label: 'Booked', color: 'var(--data-soft)' },
  { label: 'Open, not filled', color: 'var(--data-wash)' },
  { label: 'Closed', color: 'var(--data-empty)' },
];

// ---------------------------------------------------------------- 4 · signals

/** [tag, pull %, meetings, broad]. Broad tags sit on most profiles. */
export const SIGNALS: { label: string; pct: number; meetings: number; broad?: boolean }[] = [
  { label: 'Systems Thinking', pct: 90, meetings: 18 },
  { label: 'Design Ethics', pct: 78, meetings: 15 },
  { label: 'Mechanism Design', pct: 67, meetings: 13 },
  { label: 'Matching Markets', pct: 58, meetings: 11 },
  { label: 'Decision Science', pct: 44, meetings: 9 },
  { label: 'Climate Action', pct: 27, meetings: 5 },
  { label: 'Poetry', pct: 21, meetings: 3 },
  { label: 'Cities', pct: 12, meetings: 2, broad: true },
  { label: 'Coffee', pct: 6, meetings: 1, broad: true },
];

// ---------------------------------------------------------------- 5 · endorsements

export type Endorsements = { given: number; received: number; led: number; rank: number | null };
export const ENDORSE: Endorsements = { given: 12, received: 8, led: 6, rank: 1 };
/** A first-day member, for the empty reading. */
export const ENDORSE_NEW: Endorsements = { given: 0, received: 0, led: 0, rank: null };

/**
 * The line under the title reads the three numbers back, and says something
 * different for every combination a member can be in. `lead` is set Medium:
 * in success ink when it is good news, in heading ink when it is a nudge.
 */
export function endorseLine(e: Endorsements): { lead: string; rest: string; nudge: boolean } {
  const pl = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  if (!e.given && !e.received)
    return { nudge: true, lead: "You haven't given or received an endorsement yet.", rest: 'Endorse someone after a meeting that went well.' };
  if (!e.given)
    return { nudge: true, lead: `You've received ${pl(e.received, 'endorsement')} and given none.`, rest: 'Endorsing back is how people find you again.' };
  if (!e.received)
    return { nudge: false, lead: `You've given ${e.given}.`, rest: 'None received yet; they usually follow your first few meetings.' };
  return {
    nudge: false,
    lead: e.rank ? `Top ${e.rank}% for giving endorsements.` : '',
    rest: `${pl(e.led, 'endorsement')} on either side led to a meeting.`,
  };
}

// ---------------------------------------------------------------- orbit

export type OrbitScope = 'month' | 'all';
export const ORBIT_SCOPES: { key: OrbitScope; label: string }[] = [
  { key: 'month', label: 'Month' },
  { key: 'all', label: 'All time' },
];
const p = (name: string, avatar: AvatarName, count: number, detail: string): RankedPerson => ({ name, avatar, count, detail });
export const ORBIT: Record<OrbitScope, RankedPerson[]> = {
  month: [
    p('Kai Shore', 'kai-shore', 17, '3 meetings, 14 replies'),
    p('River Castellano', 'river-castellano', 13, '2 meetings, endorsed you'),
    p('Anya Kurosawa', 'anya-kurosawa', 9, '2 meetings, 7 replies'),
    p('Daniel Hartmann', 'daniel-hartmann', 8, '1 meeting, 7 replies'),
    p('Priya Nair', 'priya-nair', 5, '1 meeting, 4 replies'),
    p('Sofia Mendes', 'sofia-mendes', 4, '1 meeting, 3 replies'),
  ],
  all: [
    p('Kai Shore', 'kai-shore', 41, '7 meetings since August'),
    p('Daniel Hartmann', 'daniel-hartmann', 30, '5 meetings, 2 endorsements'),
    p('Sofia Mendes', 'sofia-mendes', 27, '4 meetings, 21 replies'),
    p('River Castellano', 'river-castellano', 22, '3 meetings, endorsed you'),
    p('Marcus Webb', 'marcus-webb', 15, '3 meetings, 9 replies'),
    p('Anya Kurosawa', 'anya-kurosawa', 12, '2 meetings, 7 replies'),
  ],
};

// ---------------------------------------------------------------- synth

export const OUTCOMES: (KeyItem & { value: number })[] = [
  { label: 'Booked', value: 2, color: 'var(--data-primary)' },
  { label: 'Surfaced, waiting', value: 1, color: 'var(--data-mid)' },
  { label: 'Held for later', value: 5, color: 'var(--data-faint)' },
  { label: 'Filtered out', value: 6, color: 'var(--data-muted)' },
];

export const STAGES: SieveStage[] = [
  { label: 'Read', value: 53, color: 'var(--data-quiet)', r: 62, mark: 'tick' },
  { label: 'Met your standards', value: 30, color: 'var(--data-faint)', r: 46, mark: 'dot', size: 2.5 },
  { label: 'Surfaced', value: 12, color: 'var(--data-strong)', r: 32, mark: 'dot', size: 3 },
];
export const BOOKED = { label: 'Booked', value: 7, color: 'var(--data-highlight)' };
export const SIEVE_KEY: KeyItem[] = [
  { label: 'Read', color: 'var(--data-quiet)', mark: 'tick' },
  { label: 'Met your standards', color: 'var(--data-faint)' },
  { label: 'Surfaced', color: 'var(--data-strong)' },
  { label: 'Booked', color: 'var(--data-highlight)' },
];

// ---------------------------------------------------------------- karma

/** The last 30 days of the Karma page's own ledger, by category, so the two always agree.
 *  Bars are out of the largest, so they compare. */
export function karmaLately(log: KarmaLine[]) {
  const from = new Date(Date.now() - 30 * 864e5).toLocaleDateString('en-CA');
  const now = log.filter((x) => x.on >= from);
  const parts = PROTOCOLS.map((c) => ({ label: c.title, points: sumOf(now.filter((x) => x.points > 0 && x.id && categoryOf(x.id) === c)) }))
    .concat({ label: 'Lost', points: sumOf(now.filter((x) => x.points < 0)) })
    .filter((x) => x.points !== 0);
  return { parts, of: Math.max(1, ...parts.map((x) => Math.abs(x.points))), net: sumOf(now), total: sumOf(log) };
}

/** Where a read-back or panel link on Insights goes. The preview routes each
 *  to the page that owns it. */
export type InsightsLink = 'availability' | 'goals' | 'interests' | 'endorsed' | 'synth';
