import type { ReactNode } from 'react';
import {
  Avatar, AvatarStack, BadgeButton, BadgeText, Button, ButtonPair, ButtonText, CompactIcon, ComposerRow, DateTile, HoverCard, Icon, OptionsMenu,
  PeekCounts, PersonPeek, Post, ReplyContext, RoomMark, SeatField, SectionLabel, StretchRow, Tag, useMessage, usePersonLink, UserMeta,
  type PanelRow, type PostExtras, type UserMetaSize, BODY_3A, BODY_4A, BODY_5A, TITLE_3, TITLE_4B,
} from '../ds';
import { Bookmark02Icon, Cancel01Icon, HideIcon, MessageAdd01Icon, PlusSignIcon, SalonOutlinedIcon } from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import {
  ME, personOf, picOf, ROOM_MAX,
  type House, type Role, type Room, type RoomEvent, type RoomInvite, type RoomPost, type SentInvite,
} from './roomsSeed';
import {
  acceptInvite, addAnswer, clock, dayNumber, declineInvite, folded, hidePost, invitedTo, isBlocked, leftIn, live, markPost, monthOf, num, onNow, orgOf,
  pinPost, removePost, roomBy, roomModal, rooms, runs, seatsLeft, short, showAnyway, sizeOf, useRoomsGo, walkIn, whenOf,
} from './roomsStore';
import { crowdOf, facesOf, RULED, recordOf, shownRole } from './roomsShared';

/** What the Rooms pages share: a room, a person, a salon, a call and a post,
 *  each drawn one way wherever it is listed. */

const ROLE = { owner: 'Owner', admin: 'Admin', member: 'Member' } as const;
export function RoleBadge({ role }: { role: Role }) {
  return <BadgeText tone={role === 'member' ? 'neutral' : 'primary'}>{ROLE[role]}</BadgeText>;
}

export function LiveTag() {
  return <Tag size="sm" tone="success" live>Live</Tag>;
}

/** Beside a room's role while one of its salons is on, invited or not. */
export function SalonTag({ room }: { room: Room }) {
  const on = rooms.use().events.some((e) => e.room === room.id && onNow(e));
  return on ? <Tag size="sm" tone="salon" live>Salon</Tag> : null;
}

