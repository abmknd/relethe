import { useState } from 'react';
import { Avatar, GlassTag, Icon, Tooltip, BODY_4A, BODY_5A, BODY_6B, TITLE_3, TITLE_5, type AvatarSize } from '../ds';
import {
  ArrowExpandRoundIcon, ArrowRight01SharpIcon, BookOpen02Icon, Bookmark01Icon, ComputerFilledIcon, MicOffIcon, MicOnIcon, PinFilledIcon, PinIcon, SearchIcon, Setting03Icon,
} from '../../assets/system-icons';
import { AVATARS } from '../../assets/avatars';
import { TAG_GLASS_DARK } from '../ds/glass';
import { ME, personOf } from './roomsSeed';
import { camOn, firstOf, micOn, type Live } from './roomsStore';
import { VoiceBars } from './callParts';
import { handUp, presenterOf, seatsOf, type Rect } from './salonLayout';

/** WHAT IS ON A SALON'S STAGE: people's pictures, a shared screen, and the row of
 *  whoever is listening. Where each goes is `salonLayout.ts`. */

const YELLOW_RING = 'pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_var(--color-yellow-400)] ';
const box = ([left, top, width, height]: Rect) => ({ left, top, width: Math.max(0, width), height: Math.max(0, height) });
const calledIn = (n: string) => (n === ME ? 'You' : firstOf(n));
const roleIn = (l: Live, n: string) => (l.h.meet ? '' : n === l.h.host ? 'Host' : l.h.co.includes(n) ? 'Co-host' : 'Attendee');

/** Someone's camera. The prototype never opens a real one, so it is their picture:
 *  the library's are round, so each stands on its own blur. On a phone it is
 *  upright. */
export function CameraPicture({ n, upright = false }: { n: string; upright?: boolean }) {
  const { avatar } = personOf(n);
  const src = avatar && AVATARS[avatar];
  if (!src) return null;
  const blurred = <img src={src} alt="" draggable={false} className="absolute left-1/2 top-1/2 aspect-square w-[130%] max-w-none -translate-x-1/2 -translate-y-1/2 blur-[24px]" />;
  if (!upright) {
    return (
      <>
        {blurred}
        {/* Low enough to keep the top of the head, so its round edge fades into the blur behind. */}
        <img src={src} alt="" draggable={false} className="absolute left-1/2 top-[-31%] aspect-square w-[108%] max-w-none -translate-x-1/2 [mask-image:radial-gradient(circle_closest-side,black_86%,transparent)]" />
      </>
    );
  }
  return (
    <>
      {blurred}
      <span className="absolute inset-y-0 left-1/2 aspect-[9/16] h-full -translate-x-1/2 overflow-hidden">
        <img src={src} alt="" draggable={false} className="absolute left-1/2 top-1/2 aspect-square h-[116%] max-w-none -translate-x-1/2 -translate-y-1/2" />
      </span>
    </>
  );
}

const Bars = () => <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>;

/** One person. Pressing the picture keeps them large, and pressing it again goes
 *  back to following whoever speaks. `still`: beside your match's screen in a
 *  match's call, where nothing changes size. */
