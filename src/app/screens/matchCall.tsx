import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Button, EmptyState, Icon, PersonGlance, SectionLabel, Tag, BODY_4A, TITLE_2, TITLE_3 } from '../ds';
import { ArrowRight01SharpIcon, BulbIcon, ComputerIcon, Message01Icon, MoreHorizontalCircle01Icon, SmileIcon } from '../../assets/system-icons';
import { PeekingCat } from '../../assets/spot-illustrations';
import { ME, personOf, type House } from './roomsSeed';
import { firstOf, houseOpen, toggleCaptions, toggleShare, type Live } from './roomsStore';
import { CallChat, CallClock, CameraToggle, MicToggle, Tool, Waiting } from './callParts';
import { MicAndCamera } from './callDevices';
import { CALL_LINE, CALL_PAGE, useStill } from './callPage';
import { Emojis, Fold, FootPop, Over, Said, Switch } from './callPageParts';
import { Stage } from './salonStage';
import { presenterOf, useSizes, useStage } from './salonLayout';
import { MatchDoor } from './matchDoor';
import { personaFor } from './personas';
import { meetings } from './upcomingStore';
import { leaveCall, matchLeft, openCall, quitCall } from './matchCallStore';

/**
 * A MATCH'S CALL (2026-12-28): the salon's call for two. Before it opens,
 * `matchDoor.tsx`. In it, two pictures the same size; pressing one makes it large
 * with the other in its corner. Nobody hosts, so there is no People list, hand to
 * raise, link, or ending it for both. The Brief stays beside it: who they are, and
 * what to talk about.
 */

/** Their own ice breakers, to open with. In the Brief. */
function Starters({ who }: { who: string }) {
  const lines = personaFor({ name: who })?.iceBreakers ?? [];
  const shared = meetings.use().find((m) => m.name === who)?.shared ?? [];
  return (
    <div className="flex w-full flex-col gap-[16px]">
      {lines.map((b) => (
        <div key={b.label} className="flex w-full flex-col gap-[4px] rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px]">
          <SectionLabel caps>{b.label}</SectionLabel>
          <p className={'text-[var(--text-default-heading)] ' + BODY_4A}>{b.answer}</p>
        </div>
      ))}
      {shared.length > 0 && (
        <div className="flex w-full flex-col gap-[8px]">
          <SectionLabel caps>You both like</SectionLabel>
          <div className="flex flex-wrap gap-[8px]">{shared.map((t) => <Tag key={t} tone="neutral">{t}</Tag>)}</div>
        </div>
      )}
    </div>
  );
}

type Side = 'brief' | 'chat' | null;

/** You pressed LEAVE. They may still be there. */
export function MatchLeft({ h }: { h: House }) {
  useStill();
  return createPortal(
    <section aria-label="You left the call" className={CALL_PAGE}>
      <Over art={<PeekingCat size={120} />} title="You left the call" body={`${firstOf(h.host)} is still there.`}>
        <Button tone="subtle" onClick={() => openCall(h)}>GO BACK IN</Button>
        <Button
          tone="neutral"
          onClick={() => {
            houseOpen.set(false);
            matchLeft.set(null);
          }}
        >
          CLOSE
        </Button>
      </Over>
    </section>,
    document.body,
  );
}

