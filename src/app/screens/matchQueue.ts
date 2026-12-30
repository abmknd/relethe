import { useCases } from './casesStore';
import { personaFor } from './personas';
import { firstOf } from './roomsStore';
import { matchingOff, onNow } from './standing';
import { createStore } from './store';

/**
 * THE MATCH QUEUE (owner, 2026-12-30): every match Synth proposes, waiting for a person's
 * yes. Nothing goes out without one. The score is worked out here the way the live matcher
 * does it (`mvp/matching/scoring.mjs`: the same seven signals and weights), so "why this
 * match" always adds up to the number beside it. In memory: a reload starts over.
 */
export type SignalKey = 'ask' | 'both' | 'role' | 'intent' | 'interest' | 'goals' | 'time';
export const SIGNALS: Record<SignalKey, string> = {
  ask: 'One asks, the other offers', both: 'It works both ways', role: 'The right kind of person', intent: 'Why they’re here',
  interest: 'Shared interests', goals: 'Goals that fit', time: 'Free at the same time',
};
/** What each signal can add, out of 100. */
const WEIGHTS: Record<'ask' | 'surprise', Record<SignalKey, number>> = {
  ask: { ask: 20, both: 10, role: 15, intent: 20, interest: 15, goals: 10, time: 10 },
  surprise: { ask: 5, both: 5, role: 10, intent: 25, interest: 25, goals: 15, time: 15 },
};
export const MODES = {
  ask: 'Both asked for someone who fits what they need, so asks and offers count most.',
  surprise: 'One of them chose “surprise me”, so shared intent and interests count most.',
} as const;

/** How strong it is, 0 to 100; where it came from; and what it was. */
type Signal = [pct: number, from: 'told' | 'did', what: string];
type Side = { name: string; asks: string; offers: string; /** Where this match stands among theirs. */ rank: number };
export type Proposal = {
  id: string;
  a: Side;
  b: Side;
  /** What both of them would read. */
  why: string;
  mode: keyof typeof WEIGHTS;
  signals: Record<SignalKey, Signal>;
  /** Times they are both free, soonest first. */
  times: string[];
  before: string;
  /** What has changed since it was last looked at. */
  changed?: string;
};
export type Verdict = 'approve' | 'change' | 'reject';
export type MatchDecision = { verdict: Verdict; note: string; reason?: string; time?: string; why?: string };

export const REASONS = [
  'Weak reason to meet', 'One-sided', 'Too alike', 'They already know each other', 'Same company', 'Bad timing', 'Profile too thin', 'Something feels off',
];

