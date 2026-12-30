import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Button, EmptyState, Icon, PersonGlance, SectionLabel, Tag, useMessage, BODY_4A, TITLE_2, TITLE_3 } from '../ds';
import { ArrowRight01SharpIcon, BulbIcon, ComputerIcon, Message01Icon, MoreHorizontalCircle01Icon, SmileIcon } from '../../assets/system-icons';
import { ME, personOf } from './roomsSeed';
import { firstOf, houseOpen, toggleCaptions, toggleShare, type Live } from './roomsStore';
import { CallChat, CallClock, CameraToggle, MicToggle, Tool, Waiting } from './callParts';
import { MicAndCamera } from './callDevices';
import { CALL_LINE, CALL_PAGE, useStill } from './callPage';
import { Emojis, Fold, FootPop, Said, Switch } from './callPageParts';
import { MatchStage } from './matchStage';
import { Listeners } from './salonStage';
import { MatchScreen } from './matchScreen';
import { matchLayout, type Big, type Corner } from './matchLayout';
import { presenterOf, useSizes, type Rect } from './salonLayout';
import { MatchDoor } from './matchDoor';
import { personaFor } from './personas';
import { meetings } from './upcomingStore';
import { askToShare, leaveCall, openCall, quitCall, seen, toNudge } from './matchCallStore';

