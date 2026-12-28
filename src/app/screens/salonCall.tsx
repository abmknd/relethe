import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Avatar, BREATHE_BUTTON, BREATHE_SURFACE, Button, Check, CopyTag, CountNob, EmptyState, FieldAction, FloatPanel, Icon, SearchBar, SwitchButton, Tooltip, useCopied,
  type Glyph, BODY_4A, BODY_5A, TITLE_1, TITLE_2, TITLE_3, TITLE_4B,
} from '../ds';
import {
  ArrowDown01SharpIcon, ArrowRight01SharpIcon, CallEndFilledIcon, ComputerIcon, CopyIcon, InformationDiamondIcon, LinkChainIcon, Message01Icon, MoreHorizontalCircle01Icon,
  RaiseHandIcon, SecurityIcon, SmileIcon, Tick02Icon, UserMultipleIcon,
} from '../../assets/system-icons';
import { ME, personOf } from './roomsSeed';
import {
  answerKnock, clock, firstOf, helps, houseOpen, leaveLive, leaveSalon, react, roomBy, roomModal, rooms, salonCode, salonLeft, salonLink, setDoor, stopPresenting, toggleCaptions,
  toggleHand, toggleShare, walkIn, type Live,
} from './roomsStore';
import { CallChat, CallClock, CallPeople, CameraToggle, MicToggle, Tool, Waiting } from './callParts';
import { MicAndCamera } from './callDevices';
import { Listeners, Stage } from './salonStage';
import { presenterOf, useSizes, useStage } from './salonLayout';

/**
 * A SALON YOU HAVE JOINED (owner's design, 2026-12-27; it was white cards on Grey
 * 50 before). One white page: the title and what whoever runs it can do along the
 * top, the pictures, what is being said, whoever is listening, and the buttons.
 * Whoever speaks is large. People and Chat slide in at the right.
 *
 * It ends when its time is up or when whoever runs it ends it, never because the
 * host left. Minimised, it is a disc in the corner, or the small window in
 * `salonFloat.tsx` while you present. The prototype never opens a real camera,
 * microphone or screen.
 */

type Side = 'people' | 'chat' | null;
type Pop = 'tools' | 'about' | 'link' | 'door' | null;
const EMOJI: [string, string][] = [['👏', 'Clap'], ['❤️', 'Love'], ['😂', 'Laugh'], ['🔥', 'Fire'], ['🤔', 'Thinking']];
const LINE = 'row-glare flex w-full cursor-pointer items-center gap-[12px] rounded-[8px] px-[12px] py-[10px] text-left text-[var(--text-default-heading)] ' + BODY_4A;

function CopyLine({ text }: { text: string }) {
  const [copied, copy] = useCopied();
  return (
    <span className="flex w-full items-center gap-[8px]">
      <span className={'min-w-0 flex-1 truncate text-[var(--text-default-body)] ' + BODY_4A}>{text}</span>
      <FieldAction glyph={CopyIcon} label="Copy the salon address" doneGlyph={Tick02Icon} doneLabel="Address copied" done={copied} onClick={() => copy(`https://${text}`)} />
    </span>
  );
}

/** A bare 20 chevron: minimise, and close the panel. */
function Fold({ label, tip, onClick }: { label: string; tip: string; onClick: () => void }) {
  return (
    <Tooltip label={tip}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="rb-hit-exempt relative flex size-[20px] items-center justify-center text-[var(--icons-neutral-default)] before:absolute before:-inset-[10px] before:content-['']"
      >
        <Icon as={ArrowDown01SharpIcon} size={20} />
      </button>
    </Tooltip>
  );
}

function Emojis({ done }: { done: () => void }) {
  return (
    <>
      {EMOJI.map(([e, name]) => (
        <button
          key={e}
          type="button"
          aria-label={name}
          onClick={() => {
            react(e);
            done();
          }}
          className={BREATHE_BUTTON + ' relative h-[44px] w-[46px] text-[24px] leading-[28px] transition-transform hover:scale-110'}
        >
          {e}
        </button>
      ))}
    </>
  );
}

