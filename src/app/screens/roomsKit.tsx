import { useState, type ReactNode } from 'react';
import {
  Avatar, AvatarStack, BadgeButton, BadgeText, BannerInfo, Button, ButtonPair, ButtonText, CompactIcon, ComposeReply, ComposerRow, DateTile, HoverCard, Icon, NowTile, OptionsMenu,
  PeekCounts, PersonPeek, Post, ReplyContext, RoomBar, RoomMark, SeatField, SectionLabel, StretchRow, Tag, useFollowing, useMessage, usePersonLink, UserMeta,
  type PanelRow, type PostExtras, type PostRecord, type UserMetaSize, BODY_4A, BODY_5A, TITLE_3, TITLE_4B,
} from '../ds';
import {
  Bookmark02Icon, Cancel01Icon, Flag02Icon, HideIcon, MessageAdd01Icon, PlusSignIcon, RoomsOutlinedIcon, SalonOutlinedIcon,
  UserAccountIcon, UserAdd02Icon, UserCheck02Icon, UserRemove02Icon,
} from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import {
  hourOf, ME, personOf, picOf, ROOM_MAX,
  type House, type Role, type Room, type RoomEvent, type RoomInvite, type RoomMember, type RoomPost, type SentInvite,
} from './roomsSeed';
import {
  acceptInvite, addAnswer, clapHouse, clapPost, clock, commentOnHouse, dayNumber, declineInvite, folded, hidePost, houseLink, houseOpen, invitedTo, isBlocked, leftIn, live, markHouse, markPost, monthOf, mayRemove, num, onNow, orgOf, owns,
  pinPost, removePost, roomBy, roomModal, rooms, runs, runsEvent, seatsLeft, short, showAnyway, sizeOf, startedLine, useRoomsGo, whenOf,
} from './roomsStore';
import { crowdOf, facesOf, houseRecord, knownIn, RULED, recordOf, shownRole, useEnterCall, useNow } from './roomsShared';

/** What the Rooms pages share: a room, a person, a salon, a call and a post,
 *  each drawn one way wherever it is listed. */

const ROLE = { owner: 'Owner', admin: 'Admin', member: 'Member' } as const;
export function RoleBadge({ role }: { role: Role }) {
  return <BadgeText tone={role === 'member' ? 'neutral' : 'primary'}>{ROLE[role]}</BadgeText>;
}

export function LiveTag() {
  return <Tag size="sm" tone="success" live>Live</Tag>;
}

/** An Open-house's LIVE is the light green one above; a salon's is this. */
export function SalonLive() {
  return <Tag size="sm" tone="success-solid" live>Live</Tag>;
}

/** On a room while one of its salons is on, invited or not. */
export function SalonTag({ room }: { room: Room }) {
  return rooms.use().events.some((e) => e.room === room.id && onNow(e)) ? <SalonLive /> : null;
}

export function RoomArt({ room, size }: { room: Room; size?: 20 | 40 | 64 | 88 }) {
  return <RoomMark name={room.name} src={picOf(room.pic)} size={size} />;
}

/** The way into a room from its hover card: a room you're in opens, one you're
 *  invited to offers ACCEPT. */
