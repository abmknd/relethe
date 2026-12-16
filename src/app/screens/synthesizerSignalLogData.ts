/**
 * SYNTHESIZER / SIGNAL LOG DATA — `synthesizer / signal log` 1533:28710.
 *
 * The page that answers "what does it think it knows about me, and where did
 * that come from". Every string is the frame's, which matters more here than
 * anywhere else on the surface: this is the audit trail.
 */

/** The three tones a logged signal takes, named for its bucket. */
export type LogTone = 'success' | 'secondary' | 'warning';

/** A run of parts: plain text and `Badge Text` pills. */
export type SignalPart = string | { tag: string };

export type LoggedSignal = {
  parts: SignalPart[];
  tone: LogTone;
  /** The bucket as the meta line names it, which is not the tone's name. */
  kind: string;
  source: string;
  date: string;
};

export type LogMonth = {
  label: string;
  count: number;
  signals: LoggedSignal[];
};

/** `written-badge` in the panel bar — 54 logged across every month. */
export const LOGGED_TOTAL = 54;

/**
 * THE COUNTS ARE THE FRAME'S AND THE LISTS ARE NOT ALL DRAWN. Only "This
 * Month" is open, so September, August and July carry their counts with no
 * entries behind them. Inventing four, six and two signals to fill them
 * would be inventing the audit trail this page exists to show.
 */
export const LOG_MONTHS: LogMonth[] = [
  {
    label: 'This Month',
    count: 6,
    signals: [
      {
        parts: ['Wants to meet more people in the ', { tag: 'SF tech community' }],
        tone: 'success', kind: 'Goal', source: 'Deep session', date: 'Sep 18',
      },
      {
        parts: ['Has been exploring ', { tag: 'responsible AI tools.' }],
        tone: 'secondary', kind: 'Interests', source: 'Deep session', date: 'Sep 18',
      },
      {
        parts: [
          'Avoids conversations centered on ', { tag: 'sexism' }, ' and ',
          { tag: 'conservatist politics' },
        ],
        tone: 'warning', kind: 'Deal-breaker', source: 'Deep session', date: 'Sep 18',
      },
      {
        parts: [
          'Is increasingly interested in ', { tag: 'ethical bio-hacking' }, ' and ',
          { tag: 'early parenthood' },
        ],
        tone: 'secondary', kind: 'Interests', source: 'Deep session', date: 'Sep 18',
      },
      {
        parts: [
          'Now prioritizes connections with ', { tag: 'new parents' }, ' and ',
          { tag: 'Caltech engineering alumni' },
        ],
        tone: 'success', kind: 'Goal', source: 'Deep session', date: 'Sep 18',
      },
      {
        parts: ['Doesn’t want connections that ', { tag: 'dismiss responsible AI' }],
        tone: 'warning', kind: 'Deal-breaker', source: 'Deep session', date: 'Sep 18',
      },
    ],
  },
  { label: 'September', count: 4, signals: [] },
  { label: 'August', count: 6, signals: [] },
  { label: 'July', count: 2, signals: [] },
];

/** A run with blue phrases, the same shape `SETTINGS_TIPS` uses. */
export type ProsePart = string | { link: string };

/** `where-from-card` 1537:42483 — 320x360. */
export const WHERE_FROM = {
  lead: [
    'You said ', { link: '23' }, ' of these outright. The rest we worked out through observation, with ',
    { link: 'your permission' }, '. Anything worked out is yours to take back, anytime.',
  ] as ProsePart[],
  sources: [
    { label: 'Synthesizer', count: 14 },
    { label: 'Engagements', count: 21 },
    { label: 'KYC', count: 9 },
    { label: 'Public profiles', count: 10 },
  ],
  action: 'Download signal log',
};

/** `how-connect-card` 1537:42564 — 320x828, "Your track record". */
export const TRACK_RECORD = {
  verdict: 'Strong',
  summary:
    'Your taste is top-notch. But you cast a net too small and in a zone that has more to offer. Your deal-breakers are strict, so good people get blocked over one word. So you keep meeting people who are almost right but “almost” usually doesn’t turn into a second meetup you’re excited for.',
  sections: [
    {
      label: 'What’s working',
      body: [
        'Your several niche ', { link: 'interests' },
        ' put you in front of people this month in ways broad tags never would have. Was instrumental in you meeting ',
        { link: '3 matches you rated highly.' },
      ] as ProsePart[],
      updated: 'Today',
      from: 'Session & Ratings',
    },
    {
      label: 'What needs work',
      body: [
        'Your ', { link: 'goals' },
        ' are broad enough to surface people, but too vague to rank them. Narrowing from ‘SF tech community’ to a specific role or stage would sharpen your next ',
        { link: '5 introductions' }, '.',
      ] as ProsePart[],
      updated: 'Today',
      from: 'Session & Goals',
    },
    {
      label: 'What’s not working',
      body: [
        'Your ', { link: 'deal breakers' },
        ' are filtering out too aggressively this month. You’ve missed ', { link: '4 potential matches' },
        ' who aligned on goals but tripped a breaker on phrasing alone.',
      ] as ProsePart[],
      updated: 'Today',
      from: 'Session & Matching',
    },
  ],
  note: 'An overview of what your matching track-record and signal log say about you.',
};
