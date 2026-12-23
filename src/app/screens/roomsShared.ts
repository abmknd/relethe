import type { PostRecord } from '../ds';
import { EVENT_MAX, ME, personOf, type Room, type RoomAnswer, type RoomPost } from './roomsSeed';
import { num, peopleOf, roleIn } from './roomsStore';

/** The Rooms pages' shared values, beside `roomsKit`'s components. */

/* No clipping: a 3-dots menu on a short card has to hang past its foot. The
   first and last rows take the card's corners instead. */
export const ROOM_CARD =
  'flex w-full flex-col rounded-[16px] bg-[var(--surface-neutral-default)] ' +
  '[&>*:first-child]:rounded-t-[16px] [&>*:last-child]:rounded-b-[16px]';
export const RULED = 'border-b border-[var(--border-neutral-default)] last:border-b-0';
export const EVENT_LIMIT = num(EVENT_MAX);

export const facesOf = (names: string[]) => names.map((n) => ({ name: personOf(n).avatar, person: n }));
export const roomLine = (r: Room) => r.about || `r/${r.id}`;
export const crowdOf = (r: Room) => facesOf(peopleOf(r).map((x) => x.n).filter((n) => n !== ME));

export const recordOf = (x: RoomPost | RoomAnswer): PostRecord => {
  const p = personOf(x.n);
  const kept = 'answers' in x ? x : null;
  return {
    name: x.n, handle: p.handle, avatar: p.avatar, verified: p.verified, time: x.t, body: x.body, media: x.media ?? null,
    likes: 0, echoes: 0, replies: kept?.answers.length ?? 0,
    liked: kept?.liked, echoed: kept?.echoed, bookmarked: kept?.bookmarked,
  };
};

/** Owner and Admin are said beside a name in the room; Member is not. */
export function shownRole(room: Room | undefined, n: string): 'owner' | 'admin' | undefined {
  if (!room?.m.some((x) => x.n === n)) return undefined;
  const role = roleIn(room, n);
  return role === 'member' ? undefined : role;
}
