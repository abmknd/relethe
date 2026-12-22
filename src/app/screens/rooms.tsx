import { useEffect, useState } from 'react';
import {
  BannerAnnouncement, BannerFyi, Button, DiscardDialog, DotField, EmailFields, EmptyState, FieldGroup, FieldLead, isEmail, Modal, ModalForm,
  RecipientsDropdown, SettingsBar, SettingsField, useLeave, BODY_4A,
} from '../ds';
import { PlusSignIcon, RoomsOutlinedIcon } from '../../assets/system-icons';
import { ComingSoon, ReadingNook } from '../../assets/spot-illustrations';
import { ROOM_LAUNCH, ROOM_NAME_MAX, ROOM_PAGES, roomHandle, type RoomRow } from './roomsData';

/**
 * ROOMS — the six rail rows under ROOMS, before Rooms open.
 *
 * Every row is the same card: the coming-soon rocket over a line addressed to
 * the member and a CREATE A ROOM button, which is the one thing a member can
 * do with Rooms today. `EmptyState` at `kind="empty"` with the rocket as its
 * art, so the card is the kit's empty state and not a new drawing.
 *
 * The Communities draft (2026-12-16) supplied the start modal's information:
 * a name and who gets in. Its own chrome (an X, a CREATE text link, a two-way
 * open/closed picker) is not ours. A Room always has a door, so the picker
 * went; an open, live space is an Open-house, which is a call and not a room.
 */
const CARD = 'overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

export function RoomsComingSoon({ row, onStart }: { row: RoomRow; onStart: () => void }) {
  const page = ROOM_PAGES[row];
  return (
    <div className={CARD}>
      <EmptyState
        kind="empty"
        art={ComingSoon}
        title={page.title}
        body={page.body}
        action="CREATE A ROOM"
        glyph={PlusSignIcon}
        onAction={onStart}
      />
    </div>
  );
}

const MAX_EMAILS = 3;

/** How long the first stage stands. The real request replaces the clock. */
const MAKING_MS = 2400;

/** The dot field on the success mark's own 180, so the title below it does not
 *  move when the butterfly takes its place. */
function MakingArt() {
  return (
    <div className="flex h-[180px] items-center justify-center">
      <DotField size={72} label="Creating room" />
    </div>
  );
}

/**
 * CREATE A ROOM — the invite modal's grammar, for a room: `SettingsBar` with
 * the verb on the right, the reading nook (a book landing on a stool by an
 * armchair, drawn for this modal) over the form, the yellow
 * `BannerAnnouncement` saying what a room is, then `FieldGroup`s.
 * The handle is derived from the name and shown read-only, the way the
 * invite link is: the server owns it.
 *
 * SUCCESS HAS TWO STAGES (owner, 2026-12-22). CREATE goes straight to the
 * feedback card, which first says the room is being made, with the dot field,
 * and then that it is. The first stage has no way out: for those two seconds
 * there is nothing to go back to and nothing to be done with.
 */
export function CreateRoomModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [emails, setEmails] = useState<string[]>(['']);
  const [done, setDone] = useState<{ handle: string; invited: string[] } | null>(null);

  const [made, setMade] = useState(false);
  useEffect(() => {
    if (!done) return;
    const ready = setTimeout(() => setMade(true), MAKING_MS);
    return () => clearTimeout(ready);
  }, [done]);

  const handle = roomHandle(name);
  const ready = name.trim().length >= 2;
  const guard = useLeave(Boolean(name.trim() || emails.some((e) => e.trim())), onClose);
  const invited = emails.map((e) => e.trim()).filter(isEmail);

  if (done) {
    return (
      <Modal open onClose={made ? onClose : () => {}} label={made ? 'Room set up' : 'Creating room'} top="tall">
        {made ? (
          <SettingsBar title="Create a room" onBack={onClose} backLabel="Back" />
        ) : (
          /* Holds the bar at the height the 44 touch arrow gives it on a phone. */
          <SettingsBar
            title="Create a room"
            action={<span aria-hidden className="block w-0 [@media(pointer:coarse)]:h-[44px]" />}
          />
        )}
        {/* The height of the finished card, so the second stage does not grow. */}
        <div className="min-h-[450px] w-full max-sm:min-h-[514px]">
          {made ? (
            <EmptyState
              kind="success"
              bleed
              title="Your room is set up"
              body={
                <>
                  {done.handle} launches on {ROOM_LAUNCH} and will be ready for you then.
                  {done.invited.length > 0 && ' Your invites are out, and the door opens for them the same day.'}
                </>
              }
              extra={done.invited.length > 0 && <RecipientsDropdown emails={done.invited} />}
              action="DONE"
              onAction={onClose}
            />
          ) : (
            <EmptyState kind="success" art={MakingArt} title="Creating room" body="Your room is being set up..." />
          )}
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={guard.leave} label="Create a room" top="tall">
      <DiscardDialog guard={guard} title="Leave this room unmade?" body="The name and the people you’ve added will be lost." />
      <SettingsBar
        title="Create a room"
        onBack={guard.leave}
        action={
          <Button tone="fill" disabled={!ready} onClick={() => setDone({ handle, invited })}>
            CREATE
          </Button>
        }
      />
      <ModalForm>
        <div className="flex justify-center">
          <ReadingNook size={190} />
        </div>
        <BannerAnnouncement
          glyph={RoomsOutlinedIcon}
          parts={[
            'A room holds up to ', { link: '111 people' },
            ', and nobody gets in without an invite. Rooms open on ', { link: ROOM_LAUNCH }, '.',
          ]}
        />

        <FieldGroup label="Room name" htmlFor="room-name" note={`${name.length}/${ROOM_NAME_MAX}`}>
          <SettingsField
            id="room-name"
            value={name}
            onChange={(v) => setName(v.slice(0, ROOM_NAME_MAX))}
            placeholder="The Tuesday Room"
          />
        </FieldGroup>

        <FieldGroup label="Room handle" note="Made from the name">
          <SettingsField lead={<FieldLead glyph={RoomsOutlinedIcon} />}>
            <div className="flex min-w-0 flex-1 items-center py-[2px]">
              <span
                className={
                  'min-w-0 flex-1 truncate ' + BODY_4A + ' ' +
                  (ready ? 'text-[var(--text-default-body)]' : 'text-[var(--text-default-placeholder)]')
                }
              >
                {ready ? handle : 'r/the-tuesday-room'}
              </span>
            </div>
          </SettingsField>
        </FieldGroup>

        <FieldGroup label="First members" htmlFor="room-email" note={`Up to ${MAX_EMAILS} at a time`}>
          <EmailFields emails={emails} onChange={setEmails} max={MAX_EMAILS} idPrefix="room" />
          {/* The owner's note (2026-12-17), under the addresses it is about. */}
          <span className="mt-[8px] flex">
            <BannerFyi parts={['Emails that aren’t on Relethe yet get an invite to join.']} />
          </span>
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}
