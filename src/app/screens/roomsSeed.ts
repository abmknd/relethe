import absurdVoid from '../../assets/post-images/absurd-void.webp';
import airportDeparture from '../../assets/post-images/airport-departure.webp';
import boardGame from '../../assets/post-images/board-game.webp';
import bookStack from '../../assets/post-images/book-stack.webp';
import cognitiveDrift from '../../assets/post-images/cognitive-drift.webp';
import dogWalk from '../../assets/post-images/dog-walk.webp';
import gardenShow from '../../assets/post-images/garden-show.webp';
import japandiEntry from '../../assets/post-images/japandi-entry.webp';
import mountainHike from '../../assets/post-images/mountain-hike.webp';
import porchTalk from '../../assets/post-images/porch-talk.webp';
import ritualGather from '../../assets/post-images/ritual-gather.webp';
import salonHangout from '../../assets/post-images/salon-hangout.webp';
import type { PostMediaSpec, PostTag } from '../ds';
import { ME as VIEWER } from './appDemo';
import { personaFor } from './personas';

/**
 * ROOMS, THE SAMPLE DATA: the five rooms Elena is in, who is in them, and what
 * has been said, planned and opened there. The words are the owner's draft
 * (`Relethe Rooms.html`, 2026-12-23). The limits are the product's, from the
 * Rooms architecture page in Notion.
 */
export const ROOM_MAX = 111;
export const JOIN_MAX = 111;
export const OWN_MAX = 11;
export const ABOUT_MAX = 280;
export const HOUSE_TITLE_MAX = 60;
export const SUCCESSORS_MAX = 3;
export const RULES_MAX = 10;
export const RULE_MAX = 60;
export const GREETING_MAX = 280;

export const ME = VIEWER.name;

export type Role = 'owner' | 'admin' | 'member';
/** `at`: the order admins were made in, which is the order they are listed. */
export type RoomMember = { n: string; role: Role; at?: number };
export type RoomRule = { title: string; detail: string };
export type Room = {
  id: string;
  /** Which room it is on Relethe, counting from the first. */
  no: number;
  name: string;
  /** A key of `ROOM_PICS`, or a picture just uploaded. */
  pic?: string;
  bn?: string;
  about: string;
  /** The day it was made. */
  date: string;
  /** Who invited you, in a room you don't own. */
  by?: string;
  /** Everything ever said in it, and every salon it has held. */
  said: number;
  held: number;
  m: RoomMember[];
  muted?: boolean;
  /** Who owns it once the owner leaves: up to three of its members. */
  successors?: string[];
  rules?: RoomRule[];
  /** The owner's greeting card, to everyone who comes in. */
  greeting?: string;
  /** Shown as a plain note. Without it, the greeting is the 3D card. */
  plainGreeting?: boolean;
  /** Created in this session, so it opens on the starter checklist. */
  made?: boolean;
  /** The starter checklist was put away. */
  set?: boolean;
  /** Who just handed it to you. */
  handed?: string;
};
export type RoomInvite = {
  by: string;
  room: Room;
  expired?: boolean;
  /** Fills up in the moment before you accept: `?rooms=full`. */
  nowFull?: boolean;
};
/** `to` is a member's name, or the email the invite went to. */
export type SentInvite = { id: number; to: string; room: string; when: string; state: 'waiting' | 'accepted' };
/** `up` and `down` are everyone else's, before yours. */
export type RoomAnswer = { id: string; n: string; t: string; body: string; media?: PostMediaSpec | null; up?: number; down?: number };
export type RoomPost = {
  id: string;
  room: string;
  n: string;
  t: string;
  body: string;
  answers: RoomAnswer[];
  tags: PostTag[];
  pin?: boolean;
  fresh?: boolean;
  media?: PostMediaSpec | null;
  up?: number;
  down?: number;
  /** Your own claps. Each press is one more (owner, 2026-12-25). */
  claps?: number;
  disliked?: boolean;
  saved?: boolean;
};
/**
 * A SALON (the product term is an event). It belongs to one room, and everyone
 * in that room is invited: `out` is who the host took off the list.
 */
