import type { ComponentType } from 'react';
import {
  AlarmClockIcon, BulbIcon, CalendarUpload02Icon, Comment01Icon, FavouriteIcon,
  MessageNotification01Icon, MessageUser01Icon, SmartPhone01Icon,
} from '../../assets/system-icons';

/**
 * THE NOTIFICATION SETTINGS, from `settings / notifications` 1323:51522.
 *
 * Split out of `notifications.tsx` so that file exports components only, the
 * same reason `settingsData.ts` and `upcomingData.ts` exist.
 *
 * EVERY LABEL, TITLE, SUB-LINE AND GLYPH IS THE FRAME'S, read with
 * `get_design_context` on the four `input-content` nodes. A metadata dump
 * shows these rows as twelve bare `<instance name="Compact Item" 390x64 />`
 * lines with no copy and no icon in them at all.
 *
 * TWO THINGS IN HERE LOOK LIKE MISTAKES AND ARE THE FILE'S OWN:
 *
 *   - The third Engagements row is titled "Likes" where its sub-line is about
 *     echoes (I1328:34063;817:2099). The title is a duplicate of the first
 *     row's.
 *   - "Replies" carries `smart-phone-01`, not a chat glyph
 *     (I1328:33527;817:2103).
 *
 * Both are transcribed rather than corrected. Fixing copy in the build is how
 * the build and the file stop agreeing, and whoever owns the file should be
 * the one to decide.
 */

type Glyph = ComponentType<{ size?: number }>;

export type NotificationRow = {
  glyph: Glyph;
  title: string;
  sub: string;
  on: boolean;
};

export type NotificationGroup = {
  /** The `Label` 1328:33524, uppercase with a `help-circle`. */
  label: string;
  rows: NotificationRow[];
};

/** `input` 1328:33522 / 1328:35136 / 1328:35253 / 1328:35348. Every row in the
 *  frame is CHECKED; the "Turn off all" field below each group is not. */
export const NOTIFICATION_GROUPS: NotificationGroup[] = [
  {
    label: 'Engagements',
    rows: [
      {
        glyph: FavouriteIcon as Glyph, title: 'Likes', on: true,
        sub: 'Notify me when someone likes my posts.',
      },
      {
        glyph: SmartPhone01Icon as Glyph, title: 'Replies', on: true,
        sub: 'Notify me when someone replies to my posts.',
      },
      {
        glyph: FavouriteIcon as Glyph, title: 'Likes', on: true,
        sub: 'Notify me when someone echoes my post',
      },
      {
        glyph: Comment01Icon as Glyph, title: 'Mentions', on: true,
        sub: 'Notify me when someone mentions me in a post',
      },
    ],
  },
  {
    label: 'Messaging',
    rows: [
      {
        glyph: MessageNotification01Icon as Glyph, title: 'Direct messages', on: true,
        sub: 'Notify me when someone sends me a message.',
      },
      {
        glyph: MessageUser01Icon as Glyph, title: 'Message requests', on: true,
        sub: 'Notify me of requests to send me a message.',
      },
    ],
  },
  {
    label: 'match updates',
    rows: [
      {
        glyph: BulbIcon as Glyph, title: 'New suggestions', on: true,
        sub: 'Notify me when my weekly suggestions are ready',
      },
      {
        glyph: CalendarUpload02Icon as Glyph, title: 'Introduction set', on: true,
        sub: 'Notify me when a new meeting is scheduled.',
      },
      {
        glyph: AlarmClockIcon as Glyph, title: 'Meeting reminder', on: true,
        sub: 'Notify me 24 hours before a scheduled meeting.',
      },
    ],
  },
  {
    label: 'Rooms',
    rows: [
      {
        glyph: MessageNotification01Icon as Glyph, title: 'New invites', on: true,
        sub: 'Notify me when I receive a new invitation.',
      },
      {
        glyph: Comment01Icon as Glyph, title: 'New posts', on: true,
        sub: 'Notify me of posts in rooms I haven’t muted.',
      },
      {
        glyph: Comment01Icon as Glyph, title: 'Replies', on: true,
        sub: 'Notify me when someone in a room answers me.',
      },
      {
        glyph: MessageUser01Icon as Glyph, title: 'Announcements', on: true,
        sub: 'Notify me when there’s a new announcement.',
      },
      {
        glyph: MessageUser01Icon as Glyph, title: 'Salon updates', on: true,
        sub: 'Notify me when a salon’s details change.',
      },
      {
        glyph: AlarmClockIcon as Glyph, title: 'Salon reminders', on: true,
        sub: 'Notify me an hour before a salon starts.',
      },
      {
        glyph: MessageUser01Icon as Glyph, title: 'New members', on: true,
        sub: 'Notify me when someone joins a room I run.',
      },
    ],
  },
];

/** `signal-banner` 1330:38126 and 1330:38129 in `related-settings`. */
export const NOTIFICATION_TIPS = [
  'For a quieter experience, turn off Likes and keep Replies and Messages on.',
  'To avoid missing important changes, keep Match Updates on.',
];
