import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  Avatar, BadgeButton, BannerAnnouncement, Button, ButtonText, Check, Chip, ConfirmDialog, DiscardDialog, EmailFields, FieldBadgeButton, FieldGroup, isEmail,
  ListHead, Modal, ModalForm, readImage, RoomMark, SaveButton, SeatField, SettingsBar, SettingsField, toast, useLeave, VerdictDialog, BODY_4A, TITLE_3,
} from '../ds';
import { Camera02Icon, Delete02Icon, Image02Icon, RoomsOutlinedIcon, VolleyballIcon } from '../../assets/system-icons';
import { Bin } from '../../assets/spot-illustrations';
import { CreateRoomModal } from './rooms';
import { ROOM_NAME_MAX } from './roomsData';
import { ABOUT_MAX, EVENT_MAX, HOUSE_TITLE_MAX, OWNS_MOST, personOf, picOf, ROOM_MAX, type Room, type RoomEvent } from './roomsSeed';
import {
  addCo, adminsOf, cancelEvent, createRoom, deleteRoom, demote, editRoom, endHouse, eventsOf, firstOf, handleTaken, heirsOf, kick, leaveLive, leaveRoom, leftIn,
  num, openHouse, owns, revokeInvite, roomBy, roomModal, rooms, runs, saveEvent, sendInvites, sizeOf, useRoomsGo, validCap,
  type EventForm, type RoomModalSpec,
} from './roomsStore';
import { RoomArt } from './roomsKit';
import { EVENT_LIMIT } from './roomsShared';

/** EVERY POP-UP ON THE ROOMS PAGES, mounted once. `roomModal` says which. */

const MAX_EMAILS = 3;
const shut = () => roomModal.set(null);
const typedOf = (emails: string[]) => emails.map((e) => e.trim()).filter(Boolean);

