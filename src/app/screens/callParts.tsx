import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Avatar, BadgeButton, BadgeText, BREATHE_BUTTON, BREATHE_SURFACE, Bubble, Button, ButtonText, chatRun, Check, DotField, FieldAction, FloatPanel, Icon, MessageField, MessageMeta,
  OptionsMenu, PeoplePicker, ConfirmDialog, RUN, SectionLabel, StretchRow, SwitchButton, redErrorToast, useMessage, usePersonLink, type Glyph, type PanelRow, BODY_4A, BODY_5A, TITLE_4B, TITLE_5,
} from '../ds';
import {
  CallEndFilledIcon, Flag02Icon, MessageAdd01Icon, MicOffIcon, MicOnIcon, PlusSignIcon, SentIcon, UserAccountIcon, UserMultipleIcon, UserRemove02Icon, VideoOffIcon, VideoOnIcon,
} from '../../assets/system-icons';
import { COHOSTS_MAX, ME, personOf, SPEAKERS_MAX, type WhoSpeaks } from './roomsSeed';
import {
  answerKnock, askIn, awayFrom, callIn, camOn, dropCoHost, firstOf, giveFloor, helps, houseOpen, live, makeCoHost, micOn, muteThem, onStage, putOut, react, roomBy, roomModal, rooms, sayInHouse, setWhoSpeaks, toggleCam, toggleCaptions, toggleHand,
  toggleMic, toListeners, type Live,
} from './roomsStore';
import { PersonHead } from './roomsKit';
import { facesOf, knownIn, shortName } from './roomsShared';
import { CHAT_GAP } from '../ds/chatRuns';

/** WHAT AN OPEN-HOUSE AND A SALON'S CALL SHARE: the people, the chat, the mic,
 *  the reactions and the settings. The widget is in `openHouse.tsx`, the
 *  salon's surface in `salonCall.tsx`. */

const EMOJI: [string, string][] = [
  ['😂', 'Laugh'], ['😮', 'Wow'], ['😢', 'Sad'], ['💙', 'Love'], ['💯', 'Exactly'],
  ['👏', 'Clap'], ['✊', 'Solidarity'], ['👍', 'Agree'], ['👎', 'Disagree'], ['👋', 'Wave'],
];
const WHO: [WhoSpeaks, string][] = [
  ['everyone', 'Everyone'],
  ['follows', 'People you follow'],
  ['invited', 'Only people you invite'],
];

/** Who gets the floor without asking for it. */
export function WhoCanSpeak({ value, onChange }: { value: WhoSpeaks; onChange: (w: WhoSpeaks) => void }) {
  return (
    <div role="radiogroup" aria-label="Who can speak" className="flex w-full flex-col gap-[8px]">
      {WHO.map(([k, name]) => (
        <label
          key={k}
          className="row-glare flex w-full cursor-pointer items-center justify-between gap-[12px] rounded-[8px] p-[12px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]"
        >
          <span className={'text-[var(--text-default-heading)] ' + BODY_4A}>{name}</span>
          <Check shape="circle" name="who-speaks" value={k} checked={value === k} onChange={() => onChange(k)} />
        </label>
      ))}
    </div>
  );
}

/** Three bars that move while someone speaks. */
export function VoiceBars() {
  return (
    <span aria-hidden className="flex h-[12px] items-end gap-[2px] text-[var(--icons-primary-default)]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="house-bar h-full w-[2px] origin-bottom rounded-full bg-current"
          style={{ animationDelay: `${i * -260}ms` }}
        />
      ))}
    </span>
  );
}

/** How long it has been on: 2:28, 1:04:09. */
export function CallClock({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((now - since) / 1000));
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return <span className="tabular-nums">{h ? `${h}:${two(Math.floor(s / 60) % 60)}` : Math.floor(s / 60)}:{two(s % 60)}</span>;
}

export const Waiting = () => (
  <div className="flex h-[120px] items-center justify-center">
    <DotField size={72} label="Connecting" />
  </div>
);

