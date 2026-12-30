import { ComposePost } from '../ds';
import { ME } from './appDemo';
import { myPosts } from './profileStore';

/** WRITE A POST, from the feed or from Karma. The prototype has no backend, so it lands
 *  at the top of the feed and lives for the session. */
export function WritePost({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <ComposePost
      open={open}
      onClose={onClose}
      name={ME.name}
      handle={ME.handle}
      avatar={ME.avatar}
      onPost={(body, _nsfw, media) =>
        myPosts.set((d) => [
          { name: ME.name, handle: ME.handle, time: 'now', body, media, avatar: ME.avatar, verified: true, likes: 0, replies: 0, echoes: 0 },
          ...d,
        ])
      }
    />
  );
}
