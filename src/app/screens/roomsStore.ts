import { createContext, useContext } from 'react';
import { blueUpdateToast, greenSuccessToast, orangeDoneToast, redErrorToast } from '../ds';
import type { PostMediaSpec, PostTag } from '../ds';
import { createStore, isNew } from './store';
import { SALON_TALK, type Turn } from './salonTalk';
import { matchTalk } from './matchTalk';
import { spoken } from './captions';
import {
  COHOSTS_MAX, hourOf, isoOf, JOIN_MAX, ME, OWN_MAX, OWNS_MOST, personOf, ROOM_MAX, seedRooms, SPEAKERS_MAX, SUCCESSORS_MAX,
  type House, type WhoSpeaks, type Role, type Room, type RoomEvent, type RoomMember, type RoomPost, type RoomRule, type RoomsState,
} from './roomsSeed';

/**
 * ROOMS, THE STATE AND THE RULES. Both columns, the pop-ups and the rail read
 * one store, so accepting an invite, leaving a room or cancelling a salon
 * shows everywhere at once. No back end: a reload starts over.
 *
 * WHO MAY DO WHAT (Notion, Rooms: System Architecture): owner and admins
 * invite, remove members, edit the room, pin and create salons; only the owner
 * makes or removes admins, hands the room over and deletes it. A waiting
 * invite holds no seat.
 *
 * SALONS are what members read; the code says events, the product term
 * (owner, 2026-12-23). A salon belongs to its room and everyone in the room is
 * invited, unless the host took them off the list. They still see that it is on
 * and can open it, but not join. Host and co-hosts alone edit or cancel it.
 */

// ------------------------------------------------------------ review scenes
/** `?rooms=` opens a state that takes a while to reach by hand. For looking at
 *  the prototype; nothing in the product links to it. */
export type Scene = 'new' | 'full' | 'handed' | 'failed' | 'lost' | 'ended' | 'blocked'
  /* In the salon that is on: people at the door, someone presenting, and the host
     making you a co-host. */
  | 'waiting' | 'presenting' | 'cohost';
const scene = (typeof window === 'undefined'
  ? null
  : new URLSearchParams(window.location.search).get('rooms')) as Scene | null;

function start(): RoomsState {
  const s = seedRooms();
  /* A new member has no rooms, invites or history. Other people's Open-houses are on
     whether they are here or not. */
  if (isNew) return { ...s, rooms: [], invites: [], sent: [], posts: [], events: [], history: [], contributed: 0 };
  if (scene === 'new') return { ...s, rooms: [], invites: [], sent: [], posts: [], events: [], houses: [], history: [], contributed: 0 };
  if (scene === 'cohost') s.events = s.events.map((e) => (e.by === ME ? e : { ...e, co: e.co.filter((n) => n !== ME) }));
  if (scene === 'blocked') s.blocked = [personOf('Marcus Webb').handle];
  if (scene === 'full') {
    const room: Room = {
      id: 'long-arguments', no: 41, name: 'Long Arguments', about: 'One question, a month at a time.', date: '2026-01-12', said: 5120, held: 31,
      m: [{ n: 'Theo Lark', role: 'owner' }, ...s.rooms[2].m.filter((x) => x.n !== ME && x.n !== 'Theo Lark').map((x) => ({ n: x.n, role: 'member' as const }))],
    };
    for (let i = 1; room.m.length < ROOM_MAX - 1; i++) room.m.push({ n: `Member ${i}`, role: 'member' });
    s.invites.unshift({ by: 'Theo Lark', nowFull: true, room });
  }
  if (scene === 'handed') {
    s.rooms = s.rooms.map((r) =>
      r.id !== 'design-leads-no-titles' ? r : {
        ...r,
        handed: 'Ana Duarte',
        m: r.m.filter((x) => x.n !== 'Ana Duarte').map((x) => (x.n === ME ? { n: ME, role: 'owner' as const } : x)),
      });
  }
  return s;
}

export const rooms = createStore<RoomsState>(start());
const patch = (f: (s: RoomsState) => Partial<RoomsState>) => rooms.set((s) => ({ ...s, ...f(s) }));
const patchRoom = (id: string, f: (r: Room) => Partial<Room>) =>
  patch((s) => ({ rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...f(r) } : r)) }));
const patchEvent = (id: string, f: (e: RoomEvent) => Partial<RoomEvent>) =>
  patch((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...f(e) } : e)) }));
const patchPost = (id: string, f: (p: RoomPost) => Partial<RoomPost>) =>
  patch((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, ...f(p) } : p)) }));

let uid = 10;

// ------------------------------------------------------------- where you are
/** A rail row, or something opened inside one. */
export type RoomPlace =
  | { at: 'row'; row: 'Rooms' | 'Invites' | 'Open-house' | 'Salons' | 'Manage' | 'Activity' }
  /** `post`: one of its posts, open in the room's own middle column. */
  | { at: 'room'; id: string; post?: string }
  /** A post opened from the Rooms feed, so Back returns there. */
  | { at: 'post'; id: string };
export const roomPlace = createStore<RoomPlace>({ at: 'row', row: 'Rooms' });
/** The room whose composer is open when you arrive (Karma's START A CONVERSATION). */
export const writeIn = createStore<string | null>(null);
/** Where you came into a room from, which is where its Back goes. */
export const roomFrom = createStore<RoomPlace>({ at: 'row', row: 'Rooms' });
/** The page's search, cleared whenever you go somewhere. */
export const roomQuery = createStore('');
export const RoomsGoContext = createContext<(to: RoomPlace) => void>(() => undefined);
export const useRoomsGo = () => useContext(RoomsGoContext);
/** What each title row's DropdownButton is set to, kept while you look inside
 *  something and come back. */
export const roomTabs = createStore<{
  home: 'all' | 'timeline' | 'yours';
  invites: 'received' | 'sent';
  events: 'upcoming' | 'past';
}>({ home: 'timeline', invites: 'received', events: 'upcoming' });
/** The rail row a place belongs to. */
export const rowOf = (p: RoomPlace) =>
  p.at === 'row' ? p.row : 'Rooms';

