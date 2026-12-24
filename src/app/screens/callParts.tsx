import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Avatar, BadgeButton, BadgeText, BREATHE_BUTTON, BREATHE_SURFACE, Bubble, Button, ButtonText, chatRun, Check, DotField, FieldAction, FloatPanel, Icon, MessageField, MessageMeta,
  OptionsMenu, PeoplePicker, RUN, SectionLabel, SwitchButton, type Glyph, type PanelRow, BODY_4A, BODY_5A, BODY_6, TITLE_4B, TITLE_5,
} from '../ds';
import { Flag02Icon, Mic02Icon, MicOffIcon, PlusSignIcon, SentIcon, UserMultipleIcon, Video02Icon, VideoOffIcon } from '../../assets/system-icons';
import { COHOSTS_MAX, ME, personOf, SPEAKERS_MAX, type WhoSpeaks } from './roomsSeed';
import {
  answerKnock, askIn, awayFrom, callIn, firstOf, giveFloor, helps, live, makeCoHost, muteThem, onStage, putOut, react, rooms, sayInHouse, setWhoSpeaks, toggleCam, toggleCaptions, toggleHand,
  toggleMic, toListeners, type Live,
} from './roomsStore';
import { PersonHead } from './roomsKit';
import { facesOf, knownIn } from './roomsShared';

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
  if (left <= 0 || list.length === 0) return null;
  const what = as === 'co' ? 'Invite co-hosts' : 'Invite speakers';
  return (
    <span ref={anchor} className="flex">
      <ButtonText
        onClick={() => {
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

function Group({ title, note, action, children }: { title: string; note?: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-[4px] border-b border-[var(--border-neutral-default)] px-[16px] py-[12px] last:border-b-0">
      <div className="flex min-h-[20px] items-center justify-between gap-[8px]">
        <span className="flex items-baseline gap-[8px]">
          <SectionLabel>{title.toUpperCase()}</SectionLabel>
          {note && <span className={'text-[var(--text-default-placeholder)] ' + BODY_6}>{note}</span>}
        </span>
        {action}
      </div>
      {children}
    </section>
  );
}

/** EVERYONE IN IT, whatever the size, and what whoever runs it can do about each
 *  of them. A salon has no listeners: anyone in it may speak. `find` narrows
 *  the list. */
export function CallPeople({ l, find = '' }: { l: Live; find?: string }) {
  const { h } = l;
  const runs = helps(h);
  const salon = Boolean(h.salon);
  const q = find.trim().toLowerCase();
  const seen = (n: string) => !q || (n + ' ' + personOf(n).handle).toLowerCase().includes(q);
  const row = (n: string) => {
    const rows: PanelRow[] = [];
    if (runs && n !== ME && n !== h.host) {
      if (h.host === ME && !h.co.includes(n) && h.co.length < COHOSTS_MAX) rows.push({ label: 'Make co-host', onSelect: () => makeCoHost(n), glyph: PlusSignIcon });
      if (salon || onStage(h, n)) {
        if (!h.muted.includes(n)) rows.push({ label: 'Mute', onSelect: () => muteThem(n), glyph: MicOffIcon });
        if (!salon) rows.push({ label: 'Move to listeners', onSelect: () => toListeners(n), glyph: UserMultipleIcon });
      } else rows.push({ label: 'Let them speak', onSelect: () => giveFloor(n), glyph: Mic02Icon });
      rows.push({ label: 'Remove', danger: true, onSelect: () => putOut(n), glyph: Flag02Icon });
    }
    const quiet = n === ME ? !l.mic && (salon || onStage(h, n)) : h.muted.includes(n);
    return (
      <div key={n} className="py-[6px]">
        <PersonHead
          n={n}
          tags={n === ME ? <BadgeText>You</BadgeText> : undefined}
          trailing={
            h.asks.includes(n) && runs
              ? <Button size="row" tone="subtle" onClick={() => giveFloor(n)}>LET SPEAK</Button>
              : quiet || rows.length > 0 ? (
                <>
                  {quiet && <span role="img" aria-label="Muted" className="flex text-[var(--text-error-default)]"><Icon as={MicOffIcon} size={16} /></span>}
                  {rows.length > 0 && <OptionsMenu float label={`Options for ${n}`} rows={rows} />}
                </>
              ) : undefined
          }
        />
      </div>
    );
  };
  const listeners = h.on.filter((n) => (salon ? !helps(h, n) : !onStage(h, n)) && !h.asks.includes(n) && seen(n));
  const away = salon ? awayFrom(l).filter(seen) : [];
  const knocks = (l.knocks ?? []).filter(seen);
  const hosts = h.on.filter((n) => n === h.host && seen(n));
  const open = (n: number) => `${n} open ${n === 1 ? 'spot' : 'spots'}`;
  const co = h.co.filter((n) => (!salon || h.on.includes(n)) && seen(n));
  return (
    <div className="app-scroll min-h-0 flex-1 overflow-y-auto">
      {runs && knocks.length > 0 && (
        <Group title="Waiting to come in">
          {knocks.map((n) => (
            <div key={n} className="py-[6px]">
              <PersonHead n={n} trailing={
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
      {(co.length > 0 || (runs && !q)) && (
        <Group title="Co-hosts" note={runs ? open(COHOSTS_MAX - h.co.length) : undefined} action={h.host === ME && <InviteTo l={l} as="co" />}>{co.map(row)}</Group>
      )}
      {!salon && (
        <Group title="Speakers" note={runs ? open(SPEAKERS_MAX - h.speakers.length) : undefined} action={runs && <InviteTo l={l} as="speakers" />}>
          {h.speakers.filter(seen).map(row)}
        </Group>
      )}
      {runs && h.asks.length > 0 && <Group title="Asking to speak">{h.asks.filter(seen).map(row)}</Group>}
      {listeners.length > 0 && <Group title={salon ? 'In the salon' : 'Listeners'} note={String(listeners.length)}>{listeners.map(row)}</Group>}
      {away.length > 0 && (
        <Group title="Invited, not here" note={String(away.length)}>
          {away.map((n) => (
            <div key={n} className="py-[6px]">
              <PersonHead n={n} trailing={<Button size="row" tone="subtle" onClick={() => callIn(n)}>ASK IN</Button>} />
            </div>
          ))}
        </Group>
      )}
      {q && hosts.length + co.length + listeners.length + away.length + knocks.length + h.speakers.filter(seen).length === 0 && (
        <p className={'px-[16px] py-[24px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>Nobody by that name or handle.</p>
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

export function CallSettings({ l }: { l: Live }) {
  return (
    <div className="app-scroll flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto p-[16px]">
      {helps(l.h) && !l.h.salon && (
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
      {l.h.salon && <SettingLine title="Camera" sub="Your device’s own, as set in its settings."><BadgeText>Default</BadgeText></SettingLine>}
    </div>
  );
}

/** One of the round buttons along the foot. */
export function Tool({ glyph, label, on = false, dot = false, onClick }: { glyph: Glyph; label: string; on?: boolean; dot?: boolean; onClick: () => void }) {
  return <BadgeButton glyph={glyph} label={label} tone={on ? 'subtle' : 'outline'} ink={on ? 'primary' : 'neutral'} dot={dot} onClick={onClick} />;
}

/** Your mic, or your camera in a salon: 32 tall like the round buttons beside
 *  it, green while it is on, red while it is off (owner, 2026-12-24). */
function DeviceToggle({ on, name, glyph, offGlyph, onClick }: { on: boolean; name: string; glyph: Glyph; offGlyph: Glyph; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={BREATHE_BUTTON + ' relative h-[32px] !flex items-center gap-[8px] px-[12px] ' + (on ? 'text-[var(--color-success-700)]' : 'text-[var(--color-error-600)]')}
    >
      <span aria-hidden className={BREATHE_SURFACE + ' ' + (on ? 'bg-[var(--surface-success-subtle)]' : 'bg-[var(--surface-error-subtle)]')} />
      <span className="relative flex"><Icon as={on ? glyph : offGlyph} size={16} /></span>
      <span className={'relative whitespace-nowrap ' + TITLE_5}>{`${name} ${on ? 'on' : 'off'}`}</span>
    </button>
  );
}
export const MicToggle = ({ on }: { on: boolean }) => <DeviceToggle on={on} name="Mic" glyph={Mic02Icon} offGlyph={MicOffIcon} onClick={toggleMic} />;
export const CameraToggle = ({ on }: { on: boolean }) => <DeviceToggle on={on} name="Camera" glyph={Video02Icon} offGlyph={VideoOffIcon} onClick={toggleCam} />;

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
              tone={l.hand ? 'neutral' : 'subtle'}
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

/** What has been said in the call you're in, and the line to add to it. */
export function CallChat({ className }: { className: string }) {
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
      <div ref={log} role="log" aria-live="polite" className={'app-scroll flex flex-col overflow-y-auto p-[16px] ' + className}>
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
    </>
  );
}
