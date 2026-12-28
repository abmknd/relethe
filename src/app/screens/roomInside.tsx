import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  Avatar, AvatarStack, BadgeText, Button, ButtonText, CaughtUp, CompactIcon, ComposePost, ComposeReply, copyText, EmptyState, GlassTag, GreetingCard, Icon, OptionsMenu, Panel, PanelCount, PanelInfoCard, Reply,
  ReplyContext, SearchBar, SeatField, SectionLabel, SeeAllModal, SettingsBar, StretchRow, blueUpdateToast, redErrorToast,
  type Glyph, type PanelRow, type PostExtras, type PostTag, BODY_3A, BODY_4A, BODY_5A, POST_TAGS, TITLE_1, TITLE_2, TITLE_4B, TITLE_6,
} from '../ds';
import {
  ArrowRight01SharpIcon, CopyIcon, Edit02Icon, Image02Icon, MenuLogoutIcon, MuteIcon,
  SalonOutlinedIcon, Setting03Icon, Tick02Icon, UserAdd02Icon, VolumeHighIcon,
} from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import { ReplyComposer } from './post';
import { NothingMatches } from './searching';
import { personOf, picOf, ROOM_MAX, type Role, type Room, type RoomAnswer, type RoomPost } from './roomsSeed';
import {
  addAnswer, addPost, dropAnswer, eventsOf, firstOf, folded, heirsOf, isBlocked, leftIn, markRead, muteRoom, onNow, owns, peopleOf, roleIn, roomBy, roomFrom, roomModal, roomQuery,
  rooms, RoomsGoContext, runs, settleRoom, shownPosts, sinceOf, toCome, useRoomsGo, type RoomPlace,
} from './roomsStore';
import { Band, Composer, Hidden, MemberRow, Quiet, RoleBadge, RoomArt, RoomPostItem, SalonCard, SalonTag, Seats, SentRow } from './roomsKit';
import { ROOM_CARD, RULED, facesOf, recordOf, shownRole } from './roomsShared';

/** INSIDE A ROOM: the owner's words and the rules, its card, its posts, one of
 *  them opened in place, and everyone in it. */

function RoomGone() {
  const go = useRoomsGo();
  const back = () => go({ at: 'row', row: 'Rooms' });
  return (
    <div className={ROOM_CARD}>
      <SettingsBar title="Rooms" onBack={back} />
      <EmptyState
        kind="empty"
        title="This room isn’t here"
        body="It was deleted, or you’re no longer in it."
        action="BACK TO YOUR ROOMS"
        onAction={back}
      />
    </div>
  );
}

/**
 * THE ROOM CARD. A profile card's parts, the banner and the picture over the
 * seam, with a room's own: the picture is square, and the faces are the way
 * to everyone. With no banner yet, whoever runs it sees its 111 seats filling up.
 */
