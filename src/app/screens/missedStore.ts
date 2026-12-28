import { blueUpdateToast, clearToast, orangeDoneToast, yellowMatchToast } from '../ds';
import { PauseIcon } from '../../assets/system-icons';
import { clockNow, note, tell, unmeet } from './dmStore';
import { personOf } from './roomsSeed';
import { applyNow, savedAvailability, useSettings } from './settingsStore';
import { createStore } from './store';
import { dateOf, dropMeeting, meetings, metOn, missedCalls, type When } from './upcomingStore';
import { addNotification } from './useNotifications';

/**
 * A CALL SOMEBODY DIDN'T COME TO, and never said so: its 30 minutes ran out with one
 * person in it, or that person left and said the other didn't show up (owner,
 * 2026-12-28). Moving or cancelling one beforehand is never a miss. Whoever waited is told it wasn't them; whoever missed
 * it is told once, kindly, and after three their matching goes on pause until they
 * start it again.
 */
export const MISSES_ALLOWED = 3;

/** IS MATCHING ON? Pause matching, in Settings under Availability, is the one answer.
 *  Upcoming's menu and three misses turn the same switch. `held`: the misses did it. */
const PAUSE = 2;
const misses = createStore(0);
/** Every call you have ever missed. Turning matching back on starts `misses` over, never
 *  this one: it is for karma and Synth (owner, 2026-12-28). */
export const missedInAll = createStore(0);
const heldStore = createStore(false);
export function useMatching() {
  const paused = useSettings('Availability').saved.status[PAUSE];
  const held = heldStore.use();
  return { paused, held: paused && held };
}
const turn = (paused: boolean) =>
  applyNow('Availability', { status: savedAvailability().status.map((x, i) => (i === PAUSE ? paused : x)) });

const bell = (id: string, lead: Parameters<typeof addNotification>[0]['lead'], text: Parameters<typeof addNotification>[0]['text']) =>
  addNotification({
    id, kind: 'Matching', day: 'Today', unread: true, lead, text, from: 'Matching',
    when: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(),
  });

/** The time is up. The meeting comes off Upcoming, and your messages with them say
 *  what happened, then ask whether you want another. */
function miss(name: string, by: 'you' | 'them', lines: string[]) {
  const m = meetings.get().find((x) => x.name === name);
  /* Put off, then answered "No": it had been taken for a call you both came to. */
  const undo = !m && by === 'them' && name in metOn.get();
  if (!m && !undo) return false;
  if (undo) {
    metOn.set(({ [name]: _met, ...rest }) => rest);
    unmeet(name);
  }
  const p = m ?? personOf(name);
  const first = name.split(' ')[0];
  missedCalls.set((all) => ({ ...all, [name]: { by, when: m?.when } }));
  const said = by === 'you' ? 'You missed the call.' : `${first} missed the call.`;
  note(name, said, { bad: true });
  tell(name, { kind: 'missed', text: lines, time: clockNow() }, said);
  if (m) dropMeeting(m.handle);
  bell(`missed-${p.handle}-${Date.now()}`, { person: name, avatar: p.avatar },
    by === 'you' ? ['You missed your call with ', { strong: name }, '.'] : [{ strong: name }, ' missed your call. It doesn’t count against you.']);
  return true;
}

export function theyMissed(name: string, onPage: boolean) {
  const first = name.split(' ')[0];
  if (!miss(name, 'them', ['Thank you for waiting. It doesn’t count against you.', 'Would you like to find another time?'])) return;
  if (!onPage) orangeDoneToast(`${first} missed your call.`);
}