const QUEUE: Proposal[] = [
  {
    id: 'm1', mode: 'ask', times: ['2024-10-17T08:00Z', '2024-10-18T08:30Z', '2024-10-22T08:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Eleanor Hughes', asks: 'Seed investors who have stood on a farm', offers: 'What selling hardware to farmers really takes', rank: 1 },
    b: { name: 'Anika Sharma', asks: 'First-time climate founders', offers: 'Seed money, and honest reasons when it’s a no', rank: 2 },
    why: 'Eleanor is putting soil sensors on small farms and is about to raise a seed round. Anika backs first-time founders and follows climate closely. Anika has said the deck is the least of it, which suits a founder who would rather show you a field.',
    signals: {
      ask: [95, 'told', 'Eleanor asks for seed investors. Anika is one.'], both: [85, 'told', 'Anika asks for climate founders. Eleanor is one.'],
      role: [90, 'told', 'A founder raising, and a venture partner.'], intent: [80, 'told', 'Both came to meet people they could work with.'],
      interest: [45, 'told', 'Climate tech, on both profiles.'], goals: [85, 'told', '“Raise a seed round” and “Back ten first-time founders”.'], time: [70, 'told', 'Three evenings or mornings that overlap.'],
    },
  },
  {
    id: 'm2', mode: 'ask', times: ['2024-10-16T22:00Z', '2024-10-18T17:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Lauren Shepard', asks: 'Writers with a first nonfiction book in them', offers: 'An editor’s eye, and a way into publishing', rank: 1 },
    b: { name: 'Theo Lark', asks: 'An editor who can see the shape of a book', offers: 'Essays on attention, already half a collection', rank: 1 },
    why: 'Theo has most of a book of essays on attention. Lauren is looking for three first nonfiction books this year, and spends the day finding the one sentence a book is really about. They would both rather talk about that sentence than about publishing.',
    signals: {
      ask: [100, 'told', 'Lauren asks for first-time authors. Theo is writing a first book.'], both: [95, 'told', 'Theo asks for an editor. Lauren is one.'],
      role: [90, 'told', 'A books editor and an essayist.'], intent: [85, 'told', 'Both came to make something with someone.'],
      interest: [80, 'did', 'Both save essays most weeks, and follow the same two writers.'], goals: [90, 'told', '“Acquire three debut books” and “Publish a collection of essays”.'], time: [65, 'told', 'Two times this week.'],
    },
  },
  {
    id: 'm3', mode: 'ask', times: ['2024-10-18T12:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Xandra Corbel', asks: 'Researchers who can explain what models really do', offers: 'How AI rules get written in three regions', rank: 1 },
    b: { name: 'Daniel Hartmann', asks: 'Policy thinkers for a small salon on AI safety', offers: 'Interpretability, in plain words', rank: 3 },
    why: 'Daniel is bringing researchers and policy thinkers together in New York. Xandra studies how AI rules are written in Shanghai, Brussels and Washington, and explains them to engineers. Each has the half the other is missing.',
    signals: {
      ask: [85, 'told', 'Daniel asks for policy thinkers. Xandra is one.'], both: [90, 'told', 'Xandra asks for researchers. Daniel is one.'],
      role: [80, 'told', 'An AI policy researcher and an AI researcher.'], intent: [85, 'told', 'Both came to learn from the other side of their field.'],
      interest: [55, 'did', 'Both read and save posts about AI safety.'], goals: [80, 'told', '“Brief engineering teams” and “Convene a small salon”.'], time: [40, 'told', 'One time only: morning in New York, evening in Shanghai.'],
    },
  },
  {
    id: 'm4', mode: 'surprise', times: ['2024-10-17T15:00Z', '2024-10-19T14:00Z'], before: 'Suggested in August. Abel was away and it ran out.',
    changed: 'Maya added a goal on Monday: “Publish a field guide to disagreeing well at work.”',
    a: { name: 'Maya Frost', asks: 'People who run rooms where disagreement goes well', offers: 'What silence in a group really means', rank: 1 },
    b: { name: 'Abel Kant', asks: 'New questions for a room of ten', offers: 'Fifty evenings of people arguing well', rank: 2 },
    why: 'Maya is writing a field guide to disagreeing well at work. Abel hosts small salons for people who would rather argue well than agree fast. One studies the thing the other does every week.',
    signals: {
      ask: [60, 'told', 'Maya asks for hosts. Abel is one.'], both: [70, 'told', 'Abel asks for questions. Maya has a guide full of them.'],
      role: [50, 'told', 'A psychologist and a community builder.'], intent: [85, 'did', 'Both stay longest in rooms about how people talk.'],
      interest: [40, 'told', 'Mediation and facilitation sit close together.'], goals: [75, 'told', '“A field guide to disagreeing well” and “Publish the salon playbook”.'], time: [60, 'told', 'Two times this week.'],
    },
  },
  {
    id: 'm5', mode: 'ask', times: ['2024-10-17T17:00Z', '2024-10-21T16:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Marcus Webb', asks: 'A designer who makes money products people trust', offers: 'Two exits, and what one failure taught', rank: 2 },
    b: { name: 'Ana Duarte', asks: 'A gallery in São Paulo, and juniors to mentor', offers: 'Design for trust in money products', rank: 5 },
    why: 'Marcus wants freelancers to be paid in a day. Ana designs money products that feel like a good conversation. They would have plenty to say about why people trust one payment screen and not another.',
    signals: {
      ask: [55, 'told', 'Marcus asks for a designer who knows fintech. Ana does.'], both: [25, 'told', 'Nothing Ana asks for is something Marcus offers.'],
      role: [60, 'told', 'A fintech founder and a product designer.'], intent: [50, 'told', 'Marcus is hiring. Ana came to mentor and to paint.'],
      interest: [45, 'told', 'Fintech, on both profiles.'], goals: [40, 'told', 'Their goals don’t get in each other’s way.'], time: [70, 'told', 'Two times this week and next.'],
    },
  },
  {
    id: 'm6', mode: 'ask', times: ['2024-10-18T21:00Z', '2024-10-22T15:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Jeremy Blunt', asks: 'An editor for a book on positioning', offers: 'Opinions on brands', rank: 1 },
    b: { name: 'Lauren Shepard', asks: 'Writers with a first nonfiction book in them', offers: 'An editor’s eye, and a way into publishing', rank: 6 },
    why: 'Jeremy wants to write a book on brand positioning. Lauren edits nonfiction and is looking for first-time authors.',
    signals: {
      ask: [90, 'told', 'Jeremy asks for an editor. Lauren is one.'], both: [5, 'told', 'Jeremy hasn’t started the book, so there is little for Lauren yet.'],
      role: [35, 'told', 'A marketing strategist and a books editor.'], intent: [15, 'told', 'Jeremy came to promote. Lauren came to read.'],
      interest: [5, 'told', 'No interest in common.'], goals: [20, 'told', '“Write a book on positioning” is Jeremy’s third goal of three.'], time: [90, 'told', 'Two times in the next week, and both are easy hours.'],
    },
  },
  {
    id: 'm7', mode: 'ask', times: ['2024-10-17T14:00Z', '2024-10-21T14:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Monty Wei', asks: 'People who protect their working week', offers: 'Tools for small teams, and how to go independent', rank: 1 },
    b: { name: 'George Tracy', asks: 'Ways to keep a remote team close without more meetings', offers: 'How calm engineering teams are run', rank: 2 },
    why: 'Monty keeps four days a week free of meetings and builds tools for people who hate scheduling. George runs a calm engineering team and wants it close without filling the calendar.',
    signals: {
      ask: [75, 'told', 'George asks how to need fewer meetings. Monty builds for that.'], both: [70, 'told', 'Monty asks for people who protect their week. George does.'],
      role: [80, 'told', 'A software engineer and an engineering manager.'], intent: [70, 'told', 'Both came to trade how they work.'],
      interest: [20, 'did', 'Both save posts about calendars.'], goals: [65, 'told', '“Four meeting-free days” and “Every decision on one page”.'], time: [50, 'told', 'Two afternoons in Frankfurt, mornings in Austin.'],
    },
  },
  {
    id: 'm8', mode: 'ask', times: ['2024-10-16T11:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Priya Nair', asks: 'People who measure whether a model should be trusted', offers: 'Twenty years of medicine, and clinics to test in', rank: 1 },
    b: { name: 'Devito Ramit', asks: 'Somewhere real to test an evaluation kit', offers: 'Fairness metrics, and models that explain themselves', rank: 1 },
    why: 'Priya builds triage tools and is careful about where clinical AI should not be trusted. Devito measures whether a model’s answer was good, not just whether it was clicked. One has the question and the other has a way to test it.',
    signals: {
      ask: [80, 'told', 'Priya asks how to test a model. Devito does it for a living.'], both: [75, 'told', 'Devito asks for a real place to test. Priya has clinics.'],
      role: [70, 'told', 'A healthtech founder and a data scientist.'], intent: [75, 'told', 'Both came to work on something together.'],
      interest: [30, 'did', 'Both save posts about AI that can be questioned.'], goals: [75, 'told', '“200 rural clinics” and “Open-source an evaluation kit”.'], time: [70, 'told', 'One time this week, more next week.'],
    },
  },
  {
    id: 'm9', mode: 'ask', times: ['2024-10-18T08:00Z'], before: 'They haven’t been suggested to each other before.',
    a: { name: 'Remi Falade', asks: 'Writers, for a short book on rooms', offers: 'Thirty years of public buildings', rank: 4 },
    b: { name: 'Anya Kurosawa', asks: 'Craftspeople to interview', offers: 'Naming and positioning', rank: 6 },
    why: 'Remi is writing a short book about rooms. Anya is interviewing craftspeople in Japan. They both care about what to leave out.',
    signals: {
      ask: [30, 'told', 'Anya writes, but not books.'], both: [20, 'told', 'Remi is an architect, not one of the crafts Anya is after.'],
      role: [35, 'told', 'An architect and a brand strategist.'], intent: [40, 'told', 'Both came to write something.'],
      interest: [45, 'told', 'Craft and buildings sit close together.'], goals: [30, 'told', 'Two books that don’t need each other.'], time: [50, 'told', 'One morning in London, evening in Tokyo.'],
    },
  },
];

