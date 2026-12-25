import { ROOM_RAIL } from './appDemo';

/** When Rooms open to everyone. Owner decision, 2026-12-16. */
export const ROOM_LAUNCH = 'January 30';

/** A room's name cap, so its handle stays readable. */
export const ROOM_NAME_MAX = 40;

export type RoomRow = (typeof ROOM_RAIL)[number];

/** `The Tuesday Room` -> `r/the-tuesday-room`. Rooms read like subreddits on
 *  purpose: the members Relethe is for already read `r/` as "a room". */
export function roomHandle(name: string) {
  const slug = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `r/${slug}`;
}

/**
 * One line per rail row, said to the member. Short, like every empty state in
 * the app: what is coming, and that they can start one now.
 */
export const ROOM_PAGES: Record<RoomRow, { title: string; body: string }> = {
  Rooms: {
    title: 'Rooms are almost here.',
    body: `Small rooms of up to 111 members, built around what you care about. They open on ${ROOM_LAUNCH}.`,
  },
  Invites: {
    title: 'No room invites yet.',
    body: 'When someone invites you to a room, it will wait for you here.',
  },
  'Open-house': {
    title: 'Open-house is on its way.',
    body: 'Live conversations, voice only, that anyone can join while they run. Create a room in the meantime.',
  },
  Salons: {
    title: 'Salons are on their way.',
    body: 'Gatherings for everyone in your room, on one topic. They arrive with Rooms.',
  },
  Manage: {
    title: 'Nothing to manage yet.',
    body: 'The rooms you create will be run from here.',
  },
  Activity: {
    title: 'No activity yet.',
    body: 'What you clap for, reply to and save in your rooms will be kept here.',
  },
};