function RoomHero({ r }: { r: Room }) {
  const n = r.m.length;
  const banner = picOf(r.bn);
  const [seeing, setSeeing] = useState(false);
  const rows: PanelRow[] = [
    ...(runs(r) ? [{ label: 'Create a salon', glyph: SalonOutlinedIcon, onSelect: () => roomModal.set({ k: 'event', room: r.id }) }] : []),
    { label: r.muted ? 'Unmute room' : 'Mute room', glyph: r.muted ? VolumeHighIcon : MuteIcon, onSelect: () => muteRoom(r) },
    { label: 'Copy handle', glyph: CopyIcon, onSelect: () => void copyText(`r/${r.id}`).then((ok) => (ok ? blueUpdateToast('Handle copied') : redErrorToast('Couldn’t copy it'))) },
    { label: 'Room settings', glyph: Setting03Icon, onSelect: () => roomModal.set({ k: 'settings', room: r.id }) },
    { label: 'Leave room', glyph: MenuLogoutIcon, danger: true, onSelect: () => roomModal.set({ k: 'leave', room: r.id }) },
  ];
  return (
    <section className={ROOM_CARD} data-component="room-card">
      <div className="relative h-[160px] w-full overflow-hidden bg-[var(--surface-primary-subtle)] max-[740px]:h-[112px]">
        {banner ? (
          <img src={banner} alt="" className="size-full object-cover" />
        ) : runs(r) && (
          <div className="size-full px-[24px] pb-[24px] pt-[56px] max-[740px]:px-[16px] max-[740px]:pb-[12px] max-[740px]:pt-[48px]">
            <SeatField size="banner" taken={n} total={ROOM_MAX} />
          </div>
        )}
        <div className="absolute inset-x-[20px] top-[20px] flex items-center justify-between gap-[12px]">
          <SalonTag room={r} />
          <span className="ml-auto flex"><GlassTag>Since {sinceOf(r)}</GlassTag></span>
        </div>
      </div>
      <div className="flex w-full flex-col gap-[20px] px-[20px] pb-[20px]">
        <div className="flex w-full flex-wrap items-start gap-x-[16px] gap-y-[12px]">
          <span className="relative -mt-[24px] flex"><RoomArt room={r} size={88} /></span>
          <div className="flex min-w-[180px] flex-1 flex-col gap-[4px] pt-[16px]">
            <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
              <h1 className={'min-w-0 text-[var(--text-default-heading)] ' + TITLE_1}>{r.name}</h1>
              <RoleBadge role={roleIn(r)} />
            </div>
            <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>r/{r.id}</p>
          </div>
          <div className="flex shrink-0 items-center gap-[8px] pt-[16px] max-[740px]:pt-0">
            <OptionsMenu badge label="Room options" rows={rows} />
            {runs(r) && <Button tone="subtle" onClick={() => roomModal.set({ k: 'edit', room: r.id })}>EDIT ROOM</Button>}
            {runs(r) && (leftIn(r) > 0
              ? <Button tone="fill" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
              : <BadgeText>Full</BadgeText>)}
          </div>
        </div>
        <div className="flex w-full flex-col gap-[12px]">
          {r.about && <p className={'text-[var(--text-default-body)] ' + BODY_3A}>{r.about}</p>}
          <span className="flex items-center gap-[8px]">
            <AvatarStack people={facesOf(peopleOf(r).map((x) => x.n))} more={Math.max(0, n - 3)} />
            {n > 1 && <ButtonText trail={ArrowRight01SharpIcon} onClick={() => setSeeing(true)}>See all</ButtonText>}
          </span>
        </div>
        {seeing && (
          <SeeAllModal title="Members" count={n} onClose={() => setSeeing(false)}>
            {peopleOf(r).map((x) => <MemberRow key={x.n} r={r} x={x} />)}
          </SeeAllModal>
        )}
      </div>
    </section>
  );
}

/** A new room's first minutes: three things that make it a place, each ticking
 *  itself. */
function Starter({ r }: { r: Room }) {
  const invited = rooms.use().sent.some((x) => x.room === r.id);
  const edit = () => roomModal.set({ k: 'edit', room: r.id });
  const steps: { title: string; sub: string; glyph: Glyph; done: boolean; run: () => void }[] = [
    { title: 'Give it a face', sub: 'A picture and a banner.', glyph: Image02Icon, done: Boolean(r.pic || r.bn), run: edit },
    { title: 'Say what it’s for', sub: 'What people read before they accept.', glyph: Edit02Icon, done: Boolean(r.about), run: edit },
    { title: 'Invite the first people', sub: 'A room starts with its second member.', glyph: UserAdd02Icon, done: r.m.length > 1 || invited, run: () => roomModal.set({ k: 'invite', room: r.id }) },
  ];
  const ready = steps.every((x) => x.done);
  return (
    <Panel
      title={ready ? 'Your room is ready' : 'Outfit your room'}
      action={<ButtonText onClick={() => settleRoom(r.id)}>{ready ? 'Done' : 'Hide this'}</ButtonText>}
      pad={0}
    >
      {steps.map((x) => (
        <StretchRow key={x.title} className="gap-[12px] px-[20px] py-[12px]">
          <CompactIcon glyph={x.done ? Tick02Icon : x.glyph} tile={32} tone={x.done ? 'primary' : 'neutral'} />
          <span className="flex min-w-0 flex-1 flex-col">
            <button
              type="button"
              data-part="open"
              onClick={x.run}
              className={'text-left focus-visible:outline-none focus-visible:underline ' + TITLE_4B + (x.done ? ' text-[var(--text-default-subtle)]' : ' text-[var(--text-default-heading)]')}
            >
              {x.title}
              {x.done && <span className="sr-only">, done</span>}
            </button>
            <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{x.sub}</span>
          </span>
          {!x.done && <Icon as={ArrowRight01SharpIcon} size={16} />}
        </StretchRow>
      ))}
    </Panel>
  );
}

