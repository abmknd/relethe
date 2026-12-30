import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  Avatar, AvatarStack, BadgeButton, BadgeText, BannerAnnouncement, Button, ButtonText, Check, ConfirmDialog, CopyTag, copyText, DateField, DiscardDialog, EditAvatarButton, EmailFields, EmptyState, FieldAction, FieldBadgeButton, FieldGroup, FieldLead, FloatPanel, isEmail,
  Modal, ModalForm, PeoplePicker, PickField, readImage, RecipientsDropdown, RoomMark, RoomPicker, SaveButton, SeatField, SettingsBar, SettingsField, SwitchButton, TimeField, greenSuccessToast, redErrorToast, useLeave, UserMeta, VerdictDialog, BODY_4A,
} from '../ds';
import {
  ArrowRight01SharpIcon, Camera02Icon, CopyIcon, Delete02Icon, Edit02Icon, GlobalIcon, Image02Icon, RoomsOutlinedIcon, Tick02Icon, VolleyballIcon,
} from '../../assets/system-icons';
import { Bin, InviteSent, InviteSomeone } from '../../assets/spot-illustrations';
import { CreateRoomModal } from './rooms';
import { ROOM_NAME_MAX } from './roomsData';
import { ABOUT_MAX, GREETING_MAX, HOUSE_TITLE_MAX, ME, personOf, picOf, ROOM_MAX, type Room, type RoomEvent, type WhoSpeaks } from './roomsSeed';
import {
  addCo, appoint, cancelEvent, clock, dayOf, createRoom, deleteRoom, demote, editRoom, endHouse, eventsOf, finishSalon, firstOf, handleTaken, heirsOf, isoToday, kick, leaveLive, leaveRoom, leftIn,
  live, namesOf, newSalonId, nextSalon, num, openHouse, owns, revokeInvite, roomBy, roomModal, rooms, runs, salonCode, salonLink, saveEvent, sendInvites, sizeOf, useRoomsGo,
  postponeEvent, type EventForm, type NewTime, type RoomModalSpec,
} from './roomsStore';
import { setFollows } from './followStore';
import { SalonModal } from './roomsEvents';
import { RoomArt } from './roomsKit';
import { WhoCanSpeak } from './callParts';
import { OpenHouseModal } from './roomsLive';
import { ManageAdmins, RoomRules, RoomSettings, RoomSuccessor } from './roomsSettings';
import { facesOf } from './roomsShared';

/** EVERY POP-UP ON THE ROOMS PAGES, mounted once. `roomModal` says which. */

const MAX_EMAILS = 3;
const shut = () => roomModal.set(null);
const typedOf = (emails: string[]) => emails.map((e) => e.trim()).filter(Boolean);

/** WHICH ROOM, as the Invited field is: its picture and name, and a list you
 *  pick one from. With one room there is nothing to pick, so the pencil greys. */
