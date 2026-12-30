import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  AvatarDotContext,
  Avatar, BannerInfo, BREATHE_BUTTON, BREATHE_SURFACE, Button, CountNob, EmptyState, FieldCancel, GlassPill, Icon, OptionsMenu, SaveButton, SettingsField, Tooltip, useCopied,
  type PanelRow, BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowLeft02RoundIcon, CaptionsIcon, CaptionsOffIcon, CopyIcon, Edit02Icon, Flag02Icon, Message01Icon, MicOffIcon, RaiseHandIcon, SalonFilledIcon, VideoOnFilledIcon, Setting03Icon, SmileIcon,
  Tick02Icon, UserGroupIcon, UserMultipleIcon, VolleyballFilledIcon, VolleyballIcon,
} from '../../assets/system-icons';
import { BUTTON_GLASS_LIGHT } from '../ds/glass';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { HOUSE_TITLE_MAX, ME, personOf, type House } from './roomsSeed';
import {
  ago, denyFloor, firstOf, giveFloor, helps, houseLink, houseOpen, leaveLive, live, maySpeak, onStage, roomModal, salonLeft, setHouseTitle, startCreate, toggleCaptions, toggleHand,
  useRoomsGo, walkIn, type Live,
} from './roomsStore';
import { CallChat, CallPeople, CallSettings, MicToggle, ReactTray, Tool, VoiceBars, Waiting } from './callParts';
import { LiveTag } from './roomsKit';
import { houseName, useNow } from './roomsShared';
import { SalonCall, SalonLeft } from './salonCall';
import { SalonFloat } from './salonFloat';
import { MatchCall } from './matchCall';
import { CallReview, MatchLeft } from './callReview';
import { matchLeft } from './matchCallStore';
import { MatchMissed } from './missedCall';
import { useCue } from './captions';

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
type View = 'main' | 'people' | 'chat' | 'settings';

const TILE = 'relative flex min-w-0 flex-col items-center gap-[4px] text-center ';
const BOX = 'rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[8px] py-[12px] ';
const roleOf = (h: House, n: string) => (n === h.host ? 'Host' : h.co.includes(n) ? 'Co-host' : h.speakers.includes(n) ? 'Speaker' : 'Listening');

/** One of the faces on the panel. `bare`, while captions are on: the face and
 *  the role alone, and the name on hover. */
function Tile({ l, n, bare }: { l: Live; n: string; bare: boolean }) {
  const { h } = l;
  const mine = n === ME;
  const speaking = l.talking === n;
  const quiet = onStage(h, n) && (mine ? !l.mic : h.muted.includes(n));
  const name = mine ? 'You' : firstOf(n);
  const face = (
    <span className="relative flex rounded-full" tabIndex={bare ? 0 : undefined}>
      <Avatar name={personOf(n).avatar} person={n} size="xl" />
      {bare && speaking && <span aria-hidden className="absolute -inset-[3px] rounded-full shadow-[inset_0_0_0_1.5px_var(--color-yellow-400)]" />}
      {(l.reacts[n] ?? (mine && l.hand)) && (
        <span
          role="img"
          aria-label={l.reacts[n] ? 'Reacted' : 'Hand up'}
          className={'absolute -bottom-[4px] -right-[8px] grid size-[24px] place-items-center rounded-full text-[14px] leading-none ' + BUTTON_GLASS_LIGHT}
        >
          {l.reacts[n] ?? '✋'}
        </span>
      )}
    </span>
  );
  return (
    <div className={TILE + (bare ? '' : BOX + (speaking ? 'shadow-[inset_0_0_0_1.5px_var(--color-yellow-400)]' : ''))}>
      {bare ? <Tooltip label={name}>{face}</Tooltip> : face}
      {!bare && <span className={'mt-[4px] w-full truncate text-[var(--text-default-heading)] ' + TITLE_5}>{name}</span>}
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
      <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{`Started ${ago(h.at, now)}.`}</p>
    </div>
  );
}

