import type { ComponentType } from 'react';
import type { AvatarName } from '../../assets/avatars';
import type { GenderType, PostRecord } from '../ds';
import {
  GlobalIcon, Linkedin02Icon, SubstackIcon,
} from '../../assets/system_icons';
import analogEra from '../../assets/post_images/nostalgia-loop.png';
import lateHustle from '../../assets/post_images/late-hustle.png';
import profileBanner from '../../assets/artworks/books_theme/paul_atreides.png';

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
    media: { kind: 'photo', photos: [{ src: lateHustle, aspect: '1478/1800', alt: 'A laptop and notes at night' }] },
  },
  {
    name: 'Daniel Hartmann', handle: '@danielhartmann', time: '5h',
    likes: 48, replies: 12, echoes: 6, avatar: 'daniel-hartmann', verified: true, media: null,
    body: 'A useful research habit: write down what result would change your conclusion before you run the experiment.',
  },
];