export type RoomEvent = {
  id: string;
  /** Which salon of its room's it is, counting from the first. */
  no: number;
  name: string;
  room: string;
  date: string;
  start: string;
  end: string;
  /** The host, and who helps run it. */
  by: string;
  co: string[];
  out: string[];
  going: number;
  mine: boolean;
  about: string;
  list: string[];
  /** Going on now, and since when. */
  now?: boolean;
  at?: number;
  past?: boolean;
  off?: boolean;
  /** The call as you left it. It goes on without you until its time is up or a
   *  host ends it. */
  call?: House;
};
export type HouseLine = { who: string; time: string; text: string };
export type House = {
  id: string;
  /** The room, when the call is a salon and not an Open-house. */
  salon?: string;
  /** When it was booked for, when the call is a match's meeting. */
  meet?: string;
  host: string;
  title: string;
  /** When it went live. */
  at: number;
  /** How many are here, and who. Over, how many joined. */
  people: number;
  on: string[];
  /** Over, after this long. */
  mins?: number;
  chat: HouseLine[];
  /** Who helps run it, who has the floor, and who asked for it. Everyone else
   *  listens. */
  co: string[];
  speakers: string[];
  asks: string[];
  muted: string[];
  /** Whose camera is off, in a salon. */
  dark?: string[];
  /** Who joined a salon on a phone: their camera sends an upright picture. */
  phones?: string[];
  who: WhoSpeaks;
  /** What people did to it in the list, before you. */
  up?: number;
  down?: number;
  /** Your own claps. Each press is one more (owner, 2026-12-25). */
  claps?: number;
  disliked?: boolean;
  saved?: boolean;
};
export type WhoSpeaks = 'everyone' | 'follows' | 'invited';
export const COHOSTS_MAX = 2;
export const SPEAKERS_MAX = 10;
export type RoomsState = {
  rooms: Room[];
  invites: RoomInvite[];
  sent: SentInvite[];
  posts: RoomPost[];
  events: RoomEvent[];
  houses: House[];
  /** Your own Open-houses that are over. */
  history: House[];
  /** Posts and comments you hid or reported. */
  gone: string[];
  /** Handles you blocked. What they say in a room folds to a placeholder. */
  blocked: string[];
  /** The posts and comments of theirs you asked to see, one at a time. */
  shown: string[];
  /** Everything you have said, in every room, before what is listed here. */
  contributed: number;
  /** Handles of rooms that carry on without you: left, or turned down. */
  elsewhere: string[];
};

export const ROOM_PICS: Record<string, string> = {
  porch: porchTalk, airport: airportDeparture, entry: japandiEntry, head: cognitiveDrift, hike: mountainHike,
  game: boardGame, garden: gardenShow, salon: salonHangout, chair: absurdVoid, ritual: ritualGather, dog: dogWalk,
};
export const picOf = (key?: string) => (key ? ROOM_PICS[key] ?? key : undefined);

/** Already owns 11 rooms, so can't be handed another. */
export const OWNS_MOST = ['Remi Falade'];

/* The rest of a big room, so "everyone" is everyone. The same people every
   time: no faces, a job and a city each. */
const FIRST = ['Clara', 'Jonas', 'Mei', 'Tomás', 'Hannah', 'Lucas', 'Yuna', 'Pieter', 'Camila', 'Owen', 'Sora', 'Freya', 'Mateus', 'Nora', 'Wei', 'Julien', 'Ingrid', 'Diego', 'Harper', 'Kenji', 'Lena', 'Rafael', 'Jia', 'Elliot', 'Paula', 'Henrik', 'Aiko', 'Simon', 'Valentina', 'Noah'];
const LAST = ['Berg', 'Tanaka', 'Costa', 'Lindqvist', 'Park', 'Moreau', 'Alvarez', 'Chen', 'Weber', 'Sullivan', 'Rossi'];
const WORK = ['Product Lead', 'Founder', 'Researcher', 'Engineer', 'Operator', 'Investor', 'Design Lead'];
const CITY = ['Stockholm', 'New York', 'Seoul', 'Lisbon', 'Toronto', 'Milan', 'Singapore', 'Berlin', 'Santiago'];
const crowdLines = new Map<string, string>();

function crowd(list: RoomMember[], size: number): RoomMember[] {
  for (let i = size * 7; list.length < size; i++) {
    const n = `${FIRST[i % 30]} ${LAST[(i * 3 + Math.floor(i / 30)) % 11]}`;
    if (list.some((x) => x.n === n)) continue;
    if (!crowdLines.has(n)) crowdLines.set(n, `${WORK[i % 7]}, ${CITY[i % 9]}`);
    list.push({ n, role: 'member' });
  }
  return list;
}

