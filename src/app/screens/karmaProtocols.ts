import type { AppPlace } from '../ds';

/**
 * THE 42 KARMA PROTOCOLS, from the owner's "Karma mechanics" in Notion (2026-12-30), in
 * its six categories and its numbers, worded for Relethe as it is built.
 *
 * Karma measures what you helped make possible, never how much you used Relethe: every one
 * is an outcome somebody else can vouch for. Likes, claps, thumbs-downs, replies, echoes,
 * follows and saves earn nothing by themselves.
 *
 * ONLY 15, 16 AND 42 HAVE AGREED VALUES (3, 6 and 10). THE OTHER 39 ARE PROPOSED, after the
 * doc's order: setting up is low, a call or an answer moderate, a room or a salon high,
 * and keeping one going the most. Change them here and nowhere else.
 */
export type Protocol = { id: number; title: string; how: string; karma: number };
export type Category = { key: string; title: string; does: { label: string; to: AppPlace | 'invite' | 'new-room' }; items: Protocol[] };

const p = (id: number, karma: number, title: string, how: string): Protocol => ({ id, karma, title, how });

export const PROTOCOLS: Category[] = [
  {
    key: 'account', title: 'Building your signal', does: { label: 'FINISH SETTING UP', to: 'account' },
    items: [
      p(1, 2, 'Verify your account', 'Confirm your email, or sign in with a verified account.'),
      p(2, 2, 'Complete your onboarding', 'Finish all ten steps.'),
      p(3, 2, 'Complete your profile', 'Say who you are and what you do.'),
      p(4, 2, 'Set your goals and interests', 'Tell Synth what matters to you.'),
      p(5, 2, 'Connect a social account', 'One is enough.'),
      p(6, 2, 'Set your availability', 'So we can find a time you’re both free.'),
    ],
  },
  {
    key: 'matches', title: 'Turning introductions into relationships', does: { label: 'SEE YOUR MATCHES', to: 'matches' },
    items: [
      p(7, 5, 'Have your first match call', 'You both join, and you both stay.'),
      p(8, 5, 'Have another match call', 'Up to five a week.'),
      p(9, 2, 'Review a match call', 'Tell us how it went.'),
      p(10, 5, 'Have a call you both found useful', 'You each say so in your review.'),
      p(11, 2, 'Reschedule a call', 'Once they agree to the new time and it’s booked.'),
      p(12, 10, 'See three introductions through', 'Three in a row, answered on time and kept.'),
      p(13, 20, 'See five introductions through', 'Five in a row, answered on time and kept.'),
      p(14, 5, 'Come back from a pause', 'Have your first call after matching was paused.'),
    ],
  },
  {
    key: 'invites', title: 'Bringing valuable people in', does: { label: 'INVITE SOMEONE', to: 'invite' },
    items: [
      p(15, 3, 'Your invite signs up', 'Each person you bring in.'),
      p(16, 6, 'Your invite has their first call', 'Each person you bring in.'),
      p(17, 10, 'Three invites have had a call', 'Three different people.'),
      p(18, 20, 'Five invites have had a call', 'Five different people.'),
    ],
  },
  {
    key: 'rooms', title: 'Building places to belong', does: { label: 'CREATE A ROOM', to: 'new-room' },
    items: [
      p(19, 5, 'Bring a room to life', 'The first person joins a room you made.'),
      p(20, 5, 'Start its first conversation', 'Two or more members talk it through.'),
      p(21, 10, 'Reach five active members', 'People who take part, not only join.'),
      p(22, 20, 'Reach ten active members', 'People who take part, not only join.'),
      p(23, 40, 'Reach 25 active members', 'People who take part, not only join.'),
      p(24, 30, 'Keep a room thriving for 30 days', 'With members taking part throughout.'),
      p(25, 60, 'Keep a room thriving for 90 days', 'With members taking part throughout.'),
      p(26, 15, 'Host an Open-house', 'Three or more others take part.'),
    ],
  },
  {
    key: 'salons', title: 'Hosting worthwhile gatherings', does: { label: 'OPEN YOUR ROOMS', to: 'rooms' },
    items: [
      p(27, 10, 'Host your first salon', 'Four or more others come.'),
      p(28, 15, 'Host a salon of six', 'Six or more people come.'),
      p(29, 25, 'Host a salon of ten', 'Ten or more people come.'),
      p(30, 40, 'Host three good salons', 'Four or more people at each.'),
      p(31, 5, 'Add something to a salon', 'The host acknowledges what you said.'),
      p(32, 15, 'Lead a productive discussion', 'Three people there say it was.'),
      p(33, 5, 'Share a salon’s takeaway', 'A summary or resource others can use.'),
    ],
  },
  {
    key: 'giving', title: 'Making the network better', does: { label: 'GO TO FEED', to: 'feed' },
    items: [
      p(34, 5, 'Publish a valuable post', 'Three people mark it as valuable.'),
      p(35, 5, 'Give a helpful answer', 'Whoever asked says it helped.'),
      p(36, 10, 'Help someone towards a goal', 'They confirm you moved them forward.'),
      p(37, 5, 'Share a valuable resource', 'Two people save it.'),
      p(38, 2, 'Welcome a new member', 'They say your welcome helped.'),
      p(39, 10, 'Sum up a room', 'Two members say it was useful.'),
      p(40, 5, 'Help someone prepare for a call', 'They say it helped.'),
      p(41, 10, 'Improve a room’s knowledge', 'Two members find your guide useful.'),
      p(42, 10, 'Be endorsed', 'For something specific. Two a month count.'),
    ],
  },
];

export const PROTOCOL_COUNT = PROTOCOLS.reduce((n, c) => n + c.items.length, 0);
export const protocol = (id: number) => PROTOCOLS.flatMap((c) => c.items).find((x) => x.id === id) as Protocol;
export const categoryOf = (id: number) => PROTOCOLS.find((c) => c.items.some((x) => x.id === id));
