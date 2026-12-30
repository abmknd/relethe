import type { AvatarName } from '../../assets/avatars';
import { APP_HANDLE } from '../ds/personLink';
import type { PersonRecord, PersonRow, PostRecord } from '../ds';

/** Re-exported so screens get a row's shape from one place. `note` is optional
 *  there because `review-past-matches` 1116:19201 rows carry none. */
export type { PersonRow };
import type { SocialKey } from './AppShell';

/**
 * Demo content for the app shell preview. Nothing here ships.
 *
 * THE POV IS ELENA VOSS. She is the signed-in user — the header avatar, the
 * composer, the "you" in every signal line.
 *
 * EVERY PERSON HERE IS A REAL MEMBER OF FIGMA'S `Avatar Image` SET, and where a
 * frame names a list, the list is that frame's:
 *
 *     FOLLOW   `who-to-follow`  750:288
 *
 * Both are verbatim — same people, same handles, same notes, same order.
 *
 * Marcus Webb, Priya Nair and Sofia Mendes used to be here and were invented;
 * they had no face in the set and borrowed old-brand placeholder art, so a
 * reviewer could not tell demo content from design content. Anika Sharma was
 * removed with them, which was wrong — she is in 750:184, as are Kai Shore, Ana
 * Duarte and River Castellano. Reading the frame settles this; guessing does not.
 */

export const ME = {
  name: 'Elena Voss',
  handle: '@elenavoss',
  avatar: 'elena-voss' as AvatarName,
};

/** The `Tab Bar` labels as PLACED (972:13317), not as the component draws
 *  them — the component itself carries FIRST/SECOND/THIRD placeholders.
 *  The first tab is FEED, and so is the first page in its rail (owner,
 *  2026-12-26; they were HOME and "For you"). Nothing keys on these
 *  strings; the rails are indexed by position. */
export const NAV = ['FEED', 'MATCHES', 'ROOMS'] as const;
export type NavTab = (typeof NAV)[number];

/** The three `Sidebar` types, 907:22811. Labels are the file's, in its order. */
export const FEED_RAIL = ['Feed', 'Following', 'Insights', 'Explore', 'Karma', 'Activity'] as const;
export const MATCH_RAIL = ['Matches', 'Suggested', 'Upcoming', 'Endorsed', 'Invited', 'Disavowed'] as const;
export const ROOM_RAIL = [
  'Rooms', 'Invites', 'Open-house', 'Salons', 'Manage', 'Activity',
] as const;

/** The three rails, indexed by NAV. `RAILS[nav]` is this tab's sidebar. */
export const RAILS = [FEED_RAIL, MATCH_RAIL, ROOM_RAIL] as const;

/**
 * POST MEDIA, FROM THE REPO. `src/assets/post-images` and
 * `src/assets/post-videos` are the exact files the Figma pages use, so the
 * demo points at those rather than at Unsplash: a remote URL is a different
 * picture from the one the frame was composed around, and it needs a network.
 *
 * Imported, not string paths. Vite fingerprints and bundles an imported asset;
 * a bare `/src/...` string would 404 in a build.
 */
import deskSetup from '../../assets/post-images/desk-setup.webp';
import coffeeLatte from '../../assets/post-images/coffee-latte.webp';
import mountainHike from '../../assets/post-images/mountain-hike.webp';
import bookStack from '../../assets/post-images/book-stack.webp';
import rainyDay from '../../assets/post-images/rainy-day.webp';
import absurdVoid from '../../assets/post-images/absurd-void.webp';
import pierreClementi from '../../assets/post-videos/pierre-clementi.mp4';
import eyesGuy from '../../assets/post-videos/eyes-guy.mp4';
import dogWalk from '../../assets/post-images/dog-walk.webp';
import archivalMoment from '../../assets/post-images/archival-moment.webp';
import restingCat from '../../assets/post-videos/resting-cat.mp4';

const MEDIA = {
  desk: deskSetup,
  coffee: coffeeLatte,
  hike: mountainHike,
  books: bookStack,
  city: rainyDay,
  chair: absurdVoid,
  videoPhilosopher: pierreClementi,
  videoEyes: eyesGuy,
};

/**
 * THE FEED, SIX POSTS, in `home / feed` 750:184's own media rhythm:
 *
 *     text · video · text · photo · text · link
 *
 * THE FRAME'S OWN COPY IS NOT USED, AND THAT IS DELIBERATE. All six instances
 * carry one placeholder persona — "Devito Ramit", "@devitoramit", "5h" — and
 * one placeholder caption repeated verbatim. That is lorem, not a crafted
 * persona, and copying it would put a fictional sixth face into a cast that is
 * otherwise every member of Figma's `Avatar Image` set. The frame's crafted
 * people live in `who-to-follow`, which FOLLOW below already takes verbatim.
 *
 * What IS taken from the frame: the media sequence, the counts (48/12/6 on the
 * first post), and the verified badge, which is visible on all six.
 *
 * `aspect` is width/height and belongs to the ASSET, not to a box: it is read
 * off the file, and the post's frame takes that shape (see `mediaFrame` in
 * `ds/Post.tsx`). Figma's photo post is 276.438 tall because its image is
 * 1478x1064 and 384/1.389 is 276.438; a 2:3 or 9:16 file gets a portrait
 * frame instead of being cropped into that one.
 */