const mem = (owner: string, admins: string[], rest: string[]): RoomMember[] => [
  { n: owner, role: 'owner' },
  ...admins.map((n, i) => ({ n, role: 'admin' as const, at: i + 1 })),
  ...rest.map((n) => ({ n, role: 'member' as const })),
];

/** Everything a row says about someone: their record if they have one, or just
 *  the name, the job and the city. */
export function personOf(n: string) {
  const p = personaFor({ name: n });
  return {
    name: n,
    known: Boolean(p),
    handle: p?.handle ?? '@' + n.toLowerCase().normalize('NFKD').replace(/[^a-z]/g, ''),
    avatar: p?.avatar,
    verified: p?.verified,
    line: p ? `${p.vocation}, ${p.location.split(',')[0]}` : crowdLines.get(n) ?? '',
  };
}

/** Likes and thumbs down on each sample post. */
const VOTES: Record<string, [number, number]> = {
  raise: [23, 1], flat: [5, 2], remote: [4, 0], rebrand: [31, 3], seed: [17, 0], gap: [12, 0],
  hiring: [6, 0], metric: [9, 4], components: [38, 2], number: [3, 1], welcome: [7, 0],
};

function P(
  id: string, room: string, n: string, t: string, body: string,
  tags: PostTag[], answers: string[][], more: Partial<RoomPost> = {},
): RoomPost {
  const [up, down] = VOTES[id] ?? [0, 0];
  return {
    id, room, n, t, body, tags, up, down,
    answers: answers.map((a, i) => ({ id: `${id}-${i}`, n: a[0], t: a[1], body: a[2], up: a[2].length % 7 })),
    ...more,
  };
}

const MIN = 60000;
const DAY = 1440 * MIN;
const two = (n: number) => String(n).padStart(2, '0');
/** The day and the time of a moment, as a salon keeps them. */
export const isoOf = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
export const hourOf = (t: number) => {
  const d = new Date(t);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
};
/** What is on now started a little before you looked, whenever that is. */
const started = (mins: number, lasts: number) => {
  const at = Math.floor(Date.now() / (5 * MIN)) * 5 * MIN - mins * MIN;
  return { now: true, at, date: isoOf(at), start: hourOf(at), end: hourOf(at + lasts * MIN) };
};

/** The names of everyone in a crowd of that size: the ones given, then the rest. */
const fill = (names: string[], size: number) => crowd(names.map((n) => ({ n, role: 'member' })), size).map((x) => x.n);

/** One of yours that is over. */
/** A comment's time, so many minutes ago, as the posts write theirs. */
const saidAt = (ms: number) => new Date(ms).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

const held = (id: string, title: string, days: number, joined: number, mins: number, votes: [number, number], chat: string[][]): House => ({
  id, title, host: ME, at: Date.now() - days * DAY, mins, people: joined, on: fill([ME, ...new Set(chat.map((c) => c[0]))], joined + 1),
  co: [], speakers: [], asks: [], muted: [], who: 'everyone', up: votes[0], down: votes[1], chat: chat.map(([who, , text], i) => ({ who, time: saidAt(Date.now() - days * 24 * 60 * MIN + (i + 1) * 6 * MIN), text })),
});

/** Everyone attending a salon by name, from its room. */
function attended(s: RoomsState): RoomsState {
  return {
    ...s,
    events: s.events.map((e) => {
      const room = s.rooms.find((r) => r.id === e.room);
      const more = (room?.m ?? []).map((x) => x.n).filter((n) => n !== ME && !e.out.includes(n) && !e.list.includes(n));
      return { ...e, list: [...e.list, ...more].slice(0, Math.max(e.list.length, e.going - Number(e.mine))) };
    }),
  };
}

