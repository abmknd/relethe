import type { AvatarName } from '../../assets/avatars';

/**
 * THE UPCOMING SCHEDULE, from `matches / upcoming` 1085:19187.
 *
 * Split out of `upcoming.tsx` so that file exports components only and keeps
 * its fast-refresh boundary, the same reason `messagesData.ts` exists.
 *
 * EVERY STRING HERE IS THE FRAME'S, except the cities, which are the ones on
 * their profiles (2026-12-28), and Daniel's meeting, added to show one they moved.
 * The first three meetings, both date lines per
 * card, the signal copy with its two highlighted spans, the six availability
 * rows and the footer note are transcribed rather than written.
 *
 * TWO OF THE DATES SAY "THU" AND THEY ARE A DAY APART. `oct 17, THU` and
 * `oct 17, thu` are both in the file (1094:11921 and 1094:11995). It is a slip
 * in the design, not a reading error, and it is kept verbatim: silently
 * correcting the copy of a frame we are being measured against is how the
 * build and the file drift apart.
 */

/** Where a meeting stands. The tags are in `meetingTag.tsx`. */
export type MeetState = 'upcoming' | 'next' | 'live' | 'met';

export type Meeting = {
  name: string;
  handle: string;
  avatar: AvatarName;
  verified?: boolean;
  state: 'upcoming' | 'next';
  /** `oct 16, wed` — Regular, `text/default/caption`. */
  day: string;
  /** `7:00 PM (est)` — Medium, `text/default/body`. */
  time: string;
  /** The row and slot of WEEK it sits in. */
  when: { day: string; time: string };
  /** `signal-banner` 1085:19219 — plain strings and highlighted spans. */
  signal: (string | { link: string })[];
  /** What you both like, as the signal says it. */
  shared: string[];
  /** They said they're coming. Moving the meeting asks them again. */
  confirmed?: boolean;
  /** You said you're coming. Moving it yourself says so too. */
  mine?: boolean;
  /** Whoever moved it last. */
  moved?: 'you' | 'them';
  /** `action-buttons` 1094:12139. Only the next meeting carries them. */
  actions?: boolean;
};

export const MEETINGS: Meeting[] = [
  {
    name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', verified: true,
    state: 'next',
    day: 'oct 16, wed', time: '7:00 PM (est)', when: { day: 'WED', time: '7:00 PM' },
    signal: [
      'Meet ', { link: 'Iris' }, ', your next Relethe meeting; based in ', { link: 'Copenhagen' },
      '. You are both interested in Simulation Theory, AGI and Alignment Policies.',
    ],
    shared: ['Simulation Theory', 'AGI', 'Alignment Policies'], confirmed: true,
    actions: true,
  },
  {
    name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', verified: true,
    state: 'upcoming',
    day: 'oct 17, THU', time: '5:00 PM (est)', when: { day: 'THU', time: '5:00 PM' },
    signal: [
      'Meet ', { link: 'Theo' }, ', your upcoming Relethe meeting; based in ', { link: 'San Francisco' },
      '. You are both interested in RPG, Running and Animal Rights.',
    ],
    shared: ['RPG', 'Running', 'Animal Rights'],
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', verified: true,
    state: 'upcoming',
    day: 'oct 18, THU', time: '6:00 PM (est)', when: { day: 'THU', time: '6:00 PM' },
    signal: [
      'Meet ', { link: 'Marcus' }, ', your upcoming Relethe meeting; based in ', { link: 'Lisbon' },
      '. You are both interested in Tennis, Turkish Coffee and Rembrandt.',
    ],
    shared: ['Tennis', 'Turkish Coffee', 'Rembrandt'], moved: 'you', mine: true,
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', avatar: 'daniel-hartmann', verified: true,
    state: 'upcoming',
    day: 'oct 18, fri', time: '6:00 PM (est)', when: { day: 'FRI', time: '6:00 PM' },
    signal: [
      'Meet ', { link: 'Daniel' }, ', your upcoming Relethe meeting; based in ', { link: 'New York' },
      '. You are both interested in AI Alignment, Interpretability and Philosophy of Mind.',
    ],
    shared: ['AI Alignment', 'Interpretability', 'Philosophy of Mind'], moved: 'them',
  },
];

/**
 * One row of `week-stack` 1101:15954. A day, one or two availability badges,
 * and the people booked into them.
 *
 *   open     a window you have offered and nobody has taken
 *   booked   a window with a meeting in it, which carries the tick
 *   blocked  a window you have closed
 */
export type Slot = { time: string; state: 'open' | 'booked' | 'blocked' };
export type WeekRow = {
  day: string;
  slots: Slot[];
  /** `match-meta` — an Avatar Stack and a name, or a count once it overflows. */
  people?: { names: AvatarName[]; label: string };
};

export const WEEK: WeekRow[] = [
  { day: 'MON', slots: [{ time: '5:00 PM', state: 'open' }] },
  {
    day: 'WED', slots: [{ time: '7:00 PM', state: 'booked' }],
    people: { names: ['iris-morrow'], label: 'Iris' },
  },
  {
    day: 'THU',
    slots: [{ time: '5:00 PM', state: 'blocked' }, { time: '6:00 PM', state: 'booked' }],
    people: { names: ['theo-lark', 'marcus-jin'], label: '1+' },
  },
  { day: 'FRI', slots: [{ time: '6:00 PM', state: 'open' }] },
  { day: 'SAT', slots: [{ time: '11:00 AM', state: 'open' }] },
  { day: 'SUN', slots: [{ time: '11:00 AM', state: 'open' }] },
];

/** `progress-stack` 1101:15944 — five segments, three of them filled. */
export const MEETINGS_DONE = 3;
export const MEETINGS_TARGET = 5;
