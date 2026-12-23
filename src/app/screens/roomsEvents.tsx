import { useId, useState } from 'react';
import {
  BadgeText, Button, CompactIcon, copyText, DateTile, DropdownButton, EmptyState, FieldGroup, InfoBanner, OptionsMenu, PageBar, Panel, SettingsBar,
  SettingsField, Tag, toast, type Glyph, type PanelRow, BODY_3A, BODY_4A, BODY_5A, TITLE_1,
} from '../ds';
import {
  Cancel01Icon, Clock03Icon, CopyIcon, Edit02Icon, Location09Icon, LockedIcon, Mail01Icon, Tick02Icon, UserAdd02Icon, UserMultipleIcon, Video02Icon,
} from '../../assets/system-icons';
import { NoUpcoming } from '../../assets/spot-illustrations';
import { ME } from './roomsSeed';
import {
  clock, dayNumber, dayOf, dropCo, eventsOf, findByPasscode, monthOf, num, orgOf, roomBy, roomModal, rooms, roomTabs, runs, runsEvent, seesGuests,
  toggleGoing, useRoomsGo,
} from './roomsStore';
import { Band, EventItem, PersonHead } from './roomsKit';
import { ROOM_CARD, RULED, EVENT_LIMIT } from './roomsShared';

/** EVENTS: what your rooms have planned, one event on its own page, and the
 *  passcode field that finds one you were given. */

/** Opens the event form on the first room you run, if you run one. */
function usePlan() {
  const mine = rooms.use().rooms.filter(runs);
  return mine.length > 0 ? () => roomModal.set({ k: 'event', room: mine[0].id }) : undefined;
}

export function RoomEventsView() {
  const s = rooms.use();
  const tab = roomTabs.use().events;
  const plan = usePlan();
  const list = eventsOf(s).filter((e) => Boolean(e.past) === (tab === 'past'));
  return (
    <div className={ROOM_CARD}>
      <PageBar
        title="Events"
        trailing={
          <DropdownButton
            label="Which events"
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
          title="Nothing on the calendar"
          body="Events from your rooms appear here."
          action={plan && 'CREATE AN EVENT'}
          onAction={plan}
        />
      )}
    </div>
  );
}

export function RoomEventsAside() {
  const go = useRoomsGo();
  const plan = usePlan();
  const field = useId();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  return (
    <>
      <Panel title="Have a passcode?" action={null} pad={0}>
        <form
          className="flex flex-col items-start gap-[12px] p-[16px]"
          onSubmit={(ev) => {
            ev.preventDefault();
            const id = findByPasscode(code);
            if (id) go({ at: 'event', id });
            else setError(code.trim() ? 'No event has that passcode.' : 'Enter a passcode.');
          }}
        >
          <FieldGroup label="Passcode" htmlFor={field} error={error} errorId={`${field}-error`}>
            <SettingsField
              id={field}
              value={code}
              placeholder="Enter it here"
              invalid={Boolean(error)}
              describedBy={error ? `${field}-error` : undefined}
              onChange={(v) => {
                setCode(v);
                setError('');
              }}
            />
          </FieldGroup>
          <Button tone="fill" type="submit">FIND THE EVENT</Button>
        </form>
      </Panel>
      {plan && (
        <InfoBanner
          title="Create an event"
          body={
            <>
              For a room you run, open to up to {EVENT_LIMIT} people. Going to it doesn’t add anyone to the room.
              <span className="mt-[16px] flex">
                <Button tone="fill" onClick={plan}>CREATE AN EVENT</Button>
              </span>
            </>
          }
        />
      )}
    </>
  );
}

