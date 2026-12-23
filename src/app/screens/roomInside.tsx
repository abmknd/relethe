import { useEffect, useState, type ReactNode } from 'react';
import {
  AvatarStack, BadgeText, Button, ButtonText, CompactIcon, ComposePost, ComposeReply, copyText, EmptyState, Icon, InfoBanner, OptionsMenu, Panel, PanelCount, Reply,
  ReplyContext, SearchBar, SeatField, SectionLabel, SeeAllModal, SettingRow, SettingsBar, StretchRow, SwitchButton, toast,
  type Glyph, type PanelRow, type PostExtras, type PostTag, BODY_3A, BODY_4A, BODY_5A, POST_TAGS, TITLE_1, TITLE_2, TITLE_4B,
} from '../ds';
import {
  ArrowRight01SharpIcon, CopyIcon, Delete02Icon, Edit02Icon, Image02Icon, MenuLogoutIcon, MuteIcon, Notification01Icon,
  SalonOutlinedIcon, Setting03Icon, Tick02Icon, UserAccountIcon, UserAdd02Icon, UserCheck02Icon, UserRemove02Icon, VolumeHighIcon,
} from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import { NothingMatches } from './searching';
import { ME, personOf, picOf, ROOM_MAX, type Role, type Room, type RoomAnswer, type RoomPost } from './roomsSeed';
import {
  addAnswer, addPost, adminsOf, dropAnswer, appoint, eventsOf, firstOf, folded, heirsOf, isBlocked, leftIn, markRead, mayRemove, muteRoom, namesOf, onNow, owns, peopleOf, roleIn, roomBy, roomModal, roomQuery,
  rooms, runs, settleRoom, shownPosts, sinceOf, toCome, useRoomsGo,
} from './roomsStore';
import { Band, Composer, Hidden, MemberRow, MessageBadge, PersonHead, Quiet, RoleBadge, RoomArt, RoomMeta, RoomPostItem, SalonCard, SalonTag, Seats, SentRow } from './roomsKit';
import { ROOM_CARD, RULED, facesOf, recordOf, shownRole } from './roomsShared';