export function youMissed(name: string) {
  const first = name.split(' ')[0];
  const n = misses.get() + 1;
  const held = n >= MISSES_ALLOWED;
  const told = miss(name, 'you', [
    `${first} came and waited.`,
    held
      ? 'That’s three missed calls, so matching is on pause. You can turn it back on in Availability.'
      : 'If plans change, move or cancel a call before it starts and it never counts. After three missed calls, matching goes on pause.',
    'Would you like to find another time?',
  ]);
  if (!told) return;
  misses.set(n);
  missedInAll.set((all) => all + 1);
  if (!held) return;
  heldStore.set(true);
  turn(true);
  bell('matching-held', { glyph: PauseIcon }, [{ strong: 'Matching is on pause' }, ' after three missed calls. Turn it back on in Availability.']);
  paused = yellowMatchToast('Matching is on pause.');
}

/** Its toast, so starting again takes it away. */
let paused: string | number | undefined;

/** Availability was saved. With matching on again there is nothing to explain, and the
 *  count starts over. */
export function matchingSaved() {
  if (savedAvailability().status[PAUSE] || !heldStore.get()) return;
  heldStore.set(false);
  misses.set(0);
  if (paused !== undefined) clearToast(paused);
  paused = undefined;
}

/** Pause and Resume, in Upcoming's menu. */
export function pauseMatching() {
  turn(true);
  blueUpdateToast('Paused. Nobody new is booked until you resume.', { undo: () => turn(false) });
}
export function resumeMatching() {
  turn(false);
  matchingSaved();
  blueUpdateToast('New matches are back on.');
}

/** YOU SAY A MISSED CALL IS WRONG. It counts until a person decides, so saying so is no
 *  way round the pause. If they agree it comes off both counts, and a pause it caused is
 *  lifted. In the prototype the answer takes seconds, and is yes except on `?call=upheld`. */
export function disputeMiss(name: string) {
  if (missedCalls.get()[name]?.by !== 'you') return;
  missedCalls.set((all) => ({ ...all, [name]: { ...all[name], disputed: true } }));
  note(name, 'You disputed the missed call. We’ll answer within a day.', { yours: true });
  window.setTimeout(() => decideMiss(name, scene !== 'upheld'), 12000);
}
function decideMiss(name: string, agreed: boolean) {
  const p = personOf(name);
  const lead = { person: name, avatar: p.avatar };
  if (!agreed) {
    note(name, 'We looked at the call again. The missed call still counts.', { bad: true });
    bell(`dispute-${p.handle}-${Date.now()}`, lead, ['We looked again. Your missed call with ', { strong: name }, ' still counts.']);
    return;
  }
  missedCalls.set((all) => ({ ...all, [name]: { ...all[name], cleared: true } }));
  misses.set((n) => Math.max(0, n - 1));
  missedInAll.set((n) => Math.max(0, n - 1));
  const lift = heldStore.get();
  if (lift) {
    heldStore.set(false);
    turn(false);
    if (paused !== undefined) clearToast(paused);
    paused = undefined;
  }
  note(name, lift ? 'We looked at the call again. It no longer counts as missed, and matching is back on.' : 'We looked at the call again. It no longer counts as missed.');
  bell(`dispute-${p.handle}-${Date.now()}`, lead, ['Your call with ', { strong: name }, ' no longer counts as missed.']);
}

/** You answered the question under the message. */
export const answerMiss = (name: string) =>
  missedCalls.set((all) => (all[name] ? { ...all, [name]: { ...all[name], answered: true } } : all));

/** Another time, asked of them. Also the calendar in a chat with nothing booked. */
export function proposeTime(name: string, when: When) {
  note(name, `You proposed ${dateOf(when)}. Waiting for ${name.split(' ')[0]}.`, { yours: true });
  answerMiss(name);
}

/** `?call=youmissed` and `?call=held`: you miss your next call, for the first time or
 *  the third. `upheld`: the first, and a dispute of it is turned down. For looking at the prototype. */
const scene = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('call');
if (scene === 'youmissed' || scene === 'held' || scene === 'upheld') {
  if (scene === 'held') misses.set(MISSES_ALLOWED - 1);
  window.setTimeout(() => youMissed('Iris Morrow'), 1500);
}
