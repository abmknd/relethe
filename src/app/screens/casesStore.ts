import { createStore } from './store';

/**
 * WHAT PEOPLE HAVE ASKED US TO LOOK AT: missed calls they dispute, and reports about
 * someone (2026-12-30). The admin page decides them, and the answer goes back to whoever
 * asked.
 *
 * In the prototype the two are separate tabs, so what is filed and decided is kept in the
 * browser and each tab hears the other. A new visit to the prototype forgets what was
 * filed, as it forgets everything else.
 */
export type Case = {
  id: string;
  kind: 'missed' | 'report';
  /** Who told us, and who it was with or about. */
  by: string;
  about: string;
  /** Minutes since the epoch. */
  at: number;
  why: string;
  words: string;
  /** What we know without asking anyone: a time, and what happened. */
  record: [string, string][];
  /** The person it could count against. */
  history: [string, string][];
};
export type Verdict = 'clear' | 'counts' | 'nothing' | 'warn' | 'pause';
export type Decision = { verdict: Verdict; note: string; at: number };

export const minutesNow = () => Math.floor(Date.now() / 60000);
const start = minutesNow();
const SEED: Case[] = [
  {
    id: 's1', kind: 'report', by: 'Priya Nair', about: 'Monty Wei', at: start - 190,
    why: 'Spam or promotion', words: 'The call was a pitch from the first minute. I’ve had the same sales link three times since.',
    record: [['Mon, 4:00 PM', 'They both joined the call.'], ['Mon, 4:27 PM', 'The call ended.'], ['Mon, 5:10 PM', 'Monty sent a link. The same link came twice more on Tuesday.']],
    history: [['Reports before this', '1, in October'], ['Warnings', 'None'], ['Calls kept', '6 of 6']],
  },
  {
    id: 's2', kind: 'missed', by: 'Maya Frost', about: 'Theo Lark', at: start - 1270,
    why: 'I couldn’t get in', words: 'It kept saying connecting. I tried on my phone as well.',
    record: [['Tue, 6:00 PM', 'Theo joined.'], ['Tue, 6:01 PM', 'Maya opened the waiting room.'], ['Tue, 6:02 PM', 'Maya’s connection failed.'], ['Tue, 6:09 PM', 'Maya’s connection failed again, on a phone.'], ['Tue, 6:30 PM', 'The time ran out.']],
    history: [['Missed calls', '1 of 3'], ['Disputes before this', 'None'], ['Calls kept', '9 of 10']],
  },
  {
    id: 's3', kind: 'missed', by: 'Kai Shore', about: 'Nadia El-Amin', at: start - 460,
    why: 'I had moved or cancelled it', words: '',
    record: [['Tue, 1:00 PM', 'Nadia joined.'], ['Tue, 1:14 PM', 'Nadia left and said Kai didn’t come.'], ['Tue, 1:40 PM', 'Kai asked for another time.']],
    history: [['Missed calls', '3 of 3, so matching is paused'], ['Disputes before this', '2, both turned down'], ['Calls kept', '4 of 7']],
  },
  {
    id: 's4', kind: 'missed', by: 'Remi Falade', about: 'George Tracy', at: start - 2900,
    why: 'I was in the call', words: 'We talked for the full half hour.',
    record: [['Sun, 3:00 PM', 'They both joined the call.'], ['Sun, 3:31 PM', 'The call ended.'], ['Sun, 3:33 PM', 'George said Remi didn’t come.']],
    history: [['Missed calls', '1 of 3'], ['Disputes before this', 'None'], ['Calls kept', '12 of 13']],
  },
];

type Kept = { filed: Case[]; decided: Record<string, Decision> };
const KEY = 'relethe-demo-cases';
const FRESH: Kept = { filed: [], decided: { s4: { verdict: 'clear', note: 'They were both in the call for 31 minutes.', at: start - 2700 } } };
const read = (): Kept => {
  try {
    return (JSON.parse(localStorage.getItem(KEY) ?? 'null') as Kept | null) ?? FRESH;
  } catch {
    return FRESH;
  }
};
const store = createStore<Kept>(typeof window === 'undefined' ? FRESH : read());
const put = (next: (k: Kept) => Kept) => {
  store.set(next);
  try {
    localStorage.setItem(KEY, JSON.stringify(store.get()));
  } catch { /* Private windows: this tab still has it. */ }
};
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => e.key === KEY && store.set(read()));

/** Every case, the one that has waited longest first. */
export function useCases() {
  const { filed, decided } = store.use();
  return { cases: [...SEED, ...filed].sort((a, b) => a.at - b.at), decided };
}
export const file = (c: Omit<Case, 'id' | 'at'>) => {
  const id = `f${Date.now()}`;
  put((k) => ({ ...k, filed: [...k.filed, { ...c, id, at: minutesNow() }] }));
  return id;
};
export const decide = (id: string, verdict: Verdict, note: string) =>
  put((k) => (k.decided[id] ? k : { ...k, decided: { ...k.decided, [id]: { verdict, note, at: minutesNow() } } }));

/** The prototype's side: forget the last visit's, then `answer` each one filed in this
 *  one when it is decided. */
export function startCases(answer: (c: Case, d: Decision) => void) {
  put((k) => ({ filed: [], decided: Object.fromEntries(Object.entries(k.decided).filter(([id]) => id.startsWith('s'))) }));
  const told = new Set<string>();
  return store.watch(() => {
    const { filed, decided } = store.get();
    filed.forEach((c) => {
      if (!decided[c.id] || told.has(c.id)) return;
      told.add(c.id);
      answer(c, decided[c.id]);
    });
  });
}
