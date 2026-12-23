import {
  BadgeText, BannerInfo, Button, ButtonPair, ButtonText, EmptyState, IllustratedCard, InfoBanner, ModeDropdown, OptionsMenu, OverviewPanel, PageBar, Panel,
  PillBar, SearchBar, SeatField, SettingRow, StretchRow, SwitchButton, TipLines, BODY_4A, TITLE_3, type Glyph,
} from '../ds';
import {
  Calendar03Icon, Delete02Icon, MailOpenIcon, MenuLogoutIcon, Message01Icon, MessageMultiple02Icon, Notification01Icon,
  PlusSignIcon, RoomsOutlinedIcon, SalonOutlinedIcon, Setting03Icon, UserAdd02Icon,
} from '../../assets/system-icons';
import { NothingSent } from '../../assets/spot-illustrations';
import studioArt from '../../assets/app/architectural-studio.webp';
import { NothingMatches } from './searching';
import { ME, OWN_MAX, ROOM_MAX, type Room, type RoomPrefs } from './roomsSeed';
import {
  eventsOf, firstOf, heirsOf, isBlocked, leftIn, namesOf, num, onNow, originOf, ownedCount, owns, peopleOf, roomBy, roomModal, roomQuery, rooms, roomTabs, roleIn,
  runs, saidByMe, seatsLeft, setPref, shownPosts, toCome, sizeOf, startCreate, useRoomsGo,
} from './roomsStore';
import { InviteItem, Quiet, RoleBadge, RoomFoot, RoomMeta, RoomPostItem, SalonTag, SentRow } from './roomsKit';
import { ROOM_CARD, RULED } from './roomsShared';

const has = (q: string, ...words: string[]) => words.some((w) => w.toLowerCase().includes(q));

/** ROOMS / MANAGE / INVITES: the three pages that are lists of rooms. */

// --------------------------------------------------------------------- rooms
function RoomRowItem({ r }: { r: Room }) {
  const go = useRoomsGo();
  return (
    <StretchRow className="flex-col gap-[12px] p-[20px]">
      <RoomMeta r={r} onOpen={() => go({ at: 'room', id: r.id })} tags={<><RoleBadge role={roleIn(r)} /><SalonTag room={r} /></>} />
      <RoomFoot r={r} note={originOf(r)} />
    </StretchRow>
  );
}

export function RoomsHomeView() {
  const s = rooms.use();
  const tab = roomTabs.use().home;
  const q = roomQuery.use().trim().toLowerCase();
  if (s.rooms.length === 0) {
    return (
      <div className={ROOM_CARD}>
        <EmptyState
          kind="empty"
          title="You’re not in any rooms"
          body="Accept an invite, or create one and put the first names forward."
          action="CREATE A ROOM"
          glyph={PlusSignIcon}
          onAction={() => startCreate()}
        />
      </div>
    );
  }
  const bar = (
    <PageBar
      title="Rooms"
      trailing={
        <ModeDropdown
          label="Which rooms"
          value={tab}
          items={[
            { key: 'all', label: 'All Rooms' },
            { key: 'timeline', label: 'Timeline' },
            { key: 'yours', label: 'Your Rooms' },
          ]}
          onPick={(home) => {
            roomQuery.set('');
            roomTabs.set((t) => ({ ...t, home }));
          }}
        />
      }
    />
  );
  const nothing = <NothingMatches onClear={() => roomQuery.set('')} />;

  if (tab === 'timeline') {
    const posts = shownPosts(s).filter((p) => !isBlocked(s, p.n) && (!q || has(q, p.body, p.n, p.room, roomBy(s, p.room)?.name ?? '')));
    return (
      <div className={ROOM_CARD}>
        {bar}
        {posts.length === 0 && (q ? nothing : <Quiet>Nothing said in your rooms yet.</Quiet>)}
        {posts.map((p) => <RoomPostItem key={p.id} p={p} timeline />)}
        {posts.length > 0 && !q && (
          <div className="flex flex-col items-center gap-[8px] px-[20px] py-[32px] text-center">
            <p className={'text-[var(--text-default-heading)] ' + TITLE_3}>You’re all caught up</p>
            <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>That’s everything from your rooms this week.</p>
          </div>
        )}
      </div>
    );
  }

  const yours = tab === 'yours';
  const list = s.rooms.filter((r) => (!yours || owns(r)) && (!q || has(q, r.name, r.id, r.about)));
  const more = OWN_MAX - ownedCount(s);
  return (
    <div className={ROOM_CARD}>
      {bar}
      {list.map((r) => <RoomRowItem key={r.id} r={r} />)}
      {list.length === 0 &&
        (q ? nothing : (
          <EmptyState
            kind="empty"
            title="You haven’t created a room"
            body="Start one around something you keep wanting to talk about."
            action="CREATE A ROOM"
            glyph={PlusSignIcon}
            onAction={() => startCreate()}
          />
        ))}
      {yours && !q && list.length > 0 && (
        <div className="flex w-full flex-wrap items-center justify-between gap-[8px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
          <span className={'text-[var(--text-default-subtle)] ' + BODY_4A}>
            {more > 0 ? `You can create ${more} more.` : 'You’ve created all 11 you can.'}
          </span>
          {more > 0 && <ButtonText onClick={() => startCreate()}>Create a room</ButtonText>}
        </div>
      )}
    </div>
  );
}

