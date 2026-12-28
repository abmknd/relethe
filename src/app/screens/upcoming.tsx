import { useContext, useState } from 'react';
import { NoUpcoming } from '../../assets/spot-illustrations';
import {
  AppGoContext, AvatarStack, BadgeButton, BadgeText, ButtonPair, ButtonTextCap, EmptyState,
  PageBar, Panel, PanelInfoCard, PoolBar, SubCard, Tag, blueUpdateToast, greenSuccessToast, redErrorToast, useMessage, UserHeader, 
} from '../ds';
import {
  CalendarSetting02Icon, CalendarUpload02Icon, CopyIcon, MessageAdd01Icon, Notification01Icon, PauseIcon, PlayIcon,
} from '../../assets/system-icons';
import { BODY_5B, BODY_6, TITLE_6 } from '../ds/type';
import {
  MEETINGS_DONE, MEETINGS_TARGET,
  type Meeting, type WeekRow,
} from './upcomingData';
import { cancelMeeting, dateOf, meetings, moveMeeting, weekWith } from './upcomingStore';
import { busy } from './roomsStore';
import { CancelMeetingDialog, PickTimeDialog } from './meetingDialogs';

/**
 * MATCHES / UPCOMING — `matches / upcoming` 1085:19187.
 *
 * THE PAGE THE BRIEF ASKED FOR BY NAME. The rail has had an Upcoming row since
 * the first pass and it resolved to nothing, because the four matches pages
 * were built from `PersonCard` and this one is not a person list. It is a
 * SCHEDULE, with an availability timeline in the right column instead of a search
 * bar and a card. Its items were a tag and a date over a bordered box until the
 * owner's redesign of 2026-12-26: see `MeetingCard`.
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

/** ONE MEETING (owner, 2026-12-26): who, with where it stands in the queue beside
 *  the name; the Blue 50 card an Open-house has, with why you match over when it
 *  is; then its buttons. Any of them can be moved, only the next can be joined,
 *  and calling one off is inside RESCHEDULE. */
