import type { AvatarName } from '../../assets/avatars';

/**
 * SYNTHESIZER DATA — the copy on `synthesizer / synthesizer` 1361:28066.
 *
 * Split off `synthesizer.tsx` for the fast-refresh boundary, the same reason
 * `settingsData.ts` and `profileData.ts` exist.
 *
 * Every string here is the frame's. The synthesizer is the one surface where
 * invented copy would actually mislead: the whole page is a readout of what
 * the system believes about you, so a plausible-sounding line that nobody
 * wrote is a claim the product is making on its own.
 */

/** The six rows of `Sidebar` 1334:39859 at `Type=synthesizer`, in file order. */
export const SYNTHESIZER_TABS = [
  'Synthesizer', 'Goals', 'Interests', 'Ice breakers', 'Signal log', 'Subscription',
] as const;

export type SynthesizerTab = (typeof SYNTHESIZER_TABS)[number];

/** Which frame each unbuilt tab is waiting on, so a placeholder names it. */
export const SYNTHESIZER_NODE: Record<SynthesizerTab, string> = {
  Synthesizer: '1361:28066',
  Goals: '1449:32091, with an edit state at 1475:77739',
  Interests: '1477:79990 and 1499:92477, both "interests / opened"',
  'Ice breakers': '1510:35903, with an edit state at 1526:45868',
  'Signal log': '1533:28710',
  Subscription: '1545:51381, with a second at 1570:29603',
};

/** `prompt-container` 1384:39539 — the question and its four `Chip` answers. */
export const PROMPT = {
  count: '4 questions',
  /** `prompt-type` 1384:39537 — which bucket this session is filling. */
  topic: 'Goals',
  question: 'Right now, what kind of connection matters most?',
  answers: [
    'People in SF tech community',
    'I just need people to talk to',
    'People who just started a family',
    'Caltech engineering alums',
  ],
  placeholder: 'In your own words...',
} as const;

/**
 * WHAT A SESSION CAN ASK ABOUT (the owner's sketch, audit item 23). The
 * `Goals` pill in the session strip opens these three, each in its log
 * stack's tone, with where it stands; Synthesizer starts on whichever is
 * thinnest, and picking another asks about that instead. Goals is the
 * frame's own question; the other two are written from Elena's logs.
 */
export const PROMPT_TOPICS = [
  {
    topic: 'Goals',
    tone: 'success',
    status: 'Last updated in July',
    question: PROMPT.question,
    answers: PROMPT.answers,
  },
  {
    topic: 'Interests',
    tone: 'secondary',
    status: 'Four picked up, none confirmed',
    question: 'What have you been pulled toward lately?',
    answers: [
      'Responsible AI tools',
      'Ethical bio-hacking',
      'Early parenthood',
      'Something else entirely',
    ],
  },
  {
    topic: 'Deal breakers',
    tone: 'warning',
    status: 'Eight on file, all current',
    question: 'What kind of conversation would you rather skip?',
    answers: [
      'Transactional networking',
      'People who dismiss responsible AI',
      'Recruiters and pitches',
      'Nothing, I am open',
    ],
  },
] as const;

/**
 * One line of a `signal-list`, as the frame builds it: a run of plain text and
 * `Badge Text` pills rather than a sentence with markup in it.
 *
 * A plain string is text; `{ tag }` is a pill in the stack's own tone.
 */
export type SignalPart = string | { tag: string };

/** The three tones a `log-stack` takes, named for the token set each uses. */
export type LogTone = 'success' | 'secondary' | 'warning';

export type LogStack = {
  label: string;
  tone: LogTone;
  lines: SignalPart[][];
};

/**
 * `signal-logs` 1385:39928 — "Today's log", three stacks at 193 / 193 / 164.
 *
 * NOTE THE INK FLIP ON THE LAST STACK. The GOALS and INTERESTS lines are
 * `text/default/subtle`; DEAL BREAKERS is `text/default/caption`, which is a
 * step darker. It is the file's own and is transcribed rather than evened out.
 */