/** What a new member's feed opens on: other people's posts are there already, and we say
 *  hello above them (owner, 2026-12-30). A feed is never empty, because nothing in it
 *  waits for you to do something. */
export const WELCOME: PostRecord = {
  name: 'Relethe', handle: APP_HANDLE, time: 'now', likes: 0, replies: 0, echoes: 0,
  avatarSrc: '/logomark.png', verified: true, media: null,
  body: 'Welcome to Relethe. We introduce you to a few people each week who are worth an hour of your time, and we find a time you’re both free. While we look for your first, read what people here are thinking about, and say hello.',
};

export const POSTS: PostRecord[] = [
  {
    name: 'Abel Kant', handle: '@abelkant', time: '2h', likes: 48, replies: 12, echoes: 6,
    avatar: 'abel-kant', verified: true, media: null, liked: true,
    body: 'Ran the same intro question at four meetings this month: what did you change your mind about recently. Nobody gave a small answer. Turns out the question does the work, not the venue.',
  },
  {
    name: 'Monty Wei', handle: '@montywei', time: '5h', likes: 126, replies: 31, echoes: 19,
    avatar: 'monty-wei', verified: true, echoed: true,
    /* THE MEDIA FITS THE CAPTION. Independent work and a calendar that is
       the design tool: the desk it is done at. It carried a clip of a woman
       holding a cat, which said nothing the caption says. */
    media: {
      kind: 'photo',
      photos: [{ src: MEDIA.desk, aspect: '1254/1254', alt: 'A desk with two monitors, a keyboard and a notebook' }],
    },
    body: 'Six months of independent work, one lesson: the calendar is the design tool. Everything else is downstream of when you let people reach you.',
  },
  {
    name: 'Maya Frost', handle: '@mayafrost', time: 'Jul 22', likes: 73, replies: 8, echoes: 4,
    avatar: 'maya-frost', verified: true,
    /* Speaking against the room, and the clip's own subtitle says it: "A
       philosopher posits his conscience against opinion." 764x574. */
    media: { kind: 'video', src: MEDIA.videoPhilosopher, aspect: '764/574' },
    body: "Silence in a group decision isn't consent and isn't dissent. It's usually someone waiting to see who pays first for saying the obvious thing.",
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', time: 'Jul 20', likes: 91, replies: 14, echoes: 11,
    avatar: 'marcus-jin', verified: true, liked: true,
    media: {
      kind: 'photo',
      /* Matched by filename to the caption: the city before 6am, from a
         window, its lights still on. The latte it had is Elena's. */
      photos: [{ src: MEDIA.city, aspect: '1024/1536', alt: 'City lights through a rain-streaked window before dawn' }],
    },
    body: "The city before 6am is the only version of it that isn't negotiating with you. Most of what I shipped this quarter was decided on those walks.",
  },
  {
    name: 'Anya Kurosawa', handle: '@anyakurosawa', time: 'Jul 18', likes: 54, replies: 9, echoes: 7,
    avatar: 'anya-kurosawa', verified: true, media: null,
    body: 'Nobody has ever introduced me well by listing my job. The good ones say what I am currently stuck on, and the room answers that instead.',
  },
  {
    name: 'Iris Morrow', handle: '@irismorrow', time: 'Jul 15', likes: 38, replies: 6, echoes: 5,
    avatar: 'iris-morrow', verified: true,
    media: {
      kind: 'link',
      /* The essay's title, drawn: one chair on an empty salt flat. */
      src: MEDIA.chair,
      aspect: '1478/1064',
      subject: 'A Chair at the Edge of Nothing',
      source: 'lithub.com',
    },
    body: 'An essay on waiting rooms that is really an essay about who gets to be impatient. Kept thinking about the groups I study while reading it.',
  },
];

/**
 * YOUR MATCHES. The Blue 50 card under a bio says when you are meeting or when you
 * met and what has happened with it, then when you were introduced (owner, 2026-12-28). When you are meeting is read from the meetings on Upcoming, so the two agree.
 */
export type MatchRow = PersonRecord & {
  introduced: string;
  /** Set once you have had the call, and whether you have spoken since. */
  met?: string;
  inTouch?: boolean;
  /** They called the meeting off. */
  dropped?: boolean;
};

