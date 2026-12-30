import { Tag } from '../ds';
import { MATCHES } from './appDemo';
import { meetings, metOn } from './upcomingStore';
import { live } from './roomsStore';
import type { MeetState } from './upcomingData';

/** WHERE A MATCH'S MEETING STANDS, in the only five tags there are (owner,
 *  2026-12-28). Matches, Upcoming and your messages all use this one, so they always
 *  agree. `met`: you had the call. `intro`: you were introduced, and never met. */
const TAGS = {
  upcoming: { label: 'Upcoming', tone: 'warning' },
  next: { label: 'Next up', tone: 'primary' },
  live: { label: 'In progress', tone: 'success' },
  met: { label: 'Met', tone: 'neutral' },
  intro: { label: 'Intro’d', tone: 'default' },
} as const satisfies Record<MeetState | 'intro', { label: string; tone: string }>;

export function MeetingTag({ name }: { name: string }) {
  const booked = meetings.use().find((m) => m.name === name);
  const met = metOn.use()[name] ?? MATCHES.find((m) => m.name === name)?.met;
  const l = live.use();
  const on = l?.h.meet && l.h.host === name && (l.phase === 'in' || l.phase === 'lost');
  const { label, tone } = TAGS[on ? 'live' : booked?.state ?? (met ? 'met' : 'intro')];
  return <Tag size="sm" tone={tone} live={Boolean(on)}>{label}</Tag>;
}