/** A set you pick one from: a room, or how people get in. */
function PickOne<K extends string>({ items, value, onPick, label }: { items: [K, string][]; value: K | ''; onPick: (k: K) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-[8px]">
      {items.map(([k, name]) => (
        <Chip key={k} size="md" toggle active={k === value} onClick={() => onPick(k)}>{name}</Chip>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------- invite
function InviteToRoom({ start }: { start: string }) {
  const s = rooms.use();
  const open = s.rooms.filter((r) => runs(r) && leftIn(r) > 0);
  const [room, setRoom] = useState(start);
  const [emails, setEmails] = useState(['']);
  const typed = typedOf(emails);
  const guard = useLeave(typed.length > 0, shut);
  const r = roomBy(s, room);
  if (!r) return null;
  const n = leftIn(r);
  return (
    <Modal open onClose={guard.leave} label="Invite people" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Invite people"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={typed.length === 0 || !typed.every(isEmail)}
            onClick={() => {
              shut();
              sendInvites(room, typed);
            }}
          >
            SEND
          </Button>
        }
      />
      <ModalForm>
        <BannerAnnouncement
          glyph={RoomsOutlinedIcon}
          parts={[{ link: `${n} ${n === 1 ? 'place' : 'places'}` }, ` left in ${r.name}. An invite holds no place, so it expires if the room fills first.`]}
        />
        {open.length > 1 && (
          <FieldGroup label="Room">
            <PickOne label="Room" items={open.map((x) => [x.id, x.name])} value={room} onPick={setRoom} />
          </FieldGroup>
        )}
        <FieldGroup label="Who" htmlFor="room-invite-email" note={`Up to ${MAX_EMAILS} at a time`}>
          <EmailFields emails={emails} onChange={setEmails} max={MAX_EMAILS} idPrefix="room-invite" />
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// ---------------------------------------------------------------- edit room
/** `profile / setting`'s cover and photo, for a room: the banner band, the
 *  square picture over its edge, then the two lines people read. */
function EditRoom({ r }: { r: Room }) {
  const [name, setName] = useState(r.name);
  const [about, setAbout] = useState(r.about);
  const [pic, setPic] = useState(r.pic);
  const [bn, setBn] = useState(r.bn);
  const pickPic = useRef<HTMLInputElement>(null);
  const pickBn = useRef<HTMLInputElement>(null);
  const dirty = name.trim() !== r.name || about.trim() !== r.about || pic !== r.pic || bn !== r.bn;
  const guard = useLeave(dirty, shut);
  const pick = (put: (src: string) => void) => async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const image = await readImage(file);
    if (image) put(image.src);
    else toast('That file isn’t a picture we can open.', { type: 'error' });
  };
  const banner = picOf(bn);
  return (
    <Modal open onClose={guard.leave} label="Edit room" top="tall">
      <DiscardDialog guard={guard} />
      <input ref={pickBn} type="file" accept="image/*" hidden onChange={pick(setBn)} />
      <input ref={pickPic} type="file" accept="image/*" hidden onChange={pick(setPic)} />
      <SettingsBar
        title="Edit room"
        onBack={guard.leave}
        action={
          <SaveButton
            disabled={!dirty || name.trim().length < 2}
            onClick={() => {
              editRoom(r.id, { name: name.trim(), about: about.trim(), pic, bn });
              shut();
              toast('Room updated');
            }}
          />
        }
      />
      <div className="relative h-[130px] w-full shrink-0 overflow-hidden bg-[var(--surface-primary-subtle)]">
        {banner
          ? <img src={banner} alt="" className="size-full object-cover" />
          : <div className="size-full p-[16px]"><SeatField size="banner" taken={r.m.length} total={ROOM_MAX} /></div>}
        <div className="absolute inset-0 flex items-center justify-center gap-[12px]">
          <BadgeButton glyph={Image02Icon} label="Upload a banner" onClick={() => pickBn.current?.click()} />
          {bn && <BadgeButton glyph={Delete02Icon} label="Remove the banner" onClick={() => setBn(undefined)} />}
        </div>
      </div>
      <div className="flex w-full shrink-0 items-end justify-between gap-[12px] border-b border-[var(--border-neutral-default)] px-[20px] pb-[20px]">
        <span className="relative -mt-[36px] flex">
          <RoomMark name={name || r.name} src={picOf(pic)} size={88} />
          <span className="absolute bottom-[4px] right-[4px] flex">
            <FieldBadgeButton tone="subtle" glyph={Camera02Icon} label="Change the picture" onClick={() => pickPic.current?.click()} />
          </span>
        </span>
        {pic && <ButtonText onClick={() => setPic(undefined)}>Remove picture</ButtonText>}
      </div>
      <ModalForm>
        <FieldGroup
          label="Room name"
          htmlFor="edit-room-name"
          note={`${name.length}/${ROOM_NAME_MAX}`}
          hint={`The handle stays r/${r.id}, so links keep working.`}
        >
          <SettingsField id="edit-room-name" value={name} onChange={(v) => setName(v.slice(0, ROOM_NAME_MAX))} />
        </FieldGroup>
        <FieldGroup label="Short description" htmlFor="edit-room-about" note={`${about.length}/${ABOUT_MAX}`}>
          <SettingsField
            id="edit-room-about"
            value={about}
            onChange={(v) => setAbout(v.slice(0, ABOUT_MAX))}
            placeholder="One line people read before they accept"
          />
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// -------------------------------------------------------------------- event
function EventModal({ start, e }: { start: string; e?: RoomEvent }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const mine = s.rooms.filter(runs);
  const [room, setRoom] = useState(start);
  const [emails, setEmails] = useState(['']);
  const [dirty, setDirty] = useState(false);
  const [cap, setCap] = useState(num(e?.cap ?? EVENT_MAX));
  const [f, setF] = useState<EventForm>({
    name: e?.name ?? '', about: e?.about ?? '', date: e?.date ?? '', start: e?.start ?? '19:00', end: e?.end ?? '20:00',
    where: e?.where ?? 'Online', cap: e?.cap ?? EVENT_MAX, how: e?.how ?? 'email', code: e?.code ?? '',
  });
  const put = (v: Partial<EventForm>) => {
    setF({ ...f, ...v });
    setDirty(true);
  };
  const guard = useLeave(dirty || typedOf(emails).length > 0, shut);
  const typed = f.how === 'email' && !e ? typedOf(emails) : [];
  const least = Math.max(1, e?.going ?? 1);
  const places = validCap(cap, least);
  const late = Boolean(f.start && f.end && f.end <= f.start);
  const code = (f.code ?? '').trim();
  const ready =
    f.name.trim().length >= 2 && Boolean(f.date && f.start && f.end) && !late && places !== null && Boolean(f.where.trim()) &&
    typed.every(isEmail) && (f.how === 'email' || /^[a-z0-9]{4,16}$/i.test(code));
  const save = () => {
    if (places === null) return;
    const id = saveEvent(room, {
      ...f, name: f.name.trim(), about: f.about.trim(), where: f.where.trim(), cap: places, code: f.how === 'passcode' ? code.toUpperCase() : undefined,
    }, e?.id);
    shut();
    go({ at: 'event', id });
    toast(e ? 'Event updated' : 'Event created', {
      description: e
        ? 'Everyone who’s going has been told.'
        : f.how === 'passcode' ? 'Share the passcode with whoever you want there.' : typed.length ? 'Your invites are out.' : undefined,
    });
  };
  const title = e ? 'Edit event' : 'Create an event';
  return (
    <Modal open onClose={guard.leave} label={title} top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title={title}
        onBack={guard.leave}
        action={<Button tone="fill" disabled={!ready || Boolean(e && !dirty)} onClick={save}>{e ? 'SAVE' : 'CREATE'}</Button>}
      />
      <ModalForm>
        {!e && (
          <FieldGroup label="Organized by">
            <PickOne label="Organized by" items={mine.map((x) => [x.id, x.name])} value={room} onPick={setRoom} />
          </FieldGroup>
        )}
        <FieldGroup label="Event name" htmlFor="event-name">
          <SettingsField id="event-name" value={f.name} placeholder="Teardown night, pricing pages" onChange={(v) => put({ name: v.slice(0, 80) })} />
        </FieldGroup>
        <FieldGroup label="What happens" note="Optional" htmlFor="event-about">
          <SettingsField id="event-about" rows={96} value={f.about} placeholder="What people should bring or expect" onChange={(v) => put({ about: v.slice(0, 400) })} />
        </FieldGroup>
        <FieldGroup label="Date" htmlFor="event-date">
          <SettingsField id="event-date" type="date" value={f.date} onChange={(date) => put({ date })} />
        </FieldGroup>
        <div className="grid w-full grid-cols-2 items-start gap-[12px]">
          <FieldGroup label="Starts" htmlFor="event-start">
            <SettingsField id="event-start" type="time" value={f.start} onChange={(v) => put({ start: v })} />
          </FieldGroup>
          <FieldGroup label="Ends" htmlFor="event-end" error={late ? 'It has to end after it starts.' : undefined} errorId="event-end-error">
            <SettingsField id="event-end" type="time" value={f.end} invalid={late} describedBy={late ? 'event-end-error' : undefined} onChange={(v) => put({ end: v })} />
          </FieldGroup>
        </div>
        <FieldGroup label="Where" htmlFor="event-where">
          <SettingsField id="event-where" value={f.where} placeholder="Online, or an address" onChange={(where) => put({ where })} />
        </FieldGroup>
        <FieldGroup
          label="Places"
          htmlFor="event-cap"
          note={`Up to ${EVENT_LIMIT}`}
          error={places === null ? `Between ${num(least)} and ${EVENT_LIMIT}.` : undefined}
          errorId="event-cap-error"
        >
          <SettingsField
            id="event-cap"
            value={cap}
            invalid={places === null}
            describedBy={places === null ? 'event-cap-error' : undefined}
            onChange={(v) => {
              setCap(v);
              setDirty(true);
            }}
          />
        </FieldGroup>
        <FieldGroup label="How people get in">
          <div className="flex flex-col gap-[12px]">
            <PickOne
              label="How people get in"
              items={[['email', 'Email invite'], ['passcode', 'Passcode']]}
              value={f.how}
              onPick={(how) => put({ how })}
            />
            {f.how === 'passcode' ? (
              <SettingsField label="Passcode" value={f.code} placeholder="At least 4 letters or numbers" onChange={(v) => put({ code: v.slice(0, 16) })} />
            ) : (
              !e && <EmailFields emails={emails} onChange={setEmails} max={MAX_EMAILS} idPrefix="event" />
            )}
          </div>
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// --------------------------------------------------------------- open-house
function StartHouse() {
  const go = useRoomsGo();
  const [title, setTitle] = useState('');
  const guard = useLeave(Boolean(title.trim()), shut);
  return (
    <Modal open onClose={guard.leave} label="Start an Open-house">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Start an Open-house"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={title.trim().length < 2}
            onClick={() => {
              shut();
              openHouse(title.trim());
              go({ at: 'live' });
            }}
          >
            GO LIVE
          </Button>
        }
      />
      <ModalForm>
        <BannerAnnouncement
          glyph={VolleyballIcon}
          parts={['A live call with audio, video and chat. ', { link: 'Anyone can walk in' }, ' while it runs, and it ends when you end it.']}
        />
        <FieldGroup label="What’s it about" htmlFor="house-title" note={`${title.length}/${HOUSE_TITLE_MAX}`}>
          <SettingsField
            id="house-title"
            value={title}
            onChange={(v) => setTitle(v.slice(0, HOUSE_TITLE_MAX))}
            placeholder="What are you stuck on this week?"
          />
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// ------------------------------------------------------------------ leaving
/** One person in a list you choose one from. */
function PickPerson({ n, line, on, disabled, onPick }: { n: string; line: string; on: boolean; disabled?: boolean; onPick: () => void }) {
  return (
    <label
      className={
        'flex w-full items-center gap-[8px] rounded-[8px] p-[12px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
        (disabled ? 'cursor-not-allowed' : 'row-glare cursor-pointer')
      }
    >
      <Avatar name={personOf(n).avatar} person={n} size="lg" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={'truncate ' + TITLE_3 + (disabled ? ' text-[var(--text-default-placeholder)]' : ' text-[var(--text-default-heading)]')}>{n}</span>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_4A}>{line}</span>
      </span>
      <Check shape="circle" checked={on} disabled={disabled} name="pick-person" value={n} onChange={onPick} />
    </label>
  );
}

/**
 * AN OWNER LEAVING: hand the room to an admin, or it goes with you. No
 * petition and no countdown (Notion, Rooms: owner exit).
 */
function OwnerExit({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const admins = adminsOf(r);
  const able = heirsOf(r);
  const [picking, setPicking] = useState(false);
  const [heir, setHeir] = useState(able.length === 1 ? able[0].n : '');
  const events = s.events.filter((e) => e.room === r.id && !e.past && !e.off).length;
  const home = () => go({ at: 'row', row: 'Rooms' });
  if (picking) {
    return (
      <ConfirmDialog
        open
        title={`Who takes over ${r.name}?`}
        body="Pick one of your admins. They’re told right away, with what owning a room means."
        action="TRANSFER AND LEAVE"
        cancel="BACK"
        disabled={!heir}
        onCancel={() => setPicking(false)}
        onConfirm={() => {
          shut();
          home();
          leaveRoom(r.id, heir);
          toast(`${r.name} is ${firstOf(heir)}’s now`, { description: `${firstOf(heir)} has been told, with what to do next.` });
        }}
      >
        <div role="radiogroup" aria-label="Admins" className="flex flex-col gap-[8px]">
          {admins.map(({ n }) => {
            const full = OWNS_MOST.includes(n);
            return (
              <PickPerson
                key={n}
                n={n}
                on={heir === n}
                disabled={full}
                line={full ? 'Already owns 11 rooms, the most there is' : personOf(n).line}
                onPick={() => setHeir(n)}
              />
            );
          })}
        </div>
      </ConfirmDialog>
    );
  }
  return (
    <ConfirmDialog
      open
      title="You’re leaving room"
      body={
        admins.length
          ? 'Hand it to an admin and it carries on without you. Or take it down with you.'
          : 'You haven’t made anyone an admin, so there’s nobody to hand it to yet.'
      }
      action=""
      onConfirm={shut}
      onCancel={shut}
      note="Leaving room is deleting room unless you transfer ownership"
      actions={
        <>
          <Button tone="fill" block disabled={able.length === 0} onClick={() => setPicking(true)}>TRANSFER OWNERSHIP AND LEAVE</Button>
          <Button
            tone="danger"
            block
            onClick={() => {
              shut();
              home();
              deleteRoom(r.id);
              toast(`You left, and ${r.name} was deleted`, {
                description: r.m.length > 1 ? 'Its people, and anyone going to its events, have been told.' : undefined,
              });
            }}
          >
            LEAVE AND DELETE ROOM
          </Button>
          {admins.length === 0 && r.m.length > 1 && (
            <Button
              tone="subtle"
              block
              onClick={() => {
                shut();
                go({ at: 'room', id: r.id, sub: 'people' });
              }}
            >
              MAKE SOMEONE AN ADMIN FIRST
            </Button>
          )}
        </>
      }
    >
      <div className="rounded-[8px] bg-[var(--surface-neutral-subtle)] p-[12px]">
        <ListHead art={<RoomArt room={r} />} title={r.name} line={sizeOf(r) + (events ? `, ${events} upcoming ${events === 1 ? 'event' : 'events'}` : '')} />
      </div>
    </ConfirmDialog>
  );
}

function CoCreator({ e }: { e: RoomEvent }) {
  const r = roomBy(rooms.use(), e.room);
  const [who, setWho] = useState('');
  const list = (r?.m ?? []).map((x) => x.n).filter((n) => n !== e.by && !e.co.includes(n));
  return (
    <ConfirmDialog
      open
      title="Add a co-creator"
      body="They can edit or cancel this event. It doesn’t make them an admin of the room."
      action="ADD"
      disabled={!who}
      onCancel={shut}
      onConfirm={() => {
        shut();
        addCo(e.id, who);
      }}
    >
      <div role="radiogroup" aria-label="People in the room" className="app-scroll flex max-h-[280px] flex-col gap-[8px] overflow-y-auto">
        {list.map((n) => <PickPerson key={n} n={n} line={personOf(n).line} on={who === n} onPick={() => setWho(n)} />)}
      </div>
    </ConfirmDialog>
  );
}

// --------------------------------------------------------------------- host
function Ask({ title, body, action, cancel, tone, art, run }: {
  title: string;
  body: string;
  action: string;
  cancel?: string;
  tone?: 'danger';
  art?: ReactNode;
  run: () => void;
}) {
  return (
    <ConfirmDialog
      open
      title={title}
      body={body}
      action={action}
      cancel={cancel}
      tone={tone}
      art={art}
      onCancel={shut}
      onConfirm={() => {
        shut();
        run();
      }}
    />
  );
}

export function RoomModals() {
  const s = rooms.use();
  const m = roomModal.use();
  const go = useRoomsGo();
  const [verdict, setVerdict] = useState<{ title: string; body: string } | null>(null);
  if (verdict) return <VerdictDialog title={verdict.title} body={verdict.body} onClose={() => setVerdict(null)} />;
  return m && pick(m);

  function pick(m: RoomModalSpec): ReactNode {
    if (m.k === 'create') {
      return (
        <CreateRoomModal
          onClose={shut}
          live={{
            from: m.from,
            taken: (id) => handleTaken(rooms.get(), id),
            onMade: (id, name, invited) => {
              createRoom(id, name, invited);
              if (m.from) leaveLive();
            },
            onDone: (id) => {
              shut();
              go({ at: 'room', id });
            },
          }}
        />
      );
    }
    if (m.k === 'house') return <StartHouse />;
    if (m.k === 'endHouse') {
      return <Ask title="End it for everyone?" body="The call closes for everyone in it." action="END OPEN-HOUSE" cancel="KEEP GOING" run={endHouse} />;
    }
    if (m.k === 'revoke') {
      const x = s.sent.find((y) => y.id === m.id);
      if (!x) return null;
      const said = `They can’t use it to get into ${roomBy(s, x.room)?.name} anymore. You can invite them again.`;
      return (
        <Ask
          title={`Revoke ${x.to}’s invite?`}
          body={said}
          action="REVOKE"
          run={() => {
            revokeInvite(x.id);
            setVerdict({ title: 'Invite revoked', body: said });
          }}
        />
      );
    }
    if (m.k === 'cancelEvent' || m.k === 'coCreator') {
      const e = eventsOf(s).find((y) => y.id === m.id);
      if (!e) return null;
      if (m.k === 'coCreator') return <CoCreator e={e} />;
      return (
        <Ask
          title={`Cancel ${e.name}?`}
          body={`${num(e.going)} ${e.going === 1 ? 'person' : 'people'} will be told it’s off.`}
          action="CANCEL EVENT"
          cancel="KEEP IT"
          run={() => {
            cancelEvent(e.id);
            toast('Event cancelled', { description: 'Everyone who was going has been told.' });
          }}
        />
      );
    }
    const r = roomBy(s, m.room);
    if (!r) return null;
    if (m.k === 'invite') return <InviteToRoom start={r.id} />;
    if (m.k === 'edit') return <EditRoom r={r} />;
    if (m.k === 'event') return <EventModal start={r.id} e={s.events.find((e) => e.id === m.id)} />;
    if (m.k === 'demote') {
      const { n } = m;
      return (
        <Ask
          title={`Remove ${firstOf(n)} as admin?`}
          body={`${firstOf(n)} stays in the room as a member.`}
          action="REMOVE AS ADMIN"
          run={() => demote(r.id, n)}
        />
      );
    }
    if (m.k === 'kick') {
      const { n } = m;
      return (
        <Ask
          title={`Remove ${firstOf(n)} from ${r.name}?`}
          body={`${firstOf(n)} loses access to the room at once. Your one-to-one messages with them stay.`}
          action="REMOVE"
          run={() => kick(r.id, n)}
        />
      );
    }
    if (m.k === 'leave') {
      if (owns(r)) return <OwnerExit r={r} />;
      return (
        <Ask
          title={`Leave ${r.name}?`}
          body="You lose access to what was said in it. Your one-to-one messages stay, and so do the events you’re going to."
          action="LEAVE ROOM"
          run={() => {
            go({ at: 'row', row: 'Rooms' });
            leaveRoom(r.id);
            toast(`You left ${r.name}`);
          }}
        />
      );
    }
    const n = s.events.filter((e) => e.room === r.id && !e.past && !e.off).length;
    const many = r.m.length > 1;
    return (
      <Ask
        tone="danger"
        art={<Bin size={150} />}
        title="Delete this for good?"
        body={
          `${r.name}${n ? ` and its ${n} upcoming ${n === 1 ? 'event' : 'events'}` : ''} will be gone` +
          `${many ? ` for all ${r.m.length} people, and they’ll be told` : ''}. There’s no getting it back.`
        }
        action="DELETE"
        run={() => {
          go({ at: 'row', row: 'Rooms' });
          deleteRoom(r.id);
          toast(`${r.name} was deleted`, { description: many ? 'Everyone in it has been told.' : undefined });
        }}
      />
    );
  }
}