export const MATCHES: MatchRow[] = [
  {
    name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', verified: true,
    bio: "I collect other people's decision-making habits, then borrow the ones that survive contact with a deadline.",
    introduced: 'Mon, Oct 14',
  },
  {
    name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', verified: true,
    bio: 'Ex-journalist writing about decision science. I ask one more question than is comfortable.',
    introduced: 'Mon, Oct 14',
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', verified: true,
    bio: 'I write software early and walk the city late. Most of what I build gets designed in that quiet hour.',
    introduced: 'Mon, Oct 14',
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', avatar: 'daniel-hartmann', verified: true,
    bio: 'AI researcher studying alignment, interpretability, and how people reason with intelligent systems. I write about model behavior, research culture, and the occasional philosophy rabbit hole.',
    introduced: 'Mon, Oct 14',
  },
  {
    name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', verified: true,
    bio: 'Sound designer for games and installations, based in Buenos Aires. I collect field recordings, old records and good arguments about tango.',
    introduced: 'Mon, Oct 14', dropped: true,
  },
  {
    name: 'Abel Kant', handle: '@abelkant', avatar: 'abel-kant', verified: true,
    bio: 'I run small salons for people who would rather argue well than agree fast. Ten chairs, one question, no slides. Previously product at two Toronto startups.',
    introduced: 'Mon, Oct 7', met: 'Thu, Oct 10, 5:00 PM', inTouch: true,
  },
  {
    name: 'Nadia El-Amin', handle: '@nadiaelamin', avatar: 'nadia-el-amin', verified: true,
    bio: 'I keep Relethe a place where people can be candid without being careless. Trust & Safety from Kuala Lumpur. Ask me how disavowals work.',
    introduced: 'Mon, Sep 30', met: 'Wed, Oct 2, 7:00 PM',
  },
];

/**
 * THE MATCHES RAILS WHOSE PAGES ARE DRAWN AND NOT BUILT.
 *
 * Endorsed, Invited and Disavowed were here and are now built in `pages.tsx`.
 * Upcoming is the one left, and it is the odd one out:
 *
 * Each is its own frame with its own card and its own right column, which is
 * why the one list that used to serve all five was wrong for four of them:
 *
 *   upcoming   1085:19187  a SCHEDULE, not a person list — `meet-info` (a Tag
 *                          and a date) over a bordered `meeting-match` box
 *                          over `action-buttons`, with an availability
 *                          timeline in the right column
 *   endorsed   1101:16263  cards carry `interest-tags` instead of a banner;
 *                          aside is `endorsed-by-invite` + `info-banner`
 *   invited    1107:17702  `invited-card-N`; aside is `endorsed-by-invite`
 *   disavowed  1116:19110  cards carry the reason you disavowed; aside is
 *                          `card-playful-illustrated` + `review-past-matches`
 */
export const MATCH_PAGES: Record<string, { node: string; what: string }> = {
  Upcoming: {
    node: '`matches / upcoming` 1085:19187',
    what: 'Your scheduled meetings, with the week’s availability beside them. Not a person list: it is drawn around `meet-info` (a Tag and a date) over a bordered `meeting-match` box, with an availability timeline in the right column.',
  },
};

/**
 * ENDORSED / INVITED / DISAVOWED, VERBATIM FROM THE FRAMES.
 *
 * Rewritten 2026-12-14 from `figma-screens/matches/{endorsed,invited,
 * disavowed}.png` (exports of 1101:16263, 1107:17702, 1116:19110) and
 * `get_design_context` on 1101:16919 and 1101:16967. The cast here used to be
 * invented on the theory that the frames held placeholder people. They do
 * not: every person on these three pages is from the crafted cast, with an
 * avatar in `src/assets/avatars`, so the frames are the content.
 *
 * Endorsed and Invited draw the SAME three cards with the same tags. Only the
 * bar's label and the right column differ.
 */
const TAGGED_CARDS: PersonRecord[] = [
  {
    name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', verified: true,
    bio: "I collect other people's decision-making habits, then borrow the ones that survive contact with a deadline.",
  },
  {
    name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', verified: true,
    bio: 'Ex-journalist writing about decision science. I ask one more question than is comfortable.',
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', verified: true,
    bio: 'I write software early and walk the city late. Most of what I build gets designed in that quiet hour.',
  },
];

const TAGGED_CARD_TAGS = [
  ['Design Ethics', 'Systems Thinking', 'Effective Altruism', 'Coffee', 'Architecture', 'Cats', 'Game Theory'],
  ['Decision Science', 'Journalism', 'Critical Thinking', 'Long-form Writing', 'Research'],
  ['Software Engineering', 'Urban Walks', 'Night Coding', 'Design Thinking', 'Minimalism'],
];

/** Endorsed starts with the people you have met (2026-12-28): the frame's three are
 *  all still to come, and the review after a call is where you endorse them. */
export const ENDORSED: PersonRecord[] = MATCHES.filter((m) => m.met).map(({ name, handle, avatar, verified, bio }) => ({ name, handle, avatar, verified, bio }));
export const ENDORSED_TAGS = [
  ['Community', 'Facilitation', 'Philosophy', 'Jazz', 'Urbanism'],
  ['Candour', 'Good questions', 'Moderation'],
];
export const INVITED = TAGGED_CARDS;
export const INVITED_TAGS = TAGGED_CARD_TAGS;

/**
 * DISAVOWED — `matches / disavowed` 1116:19110.
 *
 * The reason banner carries TWO highlighted spans, both
 * `text/default/highlight-blue`, so it is written as `parts` rather than
 * pre/link/post. It was a single grey span before, which is not what the frame
 * draws.
 */
