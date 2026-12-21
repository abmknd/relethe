import type { ComponentType } from 'react';
import {
  Alert02Icon, CreditCardIcon, Database01Icon, Flag02Icon, Layers01Icon,
  MoreHorizontalCircle01Icon, SecurityIcon, TelephoneIcon, UserMultipleIcon,
  UserRemove02Icon, BulbIcon,
} from '../../assets/system-icons';

/**
 * SUPPORT DATA — the copy behind the dropdown's `Support` row.
 *
 * NOT A FIGMA FRAME. The file draws no support page, and the designer's own
 * `What's left` note 1576:29436 lists it as outstanding. This comes from a
 * prototype supplied separately, re-expressed in the kit the way the
 * notifications page was: the grid is the app's own 248 / 424 / 320, every
 * colour is a token, every size a step on the scale, every glyph a library
 * icon.
 *
 * THE COPY IS THE PROTOTYPE'S AND IS NOT TIDIED. It answers from the
 * architecture as it stands — cohorts, draws, blind accept, the signal log —
 * so rewriting any of it would be inventing product behaviour.
 */

/** A run with blue phrases, the same shape the settings tips use. */
export type Part = string | { link: string };

// ------------------------------------------------------------------ answers

export type Answer = {
  id: string;
  /** The group the assistant uses to offer a related question. */
  k: 'match' | 'signal' | 'room' | 'plan' | 'safe';
  /** The short label the row shows when collapsed. */
  p: string;
  t: string;
  body: Part[][];
};

export const ANSWERS: Answer[] = [
  {
    id: 'q1', k: 'match', p: 'How matching works', t: 'How does Relethe decide who I meet?',
    body: [
      ['Your signals describe what you are after. Everyone those signals make you eligible for is your cohort, which is usually far larger than what you ever see.'],
      ['Once a week, matching draws between one and five people out of that cohort and schedules the meetings into availability you have already set. You are never asked to claim a slot or pick from a list.'],
    ],
  },
  {
    id: 'q2', k: 'match', p: 'Nobody drawn this week', t: 'Why was nobody drawn for me this week?',
    body: [
      ['Two things cause it. Either your cohort was too narrow for the week, which happens when your signals are very specific, or your availability left nothing to schedule into.'],
      ['Widening a goal or opening another hour usually fixes it. ', { link: 'Goals' }, ' and ', { link: 'Availability' }, '.'],
    ],
  },
  {
    id: 'q3', k: 'match', p: 'Accepting blind', t: 'What does accepting blind mean?',
    body: [
      ['You decide on the reason you were drawn together, not on the person. Names, faces and companies stay hidden on both sides until both of you have accepted.'],
      ['If one of you passes, nothing is revealed to either of you.'],
    ],
  },
  {
    id: 'q4', k: 'match', p: 'Move a meeting', t: 'Can I move or cancel a meeting?',
    body: [
      ['Yes. Open it in ', { link: 'Matches' }, ' and move it inside the availability you already set, or release it if the week got away from you.'],
      ['Releasing a meeting does not remove that person from your cohort. They can be drawn again.'],
    ],
  },
  {
    id: 'q5', k: 'signal', p: 'What you read about me', t: 'What does Relethe actually read about me?',
    body: [
      ['Three sources. What you declared when you joined, what you do here (posts, replies, the rooms you sit in, who you meet), and the public profiles you handed over.'],
      ['Everything it has concluded from those is readable in your ', { link: 'Signal log' }, '.'],
    ],
  },
  {
    id: 'q6', k: 'signal', p: 'Something wrong in my log', t: 'My signal log says something I never told it',
    body: [
      ['Most entries are inferred from behavior rather than stated outright, so the log will hold things you never typed. That is working as intended, and it is also how it goes wrong.'],
      ['The log is read only on purpose. To change what it says, change what it reads, in the ', { link: 'Synthesizer' }, '.'],
    ],
  },
  {
    id: 'q7', k: 'signal', p: 'Who sees my goals', t: 'Who can see my goals?',
    body: [
      ['Your anchors and the detail under them are private. They only shape who you are drawn toward.'],
      ['Your objectives for the year are the exception. Those sit on your profile, where the people you meet read them.'],
    ],
  },
  {
    id: 'q8', k: 'room', p: 'How my feed is picked', t: 'How does my feed get picked?',
    body: [
      ['It is a finite set each day, weighted by how far your interests overlap with a post and by which rooms you sit in.'],
      ['It does not grow when you scroll. When the day is done, it is done. ', { link: 'Interests' }, '.'],
    ],
  },
  {
    id: 'q9', k: 'room', p: 'Rooms and Open-house', t: 'What is the difference between a room and an Open-house?',
    body: [
      ['A room has a door and stays put. Up to 111 people, in by invite or by asking, and the conversation is still there when you come back. Its handle reads r/.'],
      ['An Open-house is a live call with the door left open. Someone starts it, anyone on Relethe can walk in while it runs, and it ends when the call does.'],
      ['Events sit between the two. A room can host one for up to 111,111 people, and you get in with an invite to your email or a passcode.'],
    ],
  },
  {
    id: 'q10', k: 'plan', p: 'Plan differences', t: 'What is the difference between the plans?',
    body: [
      ['The free plan matches you on what you declared and what you do here. Paid adds the deep session and your public signal, which is what sharpens who gets drawn.'],
      ['The full comparison is on ', { link: 'Subscription' }, '.'],
    ],
  },
  {
    id: 'q11', k: 'plan', p: 'My invoices', t: 'Where are my invoices?',
    body: [['Every invoice since you joined is on ', { link: 'Subscription' }, ', under the plan comparison. Each one downloads as a PDF.']],
  },
  {
    id: 'q12', k: 'plan', p: 'Cannot sign in', t: 'I cannot sign in',
    body: [
      ['Sign-in is a link sent to your email, so there is no password to reset. If the link does not arrive, check the address you signed up with and look in spam.'],
      ['You cannot reach this page while locked out, so write to ', { link: 'help@relethe.com' }, ' from that same address and it will be matched to your account.'],
    ],
  },
  {
    id: 'q13', k: 'safe', p: 'Disavowing someone', t: 'What happens when I disavow someone?',
    body: [
      ['They stop being drawn toward you, permanently, and neither of you is told anything about it.'],
      ['Disavowing is not a report. If something happened that a person should read, say so under Report an account, in the complaints panel.'],
    ],
  },
  {
    id: 'q14', k: 'safe', p: 'Who sees my profile', t: 'Who can see my profile?',
    body: [
      ['People you have been drawn together with, once you have both accepted. Until then, nobody sees a name or a face.'],
      ['What sits on the profile itself is set in ', { link: 'Privacy' }, '.'],
    ],
  },
];