function RoomCardBody({ r, onClose }: { r: Room; onClose: () => void }) {
  const go = useRoomsGo();
  const s = rooms.use();
  const inside = Boolean(roomBy(s, r.id));
  const banner = picOf(r.bn);
  const said = r.said + s.posts.filter((p) => p.room === r.id && /^w/.test(p.id)).length;
  const open = () => {
    onClose();
    if (inside) go({ at: 'room', id: r.id });
  };
  return (
    <>
      <div className="relative h-[96px] w-full overflow-hidden bg-[var(--surface-primary-subtle)]">
        {banner && <img src={banner} alt="" className="size-full object-cover" />}
      </div>
      <div className="relative flex w-full flex-col gap-[12px] px-[16px] pb-[16px]">
        <div className="flex h-[44px] items-start justify-end gap-[8px] pt-[12px]">
          <span className="absolute left-[16px] top-[-32px] flex"><RoomArt room={r} size={64} /></span>
          {inside && runs(r) && leftIn(r) > 0 && (
            <BadgeButton
              size="sm"
              label={`Invite someone to ${r.name}`}
              glyph={PlusSignIcon}
              onClick={() => {
                onClose();
                roomModal.set({ k: 'invite', room: r.id });
              }}
            />
          )}
          {inside ? (
            <Button
              size="sm"
              tone="quiet"
              onClick={() => {
                onClose();
                roomModal.set({ k: 'leave', room: r.id });
              }}
            >
              LEAVE ROOM
            </Button>
          ) : (
            <Button
              size="sm"
              tone="fill"
              onClick={() => {
                onClose();
                if (acceptInvite(r.id)) go({ at: 'room', id: r.id });
              }}
            >
              ACCEPT INVITE
            </Button>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-[2px]">
          {inside ? (
            <button type="button" onClick={open} className={'max-w-full self-start truncate text-left text-[var(--text-default-heading)] hover:underline ' + TITLE_3}>
              {r.name}
            </button>
          ) : (
            <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_3}>{r.name}</span>
          )}
          <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>r/{r.id}</span>
        </div>
        {r.about && <p className={'line-clamp-3 text-[var(--text-default-body)] ' + BODY_4A}>{r.about}</p>}
        <PeekCounts
          stacked
          items={[
            [String(r.m.length), r.m.length === 1 ? 'Member' : 'Members'],
            [short(said), 'Discourses'],
            [String(r.held), r.held === 1 ? 'Salon' : 'Salons'],
          ]}
        />
      </div>
    </>
  );
}

/** ROOM PEEK: the profile's hover card, for a room. */
export function RoomPeek({ room, fill = false, children }: { room: Room; fill?: boolean; children: ReactNode }) {
  return (
    <HoverCard fill={fill} label={`${room.name}, at a glance`} card={(close) => <RoomCardBody r={room} onClose={close} />}>
      {children}
    </HoverCard>
  );
}

/** A room in a list: its picture, name and handle, and its card on hover. In a
 *  `StretchRow` the whole row answers to the hover, as it does to a press. */
export function RoomMeta({ r, tags, detail, trailing, onOpen }: {
  r: Room;
  tags?: ReactNode;
  detail?: ReactNode;
  trailing?: ReactNode;
  onOpen?: () => void;
}) {
  return (
    <UserMeta
      art={<RoomArt room={r} />}
      name={r.name}
      tags={tags}
      detail={detail ?? `r/${r.id}`}
      trailing={trailing}
      onOpen={onOpen}
      open
      peek={(inside) => <RoomPeek room={r} fill>{inside}</RoomPeek>}
    />
  );
}

/** Under it: how you came to be here on the left, who else is on the right. */
export function RoomFoot({ r, note }: { r: Room; note: string }) {
  const faces = crowdOf(r);
  const more = Math.max(0, faces.length - 3);
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-[12px]">
      <BadgeText size="sm">{note}</BadgeText>
      {faces.length > 0 && (
        <span className="relative z-[1] flex shrink-0 items-center gap-[4px]">
          <AvatarStack size="sm" people={faces} more={more} />
          {more > 0 && <span className={'text-[var(--icons-disabled-default)] ' + BODY_5A}>and others</span>}
        </span>
      )}
    </div>
  );
}

/** The band a list is broken by: Upcoming, Hosted by. */
export function Band({ children }: { children: string }) {
  return (
    <div className="border-b border-[var(--border-neutral-default)] px-[20px] py-[12px]">
      <SectionLabel>{children.toUpperCase()}</SectionLabel>
    </div>
  );
}

export function Quiet({ children }: { children: ReactNode }) {
  return <p className={'px-[20px] py-[32px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>{children}</p>;
}

/** "8 members", "103 seats left", and over them a dot a seat. The dots are for
 *  whoever fills the seats: an owner or an admin. */
export function Seats({ room }: { room: Room }) {
  return (
    <>
      {runs(room) && <SeatField taken={room.m.length} total={ROOM_MAX} />}
      <p className="flex w-full items-center justify-between gap-[12px]">
        <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{sizeOf(room)}</span>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_4A}>{seatsLeft(room)}</span>
      </p>
    </>
  );
}

/** What you can do about someone in a room. Nobody writes to someone they
 *  blocked. Only the owner makes admins; only whoever runs it removes. */
