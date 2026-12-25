import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Avatar, BadgeText, BannerInfo, BREATHE_BUTTON, BREATHE_SURFACE, Button, Check, CopyTag, CountNob, EmptyState, FieldAction, FieldCancel, FloatPanel, GlassPill, GlassTag, Icon, SearchBar, Tooltip, useCopied,
  type Glyph, BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_4B, TITLE_5,
} from '../ds';
import {
  ArrowDown01SharpIcon, CallEndFilledIcon, CaptionsIcon, ComputerIcon, CopyIcon, GridViewIcon, InformationDiamondIcon, LinkChainIcon, Message01Icon,
  MicOffIcon, RaiseHandIcon, SecurityIcon, Setting03Icon, SmileIcon, SpotlightViewIcon, Tick02Icon, UserGroupIcon, UserMultipleIcon,
} from '../../assets/system-icons';
import { BUTTON_GLASS_LIGHT } from '../ds/glass';
import { AVATARS } from '../../assets/avatars';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ME, personOf } from './roomsSeed';
import {
  answerKnock, camOn, clock, firstOf, helps, houseOpen, leaveLive, micOn, roomBy, roomModal, rooms, salonCode, salonLink, setDoor, toggleCaptions, toggleHand, toggleShare,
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
 * Its host can leave and come back: it ends when its time is up, or when a host
 * presses the red button. Minimised, it is the same disc in the corner. The prototype never opens a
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

/** One person on the stage: their picture across the card while their camera is
 *  on, and their avatar while it is off. Pressing it puts them in the
 *  spotlight. `at`: `big` in it, `strip` along the foot of it. */
function Seat({ l, n, at = 'grid', onPick }: { l: Live; n: string; at?: 'grid' | 'big' | 'strip'; onPick: () => void }) {
  const mine = n === ME;
  const { avatar } = personOf(n);
  const speaking = l.talking === n;
  const quiet = !micOn(l, n);
  const src = avatar && AVATARS[avatar];
  const cam = Boolean(src) && camOn(l, n);
  const said = l.reacts[n] ?? (mine && l.hand ? '✋' : '');
  const name = mine ? 'You' : firstOf(n);
  const role = n === l.h.host ? 'Host' : l.h.co.includes(n) ? 'Co-host' : 'Attendee';
  const big = at === 'big';
  const strip = at === 'strip';
  const edge = strip ? '8px' : '12px';
  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={`${name}, ${role.toLowerCase()}${quiet ? ', muted' : ''}. ${big ? 'Back to grid view' : 'Put in the spotlight'}`}
      className={BOX + (big ? 'size-full' : strip ? 'h-full w-[136px] shrink-0' : 'max-[740px]:aspect-[4/3]')}
    >
      {cam && src ? (
        <>
          {/* The library's pictures are round, so each fades into itself, blurred, in the corners. */}
          <img src={src} alt="" aria-hidden className="absolute inset-0 size-full scale-[2.4] object-cover blur-[20px]" />
          <img src={src} alt="" className="absolute left-1/2 top-[-18%] aspect-square h-[170%] max-w-none -translate-x-1/2 [mask-image:radial-gradient(circle_closest-side,black_80%,transparent)]" />
          <span className="absolute flex overflow-hidden" style={{ bottom: edge, left: edge, maxWidth: `calc(100% - 2 * ${edge})` }}>
            <GlassTag>
              <span className="flex min-w-0 items-center gap-[6px]">
                {speaking && <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>}
                {name}{role === 'Attendee' || strip ? '' : `, ${role.toLowerCase()}`}
                {quiet && <Icon as={MicOffIcon} size={12} />}
              </span>
            </GlassTag>
          </span>
        </>
      ) : (
        <>
          <Avatar name={avatar} person={n} size={big ? 'xxxl' : strip ? 'lg' : 'xl'} />
          <span className={'max-w-full truncate px-[12px] text-[var(--text-default-heading)] ' + (strip ? 'mt-[4px] ' : 'mt-[8px] ') + TITLE_5}>{name}</span>
          <span className={'flex h-[16px] items-center gap-[4px] text-[var(--text-default-subtle)] ' + BODY_6}>
            {speaking ? <VoiceBars /> : quiet ? <Icon as={MicOffIcon} size={12} /> : null}
            {role}
          </span>
        </>
      )}
      {speaking && <span aria-hidden className="absolute inset-0 rounded-[12px] shadow-[inset_0_0_0_2px_var(--border-primary-default)]" />}
      {said && (
        <span
          role="img"
          aria-label={l.reacts[n] ? 'Reacted' : 'Hand up'}
          className={'absolute grid place-items-center rounded-full leading-none ' + (strip ? 'size-[24px] text-[14px] ' : 'size-[32px] text-[18px] ') + BUTTON_GLASS_LIGHT}
          style={{ top: edge, right: edge }}
        >
          {said}
        </span>
      )}
    </button>
  );
}

