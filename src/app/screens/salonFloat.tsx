import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, BREATHE_BUTTON, BREATHE_SURFACE, Button, GlassTag, Icon, Tooltip, BODY_5A, BODY_6B, TITLE_5, type Glyph } from '../ds';
import { ArrowExpandRoundIcon, Cancel01Icon, MicOffIcon, MicOnIcon, VideoOffIcon, VideoOnIcon } from '../../assets/system-icons';
import { ME, personOf } from './roomsSeed';
import { answerKnock, camOn, firstOf, helps, houseOpen, micOn, toggleCam, toggleMic, toggleShare, type Live } from './roomsStore';
import { VoiceBars } from './callParts';
import { CameraPicture, SharedBook } from './salonStage';

/** THE CALL WHILE YOU PRESENT AND ARE SOMEWHERE ELSE (owner's design,
 *  2026-12-27): a small window that stays on top, with whoever is speaking, your
 *  own screen in the corner as proof that it is showing, and whatever needs an
 *  answer. In the product it is the browser's own; here it stands in the
 *  corner of the app. */

function Sys({ glyph, label, onClick }: { glyph: Glyph; label: string; onClick: () => void }) {
  return (
    <Tooltip label={label}>
      <button type="button" aria-label={label} onClick={onClick} className="rb-hit-exempt grid size-[20px] place-items-center text-[var(--color-grey-700)]"><Icon as={glyph} size={12} /></button>
    </Tooltip>
  );
}

function Dev({ on, name, glyph, offGlyph, onClick }: { on: boolean; name: string; glyph: Glyph; offGlyph: Glyph; onClick: () => void }) {
  const label = on ? `${name} on. Turn it off` : `${name} off. Turn it on`;
  return (
    <Tooltip label={label}>
      <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} className={BREATHE_BUTTON + ' relative size-[32px] ' + (on ? 'text-[var(--color-green-700)]' : 'text-[var(--color-red-600)]')}>
        <span aria-hidden className={BREATHE_SURFACE + ' ' + (on ? 'bg-[var(--surface-success-subtle)]' : 'bg-[var(--surface-error-subtle)]')} />
        <span className="relative flex"><Icon as={on ? glyph : offGlyph} size={16} /></span>
      </button>
    </Tooltip>
  );
}

