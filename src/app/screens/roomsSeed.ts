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
import type { PostMediaSpec } from '../ds';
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
export const EVENT_MAX = 111111;
export const ABOUT_MAX = 60;
export const HOUSE_TITLE_MAX = 60;

export const ME = VIEWER.name;

export type Role = 'owner' | 'admin' | 'member';
/** `at`: the order admins were made in, which is the order they are listed. */
export type RoomMember = { n: string; role: Role; at?: number };
export type Room = {
  id: string;
  name: string;
  /** A key of `ROOM_PICS`, or a picture just uploaded. */
  pic?: string;
  bn?: string;
  about: string;
  since: string;
  m: RoomMember[];
  muted?: boolean;
  /** Created in this session, so it opens on the starter checklist. */
  made?: boolean;
  /** The starter checklist was put away. */
  set?: boolean;
  /** Who just handed it to you. */
  handed?: string;
};
export type RoomInvite = {
  by: string;
  why: string;
  room: Room;
  expired?: boolean;
  /** Fills up in the moment before you accept: `?rooms=full`. */
  nowFull?: boolean;
};
/** `to` is a member's name, or the email the invite went to. */
export type SentInvite = { id: number; to: string; room: string; when: string; state: 'waiting' | 'accepted' };
export type RoomAnswer = { id: string; n: string; t: string; body: string; media?: PostMediaSpec | null };
export type RoomPost = {
  id: string;
  room: string;
  n: string;
  t: string;
  body: string;
  answers: RoomAnswer[];
  pin?: boolean;
  fresh?: boolean;
  media?: PostMediaSpec | null;
  liked?: boolean;
  echoed?: boolean;
  bookmarked?: boolean;
};
export type RoomEvent = {
  id: string;
  name: string;
  /** `null` once you are no longer in the room, or never were: see `org`. */
  room: string | null;
  org?: string;
  date: string;
  start: string;
  end: string;
  where: string;
  how: 'email' | 'passcode';
  code?: string;
  cap: number;
  by: string;
  co: string[];
  going: number;
  mine: boolean;
  about: string;
  list: string[];
  past?: boolean;
  off?: boolean;
  /** Yours to see without being in its room. */
  passed?: boolean;
};
export type HouseLine = { who: string; time: string; text: string };
export type House = {
  id: string;
  host: string;
  title: string;
  why: string;
  people: number;
  on: string[];
  chat: HouseLine[];
};
export type RoomPrefs = Record<'invites' | 'dms' | 'posts' | 'replies' | 'reminders', boolean>;
export type RoomsState = {
  rooms: Room[];
  invites: RoomInvite[];
  sent: SentInvite[];
  posts: RoomPost[];
  events: RoomEvent[];
  /** Found only by its passcode. */
  hidden: RoomEvent;
  houses: House[];
  prefs: RoomPrefs;
  /** Posts you hid or reported, and people you muted, blocked or disavowed. */
  gone: string[];
  quiet: string[];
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

function P(
  id: string, room: string, n: string, t: string, body: string,
  answers: string[][], more: Partial<RoomPost> = {},
): RoomPost {
  return { id, room, n, t, body, answers: answers.map((a, i) => ({ id: `${id}-${i}`, n: a[0], t: a[1], body: a[2] })), ...more };
}

export const seedRooms = (): RoomsState => ({
  rooms: [
    { id: 'the-tuesday-room', name: 'The Tuesday Room', pic: 'porch', bn: 'salon', about: 'One call a week, only what’s stuck.', since: 'June', m: mem(ME, ['Iris Morrow', 'Remi Falade'], ['Abel Kant', 'Maya Frost', 'Monty Wei', 'Lauren Shepard', 'George Tracy']) },
    { id: 'second-time-founders', name: 'Second-time Founders', pic: 'airport', bn: 'chair', about: 'Raised once, doing it again.', since: 'March', m: crowd(mem('Priya Nair', ['Marcus Webb'], [ME,'Eleanor Hughes', 'Anika Sharma']), 41) },
    { id: 'design-leads-no-titles', name: 'Design Leads, No Titles', pic: 'entry', bn: 'entry', about: 'Running design without the headcount.', since: 'September', m: crowd(mem('Ana Duarte', [ME], ['Anya Kurosawa', 'River Castellano', 'Theo Lark']), 64) },
    { id: 'updating-priors', name: 'Updating Priors', pic: 'head', bn: 'head', about: 'What you got wrong this week, and why.', since: 'October', m: mem(ME, [], ['Theo Lark', 'Anya Kurosawa', 'Devito Ramit', 'Xandra Corbel', 'Marcus Jin']) },
    { id: 'climate-capital', name: 'Climate Capital', pic: 'hike', bn: 'ritual', muted: true, about: 'For people who want the number.', since: 'August', m: crowd(mem('Eleanor Hughes', ['Sofia Mendes'], [ME,'Anika Sharma', 'Remi Falade']), 23) }
  ],
  invites: [
    { by: 'Priya Nair', why: 'You keep asking the questions we ask each other.', room: { id: 'capital-stack', name: 'Capital Stack', pic: 'game', bn: 'game', about: 'Comparing term sheets side by side.', since: 'November', m: crowd(mem('Priya Nair', [], ['Marcus Webb', 'Eleanor Hughes']), 18) } },
    { by: 'Sofia Mendes', why: 'We need someone who will disagree with the spreadsheet.', room: { id: 'effective-allocation', name: 'Effective Allocation', pic: 'garden', bn: 'dog', about: 'Where does a dollar go furthest?', since: 'May', m: crowd(mem('Anika Sharma', ['Sofia Mendes'], ['Eleanor Hughes']), 31) } }
  ],
  sent: [
    { id: 1, to: 'Kai Shore', room: 'the-tuesday-room', when: '2 days ago', state: 'waiting' },
    { id: 2, to: 'nadia@example.com', room: 'updating-priors', when: '4 days ago', state: 'waiting' },
    { id: 3, to: 'Marcus Jin', room: 'updating-priors', when: 'Last week', state: 'accepted' }
  ],
  posts: [
    P('raise', 'second-time-founders', 'Priya Nair', '2h', 'The second raise came down to four people, not the deck. It was easier in every way except one: what mattered was that four people vouched for me before I asked them to.', [['Marcus Webb', '1h', 'Same here. My deck got opened after the yes, to check the spelling.'], ['Eleanor Hughes', '1h', 'How long before the raise did you start talking to those four?']], { fresh: true }),
    P('flat', 'the-tuesday-room', ME,'5h', 'Staying flat another quarter instead of hiring a head of ops. Spent the week on it. I would rather be the bottleneck than manage around one.', [['Iris Morrow', '4h', 'Bring this on Tuesday. I want to hear what the bottleneck costs you.'], ['George Tracy', '3h', 'Write down what would change your mind, with a date on it. Future you will argue otherwise.']]),
    P('remote', 'updating-priors', 'Theo Lark', '9h', 'I was wrong about remote-first and the numbers did it. I had been arguing from three anecdotes and a strong feeling. Someone put the actual retention numbers in front of me and the feeling did not survive them.', [['Devito Ramit', '7h', 'What was the sample? I have been burned by a retention chart before.']], { fresh: true }),
    P('rebrand', 'design-leads-no-titles', 'Ana Duarte', 'Yesterday', 'Turned down a rebrand over the timeline. The brief was fine. Nobody on the call wanted to be the one to say the timeline was the problem.', [['Anya Kurosawa', 'Yesterday', 'Did they come back with a different date?'], ['River Castellano', 'Yesterday', 'Saying it first is half the job.']], { fresh: true }),
    P('seed', 'second-time-founders', 'Marcus Webb', 'Yesterday', 'Worth twenty minutes if you are near a second round. The part about bridge rounds is the part nobody says out loud.', [['Priya Nair', 'Yesterday', 'Sent this to my co-founder before I finished it.']], { fresh: true, media: { kind: 'link', src: bookStack, aspect: '3/2', subject: 'The Quiet Math of a Second Seed Round', source: 'thebootstrap.co' } }),
    P('gap', 'second-time-founders', ME,'Monday', 'I have been describing the gap wrong for months. I keep meeting operators when what I need is someone who has taken a product to a regulated market.', [['Priya Nair', 'Monday', 'That was my first two years. Happy to walk you through what I would skip.']]),
    P('hiring', 'the-tuesday-room', 'Iris Morrow', 'Monday', 'Came in with a hiring problem, left with the real one. That is the whole point of a few people who already know the context.', [['Abel Kant', 'Monday', 'You said the real one out loud in the first five minutes. We only waited.']]),
    P('metric', 'climate-capital', 'Eleanor Hughes', 'Monday', 'Two years optimizing the metric that was easy to measure. The thing we cared about moved the other way the whole time, and nobody caught it because the dashboard stayed green.', [['Anika Sharma', 'Monday', 'Which metric would you ask a founder for today?']]),
    P('components', 'design-leads-no-titles', 'Anya Kurosawa', 'Sunday', 'Four hundred components and nobody can find any of them. We did not build a system. We built a landfill with good typography.', [['Ana Duarte', 'Sunday', 'We deleted half of ours in a week. Nobody asked where they went.']]),
    P('number', 'updating-priors', 'Anya Kurosawa', 'Saturday', 'Write your number down before you look it up. Being wrong on the record is the only thing that has ever made me better at estimating.', [['Xandra Corbel', 'Saturday', 'I keep a page of mine. It is humbling, and short.']]),
    P('welcome', 'the-tuesday-room', ME,'June', 'Tuesdays at 7. Bring one thing you are stuck on, and say it in the first minute. If you have nothing, come anyway and ask better questions.', [['Iris Morrow', 'June', 'Printing this out.']], { pin: true })
  ],
  events: [
    { id: 'week-12', name: 'Tuesday Room, week 12', room: 'the-tuesday-room', date: '2027-02-02', start: '19:00', end: '20:00', where: 'Online', how: 'email', cap: EVENT_MAX, by: ME, co: ['Iris Morrow'], going: 7, mine: true, about: 'The weekly call. Bring the thing you have been avoiding.', list: ['Iris Morrow', 'Abel Kant', 'Maya Frost', 'Monty Wei', 'Lauren Shepard', 'George Tracy'] },
    { id: 'teardown-night', name: 'Teardown night, pricing pages', room: 'second-time-founders', date: '2027-02-05', start: '18:00', end: '19:30', where: 'Online', how: 'email', cap: 200, by: 'Priya Nair', co: [], going: 19, mine: false, about: 'Five pricing pages, ten minutes each. Bring yours if you can take it.', list: [] },
    { id: 'calibration-round', name: 'Calibration round, Q1 predictions', room: 'updating-priors', date: '2027-02-11', start: '17:00', end: '18:00', where: 'Online', how: 'passcode', code: 'PRIORS', cap: 500, by: ME, co: [], going: 11, mine: true, about: 'Everyone brings one prediction with a number on it. We score last quarter’s first.', list: ['Theo Lark', 'Devito Ramit', 'Xandra Corbel', 'Marcus Jin', 'Anya Kurosawa'] },
    { id: 'week-11', name: 'Tuesday Room, week 11', room: 'the-tuesday-room', date: '2027-01-26', start: '19:00', end: '20:00', where: 'Online', how: 'email', cap: EVENT_MAX, by: ME, co: [], going: 8, mine: true, past: true, about: 'The weekly call.', list: ['Iris Morrow', 'Abel Kant', 'Maya Frost'] }
  ],
  hidden: { id: 'operators-forum', name: 'Climate Operators Forum', room: null, org: 'Climate Operators', date: '2027-02-18', start: '15:00', end: '18:00', where: 'Online', how: 'passcode', code: 'FORUM', cap: EVENT_MAX, by: 'Eleanor Hughes', co: [], going: 2340, mine: false, about: 'Three hours, eleven operators, open questions throughout.', list: [] },
  houses: [
    { id: 'pretending', host: 'Abel Kant', title: 'What are you pretending not to know?', why: 'You share The Tuesday Room', people: 14, on: ['Abel Kant', 'Maya Frost', 'Remi Falade', 'Lauren Shepard'], chat: [{ who: 'Maya Frost', time: '07:02 PM', text: 'I know the answer. I don’t like it.' }, { who: 'Remi Falade', time: '07:03 PM', text: 'Say it anyway.' }] },
    { id: 'introduce-me', host: 'Anya Kurosawa', title: 'Introduce me badly', why: 'You follow each other', people: 9, on: ['Anya Kurosawa', 'Theo Lark', 'River Castellano'], chat: [{ who: 'Theo Lark', time: '07:02 PM', text: 'He writes. Slowly. That’s the introduction.' }] }
  ],
  prefs: { invites: true, dms: true, posts: true, replies: true, reminders: true },
  gone: [],
  quiet: [],
  elsewhere: [],
});
