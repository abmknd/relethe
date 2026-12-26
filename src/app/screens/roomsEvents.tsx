import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  BadgeButton, BadgeText, Button, copyText, EmptyState, IllustratedCard, Modal, ModeDropdown, OptionsMenu, PageBar, Panel, SalonPass, SectionLabel, SettingsBar, StretchRow, blueUpdateToast, redErrorToast, useMessage,
  type PanelRow, BODY_4A, BODY_5A, DateTile, NowTile, PanelInfoCard, TITLE_4B,
} from '../ds';
import { ArrowUp02SharpIcon, CallEndFilledIcon, Calendar04Icon, Cancel01Icon, CopyIcon, Edit02Icon, MessageAdd01Icon, RoomsOutlinedIcon, UserAdd02Icon } from '../../assets/system-icons';
import cafeArt from '../../assets/app/cafe-illustration.webp';
import { NoUpcoming } from '../../assets/spot-illustrations';
import { ME, personOf } from './roomsSeed';
import {
  ago, busy, clock, dayNumber, dayOf, dropCo, eventsOf, houseOpen, invitedTo, live, monthOf, num, onNow, roomBy, roomModal, rooms, roomTabs, runs, runsEvent, salonCode, salonLink, startSalon,
  toCome, toggleGoing, useRoomsGo, whenOf,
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

/** The ones you host or co-host, on now first, then to come, then over (owner,
 *  2026-12-25). Creating one makes you its host. */
function YourSalons() {
  const s = rooms.use();
  const l = live.use();
  const mine = eventsOf(s).filter(runsEvent);
  if (mine.length === 0) return null;
  const list = [...mine].sort((a, b) => Number(Boolean(a.past || a.off)) - Number(Boolean(b.past || b.off))).map((e) => (
    <StretchRow key={e.id} className="gap-[8px] !border-b-0 px-[16px] py-[8px]">
      {onNow(e) ? <NowTile inside={l?.id === e.id && l.phase === 'in'} /> : <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} over={e.past || e.off} />}
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <button
          type="button"
          data-part="open"
          onClick={() => roomModal.set({ k: 'salon', id: e.id })}
          className={'rb-hit-exempt max-w-full truncate text-left text-[var(--text-default-heading)] focus-visible:underline focus-visible:outline-none ' + TITLE_4B}
        >
          {e.name}
        </button>
        <span className={'truncate text-[var(--text-default-subtle)] ' + BODY_5A}>
          {`${e.by === ME ? 'Host' : 'Co-host'}, ${e.off ? 'cancelled' : e.past ? `${num(e.going)} went` : onNow(e) ? 'live now' : whenOf(e)}`}
        </span>
      </div>
    </StretchRow>
  ));
  return (
    <Panel title="Your salons" count={list.length} action={list.length > 5 ? 'see-all' : null} seeAll={list}>
      {list.slice(0, 5)}
    </Panel>
  );
}

export function RoomEventsAside() {
  const plan = usePlan();
  if (!plan) {
    return (
      <>
        <PanelInfoCard title="What a salon is">A call a room holds on one topic. Everyone in the room is invited, unless the host takes someone off the list.</PanelInfoCard>
        <YourSalons />
      </>
    );
  }
  return (
    <>
    <IllustratedCard
      variant="light"
      art={cafeArt}
      artCrop={{ height: '100%', top: '0' }}
      title="Create a salon"
      body="Pick a topic and a time. Everyone in the room is invited."
      action="CREATE"
      onAction={plan}
    />
    <YourSalons />
    </>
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
  const lead = personOf(e?.by ?? ME);
  const message = useMessage({ name: lead.name, handle: lead.handle, avatar: lead.avatar });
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
  const say = !runsEvent(e) && message;
  const link = salonLink(e.room, e.id, e.no);
  /* Hosts stand in their own list. */
  const helm = [e.by, ...e.co];
  const guests = [...(e.mine ? [ME] : []), ...e.list.filter((n) => n !== ME)].filter((n) => !helm.includes(n));
  const rows: PanelRow[] = [
    ...(say ? [{
      label: 'Message host',
      glyph: MessageAdd01Icon,
      onSelect: () => {
        shut();
        say();
      },
    }] : []),
    {
      label: 'Copy link',
      glyph: CopyIcon,
      onSelect: () => void copyText(`https://${link}`).then((ok) => (ok ? blueUpdateToast('Link copied') : redErrorToast('Couldn’t copy it'))),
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
          ...(toCome(e)
            ? [
                { label: 'Postpone salon', glyph: Calendar04Icon, onSelect: () => roomModal.set({ k: 'postpone' as const, id }) },
                { label: 'Cancel salon', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'cancelEvent' as const, id }) },
              ]
            : [{ label: 'End salon', glyph: CallEndFilledIcon, danger: true, onSelect: () => roomModal.set({ k: 'endHouse' as const, id }) }]),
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
              if (busy(`start “${e.name}”`, id)) return;
              shut();
              startSalon(id);
              houseOpen.set(true);
            },
          }
        : runsEvent(e)
          ? undefined
          : { label: e.mine ? 'CAN’T MAKE IT' : 'COUNT ME IN', onClick: () => toggleGoing(e) };
  const row = 'flex w-full px-[20px] py-[12px] ' + RULED;
  return (
    <Modal open onClose={shut} label={e.name} top="tall">
      <SettingsBar title="Salon" onBack={shut} action={<OptionsMenu label="Salon options" rows={rows} />} />
      <div className="w-full shrink-0 border-b border-[var(--border-neutral-default)] bg-[var(--surface-primary-subtle)] p-[20px]">
        <SalonPass
          title={e.name}
          room={room.name}
          status={e.off ? 'Cancelled' : e.past ? 'Past' : 'Upcoming'}
          live={on}
          over={!open}
          label={on ? `Started ${ago(e.at ?? now, now)}` : dayOf(e.date)}
          when={on ? `Ends ${clock(e.end)} (EST)` : `${clock(e.start)} to ${clock(e.end)} (EST)`}
          people={`${num(e.going)} ${e.going === 1 ? 'person' : 'people'} ${e.past ? 'went' : on ? 'in the salon' : 'attending'}`}
          link={link}
          code={salonCode(room, e.no)}
          exclusive={open && !invitedTo(e)}
          action={action}
        />
      </div>
      <div className="flex w-full shrink-0 flex-col">
        {/* What the host wrote about it. */}
        {e.about && (
          <div className={'flex flex-col gap-[4px] px-[20px] py-[16px] ' + RULED}>
            <SectionLabel>SALON DETAILS</SectionLabel>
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
                else redErrorToast('Everyone invited already hosts this');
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
