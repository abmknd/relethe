import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  BadgeButton, BadgeText, Button, copyText, EmptyState, IllustratedCard, InfoBanner, Modal, ModeDropdown, OptionsMenu, PageBar, SalonPass, SectionLabel, SettingsBar, toast,
  type PanelRow, BODY_4A,
} from '../ds';
import { ArrowUp02SharpIcon, Cancel01Icon, CopyIcon, Edit02Icon, RoomsOutlinedIcon, UserAdd02Icon } from '../../assets/system-icons';
import cafeArt from '../../assets/app/cafe-illustration.webp';
import { NoUpcoming } from '../../assets/spot-illustrations';
import { ME } from './roomsSeed';
import {
  ago, clock, dayOf, dropCo, eventsOf, firstOf, houseOpen, invitedTo, live, num, onNow, roomBy, roomModal, rooms, roomTabs, runs, runsEvent, salonCode, salonLink, startSalon,
  toggleGoing, useRoomsGo,
} from './roomsStore';
import { Band, EventItem, PersonHead } from './roomsKit';
import { ROOM_CARD, RULED, useEnterCall, useNow } from './roomsShared';

/** SALONS: what your rooms have on and coming, and one salon opened over them.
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
      {list.map((e) => <EventItem key={e.id} e={e} />)}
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

/** Once `past` has scrolled out of a pop-up, an arrow at its foot goes back to
 *  the top. It takes no room of its own. */
function BackToTop({ past }: { past: RefObject<HTMLElement> }) {
  const at = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const card = at.current?.closest('.rb-modal-card');
    if (!card) return;
    const look = () => setOn((past.current?.firstElementChild?.getBoundingClientRect().bottom ?? Infinity) < card.getBoundingClientRect().top + 52);
    card.addEventListener('scroll', look, { passive: true });
    return () => card.removeEventListener('scroll', look);
  }, [past]);
  return (
    <span ref={at} className="pointer-events-none sticky bottom-[20px] z-[5] -mt-[32px] flex h-[32px] w-full shrink-0 justify-end pr-[20px]">
      {on && (
        <span className="pointer-events-auto flex">
          <BadgeButton
            tone="subtle"
            glyph={ArrowUp02SharpIcon}
            label="Back to the top"
            onClick={() => at.current?.closest('.rb-modal-card')?.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
          />
        </span>
      )}
    </span>
  );
}

/** A SALON, OPENED (owner, 2026-12-24): a pop-up from its row, its pass, then
 *  who runs it and who is coming. */