function Fact({ glyph, children }: { glyph: Glyph; children: string }) {
  return (
    <li className={'flex items-center gap-[12px] text-[var(--text-default-body)] ' + BODY_4A}>
      <CompactIcon glyph={glyph} tile={32} tone="neutral" />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

export function RoomEventView({ id }: { id: string }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const back = () => go({ at: 'row', row: 'Events' });
  const e = eventsOf(s).find((x) => x.id === id);
  if (!e) {
    return (
      <div className={ROOM_CARD}>
        <SettingsBar title="Event" onBack={back} />
        <EmptyState
          kind="empty"
          art={NoUpcoming}
          title="This event isn’t here"
          body="It was deleted along with its room, or the link is wrong."
          action="BACK TO EVENTS"
          onAction={back}
        />
      </div>
    );
  }
  const on = !e.off && !e.past;
  const spots = e.cap - e.going;
  const edits = runsEvent(e);
  const guests = [...(e.mine ? [ME] : []), ...e.list];
  const rest = e.going - guests.length;
  const rows: PanelRow[] = [
    {
      label: 'Copy link',
      glyph: CopyIcon,
      onSelect: () => void copyText(`${window.location.origin}/prototype#event-${e.id}`).then((ok) =>
        toast(ok ? 'Link copied' : 'Couldn’t copy it', ok ? {} : { type: 'error' })),
    },
    ...(edits && on && e.room
      ? [{ label: 'Edit event', glyph: Edit02Icon, onSelect: () => roomModal.set({ k: 'event', room: e.room ?? '', id: e.id }) }]
      : []),
    ...(edits && on ? [{ label: 'Cancel event', glyph: Cancel01Icon, danger: true, onSelect: () => roomModal.set({ k: 'cancelEvent', id: e.id }) }] : []),
  ];
  return (
    <div className={ROOM_CARD}>
      <SettingsBar title="Event" onBack={back} action={<OptionsMenu label="Event options" rows={rows} />} />
      <div className="flex flex-col gap-[20px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <div className="flex items-start gap-[16px]">
          <DateTile month={monthOf(e.date)} day={dayNumber(e.date)} />
          <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
            <h1 className={'text-[var(--text-default-heading)] ' + TITLE_1}>{e.name}</h1>
            <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Organized by {orgOf(s, e)}</p>
          </div>
        </div>
        {e.off && (
          <div className="flex flex-col items-start gap-[8px]">
            <Tag size="sm" tone="warning">Cancelled</Tag>
            <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>Everyone who was going has been told.</p>
          </div>
        )}
        {e.about && <p className={'text-[var(--text-default-body)] ' + BODY_3A}>{e.about}</p>}
        <ul className="flex flex-col gap-[12px]">
          <Fact glyph={Clock03Icon}>{`${dayOf(e.date)}, ${clock(e.start)} to ${clock(e.end)} (EST)`}</Fact>
          <Fact glyph={e.where === 'Online' ? Video02Icon : Location09Icon}>{e.where}</Fact>
          <Fact glyph={UserMultipleIcon}>
            {e.past ? `${num(e.going)} went` : `${num(e.going)} going, ${spots > 0 ? `${num(spots)} ${spots === 1 ? 'place' : 'places'} left` : 'full'}`}
          </Fact>
          <Fact glyph={e.how === 'email' ? Mail01Icon : LockedIcon}>
            {e.how === 'email' ? 'By email invite' : edits ? `By passcode: ${e.code}` : 'By passcode'}
          </Fact>
        </ul>
        {on && (
          <div className="flex flex-wrap items-center gap-[12px]">
            {e.mine ? (
              <Button tone="subtle" glyph={Tick02Icon} onClick={() => toggleGoing(e)}>YOU’RE GOING</Button>
            ) : (
              <Button tone="fill" disabled={spots <= 0} onClick={() => toggleGoing(e)}>{spots > 0 ? 'COUNT ME IN' : 'FULL'}</Button>
            )}
            <span className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>Going doesn’t add you to the room.</span>
          </div>
        )}
      </div>
      <Band>Run by</Band>
      <div className={'flex px-[20px] py-[12px] ' + RULED}><PersonHead n={e.by} tags={<BadgeText tone="primary">Creator</BadgeText>} /></div>
      {e.co.map((n) => (
        <div key={n} className={'flex px-[20px] py-[12px] ' + RULED}>
          <PersonHead
            n={n}
            tags={<BadgeText>Co-creator</BadgeText>}
            trailing={e.by === ME && on ? <Button tone="neutral" onClick={() => dropCo(e, n)}>REMOVE</Button> : undefined}
          />
        </div>
      ))}
      {e.by === ME && on && roomBy(s, e.room) && (
        <div className={'px-[20px] py-[16px] ' + RULED}>
          <Button
            tone="subtle"
            glyph={UserAdd02Icon}
            onClick={() => {
              const left = roomBy(s, e.room)?.m.some((x) => x.n !== e.by && !e.co.includes(x.n));
              if (left) roomModal.set({ k: 'coCreator', id: e.id });
              else toast('Everyone in the room already helps run this', { type: 'info' });
            }}
          >
            ADD A CO-CREATOR
          </Button>
        </div>
      )}
      {seesGuests(s, e) && (
        <>
          <Band>{e.past ? 'Who went' : 'Who’s going'}</Band>
          {guests.map((n) => <div key={n} className={'flex px-[20px] py-[12px] ' + RULED}><PersonHead n={n} /></div>)}
          {rest > 0 && <p className={'px-[20px] py-[16px] text-[var(--text-default-subtle)] ' + BODY_4A}>{guests.length ? `And ${num(rest)} more.` : `${num(rest)} people.`}</p>}
        </>
      )}
    </div>
  );
}