// ------------------------------------------------------------------- triage

export type Route = { lede: string; links: { t: string; d: string }[] };

export type Category = {
  id: string;
  glyph: ComponentType<{ size?: number }>;
  t: string;
  s: string;
  /**
   * The page that fixes the thing outright. Where one exists it is shown
   * BEFORE any field, because a form that duplicates a working surface is a
   * slower way to the same place.
   */
  route?: Route;
  /** A multi-select unless `one`. */
  pick?: { label: string; opts: string[]; one?: boolean };
  sel?: { label: string; opts: string[] };
  ph: string;
  fnote?: string;
  receipt: string;
};

export const CATEGORIES: Category[] = [
  {
    id: 'c1', glyph: UserMultipleIcon, t: 'A match missed',
    s: 'The person, the timing or the reason was off.',
    route: {
      lede: 'Matching reads your signals, so the fastest correction is upstream of the match itself.',
      links: [
        { t: 'Signal log', d: 'what it believes about you' },
        { t: 'Synthesizer', d: 'change what it reads' },
      ],
    },
    pick: { label: 'What was off', opts: ['Wrong intent', 'Wrong stage', 'Wrong field', 'Wrong timing', 'Nothing in common'] },
    ph: 'Which meeting, and who you were expecting instead.',
    fnote: 'This one is read against your signals rather than filed, so it changes what gets drawn for you next week.',
    receipt: "Sent. This is read against your signals before next week's draw.",
  },
  {
    id: 'c2', glyph: Layers01Icon, t: 'Your feed or a room',
    s: 'What you are being shown is not what you came for.',
    route: {
      lede: 'What reaches your feed is weighted by your interests and the rooms you sit in.',
      links: [
        { t: 'Interests', d: 'what you want more of' },
        { t: 'Rooms', d: 'leave or mute a room' },
      ],
    },
    pick: { label: 'What felt off', opts: ['Not my field', 'Not my level', 'Too promotional', 'Repetitive', 'Wrong room'] },
    ph: 'A post or a room that made you think this.',
    receipt: 'Sent. Weighting is reviewed against what you flagged.',
  },
  {
    id: 'c3', glyph: Alert02Icon, t: 'Something is broken',
    s: 'A page, a button or a flow that does not work.',
    sel: {
      label: 'Where it happened',
      opts: ['For you', 'Matches', 'Messages', 'Rooms', 'Profile', 'Synthesizer', 'Settings', 'Signing in', 'Somewhere else'],
    },
    pick: { label: 'How bad', opts: ['Blocking me', 'Annoying', 'Minor'], one: true },
    ph: 'What you did, and what happened instead of what you expected.',
    receipt: 'Sent. Anything blocking is looked at the same day.',
  },
  {
    id: 'c4', glyph: CreditCardIcon, t: 'Billing or your plan',
    s: 'A charge, an invoice, or what your plan covers.',
    route: {
      lede: 'Your invoices and what each plan includes are already on one page.',
      links: [{ t: 'Subscription', d: 'invoices and plan' }],
    },
    ph: 'Which charge or invoice, and what looks wrong about it.',
    receipt: 'Sent. Billing is answered within a day.',
  },
  {
    id: 'c7', glyph: MoreHorizontalCircle01Icon, t: 'Something else',
    s: 'None of the above fits.',
    ph: 'Tell us in your own words.',
    receipt: 'Sent. Someone will read it and route it.',
  },
];

