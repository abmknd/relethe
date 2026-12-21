import { useContext, useState } from 'react';
import { NoUpcoming } from '../../assets/spot-illustrations';
import {
  AppGoContext, AvatarStack, BadgeButton, BadgeText, Button, ButtonTextCap, EmptyState, InfoBanner,
  OptionsMenu, PageBar, Panel, BannerInfo, Tag, karmaToast, undoToast, useMessage, UserHeader, toast,
} from '../ds';
import {
  Calendar02Icon, CalendarSetting02Icon, CalendarUpload02Icon, Cancel01Icon, CopyIcon, MessageAdd01Icon, Notification01Icon, PauseIcon, PlayIcon,
} from '../../assets/system-icons';
import { BODY_5B, BODY_5C, BODY_6, TITLE_5B, TITLE_6 } from '../ds/type';
import {
  MEETINGS_DONE, MEETINGS_TARGET,
  type Meeting, type WeekRow,
} from './upcomingData';
import { cancelMeeting, dateOf, meetings, moveMeeting, weekWith } from './upcomingStore';
import { CancelMeetingDialog, PickTimeDialog } from './meetingDialogs';

/**
 * MATCHES / UPCOMING — `matches / upcoming` 1085:19187.
 *
 * THE PAGE THE BRIEF ASKED FOR BY NAME. The rail has had an Upcoming row since
 * the first pass and it resolved to nothing, because the four matches pages
 * were built from `PersonCard` and this one is not a person list. It is a
 * SCHEDULE: a tag and a date over a bordered meeting box, with an availability
 * timeline in the right column instead of a search bar and a card.
 *
 *     main-content      424x820
 *     invite-top-bar    424x52        "Your upcoming matches"
 *     upcoming-next     424x288       20 + 20 + 16 + 164 + 16 + 32 + 20
 *     upcoming-upcoming 424x240  x2   20 + 20 + 16 + 164 + 20
 *     right-sidebar     320x670       474 + 20 + 176
 *
 * THE FIRST CARD IS THE ONLY ONE WITH BUTTONS. `action-buttons` 1094:12139 is
 * a child of `upcoming-next` and of neither other card, which is the 48 those
 * two give back. RESCHEDULE and JOIN CALL are not repeated down the list
 * because only the next meeting is joinable.
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

/**
 * MEET INFO — `meet-info` 1085:19209.
 *
 * A 20-tall Tag then the date, at a 4 gap. The date's two halves differ in
 * WEIGHT AND INK and not in size: the day is Regular `text/default/caption`,
 * the time is Medium `text/default/body`. Both 13/16 uppercase.
 */
function MeetInfo({ meeting, onMove, onDrop }: { meeting: Meeting; onMove: () => void; onDrop: () => void }) {
  return (
    <div className="flex w-full items-center gap-[4px]" data-node="1085:19209">
      <Tag size="sm" tone={meeting.tag.tone}>{meeting.tag.label}</Tag>
      <div className="flex items-center gap-[6px] uppercase" data-node="1085:19212">
        <span className={'text-[var(--text-default-caption)] ' + BODY_5C}>{meeting.day}</span>
        <span className={'text-[var(--text-default-body)] ' + TITLE_5B}>{meeting.time}</span>
      </div>
      {/* Every meeting can be moved or called off, not only the next one, and
          the frame's buttons are the next one's alone. */}
      <span className="ml-auto flex">
        <OptionsMenu
          label={`Options for your meeting with ${meeting.name}`}
          rows={[
            { label: 'Reschedule', glyph: Calendar02Icon, onSelect: onMove },
            { label: 'Cancel meeting', glyph: Cancel01Icon, danger: true, onSelect: onDrop },
          ]}
        />
      </span>
    </div>
  );
}

/**
 * MEETING MATCH — `meeting-match` 1094:11916.
 *
 * A white box with a 1px `border/neutral/default` on an 8 radius, `p-12`,
 * `gap-16`: the header and the signal in a container of their own, which is
 * what makes this page read as a diary entry rather than a profile row.
 *
 * THE RULE IS AN INSET RING. 12 + 40 + 16 + 84 + 12 = 164 and the frame says
 * 164, so the stroke is drawn inside. A CSS border renders 166.
 *
 * The header is the 16px-name variant, with a `Badge Text` beside the name and
 * a `message-add-01` Badge Button trailing.
 */
