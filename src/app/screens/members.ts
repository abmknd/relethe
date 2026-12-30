import { useCases, type Case, type Decision, type Step } from './casesStore';
import { dayAt, dayName, TODAY } from './demoDays';
import { PERSONAS } from './personas';
import { matchingOff, onNow, overName, stepName } from './standing';
import { createStore } from './store';

/**
 * WHAT WE KNOW ABOUT EACH MEMBER (Notion, "Admin"; 2026-12-30): their calls, and their
 * trust history, a dated list of what happened. Nobody types in a trust number: calls
 * kept and missed are counted from the list. A line is never edited or removed. A mistake
 * is put right by adding a line that corrects it, and the first one stops counting.
 *
 * Every call is written once and read by both people in it, so two files can't disagree.
 */
export const MISSES = 3;
export const MEMBERS = Object.values(PERSONAS).map((p) => p!.name).sort((a, b) => a.localeCompare(b));

type Call = { on: string; a: string; b: string; missedBy?: string };
const met = (on: string, a: string, b: string): Call => ({ on: `2024-${on}`, a, b });
const missed = (on: string, a: string, b: string): Call => ({ ...met(on, a, b), missedBy: a });
const CALLS: Call[] = [
  met('09-04', 'Remi Falade', 'Ana Duarte'), met('09-05', 'Maya Frost', 'Eleanor Hughes'), met('09-06', 'Monty Wei', 'Iris Morrow'),
  met('09-09', 'Remi Falade', 'Theo Lark'), met('09-10', 'Kai Shore', 'Sofia Mendes'), met('09-11', 'Maya Frost', 'Lauren Shepard'),
  met('09-12', 'Remi Falade', 'Iris Morrow'), met('09-13', 'Monty Wei', 'Marcus Webb'), met('09-16', 'Maya Frost', 'River Castellano'),
  met('09-16', 'Remi Falade', 'Xandra Corbel'), met('09-17', 'Kai Shore', 'Devito Ramit'), met('09-18', 'Theo Lark', 'Daniel Hartmann'),
  met('09-19', 'Remi Falade', 'Lauren Shepard'), met('09-20', 'Maya Frost', 'Sofia Mendes'), met('09-23', 'Remi Falade', 'Daniel Hartmann'),
  met('09-24', 'Monty Wei', 'Devito Ramit'), missed('09-25', 'Kai Shore', 'Ana Duarte'), met('09-25', 'Maya Frost', 'Iris Morrow'),
  met('09-26', 'Remi Falade', 'River Castellano'), met('09-27', 'Anika Sharma', 'Priya Nair'), met('09-30', 'Remi Falade', 'Marcus Jin'),
  met('09-30', 'Maya Frost', 'Xandra Corbel'), met('10-01', 'Kai Shore', 'Marcus Jin'), met('10-02', 'Elena Voss', 'Nadia El-Amin'),
  met('10-02', 'Remi Falade', 'Priya Nair'), met('10-03', 'Jeremy Blunt', 'Marcus Webb'), met('10-03', 'Maya Frost', 'Anika Sharma'),
  missed('10-04', 'Jeremy Blunt', 'Anya Kurosawa'), met('10-04', 'Monty Wei', 'Kai Shore'), met('10-07', 'Remi Falade', 'Eleanor Hughes'),
  met('10-07', 'Maya Frost', 'Ana Duarte'), missed('10-08', 'Kai Shore', 'George Tracy'), met('10-08', 'Monty Wei', 'Anya Kurosawa'),
  met('10-09', 'Remi Falade', 'Devito Ramit'), met('10-09', 'Maya Frost', 'Daniel Hartmann'), met('10-10', 'Elena Voss', 'Abel Kant'),
  met('10-11', 'Remi Falade', 'Abel Kant'), met('10-11', 'George Tracy', 'Jeremy Blunt'), missed('10-13', 'Remi Falade', 'George Tracy'),
  met('10-14', 'Priya Nair', 'Monty Wei'), missed('10-15', 'Maya Frost', 'Theo Lark'), missed('10-15', 'Kai Shore', 'Nadia El-Amin'),
];
/** Calls that are booked, as Upcoming has them. */
export const BOOKED: Call[] = [
  met('10-16', 'Elena Voss', 'Iris Morrow'), met('10-17', 'Elena Voss', 'Theo Lark'), met('10-18', 'Elena Voss', 'Daniel Hartmann'), met('10-18', 'Elena Voss', 'Marcus Jin'),
];

