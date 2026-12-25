import { useState, type ReactNode } from 'react';
import { CaughtUp, EmptyState, Reply, TabBar, ToggleButton } from '../ds';
import { NothingSent } from '../../assets/spot-illustrations';
import { ME, type RoomPost } from './roomsSeed';
import { RoomPostItem } from './roomsKit';
import { recordOf, ROOM_CARD } from './roomsShared';
import { isBlocked, rooms, shownPosts } from './roomsStore';

/**
 * ROOMS / ACTIVITY (owner, 2026-12-25): Home's Activity, for what you did in
 * your rooms. A room has claps and a thumbs down where the feed has likes and
 * echoes, and the thumbs down is called a dislike here.
 */
const TABS = [
  { label: 'Claps', did: (p: RoomPost) => (p.claps ?? 0) > 0, none: 'Clap for something in a room and it shows up here.' },
  { label: 'Replies', did: (p: RoomPost) => p.answers.some((a) => a.n === ME), none: 'Answer a post in a room and it shows up here.' },
  { label: 'Dislikes', did: (p: RoomPost) => Boolean(p.disliked), none: 'Posts you gave a thumbs down show up here. Only you see this.' },
  { label: 'Saved', did: (p: RoomPost) => Boolean(p.saved), none: 'Save a post in a room and it waits for you here.' },
] as const;

export function RoomsActivityView() {
  const s = rooms.use();
  const [tab, setTab] = useState(0);
  const { label, did, none } = TABS[tab];
  const posts = shownPosts(s).filter((p) => did(p) && !isBlocked(s, p.n));
  const row = (p: RoomPost): ReactNode => {
    if (label !== 'Replies') return <RoomPostItem key={label + p.id} p={p} timeline />;
    return (
      <div key={label + p.id} className="border-b border-[var(--border-neutral-default)]">
        <RoomPostItem p={p} timeline divided={false} />
        {p.answers.filter((a) => a.n === ME).map((a) => (
          <Reply key={a.id} post={recordOf(a)} divided={false} extras={{ room: {} }} />
        ))}
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-[20px]">
      <TabBar label="Activity" track>
        {TABS.map((t, i) => (
          <ToggleButton key={t.label} fill active={i === tab} onClick={() => setTab(i)}>{t.label}</ToggleButton>
        ))}
      </TabBar>
      <div className={ROOM_CARD}>
        {posts.map(row)}
        {posts.length > 0 ? <CaughtUp /> : <EmptyState kind="empty" art={NothingSent} title={`No ${label.toLowerCase()} yet`} body={none} />}
      </div>
    </div>
  );
}