// --------------------------------------------------------------- complaints

export type Complaint = {
  id: string;
  glyph: ComponentType<{ size?: number }>;
  t: string;
  /** The modal's own longer title, where the row's is abbreviated. */
  full?: string;
  /**
   * NO URGENCY TONE ON THE ROW. Two of these go straight to a person, and the
   * first draft marked them with an error-tinted tile — a tone `Compact Icon`
   * 810:8511 does not have, so it was a fill invented for this page. The
   * urgency is in the copy instead, where it is also more useful: the lede
   * says it skips everything else, and the note says it is answered today.
   */
  lede: string;
  txt?: { label: string; ph: string };
  sel?: { label: string; opts: string[] };
  pick?: { label: string; opts: string[]; one?: boolean };
  ph: string;
  note: string;
  receipt: string;
};

/**
 * Five that the architecture forces, plus a feature request.
 *
 * Impersonation and the data request are the two the PRODUCT creates on its
 * own: identity is revealed only after both sides accept, so an account
 * wearing yours attacks the one promise the product makes; and the engine
 * reads public profiles nobody signed into, so "stop reading mine" is a
 * request that arrives whether or not there is a place to put it.
 */
export const COMPLAINTS: Complaint[] = [
  {
    id: 'k1', glyph: TelephoneIcon, t: 'Call issues', full: 'Issues with a call',
    lede: 'If the meeting itself failed, this is the place. If it happened and the other person was the problem, use Report an account instead.',
    sel: { label: 'Which meeting', opts: ['Thursday Dec 4, 3:00 pm', 'Monday Dec 1, 10:00 am', 'Tuesday Nov 25, 2:00 pm', 'An earlier one'] },
    pick: { label: 'What went wrong', opts: ['Could not connect', 'Audio or video failed', 'The link was wrong', 'They never joined', 'It ended early'] },
    ph: 'What you saw, and how long you waited.',
    note: 'Answered within a day.',
    receipt: 'Sent. A meeting that did not happen is not counted against your week.',
  },
  {
    id: 'k2', glyph: Flag02Icon, t: 'Report an account',
    lede: 'This goes straight to a person and skips everything else on this page. The account you name is never told who reported it.',
    txt: { label: 'Who', ph: 'Their name or handle' },
    pick: { label: 'What happened', opts: ['Harassment', 'Spam or promotion', 'Misrepresented themselves', 'Inappropriate messages', 'Something else'] },
    ph: 'What happened, and where. As much or as little as you want to write.',
    note: 'Answered the same day. In immediate danger, contact your local emergency service first.',
    receipt: 'Sent to a person. You will hear back today, and the account is not told.',
  },
  {
    id: 'k3', glyph: SecurityIcon, t: 'Impersonation', full: 'Someone is impersonating me',
    lede: 'Identity here is hidden until both sides accept, so an account wearing yours undermines the one thing the product promises. These are treated as urgent.',
    txt: { label: 'The account', ph: 'Their handle, or a link to it' },
    pick: { label: 'Where', opts: ['A profile', 'A room post', 'Messages', 'Somewhere off Relethe'] },
    ph: 'What of yours they are using.',
    note: 'Answered the same day.',
    receipt: 'Sent. Impersonation is reviewed today, and the account can be held while it is.',
  },
  {
    id: 'k4', glyph: UserRemove02Icon, t: 'Appeal a ban',
    lede: 'A person reviews the original decision and what led to it, not only what you write here.',
    sel: { label: 'What was restricted', opts: ['My whole account', 'Messages', 'Rooms', 'Matching', 'I am not sure'] },
    ph: 'What you think happened, and anything that would change the picture.',
    note: 'Reviewed within two days.',
    receipt: 'Sent. A person reopens the original decision, not just this appeal.',
  },
  {
    id: 'k5', glyph: Database01Icon, t: 'Data and privacy', full: 'Your data and privacy',
    lede: 'Your Signal log shows what the engine concluded. This is for the layer underneath it: the sources it reads and the records it keeps.',
    pick: { label: 'What you want', one: true, opts: ['See everything you hold', 'Stop reading a public profile', 'Export my data', 'Delete my account'] },
    ph: 'Anything that narrows it down.',
    note: 'Answered within a day.',
    receipt: 'Sent. Anything that removes data is confirmed with you before it runs.',
  },
  {
    id: 'k6', glyph: BulbIcon, t: 'Request a feature', full: 'Request a feature',
    lede: 'Requests are read when the roadmap is set, and the ones that describe a job rather than a button tend to survive that reading.',
    pick: { label: 'How much you need it', one: true, opts: ['Nice to have', 'Would use often', 'Blocking how I work'] },
    ph: 'What it would let you do that you cannot do now.',
    note: 'No reply promised on these, but every one is read.',
    receipt: 'Sent. Feature requests are read when the roadmap is set.',
  },
];