const store = createStore<Record<string, MatchDecision>>({
  m8: { verdict: 'approve', note: 'Each has exactly what the other is missing. Easy yes.', time: '2024-10-16T11:00Z' },
  m9: { verdict: 'reject', reason: 'Weak reason to meet', note: 'A nice idea, but neither would know what to ask the other.' },
});
export const settle = (id: string, d: MatchDecision) => store.set((s) => ({ ...s, [id]: d }));
export const unsettle = (id: string) => store.set(({ [id]: _gone, ...rest }) => rest);

/** What Solutions is doing about someone, as far as Connections may know: an open report
 *  holds their matches, and a pause takes them out of the queue. Never why, or who said. */
export function useQueue() {
  const { cases, decided, steps } = useCases();
  const settled = store.use();
  const reports = cases.filter((c) => c.kind === 'report');
  const open = new Set(reports.filter((c) => !decided[c.id]).map((c) => c.about));
  const paused = new Set(QUEUE.flatMap((m) => [m.a.name, m.b.name]).filter((n) => onNow(steps, n).some(matchingOff)));
  const has = (s: Set<string>, m: Proposal) => s.has(m.a.name) || s.has(m.b.name);
  const waiting = QUEUE.filter((m) => !settled[m.id]);
  const held = (m: Proposal) => !settled[m.id] && has(open, m);
  const soonest = (x: Proposal, y: Proposal) => Number(held(x)) - Number(held(y)) || x.times[0].localeCompare(y.times[0]);
  return {
    settled,
    held,
    review: waiting.filter((m) => !has(paused, m)).sort(soonest),
    approved: QUEUE.filter((m) => settled[m.id] && settled[m.id].verdict !== 'reject').sort(soonest),
    rejected: QUEUE.filter((m) => settled[m.id]?.verdict === 'reject').sort(soonest),
    /** Left the queue because someone in them is on pause. */
    left: waiting.filter((m) => has(paused, m)).length,
  };
}