export function MatchCall({ l, unread, onRead }: { l: Live; unread: number; onRead: () => void }) {
  const { h, phase } = l;
  const first = firstOf(h.host);
  const [side, setSide] = useState<Side>(null);
  const [pin, setPin] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(true);
  const [gear, setGear] = useState(false);
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const inIt = phase === 'in';
  const { W, H, vw } = useSizes(root, field, inIt);
  const phone = vw < 740;
  const stage = useStage(l, { W, H, phone, pin, even: false, flipped });
  const chatting = side === 'chat';
  useEffect(() => {
    if (chatting && unread > 0) onRead();
  });
  useStill();
  const flipSide = (k: Exclude<Side, null>) => setSide(side === k ? null : k);
  const share = () => {
    setFlipped(true);
    setPin(null);
    toggleShare();
  };
  /* The one you press comes up large: your screen, or you. */
  const swap = () => {
    setFlipped(!flipped);
    setPin(ME);
  };
  const gutter = phone ? 12 : 32;
  const theirs = Boolean(presenterOf(l));
  const banner = l.them === 'gone'
    ? { n: h.host, who: first, text: 'lost connection. They can come straight back in.' }
    : l.sharing ? { n: ME, who: 'You', text: 'are sharing your screen.', stop: share }
      : theirs ? { n: h.host, who: first, text: 'is sharing their screen.' } : null;
  const tab = (k: Exclude<Side, null>, name: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={side === k}
      onClick={() => setSide(k)}
      className={'rb-hit-exempt flex h-[44px] items-center ' + TITLE_3 + (side === k ? ' text-[var(--text-default-heading)]' : ' text-[var(--text-default-subtle)]')}
    >
      {name}
    </button>
  );

  return createPortal(
    <section ref={root} aria-label={h.title} data-component="match-call" className={CALL_PAGE}>
      {phase === 'lobby' ? <MatchDoor l={l} /> : inIt ? (
        <>
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="relative z-[5] flex h-[64px] shrink-0 items-center justify-between gap-[16px] border-b border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]" style={{ paddingInline: gutter }}>
              <div className="flex min-w-0 items-center gap-[12px]">
                <Fold label="Minimise the call" tip="Minimise" onClick={() => houseOpen.set(false)} />
                <h1 className={'min-w-0 truncate text-[var(--text-default-heading)] ' + (phone ? TITLE_3 : TITLE_2)}>{h.title}</h1>
              </div>
              <span className={'flex shrink-0 items-center gap-[8px] text-[var(--text-default-heading)] ' + BODY_4A}>
                <span aria-hidden className="size-[8px] rounded-full bg-[var(--color-green-700)]" />
                <span className="sr-only">On for</span>
                <CallClock since={h.at} />
              </span>
            </header>

            {banner && (
              <div key={banner.n + banner.text} className="salon-ease shrink-0 overflow-hidden" style={{ paddingInline: gutter + (phone ? 0 : stage.slack) }}>
                <div role="status" className="salon-banner flex items-center gap-[12px] rounded-b-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[10px]">
                  <Avatar name={personOf(banner.n).avatar} person={banner.n} size="sm" />
                  <p className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_4A}><span className="text-[var(--text-primary-default)]">{banner.who}</span> {banner.text}</p>
                  {banner.stop && <Button size="row" tone="on-color" onClick={banner.stop}>STOP</Button>}
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1 pt-[20px]" style={{ paddingInline: gutter }}>
              <div ref={field} className="relative size-full">
                {W > 0 && <Stage l={l} stage={stage} pin={pin} onPin={(n) => setPin(pin === n ? null : n)} flipped={flipped} onFlip={swap} />}
              </div>
            </div>

            <Said l={l} width={W} phone={phone} gutter={gutter} rise={stage.rise} under={phone ? 10 : 20} />

            <footer className={'flex shrink-0 items-center justify-center px-[8px] ' + (phone ? 'h-[64px] gap-[12px]' : 'h-[72px] gap-[8px]')}>
              <MicToggle on={l.mic} bare={phone} />
              <CameraToggle on={l.cam} bare={phone} />
              {!phone && <span aria-hidden className="w-[12px]" />}
              {!phone && <Tool glyph={ComputerIcon} label={theirs ? `${first} is sharing` : l.sharing ? 'Stop sharing' : 'Share your screen'} on={Boolean(l.sharing)} off={theirs} onClick={share} />}
              {!phone && <FootPop glyph={SmileIcon} label="React" width={252} pill>{(shut) => <div className="flex justify-between p-[6px]"><Emojis done={shut} /></div>}</FootPop>}
              <FootPop glyph={MoreHorizontalCircle01Icon} label="More" width={280}>
                {(shut) => (
                  <div className="flex flex-col p-[8px]">
                    {phone && <div role="group" aria-label="React" className="mb-[4px] flex justify-between border-b border-[var(--border-neutral-default)] pb-[4px]"><Emojis done={shut} /></div>}
                    <Switch name="Captions" on={l.captions} onChange={toggleCaptions} />
                    {phone && <Switch name="Share your screen" on={Boolean(l.sharing)} off={theirs} onChange={share} />}
                    <button
                      type="button"
                      className={CALL_LINE}
                      onClick={() => {
                        shut();
                        setGear(true);
                      }}
                    >
                      <span className="flex-1">Test devices</span><Icon as={ArrowRight01SharpIcon} size={16} />
                    </button>
                  </div>
                )}
              </FootPop>
              {!phone && <span aria-hidden className="w-[12px]" />}
              <Tool glyph={BulbIcon} label="Brief" on={side === 'brief'} onClick={() => flipSide('brief')} />
              <Tool glyph={Message01Icon} label={unread > 0 ? 'Chat, new messages' : 'Chat'} on={chatting} dot={unread > 0 && !chatting && 'yellow'} onClick={() => flipSide('chat')} />
              {!phone && <span aria-hidden className="w-[12px]" />}
              <Button tone="danger-subtle" onClick={leaveCall}>LEAVE</Button>
            </footer>
          </main>

          <aside
            aria-label="Beside the call"
            aria-hidden={!side}
            className="salon-side z-[30] h-full shrink-0 overflow-hidden bg-[var(--surface-neutral-default)] max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0"
            style={{ width: side ? (phone ? '100%' : 344) : 0, visibility: side ? 'visible' : 'hidden' }}
          >
            <div className={'flex h-full flex-col ' + (phone ? 'w-full' : 'w-[344px] border-l border-[var(--border-neutral-default)]')}>
              <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[var(--border-neutral-default)] pl-[20px] pr-[16px]">
                <div role="tablist" aria-label="Beside the call" className="flex gap-[20px]">
                  {tab('brief', 'Brief')}
                  {tab('chat', 'Chat')}
                </div>
                <Fold label="Close this panel" tip="Close" onClick={() => setSide(null)} />
              </div>
              {side === 'brief' && (
                <div className="app-scroll flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto p-[20px]">
                  <PersonGlance who={{ name: h.host, handle: personOf(h.host).handle }} onLeave={() => houseOpen.set(false)} />
                  <Starters who={h.host} />
                </div>
              )}
              {side === 'chat' && <CallChat className="min-h-0 flex-1" signed="top" />}
            </div>
          </aside>
          <MicAndCamera l={l} open={gear} onClose={() => setGear(false)} />
        </>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="w-full max-w-[400px]">
            {phase === 'joining' && <EmptyState small kind="empty" art={Waiting} title="Opening the call" body={`Connecting you to ${first}.`} />}
            {phase === 'lost' && <EmptyState small kind="empty" art={Waiting} title="Reconnecting" body={`Your connection dropped. ${first} can see you’re coming back.`} />}
            {phase === 'failed' && (
              <EmptyState
                small kind="empty" title="Couldn’t open the call" body="Your connection may be unsteady. Your meeting is still on." action="TRY AGAIN" onAction={() => openCall()}
                extra={<Button tone="quiet" onClick={quitCall}>CLOSE</Button>}
              />
            )}
          </div>
        </div>
      )}
    </section>,
    document.body,
  );
}
