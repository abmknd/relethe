import type { HouseLine } from './roomsSeed';
import type { Turn } from './salonTalk';

/** THE SAMPLE CONVERSATION in a match's call: what they say, what they say while
 *  you share your screen, what they say over their own, and one line in the chat a little way in. */
type Talk = { talk: Turn[]; yours: Turn[]; shown: Turn[]; later: Pick<HouseLine, 'who' | 'text'> };

const SAID: Record<string, { talk: string[]; yours: string[]; shown?: string[]; later: string }> = {
  'Iris Morrow': {
    talk: [
      'Hi. I reread Isaiah Berlin this week, so be warned.',
      'He splits liberty in two: freedom from, and freedom to.',
      'The first asks who’s stopping you. The second asks who’s in charge of you.',
      'An AGI could leave us alone completely and still decide everything that matters.',
      'So is a right still a right if something wiser grants it?',
      'I’d keep the right to choose badly. I think the others rest on it.',
    ],
    yours: [
      'Mill! Berlin argues with this page for half his career.',
      'Now read the yellow part as if an AGI had promised it to us.',
      'If it knows what’s good for me, am I still sovereign?',
    ],
    shown: [
      'This is the page I meant. It’s Mill, a century before Berlin.',
      'Start with the blue part. The whole argument is in there.',
      'Now picture an AGI deciding what counts as harm.',
    ],
    later: 'Two Concepts of Liberty. It began as a lecture, so it’s a quick read.',
  },
  'Theo Lark': {
    talk: [
      'Good to finally talk. I read your page twice.',
      'I used to write about productivity. Now I write about why it fails.',
      'Tell me the version you don’t put on your profile.',
    ],
    yours: ['A book on a call. I like you already.', 'Over his own body and mind. Read that part again?'],
    later: 'The essay I mentioned is the second one on my page.',
  },
  'Marcus Jin': {
    talk: [
      'Morning here. I walked to the river before this.',
      'I bring one question and see if it’s still there at the bridge.',
      'What does your day look like before anyone writes to you?',
    ],
    yours: ['Can you make it a bit bigger?', 'Sovereign is a big word before breakfast.'],
    later: 'I’ll send the photo from this morning.',
  },
};
const ANYONE = {
  talk: ['Good to meet you.', 'What made you say yes to this?', 'Tell me more about that.'],
  yours: ['I can see it.', 'Go back one?'],
  later: 'Glad we did this.',
};

export function matchTalk(who: string): Talk {
  const s: (typeof SAID)[string] = SAID[who] ?? ANYONE;
  const turns = (lines: string[]): Turn[] => lines.map((x) => [who, x]);
  return { talk: turns(s.talk), yours: turns(s.yours), shown: turns(s.shown ?? s.talk), later: { who, text: s.later } };
}
