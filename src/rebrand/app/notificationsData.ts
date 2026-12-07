import type { ComponentType } from 'react';
import type { AvatarName } from '../../assets/avatars';
import {
  BulbIcon, Calendar02Icon, CalendarUpload02Icon, SentIcon, UserAdd02Icon,
  ZapIcon,
} from '../../assets/system_icons';

/**
 * NOTIFICATIONS DATA — the list behind the header's bell.
 *
 * NOT A FIGMA FRAME. The file draws no notifications page; `settings /
 * notifications` 1323:51522 is its only notification surface, which is where
 * the bell used to go. This page comes from a prototype the designer supplied
 * separately, and the job here was to re-express that prototype in the real
 * kit rather than port its CSS: every colour is a token, every size is a step
 * on the scale, every glyph is a library icon, and the three columns are the
 * app's own 248 / 424 / 320.
 *
 * WHAT CHANGED IN THE TRANSLATION, and why:
 *
 *   - its `--line` is #E6E6E6; the system's `border/neutral/default` is
 *     #F2F2F2, and that is the hairline every other surface in the app draws
 *   - its radii are 18 / 14 / 12 / 10; the system has 16 for a card, 12 for a
 *     control, `md` 8 and `round`, so the cards are 16
 *   - its type is 18/600, 13.5/1.6 and 11.5; the scale's nearest are Title 2
 *     (18/20 Medium), Body 4A (14/20) and Body 6 (12/16 Light)
 *   - its rail is a bespoke `.rail-card` of 46-tall rows; the app's rail is
 *     `Sidebar` 907:22811 with `Nav Item` at `lg`, which is 248 x 324 for six
 *     rows, so the filters are that
 *   - its toggles, rows and tinted pills are `Switch Button` 800:5678,
 *     `Compact Item` 1299:43402 and `Badge Text` 860:3043
 *
 * Split from `notifications.tsx` for the fast-refresh boundary, like the
 * other three data modules.
 */

/**
 * The six rows of the rail. `All` is not a bucket, it is the absence of one;
 * `Updates` is the system's own channel — what the product did, rather than
 * what a person did.
 */
export const NOTIFICATION_FILTERS = [
  'All', 'Matching', 'Communities', 'Reactions', 'Messages', 'Updates',
] as const;

export type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number];

/** Which filter a row answers to. `All` is not a kind; it is the absence of
 *  one, which is why it is not in this union. */
export type NotificationKind = Exclude<NotificationFilter, 'All'>;

/**
 * THE ROW'S LEADING MARK IS EITHER A PERSON OR A SYSTEM GLYPH, never both.
 *
 * A notification that came from somebody shows their avatar, because the face
 * is the fastest thing to recognise in a list. One that came from the system
 * shows a tinted tile with a library icon, and the tint says which bucket it
 * belongs to without a second label.
 */
export type NotificationLead =
  | { person: string; avatar: AvatarName }
  | { glyph: ComponentType<{ size?: number }>; tone: 'primary' | 'secondary' | 'success' | 'warning' };

/**
 * One line of a notification, as a run of parts rather than a string with
 * markup in it — the same shape `SETTINGS_TIPS` and the synthesizer log use.
 *
 * A plain string is `text/default/body`; `{ strong }` is the name or the fact
 * the line turns on, in `text/default/heading`; `{ link }` is a destination in
 * `text/default/highlight-blue`.
 */
export type NotificationPart = string | { strong: string } | { link: string };

export type NotificationRecord = {
  id: string;
  kind: NotificationKind;
  /** The day group, as the prototype writes it: Today, Yesterday, a date. */
  day: string;
  when: string;
  unread: boolean;
  lead: NotificationLead;
  text: NotificationPart[];
  /** Where it came from, closing the meta line. */
  from: string;
};

/** Newest first, always — which is the page's one rule and why there is no
 *  sort control on it. */