/** The other end of "Transfer ownership and leave": what the new owner reads. */
function Handed({ r, by }: { r: Room; by: string }) {
  const who = firstOf(by);
  return (
    <section className="flex w-full flex-col gap-[16px] rounded-[16px] bg-[var(--surface-secondary-subtle-hover)] p-[20px]">
      <div className="flex flex-col gap-[8px]">
        <h2 className={'text-[var(--text-default-heading)] ' + TITLE_2}>{who} left, and this room is yours now</h2>
        <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>
          You can make admins and delete the room, and {who}’s salons here are yours to run. If you ever leave, appoint a
          successor first, or the room is deleted.
        </p>
      </div>
      <div className="flex flex-wrap gap-[8px]">
        <Button tone="fill" onClick={() => roomModal.set({ k: 'successor', room: r.id })}>APPOINT A SUCCESSOR</Button>
        <Button tone="on-color" onClick={() => settleRoom(r.id)}>GOT IT</Button>
      </div>
    </section>
  );
}

/** The room's salons: what is on, what is coming, or the way to make one
 *  (owner's reference, 2026-12-23). */
function SalonPanel({ r }: { r: Room }) {
  const all = eventsOf(rooms.use()).filter((e) => e.room === r.id);
  const now = all.filter(onNow);
  const soon = all.filter(toCome);
  const n = now.length + soon.length;
  const plan = () => roomModal.set({ k: 'event', room: r.id });
  const part = (label: string, list: typeof all) => list.length > 0 && (
    <div className={'flex flex-col gap-[12px] px-[16px] pb-[16px] pt-[12px] ' + RULED}>
      <SectionLabel>{label}</SectionLabel>
      {list.map((e) => <SalonCard key={e.id} e={e} />)}
    </div>
  );
  const block = 'm-[16px] flex flex-col items-center gap-[4px] rounded-[12px] bg-[var(--surface-primary-subtle)] px-[16px] py-[16px] text-center';
  return (
    <Panel
      title="Salons"
      pad={0}
      action={<PanelCount>{n === 0 ? 'No salons' : `${n} ${n === 1 ? 'salon' : 'salons'}`}</PanelCount>}
    >
      {part('ONGOING', now)}
      {part('UPCOMING', soon)}
      {n === 0 && (runs(r) ? (
        <div className={block}>
          <p className={'text-[var(--text-default-heading)] ' + TITLE_2}>Create a salon</p>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_3A}>Pick a topic and a time. Everyone in the room is invited.</p>
          <span className="mt-[12px] flex"><Button tone="fill" onClick={plan}>CREATE</Button></span>
        </div>
      ) : (
        <div className={block}>
          <p className={'text-[var(--text-default-heading)] ' + TITLE_2}>Nothing to see yet.</p>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_3A}>We’ll notify you when there’s an upcoming salon.</p>
        </div>
      ))}
    </Panel>
  );
}

function RoomAside({ r }: { r: Room }) {
  const q = roomQuery.use();
  const all = peopleOf(r);
  return (
    <>
      <SearchBar placeholder="Search this room" value={q} onChange={roomQuery.set} />
      <SalonPanel r={r} />
      <Panel
        title="Members"
        pad={0}
        count={all.length}
        seeAll={all.map((x) => <MemberRow key={x.n} r={r} x={x} />)}
      >
        {/* The seats are for whoever fills them. */}
        {runs(r) && <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px]"><Seats room={r} /></div>}
        <div className="flex flex-col py-[8px]">{all.slice(0, 5).map((x) => <MemberRow key={x.n} r={r} x={x} />)}</div>
      </Panel>
    </>
  );
}

/**
 * THE LEFT PANEL (owner, 2026-12-24): a profile's left column, for a room. The
 * way back to where you came from, the owner's greeting card on Blue 50, then the
 * rules, each on Grey 50. Under 1180 the page is one column: the way back stays
 * on top and the rest comes after the room's card, its rules folded.
 *
 * IT IS ONLY READ. Writing either is in Edit room and Room settings. With
 * nothing written, the empty card stays and says so in its middle.
 */