/** A round button at the foot, and what opens over it. */
function FootPop({ glyph, label, width, pill, children }: { glyph: Glyph; label: string; width: number; pill?: boolean; children: (shut: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchor} className="flex"><Tool glyph={glyph} label={label} on={open} onClick={() => setOpen(!open)} /></span>
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={label} width={width} align="center" pill={pill}>{children(() => setOpen(false))}</FloatPanel>
    </>
  );
}

const Switch = ({ name, on, onChange }: { name: string; on: boolean; onChange: () => void }) => (
  <label className={LINE}><span className="flex-1">{name}</span><SwitchButton label={name} on={on} onChange={onChange} /></label>
);

/** Where the call was, once it is over for you. */
function Over({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div role="status" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[8px] px-[24px] text-center">
      <p className={'text-[var(--text-default-heading)] ' + TITLE_1}>{title}</p>
      <p className={'text-[var(--color-grey-600)] ' + BODY_4A}>{body}</p>
      <div className="mt-[16px] flex gap-[8px]">{children}</div>
    </div>
  );
}
const PAGE = 'app-root salon-call fixed inset-0 z-[90] flex overflow-hidden !bg-[var(--surface-neutral-default)] text-[var(--text-default-body)] ';

/** The page behind stays put. */
function useStill() {
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = was;
    };
  }, []);
}

/** You pressed LEAVE. The salon carries on. */
export function SalonLeft({ id }: { id: string }) {
  useStill();
  return createPortal(
    <section aria-label="You left the salon" className={PAGE}>
      <Over title="You left the salon" body="It carries on without you.">
        <Button tone="subtle" onClick={() => walkIn(id)}>GO BACK IN</Button>
        <Button
          tone="neutral"
          onClick={() => {
            houseOpen.set(false);
            salonLeft.set(null);
          }}
        >
          CLOSE
        </Button>
      </Over>
    </section>,
    document.body,
  );
}

