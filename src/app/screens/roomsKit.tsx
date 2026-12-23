import type { ReactNode } from 'react';
import {
  Avatar, BadgeButton, BadgeText, BannerInfo, Button, ComposerRow, DateTile, ListHead, OptionsMenu, PersonPeek, Post, ReplyContext, RoomMark, SeatField,
  SectionLabel, StretchRow, Tag, useMessage, usePersonLink,
  type PanelRow, type PostExtras, BODY_3A, BODY_4A, BODY_5A, TITLE_3, TITLE_4B,
} from '../ds';
import { Bookmark02Icon, Cancel01Icon, MessageAdd01Icon } from '../../assets/system-icons';
import { ME as VIEWER } from './appDemo';
import {
  ME, personOf, picOf, ROOM_MAX,
  type House, type Role, type Room, type RoomEvent, type RoomInvite, type RoomPost, type SentInvite,
} from './roomsSeed';
import {
  acceptInvite, addAnswer, clock, dayNumber, declineInvite, hidePost, live, markPost, monthOf, num, orgOf, pinPost,
  placesLeft, quietPerson, removePost, roomBy, roomModal, rooms, runs, sizeOf, useRoomsGo, walkIn,
} from './roomsStore';
import { RULED, recordOf, shownRole } from './roomsShared';

/** What the Rooms pages share: a room, a person, an event, a call and a post,
 *  each drawn one way wherever it is listed. */

const ROLE = { owner: 'Owner', admin: 'Admin', member: 'Member' } as const;
export function RoleBadge({ role }: { role: Role }) {
  return <BadgeText tone={role === 'member' ? 'neutral' : 'primary'}>{ROLE[role]}</BadgeText>;
}

export function LiveTag() {
  return <Tag size="sm" tone="success" live>Live</Tag>;
}

export function RoomArt({ room, size }: { room: Room; size?: 40 | 88 }) {
  return <RoomMark name={room.name} src={picOf(room.pic)} size={size} />;
}

/** The band a list is broken by: New, Earlier, Who's going. */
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

/** The meter and its line: "8 people", "103 places left". */
export function Seats({ room }: { room: Room }) {
  return (
    <>
      <SeatField taken={room.m.length} total={ROOM_MAX} />
      <p className="flex w-full items-center justify-between gap-[12px]">
        <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{sizeOf(room)}</span>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_4A}>{placesLeft(room)}</span>
      </p>
    </>
  );
}

