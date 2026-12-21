import { createStore } from './store';
import { FLASH_INTROS, LOG_STACKS, type FlashIntro, type LogStack } from './synthesizerData';
import { GOALS, OBJECTIVES, SYNTHESIZED } from './synthesizerGoalsData';
import { INTERESTS, INTEREST_CAP, allTags, type Interest } from './synthesizerInterestsData';

/**
 * WHAT YOU CHANGED ON THE SYNTHESIZER THIS SESSION. Each page's middle column
 * and its aside read the same value here, so a picked interest shows in the
 * log beside it and an insight you keep lands in Objectives.
 */
export const objectives = createStore<string[]>(OBJECTIVES);
export const insights = createStore(SYNTHESIZED);
export const intros = createStore<FlashIntro[]>(FLASH_INTROS);
export const todaysLog = createStore<LogStack[]>(LOG_STACKS);
/** Tags you edited on a goal, by its title. */
export const goalTags = createStore<Record<string, string[]>>(
  Object.fromEntries(GOALS.map((g) => [g.title, g.tags])),
);

/** Your answer, in your own words, under the topic it was asked about. */
export const answer = (topic: string, text: string) =>
  todaysLog.set((stacks) =>
    stacks.map((s) => (s.label === topic.toUpperCase() ? { ...s, lines: [['You said ', { tag: text }], ...s.lines] } : s)),
  );

// ---------------------------------------------------------------- interests

export const interests = createStore<Interest[]>(INTERESTS);
export const interestsLeft = (rows: Interest[]) => INTEREST_CAP - allTags(rows).length;

type Topic = Interest['topics'][number];
const eachTopic = (change: (t: Topic) => Topic) =>
  interests.set((rows) => rows.map((r) => ({ ...r, topics: [change(r.topics[0]), change(r.topics[1])] })));

export const pickInterest = (label: string, word: string) =>
  eachTopic((t) => (t.label === label && !t.picked.includes(word) ? { ...t, picked: [...t.picked, word] } : t));

export const addInterest = (label: string, word: string) =>
  eachTopic((t) => {
    if (t.label !== label) return t;
    /* Typing a word the list already offers picks that one. */
    const known = t.options.find((o) => o.toLowerCase() === word.toLowerCase());
    if (known) return t.picked.includes(known) ? t : { ...t, picked: [...t.picked, known] };
    return t.added.some((a) => a.toLowerCase() === word.toLowerCase()) ? t : { ...t, added: [...t.added, word] };
  });

/** Off everywhere it is, whether picked or typed in. */
export const dropInterest = (word: string) =>
  eachTopic((t) => ({ ...t, picked: t.picked.filter((x) => x !== word), added: t.added.filter((x) => x !== word) }));

/** A topic back as it stood: CANCEL in its editor. */
export const restoreTopic = (before: Topic) => eachTopic((t) => (t.label === before.label ? before : t));
