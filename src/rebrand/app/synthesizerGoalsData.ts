/**
 * SYNTHESIZER / GOALS DATA — the copy on `synthesizer / goals` 1449:32091.
 *
 * Split from `synthesizerGoals.tsx` for the fast-refresh boundary, like the
 * other data modules. Every string is the frame's, for the reason given in
 * `synthesizerData.ts`: this surface is a readout of what the system believes
 * about you, so copy nobody wrote is a claim the product makes on its own.
 */

export type Goal = {
  title: string;
  /** `Badge Text` at `Type=outlined`, which is DASHED — see `GoalTag`. */
  tags: string[];
  /** The question the editor asks when the row is opened. */
  prompt: string;
};

/** `goals-stack` 1449:32179 — three rows, the first drawn open. */
export const GOALS: Goal[] = [
  {
    title: 'Find a co-founder',
    tags: ['Technical depth I do not have', 'Has shipped a product'],
    prompt: 'What are you looking for in a co-founder?',
  },
  {
    title: 'Build in public',
    tags: ['Get feedback on my product', 'Grow distribution'],
    prompt: 'What are you looking for in building in public?',
  },
  {
    title: 'Meeting interesting people',
    tags: ['Have insightful convos', 'Spark new interests'],
    prompt: 'What are you looking for in meeting interesting people?',
  },
];

/**
 * The three ACTIVE objectives. ARCHIVED reads 4 on the frame and the archive
 * itself is not drawn, so the count is the file's and the list behind it is
 * not invented to match.
 */
export const OBJECTIVES: string[] = [
  'Talk to six new people every week, even the weeks I do not feel like it.',
  'Find a technical co-founder before the year is out.',
  'Meet three people who have priced a marketplace and lived to tell it.',
];

/** A run of parts: plain text and `Badge Text` pills, the shape the
 *  synthesizer log uses. */
export type SignalPart = string | { tag: string };

/**
 * `task-rows` 1449:32228 — "Synthesized", the insights waiting on a decision.
 *
 * The header says 3 new and the frame draws TWO. That is the file's own and
 * the count is transcribed rather than made to agree with the list, which is
 * the same call taken on the ARCHIVED count above.
 */
export const SYNTHESIZED: { session: string; parts: SignalPart[] }[] = [
  {
    session: 'Sep 17',
    parts: ['Wants to meet more people in the ', { tag: 'SF tech community' }],
  },
  {
    session: 'Sep 17',
    parts: [
      'Prioritize connections with ', { tag: 'new parents' }, ' and ',
      { tag: 'Caltech engineering alums' },
    ],
  },
];