const HOLDS = 'grid min-h-[96px] w-full place-items-center rounded-[8px] p-[12px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A + ' ';
const CAPS = 'uppercase text-[var(--text-default-placeholder)] ' + TITLE_6;
const useBack = () => {
  const go = useRoomsGo();
  return () => go(roomFrom.get());
};

function RoomWords({ r }: { r: Room }) {
  const [open, setOpen] = useState(false);
  const owner = peopleOf(r)[0]?.n ?? '';
  const rules = r.rules ?? [];
  const YET = runs(r) ? 'You haven’t made one yet.' : 'None has been made yet.';
  return (
    <>
      {r.greeting && !r.plainGreeting ? (
        /* The card stands past its band, over the bar above and the rules below. */
        <div className="relative z-[1] w-full bg-[var(--surface-primary-subtle)]">
          <GreetingCard
            key={r.id}
            from={owner}
            avatar={personOf(owner).avatar}
            message={r.greeting}
            people={peopleOf(r).flatMap((x) => personOf(x.n).avatar ?? [])}
          />
        </div>
      ) : (
        <div className="flex w-full flex-col gap-[8px] border-b border-[var(--border-neutral-default)] bg-[var(--surface-primary-subtle)] p-[20px]">
          <p className={CAPS}>Greeting card</p>
          {!r.greeting ? <p className={HOLDS + 'bg-[var(--surface-neutral-default)]'}>{YET}</p> : (
            <div className="flex w-full flex-col gap-[12px] rounded-[8px] bg-[var(--surface-neutral-default)] p-[12px]">
              <p className={'whitespace-pre-line text-[var(--text-default-heading)] ' + BODY_4A}>{r.greeting}</p>
              <span className="flex items-center gap-[6px]">
                <Avatar name={personOf(owner).avatar} person={owner} size="xs" />
                <span className={'min-w-0 truncate text-[var(--text-default-subtle)] ' + BODY_5A}>{owner}</span>
              </span>
            </div>
          )}
        </div>
      )}
      <div className={'flex w-full flex-col gap-[8px] p-[20px]' + (r.greeting && !r.plainGreeting ? ' pt-[28px]' : '')}>
        <div className="flex items-center justify-between gap-[8px]">
          <p className={CAPS}>Room rules</p>
          {rules.length > 0 && <span className="flex min-[1181px]:hidden"><ButtonText onClick={() => setOpen(!open)}>{open ? 'Hide' : `Show ${rules.length}`}</ButtonText></span>}
        </div>
        {rules.length === 0 && <p className={HOLDS + 'bg-[var(--surface-neutral-subtle)]'}>{YET}</p>}
        <ol className={'flex w-full flex-col gap-[8px] ' + (open ? '' : 'max-[1180px]:hidden')}>
          {rules.map((x) => (
            <li key={x.title} className="flex w-full flex-col gap-[4px] rounded-[8px] bg-[var(--surface-neutral-subtle)] p-[12px]">
              <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{x.title}</span>
              {x.detail && <span className={'text-[var(--color-grey-700)] ' + BODY_4A}>{x.detail}</span>}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

/** The room itself, on the profile page's grid (1200: 320, 480, 320), with its
 *  card over the middle and right columns together. `post`: one of its posts,
 *  open in the middle column. */
export function RoomPage({ id, post }: { id: string; post?: string }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const back = useBack();
  const q = roomQuery.use().trim().toLowerCase();
  const [writing, setWriting] = useState(false);
  const middle = useRef<HTMLDivElement>(null);
  const kept = useRef(0);
  const was = useRef(post);
  const r = roomBy(s, id);
  useEffect(() => markRead(id), [id]);
  /* Opening a post starts it at its top, clear of the header; going back puts
     the list where it was. The room's card stays above either way. */
  useLayoutEffect(() => {
    if (was.current === post) return;
    was.current = post;
    if (!post) document.body.scrollTop = kept.current;
    else {
      const top = middle.current?.getBoundingClientRect().top ?? 0;
      if (top < 84) document.body.scrollTop += top - 84;
    }
  }, [post]);
  const openPost = (to: RoomPlace) => {
    if (to.at === 'room' && to.id === id && to.post && !post) kept.current = document.body.scrollTop;
    go(to);
  };
  if (!r) return <main className="mx-auto w-full min-w-0 max-w-[760px]"><RoomGone /></main>;
  const others = r.m.length - 1;
  const posts = shownPosts(s)
    .filter((p) => p.room === id && (!q || (p.body + p.n).toLowerCase().includes(q)))
    .sort((a, b) => Number(b.pin ?? false) - Number(a.pin ?? false));
  return (
    <RoomsGoContext.Provider value={openPost}>
      <main className="grid w-full min-w-0 grid-cols-[320px_minmax(0,1fr)] items-start gap-[20px] max-[1180px]:grid-cols-[minmax(0,1fr)]">
        <div className={ROOM_CARD + ' overflow-hidden min-[1181px]:row-span-2'}>
          <SettingsBar title="Back" backLabel="Back" onBack={back} />
          <div className="flex w-full flex-col max-[1180px]:hidden"><RoomWords r={r} /></div>
        </div>
        <RoomHero r={r} />
        <div className={ROOM_CARD + ' overflow-hidden min-[1181px]:hidden'}><RoomWords r={r} /></div>
        <div className="flex w-full min-w-0 items-start gap-[20px] max-[1000px]:flex-col">
          <div ref={middle} className="flex min-w-0 flex-1 flex-col gap-[20px] max-[1000px]:w-full max-[1000px]:flex-none">
            {post ? (
              <OpenedPost key={post} id={post} title="Room post" onBack={() => go({ at: 'room', id })} />
            ) : (
              <>
                {r.handed && <Handed r={r} by={r.handed} />}
                {r.made && owns(r) && !r.set && <Starter r={r} />}
                <div className={ROOM_CARD}>
                  <div className={RULED}>
                    <Composer onClick={() => setWriting(true)}>
                      Say something...
                    </Composer>
                  </div>
                  {posts.map((p) => <RoomPostItem key={p.id} p={p} divided={!q || p !== posts[posts.length - 1]} />)}
                  {posts.length > 0 && !q && <CaughtUp />}
                  {posts.length === 0 && q && <NothingMatches onClear={() => roomQuery.set('')} />}
                  {posts.length === 0 && !q && (
                    <Quiet>{others === 0 ? 'Whoever comes in first will read what you leave here.' : 'Nothing said here yet.'}</Quiet>
                  )}
                </div>
              </>
            )}
          </div>
          <aside className="flex w-[320px] shrink-0 flex-col gap-[20px] max-[1000px]:w-full">
            <RoomAside r={r} />
          </aside>
        </div>
        <ComposePost
          open={writing}
          onClose={() => setWriting(false)}
          name={VIEWER.name}
          handle={`To ${r.name}`}
          avatar={VIEWER.avatar}
          /* ADMIN is a notice to everyone, so only whoever runs the room has it.
             A member has URGENT there instead. */
          tags={(Object.keys(POST_TAGS) as PostTag[]).filter((k) => k !== (runs(r) ? 'urgent' : 'admin'))}
          onPost={(body, _nsfw, media, tags) => {
            roomQuery.set('');
            addPost(id, body, media, tags);
          }}
        />
      </main>
    </RoomsGoContext.Provider>
  );
}

// -------------------------------------------------------------------- people
/** EVERYONE IN IT, for whoever runs it. Reached from Manage. */
function PeopleView({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const list = peopleOf(r).filter((x) => !q || (x.n + ' ' + personOf(x.n).handle + ' ' + x.role).toLowerCase().includes(q));
  const waiting = runs(r) ? s.sent.filter((x) => x.room === r.id && x.state === 'waiting') : [];
  return (
    <div className={ROOM_CARD}>
      <SettingsBar
        title={`Members of ${r.name}`}
        count={r.m.length}
        onBack={() => go({ at: 'room', id: r.id })}
        action={runs(r) && leftIn(r) > 0
          ? <Button tone="fill" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
          : undefined}
      />
      <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <Seats room={r} />
        {r.m.length > 12 && <SearchBar placeholder="Name or handle" value={find} onChange={setFind} />}
      </div>
      {list.map((x) => <MemberRow key={x.n} r={r} x={x} page />)}
      {list.length === 0 && <Quiet>No member by that name or handle.</Quiet>}
      {waiting.length > 0 && (
        <div className="border-t border-[var(--border-neutral-default)]">
          <Band>Invited, not in yet</Band>
          {waiting.map((x) => <SentRow key={x.id} x={x} here />)}
        </div>
      )}
    </div>
  );
}

export function RoomPeopleView({ id }: { id: string }) {
  const r = roomBy(rooms.use(), id);
  return r ? <PeopleView key={id} r={r} /> : <RoomGone />;
}

const POWERS: [Role, string][] = [
  ['owner', 'Everything an admin can, plus making admins, appointing successors and deleting the room.'],
  ['admin', 'Invite and remove members, edit the room, pin a post and create salons.'],
  ['member', 'Post, reply, message anyone here, and join its salons.'],
];

export function RoomSubAside({ id }: { id: string }) {
  const r = roomBy(rooms.use(), id);
  return (
    <>
      <Panel title="Who can do what" action={null} pad={0}>
        {POWERS.map(([role, can]) => (
          <div key={role} className={'flex flex-col items-start gap-[8px] p-[16px] ' + RULED}>
            <RoleBadge role={role} />
            <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>{can}</p>
          </div>
        ))}
      </Panel>
      {r && owns(r) && heirsOf(r).length === 0 && (
        <PanelInfoCard title="No successor yet">Appoint one in Room settings. If you leave without one, the room is deleted.</PanelInfoCard>
      )}
    </>
  );
}

// ------------------------------------------------------------------ one post
const answerExtras = (post: RoomPost, a: RoomAnswer, still: boolean, role?: Role): PostExtras => ({
  room: { still },
  status: role && <RoleBadge role={role} />,
  link: `${window.location.origin}/prototype#room-post-${post.id}`,
  onOutcome: (o) => {
    if (o === 'deleted') dropAnswer(post.id, a.id);
  },
});


/** One post, opened: the feed post's parts, with a room's own actions. */
function OpenedPost({ id, title, onBack, timeline = false }: { id: string; title: string; onBack: () => void; timeline?: boolean }) {
  const s = rooms.use();
  const [replying, setReplying] = useState(false);
  const p = s.posts.find((x) => x.id === id);
  const room = p && roomBy(s, p.room);
  const page = (inside: ReactNode) => (
    <div className={ROOM_CARD}>
      <SettingsBar title={title} onBack={onBack} />
      {inside}
    </div>
  );
  if (!p) return page(<EmptyState kind="empty" title="This post isn’t here" body="It was deleted, or you’re no longer in its room." />);
  const me = { ...VIEWER, verified: true };
  return page(
    <>
      <RoomPostItem p={p} open timeline={timeline} onReply={() => setReplying(true)} />
      {!isBlocked(s, p.n) && <ReplyComposer handle={personOf(p.n).handle} onOpen={() => setReplying(true)} />}
      {/* A reply to a reply lands on the same post: rooms have one level. */}
      <ReplyContext.Provider value={{ me, onReplied: (_post, body, _nsfw, media) => addAnswer(id, body, media) }}>
        {p.answers.map((a, i) => folded(s, a) ? (
          <Hidden key={a.id} id={a.id} what="comment" divided={i < p.answers.length - 1} />
        ) : (
          <Reply
            key={a.id}
            post={recordOf(a)}
            divided={i < p.answers.length - 1}
            extras={answerExtras(p, a, isBlocked(s, a.n), shownRole(room, a.n))}
          />
        ))}
      </ReplyContext.Provider>
      <ComposeReply
        open={replying}
        onClose={() => setReplying(false)}
        post={recordOf(p)}
        me={me}
        onPost={(body, _nsfw, media) => addAnswer(id, body, media)}
      />
    </>,
  );
}

/** Opened from the Rooms feed, where there is no room around it. */
export function RoomPostView({ id }: { id: string }) {
  const go = useRoomsGo();
  return <OpenedPost id={id} title="Room post" timeline onBack={() => go({ at: 'row', row: 'Rooms' })} />;
}