export const LOG_STACKS: LogStack[] = [
  {
    label: 'GOALS',
    tone: 'success',
    lines: [
      ['Wants to meet more people in the ', { tag: 'SF tech community' }],
      [
        'Now prioritizes connections with ', { tag: 'new parents' }, ' and ',
        { tag: 'Caltech engineering alumni' },
      ],
    ],
  },
  {
    label: 'INTERESTS',
    tone: 'secondary',
    lines: [
      ['Has been exploring ', { tag: 'responsible AI tools.' }],
      [
        'Is increasingly interested in ', { tag: 'ethical bio-hacking' }, ' and ',
        { tag: 'early parenthood' },
      ],
    ],
  },
  {
    label: 'DEAL BREAKERS',
    tone: 'warning',
    lines: [
      ['Avoids conversations centered on ', { tag: 'transactional networking' }],
      ['Doesn’t want connections that ', { tag: 'dismiss responsible AI' }],
    ],
  },
];

/**
 * `task-rows` 1399:41914 — "Your cohort". Seven signals with a delta each,
 * the sign deciding both the dot and the pill:
 *
 *     negative   warning   #fff7f2 behind `text/warning/default-hover`
 *     positive   success   #f2fef3 behind `text/success/deep`
 *
 * `Ethical bio-hacking` is positive but its dot is SECONDARY, not success.
 * That tracks the INTERESTS stack above, which is the secondary tone, so the
 * dot says which bucket the signal came from while the pill says which way it
 * moved. Two different facts, two different colours, and the file is
 * consistent about it.
 */
export type CohortSignal = { label: string; delta: string; dot: LogTone };

export const COHORT = {
  total: '28 added',
  lead: '28 people',
  rest: ' in total are aligned to be matched with you. Meetings get drawn from here, one to five at a time.',
  signals: [
    { label: 'Dismiss responsible AI', delta: '-29', dot: 'warning' },
    { label: 'Recruiters, agency pitches', delta: '-24', dot: 'warning' },
    { label: 'SF tech community', delta: '+17', dot: 'success' },
    { label: 'Technical co-founder, AI/ML engineer', delta: '+15', dot: 'success' },
    { label: 'New parents, Caltech engineering', delta: '+12', dot: 'success' },
    { label: 'Transactional networking', delta: '-9', dot: 'warning' },
    { label: 'Ethical bio-hacking', delta: '+7', dot: 'secondary' },
  ] as CohortSignal[],
};

/**
 * `flash-intro` 1391:40148 — two `signal-banner` cards.
 *
 * `body` is the same run-of-parts shape the log uses, except the pills here
 * are `Chip` 863:4134 in `surface/primary/subtle` rather than `Badge Text`:
 * a name chip carries the person's avatar and initials, a role chip does not.
 */
/**
 * `signal` 1394:40392 is a wrapping row of SEPARATE text nodes, one of which
 * carries `flex-1 min-w-[264px]` where the rest are `shrink-0 max-w-[264px]`,
 * which is how the frame pins its own line breaks. That structure was tried
 * here and is NOT reproduced: a 264 minimum inside a 262 content box forces
 * the segment onto a line of its own and ran each card to 191 against the
 * frame's 185, and relaxing the minimum let it wrap word by word at 241. One
 * run of text lands at 183, so that is what this is. The panel measures 466
 * against 470 as a result — 2 per card of font-metric drift between Figma and
 * the browser, left visible rather than padded out.
 */
export type IntroPart = string | { chip: string } | { person: string; initials: string; avatar: AvatarName };

export type FlashIntro = {
  id: string;
  body: IntroPart[];
  confidence: string;
};

export const FLASH_INTROS: FlashIntro[] = [
  {
    id: 'anya-kurosawa',
    body: [
      'Introducing ',
      { person: 'Anya Kurosawa', initials: 'AK', avatar: 'anya-kurosawa' },
      ' a ',
      { chip: 'Business Analyst' },
      ' focused on clear decision-making and responsible AI tools.',
    ],
    confidence: 'High confidence',
  },
  {
    id: 'daniel-hartmann',
    body: [
      'Introducing ',
      { person: 'Daniel Hartmann', initials: 'DH', avatar: 'daniel-hartmann' },
      ' an ',
      { chip: 'AI Researcher' },
      ' learning Ethical Bio-hacking. He is two years into being a parent.',
    ],
    confidence: 'High confidence',
  },
];
