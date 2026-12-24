import {
  BadgeText, BannerInfo, Button, CompactIcon, copyText, DateTile, EmptyState, IllustratedCard, InfoBanner, ModeDropdown, OptionsMenu, PageBar, SettingsBar, Tag, toast,
  type Glyph, type PanelRow, BODY_3A, BODY_4A, TITLE_1,
} from '../ds';
import {
  Cancel01Icon, Clock03Icon, CopyIcon, Edit02Icon, GlobalIcon, SalonOutlinedIcon, Tick02Icon, UserAdd02Icon, UserMultipleIcon,
} from '../../assets/system-icons';
import cafeArt from '../../assets/app/cafe-illustration.webp';
import { NoUpcoming } from '../../assets/spot-illustrations';
import { ME } from './roomsSeed';
import {
  clock, dayNumber, dayOf, dropCo, eventsOf, firstOf, invitedTo, live, monthOf, num, onNow, orgOf, roomBy, roomModal, rooms, roomTabs, runs, runsEvent, salonLink, startSalon,
  toggleGoing, useRoomsGo, walkIn,
} from './roomsStore';
import { Band, EventItem, PersonHead, SalonState } from './roomsKit';
import { ROOM_CARD, RULED } from './roomsShared';

/** SALONS: what your rooms have on and coming, and one salon on its own page.
 *  The code says event, the product term. */

/** Opens the form on the first room you run, if you run one. */
function usePlan() {
  const mine = rooms.use().rooms.filter(runs);
  return mine.length > 0 ? () => roomModal.set({ k: 'event', room: mine[0].id, pick: true }) : undefined;
}

export function RoomEventsView() {
  const s = rooms.use();
  const tab = roomTabs.use().events;
  const plan = usePlan();
  const list = eventsOf(s).filter((e) => Boolean(e.past) === (tab === 'past'));
  const now = list.filter(onNow);
  const rest = list.filter((e) => !onNow(e));
  return (
    <div className={ROOM_CARD}>
      <PageBar
        title="Salons"
        trailing={
          <ModeDropdown
            label="Which salons"
            value={tab}
            items={[{ key: 'upcoming', label: 'Upcoming' }, { key: 'past', label: 'Past' }]}
            onPick={(events) => roomTabs.set((t) => ({ ...t, events }))}
          />
        }
      />
      {now.length > 0 && <Band>Ongoing</Band>}
      {now.map((e) => <EventItem key={e.id} e={e} />)}
      {now.length > 0 && rest.length > 0 && <Band>Upcoming</Band>}
      {rest.map((e) => <EventItem key={e.id} e={e} />)}
      {list.length === 0 && (
        <EmptyState
          kind="empty"
          art={NoUpcoming}
          title={tab === 'past' ? 'No past salons' : 'No upcoming salons'}
          body="Salons from your rooms appear here."
          action={plan && 'CREATE A SALON'}
          onAction={plan}
        />
      )}
    </div>
  );
}

export function RoomEventsAside() {
  const plan = usePlan();
  if (!plan) {
    return (
      <InfoBanner title="What a salon is" body="A call a room holds on one topic. Everyone in the room is invited, unless the host takes someone off the list." />
    );
  }
  return (
    <IllustratedCard
      variant="light"
      art={cafeArt}
      artCrop={{ height: '100%', top: '0' }}
      title="Create a salon"
      body="Pick a topic and a time. Everyone in the room is invited."
      action="CREATE"
      onAction={plan}
    />
  );
}

