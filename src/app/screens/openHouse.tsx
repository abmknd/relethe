import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Avatar, BadgeButton, BadgeText, BannerInfo, BREATHE_BUTTON, BREATHE_SURFACE, Button, ButtonText, Check, CountNob, EmptyState, FieldCancel, FloatPanel, Icon, OptionsMenu,
  PeoplePicker, SaveButton, SectionLabel, SettingsField, SwitchButton, Tooltip, useCopied,
  type Glyph, type PanelRow, BODY_4A, BODY_5A, BODY_6, TITLE_1, TITLE_2, TITLE_4B, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowLeft02RoundIcon, Comment01Icon, CopyIcon, Edit02Icon, Flag02Icon, Message01Icon, Mic02Icon, MicOffIcon, PlusSignIcon, Setting03Icon, SmileIcon,
  Tick02Icon, UserMultipleIcon, VolleyballFilledIcon,
} from '../../assets/system-icons';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { COHOSTS_MAX, HOUSE_TITLE_MAX, ME, personOf, SPEAKERS_MAX, type House, type WhoSpeaks } from './roomsSeed';
import {
  ago, askIn, denyFloor, firstOf, giveFloor, helps, houseLink, houseOpen, leaveLive, live, makeCoHost, maySpeak, muteThem, onStage, putOut, react, roomModal, rooms,
  setHouseTitle, setWhoSpeaks, startCreate, toggleCaptions, toggleHand, toggleMic, toListeners, walkIn, type Live,
} from './roomsStore';
import { CallChat, Waiting } from './roomsLive';
import { LiveTag, PersonHead } from './roomsKit';
import { facesOf, knownIn, useNow } from './roomsShared';

/**
 * THE OPEN-HOUSE YOU ARE IN (owner, 2026-12-24): voice only, and it floats, so
 * you can go anywhere in the app and keep listening. Closed it is a disc like
 * Support's, with the ball filled; open, a panel with who is here, the floor,
 * the chat and, for whoever runs it, who may speak. The features are the ones
 * of the owner's reference; the parts are ours. The prototype never opens a
 * real microphone.
 */

const PANEL_SHADOW = 'shadow-[inset_0_0_0_1px_var(--border-neutral-default),0_8px_32px_0_rgba(0,0,0,0.24)]';
const DISC_SHADOW = 'shadow-[0_1px_2px_0_rgba(0,0,0,0.06),0_4px_12px_0_rgba(0,0,0,0.08)]';
const EMOJI: [string, string][] = [
  ['😂', 'Laugh'], ['😮', 'Wow'], ['😢', 'Sad'], ['💙', 'Love'], ['💯', 'Exactly'],
  ['👏', 'Clap'], ['✊', 'Solidarity'], ['👍', 'Agree'], ['👎', 'Disagree'], ['👋', 'Wave'],
];
const WHO: [WhoSpeaks, string][] = [
  ['everyone', 'Everyone'],
  ['follows', 'People you follow'],
  ['invited', 'Only people you invite'],
];
type View = 'main' | 'people' | 'chat' | 'settings';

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
function VoiceBars() {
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

const roleOf = (h: House, n: string) => (n === h.host ? 'Host' : h.co.includes(n) ? 'Co-host' : h.speakers.includes(n) ? 'Speaker' : 'Listening');

function Tile({ l, n }: { l: Live; n: string }) {
  const { h } = l;
  const mine = n === ME;
  const speaking = l.talking === n;
  const quiet = onStage(h, n) && (mine ? !l.mic : h.muted.includes(n));
  return (
    <div
      className={
        'relative flex min-w-0 flex-col items-center gap-[4px] rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[8px] py-[12px] text-center ' +
        (speaking ? 'shadow-[inset_0_0_0_1.5px_var(--border-primary-default)]' : '')
      }
    >
      <span className="relative flex">
        <Avatar name={personOf(n).avatar} person={n} size="xl" />
        {(l.reacts[n] ?? (mine && l.hand)) && (
          <span
            role="img"
            aria-label={l.reacts[n] ? 'Reacted' : 'Hand up'}
            className="absolute -bottom-[4px] -right-[8px] grid size-[24px] place-items-center rounded-full bg-[var(--surface-neutral-default)] text-[14px] leading-none"
          >
            {l.reacts[n] ?? '✋'}
          </span>
        )}
      </span>
      <span className={'mt-[4px] w-full truncate text-[var(--text-default-heading)] ' + TITLE_5}>{mine ? 'You' : firstOf(n)}</span>
      <span className={'flex h-[16px] items-center gap-[4px] text-[var(--text-default-subtle)] ' + BODY_6}>
        {speaking ? <VoiceBars /> : quiet ? <Icon as={MicOffIcon} size={12} /> : null}
        {roleOf(h, n)}
        {quiet && <span className="sr-only">, muted</span>}
      </span>
    </div>
  );
}

function Title({ h }: { h: House }) {
  const [draft, setDraft] = useState<string | null>(null);
  const now = useNow();
  if (draft !== null) {
    const ready = draft.trim().length >= 2;
    return (
      <form
        className="flex w-full items-center gap-[8px]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ready) return;
          setHouseTitle(draft.trim());
          setDraft(null);
        }}
      >
        <div className="min-w-0 flex-1">
          <SettingsField id="house-rename" value={draft} onChange={(v) => setDraft(v.slice(0, HOUSE_TITLE_MAX))} />
        </div>
        <SaveButton
          disabled={!ready}
          onClick={() => {
            setHouseTitle(draft.trim());
            setDraft(null);
          }}
        />
      </form>
    );
  }
  return (
    <div className="flex w-full flex-col gap-[8px]">
      <div className="flex items-start gap-[8px]">
        <h2 className={'min-w-0 flex-1 break-words text-[var(--text-default-heading)] ' + TITLE_2}>{h.title}</h2>
        {h.host === ME && (
          <Tooltip label="Edit the title">
            <button type="button" aria-label="Edit the title" onClick={() => setDraft(h.title)} className="rb-hit-exempt flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)]">
              <Icon as={Edit02Icon} size={16} />
            </button>
          </Tooltip>
        )}
      </div>
      <p className="flex items-center gap-[8px]">
        <LiveTag />
        <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{`${h.people} in, started ${ago(h.at, now)}`}</span>
      </p>
    </div>
  );
}

