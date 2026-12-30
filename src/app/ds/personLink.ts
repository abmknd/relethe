import { createContext, useContext, useState } from 'react';
import type { AvatarName } from '../../assets/avatars';
import type { GenderType } from './Meta';
import type { PostMediaSpec, PostRecord } from './Post';

/**
 * WHO A NAME OR A FACE OPENS. The app provides one opener at the top, and
 * every `UserHeader` (posts, replies, who-to-follow rows, person cards) uses
 * it when its caller passed no `onProfile` of its own, so a person is a link
 * to their own page anywhere they appear.
 *
 * A profile page sets it to `null` around its own posts: every author there
 * is the person whose page you are on, and a link would reload it.
 */
export type PersonRef = { avatar?: AvatarName; handle?: string; name?: string };

export const PersonLinkContext = createContext<((who: PersonRef) => void) | null>(null);

/** Relethe's own account, which posts but is nobody, so it opens no profile. */
export const APP_HANDLE = '@relethe';

/** `onProfile` if the caller set one, else the app's opener for this person. */
export function usePersonLink(who: PersonRef, onProfile?: () => void): (() => void) | undefined {
  const open = useContext(PersonLinkContext);
  if (who.handle === APP_HANDLE) return undefined;
  if (onProfile) return onProfile;
  if (!open || (!who.avatar && !who.handle)) return undefined;
  return () => open(who);
}

/**
 * WHO IS LOOKING. The signed-in member's handle, so a post can tell its
 * author's menu (Copy link, Delete) from everyone else's (Follow, Hide,
 * Mute, Block, Report).
 */
export const ViewerHandleContext = createContext<string | undefined>(undefined);

/**
 * WHAT A HOVER CARD SHOWS (`PersonPeek`). The app fills it from its cast:
 * `lookup` answers a name, handle or face with the person, or nothing (no
 * card); `message` opens a chat with them.
 */
export type PersonPeekData = {
  name: string;
  handle: string;
  avatar?: AvatarName;
  verified?: boolean;
  bio?: string;
  /** For the card that stands in a page: what they do, where, and who. */
  vocation?: string;
  location?: string;
  gender?: GenderType;
  pronouns?: string;
  /** The profile's banner, cropped as the profile crops it. */
  banner?: string;
  following?: string;
  followers?: string;
};
export const PersonPeekContext = createContext<{
  lookup: (who: PersonRef) => PersonPeekData | undefined;
  message?: (who: PersonRef) => void;
} | null>(null);

/**
 * WHERE A DISAVOWAL GOES. A post's or a profile's options menu asks why
 * (`DisavowDialog`) and hands the person and the reasons here; the app keeps
 * the list `matches / disavowed` shows. Without a provider the menu still
 * asks, and the post folds away, but nothing is kept.
 */
export const DisavowContext = createContext<{
  /** Is this handle disavowed? FOLLOW becomes DISAVOWED while it is. */
  has: (handle: string) => boolean;
  /** `words` is what was typed under "In your own words", if anything. */
  add: (who: PersonRef, reasons: string[], words?: string) => void;
  retract: (handle: string) => void;
} | null>(null);

/** WHO YOU BLOCKED, by handle. The app keeps it; without a provider a block
 *  lasts as long as the menu that made it. */
export const BlockContext = createContext<{
  has: (handle: string) => boolean;
  set: (handle: string, on: boolean) => void;
} | null>(null);

/** WHO YOU FOLLOW, by handle, so every menu and button about someone agrees.
 *  Without a provider a follow lasts as long as whatever made it. */
export const FollowContext = createContext<{
  has: (handle: string) => boolean;
  set: (handle: string, on: boolean) => void;
} | null>(null);
export function useFollowing(handle: string): [boolean, (on: boolean) => void] {
  const list = useContext(FollowContext);
  const [here, setHere] = useState(false);
  return list ? [list.has(handle), (on) => list.set(handle, on)] : [here, setHere];
}

/**
 * WHERE A MENU ROW OR A LINK GOES INSIDE THE APP. Pages are drawn without
 * knowing the prototype's router; the prototype answers these.
 */
export type AppPlace =
  | 'availability' | 'notifications' | 'messages' | 'explore' | 'synth' | 'signal-log' | 'subscription'
  | 'matches' | 'upcoming' | 'following' | 'disavowed' | 'privacy' | 'karma' | 'account' | 'rooms' | 'feed' | 'edit-profile'
  /** Out of the app, to the landing: a deactivated or deleted account. */
  | 'signed-out';
export const AppGoContext = createContext<((to: AppPlace, who?: PersonRef) => void) | null>(null);

/**
 * A MESSAGE BUTTON (audit item 11): opens Messages on this person, their
 * thread or a new one, with "Hi Abel, " in the field. Undefined where the
 * app provides no router (the gallery), so the button stays inert there.
 */
export function useMessage(who: PersonRef): (() => void) | undefined {
  const go = useContext(AppGoContext);
  if (!go) return undefined;
  return () => go('messages', who);
}

/**
 * WHO HAS YOU BLOCKED. You can still read what they post, but not answer it or
 * react to it: the app says so and returns true, and the press goes no further.
 */
export const BarredContext = createContext<((who: PersonRef) => boolean) | null>(null);
export function useBarred(who: PersonRef): () => boolean {
  const barred = useContext(BarredContext);
  return () => Boolean(barred?.(who));
}

/**
 * WHO IS REPLYING, AND WHERE A SENT REPLY GOES (audit item 14). A post's
 * Reply opens the reply modal over wherever the post is; once sent, the app
 * opens that post's page with the reply under it.
 */
export type ReplyAuthor = { name: string; handle: string; avatar?: AvatarName; verified?: boolean };
export const ReplyContext = createContext<{
  me: ReplyAuthor;
  onReplied: (post: PostRecord, body: string, nsfw: boolean, media?: PostMediaSpec | null) => void;
} | null>(null);
