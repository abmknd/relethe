import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Avatar, BannerInfo, BREATHE_BUTTON, BREATHE_SURFACE, Button, Check, CopyTag, EmptyState, FieldAction, FieldCancel, FloatPanel, GlassTag, Icon, SearchBar, Tooltip, useCopied,
  type Glyph, BODY_4A, BODY_5A, TITLE_2, TITLE_4B, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowExpandRoundIcon, ArrowShrinkRoundIcon, Cancel01Icon, CaptionsIcon, ComputerIcon, CopyIcon, InformationDiamondIcon, LinkChainIcon, Message01Icon,
  Mic02Icon, MicOffIcon, RaiseHandIcon, SecurityIcon, Setting03Icon, SmileIcon, Tick02Icon, UserMultipleIcon, Video02Icon, VideoOffIcon,
} from '../../assets/system-icons';
import { AVATARS } from '../../assets/avatars';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ME, personOf } from './roomsSeed';
import {
  answerKnock, clock, firstOf, helps, houseOpen, leaveLive, roomBy, roomModal, rooms, salonCode, salonLink, setDoor, toggleCam, toggleCaptions, toggleHand, toggleMic, toggleShare,
  walkIn, type Live,
} from './roomsStore';
import { CallChat, CallPeople, CallSettings, ReactTray, VoiceBars, Waiting } from './callParts';
import { SalonLive } from './roomsKit';

/**
 * A SALON YOU HAVE JOINED (owner's reference, 2026-12-24): it fills the screen,
 * on Blue 900, with the faces in the middle, People and Chat on a white card at
 * the right and everything you can do along the foot. The people, the chat, the
 * reactions and the settings are the Open-house's. Minimised, it is the same
 * disc in the corner. The prototype never opens a real camera, microphone or
 * screen: a camera that is on shows the person's picture.
 */

const TILES = 9;
type Side = 'people' | 'chat' | null;

/** How long it has been on: 2:28, 1:04:09. */
function Clock({ since }: { since: number }) {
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

/** A round button on the stage, 40. `tone` says what its state means: `on` is
 *  Blue 50, `off` Red 50, and `leave` the way out. */
function Key({ glyph, label, tone = 'plain', dot = false, pressed, onClick }: {
  glyph: Glyph;
  label: string;
  tone?: 'plain' | 'on' | 'live' | 'off' | 'leave';
  dot?: boolean;
  pressed?: boolean;
  onClick: () => void;
}) {
  const [fill, ink] = {
    plain: ['bg-[var(--color-blue-800)]', 'text-[var(--text-neutral-heading)]'],
    on: ['bg-[var(--surface-primary-subtle)]', 'text-[var(--icons-primary-default)]'],
    live: ['bg-[var(--surface-success-subtle)]', 'text-[var(--color-success-700)]'],
    off: ['bg-[var(--surface-error-subtle)]', 'text-[var(--color-error-600)]'],
    leave: ['bg-[var(--surface-error-default)]', 'text-[var(--text-neutral-heading)]'],
  }[tone];
  return (
    <Tooltip label={label}>
      <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} className={BREATHE_BUTTON + ' rb-hit-exempt relative size-[40px] ' + ink}>
        <span aria-hidden className={BREATHE_SURFACE + ' ' + fill} />
        <span className="relative flex"><Icon as={glyph} size={16} /></span>
        {dot && <span aria-hidden className="absolute right-[2px] top-[2px] size-[8px] rounded-full bg-[var(--color-yellow-600)]" />}
      </button>
    </Tooltip>
  );
}

/** A key that opens a popover. */
function PopKey({ glyph, label, width, align = 'left', children }: { glyph: Glyph; label: string; width: number; align?: 'left' | 'right'; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchor} className="flex"><Key glyph={glyph} label={label} tone={open ? 'on' : 'plain'} pressed={open} onClick={() => setOpen(!open)} /></span>
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={label} width={width} align={align}>{children}</FloatPanel>
    </>
  );
}

function CopyLine({ text }: { text: string }) {
  const [copied, copy] = useCopied();
  return (
    <span className="flex w-full items-center gap-[8px]">
      <span className={'min-w-0 flex-1 truncate text-[var(--text-default-body)] ' + BODY_4A}>{text}</span>
      <FieldAction glyph={CopyIcon} label="Copy the salon address" doneGlyph={Tick02Icon} doneLabel="Address copied" done={copied} onClick={() => copy(`https://${text}`)} />
    </span>
  );
}