/** Tick people, then ask them all in at once. */
function InviteTo({ l, as }: { l: Live; as: 'co' | 'speakers' }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const anchor = useRef<HTMLSpanElement>(null);
  const s = rooms.use();
  const left = as === 'co' ? COHOSTS_MAX - l.h.co.length : SPEAKERS_MAX - l.h.speakers.length;
  const list = [...new Set([...l.h.on, ...s.rooms.flatMap(knownIn)])].filter((n) => n !== ME && !helps(l.h, n) && (as === 'co' || !onStage(l.h, n)));
  if (list.length === 0) return null;
  const full = () =>
    redErrorToast(as === 'co' ? `${COHOSTS_MAX} co-hosts is the most there can be` : `${SPEAKERS_MAX} people can speak at once`, {
      description: as === 'co' ? 'Remove one to add another.' : 'Move someone to the listeners first.',
    });
  const what = as === 'co' ? 'Invite co-hosts' : 'Invite speakers';
  return (
    <span ref={anchor} className="flex">
      <ButtonText
        onClick={() => {
          if (left <= 0) {
            full();
            return;
          }
          if (open && picked.length > 0) askIn(picked, as);
          setPicked([]);
          setOpen(!open);
        }}
      >
        {open && picked.length > 0 ? `Invite ${picked.length}` : what}
      </ButtonText>
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={what} width={280} align="right">
        <PeoplePicker title={what} people={facesOf(list)} picked={picked} onChange={(p) => setPicked(p.slice(0, left))} />
      </FloatPanel>
    </span>
  );
}

function Group({ title, action, children }: { title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-[4px] border-b border-[var(--border-neutral-default)] px-[16px] py-[12px] last:border-b-0">
      <div className="flex min-h-[20px] items-center justify-between gap-[8px]">
        <SectionLabel>{title.toUpperCase()}</SectionLabel>
        {action}
      </div>
      {children}
    </section>
  );
}

/** On or off, to read and not to press. */
function Device({ on, name, glyph, offGlyph }: { on: boolean; name: string; glyph: Glyph; offGlyph: Glyph }) {
  return (
    <span role="img" aria-label={`${name} ${on ? 'on' : 'off'}`} className={'flex ' + (on ? 'text-[var(--icons-neutral-default)]' : 'text-[var(--text-error-default)]')}>
      <Icon as={on ? glyph : offGlyph} size={16} />
    </span>
  );
}

const STANDING = { owner: 'Room owner', admin: 'Room admin', member: 'Member' } as const;
/** In a salon's People: Anya K. or You, and under it what they are in the room. Whoever
 *  came in on the invite code and isn't in the room is a Guest (owner,
 *  2026-12-25). An Open-house has no room, so its people keep their handles. */
function useCallName(l: Live) {
  const s = rooms.use();
  if (!l.h.salon) return () => ({});
  const room = roomBy(s, s.events.find((e) => e.id === l.id)?.room ?? null);
  return (n: string) => {
    const role = room?.m.find((x) => x.n === n)?.role;
    return { name: n === ME ? 'You' : shortName(n), line: role ? STANDING[role] : 'Guest' };
  };
}

/** Someone in the call: their mic, their camera in a salon, and what can be done
 *  about them. In a salon the row keeps them on the stage. */
