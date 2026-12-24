import { useState } from 'react';
import {
  Avatar, BadgeText, Button, Collapse, CompactIcon, EmptyState, InfoBanner, Modal, PageBar, Panel, Reply, SettingsBar, StretchRow, BODY_4A, BODY_5A, TITLE_4B,
} from '../ds';
import { VolleyballIcon } from '../../assets/system-icons';
import { ReplyComposer } from './post';
import { ME, personOf, type House } from './roomsSeed';
import { ago, houseOpen, isBlocked, live, roomModal, rooms } from './roomsStore';
import { HouseBar, HouseItem, HouseReply, LiveTag, PersonHead, Quiet } from './roomsKit';
import { houseName, houseRecord, ROOM_CARD, useEnterCall, useNow } from './roomsShared';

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

/** ONE OPEN-HOUSE (owner, 2026-12-24), from its row in the list or in your
 *  history: whose it is, the card with the way in, what people think of it, and
 *  its chat as comments. The chat in the widget is the same one. */
export function OpenHouseModal({ id }: { id: string }) {
  const s = rooms.use();
  const l = live.use();
  const now = useNow();
  const enter = useEnterCall();
  const [writing, setWriting] = useState(false);
  const [seeing, setSeeing] = useState(false);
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
  const dot = <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />;
  return (
    <Modal open onClose={writing ? () => undefined : shut} label={houseName(h)} top="tall">
      <SettingsBar
        title={houseName(h)}
        onBack={shut}
        action={past ? undefined : <Button tone={inside ? 'success-subtle' : 'fill'} onClick={go}>{inside ? 'YOU’RE IN' : 'JOIN IN'}</Button>}
      />
      <div className="flex w-full shrink-0 flex-col gap-[16px] p-[20px]">
        <PersonHead size="big" n={h.host} tags={h.host === ME ? <BadgeText>You</BadgeText> : undefined} />
        <div className={'flex w-full flex-col gap-[16px] rounded-[16px] p-[20px] text-[var(--text-neutral-heading)] ' + (past ? 'bg-[var(--color-blue-700)]' : 'bg-[var(--surface-primary-default)]')}>
          <span className="flex min-w-0 items-center gap-[8px]">
            <Avatar name={host.avatar} person={h.host} size="xs" />
            <span className={'min-w-0 truncate ' + TITLE_4B}>{h.host}</span>
            <BadgeText tone="on-color">Host</BadgeText>
            {!past && <span className="ml-auto flex"><LiveTag /></span>}
          </span>
          <div className="flex flex-col gap-[8px]">
            <h2 className="type-display text-balance break-words text-[30px] font-normal leading-[34px] text-[var(--text-neutral-heading)]">{h.title}</h2>
            <p className={'text-[var(--color-blue-200)] ' + BODY_4A}>{past ? 'Ended' : `Started ${ago(h.at, now)}.`}</p>
          </div>
          {past ? (
            <Button block tone="outline-white" onClick={() => setSeeing(!seeing)}>{seeing ? 'HIDE DETAILS' : 'VIEW DETAILS'}</Button>
          ) : (
            <Button block tone="on-color" onClick={go}>{inside ? 'YOU’RE IN' : 'JOIN IN'}</Button>
          )}
          {past && (
            <Collapse open={seeing}>
              <div className={'flex flex-col gap-[12px] ' + BODY_4A}>
                <span>{`It ran for ${h.mins} ${h.mins === 1 ? 'minute' : 'minutes'}, and ${h.people} ${h.people === 1 ? 'person' : 'people'} joined.`}</span>
                {h.people > 0 && <span className="text-[var(--color-blue-200)]">{h.on.filter((n) => n !== ME).join(', ')}</span>}
              </div>
            </Collapse>
          )}
        </div>
        <p className={'flex flex-wrap items-center gap-x-[6px] text-[var(--text-default-subtle)] ' + BODY_4A}>
          {at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}{dot}
          {at.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}{dot}
          <span className="text-[var(--text-default-heading)]">{`${h.people} ${past ? 'joined' : 'in'}`}</span>
        </p>
      </div>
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
