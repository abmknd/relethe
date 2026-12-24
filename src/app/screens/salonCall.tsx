import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Avatar, BannerInfo, Button, Check, CopyTag, EmptyState, FieldAction, FieldCancel, FloatPanel, GlassPill, GlassTag, Icon, SearchBar, Tooltip, useCopied,
  type Glyph, BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_4B, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowExpandRoundIcon, ArrowShrinkRoundIcon, CaptionsIcon, ComputerIcon, CopyIcon, InformationDiamondIcon, LinkChainIcon, Message01Icon,
  MicOffIcon, RaiseHandIcon, SecurityIcon, Setting03Icon, SmileIcon, Tick02Icon, UserMultipleIcon,
} from '../../assets/system-icons';
import { AVATARS } from '../../assets/avatars';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ME, personOf } from './roomsSeed';
import {
  answerKnock, clock, firstOf, helps, houseOpen, leaveLive, roomBy, roomModal, rooms, salonCode, salonLink, setDoor, toggleCaptions, toggleHand, toggleShare,
  walkIn, type Live,
} from './roomsStore';
import { CallChat, CallPeople, CallSettings, CameraToggle, MicToggle, ReactTray, Tool, VoiceBars, Waiting } from './callParts';
import { SalonLive } from './roomsKit';

/**
 * A SALON YOU HAVE JOINED (owner, 2026-12-24): the Open-house's panel, grown to
 * fill the screen. White cards on the page's own Grey 50; Grey 50 boxes for
 * whoever is here, Blue 600 round whoever speaks; People and Chat on a second
 * card at the right; the same mic, round buttons and LEAVE. LIGHT, LIKE THE
 * REST OF THE APP: the reference is dark, and only the salon pass is Blue 900.
 * Minimised, it is the same disc in the corner. The prototype never opens a
 * real camera, microphone or screen: a camera that is on shows the person's
 * picture.
 */

const PANEL = 'rounded-[16px] bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ';
const BOX = 'relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-[12px] bg-[var(--surface-neutral-subtle)] ';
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