/** INSIDE A ROOM: its card, its posts, everyone in it, its settings, and one
 *  post on its own page. */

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
  const go = useRoomsGo();
  const n = r.m.length;
  const banner = picOf(r.bn);
  const [seeing, setSeeing] = useState(false);
  const rows: PanelRow[] = [
    ...(runs(r) ? [{ label: 'Create a salon', glyph: SalonOutlinedIcon, onSelect: () => roomModal.set({ k: 'event', room: r.id }) }] : []),
    { label: 'Room settings', glyph: Setting03Icon, onSelect: () => go({ at: 'room', id: r.id, sub: 'settings' }) },
    { label: r.muted ? 'Unmute room' : 'Mute room', glyph: r.muted ? VolumeHighIcon : MuteIcon, onSelect: () => muteRoom(r) },
    { label: 'Copy handle', glyph: CopyIcon, onSelect: () => void copyText(`r/${r.id}`).then((ok) => toast(ok ? 'Handle copied' : 'Couldn’t copy it', ok ? {} : { type: 'error' })) },
    { label: 'Leave room', glyph: MenuLogoutIcon, danger: true, onSelect: () => roomModal.set({ k: 'leave', room: r.id }) },
  ];
  return (
    <section className={ROOM_CARD} data-component="room-card">
      <div className="h-[160px] w-full overflow-hidden bg-[var(--surface-primary-subtle)] max-[740px]:h-[112px]">
        {banner ? (
          <img src={banner} alt="" className="size-full object-cover" />
        ) : runs(r) && (
          <div className="size-full p-[24px] max-[740px]:p-[16px]">
            <SeatField size="banner" taken={n} total={ROOM_MAX} />
          </div>
        )}
      </div>
      <div className="flex w-full flex-col gap-[20px] px-[20px] pb-[20px]">
        <div className="flex w-full flex-wrap items-start gap-x-[16px] gap-y-[12px]">
          <span className="relative -mt-[24px] flex"><RoomArt room={r} size={88} /></span>
          <div className="flex min-w-[180px] flex-1 flex-col gap-[4px] pt-[16px]">
            <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
              <h1 className={'min-w-0 text-[var(--text-default-heading)] ' + TITLE_1}>{r.name}</h1>
              <RoleBadge role={roleIn(r)} />
              <SalonTag room={r} />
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
          <div className="flex w-full flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px]">
            <span className="flex items-center gap-[8px]">
              <AvatarStack people={facesOf(peopleOf(r).map((x) => x.n))} more={Math.max(0, n - 3)} />
              {n > 1 && <ButtonText trail={ArrowRight01SharpIcon} onClick={() => setSeeing(true)}>See all</ButtonText>}
            </span>
            <span className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Since {sinceOf(r)}</span>
          </div>
        </div>
        {seeing && (
          <SeeAllModal title="Members" onClose={() => setSeeing(false)} onGoToPage={() => go({ at: 'room', id: r.id, sub: 'people' })}>
            {peopleOf(r).map((x) => <MemberRow key={x.n} x={x} />)}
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
    { title: 'Give it a face', sub: 'A picture and a banner. Until then, the banner counts your seats.', glyph: Image02Icon, done: Boolean(r.pic || r.bn), run: edit },
    { title: 'Say what it’s for', sub: 'A line or two. It’s what people read before they accept.', glyph: Edit02Icon, done: Boolean(r.about), run: edit },
    { title: 'Put the first names forward', sub: 'A room starts with its second member.', glyph: UserAdd02Icon, done: r.m.length > 1 || invited, run: () => roomModal.set({ k: 'invite', room: r.id }) },
  ];
  const ready = steps.every((x) => x.done);
  return (
    <Panel
      title={ready ? 'Your room is ready' : 'Make it a place'}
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
  const go = useRoomsGo();
  const who = firstOf(by);
  return (
    <section className="flex w-full flex-col gap-[16px] rounded-[16px] bg-[var(--surface-secondary-subtle-hover)] p-[20px]">
      <div className="flex flex-col gap-[8px]">
        <h2 className={'text-[var(--text-default-heading)] ' + TITLE_2}>{who} left, and this room is yours now</h2>
        <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>
          You can make admins and delete the room, and {who}’s salons here are yours to run. If you ever leave, hand it to an admin first, or
          the room goes with you.
        </p>
      </div>
      <div className="flex flex-wrap gap-[8px]">
        <Button tone="fill" onClick={() => go({ at: 'room', id: r.id, sub: 'people' })}>
          {adminsOf(r).length ? 'SEE EVERYONE' : 'MAKE SOMEONE AN ADMIN'}
        </Button>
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
  const count = <PanelCount>{n === 0 ? 'No salons' : `${n} ${n === 1 ? 'salon' : 'salons'}`}</PanelCount>;
  return (
    <Panel
      title="Upcoming salons"
      pad={0}
      action={n > 0 && runs(r) ? <span className="flex items-center gap-[12px]">{count}<ButtonText onClick={plan}>New</ButtonText></span> : count}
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
  const go = useRoomsGo();
  const q = roomQuery.use();
  const all = peopleOf(r);
  return (
    <>
      <SearchBar placeholder="Search this room" value={q} onChange={roomQuery.set} />
      <SalonPanel r={r} />
      <Panel
        title="Members"
        pad={0}
        seeAll={all.map((x) => <MemberRow key={x.n} x={x} />)}
        page={() => go({ at: 'room', id: r.id, sub: 'people' })}
      >
        <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px]"><Seats room={r} /></div>
        <div className="flex flex-col py-[8px]">{all.slice(0, 5).map((x) => <MemberRow key={x.n} x={x} />)}</div>
      </Panel>
    </>
  );
}

/** The room itself. Its card spans both columns, so it draws its own two, as
 *  Explore does (`1019:8691`). */
export function RoomPage({ id }: { id: string }) {
  const s = rooms.use();
  const q = roomQuery.use().trim().toLowerCase();
  const [writing, setWriting] = useState(false);
  const r = roomBy(s, id);
  useEffect(() => markRead(id), [id]);
  if (!r) return <main className="min-w-0"><RoomGone /></main>;
  const others = r.m.length - 1;
  const posts = shownPosts(s)
    .filter((p) => p.room === id && (!q || (p.body + p.n).toLowerCase().includes(q)))
    .sort((a, b) => Number(b.pin ?? false) - Number(a.pin ?? false));
  return (
    <main className="flex w-full min-w-0 flex-col gap-[20px]">
      <RoomHero r={r} />
      <div className="flex w-full items-start gap-[20px] max-[1000px]:flex-col">
        <div className="flex min-w-0 flex-[1.35] flex-col gap-[20px] max-[1000px]:w-full max-[1000px]:flex-none">
          {r.handed && <Handed r={r} by={r.handed} />}
          {r.made && owns(r) && !r.set && <Starter r={r} />}
          <div className={ROOM_CARD}>
            <div className={RULED}>
              <Composer onClick={() => setWriting(true)}>
                Say something...
              </Composer>
            </div>
            {posts.map((p, i) => <RoomPostItem key={p.id} p={p} divided={i < posts.length - 1} />)}
            {posts.length === 0 && q && <NothingMatches onClear={() => roomQuery.set('')} />}
            {posts.length === 0 && !q && (
              <Quiet>{others === 0 ? 'Whoever comes in first will read what you leave here.' : 'Nothing said here yet.'}</Quiet>
            )}
          </div>
        </div>
        <aside className="flex min-w-0 max-w-[320px] flex-1 flex-col gap-[20px] max-[1000px]:w-full max-[1000px]:max-w-none max-[1000px]:flex-none">
          <RoomAside r={r} />
        </aside>
      </div>
      <ComposePost
        open={writing}
        onClose={() => setWriting(false)}
        name={VIEWER.name}
        handle={`To ${r.name}`}
        avatar={VIEWER.avatar}
        /* ADMIN is a notice to everyone, so only whoever runs the room has it. */
        tags={(Object.keys(POST_TAGS) as PostTag[]).filter((k) => k !== 'admin' || runs(r))}
        onPost={(body, _nsfw, media, tags) => {
          roomQuery.set('');
          addPost(id, body, media, tags);
        }}
      />
    </main>
  );
}

// -------------------------------------------------------------------- people
/** EVERYONE IN IT. Reached from the See all lists' Go to page, Manage and the leave dialog. */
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
        onBack={() => go({ at: 'room', id: r.id })}
        action={runs(r) && leftIn(r) > 0
          ? <Button tone="fill" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
          : undefined}
      />
      <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <Seats room={r} />
        {r.m.length > 12 && <SearchBar placeholder="Name or handle" value={find} onChange={setFind} />}
      </div>
      {list.map((x) => {
        const rows: PanelRow[] = [];
        if (owns(r) && x.n !== ME) {
          rows.push(x.role === 'member'
            ? { label: 'Make admin', glyph: UserCheck02Icon, onSelect: () => appoint(r.id, x.n) }
            : { label: 'Remove as admin', glyph: UserAccountIcon, onSelect: () => roomModal.set({ k: 'demote', room: r.id, n: x.n }) });
        }
        if (mayRemove(r, x)) {
          rows.push({ label: 'Remove from room', glyph: UserRemove02Icon, danger: true, onSelect: () => roomModal.set({ k: 'kick', room: r.id, n: x.n }) });
        }
        return (
          <div key={x.n} className={'flex w-full px-[20px] py-[12px] ' + RULED}>
            <PersonHead
              n={x.n}
              tags={
                <>
                  <RoleBadge role={x.role} />
                  {x.n === ME && <BadgeText>You</BadgeText>}
                </>
              }
              trailing={x.n === ME ? undefined : (
                <>
                  <MessageBadge n={x.n} />
                  {rows.length > 0 && <OptionsMenu label={`Options for ${x.n}`} rows={rows} />}
                </>
              )}
            />
          </div>
        );
      })}
      {list.length === 0 && <Quiet>No member by that name or handle.</Quiet>}
      {waiting.length > 0 && (
        <div className="border-t border-[var(--border-neutral-default)]">
          <Band>Invited, not in yet</Band>
          {waiting.map((x) => <SentRow key={x.id} x={x} />)}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ settings
function RoomSettingsView({ r }: { r: Room }) {
  const go = useRoomsGo();
  const heirs = heirsOf(r).map((x) => firstOf(x.n));
  const press = (label: string, onClick: () => void) => <Button tone="neutral" onClick={onClick}>{label}</Button>;
  return (
    <div className={ROOM_CARD}>
      <SettingsBar title="Room settings" onBack={() => go({ at: 'room', id: r.id })} />
      <div className="border-b border-[var(--border-neutral-default)] p-[20px]">
        <RoomMeta r={r} tags={<><RoleBadge role={roleIn(r)} /><SalonTag room={r} /></>} />
      </div>
      <div className="overflow-hidden px-[8px] pb-[8px]">
        {runs(r) && (
          <SettingRow
            glyph={Edit02Icon}
            title="Picture, name and description"
            sub="What people see before they come in."
            trailing={press('EDIT', () => roomModal.set({ k: 'edit', room: r.id }))}
          />
        )}
        {owns(r) && (
          <SettingRow
            glyph={UserCheck02Icon}
            title="Who can take over"
            sub={heirs.length ? `${namesOf(heirs)} can, if you leave.` : 'Nobody yet. Make someone an admin.'}
            trailing={press('MEMBERS', () => go({ at: 'room', id: r.id, sub: 'people' }))}
          />
        )}
        <SettingRow
          glyph={Notification01Icon}
          title="New posts"
          sub={r.muted ? 'Muted. You aren’t told about new posts.' : 'You’re told when someone posts here.'}
          trailing={<SwitchButton on={!r.muted} label="New posts" onChange={() => muteRoom(r)} />}
        />
        <SettingRow
          glyph={MenuLogoutIcon}
          title="Leave room"
          sub={owns(r) ? 'Hand it to an admin, or delete it.' : 'You lose access to what was said in it.'}
          last={!owns(r)}
          trailing={press('LEAVE', () => roomModal.set({ k: 'leave', room: r.id }))}
        />
        {owns(r) && (
          <SettingRow
            glyph={Delete02Icon}
            title="Delete room"
            sub="Its salons go too, and everyone is told."
            last
            trailing={press('DELETE', () => roomModal.set({ k: 'delete', room: r.id }))}
          />
        )}
      </div>
    </div>
  );
}

export function RoomSubView({ id, sub }: { id: string; sub: 'people' | 'settings' }) {
  const r = roomBy(rooms.use(), id);
  if (!r) return <RoomGone />;
  return sub === 'people' ? <PeopleView key={id} r={r} /> : <RoomSettingsView r={r} />;
}

const POWERS: [Role, string][] = [
  ['owner', 'Everything an admin can, plus making admins, handing the room over and deleting it.'],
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
        <InfoBanner
          title="Nobody can take over yet"
          body="Make someone an admin. You can only hand the room to an admin, and leaving without one deletes it."
        />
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


export function RoomPostView({ id, timeline }: { id: string; timeline?: boolean }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const [replying, setReplying] = useState(false);
  const p = s.posts.find((x) => x.id === id);
  const room = p && roomBy(s, p.room);
  const back = () => go(p && !timeline ? { at: 'room', id: p.room } : { at: 'row', row: 'Rooms' });
  const page = (inside: ReactNode) => (
    <div className={ROOM_CARD}>
      <SettingsBar title="Post" onBack={back} />
      {inside}
    </div>
  );
  if (!p) return page(<EmptyState kind="empty" title="This post isn’t here" body="It was deleted, or you’re no longer in its room." />);
  const me = { ...VIEWER, verified: true };
  return page(
    <>
      <RoomPostItem p={p} open timeline={timeline} onReply={() => setReplying(true)} />
      {!isBlocked(s, p.n) && (
        <div className={RULED}>
          <Composer onClick={() => setReplying(true)}>Reply to {personOf(p.n).handle}</Composer>
        </div>
      )}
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