function Tile({ l, n, rect, lead, pinned, large, corner, still, onPin }: { still: boolean; l: Live; n: string; rect?: Rect; lead: boolean; pinned: boolean; large: boolean; corner: boolean; onPin: () => void }) {
  /* Off the stage, they fade where they stood. */
  const [last, setLast] = useState<Rect | undefined>(rect);
  if (rect && (!last || rect.some((v, i) => v !== last[i]))) setLast(rect);
  const at = rect ?? last;
  const self = Boolean(l.sharing) && n === ME;
  const dead = self || still;
  const { avatar } = personOf(n);
  const [, , w, h] = at ?? [0, 0, 0, 0];
  const slim = w < 110;
  const cam = Boolean(avatar) && camOn(l, n);
  const talking = l.talking === n;
  const muted = !micOn(l, n);
  const name = calledIn(n);
  const face: AvatarSize = h >= 300 ? 'xxxl' : h >= 170 ? 'xl' : h >= 92 ? 'lg' : 'sm';
  const roomy = h >= 300;
  const edge = slim ? 6 : 12;
  const tip = l.h.meet ? (pinned ? 'Same size' : 'Show large') : pinned ? 'Follow the speaker' : 'Keep in the spotlight';
  const shown = Boolean(rect);
  return (
    <button
      type="button"
      onClick={onPin}
      aria-label={`${name}${talking ? ', speaking' : muted ? ', muted' : ''}${dead ? '' : `. ${tip}`}`}
      aria-hidden={!shown}
      tabIndex={shown && !dead ? 0 : -1}
      style={{
        ...(at ? box(at) : { left: '50%', top: '50%', width: 0, height: 0 }),
        opacity: shown ? 1 : 0, pointerEvents: shown && !dead ? 'auto' : 'none',
        zIndex: corner ? 3 : self ? (large ? 1 : 3) : lead ? 2 : shown ? 1 : 0, borderRadius: corner || (self && !large) ? 12 : 20,
      }}
      className={'salon-glide rb-hit-exempt absolute overflow-hidden bg-[var(--surface-primary-subtle)] focus-visible:shadow-[inset_0_0_0_2px_var(--border-primary-default)]' + (corner ? ' shadow-[0_0_0_2px_var(--color-white),0_0_0_3px_var(--color-grey-200)]' : '')}
    >
      {cam ? <CameraPicture n={n} upright={Boolean(l.h.phones?.includes(n))} /> : (
        <span className="absolute inset-0 flex flex-col items-center justify-center px-[12px]">
          <Avatar name={avatar} person={n} size={face} />
          {!(self && w < 96) && <span className={'max-w-full truncate text-[var(--text-default-heading)] ' + (h >= 170 ? 'mt-[12px] ' : 'mt-[4px] ') + (roomy ? TITLE_3 : TITLE_5)}>{name}</span>}
          {h >= 80 && (
            <span className={'flex h-[16px] items-center gap-[4px] text-[var(--color-grey-600)] ' + (roomy ? 'mt-[4px] ' + BODY_5A : BODY_6B)}>
              {!slim && (talking ? <VoiceBars /> : muted && <Icon as={MicOffIcon} size={12} />)}
              {roleIn(l, n)}
            </span>
          )}
        </span>
      )}
      <span aria-hidden className={YELLOW_RING + 'transition-opacity duration-[260ms] ' + (talking ? 'opacity-100' : 'opacity-0')} />
      {cam && (
        <span className="absolute flex overflow-hidden" style={{ [self && large && l.h.meet ? 'right' : 'left']: edge, bottom: edge, maxWidth: `calc(100% - ${edge * 2}px)` }}>
          <GlassTag>
            <span className="flex min-w-0 items-center gap-[6px]">
              {talking && !slim && <Bars />}
              {name}
              {muted && !slim && <Icon as={MicOffIcon} size={12} />}
            </span>
          </GlassTag>
        </span>
      )}
      {!dead && !slim && (
        <span data-on={pinned} className={'salon-pin absolute top-[12px] flex ' + (l.h.meet && pinned ? 'left-[12px] ' : 'right-[12px] ') + (pinned ? '' : 'max-[740px]:hidden')}>
          <Tooltip label={tip}>
            <span className={'grid size-[32px] place-items-center rounded-full ' + TAG_GLASS_DARK}><Icon as={pinned ? PinFilledIcon : PinIcon} size={16} /></span>
          </Tooltip>
        </span>
      )}
      {handUp(l, n) && <span role="img" aria-label="Hand up" className="absolute bottom-[10px] right-[12px] text-[24px] leading-[28px]">✋</span>}
      {shown && l.floats?.filter((f) => f.n === n).map((f) => (
        <span key={f.id} className="salon-float bottom-[16px] right-[16px] text-[40px] leading-[40px]">{f.e}</span>
      ))}
    </button>
  );
}

/** What is on a shared screen, in the prototype: a page of a book. A salon's is the
 *  owner's; a match talks about liberty, so theirs is Mill (both out of copyright). */