/** A round button that opens a popover. */
function PopTool({ glyph, label, width, align = 'left', children }: { glyph: Glyph; label: string; width: number; align?: 'left' | 'right'; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchor} className="flex"><Tool glyph={glyph} label={label} on={open} onClick={() => setOpen(!open)} /></span>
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

/** One person on the stage: an Open-house's box, or their picture across it
 *  while their camera is on. */
function Seat({ l, n, wide }: { l: Live; n: string; wide: boolean }) {
  const mine = n === ME;
  const { avatar } = personOf(n);
  const speaking = l.talking === n;
  const quiet = mine ? !l.mic : l.h.muted.includes(n);
  const src = avatar && AVATARS[avatar];
  const cam = Boolean(src) && (mine ? l.cam : !quiet);
  const said = l.reacts[n] ?? (mine && l.hand ? '✋' : '');
  const name = mine ? 'You' : firstOf(n);
  const role = n === l.h.host ? 'Host' : l.h.co.includes(n) ? 'Co-host' : 'In the salon';
  return (
    <div className={BOX + (wide ? '' : 'max-[740px]:aspect-[4/3]')}>
      {cam && src ? (
        <>
          {/* The library's pictures are round, so each fades into itself, blurred, in the corners. */}
          <img src={src} alt="" aria-hidden className="absolute inset-0 size-full scale-[2.4] object-cover blur-[20px]" />
          <img src={src} alt="" className="absolute left-1/2 top-[-18%] aspect-square h-[170%] max-w-none -translate-x-1/2 [mask-image:radial-gradient(circle_closest-side,black_80%,transparent)]" />
          <span className="absolute bottom-[12px] left-[12px] flex max-w-[calc(100%-24px)] overflow-hidden">
            <GlassTag>
              <span className="flex min-w-0 items-center gap-[6px]">
                {speaking && <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>}
                {name}{role === 'In the salon' ? '' : `, ${role.toLowerCase()}`}
                {quiet && <><Icon as={MicOffIcon} size={12} /><span className="sr-only">, muted</span></>}
              </span>
            </GlassTag>
          </span>
        </>
      ) : (
        <>
          <Avatar name={avatar} person={n} size={wide ? 'xxxl' : 'xl'} />
          <span className={'mt-[8px] max-w-full truncate px-[12px] text-[var(--text-default-heading)] ' + TITLE_5}>{name}</span>
          <span className={'flex h-[16px] items-center gap-[4px] text-[var(--text-default-subtle)] ' + BODY_6}>
            {speaking ? <VoiceBars /> : quiet ? <Icon as={MicOffIcon} size={12} /> : null}
            {role}
            {quiet && <span className="sr-only">, muted</span>}
          </span>
        </>
      )}
      {speaking && <span aria-hidden className="absolute inset-0 rounded-[12px] shadow-[inset_0_0_0_2px_var(--border-primary-default)]" />}
      {said && (
        <span role="img" aria-label={l.reacts[n] ? 'Reacted' : 'Hand up'} className="absolute right-[12px] top-[12px] grid size-[32px] place-items-center rounded-full bg-[var(--surface-neutral-default)] text-[18px] leading-none">{said}</span>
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
          className={BOX + 'row-glare gap-[8px] max-[740px]:aspect-[4/3]'}
        >
          <span className={'grid size-[64px] place-items-center rounded-full bg-[var(--surface-secondary-subtle-hover)] text-[var(--text-default-heading)] ' + TITLE_5}>+{rest}</span>
          <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>In the salon</span>
        </button>
      )}
    </>
  );
  if (l.sharing) {
    return (
      <div className="flex min-h-0 flex-1 gap-[8px] max-[740px]:flex-col max-[740px]:overflow-y-auto">
        <div className={BOX + 'min-h-[220px] flex-1 gap-[16px] p-[24px] text-center'}>
          <span className="flex text-[var(--icons-primary-default)]"><Icon as={ComputerIcon} size={24} /></span>
          <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Everyone sees your screen</span>
          <Button tone="subtle" onClick={toggleShare}>STOP SHARING</Button>
        </div>
        <div className="grid w-[200px] shrink-0 auto-rows-fr gap-[8px] max-[740px]:w-full max-[740px]:grid-cols-2">{seats}</div>
      </div>
    );
  }
  return (
    <div
      className="app-scroll grid min-h-0 flex-1 auto-rows-fr gap-[8px] max-[740px]:auto-rows-min max-[740px]:content-start max-[740px]:overflow-y-auto"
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

  const flip = (k: Exclude<Side, null>) => setSide(side === k ? null : k);
  return createPortal(
    <section
      aria-label={`Salon: ${h.title}`}
      data-component="salon-call"
      className="app-root fixed inset-0 z-[90] flex gap-[20px] !bg-[var(--surface-page-beta)] p-[20px] text-[var(--text-default-body)] max-[740px]:p-[12px]"
    >
      {inIt ? (
        <>
          <div className={PANEL + 'relative flex min-h-0 min-w-0 flex-1 flex-col'}>
            <header className="flex h-[52px] w-full shrink-0 items-center justify-between gap-[12px] border-b border-[var(--border-neutral-default)] px-[16px]">
              <div className="flex min-w-0 items-center gap-[8px]">
                <Tooltip label="Minimise">
                  <button
                    type="button"
                    aria-label="Minimise"
                    onClick={() => houseOpen.set(false)}
                    className="rb-hit-exempt relative flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)] before:absolute before:-inset-[10px] before:content-['']"
                  >
                    <Icon as={ArrowDown01SharpIcon} size={20} />
                  </button>
                </Tooltip>
                <SalonLive />
                <span className={'ml-[4px] min-w-0 truncate text-[var(--text-default-subtle)] ' + BODY_5A}>{h.salon}</span>
              </div>
              <div className="flex shrink-0 items-center gap-[8px]">
                <PopTool glyph={InformationDiamondIcon} label="About this salon" width={320} align="right">
                  <div className="flex flex-col gap-[12px] p-[20px]">
                    <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{h.title}</p>
                    {e?.about && <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{e.about}</p>}
                    {e && <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>{`Hosted by ${host ? 'you' : h.host}. Ends ${clock(e.end)} (EST).`}</p>}
                  </div>
                </PopTool>
                <PopTool glyph={LinkChainIcon} label="Address and invite code" width={320} align="right"><div className="p-[20px]">{joining}</div></PopTool>
                {runs && (
                  <PopTool glyph={SecurityIcon} label="Who can come in" width={320} align="right">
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
                  </PopTool>
                )}
                {host
                  ? <Button tone="danger" onClick={() => roomModal.set({ k: 'endHouse' })}>END</Button>
                  : <Button tone="danger-subtle" onClick={out}>LEAVE</Button>}
              </div>
            </header>
            <div className="relative flex min-h-0 flex-1 flex-col gap-[16px] p-[20px] max-[740px]:p-[12px]">
              <div className="flex shrink-0 flex-wrap items-end justify-between gap-[12px]">
                <div className="flex min-w-0 flex-col gap-[4px]">
                  <h2 className={'break-words text-[var(--text-default-heading)] ' + TITLE_2}>{h.title}</h2>
                  <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}>On for <Clock since={h.at} /></p>
                </div>
                <GlassPill>
                  <Avatar name={personOf(h.host).avatar} person={h.host} size="xs" />
                  <span className="min-w-0 truncate">{host ? 'Your salon' : `${firstOf(h.host)}’s salon`}</span>
                </GlassPill>
              </div>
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
                <div aria-live="polite" className="min-h-[60px] shrink-0 rounded-[12px] bg-[var(--surface-neutral-subtle)] px-[14px] py-[12px]">
                  {l.line && l.talking ? (
                    <>
                      <span className={'text-[var(--text-primary-default)] ' + TITLE_5}>{firstOf(l.talking)}</span>
                      <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{l.line}</p>
                    </>
                  ) : <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Captions show here when someone speaks.</p>}
                </div>
              )}
              {ready && (
                <div className={'absolute bottom-[32px] left-[32px] z-[3] flex w-[320px] max-w-[calc(100%-48px)] flex-col gap-[12px] rounded-[16px] bg-[var(--surface-neutral-default)] p-[16px] shadow-[inset_0_0_0_1px_var(--border-neutral-default),0_4px_12px_0_rgba(0,0,0,0.08)] max-[740px]:left-[24px]'}>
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
            <footer className="flex w-full shrink-0 flex-wrap items-center justify-between gap-[12px] border-t border-[var(--border-neutral-default)] px-[20px] py-[12px] max-[740px]:justify-center max-[740px]:px-[12px]">
              <div className="flex items-center gap-[8px]">
                <MicToggle on={l.mic} />
                <CameraToggle on={l.cam} />
              </div>
              <div className="flex items-center gap-[8px] max-[740px]:gap-[2px]">
                <Tool glyph={ComputerIcon} label={l.sharing ? 'Stop sharing your screen' : 'Share your screen'} on={l.sharing ?? false} onClick={toggleShare} />
                <Tool glyph={RaiseHandIcon} label={l.hand ? 'Lower your hand' : 'Raise your hand'} on={l.hand} onClick={toggleHand} />
                <ReactTray l={l} hand={false} button={(on, press) => <Tool glyph={SmileIcon} label="React" on={on} onClick={press} />} />
                <Tool glyph={CaptionsIcon} label={l.captions ? 'Hide captions' : 'Show captions'} on={l.captions} onClick={toggleCaptions} />
                <PopTool glyph={Setting03Icon} label="Settings" width={320} align="right"><CallSettings l={l} /></PopTool>
                <span className="flex max-[740px]:hidden">
                  <Tool
                    glyph={full ? ArrowShrinkRoundIcon : ArrowExpandRoundIcon}
                    label={full ? 'Leave full screen' : 'Full screen'}
                    on={full}
                    onClick={() => void (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => undefined)}
                  />
                </span>
                <Tool glyph={UserMultipleIcon} label={`People, ${h.people}`} on={side === 'people'} dot={runs && Boolean(l.knocks?.length)} onClick={() => flip('people')} />
                <Tool glyph={Message01Icon} label={unread > 0 ? 'Chat, new messages' : 'Chat'} on={chatting} dot={unread > 0 && !chatting} onClick={() => flip('chat')} />
              </div>
            </footer>
          </div>
          {side && (
            <aside
              className={
                PANEL + 'flex min-h-0 w-[340px] shrink-0 flex-col overflow-hidden max-[1000px]:absolute max-[1000px]:inset-y-[20px] max-[1000px]:right-[20px] max-[1000px]:z-[4] ' +
                'max-[740px]:inset-y-[12px] max-[740px]:left-[12px] max-[740px]:right-[12px] max-[740px]:w-auto'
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
        </>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className={PANEL + 'w-full max-w-[400px]'}>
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
