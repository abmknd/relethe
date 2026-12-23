import { useEffect, useState, type ReactNode } from 'react';
import {
  AvatarStack, BadgeText, Button, ButtonText, CompactIcon, ComposePost, ComposeReply, copyText, EmptyState, Icon, InfoBanner, ListHead, OptionsMenu, Panel, Reply,
  ReplyContext, SearchBar, SeatField, SettingRow, SettingsBar, StretchRow, SwitchButton, toast,
  type Glyph, type PanelRow, type PostExtras, BODY_3A, BODY_4A, BODY_5A, TITLE_1, TITLE_2, TITLE_4B,
} from '../ds';
import {
  ArrowRight01SharpIcon, CalendarFavorite02Icon, CopyIcon, Delete02Icon, Edit02Icon, Image02Icon, MenuLogoutIcon, MuteIcon, Notification01Icon,
  Setting03Icon, Tick02Icon, UserAccountIcon, UserAdd02Icon, UserCheck02Icon, UserRemove02Icon, VolumeHighIcon,
} from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import { NothingMatches } from './searching';
import { ME, personOf, picOf, ROOM_MAX, type Role, type Room, type RoomAnswer, type RoomPost } from './roomsSeed';
import {
  addAnswer, addPost, adminsOf, dropAnswer, appoint, eventsOf, firstOf, heirsOf, leftIn, markRead, mayRemove, muteRoom, namesOf, owns, peopleOf, placesLeft, roleIn, roomBy, roomModal, roomQuery,
  rooms, runs, settleRoom, shownPosts, useRoomsGo,
} from './roomsStore';
import { Band, Composer, EventItem, HouseItem, MessageBadge, PersonHead, Quiet, RoleBadge, RoomArt, RoomPostItem, Seats, SentRow } from './roomsKit';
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
 * seam, with a room's own: the picture is square, and the people are the way
 * in. With no banner yet the banner is the room itself, 111 places filling up.
 */
function RoomHero({ r }: { r: Room }) {
  const go = useRoomsGo();
  const n = r.m.length;
  const banner = picOf(r.bn);
  const dot = <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />;
  const everyone = () => go({ at: 'room', id: r.id, sub: 'people' });
  const rows: PanelRow[] = [
    ...(runs(r) ? [{ label: 'Create an event', glyph: CalendarFavorite02Icon, onSelect: () => roomModal.set({ k: 'event', room: r.id }) }] : []),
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
        ) : (
          <div className="size-full p-[24px] max-[740px]:p-[16px]">
            <SeatField size="banner" taken={n} total={ROOM_MAX} />
          </div>
        )}
      </div>
      <div className="flex w-full flex-col gap-[20px] px-[20px] pb-[20px]">
        <div className="flex w-full flex-wrap items-start gap-x-[16px] gap-y-[12px]">
          <span className="relative -mt-[44px] flex"><RoomArt room={r} size={88} /></span>
          <div className="flex min-w-[180px] flex-1 flex-col gap-[4px] pt-[16px]">
            <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
              <h1 className={'min-w-0 text-[var(--text-default-heading)] ' + TITLE_1}>{r.name}</h1>
              <RoleBadge role={roleIn(r)} />
            </div>
            <p className={'text-[var(--text-default-caption)] ' + BODY_3A}>{r.about || 'No description yet.'}</p>
          </div>
          <div className="flex shrink-0 items-center gap-[8px] pt-[16px] max-[740px]:pt-0">
            {runs(r) && <Button tone="subtle" onClick={() => roomModal.set({ k: 'edit', room: r.id })}>EDIT ROOM</Button>}
            {runs(r) && (leftIn(r) > 0
              ? <Button tone="fill" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
              : <BadgeText>Full</BadgeText>)}
            <OptionsMenu label="Room options" rows={rows} />
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-x-[16px] gap-y-[12px]">
          <span className="flex items-center gap-[8px]">
            <AvatarStack people={facesOf(peopleOf(r).map((x) => x.n))} more={Math.max(0, n - 3)} />
            <ButtonText trail={ArrowRight01SharpIcon} onClick={everyone}>{n === 1 ? 'Just you so far' : `See all ${n} people`}</ButtonText>
          </span>
          <span className={'flex flex-wrap items-center gap-x-[6px] gap-y-[4px] text-[var(--text-default-placeholder)] ' + BODY_4A}>
            r/{r.id} {dot} Since {r.since} {dot} {placesLeft(r)}
          </span>
        </div>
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
    { title: 'Say what it’s for', sub: 'One short line. It’s what people read before they accept.', glyph: Edit02Icon, done: Boolean(r.about), run: edit },
    { title: 'Put the first names forward', sub: 'A room starts with the second person.', glyph: UserAdd02Icon, done: r.m.length > 1 || invited, run: () => roomModal.set({ k: 'invite', room: r.id }) },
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
          You can make admins and delete the room, and {who}’s events here are yours to run. If you ever leave, hand it to an admin first, or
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

