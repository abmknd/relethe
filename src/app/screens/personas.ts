import type { AvatarName } from '../../assets/avatars';
import type { GenderType, PostMediaSpec, PostRecord } from '../ds';
import { GlobalIcon, Linkedin02Icon, SubstackIcon } from '../../assets/system-icons';
import { POSTS, REPLIES } from './appDemo';
import { MY_FEED, PROFILE_FEED, PROFILE_MINE, PROFILE_OTHER, type ProfileRecord } from './profileData';

import architecturalStudio from '../../assets/app/architectural-studio-square.webp';
import arduaPoesis from '../../assets/app/ardua-poesis.webp';
import beachgoers from '../../assets/app/beachgoers-recline.webp';
import blueprintPlaytime from '../../assets/app/blueprint-playtime.webp';
import catOnColumn from '../../assets/app/cat-on-column-capital.webp';
import creationOfAdam from '../../assets/app/creation-of-adam.webp';
import eclipseSkater from '../../assets/app/eclipse-skateboarder.webp';
import jazzInTown from '../../assets/app/jazz-in-town.webp';
import olympian from '../../assets/app/modern-olympian-wins.webp';
import cityLights from '../../assets/app/networked-city-lights.webp';
import paulAtreides from '../../assets/app/paul-atreides.webp';
import artistStudio from '../../assets/app/stippled-artist-studio.webp';

import airportDeparture from '../../assets/post-images/airport-departure.webp';
import artStudio from '../../assets/post-images/art-studio.webp';
import boardGame from '../../assets/post-images/board-game.webp';
import bookStack from '../../assets/post-images/book-stack.webp';
import dogWalk from '../../assets/post-images/dog-walk.webp';
import foodSpread from '../../assets/post-images/food-spread.webp';
import gardenShow from '../../assets/post-images/garden-show.webp';
import gymProgress from '../../assets/post-images/gym-progress.webp';
import japandiEntry from '../../assets/post-images/japandi-entry.webp';
import movingDay from '../../assets/post-images/moving-day.webp';
import propagandaEcho from '../../assets/post-images/propaganda-echo.webp';
import salonHangout from '../../assets/post-images/salon-hangout.webp';
import streetCat from '../../assets/post-images/street-cat.webp';
import vinylDigging from '../../assets/post-images/vinyl-digging.webp';

/**
 * EVERY PERSONA HAS A PAGE OF THEIR OWN (owner's direction, 2026-12-14).
 *
 * `profile / others` is one finished frame, Daniel Hartmann's, and until now
 * every author opened it. This is the rest of the cast drawn into the same
 * record, so a name or a face anywhere opens THAT person: their job, city,
 * bio, ice breakers, goals, interests, stats, endorsers, banner and posts.
 *
 * The copy is written here, not transcribed. Figma draws only Daniel and
 * Elena; everyone else is improvised to the brief: members are mostly North
 * American, European, South American, and from the tech cities of China, Hong
 * Kong, Singapore, Japan, Korea and the rest of Asia. Where the app already
 * states something about a person (Monty is a software engineer in Frankfurt
 * on his suggestion card, Iris a researcher in Copenhagen, Marcus Jin an
 * engineer in Lisbon, Jeremy the marketing strategist you disavowed, Sofia,
 * Kai and Nadia the team who answer support), this agrees with it.
 *
 * Banners are the brand's blue engravings, the set Daniel's and Elena's come
 * from. Post photos are chosen to fit their captions.
 */

const LINKEDIN = { label: 'LinkedIn', glyph: Linkedin02Icon, href: 'https://www.linkedin.com' };
const WEBSITE = { label: 'Website', glyph: GlobalIcon, href: 'https://example.com' };
const SUBSTACK = { label: 'Substack', glyph: SubstackIcon, href: 'https://substack.com' };

const PRONOUNS: Record<GenderType, string> = {
  Woman: 'She/Her/Hers',
  Man: 'He/Him/His',
  'Non-binary': 'They/Them/Their',
};

type Seed = {
  name: string;
  avatar: AvatarName;
  banner: string;
  verified?: boolean;
  vocation: string;
  location: string;
  gender: GenderType;
  bio: string;
  /** Ask me about, Top of mind, I changed my mind about. */
  ice: [string, string, string];
  goals: [string, string, string];
  interests: string[];
  formats: string[];
  /** Followers, Following, Posts, Meetings, Matches, Invites. */
  stats: [string, string, string, string, string, string];
  endorsers: [AvatarName, AvatarName, AvatarName];
  endorsementCount: number;
  socials?: (typeof LINKEDIN)[];
  /** Their own posts, newest first, after any the feed already carries. */
  posts: { time: string; body: string; likes: number; replies: number; echoes: number; media?: PostMediaSpec }[];
};

const photo = (src: string, aspect: string, alt: string): PostMediaSpec => ({
  kind: 'photo',
  photos: [{ src, aspect, alt }],
});