function CallRow({ l, n, onSpot }: { l: Live; n: string; onSpot?: (n: string) => void }) {
  const { h } = l;
  const salon = Boolean(h.salon);
  const runs = helps(h);
  const mine = n === ME;
  const p = personOf(n);
  const who = { name: n, handle: p.handle, avatar: p.avatar };
  const profile = usePersonLink(who);
  const message = useMessage(who);
  const speaks = salon || onStage(h, n);
  const [asking, setAsking] = useState(false);
  const called = useCallName(l);
  const rows: PanelRow[] = [];
  /* Anywhere else in the app is behind a salon, so it folds into its disc. */
  const away = (f: () => void) => () => {
    houseOpen.set(false);
    f();
  };
  if (p.known && profile) rows.push({ label: 'View profile', glyph: UserAccountIcon, onSelect: away(profile) });
  if (!mine && message) rows.push({ label: 'Message', glyph: MessageAdd01Icon, onSelect: away(message) });
  if (runs && !mine && n !== h.host) {
    if (h.host === ME) {
      rows.push(h.co.includes(n)
        ? { label: 'Remove as co-host', onSelect: () => dropCoHost(n), glyph: UserMultipleIcon }
        : { label: 'Make co-host', onSelect: () => makeCoHost(n), glyph: PlusSignIcon });
    }
    if (speaks) {
      const quiet = h.muted.includes(n);
      rows.push({ label: quiet ? 'Unmute' : 'Mute', onSelect: () => muteThem(n, !quiet), glyph: quiet ? MicOnIcon : MicOffIcon });
      if (!salon) rows.push({ label: 'Move to listeners', onSelect: () => toListeners(n), glyph: UserMultipleIcon });
    } else rows.push({ label: 'Let them speak', onSelect: () => giveFloor(n), glyph: MicOnIcon });
    rows.push({ label: 'Remove', danger: true, onSelect: () => (salon ? setAsking(true) : putOut(n)), glyph: UserRemove02Icon });
  }
  if (!mine && !runs) rows.push({ label: 'Report', danger: true, onSelect: () => roomModal.set({ k: 'report', n }), glyph: Flag02Icon });
  if (runs && mine && !salon) rows.push({ label: 'End call', danger: true, onSelect: () => roomModal.set({ k: 'endHouse' }), glyph: CallEndFilledIcon });
  return (
    <StretchRow className="!border-b-0 py-[6px]">
      <PersonHead
        n={n}
        {...called(n)}
        onOpen={onSpot && (() => onSpot(n))}
        tags={mine && !salon ? <BadgeText>You</BadgeText> : undefined}
        trailing={
          <span className="relative z-[1] flex shrink-0 items-center gap-[12px]">
            {h.asks.includes(n) && runs && <Button size="row" tone="subtle" onClick={() => giveFloor(n)}>LET SPEAK</Button>}
            {salon && l.talking === n && <VoiceBars />}
            {speaks && <Device on={micOn(l, n)} name="Mic" glyph={MicOnIcon} offGlyph={MicOffIcon} />}
            {salon && <Device on={camOn(l, n)} name="Camera" glyph={VideoOnIcon} offGlyph={VideoOffIcon} />}
            {rows.length > 0 && <OptionsMenu label={`Options for ${mine ? 'you' : n}`} rows={rows} />}
          </span>
        }
      />
      <ConfirmDialog
        open={asking}
        title={`Remove ${firstOf(n)}?`}
        body="They can’t come back into this salon."
        action="REMOVE"
        tone="danger"
        onConfirm={() => putOut(n)}
        onCancel={() => setAsking(false)}
      />
    </StretchRow>
  );
}

/** EVERYONE IN IT, whatever the size, and what whoever runs it can do about each
 *  of them. A salon has no listeners: anyone in it may speak. `find` narrows
 *  the list. */
