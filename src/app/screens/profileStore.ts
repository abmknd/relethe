import { createStore } from './store';
import type { PostRecord } from '../ds';
import { PROFILE_MINE, type ProfileRecord } from './profileData';

/** What EDIT PROFILE saved in this session, over Elena's own record. A banner
 *  of `''` is a cover photo taken off; `avatar: undefined` a photo taken off. */
export const profileEdits = createStore<Partial<ProfileRecord>>({});

/** What you posted in this session. It is on your Feed and on your profile. */
export const myPosts = createStore<PostRecord[]>([]);

/** The one post pinned to the top of your profile, by `postKey`. */
export const pinnedPost = createStore<string | null>(null);
export const postKey = (p: { time: string; body?: string }) => `${p.time}|${p.body ?? ''}`;

/** Elena's page as it stands now. */
export function useMyProfile(): ProfileRecord {
  return { ...PROFILE_MINE, ...profileEdits.use() };
}