function MemberMenu({ r, x }: { r: Room; x: RoomMember }) {
  const p = personOf(x.n);
  const message = useMessage({ name: x.n, handle: p.handle, avatar: p.avatar });
  const [following, setFollowing] = useFollowing(p.handle);
  const blocked = isBlocked(rooms.use(), x.n);
  const rows: PanelRow[] = [];
  if (!blocked) {
    if (message) rows.push({ label: 'Message', glyph: MessageAdd01Icon, onSelect: message });
    rows.push(following
      ? { label: 'Following', glyph: UserCheck02Icon, onSelect: () => roomModal.set({ k: 'unfollow', n: x.n }) }
      : { label: 'Follow', glyph: UserAdd02Icon, onSelect: () => setFollowing(true) });
  }
  if (owns(r)) {
    rows.push(x.role === 'member'
      ? { label: 'Make admin', glyph: UserAccountIcon, onSelect: () => roomModal.set({ k: 'promote', room: r.id, n: x.n }) }
      : { label: 'Remove as admin', glyph: UserAccountIcon, onSelect: () => roomModal.set({ k: 'demote', room: r.id, n: x.n }) });
  }
  rows.push({ label: 'Report', glyph: Flag02Icon, danger: true, onSelect: () => roomModal.set({ k: 'report', n: x.n }) });
  if (mayRemove(r, x)) {
    rows.push({ label: 'Remove member', glyph: UserRemove02Icon, danger: true, onSelect: () => roomModal.set({ k: 'kick', room: r.id, n: x.n }) });
  }
  return (
    <>
      {blocked && <BadgeText>Blocked</BadgeText>}
      <OptionsMenu badge="subtle" float label={`Options for ${x.n}`} rows={rows} />
    </>
  );
}

/** Someone, and their handle. Their name opens their profile when they have
 *  one. */
export function PersonHead({ n, name = n, tags, line, trailing, size = 'small', onOpen }: {
  n: string;
  /** How it is written here: Anya K. */
  name?: string;
  /** What the name does instead of opening their profile. */
  onOpen?: () => void;
  tags?: ReactNode;
  line?: ReactNode;
  trailing?: ReactNode;
  size?: UserMetaSize;
}) {
  const p = personOf(n);
  const who = { name: n, handle: p.handle, avatar: p.avatar };
  const open = usePersonLink(who);
  const art = <Avatar name={p.avatar} person={n} size="lg" />;
  return (
    <UserMeta
      size={size}
      art={p.known ? <PersonPeek who={who}>{art}</PersonPeek> : art}
      name={name}
      tags={tags}
      detail={line ?? p.handle}
      trailing={trailing}
      onOpen={onOpen ?? (p.known ? open : undefined)}
    />
  );
}

/** `page`: on the members page, where the gutter is 20 and rows are ruled. */
export function MemberRow({ r, x, page = false }: { r: Room; x: RoomMember; page?: boolean }) {
  return (
    <div className={page ? 'flex w-full px-[20px] py-[12px] ' + RULED : 'px-[16px] py-[8px]'}>
      <PersonHead
        n={x.n}
        tags={
          <>
            {x.role !== 'member' && <RoleBadge role={x.role} />}
            {x.n === ME && <BadgeText>You</BadgeText>}
          </>
        }
        trailing={x.n === ME ? undefined : <MemberMenu r={r} x={x} />}
      />
    </div>
  );
}

/** An invite you sent. Under the name, the room it is for, or when it went if
 *  the list is one room's already. */
export function SentRow({ x, here = false }: { x: SentInvite; here?: boolean }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const rows: PanelRow[] = [
    ...(here ? [] : [{ label: 'Open room', glyph: RoomsOutlinedIcon, onSelect: () => go({ at: 'room', id: x.room }) }]),
    ...(x.state === 'waiting'
      ? [{ label: 'Revoke invite', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'revoke', id: x.id }) }]
      : []),
  ];
  return (
    <div className={'flex w-full px-[20px] py-[12px] ' + RULED}>
      <PersonHead
        size="big"
        n={x.to}
        line={here ? `Invited ${x.when.toLowerCase()}` : <span className="flex pt-[2px]"><BadgeText tone="primary">{roomBy(s, x.room)?.name}</BadgeText></span>}
        trailing={<OptionsMenu label={`Options for ${x.to}’s invite`} rows={rows} />}
      />
    </div>
  );
}