export function CallPeople({ l, find = '', onSpot }: { l: Live; find?: string; onSpot?: (n: string) => void }) {
  const { h } = l;
  const runs = helps(h);
  const salon = Boolean(h.salon);
  const called = useCallName(l);
  const q = find.trim().toLowerCase();
  const seen = (n: string) => !q || (n + ' ' + personOf(n).handle).toLowerCase().includes(q);
  const row = (n: string) => <CallRow key={n} l={l} n={n} onSpot={onSpot} />;
  const listeners = h.on.filter((n) => (salon ? !helps(h, n) : !onStage(h, n)) && !h.asks.includes(n) && seen(n));
  const away = salon ? awayFrom(l).filter(seen) : [];
  const knocks = (l.knocks ?? []).filter(seen);
  const hosts = h.on.filter((n) => n === h.host && seen(n));
  const co = h.co.filter((n) => (!salon || h.on.includes(n)) && seen(n));
  return (
    <div className="app-scroll relative min-h-0 flex-1 overflow-y-auto">
      {runs && knocks.length > 0 && (
        <Group title="Waiting to come in">
          {knocks.map((n) => (
            <div key={n} className="py-[6px]">
              <PersonHead n={n} {...called(n)} trailing={
                <>
                  <Button size="row" tone="quiet" onClick={() => answerKnock(n, false)}>NOT NOW</Button>
                  <Button size="row" tone="subtle" onClick={() => answerKnock(n, true)}>LET IN</Button>
                </>
              } />
            </div>
          ))}
        </Group>
      )}
      {hosts.length > 0 && <Group title="Host">{hosts.map(row)}</Group>}
      {(co.length > 0 || (runs && !q && !salon)) && (
        <Group title="Co-hosts" action={h.host === ME && !salon && <InviteTo l={l} as="co" />}>{co.map(row)}</Group>
      )}
      {!salon && (
        <Group title="Speakers" action={runs && <InviteTo l={l} as="speakers" />}>
          {h.speakers.filter(seen).map(row)}
        </Group>
      )}
      {runs && h.asks.length > 0 && <Group title="Asking to speak">{h.asks.filter(seen).map(row)}</Group>}
      {listeners.length > 0 && <Group title={salon ? 'Attendees' : 'Listeners'}>{listeners.map(row)}</Group>}
      {away.length > 0 && (
        <Group title="Invited, not here">
          {away.map((n) => (
            <div key={n} className="py-[6px]">
              <PersonHead n={n} {...called(n)} trailing={l.asked?.includes(n)
                ? <span role="status" className={'text-[var(--text-default-subtle)] ' + BODY_5A}>Asked</span>
                : <Button size="row" tone="subtle" onClick={() => callIn(n)}>ASK IN</Button>} />
            </div>
          ))}
        </Group>
      )}
      {q && hosts.length + co.length + listeners.length + away.length + knocks.length + h.speakers.filter(seen).length === 0 && (
        <p className={'px-[16px] py-[24px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>{salon ? 'Nobody by that name.' : 'Nobody by that name or handle.'}</p>
      )}
    </div>
  );
}

function SettingLine({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-[16px]">
      <span className="flex min-w-0 flex-col gap-[2px]">
        <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{title}</span>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{sub}</span>
      </span>
      {children}
    </div>
  );
}

/** An Open-house's. A salon has More and `callDevices.tsx`. */
export function CallSettings({ l }: { l: Live }) {
  return (
    <div className="app-scroll relative flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto p-[16px]">
      {helps(l.h) && (
        <div className="flex flex-col gap-[8px]">
          <SectionLabel>WHO CAN SPEAK</SectionLabel>
          <WhoCanSpeak value={l.h.who} onChange={setWhoSpeaks} />
          <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>Whoever is speaking already keeps the floor.</p>
        </div>
      )}
      <SettingLine title="Captions" sub="What’s being said, in words. Only you see them.">
        <SwitchButton size="xs" label="Captions" on={l.captions} onChange={toggleCaptions} />
      </SettingLine>
      <SettingLine title="Microphone" sub="Your device’s own, as set in its settings."><BadgeText>Default</BadgeText></SettingLine>
    </div>
  );
}

/** One of the round buttons along the foot. */
export function Tool({ glyph, label, on = false, off = false, dot = false, onClick }: { glyph: Glyph; label: string; on?: boolean; off?: boolean; dot?: boolean | 'yellow'; onClick: () => void }) {
  return <BadgeButton glyph={glyph} label={label} tone={on ? 'subtle' : 'outline'} ink={on ? 'primary' : 'neutral'} off={off} dot={dot} onClick={onClick} />;
}

/** Your mic, or your camera in a salon: 32 tall like the round buttons beside
 *  it, green while it is on, red while it is off (owner, 2026-12-24). `bare`: the
 *  glyph alone, on a phone. */
type Toggle = { on: boolean; bare?: boolean };
function DeviceToggle({ on, bare = false, name, glyph, offGlyph, onClick }: Toggle & { name: string; glyph: Glyph; offGlyph: Glyph; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={bare ? `${name} ${on ? 'on' : 'off'}` : undefined}
      className={BREATHE_BUTTON + ' relative h-[32px] !flex items-center justify-center gap-[8px] ' + (bare ? 'w-[32px] ' : 'px-[12px] ') + (on ? 'text-[var(--color-green-700)]' : 'text-[var(--color-red-600)]')}
    >
      <span aria-hidden className={BREATHE_SURFACE + ' ' + (on ? 'bg-[var(--surface-success-subtle)]' : 'bg-[var(--surface-error-subtle)]')} />
      <span className="relative flex"><Icon as={on ? glyph : offGlyph} size={16} /></span>
      {!bare && <span className={'relative whitespace-nowrap ' + TITLE_5}>{`${name} ${on ? 'on' : 'off'}`}</span>}
    </button>
  );
}
export const MicToggle = (p: Toggle) => <DeviceToggle {...p} name="Mic" glyph={MicOnIcon} offGlyph={MicOffIcon} onClick={toggleMic} />;
export const CameraToggle = (p: Toggle) => <DeviceToggle {...p} name="Camera" glyph={VideoOnIcon} offGlyph={VideoOffIcon} onClick={toggleCam} />;

/** The reactions, off a button. `hand`: raising yours is in here too. */
export function ReactTray({ l, hand = true, button }: { l: Live; hand?: boolean; button: (open: boolean, flip: () => void) => ReactNode }) {
  const [tray, setTray] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchor} className="flex">{button(tray, () => setTray(!tray))}</span>
      <FloatPanel open={tray} onClose={() => setTray(false)} anchor={anchor} label="React" width={264} align="right">
        <div className="flex flex-col gap-[8px] p-[12px]">
          <div className="grid grid-cols-5 gap-[4px]">
            {EMOJI.map(([e, name]) => (
              <button
                key={e}
                type="button"
                aria-label={name}
                onClick={() => {
                  react(e);
                  setTray(false);
                }}
                className={BREATHE_BUTTON + ' relative h-[40px] text-[20px] leading-none'}
              >
                {e}
              </button>
            ))}
          </div>
          {hand && (
            <Button
              tone="grey"
              block
              onClick={() => {
                toggleHand();
                setTray(false);
              }}
            >
              {l.hand ? 'LOWER YOUR HAND' : '✋ RAISE YOUR HAND'}
            </Button>
          )}
        </div>
      </FloatPanel>
    </>
  );
}