/**
 * A MATCH'S CALL (2026-12-28): the salon's call for two. Before it opens,
 * `matchDoor.tsx`. In it (owner's design, `Match call.html`), they fill the call and
 * you are small in a corner, or you are alone until they come. Nobody hosts, so there is no People list, hand to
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

export function MatchCall({ l, unread, onRead }: { l: Live; unread: number; onRead: () => void }) {
  const { h, phase } = l;
  const first = firstOf(h.host);
  const message = useMessage({ name: h.host, handle: personOf(h.host).handle, avatar: personOf(h.host).avatar });
  const [side, setSide] = useState<Side>(null);
  const [corner, setCorner] = useState<Corner>('br');
  const [even, setEven] = useState(false);
  const [full, setFull] = useState(false);
  const shrink = useCallback(() => setFull(false), []);
  /* Their screen comes up large, and when a screen goes, they are large again. */
  const theirs = Boolean(presenterOf(l));
  const [was, setWas] = useState(theirs);
  const [large, setBig] = useState<Big>(theirs ? 'screen' : 'them');
  if (was !== theirs) {
    setWas(theirs);
    setBig(theirs ? 'screen' : 'them');
    setFull(false);
  }
  const [gear, setGear] = useState(false);
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const inIt = phase === 'in';
  const { W, H, vw } = useSizes(root, field, inIt);
  const phone = vw < 740;
  const here = h.on.includes(h.host);
  const screen = here && (Boolean(l.sharing) || theirs);
  const big: Big = !here ? 'me' : large === 'screen' && !screen ? 'them' : large;
  const sideBySide = even && !phone && big !== 'screen' && here;
  const at = matchLayout(W, H, { big, screen, mine: Boolean(l.sharing), here, even, phone, corner });
  /* Under their screen, the two of you are faces in a row, as a salon's listeners are. */
  const row = theirs && big === 'screen';
  const boxes = [at.them, at.me, at.screen].filter((x): x is Rect => Boolean(x));
  const slack = Math.round(Math.max(0, Math.min(...boxes.map((b) => b[0]))));
  const rise = -Math.round(Math.max(0, H - Math.max(...boxes.map((b) => b[1] + b[3]))) / 2);
  /* The caption stands under the large picture, not the middle of the row. */
  const main = phone || sideBySide ? undefined : at[big];
  const inset: [number, number] = main ? [Math.round(main[0]), Math.round(W - main[0] - main[2])] : [0, 0];
  const enlarge = (b: Big) => {
    if (!phone) setEven(false);
    setBig(b);
  };
  const chatting = side === 'chat';
  useEffect(() => {
    if (chatting && unread > 0) onRead();
  });
  useStill();
  /* Back in the full call, you can see for yourself that they came. */
  useEffect(seen, []);
  const flipSide = (k: Exclude<Side, null>) => setSide(side === k ? null : k);
  const share = () => {
    setBig(l.sharing ? 'them' : 'screen');
    setFull(false);
    toggleShare();
  };
  const gutter = phone ? 12 : 32;
  const banner: { n: string; who: string; text: string; act?: string; tone?: 'outline'; go?: () => void } | null = l.them === 'gone'
    ? { n: h.host, who: first, text: 'lost connection. They can come straight back in.' }
    : !here ? (l.nudged ? { n: h.host, who: first, text: 'knows you’re here.' } : { n: ME, who: 'You’re', text: 'alone in the call.', act: `NUDGE ${first.toUpperCase()}`, tone: 'outline', go: () => {
      toNudge();
      message?.();
    } })
    : l.sharing ? { n: ME, who: 'You', text: 'are sharing your screen.', act: 'STOP', go: share }
      : theirs ? { n: h.host, who: first, text: l.turn ? 'is sharing their screen. You asked to share.' : 'is sharing their screen.', ...(l.turn ? {} : { act: 'ASK TO SHARE', go: askToShare }) }
        : l.turn === 'yours' ? { n: h.host, who: first, text: 'is done. It’s your turn to share.', act: 'SHARE SCREEN', go: share } : null;
  /* One screen at a time, and nobody to show it to until they come. */
  const noShare = theirs ? `${first} is sharing` : !here && !l.sharing ? `${first} isn’t here yet` : undefined;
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
                {l.them !== 'away' && (
                  <>
                    <span aria-hidden className="size-[8px] rounded-full bg-[var(--color-green-700)]" />
                    <span className="sr-only">On for</span>
                    <CallClock since={h.at} />
                  </>
                )}
              </span>
            </header>

            {banner && W > 0 && (
              <div key={banner.n + banner.text} className="salon-ease shrink-0 overflow-hidden" style={{ paddingInline: gutter + (phone ? 0 : slack) }}>
                <div role="status" className="salon-banner flex items-center gap-[12px] rounded-b-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[10px]">
                  <Avatar name={personOf(banner.n).avatar} person={banner.n} size="sm" />
                  <p className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + BODY_4A}><span className="text-[var(--text-primary-default)]">{banner.who}</span> {banner.text}</p>
                  {banner.go && <Button size="row" tone={banner.tone ?? 'on-color'} onClick={banner.go}>{banner.act}</Button>}
                </div>
              </div>
            )}

            <div className="min-h-0 flex-1" style={{ paddingInline: gutter, paddingTop: phone || banner ? 12 : 20 }}>
              <div ref={field} className="relative size-full">
                {W > 0 && <MatchStage l={l} at={at} big={big} even={sideBySide} phone={phone} corner={corner} W={W} H={H} onBig={enlarge} onCorner={setCorner} onExpand={() => setFull(true)} />}
              </div>
            </div>

            <Said l={full ? { ...l, line: undefined } : l} width={W - inset[0] - inset[1]} inset={inset} phone={phone} gutter={gutter} rise={rise} under={row ? 8 : phone ? 10 : 20} />
            {row && <Listeners call l={l} up={[]} width={W} phone={phone} onPin={(n) => enlarge(n === ME ? 'me' : 'them')} toPeople={() => undefined} />}

            <footer className={'flex shrink-0 items-center justify-center px-[8px] ' + (phone ? 'h-[64px] gap-[12px]' : 'h-[72px] gap-[8px]')}>
              <MicToggle on={l.mic} bare={phone} />
              <CameraToggle on={l.cam} bare={phone} />
              {!phone && <span aria-hidden className="w-[12px]" />}
              {!phone && <Tool glyph={ComputerIcon} label={noShare ?? (l.sharing ? 'Stop sharing' : 'Share your screen')} on={Boolean(l.sharing)} off={Boolean(noShare)} onClick={share} />}
              {!phone && <FootPop glyph={SmileIcon} label="React" width={252} pill>{(shut) => <div className="flex justify-between p-[6px]"><Emojis done={shut} /></div>}</FootPop>}
              <FootPop glyph={MoreHorizontalCircle01Icon} label="More" width={280}>
                {(shut) => (
                  <div className="flex flex-col p-[8px]">
                    {phone && <div role="group" aria-label="React" className="mb-[4px] flex justify-between border-b border-[var(--border-neutral-default)] pb-[4px]"><Emojis done={shut} /></div>}
                    <Switch name="Captions" on={l.captions} onChange={toggleCaptions} />
                    {!phone && <Switch name="Side by side" on={even} off={!here || big === 'screen'} onChange={() => setEven(!even)} />}
                    {phone && <Switch name="Share your screen" on={Boolean(l.sharing)} off={Boolean(noShare)} onChange={share} />}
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
                <div className="app-scroll relative flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto p-[20px]">
                  <PersonGlance who={{ name: h.host, handle: personOf(h.host).handle }} onLeave={() => houseOpen.set(false)} />
                  <Starters who={h.host} />
                </div>
              )}
              {side === 'chat' && <CallChat className="min-h-0 flex-1" signed="top" />}
            </div>
          </aside>
          {full && theirs && <MatchScreen l={l} vw={vw} onClose={shrink} />}
          <MicAndCamera l={l} open={gear} onClose={() => setGear(false)} />
        </>
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div className="w-full max-w-[400px]">
            {phase === 'joining' && <EmptyState small kind="empty" art={Waiting} title="Opening the call" body={l.them === 'here' ? `Connecting you to ${first}.` : `${first} isn’t here yet, so you’re the first in.`} />}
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