/** An invite you were sent. */
export function InviteItem({ v }: { v: RoomInvite }) {
  const go = useRoomsGo();
  const r = v.room;
  const known = knownIn(r);
  const more = known.length > 3;
  return (
    <div className={'flex w-full flex-col items-start gap-[12px] p-[20px] ' + RULED}>
      <RoomMeta r={r} />
      <BadgeText size="sm">{v.by} invited you</BadgeText>
      <BannerInfo
        parts={[r.about]}
        foot={
          <span className="flex items-center gap-[8px]">
            <AvatarStack size="sm" people={known.length > 0 ? facesOf(known) : crowdOf(r)} />
            <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>
              {known.length === 0 ? sizeOf(r) : known.length === 1 ? '1 person you know' : `${more ? '3+' : known.length} people you know`}
            </span>
          </span>
        }
      />
      {v.expired ? (
        <div className="flex w-full flex-wrap items-center gap-[8px]">
          <Tag size="sm" tone="warning">Invite expired</Tag>
          <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + BODY_5A}>The room filled up before you accepted.</span>
          <Button size="row" tone="quiet" onClick={() => declineInvite(r.id)}>CLEAR</Button>
        </div>
      ) : (
        <ButtonPair
          quiet={{ label: 'NOT NOW', onClick: () => declineInvite(r.id) }}
          main={{ label: 'ACCEPT', onClick: () => acceptInvite(r.id) && go({ at: 'room', id: r.id }) }}
        />
      )}
    </div>
  );
}

/** An Open-house's clap, comment, thumbs down, save and share. */
export function HouseBar({ h, post, onReply }: { h: House; post: PostRecord; onReply: () => void }) {
  return (
    <RoomBar
      post={post}
      extras={{
        onClap: () => clapHouse(h.id),
        onToggle: (what, on) => {
          if (what === 'disliked' || what === 'bookmarked') markHouse(h.id, what, on);
        },
      }}
      onReply={onReply}
      share={{ link: `https://${houseLink(h.id)}`, title: `${h.host}’s Open-house on Relethe`, what: 'Open-house' }}
    />
  );
}

/** A comment on one, which is a line in its chat. */
export function HouseReply({ h, post, onClose }: { h: House; post: PostRecord; onClose: () => void }) {
  return <ComposeReply open plain post={post} me={{ ...VIEWER, verified: true }} onClose={onClose} onPost={(text) => commentOnHouse(h.id, text.trim())} />;
}

/** An Open-house someone has running (owner, 2026-12-24): what it is about, the
 *  way in beside its host, and how long it has been on; then a post's actions. The
 *  item opens it; while you're in, its button takes you to the widget. */
export function HouseItem({ h }: { h: House }) {
  const enter = useEnterCall();
  const now = useNow();
  const l = live.use();
  const inside = l?.id === h.id && l.phase !== 'ended';
  const [writing, setWriting] = useState(false);
  const modal = roomModal.use();
  const post = houseRecord(h, now);
  const open = () => roomModal.set({ k: 'openHouse', id: h.id });
  return (
    <div
      className={'row-glare flex w-full cursor-pointer flex-col items-start gap-[12px] p-[20px] ' + RULED}
      onClick={(e) => {
        const t = e.target as Element;
        if (e.currentTarget.contains(t) && !t.closest('button, a')) open();
      }}
    >
      <PersonHead
        size="big"
        n={h.host}
        name={h.host.replace(/ (\S)\S*$/, ' $1.')}
        tags={<LiveTag />}
        line={<span className="text-[var(--text-primary-default)]">{`${h.people} ${h.people === 1 ? 'person' : 'people'} in`}</span>}
        trailing={<Button size="row" tone={inside ? 'success-subtle' : 'outline'} onClick={() => (inside ? houseOpen.set(true) : enter(h.id, false))}>{inside ? 'YOU’RE IN' : 'JOIN IN'}</Button>}
      />
      <div className="flex w-full flex-col gap-[4px] rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px]">
        <button type="button" onClick={open} className={'rb-hit-exempt text-left text-[var(--text-default-heading)] ' + BODY_4A}>{h.title}</button>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{startedLine(hourOf(h.at), h.at, now, false)}</span>
      </div>
      {/* It holds its own claps, so it starts over once the pop-up closes. */}
      <HouseBar key={String(modal?.k === 'openHouse')} h={h} post={post} onReply={() => setWriting(true)} />
      {writing && <HouseReply h={h} post={post} onClose={() => setWriting(false)} />}
    </div>
  );
}

/** What stands at the end of a salon's row. Whoever runs it is hosting;
 *  everyone else invited is attending, until they say they can't. */
