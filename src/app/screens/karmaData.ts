/** KARMA: what it is made of, from the owner's draft (2026-12-25). An invite
 *  earns 3 when they sign up and 6 when they first meet; being endorsed earns 10
 *  (owner, 2026-12-28). */
import { createStore } from './store';

export const TIERS = [
  { name: 'Stardust', from: 0, line: 'Where everyone starts.' },
  { name: 'Crescent', from: 50, line: 'Your first contributions have landed.' },
  { name: 'Equinox', from: 250, line: 'You contribute regularly, and people are better off for it.' },
  { name: 'Corona', from: 1000, line: 'Steady contribution, kept up over time.' },
  { name: 'Supernova', from: 3500, line: 'You help hold the network together.' },
  { name: 'Singularity', from: 10000, line: 'Exceptional contribution, over the long run.' },
] as const;

/** `name`: what stands in for the person, when there is nobody to name. */
export type KarmaLine = { on: string; who?: string; name?: string; what: string; points: number; kind?: 'disavowed' | 'endorsed' };

const joined = (on: string, who: string): KarmaLine => ({ on, who, what: 'Signed up from your invite', points: 3 });
const met = (on: string, who: string): KarmaLine => ({ on, who, what: 'Took a first meeting', points: 6 });

export const ENDORSED_KARMA = 10;
export const endorsedYouLine = (on: string, who: string): KarmaLine => ({ on, who, what: 'Endorsed you', points: ENDORSED_KARMA, kind: 'endorsed' });

/** Someone disavowed you. It says so, and never who, or on which day. */
const disavowed = (on: string): KarmaLine => ({ on, name: 'Disavowed', what: 'We never say by whom', points: -3, kind: 'disavowed' });

/** Newest first. */
const KARMA_LOG: KarmaLine[] = [
  endorsedYouLine('2026-12-28', 'Marcus Webb'),
  joined('2026-12-23', 'Devito Ramit'),
  met('2026-12-21', 'Nadia El-Amin'),
  joined('2026-12-12', 'Xandra Corbel'),
  joined('2026-12-04', 'Nadia El-Amin'),
  joined('2026-11-27', 'Anika Sharma'),
  met('2026-11-24', 'Eleanor Hughes'),
  met('2026-11-19', 'Kai Shore'),
  { on: '2026-11-16', name: 'Sign-up reversed', what: 'A second account for someone already here', points: -3 },
  { on: '2026-11-14', name: 'New account', what: 'Signed up from your invite', points: 3 },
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
  met('2026-05-06', 'Iris Morrow'),
  joined('2026-04-14', 'Iris Morrow'),
  met('2026-04-02', 'Daniel Hartmann'),
  met('2026-03-20', 'Maya Frost'),
  met('2026-03-18', 'Anya Kurosawa'),
  met('2026-03-12', 'Sofia Mendes'),
  joined('2026-03-10', 'Daniel Hartmann'),
  met('2026-03-09', 'Theo Lark'),
  joined('2026-03-04', 'Anya Kurosawa'),
  joined('2026-03-02', 'Maya Frost'),
  joined('2026-02-25', 'Sofia Mendes'),
  met('2026-02-24', 'Marcus Jin'),
  met('2026-02-19', 'Remi Falade'),
  joined('2026-02-13', 'Theo Lark'),
  joined('2026-02-11', 'Marcus Jin'),
  joined('2026-02-07', 'Remi Falade'),
  met('2026-02-03', 'Priya Nair'),
  joined('2026-01-21', 'Priya Nair'),
];

/** What it is made of now: an endorsement adds a line. */
export const karmaLog = createStore(KARMA_LOG);

export const sumOf = (list: KarmaLine[]) => list.reduce((t, x) => t + x.points, 0);