/** One person on the stage: their picture when the camera is on, their avatar
 *  when it is off. */
function Seat({ l, n, wide }: { l: Live; n: string; wide: boolean }) {
  const mine = n === ME;
  const { avatar } = personOf(n);
  const speaking = l.talking === n;
  const quiet = mine ? !l.mic : l.h.muted.includes(n);
  const src = avatar && AVATARS[avatar];
  const cam = Boolean(src) && (mine ? l.cam : !quiet);
  const said = l.reacts[n] ?? (mine && l.hand ? '✋' : '');
  return (
    <div className={'relative grid min-h-0 place-items-center overflow-hidden rounded-[16px] bg-[var(--color-blue-800)] ' + (wide ? '' : 'max-[740px]:aspect-[4/3]')}>
      {cam && src ? (
        <>
          {/* The library's pictures are round, so each fades into itself, blurred, in the corners. */}
          <img src={src} alt="" aria-hidden className="absolute inset-0 size-full scale-[2.4] object-cover blur-[20px]" />
          <img src={src} alt="" className="absolute left-1/2 top-[-18%] aspect-square h-[170%] max-w-none -translate-x-1/2 [mask-image:radial-gradient(circle_closest-side,black_80%,transparent)]" />
        </>
      ) : <Avatar name={avatar} person={n} size={wide ? 'xxxl' : 'xl'} />}
      {speaking && <span aria-hidden className="absolute inset-0 rounded-[16px] shadow-[inset_0_0_0_3px_var(--color-yellow-600)]" />}
      {said && (
        <span role="img" aria-label={l.reacts[n] ? 'Reacted' : 'Hand up'} className="absolute right-[12px] top-[12px] grid size-[32px] place-items-center rounded-full bg-[var(--surface-neutral-default)] text-[18px] leading-none">{said}</span>
      )}
      <span className="absolute bottom-[12px] left-[12px] flex max-w-[calc(100%-56px)] overflow-hidden">
        <GlassTag>
          <span className="flex min-w-0 items-center gap-[6px]">
            {speaking && <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>}
            {mine ? 'You' : firstOf(n)}{n === l.h.host ? ', host' : l.h.co.includes(n) ? ', co-host' : ''}
          </span>
        </GlassTag>
      </span>
      {quiet && (
        <span role="img" aria-label="Muted" className="absolute bottom-[10px] right-[12px] grid size-[24px] place-items-center rounded-full bg-[var(--surface-error-subtle)] text-[var(--color-error-600)]">
          <Icon as={MicOffIcon} size={12} />
        </span>
      )}
    </div>
  );
}

function Stage({ l, toPeople }: { l: Live; toPeople: () => void }) {
  /* Whoever is speaking is on the stage, wherever they are in the list. */
  const rank = (n: string) => (n === l.h.host ? 0 : n === ME ? 1 : l.h.co.includes(n) ? 2 : l.h.muted.includes(n) ? 4 : 3);
  const order = [...l.h.on].sort((a, b) => rank(a) - rank(b));
  const most = l.sharing ? 4 : TILES;
  const seen = order.slice(0, order.length > most ? most - 1 : most);
  const rest = order.length - seen.length;
  const n = seen.length + Number(rest > 0);
  const cols = l.sharing ? 1 : n === 1 ? 1 : n <= 4 ? 2 : 3;
  const seats = (
    <>
      {seen.map((x) => <Seat key={x} l={l} n={x} wide={n === 1} />)}
      {rest > 0 && (
        <button
          type="button"
          onClick={toPeople}
          aria-label={`${rest} more. See everyone`}
          className="flex min-h-0 flex-col items-center justify-center gap-[8px] rounded-[16px] bg-[var(--color-blue-800)] text-[var(--text-neutral-heading)] max-[740px]:aspect-[4/3]"
        >
          <span className={'grid size-[64px] place-items-center rounded-full bg-[var(--surface-secondary-subtle-hover)] text-[var(--text-default-heading)] ' + TITLE_5}>+{rest}</span>
          <span className={BODY_5A}>more here</span>
        </button>
      )}
    </>
  );
  if (l.sharing) {
    return (
      <div className="flex min-h-0 flex-1 gap-[12px] max-[740px]:flex-col max-[740px]:overflow-y-auto">
        <div className="flex min-h-[220px] min-w-0 flex-1 flex-col items-center justify-center gap-[16px] rounded-[16px] bg-[var(--color-blue-800)] p-[24px] text-center">
          <Icon as={ComputerIcon} size={24} />
          <span className={TITLE_2}>Everyone sees your screen</span>
          <Button tone="on-color" onClick={toggleShare}>STOP SHARING</Button>
        </div>
        <div className="grid w-[200px] shrink-0 auto-rows-fr gap-[12px] max-[740px]:w-full max-[740px]:grid-cols-2">{seats}</div>
      </div>
    );
  }
  return (
    <div
      className="app-scroll grid min-h-0 flex-1 auto-rows-fr gap-[12px] max-[740px]:auto-rows-min max-[740px]:content-start max-[740px]:overflow-y-auto"
      style={{ gridTemplateColumns: `repeat(${cols > 2 && window.innerWidth <= 740 ? 2 : cols}, minmax(0, 1fr))` }}
    >
      {seats}
    </div>
  );
}

