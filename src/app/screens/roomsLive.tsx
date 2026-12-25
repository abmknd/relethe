import { useRef, useState } from 'react';
import {
  Avatar, AvatarStack, BadgeText, Button, CompactIcon, EmptyState, FloatPanel, GlassTag, InfoBanner, Modal, PageBar, Panel, PassCard, PeoplePicker, Reply, SettingsBar, StretchRow,
  BODY_4A, BODY_5A, TITLE_4B,
} from '../ds';
import { VolleyballIcon } from '../../assets/system-icons';
import { ReplyComposer } from './post';
import { ME, personOf, type House } from './roomsSeed';
import { ago, firstOf, houseOpen, isBlocked, live, namesOf, roomModal, rooms } from './roomsStore';
import { CallClock } from './callParts';
import { HouseBar, HouseItem, HouseReply, LiveTag, PersonHead, Quiet } from './roomsKit';
import { facesOf, houseName, houseRecord, ROOM_CARD, useEnterCall, useNow } from './roomsShared';

/** OPEN-HOUSE: a live conversation, voice only, that anyone can join while it
 *  runs. The list, its right column and one opened are here; the conversation
 *  itself is the floating widget in `openHouse.tsx`. */

/** One at a time: pressed while yours is running, it takes you back to it. */
const startHouse = () => {
  const l = live.get();
  if (l && !l.h.salon && l.h.host === ME && l.phase !== 'ended') houseOpen.set(true);
  else roomModal.set({ k: 'house' });
};

export function OpenHouseView() {
  const { houses } = rooms.use();
  if (houses.length === 0) {
    return (
      <div className={ROOM_CARD}>
        <EmptyState
          kind="empty"
          title="No Open-house running"
          body="When someone starts talking with the door open, it shows up here. Join in while it runs."
          action="START AN OPEN-HOUSE"
          glyph={VolleyballIcon}
          onAction={startHouse}
        />
      </div>
    );
  }
  return (
    <div className={ROOM_CARD}>
      <PageBar title="Open-house" trailing={<Button tone="subtle" onClick={startHouse}>START ONE</Button>} />
      {houses.map((h) => <HouseItem key={h.id} h={h} />)}
    </div>
  );
}

const heldLine = (x: House, now: number) => `${ago(x.at, now)}, ${x.people} joined, ${x.mins ?? 1} ${x.mins === 1 ? 'min' : 'mins'}`;

/** The ones you held yourself, latest first (owner, 2026-12-24). */
function HouseHistory() {
  const { history } = rooms.use();
  const now = useNow();
  if (history.length === 0) return null;
  const list = history.map((x) => (
    <StretchRow key={x.id} className="gap-[8px] !border-b-0 px-[16px] py-[8px]">
      <CompactIcon glyph={VolleyballIcon} tile={40} tone="neutral" />
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <button
          type="button"
          data-part="open"
          onClick={() => roomModal.set({ k: 'openHouse', id: x.id })}
          className={'rb-hit-exempt max-w-full truncate text-left text-[var(--text-default-heading)] focus-visible:underline focus-visible:outline-none ' + TITLE_4B}
        >
          {x.title}
        </button>
        <span className={'truncate text-[var(--text-default-subtle)] ' + BODY_5A}>{heldLine(x, now)}</span>
      </div>
    </StretchRow>
  ));
  return (
    <Panel title="History" count={history.length} action={history.length > 5 ? 'see-all' : null} seeAll={list}>
      {list.slice(0, 5)}
    </Panel>
  );
}

export function OpenHouseAside() {
  return (
    <>
      <HouseHistory />
      <InfoBanner
        title="Who you see here"
        body="Hosts you follow, your matches, and people you share a room with. Anyone can join in while it runs."
      />
    </>
  );
}

/** WHO IS IN IT, on its card: three faces and how many more. Once it is over it
 *  opens the whole list; while it runs, joining in is how you see. */
function Crowd({ h, past }: { h: House; past: boolean }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const names = past ? h.on.filter((n) => n !== h.host) : h.on;
  const more = h.people - 3;
  const say = names.length === 0
    ? past ? 'Nobody joined' : 'Nobody in yet'
    : more <= 0
      ? `${namesOf(names.slice(0, 3).map((n) => (n === ME ? 'You' : firstOf(n))))} ${past ? 'joined' : names.length === 1 && names[0] !== ME ? 'is in' : 'are in'}`
      : `and ${more} ${more === 1 ? 'other' : 'others'} ${past ? 'joined' : 'are in'}`;
  const line = 'min-w-0 text-left text-[var(--color-yellow-600)] ' + TITLE_4B;
  return (
    <span ref={anchor} className="flex items-center gap-[8px]">
      {names.length > 0 && <AvatarStack size="sm" people={facesOf(names)} />}
      {past && names.length > 0 ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={'rb-hit-exempt rounded-[4px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-yellow-600)] ' + line}
        >
          {say}
        </button>
      ) : <span className={line}>{say}</span>}
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label="Attendees" width={280}>
        <PeoplePicker title="Attendees" count={h.people} people={facesOf(names)} />
      </FloatPanel>
    </span>
  );
}

