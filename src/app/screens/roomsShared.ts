import { useEffect, useState } from 'react';
import type { PostRecord } from '../ds';
import { ME, personOf, type House, type Room, type RoomAnswer, type RoomPost } from './roomsSeed';
import { houseOpen, live, ago, peopleOf, roleIn, roomModal, walkIn } from './roomsStore';

/** The Rooms pages' shared values, beside `roomsKit`'s components. */

/* No clipping: a 3-dots menu on a short card has to hang past its foot. The
   first and last rows take the card's corners instead. */
export const ROOM_CARD =
  'flex w-full flex-col rounded-[16px] bg-[var(--surface-neutral-default)] ' +
  '[&>*:first-child]:rounded-t-[16px] [&>*:last-child]:rounded-b-[16px]';
export const RULED = 'border-b border-[var(--border-neutral-default)] last:border-b-0';

export const facesOf = (names: string[]) => names.map((n) => ({ name: personOf(n).avatar, person: n }));
/** Who in it you know: everyone with a profile you can open. */
export const knownIn = (r: Room) => peopleOf(r).map((x) => x.n).filter((n) => n !== ME && personOf(n).known);
export const crowdOf = (r: Room) => facesOf(peopleOf(r).map((x) => x.n).filter((n) => n !== ME));

export const recordOf = (x: RoomPost | RoomAnswer): PostRecord => {
  const p = personOf(x.n);
  const kept = 'answers' in x ? x : null;
  return {
    name: x.n, handle: p.handle, avatar: p.avatar, verified: p.verified, time: x.t, body: x.body, media: x.media ?? null,
    likes: (x.up ?? 0) + Number(kept?.liked ?? false), dislikes: (x.down ?? 0) + Number(kept?.disliked ?? false), echoes: 0, replies: kept?.answers.length ?? 0,
    liked: kept?.liked, disliked: kept?.disliked, bookmarked: kept?.bookmarked,
  };
};

/** An Open-house as a post: its actions, and what is said about it. */
export const houseRecord = (h: House, now: number): PostRecord => {
  const p = personOf(h.host);
  return {
    name: h.host, handle: p.handle, avatar: p.avatar, verified: p.verified, time: ago(h.at, now), body: h.title,
    likes: (h.up ?? 0) + Number(h.liked ?? false), dislikes: (h.down ?? 0) + Number(h.disliked ?? false), echoes: 0, replies: h.chat.length,
    liked: h.liked, disliked: h.disliked, bookmarked: h.bookmarked,
  };
};
/** "Abel's Open-house". */
export const houseName = (h: House) => (h.host === ME ? 'Your Open-house' : `${h.host.split(' ')[0]}’s Open-house`);

/** Owner and Admin are said beside a name in the room; Member is not. */
export function shownRole(room: Room | undefined, n: string): 'owner' | 'admin' | undefined {
  if (!room?.m.some((x) => x.n === n)) return undefined;
  const role = roleIn(room, n);
  return role === 'member' ? undefined : role;
}

/** The time, kept up to date for "started 20 mins ago". */
export function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 20000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

/** Into a call: a salon fills the screen, an Open-house floats. If you are
 *  hosting another, that one ends, so it asks first. */
export function useEnterCall() {
  return (id: string, salon: boolean) => {
    const l = live.get();
    if (l && l.id !== id && l.h.host === ME && l.phase !== 'ended' && l.phase !== 'failed') {
      roomModal.set({ k: 'switch', id, salon });
      return;
    }
    walkIn(id);
    houseOpen.set(true);
  };
}