const TILES = 9;
function Main({ l }: { l: Live }) {
  const { h } = l;
  /* The stage first, then whoever is listening. */
  const order = [...h.on].sort((a, b) => Number(onStage(h, b)) - Number(onStage(h, a)) || Number(b === h.host) - Number(a === h.host));
  const seen = order.slice(0, h.people > TILES ? TILES - 1 : TILES);
  const rest = h.people - seen.length;
  return (
    <div className="app-scroll flex min-h-0 flex-1 flex-col gap-[16px] overflow-y-auto p-[16px]">
      <Title h={h} />
      <div className="grid grid-cols-3 gap-[8px]">
        {seen.map((n) => <Tile key={n} l={l} n={n} />)}
        {rest > 0 && (
          <div className="flex min-w-0 flex-col items-center justify-center gap-[4px] rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[8px] py-[12px] text-center">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_1}>+{rest}</span>
            <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>listening</span>
          </div>
        )}
      </div>
      {helps(h) && h.asks.length > 0 && (
        <BannerInfo
          parts={[{ link: firstOf(h.asks[0]) }, ` ${h.asks.length > 1 ? `and ${h.asks.length - 1} more ask` : 'asks'} to speak.`]}
          foot={
            <span className="flex gap-[8px]">
              <Button size="row" tone="on-color" onClick={() => denyFloor(h.asks[0])}>NOT NOW</Button>
              <Button size="row" tone="fill" onClick={() => giveFloor(h.asks[0])}>LET {firstOf(h.asks[0]).toUpperCase()} SPEAK</Button>
            </span>
          }
        />
      )}
      {l.captions && (
        <div aria-live="polite" className="mt-auto min-h-[60px] rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[14px] py-[12px]">
          {l.line && l.talking ? (
            <>
              <span className={'text-[var(--text-primary-default)] ' + TITLE_5}>{firstOf(l.talking)}</span>
              <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{l.line}</p>
            </>
          ) : (
            <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Captions show here when someone speaks.</p>
          )}
        </div>
      )}
    </div>
  );
}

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