export type DisavowedRow = PersonRecord & { reason: (string | { link: string })[] };

export const DISAVOWED: DisavowedRow[] = [
  {
    name: 'Jeremy Blunt', handle: '@jeremyblunt', avatar: 'jeremy-blunt', verified: true,
    bio: "Marketing strategist with strong opinions on brand positioning. I say what others won't.",
    reason: ['You disavowed Jeremy because of ', { link: 'inappropriate comment' }, ' and ', { link: 'sharing spam messages' }],
  },
  {
    name: 'George Tracy', handle: '@georgetracy', avatar: 'george-tracy', verified: true,
    bio: 'Serial networker. I connect founders with their first 100 customers through warm intros.',
    reason: ['You disavowed George because of ', { link: 'harassment' }, ' and ', { link: 'unsolicited promotions' }],
  },
  {
    name: 'Monty Wei', handle: '@montywei', avatar: 'monty-wei', verified: true,
    bio: 'Advisor and fractional CMO. Helping early-stage startups find product-market fit faster.',
    reason: ['You disavowed Monty because of ', { link: 'misleading profile' }, ' and ', { link: 'fake endorsements' }],
  },
];

/** `review-past-matches` 1116:19201, from the export: rows with NO note. Calls you were
 *  booked for and never gave feedback on: you met and skipped it, or they didn't come. Never
 *  one YOU missed (owner, 2026-12-30). `came: false`: nobody was there but you. */
export const REVIEW_MATCHES: (PersonRow & { on: string; came?: boolean })[] = [
  { name: 'Abel Kant', handle: '@abelkant', avatar: 'abel-kant', on: 'Tuesday, Oct 8' },
  { name: 'Nadia El-Amin', handle: '@nadiaelamin', avatar: 'nadia-el-amin', on: 'Friday, Oct 4' },
  { name: 'Eleanor Hughes', handle: '@eleanorhughes', avatar: 'eleanor-hughes', on: 'Thursday, Sep 26', came: false },
  { name: 'Lauren Shepard', handle: '@laurenshepard', avatar: 'lauren-shepard', on: 'Monday, Sep 23' },
];

/** `matches / invited`'s right column, 1107:17771: "Consider endorsing",
 *  88-tall rows with an `sm` Badge Text each, from the export. */
export const CONSIDER_ENDORSING: PersonRow[] = [
  { name: 'Priya Nair', handle: '@priyanair', avatar: 'priya-nair', note: 'Invited Jan 18, 2026' },
  { name: 'Remi Falade', handle: '@remifalade', avatar: 'remi-falade', note: 'Invited Feb 5, 2026' },
  { name: 'Sofia Mendes', handle: '@sofiamendes', avatar: 'sofia-mendes', note: 'Invited Feb 22, 2026' },
  { name: 'Daniel Hartmann', handle: '@danielhartmann', avatar: 'daniel-hartmann', note: 'Invited Mar 8, 2026' },
];

/** `endorsed-by-invite` 1101:16967 — 88-tall rows, each with a 24 `sm` Badge
 *  Text. Verbatim from the frame, read 2026-12-14: these four people, these
 *  dates, and no tick on Maya Frost. */