export function SalonFloat({ l, className, style, onShut }: { l: Live; className: string; style: CSSProperties; onShut: () => void }) {
  const { h } = l;
  const [flipped, setFlipped] = useState(false);
  const large = flipped && Boolean(l.sharing);
  /* Between two people speaking, the last one keeps it. */
  const [spoke, setSpoke] = useState(h.host);
  if (l.talking && l.talking !== spoke) setSpoke(l.talking);
  const who = h.on.includes(spoke) ? spoke : h.on.find((n) => n !== ME) ?? ME;
  const knock = helps(h) ? l.knocks?.[0] : undefined;
  /* A raised hand comes and goes. Someone at the door waits for an answer. */
  const up = l.hands?.[0];
  const [told, setTold] = useState<string | undefined>();
  useEffect(() => {
    if (!up) return undefined;
    const t = window.setTimeout(() => setTold(up), 6000);
    return () => window.clearTimeout(t);
  }, [up]);
  const hand = up && up !== told ? up : undefined;
  const note = Boolean(knock || hand);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 296, h: 204 });
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const eye = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    eye.observe(el);
    return () => eye.disconnect();
  }, []);
  const all = { left: 0, top: 0, width: box.w, height: box.h, zIndex: 1, borderRadius: 12 };
  const spot = { left: box.w - 104, top: 8, width: 96, height: 54, borderRadius: 8 };
  const small = { ...spot, zIndex: 3 };
  const { avatar } = personOf(who);
  const cam = Boolean(avatar) && camOn(l, who);
  const name = who === ME ? 'You' : firstOf(who);
  const swap = large ? 'Show who is speaking large' : 'Show your screen large';
  const layer = 'salon-glide absolute overflow-hidden bg-[var(--surface-primary-subtle)] ';
  const back = () => houseOpen.set(true);
  return createPortal(
    <section
      aria-label={`${h.meet ? 'Your call' : 'The salon'}, in a window that stays on top`}
      data-component="salon-float"
      style={style}
      className={'app-root salon-call flex h-[300px] w-[320px] flex-col overflow-hidden rounded-[12px] border border-[var(--border-neutral-subtle)] !bg-[var(--surface-neutral-default)] text-[var(--text-default-heading)] shadow-[0_8px_32px_0_rgba(0,0,0,0.24)] ' + className}
    >
      <div className={'flex h-[28px] shrink-0 items-center gap-[4px] bg-[var(--color-grey-100)] pl-[12px] pr-[8px] text-[var(--color-grey-600)] ' + BODY_6B}>
        <span className="flex-1">relethe.com</span>
        <Sys glyph={ArrowExpandRoundIcon} label="Back to the call" onClick={back} />
        <Sys glyph={Cancel01Icon} label="Close this window" onClick={onShut} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-[12px]">
        <div ref={stage} className="relative z-[1] min-h-0 flex-1 overflow-hidden rounded-[12px] bg-[var(--surface-primary-subtle)]">
          <div className={layer} style={large ? small : all}>
            {cam ? <CameraPicture n={who} upright={Boolean(h.phones?.includes(who))} /> : (
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <Avatar name={avatar} person={who} size={large ? 'sm' : 'xl'} />
                {!large && (
                  <>
                    <span className={'mt-[8px] ' + TITLE_5}>{name}</span>
                    <span className={'flex items-center gap-[4px] text-[var(--color-grey-600)] ' + BODY_6B}>{l.talking === who && <VoiceBars />}{h.meet ? '' : who === h.host ? 'Host' : h.co.includes(who) ? 'Co-host' : 'Attendee'}</span>
                  </>
                )}
              </span>
            )}
            {cam && !large && (
              <span className="absolute bottom-[8px] left-[8px] flex">
                <GlassTag>
                  <span className="flex items-center gap-[6px]">
                    {l.talking === who && <span className="flex [&>*]:text-[var(--text-neutral-heading)]"><VoiceBars /></span>}
                    {name}
                    {!micOn(l, who) && <Icon as={MicOffIcon} size={12} />}
                  </span>
                </GlassTag>
              </span>
            )}
          </div>
          {l.sharing && (
            <>
              <div className={layer} style={large ? all : small}>
                <SharedBook meet={Boolean(l.h.meet)} whose="Your" />
                {large && <span className="absolute bottom-[8px] left-[8px] flex"><GlassTag>Your screen</GlassTag></span>}
              </div>
              <span className="absolute z-[4] flex" style={spot}>
                <button type="button" aria-label={swap} title={swap} onClick={() => setFlipped(!flipped)} className="rb-hit-exempt size-full rounded-[8px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--border-primary-default)]" />
              </span>
            </>
          )}
        </div>
        <div role="status" className="shrink-0 overflow-hidden transition-[height] duration-[320ms] motion-reduce:transition-none" style={{ height: note ? 56 : 12, marginTop: -12 }}>
          {note && (
            <div className={'salon-banner flex h-[56px] items-center gap-[6px] rounded-b-[12px] bg-[var(--surface-primary-subtle)] px-[8px] pl-[12px] pt-[12px] ' + BODY_5A}>
              {knock ? (
                <>
                  <p className="min-w-0 flex-1 truncate"><span className="text-[var(--text-primary-default)]">{knock}</span> is waiting.</p>
                  <Button size="row" tone="on-color" onClick={() => answerKnock(knock, false)}>NOT NOW</Button>
                  <Button size="row" onClick={() => answerKnock(knock, true)}>LET IN</Button>
                </>
              ) : hand && (
                <>
                  <span aria-hidden className="text-[18px] leading-[20px]">✋</span>
                  <p className="min-w-0 flex-1 truncate"><span className="text-[var(--text-primary-default)]">{firstOf(hand)}</span> has a hand up.</p>
                </>
              )}
            </div>
          )}
        </div>
        <div className="mt-[12px] flex shrink-0 items-center gap-[8px]">
          <Dev on={l.mic} name="Mic" glyph={MicOnIcon} offGlyph={MicOffIcon} onClick={toggleMic} />
          <Dev on={l.cam} name="Camera" glyph={VideoOnIcon} offGlyph={VideoOffIcon} onClick={toggleCam} />
          <span className="flex-1" />
          {l.sharing && <Button tone="subtle" onClick={toggleShare}>STOP</Button>}
          <Button onClick={back}>BACK TO CALL</Button>
        </div>
      </div>
    </section>,
    document.body,
  );
}
