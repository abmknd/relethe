import { useEffect, useRef, useState } from 'react';
import {
  Avatar, Bubble, Button, chatRun, DotField, EmptyState, FieldAction, InfoBanner, MessageField, MessageMeta, PageBar, Panel, RUN, SettingsBar,
  BODY_4A, BODY_6, TITLE_1, TITLE_4B,
} from '../ds';
import { Mic02Icon, SentIcon, Video02Icon, VolleyballIcon } from '../../assets/system-icons';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ME, personOf } from './roomsSeed';
import {
  firstOf, leaveLive, live, roomModal, rooms, sayInHouse, startCreate, toggleCam, toggleMic, useRoomsGo, walkIn,
} from './roomsStore';
import { HouseItem, LiveTag, SalonLive } from './roomsKit';
import { ROOM_CARD } from './roomsShared';

/** OPEN-HOUSE: a live call anyone can join while it runs. The list, the call
 *  itself, and its chat in the right column. A salon under way is the same call
 *  for one room. */

const startHouse = () => roomModal.set({ k: 'house' });

export function OpenHouseView() {
  const { houses } = rooms.use();
  if (houses.length === 0) {
    return (
      <div className={ROOM_CARD}>
        <EmptyState
          kind="empty"
          title="No Open-house running"
          body="When someone opens a call to everyone, it shows up here. Join in while it runs."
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

export function OpenHouseAside() {
  return (
    <InfoBanner
      title="Who you see here"
      body="Hosts you follow, your matches, and people you share a room with. Anyone can join in while it runs."
    />
  );
}

const Waiting = () => (
  <div className="flex h-[180px] items-center justify-center">
    <DotField size={72} label="Connecting" />
  </div>
);

export function LiveView() {
  const go = useRoomsGo();
  const l = live.use();
  if (!l) return <OpenHouseView />;
  const { h, phase } = l;
  const host = h.host === ME;
  const what = h.salon ? 'salon' : 'Open-house';
  const back = () => {
    leaveLive();
    go(h.salon ? { at: 'event', id: h.id } : { at: 'row', row: 'Open-house' });
  };
  if (phase === 'in') {
    const others = h.people - h.on.length;
    const seat = 'flex min-w-0 flex-col items-center justify-center gap-[4px] rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[8px] py-[16px] text-center';
    return (
      <div className={ROOM_CARD}>
        <SettingsBar title={h.title} action={h.salon ? <SalonLive /> : <LiveTag />} />
        <div className="grid grid-cols-3 gap-[12px] p-[20px] max-[480px]:grid-cols-2">
          {h.on.map((n) => (
            <div key={n} className={seat}>
              <Avatar name={personOf(n).avatar} person={n} size="xl" />
              <span className={'mt-[4px] w-full truncate text-[var(--text-default-heading)] ' + TITLE_4B}>{n === ME ? 'You' : n}</span>
              <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>
                {n === h.host ? 'Host' : n === ME && !l.mic ? 'Muted' : 'Here'}
              </span>
            </div>
          ))}
          {others > 0 && (
            <div className={seat}>
              <span className={'text-[var(--text-default-heading)] ' + TITLE_1}>+{others}</span>
              <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>more here</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-[8px] border-t border-[var(--border-neutral-default)] p-[20px]">
          <Button tone={l.mic ? 'subtle' : 'neutral'} glyph={Mic02Icon} onClick={toggleMic}>
            {l.mic ? 'MIC ON' : 'MIC OFF'}
          </Button>
          <Button tone={l.cam ? 'subtle' : 'neutral'} glyph={Video02Icon} onClick={toggleCam}>
            {l.cam ? 'CAMERA ON' : 'CAMERA OFF'}
          </Button>
          {host
            ? <Button tone="danger" onClick={() => roomModal.set({ k: 'endHouse' })}>END FOR EVERYONE</Button>
            : <Button tone="neutral" onClick={back}>LEAVE</Button>}
        </div>
      </div>
    );
  }
  const walked = h.on.length - 1;
  return (
    <div className={ROOM_CARD}>
      <SettingsBar title={h.title} onBack={back} />
      {phase === 'joining' && (
        <EmptyState kind="empty" art={Waiting} title="Joining in" body={`Connecting you to ${host ? 'your' : `${firstOf(h.host)}’s`} ${what}.`} />
      )}
      {phase === 'lost' && <EmptyState kind="empty" art={Waiting} title="Reconnecting" body="Your connection dropped. Your spot is kept." />}
      {phase === 'failed' && (
        <EmptyState
          kind="empty"
          title="Couldn’t get you in"
          body="It may have ended, or your connection is unsteady."
          action="TRY AGAIN"
          onAction={() => walkIn(h.id)}
        />
      )}
      {phase === 'ended' && !host && (
        <EmptyState
          kind="empty"
          title={`This ${what} has ended`}
          body={`${firstOf(h.host)} closed it. Thanks for joining in.`}
          action="DONE"
          onAction={back}
        />
      )}
      {phase === 'ended' && host && (walked > 0 ? (
        <EmptyState
          kind="success"
          art={SuccessFlutter}
          title="That’s a wrap"
          body={`${walked} ${walked === 1 ? 'person' : 'people'} joined in.${h.salon ? '' : ' Keep them together in a room?'}`}
          action={h.salon ? 'DONE' : 'CREATE A ROOM'}
          onAction={h.salon ? back : () => startCreate(h.on.filter((n) => n !== ME))}
        />
      ) : (
        <EmptyState kind="success" art={SuccessFlutter} title="That’s a wrap" body="Nobody joined in this time." action="DONE" onAction={back} />
      ))}
    </div>
  );
}

export function LiveAside() {
  const l = live.use();
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const count = l?.h.chat.length ?? 0;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [count]);
  if (l?.phase !== 'in') return l?.h.salon ? null : <OpenHouseAside />;
  const said = l.h.chat.map((c) => ({ who: c.who, time: c.time }));
  const send = (text: string) => {
    if (!text.trim()) return;
    sayInHouse(text.trim());
    setDraft('');
  };
  return (
    <Panel title="Chat" action={null} pad={0}>
      <div ref={log} role="log" aria-live="polite" className="app-scroll flex h-[320px] flex-col overflow-y-auto p-[16px]">
        {count === 0 && <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Say hello.</p>}
        {l.h.chat.map((c, i) => {
          const { gap, signs } = chatRun(said, i);
          const mine = c.who === ME;
          return (
            <div key={i} className={RUN + ' ' + gap + ' ' + (mine ? 'pl-[36px]' : 'pr-[36px]')}>
              <Bubble tone={mine ? 'out' : 'in'} text={c.text} tail={signs} />
              {signs && (
                <MessageMeta
                  side={mine ? 'out' : 'in'}
                  time={mine ? c.time : `${firstOf(c.who)}, ${c.time}`}
                  mark={<Avatar name={personOf(c.who).avatar} person={c.who} size="xxs" />}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="border-t border-[var(--border-neutral-default)]">
        <MessageField
          pad={16}
          value={draft}
          onChange={setDraft}
          onSend={send}
          placeholder="Say something"
          trailing={<FieldAction glyph={SentIcon} label="Send" onClick={() => send(draft)} />}
        />
      </div>
    </Panel>
  );
}