export const ENDORSED_BY_INVITE: PersonRow[] = [
  { name: 'Anya Kurosawa', handle: '@anyakurosawa', avatar: 'anya-kurosawa', note: 'Invited Mar 3, 2026' },
  { name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', note: 'Invited Feb 10, 2026' },
  { name: 'Maya Frost', handle: '@mayafrost', avatar: 'maya-frost', note: 'Invited Mar 1, 2026', verified: false },
  { name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', note: 'Invited Feb 12, 2026' },
];



/** `who-to-follow` 750:288. THREE of the frame's four: Kai Shore is dropped by
 *  product decision, so this is no longer verbatim. (His handle was the one
 *  with no `@` in the frame — that oddity leaves with him.) */
/**
 * THE FULL LISTS BEHIND "SEE ALL" (audit item 12). Each side panel shows its
 * first three or four; the modal shows these after them. People from the
 * cast, with notes in each panel's own register.
 */
export const FOLLOW_MORE: PersonRow[] = [
  { name: 'Nadia El-Amin', handle: '@nadiaelamin', avatar: 'nadia-el-amin', note: '4 shared interests' },
  { name: 'Eleanor Hughes', handle: '@eleanorhughes', avatar: 'eleanor-hughes', note: 'Endorsed by Marcus Jin' },
  { name: 'Sofia Mendes', handle: '@sofiamendes', avatar: 'sofia-mendes', note: '3 mutuals' },
  { name: 'Daniel Hartmann', handle: '@danielhartmann', avatar: 'daniel-hartmann', note: 'In 2 of your rooms' },
];

export const FOLLOW: PersonRow[] = [
  { name: 'Anika Sharma', handle: '@anikasharma', avatar: 'anika-sharma', note: 'Endorsed by George Tracy' },
  { name: 'Ana Duarte', handle: '@anaduarte', avatar: 'ana-duarte', note: '6 shared interests' },
  { name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', note: '10 mutuals and 1 shared room' },
];

/**
 * PROFILE — the Suggested card's view model, and a CONTRACT, not demo shape.
 *
 * Both the demo preview and the live `/suggested` page build one of these, so it
 * has to describe a real recommendation as well as a fictional one. Two
 * consequences:
 *
 *   `avatar` is optional and `avatarSrc` exists beside it. The demo names a
 *   member of Figma's `Avatar Image` set; a live record has a URL or, under the
 *   blind gate, nothing at all.
 *
 *   Every list may be empty. `SuggestionsView` hides a section whose list is
 *   empty rather than drawing a label over a gap.
 */
export type Profile = {
  name: string; handle: string; role: string;
  avatar?: AvatarName; avatarSrc?: string;
  city: string; about: string;
  interests: string[];
  bullets: { pre: string; emph: string; post: string }[];
  endorsers: { name?: AvatarName; src?: string; person: string }[];
  endorseName: string; endorseRest: string;
  formats: string[];
  socials: SocialKey[];
};

/**
 * The people Elena is being suggested. She is deliberately not among them — a
 * suggestion feed that offers you yourself is the bug nobody files.
 */
export const PROFILES: Profile[] = [
  {
    name: 'Monty Wei', handle: '@montywei', avatar: 'monty-wei', role: 'Software Engineer',
    city: 'Frankfurt, Germany',
    about: 'I build at the intersection of design and systems thinking. Happiest in rooms where someone disagrees with me. Currently focused on ethical design frameworks for emerging tech.',
    interests: ['Design Ethics', 'Systems Thinking', 'Effective Altruism', 'Coffee', 'Architecture', 'Cats', 'Game Theory'],
    bullets: [
      { pre: "You're both active in the ", emph: 'Effective Altruism community', post: '. He has attended the same chapter events.' },
      { pre: 'He left agency work to go independent ', emph: 'within the same six-month window', post: ' as you.' },
    ],
    endorsers: [
      { name: 'george-tracy', person: 'George Tracy' },
      { name: 'anya-kurosawa', person: 'Anya Kurosawa' },
      { name: 'abel-kant', person: 'Abel Kant' },
    ],
    endorseName: 'George Tracy', endorseRest: 'and 3 others.',
    formats: ['Video call', 'In-person'],
    socials: ['linkedin', 'website', 'substack'],
  },
  {
    name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', role: 'Researcher',
    city: 'Copenhagen, Denmark',
    about: 'I study how groups decide things, which mostly means I listen for a living. Silence is not empty. It is full of answers we are not yet ready to hear.',
    interests: ['Decision Science', 'Effective Altruism', 'Architecture', 'Silence'],
    bullets: [
      { pre: 'You have written about the same idea a week apart: ', emph: 'what silence does to a conversation', post: '.' },
      { pre: 'Three people follow you both, and ', emph: 'two are in your Monday cohort', post: '.' },
    ],
    endorsers: [
      { name: 'maya-frost', person: 'Maya Frost' },
      { name: 'theo-lark', person: 'Theo Lark' },
      { name: 'marcus-jin', person: 'Marcus Jin' },
    ],
    endorseName: 'Maya Frost', endorseRest: 'and 1 other.',
    formats: ['Voice only', 'Video call'],
    socials: ['linkedin', 'website', 'substack'],
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', role: 'Engineer',
    city: 'Lisbon, Portugal',
    about: 'I write software early and walk the city late. There is something meditative about the quiet before the noise, and most of what I build gets designed in that hour.',
    interests: ['Systems Thinking', 'Cities', 'Coffee', 'Photography'],
    bullets: [
      { pre: 'You both post in the hour before the city wakes: ', emph: 'his 5am is your 7am', post: '.' },
      { pre: 'He is the only person this week whose ', emph: 'evenings line up with your Thursday', post: '.' },
    ],
    endorsers: [
      { name: 'abel-kant', person: 'Abel Kant' },
      { name: 'monty-wei', person: 'Monty Wei' },
      { name: 'iris-morrow', person: 'Iris Morrow' },
    ],
    endorseName: 'Abel Kant', endorseRest: 'and 5 others.',
    formats: ['In-person', 'Video call'],
    socials: ['linkedin', 'website', 'substack'],
  },
  /* THE OTHER SEVEN (owner, audit item 10): the deck is ten a week, so the
     prototype deals ten. Each is a persona the app already draws, with the
     same bio and interests their profile shows, and two reasons written
     for Elena. */
  {
    name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', role: 'Essayist',
    city: 'San Francisco, USA',
    about: 'I write essays about technology and attention, and help product teams write like people. Formerly a journalist; still allergic to jargon.',
    interests: ['Writing', 'Essays', 'Attention', 'Technology', 'Philosophy', 'Bookshops', 'Running'],
    bullets: [
      { pre: 'His last essay was on ', emph: 'interfaces that respect attention', post: ', the thread you keep pulling on in your posts.' },
      { pre: 'You both reread the same three saved posts this month, ', emph: 'all on product ethics', post: '.' },
    ],
    endorsers: [
      { name: 'lauren-shepard', person: 'Lauren Shepard' },
      { name: 'iris-morrow', person: 'Iris Morrow' },
      { name: 'maya-frost', person: 'Maya Frost' },
    ],
    endorseName: 'Lauren Shepard', endorseRest: 'and 4 others.',
    formats: ['In-person', 'Video call'],
    socials: ['website', 'substack'],
  },
  {
    name: 'Ana Duarte', handle: '@anaduarte', avatar: 'ana-duarte', role: 'Product Designer',
    city: 'São Paulo, Brazil',
    about: 'Product designer at a fintech in São Paulo, painter on Sundays. I care about interfaces that feel like a good conversation: warm, clear, and never in a hurry.',
    interests: ['Product Design', 'Painting', 'Typography', 'Fintech', 'Samba', 'Coffee', 'Design Ethics'],
    bullets: [
      { pre: 'A designer who lists ', emph: 'Design Ethics', post: ' beside her craft, as you do.' },
      { pre: 'She asked for intros to independent designers ', emph: 'the same week you went independent', post: '.' },
    ],
    endorsers: [
      { name: 'river-castellano', person: 'River Castellano' },
      { name: 'sofia-mendes', person: 'Sofia Mendes' },
      { name: 'anya-kurosawa', person: 'Anya Kurosawa' },
    ],
    endorseName: 'River Castellano', endorseRest: 'and 6 others.',
    formats: ['Video call', 'In-person'],
    socials: ['linkedin', 'website'],
  },
  {
    name: 'Maya Frost', handle: '@mayafrost', avatar: 'maya-frost', role: 'Organizational Psychologist',
    city: 'Amsterdam, Netherlands',
    about: 'I help teams have the conversation they keep postponing. Organizational psychologist in Amsterdam, with a soft spot for feedback that is kind and blunt at once.',
    interests: ['Psychology', 'Teams', 'Feedback', 'Cycling', 'Poetry', 'Mediation', 'Coffee'],
    bullets: [
      { pre: 'She endorsed you after your ', emph: 'talk on hard design reviews', post: ', and you have never met.' },
      { pre: 'Amsterdam is four hours by train from Frankfurt, and ', emph: 'she is in Frankfurt in two weeks', post: '.' },
    ],
    endorsers: [
      { name: 'iris-morrow', person: 'Iris Morrow' },
      { name: 'abel-kant', person: 'Abel Kant' },
      { name: 'elena-voss', person: 'Elena Voss' },
    ],
    endorseName: 'Iris Morrow', endorseRest: 'and 9 others.',
    formats: ['Video call', 'In-person'],
    socials: ['linkedin', 'substack'],
  },
  {
    name: 'Priya Nair', handle: '@priyanair', avatar: 'priya-nair', role: 'Healthtech Founder',
    city: 'Bengaluru, India',
    about: 'Physician turned founder, building remote triage for clinics across South India. Twenty years of medicine taught me to listen first and diagnose second.',
    interests: ['Healthcare', 'Clinical AI', 'Cooking', 'Carnatic Music', 'Mentoring', 'Public Health', 'Yoga'],
    bullets: [
      { pre: 'Her triage app needs ', emph: 'a designer who thinks about consent', post: ', which is your last three projects.' },
      { pre: 'You both want to ', emph: 'mentor someone this year', post: ' and said so in your goals.' },
    ],
    endorsers: [
      { name: 'anika-sharma', person: 'Anika Sharma' },
      { name: 'devito-ramit', person: 'Devito Ramit' },
      { name: 'eleanor-hughes', person: 'Eleanor Hughes' },
    ],
    endorseName: 'Anika Sharma', endorseRest: 'and 7 others.',
    formats: ['Video call', 'In-person'],
    socials: ['linkedin', 'website'],
  },
  {
    name: 'Remi Falade', handle: '@remifalade', avatar: 'remi-falade', role: 'Principal Architect',
    city: 'London, UK',
    about: 'Architect in London for thirty years, now designing libraries and community spaces. I believe a building should make strangers more likely to talk.',
    interests: ['Architecture', 'Libraries', 'Urbanism', 'Jazz', 'Teaching', 'Furniture', 'Cricket'],
    bullets: [
      { pre: 'He designs ', emph: 'rooms that make strangers talk', post: '; you design screens that try to.' },
      { pre: 'Thirty years in, he is looking for ', emph: 'one younger designer to trade notes with', post: '.' },
    ],
    endorsers: [
      { name: 'eleanor-hughes', person: 'Eleanor Hughes' },
      { name: 'lauren-shepard', person: 'Lauren Shepard' },
      { name: 'george-tracy', person: 'George Tracy' },
    ],
    endorseName: 'Eleanor Hughes', endorseRest: 'and 11 others.',
    formats: ['In-person', 'Video call'],
    socials: ['website'],
  },
  {
    name: 'Eleanor Hughes', handle: '@eleanorhughes', avatar: 'eleanor-hughes', role: 'Climate Tech Founder',
    city: 'Dublin, Ireland',
    about: 'Building soil sensors for small farms across Ireland and the UK. Ex-agronomist, reluctant CEO, enthusiastic gardener. Happiest with dirt under my nails.',
    interests: ['Climate Tech', 'Agriculture', 'Gardening', 'Hardware', 'Sea Swimming', 'Folk Music', 'Ecology'],
    bullets: [
      { pre: 'Her farmers read the dashboard ', emph: 'in a field, on a phone, in the rain', post: ', the kind of constraint you like.' },
      { pre: 'You are both free ', emph: 'Saturday mornings', post: ', the one slot your weeks share.' },
    ],
    endorsers: [
      { name: 'remi-falade', person: 'Remi Falade' },
      { name: 'lauren-shepard', person: 'Lauren Shepard' },
      { name: 'abel-kant', person: 'Abel Kant' },
    ],
    endorseName: 'Remi Falade', endorseRest: 'and 3 others.',
    formats: ['In-person', 'Video call'],
    socials: ['linkedin', 'website'],
  },
  {
    name: 'Lauren Shepard', handle: '@laurenshepard', avatar: 'lauren-shepard', role: 'Books Editor',
    city: 'Boston, USA',
    about: 'Nonfiction editor in Boston. I spend my days helping smart people say one thing clearly. Weekends are for used bookstores and long walks by the Charles.',
    interests: ['Books', 'Editing', 'Essays', 'History', 'Walking', 'Poetry', 'Libraries'],
    bullets: [
      { pre: 'She is editing ', emph: 'a book on ethical design', post: ' and wants a practitioner to read the draft.' },
      { pre: 'You both keep a ', emph: 'reading list longer than a year', post: ', and hers has your name on a post.' },
    ],
    endorsers: [
      { name: 'theo-lark', person: 'Theo Lark' },
      { name: 'eleanor-hughes', person: 'Eleanor Hughes' },
      { name: 'iris-morrow', person: 'Iris Morrow' },
    ],
    endorseName: 'Theo Lark', endorseRest: 'and 2 others.',
    formats: ['In-person', 'Video call'],
    socials: ['website', 'substack'],
  },
];

// ------------------------------------------------------------------ insights
//
// Insights keeps its own data in `insightsData.ts` since the 2026-12-16
// redesign; the old ledger, room and synth-tile lists went with the
// panels that drew them.

// ------------------------------------------------------------------- explore

import networkedCityLights from '../../assets/app/networked-city-lights.webp';
import modernOlympianWins from '../../assets/app/modern-olympian-wins.webp';
import beachgoersRecline from '../../assets/app/beachgoers-recline.webp';
import jazzInTown from '../../assets/app/jazz-in-town.webp';
import arduaPoesis from '../../assets/app/ardua-poesis.webp';
import stippledArtistStudio from '../../assets/app/stippled-artist-studio.webp';
import eclipseSkateboarder from '../../assets/app/eclipse-skateboarder.webp';
import architecturalStudio from '../../assets/app/architectural-studio-square.webp';
import blueprintPlaytime from '../../assets/app/blueprint-playtime.webp';

/**
 * `category-stack` 1028:9178. THE IMAGES AND THEIR CROPS ARE THE FRAME'S — the
 * nine layers are named after these exact files, and `crop` is each one's own
 * y-offset inside its 140-tall window.
 *
 * They are imported from `src/assets/app` and NOT from
 * `src/assets/artworks`, which is GITIGNORED: it holds the 4MB masters and the
 * repo does not carry them. Importing from there built here and broke CI and
 * Vercel, because the file simply is not in the checkout. Each is re-encoded
 * to webp at 944 square, which is 2x the largest surface that renders one (the
 * 472 profile banner) and about a tenth of the bytes.
 *
 * THE TITLES ARE NOT. All nine cards carry the SAME placeholder content in
 * Figma — "Featured", "58 posts", "0 new" — so the frame has a shape to read
 * and no copy. The names below are written from what each picture is of, and
 * the counts are invented. Flagged rather than passed off as the file's.
 */
export const CATEGORIES = [
  { src: networkedCityLights, crop: -46, title: 'Cities', posts: '310 posts', fresh: '12 new' },
  { src: modernOlympianWins, crop: -6, title: 'Sport', posts: '1.2k posts', fresh: '40 new' },
  { src: beachgoersRecline, crop: -47, title: 'Slow Living', posts: '140 posts', fresh: '3 new' },
  { src: jazzInTown, crop: -15, title: 'Music', posts: '880 posts', fresh: '26 new' },
  { src: arduaPoesis, crop: 0, title: 'Poetry', posts: '95 posts', fresh: '0 new' },
  { src: stippledArtistStudio, crop: -1, title: 'Studio Practice', posts: '420 posts', fresh: '9 new' },
  { src: eclipseSkateboarder, crop: 0, title: 'Skate', posts: '260 posts', fresh: '7 new' },
  { src: architecturalStudio, crop: -39, title: 'Architecture', posts: '610 posts', fresh: '18 new' },
  { src: blueprintPlaytime, crop: -31, title: 'Design Ethics', posts: '175 posts', fresh: '2 new' },
];

/**
 * THE SIX REPLIES ON `home / post` 1045:15072.
 *
 * The frame repeats one placeholder caption across all six, the same lorem the
 * feed instances carry, so the copy is written here for the same reason the
 * feed's is. The SHAPE is the frame's: six replies, the first with a count on
 * like and zeros on the other two.
 */
export const REPLIES: PostRecord[] = [
  {
    name: 'Theo Lark', handle: '@theolark', time: '4h', likes: 3, replies: 0, echoes: 0,
    avatar: 'theo-lark', verified: true, media: null,
    body: 'The venue does more than you think, though. Same question in a loud bar gets you a slogan; in a quiet room it gets you the actual answer.',
  },
  {
    name: 'Iris Morrow', handle: '@irismorrow', time: '3h', likes: 1, replies: 0, echoes: 0,
    avatar: 'iris-morrow', media: null,
    body: 'I started asking it at the END of a meeting instead of the start. People have warmed up by then and they stop auditioning.',
  },
  {
    name: 'Kai Shore', handle: '@kaishore', time: '3h', likes: 0, replies: 0, echoes: 0,
    avatar: 'kai-shore', verified: true, media: null,
    body: 'Worth saying: it only works if you answer it yourself first, and badly.',
  },
  {
    name: 'Ana Duarte', handle: '@anaduarte', time: '2h', likes: 7, replies: 0, echoes: 1,
    avatar: 'ana-duarte', media: null, liked: true,
    body: "The failure mode is treating it as a test. Asked warmly it's an invitation, asked flatly it's a quiz, and people can hear which one you're doing.",
  },
  {
    name: 'George Tracy', handle: '@georgetracy', time: '1h', likes: 0, replies: 0, echoes: 0,
    avatar: 'george-tracy', media: null,
    body: 'Stealing this for Thursday.',
  },
  {
    name: 'Anya Kurosawa', handle: '@anyakurosawa', time: '32m', likes: 2, replies: 0, echoes: 0,
    avatar: 'anya-kurosawa', verified: true, media: null,
    body: 'Four meetings is a small sample and I still believe you, which is its own kind of evidence about the question.',
  },
];

/**
 * ACTIVITY > REPLIES (audit item 13, the owner's Figma frame): what Elena
 * replied to, each post threaded down to her reply. Four pairs in the
 * frame's order and media (a photo, text, a link card, a 9:16 clip), the
 * frame's people and its counts: 127 / 34 / 19 on the post, 8 / 1 / 0 on
 * hers. Captions are the frame's, without its em-dashes.
 */
const elenaReply = (time: string, body: string): PostRecord => ({
  ...ME, verified: true, time, likes: 8, replies: 1, echoes: 0, media: null, body,
});
export const ACTIVITY_REPLIES: { post: PostRecord; reply: PostRecord }[] = [
  {
    post: {
      name: 'Priya Nair', handle: '@priyanair', avatar: 'priya-nair', verified: true,
      time: '5h', likes: 127, replies: 34, echoes: 19, liked: true, echoed: true,
      media: { kind: 'photo', photos: [{ src: dogWalk, aspect: '1478/1064', alt: 'A golden retriever on an autumn path at sunset' }] },
      body: 'The best part of a morning walk is how quickly the neighborhood stops feeling like scenery. You notice who is awake, which gardens changed, and what your dog has decided is urgent.',
    },
    reply: elenaReply('5h', 'Mine has a completely different map of the block than I do. Every tree is apparently breaking news.'),
  },
  {
    post: {
      name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', verified: true,
      time: '5h', likes: 127, replies: 34, echoes: 19, echoed: true, media: null,
      body: 'A useful test for any plan: can you explain what would make you change it? If the answer is no, it is probably an identity, not a strategy.',
    },
    reply: elenaReply('5h', 'Adding this to our next planning doc. We are very good at defending plans after the assumptions have expired.'),
  },
  {
    post: {
      name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', verified: true,
      time: '5h', likes: 127, replies: 34, echoes: 19, echoed: true,
      media: { kind: 'link', src: archivalMoment, aspect: '1478/1064', subject: 'How Archival Images Shape Public Memory', source: 'lithub.com' },
      body: 'This essay traces how archival photographs shape public memory long after the room has emptied. Images do not just preserve history; they influence which version survives.',
    },
    reply: elenaReply('5h', 'A reminder that photographs never arrive without context. Who framed the moment, and who was left outside it, matters just as much as what we see.'),
  },
  {
    post: {
      name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', verified: true,
      time: '5h', likes: 127, replies: 34, echoes: 19, echoed: true,
      media: { kind: 'video', src: restingCat, aspect: '720/1280' },
      body: 'The exact moment a rescue kitten decided the interview was over. Turn the sound on for the tiniest protest.',
    },
    reply: elenaReply('5h', 'The way she keeps talking while the kitten negotiates an exit is perfect.'),
  },
];