const SEEDS: Seed[] = [
  {
    name: 'Abel Kant', avatar: 'abel-kant', banner: jazzInTown, verified: true,
    vocation: 'Community Builder', location: 'Toronto, Canada', gender: 'Man',
    bio: 'I run small salons for people who would rather argue well than agree fast. Ten chairs, one question, no slides. Previously product at two Toronto startups.',
    ice: [
      'How to host a room where strangers say something true in the first ten minutes.',
      'Whether a good question can do the work a good moderator usually does.',
      'Large events. I used to think scale was the goal; now I think ten is the right number.',
    ],
    goals: [
      'Host fifty salons this year without repeating a question.',
      'Publish the salon playbook as a free, open guide.',
      'Bring the format to Montréal and Vancouver.',
    ],
    interests: ['Community', 'Facilitation', 'Philosophy', 'Jazz', 'Urbanism', 'Cooking', 'Chess'],
    formats: ['In-person', 'Video call'],
    stats: ['3.1k', '402', '211', '58', '97', '64'],
    endorsers: ['maya-frost', 'marcus-jin', 'iris-morrow'], endorsementCount: 51,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: '2d', likes: 64, replies: 9, echoes: 7, body: 'Last night’s salon question: what are you pretending not to know? Ten people, three hours, nobody checked a phone.',
        media: photo(salonHangout, '1479/1064', 'People talking around a table in a warm, crowded room') },
      { time: 'Jul 12', likes: 38, replies: 5, echoes: 3, body: 'The host’s real job is to go second. Answer the question yourself, badly, and everyone else gets braver.' },
      { time: 'Jun 30', likes: 41, replies: 6, echoes: 4, body: 'Ten chairs is not a constraint. It is the format.' },
    ],
  },
  {
    name: 'Ana Duarte', avatar: 'ana-duarte', banner: artistStudio, verified: true,
    vocation: 'Product Designer', location: 'São Paulo, Brazil', gender: 'Woman',
    bio: 'Product designer at a fintech in São Paulo, painter on Sundays. I care about interfaces that feel like a good conversation: warm, clear, and never in a hurry.',
    ice: [
      'Designing for trust in money products, and why tone matters as much as layout.',
      'How to make onboarding feel like an invitation instead of a form.',
      'Dark patterns. I used to call some of them growth; I don’t anymore.',
    ],
    goals: [
      'Ship a design system in Portuguese and English with one shared voice.',
      'Show my paintings in a small São Paulo gallery.',
      'Mentor three junior designers through their first launch.',
    ],
    interests: ['Product Design', 'Painting', 'Typography', 'Fintech', 'Samba', 'Coffee', 'Design Ethics'],
    formats: ['Video call', 'In-person'],
    stats: ['1.8k', '530', '164', '27', '61', '22'],
    endorsers: ['river-castellano', 'sofia-mendes', 'elena-voss'], endorsementCount: 33,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '1d', likes: 52, replies: 7, echoes: 5, body: 'Sunday studio. No grids, no tokens, no stakeholders. Just turpentine and a bad playlist.',
        media: photo(artStudio, '1024/1536', 'A painter’s studio with canvases and brushes in afternoon light') },
      { time: 'Jul 9', likes: 29, replies: 4, echoes: 2, body: 'Every empty state is a chance to say: you’re early, not wrong.' },
      { time: 'Jun 22', likes: 33, replies: 3, echoes: 4, body: 'If a button needs a tooltip to explain it, the tooltip is the label.' },
    ],
  },
  {
    name: 'Anika Sharma', avatar: 'anika-sharma', banner: cityLights, verified: true,
    vocation: 'Venture Partner', location: 'Hong Kong', gender: 'Woman',
    bio: 'Seed investor backing founders across Hong Kong, Singapore and Seoul. I look for people who change their minds in public. Former engineer, forever curious.',
    ice: [
      'What I look for in a first meeting, and why the deck is the least of it.',
      'How founders in Asia can build for global users from day one.',
      'Market size. I care more now about how fast a team learns than how big the slide says it is.',
    ],
    goals: [
      'Back ten first-time founders across three cities this year.',
      'Run a founder dinner series in Hong Kong every month.',
      'Write openly about every investment we pass on, and why.',
    ],
    interests: ['Venture Capital', 'Climate Tech', 'Hiking', 'Cantonese Cinema', 'Founders', 'Tea', 'Economics'],
    formats: ['In-person', 'Video call'],
    stats: ['6.2k', '711', '298', '84', '130', '41'],
    endorsers: ['george-tracy', 'priya-nair', 'kai-shore'], endorsementCount: 68,
    socials: [LINKEDIN, SUBSTACK],
    posts: [
      { time: '6h', likes: 88, replies: 14, echoes: 12, body: 'The best founder signal I know: they tell you what they got wrong last quarter before you ask.' },
      { time: 'Jul 14', likes: 46, replies: 8, echoes: 6, body: 'Hong Kong, Singapore, Seoul in one week. Every city asked the same question: how do we hire people who disagree well?' },
      { time: 'Jul 2', likes: 37, replies: 5, echoes: 3, body: 'Passing on a deal is information too. We owe founders the reason.' },
    ],
  },
  {
    name: 'Anya Kurosawa', avatar: 'anya-kurosawa', banner: arduaPoesis, verified: true,
    vocation: 'Brand Strategist', location: 'Tokyo, Japan', gender: 'Woman',
    bio: 'Brand strategist in Tokyo, working with studios and startups across Asia. I believe a good introduction is a brand brief for a person: what they are stuck on, not what they do.',
    ice: [
      'Naming, positioning, and why the quietest brands often last the longest.',
      'How Japanese craft traditions could reshape how startups talk about themselves.',
      'Minimalism. I thought it was a style; now I think it is a decision about what to leave out.',
    ],
    goals: [
      'Launch a small studio for founder-led brands in Tokyo.',
      'Interview twelve craftspeople and publish the series.',
      'Spend a month working from Seoul.',
    ],
    interests: ['Branding', 'Craft', 'Ceramics', 'Typography', 'Film Photography', 'Travel', 'Tea Ceremony'],
    formats: ['Video call', 'In-person'],
    stats: ['4.4k', '388', '233', '49', '76', '30'],
    endorsers: ['kai-shore', 'monty-wei', 'elena-voss'], endorsementCount: 44,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: '3d', likes: 57, replies: 6, echoes: 9, body: 'Tokyo to Seoul for a week of client workshops. Bringing one notebook and no slides.',
        media: photo(airportDeparture, '1024/1536', 'A departures board and a traveller with a carry-on at the airport') },
      { time: 'Jul 6', likes: 31, replies: 4, echoes: 2, body: 'A brand is what people repeat about you when you are not in the room.' },
    ],
  },
  {
    name: 'Devito Ramit', avatar: 'devito-ramit', banner: creationOfAdam, verified: true,
    vocation: 'Data Scientist', location: 'Singapore', gender: 'Woman',
    bio: 'Data scientist in Singapore working on recommendation systems that people can actually question. I like models that explain themselves and people who do the same.',
    ice: [
      'Recommender systems, fairness metrics, and the gap between them.',
      'How to measure whether a match was good, not just whether it was clicked.',
      'Engagement as a goal. Time spent is a cost, not a reward.',
    ],
    goals: [
      'Open-source an evaluation kit for recommendation fairness.',
      'Give my first conference talk outside Asia.',
      'Run a half-marathon in under two hours.',
    ],
    interests: ['Machine Learning', 'Statistics', 'Running', 'Bollywood', 'Fairness', 'Street Food', 'Podcasts'],
    formats: ['Video call', 'Voice only'],
    stats: ['1.2k', '296', '97', '19', '44', '15'],
    endorsers: ['anika-sharma', 'daniel-hartmann', 'priya-nair'], endorsementCount: 21,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '9h', likes: 41, replies: 6, echoes: 5, body: 'A click is not a yes. The metric we need measures whether the second conversation happened.' },
      { time: 'Jul 11', likes: 26, replies: 3, echoes: 2, body: 'Every dashboard should ship with a list of the questions it cannot answer.' },
    ],
  },
  {
    name: 'Eleanor Hughes', avatar: 'eleanor-hughes', banner: beachgoers, verified: true,
    vocation: 'Climate Tech Founder', location: 'Dublin, Ireland', gender: 'Woman',
    bio: 'Building soil sensors for small farms across Ireland and the UK. Ex-agronomist, reluctant CEO, enthusiastic gardener. Happiest with dirt under my nails.',
    ice: [
      'Regenerative farming, sensor networks, and selling hardware to people who hate hardware.',
      'How to make climate tools that farmers trust more than their instincts.',
      'Carbon credits. I believed in them; now I believe in measuring the soil first.',
    ],
    goals: [
      'Get our sensors onto 500 farms by spring.',
      'Raise a seed round from investors who have visited a farm.',
      'Grow every vegetable we eat at home for one summer.',
    ],
    interests: ['Climate Tech', 'Agriculture', 'Gardening', 'Hardware', 'Sea Swimming', 'Folk Music', 'Ecology'],
    formats: ['In-person', 'Video call'],
    stats: ['2.0k', '344', '120', '31', '58', '26'],
    endorsers: ['remi-falade', 'lauren-shepard', 'abel-kant'], endorsementCount: 29,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: '1d', likes: 49, replies: 8, echoes: 6, body: 'Harvest from the test plots. The sensors said this bed was the healthiest. The radishes agree.',
        media: photo(gardenShow, '1254/1254', 'Freshly picked radishes, cucumbers and tomatoes in baskets') },
      { time: 'Jul 8', likes: 35, replies: 5, echoes: 4, body: 'No farmer has ever asked me for a dashboard. They ask: should I plant on Tuesday?' },
    ],
  },
  {
    name: 'George Tracy', avatar: 'george-tracy', banner: olympian, verified: true,
    vocation: 'Engineering Manager', location: 'Austin, USA', gender: 'Man',
    bio: 'Engineering manager in Austin. I build teams that ship calmly. Dad of two, owner of one very loud golden retriever, and a firm believer in the written decision.',
    ice: [
      'Running calm engineering teams, writing decisions down, and hiring for judgment.',
      'How to keep a remote team close without filling the calendar.',
      'Velocity. I stopped measuring it once I saw what it did to how people talked.',
    ],
    goals: [
      'Get every team decision written in one page or less.',
      'Coach two engineers into their first management role.',
      'Hike the whole Texas Hill Country trail with the dog.',
    ],
    interests: ['Leadership', 'Engineering', 'Writing', 'Barbecue', 'Hiking', 'Dogs', 'Baseball'],
    formats: ['Video call', 'In-person'],
    stats: ['2.7k', '512', '176', '66', '88', '49'],
    endorsers: ['monty-wei', 'abel-kant', 'anika-sharma'], endorsementCount: 47,
    socials: [LINKEDIN, SUBSTACK],
    posts: [
      { time: '4h', likes: 62, replies: 7, echoes: 6, body: 'Best one-on-one I had this week happened on this walk. No agenda, one dog, forty minutes.',
        media: photo(dogWalk, '1478/1064', 'A golden retriever running along an autumn path') },
      { time: 'Jul 10', likes: 44, replies: 9, echoes: 5, body: 'If the decision isn’t written down, it wasn’t made. It was just discussed.' },
    ],
  },
  {
    name: 'Iris Morrow', avatar: 'iris-morrow', banner: architecturalStudio, verified: true,
    vocation: 'Researcher', location: 'Copenhagen, Denmark', gender: 'Woman',
    bio: 'I study how groups decide things, which mostly means I listen for a living. Silence is not empty. It is full of answers we are not yet ready to hear.',
    ice: [
      'Group decision-making, silence in meetings, and how consensus goes wrong.',
      'Why the quietest person in a room often holds the deciding fact.',
      'Brainstorming. Groups generate fewer ideas than the same people alone.',
    ],
    goals: [
      'Finish my study of silence in Nordic workplace meetings.',
      'Turn the findings into a short, public field guide.',
      'Learn to sail around Zealand this summer.',
    ],
    interests: ['Decision Science', 'Effective Altruism', 'Architecture', 'Silence', 'Sailing', 'Psychology', 'Design'],
    formats: ['Voice only', 'Video call'],
    stats: ['1.9k', '274', '139', '22', '53', '18'],
    endorsers: ['maya-frost', 'theo-lark', 'marcus-jin'], endorsementCount: 26,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: 'Jul 3', likes: 47, replies: 6, echoes: 8, body: 'In every meeting I observed, the first objection took longer to arrive than the decision did.' },
    ],
  },
  {
    name: 'Jeremy Blunt', avatar: 'jeremy-blunt', banner: eclipseSkater, verified: true,
    vocation: 'Marketing Strategist', location: 'Chicago, USA', gender: 'Man',
    bio: 'Marketing strategist with strong opinions on brand positioning. I say what others won’t.',
    ice: [
      'Brand positioning, and why most of it is too polite to work.',
      'Whether loud marketing still works when everyone is loud.',
      'Nothing recently. I’m working on it.',
    ],
    goals: [
      'Rebrand three Chicago startups this year.',
      'Launch a podcast about campaigns that failed.',
      'Write a book on positioning.',
    ],
    interests: ['Marketing', 'Advertising', 'Brand Strategy', 'Debate', 'Sports', 'Media', 'Copywriting'],
    formats: ['Video call'],
    stats: ['980', '1.4k', '402', '7', '19', '3'],
    endorsers: ['marcus-webb', 'theo-lark', 'kai-shore'], endorsementCount: 4,
    socials: [LINKEDIN],
    posts: [
      { time: '2d', likes: 12, replies: 31, echoes: 2, body: 'Every great brand is propaganda with better manners.',
        media: photo(propagandaEcho, '1478/1064', 'Weathered propaganda posters peeling on a city wall') },
    ],
  },
  {
    name: 'Kai Shore', avatar: 'kai-shore', banner: blueprintPlaytime, verified: true,
    vocation: 'Member Success at Relethe', location: 'Seoul, South Korea', gender: 'Man',
    bio: 'I help members get from a good match to a good first meeting. Based in Seoul, answering messages from everywhere. Board game evangelist.',
    ice: [
      'How to open a first meeting without it feeling like an interview.',
      'What the best first messages on Relethe have in common.',
      'Small talk. It’s not small; it’s how people check whether it’s safe.',
    ],
    goals: [
      'Answer every member message within a day, every day.',
      'Write the guide to a great first meeting.',
      'Host a monthly board game night for members in Seoul.',
    ],
    interests: ['Community', 'Board Games', 'K-Indie Music', 'Psychology', 'Cycling', 'Coffee', 'Hospitality'],
    formats: ['Video call', 'In-person'],
    stats: ['1.5k', '890', '188', '73', '102', '57'],
    endorsers: ['sofia-mendes', 'nadia-el-amin', 'anya-kurosawa'], endorsementCount: 39,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '1d', likes: 58, replies: 10, echoes: 6, body: 'Members’ board game night in Seongsu. Nobody talked about work for three hours, and four people swapped numbers.',
        media: photo(boardGame, '1478/1064', 'Friends playing a board game around a table with drinks') },
      { time: 'Jul 13', likes: 30, replies: 4, echoes: 3, body: 'The best first message is a question only that person could answer.' },
    ],
  },
  {
    name: 'Lauren Shepard', avatar: 'lauren-shepard', banner: catOnColumn, verified: true,
    vocation: 'Books Editor', location: 'Boston, USA', gender: 'Woman',
    bio: 'Nonfiction editor in Boston. I spend my days helping smart people say one thing clearly. Weekends are for used bookstores and long walks by the Charles.',
    ice: [
      'Editing, structure, and how to find the one sentence a book is really about.',
      'Whether short books are making a comeback, and why I hope so.',
      'Outlines. I used to insist on them; now I ask for the last chapter first.',
    ],
    goals: [
      'Acquire three debut nonfiction books this year.',
      'Read one book a week from a country I have never visited.',
      'Start a small reading group for first-time authors.',
    ],
    interests: ['Books', 'Editing', 'Essays', 'History', 'Walking', 'Poetry', 'Libraries'],
    formats: ['In-person', 'Video call'],
    stats: ['2.3k', '367', '154', '29', '47', '20'],
    endorsers: ['theo-lark', 'eleanor-hughes', 'iris-morrow'], endorsementCount: 31,
    socials: [LINKEDIN, SUBSTACK],
    posts: [
      { time: '5h', likes: 54, replies: 8, echoes: 7, body: 'This week’s reading pile. One of these will change how I edit; I don’t know which yet.',
        media: photo(bookStack, '1254/1254', 'A stack of books on a wooden table') },
      { time: 'Jul 7', likes: 39, replies: 6, echoes: 4, body: 'Every manuscript has one sentence that explains the whole book. My job is to help the author find it.' },
    ],
  },
  {
    name: 'Marcus Jin', avatar: 'marcus-jin', banner: eclipseSkater, verified: true,
    vocation: 'Engineer', location: 'Lisbon, Portugal', gender: 'Man',
    bio: 'I write software early and walk the city late. There is something meditative about the quiet before the noise, and most of what I build gets designed in that hour.',
    ice: [
      'Backend systems, quiet mornings, and designing software on foot.',
      'How to keep a small codebase small as the team grows.',
      'Remote work. I thought it was about freedom; it turned out to be about rhythm.',
    ],
    goals: [
      'Ship our sync engine without a single weekend deploy.',
      'Photograph every neighbourhood in Lisbon at 6am.',
      'Learn Portuguese well enough to argue about football.',
    ],
    interests: ['Systems Thinking', 'Cities', 'Coffee', 'Photography', 'Distributed Systems', 'Walking', 'Football'],
    formats: ['In-person', 'Video call'],
    stats: ['1.6k', '322', '205', '38', '71', '24'],
    endorsers: ['abel-kant', 'monty-wei', 'iris-morrow'], endorsementCount: 36,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: 'Jul 16', likes: 43, replies: 5, echoes: 4, body: 'Alfama, 6am. The only one awake on this street had opinions about my coffee.',
        media: photo(streetCat, '1478/1064', 'A cat sitting on a cobbled street in early light') },
    ],
  },
  {
    name: 'Marcus Webb', avatar: 'marcus-webb', banner: paulAtreides, verified: true,
    vocation: 'Fintech Founder', location: 'Berlin, Germany', gender: 'Man',
    bio: 'Founder of a payments startup for freelancers in Europe. Two exits, one spectacular failure, and a habit of training at 5am that I do not recommend.',
    ice: [
      'Payments infrastructure, founder mistakes, and what failure taught me.',
      'How freelancers should be paid in a world without invoices.',
      'Raising big. Our best year was the one we raised the least.',
    ],
    goals: [
      'Get freelancers paid in under 24 hours across the EU.',
      'Write an honest post-mortem of my first company.',
      'Deadlift twice my bodyweight.',
    ],
    interests: ['Fintech', 'Startups', 'Strength Training', 'Techno', 'Economics', 'Freelancing', 'Cycling'],
    formats: ['In-person', 'Video call'],
    stats: ['5.1k', '640', '247', '55', '79', '33'],
    endorsers: ['anika-sharma', 'george-tracy', 'jeremy-blunt'], endorsementCount: 40,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '8h', likes: 71, replies: 12, echoes: 8, body: 'Day 200 of 5am training. The lifts went up. More importantly, so did the quality of my first decision of the day.',
        media: photo(gymProgress, '1479/1063', 'A barbell loaded with plates in a quiet gym') },
      { time: 'Jul 5', likes: 48, replies: 9, echoes: 7, body: 'Freelancers don’t need another invoicing tool. They need to stop invoicing.' },
    ],
  },
  {
    name: 'Maya Frost', avatar: 'maya-frost', banner: arduaPoesis, verified: true,
    vocation: 'Organizational Psychologist', location: 'Amsterdam, Netherlands', gender: 'Woman',
    bio: 'I help teams have the conversation they keep postponing. Organizational psychologist in Amsterdam, with a soft spot for feedback that is kind and blunt at once.',
    ice: [
      'Psychological safety, hard conversations, and how teams avoid them.',
      'What silence in a group decision really means.',
      'Consensus. I used to aim for it; now I aim for informed consent.',
    ],
    goals: [
      'Publish a field guide to disagreeing well at work.',
      'Train fifty team leads in the Netherlands this year.',
      'Cycle from Amsterdam to Copenhagen.',
    ],
    interests: ['Psychology', 'Teams', 'Feedback', 'Cycling', 'Poetry', 'Mediation', 'Coffee'],
    formats: ['Video call', 'In-person'],
    stats: ['3.4k', '455', '218', '61', '90', '35'],
    endorsers: ['iris-morrow', 'abel-kant', 'elena-voss'], endorsementCount: 52,
    socials: [LINKEDIN, SUBSTACK],
    posts: [
      { time: 'Jul 19', likes: 59, replies: 11, echoes: 9, body: 'A team that never disagrees in meetings is disagreeing somewhere else.' },
      { time: 'Jul 4', likes: 34, replies: 4, echoes: 3, body: 'Kind and clear are not opposites. Unclear is unkind.' },
    ],
  },
  {
    name: 'Monty Wei', avatar: 'monty-wei', banner: architecturalStudio, verified: true,
    vocation: 'Software Engineer', location: 'Frankfurt, Germany', gender: 'Man',
    bio: 'Independent software engineer, six months in after a decade of agency work. I build tools for small teams and guard my calendar like it is the product.',
    ice: [
      'Going independent, pricing your own work, and protecting deep-work hours.',
      'How to design a working week before designing any software.',
      'Saying yes to every client. Fewer clients, better work, calmer me.',
    ],
    goals: [
      'Keep four meeting-free days every week through the year.',
      'Launch a small paid tool for scheduling-averse teams.',
      'Visit family in Hong Kong for a whole month.',
    ],
    interests: ['Software', 'Independent Work', 'Calendars', 'Architecture', 'Cats', 'Game Theory', 'Tea'],
    formats: ['Video call', 'In-person'],
    stats: ['2.2k', '301', '187', '45', '69', '28'],
    endorsers: ['george-tracy', 'anya-kurosawa', 'abel-kant'], endorsementCount: 37,
    socials: [LINKEDIN, WEBSITE, SUBSTACK],
    posts: [
      { time: 'Jul 15', likes: 52, replies: 6, echoes: 5, body: 'Pricing lesson from month six: charge for the outcome, schedule for the energy.' },
    ],
  },
  {
    name: 'Nadia El-Amin', avatar: 'nadia-el-amin', banner: cityLights, verified: true,
    vocation: 'Trust & Safety at Relethe', location: 'Kuala Lumpur, Malaysia', gender: 'Woman',
    bio: 'I keep Relethe a place where people can be candid without being careless. Trust & Safety from Kuala Lumpur. Ask me how disavowals work.',
    ice: [
      'How online communities stay kind as they grow.',
      'Designing reporting tools people actually use.',
      'Anonymity. Some of it protects people; most of it protects behaviour.',
    ],
    goals: [
      'Review every disavowal within 48 hours.',
      'Publish our first transparency report.',
      'Finally finish my Arabic calligraphy course.',
    ],
    interests: ['Trust & Safety', 'Online Communities', 'Calligraphy', 'Ethics', 'Hiking', 'Cooking', 'Law'],
    formats: ['Video call', 'Voice only'],
    stats: ['1.1k', '420', '96', '24', '38', '16'],
    endorsers: ['kai-shore', 'sofia-mendes', 'maya-frost'], endorsementCount: 23,
    socials: [LINKEDIN],
    posts: [
      { time: '2d', likes: 36, replies: 5, echoes: 4, body: 'A community is defined by what it lets slide.' },
    ],
  },
  {
    name: 'Priya Nair', avatar: 'priya-nair', banner: creationOfAdam, verified: true,
    vocation: 'Healthtech Founder', location: 'Bengaluru, India', gender: 'Woman',
    bio: 'Physician turned founder, building remote triage for clinics across South India. Twenty years of medicine taught me to listen first and diagnose second.',
    ice: [
      'Rural healthcare, clinical AI, and where it should not be trusted.',
      'How to make triage tools that doctors want to use.',
      'Automation in medicine. I want less of it in the room, more of it in the paperwork.',
    ],
    goals: [
      'Bring our triage tool to 200 rural clinics.',
      'Mentor ten women founders in Bengaluru.',
      'Cook every recipe in my grandmother’s notebook.',
    ],
    interests: ['Healthcare', 'Clinical AI', 'Cooking', 'Carnatic Music', 'Mentoring', 'Public Health', 'Yoga'],
    formats: ['Video call', 'In-person'],
    stats: ['3.8k', '366', '142', '52', '74', '38'],
    endorsers: ['anika-sharma', 'devito-ramit', 'eleanor-hughes'], endorsementCount: 45,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '1d', likes: 67, replies: 9, echoes: 7, body: 'Team dinner after our hundredth clinic went live. Grandmother’s recipes, every one.',
        media: photo(foodSpread, '1254/1254', 'A table covered in dishes of food shared at dinner') },
      { time: 'Jul 9', likes: 41, replies: 6, echoes: 5, body: 'A good triage tool asks the question a tired doctor forgets at 2am.' },
    ],
  },
  {
    name: 'Remi Falade', avatar: 'remi-falade', banner: architecturalStudio, verified: true,
    vocation: 'Principal Architect', location: 'London, UK', gender: 'Man',
    bio: 'Architect in London for thirty years, now designing libraries and community spaces. I believe a building should make strangers more likely to talk.',
    ice: [
      'Public buildings, quiet rooms, and designing for the people who stay longest.',
      'Why libraries are the last free indoor places in most cities.',
      'Glass towers. I designed two; I would not design a third.',
    ],
    goals: [
      'Finish the Peckham library on time and on budget.',
      'Teach a studio at the Bartlett this autumn.',
      'Write a short book on rooms that make people talk.',
    ],
    interests: ['Architecture', 'Libraries', 'Urbanism', 'Jazz', 'Teaching', 'Furniture', 'Cricket'],
    formats: ['In-person', 'Video call'],
    stats: ['4.0k', '210', '133', '47', '55', '21'],
    endorsers: ['eleanor-hughes', 'lauren-shepard', 'george-tracy'], endorsementCount: 49,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '3d', likes: 61, replies: 7, echoes: 8, body: 'An entrance tells you how to behave before anyone says a word. This one says: slow down.',
        media: photo(japandiEntry, '1478/1064', 'A calm entryway with a round mirror, a wooden console and soft light') },
      { time: 'Jul 1', likes: 38, replies: 4, echoes: 3, body: 'The best room in any building is the one people choose to wait in.' },
    ],
  },
  {
    name: 'River Castellano', avatar: 'river-castellano', banner: jazzInTown, verified: true,
    vocation: 'Sound Designer', location: 'Buenos Aires, Argentina', gender: 'Non-binary',
    bio: 'Sound designer for games and installations, based in Buenos Aires. I collect field recordings, old records and good arguments about tango.',
    ice: [
      'Sound for games, field recording, and the sounds a city makes at night.',
      'How sound can make a digital space feel safe.',
      'Silence in games. It used to scare me; now it’s my favourite instrument.',
    ],
    goals: [
      'Finish the score for an indie game launching next spring.',
      'Record every barrio of Buenos Aires for a public sound map.',
      'Collaborate with a sound artist in Tokyo.',
    ],
    interests: ['Sound Design', 'Games', 'Vinyl', 'Tango', 'Field Recording', 'Synths', 'Cities'],
    formats: ['Video call', 'In-person'],
    stats: ['2.6k', '480', '201', '33', '64', '27'],
    endorsers: ['ana-duarte', 'anya-kurosawa', 'theo-lark'], endorsementCount: 34,
    socials: [WEBSITE, SUBSTACK],
    posts: [
      { time: '7h', likes: 55, replies: 8, echoes: 6, body: 'Saturday digging in San Telmo. Found a 1962 tango pressing with a crackle I want to build a whole level around.',
        media: photo(vinylDigging, '1478/1064', 'Hands flipping through crates of vinyl records at a market') },
      { time: 'Jul 12', likes: 32, replies: 3, echoes: 4, body: 'The loudest sound in a game should be the one you never notice.' },
    ],
  },
  {
    name: 'Sofia Mendes', avatar: 'sofia-mendes', banner: blueprintPlaytime, verified: true,
    vocation: 'Network Lead at Relethe', location: 'Bogotá, Colombia', gender: 'Woman',
    bio: 'I look after the Relethe network: events, cohorts, and the messages you send when something feels off. Bogotá born, Lisbon trained, everywhere online.',
    ice: [
      'Building communities that outlive their launch, and keeping them warm.',
      'How to run cohorts that people actually finish.',
      'Growth targets. A community grows best when nobody is counting.',
    ],
    goals: [
      'Launch Relethe cohorts in São Paulo, Mexico City and Bogotá.',
      'Meet one hundred members in person this year.',
      'Learn to make arepas as well as my mother.',
    ],
    interests: ['Community', 'Events', 'Salsa', 'Hospitality', 'Latin American Literature', 'Coffee', 'Travel'],
    formats: ['Video call', 'In-person'],
    stats: ['2.9k', '1.1k', '256', '91', '118', '72'],
    endorsers: ['kai-shore', 'nadia-el-amin', 'ana-duarte'], endorsementCount: 58,
    socials: [LINKEDIN, WEBSITE],
    posts: [
      { time: '2d', likes: 63, replies: 10, echoes: 6, body: 'New flat, half the boxes still closed, and the first thing I unpacked was the coffee. Priorities.',
        media: photo(movingDay, '1478/1064', 'A woman sitting among moving boxes eating in a sunny new flat') },
      { time: 'Jul 8', likes: 37, replies: 5, echoes: 3, body: 'The first five minutes of an event decide whether anyone comes back. Spend your budget there.' },
    ],
  },
  {
    name: 'Theo Lark', avatar: 'theo-lark', banner: catOnColumn, verified: true,
    vocation: 'Essayist', location: 'San Francisco, USA', gender: 'Man',
    bio: 'I write essays about technology and attention, and help product teams write like people. Formerly a journalist; still allergic to jargon.',
    ice: [
      'Writing clearly, attention, and the essays that changed my mind.',
      'Whether AI will make writing more honest or just more plentiful.',
      'Productivity writing. I used to write it; now I mostly write about why it fails.',
    ],
    goals: [
      'Publish a collection of essays on attention.',
      'Teach a writing workshop for engineers.',
      'Read only physical books for a year.',
    ],
    interests: ['Writing', 'Essays', 'Attention', 'Technology', 'Philosophy', 'Bookshops', 'Running'],
    formats: ['In-person', 'Video call'],
    stats: ['5.6k', '390', '312', '40', '66', '31'],
    endorsers: ['lauren-shepard', 'iris-morrow', 'maya-frost'], endorsementCount: 55,
    socials: [WEBSITE, SUBSTACK],
    posts: [
      { time: 'Jul 17', likes: 72, replies: 13, echoes: 11, body: 'Clear writing is a form of respect. It says: I did the hard part so you don’t have to.' },
    ],
  },
  {
    name: 'Xandra Corbel', avatar: 'xandra-corbel', banner: olympian, verified: true,
    vocation: 'AI Policy Researcher', location: 'Shanghai, China', gender: 'Woman',
    bio: 'I research how AI rules are written in Shanghai, Brussels and Washington, and where they quietly agree. French-Chinese, bilingual, and patient with bureaucracy.',
    ice: [
      'AI governance, comparing regulation across regions, and translating policy for engineers.',
      'Where Chinese, European and American AI rules are converging.',
      'Self-regulation. I believed in it; the evidence did not.',
    ],
    goals: [
      'Publish a side-by-side guide to AI rules in three regions.',
      'Brief engineering teams on policy in plain language.',
      'Run the Shanghai marathon.',
    ],
    interests: ['AI Policy', 'Governance', 'Languages', 'Law', 'Running', 'Calligraphy', 'Geopolitics'],
    formats: ['Video call', 'In-person'],
    stats: ['3.3k', '274', '168', '36', '59', '23'],
    endorsers: ['daniel-hartmann', 'devito-ramit', 'anika-sharma'], endorsementCount: 38,
    socials: [LINKEDIN, SUBSTACK],
    posts: [
      { time: '5h', likes: 66, replies: 12, echoes: 10, body: 'Three AI rulebooks, three languages, one surprise: they agree on more than their press releases do.' },
      { time: 'Jul 10', likes: 40, replies: 6, echoes: 5, body: 'Engineers don’t need to love policy. They need a one-page version that tells them what changes on Monday.' },
    ],
  },
];

