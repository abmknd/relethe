import type { ComponentType } from 'react';
import type { AvatarName } from '../../assets/avatars';
import type { GenderType, PostRecord } from '../ds';
import {
  GlobalIcon, Linkedin02Icon, SubstackIcon,
} from '../../assets/system-icons';
import analogEra from '../../assets/post-images/nostalgia-loop.webp';
import lateHustle from '../../assets/post-images/late-hustle.webp';
import coffeeLatte from '../../assets/post-images/coffee-latte.webp';
import redDressStill from '../../assets/post-images/red-dress-still.webp';
import redDressClip from '../../assets/post-videos/sarah_paulson.mp4';
import profileBanner from '../../assets/app/paul-atreides.webp';
import myBanner from '../../assets/app/cat-on-column-capital.webp';

/**
 * THE PERSON ON `profile / others` 1241:55466, and their posts.
 *
 * Split out of `profile.tsx` so that file exports components only and keeps
 * its fast-refresh boundary, the same reason `settingsData.ts` exists.
 *
 * UNLIKE THE FEED, THIS COPY IS THE FRAME'S. `home / feed` carries one lorem
 * persona repeated six times, so its text is written here; `profile / others`
 * is a finished page with a real cast, so Daniel Hartmann's bio, goals,
 * interests, ice-breaker answers, stats and captions are transcribed from the
 * frame rather than invented.
 */

export type ProfileRecord = {
  name: string;
  handle: string;
  avatar?: AvatarName;
  /** A picture of your own, picked in EDIT PROFILE. */
  avatarSrc?: string;
  /** `''` when the cover photo was taken off. */
  banner: string;
  verified?: boolean;
  vocation: string;
  location: string;
  /** `gender` 872:14551 picks the glyph; the pronoun string is separate. */
  gender: GenderType;
  pronouns: string;
  bio: string;
  iceBreakers: { label: string; answer: string }[];
  goals: string[];
  interests: string[];
  formats: string[];
  stats: { value: string; label: string }[];
  endorsers: { name: AvatarName; person: string }[];
  endorsementCount: number;
  socials: { label: string; glyph: ComponentType<{ size?: number }>; href: string }[];
};

export const PROFILE_OTHER: ProfileRecord = {
  name: 'Daniel Hartmann',
  handle: '@danielhartmann',
  avatar: 'daniel-hartmann',
  banner: profileBanner,
  verified: true,
  vocation: 'AI Researcher',
  location: 'New York, USA',
  gender: 'Man',
  pronouns: 'He/Him/His',
  bio: 'AI researcher studying alignment, interpretability, and how people reason with intelligent systems. I write about model behavior, research culture, and the occasional philosophy rabbit hole.',
  iceBreakers: [
    {
      label: 'Ask me about',
      answer: 'Mechanistic interpretability, deceptive alignment, and where AI safety research gets stuck.',
    },
    {
      label: 'Top of mind',
      answer: 'How healthier research cultures could accelerate interpretability and AI safety.',
    },
    {
      label: 'I changed my mind about',
      answer: 'AI safety communication. Good visual explanations are part of the research, not just packaging.',
    },
  ],
  goals: [
    'Publish an open-source benchmark for evaluating deceptive alignment in language models.',
    'Finish a clear, public reading guide to mechanistic interpretability.',
    'Convene a small NYC salon for researchers, designers, and policy thinkers working on AI safety.',
  ],
  interests: [
    'AI Alignment', 'Interpretability', 'Philosophy of Mind', 'Research Culture',
    'Chess', 'Espresso', 'Long Walks',
  ],
  formats: ['Video call', 'In-person'],
  stats: [
    { value: '2.4k', label: 'Followers' },
    { value: '618', label: 'Following' },
    { value: '147', label: 'Posts' },
    { value: '32', label: 'Meetings' },
    { value: '84', label: 'Matches' },
    { value: '56', label: 'Invites' },
  ],
  endorsers: [
    { name: 'abel-kant', person: 'Abel Kant' },
    { name: 'monty-wei', person: 'Monty Wei' },
    { name: 'maya-frost', person: 'Maya Frost' },
  ],
  endorsementCount: 42,
  socials: [
    { label: 'LinkedIn', glyph: Linkedin02Icon, href: 'https://www.linkedin.com' },
    { label: 'Website', glyph: GlobalIcon, href: 'https://example.com' },
    { label: 'Substack', glyph: SubstackIcon, href: 'https://substack.com' },
  ],
};

/** The six posts on the frame, in its order: link, text, text, text, photo,
 *  text. The echo on the first is ACTIVE and shows green, which is the frame's
 *  own state and the reason `echoed` exists on the record. */
export const PROFILE_FEED: PostRecord[] = [
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, echoed: true,
    body: 'Found this JVC still running at a thrift store. Plugged it in, hit the input, and The Beach Boys came on through static. Some things just feel better through a tube screen.',
    media: {
      kind: 'link', src: analogEra, aspect: '1478/1064',
      subject: "Why We Can't Stop Romanticizing the Analog Era",
      source: 'theatlantic.com',
    },
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, media: null,
    body: 'A benchmark can tell you whether a model produced the right answer. It cannot tell you whether it understood the question, or learned how to look convincing.',
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, media: null,
    body: 'The hardest alignment problem on a research team is social: making it safe to say, "the evidence changed my mind."',
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, media: null,
    body: 'I am increasingly interested in evaluations that measure whether a model can recognize when it should defer, not just when it can answer.',
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true,
    body: 'Today’s research stack: one interpretability paper, two pages of notes, and enough coffee to briefly mistake correlation for causation.',
    media: { kind: 'photo', photos: [{ src: lateHustle, aspect: '1024/1536', alt: 'A laptop and notes at night' }] },
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, media: null,
    body: 'A useful research habit: write down what result would change your conclusion before you run the experiment.',
  },
];

