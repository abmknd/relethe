import { useState } from 'react';
import { BODY_4A, ButtonText, Chip, ConfirmDialog, greenSuccessToast, SettingsField } from '../ds';
import type { Meeting } from './upcomingData';
import { cancelMeeting, dateOf, meetings, moveMeeting, openSlots, type When } from './upcomingStore';

/** The note that goes with a change of plan. Optional, and theirs to read.
 *  Untitled: the placeholder is the whole ask (the complex confirm's rule). */
function Note({ first, value, onChange }: { first: string; value: string; onChange: (v: string) => void }) {
  return <SettingsField rows={64} value={value} onChange={onChange} placeholder="In your own words" label={`A note for ${first}`} />;
}

/** PICK A TIME: RESCHEDULE on Upcoming, and the calendar in a chat. Offers
 *  only the windows you keep open, so a time you closed is never proposed. */
export function PickTimeDialog({ name, title, action, onConfirm, onCancel, onDrop }: {
  name: string;
  title: string;
  action: string;
  onConfirm: (when: When, note: string) => void;
  /** Offers calling the meeting off instead. */
  onDrop?: () => void;
  onCancel: () => void;
}) {
  const slots = openSlots(meetings.use());
  const [when, setWhen] = useState<When | null>(null);
  const [note, setNote] = useState('');
  const first = name.split(' ')[0];
  return (
    <ConfirmDialog
      open
      variant="complex"
      title={title}
      body={slots.length ? `Pick one of your open times. ${first} is told and can suggest another.` : 'You have no open times this week. Add one in your availability first.'}
      action={action}
      disabled={!when}
      onConfirm={() => when && onConfirm(when, note.trim())}
      onCancel={onCancel}
    >
      {slots.length > 0 && (
        <div className="flex flex-col gap-[16px]">
          <div role="group" aria-label="Open times" className={'flex flex-wrap gap-[8px] ' + BODY_4A}>
            {slots.map((s) => (
              <Chip
                key={s.day + s.time}
                size="md"
                type="choice"
                active={when?.day === s.day && when.time === s.time}
                onClick={() => setWhen(s)}
              >
                {dateOf(s)}
              </Chip>
            ))}
          </div>
          <Note first={first} value={note} onChange={setNote} />
        </div>
      )}
      {onDrop && <span className="mt-[16px] flex"><ButtonText onClick={onDrop}>Cancel the meeting instead</ButtonText></span>}
    </ConfirmDialog>
  );
}

/** CANCEL A MEETING: somebody has kept the time free, so it offers a note. */
export function CancelMeetingDialog({ name, when, onConfirm, onCancel }: {
  name: string;
  when: string;
  onConfirm: (note: string) => void;
  onCancel: () => void;
}) {
  const [note, setNote] = useState('');
  const first = name.split(' ')[0];
  return (
    <ConfirmDialog
      open
      variant="complex"
      tone="danger"
      title={`Cancel your meeting with ${first}?`}
      body={`${first} is told that ${when} is off, and the time opens up again. You stay matched.`}
      action="CANCEL MEETING"
      cancel="KEEP IT"
      onConfirm={() => onConfirm(note.trim())}
      onCancel={onCancel}
    >
      <Note first={first} value={note} onChange={setNote} />
    </ConfirmDialog>
  );
}

/** RESCHEDULE, wherever it is pressed: pick a time, or call the meeting off. */
export function MoveMeeting({ meeting, onClose, onDone }: { meeting: Meeting; onClose: () => void; onDone?: () => void }) {
  const [dropping, setDropping] = useState(false);
  const { name, handle } = meeting;
  const first = name.split(' ')[0];
  const done = (text: string) => {
    onClose();
    onDone?.();
    greenSuccessToast(text);
  };
  return dropping ? (
    <CancelMeetingDialog
      name={name}
      when={dateOf(meeting.when)}
      onConfirm={(note) => {
        cancelMeeting(handle, note);
        done(`Cancelled. ${first} has been told.`);
      }}
      onCancel={onClose}
    />
  ) : (
    <PickTimeDialog
      name={name}
      title={`Move your meeting with ${first}?`}
      action="MOVE MEETING"
      onDrop={() => setDropping(true)}
      onConfirm={(when, note) => {
        moveMeeting(handle, when, note);
        done(`Moved to ${dateOf(when)}. ${first} has been told.`);
      }}
      onCancel={onClose}
    />
  );
}