export type RoomModalSpec =
  | { k: 'create'; from?: string[] }
  /** `pick`: opened from outside a room, so it asks which one. */
  | { k: 'invite'; room: string; pick?: boolean }
  | { k: 'settings'; room: string }
  /** `over`: what it was opened from, and goes back to. */
  | { k: 'edit' | 'admins' | 'rules' | 'successor'; room: string; over?: 'settings' | 'leave' }
  /** `over`: opened from the salon's own pop-up, and goes back to it. */
  | { k: 'event'; room: string; id?: string; pick?: boolean; over?: 'salon' }
  | { k: 'postpone'; id: string }
  | { k: 'report'; n: string }
  | { k: 'unfollow'; n: string }
  | { k: 'house' }
  /** An Open-house opened from the list or your history. */
  | { k: 'openHouse'; id: string }
  | { k: 'salon'; id: string }
  | { k: 'reportHouse'; title: string }
  | { k: 'leave'; room: string }
  | { k: 'delete'; room: string }
  | { k: 'promote'; room: string; n: string }
  | { k: 'demote'; room: string; n: string }
  | { k: 'kick'; room: string; n: string }
  | { k: 'revoke'; id: number }
  /** These two stand over the salon's pop-up. */
  | { k: 'cancelEvent'; id: string }
  | { k: 'coHost'; id: string }
  /** `id`: a salon you run and are not in. */
  | { k: 'endHouse'; id?: string };
export const roomModal = createStore<RoomModalSpec | null>(null);

// ------------------------------------------------------------------- reading
export const roleIn = (r: Room, n = ME): Role => r.m.find((x) => x.n === n)?.role ?? 'member';
export const runs = (r: Room) => roleIn(r) !== 'member';
export const owns = (r: Room) => roleIn(r) === 'owner';
export const mayRemove = (r: Room, t: RoomMember) =>
  t.n !== ME && t.role !== 'owner' && (owns(r) || (roleIn(r) === 'admin' && t.role === 'member'));
export const adminsOf = (r: Room) =>
  r.m.filter((x) => x.role === 'admin' && x.n !== ME).sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
/** Who takes the room over when its owner leaves. */
export const heirsOf = (r: Room) => r.m.filter((x) => r.successors?.includes(x.n) && !OWNS_MOST.includes(x.n));
const RANK = { owner: 0, admin: 1, member: 2 } as const;
export const peopleOf = (r: Room) =>
  [...r.m].sort((a, b) => RANK[a.role] - RANK[b.role] || (a.at ?? 0) - (b.at ?? 0));
export const leftIn = (r: Room) => Math.max(0, ROOM_MAX - r.m.length);
export const sizeOf = (r: Room) => `${r.m.length} ${r.m.length === 1 ? 'member' : 'members'}`;
export const seatsLeft = (r: Room) => {
  const n = leftIn(r);
  return n === 0 ? 'No seats left' : `${n} ${n === 1 ? 'seat' : 'seats'} left`;
};
export const ownedCount = (s: RoomsState) => s.rooms.filter(owns).length;
export const roomBy = (s: RoomsState, id: string | null) => s.rooms.find((r) => r.id === id);
export const handleTaken = (s: RoomsState, id: string) =>
  s.rooms.some((r) => r.id === id) || s.invites.some((i) => i.room.id === id) || s.elsewhere.includes(id);
export const firstOf = (n: string) => n.split(' ')[0];
export const namesOf = (list: string[]) =>
  list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;

export const shownPosts = (s: RoomsState) =>
  s.posts.filter((p) => !s.gone.includes(p.id));
export const isBlocked = (s: RoomsState, n: string) => s.blocked.includes(personOf(n).handle);
/** Folded to a placeholder: theirs, and you haven't asked to see it. */
export const folded = (s: RoomsState, x: { id: string; n: string }) => isBlocked(s, x.n) && !s.shown.includes(x.id);

/** Your rooms' salons, the ones going on first. */
export const eventsOf = (s: RoomsState) =>
  s.events
    .filter((e) => s.rooms.some((r) => r.id === e.room))
    .sort((a, b) => Number(b.now ?? false) - Number(a.now ?? false) || (a.date + a.start).localeCompare(b.date + b.start));
