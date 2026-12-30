import { createStore } from './store';
import { clearToast, orangeDoneToast } from '../ds';
import { chime } from './chime';
import { clockNow as dmClock, dmOpen, tell, write } from './dmStore';
import { endorsedYou } from './endorsedYou';
import { theyMissed } from './missedStore';
import { meetingDone, metOn, missedCalls } from './upcomingStore';
import { matchTalk } from './matchTalk';
import { REVIEW_MATCHES } from './appDemo';
import { ME, personOf, type House } from './roomsSeed';
import { busy, houseOpen, later, leaveLive, live, salonLeft, talk, tuneHouse, tuneLive } from './roomsStore';

/**
 * A MATCH'S CALL, from JOIN CALL on. It is the call an Open-house and a salon are
 * (`live`), with two people and a lobby before it opens. You can go in first, and
 * then you are alone in it until they come.
 */

/** `?call=` opens what takes bad luck to reach: they are late, their connection
 *  or yours drops, the call will not open, or they share their screen, or you
 *  go in and they aren't there yet (`alone`), or they never come (`missed`). For looking at the prototype. */
export type CallScene = 'late' | 'gone' | 'lost' | 'failed' | 'presenting' | 'alone' | 'missed';
const scene = (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('call')) as CallScene | null;
let failNext = scene === 'failed';
const slow = scene === 'late' || scene === 'missed';

/** The call you just left, until you go back in or close the page that says so.
 *  `mins`: how long you met for, or nothing if they never came. `met`: you said you met.
 *  `there`: they were still in it when you left. `later`: the review was put off.
 *  `asking`: it is open, over the page that says you left. `missed`: they never came,
 *  and the time is up. `past`: opened from Review matches, for a call on that day. */
export type Parted = { past?: { on: string; came: boolean }; h: House; mins?: number; met?: boolean; there: boolean; later?: boolean; asking?: boolean; missed?: boolean };
export const matchLeft = createStore<Parted | null>(null);
/** Reviews put off, by person. Your messages with them still ask. */
export const unreviewed = createStore<Record<string, Parted>>({});

/** REVIEW MATCHES: the calls you never gave feedback on, from before this session. The
 *  ones you put off today are in `unreviewed`. */
export const toReview = createStore(REVIEW_MATCHES);
const LONG: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
/** "Wed, Oct 16, 7:00 PM" as "Wednesday, Oct 16". */
const dayOf = (when: string) => when.split(', ').slice(0, 2).map((x) => LONG[x] ?? x).join(', ');

/** Everyone the panel lists, newest first. Never someone whose call you missed. */
export function useToReview() {
  const put = unreviewed.use();
  const met = metOn.use();
  const missed = missedCalls.use();
  const before = toReview.use();
  const today = Object.keys(put).map((name) => ({ ...personOf(name), name, on: dayOf(met[name] ?? 'Today'), came: true }));
  return [...today, ...before].filter((r) => missed[r.name]?.by !== 'you');
}
/** REVIEW, on the panel: the review a call ends with, opening on who and when. */
export function reviewPast(name: string, on: string, came = true) {
  const put = unreviewed.get()[name];
  matchLeft.set({ ...(put ?? { h: houseOf(name, on), there: false, later: true }), asking: true, past: { on, came } });
}

/** The review is over, or put off. Either way you have met, so the meeting is done. */
export function closeReview(answered: boolean) {
  const p = matchLeft.get();
  matchLeft.set(null);
  if (p?.past && answered) toReview.set((all) => all.filter((r) => r.name !== p.h.host));
  if (p?.past && !p.mins) return;
  if (!p?.mins && !p?.met) return;
  const { [p.h.host]: _was, ...rest } = unreviewed.get();
  unreviewed.set(answered ? rest : { ...rest, [p.h.host]: { ...p, later: true, asking: false, past: undefined } });
  if (p.later) return;
  meetingDone(p.h.host, p.mins);
  /* They review you too. In the prototype they endorse you a little later. */
  window.setTimeout(() => {
    if (p.h.host in metOn.get()) endorsedYou(p.h.host);
  }, 5000);
}

/** DID THEY SHOW UP? The review's first question. "No, I waited" is a missed call there
 *  and then, whatever else was recorded (owner, 2026-12-28). */
export function showedUp(yes: boolean) {
  const p = matchLeft.get();
  if (!p) return;
  if (yes) {
    matchLeft.set({ ...p, met: true });
    return;
  }
  const { [p.h.host]: _was, ...rest } = unreviewed.get();
  unreviewed.set(rest);
  matchLeft.set({ ...p, mins: undefined, met: undefined });
  theyMissed(p.h.host, true);
}

const clockNow = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

/** The call you are in with this person, if you are. */
export const useCall = (name: string) => {
  const l = live.use();
  return l?.h.meet && l.h.host === name ? l : null;
};

const houseOf = (name: string, when: string): House => ({
  id: `meet-${name}`, meet: when, host: name, title: `Your meeting with ${name.split(' ')[0]}`, at: Date.now(), people: 1, on: [ME], chat: [], co: [], speakers: [], asks: [], muted: [], who: 'everyone',
});