const roomCount = (n: number) => `${num(n)} ${n === 1 ? 'room' : 'rooms'}`;
/** What a count is made of: the first few names, then how many more. */
const listed = (title: string, names: string[]) => (
  <TipLines title={title} lines={names.length === 0 ? ['None right now'] : [...names.slice(0, 4), ...(names.length > 4 ? [`and ${names.length - 4} more`] : [])]} />
);

function RoomsOverview() {
  const s = rooms.use();
  const go = useRoomsGo();
  const events = eventsOf(s);
  const waiting = s.invites.filter((v) => !v.expired);
  const now = events.filter(onNow);
  const soon = events.filter(toCome);
  const admin = s.rooms.filter((r) => roleIn(r) === 'admin').length;
  const plus = (n: number) => (n > 0 ? `+${num(n)}` : '0');
  const salons = () => {
    roomTabs.set((t) => ({ ...t, events: 'upcoming' }));
    go({ at: 'row', row: 'Salons' });
  };
  return (
    <OverviewPanel
      title="Overview"
      count={roomCount(s.rooms.length)}
      lead={[
        'You’re in ', { strong: roomCount(s.rooms.length) }, ' in total. You are owner of ', { strong: roomCount(ownedCount(s)) },
        ' and admin of ', { strong: `${roomCount(admin)}.` },
      ]}
      rows={[
        {
          label: 'Pending invites', dot: 'warning', tone: 'warning', count: plus(waiting.length), tip: listed('Pending invites', waiting.map((v) => v.room.name)),
          onOpen: () => {
            roomTabs.set((t) => ({ ...t, invites: 'received' }));
            go({ at: 'row', row: 'Invites' });
          },
        },
        { label: 'Ongoing salons', dot: 'secondary', tone: 'success', count: plus(now.length), tip: listed('Ongoing salons', now.map((e) => e.name)), onOpen: salons },
        { label: 'Upcoming salons', dot: 'warning', tone: 'warning', count: plus(soon.length), tip: listed('Upcoming salons', soon.map((e) => e.name)), onOpen: salons },
        {
          label: 'Open-house', dot: 'secondary', tone: 'success', count: plus(s.houses.length), tip: listed('Open-house', s.houses.map((h) => h.title)),
          onOpen: () => go({ at: 'row', row: 'Open-house' }),
        },
        { label: 'Discourses', dot: 'neutral', tone: 'neutral', count: plus(saidByMe(s)), tip: 'Your total contributions' },
      ]}
    />
  );
}