export function MessageBadge({ n }: { n: string }) {
  const p = personOf(n);
  const message = useMessage({ name: n, handle: p.handle, avatar: p.avatar });
  return <BadgeButton label={`Message ${n}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />;
}

/** Someone, and what they do and where. Their name opens their profile when
 *  they have one. */
export function PersonHead({ n, tags, line, trailing }: { n: string; tags?: ReactNode; line?: ReactNode; trailing?: ReactNode }) {
  const p = personOf(n);
  const who = { name: n, handle: p.handle, avatar: p.avatar };
  const open = usePersonLink(who);
  const art = <Avatar name={p.avatar} person={n} size="lg" />;
  return (
    <ListHead
      art={p.known ? <PersonPeek who={who}>{art}</PersonPeek> : art}
      title={n}
      tags={tags}
      line={line ?? p.line}
      trailing={trailing}
      onOpen={p.known ? open : undefined}
    />
  );
}

export function SentRow({ x }: { x: SentInvite }) {
  const s = rooms.use();
  return (
    <div className={'flex w-full px-[20px] py-[12px] ' + RULED}>
      <PersonHead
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

/** An invite you were sent. `panel` is the right column's: no reason, no
 *  numbers, the two answers. */
export function InviteItem({ v, panel = false }: { v: RoomInvite; panel?: boolean }) {
  const go = useRoomsGo();
  const r = v.room;
  return (
    <div className={'flex w-full flex-col items-start gap-[12px] ' + (panel ? 'p-[16px] ' : 'p-[20px] ') + RULED}>
      <ListHead art={<RoomArt room={r} />} title={r.name} line={r.about} />
      {panel ? (
        <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>{v.by} put your name forward</p>
      ) : (
        <BannerInfo
          tone="subtle"
          parts={[
            `${v.by} put your name forward: “${v.why}”`,
            ...(v.expired ? [] : [' ', { link: `${sizeOf(r)} in, ${placesLeft(r).toLowerCase()}.` }]),
          ]}
        />
      )}
      {v.expired ? (
        <div className="flex w-full flex-wrap items-center gap-[8px]">
          <Tag size="sm" tone="warning">Invite expired</Tag>
          <span className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + BODY_5A}>The room filled up before you accepted.</span>
          <Button tone="neutral" onClick={() => declineInvite(r.id)}>CLEAR</Button>
        </div>
      ) : (
        <div className="flex items-center gap-[8px]">
          <Button tone="fill" onClick={() => acceptInvite(r.id) && go({ at: 'room', id: r.id })}>ACCEPT</Button>
          <Button tone="neutral" onClick={() => declineInvite(r.id)}>NOT NOW</Button>
        </div>
      )}
    </div>
  );
}

/** A call someone has open. */
export function HouseItem({ h, panel = false, short = false }: { h: House; panel?: boolean; short?: boolean }) {
  const go = useRoomsGo();
  const inside = live.use()?.id === h.id;
  const enter = (
    <Button
      tone={panel ? 'subtle' : 'fill'}
      onClick={() => {
        walkIn(h.id);
        go({ at: 'live' });
      }}
    >
      {inside ? 'GO BACK IN' : 'WALK IN'}
    </Button>
  );
  if (short) {
    return (
      <div className={'flex w-full p-[16px] ' + RULED}>
        <PersonHead n={h.host} line={h.title} trailing={enter} />
      </div>
    );
  }
  return (
    <div className={'flex w-full flex-col items-start gap-[12px] ' + (panel ? 'p-[16px] ' : 'p-[20px] ') + RULED}>
      <PersonHead
        n={h.host}
        tags={<LiveTag />}
        line={`${h.people} ${h.people === 1 ? 'person' : 'people'} in`}
        trailing={panel ? undefined : enter}
      />
      <p className={'text-[var(--text-default-heading)] ' + (panel ? BODY_4A : BODY_3A)}>{h.title}</p>
      {panel ? (
        <div className="flex w-full items-center justify-between gap-[12px]">
          <span className={'min-w-0 text-[var(--text-default-placeholder)] ' + BODY_5A}>{h.why}</span>
          {enter}
        </div>
      ) : (
        <BannerInfo tone="subtle" parts={[`${h.why}. Anyone can walk in.`]} />
      )}
    </div>
  );
}

export function EventItem({ e, panel = false }: { e: RoomEvent; panel?: boolean }) {
  const go = useRoomsGo();
  const s = rooms.use();
  return (
    <StretchRow className={'!items-start gap-[12px] py-[16px] ' + (panel ? 'px-[16px]' : 'px-[20px]')}>
      <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} />
      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <button
          type="button"
          data-part="open"
          onClick={() => go({ at: 'event', id: e.id })}
          className={'text-left text-[var(--text-default-heading)] focus-visible:outline-none focus-visible:underline ' + TITLE_3}
        >
          {e.name}
        </button>
        <span className={'text-[var(--text-default-caption)] ' + BODY_5A}>{clock(e.start)} to {clock(e.end)} (EST)</span>
        <span className={'flex w-full items-center gap-[6px] text-[var(--text-default-placeholder)] ' + BODY_5A}>
          <span className="min-w-0 truncate">{orgOf(s, e)}</span>
          <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
          <span className="shrink-0">{num(e.going)} going</span>
        </span>
      </div>
      {e.off ? (
        <Tag size="sm" tone="warning">Cancelled</Tag>
      ) : e.past ? (
        <BadgeText>Past</BadgeText>
      ) : e.mine ? (
        <BadgeText tone="success">Going</BadgeText>
      ) : null}
    </StretchRow>
  );
}
// --------------------------------------------------------------------- posts
/** The feed's `Post`, as a room has it: no like or echo counts, the author's
 *  role, Pin for whoever runs the room, and Yellow 100 behind a pinned one. */
export function RoomPostItem({ p, timeline = false, open = false, divided = true, onReply }: {
  p: RoomPost;
  /** Among posts from several rooms: says which, and nothing is pinned. */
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
  const toPost = () => go({ at: 'post', id: p.id, timeline });
  const away = () => {
    if (open) go({ at: 'room', id: p.room });
  };
  const rows: PanelRow[] =
    room && runs(room) ? [{ label: p.pin ? 'Unpin' : 'Pin to the top', glyph: Bookmark02Icon, onSelect: () => pinPost(p) }] : [];
  const extras: PostExtras = {
    counts: false,
    /* A phone has no room for the name, the role and Pinned on one line. */
    status: timeline || !role ? undefined : (
      <span className={pinned ? 'flex max-[480px]:hidden' : 'flex'}><RoleBadge role={role} /></span>
    ),
    place: timeline && room ? (
      <button
        type="button"
        onClick={() => go({ at: 'room', id: room.id })}
        className={'min-w-0 truncate text-[var(--text-default-subtle)] hover:underline ' + BODY_4A}
      >
        r/{room.id}
      </button>
    ) : undefined,
    mark: pinned ? <BadgeText tone="on-color">Pinned</BadgeText> : undefined,
    rows,
    link: `${window.location.origin}/prototype#room-post-${p.id}`,
    onToggle: (what, on) => markPost(p.id, what, on),
    onOutcome: (o) => {
      away();
      if (o === 'deleted') removePost(p.id);
      else if (o === 'hidden') hidePost(p.id, 'Post hidden. You won’t see it again.');
      else if (o === 'reported') hidePost(p.id, '');
      else {
        const did = { muted: 'muted', blocked: 'blocked', disavowed: 'disavowed' }[o];
        quietPerson(record.handle, `You ${did} ${record.handle}. Their posts won’t show in your rooms.`);
      }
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