export const seedRooms = (): RoomsState => attended({
  rooms: [
    { id: 'the-tuesday-room', no: 112, name: 'The Tuesday Room', pic: 'porch', bn: 'salon', about: 'One call a week, only what’s stuck. Bring the thing you have been avoiding, say it in the first minute, and leave with something you can do by Friday.', date: '2026-06-09', said: 412, held: 26, successors: ['Iris Morrow'], greeting: 'Hello, and thanks for joining. I made this room because I kept solving the same problem alone every week. Come as you are, and come stuck.', rules: [
      { title: 'What’s said here stays here', detail: 'No names and no screenshots outside the room, even when it went well.' },
      { title: 'Say it in the first minute', detail: 'Start with the thing you’re stuck on. The background can wait until someone asks.' },
      { title: 'Come even with nothing', detail: 'If you have nothing this week, come and ask better questions.' }
    ], m: mem(ME, ['Iris Morrow', 'Remi Falade'], ['Abel Kant', 'Maya Frost', 'Monty Wei', 'Lauren Shepard', 'George Tracy']) },
    { id: 'second-time-founders', no: 87, name: 'Second-time Founders', pic: 'airport', bn: 'chair', about: 'Raised once, doing it again. We compare what changed the second time: the terms, the team, and what we no longer believe.', date: '2026-03-17', by: 'Priya Nair', said: 1640, held: 16, greeting: 'Hello people. I made this room for the second time around, when everyone assumes you know what you’re doing. Ask the thing you think you should know by now.', rules: [
      { title: 'No pitching', detail: 'Nobody here is raising from anybody here.' },
      { title: 'Share the real numbers', detail: 'Round them if you must. Don’t dress them up.' }
    ], m: crowd(mem('Priya Nair', ['Marcus Webb'], [ME,'Eleanor Hughes', 'Anika Sharma']), 41) },
    { id: 'design-leads-no-titles', no: 204, name: 'Design Leads, No Titles', pic: 'entry', bn: 'entry', about: 'Running design without the headcount.', date: '2026-09-02', by: 'Ana Duarte', said: 2208, held: 9, greeting: 'Thanks for joining. This room is for anyone who leads design, whatever it says on your badge.', rules: [
      { title: 'Show the real file', detail: 'Not the case study. The one with the notes and the bad layer names.' },
      { title: 'Critique the work', detail: 'Say what it does to the person using it. Leave the person who made it out of it.' }
    ], m: crowd(mem('Ana Duarte', [ME], ['Anya Kurosawa', 'River Castellano', 'Theo Lark']), 64) },
    { id: 'updating-priors', no: 251, name: 'Updating Priors', pic: 'head', bn: 'head', about: 'What you got wrong this week, and why.', date: '2026-10-20', said: 137, held: 0, m: mem(ME, [], ['Theo Lark', 'Anya Kurosawa', 'Devito Ramit', 'Xandra Corbel', 'Marcus Jin']) },
    { id: 'climate-capital', no: 176, name: 'Climate Capital', pic: 'hike', bn: 'ritual', muted: true, about: 'For people who want the number.', date: '2026-08-11', by: 'Sofia Mendes', said: 864, held: 11, m: crowd(mem('Eleanor Hughes', ['Sofia Mendes'], [ME,'Anika Sharma', 'Remi Falade']), 23) }
  ],
  invites: [
    { by: 'Priya Nair', room: { id: 'capital-stack', no: 268, name: 'Capital Stack', pic: 'game', bn: 'game', about: 'Comparing term sheets side by side.', date: '2026-11-05', said: 306, held: 4, m: crowd(mem('Priya Nair', [], ['Marcus Webb', 'Eleanor Hughes', 'Theo Lark', 'Anya Kurosawa']), 18) } },
    { by: 'Sofia Mendes', room: { id: 'effective-allocation', no: 63, name: 'Effective Allocation', pic: 'garden', bn: 'dog', about: 'Where does a dollar go furthest?', date: '2026-05-14', said: 1190, held: 12, m: crowd(mem('Anika Sharma', ['Sofia Mendes'], ['Eleanor Hughes', 'Iris Morrow']), 31) } }
  ],
  sent: [
    { id: 1, to: 'Kai Shore', room: 'the-tuesday-room', when: '2 days ago', state: 'waiting' },
    { id: 2, to: 'nadia@example.com', room: 'updating-priors', when: '4 days ago', state: 'waiting' },
    { id: 3, to: 'Marcus Jin', room: 'updating-priors', when: 'Last week', state: 'accepted' }
  ],
  posts: [
    P('raise', 'second-time-founders', 'Priya Nair', '2h', 'The second raise came down to four people, not the deck. It was easier in every way except one: what mattered was that four people vouched for me before I asked them to.', ['discourse', 'tea'], [['Marcus Webb', '1h', 'Same here. My deck got opened after the yes, to check the spelling.'], ['Eleanor Hughes', '1h', 'How long before the raise did you start talking to those four?']], { claps: 2, fresh: true }),
    P('flat', 'the-tuesday-room', ME,'5h', 'Staying flat another quarter instead of hiring a head of ops. Spent the week on it. I would rather be the bottleneck than manage around one.', ['discourse', 'ask'], [['Iris Morrow', '4h', 'Bring this on Tuesday. I want to hear what the bottleneck costs you.'], ['George Tracy', '3h', 'Write down what would change your mind, with a date on it. Future you will argue otherwise.']]),
    P('remote', 'updating-priors', 'Theo Lark', '9h', 'I was wrong about remote-first and the numbers did it. I had been arguing from three anecdotes and a strong feeling. Someone put the actual retention numbers in front of me and the feeling did not survive them.', ['discourse'], [['Devito Ramit', '7h', 'What was the sample? I have been burned by a retention chart before.']], { fresh: true }),
    P('rebrand', 'design-leads-no-titles', 'Ana Duarte', 'Yesterday', 'Turned down a rebrand over the timeline. The brief was fine. Nobody on the call wanted to be the one to say the timeline was the problem.', ['tea'], [['Anya Kurosawa', 'Yesterday', 'Did they come back with a different date?'], ['River Castellano', 'Yesterday', 'Saying it first is half the job.'], [ME, 'Yesterday', 'Saying it on the call is the kind version. The unkind one arrives in week six.']], { claps: 1, fresh: true }),
    P('seed', 'second-time-founders', 'Marcus Webb', 'Yesterday', 'Worth twenty minutes if you are near a second round. The part about bridge rounds is the part nobody says out loud.', ['offer', 'discourse'], [['Priya Nair', 'Yesterday', 'Sent this to my co-founder before I finished it.']], { saved: true, fresh: true, media: { kind: 'link', src: bookStack, aspect: '3/2', subject: 'The Quiet Math of a Second Seed Round', source: 'thebootstrap.co' } }),
    P('gap', 'second-time-founders', ME,'Monday', 'I have been describing the gap wrong for months. I keep meeting operators when what I need is someone who has taken a product to a regulated market.', ['ask'], [['Priya Nair', 'Monday', 'That was my first two years. Happy to walk you through what I would skip.']]),
    P('hiring', 'the-tuesday-room', 'Iris Morrow', 'Monday', 'Came in with a hiring problem, left with the real one. That is the whole point of a few people who already know the context.', ['discourse', 'salon'], [['Abel Kant', 'Monday', 'You said the real one out loud in the first five minutes. We only waited.']], { claps: 1, saved: true }),
    P('metric', 'climate-capital', 'Eleanor Hughes', 'Monday', 'Two years optimizing the metric that was easy to measure. The thing we cared about moved the other way the whole time, and nobody caught it because the dashboard stayed green.', ['discourse'], [['Anika Sharma', 'Monday', 'Which metric would you ask a founder for today?']], { disliked: true }),
    P('components', 'design-leads-no-titles', 'Anya Kurosawa', 'Sunday', 'Four hundred components and nobody can find any of them. We did not build a system. We built a landfill with good typography.', ['discourse', 'tea'], [['Ana Duarte', 'Sunday', 'We deleted half of ours in a week. Nobody asked where they went.']], { saved: true }),
    P('number', 'updating-priors', 'Anya Kurosawa', 'Saturday', 'Write your number down before you look it up. Being wrong on the record is the only thing that has ever made me better at estimating.', ['discourse'], [['Xandra Corbel', 'Saturday', 'I keep a page of mine. It is humbling, and short.'], [ME, 'Saturday', 'I started doing this in November. I was wrong nine times out of twelve.']], { claps: 3 }),
    P('welcome', 'the-tuesday-room', ME,'June', 'Tuesdays at 7. Bring one thing you are stuck on, and say it in the first minute. If you have nothing, come anyway and ask better questions.', ['admin', 'salon'], [['Iris Morrow', 'June', 'Printing this out.']], { pin: true })
  ],
  events: [
    { id: 'portfolio-review', name: 'Portfolio review, no slides allowed', room: 'design-leads-no-titles', no: 10, ...started(40, 90), by: 'Ana Duarte', co: ['Theo Lark', ME], out: [], going: 18, mine: true, about: 'Share your screen, open the real file, and talk about the part you would redo.', list: ['Ana Duarte', 'Anya Kurosawa', 'River Castellano', 'Theo Lark', 'Marcus Jin', 'Priya Nair'] },
    { id: 'number-first', name: 'Give me the number first', room: 'climate-capital', no: 12, ...started(15, 60), by: 'Eleanor Hughes', co: ['Sofia Mendes'], out: [ME], going: 9, mine: false, about: 'Fund operators only this time. One metric each, then we argue about it.', list: ['Eleanor Hughes', 'Sofia Mendes', 'Anika Sharma', 'Remi Falade'] },
    { id: 'week-12', name: 'Tuesday Room, week 12', room: 'the-tuesday-room', no: 27, date: '2027-02-02', start: '19:00', end: '20:00', by: ME, co: ['Iris Morrow'], out: [], going: 7, mine: true, about: 'The weekly call. Bring the thing you have been avoiding.', list: ['Iris Morrow', 'Abel Kant', 'Maya Frost', 'Monty Wei', 'Lauren Shepard', 'George Tracy'] },
    { id: 'teardown-night', name: 'Teardown night, pricing pages', room: 'second-time-founders', no: 17, date: '2027-02-05', start: '18:00', end: '19:30', by: 'Priya Nair', co: [], out: [], going: 20, mine: true, about: 'Five pricing pages, ten minutes each. Bring yours if you can take it.', list: ['Priya Nair', 'Marcus Webb', 'Eleanor Hughes', 'Anika Sharma'] },
    { id: 'design-without-permission', name: 'Shipping design work nobody asked you for', room: 'design-leads-no-titles', no: 11, date: '2027-02-11', start: '17:00', end: '18:00', by: ME, co: [], out: [], going: 11, mine: true, about: 'Bring one thing you fixed without being asked, and what it cost you.', list: ['Theo Lark', 'Ana Duarte', 'Anya Kurosawa'] },
    { id: 'week-11', name: 'Tuesday Room, week 11', room: 'the-tuesday-room', no: 26, date: '2027-01-26', start: '19:00', end: '20:00', by: ME, co: [], out: [], going: 8, mine: true, past: true, about: 'The weekly call.', list: ['Iris Morrow', 'Abel Kant', 'Maya Frost'] }
  ],
  houses: [
    { id: 'pretending', host: 'Abel Kant', title: 'What are you pretending not to know?', at: Date.now() - 20 * MIN, people: 14, on: fill(['Abel Kant', 'Maya Frost', 'Remi Falade', 'Lauren Shepard'], 14), co: ['Maya Frost'], speakers: ['Remi Falade'], asks: [], muted: [], who: 'everyone', up: 12, down: 1, chat: [{ who: 'Maya Frost', time: saidAt(Date.now() - 14 * MIN), text: 'I know the answer. I don’t like it.' }, { who: 'Remi Falade', time: saidAt(Date.now() - 13 * MIN), text: 'Say it anyway.' }] },
    { id: 'introduce-me', host: 'Anya Kurosawa', title: 'Introduce me badly', at: Date.now() - 6 * MIN, people: 9, on: fill(['Anya Kurosawa', 'Theo Lark', 'River Castellano'], 9), co: [], speakers: ['Theo Lark'], asks: [], muted: [], who: 'invited', up: 5, down: 0, chat: [{ who: 'Theo Lark', time: saidAt(Date.now() - 4 * MIN), text: 'He writes. Slowly. That’s the introduction.' }] }
  ],
  history: [
    held('past-3', 'What did you quit that you should have quit sooner?', 6, 22, 48, [31, 2], [['Iris Morrow', '07:12 PM', 'A board seat. Two years too late.'], ['Theo Lark', '07:15 PM', 'The newsletter. I was writing it for four people and none of them were me.'], ['Maya Frost', '07:21 PM', 'I came to listen and now I’m drafting an email.']]),
    held('past-2', 'First hires, honestly', 19, 9, 31, [12, 0], [['George Tracy', '06:08 PM', 'I hired someone like me. That was the mistake.'], ['Abel Kant', '06:11 PM', 'Same, twice.']]),
    held('past-1', 'Say the number out loud', 41, 14, 55, [18, 1], [['Priya Nair', '08:03 PM', 'Nobody ever starts with the number. Glad you did.']]),
  ],
  gone: [],
  blocked: [],
  shown: [],
  contributed: 284,
  elsewhere: [],
});