function RoomField({ id, label, rooms: list, value, onPick }: { id: string; label: string; rooms: Room[]; value: string; onPick?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const r = list.find((x) => x.id === value);
  if (!r) return null;
  return (
    <FieldGroup label={label} htmlFor={id}>
      <PickField
        id={id}
        label={label}
        value={r.name}
        lead={<RoomMark name={r.name} src={picOf(r.pic)} size={20} />}
        glyph={Edit02Icon}
        locked={!onPick || list.length < 2}
        open={open}
        onToggle={() => setOpen((o) => !o)}
        anchor={anchor}
      />
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label="Choose a room" width={320}>
        <RoomPicker
          title="Choose a room"
          rooms={list.map((x) => ({ id: x.id, name: x.name, src: picOf(x.pic) }))}
          value={value}
          onPick={(k) => {
            onPick?.(k);
            setOpen(false);
          }}
        />
      </FloatPanel>
    </FieldGroup>
  );
}

// ------------------------------------------------------------------- invite
/** The room a pop-up is about, where it isn't yours to pick. */
function RoomTag({ r, tone = 'primary' }: { r: Room; tone?: 'primary' | 'secondary' }) {
  return <BadgeText size="sm" tone={tone}>{r.name}</BadgeText>;
}

/**
 * INVITE PEOPLE, in the invite modal's parts and in three steps (owner,
 * 2026-12-24): the addresses, "are you sure" with who they are, and the
 * pigeon. From inside a room it is about that room alone; `pick` is the
 * Invites page, which has no room of its own.
 */
function InviteToRoom({ start, pick }: { start: string; pick: boolean }) {
  const s = rooms.use();
  const open = s.rooms.filter((r) => runs(r) && leftIn(r) > 0);
  const [room, setRoom] = useState(start);
  const [emails, setEmails] = useState(['']);
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const typed = [...new Set(typedOf(emails))];
  const guard = useLeave(typed.length > 0, shut);
  const r = roomBy(s, room);
  if (!r) return null;
  const n = leftIn(r);
  const many = typed.length > 1;
  if (sent) {
    return (
      <Modal open onClose={shut} label="Invites sent" top="tall">
        <SettingsBar title="Invite people" onBack={shut} />
        <div className="flex w-full justify-center">
          <EmptyState
            kind="success"
            art={InviteSent}
            bleed
            title={many ? 'On their way' : 'On its way'}
            body={`They’re in ${r.name} as soon as they accept. You can watch for it under Invites, Sent.`}
            action="DONE"
            onAction={shut}
          />
        </div>
      </Modal>
    );
  }
  return (
    <Modal open onClose={guard.leave} label="Invite people" top="tall">
      <DiscardDialog guard={guard} />
      {asking && (
        <ConfirmDialog
          open
          centred
          art={<InviteSomeone size={120} />}
          over={<RoomTag r={r} tone="secondary" />}
          title={<>You’re about to invite {many ? 'these' : 'this'}<br />{many ? 'people' : 'person'} to the room</>}
          body="Are you sure?"
          action={many ? 'SEND INVITES' : 'SEND INVITE'}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            sendInvites(room, typed);
            setSent(true);
          }}
        >
          <div className="flex justify-center"><RecipientsDropdown emails={typed} asking /></div>
        </ConfirmDialog>
      )}
      <SettingsBar
        title="Invite people"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={typed.length === 0 || !typed.every(isEmail)}
            onClick={() => setAsking(true)}
          >
            SEND
          </Button>
        }
      />
      <ModalForm>
        <BannerAnnouncement
          glyph={RoomsOutlinedIcon}
          parts={[{ link: `${n} ${n === 1 ? 'seat' : 'seats'}` }, ` left in ${r.name}. An invite holds no seat, so it expires if the room fills first.`]}
        />
        {pick && open.length > 1
          ? <RoomField id="room-invite-room" label="Inviting to join:" rooms={open} value={room} onPick={setRoom} />
          : <FieldGroup label="Inviting to join:"><span className="flex"><RoomTag r={r} /></span></FieldGroup>}
        <FieldGroup label="Who" htmlFor="room-invite-email" note={`Up to ${MAX_EMAILS} at a time`}>
          <EmailFields emails={emails} onChange={setEmails} max={MAX_EMAILS} idPrefix="room-invite" />
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// ---------------------------------------------------------------- edit room
/** `profile / setting`'s cover and photo, for a room: the banner band, the
 *  square picture over its edge, then the name and description. */