/** JOIN CALL. The one you are already in opens again. */
export function meet(name: string, when: string) {
  const id = `meet-${name}`;
  const l = live.get();
  if (l?.id === id && l.phase !== 'failed') {
    houseOpen.set(true);
    return;
  }
  const first = name.split(' ')[0];
  if (busy(`join your meeting with ${first}`, id)) return;
  leaveLive();
  salonLeft.set(null);
  matchLeft.set(null);
  const h = houseOf(name, when);
  live.set({ id, phase: 'lobby', mic: false, cam: false, h, hand: false, captions: true, reacts: {}, them: 'away' });
  houseOpen.set(true);
  /* The call's 30 minutes ran out and nobody else came: here, after 9 seconds. */
  if (scene === 'missed') later(() => {
    const l2 = live.get();
    if (l2?.them === 'here' || l2?.nudged) return;
    const onPage = houseOpen.get();
    leaveLive();
    houseOpen.set(false);
    theyMissed(name, onPage);
    if (onPage) matchLeft.set({ h, there: false, missed: true });
  }, 9000);
  if (scene !== 'alone') later(() => {
    if (live.get()?.phase !== 'lobby') return;
    tuneLive(() => ({ them: slow ? 'late' : 'here' }));
    if (!slow && scene !== 'presenting') joined(name);
  }, slow ? 4000 : scene === 'presenting' ? 300 : 3500);
}

/** They came while you waited. It goes once you can see them. */
let told: string | number | undefined;
const joined = (name: string) => { told = orangeDoneToast(`${name.split(' ')[0]} has joined the call!`, { clear: !houseOpen.get() }); };
export const seen = () => {
  if (told !== undefined) clearToast(told);
  told = undefined;
};

/** ASK TO SHARE: they finish, and it is your turn. */
export function askToShare() {
  tuneLive(() => ({ turn: 'asked' }));
  later(() => tuneLive((l) => (l.turn === 'asked' ? { turn: 'yours', presenting: undefined } : {})), 3500);
}

/** You're both in it, so it starts. */
function together(first: boolean) {
  tuneHouse((h) => ({ on: [h.host, ME], people: 2, at: first ? Date.now() : h.at }));
  tuneLive(() => ({ them: 'here', nudged: false }));
  talk(0);
  later(() => tuneHouse((h) => {
    const line = matchTalk(h.host).later;
    return { chat: h.chat.some((c) => c.text === line.text) ? h.chat : [...h.chat, { ...line, time: clockNow() }] };
  }), 14000);
  if (scene === 'gone') {
    later(() => {
      tuneHouse((h) => ({ on: [ME], people: 1, muted: [h.host] }));
      tuneLive(() => ({ them: 'gone', talking: undefined, line: undefined }));
    }, 6000);
    later(() => {
      tuneHouse((h) => ({ on: [h.host, ME], people: 2, muted: [] }));
      tuneLive(() => ({ them: 'here' }));
    }, 14000);
  }
  if (scene === 'presenting') later(() => tuneLive((l) => (l.sharing ? {} : { presenting: l.h.host })), 5000);
  if (scene === 'lost') {
    later(() => tuneLive(() => ({ phase: 'lost' })), 5000);
    later(() => tuneLive(() => ({ phase: 'in' })), 8500);
  }
}

/** I'M READY: into the call, whether or not they are there. Also the way back in
 *  after LEAVE, and TRY AGAIN. */
export function openCall(back?: Parted) {
  seen();
  if (back) {
    leaveLive();
    matchLeft.set(null);
    live.set({ id: back.h.id, phase: 'joining', mic: false, cam: false, h: { ...back.h, on: [ME], people: 1 }, hand: false, captions: true, reacts: {}, them: back.mins ? 'here' : 'away' });
    houseOpen.set(true);
  } else tuneLive(() => ({ phase: 'joining' }));
  const fails = failNext;
  failNext = false;
  later(() => {
    if (fails) {
      tuneLive(() => ({ phase: 'failed' }));
      return;
    }
    const met = live.get()?.them === 'here';
    tuneLive(() => ({ phase: 'in' }));
    if (met) together(!back);
  }, 1400);
}

/** NUDGE, in two steps: it takes you to your messages with them, and SEND NUDGE there
 *  sends this line to them, there and by email. They answer, then come in with a
 *  sound (owner, 2026-12-28). */
export const NUDGE = (first: string) => `Hi ${first}, I’m in our call and the room is open. Come in when you’re ready.`;
export function toNudge() {
  dmOpen.set(live.get()?.h.host ?? null);
  houseOpen.set(false);
}
export function sendNudge() {
  const who = live.get()?.h.host;
  if (!who) return;
  write(who, NUDGE(who.split(' ')[0]), true);
  tuneLive(() => ({ nudged: true }));
  later(() => tell(who, { kind: 'in', text: 'On my way in!', time: dmClock() }, 'On my way in!'), 2500);
  later(() => {
    chime();
    joined(who);
    together(true);
  }, 5000);
}

/** Out of it before it opened. */
export function quitCall() {
  seen();
  leaveLive();
  houseOpen.set(false);
}

/** LEAVE. They may still be there, so you can go back in. */
export function leaveCall() {
  const l = live.get();
  if (!l) return;
  const { h } = l;
  seen();
  leaveLive();
  houseOpen.set(false);
  matchLeft.set({ h, there: l.them === 'here', mins: l.them === 'away' ? undefined : Math.max(1, Math.floor((Date.now() - h.at) / 60000)) });
}