function People({ l }: { l: Live }) {
  const { h } = l;
  const runs = helps(h);
  const row = (n: string) => {
    const rows: PanelRow[] = [];
    if (runs && n !== ME && n !== h.host) {
      if (h.host === ME && !h.co.includes(n) && h.co.length < COHOSTS_MAX) rows.push({ label: 'Make co-host', onSelect: () => makeCoHost(n), glyph: PlusSignIcon });
      if (onStage(h, n)) {
        if (!h.muted.includes(n)) rows.push({ label: 'Mute', onSelect: () => muteThem(n), glyph: MicOffIcon });
        rows.push({ label: 'Move to listeners', onSelect: () => toListeners(n), glyph: UserMultipleIcon });
      } else rows.push({ label: 'Let them speak', onSelect: () => giveFloor(n), glyph: Mic02Icon });
      rows.push({ label: 'Remove', danger: true, onSelect: () => putOut(n), glyph: Flag02Icon });
    }
    return (
      <div key={n} className="py-[6px]">
        <PersonHead
          n={n}
          tags={n === ME ? <BadgeText>You</BadgeText> : h.muted.includes(n) ? <BadgeText>Muted</BadgeText> : undefined}
          trailing={
            h.asks.includes(n) && runs
              ? <Button size="row" tone="subtle" onClick={() => giveFloor(n)}>LET SPEAK</Button>
              : rows.length > 0 ? <OptionsMenu float label={`Options for ${n}`} rows={rows} /> : undefined
          }
        />
      </div>
    );
  };
  const listeners = h.on.filter((n) => !onStage(h, n) && !h.asks.includes(n));
  const rest = h.people - h.on.length;
  const open = (n: number) => `${n} open ${n === 1 ? 'spot' : 'spots'}`;
  return (
    <div className="app-scroll min-h-0 flex-1 overflow-y-auto">
      <Group title="Host">{row(h.host)}</Group>
      {(runs || h.co.length > 0) && (
        <Group title="Co-hosts" note={runs ? open(COHOSTS_MAX - h.co.length) : undefined} action={h.host === ME && <InviteTo l={l} as="co" />}>{h.co.map(row)}</Group>
      )}
      <Group title="Speakers" note={runs ? open(SPEAKERS_MAX - h.speakers.length) : undefined} action={runs && <InviteTo l={l} as="speakers" />}>
        {h.speakers.map(row)}
      </Group>
      {runs && h.asks.length > 0 && <Group title="Asking to speak">{h.asks.map(row)}</Group>}
      <Group title="Listeners" note={String(listeners.length + rest)}>
        {listeners.map(row)}
        {rest > 0 && <p className={'py-[4px] text-[var(--text-default-subtle)] ' + BODY_4A}>{listeners.length ? `And ${rest} more.` : `${rest} listening.`}</p>}
      </Group>
    </div>
  );
}

function HouseSettings({ l }: { l: Live }) {
  return (
    <div className="app-scroll flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto p-[16px]">
      {helps(l.h) && (
        <div className="flex flex-col gap-[8px]">
          <SectionLabel>WHO CAN SPEAK</SectionLabel>
          <WhoCanSpeak value={l.h.who} onChange={setWhoSpeaks} />
          <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>Whoever is speaking already keeps the floor.</p>
        </div>
      )}
      <div className="flex items-center justify-between gap-[16px]">
        <span className="flex min-w-0 flex-col gap-[2px]">
          <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Captions</span>
          <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>What’s being said, in words. Only you see them.</span>
        </span>
        <SwitchButton size="xs" label="Captions" on={l.captions} onChange={toggleCaptions} />
      </div>
      <div className="flex items-center justify-between gap-[16px]">
        <span className="flex min-w-0 flex-col gap-[2px]">
          <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Microphone</span>
          <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>Your device’s own, as set in its settings.</span>
        </span>
        <BadgeText>Default</BadgeText>
      </div>
    </div>
  );
}

/** One of the round buttons along the foot. */
function Tool({ glyph, label, on = false, dot = false, onClick }: { glyph: Glyph; label: string; on?: boolean; dot?: boolean; onClick: () => void }) {
  return <BadgeButton glyph={glyph} label={label} tone={on ? 'subtle' : 'outline'} ink={on ? 'primary' : 'neutral'} dot={dot} onClick={onClick} />;
}