export type Line = {
  id: string;
  on: string;
  what: string;
  /** For Solutions alone. */
  why?: string;
  /** Comes from a case: Connections never sees it. */
  private?: boolean;
  /** What Connections reads in its place. */
  plain?: string;
  /** Can be put right. */
  can?: boolean;
  /** Is one of the calls behind the numbers. */
  counts?: boolean;
  corrected?: boolean;
};
export type CallRow = { with: string; on: string; how: 'met' | 'missed' | 'waited' | 'cleared' | 'booked' | 'off' };

/** From before the cases that are open now. */
const EARLIER: Record<string, Line[]> = {
  'Monty Wei': [{ id: 'e1', on: '2024-10-03', what: 'A report was looked at. Nothing to act on', why: 'One short message, and no link in it.', private: true, can: true }],
  'Kai Shore': [
    { id: 'e2', on: '2024-09-26', what: 'Disputed the missed call with Ana Duarte. It counts', why: 'Kai never opened the waiting room.', private: true, can: true },
    { id: 'e3', on: '2024-10-09', what: 'Disputed the missed call with George Tracy. It counts', why: 'The move was asked for after the call had started.', private: true, can: true },
  ],
};

/** Lines added to put another one right: whose file, which line, and why. */
const fixes = createStore<{ who: string; line: string; what: string; why: string }[]>([]);
export const correct = (who: string, l: Line, why: string) => fixes.set((all) => [...all, { who, line: l.id, what: l.what, why }]);
export const uncorrect = (who: string, line: string) => fixes.set((all) => all.filter((f) => f.who !== who || f.line !== line));

function fromCase(c: Case, d: Decision | undefined, who: string): Line[] {
  const said = d && dayAt(d.at);
  if (c.kind === 'missed') {
    if (c.by !== who) return [];
    return [
      { id: `${c.id}-in`, on: dayAt(c.at), what: `Disputed the missed call with ${c.about}`, why: `${c.why}.`, private: true },
      ...(d && said ? [d.verdict === 'clear'
        ? { id: `${c.id}-out`, on: said, what: `The missed call with ${c.about} was taken off`, why: d.note }
        : { id: `${c.id}-out`, on: said, what: `We looked again. The missed call with ${c.about} counts`, why: d.note, private: true }] : []),
    ];
  }
  if (c.kind === 'appeal') {
    if (c.by !== who) return [];
    return [
      { id: `${c.id}-in`, on: dayAt(c.at), what: 'Appealed', why: `${c.why}.`, private: true },
      ...(d && said && d.verdict === 'keep' ? [{ id: `${c.id}-out`, on: said, what: 'We looked again. It stays as it is', why: d.note, private: true }] : []),
    ];
  }
  if (c.about !== who) return [];
  return [
    { id: `${c.id}-in`, on: dayAt(c.at), what: `Reported: ${c.why.toLowerCase()}`, why: `By ${c.by}.`, private: true },
    /* What we did about it is a step, and says so itself. */
    ...(d && said && d.verdict === 'nothing' ? [{ id: `${c.id}-out`, on: said, what: 'The report was looked at. Nothing to act on', why: d.note, private: true, can: true }] : []),
  ];
}
/** A step, and what became of it. Connections hears about matching, and no more. */
function fromStep(s: Step): Line[] {
  const off = matchingOff(s);
  return [
    { id: s.id, on: dayAt(s.at), what: stepName({ ...s, forGood: undefined }, s.until), why: s.why, ...(off ? { plain: 'Matching paused' } : { private: true }) },
    ...(s.shorter ? [{ id: `${s.id}-less`, on: dayAt(s.shorter.at), what: `It ends sooner, on ${dayName(s.shorter.to)}`, why: s.shorter.why, private: true }] : []),
    ...(s.forGood === 'yes' ? [{ id: `${s.id}-good`, on: TODAY, what: 'The owner suspended them for good', private: true }] : []),
    ...(s.over ? [{ id: `${s.id}-over`, on: dayAt(s.over.at), what: `${overName(s)}${s.over.appeal ? ', on appeal' : ''}`, why: s.over.why, ...(off ? { plain: 'Matching allowed again' } : { private: true }) }] : []),
  ];
}