export const NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'n5', kind: 'Matching', day: 'Today', when: '12:20 pm', unread: true,
    lead: { person: 'Marcus Webb', avatar: 'marcus-webb' },
    text: [{ strong: 'Marcus Webb' }, ' endorsed you after your call. It shows on your profile now.'],
    from: 'Matching',
  },
  {
    id: 'n4', kind: 'Reactions', day: 'Today', when: '11:05 am', unread: true,
    lead: { person: 'Theo Lark', avatar: 'theo-lark' },
    text: [{ strong: 'Theo Lark' }, ' echoed your post in ', { link: 'c/updating-priors' }, '.'],
    from: 'Communities',
  },
  {
    id: 'n3', kind: 'Communities', day: 'Today', when: '10:40 am', unread: true,
    lead: { person: 'Priya Nair', avatar: 'priya-nair' },
    text: [
      { strong: 'Priya Nair' }, ' put your name forward for ', { link: 'Capital Stack' },
      ', eighteen founders comparing term sheets in the open.',
    ],
    from: 'Communities',
  },
  {
    id: 'n2', kind: 'Matching', day: 'Today', when: '9:12 am', unread: true,
    lead: { person: 'Iris Morrow', avatar: 'iris-morrow' },
    text: [
      { strong: 'Iris Morrow' }, ' accepted blind. Identities are revealed and your call is ',
      { strong: 'Thursday at 4:00 pm' }, '.',
    ],
    from: 'Matching',
  },
  {
    id: 'n1', kind: 'Matching', day: 'Today', when: '7:04 am', unread: true,
    lead: { glyph: Calendar02Icon, tone: 'primary' },
    text: ['Your week was drawn. ', { strong: 'Three meetings' }, ' are on your calendar, the first on Thursday.'],
    from: 'Matching',
  },
  {
    id: 'n6', kind: 'Matching', day: 'Yesterday', when: '4:48 pm', unread: false,
    lead: { glyph: CalendarUpload02Icon, tone: 'warning' },
    text: [
      { strong: 'Elena Voss' }, ' asked to move Friday to ', { strong: 'Monday at 3:00 pm' },
      '. Your Monday is open.',
    ],
    from: 'Matching',
  },
  {
    id: 'n7', kind: 'Matching', day: 'Yesterday', when: '9:00 am', unread: false,
    lead: { glyph: BulbIcon, tone: 'success' },
    text: [
      'Your signal is ', { strong: 'eleven days old' },
      '. A short session sharpens who gets drawn this week.',
    ],
    from: 'Synthesizer',
  },
  {
    id: 'n8', kind: 'Reactions', day: 'Yesterday', when: '8:15 am', unread: false,
    lead: { person: 'Sofia Mendes', avatar: 'sofia-mendes' },
    text: [
      { strong: 'Sofia Mendes' }, ' and four others replied to your post in ',
      { link: 'c/climate-capital' }, '.',
    ],
    from: 'Communities',
  },
  {
    id: 'n9', kind: 'Communities', day: 'Yesterday', when: '7:00 am', unread: false,
    lead: { glyph: Calendar02Icon, tone: 'secondary' },
    text: [
      { strong: 'Teardown night, pricing pages' }, ' starts in an hour. Nineteen people said they are in.',
    ],
    from: 'Events',
  },
  {
    id: 'n10', kind: 'Matching', day: 'Dec 1', when: '5:30 pm', unread: false,
    lead: { person: 'Anya Kurosawa', avatar: 'anya-kurosawa' },
    text: [
      'Your call with ', { strong: 'Anya Kurosawa' },
      ' happened. She has left her review and yours is still open.',
    ],
    from: 'Matching',
  },
  {
    id: 'n11', kind: 'Reactions', day: 'Dec 1', when: '11:20 am', unread: false,
    lead: { person: 'Jeremy Blunt', avatar: 'jeremy-blunt' },
    text: [{ strong: 'Jeremy Blunt' }, ' followed you.'],
    from: 'Profile',
  },
  {
    id: 'n12', kind: 'Messages', day: 'Nov 30', when: '6:05 pm', unread: false,
    lead: { person: 'Eleanor Hughes', avatar: 'eleanor-hughes' },
    text: [
      { strong: 'Eleanor Hughes' }, ' sent you a message. You share ', { link: 'c/design-leads' }, '.',
    ],
    from: 'Messages',
  },
  {
    id: 'n13', kind: 'Communities', day: 'Nov 30', when: '9:15 am', unread: false,
    lead: { glyph: UserAdd02Icon, tone: 'secondary' },
    text: [
      { strong: 'Nadia El-Amin' }, ' signed up from your invite. That is ', { strong: 'three karmas' },
      ', and six more when she takes her first meeting.',
    ],
    from: 'Invites',
  },
  {
    id: 'n14', kind: 'Matching', day: 'Nov 29', when: '2:40 pm', unread: false,
    lead: { glyph: BulbIcon, tone: 'success' },
    text: [
      'A deal breaker you set in March was ', { strong: 'superseded' },
      ' by something you said on Tuesday.',
    ],
    from: 'Signal log',
  },
];

/**
 * `Updates` — the system's own channel.
 *
 * Built from the same `NotificationRecord` the rest of the list uses, with a
 * system lead on every row rather than a person: an update has no sender, and
 * giving one an avatar would imply somebody chose to tell you. The copy is
 * written here rather than transcribed, because the file draws no
 * notifications page at all and this channel least of all — it is flagged as
 * invented in `notifications.tsx`.
 */
export const UPDATE_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'u1', kind: 'Updates', day: 'Today', when: '8:30 am', unread: true,
    lead: { glyph: ZapIcon, tone: 'primary' },
    text: [
      { strong: 'Flash Intros' },
      ' are live. The synthesizer can now offer you an introduction between weekly draws when it is confident enough.',
    ],
    from: 'Release',
  },
  {
    id: 'u2', kind: 'Updates', day: 'Yesterday', when: '2:15 pm', unread: true,
    lead: { glyph: BulbIcon, tone: 'secondary' },
    text: [
      'Your ', { link: 'signal log' },
      ' now shows where each signal came from, and lets you take back anything that was worked out rather than said.',
    ],
    from: 'Release',
  },
  {
    id: 'u3', kind: 'Updates', day: 'Dec 2', when: '11:00 am', unread: false,
    lead: { glyph: SentIcon, tone: 'success' },
    text: [
      'Introductions now send on ', { strong: 'your' },
      ' timezone rather than the other person’s. Nobody gets a 4am invitation again.',
    ],
    from: 'Fix',
  },
  {
    id: 'u4', kind: 'Updates', day: 'Nov 28', when: '9:45 am', unread: false,
    lead: { glyph: CalendarUpload02Icon, tone: 'warning' },
    text: [
      'Reschedules keep the original ice breakers. Moving a call no longer resets what the two of you had already agreed to talk about.',
    ],
    from: 'Fix',
  },
];

/** The two controls in the Pause panel, and the hours the second one holds. */
export const QUIET_HOURS = '10:00 pm to 7:00 am';

export const PAUSE_NOTE =
  'Pausing never holds back a match update. A scheduled call still reaches you, because missing one costs somebody else their week.';

export const LIST_NOTE: NotificationPart[] = [
  'Newest first, always. Opening one takes you to where it happened, which is where you answer it. What reaches you here at all is set in ',
  { link: 'Notification settings' },
  '.',
];