export function RoomArt({ room, size }: { room: Room; size?: 40 | 64 | 88 }) {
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
  return (
    <div className="flex w-full items-center justify-between gap-[12px]">
      <BadgeText size="sm">{note}</BadgeText>
      {r.m.length > 1 && <span className="relative z-[1] flex"><AvatarStack size="sm" people={crowdOf(r)} /></span>}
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

/** Nobody writes to someone they blocked. */
export function MessageBadge({ n }: { n: string }) {
  const p = personOf(n);
  const message = useMessage({ name: n, handle: p.handle, avatar: p.avatar });
  if (isBlocked(rooms.use(), n)) return <BadgeText>Blocked</BadgeText>;
  return <BadgeButton label={`Message ${n}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />;
}

/** Someone, and their handle. Their name opens their profile when they have
 *  one. */
export function PersonHead({ n, tags, line, trailing, size = 'small' }: {
  n: string;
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
      name={n}
      tags={tags}
      detail={line ?? p.handle}
      trailing={trailing}
      onOpen={p.known ? open : undefined}
    />
  );
}

export function MemberRow({ x }: { x: { n: string; role: Role } }) {
  return (
    <div className="px-[16px] py-[8px]">
      <PersonHead
        n={x.n}
        tags={x.role === 'member' ? undefined : <RoleBadge role={x.role} />}
        trailing={x.n === ME ? undefined : <MessageBadge n={x.n} />}
      />
    </div>
  );
}

export function SentRow({ x }: { x: SentInvite }) {
  const s = rooms.use();
  return (
    <div className={'flex w-full px-[20px] py-[12px] ' + RULED}>
      <PersonHead
        size="big"
        n={x.to}
        line={`${roomBy(s, x.room)?.name ?? ''}, ${x.when.toLowerCase()}`}
        trailing={
          x.state === 'waiting' ? (
            <>
              <BadgeText tone="primary">Waiting</BadgeText>
              <OptionsMenu
                label={`Options for ${x.to}’s invite`}
                rows={[{ label: 'Revoke invite', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'revoke', id: x.id }) }]}
              />
            </>
          ) : (
            <BadgeText tone="success">Joined</BadgeText>
          )
        }
      />
    </div>
  );
}

/** An invite you were sent. */
export function InviteItem({ v }: { v: RoomInvite }) {
  const go = useRoomsGo();
  const r = v.room;
  return (
    <div className={'flex w-full flex-col items-start gap-[12px] p-[20px] ' + RULED}>
      <RoomMeta r={r} />
      <p className={'text-[var(--text-default-body)] ' + BODY_4A}>“{v.why}”</p>
      <RoomFoot r={r} note={`${v.by} put your name forward`} />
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

/** A call someone has open. */
export function HouseItem({ h }: { h: House }) {
  const go = useRoomsGo();
  const inside = live.use()?.id === h.id;
  return (
    <div className={'flex w-full flex-col items-start gap-[12px] p-[20px] ' + RULED}>
      <PersonHead
        size="big"
        n={h.host}
        tags={<LiveTag />}
        line={`${h.people} ${h.people === 1 ? 'person' : 'people'} in`}
        trailing={
          <Button
            tone="fill"
            onClick={() => {
              walkIn(h.id);
              go({ at: 'live' });
            }}
          >
            {inside ? 'GO BACK IN' : 'JOIN IN'}
          </Button>
        }
      />
      <p className={'text-[var(--text-default-heading)] ' + BODY_3A}>{h.title}</p>
      <BadgeText size="sm">{h.why}</BadgeText>
    </div>
  );
}

/** What stands at the end of a salon's row, and beside its name on its page. */
export function SalonState({ e }: { e: RoomEvent }) {
  if (e.off) return <Tag size="sm" tone="warning">Cancelled</Tag>;
  if (e.past) return <BadgeText>Past</BadgeText>;
  if (onNow(e)) return <LiveTag />;
  if (!invitedTo(e)) return <BadgeText>Not invited</BadgeText>;
  return e.mine ? <BadgeText tone="success">Going</BadgeText> : null;
}

export function EventItem({ e }: { e: RoomEvent }) {
  const go = useRoomsGo();
  const s = rooms.use();
  return (
    <StretchRow className="!items-start gap-[12px] px-[20px] py-[16px]">
      {onNow(e) ? <CompactIcon glyph={SalonOutlinedIcon} tile={40} tone="primary" /> : <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} />}
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <button
          type="button"
          data-part="open"
          onClick={() => go({ at: 'event', id: e.id })}
          className={'rb-hit-exempt text-left text-[var(--text-default-heading)] focus-visible:outline-none focus-visible:underline ' + TITLE_3}
        >
          {e.name}
        </button>
        <span className={'text-[var(--text-default-caption)] ' + BODY_5A}>
          {onNow(e) ? `On now, until ${clock(e.end)} (EST)` : `${clock(e.start)} to ${clock(e.end)} (EST)`}
        </span>
        <span className={'flex w-full items-center gap-[6px] text-[var(--text-default-placeholder)] ' + BODY_5A}>
          <span className="min-w-0 truncate">{orgOf(s, e)}</span>
          <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
          <span className="shrink-0">{num(e.going)} {e.past ? 'went' : onNow(e) ? 'in' : 'going'}</span>
        </span>
      </div>
      <SalonState e={e} />
    </StretchRow>
  );
}

/** A salon in its room's right column (owner's reference, 2026-12-23): its
 *  topic on a tint, then who is in and the way in. Yellow while it is on, blue
 *  before. */
export function SalonCard({ e }: { e: RoomEvent }) {
  const go = useRoomsGo();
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
          onClick={() => go({ at: 'event', id: e.id })}
          className={'rb-hit-exempt line-clamp-2 min-w-0 text-left text-[var(--text-default-heading)] focus-visible:underline focus-visible:outline-none ' + BODY_4A}
        >
          {e.name}
        </button>
      </div>
      <div
        className={
          'flex min-h-[48px] items-center gap-[6px] rounded-[12px] rounded-t-none px-[12px] py-[12px] ' +
          (on ? 'bg-[var(--surface-secondary-subtle)]' : 'bg-[var(--surface-neutral-subtle)]')
        }
      >
        {on && <Tag size="sm" tone="success-solid" live>Live</Tag>}
        <span className="relative z-[1] flex"><AvatarStack size="sm" people={faces} /></span>
        {more > 0 && <span className={'text-[var(--text-default-body)] ' + BODY_5A}>+{more}</span>}
        <span className="relative z-[1] ml-auto flex">
          {on ? (
            invitedTo(e) ? (
              <Button
                size="row"
                tone="fill"
                onClick={() => {
                  walkIn(e.id);
                  go({ at: 'live' });
                }}
              >
                {inside ? 'GO BACK IN' : 'JOIN IN'}
              </Button>
            ) : (
              <BadgeText tone="on-color">Not invited</BadgeText>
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
 *  role, Pin for whoever runs the room, and Yellow 100 behind a pinned one. */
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
  const toPost = () => go({ at: 'post', id: p.id, timeline });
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
        detail={<PosterName n={p.n} />}
        trailing={trailing}
      />
    ) : undefined,
    mark: pinned ? <BadgeText tone="on-color">Pinned</BadgeText> : undefined,
    rows,
    link: `${window.location.origin}/prototype#room-post-${p.id}`,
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
      <div className={pinned ? 'bg-[var(--surface-secondary-subtle-hover)]' : undefined}>
        <Post post={record} divided={divided} onOpen={open ? undefined : toPost} onReply={onReply} extras={extras} />
      </div>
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