/** Your screen, while everyone sees it. It takes the spotlight. */
function Screen({ strip = false, onPick }: { strip?: boolean; onPick?: () => void }) {
  if (strip) {
    return (
      <button type="button" onClick={onPick} aria-label="Your screen. Put in the spotlight" className={BOX + 'h-full w-[136px] shrink-0 gap-[8px]'}>
        <span className="flex text-[var(--icons-primary-default)]"><Icon as={ComputerIcon} size={24} /></span>
        <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>Your screen</span>
      </button>
    );
  }
  return (
    <div className={BOX + 'size-full min-h-[180px] gap-[16px] p-[24px] text-center max-[740px]:min-h-0'}>
      <span className="flex text-[var(--icons-primary-default)]"><Icon as={ComputerIcon} size={24} /></span>
      <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Everyone sees your screen</span>
      <Button tone="subtle" onClick={toggleShare}>STOP SHARING</Button>
    </div>
  );
}

const SCREEN = 'your screen';
/** GRID-VIEW is nine equal cards. SPOTLIGHT-VIEW gives one of them four fifths of
 *  the space and lines the rest up under it: whoever you picked, or your screen
 *  while you share it, or whoever is speaking (owner, 2026-12-25). */
function Stage({ l, spot, pick, onPick, toPeople }: { l: Live; spot: boolean; pick: string | null; onPick: (n: string | null) => void; toPeople: () => void }) {
  /* Between two people speaking, the last one keeps it. */
  const [spoke, setSpoke] = useState(l.h.host);
  if (l.talking && l.talking !== spoke) setSpoke(l.talking);
  const rank = (n: string) => (n === l.h.host ? 0 : n === ME ? 1 : l.h.co.includes(n) ? 2 : l.h.muted.includes(n) ? 4 : 3);
  const order = [...l.h.on].sort((a, b) => rank(a) - rank(b));
  if (spot) {
    const here = (n: string | null) => (n && (n === SCREEN ? l.sharing : order.includes(n)) ? n : undefined);
    const one = here(pick) ?? (l.sharing ? SCREEN : here(spoke) ?? order[0]);
    const rest = order.filter((n) => n !== one);
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-[8px]">
        <div className="min-h-0 flex-[4]">{one === SCREEN ? <Screen /> : one && <Seat l={l} n={one} at="big" onPick={() => onPick(null)} />}</div>
        {(rest.length > 0 || (l.sharing && one !== SCREEN)) && (
          <div className="app-scroll flex min-h-[96px] flex-1 gap-[8px] overflow-x-auto overflow-y-hidden">
            {l.sharing && one !== SCREEN && <Screen strip onPick={() => onPick(SCREEN)} />}
            {rest.map((n) => <Seat key={n} l={l} n={n} at="strip" onPick={() => onPick(n)} />)}
          </div>
        )}
      </div>
    );
  }
  const most = TILES - Number(l.sharing ?? false);
  const seen = order.slice(0, order.length > most ? most - 1 : most);
  const rest = order.length - seen.length;
  const n = seen.length + Number(rest > 0) + Number(l.sharing ?? false);
  const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
  return (
    <div
      className="app-scroll grid min-h-0 flex-1 auto-rows-fr gap-[8px] max-[740px]:auto-rows-min max-[740px]:content-start max-[740px]:overflow-y-auto"
      style={{ gridTemplateColumns: `repeat(${cols > 2 && window.innerWidth <= 740 ? 2 : cols}, minmax(0, 1fr))` }}
    >
      {l.sharing && <Screen />}
      {seen.map((x) => <Seat key={x} l={l} n={x} at={n === 1 ? 'big' : 'grid'} onPick={() => onPick(x)} />)}
      {rest > 0 && (
        <button type="button" onClick={toPeople} aria-label={`${rest} more. See everyone`} className={BOX + 'row-glare max-[740px]:aspect-[4/3]'}>
          <span className="grid size-[64px] place-items-center rounded-full border-[length:var(--border-width-lg)] border-[var(--border-primary-highlight)] bg-[var(--surface-secondary-subtle-hover)] text-[var(--text-default-heading)]">
            <Icon as={UserGroupIcon} size={24} />
          </span>
          <span className={'mt-[8px] text-[var(--text-default-heading)] ' + TITLE_5}>{`+${rest} ${rest === 1 ? 'other' : 'others'}`}</span>
          <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>Attendees</span>
        </button>
      )}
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
  const [spot, setSpot] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const choose = (n: string | null) => {
    setPick(n);
    setSpot(n !== null);
  };
  const inIt = phase === 'in';
  const chatting = side === 'chat';
  useEffect(() => {
    if (chatting && unread > 0) onRead();
  });
  useEffect(() => {
    /* The page behind stays put. */
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = was;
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
  const tab = (k: Exclude<Side, null>, name: ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={side === k}
      onClick={() => setSide(k)}
      className={'rb-hit-exempt flex h-[52px] items-center gap-[8px] ' + TITLE_4B + (side === k ? ' text-[var(--text-primary-default)]' : ' text-[var(--text-default-placeholder)]')}
    >
      {name}
    </button>
  );

  const share = () => {
    choose(l.sharing ? null : SCREEN);
    toggleShare();
  };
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
                <span className="flex min-w-0 overflow-hidden"><BadgeText>{h.salon}</BadgeText></span>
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
                <Button tone="danger-subtle" onClick={out}>LEAVE</Button>
              </div>
            </header>
            <div className="relative flex min-h-0 flex-1 flex-col gap-[16px] p-[20px] max-[740px]:p-[12px]">
              <div className="flex shrink-0 flex-wrap items-end justify-between gap-[12px]">
                <div className="flex min-w-0 flex-col gap-[4px]">
                  <h2 className={'break-words text-[var(--text-default-heading)] ' + TITLE_2}>{h.title}</h2>
                  <p className={'text-[var(--text-default-subtle)] ' + BODY_5A}><Clock since={h.at} /></p>
                </div>
                <div className="flex min-w-0 items-center gap-[8px]">
                  <GlassPill>
                    <Avatar name={personOf(h.host).avatar} person={h.host} size="xs" />
                    <span className="min-w-0 truncate">{host ? 'Your salon' : `${firstOf(h.host)}’s salon`}</span>
                  </GlassPill>
                  <Tool
                    glyph={spot ? SpotlightViewIcon : GridViewIcon}
                    label={spot ? 'Spotlight view. Switch to grid view' : 'Grid view. Switch to spotlight view'}
                    on={spot}
                    onClick={() => {
                      setPick(null);
                      setSpot(!spot);
                    }}
                  />
                </div>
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
              <Stage l={l} spot={spot} pick={pick} onPick={choose} toPeople={() => setSide('people')} />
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
                {runs && (
                  <Tooltip label="End call">
                    <button
                      type="button"
                      aria-label="End the call for everyone"
                      onClick={() => roomModal.set({ k: 'endHouse' })}
                      className={BREATHE_BUTTON + ' relative size-[32px] text-[var(--text-neutral-heading)]'}
                    >
                      <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--color-red-600)]'} />
                      <span className="relative flex"><Icon as={CallEndFilledIcon} size={16} /></span>
                    </button>
                  </Tooltip>
                )}
              </div>
              <div className="flex items-center gap-[8px] max-[740px]:gap-[2px]">
                <Tool glyph={ComputerIcon} label={l.sharing ? 'Stop sharing your screen' : 'Share your screen'} on={l.sharing ?? false} onClick={share} />
                <Tool glyph={RaiseHandIcon} label={l.hand ? 'Lower your hand' : 'Raise your hand'} on={l.hand} onClick={toggleHand} />
                <ReactTray l={l} hand={false} button={(on, press) => <Tool glyph={SmileIcon} label="React" on={on} onClick={press} />} />
                <Tool glyph={CaptionsIcon} label={l.captions ? 'Hide captions' : 'Show captions'} on={l.captions} onClick={toggleCaptions} />
                <PopTool glyph={Setting03Icon} label="Settings" width={320} align="right"><CallSettings l={l} /></PopTool>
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
                  {tab('people', <>People <CountNob tone="secondary">{h.people}</CountNob></>)}
                  {tab('chat', 'Chat')}
                </div>
                <Tooltip label="Close">
                  <button
                    type="button"
                    aria-label="Close this panel"
                    onClick={() => setSide(null)}
                    className="rb-hit-exempt relative flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)] before:absolute before:-inset-[10px] before:content-['']"
                  >
                    <Icon as={ArrowDown01SharpIcon} size={20} />
                  </button>
                </Tooltip>
              </div>
              {side === 'people' ? (
                <>
                  <div className="shrink-0 border-b border-[var(--border-neutral-default)] p-[12px]"><SearchBar placeholder="Search people" value={find} onChange={setFind} /></div>
                  <CallPeople l={l} find={find} onSpot={choose} />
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
                kind={runs ? 'success' : 'empty'}
                art={runs ? SuccessFlutter : undefined}
                title={runs ? 'That’s a wrap' : 'This salon has ended'}
                body={!runs ? `${firstOf(h.host)} closed it. Thanks for joining in.` : walked > 0 ? `${walked} ${walked === 1 ? 'person' : 'people'} joined in.` : 'Nobody joined in this time.'}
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
