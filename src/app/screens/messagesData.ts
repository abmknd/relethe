import type { AvatarName } from '../../assets/avatars';
import type { ComponentType } from 'react';
import { GlobalIcon, Linkedin02Icon, SubstackIcon } from '../../assets/system-icons';

/**
 * THE MESSAGES CAST AND THE ONE OPEN THREAD, from `messages / messages`
 * 1128:13796.
 *
 * Split out of `messages.tsx` so that file exports components only and keeps
 * its fast-refresh boundary — the same reason `settingsData.ts` and
 * `profileData.ts` exist.
 *
 * EVERY STRING HERE IS THE FRAME'S. The conversation list, Marcus Jin's thread,
 * both date separators, the two reply suggestions and the right column are all
 * transcribed rather than written, because this is a finished screen and
 * inventing dialogue for it would put words in the design's mouth. Since
 * 2026-12-28 a match's introduction comes from `matchThread.ts`, so it agrees with
 * Matches and Upcoming, and Iris has a row.
 */

export type Conversation = {
  name: string;
  avatar: AvatarName;
  verified?: boolean;
  time: string;
  preview: string;
  /** `Badge Icon` on the avatar — the 6px unread mark at (3,3). */
  unread?: boolean;
  /** Started in this session (a MESSAGE button, NEW CHAT): no history. */
  fresh?: boolean;
  /** Minutes since `preview` was sent. `time` says the same thing shorter. When they were
   *  last here is worked out in `presence.ts`, never typed here. */
  ago?: number;
  /** When the preview's message was sent, for the thread it opens on. */
  day?: string;
  at?: string;
  /** Nobody has written yet: the preview is Relethe's line, not theirs. */
  quiet?: boolean;
  /** The whole message where the preview cuts it. */
  full?: string;
};

/** `conv-list` 1145:10172 — five 68-tall rows. Sofia Mendes and Daniel
 *  Hartmann are the frame's names; Sofia is not in the avatar set, so the row
 *  falls back to her initials, which `Avatar` already draws. */
export const CONVERSATIONS: Conversation[] = [
  {
    name: 'Iris Morrow', avatar: 'iris-morrow', verified: true, time: '2h', ago: 120, unread: true,
    preview: 'Iris confirmed the call.', quiet: true,
  },
  {
    name: 'Marcus Jin', avatar: 'marcus-jin', verified: true, time: '5h', ago: 300, unread: true, day: 'Today', at: '09:31 AM',
    preview: 'Looking forward to our meeting Thursday.',
  },
  {
    name: 'Daniel Hartmann', avatar: 'daniel-hartmann', verified: true, time: '5h', ago: 319, day: 'Today', at: '09:12 AM',
    preview: 'Let me know what time works for you.',
  },
  {
    name: 'Theo Lark', avatar: 'theo-lark', verified: true, time: '18h', ago: 1106, day: 'Yesterday', at: '08:05 PM',
    full: 'I read your post about memory - really good.',
    preview: 'I read your post about memory - really',
  },
  {
    name: 'Anika Sharma', avatar: 'anika-sharma', verified: true, time: '19h', ago: 1191, day: 'Yesterday', at: '06:40 PM',
    preview: "That's a really interesting take on it.",
  },
  {
    name: 'River Castellano', avatar: 'river-castellano', time: '1d', ago: 1603, day: 'Yesterday', at: '11:48 AM',
    preview: 'Same. We should talk more about this.',
  },
];

/**
 * One entry in `messages-area` 1145:10394.
 *
 *   `date`        a `date-separator`, centred, 16 tall
 *   `automated`   Relethe speaking: a stack of grey bubbles under ONE mark and
 *                 ONE time, which is why `text` is a list rather than a string
 *   `meeting`     Relethe again, with the call you have booked (`matchDm.tsx`)
 *   `ready`       Relethe again, 30 minutes before that call: will you be there?
 *   `missed`      Relethe again: a call somebody didn't come to (`missedCall.tsx`)
 *   `in` / `out`  a person. `out` indents 36 and hangs its meta on the right
 *   `status`      something happened between you: the `status-bubble` 1163:16220,
 *                 Yellow 100, no mark and no time
 *
 * SO THERE ARE TWO KINDS (owner, 2026-12-28): Relethe talking to you, which can ask
 * something of you, and a record of what one of you did, which never does.
 */
export type ChatEntry =
  | { kind: 'date'; label: string }
  | { kind: 'automated'; text: string[]; time: string }
  | {
      kind: 'in' | 'out';
      text: string;
      time: string;
      /** Sent with the plus: a picture (`src`) or a file (its name alone). */
      file?: { name: string; src?: string };
      /** A voice note, as its length: "0:07". */
      voice?: string;
      /** It went to their email too. */
      emailed?: boolean;
    }
  | { kind: 'meeting'; time: string }
  | { kind: 'ready'; time: string }
  | { kind: 'missed'; text: string[]; time: string }
  | { kind: 'status'; text: string; time?: string; bad?: boolean; yours?: boolean; plan?: boolean; met?: boolean; theirs?: boolean };

/** What you and Marcus have said since the introduction. */
export const THREAD: ChatEntry[] = [
  { kind: 'date', label: 'Yesterday' },
  {
    kind: 'in',
    text: 'Hey Elena, great to be connected. I read a few of your posts, love how you think about product ethics.',
    time: '10:43 AM',
  },
  {
    kind: 'out',
    text: 'Thanks Marcus! Your thread on distributed systems was something I kept coming back to.',
    time: '10:54 AM',
  },
  { kind: 'out', text: 'Curious what drew you to that particular framing.', time: '11:02 AM' },
  {
    kind: 'in',
    text: "Honestly it started as a shower thought and I couldn't let it go. The best ones usually do.",
    time: '11:27 AM',
  },
  { kind: 'date', label: 'Today' },
  { kind: 'in', text: 'Looking forward to our meeting Thursday.', time: '09:31 AM' },
];

/** `main-content` 1163:15576 — the right column, which is the person you are
 *  talking to rather than the person whose page you are on. */
export const CHAT_PARTNER = {
  name: 'Marcus Jin',
  avatar: 'marcus-jin' as AvatarName,
  verified: true,
  vocation: 'Software Engineer',
  bio: 'I build at the intersection of design and systems thinking. Happiest in rooms where someone disagrees with me. Currently focused on ethical design frameworks for emerging tech.',
  interests: [
    'Design Ethics', 'Systems Thinking', 'Effective Altruism', 'Coffee',
    'Architecture', 'Cats', 'Game Theory',
  ],
  endorsers: [
    { name: 'george-tracy' as AvatarName, person: 'George Tracy' },
    { name: 'maya-frost' as AvatarName, person: 'Maya Frost' },
    { name: 'abel-kant' as AvatarName, person: 'Abel Kant' },
  ],
  endorsementCount: 3,
  socials: [
    { label: 'LinkedIn', glyph: Linkedin02Icon as ComponentType<{ size?: number }>, href: 'https://www.linkedin.com' },
    { label: 'Website', glyph: GlobalIcon as ComponentType<{ size?: number }>, href: 'https://example.com' },
    { label: 'Substack', glyph: SubstackIcon as ComponentType<{ size?: number }>, href: 'https://substack.com' },
  ],
};
