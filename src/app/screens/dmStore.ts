import { createStore } from './store';
import type { ChatEntry } from './messagesData';

/**
 * WHAT IS SAID IN YOUR MESSAGES THIS SESSION, by person. A match runs through
 * them (owner, 2026-12-28): confirming, moving or cancelling a call, a nudge, and
 * having met all land in the thread, wherever in the app they were done. `heard`: when
 * they last did something here, which is when they were last seen.
 */
export const dms = createStore<Record<string, { entries: ChatEntry[]; preview: string; heard?: number }>>({});

export const clockNow = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();

export const tell = (name: string, entry: ChatEntry, preview: string) =>
  dms.set((all) => ({
    ...all,
    [name]: {
      entries: [...(all[name]?.entries ?? []), entry], preview,
      heard: entry.kind === 'in' || (entry.kind === 'status' && (entry.theirs || entry.met)) ? Date.now() : all[name]?.heard,
    },
  }));

/** How much of each thread you have seen, so what arrives while you are elsewhere is unread. */
export const readTo = createStore<Record<string, number>>({});
export const markRead = (name: string) => {
  const n = dms.get()[name]?.entries.length ?? 0;
  if (readTo.get()[name] !== n) readTo.set((all) => ({ ...all, [name]: n }));
};

/** A line of Relethe's in the thread. `bad`: a call that is off, or that they moved.
 *  `yours`: you did it. `plan`: it changes the call, so its message comes again under
 *  it. `met`: you had the call. `theirs`: they did it, just now. */
export const note = (name: string, text: string, how: { bad?: boolean; yours?: boolean; plan?: boolean; met?: boolean; theirs?: boolean } = {}) =>
  tell(name, { kind: 'status', text, time: clockNow(), ...how }, text);

/** You say they never came, so the record that you met goes. */
export const unmeet = (name: string) =>
  dms.set((all) => (all[name] ? { ...all, [name]: { ...all[name], heard: undefined, entries: all[name].entries.filter((e) => !(e.kind === 'status' && e.met)) } } : all));

/** Who you have reported. Nothing in the thread says so, but we stop suggesting what to
 *  say to them. */
export const reported = createStore<string[]>([]);

/** What you write, or add to a change of plan. */
export const write = (name: string, text: string, emailed = false) =>
  tell(name, { kind: 'out', text, time: clockNow(), emailed }, `You: ${text}`);

/** You have written or done something since you met, or at all if you haven't. */
export const wroteSince = (entries: ChatEntry[] = []) => entries.slice(entries.map((e) => e.kind === 'status' && Boolean(e.met)).lastIndexOf(true) + 1).some((e) => e.kind === 'out' || (e.kind === 'status' && e.yours));

/** Whose thread Messages should show next, when a nudge sends you there. */
export const dmOpen = createStore<string | null>(null);