function Foot({ l, view, setView, unread }: { l: Live; view: View; setView: (v: View) => void; unread: boolean }) {
  const [tray, setTray] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const may = maySpeak(l.h);
  const flip = (v: View) => setView(view === v ? 'main' : v);
  return (
    <div className="flex w-full shrink-0 items-center justify-between gap-[12px] border-t border-[var(--border-neutral-default)] px-[16px] py-[12px]">
      {may ? (
        <button
          type="button"
          onClick={toggleMic}
          aria-pressed={l.mic}
          className={BREATHE_BUTTON + ' relative h-[40px] !flex items-center gap-[8px] px-[16px] ' + (l.mic ? 'text-[var(--text-neutral-heading)]' : 'text-[var(--text-default-heading)]')}
        >
          <span aria-hidden className={BREATHE_SURFACE + ' ' + (l.mic ? 'bg-[var(--surface-primary-default)]' : 'bg-[var(--surface-neutral-subtle-hover)]')} />
          <span className="relative flex"><Icon as={l.mic ? Mic02Icon : MicOffIcon} size={16} /></span>
          <span className={'relative ' + TITLE_5}>{l.mic ? 'Mic on' : 'Mic off'}</span>
        </button>
      ) : (
        <Button tone={l.hand ? 'neutral' : 'fill'} onClick={toggleHand}>{l.hand ? 'ASKED TO SPEAK' : 'ASK TO SPEAK'}</Button>
      )}
      <div className="flex items-center gap-[8px]">
        <Tool glyph={UserMultipleIcon} label={`People, ${l.h.people}`} on={view === 'people'} dot={helps(l.h) && l.h.asks.length > 0} onClick={() => flip('people')} />
        <span ref={anchor} className="flex"><Tool glyph={SmileIcon} label="React" on={tray} onClick={() => setTray(!tray)} /></span>
        <Tool glyph={Message01Icon} label={unread ? 'Chat, new messages' : 'Chat'} on={view === 'chat'} dot={unread} onClick={() => flip('chat')} />
      </div>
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
        </div>
      </FloatPanel>
    </div>
  );
}

const NAMES: Record<View, string> = { main: 'Open-house', people: 'People', chat: 'Chat', settings: 'Settings' };

