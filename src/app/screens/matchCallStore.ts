import { createStore } from './store';
import { matchTalk } from './matchTalk';
import { ME, type House } from './roomsSeed';
import { busy, houseOpen, later, leaveLive, live, salonLeft, talk, tuneHouse, tuneLive } from './roomsStore';

/**
 * A MATCH'S CALL, from JOIN CALL on. It is the call an Open-house and a salon are
 * (`live`), with two people and a lobby before it opens, until you're both there.
 */

/** `?call=` opens what takes bad luck to reach: they are late, their connection
 *  or yours drops, the call will not open, or they share their screen. For looking at the prototype. */
export type CallScene = 'late' | 'gone' | 'lost' | 'failed' | 'presenting';
const scene = (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('call')) as CallScene | null;
let failNext = scene === 'failed';

/** The call you just left, until you go back in or close the page that says so. */
export const matchLeft = createStore<House | null>(null);

const clockNow = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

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
  const h: House = { id, meet: when, host: name, title: `Your meeting with ${first}`, at: Date.now(), people: 1, on: [ME], chat: [], co: [], speakers: [], asks: [], muted: [], who: 'everyone' };
  live.set({ id, phase: 'lobby', mic: false, cam: false, h, hand: false, captions: true, reacts: {}, them: 'away' });
  houseOpen.set(true);
  later(() => {
    const ready = live.get()?.ready;
    tuneLive(() => ({ them: scene === 'late' ? 'late' : 'here', ready: false }));
    if (ready && scene !== 'late') openCall();
  }, scene === 'late' ? 4000 : 3500);
}

/** I'M READY. The call opens now if they are here, or as soon as they are. */
export function imReady() {
  if (live.get()?.them === 'here') openCall();
  else tuneLive(() => ({ ready: true }));
}

/** You're both there. Also the way back in after LEAVE, and TRY AGAIN. */
export function openCall(back?: House) {
  if (back) {
    leaveLive();
    matchLeft.set(null);
    live.set({ id: back.id, phase: 'joining', mic: false, cam: false, h: back, hand: false, captions: true, reacts: {}, them: 'here' });
    houseOpen.set(true);
  } else tuneLive(() => ({ phase: 'joining' }));
  const fails = failNext;
  failNext = false;
  later(() => {
    if (fails) {
      tuneLive(() => ({ phase: 'failed' }));
      return;
    }
    tuneHouse((h) => ({ on: [h.host, ME], people: 2, at: back ? h.at : Date.now() }));
    tuneLive(() => ({ phase: 'in' }));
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
  }, 1400);
}

/** Out of it before it opened. */
export function quitCall() {
  leaveLive();
  houseOpen.set(false);
}

/** LEAVE. They may still be there, so you can go back in. */
export function leaveCall() {
  const h = live.get()?.h ?? null;
  leaveLive();
  matchLeft.set(h);
}
