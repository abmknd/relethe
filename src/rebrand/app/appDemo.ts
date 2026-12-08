import type { AvatarName } from '../../assets/avatars';
import type { PersonRecord, PersonRow, PostRecord } from '../ds';

/** Re-exported so screens get a row's shape from one place. `note` is optional
 *  there because `review-past-matches` 1116:19201 rows carry none. */
export type { PersonRow };
import type { SocialKey } from './AppShell';
import adamArt from '../assets/app/creation-of-adam.webp';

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
 *     FAVES    `your-faves`     936:8392
 *
 * Both are verbatim — same people, same handles, same notes, same order.
 *
 * Marcus Webb, Priya Nair and Sofia Mendes used to be here and were invented;
 * they had no face in the set and borrowed pre-rebrand placeholder art, so a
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
 *  The first tab was FEED and is now FOR YOU. Nothing keys on these
 *  strings; the rails are indexed by position. */
export const NAV = ['FOR YOU', 'MATCHES', 'COMMUNITIES'] as const;
export type NavTab = (typeof NAV)[number];

/** The three `Sidebar` types, 907:22811. Labels are the file's, in its order. */
export const FEED_RAIL = ['For you', 'Following', 'Insights', 'Explore', 'Bookmarks', 'Activity'] as const;
export const MATCH_RAIL = ['Matches', 'Suggested', 'Upcoming', 'Endorsed', 'Invited', 'Disavowed'] as const;
export const COMMUNITY_RAIL = [
  'Communities', 'Invites', 'Open Spaces', 'Events', 'Manage', 'Start a community',
] as const;

/** The three rails, indexed by NAV. `RAILS[nav]` is this tab's sidebar. */
export const RAILS = [FEED_RAIL, MATCH_RAIL, COMMUNITY_RAIL] as const;

/**
 * POST MEDIA, FROM THE REPO. `src/assets/post_images` and
 * `src/assets/post_videos` are the exact files the Figma pages use, so the
 * demo points at those rather than at Unsplash: a remote URL is a different
 * picture from the one the frame was composed around, and it needs a network.
 *
 * Imported, not string paths. Vite fingerprints and bundles an imported asset;
 * a bare `/src/...` string would 404 in a build.
 */
import deskSetup from '../../assets/post_images/desk-setup.webp';
import coffeeLatte from '../../assets/post_images/coffee-latte.webp';
import mountainHike from '../../assets/post_images/mountain-hike.webp';
import bookStack from '../../assets/post_images/book-stack.webp';
import restingCat from '../../assets/post_videos/resting-cat.mp4';
import eyesGuy from '../../assets/post_videos/eyes-guy.mp4';