/** Six at a glance; everyone is in People. */
const TILES = 6;
function Main({ l, toPeople }: { l: Live; toPeople: () => void }) {
  const { h } = l;
  const bare = l.captions;
  const part = useCue(l.line, 38);
  /* The host, then you, so your raised hand and reactions always show; then the
     stage and whoever is listening. */
  const rank = (n: string) => (n === h.host ? 0 : n === ME ? 1 : onStage(h, n) ? 2 : 3);
  const order = [...h.on].sort((a, b) => rank(a) - rank(b));
  const seen = order.slice(0, order.length > TILES ? TILES - 1 : TILES);
  const rest = order.length - seen.length;
  return (
    <div className="app-scroll relative flex min-h-0 flex-1 flex-col gap-[16px] overflow-y-auto p-[16px]">
      <Title h={h} />
      <div className={'grid grid-cols-3 gap-[8px] ' + (bare ? 'gap-y-[12px]' : '')}>
        {seen.map((n) => <Tile key={n} l={l} n={n} bare={bare} />)}
        {rest > 0 && (
          <button type="button" onClick={toPeople} aria-label={`${rest} more. See everyone`} className={TILE + (bare ? '' : BOX + 'row-glare')}>
            <span className="grid size-[64px] place-items-center rounded-full border-[length:var(--border-width-lg)] border-[var(--border-primary-highlight)] bg-[var(--surface-secondary-subtle-hover)] text-[var(--text-default-heading)]">
              <Icon as={UserGroupIcon} size={24} />
            </span>
            {!bare && <span className={'mt-[4px] w-full truncate text-[var(--text-default-heading)] ' + TITLE_5}>+{rest}</span>}
            <span className={'h-[16px] text-[var(--text-default-subtle)] ' + BODY_6}>{bare ? `+${rest} listening` : 'Listening'}</span>
          </button>
        )}
      </div>
      <span className="flex justify-center">
        <GlassPill>
          <Avatar name={personOf(h.host).avatar} person={h.host} size="xs" />
          <span className="min-w-0 truncate">{houseName(h)}</span>
        </GlassPill>
      </span>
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
          {part && l.talking ? (
            <>
              <span className={'text-[var(--text-primary-default)] ' + TITLE_5}>{firstOf(l.talking)}</span>
              <p className={'truncate text-[var(--text-default-body)] ' + BODY_4A}>{part}</p>
            </>
          ) : (
            <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Captions show here when someone speaks.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Foot({ l, view, setView, unread }: { l: Live; view: View; setView: (v: View) => void; unread: boolean }) {
  const flip = (v: View) => setView(view === v ? 'main' : v);
  return (
    <div className="flex w-full shrink-0 items-center justify-between gap-[12px] border-t border-[var(--border-neutral-default)] px-[16px] py-[12px]">
      {maySpeak(l.h)
        ? <MicToggle on={l.mic} />
        : <Button tone={l.hand ? 'neutral' : 'subtle'} onClick={toggleHand}>{l.hand ? 'ASKED TO SPEAK' : 'ASK TO SPEAK'}</Button>}
      <div className="flex items-center gap-[8px]">
        {/* Whoever may speak has no ASK TO SPEAK to show their hand is up. */}
        {l.hand && maySpeak(l.h) && <Tool glyph={RaiseHandIcon} label="Lower your hand" on onClick={toggleHand} />}
        <Tool glyph={UserMultipleIcon} label={`People, ${l.h.people}`} on={view === 'people'} dot={helps(l.h) && l.h.asks.length > 0} onClick={() => flip('people')} />
        <ReactTray l={l} button={(on, press) => <Tool glyph={SmileIcon} label="React" on={on} onClick={press} />} />
        <Tool glyph={Message01Icon} label={unread ? 'Chat, new messages' : 'Chat'} on={view === 'chat'} dot={unread} onClick={() => flip('chat')} />
      </div>
    </div>
  );
}

const NAMES: Record<Exclude<View, 'main'>, string> = { people: 'People', chat: 'Chat', settings: 'Settings' };

/** `beside`: how far it stands clear of Support's own disc. `away`: Support's
 *  chat is open, so the disc crosses to the left (the top left on a phone). */
export function OpenHouseWidget({ beside, away }: { beside: number; away: boolean }) {
  const l = live.use();
  const open = houseOpen.use();
  const [view, setView] = useState<View>('main');
  const [read, setRead] = useState(0);
  const [copied, copy] = useCopied();
  const go = useRoomsGo();
  const id = l?.id ?? null;
  const lines = l?.h.chat.length ?? 0;
  useEffect(() => setView('main'), [id]);
  /* What is there when you arrive isn't new. */
  useEffect(() => setRead(live.get()?.h.chat.length ?? 0), [id]);
  const chatting = open && view === 'chat';
  useEffect(() => {
    if (chatting) setRead(lines);
  }, [chatting, lines]);
  /* A salon or a match's call folds in two steps: to a small window, then to the
     disc (owner, 2026-12-28). Opening the call starts that again. */
  const [float, setFloat] = useState(true);
  useEffect(() => {
    if (open) setFloat(true);
  }, [open, id]);
  const left = salonLeft.use();
  const parted = matchLeft.use();
  if (!l && left) return <SalonLeft id={left} />;
  if (!l && parted?.missed) return <MatchMissed left={parted} />;
  /* One opened from Review matches is drawn there, so it opens during a call too. */
  if (!l && parted && !parted.past) return parted.asking || parted.later ? <CallReview key={parted.h.host} left={parted} /> : <MatchLeft left={parted} />;
  if (!l || !id) return null;
  const { h, phase } = l;
  /* Nobody's picture carries a message dot in a call. */
  if (open && h.salon) return <AvatarDotContext.Provider value={null}><SalonCall key={id} l={l} unread={lines - read} onRead={() => setRead(lines)} /></AvatarDotContext.Provider>;
  if (open && h.meet) return <AvatarDotContext.Provider value={null}><MatchCall key={id} l={l} unread={lines - read} onRead={() => setRead(lines)} /></AvatarDotContext.Provider>;
  const host = h.host === ME;
  const unread = !chatting && lines > read;
  const place = 'fixed bottom-[24px] right-[calc(24px+var(--beside))] z-[50] max-[640px]:bottom-[calc(env(safe-area-inset-bottom)+96px)] max-[640px]:right-[16px] ';
  const crossed = 'fixed bottom-[24px] left-[24px] z-[50] ';
  const style = { '--beside': `${beside}px` } as CSSProperties;

  /* On a phone the window would cover the nudge you came to send, so it waits as the
     disc until they are in. */
  const clear = h.meet && l.them === 'away' && window.matchMedia('(max-width: 640px)').matches;
  if (!open && (h.salon || h.meet) && float && !clear && (phase === 'in' || phase === 'lost')) {
    return <SalonFloat l={l} className={away ? crossed : place} style={style} onFold={() => setFloat(false)} />;
  }
  if (!open) {
    return createPortal(
      <div className={'app-root !bg-transparent ' + (away ? crossed + 'max-[640px]:bottom-auto max-[640px]:left-[16px] max-[640px]:top-[calc(env(safe-area-inset-top)+80px)]' : place)} style={style}>
        <button
          type="button"
          onClick={() => houseOpen.set(true)}
          aria-label={`Open ${h.meet ? 'your call' : h.salon ? 'the salon' : 'the Open-house'}: ${h.title}${unread ? ', new messages' : ''}`}
          className={BREATHE_BUTTON + ' relative size-[48px] text-[var(--text-neutral-heading)]'}
        >
          {l.talking && <span aria-hidden className="absolute -inset-[6px] rounded-full bg-[var(--color-blue-200)] motion-safe:animate-[rb-pulse_2.4s_ease-in-out_infinite]" />}
          <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--surface-primary-default)] ' + DISC_SHADOW} />
          <span className="relative flex"><Icon as={h.meet ? VideoOnFilledIcon : h.salon ? SalonFilledIcon : VolleyballFilledIcon} size={24} /></span>
          {!h.meet && <span className="absolute -right-[4px] -top-[4px] flex"><CountNob tone="secondary">{h.people}</CountNob></span>}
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
    { label: 'Other Open-houses', glyph: VolleyballIcon, onSelect: () => go({ at: 'row', row: 'Open-house' }) },
    { label: 'Settings', glyph: Setting03Icon, onSelect: () => setView('settings') },
    { label: l.captions ? 'Hide captions' : 'Show captions', glyph: l.captions ? CaptionsOffIcon : CaptionsIcon, onSelect: () => {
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
        'text-[var(--text-default-body)] max-[640px]:max-h-[calc(100vh-176px)] max-[640px]:w-[calc(100vw-32px)] ' + PANEL_SHADOW + ' ' + (away ? crossed + 'max-[640px]:bottom-[calc(env(safe-area-inset-bottom)+96px)] max-[640px]:left-[16px]' : place)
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
          {view !== 'main' && phase === 'in'
            ? <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_2}>{NAMES[view]}</span>
            : phase !== 'ended' && phase !== 'failed' && <LiveTag />}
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
            <OptionsMenu label="Open-house options" rows={rows} />
            {host
              ? <Button tone="danger" onClick={() => roomModal.set({ k: 'endHouse' })}>END</Button>
              : <Button tone="danger-subtle" onClick={leave}>LEAVE</Button>}
          </div>
        ) : (
          <FieldCancel label="Close" onClick={leave} />
        )}
      </div>
      {phase === 'in' ? (
        <>
          {view === 'main' && <Main l={l} toPeople={() => setView('people')} />}
          {view === 'people' && <CallPeople l={l} />}
          {view === 'settings' && <CallSettings l={l} />}
          {view === 'chat' && <CallChat className="min-h-0 flex-1" />}
          <Foot l={l} view={view} setView={setView} unread={unread} />
        </>
      ) : (
        <div className="app-scroll relative flex min-h-0 flex-1 flex-col justify-center overflow-y-auto">
          {phase === 'joining' && <EmptyState small kind="empty" art={Waiting} title={host ? 'Opening the door' : 'Joining in'} body={host ? 'You’re live in a moment, with your mic off.' : `Connecting you to ${firstOf(h.host)}’s Open-house.`} />}
          {phase === 'lost' && <EmptyState small kind="empty" art={Waiting} title="Reconnecting" body="Your connection dropped. Your spot is kept." />}
          {phase === 'failed' && (
            <EmptyState small kind="empty" title="Couldn’t get you in" body="It may have ended, or your connection is unsteady." action="TRY AGAIN" onAction={() => walkIn(h.id)} />
          )}
          {phase === 'ended' && !host && (
            <EmptyState small kind="empty" title="This Open-house has ended" body={`${firstOf(h.host)} closed it. Thanks for joining in.`} action="DONE" onAction={leave} />
          )}
          {phase === 'ended' && host && (
            <EmptyState
              small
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