function Fact({ glyph, children }: { glyph: Glyph; children: string }) {
  return (
    <li className={'flex items-center gap-[12px] text-[var(--text-default-body)] ' + BODY_4A}>
      <CompactIcon glyph={glyph} tile={32} tone="neutral" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

export function RoomEventView({ id }: { id: string }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const inside = live.use()?.id === id;
  const back = () => go({ at: 'row', row: 'Salons' });
  const e = eventsOf(s).find((x) => x.id === id);
  if (!e) {
    return (
      <div className={ROOM_CARD}>
        <SettingsBar title="Salon" onBack={back} />
        <EmptyState
          kind="empty"
          art={NoUpcoming}
          title="This salon isn’t here"
          body="It was deleted along with its room, or the link is wrong."
          action="BACK TO SALONS"
          onAction={back}
        />
      </div>
    );
  }
  const on = !e.off && !e.past;
  const now = onNow(e);
  const invited = invitedTo(e);
  const edits = runsEvent(e) && on;
  /* Hosts stand in their own list above. */
  const helm = [e.by, ...e.co];
  const guests = [...(e.mine ? [ME] : []), ...e.list].filter((n) => !helm.includes(n));
  const rest = e.going - new Set([...helm.filter((n) => n !== ME || e.mine), ...guests]).size;
  const room = roomBy(s, e.room);
  const rows: PanelRow[] = [
    {
      label: 'Copy link',
      glyph: CopyIcon,
      onSelect: () => void copyText(`https://${salonLink(e.room, e.id)}`).then((ok) =>
        toast(ok ? 'Link copied' : 'Couldn’t copy it', ok ? {} : { type: 'error' })),
    },
    ...(edits
      ? [
          { label: 'Edit salon', glyph: Edit02Icon, onSelect: () => roomModal.set({ k: 'event', room: e.room, id: e.id }) },
          { label: 'Cancel salon', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'cancelEvent', id: e.id }) },
        ]
      : []),
  ];
  return (
    <div className={ROOM_CARD}>
      <SettingsBar title="Salon" onBack={back} action={<OptionsMenu label="Salon options" rows={rows} />} />
      <div className="flex flex-col gap-[20px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <div className="flex items-start gap-[16px]">
          {now ? <CompactIcon glyph={SalonOutlinedIcon} tile={40} tone="primary" /> : <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} />}
          <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
            <h1 className={'text-[var(--text-default-heading)] ' + TITLE_1}>{e.name}</h1>
            <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>In {orgOf(s, e)}</p>
          </div>
          {(now || e.past) && <SalonState e={e} />}
        </div>
        {e.off && (
          <div className="flex flex-col items-start gap-[8px]">
            <Tag size="sm" tone="warning">Cancelled</Tag>
            <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>Everyone who was going has been told.</p>
          </div>
        )}
        {e.about && <p className={'text-[var(--text-default-body)] ' + BODY_3A}>{e.about}</p>}
        <ul className="flex flex-col gap-[12px]">
          <Fact glyph={Clock03Icon}>
            {now ? `On now, until ${clock(e.end)} (EST)` : `${dayOf(e.date)}, ${clock(e.start)} to ${clock(e.end)} (EST)`}
          </Fact>
          <Fact glyph={GlobalIcon}>{salonLink(e.room, e.id)}</Fact>
          <Fact glyph={UserMultipleIcon}>{`${num(e.going)} ${e.past ? 'went' : now ? 'in' : 'going'}`}</Fact>
        </ul>
        {on && !invited && (
          <BannerInfo parts={[`${firstOf(e.by)} kept this one to some of the room, so you can read about it but not join.`]} />
        )}
        {on && invited && (
          <div className="flex flex-wrap gap-[8px]">
            {!now && e.by === ME && (
              <Button
                tone="fill"
                onClick={() => {
                  startSalon(e.id);
                  go({ at: 'live' });
                }}
              >
                START SALON
              </Button>
            )}
            {now ? (
              <Button
                tone="fill"
                onClick={() => {
                  walkIn(e.id);
                  go({ at: 'live' });
                }}
              >
                {inside ? 'GO BACK IN' : 'JOIN IN'}
              </Button>
            ) : e.mine ? (
              <Button tone="subtle" glyph={Tick02Icon} onClick={() => toggleGoing(e)}>YOU’RE GOING</Button>
            ) : (
              <Button tone="fill" onClick={() => toggleGoing(e)}>COUNT ME IN</Button>
            )}
          </div>
        )}
      </div>
      <Band>{e.co.length > 0 ? 'Hosts' : 'Host'}</Band>
      <div className={'flex px-[20px] py-[12px] ' + RULED}><PersonHead size="big" n={e.by} tags={<BadgeText tone="primary">Host</BadgeText>} /></div>
      {e.co.map((n) => (
        <div key={n} className={'flex px-[20px] py-[12px] ' + RULED}>
          <PersonHead
            size="big"
            n={n}
            tags={<BadgeText>Co-host</BadgeText>}
            trailing={e.by === ME && on ? <Button tone="neutral" onClick={() => dropCo(e, n)}>REMOVE</Button> : undefined}
          />
        </div>
      ))}
      {e.by === ME && on && room && (
        <div className={'px-[20px] py-[16px] ' + RULED}>
          <Button
            tone="subtle"
            glyph={UserAdd02Icon}
            onClick={() => {
              if (room.m.some((x) => !helm.includes(x.n) && !e.out.includes(x.n))) roomModal.set({ k: 'coHost', id: e.id });
              else toast('Everyone invited already hosts this', { type: 'info' });
            }}
          >
            ADD A CO-HOST
          </Button>
        </div>
      )}
      {(guests.length > 0 || rest > 0) && (
        <>
          <Band>Salon attendees</Band>
          {guests.map((n) => <div key={n} className={'flex px-[20px] py-[12px] ' + RULED}><PersonHead size="big" n={n} /></div>)}
          {rest > 0 && <p className={'px-[20px] py-[16px] text-[var(--text-default-subtle)] ' + BODY_4A}>{guests.length ? `And ${num(rest)} more.` : `${num(rest)} members.`}</p>}
        </>
      )}
    </div>
  );
}
