/**
 * SYNTHESIZER / GOALS DATA — the copy on `synthesizer / goals` 1449:32091.
 *
 * Split from `synthesizerGoals.tsx` for the fast-refresh boundary, like the
 * other data modules. Every string is the frame's, for the reason given in
 * `synthesizerData.ts`: this surface is a readout of what the system believes
 * about you, so copy nobody wrote is a claim the product makes on its own.
 */

import brainstormWithPeers from '../assets/goals/brainstorm-with-peers.png';
import findACoFounder from '../assets/goals/find-a-co-founder.png';
import buildInPublic from '../assets/goals/build-in-public.png';
import mentorOthers from '../assets/goals/mentor-others.png';
import investInStartups from '../assets/goals/invest-in-startups.png';
import getMentored from '../assets/goals/get-mentored.png';
import meetInterestingPeople from '../assets/goals/meet-interesting-people.png';
import raiseFunding from '../assets/goals/raise-funding.png';
import organizeEvents from '../assets/goals/organize-events.png';
import meetSoulmates from '../assets/goals/meet-soulmates.png';
import expandMyCircle from '../assets/goals/expand-my-circle.png';
import discoverNewHobbies from '../assets/goals/discover-new-hobbies.png';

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
 * THE ICONS ARE LIFTED FROM THE EXPORT, NOT FROM FIGMA. They are hand-drawn
 * illustrations, they are not in `icons.manifest.json`, and on 2026-12-14 the
 * Figma MCP was out of calls. Each is the 72px square (3x of the 24 box) cut
 * from `rebrand-screens/synthesizer/goals/edit.png` at its tile's icon slot
 * and turned into an alpha mask, so the art is the designer's and only the
 * colour is applied in code. Swap for the frame's vectors when Figma can be
 * read again; the file names are the labels, so nothing else changes.
 */
export const GOAL_OPTIONS: { label: string; icon: string }[] = [
  { label: 'Brainstorm with peers', icon: brainstormWithPeers },
  { label: 'Find a co-founder', icon: findACoFounder },
  { label: 'Build in public', icon: buildInPublic },
  { label: 'Mentor others', icon: mentorOthers },
  { label: 'Invest in startups', icon: investInStartups },
  { label: 'Get mentored', icon: getMentored },
  { label: 'Meet interesting people', icon: meetInterestingPeople },
  { label: 'Raise funding', icon: raiseFunding },
  { label: 'Organize events', icon: organizeEvents },
  { label: 'Meet soulmates', icon: meetSoulmates },
  { label: 'Expand my circle', icon: expandMyCircle },
  { label: 'Discover new hobbies', icon: discoverNewHobbies },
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