// ------------------------------------------------------------------ tickets

export type TicketState = 'open' | 'review' | 'closed';

export const TICKET_STATE: Record<TicketState, string> = {
  open: 'Open',
  review: 'Reviewing',
  closed: 'Closed',
};

export type Ticket = { ref: number; t: string; st: TicketState; d: string; m: string };

export const TICKETS: Ticket[] = [
  {
    ref: 4817, t: 'Calendar invite landed an hour early', st: 'open',
    d: "Thursday's meeting showed 3:00 pm in the invite and 4:00 pm here.",
    m: 'Something is broken, Dec 3',
  },
  {
    ref: 4812, t: 'Drawn against a goal I closed', st: 'review',
    d: "Being read against your signals before this week's draw.",
    m: 'A match missed, Dec 2',
  },
  {
    ref: 4790, t: 'November invoice charged twice', st: 'closed',
    d: 'Refunded on Nov 28 and the duplicate line is off your invoice.',
    m: 'Billing, Nov 26',
  },
];

export const TRIAGE_LEDE =
  'Pick the one that fits. Some of these are faster to fix yourself, and we will say so before asking you to type anything.';

export const TRIAGE_NOTE: Part[] = [
  'Nothing is sent until you press send, and leaving a category half filled sends nothing at all. If you cannot sign in you will not be able to reach this page, so write to ',
  { link: 'help@relethe.com' },
  ' from the address you signed up with.',
];

export const HUMAN = {
  title: 'Talk to a person',
  say: 'Skip the categories. Write to someone who can see your account and answer for it.',
  go: 'Start a message',
};