function RoomAside({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const q = roomQuery.use();
  const everyone = () => go({ at: 'room', id: r.id, sub: 'people' });
  const events = eventsOf(s).filter((e) => e.room === r.id && !e.past && !e.off);
  const houses = s.houses.filter((h) => h.host !== ME && r.m.some((x) => x.n === h.host));
  const rest = r.m.length - 4;
  const plan = () => roomModal.set({ k: 'event', room: r.id });
  return (
    <>
      <SearchBar placeholder="Search this room" value={q} onChange={roomQuery.set} />
      {houses.length > 0 && (
        <Panel title="Live now" pad={0} onAction={() => go({ at: 'row', row: 'Open-house' })}>
          {houses.map((h) => <HouseItem key={h.id} h={h} panel short />)}
        </Panel>
      )}
      <Panel title="People" pad={0} onAction={everyone}>
        <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[16px]"><Seats room={r} /></div>
        <div className="flex flex-col py-[8px]">
          {peopleOf(r).slice(0, 4).map((x) => (
            <div key={x.n} className="px-[16px] py-[8px]">
              <PersonHead
                n={x.n}
                tags={x.role === 'member' ? undefined : <RoleBadge role={x.role} />}
                trailing={x.n === ME ? undefined : <MessageBadge n={x.n} />}
              />
            </div>
          ))}
          {rest > 0 && (
            <div className="px-[16px] py-[8px]">
              <Button tone="subtle" block onClick={everyone}>{`${rest} MORE`}</Button>
            </div>
          )}
        </div>
      </Panel>
      <Panel title="Coming up" pad={0} action={events.length > 0 && runs(r) ? <ButtonText onClick={plan}>New event</ButtonText> : null}>
        {events.map((e) => <EventItem key={e.id} e={e} panel />)}
        {events.length === 0 && (
          <div className="flex flex-col items-start gap-[12px] p-[16px]">
            <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Nothing planned yet.</p>
            {runs(r) && <Button tone="subtle" onClick={plan}>CREATE AN EVENT</Button>}
          </div>
        )}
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
                {others === 0 ? 'Leave the first note' : `Say something to ${others} ${others === 1 ? 'person' : 'people'}`}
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
        onPost={(body, _nsfw, media) => {
          roomQuery.set('');
          addPost(id, body, media);
        }}
      />
    </main>
  );
}

// -------------------------------------------------------------------- people
/** EVERYONE IN IT. Reached from the faces on the room's card, the People
 *  panel, Manage and the leave dialog. */
function PeopleView({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const list = peopleOf(r).filter((x) => !q || (x.n + ' ' + personOf(x.n).line + ' ' + x.role).toLowerCase().includes(q));
  const waiting = runs(r) ? s.sent.filter((x) => x.room === r.id && x.state === 'waiting') : [];
  return (
    <div className={ROOM_CARD}>
      <SettingsBar
        title={`Everyone in ${r.name}`}
        onBack={() => go({ at: 'room', id: r.id })}
        action={runs(r) && leftIn(r) > 0
          ? <Button tone="fill" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
          : undefined}
      />
      <div className="flex flex-col gap-[12px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <Seats room={r} />
        {r.m.length > 12 && <SearchBar placeholder="Name, work or city" value={find} onChange={setFind} />}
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
      {list.length === 0 && <Quiet>Nobody here by that name, work or city.</Quiet>}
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
        <ListHead art={<RoomArt room={r} />} title={r.name} tags={<RoleBadge role={roleIn(r)} />} line={`r/${r.id}`} />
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
            trailing={press('PEOPLE', () => go({ at: 'room', id: r.id, sub: 'people' }))}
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
            sub="Its events go too, and everyone is told."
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
  ['admin', 'Invite and remove members, edit the room, pin a post and create events.'],
  ['member', 'Post, reply, message anyone here, and come to events.'],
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
const answerExtras = (post: RoomPost, a: RoomAnswer, role?: Role): PostExtras => ({
  counts: false,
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
      <RoomPostItem p={p} open onReply={() => setReplying(true)} />
      <div className={RULED}>
        <Composer onClick={() => setReplying(true)}>Reply to {personOf(p.n).handle}</Composer>
      </div>
      {/* A reply to a reply lands on the same post: rooms have one level. */}
      <ReplyContext.Provider value={{ me, onReplied: (_post, body, _nsfw, media) => addAnswer(id, body, media) }}>
        {p.answers.map((a, i) => (
          <Reply key={a.id} post={recordOf(a)} divided={i < p.answers.length - 1} extras={answerExtras(p, a, shownRole(room, a.n))} />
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