/** What has been said in the call you're in, and the line to add to it. A run is
 *  signed under its last line, or over its first in a salon (owner's design,
 *  2026-12-27). */
export function CallChat({ className, signed = 'under' }: { className: string; signed?: 'under' | 'top' }) {
  const l = live.use();
  const [draft, setDraft] = useState('');
  const log = useRef<HTMLDivElement>(null);
  const count = l?.h.chat.length ?? 0;
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [count]);
  if (!l) return null;
  const said = l.h.chat.map((c) => ({ who: c.who, time: c.time }));
  const send = (text: string) => {
    if (!text.trim()) return;
    sayInHouse(text.trim());
    setDraft('');
  };
  return (
    <>
      <div ref={log} role="log" aria-live="polite" className={'app-scroll relative flex flex-col overflow-y-auto p-[16px] ' + className}>
        {count === 0 && <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Say hello.</p>}
        {l.h.chat.map((c, i) => {
          const { gap, signs } = chatRun(said, i);
          const mine = c.who === ME;
          if (signed === 'top') {
            const first = gap !== CHAT_GAP.inside;
            return (
              <div key={i} className={'flex flex-col gap-[6px] ' + gap + ' ' + (mine ? 'items-end pl-[36px]' : 'items-start pr-[36px]')}>
                {first && <MessageMeta side={mine ? 'out' : 'in'} time={c.time} name={mine ? 'You' : shortName(c.who)} mark={<Avatar name={personOf(c.who).avatar} person={c.who} size="xs" />} />}
                <div className="max-w-full break-words"><Bubble tone={mine ? 'out' : 'in'} text={c.text} tail={first ? 'top' : false} /></div>
              </div>
            );
          }
          return (
            <div key={i} className={RUN + ' ' + gap + ' ' + (mine ? 'pl-[36px]' : 'pr-[36px]')}>
              <Bubble tone={mine ? 'out' : 'in'} text={c.text} tail={signs} />
              {signs && (
                <MessageMeta
                  side={mine ? 'out' : 'in'}
                  time={c.time}
                  name={mine ? 'You' : firstOf(c.who)}
                  mark={<Avatar name={personOf(c.who).avatar} person={c.who} size="xxs" />}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className={signed === 'top' ? '' : 'border-t border-[var(--border-neutral-default)]'}>
        <MessageField
          pad={16}
          value={draft}
          onChange={setDraft}
          onSend={send}
          placeholder="Say something"
          trailing={<FieldAction glyph={SentIcon} label="Send" onClick={() => send(draft)} />}
        />
      </div>
    </>
  );
}