function EditRoom({ r, shut }: { r: Room; shut: () => void }) {
  const [name, setName] = useState(r.name);
  const [about, setAbout] = useState(r.about);
  const [greeting, setGreeting] = useState(r.greeting ?? '');
  const [card3d, setCard3d] = useState(!r.plainGreeting);
  const [pic, setPic] = useState(r.pic);
  const [bn, setBn] = useState(r.bn);
  const pickPic = useRef<HTMLInputElement>(null);
  const pickBn = useRef<HTMLInputElement>(null);
  const dirty = name.trim() !== r.name || about.trim() !== r.about || greeting.trim() !== (r.greeting ?? '') || card3d === Boolean(r.plainGreeting) || pic !== r.pic || bn !== r.bn;
  const guard = useLeave(dirty, shut);
  const pick = (put: (src: string) => void) => async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const image = await readImage(file);
    if (image) put(image.src);
    else redErrorToast('That file isn’t a picture we can open.');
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
              const { name: n, about: a, greeting: g, plainGreeting: pg, pic: p, bn: b } = r;
              editRoom(r.id, { name: name.trim(), about: about.trim(), greeting: greeting.trim() || undefined, plainGreeting: !card3d, pic, bn });
              shut();
              greenSuccessToast('Room updated', { undo: () => editRoom(r.id, { name: n, about: a, greeting: g, plainGreeting: pg, pic: p, bn: b }) });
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
        <EditAvatarButton label="The room’s picture" onUpload={() => pickPic.current?.click()} onRemove={pic ? () => setPic(undefined) : undefined} />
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
        <FieldGroup label="Description" htmlFor="edit-room-about" note={`${about.length}/${ABOUT_MAX}`}>
          <SettingsField
            id="edit-room-about"
            rows={96}
            value={about}
            onChange={(v) => setAbout(v.slice(0, ABOUT_MAX))}
            placeholder="What people read before they accept"
          />
        </FieldGroup>
        {/* The owner’s own words, so an admin doesn’t get to change them. */}
        {owns(r) && <FieldGroup label="Greeting card" htmlFor="edit-room-greeting" note={`${greeting.length}/${GREETING_MAX}`} hint={(
          <span className="flex items-center justify-between gap-[12px]">
            Your members’ first impression of you as room owner.
            <span className="flex shrink-0 items-center gap-[8px]"><SwitchButton label="3D card" on={card3d} onChange={setCard3d} /><span aria-hidden>3D card</span></span>
          </span>
        )}>
          <SettingsField
            id="edit-room-greeting"
            rows={96}
            value={greeting}
            onChange={(v) => setGreeting(v.slice(0, GREETING_MAX))}
            placeholder="Thanks for joining! I created this room for"
          />
        </FieldGroup>}
      </ModalForm>
    </Modal>
  );
}

// -------------------------------------------------------------------- salon
/** EVERYONE IN THE ROOM, less whoever the host ticks. The field keeps saying
 *  everyone; who is left out stands under it. */
