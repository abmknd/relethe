import { useEffect, useRef, useState } from 'react';
import {
  BannerAnnouncement, BannerFyi, Button, DiscardDialog, EmailFields, EmptyState, FieldGroup, FieldLead, isEmail, Modal, ModalForm,
  Progress, RecipientsDropdown, SettingsBar, SettingsField, useLeave, BODY_4A,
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

/**
 * CREATE A ROOM — the invite modal's grammar, for a room: `SettingsBar` with
 * the verb on the right, the reading nook (a book landing on a stool by an
 * armchair, drawn for this modal) over the form, the yellow
 * `BannerAnnouncement` saying what a room is, then `FieldGroup`s.
 * The handle is derived from the name and shown read-only, the way the
 * invite link is: the server owns it.
 *
 * CREATE DOES NOT CUT TO THE SUCCESS SCREEN (owner, 2026-12-22). The dotted
 * `Progress` fills under the info banner first, with the form held still. The
 * prototype plays it on a clock; the real request will drive `made` instead.
 */
const MAKING_MS = 2200;
/** How long 100% is left on screen before the success state. */
const MADE_MS = 450;

export function CreateRoomModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [emails, setEmails] = useState<string[]>(['']);
  const [done, setDone] = useState<{ handle: string; invited: string[] } | null>(null);

  /** 0 to 100 while the room is being made; null before. */
  const [made, setMade] = useState<number | null>(null);
  const making = made !== null;
  const bar = useRef<HTMLDivElement>(null);

  const handle = roomHandle(name);
  const ready = name.trim().length >= 2;
  const guard = useLeave(Boolean(name.trim() || emails.some((e) => e.trim())), onClose);
  const invited = emails.map((e) => e.trim()).filter(isEmail);

  useEffect(() => {
    if (!making) return;
    bar.current?.scrollIntoView({
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    const from = performance.now();
    const tick = setInterval(() => {
      const t = performance.now() - from;
      if (t >= MAKING_MS + MADE_MS) setDone({ handle, invited });
      else {
        // Quick off the mark, a breath in the middle, then home.
        const u = Math.min(1, t / MAKING_MS);
        setMade(100 * (u + 0.09 * Math.sin(2 * Math.PI * u)));
      }
    }, 50);
    return () => clearInterval(tick);
    // The form is held still while this runs, so what it read at the start holds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [making]);
  /* Nothing to go back to for these two seconds: the room is being made. */
  const leave = making ? () => {} : guard.leave;

  if (done) {
    return (
      <Modal open onClose={onClose} label="Room set up" top="tall">
        <SettingsBar title="Create a room" onBack={onClose} backLabel="Back" />
        <div className="flex w-full justify-center">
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
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={leave} label="Create a room" top="tall">
      <DiscardDialog guard={guard} title="Leave this room unmade?" body="The name and the people you’ve added will be lost." />
      <SettingsBar
        title="Create a room"
        onBack={leave}
        action={
          <Button tone="fill" disabled={!ready || making} onClick={() => setMade(0)}>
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

        <fieldset disabled={making} className="contents">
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
        </fieldset>
        {making && (
          <div ref={bar} className="scroll-mb-[20px] animate-[rb-fade-in_200ms_ease-out]">
            <Progress variant="dots" label="Creating your room" value={made} />
          </div>
        )}
      </ModalForm>
    </Modal>
  );
}
