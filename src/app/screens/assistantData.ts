import type { AvatarName } from '../../assets/avatars';
import { ANSWERS, type Answer } from './supportData';

/**
 * ASSISTANT DATA — what "Ask Relethe" knows, and where it stops.
 *
 * NOT A FIGMA FRAME, and it has no corpus of its own either: it answers out of
 * `ANSWERS` in `supportData.ts`, which is the same set the help centre renders.
 * That is the point of the thing. An answer is written once and two surfaces
 * read it, so the panel can never drift from the page behind it.
 *
 * The matcher and the limits below are the prototype's, ported rather than
 * redesigned, because they are a product decision about what an assistant is
 * allowed to guess at.
 */

/**
 * WHAT IT WILL NOT ANSWER, as stems rather than whole words.
 *
 * A trailing word boundary would let "harassing" and "charges" through to a
 * guessed answer. Over-matching here is safe: the cost of a false catch is a
 * person reading something they did not need to, and the cost of a miss is the
 * assistant improvising about somebody's money, somebody's safety or somebody's
 * account.
 *
 * Three classes, and each is here for a reason the architecture forces:
 * anything needing ACCOUNT DATA (it cannot see your account), anything about
 * CONDUCT (a person reads those, and the reporting flow has the right fields),
 * and anything LEGAL.
 */
export const HANDOFF =
  /(refund|charg|invoic|billing|\bbill\b|cancel|close my account|delete my account|harass|abus|threat|unsafe|creep|impersonat|stalk|report (?:him|her|them|someone|an account)|legal|lawyer|gdpr|police|my account|my data|my match|my signal|banned|ban me|suspend|(?:talk|speak|write) (?:to|with) (?:a |an )?(?:real )?(?:person|human|someone|agent)|(?:real|actual) (?:person|human))/i;

/** Short on purpose: the limit is stated up front, and a long opener pushes
 *  the human route below the fold on first open. */
export const OPENER =
  'Ask how something works. Anything about your own account goes to a person.';

export const HUMAN_LEDE =
  'Tell me what you need and I will get it to a person. If the help centre already answers it, I will show you that first.';

export const HANDOFF_SAY =
  'This one needs a real person. I cannot see your account, and I would rather not guess at it.\nI can pass it along with what you just wrote, or you can file it under Feedback and complaints, where it gets the right fields.';

export const HANDOFF_SENT =
  'Sent. It is in Your tickets now, and the reply comes to your sign-in address.';

export const MISS =
  'I did not find that in the help centre. Try naming the part of the product it touches, or send it to a person below.';

/**
 * The three people the reach row shows.
 *
 * The prototype draws initials in coloured discs; the app has a real cast and
 * an `AvatarStack`, so these are three of the cast rather than three sets of
 * letters. Jonas is not in it, so Kai takes that seat and the line names who
 * is actually pictured.
 */
export const REACH: { name: AvatarName; person: string }[] = [
  { name: 'sofia-mendes', person: 'Sofia Mendes' },
  { name: 'kai-shore', person: 'Kai Shore' },
  { name: 'nadia-el-amin', person: 'Nadia El-Amin' },
];

export const REACH_TITLE = 'Send us a message';
export const REACH_SUB = 'Sofia, Kai and Nadia. Usually within a day.';

/** What it offers before you have asked anything, and what it falls back to
 *  when it has not understood. Both are the prototype's own picks: one from
 *  each group, so the first thing you see is the shape of the corpus. */
export const FIRST_ASKS = ['q1', 'q3', 'q5', 'q8', 'q10'];
export const MISS_ASKS = ['q1', 'q5', 'q10', 'q12'];

export const byId = (id: string) => ANSWERS.find((a) => a.id === id);

/** The flat text of an answer, for matching against. */
const haystack = (a: Answer) =>
  (a.t + ' ' + a.p + ' ' + a.body.flat().map((p) => (typeof p === 'string' ? p : p.link)).join(' '))
    .toLowerCase();

/**
 * WORD OVERLAP, AND A THRESHOLD OF TWO.
 *
 * Words of four letters or more, counted once each against an answer's title
 * and body. One hit is a coincidence — nearly every answer contains "relethe"
 * or "people" — so two is the floor for showing an answer at all, and below it
 * the panel says it did not find anything rather than offering its best guess.
 */
export function match(text: string): Answer | null {
  const words = text.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  let best: Answer | null = null;
  let bestN = 0;
  for (const a of ANSWERS) {
    const hay = haystack(a);
    const n = words.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
    if (n > bestN) {
      bestN = n;
      best = a;
    }
  }
  return bestN >= 2 ? best : null;
}

/** After an answer, up to three more from its own group. */
export const related = (a: Answer) =>
  ANSWERS.filter((x) => x.k === a.k && x.id !== a.id).slice(0, 3);