export type Member = ReturnType<ReturnType<typeof useMembers>>;
/** Reads one member's file. */
export function useMembers() {
  const { cases, decided, steps } = useCases();
  const fixed = fixes.use();
  return (who: string) => {
    const mine = fixed.filter((f) => f.who === who);
    const off = new Set(mine.map((f) => f.line));
    const theirs = cases.filter((c) => c.by === who || c.about === who);
    const cleared = (x: Call) => cases.some((c) => c.kind === 'missed' && c.by === x.missedBy && [x.a, x.b].includes(c.about) && decided[c.id]?.verdict === 'clear');
    /* A missed call disputed from the prototype isn't in our list yet. */
    const filed: Call[] = cases.filter((c) => c.kind === 'missed' && !CALLS.some((x) => x.missedBy === c.by && [x.a, x.b].includes(c.about)))
      .map((c) => ({ on: dayAt(c.at), a: c.by, b: c.about, missedBy: c.by }));

    const lines: Line[] = [];
    const calls: CallRow[] = [];
    let kept = 0;
    let misses = 0;
    let ever = 0;
    [...CALLS, ...filed].filter((x) => x.a === who || x.b === who).forEach((x) => {
      const other = x.a === who ? x.b : x.a;
      const id = `${x.on}-${other}`;
      const line = (what: string) => lines.push({ id, on: x.on, what, can: true, counts: true });
      const live = !off.has(id);
      if (!x.missedBy) {
        line(`Kept the call with ${other}`);
        kept += Number(live);
      } else if (x.missedBy !== who) {
        line(`Came to the call with ${other}, who missed it`);
        kept += Number(live);
      } else {
        line(`Missed the call with ${other}`);
        if (live && !cleared(x)) misses += 1;
        ever += 1;
        if (ever === MISSES) lines.push({ id: `${id}-pause`, on: x.on, what: 'Matching paused by itself, after three missed calls' });
      }
      calls.push({ with: other, on: x.on, how: !x.missedBy ? 'met' : cleared(x) || (x.missedBy === who && !live) ? 'cleared' : x.missedBy === who ? 'missed' : 'waited' });
    });
    BOOKED.filter((x) => x.a === who || x.b === who).forEach((x) => calls.push({ with: x.a === who ? x.b : x.a, on: x.on, how: [x.a, x.b].some((n) => onNow(steps, n).some((s) => s.kind === 'suspend')) ? 'off' : 'booked' }));

    lines.push(...(EARLIER[who] ?? []), ...theirs.flatMap((c) => fromCase(c, decided[c.id], who)), ...steps.filter((s) => s.who === who).flatMap(fromStep));
    /* Same day: the later one was added later. Newest first. */
    const dated = lines.map((l, i) => ({ l: { ...l, corrected: off.has(l.id) }, i })).sort((x, y) => y.l.on.localeCompare(x.l.on) || y.i - x.i).map((x) => x.l);
    const fixedLines: Line[] = mine.map((f) => ({ id: `fix-${f.line}`, on: TODAY, what: `Corrected: “${f.what}”`, why: f.why, private: lines.find((l) => l.id === f.line)?.private })).reverse();

    /* The pause happened, so its line stays. Put a miss right and another line lifts it. */
    const lifted: Line[] = ever >= MISSES && misses < MISSES ? [{ id: 'lifted', on: TODAY, what: 'Pause lifted. They’re back under three missed calls' }] : [];

    const on = onNow(steps, who);
    const reports = theirs.filter((c) => c.kind === 'report' && c.about === who);
    return {
      name: who,
      cases: theirs,
      decided,
      history: [...lifted, ...fixedLines, ...dated],
      calls: calls.sort((x, y) => y.on.localeCompare(x.on)),
      kept,
      of: kept + misses,
      misses,
      /** Matching is off, by us or after three missed calls. */
      paused: misses >= MISSES || on.some(matchingOff),
      /** By itself, after three missed calls: theirs to end. */
      byMisses: misses >= MISSES,
      /** The steps that hold right now. */
      on,
      /** A report about them is still open. */
      held: reports.some((c) => !decided[c.id]),
    };
  };
}