export const onNow = (e: RoomEvent) => Boolean(e.now && !e.off && !e.past);
export const toCome = (e: RoomEvent) => !e.now && !e.off && !e.past;
export const invitedTo = (e: RoomEvent) => !e.out.includes(ME);
export const runsEvent = (e: RoomEvent) => e.by === ME || e.co.includes(ME);
export const orgOf = (s: RoomsState, e: RoomEvent) => roomBy(s, e.room)?.name ?? '';
/** Today, tomorrow, or the day; then when it starts. */
export const whenOf = (e: RoomEvent) => {
  const days = Math.round((noon(e.date).getTime() - noon(isoToday()).getTime()) / 86400000);
  const day = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : noon(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${day}, ${clock(e.start)}`;
};
export const isoToday = () => isoOf(Date.now());
const noon = (d: string) => new Date(d + 'T12:00:00');
export const monthOf = (d: string) => noon(d).toLocaleDateString('en-US', { month: 'short' });
export const dayNumber = (d: string) => noon(d).getDate();
export const dayOf = (d: string) => noon(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const clock = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
/** How long ago something went live: "20 mins ago". */
export const ago = (at: number, now: number) => {
  const m = Math.max(0, Math.floor((now - at) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} ${m === 1 ? 'min' : 'mins'} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}${h === 1 ? 'hr' : 'hrs'} ago`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d} ${d === 1 ? 'day' : 'days'} ago` : `${Math.floor(d / 7)} ${d < 14 ? 'week' : 'weeks'} ago`;
};
/** "6:30 PM (EST), started 20 mins ago". */
export const startedLine = (start: string, at: number, now: number, zone = true) =>
  `${clock(start)}${zone ? ' (EST)' : ''}, started ${ago(at, now)}`;
export const num = (n: number) => n.toLocaleString('en-US');
/** 1640 -> 1.6k. */
export const sinceOf = (r: Room) => noon(r.date).toLocaleDateString('en-US', { month: 'long' }) + ', ' + noon(r.date).getFullYear();
/** What the note under a room says: how you came to be in it. */
export const originOf = (r: Room) =>
  owns(r) || !r.by
    ? `Created on ${noon(r.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`
    : `You were invited by ${r.by}`;

// --------------------------------------------------------------------- posts
export function addPost(room: string, body: string, media: PostMediaSpec | null, tags: PostTag[]) {
  const id = `w${++uid}`;
  patch((s) => ({ posts: [{ id, room, n: ME, t: 'now', body: body.trim(), tags, answers: [], media }, ...s.posts] }));
  /* Someone in the room claps for it a little later. */
  window.setTimeout(() => {
    const s = rooms.get();
    const n = roomBy(s, room)?.m.map((x) => x.n).find((x) => x !== ME && !isBlocked(s, x));
    if (!n || !s.posts.some((p) => p.id === id)) return;
    patchPost(id, (p) => ({ up: (p.up ?? 0) + 1 }));
    orangeDoneToast(`${firstOf(n)} clapped for your post`, { description: `In ${roomBy(s, room)?.name}.` });
  }, 7000);
}
export function addAnswer(id: string, body: string, media?: PostMediaSpec | null) {
  patchPost(id, (p) => ({ answers: [{ id: `${id}-${++uid}`, n: ME, t: 'now', body: body.trim(), media }, ...p.answers] }));
}
export const dropAnswer = (id: string, answer: string) =>
  patchPost(id, (p) => ({ answers: p.answers.filter((a) => a.id !== answer) }));
export const markPost = (id: string, what: 'liked' | 'disliked' | 'echoed' | 'saved', on: boolean) =>
  patchPost(id, () => ({ [what]: on }));
export const clapPost = (id: string) => patchPost(id, (p) => ({ claps: (p.claps ?? 0) + 1 }));
export const removePost = (id: string) => patch((s) => ({ posts: s.posts.filter((p) => p.id !== id) }));
export function hidePost(id: string, say: string) {
  patch((s) => ({ gone: [...s.gone, id] }));
  if (say) blueUpdateToast(say, { undo: () => patch((s) => ({ gone: s.gone.filter((x) => x !== id) })) });
}
/** Blocking is yours alone: they stay in the room, and so do you. */
export const setBlocked = (handle: string, on: boolean) =>
  patch((s) => ({ blocked: on ? [...new Set([...s.blocked, handle])] : s.blocked.filter((x) => x !== handle), shown: [] }));
/** One post or comment of theirs. It unblocks nobody. */
export const showAnyway = (id: string) => patch((s) => ({ shown: [...s.shown, id] }));
/** What you have said in rooms, all told. */
export const saidByMe = (s: RoomsState) =>
  s.contributed + s.posts.reduce((n, p) => n + Number(p.n === ME) + p.answers.filter((a) => a.n === ME).length, 0);
/** One pinned post a room. */
export function pinPost(p: RoomPost) {
  const on = !p.pin;
  const before = rooms.get().posts.find((x) => x.room === p.room && x.pin)?.id;
  patch((s) => ({ posts: s.posts.map((x) => (x.room === p.room ? { ...x, pin: on && x.id === p.id } : x)) }));
  greenSuccessToast(on ? 'Pinned to the top of the room' : 'Unpinned', { undo: () =>
    patch((s) => ({ posts: s.posts.map((x) => (x.room === p.room ? { ...x, pin: x.id === before } : x)) })) });
}
export function markRead(room?: string) {
  if (!rooms.get().posts.some((p) => p.fresh && (!room || p.room === room))) return;
  patch((s) => ({ posts: s.posts.map((p) => (!room || p.room === room ? { ...p, fresh: false } : p)) }));
}

// ------------------------------------------------------------------ invites
/** Whether you got in. */
export function acceptInvite(id: string): boolean {
  const s = rooms.get();
  const v = s.invites.find((x) => x.room.id === id);
  if (!v) return false;
  if (s.rooms.length >= JOIN_MAX) {
    redErrorToast('You’re in 111 rooms, the most there is', { description: 'Leave one to join another.' });
    return false;
  }
  if (v.nowFull || leftIn(v.room) === 0) {
    patch(() => ({ invites: s.invites.map((x) => (x === v ? { ...v, expired: true } : x)) }));
    redErrorToast('Invite expired', { description: `${v.room.name} is full.` });
    return false;
  }
  patch(() => ({
    invites: s.invites.filter((x) => x !== v),
    rooms: [...s.rooms, { ...v.room, by: v.by, m: [...v.room.m, { n: ME, role: 'member' }] }],
  }));
  greenSuccessToast('You’re in', { description: 'The door’s open. Say hello to the people already inside.' });
  return true;
}
export function declineInvite(id: string) {
  const before = rooms.get().invites;
  const at = before.findIndex((x) => x.room.id === id);
  const v = before[at];
  patch((s) => ({ invites: s.invites.filter((x) => x.room.id !== id), elsewhere: [...s.elsewhere, id] }));
  if (v.expired) return;
  blueUpdateToast(`Declined. ${firstOf(v.by)} isn’t told.`, { undo: () =>
    patch((s) => ({ invites: [...s.invites.slice(0, at), v, ...s.invites.slice(at)] })) });
}
export const sendInvites = (room: string, list: string[]) =>
  patch((s) => ({
    sent: [...list.map((to) => ({ id: ++uid, to, room, when: 'Just now', state: 'waiting' as const })), ...s.sent],
  }));
export const revokeInvite = (id: number) => patch((s) => ({ sent: s.sent.filter((x) => x.id !== id) }));

// -------------------------------------------------------------------- rooms
export function startCreate(from?: string[]) {
  if (ownedCount(rooms.get()) >= OWN_MAX) {
    redErrorToast('You own 11 rooms, the most there is', { description: 'Delete one to start another.' });
    return;
  }
  roomModal.set({ k: 'create', from });
}
export function createRoom(id: string, name: string, invited: string[]) {
  patch((s) => ({
    rooms: [{ id, no: 300 + ++uid, name, about: '', date: isoToday(), said: 0, held: 0, made: true, m: [{ n: ME, role: 'owner' }] }, ...s.rooms],
  }));
  sendInvites(id, invited);
}
export const editRoom = (id: string, v: Pick<Room, 'name' | 'about' | 'pic' | 'bn' | 'greeting' | 'plainGreeting'>) => patchRoom(id, () => v);
export const settleRoom = (id: string) => patchRoom(id, () => ({ set: true, handed: undefined }));
export function muteRoom(r: Room) {
  patchRoom(r.id, () => ({ muted: !r.muted }));
  blueUpdateToast(r.muted ? 'Room unmuted' : 'Room muted', { undo: () => patchRoom(r.id, () => ({ muted: r.muted })) });
}
export const appointAll = (id: string, list: string[]) =>
  patchRoom(id, (r) => {
    const last = Math.max(0, ...r.m.map((y) => y.at ?? 0));
    return { m: r.m.map((x) => (list.includes(x.n) ? { ...x, role: 'admin', at: last + 1 + list.indexOf(x.n) } : x)) };
  });
export const toggleSuccessor = (id: string, n: string) =>
  patchRoom(id, ({ successors: was = [] }) => ({ successors: was.includes(n) ? was.filter((x) => x !== n) : [...was, n].slice(0, SUCCESSORS_MAX) }));
export const setRules = (id: string, rules: RoomRule[]) => patchRoom(id, () => ({ rules }));
export function appoint(id: string, n: string) {
  const before = roomBy(rooms.get(), id)?.m ?? [];
  appointAll(id, [n]);
  greenSuccessToast(`${n} is an admin`, { undo: () => patchRoom(id, () => ({ m: before })), description: 'They can invite and remove members, edit the room and create salons.' });
}
export function demote(id: string, n: string) {
  const before = roomBy(rooms.get(), id)?.m ?? [];
  patchRoom(id, (r) => ({ m: r.m.map((x) => (x.n === n ? { n, role: 'member' } : x)) }));
  greenSuccessToast(`${n} is a member now`, { undo: () => patchRoom(id, () => ({ m: before })) });
}
/** Out of the room, and out of running its salons: those go to the owner. */
export function kick(id: string, n: string) {
  patchRoom(id, (r) => ({ m: r.m.filter((x) => x.n !== n), successors: r.successors?.filter((x) => x !== n) }));
  patch((s) => {
    const owner = roomBy(s, id)?.m.find((x) => x.role === 'owner')?.n ?? ME;
    return {
      events: s.events.map((e) =>
        e.room !== id ? e : { ...e, by: e.by === n ? owner : e.by, co: e.co.filter((c) => c !== n && !(e.by === n && c === owner)) }),
    };
  });
  greenSuccessToast(`${n} was removed`);
}
/** Leaving takes you out of the room's salons too, and the ones you hosted
 *  pass to the owner. */
export function leaveRoom(id: string, heirs: string[] = []) {
  patch((s) => {
    const r = roomBy(s, id);
    if (!r) return {};
    const owner = heirs[0] ?? r.m.find((x) => x.role === 'owner')?.n ?? '';
    return {
      rooms: s.rooms.filter((x) => x.id !== id),
      elsewhere: [...s.elsewhere, id],
      posts: s.posts.filter((p) => p.room !== id),
      sent: s.sent.filter((x) => x.room !== id),
      events: s.events.map((e) => {
        if (e.room !== id) return e;
        const by = e.by === ME ? owner : e.by;
        return { ...e, by, co: e.co.filter((n) => n !== ME && n !== by) };
      }),
    };
  });
}
export const deleteRoom = (id: string) =>
  patch((s) => ({
    rooms: s.rooms.filter((r) => r.id !== id),
    events: s.events.filter((e) => e.room !== id),
    sent: s.sent.filter((x) => x.room !== id),
    posts: s.posts.filter((p) => p.room !== id),
  }));

// ------------------------------------------------------------------- events
export type EventForm = Pick<RoomEvent, 'name' | 'about' | 'date' | 'start' | 'end' | 'out'>;
/** Its link is on the form before it is saved, so its id is made first. */
export const newSalonId = () => `salon-${++uid}`;
/** One you create is addressed by the same number its invite code carries. */
export const salonLink = (room: string, id: string, no: number) => `relethe.com/r/${room}/${id.startsWith('salon-') ? `salon-${no}` : id}`;
/** The next salon's number in its room. */
export const nextSalon = (s: RoomsState, r: Room) => Math.max(r.held, ...s.events.filter((e) => e.room === r.id).map((e) => e.no)) + 1;
/** THE INVITE CODE (owner, 2026-12-24): the first letters of the room's first
 *  three words, then the last two digits of the salon's number in the room and
 *  of the room's number on Relethe. A name with fewer words lends more of its
 *  last one: Updating Priors is UPR. */
export function salonCode(r: Room, no: number) {
  const words = r.name.toUpperCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const first = words.slice(0, 3).map((w) => [...w][0]).join('');
  const letters = (first + [...(words[words.length - 1] ?? '')].slice(1).join('') + 'XXX').slice(0, 3);
  const two = (n: number) => String(n % 100).padStart(2, '0');
  return `#${letters}${two(no)}${two(r.no)}`;
}
export function saveEvent(room: string, v: EventForm, id: string) {
  const s = rooms.get();
  if (s.events.some((e) => e.id === id)) {
    /* Whoever is taken off the list is out; whoever is put back attends. */
    patchEvent(id, (e) => {
      const back = e.out.filter((n) => !v.out.includes(n));
      return {
        ...v,
        list: [...e.list.filter((n) => !v.out.includes(n)), ...back],
        going: e.going + back.length - v.out.filter((n) => !e.out.includes(n)).length,
      };
    });
    return;
  }
  const r = roomBy(s, room);
  if (!r) return;
  /* Invited is attending, until they say they can't make it. */
  const list = peopleOf(r).map((x) => x.n).filter((n) => n !== ME && !v.out.includes(n));
  patch(() => ({ events: [...s.events, { ...v, id, no: nextSalon(s, r), room, by: ME, co: [], going: list.length + 1, mine: true, list }] }));
}
/** How long it is down for, in minutes. */
const lasts = (e: RoomEvent) => {
  const [from, to] = [e.start, e.end].map((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)));
  return (to - from + 1440) % 1440 || 60;
};
/** The host opens it, on the hour or whenever they are ready. It keeps the
 *  length it was given. */
export function startSalon(id: string) {
  const at = Date.now();
  patchEvent(id, (e) => ({ now: true, at, date: isoOf(at), start: hourOf(at), end: hourOf(at + lasts(e) * 60000) }));
  walkIn(id);
}
/** Over, for everyone. */
export function finishSalon(id: string) {
  const e = rooms.get().events.find((x) => x.id === id);
  if (!e || !onNow(e)) return;
  const l = live.get();
  const people = l?.id === id ? l.h.people : e.call?.people ?? e.going;
  patchEvent(id, () => ({ now: false, past: true, end: hourOf(Date.now()), going: people, call: undefined }));
  patchRoom(e.room, (r) => ({ held: r.held + 1 }));
}
/** A SALON ENDS WHEN ITS TIME IS UP or a host ends it, and not when its host
 *  leaves (owner, 2026-12-25). */
const timed = new Set<string>();
function runDown(id: string) {
  const e = rooms.get().events.find((x) => x.id === id);
  if (!e?.at || timed.has(id)) return;
  timed.add(id);
  window.setTimeout(() => {
    timed.delete(id);
    if (live.get()?.id === id) endHouse();
    else finishSalon(id);
  }, Math.max(60000, e.at + lasts(e) * 60000 - Date.now()));
}
export type NewTime = Pick<RoomEvent, 'date' | 'start' | 'end'>;
export function postponeEvent(id: string, t: NewTime) {
  patchEvent(id, () => t);
  greenSuccessToast('Salon postponed', { description: `Everyone attending has been told. It’s now ${dayOf(t.date)}, ${clock(t.start)}.` });
}
export const cancelEvent = (id: string) => patchEvent(id, () => ({ off: true }));
export function toggleGoing(e: RoomEvent) {
  const mine = !e.mine;
  patchEvent(e.id, () => ({ mine, going: e.going + (mine ? 1 : -1) }));
  const undo = () => patchEvent(e.id, () => ({ mine: e.mine, going: e.going }));
  if (mine) greenSuccessToast('You’re attending', { undo, description: `${dayOf(e.date)}, ${clock(e.start)}.` });
  else greenSuccessToast('You’re not attending anymore', { undo, description: `${firstOf(e.by)} has been told.` });
}
export function addCo(id: string, n: string) {
  patchEvent(id, (e) => ({ co: [...e.co, n] }));
  greenSuccessToast(`${n} is a co-host now`, { undo: () => patchEvent(id, (e) => ({ co: e.co.filter((c) => c !== n) })) });
}
export function dropCo(e: RoomEvent, n: string) {
  patchEvent(e.id, (x) => ({ co: x.co.filter((c) => c !== n) }));
  greenSuccessToast(`${n} is no longer a co-host`, { undo: () => patchEvent(e.id, () => ({ co: e.co })) });
}
// --------------------------------------------------------------- open-house
/** The call you are in. `h` is a copy: the list keeps its own while you're in.
 *  An Open-house is voice only (owner, 2026-12-24); a salon has the camera. */
export type Live = {
  id: string;
  /** `lobby` comes before a match's call opens. */
  phase: 'lobby' | 'joining' | 'in' | 'lost' | 'failed' | 'ended';
  mic: boolean;
  cam: boolean;
  h: House;
  /** Your hand is up. */
  hand: boolean;
  captions: boolean;
  /** Who is speaking, and their words for the captions. */
  talking?: string;
  line?: string;
  /** What someone just reacted with, by name. */
  reacts: Record<string, string>;
  /** A SALON'S OWN: your screen is up, whoever isn't on the list waits to be
   *  let in, and who is waiting. */
  sharing?: boolean;
  door?: 'open' | 'ask';
  knocks?: string[];
  /** For the first moment of it, your screen is still on its way. */
  starting?: boolean;
  /** Someone else has their screen up. */
  presenting?: string;
  /** Whose hand is up, besides yours, and who was asked to come in. */
  hands?: string[];
  asked?: string[];
  /** Each reaction once, to float up and go. */
  floats?: { id: number; n: string; e: string }[];
  /** A MATCH'S OWN: where the other person is. `gone`
   *  lost their connection. */
  them?: 'away' | 'late' | 'here' | 'gone';
  /** You told them you're in the call and waiting. */
  nudged?: boolean;
  /** ASK TO SHARE, while they share: you asked, then it is your turn. */
  turn?: 'asked' | 'yours';
};
/** Who has you blocked. Nobody does until `?rooms=blocked`. */
export const blocksMe = (handle?: string) => scene === 'blocked' && handle === personOf('Theo Lark').handle;
/** Whether the call you are in is open, or a disc in the corner. */
export const houseOpen = createStore(false);
export const live = createStore<Live | null>(null);
/** The salon you just left, until you go back in or close the page that says so. */
export const salonLeft = createStore<string | null>(null);
let timers: number[] = [];
export const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, ms));
const stop = () => {
  timers.forEach(clearTimeout);
  timers = [];
};
const now = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
export const tuneLive = (f: (l: Live) => Partial<Live>) => live.set((l) => (l ? { ...l, ...f(l) } : l));
export const tuneHouse = (f: (h: House) => Partial<House>) => {
  tuneLive((l) => ({ h: { ...l.h, ...f(l.h) } }));
  const l = live.get();
  if (l && !l.h.salon) patch((s) => ({ houses: s.houses.map((x) => (x.id === l.id ? l.h : x)) }));
};
const arrive = (n: string, line?: string) =>
  tuneHouse((h) => ({
    on: [...h.on, n],
    people: h.people + 1,
    /* Into someone else's salon, you come in muted. */
    muted: h.salon && h.host !== ME && n !== ME ? [...h.muted, n] : h.muted,
    chat: line ? [...h.chat, { who: n, time: now(), text: line }] : h.chat,
  }));