function MeetingCard({ meeting, divided }: { meeting: Meeting; divided: boolean }) {
  const [asking, setAsking] = useState<null | 'move' | 'drop'>(null);
  const first = meeting.name.split(' ')[0];
  const message = useMessage({ name: meeting.name, handle: meeting.handle, avatar: meeting.avatar });
  return (
    <article
      className={
        'flex w-full flex-col gap-[12px] p-[20px] ' +
        (divided ? 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]' : '')
      }
      data-node="1085:19207"
    >
      <UserHeader
        name={meeting.name}
        handle={meeting.handle}
        avatar={meeting.avatar}
        verified={meeting.verified}
        size="big"
        status={<Tag size="sm" tone={meeting.tag.tone}>{meeting.tag.label}</Tag>}
        trailing={<BadgeButton label={`Message ${meeting.name}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />}
      />
      <SubCard ruled line={`${dateOf(meeting.when)} (EST)`}>
        {meeting.signal.map((x, i) => (typeof x === 'string' ? x : <span key={i} className="text-[var(--text-default-highlight-blue)]">{x.link}</span>))}
      </SubCard>
      <ButtonPair
        quiet={{ label: 'RESCHEDULE', onClick: () => setAsking('move') }}
        main={meeting.actions ? { label: 'JOIN CALL', onClick: () => {
          if (!busy(`join your meeting with ${first}`)) redErrorToast(`Your call with ${first} opens at ${meeting.when.time}.`);
        } } : null}
      />
      {asking === 'move' && (
        <PickTimeDialog
          name={meeting.name}
          title={`Move your meeting with ${first}?`}
          action="MOVE MEETING"
          onDrop={() => setAsking('drop')}
          onConfirm={(when) => {
            setAsking(null);
            moveMeeting(meeting.handle, when);
            greenSuccessToast(`Moved to ${dateOf(when)}. ${first} has been told.`);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking === 'drop' && (
        <CancelMeetingDialog
          name={meeting.name}
          when={dateOf(meeting.when)}
          onConfirm={() => {
            cancelMeeting(meeting.handle);
            greenSuccessToast(`Cancelled. ${first} has been told.`);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </article>
  );
}

export function UpcomingView({ empty = false }: {
  /** PRODUCTION's new user, with nothing booked. */
  empty?: boolean;
} = {}) {
  const go = useContext(AppGoContext);
  const booked = meetings.use();
  /* `Upcoming` in the copy spec, verbatim, with the no-upcoming calendar
     (#5): a page turns and the clock finds nothing booked. */
  if (empty || booked.length === 0) {
    return (
      <div className={'overflow-hidden ' + CARD}>
        <EmptyState
          kind="empty"
          art={NoUpcoming}
          title="No meetings scheduled"
          body="Meetings land here once a match fits your availability."
          action="Set availability"
          onAction={() => go?.('availability')}
        />
      </div>
    );
  }
  return (
    <div className={'overflow-hidden ' + CARD}>
      <PageBar
        title="Your upcoming matches"
        /* Audit item 19: what the dots open. */
        menu={[
          {
            label: 'Sync to calendar',
            glyph: CalendarUpload02Icon,
            onSelect: () => blueUpdateToast('Your upcoming matches will show in your calendar.'),
          },
          { label: 'Edit availability', glyph: CalendarSetting02Icon, onSelect: () => go?.('availability') },
          { label: 'Meeting reminders', glyph: Notification01Icon, onSelect: () => go?.('notifications') },
        ]}
      />
      {booked.map((m, i) => (
        <MeetingCard key={m.handle} meeting={m} divided={i < booked.length - 1} />
      ))}
    </div>
  );
}

// ------------------------------------------------------------ right column

/**
 * A `week-stack` row — `row-mon` 1101:15955 and its five siblings.
 *
 * `py-8 gap-12` on a 20-tall line, so every row is 36 whatever it holds. The
 * day is a FIXED 32 wide, which is what keeps the badges in a column down the
 * six rows rather than ragged.
 */
function WeekRowItem({ row }: { row: WeekRow }) {
  return (
    <div className="flex w-full items-center gap-[12px] py-[8px]" data-node="1101:15955">
      <span className={'w-[32px] shrink-0 text-[var(--text-default-subtle)] ' + BODY_6}>
        {row.day}
      </span>
      {row.slots.map((s) => (
        <BadgeText key={s.time} slot={s.state}>{s.time}</BadgeText>
      ))}
      {row.people && (
        <span className="flex min-w-0 flex-1 items-center gap-[4px]" data-node="1101:15961">
          <AvatarStack
            size="sm"
            people={row.people.names.map((n) => ({ name: n, person: n }))}
          />
          <span className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + TITLE_6}>
            {row.people.label}
          </span>
        </span>
      )}
    </div>
  );
}

/**
 * YOUR AVAILABILITY — `your-faves` 1101:15936, which is a `Panel` whose
 * `bar-content` is a `timeline` 1101:15943 rather than a list of people.
 *
 *     header-row 52 + progress 84 + week 268 + footer 70 = 474
 *
 * THE WEEK BLOCK IS RULED TOP AND BOTTOM AND THOSE ARE REAL BORDERS. 1101:15954
 * carries `border-t` and `border-b`, and `footer` starts at 352 against a
 * progress-stack that ends at 84 and a week-stack of 268 — 84 + 268 = 352, so
 * the two rules are inside the 268. Inset shadows, as everywhere else here.
 *
 * The header's action is `more-options`, not "See all".
 */
function AvailabilityPanel() {
  const go = useContext(AppGoContext);
  const [paused, setPaused] = useState(false);
  const week = weekWith(meetings.use());
  const asText = week.map((r) => `${r.day} ${r.slots.map((x) => x.time).join(', ')}`).join('\n');
  return (
    <Panel
      title="Your availability"
      action="more"
      pad={0}
      menu={[
        { label: 'Edit availability', glyph: CalendarSetting02Icon, onSelect: () => go?.('availability') },
        {
          label: paused ? 'Resume new matches' : 'Pause new matches',
          glyph: paused ? PlayIcon : PauseIcon,
          onSelect: () => {
            setPaused((p) => !p);
            blueUpdateToast(paused ? 'New matches are back on.' : 'Paused. Nobody new is booked until you resume.', { undo: () =>
              setPaused(paused) });
          },
        },
        {
          label: 'Copy as text',
          glyph: CopyIcon,
          onSelect: () => {
            void navigator.clipboard?.writeText(`${asText}\nAll times EST.`).catch(() => undefined);
            blueUpdateToast('Your week is copied.');
          },
        },
      ]}
    >
      <div className="flex w-full flex-col" data-node="1101:15943">
        <PoolBar value={MEETINGS_DONE} of={MEETINGS_TARGET} label="meetings this week" note="Based on your availability." />
        <div
          className={
            'flex w-full flex-col gap-[4px] overflow-hidden p-[16px] ' +
            'shadow-[inset_0_1px_0_0_var(--border-neutral-default),inset_0_-1px_0_0_var(--border-neutral-default)]'
          }
          data-node="1101:15954"
        >
          {week.map((r) => (
            <WeekRowItem key={r.day} row={r} />
          ))}
        </div>
        <div className="flex w-full flex-col items-start gap-[6px] p-[16px]" data-node="1101:15980">
          <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_5B}>
            All times EST. Windows repeat every week.
          </p>
          <ButtonTextCap onClick={() => go?.('availability')}>Manage in settings</ButtonTextCap>
        </div>
      </div>
    </Panel>
  );
}

/**
 * THE RIGHT COLUMN HAS NO SEARCH BAR. `right-sidebar` 1101:15935 is 670 and
 * holds two children: the availability panel and an info card. Every other
 * page in the matches family leads with a search bar, which is why this one
 * does not use the shared `Aside`.
 */
export function UpcomingAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1101:15935">
      <AvailabilityPanel />
      <PanelInfoCard title="Upcoming matches">
        You have weekly meetings according to your <span className="text-[var(--text-default-highlight-blue)]">Settings.</span> All
        matches and meeting dates for the week are sent at once and you can reschedule or cancel by messaging your matches ahead.
      </PanelInfoCard>
    </aside>
  );
}