/** ITS CARD (owner, 2026-12-25): the salon's Blue 900, with what it is about and
 *  who is in it over the dashed line, and under it how long it has run and whose
 *  it is. Over, it is plain and still. The way in is in the title bar. */
function HouseCard({ h, past }: { h: House; past: boolean }) {
  const host = personOf(h.host);
  return (
    <PassCard name="open-house-card" over={past}>
      <div className="relative flex flex-col items-start gap-[16px] p-[20px] max-[480px]:p-[16px]">
        {past ? <GlassTag><span className="uppercase">Ended</span></GlassTag> : <LiveTag />}
        <h2 className="type-display text-balance break-words text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-[var(--text-neutral-heading)]">{h.title}</h2>
        <Crowd h={h} past={past} />
      </div>
      <span aria-hidden className="relative mx-[18px] block border-t-2 border-dashed border-[var(--color-blue-200)]" />
      <div className="relative flex flex-col gap-[20px] p-[20px] max-[480px]:p-[16px]">
        <div className="flex flex-col gap-[8px]">
          <span className={TITLE_4B}>{past ? `${h.mins ?? 1} ${h.mins === 1 ? 'minute' : 'minutes'}` : <CallClock since={h.at} />}</span>
          <span className="flex min-w-0 items-center gap-[8px]">
            <Avatar name={host.avatar} person={h.host} size="xs" />
            <span className={'min-w-0 truncate ' + BODY_4A}>{h.host}</span>
            <BadgeText tone="on-color">Host</BadgeText>
          </span>
        </div>
      </div>
    </PassCard>
  );
}

/** ONE OPEN-HOUSE (owner, 2026-12-24), from its row in the list or in your
 *  history: whose it is, the card with the way in, what people think of it, and
 *  its chat as comments. The chat in the widget is the same one. */
export function OpenHouseModal({ id }: { id: string }) {
  const s = rooms.use();
  const l = live.use();
  const now = useNow();
  const enter = useEnterCall();
  const [writing, setWriting] = useState(false);
  const shut = () => roomModal.set(null);
  const past = s.history.find((x) => x.id === id);
  const h = s.houses.find((x) => x.id === id) ?? past;
  if (!h) {
    return (
      <Modal open onClose={shut} label="Open-house" top="tall">
        <SettingsBar title="Open-house" onBack={shut} />
        <EmptyState kind="empty" title="This Open-house has ended" body="It closed while you were away." action="DONE" onAction={shut} />
      </Modal>
    );
  }
  const inside = l?.id === id && l.phase !== 'ended';
  const go = () => {
    shut();
    if (inside) houseOpen.set(true);
    else enter(id, false);
  };
  const post = houseRecord(h, now);
  const host = personOf(h.host);
  const at = new Date(h.at);
  const said = [...h.chat].reverse();
  return (
    <Modal open onClose={writing ? () => undefined : shut} label={houseName(h)} top="tall">
      <SettingsBar
        title={houseName(h)}
        onBack={shut}
        action={past ? undefined : <Button tone={inside ? 'success-subtle' : 'fill'} onClick={go}>{inside ? 'YOU’RE IN' : 'JOIN IN'}</Button>}
      />
      <div className="flex w-full shrink-0 px-[20px] py-[16px]">
        <PersonHead size="big" n={h.host} tags={h.host === ME ? <BadgeText>You</BadgeText> : undefined} />
      </div>
      <div className="w-full shrink-0 border-y border-[var(--border-neutral-default)] bg-[var(--surface-primary-subtle)] p-[20px]">
        <HouseCard h={h} past={Boolean(past)} />
      </div>
      <p className={'flex shrink-0 flex-wrap items-center gap-x-[6px] px-[20px] py-[16px] text-[var(--text-default-subtle)] ' + BODY_4A}>
        {at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
        {at.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
      <div className="w-full shrink-0 border-y border-[var(--border-neutral-default)] px-[20px] py-[12px]">
        <HouseBar h={h} post={post} onReply={() => setWriting(true)} />
      </div>
      <ReplyComposer handle={host.handle} onOpen={() => setWriting(true)} />
      {said.length === 0 && <Quiet>No comments yet.</Quiet>}
      {said.map((c, i) => {
        const p = personOf(c.who);
        return isBlocked(s, c.who) ? null : (
          <Reply
            key={h.chat.length - i}
            divided={i < said.length - 1}
            post={{ name: c.who, handle: p.handle, avatar: p.avatar, verified: p.verified, time: c.time, body: c.text, likes: 0, echoes: 0, replies: 0 }}
            extras={{ room: {} }}
          />
        );
      })}
      {writing && <HouseReply h={h} post={post} onClose={() => setWriting(false)} />}
    </Modal>
  );
}