const GUESTS: [string, string][] = [
  ['Maya Frost', 'Joining in. Hi.'],
  ['Theo Lark', 'Good to be here.'],
  ['Iris Morrow', 'Listening in for a bit.'],
];

/** A salon under way is the same call an Open-house is, for one room. */
function salonCall(id: string): House | undefined {
  const s = rooms.get();
  const e = s.events.find((x) => x.id === id);
  if (!e || !onNow(e) || !invitedTo(e)) return undefined;
  if (e.call) return e.call;
  const mine = e.by === ME;
  /* Your own opens empty, and people come in. */
  const on = mine ? [] : e.list;
  const said = mine ? [] : SALON_TALK[id]?.chat.filter((c) => on.includes(c.who)) ?? [];
  return {
    id, salon: orgOf(s, e), host: e.by, title: e.name, at: e.at ?? Date.now(), people: on.length, on, chat: said.map((c) => ({ ...c, time: now() })), co: e.co, speakers: [], asks: [],
    muted: on.slice(4), dark: [...on.slice(2, 3), ...on.slice(6)], phones: on.slice(4, 6), who: 'everyone',
  };
}

let failNext = scene === 'failed';
/** ONE CALL AT A TIME (owner, 2026-12-25). A salon, an Open-house and a match's
 *  meeting are all calls: you leave one to join another. Says so, and answers
 *  whether you are in one. `next` finishes "Leave the salon to". */