const BOOKS = {
  salon: {
    by: 'FRIEDRICH NIETZSCHE', name: 'Beyond Good and Evil · PREFACE', next: 'CHAPTER I. PREJUDICES OF PHILOSOPHERS',
    left: <>it is at its last gasp. But to speak seriously, there are good grounds for hoping that all dogmatizing in philosophy, whatever solemn, whatever conclusive and decided airs it has assumed, <mark className="b">may have been only a noble puerilism and tyronism</mark>; and probably the time is at hand when it will be once and again understood WHAT has actually sufficed for the basis of such imposing and absolute</>,
    right: <>philosophical edifices as the dogmatists have hitherto reared: perhaps some popular superstition of immemorial time (such as the soul-superstition, which, in the form of subject- and ego-superstition, has not yet ceased doing mischief): <mark>perhaps some play upon words, a deception on the part of grammar</mark>, or an audacious generalization of very restricted, very</>,
  },
  meet: {
    by: 'JOHN STUART MILL', name: 'On Liberty · INTRODUCTORY', next: 'CHAPTER II. OF THE LIBERTY OF THOUGHT AND DISCUSSION',
    left: <>That principle is, that the sole end for which mankind are warranted, individually or collectively, in interfering with the liberty of action of any of their number, is self-protection. That <mark className="b">the only purpose for which power can be rightfully exercised over any member of a civilised community, against his will, is to prevent harm to others</mark>. His own good, either physical or moral, is not a sufficient warrant.</>,
    right: <>The only part of the conduct of any one, for which he is amenable to society, is that which concerns others. In the part which merely concerns himself, his independence is, of right, absolute. <mark>Over himself, over his own body and mind, the individual is sovereign.</mark></>,
  },
};
export function SharedBook({ whose, meet = false }: { whose: string; meet?: boolean }) {
  const b = BOOKS[meet ? 'meet' : 'salon'];
  return (
    <div className="salon-book" role="img" aria-label={`${whose} screen: a book open in a reader, with two passages highlighted`}>
      <div>
        <div className="top">
          <span className="lib"><Icon as={BookOpen02Icon} size={16} />Library</span>
          <span className="name"><small>{b.by}</small><span>{b.name}</span></span>
          <span className="tools"><b>EN</b><i>A<em>A</em></i><Icon as={SearchIcon} size={16} /><Icon as={Bookmark01Icon} size={16} /><Icon as={Setting03Icon} size={16} /></span>
        </div>
        <div className="spread">
          <p>{b.left}</p>
          <p>{b.right}</p>
        </div>
        <div className="nums"><span>1 / 4</span><span>2 / 4</span></div>
        <div className="foot">{b.next}<Icon as={ArrowRight01SharpIcon} size={16} /></div>
      </div>
    </div>
  );
}

/** Your screen and you, in one frame: one large and the other in its corner. A
 *  press on the small one swaps them. You are drawn by your own `Tile`. In a
 *  match's call a press on the frame makes it large (`onLarge`). */
function YourScreen({ l, frame, mini, flipped, large, onFlip, onLarge }: { l: Live; frame: Rect; mini: Rect; flipped: boolean; large: boolean; onFlip: () => void; onLarge?: () => void }) {
  const label = flipped ? 'Show your screen large' : 'Show yourself large';
  const tip = large ? 'Same size' : 'Show large';
  return (
    <>
      <div className="salon-glide absolute grid place-items-center overflow-hidden bg-[var(--surface-neutral-default)]" style={{ ...box(flipped ? mini : frame), zIndex: flipped ? 3 : 1, borderRadius: flipped ? 12 : 20 }}>
        {l.starting ? (
          <span role="status" className={'flex flex-col items-center gap-[12px] px-[12px] text-center text-[var(--text-default-heading)] ' + BODY_4A}>
            <span className="salon-wait flex text-[var(--icons-secondary-default)]"><Icon as={ComputerFilledIcon} size={20} /></span>
            <span className={flipped && mini[2] < 180 ? 'sr-only' : ''}>Starting your screen share</span>
          </span>
        ) : <SharedBook meet={Boolean(l.h.meet)} whose="Your" />}
        {flipped && !l.starting && mini[2] >= 96 && <span className="absolute bottom-[8px] left-[8px] flex"><GlassTag>Your screen</GlassTag></span>}
      </div>
      <span aria-hidden className={'salon-glide ' + YELLOW_RING} style={{ ...box(frame), zIndex: 2, borderRadius: 20 }} />
      {onLarge && (
        <button
          type="button"
          onClick={onLarge}
          aria-label={`${flipped ? 'You' : 'Your screen'}. ${tip}`}
          style={{ ...box(frame), zIndex: 3, borderRadius: 20 }}
          className="salon-glide rb-hit-exempt absolute focus-visible:shadow-[inset_0_0_0_2px_var(--border-primary-default)]"
        >
          <span data-on={large} className={'salon-pin absolute left-[12px] top-[12px] flex ' + (large ? '' : 'max-[740px]:hidden')}>
            <Tooltip label={tip}>
              <span className={'grid size-[32px] place-items-center rounded-full ' + TAG_GLASS_DARK}><Icon as={large ? PinFilledIcon : PinIcon} size={16} /></span>
            </Tooltip>
          </span>
        </button>
      )}
      <button
        type="button"
        onClick={onFlip}
        aria-label={label}
        style={{ ...box(mini), zIndex: 4 }}
        className="salon-glide rb-hit-exempt absolute rounded-[12px] shadow-[0_0_0_2px_var(--color-white),0_0_0_3px_var(--color-grey-200)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--border-primary-default)]"
      >
        <span className="salon-pin absolute right-[8px] top-[8px] flex max-[740px]:hidden">
          <Tooltip label={label}>
            <span className={'grid size-[24px] place-items-center rounded-full ' + TAG_GLASS_DARK}><Icon as={ArrowExpandRoundIcon} size={12} /></span>
          </Tooltip>
        </span>
      </button>
    </>
  );
}