/**
 * THE PERSON ON `profile / yours` 1163:18807 — Elena Voss, who is `ME` in
 * `AppShell` and the face on the header's avatar.
 *
 * Same record shape as `PROFILE_OTHER`, because the two frames place the same
 * two side columns: `left-profile-info` 1173:15809 and `right-profile-info`
 * 1173:11785 are the `others` components with this person's content in them.
 * The right column is 489 on BOTH frames, to the pixel.
 *
 * Transcribed from the frame, like Daniel's: the bio, the three ice-breaker
 * answers, the three goals, seven interests, six stats and the endorsement
 * line are the file's own words.
 */
export const PROFILE_MINE: ProfileRecord = {
  name: 'Elena Voss',
  handle: '@elenavoss',
  avatar: 'elena-voss',
  banner: myBanner,
  verified: true,
  vocation: 'Systems Architect',
  location: 'Frankfurt, Germany',
  gender: 'Woman',
  pronouns: 'She/Her/Hers',
  bio: 'I build at the intersection of design and systems thinking. Happiest in rooms where someone disagrees with me. Currently focused on ethical design frameworks for emerging tech.',
  iceBreakers: [
    {
      label: 'Ask me about',
      answer: 'Design ethics, systems thinking, or what architecture can teach us about communities.',
    },
    {
      label: 'Top of mind',
      answer: 'How to build a community of ambitious builders and thinkers around AI alignment.',
    },
    {
      label: 'I changed my mind about',
      answer: 'Effective altruism. I still value its questions, but I’m less certain about its answers.',
    },
  ],
  goals: [
    'Hit C2 proficiency in French to get fully fluent ahead of my move to Morocco.',
    'Finally read Steinbeck’s East of Eden and publish a thoughtful review on it.',
    'Build a community of cracked builders and thinkers passionate about AI alignment.',
  ],
  interests: [
    'Design Ethics', 'Systems Thinking', 'Effective Altruism', 'Coffee',
    'Architecture', 'Cats', 'Game Theory',
  ],
  formats: ['Video call', 'In-person'],
  stats: [
    { value: '521', label: 'Followers' },
    { value: '284', label: 'Following' },
    { value: '370', label: 'Posts' },
    { value: '63', label: 'Meetings' },
    { value: '99', label: 'Matches' },
    { value: '50', label: 'Invites' },
  ],
  endorsers: [
    { name: 'george-tracy', person: 'George Tracy' },
    { name: 'monty-wei', person: 'Monty Wei' },
    { name: 'maya-frost', person: 'Maya Frost' },
  ],
  endorsementCount: 30,
  socials: [
    { label: 'LinkedIn', glyph: Linkedin02Icon, href: 'https://www.linkedin.com' },
    { label: 'Website', glyph: GlobalIcon, href: 'https://example.com' },
    { label: 'Substack', glyph: SubstackIcon, href: 'https://substack.com' },
  ],
};

/**
 * `main-content` 1173:16037 — the six posts on `profile / yours`, at the
 * heights the frame states: 420, 185, 609, 185, 185, 165.
 *
 * The first is a VIDEO, which is what the 420 buys and the only video post in
 * the app; the third is a photo at 609. The echo on the first is active and
 * shows green, the same state the `others` frame puts on its first post.
 *
 * The last is 165 rather than 185 because its caption runs two lines where the
 * others run three — the post is not a different component.
 */
export const MY_FEED: PostRecord[] = [
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true, echoed: true,
    body: 'Mara Ellison puts it perfectly: growth is less about having the right answer and more about staying open to a better one.',
    /* The still is this clip's own frame, so the clip is the one that plays:
       `sarah_paulson.mp4`, the red dress against the sky. 1280x720, the
       file's own size, which is also the frame's 16:9. */
    media: { kind: 'video', src: redDressClip, poster: redDressStill, aspect: '1280/720' },
  },
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true, media: null,
    body: 'A useful rule for curation: include the thing that changes the conversation, not just the thing everyone already agrees belongs.',
  },
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true,
    body: 'Coffee, an open book, and the kind of quiet morning that makes every unfinished thought feel patient.',
    media: { kind: 'photo', photos: [{ src: coffeeLatte, aspect: '1254/1254', alt: 'A latte beside an open book' }] },
  },
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true, media: null,
    body: 'The best conversations are not the ones where everyone agrees. They are the ones where nobody has to perform certainty.',
  },
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true, media: null,
    body: 'I’ve started ending meetings with one question: what are we leaving unsaid because it feels inconvenient? The answers are rarely small.',
  },
  {
    name: 'Elena Voss', handle: '@elenavoss', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'elena-voss', verified: true, media: null,
    body: 'Listening without planning your reply is harder than it sounds. It also changes almost every room you practice it in.',
  },
];