export function SalonCall({ l, unread, onRead }: { l: Live; unread: number; onRead: () => void }) {
  const { h, phase } = l;
  const s = rooms.use();
  const e = s.events.find((x) => x.id === h.id);
  const room = roomBy(s, e?.room ?? null);
  const host = h.host === ME;
  const runs = helps(h);
  const [side, setSide] = useState<Side>(() => (window.innerWidth > 1000 ? 'people' : null));
  const [find, setFind] = useState('');
  const [ready, setReady] = useState(host && phase === 'joining');
  const [full, setFull] = useState(false);
  const inIt = phase === 'in';
  const chatting = side === 'chat';
  useEffect(() => {
    if (chatting && unread > 0) onRead();
  });
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    /* The page behind stays put. */
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.body.style.overflow = was;
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, []);
  const out = () => {
    leaveLive();
    houseOpen.set(false);
  };
  const link = e && room ? salonLink(room.id, e.id, e.no) : '';
  const code = e && room ? salonCode(room, e.no) : '';
  const joining = (
    <div className="flex flex-col items-start gap-[12px]">
      <CopyLine text={link} />
      {code && <CopyTag text={code} label={`Copy the invite code ${code}`} />}
    </div>
  );
  const door = l.door ?? 'open';
  const walked = Math.max(0, h.on.length - 1);
  const knock = runs ? l.knocks?.[0] : undefined;
  const tab = (k: Exclude<Side, null>, name: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={side === k}
      onClick={() => setSide(k)}
      className={'rb-hit-exempt relative h-[52px] px-[4px] ' + TITLE_4B + (side === k ? ' text-[var(--text-default-heading)]' : ' text-[var(--text-default-placeholder)]')}
    >
      {name}
      {side === k && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[var(--surface-primary-default)]" />}
    </button>
  );

  return createPortal(
    <section
      aria-label={`Salon: ${h.title}`}
      data-component="salon-call"
      className="app-root fixed inset-0 z-[90] flex flex-col !bg-[var(--color-blue-900)] !text-[var(--text-neutral-heading)]"
    >
      <header className="flex h-[64px] w-full shrink-0 items-center justify-between gap-[12px] px-[20px] max-[740px]:px-[12px]">
        <div className="flex min-w-0 items-center gap-[12px]">
          <Key glyph={ArrowDown01SharpIcon} label="Minimise" onClick={() => houseOpen.set(false)} />
          {inIt && <span className="flex shrink-0 max-[480px]:hidden"><SalonLive /></span>}
          <span className="flex min-w-0 flex-col">
            <h2 className={'truncate text-[var(--text-neutral-heading)] ' + TITLE_4B}>{h.title}</h2>
            <span className={'truncate text-[var(--color-blue-200)] ' + BODY_5A}>{h.salon}{inIt && <>, <Clock since={h.at} /></>}</span>
          </span>
        </div>
        {inIt && (
          <div className="flex shrink-0 items-center gap-[8px]">
            <PopKey glyph={InformationDiamondIcon} label="About this salon" width={320} align="right">
              <div className="flex flex-col gap-[12px] p-[20px]">
                <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{h.title}</p>
                {e?.about && <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{e.about}</p>}
                {e && <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{`Hosted by ${host ? 'you' : h.host}. Ends ${clock(e.end)} (EST).`}</p>}
              </div>
            </PopKey>
            {runs && (
              <PopKey glyph={SecurityIcon} label="Who can come in" width={320} align="right">
                <div className="flex flex-col p-[8px]">
                  {([
                    ['open', 'Everyone invited', 'They walk straight in.'],
                    ['ask', 'Only people you let in', 'They wait at the door until a host says yes.'],
                  ] as const).map(([k, name, sub]) => (
                    <label key={k} className="row-glare flex w-full cursor-pointer items-center gap-[12px] rounded-[8px] p-[12px]">
                      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                        <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</span>
                        <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{sub}</span>
                      </span>
                      <Check shape="circle" name="salon-door" value={k} checked={door === k} onChange={() => setDoor(k)} />
                    </label>
                  ))}
                </div>
              </PopKey>
            )}
            <button
              type="button"
              onClick={() => setSide(side === 'people' ? null : 'people')}
              aria-label={`People, ${h.people}`}
              className={'rb-hit-exempt flex h-[40px] items-center gap-[8px] rounded-full bg-[var(--color-blue-800)] pl-[4px] pr-[14px] ' + TITLE_5}
            >
              <Avatar name={personOf(h.host).avatar} person={h.host} size="sm" />
              {h.people}
            </button>
          </div>
        )}
      </header>

      {inIt ? (
        <>
          <div className="relative flex min-h-0 w-full flex-1 gap-[12px] px-[20px] pb-[12px] max-[740px]:px-[12px]">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[12px]">
              {knock && (
                <BannerInfo
                  parts={[{ link: knock }, ' is waiting to come in.']}
                  foot={
                    <span className="flex gap-[8px]">
                      <Button size="row" tone="on-color" onClick={() => answerKnock(knock, false)}>NOT NOW</Button>
                      <Button size="row" tone="fill" onClick={() => answerKnock(knock, true)}>LET IN</Button>
                    </span>
                  }
                />
              )}
              <Stage l={l} toPeople={() => setSide('people')} />
              {l.captions && (
                <div aria-live="polite" className="grid min-h-[60px] shrink-0 place-items-center rounded-[12px] bg-[var(--color-blue-800)] px-[16px] py-[12px] text-center">
                  {l.line && l.talking
                    ? <p className={BODY_4A}><span className="text-[var(--color-yellow-600)]">{firstOf(l.talking)}: </span>{l.line}</p>
                    : <p className={'text-[var(--color-blue-200)] ' + BODY_4A}>Captions show here when someone speaks.</p>}
                </div>
              )}
            </div>
            {side && (
              <aside
                className={
                  'flex min-h-0 w-[360px] shrink-0 flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] text-[var(--text-default-body)] ' +
                  'max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-[20px] max-[1000px]:z-[2] max-[740px]:left-[12px] max-[740px]:right-[12px] max-[740px]:w-auto'
                }
              >
                <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--border-neutral-default)] px-[16px]">
                  <div role="tablist" aria-label="Beside the salon" className="flex gap-[16px]">
                    {tab('people', `People ${h.people}`)}
                    {tab('chat', 'Chat')}
                  </div>
                  <FieldCancel label="Close" onClick={() => setSide(null)} />
                </div>
                {side === 'people' ? (
                  <>
                    <div className="shrink-0 border-b border-[var(--border-neutral-default)] p-[12px]"><SearchBar placeholder="Search people" value={find} onChange={setFind} /></div>
                    <CallPeople l={l} find={find} />
                  </>
                ) : <CallChat className="min-h-0 flex-1" />}
              </aside>
            )}
            {ready && (
              <div className="absolute bottom-[24px] left-[32px] z-[3] flex w-[320px] max-w-[calc(100%-48px)] flex-col gap-[12px] rounded-[16px] bg-[var(--surface-neutral-default)] p-[16px] text-[var(--text-default-body)] max-[740px]:left-[24px]">
                <div className="flex items-start justify-between gap-[12px]">
                  <span className="flex min-w-0 flex-col gap-[2px]">
                    <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Your salon is on</span>
                    <span className={'text-[var(--text-default-subtle)] ' + BODY_5A}>Everyone invited has been told. This gets them in faster.</span>
                  </span>
                  <FieldCancel label="Close" onClick={() => setReady(false)} />
                </div>
                {joining}
              </div>
            )}
          </div>
          <footer className="flex w-full shrink-0 items-center justify-between gap-[12px] border-t border-[var(--color-blue-800)] px-[20px] py-[12px] max-[740px]:justify-center max-[740px]:px-[12px]">
            <span className="flex max-[740px]:hidden">
              <PopKey glyph={LinkChainIcon} label="Address and invite code" width={320}><div className="p-[20px]">{joining}</div></PopKey>
            </span>
            <div className="flex flex-wrap items-center justify-center gap-[8px]">
              <Key glyph={l.cam ? Video02Icon : VideoOffIcon} label={l.cam ? 'Turn your camera off' : 'Turn your camera on'} tone={l.cam ? 'live' : 'off'} pressed={l.cam} onClick={toggleCam} />
              <Key glyph={l.mic ? Mic02Icon : MicOffIcon} label={l.mic ? 'Turn your mic off' : 'Turn your mic on'} tone={l.mic ? 'live' : 'off'} pressed={l.mic} onClick={toggleMic} />
              <Key glyph={ComputerIcon} label={l.sharing ? 'Stop sharing your screen' : 'Share your screen'} tone={l.sharing ? 'on' : 'plain'} pressed={l.sharing ?? false} onClick={toggleShare} />
              <Key glyph={RaiseHandIcon} label={l.hand ? 'Lower your hand' : 'Raise your hand'} tone={l.hand ? 'on' : 'plain'} pressed={l.hand} onClick={toggleHand} />
              <ReactTray l={l} hand={false} button={(on, press) => <Key glyph={SmileIcon} label="React" tone={on ? 'on' : 'plain'} onClick={press} />} />
              <Key glyph={CaptionsIcon} label={l.captions ? 'Hide captions' : 'Show captions'} tone={l.captions ? 'on' : 'plain'} pressed={l.captions} onClick={toggleCaptions} />
              <PopKey glyph={Setting03Icon} label="Settings" width={320}><CallSettings l={l} /></PopKey>
              <span className="flex max-[740px]:hidden">
                <Key
                  glyph={full ? ArrowShrinkRoundIcon : ArrowExpandRoundIcon}
                  label={full ? 'Leave full screen' : 'Full screen'}
                  tone={full ? 'on' : 'plain'}
                  onClick={() => void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => undefined)}
                />
              </span>
              <span className="hidden max-[740px]:flex">
                <Key glyph={Message01Icon} label="Chat" tone={chatting ? 'on' : 'plain'} dot={unread > 0 && !chatting} onClick={() => setSide(chatting ? null : 'chat')} />
              </span>
              <Key glyph={Cancel01Icon} label={host ? 'End salon' : 'Leave salon'} tone="leave" onClick={host ? () => roomModal.set({ k: 'endHouse' }) : out} />
            </div>
            <span className="flex gap-[8px] max-[740px]:hidden">
              <Key glyph={UserMultipleIcon} label="People" tone={side === 'people' ? 'on' : 'plain'} dot={runs && Boolean(l.knocks?.length)} onClick={() => setSide(side === 'people' ? null : 'people')} />
              <Key glyph={Message01Icon} label={unread > 0 ? 'Chat, new messages' : 'Chat'} tone={chatting ? 'on' : 'plain'} dot={unread > 0 && !chatting} onClick={() => setSide(chatting ? null : 'chat')} />
            </span>
          </footer>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center p-[20px]">
          <div className="w-full max-w-[400px] rounded-[16px] bg-[var(--surface-neutral-default)] text-[var(--text-default-body)]">
            {phase === 'joining' && <EmptyState small kind="empty" art={Waiting} title={host ? 'Opening the door' : 'Joining in'} body={host ? 'You’re live in a moment, with your mic and camera off.' : `Connecting you to ${firstOf(h.host)}’s salon.`} />}
            {phase === 'lost' && <EmptyState small kind="empty" art={Waiting} title="Reconnecting" body="Your connection dropped. Your spot is kept." />}
            {phase === 'failed' && (
              <EmptyState
                small kind="empty" title="Couldn’t get you in" body="It may have ended, or your connection is unsteady." action="TRY AGAIN" onAction={() => walkIn(h.id)}
                extra={<Button tone="quiet" onClick={out}>CLOSE</Button>}
              />
            )}
            {phase === 'ended' && (
              <EmptyState
                small
                kind={host ? 'success' : 'empty'}
                art={host ? SuccessFlutter : undefined}
                title={host ? 'That’s a wrap' : 'This salon has ended'}
                body={!host ? `${firstOf(h.host)} closed it. Thanks for joining in.` : walked > 0 ? `${walked} ${walked === 1 ? 'person' : 'people'} joined in.` : 'Nobody joined in this time.'}
                action="DONE"
                onAction={out}
              />
            )}
          </div>
        </div>
      )}
    </section>,
    document.body,
  );
}
