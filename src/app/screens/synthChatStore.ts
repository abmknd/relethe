import type { AvatarName } from '../../assets/avatars';
import { createStore } from './store';

/**
 * THE CHAT WITH SYNTH, from the owner's two screens (2026-12-21): "4
 * questions, Conversational" and "4 questions, Questionnaire".
 *
 * The first two days and Daniel's branch are the screens' own words. What Synth
 * says on the branches the screens do not draw (a lukewarm call, a bad one, a
 * message of your own) is written here, in the same voice, and is listed on the
 * Feedback States spec for the owner's read.
 */
export type SynthPart = string | { link: string };

export type SynthEntry =
  | { kind: 'date'; label: string }
  | { kind: 'person'; name: string; avatar: AvatarName }
  | { kind: 'status'; text: string }
  | { kind: 'you'; text: string; time: string; file?: { name: string; src?: string } }
  | {
      kind: 'synth';
      lines: SynthPart[][];
      time: string;
      /** Two buttons under the last bubble. `lock`: choosing one retires the
       *  other; without it the other stays open to you. */
      choices?: { id: 'confirm' | 'next' | 'bad'; options: [string, string]; picked?: 0 | 1; lock?: boolean };
    }
  /** The four answers and the field, waiting for you. */
  | { kind: 'ask' };

export const LIKED = [
  'I enjoyed it a lot! We’ll likely meet again!',
  'It was nice. But I don’t think we’re a match.',
  'It was boring. Not a good call.',
  'It was bad. Wouldn’t meet again.',
] as const;

const START: SynthEntry[] = [
  { kind: 'date', label: 'July 16' },
  {
    kind: 'synth',
    time: '06:26 AM',
    lines: [['You have 5 scheduled meetings this week and haven’t confirmed any of the meetings.']],
    choices: { id: 'confirm', options: ['Review meetings', 'Confirm all'], picked: 1, lock: true },
  },
  { kind: 'status', text: 'Schedule confirmed. Have a great call!' },
  { kind: 'date', label: 'July 17' },
  { kind: 'person', name: 'Daniel Hartmann', avatar: 'daniel-hartmann' },
  {
    kind: 'synth',
    time: '06:26 AM',
    lines: [['Did you like Daniel? 😀'], ['You met: ', { link: 'Yesterday, 10pm' }]],
  },
  { kind: 'ask' },
];

export const synthThread = createStore<SynthEntry[]>(START);
/** Synth is writing: the three dots. */
export const synthWriting = createStore(false);
export const restartThread = () => synthThread.set(START);

const push = (...entries: SynthEntry[]) => synthThread.set((t) => [...t, ...entries]);

const clock = () =>
  new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

function reply(entry: SynthEntry) {
  synthWriting.set(true);
  window.setTimeout(() => {
    synthWriting.set(false);
    push(entry);
  }, 900);
}

/** One of the four, or your own words. Yours goes up as a bubble in the
 *  question's place, and Synth answers it. */
export function sayLiked(text: string) {
  synthThread.set((t) => t.map((e) => (e.kind === 'ask' ? { kind: 'you', text, time: '07:11 AM' } : e)));
  const heard = ['That’s good to know, Elena. I will take note of that.'];
  if (text === LIKED[0]) {
    reply({
      kind: 'synth',
      time: '10:43 AM',
      lines: [heard, ['I would advise you take it one small step further. Which would you like to do?']],
      choices: { id: 'next', options: ['Re-schedule', 'Endorse him'] },
    });
  } else if (text === LIKED[3]) {
    reply({
      kind: 'synth',
      time: '10:43 AM',
      lines: [
        ['I’m sorry it went that way, Elena. I will take note of that.'],
        ['If he crossed a line, you can disavow him. He’s never told.'],
      ],
      choices: { id: 'bad', options: ['Leave it there', 'Disavow him'], lock: true },
    });
  } else if (text === LIKED[1] || text === LIKED[2]) {
    reply({ kind: 'synth', time: '10:43 AM', lines: [heard, ['I won’t put the two of you together again. He’s never told.']] });
  } else {
    reply({ kind: 'synth', time: '10:43 AM', lines: [heard] });
  }
}

/** Mark which of the two buttons was pressed. */
export const choose = (id: string, picked: 0 | 1) =>
  synthThread.set((t) =>
    t.map((e) => (e.kind === 'synth' && e.choices?.id === id ? { ...e, choices: { ...e.choices, picked } } : e)),
  );

/** You said something with a button, and Synth did it. */
export function done(you: string, line: string) {
  push({ kind: 'you', text: you, time: '07:11 AM' });
  reply({ kind: 'synth', time: '10:43 AM', lines: [[line]] });
}

/** A message typed, spoken or attached. */
export function tellSynth(text: string, file?: { name: string; src?: string }) {
  push({ kind: 'you', text, file, time: clock() });
  reply({ kind: 'synth', time: clock(), lines: [['Noted. I’ll weigh that in your next matches.']] });
}