export function busy(next: string, id?: string) {
  const l = live.get();
  if (!l || l.id === id || l.phase === 'ended' || l.phase === 'failed') return false;
  const out = l.h.meet ? `Leave your call with ${firstOf(l.h.host)}` : l.h.salon ? 'Leave the salon' : l.h.host === ME ? 'End your Open-house' : 'Leave the Open-house';
  redErrorToast(`You’re currently in ${l.h.meet ? 'a call' : l.h.salon ? 'a salon' : 'an Open-house'}.`, { description: `${out} to ${next}.` });
  return true;
}
export function walkIn(id: string) {
  salonLeft.set(null);
  const h = rooms.get().houses.find((x) => x.id === id) ?? salonCall(id);
  if (live.get()?.id === id && live.get()?.phase === 'in') return;
  leaveLive(id);
  if (!h) return;
  if (h.salon) runDown(id);
  const fresh = h.on.length === 0;
  live.set({ id, phase: 'joining', mic: false, cam: false, h, hand: false, captions: Boolean(h.salon), reacts: {} });
  const fails = failNext;
  failNext = false;
  later(() => {
    if (fails) {
      tuneLive(() => ({ phase: 'failed' }));
      return;
    }
    tuneLive(() => ({ phase: 'in' }));
    if (!live.get()?.h.on.includes(ME)) arrive(ME);
    if (h.salon) {
      goingsOn(h);
      talk(0);
    } else floor(0);
    if (h.host === ME && fresh) {
      if (h.salon) orangeDoneToast('Your salon is on', { description: 'Everyone invited has been told. Its address and invite code are at the top of the call.' });
      const s = rooms.get();
      const e = s.events.find((x) => x.id === id);
      const inRoom = (e && roomBy(s, e.room)?.m.map((x) => x.n).filter((n) => n !== ME && !e.out.includes(n))) ?? GUESTS.map(([n]) => n);
      inRoom.slice(0, GUESTS.length).forEach((n, i) => later(() => arrive(n, GUESTS[i][1]), 1800 * (i + 1)));
      /* Where anyone may speak, someone does; otherwise someone asks to. */
      if (!h.salon) later(() => tuneHouse((x) => (x.who === 'everyone' && x.on.includes('Maya Frost') && !onStage(x, 'Maya Frost') ? { speakers: [...x.speakers, 'Maya Frost'] } : {})), 7000);
      if (!h.salon) later(() => tuneHouse((x) => ({ asks: x.on.includes('Theo Lark') && !maySpeak(x, 'Theo Lark') ? [...x.asks, 'Theo Lark'] : x.asks })), 9000);
    }
    if (scene === 'lost') {
      later(() => tuneLive(() => ({ phase: 'lost' })), 4000);
      later(() => {
        tuneLive(() => ({ phase: 'in' }));
        blueUpdateToast('You’re back');
      }, 7000);
    }
    if (scene === 'ended' && h.host !== ME) {
      later(() => {
        patch((s) => ({ houses: s.houses.filter((x) => x.id !== id) }));
        over();
      }, 4000);
    }
  }, 1400);
}
/** It ended while you were in it. Open, its panel says so; a disc in the corner
 *  goes, and a toast says so instead. */
