import { createContext, useContext } from 'react';
import { toast, undoToast } from '../ds';
import type { PostMediaSpec, PostTag } from '../ds';
import { createStore } from './store';
import {
  JOIN_MAX, ME, OWN_MAX, OWNS_MOST, personOf, ROOM_MAX, seedRooms, SUCCESSORS_MAX,
  type House, type Role, type Room, type RoomEvent, type RoomMember, type RoomPost, type RoomRule, type RoomsState,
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
export type Scene = 'new' | 'full' | 'handed' | 'failed' | 'lost' | 'ended' | 'blocked';
const scene = (typeof window === 'undefined'
  ? null
  : new URLSearchParams(window.location.search).get('rooms')) as Scene | null;

function start(): RoomsState {
  const s = seedRooms();
  if (scene === 'new') return { ...s, rooms: [], invites: [], sent: [], posts: [], events: [], houses: [], contributed: 0 };
  if (scene === 'blocked') s.blocked = [personOf('Marcus Webb').handle];
  if (scene === 'full') {
    const room: Room = {
      id: 'long-arguments', name: 'Long Arguments', about: 'One question, a month at a time.', date: '2026-01-12', said: 5120, held: 31,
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
  | { at: 'row'; row: 'Rooms' | 'Invites' | 'Open-house' | 'Salons' | 'Manage' }
  | { at: 'room'; id: string; sub?: 'people' }
  /** `timeline`: opened from the timeline, so Back returns there. */
  | { at: 'post'; id: string; timeline?: boolean }
  | { at: 'event'; id: string }
  | { at: 'live' };
export const roomPlace = createStore<RoomPlace>({ at: 'row', row: 'Rooms' });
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
}>({ home: 'all', invites: 'received', events: 'upcoming' });
/** The rail row a place belongs to. */
export const rowOf = (p: RoomPlace) =>
  p.at === 'row' ? p.row : p.at === 'event' ? 'Salons' : p.at === 'live' ? (live.get()?.h.salon ? 'Salons' : 'Open-house') : 'Rooms';

export type RoomModalSpec =
  | { k: 'create'; from?: string[] }
  /** `pick`: opened from outside a room, so it asks which one. */
  | { k: 'invite'; room: string; pick?: boolean }
  | { k: 'settings'; room: string }
  /** `over`: opened from the room's settings, which it goes back to. */
  | { k: 'edit' | 'admins' | 'rules' | 'successor'; room: string; over?: 'settings' }
  | { k: 'event'; room: string; id?: string; pick?: boolean }
  | { k: 'report'; n: string }
  | { k: 'unfollow'; n: string }
  | { k: 'house' }
  | { k: 'leave'; room: string }
  | { k: 'delete'; room: string }
  | { k: 'demote'; room: string; n: string }
  | { k: 'kick'; room: string; n: string }
  | { k: 'revoke'; id: number }
  | { k: 'cancelEvent'; id: string }
  | { k: 'coHost'; id: string }
  | { k: 'endHouse' };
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
export const isoToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const noon = (d: string) => new Date(d + 'T12:00:00');
export const monthOf = (d: string) => noon(d).toLocaleDateString('en-US', { month: 'short' });
export const dayNumber = (d: string) => noon(d).getDate();
export const dayOf = (d: string) => noon(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
export const clock = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export const num = (n: number) => n.toLocaleString('en-US');
/** 1640 -> 1.6k. */
export const short = (n: number) => (n < 1000 ? String(n) : `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, '')}k`);
export const sinceOf = (r: Room) => noon(r.date).toLocaleDateString('en-US', { month: 'long' }) + ', ' + noon(r.date).getFullYear();
/** What the note under a room says: how you came to be in it. */
export const originOf = (r: Room) =>
  owns(r) || !r.by
    ? `Created on ${noon(r.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`
    : `You were invited by ${r.by}`;

// --------------------------------------------------------------------- posts
export function addPost(room: string, body: string, media: PostMediaSpec | null, tags: PostTag[]) {
  patch((s) => ({ posts: [{ id: `w${++uid}`, room, n: ME, t: 'now', body: body.trim(), tags, answers: [], media }, ...s.posts] }));
}
export function addAnswer(id: string, body: string, media?: PostMediaSpec | null) {
  patchPost(id, (p) => ({ answers: [{ id: `${id}-${++uid}`, n: ME, t: 'now', body: body.trim(), media }, ...p.answers] }));
}
export const dropAnswer = (id: string, answer: string) =>
  patchPost(id, (p) => ({ answers: p.answers.filter((a) => a.id !== answer) }));
export const markPost = (id: string, what: 'liked' | 'disliked' | 'echoed' | 'bookmarked', on: boolean) =>
  patchPost(id, () => ({ [what]: on }));
export const removePost = (id: string) => patch((s) => ({ posts: s.posts.filter((p) => p.id !== id) }));
export function hidePost(id: string, say: string) {
  patch((s) => ({ gone: [...s.gone, id] }));
  if (say) undoToast(say, () => patch((s) => ({ gone: s.gone.filter((x) => x !== id) })));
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
  patch((s) => ({ posts: s.posts.map((x) => (x.room === p.room ? { ...x, pin: on && x.id === p.id } : x)) }));
  toast(on ? 'Pinned to the top of the room' : 'Unpinned');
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
    toast('You’re in 111 rooms, the most there is', { type: 'info', description: 'Leave one to join another.' });
    return false;
  }
  if (v.nowFull || leftIn(v.room) === 0) {
    patch(() => ({ invites: s.invites.map((x) => (x === v ? { ...v, expired: true } : x)) }));
    toast('Invite expired', { type: 'info', description: `${v.room.name} is full.` });
    return false;
  }
  patch(() => ({
    invites: s.invites.filter((x) => x !== v),
    rooms: [...s.rooms, { ...v.room, by: v.by, m: [...v.room.m, { n: ME, role: 'member' }] }],
  }));
  toast('You’re in', { description: 'The door’s open. Say hello to the people already inside.' });
  return true;
}
export function declineInvite(id: string) {
  const before = rooms.get().invites;
  const at = before.findIndex((x) => x.room.id === id);
  const v = before[at];
  patch((s) => ({ invites: s.invites.filter((x) => x.room.id !== id), elsewhere: [...s.elsewhere, id] }));
  if (v.expired) return;
  undoToast(`Declined. ${firstOf(v.by)} isn’t told.`, () =>
    patch((s) => ({ invites: [...s.invites.slice(0, at), v, ...s.invites.slice(at)] })));
}
export const sendInvites = (room: string, list: string[]) =>
  patch((s) => ({
    sent: [...list.map((to) => ({ id: ++uid, to, room, when: 'Just now', state: 'waiting' as const })), ...s.sent],
  }));
export const revokeInvite = (id: number) => patch((s) => ({ sent: s.sent.filter((x) => x.id !== id) }));

// -------------------------------------------------------------------- rooms
export function startCreate(from?: string[]) {
  if (ownedCount(rooms.get()) >= OWN_MAX) {
    toast('You own 11 rooms, the most there is', { type: 'info', description: 'Delete one to start another.' });
    return;
  }
  roomModal.set({ k: 'create', from });
}
export function createRoom(id: string, name: string, invited: string[]) {
  patch((s) => ({
    rooms: [{ id, name, about: '', date: isoToday(), said: 0, held: 0, made: true, m: [{ n: ME, role: 'owner' }] }, ...s.rooms],
  }));
  sendInvites(id, invited);
}
export const editRoom = (id: string, v: Pick<Room, 'name' | 'about' | 'pic' | 'bn'>) => patchRoom(id, () => v);
export const settleRoom = (id: string) => patchRoom(id, () => ({ set: true, handed: undefined }));
export function muteRoom(r: Room) {
  patchRoom(r.id, () => ({ muted: !r.muted }));
  undoToast(r.muted ? 'Room unmuted' : 'Room muted', () => patchRoom(r.id, () => ({ muted: r.muted })));
}
export const appointAll = (id: string, list: string[]) =>
  patchRoom(id, (r) => {
    const last = Math.max(0, ...r.m.map((y) => y.at ?? 0));
    return { m: r.m.map((x) => (list.includes(x.n) ? { ...x, role: 'admin', at: last + 1 + list.indexOf(x.n) } : x)) };
  });
export const toggleSuccessor = (id: string, n: string) =>
  patchRoom(id, ({ successors: was = [] }) => ({ successors: was.includes(n) ? was.filter((x) => x !== n) : [...was, n].slice(0, SUCCESSORS_MAX) }));
export const setRules = (id: string, rules: RoomRule[]) => patchRoom(id, () => ({ rules }));
export const setRoomNotice = (id: string, k: 'noSalons' | 'noMembers', off: boolean) => patchRoom(id, () => ({ [k]: off }));
export function appoint(id: string, n: string) {
  appointAll(id, [n]);
  toast(`${n} is an admin`, { description: 'They can invite and remove members, edit the room and create salons.' });
}
export function demote(id: string, n: string) {
  patchRoom(id, (r) => ({ m: r.m.map((x) => (x.n === n ? { n, role: 'member' } : x)) }));
  toast(`${n} is a member now`);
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
  toast(`${n} was removed`);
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
export const setPref = (k: keyof RoomsState['prefs'], on: boolean) => patch((s) => ({ prefs: { ...s.prefs, [k]: on } }));

// ------------------------------------------------------------------- events
export type EventForm = Pick<RoomEvent, 'name' | 'about' | 'date' | 'start' | 'end' | 'out'>;
/** Its link is on the form before it is saved, so its id is made first. */
export const newSalonId = () => `salon-${++uid}`;
export const salonLink = (room: string, id: string) => `relethe.com/r/${room}/${id}`;
export function saveEvent(room: string, v: EventForm, id: string) {
  if (rooms.get().events.some((e) => e.id === id)) {
    /* Anyone taken off the list is out of what they had said yes to. */
    patchEvent(id, (e) => ({
      ...v,
      list: e.list.filter((n) => !v.out.includes(n)),
      going: e.going - e.list.filter((n) => v.out.includes(n)).length,
    }));
    return;
  }
  patch((s) => ({ events: [...s.events, { ...v, id, room, by: ME, co: [], going: 1, mine: true, list: [] }] }));
}
/** The host opens it, on the hour or whenever they are ready. */
export function startSalon(id: string) {
  patchEvent(id, () => ({ now: true }));
  walkIn(id);
}
const closeSalon = (l: Live) => {
  patchEvent(l.id, () => ({ now: false, past: true, going: l.h.people }));
  const room = rooms.get().events.find((e) => e.id === l.id)?.room;
  if (room) patchRoom(room, (r) => ({ held: r.held + 1 }));
};
export const cancelEvent = (id: string) => patchEvent(id, () => ({ off: true }));
export function toggleGoing(e: RoomEvent) {
  const mine = !e.mine;
  patchEvent(e.id, () => ({ mine, going: e.going + (mine ? 1 : -1) }));
  if (mine) toast('You’re going', { description: `${dayOf(e.date)}, ${clock(e.start)}.` });
  else toast('You’re not going anymore', { type: 'info' });
}
export function addCo(id: string, n: string) {
  patchEvent(id, (e) => ({ co: [...e.co, n] }));
  toast(`${n} is a co-host now`);
}
export function dropCo(e: RoomEvent, n: string) {
  patchEvent(e.id, (x) => ({ co: x.co.filter((c) => c !== n) }));
  undoToast(`${n} is no longer a co-host`, () => patchEvent(e.id, () => ({ co: e.co })));
}
// --------------------------------------------------------------- open-house
/** The call you are in. `h` is a copy: the list keeps its own while you're in. */
export type Live = { id: string; phase: 'joining' | 'in' | 'lost' | 'failed' | 'ended'; mic: boolean; cam: boolean; h: House };
export const live = createStore<Live | null>(null);
let timers: number[] = [];
const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, ms));
const stop = () => {
  timers.forEach(clearTimeout);
  timers = [];
};
const now = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
const tuneLive = (f: (l: Live) => Partial<Live>) => live.set((l) => (l ? { ...l, ...f(l) } : l));
const tuneHouse = (f: (h: House) => Partial<House>) => {
  tuneLive((l) => ({ h: { ...l.h, ...f(l.h) } }));
  const l = live.get();
  if (l) patch((s) => ({ houses: s.houses.map((x) => (x.id === l.id ? l.h : x)) }));
};
const arrive = (n: string, line?: string) =>
  tuneHouse((h) => ({
    on: [...h.on, n],
    people: h.people + 1,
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
  const mine = e.by === ME;
  /* Your own opens empty, and people come in. */
  return { id, salon: orgOf(s, e), host: e.by, title: e.name, why: '', people: mine ? 0 : e.going, on: mine ? [] : e.list.slice(0, 4), chat: [] };
}

let failNext = scene === 'failed';
export function walkIn(id: string) {
  const h = rooms.get().houses.find((x) => x.id === id) ?? salonCall(id);
  if (live.get()?.id === id && live.get()?.phase === 'in') return;
  leaveLive(id);
  if (!h) return;
  live.set({ id, phase: 'joining', mic: false, cam: false, h });
  const fails = failNext;
  failNext = false;
  later(() => {
    if (fails) {
      tuneLive(() => ({ phase: 'failed' }));
      return;
    }
    tuneLive(() => ({ phase: 'in' }));
    if (!live.get()?.h.on.includes(ME)) arrive(ME);
    if (h.host === ME) {
      const s = rooms.get();
      const e = s.events.find((x) => x.id === id);
      const inRoom = (e && roomBy(s, e.room)?.m.map((x) => x.n).filter((n) => n !== ME && !e.out.includes(n))) ?? GUESTS.map(([n]) => n);
      inRoom.slice(0, GUESTS.length).forEach((n, i) => later(() => arrive(n, GUESTS[i][1]), 1800 * (i + 1)));
    }
    if (scene === 'lost') {
      later(() => tuneLive(() => ({ phase: 'lost' })), 4000);
      later(() => {
        tuneLive(() => ({ phase: 'in' }));
        toast('You’re back');
      }, 7000);
    }
    if (scene === 'ended' && h.host !== ME) {
      later(() => {
        tuneLive(() => ({ phase: 'ended' }));
        patch((s) => ({ houses: s.houses.filter((x) => x.id !== id) }));
      }, 4000);
    }
  }, 1400);
}
/** Out of whatever call you are in. Your own ends with you. `keep`: the one
 *  you are about to join (or rejoin). */
export function leaveLive(keep?: string) {
  stop();
  const l = live.get();
  if (l?.h.salon && l.h.host === ME && l.id !== keep) {
    if (l.phase === 'in' || l.phase === 'lost') closeSalon(l);
  } else if (l && l.h.host === ME && l.id !== keep) patch((s) => ({ houses: s.houses.filter((x) => x.id !== l.id) }));
  else if (l && l.h.on.includes(ME)) tuneHouse((h) => ({ on: h.on.filter((n) => n !== ME), people: h.people - 1 }));
  live.set(null);
}
export function openHouse(title: string) {
  leaveLive();
  const id = `mine-${++uid}`;
  patch((s) => ({ houses: [{ id, host: ME, title, why: 'You’re hosting', people: 0, on: [], chat: [] }, ...s.houses] }));
  walkIn(id);
}
export function endHouse() {
  stop();
  const l = live.get();
  if (!l) return;
  if (l.h.salon) closeSalon(l);
  tuneLive(() => ({ phase: 'ended' }));
  patch((s) => ({ houses: s.houses.filter((x) => x.id !== l.id) }));
}
/** Off your list; the call goes on. */
export function passHouse(h: House) {
  const before = rooms.get().houses;
  const at = before.indexOf(h);
  patch(() => ({ houses: before.filter((x) => x !== h) }));
  undoToast('Passed on it', () => patch((s) => ({ houses: [...s.houses.slice(0, at), h, ...s.houses.slice(at)] })));
}
export const toggleMic = () => tuneLive((l) => ({ mic: !l.mic }));
export const toggleCam = () => tuneLive((l) => ({ cam: !l.cam }));
export const sayInHouse = (text: string) => tuneHouse((h) => ({ chat: [...h.chat, { who: ME, time: now(), text }] }));