function Invited({ r, keep, out, onChange }: { r: Room; keep: string[]; out: string[]; onChange: (out: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const list = r.m.map((x) => x.n).filter((n) => !keep.includes(n));
  const off = list.filter((n) => out.includes(n));
  return (
    <FieldGroup label="Invited" htmlFor="event-invited" hint={list.length === 0 && 'Just you so far. Whoever joins the room is invited too.'}>
      <PickField
        id="event-invited"
        label="Invited"
        value="Everyone in the room"
        glyph={list.length > 0 ? Edit02Icon : undefined}
        open={open}
        onToggle={() => setOpen((o) => !o)}
        anchor={anchor}
      />
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label="Exclude members" width={320}>
        <PeoplePicker title="Exclude members" people={facesOf(list)} picked={out} onChange={onChange} />
      </FloatPanel>
      {off.length > 0 && (
        <div className="flex w-full items-center gap-[8px]">
          <AvatarStack size="sm" people={facesOf(off)} />
          <ButtonText trail={ArrowRight01SharpIcon} onClick={() => setOpen(true)}>
            {off.length > 3 ? 'and others are excluded' : `${namesOf(off.map(firstOf))} ${off.length > 1 ? 'are' : 'is'} excluded`}
          </ButtonText>
        </div>
      )}
    </FieldGroup>
  );
}

/** A field that says what was set and can't be changed here. */
function Fixed({ label, children }: { label: string; children: string }) {
  return (
    <FieldGroup label={label}>
      <p className={'w-full whitespace-pre-line rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-subtle)] px-[16px] py-[14px] text-[var(--text-default-caption)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' + BODY_4A}>{children}</p>
    </FieldGroup>
  );
}

/** POSTPONE (owner, 2026-12-25): the salon as it stands, all of it fixed, then a
 *  new date under a rule. The old one stays in view above it. */
function PostponeModal({ e }: { e: RoomEvent }) {
  const shut = () => roomModal.set({ k: 'salon', id: e.id });
  const [t, setT] = useState<NewTime | null>(null);
  const [kept, setKept] = useState(false);
  const guard = useLeave(t !== null, shut);
  const r = roomBy(rooms.use(), e.room);
  const put = (v: Partial<NewTime>) => setT((x) => x && { ...x, ...v });
  const late = Boolean(t?.start && t.end && t.end <= t.start);
  const early = Boolean(t?.date && t.start && t.date + t.start <= e.date + e.start);
  const ready = Boolean(t?.date && t.start && t.end) && !late && !early;
  return (
    <Modal open onClose={guard.leave} label="Edit salon" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Edit salon"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={!kept || !ready}
            onClick={() => {
              if (!t) return;
              postponeEvent(e.id, t);
              shut();
            }}
          >
            POSTPONE
          </Button>
        }
      />
      <ModalForm>
        {r && <Fixed label="Room">{r.name}</Fixed>}
        <Fixed label="Salon topic">{e.name}</Fixed>
        {e.about && <Fixed label="Salon details">{e.about}</Fixed>}
        <div className="flex w-full flex-col gap-[24px] border-b border-[var(--border-neutral-default)] pb-[24px]">
          <Fixed label="Date">{dayOf(e.date)}</Fixed>
          <div className="grid w-full grid-cols-2 items-start gap-[12px]">
            <Fixed label="Starts">{clock(e.start)}</Fixed>
            <Fixed label="Ends">{clock(e.end)}</Fixed>
          </div>
        </div>
        {t && kept && (
          <>
            <Fixed label="New date">{dayOf(t.date)}</Fixed>
            <div className="grid w-full grid-cols-2 items-start gap-[12px]">
              <Fixed label="Starts">{clock(t.start)}</Fixed>
              <Fixed label="Ends">{clock(t.end)}</Fixed>
            </div>
          </>
        )}
        {t && !kept && (
          <>
            <FieldGroup label="New date" htmlFor="new-date">
              <DateField id="new-date" label="New date" value={t.date} min={e.date} onChange={(date) => put({ date })} />
            </FieldGroup>
            <div className="grid w-full grid-cols-2 items-start gap-[12px]">
              <FieldGroup label="Starts" htmlFor="new-start" error={early ? 'Pick a time after the old one.' : undefined} errorId="new-start-error">
                <TimeField id="new-start" label="Starts" value={t.start} invalid={early} describedBy={early ? 'new-start-error' : undefined} onChange={(start) => put({ start })} />
              </FieldGroup>
              <FieldGroup label="Ends" htmlFor="new-end" error={late ? 'It has to end after it starts.' : undefined} errorId="new-end-error">
                <TimeField id="new-end" label="Ends" value={t.end} invalid={late} describedBy={late ? 'new-end-error' : undefined} onChange={(end) => put({ end })} />
              </FieldGroup>
            </div>
          </>
        )}
        <div className="flex">
          <Button
            size="row"
            tone="subtle"
            disabled={Boolean(t) && !kept && !ready}
            onClick={() => {
              if (!t) setT({ date: '', start: e.start, end: e.end });
              else setKept(!kept);
            }}
          >
            {!t ? 'NEW DATE' : kept ? 'CHANGE NEW DATE' : 'SAVE NEW DATE'}
          </Button>
        </div>
      </ModalForm>
    </Modal>
  );
}

function EventModal({ start, pick, e, over = false }: { start: string; pick: boolean; e?: RoomEvent; over?: boolean }) {
  const s = rooms.use();
  const shut = () => roomModal.set(over && e ? { k: 'salon', id: e.id } : null);
  const mine = s.rooms.filter(runs);
  const [room, setRoom] = useState(start);
  const [id] = useState(() => e?.id ?? newSalonId());
  const [copied, setCopied] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [f, setF] = useState<EventForm>({
    name: e?.name ?? '', about: e?.about ?? '', date: e?.date ?? '', start: e?.start ?? '19:00', end: e?.end ?? '20:00', out: e?.out ?? [],
  });
  const put = (v: Partial<EventForm>) => {
    setF({ ...f, ...v });
    setDirty(true);
  };
  const guard = useLeave(dirty, shut);
  const r = roomBy(s, room);
  const no = e?.no ?? (r ? nextSalon(s, r) : 1);
  const link = salonLink(room, id, no);
  const code = r ? salonCode(r, no) : '';
  const late = Boolean(f.start && f.end && f.end <= f.start);
  const ready = f.name.trim().length >= 2 && Boolean(f.date && f.start && f.end) && !late;
  const save = () => {
    saveEvent(room, { ...f, name: f.name.trim(), about: f.about.trim() }, id);
    roomModal.set({ k: 'salon', id });
    greenSuccessToast(e ? 'Salon updated' : 'Salon created', {
      description: e
        ? 'Everyone attending has been told.'
        : r && r.m.length > 1 ? `${f.out.length ? 'Everyone you kept on the list' : `Everyone in ${r.name}`} has been invited.` : undefined,
    });
  };
  const title = e ? 'Edit salon' : 'Create a salon';
  return (
    <Modal open onClose={guard.leave} label={title} top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title={title}
        onBack={guard.leave}
        action={<Button tone="fill" disabled={!ready || Boolean(e && !dirty)} onClick={save}>{e ? 'SAVE' : 'CREATE'}</Button>}
      />
      <ModalForm>
        {!e && r && (
          <RoomField
            id="event-room"
            label="Room"
            rooms={pick ? mine : [r]}
            value={room}
            onPick={pick ? (k) => {
              setRoom(k);
              setCopied(false);
              put({ out: [] });
            } : undefined}
          />
        )}
        <FieldGroup label="Salon topic" htmlFor="event-name">
          <SettingsField id="event-name" value={f.name} placeholder="Teardown night, pricing pages" onChange={(v) => put({ name: v.slice(0, 80) })} />
        </FieldGroup>
        <FieldGroup label="Salon details" note="Optional" htmlFor="event-about">
          <SettingsField id="event-about" rows={96} value={f.about} placeholder="What members should bring or expect" onChange={(v) => put({ about: v.slice(0, 400) })} />
        </FieldGroup>
        <FieldGroup label="Date" htmlFor="event-date">
          <DateField id="event-date" label="Date" value={f.date} min={isoToday()} onChange={(date) => put({ date })} />
        </FieldGroup>
        <div className="grid w-full grid-cols-2 items-start gap-[12px]">
          <FieldGroup label="Starts" htmlFor="event-start">
            <TimeField id="event-start" label="Starts" value={f.start} onChange={(start) => put({ start })} />
          </FieldGroup>
          <FieldGroup label="Ends" htmlFor="event-end" error={late ? 'It has to end after it starts.' : undefined} errorId="event-end-error">
            <TimeField id="event-end" label="Ends" value={f.end} invalid={late} describedBy={late ? 'event-end-error' : undefined} onChange={(end) => put({ end })} />
          </FieldGroup>
        </div>
        <FieldGroup
          label="Salon address"
          hint={r && <span className="flex items-center gap-[8px]">Invite code: <CopyTag text={code} label={`Copy the invite code ${code}`} /></span>}
        >
          <SettingsField
            lead={<FieldLead glyph={GlobalIcon} />}
            action={
              <FieldAction
                glyph={CopyIcon}
                label="Copy the salon address"
                doneGlyph={Tick02Icon}
                doneLabel="Address copied"
                done={copied}
                onClick={() => void copyText(`https://${link}`).then(setCopied)}
              />
            }
          >
            <div className="flex min-w-0 flex-1 items-center py-[2px]">
              <span className={'min-w-0 flex-1 truncate text-[var(--text-default-body)] ' + BODY_4A}>{link}</span>
            </div>
          </SettingsField>
        </FieldGroup>
        {r && <Invited key={room} r={r} keep={e ? [e.by, ...e.co] : [ME]} out={f.out} onChange={(out) => put({ out })} />}
      </ModalForm>
    </Modal>
  );
}

// --------------------------------------------------------------- open-house
function StartHouse() {
  const [who, setWho] = useState<WhoSpeaks>('everyone');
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
              openHouse(title.trim(), who);
            }}
          >
            GO LIVE
          </Button>
        }
      />
      <ModalForm>
        <BannerAnnouncement
          glyph={VolleyballIcon}
          parts={['A live conversation, voice only, with a chat. ', { link: 'Anyone can join in' }, ' while it runs, and it ends when you end it.']}
        />
        <FieldGroup label="What’s it about" htmlFor="house-title" note={`${title.length}/${HOUSE_TITLE_MAX}`}>
          <SettingsField
            id="house-title"
            value={title}
            onChange={(v) => setTitle(v.slice(0, HOUSE_TITLE_MAX))}
            placeholder="What are you stuck on this week?"
          />
        </FieldGroup>
        <FieldGroup label="Who can speak" hint="You can change it while it runs.">
          <WhoCanSpeak value={who} onChange={setWho} />
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}