function over() {
  const l = live.get();
  if (l && !houseOpen.get()) {
    live.set(null);
    orangeDoneToast(l.h.salon ? 'Your salon has ended' : `${firstOf(l.h.host)}’s Open-house has ended`, { description: l.h.title });
  } else tuneLive(() => ({ phase: 'ended' }));
}
/** Out of whatever call you are in. Your own Open-house ends with you; a salon
 *  goes on, and you can come back. `keep`: the one you are about to join (or
 *  rejoin). */
export function leaveLive(keep?: string) {
  stop();
  const l = live.get();
  if (l?.h.salon) {
    if (l.phase === 'in' || l.phase === 'lost') {
      const on = l.h.on.filter((n) => n !== ME);
      patchEvent(l.id, () => ({ call: { ...l.h, on, people: on.length } }));
    }
  } else if (l && l.h.host === ME && l.id !== keep) {
    if (l.phase !== 'ended') closeHouse(l);
  }
  else if (l && l.h.on.includes(ME)) tuneHouse((h) => ({ on: h.on.filter((n) => n !== ME), people: h.people - 1 }));
  live.set(null);
}
/** LEAVE, in a salon: out of it, with a page that says it carries on and takes
 *  you back in. */
export function leaveSalon() {
  const id = live.get()?.id ?? null;
  leaveLive();
  salonLeft.set(id);
}
/** Off the list and into your history. */
const closeHouse = (l: Live) =>
  patch((s) => ({
    houses: s.houses.filter((x) => x.id !== l.id),
    history: [{ ...l.h, people: Math.max(0, l.h.on.length - 1), mins: Math.max(1, Math.round((Date.now() - l.h.at) / 60000)) }, ...s.history],
  }));
export function openHouse(title: string, who: WhoSpeaks) {
  leaveLive();
  const id = `mine-${++uid}`;
  patch((s) => ({ houses: [{ id, host: ME, title, at: Date.now(), people: 0, on: [], chat: [], co: [], speakers: [], asks: [], muted: [], who }, ...s.houses] }));
  houseOpen.set(true);
  walkIn(id);
}
export function endHouse() {
  stop();
  const l = live.get();
  if (!l) return;
  if (l.h.salon) finishSalon(l.id);
  else closeHouse(l);
  over();
}
/** One Open-house, wherever it is kept: the list, your history, and the copy
 *  you are in. */
function onHouse(id: string, f: (h: House) => House) {
  const each = (l: House[]) => l.map((x) => (x.id === id ? f(x) : x));
  patch((s) => ({ houses: each(s.houses), history: each(s.history) }));
  live.set((l) => (l?.id === id ? { ...l, h: f(l.h) } : l));
}
/** Your thumbs down or save on one in the list, whether or not you are
 *  in it. */