export function SalonCall({ l, unread, onRead }: { l: Live; unread: number; onRead: () => void }) {
  const { h, phase } = l;
  const s = rooms.use();
  const e = s.events.find((x) => x.id === h.id);
  const room = roomBy(s, e?.room ?? null);
  const host = h.host === ME;
  const runs = helps(h);
  const [ran] = useState(runs);
  const [side, setSide] = useState<Side>(null);
  const [find, setFind] = useState('');
  const [pin, setPin] = useState<string | null>(null);
  const [even, setEven] = useState(false);
  /* You are usually somewhere else while you present, so the call keeps your
     screen small: proof that it is showing. */
  const [flipped, setFlipped] = useState(true);
  const [pop, setPop] = useState<Pop>(null);
  const [gear, setGear] = useState(false);
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const inIt = phase === 'in';
  const { W, H, vw } = useSizes(root, field, inIt);
  const phone = vw < 740;
  const stage = useStage(l, { W, H, phone, pin, even, flipped });
  const chatting = side === 'chat';
  useEffect(() => {
    if (chatting && unread > 0) onRead();
  });
  useStill();
  const out = () => {
    leaveLive();
    houseOpen.set(false);
  };
  const keep = (n: string) => setPin(pin === n ? null : n);
  const flipSide = (k: Exclude<Side, null>) => setSide(side === k ? null : k);
  const share = () => {
    setFlipped(true);
    toggleShare();
  };
  const gutter = phone ? 12 : 32;
  const link = e && room ? salonLink(room.id, e.id, e.no) : '';
  const code = e && room ? salonCode(room, e.no) : '';
  const door = l.door ?? 'open';
  const fresh = runs && !ran ? 'salon-new' : '';
  const presenter = presenterOf(l);
  const knock = runs ? l.knocks?.[0] : undefined;
  const banner = knock
    ? { n: knock, who: knock, text: phone ? 'is waiting.' : 'is waiting to come in.' }
    : l.sharing
      ? { n: ME, who: 'You', text: 'are presenting.', stop: toggleShare }
      : presenter ? { n: presenter, who: firstOf(presenter), text: 'is presenting.', stop: runs ? stopPresenting : undefined } : null;

  const panel = {
    tools: (
      <div className="flex flex-col p-[8px]">
        {([['about', 'About this salon', InformationDiamondIcon], ['link', 'Address and invite code', LinkChainIcon], ...(runs ? [['door', 'Who can come in', SecurityIcon] as const] : [])] as const).map(([k, name, glyph]) => (
          <button key={k} type="button" className={LINE} onClick={() => setPop(k)}><Icon as={glyph} size={16} />{name}</button>
        ))}
      </div>
    ),
    about: (
      <div className="flex flex-col gap-[12px] p-[20px]">
        <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{h.title}</p>
        {e?.about && <p className={'text-[var(--text-default-body)] ' + BODY_4A}>{e.about}</p>}
        {e && <p className={'text-[var(--color-grey-600)] ' + BODY_5A}>{`Hosted by ${host ? 'you' : firstOf(h.host)}. Ends ${clock(e.end)} (EST).`}</p>}
      </div>
    ),
    link: (
      <div className="flex flex-col items-start gap-[12px] p-[20px]">
        <CopyLine text={link} />
        {code && <CopyTag text={code} label={`Copy the invite code ${code}`} />}
      </div>
    ),
    door: (
      <div role="radiogroup" aria-label="Who can come in" className="flex flex-col p-[8px]">
        {([
          ['open', 'Everyone invited', 'They walk straight in.'],
          ['ask', 'Only people you let in', 'They wait at the door until a host says yes.'],
        ] as const).map(([k, name, sub]) => (
          <label key={k} className="row-glare flex w-full cursor-pointer items-center gap-[12px] rounded-[8px] p-[12px]">
            <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</span>
              <span className={'text-[var(--color-grey-600)] ' + BODY_5A}>{sub}</span>
            </span>
            <Check shape="circle" name="salon-door" value={k} checked={door === k} onChange={() => setDoor(k)} />
          </label>
        ))}
      </div>
    ),
  };
  const names = { tools: 'Salon options', about: 'About this salon', link: 'Address and invite code', door: 'Who can come in' };
  const [shown, setShown] = useState<Exclude<Pop, null>>('about');
  if (pop && pop !== shown) setShown(pop);
  const popTool = (k: Exclude<Pop, null>, glyph: Glyph) => <Tool glyph={glyph} label={names[k]} on={pop === k} onClick={() => setPop(pop === k ? null : k)} />;
  const tab = (k: Exclude<Side, null>, name: ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={side === k}
      onClick={() => setSide(k)}
      className={'rb-hit-exempt flex h-[44px] items-center gap-[8px] ' + TITLE_3 + (side === k ? ' text-[var(--text-default-heading)]' : ' text-[var(--text-default-subtle)]')}
    >
      {name}
    </button>
  );

  return createPortal(
    <section ref={root} aria-label={`Salon: ${h.title}`} data-component="salon-call" className={PAGE}>
      {inIt ? (
        <>
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="relative z-[5] flex h-[64px] shrink-0 items-center justify-between gap-[16px] border-b border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]" style={{ paddingInline: gutter }}>
              <div className="flex min-w-0 items-center gap-[12px]">
                <Fold label="Minimise the salon" tip="Minimise" onClick={() => houseOpen.set(false)} />
                <h1 title={h.title} className={'line-clamp-2 min-w-0 break-words text-[var(--text-default-heading)] ' + (phone ? TITLE_3 : TITLE_2)}>{h.title}</h1>
              </div>
              <div ref={tools} className="flex shrink-0 items-center gap-[8px]">
                {phone ? popTool('tools', MoreHorizontalCircle01Icon) : (
                  <>
                    {popTool('about', InformationDiamondIcon)}
                    {popTool('link', LinkChainIcon)}
                    {runs && <span className={'flex ' + fresh}>{popTool('door', SecurityIcon)}</span>}
                  </>
                )}
                {runs && (
                  <span className={'flex ' + fresh}>
                    <Tooltip label="End for everyone">
                      <button
                        type="button"
                        aria-label="End the salon for everyone"
                        onClick={() => roomModal.set({ k: 'endHouse' })}
                        className={BREATHE_BUTTON + ' relative size-[32px] text-[var(--text-neutral-heading)]'}
                      >
                        <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--color-red-600)]'} />
                        <span className="relative flex"><Icon as={CallEndFilledIcon} size={16} /></span>
                      </button>
                    </Tooltip>
                  </span>
                )}
              </div>
              <FloatPanel open={pop !== null} onClose={() => setPop(null)} anchor={tools} label={names[shown]} width={shown === 'tools' ? 248 : 320} align="right">{panel[shown]}</FloatPanel>
            </header>

            {banner && (
              <div key={banner.n + banner.text} className="salon-ease shrink-0 overflow-hidden" style={{ paddingInline: gutter + (phone ? 0 : stage.slack) }}>
                <div role="status" className="salon-banner flex items-center gap-[12px] rounded-b-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[10px]">
                  <Avatar name={personOf(banner.n).avatar} person={banner.n} size="sm" />
                  <p className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_4A}><span className="text-[var(--text-primary-default)]">{banner.who}</span> {banner.text}</p>
                  {knock ? (
                    <span className="flex shrink-0 gap-[8px]">
                      <Button size="row" tone="on-color" onClick={() => answerKnock(knock, false)}>NOT NOW</Button>
                      <Button size="row" onClick={() => answerKnock(knock, true)}>LET IN</Button>
                    </span>
                  ) : banner.stop && <Button size="row" tone="on-color" onClick={banner.stop}>STOP</Button>}
                </div>
              </div>
            )}

            <div className={'salon-ease flex shrink-0 items-center justify-between gap-[16px] text-[var(--color-grey-600)] ' + BODY_4A} style={{ paddingTop: phone ? 12 : 20, paddingInline: gutter + stage.slack }}>
              <span className="min-w-0 truncate">{h.salon}</span>
              <span className="flex shrink-0 items-center gap-[8px] text-[var(--text-default-heading)]">
                <span aria-hidden className="size-[8px] rounded-full bg-[var(--color-green-700)]" />
                <span className="sr-only">Live for</span>
                <CallClock since={h.at} />
              </span>
            </div>

            <div className="min-h-0 flex-1 pt-[12px]" style={{ paddingInline: gutter }}>
              <div ref={field} className="relative size-full">
                {W > 0 && <Stage l={l} stage={stage} pin={pin} onPin={keep} flipped={flipped} onFlip={() => setFlipped(!flipped)} />}
              </div>
            </div>

            {l.captions ? (
              <div aria-live="polite" className={'salon-ease grid shrink-0 place-items-center pb-[8px] pt-[16px] ' + (phone ? 'min-h-[84px]' : 'min-h-[64px]')} style={{ paddingInline: gutter, transform: `translateY(${stage.rise}px)` }}>
                {l.talking && l.line && (
                  <p key={l.talking + l.line} className="salon-said max-w-[min(68ch,100%)] text-balance rounded-[16px] bg-[var(--surface-secondary-subtle)] px-[20px] py-[8px] text-center text-[16px] font-medium leading-[24px] text-[var(--text-default-heading)] max-[740px]:px-[16px] max-[740px]:py-[6px]">
                    <span className="text-[var(--text-primary-default)]">{firstOf(l.talking)}:</span> {l.line}
                  </p>
                )}
              </div>
            ) : <div className="h-[20px] shrink-0" />}

            <Listeners l={l} up={stage.up} width={W} phone={phone} onPin={keep} toPeople={() => setSide('people')} />

            <footer className={'flex shrink-0 items-center justify-center px-[8px] ' + (phone ? 'h-[64px] gap-[12px]' : 'h-[72px] gap-[8px]')}>
              <MicToggle on={l.mic} bare={phone} />
              <CameraToggle on={l.cam} bare={phone} />
              {!phone && <span aria-hidden className="w-[12px]" />}
              {!phone && <Tool glyph={ComputerIcon} label={l.sharing ? 'Stop sharing' : 'Share your screen'} on={Boolean(l.sharing)} onClick={share} />}
              <Tool glyph={RaiseHandIcon} label={l.hand ? 'Lower your hand' : 'Raise your hand'} on={l.hand} onClick={toggleHand} />
              {!phone && <FootPop glyph={SmileIcon} label="React" width={252} pill>{(shut) => <div className="flex justify-between p-[6px]"><Emojis done={shut} /></div>}</FootPop>}
              <FootPop glyph={MoreHorizontalCircle01Icon} label="More" width={280}>
                {(shut) => (
                  <div className="flex flex-col p-[8px]">
                    {phone && (
                      <>
                        <div role="group" aria-label="React" className="mb-[4px] flex justify-between border-b border-[var(--border-neutral-default)] pb-[4px]"><Emojis done={shut} /></div>
                        <button
                          type="button"
                          className={LINE}
                          onClick={() => {
                            shut();
                            setSide('people');
                          }}
                        >
                          People <CountNob tone="secondary">{h.people}</CountNob>
                        </button>
                      </>
                    )}
                    <Switch name="Captions" on={l.captions} onChange={toggleCaptions} />
                    <Switch name="Everyone the same size" on={even} onChange={() => setEven(!even)} />
                    {phone && <Switch name="Share your screen" on={Boolean(l.sharing)} onChange={share} />}
                    <button
                      type="button"
                      className={LINE}
                      onClick={() => {
                        shut();
                        setGear(true);
                      }}
                    >
                      <span className="flex-1">Mic and camera</span><Icon as={ArrowRight01SharpIcon} size={16} />
                    </button>
                  </div>
                )}
              </FootPop>
              {!phone && <span aria-hidden className="w-[12px]" />}
              {!phone && <Tool glyph={UserMultipleIcon} label={`People, ${h.people}${runs && l.knocks?.length ? `, ${l.knocks.length} waiting` : ''}`} on={side === 'people'} dot={runs && Boolean(l.knocks?.length) && 'yellow'} onClick={() => flipSide('people')} />}
              <Tool glyph={Message01Icon} label={unread > 0 ? 'Chat, new messages' : 'Chat'} on={chatting} dot={unread > 0 && !chatting && 'yellow'} onClick={() => flipSide('chat')} />
              {!phone && <span aria-hidden className="w-[12px]" />}
              <Button tone="danger-subtle" onClick={leaveSalon}>LEAVE</Button>
            </footer>
          </main>

          <aside
            aria-label="Beside the salon"
            aria-hidden={!side}
            className="salon-side z-[30] h-full shrink-0 overflow-hidden bg-[var(--surface-neutral-default)] max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0"
            style={{ width: side ? (phone ? '100%' : 344) : 0, visibility: side ? 'visible' : 'hidden' }}
          >
            <div className={'flex h-full flex-col ' + (phone ? 'w-full' : 'w-[344px] border-l border-[var(--border-neutral-default)]')}>
              <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[var(--border-neutral-default)] pl-[20px] pr-[16px]">
                <div role="tablist" aria-label="Beside the salon" className="flex gap-[20px]">
                  {tab('people', <>People <CountNob tone="secondary">{h.people}</CountNob></>)}
                  {tab('chat', 'Chat')}
                </div>
                <Fold label="Close this panel" tip="Close" onClick={() => setSide(null)} />
              </div>
              {side === 'people' && (
                <>
                  <div className="shrink-0 px-[12px] pt-[12px]"><SearchBar placeholder="Search people" value={find} onChange={setFind} /></div>
                  <CallPeople l={l} find={find} onSpot={keep} />
                </>
              )}
              {side === 'chat' && <CallChat className="min-h-0 flex-1" signed="top" />}
            </div>
          </aside>
          <MicAndCamera l={l} open={gear} onClose={() => setGear(false)} />
        </>
      ) : phase === 'ended' ? (
        <Over title="The salon has ended" body="It has closed for everyone who was in it."><Button tone="subtle" onClick={out}>DONE</Button></Over>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="w-full max-w-[400px]">
            {phase === 'joining' && <EmptyState small kind="empty" art={Waiting} title={host ? 'Opening the door' : 'Joining in'} body={host ? 'You’re live in a moment, with your mic and camera off.' : `Connecting you to ${firstOf(h.host)}’s salon.`} />}
            {phase === 'lost' && <EmptyState small kind="empty" art={Waiting} title="Reconnecting" body="Your connection dropped. Your spot is kept." />}
            {phase === 'failed' && (
              <EmptyState
                small kind="empty" title="Couldn’t get you in" body="It may have ended, or your connection is unsteady." action="TRY AGAIN" onAction={() => walkIn(h.id)}
                extra={<Button tone="quiet" onClick={out}>CLOSE</Button>}
              />
            )}
          </div>
        </div>
      )}
    </section>,
    document.body,
  );
}