const MEDIA = {
  desk: deskSetup,
  coffee: coffeeLatte,
  hike: mountainHike,
  books: bookStack,
  videoCat: restingCat,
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
 * `aspect` is width/height and belongs to the ASSET, not to a box. Figma's
 * photo post is 276.438 tall because its image is 1478x1064 and 384/1.389 is
 * 276.438. These images are not those images, so the ratio is declared and
 * `object-cover` takes the crop.
 */
export const POSTS: PostRecord[] = [
  {
    name: 'Abel Kant', handle: '@abelkant', time: '2h', likes: 48, replies: 12, echoes: 6,
    avatar: 'abel-kant', verified: true, media: null, liked: true,
    body: 'Ran the same intro question at four meetings this month: what did you change your mind about recently. Nobody gave a small answer. Turns out the question does the work, not the venue.',
  },
  {
    name: 'Monty Wei', handle: '@montywei', time: '5h', likes: 126, replies: 31, echoes: 19,
    avatar: 'monty-wei', verified: true, echoed: true,
    media: { kind: 'video', src: MEDIA.videoCat, poster: MEDIA.desk },
    body: 'Six months of independent work, one lesson: the calendar is the design tool. Everything else is downstream of when you let people reach you.',
  },
  {
    name: 'Maya Frost', handle: '@mayafrost', time: 'Jul 22', likes: 73, replies: 8, echoes: 4,
    avatar: 'maya-frost', verified: true, media: null,
    body: "Silence in a group decision isn't consent and isn't dissent. It's usually someone waiting to see who pays first for saying the obvious thing.",
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', time: 'Jul 20', likes: 91, replies: 14, echoes: 11,
    avatar: 'marcus-jin', verified: true, liked: true,
    media: {
      kind: 'photo',
      photos: [{ src: MEDIA.coffee, aspect: '1478/1064', alt: 'A latte on a dark wooden table' }],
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
      src: adamArt,
      aspect: '1478/1064',
      subject: 'A Chair at the Edge of Nothing',
      source: 'lithub.com',
    },
    body: 'An essay on waiting rooms that is really an essay about who gets to be impatient. Kept thinking about the groups I study while reading it.',
  },
];

/**
 * `match-card-0` 908:23117's view model. `PersonRecord` is the shared shape
 * every page in the matches family renders; `signal` is the banner under it.
 *
 * THE LINK TONE IS PER-ROW. An upcoming call reads
 * `text/default/highlight-blue` because the date is actionable; a meeting that
 * already happened reads `text/default/subtle`. 908:23164 is the grey one.
 */
export type MatchRow = PersonRecord & {
  signal: { pre: string; link: string; post: string; tone?: 'blue' | 'subtle' };
};

export const MATCHES: MatchRow[] = [
  {
    name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow', verified: true,
    status: { label: 'Upcoming', tone: 'primary' },
    bio: "I collect other people's decision-making habits, then borrow the ones that survive contact with a deadline.",
    signal: { pre: 'Video ', link: 'call on 05 Mar, 12:00PM', post: '. Two people in your Monday cohort follow her.' },
  },
  {
    name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark', verified: true,
    status: { label: 'Upcoming', tone: 'primary' },
    bio: 'Ex-journalist writing about decision science. I ask one more question than is comfortable.',
    signal: { pre: 'Voice ', link: 'call on 09 Mar, 8:30AM', post: '. You both wrote about the same idea a week apart.' },
  },
  {
    name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', verified: true,
    status: { label: 'Met', tone: 'success' },
    bio: 'I write software early and walk the city late. Most of what I build gets designed in that quiet hour.',
    signal: { pre: 'You ', link: 'met on 10 Feb', post: '. He endorsed you afterwards.', tone: 'subtle' },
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
 * ENDORSED / INVITED — `matches / endorsed` 1101:16263 and
 * `matches / invited` 1107:17702.
 *
 * The same page twice: `invite-top-bar` + `PersonCard` whose body is
 * `interest-tags` rather than a signal banner. The two differ only in the bar's
 * label and who is in the list, which is exactly the kind of pair the old
 * single `MatchListView` collapsed wrongly.
 *
 * The frame's cards carry the same three placeholder bios as `matches`, so the
 * bios here are the crafted cast's own, for the same reason POSTS does not use
 * the feed frame's repeated caption.
 */
export const ENDORSED: PersonRecord[] = [
  {
    name: 'Anya Kurosawa', handle: '@anyakurosawa', avatar: 'anya-kurosawa', verified: true,
    bio: 'I run the kind of workshop where nobody presents. Facilitation is mostly deciding what not to ask.',
  },
  {
    name: 'Maya Frost', handle: '@mayafrost', avatar: 'maya-frost', verified: true,
    bio: 'Ex-journalist writing about decision science. I ask one more question than is comfortable.',
  },
  {
    name: 'George Tracy', handle: '@georgetracy', avatar: 'george-tracy', verified: true,
    bio: 'Twenty years in logistics, now teaching it badly on purpose so people argue with me.',
  },
];

export const ENDORSED_TAGS = [
  ['Facilitation', 'Group decisions', 'Workshop design', 'Ethics', 'Consensus', 'Rituals', 'Field notes'],
  ['Decision science', 'Longform', 'Interviewing', 'Behavioural econ', 'Archives'],
  ['Logistics', 'Teaching', 'Systems', 'Freight', 'Constraint theory'],
];

export const INVITED: PersonRecord[] = [
  {
    name: 'Abel Kant', handle: '@abelkant', avatar: 'abel-kant', verified: true,
    bio: "I collect other people's decision-making habits, then borrow the ones that survive contact with a deadline.",
  },
  {
    name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', verified: true,
    bio: 'Building quieter tools. I think most software is too eager to be used.',
  },
  {
    name: 'Ana Duarte', handle: '@anaduarte', avatar: 'ana-duarte', verified: true,
    bio: 'Urban planner. I spend most of my week arguing about where benches go, which is really about who gets to stay.',
  },
];

export const INVITED_TAGS = [
  ['Decision habits', 'Deadlines', 'Research ops', 'Note-taking', 'Interviews', 'Calm tech'],
  ['Quiet software', 'Interface design', 'Local-first', 'Typography', 'Craft'],
  ['Urban planning', 'Public space', 'Transit', 'Housing', 'Street design'],
];

/**
 * DISAVOWED — `matches / disavowed` 1116:19110.
 *
 * `signal-banner` again, carrying the REASON rather than a meeting. The frame's
 * reasons name real-sounding people doing reportable things; the cast here is
 * fictional for the same reason the rest is, and the reasons are kept generic
 * enough not to read as an accusation against a name anyone could mistake for
 * real.
 */
export const DISAVOWED: MatchRow[] = [
  {
    name: 'Kai Shore', handle: '@kaishore', avatar: 'kai-shore', verified: true,
    bio: 'Growth advisor. I help early teams find their first hundred customers.',
    signal: { pre: 'You disavowed this profile for ', link: 'repeated unsolicited promotion', post: ' in replies.', tone: 'subtle' },
  },
  {
    name: 'Monty Wei', handle: '@montywei', avatar: 'monty-wei', verified: true,
    bio: 'Independent consultant. Mostly operations, occasionally strategy, always behind on email.',
    signal: { pre: 'You disavowed this profile for ', link: 'misrepresenting a shared endorsement', post: '.', tone: 'subtle' },
  },
  /* The frame draws THREE cards — `cards-list` 1116:19130 is 636, which is
     3 x 212. The list had two, so the page ran 212 short. */
  {
    name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', verified: true,
    bio: 'Brand strategist. Strong opinions on positioning, and I will tell you which ones.',
    signal: { pre: 'You disavowed this profile for ', link: 'repeated off-topic replies', post: ' on your posts.', tone: 'subtle' },
  },
];

/** `review-past-matches` 1116:19201 — rows with NO note, which is the 64-tall
 *  `follow-profile` rather than the 84. */
export const REVIEW_MATCHES: PersonRow[] = [
  { name: 'Iris Morrow', handle: '@irismorrow', avatar: 'iris-morrow' },
  { name: 'Theo Lark', handle: '@theolark', avatar: 'theo-lark' },
  { name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin' },
  { name: 'Maya Frost', handle: '@mayafrost', avatar: 'maya-frost' },
];

/** `endorsed-by-invite` 1101:16967 — 84-tall rows, each with a Badge Text. */
export const ENDORSED_BY_INVITE: PersonRow[] = [
  { name: 'Anika Sharma', handle: '@anikasharma', avatar: 'anika-sharma', note: 'Invited by you' },
  { name: 'Ana Duarte', handle: '@anaduarte', avatar: 'ana-duarte', note: 'Invited by you' },
  { name: 'George Tracy', handle: '@georgetracy', avatar: 'george-tracy', note: 'Endorsed on sign-up' },
  { name: 'Kai Shore', handle: '@kaishore', avatar: 'kai-shore', note: 'Endorsed on sign-up' },
];



/** `your-faves` 936:8392. THREE of the frame's four: Theo Lark is dropped by
 *  product decision, so this is no longer verbatim. */
export const FAVES: PersonRow[] = [
  { name: 'Anya Kurosawa', handle: '@anyakurosawa', avatar: 'anya-kurosawa', note: 'Met 3 times · you follow each other' },
  { name: 'Marcus Jin', handle: '@marcusjin', avatar: 'marcus-jin', note: 'Met 2 times · you endorsed Marcus' },
  { name: 'Maya Frost', handle: '@mayafrost', avatar: 'maya-frost', note: 'Met 2 times · Maya endorsed you' },
];

/** `who-to-follow` 750:288. THREE of the frame's four: Kai Shore is dropped by
 *  product decision, so this is no longer verbatim. (His handle was the one
 *  with no `@` in the frame — that oddity leaves with him.) */
export const FOLLOW: PersonRow[] = [
  { name: 'Anika Sharma', handle: '@anikasharma', avatar: 'anika-sharma', note: 'Endorsed by George Tracy' },
  { name: 'Ana Duarte', handle: '@anaduarte', avatar: 'ana-duarte', note: '6 shared interests' },
  { name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', note: '10 mutuals and 1 shared community' },
];

/**
 * PROFILE — the Suggested card's view model, and a CONTRACT, not demo shape.
 *
 * Both the demo preview and the live `/connect` page build one of these, so it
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
];

// ------------------------------------------------------------------ insights

/**
 * `recent-endorsements` 1004:4160. The three people and their handles are the
 * frame's own; the `Badge Text` instances in it carry no override, so the
 * labels below are written rather than read.
 */
export const ENDORSEMENTS: PersonRow[] = [
  { name: 'Kai Shore', handle: '@kaishore', avatar: 'kai-shore', note: 'Led to a meeting' },
  { name: 'River Castellano', handle: '@rivercastellano', avatar: 'river-castellano', note: 'Endorsed back' },
  { name: 'Anya Kurosawa', handle: '@anyakurosawa', avatar: 'anya-kurosawa', note: 'Led to a meeting' },
];

/** `karma-events` 1004:4328 — verbatim, including the hyphen in the first one. */
export const KARMA_EVENTS = [
  { karma: 6, when: '2 days ago', what: 'Invited Kai Shore - first meeting taken' },
  { karma: 2, when: '4 days ago', what: 'Endorsed by River Castellano' },
  { karma: 5, when: '1 week ago', what: 'Completed 5th meeting this week' },
];

/**
 * `community-list` 1004:4410. Names and counts are the frame's. `share` is the
 * bar's drawn width over its 192 track — 155.14, 130, 90 and 60 — rounded to
 * whole percent, because the designer sized those by hand and they do not
 * track the counts.
 */
export const COMMUNITY_RANK = [
  { name: 'Second-time Founders', count: 47, share: 81 },
  { name: 'The Tuesday Room', count: 31, share: 68 },
  { name: 'Updating Priors', count: 22, share: 47 },
  { name: 'Climate Capital', count: 15, share: 31 },
];

/**
 * `stat-tiles-grid` 1009:3001 on the Synthesizer card. THE NUMBERS ARE THE
 * FRAME'S; THE LABELS ARE NOT. Figma leaves all four text layers named
 * `stat-label-1`..`stat-label-4`, so there is no copy to read. These are
 * written to agree with the card's own body line, which does name what the
 * first two counts are.
 */
export const SYNTH_TILES = [
  { value: '14', label: 'Profiles filtered' },
  { value: '3', label: 'Pending review' },
  { value: '8', label: 'Met your standards' },
  { value: '2', label: 'Meetings booked' },
];

// ------------------------------------------------------------------- explore

import networkedCityLights from '../assets/app/networked-city-lights.webp';
import modernOlympianWins from '../assets/app/modern-olympian-wins.webp';
import beachgoersRecline from '../assets/app/beachgoers-recline.webp';
import jazzInTown from '../assets/app/jazz-in-town.webp';
import arduaPoesis from '../assets/app/ardua-poesis.webp';
import stippledArtistStudio from '../assets/app/stippled-artist-studio.webp';
import eclipseSkateboarder from '../assets/app/eclipse-skateboarder.webp';
import architecturalStudio from '../assets/app/architectural-studio-square.webp';
import blueprintPlaytime from '../assets/app/blueprint-playtime.webp';

/**
 * `category-stack` 1028:9178. THE IMAGES AND THEIR CROPS ARE THE FRAME'S — the
 * nine layers are named after these exact files, and `crop` is each one's own
 * y-offset inside its 140-tall window.
 *
 * They are imported from `src/rebrand/assets/app` and NOT from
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

/** `trending-list` 1031:4438 — verbatim, including the curly apostrophe in the
 *  panel's own title. */
export const TRENDING: {
  subject: string; when: string; topic: string; posts: string;
  faces: { name: AvatarName; person: string }[];
}[] = [
  {
    subject: 'Mbappe earns a Golden Boot and fans argue over who was the better contender',
    when: '30m ago', topic: 'Sports', posts: '520 posts',
    faces: [
      { name: 'abel-kant', person: 'Abel Kant' },
      { name: 'monty-wei', person: 'Monty Wei' },
      { name: 'maya-frost', person: 'Maya Frost' },
    ],
  },
  {
    subject: 'New study reveals AI is reshaping how newsrooms cover breaking stories worldwide',
    when: '45m ago', topic: 'Technology', posts: '340 posts',
    faces: [
      { name: 'anya-kurosawa', person: 'Anya Kurosawa' },
      { name: 'river-castellano', person: 'River Castellano' },
      { name: 'theo-lark', person: 'Theo Lark' },
    ],
  },
  {
    subject: 'Fans rally behind underdog team after historic comeback in Champions League semifinal',
    when: '1h ago', topic: 'Sports', posts: '89 posts',
    faces: [
      { name: 'kai-shore', person: 'Kai Shore' },
      { name: 'marcus-jin', person: 'Marcus Jin' },
      { name: 'iris-morrow', person: 'Iris Morrow' },
    ],
  },
  {
    subject: 'Musicians push back on streaming royalties as major labels announce new payout models',
    when: '3h ago', topic: 'Music', posts: '175 posts',
    faces: [
      { name: 'ana-duarte', person: 'Ana Duarte' },
      { name: 'anika-sharma', person: 'Anika Sharma' },
      { name: 'george-tracy', person: 'George Tracy' },
    ],
  },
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