export function SalonModal({ id }: { id: string }) {
  const s = rooms.use();
  const now = useNow();
  const enter = useEnterCall();
  const go = useRoomsGo();
  const inside = live.use()?.id === id;
  const hosts = useRef<HTMLSpanElement>(null);
  const shut = () => roomModal.set(null);
  const e = eventsOf(s).find((x) => x.id === id);
  const room = roomBy(s, e?.room ?? null);
  if (!e || !room) {
    return (
      <Modal open onClose={shut} label="Salon" top="tall">
        <SettingsBar title="Salon" onBack={shut} />
        <EmptyState kind="empty" art={NoUpcoming} title="This salon isn’t here" body="It was deleted along with its room, or the link is wrong." action="DONE" onAction={shut} />
      </Modal>
    );
  }
  const open = !e.off && !e.past;
  const on = onNow(e);
  const mayEdit = runsEvent(e) && open;
  const link = salonLink(e.room, e.id, e.no);
  /* Hosts stand in their own list. */
  const helm = [e.by, ...e.co];
  const guests = [...(e.mine ? [ME] : []), ...e.list.filter((n) => n !== ME)].filter((n) => !helm.includes(n));
  const rows: PanelRow[] = [
    {
      label: 'Copy link',
      glyph: CopyIcon,
      onSelect: () => void copyText(`https://${link}`).then((ok) => toast(ok ? 'Link copied' : 'Couldn’t copy it', ok ? {} : { type: 'error' })),
    },
    {
      label: 'Open room',
      glyph: RoomsOutlinedIcon,
      onSelect: () => {
        shut();
        go({ at: 'room', id: room.id });
      },
    },
    ...(mayEdit
      ? [
          { label: 'Edit salon', glyph: Edit02Icon, onSelect: () => roomModal.set({ k: 'event', room: e.room, id, over: 'salon' }) },
          { label: 'Cancel salon', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'cancelEvent', id }) },
        ]
      : []),
  ];
  const into = (f: () => void) => () => {
    shut();
    f();
  };
  const action = !open || !invitedTo(e)
    ? undefined
    : on
      ? { label: inside ? 'GO BACK IN' : 'JOIN IN', back: inside, onClick: into(() => (inside ? houseOpen.set(true) : enter(id, true))) }
      : e.by === ME
        ? {
            label: 'START SALON',
            onClick: () => {
              const l = live.get();
              if (l && l.h.host === ME && l.phase !== 'ended' && l.phase !== 'failed') {
                roomModal.set({ k: 'switch', id, salon: true });
                return;
              }
              shut();
              startSalon(id);
              houseOpen.set(true);
            },
          }
        : runsEvent(e)
          ? undefined
          : { label: e.mine ? 'CAN’T MAKE IT' : 'COUNT ME IN', onClick: () => toggleGoing(e) };
  const note = e.off
    ? 'Everyone who was attending has been told.'
    : open && !invitedTo(e) ? `${firstOf(e.by)} kept this one to some of the room, so you can read about it but not join.` : undefined;
  const row = 'flex w-full px-[20px] py-[12px] ' + RULED;
  return (
    <Modal open onClose={shut} label={e.name} top="tall">
      <SettingsBar title="Salon" onBack={shut} action={<OptionsMenu float label="Salon options" rows={rows} />} />
      <div className="w-full shrink-0 border-b border-[var(--border-neutral-default)] bg-[var(--surface-primary-subtle)] p-[20px]">
        <SalonPass
          title={e.name}
          room={room.name}
          status={e.off ? 'Cancelled' : e.past ? 'Past' : 'Upcoming'}
          live={on}
          label={on ? `Started ${ago(e.at ?? now, now)}` : dayOf(e.date)}
          when={on ? `Ends ${clock(e.end)} (EST)` : `${clock(e.start)} to ${clock(e.end)} (EST)`}
          people={`${num(e.going)} ${e.going === 1 ? 'person' : 'people'} ${e.past ? 'went' : on ? 'in the salon' : 'attending'}`}
          link={link}
          code={salonCode(room, e.no)}
          note={note}
          action={action}
        />
      </div>
      <div className="flex w-full shrink-0 flex-col">
        {/* What the salon is for, now that the pass no longer says it. */}
        {e.about && (
          <div className={'flex flex-col gap-[4px] px-[20px] py-[16px] ' + RULED}>
            <SectionLabel>WHAT HAPPENS</SectionLabel>
            <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{e.about}</p>
          </div>
        )}
        <span ref={hosts} className="block w-full"><Band>{e.co.length > 0 ? 'Hosts' : 'Host'}</Band></span>
        <div className={row}><PersonHead n={e.by} tags={<BadgeText tone="primary">Host</BadgeText>} /></div>
        {e.co.map((n) => (
          <div key={n} className={row}>
            <PersonHead
              n={n}
              tags={<BadgeText>Co-host</BadgeText>}
              trailing={e.by === ME && open ? <Button size="sm" tone="quiet" onClick={() => dropCo(e, n)}>REMOVE</Button> : undefined}
            />
          </div>
        ))}
        {e.by === ME && open && (
          <div className={'px-[20px] py-[16px] ' + RULED}>
            <Button
              tone="subtle"
              glyph={UserAdd02Icon}
              onClick={() => {
                if (room.m.some((x) => !helm.includes(x.n) && !e.out.includes(x.n))) roomModal.set({ k: 'coHost', id });
                else toast('Everyone invited already hosts this', { type: 'info' });
              }}
            >
              ADD A CO-HOST
            </Button>
          </div>
        )}
        {guests.length > 0 && (
          <>
            <Band>Salon attendees</Band>
            {guests.map((n) => <div key={n} className={row}><PersonHead n={n} tags={n === ME ? <BadgeText>You</BadgeText> : undefined} /></div>)}
          </>
        )}
      </div>
      <BackToTop past={hosts} />
    </Modal>
  );
}
