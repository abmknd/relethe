import { PinIcon, PinOffIcon } from '../../assets/system-icons';
import { blueUpdateToast, type PostExtras, type PostRecord } from '../ds';
import { ME } from './appDemo';
import { pinnedPost, postKey } from './profileStore';

/** PIN TO YOUR PROFILE (owner, 2026-12-25 and 26): one post, and only one you
 *  wrote. The row and the badge are the same wherever that post is listed. */
export function useProfilePin() {
  const top = pinnedPost.use();
  return (p: PostRecord): PostExtras | undefined => {
    if (p.handle !== ME.handle) return undefined;
    const on = postKey(p) === top;
    const press = () => {
      pinnedPost.set(on ? null : postKey(p));
      blueUpdateToast(on ? 'Unpinned' : 'Pinned to the top of your profile', { undo: () => pinnedPost.set(top) });
    };
    return {
      rows: [{ label: on ? 'Unpin' : 'Pin to your profile', glyph: on ? PinOffIcon : PinIcon, onSelect: press }],
      pinned: on && press,
    };
  };
}
