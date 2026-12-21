import { createStore } from './store';
import { PROFILE_MINE, type ProfileRecord } from './profileData';

/** What EDIT PROFILE saved in this session, over Elena's own record. A banner
 *  of `''` is a cover photo taken off; `avatar: undefined` a photo taken off. */
export const profileEdits = createStore<Partial<ProfileRecord>>({});

/** Elena's page as it stands now. */
export function useMyProfile(): ProfileRecord {
  return { ...PROFILE_MINE, ...profileEdits.use() };
}
