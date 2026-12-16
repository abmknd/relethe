/**
 * SYNTHESIZER / GOALS DATA — the copy on `synthesizer / goals` 1449:32091.
 *
 * Split from `synthesizerGoals.tsx` for the fast-refresh boundary, like the
 * other data modules. Every string is the frame's, for the reason given in
 * `synthesizerData.ts`: this surface is a readout of what the system believes
 * about you, so copy nobody wrote is a claim the product makes on its own.
 */

import binoculars from '../../assets/goal-icons/binoculars-black.svg';
import box from '../../assets/goal-icons/box-black.svg';
import briefcase from '../../assets/goal-icons/briefcase-black.svg';
import check from '../../assets/goal-icons/check-black.svg';
import clock from '../../assets/goal-icons/clock-black.svg';
import connect from '../../assets/goal-icons/connect-black.svg';
import contacts from '../../assets/goal-icons/contacts-black.svg';
import house from '../../assets/goal-icons/house-black.svg';
import human from '../../assets/goal-icons/human-black.svg';
import lightbulb from '../../assets/goal-icons/lightbulb-black.svg';
import padlock from '../../assets/goal-icons/padlock-black.svg';
import person from '../../assets/goal-icons/person-black.svg';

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

/*
 * THE TWELVE GOALS `synthesizer / goals / edit` 1475:77739 OFFERS, in the
 * export's reading order, three to a row.
 *
 * THE ICONS ARE THE DESIGNER'S SVGs in `assets/goal-icons`, named for what
 * they draw rather than the goal, so the pairing lives here. Each was matched
 * by eye to its tile in `figma-screens/synthesizer/goals/edit.png`. The
 * export repeats `contacts` on "Expand my circle"; the designer has since
 * drawn `connect` for it. They are the light-mode (`-black`) set and are used
 * as masks, so the tile's ink colours them and dark mode can reuse them.
 */
export const GOAL_OPTIONS: { label: string; icon: string }[] = [
  { label: 'Brainstorm with peers', icon: lightbulb },
  { label: 'Find a co-founder', icon: binoculars },
  { label: 'Build in public', icon: house },
  { label: 'Mentor others', icon: person },
  { label: 'Invest in startups', icon: briefcase },
  { label: 'Get mentored', icon: contacts },
  { label: 'Meet interesting people', icon: human },
  { label: 'Raise funding', icon: check },
  { label: 'Organize events', icon: clock },
  { label: 'Meet soulmates', icon: padlock },
  { label: 'Expand my circle', icon: connect },
  { label: 'Discover new hobbies', icon: box },
];

/**
 * The nine goals the goals frame does not draw a row for. NOT FIGMA COPY:
 * the owner asked on 2026-12-14 for six tags each, written in the voice of
 * the three drawn rows (short, sentence case, either what you want or a trait
 * of the person you want). The prompts follow the drawn rows' pattern.
 */
export const GOAL_DETAILS: Goal[] = [
  {
    title: 'Brainstorm with peers',
    tags: [
      'Pressure-test an idea', 'Someone outside my field', 'Has strong opinions',
      'Get unstuck on a problem', 'Thinks out loud', 'Trade notes regularly',
    ],
    prompt: 'What are you looking for in brainstorming with peers?',
  },
  {
    title: 'Mentor others',
    tags: [
      'Early in their career', 'Pass on what I learned', 'Switching into tech',
      'First-time founders', 'Wants honest feedback', 'Meet once a month',
    ],
    prompt: 'What are you looking for in mentoring others?',
  },
  {
    title: 'Invest in startups',
    tags: [
      'Pre-seed and seed', 'Founders with domain depth', 'Back a mission I care about',
      'Has early traction', 'Write small checks', 'Join a syndicate',
    ],
    prompt: 'What are you looking for in investing in startups?',
  },
  {
    title: 'Get mentored',
    tags: [
      'Been where I want to go', 'Honest about failures', 'Career direction',
      'Help me scale a team', 'Industry I am new to', 'Check in regularly',
    ],
    prompt: 'What are you looking for in getting mentored?',
  },
  {
    title: 'Raise funding',
    tags: [
      'Pre-seed round', 'Angels who add value', 'Warm intros to investors',
      'Has raised before', 'Practice my pitch', 'Understands my market',
    ],
    prompt: 'What are you looking for in raising funding?',
  },
  {
    title: 'Organize events',
    tags: [
      'Co-host a meetup', 'Find speakers', 'Small dinners over big crowds',
      'Has run events before', 'Find a venue', 'Grow a local community',
    ],
    prompt: 'What are you looking for in organizing events?',
  },
  {
    title: 'Meet soulmates',
    tags: [
      'Shares my values', 'Curious about the world', 'Wants something long-term',
      'Makes me laugh', 'Lives nearby', 'Builds things too',
    ],
    prompt: 'What are you looking for in meeting soulmates?',
  },
  {
    title: 'Expand my circle',
    tags: [
      'Outside my industry', 'New to the city', 'Different backgrounds',
      'Friends of friends', 'Meet in person', 'Keep in touch after',
    ],
    prompt: 'What are you looking for in expanding your circle?',
  },
  {
    title: 'Discover new hobbies',
    tags: [
      'Try something hands-on', 'Learn from a beginner', 'Get outdoors more',
      'Creative pursuits', 'Weekend activity partner', 'Spark new interests',
    ],
    prompt: 'What are you looking for in discovering new hobbies?',
  },
];

/** "Pick up to 3." */
export const GOAL_CAP = 3;

/**
 * Which option each written goal row is. The goals page titles the third row
 * "Meeting interesting people" where the picker says "Meet interesting
 * people"; both are the frames' own words, so they are mapped, not merged.
 */
export const GOAL_OPTION_OF: Record<string, string> = {
  'Find a co-founder': 'Find a co-founder',
  'Build in public': 'Build in public',
  'Meeting interesting people': 'Meet interesting people',
};