export function OpenHouseWidget({ beside }: { beside: number }) {
  const l = live.use();
  const open = houseOpen.use();
  const [view, setView] = useState<View>('main');
  const [read, setRead] = useState(0);
  const [copied, copy] = useCopied();
  const id = l && !l.h.salon ? l.id : null;
  const lines = l?.h.chat.length ?? 0;
  useEffect(() => setView('main'), [id]);
  /* What is there when you arrive isn't new. */
  useEffect(() => setRead(live.get()?.h.chat.length ?? 0), [id]);
  const chatting = open && view === 'chat';
  useEffect(() => {
    if (chatting) setRead(lines);
  }, [chatting, lines]);
  if (!l || !id) return null;
  const { h, phase } = l;
  const host = h.host === ME;
  const unread = !chatting && lines > read;
  const place = 'fixed bottom-[24px] right-[calc(24px+var(--beside))] z-[50] max-[640px]:bottom-[calc(env(safe-area-inset-bottom)+96px)] max-[640px]:right-[16px] ';
  const style = { '--beside': `${beside}px` } as CSSProperties;

  if (!open) {
    return createPortal(
      <div className={'app-root !bg-transparent ' + place} style={style}>
        <button
          type="button"
          onClick={() => houseOpen.set(true)}
          aria-label={`Open the Open-house: ${h.title}${unread ? ', new messages' : ''}`}
          className={BREATHE_BUTTON + ' relative size-[48px] text-[var(--text-neutral-heading)]'}
        >
          {l.talking && <span aria-hidden className="absolute -inset-[6px] rounded-full bg-[var(--color-blue-200)] motion-safe:animate-[rb-pulse_2.4s_ease-in-out_infinite]" />}
          <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--surface-primary-default)] ' + DISC_SHADOW} />
          <span className="relative flex"><Icon as={VolleyballFilledIcon} size={24} /></span>
          <span className="absolute -right-[4px] -top-[4px] flex"><CountNob tone="secondary">{h.people}</CountNob></span>
        </button>
      </div>,
      document.body,
    );
  }

  const going = phase === 'in' || phase === 'lost';
  const leave = () => {
    leaveLive();
    houseOpen.set(false);
  };
  const joined = Math.max(0, h.on.length - 1);
  const rows: PanelRow[] = [
    { label: 'Settings', glyph: Setting03Icon, onSelect: () => setView('settings') },
    { label: l.captions ? 'Hide captions' : 'Show captions', glyph: Comment01Icon, onSelect: () => {
      toggleCaptions();
      setView('main');
    } },
    ...(host ? [] : [{ label: 'Report this Open-house', glyph: Flag02Icon, danger: true, onSelect: () => roomModal.set({ k: 'reportHouse', title: h.title }) }]),
  ];
  const back = view !== 'main' && phase === 'in';
  return createPortal(
    <section
      aria-label="Open-house"
      style={style}
      className={
        'app-root flex h-[560px] max-h-[calc(100vh-112px)] w-[360px] flex-col overflow-hidden rounded-[16px] !bg-[var(--surface-neutral-default)] ' +
        'text-[var(--text-default-body)] max-[640px]:max-h-[calc(100vh-176px)] max-[640px]:w-[calc(100vw-32px)] ' + PANEL_SHADOW + ' ' + place
      }
    >
      <div className="flex h-[52px] w-full shrink-0 items-center justify-between gap-[12px] border-b border-[var(--border-neutral-default)] px-[16px]">
        <div className="flex min-w-0 items-center gap-[8px]">
          <Tooltip label={back ? 'Back' : 'Minimise'}>
            <button
              type="button"
              aria-label={back ? 'Back' : 'Minimise'}
              onClick={() => (back ? setView('main') : houseOpen.set(false))}
              className="rb-hit-exempt relative flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)] before:absolute before:-inset-[10px] before:content-['']"
            >
              <Icon as={back ? ArrowLeft02RoundIcon : ArrowDown01SharpIcon} size={20} />
            </button>
          </Tooltip>
          <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_2}>{phase === 'in' ? NAMES[view] : 'Open-house'}</span>
        </div>
        {going ? (
          <div className="flex shrink-0 items-center gap-[12px]">
            <Tooltip label={copied ? 'Link copied' : 'Copy link'}>
              <button
                type="button"
                aria-label={copied ? 'Link copied' : 'Copy link'}
                onClick={() => copy(`https://${houseLink(h.id)}`)}
                className="rb-hit-exempt flex text-[var(--icons-neutral-default)]"
              >
                <Icon as={copied ? Tick02Icon : CopyIcon} size={16} />
              </button>
            </Tooltip>
            <OptionsMenu float label="Open-house options" rows={rows} />
            {host
              ? <Button size="row" tone="danger" onClick={() => roomModal.set({ k: 'endHouse' })}>END</Button>
              : <Button size="row" tone="quiet" onClick={leave}>LEAVE</Button>}
          </div>
        ) : (
          <FieldCancel label="Close" onClick={leave} />
        )}
      </div>
      {phase === 'in' ? (
        <>
          {view === 'main' && <Main l={l} />}
          {view === 'people' && <People l={l} />}
          {view === 'settings' && <HouseSettings l={l} />}
          {view === 'chat' && <CallChat className="min-h-0 flex-1" />}
          <Foot l={l} view={view} setView={setView} unread={unread} />
        </>
      ) : (
        <div className="app-scroll flex min-h-0 flex-1 flex-col justify-center overflow-y-auto">
          {phase === 'joining' && <EmptyState kind="empty" art={Waiting} title={host ? 'Opening the door' : 'Joining in'} body={host ? 'You’re live in a moment, with your mic off.' : `Connecting you to ${firstOf(h.host)}’s Open-house.`} />}
          {phase === 'lost' && <EmptyState kind="empty" art={Waiting} title="Reconnecting" body="Your connection dropped. Your spot is kept." />}
          {phase === 'failed' && (
            <EmptyState kind="empty" title="Couldn’t get you in" body="It may have ended, or your connection is unsteady." action="TRY AGAIN" onAction={() => walkIn(h.id)} />
          )}
          {phase === 'ended' && !host && (
            <EmptyState kind="empty" title="This Open-house has ended" body={`${firstOf(h.host)} closed it. Thanks for joining in.`} action="DONE" onAction={leave} />
          )}
          {phase === 'ended' && host && (
            <EmptyState
              kind="success"
              art={SuccessFlutter}
              title="That’s a wrap"
              body={joined > 0 ? `${joined} ${joined === 1 ? 'person' : 'people'} joined in. Keep them together in a room?` : 'Nobody joined in this time.'}
              action={joined > 0 ? 'CREATE A ROOM' : 'DONE'}
              onAction={joined > 0 ? () => startCreate(h.on.filter((n) => n !== ME)) : leave}
            />
          )}
        </div>
      )}
    </section>,
    document.body,
  );
}