/** Each signal, what it added and what it could have, in whole points so they add up. */
export const partsOf = (m: Proposal) =>
  (Object.keys(SIGNALS) as SignalKey[])
    .map((key) => {
      const [pct, from, what] = m.signals[key];
      const most = WEIGHTS[m.mode][key];
      return { key, from, what, most, got: Math.round((pct / 100) * most) };
    })
    .sort((x, y) => y.got - x.got);
export const scoreOf = (m: Proposal) => partsOf(m).reduce((t, x) => t + x.got, 0);
/** The live app's bands. Members only ever see the word. */
export const bandOf = (score: number) => (score >= 60 ? 'High' : score >= 35 ? 'Medium' : 'Low');

/** Worth a second look before saying yes. Worked out from the numbers. */
export function oddOf(m: Proposal): string[] {
  const parts = partsOf(m);
  const all = parts.reduce((t, x) => t + x.got, 0);
  const [top] = parts;
  const both = m.signals.both[0];
  return [
    ...(top.got / all > 0.4 ? [`One signal makes up ${Math.round((top.got / all) * 100)}% of the score: ${SIGNALS[top.key].toLowerCase()}.`] : []),
    ...(both <= 30 ? [`It’s one-sided. ${firstOf(m.b.name)} gets little from it.`] : []),
    ...(m.times.length === 1 ? ['They share only one free time, so there’s nothing to fall back on.'] : []),
  ];
}

const ZONES: Record<string, string> = {
  Dublin: 'Europe/Dublin', 'Hong Kong': 'Asia/Hong_Kong', Boston: 'America/New_York', 'San Francisco': 'America/Los_Angeles', Shanghai: 'Asia/Shanghai',
  'New York': 'America/New_York', Amsterdam: 'Europe/Amsterdam', Toronto: 'America/Toronto', Berlin: 'Europe/Berlin', 'São Paulo': 'America/Sao_Paulo',
  Chicago: 'America/Chicago', Frankfurt: 'Europe/Berlin', Austin: 'America/Chicago', Bengaluru: 'Asia/Kolkata', Singapore: 'Asia/Singapore', London: 'Europe/London', Tokyo: 'Asia/Tokyo',
};
export const cityOf = (name: string) => (personaFor({ name })?.location ?? '').split(',')[0];
const inZone = (iso: string, name: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('en-US', { ...o, timeZone: ZONES[cityOf(name)] ?? 'UTC' });
export const dayOf = (iso: string, name: string) => inZone(iso, name, { weekday: 'short', month: 'short', day: 'numeric' });
export const hourOf = (iso: string, name: string) => inZone(iso, name, { hour: 'numeric', minute: '2-digit' });
/** "9:00 AM in Dublin, 4:00 PM in Hong Kong". */
export const bothHours = (iso: string, m: Proposal) => [m.a, m.b].map((s) => `${hourOf(iso, s.name)} in ${cityOf(s.name)}`).join(', ');
