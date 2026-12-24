import { useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  Avatar, AvatarStack, BadgeButton, BadgeText, BannerAnnouncement, Button, ButtonText, Check, Chip, ConfirmDialog, copyText, DateField, DiscardDialog, EditAvatarButton, EmailFields, EmptyState, FieldAction, FieldBadgeButton, FieldGroup, FieldLead, FloatPanel, isEmail,
  Modal, ModalForm, PeoplePicker, PickField, readImage, RecipientsDropdown, RoomMark, SaveButton, SeatField, SettingsBar, SettingsField, TimeField, toast, useLeave, UserMeta, VerdictDialog, BODY_4A,
} from '../ds';
import {
  ArrowRight01SharpIcon, Camera02Icon, CopyIcon, Delete02Icon, Edit02Icon, GlobalIcon, Image02Icon, RoomsOutlinedIcon, Tick02Icon, VolleyballIcon,
} from '../../assets/system-icons';
import { Bin, InviteSent, InviteSomeone } from '../../assets/spot-illustrations';
import { CreateRoomModal } from './rooms';
import { ROOM_NAME_MAX } from './roomsData';
import { ABOUT_MAX, HOUSE_TITLE_MAX, ME, personOf, picOf, ROOM_MAX, type Room, type RoomEvent } from './roomsSeed';
import {
  addCo, cancelEvent, createRoom, deleteRoom, demote, editRoom, endHouse, eventsOf, firstOf, handleTaken, heirsOf, isoToday, kick, leaveLive, leaveRoom, leftIn,
  live, namesOf, newSalonId, num, openHouse, owns, revokeInvite, roomBy, roomModal, rooms, runs, salonLink, saveEvent, sendInvites, sizeOf, useRoomsGo,
  type EventForm, type RoomModalSpec,
} from './roomsStore';
import { setFollows } from './followStore';
import { RoomArt } from './roomsKit';
import { ManageAdmins, RoomRules, RoomSettings, RoomSuccessor } from './roomsSettings';
import { facesOf } from './roomsShared';

/** EVERY POP-UP ON THE ROOMS PAGES, mounted once. `roomModal` says which. */

const MAX_EMAILS = 3;
const shut = () => roomModal.set(null);
const typedOf = (emails: string[]) => emails.map((e) => e.trim()).filter(Boolean);

/** A set you pick one from, such as a room. */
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
/** The room a pop-up is about, where it isn't yours to pick. */
function RoomTag({ r }: { r: Room }) {
  return <BadgeText size="sm" tone="primary">{r.name}</BadgeText>;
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
          title={<>You’re about to invite {many ? 'these people' : 'this person'} to <span className="inline-flex align-middle"><RoomTag r={r} /></span></>}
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
        <FieldGroup label="Inviting to join:">
          {pick && open.length > 1
            ? <PickOne label="Inviting to join" items={open.map((x) => [x.id, x.name])} value={room} onPick={setRoom} />
            : <span className="flex"><RoomTag r={r} /></span>}
        </FieldGroup>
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
            {off.length > 3 ? 'and others are excluded from attending' : `${namesOf(off.map(firstOf))} ${off.length > 1 ? 'are' : 'is'} excluded from attending`}
          </ButtonText>
        </div>
      )}
    </FieldGroup>
  );
}

