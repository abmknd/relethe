import type { HouseLine } from './roomsSeed';

/** THE SAMPLE CONVERSATION in a salon that is on: who speaks, what the captions
 *  say. How long each takes is `captions.ts`. What is said follows whoever has the screen (owner's
 *  design, 2026-12-27). */
export type Turn = [who: string, line: string];
type Script = {
  talk: Turn[];
  /** Said while you share your screen, and while someone else does. */
  yours: Turn[];
  shown: Turn[];
  /** Who presents, and who puts a hand up a little way in. */
  presenter: string;
  hand: string;
  chat: Pick<HouseLine, 'who' | 'text'>[];
  /** A line that comes in once you are there. */
  later: Pick<HouseLine, 'who' | 'text'>;
};

export const SALON_TALK: Record<string, Script> = {
  'portfolio-review': {
    talk: [
      ['Anya Kurosawa', 'I kept the bad layer names. That is the honest part of the file.'],
      ['Theo Lark', 'So which part would you redo first?'],
      ['Anya Kurosawa', 'The empty state. I drew it last, and you can tell.'],
      ['River Castellano', 'Ours still says lorem ipsum. In production.'],
      ['Ana Duarte', 'Marcus, you are next. Open the real file, please.'],
    ],
    shown: [
      ['Marcus Jin', 'It is not a portfolio. It is why I design the way I do.'],
      ['Theo Lark', 'I think a book counts as a slide, Marcus.'],
      ['Marcus Jin', 'Read the yellow part. That is every brief I ever got.'],
      ['Anya Kurosawa', 'A deception on the part of grammar. Yes.'],
    ],
    yours: [
      ['Anya Kurosawa', 'So this is the book behind the whole portfolio?'],
      ['Theo Lark', 'I think a book counts as a slide.'],
      ['Ana Duarte', 'Read us the yellow part, please.'],
      ['River Castellano', 'A deception on the part of grammar. That is our homepage.'],
    ],
    presenter: 'Marcus Jin',
    hand: 'Clara Tanaka',
    chat: [
      { who: 'Clara Tanaka', text: 'Can we see the version before this one?' },
      { who: 'Noah Weber', text: 'The layer names are sending me.' },
      { who: 'Theo Lark', text: 'Marcus after this.' },
    ],
    later: { who: 'Theo Lark', text: 'I have been waiting for that file.' },
  },
};