export function markHouse(id: string, what: 'disliked' | 'saved', on: boolean) {
  onHouse(id, (h) => ({ ...h, [what]: on }));
}
export const clapHouse = (id: string) => onHouse(id, (h) => ({ ...h, claps: (h.claps ?? 0) + 1 }));
/** A comment from the list is a line in its chat. */
export function commentOnHouse(id: string, text: string) {
  onHouse(id, (h) => ({ ...h, chat: [...h.chat, { who: ME, time: now(), text }] }));
}

// ------------------------------------------------------- who has the floor
export const helps = (h: House, n = ME) => h.host === n || h.co.includes(n);
/** Host, co-hosts and speakers have a mic; everyone does when the host says
 *  so. Anyone else asks. */
export const onStage = (h: House, n: string) => helps(h, n) || h.speakers.includes(n);
export const maySpeak = (h: House, n = ME) => onStage(h, n) || h.who === 'everyone';
/** Whose camera is on, in a salon. The sample crowd has no pictures to show. */
export const camOn = (l: Live, n: string) => (n === ME ? l.cam : Boolean(personOf(n).avatar) && !l.h.dark?.includes(n));
/** Whose mic is on. */
export const micOn = (l: Live, n: string) => (n === ME ? l.mic : !l.h.muted.includes(n));
export function toggleMic() {
  const l = live.get();
  if (!l) return;
  if (!l.h.salon && !l.mic && !onStage(l.h, ME)) tuneHouse((h) => ({ speakers: [...h.speakers, ME] }));
  tuneLive(() => ({ mic: !l.mic, hand: false }));
}
export const toggleCam = () => tuneLive((l) => ({ cam: !l.cam }));
/** One screen at a time (owner, 2026-12-28): not while someone else's is up. */
export function toggleShare() {
  const now = live.get();
  const on = !now?.sharing;
  if (on && now?.presenting && now.h.on.includes(now.presenting)) return;
  /* Theirs ended if they left, so it doesn't come back with them. */
  tuneLive((l) => ({ sharing: on, starting: on, turn: undefined, presenting: on ? undefined : l.presenting }));
  if (on) later(() => tuneLive(() => ({ starting: false })), 1400);
}
/** Theirs, stopped by whoever runs the salon. */
export const stopPresenting = () => tuneLive(() => ({ presenting: undefined }));
/** Whether people walk in, or wait for a host. Set to wait, someone does. */
export function setDoor(door: 'open' | 'ask') {
  const l = live.get();
  if (!l) return;
  if (door === 'open') l.knocks?.forEach((n) => arrive(n));
  tuneLive(() => ({ door, knocks: [] }));
  if (door === 'ask') later(() => {
    const x = live.get();
    const n = x?.door === 'ask' && awayFrom(x)[0];
    if (n) tuneLive((y) => ({ knocks: [...(y.knocks ?? []), n] }));
  }, 4000);
}
export function answerKnock(n: string, come: boolean) {
  tuneLive((l) => ({ knocks: l.knocks?.filter((x) => x !== n) }));
  if (come) arrive(n);
}
/** Invited to the salon and not in it yet. */
export function awayFrom(l: Live) {
  const s = rooms.get();
  const e = s.events.find((x) => x.id === l.id);
  const r = e && roomBy(s, e.room);
  return r ? peopleOf(r).map((x) => x.n).filter((n) => n !== ME && !e.out.includes(n) && !l.h.on.includes(n) && !l.knocks?.includes(n)) : [];
}
/** Asks one of them in. They turn up a moment later. */
export function callIn(n: string) {
  /* In a salon the row itself says Asked. */
  if (live.get()?.h.salon) {
    tuneLive((l) => ({ asked: [...(l.asked ?? []), n] }));
    later(() => {
      tuneLive((l) => ({ asked: l.asked?.filter((x) => x !== n) }));
      if (!live.get()?.h.on.includes(n)) arrive(n);
    }, 2600);
    return;
  }
  let asked = true;
  greenSuccessToast(`${n} has been asked in`, { undo: () => {
    asked = false;
    if (live.get()?.h.on.includes(n)) sendOff(n);
  } });
  later(() => {
    if (asked && !live.get()?.h.on.includes(n)) arrive(n);
  }, 2600);
}
export const toggleCaptions = () => tuneLive((l) => ({ captions: !l.captions }));
/** Your hand. If you need the floor for it, the host gives it to you. */
export function toggleHand() {
  const l = live.get();
  if (!l) return;
  const hand = !l.hand;
  tuneLive(() => ({ hand }));
  if (!hand || maySpeak(l.h)) return;
  later(() => {
    if (!live.get()?.hand) return;
    tuneHouse((h) => ({ speakers: [...h.speakers, ME] }));
    tuneLive(() => ({ hand: false }));
    orangeDoneToast('You can speak now', { description: `${firstOf(l.h.host)} gave you the floor. Your mic is off until you turn it on.` });
  }, 3500);
}
export function react(emoji: string, n = ME) {
  const id = ++uid;
  tuneLive((l) => ({ reacts: { ...l.reacts, [n]: emoji }, floats: [...(l.floats ?? []), { id, n, e: emoji }] }));
  later(() => tuneLive((l) => ({ floats: l.floats?.filter((x) => x.id !== id) })), 2300);
  later(() => tuneLive((l) => {
    const { [n]: was, ...rest } = l.reacts;
    return was === emoji ? { reacts: rest } : {};
  }), 3200);
}
const LINES = [
  'I keep calling it a timing problem.',
  'It isn’t one, and I think everyone here knows that.',
  'Say more about the part you skipped.',
  'We tried that for a year before we admitted it.',
  'What would you do if nobody was watching?',
  'That’s the honest version. Start there.',
];
/** The floor passes round, so the tiles and the captions have a voice. */
function floor(turn: number, wait = 2400) {
  later(() => {
    const l = live.get();
    if (!l || l.phase === 'ended') return;
    const voices = l.h.on.filter((n) => n !== ME && (l.h.salon || onStage(l.h, n)) && !l.h.muted.includes(n));
    const all = l.mic ? [...voices, ME] : voices;
    /* A breath between two people. */
    const talking = turn % 4 === 3 ? undefined : all[Math.floor(turn / 4) % Math.max(1, all.length)];
    const line = talking && talking !== ME ? LINES[turn % LINES.length] : undefined;
    tuneLive(() => ({ talking, line }));
    if (turn % 7 === 5) {
      const n = l.h.on.find((x) => x !== ME && x !== talking);
      if (n) react('👏', n);
    }
    floor(turn + 1, line ? spoken(line) : 2400);
  }, wait);
}