function EventModal({ start, pick, e }: { start: string; pick: boolean; e?: RoomEvent }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const mine = s.rooms.filter(runs);
  const [room, setRoom] = useState(start);
  const [id] = useState(() => e?.id ?? newSalonId());
  const [copied, setCopied] = useState(false);
  const link = salonLink(room, id);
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
  const late = Boolean(f.start && f.end && f.end <= f.start);
  const ready = f.name.trim().length >= 2 && Boolean(f.date && f.start && f.end) && !late;
  const save = () => {
    saveEvent(room, { ...f, name: f.name.trim(), about: f.about.trim() }, id);
    shut();
    go({ at: 'event', id });
    toast(e ? 'Salon updated' : 'Salon created', {
      description: e
        ? 'Everyone who’s going has been told.'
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
        {!e && (!pick || mine.length < 2) && r && (
          <FieldGroup label="Room"><span className="flex"><RoomTag r={r} /></span></FieldGroup>
        )}
        {!e && pick && mine.length > 1 && (
          <FieldGroup label="Room">
            <PickOne
              label="Room"
              items={mine.map((x) => [x.id, x.name])}
              value={room}
              onPick={(k) => {
                setRoom(k);
                setCopied(false);
                put({ out: [] });
              }}
            />
          </FieldGroup>
        )}
        <FieldGroup label="Salon topic" htmlFor="event-name">
          <SettingsField id="event-name" value={f.name} placeholder="Teardown night, pricing pages" onChange={(v) => put({ name: v.slice(0, 80) })} />
        </FieldGroup>
        <FieldGroup label="What happens" note="Optional" htmlFor="event-about">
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
        <FieldGroup label="Salon address">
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
          parts={['A live call with audio, video and chat. ', { link: 'Anyone can join in' }, ' while it runs, and it ends when you end it.']}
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

/**
 * AN OWNER LEAVING: the room passes to the successors they appointed, or it
 * goes with them (owner, 2026-12-24).
 */
function OwnerExit({ r }: { r: Room }) {
  const s = rooms.use();
  const go = useRoomsGo();
  const heirs = heirsOf(r).map((x) => x.n);
  const who = namesOf(heirs.map(firstOf));
  const events = s.events.filter((e) => e.room === r.id && !e.past && !e.off).length;
  const home = () => go({ at: 'row', row: 'Rooms' });
  return (
    <ConfirmDialog
      open
      title="You’re leaving room"
      body={
        heirs.length
          ? `${who} ${heirs.length > 1 ? 'take' : 'takes'} over as ${heirs.length > 1 ? 'owners' : 'owner'} and it carries on without you. Or take it down with you.`
          : 'You haven’t appointed a successor, so there’s nobody to take it over yet.'
      }
      action=""
      onConfirm={shut}
      onCancel={shut}
      note="Leaving room is deleting room unless you’ve appointed a successor"
      actions={
        <>
          {heirs.length > 0 ? (
            <Button
              tone="fill"
              block
              onClick={() => {
                shut();
                home();
                leaveRoom(r.id, heirs);
                toast(`You left ${r.name}`, { description: `${who} ${heirs.length > 1 ? 'have' : 'has'} been told, with what to do next.` });
              }}
            >
              TRANSFER OWNERSHIP AND LEAVE
            </Button>
          ) : r.m.length > 1 && (
            <Button tone="fill" block onClick={() => roomModal.set({ k: 'successor', room: r.id })}>APPOINT A SUCCESSOR FIRST</Button>
          )}
          <Button
            tone="danger"
            block
            onClick={() => {
              shut();
              home();
              deleteRoom(r.id);
              toast(`You left, and ${r.name} was deleted`, {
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
      <div role="radiogroup" aria-label="Members of the room" className="app-scroll flex max-h-[280px] flex-col gap-[8px] overflow-y-auto">
        {list.map((n) => <PickPerson key={n} n={n} on={who === n} onPick={() => setWho(n)} />)}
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
      return <Ask title="End it for everyone?" body="The call closes for everyone in it." action={live.get()?.h.salon ? 'END SALON' : 'END OPEN-HOUSE'} cancel="KEEP GOING" run={endHouse} />;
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
          run={() => {
            cancelEvent(e.id);
            toast('Salon cancelled', { description: 'Everyone who was going has been told.' });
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
    const r = roomBy(s, m.room);
    if (!r) return null;
    if (m.k === 'invite') return <InviteToRoom start={r.id} pick={Boolean(m.pick)} />;
    if (m.k === 'settings') return <RoomSettings r={r} />;
    if (m.k === 'edit' || m.k === 'admins' || m.k === 'rules' || m.k === 'successor') {
      const back = m.over ? () => roomModal.set({ k: 'settings', room: r.id }) : shut;
      if (m.k === 'edit') return <EditRoom r={r} shut={back} />;
      if (m.k === 'admins') return <ManageAdmins r={r} back={back} />;
      if (m.k === 'rules') return <RoomRules r={r} back={back} />;
      return <RoomSuccessor r={r} back={back} />;
    }
    if (m.k === 'event') return <EventModal start={r.id} pick={Boolean(m.pick)} e={s.events.find((e) => e.id === m.id)} />;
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
          `${r.name}${n ? ` and its ${n} upcoming ${n === 1 ? 'salon' : 'salons'}` : ''} will be gone` +
          `${many ? ` for all ${r.m.length} members, and they’ll be told` : ''}. There’s no getting it back.`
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