export function Stage({ l, stage, pin, onPin, flipped, onFlip }: {
  l: Live;
  stage: { lead?: string; corner?: string; out: Record<string, Rect>; frame: Rect; mini: Rect };
  pin: string | null;
  onPin: (n: string) => void;
  flipped: boolean;
  onFlip: () => void;
}) {
  const { out, frame, mini, lead, corner } = stage;
  const presenter = presenterOf(l);
  return (
    <>
      {l.sharing && <YourScreen l={l} frame={frame} mini={mini} flipped={flipped} large={pin === ME} onFlip={onFlip} onLarge={l.h.meet ? () => onPin(ME) : undefined} />}
      {presenter && (
        <div className="absolute overflow-hidden rounded-[20px]" style={box(frame)}>
          <SharedBook meet={Boolean(l.h.meet)} whose={`${firstOf(presenter)}’s`} />
          <span aria-hidden className={YELLOW_RING} />
        </div>
      )}
      {l.h.on.map((n) => (
        <Tile key={n} l={l} n={n} rect={out[n]} lead={n === lead} pinned={pin === n && !(l.sharing && n === ME)} large={flipped} corner={n === corner} still={Boolean(l.h.meet && presenter)} onPin={() => onPin(n)} />
      ))}
    </>
  );
}

/** WHOEVER IS LISTENING, in a row under the captions. Pressing a face brings them
 *  to the stage. */
export function Listeners({ l, up, width, phone, onPin, toPeople }: { l: Live; up: string[]; width: number; phone: boolean; onPin: (n: string) => void; toPeople: () => void }) {
  const { order, down } = seatsOf(l, up, micOn);
  const seat = phone ? 56 : 64;
  const fits = Math.max(1, Math.floor(width / seat));
  const over = down.length > fits ? down.length - fits + 1 : 0;
  const seen = new Set(down.slice(0, over ? fits - 1 : fits));
  return (
    <div role="group" aria-label="Listening" className="flex h-[72px] shrink-0 justify-center px-[12px] pt-[8px]">
      {order.map((n) => {
        const on = seen.has(n);
        const hand = handUp(l, n);
        return (
          <button
            key={n}
            type="button"
            onClick={() => onPin(n)}
            aria-label={`${calledIn(n)}, listening${hand ? ', hand up' : ''}. Bring to the stage`}
            aria-hidden={!on}
            tabIndex={on ? 0 : -1}
            style={{ width: on ? seat : 0, opacity: on ? 1 : 0, visibility: on ? 'visible' : 'hidden' }}
            className="salon-seat rb-hit-exempt flex shrink-0 flex-col items-center gap-[6px]"
          >
            <span className={'salon-face relative flex ' + (hand ? '-translate-y-[4px]' : '')}>
              <Avatar name={personOf(n).avatar} person={n} size="lg" />
              {hand && <span role="img" aria-label="Hand up" className="absolute -right-[8px] -top-[4px] text-[18px] leading-[20px]">✋</span>}
              {micOn(l, n) && (
                <span className="absolute -bottom-[3px] -right-[5px] grid size-[20px] place-items-center rounded-full border-2 border-[var(--color-white)] bg-[var(--color-green-100)] text-[var(--icons-success-default-hover)]">
                  <Icon as={MicOnIcon} size={12} />
                </span>
              )}
              {on && l.floats?.filter((f) => f.n === n).map((f) => (
                <span key={f.id} className="salon-float bottom-[30px] left-[6px] text-[28px] leading-[28px]">{f.e}</span>
              ))}
            </span>
            <span className={'max-w-[60px] truncate ' + BODY_6B + (n === ME ? ' text-[var(--text-primary-default)]' : ' text-[var(--color-grey-600)]')}>{calledIn(n)}</span>
          </button>
        );
      })}
      {over > 0 && (
        <button type="button" onClick={toPeople} aria-label={`${over} more. See everyone`} className="salon-seat rb-hit-exempt flex min-w-[56px] shrink-0 flex-col items-center gap-[6px]">
          <span className={'salon-face grid h-[40px] min-w-[40px] place-items-center rounded-full bg-[var(--surface-secondary-subtle-hover)] px-[10px] text-[var(--text-default-heading)] ' + TITLE_5}>+{over}</span>
          <span className={'text-[var(--color-grey-600)] ' + BODY_6B}>more</span>
        </button>
      )}
    </div>
  );
}