const handleOf = (name: string) => '@' + name.toLowerCase().replace(/[^a-z]/g, '');

const ALL_POSTS: PostRecord[] = [...POSTS, ...REPLIES];

/** Persona records, keyed by avatar. Daniel and Elena are Figma's own. */
export const PERSONAS: Partial<Record<AvatarName, ProfileRecord>> = {
  'daniel-hartmann': PROFILE_OTHER,
  'elena-voss': PROFILE_MINE,
};

const PERSONA_POSTS: Partial<Record<AvatarName, PostRecord[]>> = {
  'daniel-hartmann': PROFILE_FEED,
  'elena-voss': MY_FEED,
};

const nameOf = (avatar: AvatarName) =>
  SEEDS.find((s) => s.avatar === avatar)?.name ?? avatar;

for (const s of SEEDS) {
  const handle = handleOf(s.name);
  PERSONAS[s.avatar] = {
    name: s.name,
    handle,
    avatar: s.avatar,
    banner: s.banner,
    verified: s.verified,
    vocation: s.vocation,
    location: s.location,
    gender: s.gender,
    pronouns: PRONOUNS[s.gender],
    bio: s.bio,
    iceBreakers: [
      { label: 'Ask me about', answer: s.ice[0] },
      { label: 'Top of mind', answer: s.ice[1] },
      { label: 'I changed my mind about', answer: s.ice[2] },
    ],
    goals: s.goals,
    interests: s.interests,
    formats: s.formats,
    stats: [
      { value: s.stats[0], label: 'Followers' },
      { value: s.stats[1], label: 'Following' },
      { value: s.stats[2], label: 'Posts' },
      { value: s.stats[3], label: 'Meetings' },
      { value: s.stats[4], label: 'Matches' },
      { value: s.stats[5], label: 'Invites' },
    ],
    endorsers: s.endorsers.map((a) => ({
      name: a,
      person: a === 'daniel-hartmann' ? 'Daniel Hartmann' : a === 'elena-voss' ? 'Elena Voss' : nameOf(a),
    })),
    endorsementCount: s.endorsementCount,
    socials: s.socials ?? [LINKEDIN, WEBSITE, SUBSTACK],
  };
  // What the feed already shows from them comes first, then their own.
  const seen = ALL_POSTS.filter((p) => p.handle === handle);
  const own: PostRecord[] = s.posts.map((p) => ({
    name: s.name, handle, avatar: s.avatar, verified: s.verified,
    time: p.time, body: p.body, likes: p.likes, replies: p.replies, echoes: p.echoes,
    media: p.media ?? null,
  }));
  PERSONA_POSTS[s.avatar] = [...seen, ...own];
}

/** The persona a post's author (or any person row) points at. */
export function personaFor(who: { avatar?: AvatarName; handle?: string; name?: string }): ProfileRecord | undefined {
  if (who.avatar && PERSONAS[who.avatar]) return PERSONAS[who.avatar];
  return Object.values(PERSONAS).find(
    (p) => p && ((who.handle && p.handle === who.handle) || (who.name && p.name === who.name)),
  );
}

/** That persona's posts, newest first. */
export function postsFor(person: ProfileRecord): PostRecord[] {
  return (person.avatar && PERSONA_POSTS[person.avatar]) || [];
}
