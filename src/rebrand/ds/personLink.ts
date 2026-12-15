import { createContext, useContext } from 'react';
import type { AvatarName } from '../../assets/avatars';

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

/** `onProfile` if the caller set one, else the app's opener for this person. */
export function usePersonLink(who: PersonRef, onProfile?: () => void): (() => void) | undefined {
  const open = useContext(PersonLinkContext);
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
