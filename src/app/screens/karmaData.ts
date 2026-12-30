/** KARMA: what it is made of, from the owner's draft (2026-12-25). An invite
 *  earns 3 when they sign up and 6 when they first meet; being endorsed earns 10
 *  (owner, 2026-12-28). What each protocol earns is in `karmaProtocols.ts`. */
import { protocol } from './karmaProtocols';
import { createStore } from './store';

export const TIERS = [
  { name: 'Stardust', from: 0, line: 'Where everyone starts.' },
  { name: 'Crescent', from: 50, line: 'Your first contributions have landed.' },
  { name: 'Equinox', from: 250, line: 'People are better off for you.' },
  { name: 'Corona', from: 1000, line: 'Steady contribution, over time.' },
  { name: 'Supernova', from: 3500, line: 'You help hold the network together.' },
  { name: 'Singularity', from: 10000, line: 'Exceptional, over the long run.' },
] as const;

/** ONE KARMIC EVENT. Every point comes from one, and it says what it was for: `id` is the
 *  protocol that earned it, `who` or `name` where it came from, `what` why. `pending`: it
 *  has not happened yet, so it is not in the total. A reversal says its reason. */
export type KarmaLine = { on: string; id?: number; who?: string; name?: string; what: string; points: number; pending?: boolean; kind?: 'disavowed' };

/** A protocol of your own, met: the protocol names it and the reason says how. */
const did = (on: string, id: number, what: string): KarmaLine => ({ on, id, name: protocol(id).title, what, points: protocol(id).karma });

const joined = (on: string, who: string): KarmaLine => ({ on, id: 15, who, what: 'Signed up from your invite', points: 3 });
const met = (on: string, who: string): KarmaLine => ({ on, id: 16, who, what: 'Had their first match call', points: 6 });

export const ENDORSED_KARMA = 10;
export const endorsedYouLine = (on: string, who: string): KarmaLine => ({ on, id: 42, who, what: 'Endorsed you', points: ENDORSED_KARMA });

/** Someone disavowed you. It says so, and never who, or on which day. */
const disavowed = (on: string): KarmaLine => ({ on, name: 'Disavowed', what: 'We never say by whom', points: -3, kind: 'disavowed' });

/** Newest first. */
const KARMA_LOG: KarmaLine[] = [
  endorsedYouLine('2026-12-28', 'Marcus Webb'),
  { on: '2026-12-23', id: 16, who: 'Devito Ramit', what: 'Counts once they’ve had their first call', points: 6, pending: true },
  joined('2026-12-23', 'Devito Ramit'),
  met('2026-12-21', 'Nadia El-Amin'),
  joined('2026-12-12', 'Xandra Corbel'),
  joined('2026-12-04', 'Nadia El-Amin'),
  joined('2026-11-27', 'Anika Sharma'),
  met('2026-11-24', 'Eleanor Hughes'),
  met('2026-11-19', 'Kai Shore'),
  { on: '2026-11-16', id: 15, name: 'Sign-up reversed', what: 'A second account for someone already here', points: -3 },
  { on: '2026-11-14', id: 15, name: 'New account', what: 'Signed up from your invite', points: 3 },
  did('2026-11-10', 19, 'Your first member joined'),
  joined('2026-11-09', 'Kai Shore'),
  joined('2026-10-21', 'Eleanor Hughes'),
  met('2026-10-06', 'Ana Duarte'),
  disavowed('2026-09-28'),
  joined('2026-09-17', 'Ana Duarte'),
  met('2026-09-10', 'River Castellano'),
  joined('2026-08-20', 'River Castellano'),
  met('2026-08-11', 'Marcus Webb'),
  joined('2026-07-15', 'Marcus Webb'),
  met('2026-07-08', 'Lauren Shepard'),
  joined('2026-06-22', 'Lauren Shepard'),
  met('2026-06-04', 'Abel Kant'),
  disavowed('2026-05-29'),
  joined('2026-05-19', 'Abel Kant'),
  did('2026-05-08', 12, 'Three in a row'),
  did('2026-05-08', 8, 'You both joined'),
  met('2026-05-06', 'Iris Morrow'),
  joined('2026-04-14', 'Iris Morrow'),
  met('2026-04-02', 'Daniel Hartmann'),
  met('2026-03-20', 'Maya Frost'),
  met('2026-03-18', 'Anya Kurosawa'),
  did('2026-03-12', 18, 'Sofia was the fifth'),
  met('2026-03-12', 'Sofia Mendes'),
  joined('2026-03-10', 'Daniel Hartmann'),
  met('2026-03-09', 'Theo Lark'),
  joined('2026-03-04', 'Anya Kurosawa'),
  joined('2026-03-02', 'Maya Frost'),
  joined('2026-02-25', 'Sofia Mendes'),
  did('2026-02-24', 17, 'Marcus was the third'),
  met('2026-02-24', 'Marcus Jin'),
  met('2026-02-19', 'Remi Falade'),
  joined('2026-02-13', 'Theo Lark'),
  joined('2026-02-11', 'Marcus Jin'),
  joined('2026-02-07', 'Remi Falade'),
  met('2026-02-03', 'Priya Nair'),
  did('2026-01-30', 9, 'You told us how your first call went'),
  did('2026-01-30', 7, 'You both joined'),
  joined('2026-01-21', 'Priya Nair'),
  did('2026-01-12', 6, 'You chose five times'),
  did('2026-01-12', 5, 'You connected LinkedIn'),
  did('2026-01-12', 4, 'You chose what matters to you'),
  did('2026-01-12', 3, 'Every section is filled in'),
  did('2026-01-12', 2, 'You finished all ten steps'),
  did('2026-01-12', 1, 'Your email is confirmed'),
];

/** A new member's, who has only set up. */
const today = new Date().toLocaleDateString('en-CA');
export const NEW_LOG: KarmaLine[] = KARMA_LOG.filter((x) => x.id && [1, 2, 3, 4, 6].includes(x.id)).map((x) => ({ ...x, on: today }));

/** What it is made of now: an endorsement adds a line. */
export const karmaLog = createStore(KARMA_LOG);

export const sumOf = (list: KarmaLine[]) => list.reduce((t, x) => t + (x.pending ? 0 : x.points), 0);
/** The protocols you have met at least once. */
export const metOf = (list: KarmaLine[]) => new Set(list.filter((x) => x.points > 0 && !x.pending && x.id).map((x) => x.id as number));
/** Two endorsements a month earn, so praise can't outrun what you've done. */
export const ENDORSED_CAP = 2;
export const endorsedThisMonth = (list: KarmaLine[]) => list.filter((x) => x.id === 42 && x.on.startsWith(today.slice(0, 7))).length;