export function SalonState({ e }: { e: RoomEvent }) {
  if (e.off) return <Tag size="sm" tone="warning">Cancelled</Tag>;
  if (e.past) return <Tag size="sm" tone="neutral">Past</Tag>;
  if (onNow(e)) return <SalonLive />;
  if (runsEvent(e)) return <Tag size="sm" tone="primary">Hosting</Tag>;
  if (!invitedTo(e)) return <Tag size="sm" tone="neutral">Not invited</Tag>;
  return e.mine ? <Tag size="sm" tone="warning">Attending</Tag> : <Tag size="sm" tone="neutral">Not attending</Tag>;
}

export function EventItem({ e }: { e: RoomEvent }) {
  const s = rooms.use();
  const now = useNow();
  const on = onNow(e);
  const l = live.use();
  const inside = l?.id === e.id && l.phase !== 'ended' && l.phase !== 'failed';
  return (
    <StretchRow className="!items-start gap-[12px] px-[20px] py-[16px]">
      {on ? <NowTile inside={inside} /> : <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} />}
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <button
          type="button"
          data-part="open"
          onClick={() => roomModal.set({ k: 'salon', id: e.id })}
          className={'rb-hit-exempt text-left text-[var(--text-default-heading)] focus-visible:outline-none focus-visible:underline ' + TITLE_3}
        >
          {e.name}
        </button>
        <span className={'text-[var(--text-default-caption)] ' + BODY_5A}>
          {on ? startedLine(e.start, e.at ?? now, now) : `${clock(e.start)} to ${clock(e.end)} (EST)`}
        </span>
        <span className={'flex w-full items-center gap-[6px] text-[var(--text-default-placeholder)] ' + BODY_5A}>
          <span className="min-w-0 truncate text-[var(--text-primary-default)]">{orgOf(s, e)}</span>
          <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
          <span className="shrink-0">{num(e.going)} {e.past ? 'went' : on ? 'in' : 'going'}</span>
        </span>
      </div>
      <SalonState e={e} />
    </StretchRow>
  );
}

/** A salon in its room's right column (owner's reference, 2026-12-23): its
 *  topic on a tint, then who is in and the way in on Yellow 50. The topic is
 *  Yellow 100 while it is on, Blue 100 before. */
export function SalonCard({ e }: { e: RoomEvent }) {
  const enter = useEnterCall();
  const on = onNow(e);
  const inside = live.use()?.id === e.id;
  const faces = facesOf(e.list.length > 0 ? e.list : [e.by]);
  const more = e.going - Math.min(3, faces.length);
  return (
    <div className="relative flex w-full flex-col gap-px [&_[data-part=open]]:before:absolute [&_[data-part=open]]:before:inset-0 [&_[data-part=open]]:before:content-['']">
      <div
        className={
          'flex items-center gap-[8px] rounded-t-[12px] px-[12px] py-[16px] ' +
          (on ? 'bg-[var(--surface-secondary-subtle-hover)]' : 'bg-[var(--surface-primary-subtle-hover)]')
        }
      >
        <span
          className={
            'grid size-[32px] shrink-0 place-items-center rounded-[4px] ' +
            (on
              ? 'bg-[var(--color-yellow-400)] text-[var(--icons-primary-default)]'
              : 'bg-[var(--surface-neutral-subtle)] text-[var(--icons-neutral-default)]')
          }
        >
          <Icon as={SalonOutlinedIcon} size={16} />
        </span>
        <button
          type="button"
          data-part="open"
          onClick={() => roomModal.set({ k: 'salon', id: e.id })}
          className={'rb-hit-exempt line-clamp-2 min-w-0 text-left text-[var(--text-default-heading)] focus-visible:underline focus-visible:outline-none ' + BODY_4A}
        >
          {e.name}
        </button>
      </div>
      <div
        className="flex min-h-[48px] items-center gap-[6px] rounded-b-[12px] bg-[var(--surface-secondary-subtle)] px-[12px] py-[12px]"
      >
        {on && <SalonLive />}
        <span className="relative z-[1] flex"><AvatarStack size="sm" people={faces} more={more} moreTone="on-color" /></span>
        <span className="relative z-[1] ml-auto flex">
          {on ? (
            invitedTo(e) ? (
              <Button
                size="row"
                tone={inside ? 'success-subtle' : 'fill'}
                onClick={() => (inside ? houseOpen.set(true) : enter(e.id, true))}
              >
                {inside ? 'YOU’RE IN' : 'JOIN IN'}
              </Button>
            ) : (
              <Button size="row" tone="fill-off" disabled>JOIN IN</Button>
            )
          ) : (
            <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{whenOf(e)}</span>
          )}
        </span>
      </div>
    </div>
  );
}
// --------------------------------------------------------------------- posts
/** Where something said by someone you blocked stands. The rest of the thread
 *  stays as it was, and showing one thing shows that thing alone. */
