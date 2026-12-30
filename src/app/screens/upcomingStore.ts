import { createStore } from './store';
import { note as say, write } from './dmStore';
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
      state: i === 0 ? 'next' : 'upcoming',
    }));

const byHandle = (handle: string) => meetings.get().find((m) => m.handle === handle);
const firstOf = (m: Meeting) => m.name.split(' ')[0];

/** Every change of plan is said in your messages with them, with your note. */
export function moveMeeting(handle: string, when: When, note = '') {
  const was = byHandle(handle);
  if (was) say(was.name, `You moved the call to ${dateOf(when)} (EST). ${firstOf(was)} has been told.`, { yours: true, plan: true });
  if (was && note) write(was.name, note);
  meetings.set((ms) =>
    inOrder(ms.map((m) => (m.handle === handle ? { ...m, when, moved: 'you' as const, mine: true, confirmed: false, day: DATE[when.day], time: `${when.time} (est)` } : m))),
  );
}
/** Calls nobody had, by person: who didn't come, when it was for, and whether you have
 *  answered what we asked about it. `disputed`: you said it was wrong. `cleared`: we
 *  agreed, so it never counted. */
export const missedCalls = createStore<Record<string, { by: 'you' | 'them'; when?: When; answered?: boolean; disputed?: boolean; cleared?: boolean }>>({});
export const dropMeeting = (handle: string) => meetings.set((ms) => inOrder(ms.filter((m) => m.handle !== handle)));
export function cancelMeeting(handle: string, note = '') {
  const was = byHandle(handle);
  if (was) say(was.name, `You cancelled the call. ${firstOf(was)} has been told.`, { bad: true, yours: true });
  if (was && note) write(was.name, note);
  dropMeeting(handle);
}
/** CONFIRM CALL, in your messages. It takes both of you, and the thread says who has. */
export function confirmMeeting(handle: string) {
  const m = byHandle(handle);
  if (!m) return;
  meetings.set((ms) => ms.map((x) => (x.handle === handle ? { ...x, mine: true } : x)));
  const both = `You’re both confirmed for ${dateOf(m.when)} (EST).`;
  if (m.confirmed || m.moved === 'them') {
    say(m.name, both, { yours: true, plan: true });
    return;
  }
  say(m.name, `You confirmed the call. We’ll say when ${firstOf(m)} does.`, { yours: true, plan: true });
  /* They have the same button. In the prototype they press it a little later. */
  window.setTimeout(() => {
    const now = byHandle(handle);
    if (!now?.mine || now.confirmed || now.when !== m.when) return;
    meetings.set((ms) => ms.map((x) => (x.handle === handle ? { ...x, confirmed: true } : x)));
    say(m.name, `${firstOf(m)} confirmed too. ${both}`, { plan: true, theirs: true });
  }, 5000);
}
/** I'M READY, 30 minutes before. It counts as confirming, if you hadn't. */
export function readyFor(handle: string) {
  const m = byHandle(handle);
  if (!m) return;
  meetings.set((ms) => ms.map((x) => (x.handle === handle ? { ...x, mine: true } : x)));
  say(m.name, `You’re ready for the call. ${firstOf(m)} has been told.`, { yours: true, plan: true });
}
/** Whoever you have met this session, and when it was booked for. */
export const metOn = createStore<Record<string, string>>({});
export function meetingDone(name: string, mins?: number) {
  const m = meetings.get().find((x) => x.name === name);
  if (!m) return;
  metOn.set((all) => ({ ...all, [name]: dateOf(m.when) }));
  say(name, `You and ${firstOf(m)} met${mins ? ` for ${mins} ${mins === 1 ? 'minute' : 'minutes'}` : ''}.`, { met: true });
  dropMeeting(m.handle);
}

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

/** The windows you have offered and nobody holds. One whose call was missed has gone. */
export const openSlots = (ms: Meeting[]): When[] =>
  weekWith(ms)
    .flatMap((r) => r.slots.filter((s) => s.state === 'open').map((s) => ({ day: r.day, time: s.time })))
    .filter((s) => !Object.values(missedCalls.get()).some((x) => x.when?.day === s.day && x.when.time === s.time))
    .sort(sooner);

/** "Fri, Oct 18, 6:00 PM", for a chip or a sentence. */
export function dateOf(w: When) {
  const up = (x: string) => x[0].toUpperCase() + x.slice(1).toLowerCase();
  return `${up(w.day)}, ${up(DATE[w.day].split(',')[0])}, ${w.time}`;
}
