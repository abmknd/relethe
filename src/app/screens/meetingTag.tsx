import { Tag } from '../ds';
import { meetings } from './upcomingStore';
import { live } from './roomsStore';
import type { MeetState } from './upcomingData';

/** WHERE A MATCH'S MEETING STANDS, in the only four tags there are (owner,
 *  2026-12-28). Matches and Upcoming both use this one, so they always agree.
 *  `met`: the match had its call. */
const TAGS = {
  upcoming: { label: 'Upcoming', tone: 'warning' },
  next: { label: 'Next up', tone: 'primary' },
  live: { label: 'In progress', tone: 'success' },
  met: { label: 'Met', tone: 'neutral' },
} as const satisfies Record<MeetState, { label: string; tone: string }>;

export function MeetingTag({ name }: { name: string }) {
  const booked = meetings.use().find((m) => m.name === name);
  const l = live.use();
  const on = l?.h.meet && l.h.host === name && (l.phase === 'in' || l.phase === 'lost');
  const { label, tone } = TAGS[on ? 'live' : booked?.state ?? 'met'];
  return <Tag size="sm" tone={tone} live={Boolean(on)}>{label}</Tag>;
}