function MeetingMatch({ meeting }: { meeting: Meeting }) {
  const message = useMessage({ name: meeting.name, handle: meeting.handle, avatar: meeting.avatar });
  return (
    <div
      className={
        'flex w-full flex-col gap-[16px] rounded-[var(--border-radius-md)] p-[12px] ' +
        'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
      }
      data-node="1094:11916"
    >
      <UserHeader
        name={meeting.name}
        handle={meeting.handle}
        avatar={meeting.avatar}
        verified={meeting.verified}
        size="lg"
        status={meeting.badge && <BadgeText tone="primary">{meeting.badge}</BadgeText>}
        trailing={
          <BadgeButton label={`Message ${meeting.name}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />
        }
      />
      <BannerInfo parts={meeting.signal} />
    </div>
  );
}

/** `upcoming-next` 1085:19207 and `upcoming-upcoming` 1094:11917. */
function MeetingCard({ meeting, divided }: { meeting: Meeting; divided: boolean }) {
  const [asking, setAsking] = useState<null | 'move' | 'drop'>(null);
  const first = meeting.name.split(' ')[0];
  return (
    <article
      className={
        'flex w-full flex-col gap-[16px] p-[20px] ' +
        (divided ? 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]' : '')
      }
      data-node="1085:19207"
    >
      <MeetInfo meeting={meeting} onMove={() => setAsking('move')} onDrop={() => setAsking('drop')} />
      <MeetingMatch meeting={meeting} />
      {meeting.actions && (
        <div className="flex items-center gap-[12px]" data-node="1094:12139">
          <Button tone="subtle-dark" onClick={() => setAsking('move')}>RESCHEDULE</Button>
          <Button tone="fill" onClick={() => toast(`Your call with ${first} opens at ${meeting.when.time}.`, { type: 'info' })}>JOIN CALL</Button>
        </div>
      )}
      {asking === 'move' && (
        <PickTimeDialog
          name={meeting.name}
          title={`Move your meeting with ${first}?`}
          action="MOVE MEETING"
          onConfirm={(when) => {
            setAsking(null);
            moveMeeting(meeting.handle, when);
            toast(`Moved to ${dateOf(when)}. ${first} has been told.`);
            karmaToast(3, 'Meeting rescheduled');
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
            toast(`Cancelled. ${first} has been told.`);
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
            onSelect: () => toast('Your upcoming matches will show in your calendar.'),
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
 * PROGRESS STACK — `progress-stack` 1101:15944, 84 tall.
 *
 * `px-16 py-12 gap-10`: a 12/16 label, an 8-tall five-segment meter, a 12/16
 * Light note.
 *
 * THE METER'S TRACK AND ITS FILL ARE BOTH GREEN. The bar is
 * `surface/success/on-color-hover` (Success 200) with `p-2` and a 3 gap; a
 * filled segment is `surface/success/default-hover` (Success 700) and an empty
 * one is WHITE, not transparent. So an unmet target reads as a gap in a green
 * bar rather than as a grey bar, which is the file's own encouragement.
 */
function ProgressStack() {
  return (
    <div className="flex w-full flex-col gap-[10px] overflow-hidden px-[16px] py-[12px]" data-node="1101:15944">
      <p className={'text-[var(--text-default-subtle)] ' + TITLE_6}>
        {`${MEETINGS_DONE}/${MEETINGS_TARGET} MEETINGS THIS WEEK`}
      </p>
      <div
        className="flex h-[8px] w-full items-center gap-[3px] rounded-[var(--border-radius-round)] bg-[var(--surface-success-on-color-hover)] p-[2px]"
        role="meter"
        aria-label={`${MEETINGS_DONE} of ${MEETINGS_TARGET} meetings this week`}
        aria-valuenow={MEETINGS_DONE}
        aria-valuemin={0}
        aria-valuemax={MEETINGS_TARGET}
        data-node="1101:15947"
      >
        {Array.from({ length: MEETINGS_TARGET }, (_, i) => (
          <span
            key={i}
            className={
              'h-[4px] min-w-0 flex-1 rounded-[4px] ' +
              (i < MEETINGS_DONE
                ? 'bg-[var(--surface-success-default-hover)]'
                : 'bg-[var(--surface-neutral-default)]')
            }
          />
        ))}
      </div>
      <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_6}>
        Based on your availability.
      </p>
    </div>
  );
}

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
            undoToast(paused ? 'New matches are back on.' : 'Paused. Nobody new is booked until you resume.', () =>
              setPaused(paused),
            );
          },
        },
        {
          label: 'Copy as text',
          glyph: CopyIcon,
          onSelect: () => {
            void navigator.clipboard?.writeText(`${asText}\nAll times EST.`).catch(() => undefined);
            toast('Your week is copied.');
          },
        },
      ]}
    >
      <div className="flex w-full flex-col" data-node="1101:15943">
        <ProgressStack />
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
 * holds two children: the availability panel and an `info-banner`. Every other
 * page in the matches family leads with a search bar, which is why this one
 * does not use the shared `Aside`.
 */
export function UpcomingAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1101:15935">
      <AvailabilityPanel />
      <InfoBanner
        title="Upcoming matches"
        body={
          <>
            You have weekly meetings according to your{' '}
            <span className="text-[var(--text-default-highlight-blue)]">Settings.</span>
            {' '}All matches and meeting dates for the week are sent at once and you can
            reschedule or cancel by messaging your matches ahead.
          </>
        }
      />
    </aside>
  );
}