export function Hidden({ id, what, divided = true }: { id: string; what: 'post' | 'comment'; divided?: boolean }) {
  return (
    <div className={'flex w-full items-center gap-[12px] px-[20px] py-[16px] ' + (divided ? 'border-b border-[var(--border-neutral-default)]' : '')}>
      <CompactIcon glyph={HideIcon} tile={32} tone="neutral" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={'text-[var(--text-default-caption)] ' + TITLE_4B}>Hidden {what}</span>
        <span className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>This {what} is from someone you’ve blocked.</span>
      </span>
      <ButtonText onClick={() => showAnyway(id)}>Show {what}</ButtonText>
    </div>
  );
}

function PosterName({ n }: { n: string }) {
  const p = personOf(n);
  const who = { name: n, handle: p.handle, avatar: p.avatar };
  const open = usePersonLink(who);
  if (!p.known || !open) return <>{n}</>;
  return (
    <PersonPeek who={who} inline>
      <button type="button" onClick={open} className={'rb-hit-exempt hover:underline ' + BODY_4A}>{n}</button>
    </PersonPeek>
  );
}

/** The feed's `Post`, as a room has it: a room's own actions, the author's
 *  role, and Pin for whoever runs the room. A pinned one says so and is
 *  otherwise like the rest (owner, 2026-12-24). */
export function RoomPostItem({ p, timeline = false, open = false, divided = true, onReply }: {
  p: RoomPost;
  /** Among posts from several rooms: the room introduces it, and nothing is
   *  pinned. */
  timeline?: boolean;
  /** On its own page already. */
  open?: boolean;
  divided?: boolean;
  onReply?: () => void;
}) {
  const go = useRoomsGo();
  const s = rooms.use();
  const room = roomBy(s, p.room);
  const record = recordOf(p);
  const role = shownRole(room, p.n);
  const pinned = Boolean(p.pin && !timeline);
  if (folded(s, p)) return <Hidden id={p.id} what="post" divided={divided} />;
  const toPost = () => go(timeline ? { at: 'post', id: p.id } : { at: 'room', id: p.room, post: p.id });
  const away = () => {
    if (open) go({ at: 'room', id: p.room });
  };
  const rows: PanelRow[] =
    room && runs(room) ? [{ label: p.pin ? 'Unpin' : 'Pin to the top', glyph: Bookmark02Icon, onSelect: () => pinPost(p) }] : [];
  const extras: PostExtras = {
    room: { tags: p.tags, still: isBlocked(s, p.n) },
    /* A phone has no room for the name, the role and Pinned on one line. */
    status: role && <span className={pinned ? 'flex max-[480px]:hidden' : 'flex'}><RoleBadge role={role} /></span>,
    head: timeline && room ? (trailing) => (
      <UserMeta
        size="small"
        art={<RoomPeek room={room}><RoomArt room={room} /></RoomPeek>}
        name={`r/${room.id}`}
        onOpen={() => go({ at: 'room', id: room.id })}
        time={p.t}
        detail={
          <span className="flex items-center gap-[4px]">
            <Avatar name={personOf(p.n).avatar} person={p.n} size="xs" />
            <PosterName n={p.n} />
          </span>
        }
        trailing={trailing}
      />
    ) : undefined,
    mark: pinned ? <BadgeText>Pinned</BadgeText> : undefined,
    rows,
    link: `${window.location.origin}/prototype#room-post-${p.id}`,
    onClap: () => clapPost(p.id),
    onToggle: (what, on) => markPost(p.id, what, on),
    onOutcome: (o) => {
      away();
      if (o === 'deleted') removePost(p.id);
      else hidePost(p.id, o === 'hidden' ? 'Post hidden. You won’t see it again.' : '');
    },
  };
  return (
    <ReplyContext.Provider
      value={{
        me: { ...VIEWER, verified: true },
        onReplied: (_post, body, _nsfw, media) => {
          addAnswer(p.id, body, media);
          toPost();
        },
      }}
    >
      <Post post={record} divided={divided} onOpen={open ? undefined : toPost} onReply={onReply} extras={extras} />
    </ReplyContext.Provider>
  );
}
export function Composer({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <ComposerRow name={ME} avatar={VIEWER.avatar} onClick={onClick}>
      {children}
    </ComposerRow>
  );
}
