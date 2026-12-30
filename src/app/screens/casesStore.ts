import { minutesNow } from './demoDays';
import { createStore } from './store';

/**
 * WHAT PEOPLE HAVE ASKED US TO LOOK AT: missed calls they dispute, reports about
 * someone, and appeals; and the steps we have taken about a person (2026-12-30). The admin page decides them, and the answer goes back to whoever
 * asked.
 *
 * In the prototype the two are separate tabs, so what is filed and decided is kept in the
 * browser and each tab hears the other. A new visit to the prototype forgets what was
 * filed, as it forgets everything else.
 */
export type Case = {
  id: string;
  kind: 'missed' | 'report' | 'appeal';
  /** Who told us, and who it was with or about. An appeal is about themselves. */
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
  /** The step an appeal is against. */
  step?: string;
};
export type StepKind = 'warn' | 'pause' | 'limit' | 'suspend';
export type Verdict = 'clear' | 'counts' | 'nothing' | StepKind | 'lift' | 'shorten' | 'keep';

/** WHAT WE DID ABOUT SOMEONE. What each one means is in `standing.ts`. */
export type Step = {
  id: string;
  who: string;
  kind: StepKind;
  at: number;
  /** A limit closes one part until a day. */
  part?: 'messages' | 'rooms' | 'matching';
  until?: string;
  /** What they read. Empty when telling them why could put someone at risk: then they
   *  aren't told how to appeal either. */
  told: string;
  /** The team's own reason. */
  why: string;
  /** The case it came from. */
  from?: string;
  shorter?: { at: number; to: string; why: string };
  over?: { at: number; why: string; appeal?: boolean };
  /** Solutions can suggest it. Only the owner can make it so. */
  forGood?: 'asked' | 'yes' | 'no';
  /** They have read the warning. */
  read?: boolean;
};
export type NewStep = Omit<Step, 'id' | 'at'>;
export type Decision = { verdict: Verdict; note: string; at: number };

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
  {
    id: 's5', kind: 'appeal', by: 'Jeremy Blunt', about: 'Jeremy Blunt', at: start - 600, step: 't2',
    why: 'They were introductions, not ads', words: 'I sent the same words because I was saying the same hello. I’ll write to people one at a time from now on.',
    record: [['Wed, Oct 9', 'We warned Jeremy about sending a pitch to people they had just met.'], ['Sun, Oct 13', 'Jeremy sent the same message, with the same link, to three people.'], ['Mon, Oct 14', 'We closed messages for a week.']],
    history: [['Warnings', '1'], ['Appeals before this', 'None'], ['Calls kept', '2 of 3']],
  },
];
const STEPS: Step[] = [
  { id: 't1', who: 'Jeremy Blunt', kind: 'warn', at: start - 7 * 1440 - 60, read: true, told: 'Two people told us your first message to them was a pitch. Get to know someone before you offer them anything.', why: 'Two people said so in their call reviews. Nothing worse.' },
  { id: 't2', who: 'Jeremy Blunt', kind: 'limit', part: 'messages', until: '2024-10-21', at: start - 2 * 1440 - 60, told: 'You sent the same message, with a link to your services, to three people. Messages are for talking, not selling.', why: 'Did it again four days after a warning.' },
];

type Kept = { filed: Case[]; decided: Record<string, Decision>; steps: Step[] };
const KEY = 'relethe-demo-cases';
const FRESH: Kept = { filed: [], decided: { s4: { verdict: 'clear', note: 'They were both in the call for 31 minutes.', at: start - 2700 } }, steps: STEPS };
const read = (): Kept => {
  try {
    return { ...FRESH, ...(JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null) };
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
const all = ({ filed, ...k }: Kept) => ({ ...k, cases: [...SEED, ...filed].sort((a, b) => a.at - b.at) });
export const useCases = () => all(store.use());
export const cases = () => all(store.get());
export const watchCases = store.watch;
export const file = (c: Omit<Case, 'id' | 'at'>) => {
  const id = `f${Date.now()}`;
  put((k) => ({ ...k, filed: [...k.filed, { ...c, id, at: minutesNow() }] }));
  return id;
};
const newStep = (s: NewStep): Step => ({ ...s, id: `t${Date.now()}`, at: minutesNow() });
export const takeStep = (s: NewStep) => put((k) => ({ ...k, steps: [...k.steps, newStep(s)] }));
export const changeStep = (id: string, to: Partial<Step>) => put((k) => ({ ...k, steps: k.steps.map((s) => (s.id === id ? { ...s, ...to } : s)) }));
export const keepSteps = (yes: (s: Step) => boolean) => put((k) => ({ ...k, steps: k.steps.filter(yes) }));
/** Decides it, and does what was decided in the same breath: takes `step`, or ends or
 *  shortens the one appealed. */
export const decide = (id: string, verdict: Verdict, note: string, more: { step?: NewStep; to?: string } = {}) =>
  put((k) => {
    if (k.decided[id]) return k;
    const at = minutesNow();
    const against = all(k).cases.find((c) => c.id === id)?.step;
    const steps = k.steps.map((s) =>
      s.id !== against ? s
        : verdict === 'lift' ? { ...s, over: { at, why: note, appeal: true } }
          : verdict === 'shorten' && more.to ? { ...s, shorter: { at, to: more.to, why: note } } : s);
    return { ...k, steps: more.step ? [...steps, newStep({ ...more.step, from: id })] : steps, decided: { ...k.decided, [id]: { verdict, note, at } } };
  });

/** The prototype's side: forget the last visit's, then `answer` each one filed in this
 *  one when it is decided. */
export function startCases(answer: (c: Case, d: Decision) => void) {
  put((k) => ({ ...k, filed: [], decided: Object.fromEntries(Object.entries(k.decided).filter(([id]) => id.startsWith('s'))) }));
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