/** A salon's talk: one person at a time, each for as long as their line takes.
 *  Anyone muted is passed over, and with your mic on you get a turn. */
export function talk(turn: number) {
  const l = live.get();
  if (!l || l.phase === 'ended') return;
  const script = l.h.meet ? matchTalk(l.h.host) : SALON_TALK[l.id];
  const turns: Turn[] = (script && (l.sharing ? script.yours : l.presenting ? script.shown : script.talk))
    ?? l.h.on.filter((n) => n !== ME).map((n, i) => [n, LINES[i % LINES.length]]);
  const able = turns.filter(([n]) => l.h.on.includes(n) && !l.h.muted.includes(n));
  if (l.mic) able.push([ME, '']);
  const [who, line] = able[turn % Math.max(1, able.length)] ?? [undefined, ''];
  tuneLive(() => ({ talking: who, line: line || undefined }));
  if (turn % 4 === 2) {
    const n = l.h.on.find((x) => x !== ME && x !== who);
    if (n) later(() => react('👏', n), 1800);
  }
  later(() => talk(turn + 1), line ? spoken(line) : 3000);
}
/** What happens in a salon while you are in it: a hand goes up, a line comes in,
 *  and whatever the review scene is about. */
function goingsOn(h: House) {
  const script = SALON_TALK[h.id];
  if (h.host === ME) return;
  if (script) {
    later(() => tuneLive((l) => (l.h.on.includes(script.hand) ? { hands: [script.hand] } : {})), 9000);
    later(() => tuneHouse((x) => ({ chat: x.chat.some((c) => c.text === script.later.text) ? x.chat : [...x.chat, { ...script.later, time: now() }] })), 12000);
  }
  if (scene === 'waiting') tuneLive((l) => ({ door: 'ask', knocks: awayFrom(l).slice(0, 2) }));
  if (scene === 'presenting' && script) {
    tuneHouse((x) => ({ muted: off(x.muted, script.presenter) }));
    tuneLive(() => ({ presenting: script.presenter }));
  }
  if (scene === 'cohost') {
    later(() => {
      if (live.get()?.h.co.includes(ME)) return;
      tuneHouse((x) => ({ co: [...x.co, ME] }));
      patchEvent(h.id, (e) => ({ co: [...e.co, ME] }));
      orangeDoneToast('You’re a co-host now', { description: `${firstOf(h.host)} made you one. You can let people in, mute or remove them, and end the salon.` });
    }, 5000);
  }
}

// ------------------------------------------------------------ hosting tools
export const setHouseTitle = (title: string) => tuneHouse(() => ({ title }));
export const setWhoSpeaks = (who: WhoSpeaks) => tuneHouse(() => ({ who }));
const off = (l: string[], n: string) => l.filter((x) => x !== n);
export function giveFloor(n: string) {
  const l = live.get();
  if (!l) return;
  if (l.h.speakers.length >= SPEAKERS_MAX) {
    redErrorToast(`${SPEAKERS_MAX} people can speak at once`, { description: 'Move someone to the listeners first.' });
    return;
  }
  tuneHouse((h) => ({ speakers: [...off(h.speakers, n), n], asks: off(h.asks, n), co: off(h.co, n) }));
}
export const denyFloor = (n: string) => tuneHouse((h) => ({ asks: off(h.asks, n) }));
export const toListeners = (n: string) => tuneHouse((h) => ({ speakers: off(h.speakers, n), co: off(h.co, n), muted: off(h.muted, n) }));
export function makeCoHost(n: string) {
  const l = live.get();
  if (!l) return;
  if (l.h.co.length >= COHOSTS_MAX) {
    redErrorToast(`${COHOSTS_MAX} co-hosts is the most there can be`, { description: 'Remove one to add another.' });
    return;
  }
  const { co, speakers } = l.h;
  tuneHouse((h) => ({ co: [...off(h.co, n), n], speakers: off(h.speakers, n), asks: off(h.asks, n) }));
  greenSuccessToast(`${n} is a co-host now`, { undo: () => tuneHouse(() => ({ co, speakers })) });
}
export function dropCoHost(n: string) {
  const was = live.get()?.h;
  if (!was) return;
  tuneHouse((h) => ({ co: off(h.co, n), speakers: h.salon ? h.speakers : [...off(h.speakers, n), n] }));
  if (was.salon) greenSuccessToast(`${n} is no longer a co-host`, { undo: () => tuneHouse(() => ({ co: was.co })) });
}
/** Whoever is stopped mid-sentence isn't speaking any more. */
const hush = (n: string) => tuneLive((l) => (l.talking === n ? { talking: undefined, line: undefined } : {}));
export function muteThem(n: string, on = true) {
  tuneHouse((h) => ({ muted: on ? [...off(h.muted, n), n] : off(h.muted, n) }));
  if (on) hush(n);
}
const sendOff = (n: string) =>
  tuneHouse((h) => ({
    on: off(h.on, n), people: h.people - 1, co: off(h.co, n), speakers: off(h.speakers, n), asks: off(h.asks, n), muted: off(h.muted, n),
  }));
export function putOut(n: string) {
  sendOff(n);
  hush(n);
  tuneLive((l) => ({ hands: l.hands?.filter((x) => x !== n), presenting: l.presenting === n ? undefined : l.presenting }));
  greenSuccessToast(`${n} was removed`, { description: 'They can’t come back into this one.' });
}
/** Asks people in. The first of them turns up a moment later, with the floor. */
export function askIn(list: string[], as: 'co' | 'speakers') {
  const l = live.get();
  if (!l) return;
  const here = list.filter((n) => l.h.on.includes(n));
  const away = list.filter((n) => !l.h.on.includes(n));
  here.forEach((n) => (as === 'co' ? makeCoHost(n) : giveFloor(n)));
  if (away.length === 0) return;
  greenSuccessToast(away.length === 1 ? `${away[0]} has been asked in` : `${away.length} people have been asked in`);
  later(() => {
    arrive(away[0]);
    if (as === 'co') makeCoHost(away[0]);
    else giveFloor(away[0]);
  }, 2600);
}
export const sayInHouse = (text: string) => tuneHouse((h) => ({ chat: [...h.chat, { who: ME, time: now(), text }] }));
export const houseLink = (id: string) => `relethe.com/open-house/${id}`;
