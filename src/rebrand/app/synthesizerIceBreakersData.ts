import type { AvatarName } from '../../assets/avatars';
import type { Goal } from './synthesizerGoalsData';

/**
 * SYNTHESIZER / ICE BREAKERS DATA — `synthesizer / ice breakers` 1510:35903.
 *
 * An ice-breaker is a `Goal` with one tag instead of several, which is why it
 * reuses that type: the row component is the same and the only difference is
 * the cap. The frame's `Hint` says 1/1 on the open editor, so one answer each
 * is the rule rather than a coincidence of this screen.
 */

export type IceBreaker = Goal & {
  n: number;
  /** The answer as the match-preview card quotes it, which is the tag written
   *  out rather than a second piece of copy. */
  answer: string;
};

/** `written-badge` 1519:30015 — three written against a cap of five. */
export const WRITTEN = { written: 3, cap: 5 };

export const ICE_BREAKERS: IceBreaker[] = [
  {
    n: 1,
    title: 'Ask me about',
    tags: ['Building a matching engine that does not behave like a feed'],
    prompt: 'Ask me about',
    answer: 'Design ethics, systems thinking, or what architecture can teach us about communities.',
  },
  {
    n: 2,
    title: 'Top of mind for me',
    tags: ['Whether to hire an engineer before the raise or after it'],
    prompt: 'Top of mind for me',
    answer: 'How to build a community of ambitious builders and thinkers around AI alignment.',
  },
  {
    n: 3,
    title: 'I changed my mind about',
    tags: ['Remote-first hiring'],
    prompt: 'I changed my mind about',
    answer: 'Effective altruism. I still value its questions, but I’m less certain about its answers.',
  },
];

/**
 * Whose profile the preview is showing — yours. It is the same person
 * `PROFILE_MINE` describes, named here rather than imported so the preview
 * card does not pull a whole profile record in for an avatar and a handle.
 */
export const MATCH_PREVIEW: { name: string; handle: string; avatar: AvatarName } = {
  name: 'Elena Voss',
  handle: '@elenavoss',
  avatar: 'elena-voss',
};

/**
 * THE PROMPT PICKER — `synthesizer / ice breakers / edit` 1526:45868, read off
 * `rebrand-screens/synthesizer/ice breakers/edit.png`. Five prompts, each with
 * the example answer the frame shows as its field's placeholder. Both are the
 * frame's words.
 */
export const PROMPTS: { prompt: string; example: string }[] = [
  { prompt: 'Something I just learned', example: 'Recursive reinforcement' },
  { prompt: 'My side project', example: 'Remote site-seeing app' },
  { prompt: 'I could talk for an hour about', example: 'Dinosaurs' },
  { prompt: 'The last thing that surprised me', example: 'Dolphins dream' },
  { prompt: 'I am usually the person who', example: 'Never gives up' },
];