// ------------------------------------------------------------------ leaving
/** One person in a list you choose one from. */
function PickPerson({ n, on, onPick }: { n: string; on: boolean; onPick: () => void }) {
  const p = personOf(n);
  return (
    <label className="row-glare flex w-full shrink-0 cursor-pointer rounded-[8px] p-[12px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]">
      <UserMeta
        art={<Avatar name={p.avatar} person={n} size="lg" />}
        name={n}
        detail={p.handle}
        trailing={<span className="flex self-center"><Check shape="circle" checked={on} name="pick-person" value={n} onChange={onPick} /></span>}
      />
    </label>
  );
}

/** The successors take the room over and you are out of it. */
function handOver(r: Room, home: () => void) {
  const heirs = heirsOf(r).map((x) => x.n);
  const who = namesOf(heirs.map(firstOf));
  shut();
  home();
  leaveRoom(r.id, heirs);
  greenSuccessToast(`You left ${r.name}`, { description: `${who} ${heirs.length > 1 ? 'have' : 'has'} been told, with what to do next.` });
}

/**
 * AN OWNER LEAVING (owner, 2026-12-24): the room goes with them, or TRANSFER
 * OWNERSHIP opens the successors, to appoint or appoint again. Leaving happens
 * from there.
 */
function OwnerExit({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const events = s.events.filter((e) => e.room === r.id && !e.past && !e.off).length;
  return (
    <ConfirmDialog
      open
      title="You’re leaving room"
      body="You own this room, are you sure you want to leave?"
      action=""
      onConfirm={shut}
      onCancel={shut}
      note="Leaving room is deleting room unless you’ve appointed a successor"
      actions={
        <>
          {r.m.length > 1 && (
            <Button tone="neutral" block onClick={() => roomModal.set({ k: 'successor', room: r.id, over: 'leave' })}>TRANSFER OWNERSHIP</Button>
          )}
          <Button
            tone="danger-subtle"
            block
            onClick={() => {
              shut();
              go({ at: 'row', row: 'Rooms' });
              deleteRoom(r.id);
              greenSuccessToast(`You left, and ${r.name} was deleted`, {
                description: r.m.length > 1 ? 'Its members have been told, and its salons are off.' : undefined,
              });
            }}
          >
            LEAVE AND DELETE ROOM
          </Button>
        </>
      }
    >
      <div className="rounded-[8px] bg-[var(--surface-neutral-subtle)] p-[12px]">
        <UserMeta art={<RoomArt room={r} />} name={r.name} detail={sizeOf(r) + (events ? `, ${events} upcoming ${events === 1 ? 'salon' : 'salons'}` : '')} />
      </div>
    </ConfirmDialog>
  );
}

function CoHost({ e }: { e: RoomEvent }) {
  const shut = () => roomModal.set({ k: 'salon', id: e.id });
  const r = roomBy(rooms.use(), e.room);
  const [who, setWho] = useState('');
  const list = (r?.m ?? []).map((x) => x.n).filter((n) => n !== e.by && !e.co.includes(n) && !e.out.includes(n));
  return (
    <ConfirmDialog
      open
      title="Add a co-host"
      body="They can edit or cancel this salon. It doesn’t make them an admin of the room."
      action="ADD"
      disabled={!who}
      onCancel={shut}
      onConfirm={() => {
        shut();
        addCo(e.id, who);
      }}
    >
      <div role="radiogroup" aria-label="Members of the room" className="app-scroll relative flex max-h-[280px] flex-col gap-[8px] overflow-y-auto">
        {list.map((n) => <PickPerson key={n} n={n} on={who === n} onPick={() => setWho(n)} />)}
      </div>
    </ConfirmDialog>
  );
}

// --------------------------------------------------------------------- host
function Ask({ title, body, action, cancel, tone, art, run, back = shut }: {
  title: string;
  body: string;
  action: string;
  cancel?: string;
  tone?: 'danger' | 'danger-subtle';
  art?: ReactNode;
  run: () => void;
  /** Where turning it down leads, when it stands over something. */
  back?: () => void;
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
      onCancel={back}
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
    if (m.k === 'openHouse') return <OpenHouseModal key={m.id} id={m.id} />;
    if (m.k === 'salon') return <SalonModal key={m.id} id={m.id} />;
    if (m.k === 'reportHouse') {
      return (
        <Ask
          title="Report this Open-house?"
          body={`A person on our team reads it and decides what happens next. Nobody in “${m.title}” is told it was you.`}
          action="REPORT"
          run={() => setVerdict({ title: 'Thanks for reporting', body: 'We’ll review this Open-house. Nobody in it is told it was you.' })}
        />
      );
    }
    if (m.k === 'endHouse') {
      const { id } = m;
      return (
        <Ask
          title="End it for everyone?"
          body={id || live.get()?.h.salon ? 'This ends the salon permanently.' : 'It closes for everyone in it.'}
          action={id || live.get()?.h.salon ? 'END SALON' : 'END OPEN-HOUSE'}
          cancel="KEEP GOING"
          run={() => {
            if (!id || live.get()?.id === id) endHouse();
            else {
              finishSalon(id);
              greenSuccessToast('Salon ended', { description: 'It has closed for everyone who was in it.' });
            }
          }}
        />
      );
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
    if (m.k === 'cancelEvent' || m.k === 'coHost') {
      const e = eventsOf(s).find((y) => y.id === m.id);
      if (!e) return null;
      if (m.k === 'coHost') return <CoHost e={e} />;
      return (
        <Ask
          title={`Cancel ${e.name}?`}
          body={`${num(e.going)} ${e.going === 1 ? 'person' : 'people'} will be told it’s off.`}
          action="CANCEL SALON"
          cancel="KEEP IT"
          back={() => roomModal.set({ k: 'salon', id: e.id })}
          run={() => {
            cancelEvent(e.id);
            greenSuccessToast('Salon cancelled', { description: 'Everyone who was attending has been told.' });
          }}
        />
      );
    }
    if (m.k === 'report' || m.k === 'unfollow') {
      const { n } = m;
      const { handle } = personOf(n);
      return m.k === 'unfollow' ? (
        <Ask
          title={`Unfollow ${handle}?`}
          body="Their posts will no longer show up in your Following feed. You can still view their profile."
          action="UNFOLLOW"
          run={() => setFollows(handle, false)}
        />
      ) : (
        <Ask
          title={`Report ${handle}?`}
          body={`A person on our team reads it and decides what happens next. ${n} won’t be told it was you.`}
          action="REPORT"
          run={() => setVerdict({ title: 'Thanks for reporting', body: `We’ll review this profile. ${firstOf(n)} won’t be told it was you.` })}
        />
      );
    }
    if (m.k === 'postpone') {
      const e = s.events.find((x) => x.id === m.id);
      return e ? <PostponeModal key={e.id} e={e} /> : null;
    }
    const r = roomBy(s, m.room);
    if (!r) return null;
    if (m.k === 'invite') return <InviteToRoom start={r.id} pick={Boolean(m.pick)} />;
    if (m.k === 'settings') return <RoomSettings r={r} />;
    if (m.k === 'edit' || m.k === 'admins' || m.k === 'rules' || m.k === 'successor') {
      const { over } = m;
      const back = over ? () => roomModal.set({ k: over, room: r.id }) : shut;
      if (m.k === 'edit') return <EditRoom r={r} shut={back} />;
      if (m.k === 'admins') return <ManageAdmins r={r} back={back} />;
      if (m.k === 'rules') return <RoomRules r={r} back={back} />;
      return <RoomSuccessor r={r} back={back} onLeave={over === 'leave' ? () => handOver(r, () => go({ at: 'row', row: 'Rooms' })) : undefined} />;
    }
    if (m.k === 'event') return <EventModal start={r.id} pick={Boolean(m.pick)} e={s.events.find((e) => e.id === m.id)} over={m.over === 'salon'} />;
    if (m.k === 'promote') {
      const { n } = m;
      return (
        <Ask
          title={`Make ${firstOf(n)} an admin?`}
          body={`They can invite and remove members, edit the room and create salons. ${firstOf(n)} will be notified.`}
          action="MAKE ADMIN"
          run={() => appoint(r.id, n)}
        />
      );
    }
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
          body="You lose access to what was said in it, and you’re off the list for its salons. Your one-to-one messages stay."
          action="LEAVE ROOM"
          tone="danger-subtle"
          run={() => {
            go({ at: 'row', row: 'Rooms' });
            leaveRoom(r.id);
            greenSuccessToast(`You left ${r.name}`);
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
          `${r.name}${n ? ` and its ${n} upcoming ${n === 1 ? 'salon' : 'salons'}` : ''} will be gone` +
          `${many ? ` for all ${r.m.length} members, and they’ll be told` : ''}. There’s no getting it back.`
        }
        action="DELETE"
        run={() => {
          go({ at: 'row', row: 'Rooms' });
          deleteRoom(r.id);
          greenSuccessToast(`${r.name} was deleted`, { description: many ? 'Everyone in it has been told.' : undefined });
        }}
      />
    );
  }
}