export function RoomsHomeAside({ search = true }: { search?: boolean }) {
  const any = rooms.use().rooms.length > 0;
  const q = roomQuery.use();
  return (
    <>
      {search && any && <SearchBar placeholder="Search your rooms" value={q} onChange={roomQuery.set} />}
      <RoomsOverview />
      {any && (
        <IllustratedCard
          variant="light"
          art={studioArt}
          artCrop={{ height: '100%', top: '0' }}
          title="Create a room"
          body="Start one around something you keep wanting to talk about, and put the first names forward."
          action="CREATE"
          onAction={() => startCreate()}
        />
      )}
    </>
  );
}

// ------------------------------------------------------------------- invites
export function RoomInvitesView() {
  const s = rooms.use();
  const tab = roomTabs.use().invites;
  const mine = s.rooms.filter(runs);
  const sent = s.sent.filter((x) => mine.some((r) => r.id === x.room));
  const open = mine.find((r) => leftIn(r) > 0);
  const invite = open && (() => roomModal.set({ k: 'invite', room: open.id }));
  return (
    <div className={ROOM_CARD}>
      <PageBar
        title="Invites"
        trailing={
          <ModeDropdown
            label="Which invites"
            value={tab}
            items={[{ key: 'received', label: 'Received' }, { key: 'sent', label: 'Sent' }]}
            onPick={(invites) => roomTabs.set((t) => ({ ...t, invites }))}
          />
        }
      />
      {tab === 'received' ? (
        s.invites.length > 0 ? (
          s.invites.map((v) => <InviteItem key={v.room.id} v={v} />)
        ) : (
          <EmptyState kind="empty" art={NothingSent} title="No invites waiting" body="When someone puts your name forward, it shows up here." />
        )
      ) : sent.length > 0 ? (
        <>
          {sent.map((x) => <SentRow key={x.id} x={x} />)}
          {invite && (
            <div className="border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
              <Button tone="fill" glyph={UserAdd02Icon} onClick={invite}>INVITE PEOPLE</Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          kind="empty"
          art={NothingSent}
          title="No invites sent"
          body="Invites to the rooms you run show up here."
          action={invite && 'INVITE PEOPLE'}
          onAction={invite}
        />
      )}
    </div>
  );
}

export function RoomInvitesAside() {
  const mine = rooms.use().rooms.filter(runs);
  return (
    <>
      <Panel title="Seats left" action={null} pad={0}>
        {mine.map((r) => (
          <div key={r.id} className={'flex w-full flex-col gap-[12px] p-[16px] ' + RULED}>
            <RoomMeta
              r={r}
              detail={`${leftIn(r)} of ${ROOM_MAX}`}
              trailing={
                leftIn(r) > 0
                  ? <Button tone="subtle" onClick={() => roomModal.set({ k: 'invite', room: r.id })}>INVITE</Button>
                  : <BadgeText>Full</BadgeText>
              }
            />
            <SeatField taken={r.m.length} total={ROOM_MAX} />
          </div>
        ))}
      </Panel>
      <InfoBanner
        title="An invite holds no seat"
        body="Invite as many people as you like. If the room fills before someone accepts, their invite expires."
      />
    </>
  );
}

// -------------------------------------------------------------------- manage
function ManageItem({ r }: { r: Room }) {
  const go = useRoomsGo();
  const s = rooms.use();
  const mine = owns(r);
  const heirs = heirsOf(r).map((x) => firstOf(x.n));
  const waiting = s.sent.filter((x) => x.room === r.id && x.state === 'waiting').length;
  return (
    <div className={'flex w-full flex-col gap-[12px] p-[20px] ' + RULED}>
      <RoomMeta
        r={r}
        onOpen={() => go({ at: 'room', id: r.id })}
        tags={<RoleBadge role={roleIn(r)} />}
        detail={`${sizeOf(r)}, ${seatsLeft(r).toLowerCase()}${waiting ? `, ${waiting} invited` : ''}`}
        trailing={
          <OptionsMenu
            label={`Options for ${r.name}`}
            rows={[
              { label: 'Open room', glyph: RoomsOutlinedIcon, onSelect: () => go({ at: 'room', id: r.id }) },
              { label: 'Room settings', glyph: Setting03Icon, onSelect: () => go({ at: 'room', id: r.id, sub: 'settings' }) },
              { label: 'Create a salon', glyph: SalonOutlinedIcon, onSelect: () => roomModal.set({ k: 'event', room: r.id }) },
              { label: 'Leave room', glyph: MenuLogoutIcon, danger: true, onSelect: () => roomModal.set({ k: 'leave', room: r.id }) },
              ...(mine ? [{ label: 'Delete room', glyph: Delete02Icon, danger: true, onSelect: () => roomModal.set({ k: 'delete', room: r.id }) }] : []),
            ]}
          />
        }
      />
      <SeatField taken={r.m.length} total={ROOM_MAX} />
      <BannerInfo
        parts={
          !mine
            ? [{ link: peopleOf(r)[0]?.n ?? ME }, ' owns it. You invite, remove and create salons.']
            : heirs.length > 0
              ? [{ link: namesOf(heirs) }, ' can take over if you leave.']
              : ['Nobody can take over yet. If you leave, the room is deleted.']
        }
      />
      <ButtonPair
        quiet={[
          { label: 'MEMBERS', onClick: () => go({ at: 'room', id: r.id, sub: 'people' }) },
          { label: 'EDIT', onClick: () => roomModal.set({ k: 'edit', room: r.id }) },
        ]}
        main={leftIn(r) > 0 ? { label: 'INVITE', onClick: () => roomModal.set({ k: 'invite', room: r.id }) } : null}
      />
    </div>
  );
}

export function RoomsManageView() {
  const mine = rooms.use().rooms.filter(runs);
  return (
    <div className={ROOM_CARD}>
      {mine.length > 0 && <PageBar title="Manage" trailing={null} />}
      {mine.map((r) => <ManageItem key={r.id} r={r} />)}
      {mine.length === 0 && (
        <EmptyState
          kind="empty"
          title="Nothing to manage yet"
          body="Rooms you run will be listed here."
          action="CREATE A ROOM"
          glyph={PlusSignIcon}
          onAction={() => startCreate()}
        />
      )}
    </div>
  );
}

const PREFS: { key: keyof RoomPrefs; glyph: Glyph; title: string; sub: string }[] = [
  { key: 'invites', glyph: MailOpenIcon, title: 'Room invites', sub: 'Let people put your name forward.' },
  { key: 'dms', glyph: Message01Icon, title: 'Direct messages', sub: 'From anyone you share a room with.' },
  { key: 'posts', glyph: Notification01Icon, title: 'New posts', sub: 'In rooms you haven’t muted.' },
  { key: 'replies', glyph: MessageMultiple02Icon, title: 'Replies', sub: 'When someone answers you.' },
  { key: 'reminders', glyph: Calendar03Icon, title: 'Salon reminders', sub: 'An hour before it starts.' },
];

export function RoomsManageAside() {
  const s = rooms.use();
  const owned = ownedCount(s);
  return (
    <>
      <Panel title="Rooms you’ve created" action={null} pad={0}>
        <div className="flex flex-col gap-[12px] p-[16px]">
          <PillBar
            parts={Array.from({ length: OWN_MAX }, (_, i) => ({
              value: 1,
              color: i < owned ? 'var(--surface-primary-default)' : 'var(--surface-primary-subtle-hover)',
            }))}
          />
          <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>
            {owned} of {OWN_MAX}. Leaving or deleting one frees its spot.
          </p>
        </div>
      </Panel>
      <Panel title="For all your rooms" action={null} pad={0}>
        <div className="overflow-hidden rounded-b-[16px]">
          {PREFS.map((p, i) => (
            <SettingRow
              key={p.key}
              glyph={p.glyph}
              title={p.title}
              sub={p.sub}
              last={i === PREFS.length - 1}
              trailing={<SwitchButton on={s.prefs[p.key]} label={p.title} onChange={(on) => setPref(p.key, on)} />}
            />
          ))}
        </div>
      </Panel>
    </>
  );
}
