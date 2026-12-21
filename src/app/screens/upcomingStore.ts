import { createStore } from './store';
import { MEETINGS, WEEK, type Meeting, type WeekRow } from './upcomingData';

/** One bookable moment: a row of the week and a time in it. */
export type When = { day: string; time: string };

/** The dates behind the week's rows, in the frame's own style. */
const DATE: Record<string, string> = {
  MON: 'oct 21, mon', WED: 'oct 16, wed', THU: 'oct 17, thu',
  FRI: 'oct 18, fri', SAT: 'oct 19, sat', SUN: 'oct 20, sun',
};

/** What is booked. The list and the week beside it both read this, so moving
 *  a meeting on one moves it on the other. */
export const meetings = createStore<Meeting[]>(MEETINGS);

/** The rows in the order their dates fall: Monday is the week after. */
const FALLS = ['WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'];
const hour = (t: string) => (Number(t.split(':')[0]) % 12) + (t.endsWith('PM') ? 12 : 0);
const sooner = (a: When, b: When) => FALLS.indexOf(a.day) - FALLS.indexOf(b.day) || hour(a.time) - hour(b.time);

/** Soonest first, and only the soonest is NEXT UP with the call's buttons. */
const inOrder = (ms: Meeting[]): Meeting[] =>
  [...ms]
    .sort((a, b) => sooner(a.when, b.when))
    .map((m, i) => ({
      ...m,
      actions: i === 0,
      tag: i === 0 ? { label: 'next up', tone: 'success' } : { label: 'upcoming', tone: 'warning' },
    }));

export const moveMeeting = (handle: string, when: When) =>
  meetings.set((ms) =>
    inOrder(ms.map((m) => (m.handle === handle ? { ...m, when, day: DATE[when.day], time: `${when.time} (est)` } : m))),
  );
export const cancelMeeting = (handle: string) =>
  meetings.set((ms) => inOrder(ms.filter((m) => m.handle !== handle)));

/** The week as the meetings leave it: a slot with someone in it is booked, a
 *  slot someone left is open again, a slot you closed stays closed. */
export function weekWith(ms: Meeting[]): WeekRow[] {
  return WEEK.map((row) => {
    const here = ms.filter((m) => m.when.day === row.day);
    return {
      day: row.day,
      slots: row.slots.map((s) => {
        const taken = here.some((m) => m.when.time === s.time);
        if (s.state === 'blocked') return s;
        return { ...s, state: taken ? ('booked' as const) : ('open' as const) };
      }),
      people: here.length
        ? {
            names: here.map((m) => m.avatar),
            label: here.length === 1 ? here[0].name.split(' ')[0] : `${here.length - 1}+`,
          }
        : undefined,
    };
  });
}

/** The windows you have offered and nobody holds. */
export const openSlots = (ms: Meeting[]): When[] =>
  weekWith(ms)
    .flatMap((r) => r.slots.filter((s) => s.state === 'open').map((s) => ({ day: r.day, time: s.time })))
    .sort(sooner);

/** "Fri, Oct 18, 6:00 PM", for a chip or a sentence. */
export const dateOf = (w: When) => {
  const up = (x: string) => x[0].toUpperCase() + x.slice(1).toLowerCase();
  return `${up(w.day)}, ${up(DATE[w.day].split(',')[0])}, ${w.time}`;
};
