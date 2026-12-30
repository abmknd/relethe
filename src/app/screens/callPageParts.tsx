import { useRef, useState, type ReactNode } from 'react';
import { BREATHE_BUTTON, FloatPanel, Icon, SwitchButton, Tooltip, type Glyph, BODY_4A, TITLE_1 } from '../ds';
import { ArrowDown01SharpIcon } from '../../assets/system-icons';
import { firstOf, react, type Live } from './roomsStore';
import { Tool } from './callParts';
import { CALL_LINE } from './callPage';
import { useCue } from './captions';

/** THE PIECES OF A FULL-SCREEN CALL, a salon's or a match's. */

const EMOJI: [string, string][] = [['👏', 'Clap'], ['❤️', 'Love'], ['😂', 'Laugh'], ['🔥', 'Fire'], ['🤔', 'Thinking']];

/** A bare 20 chevron: minimise, and close the panel. */
export function Fold({ label, tip, onClick }: { label: string; tip: string; onClick: () => void }) {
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

export function Emojis({ done }: { done: () => void }) {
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
export function FootPop({ glyph, label, width, pill, children }: { glyph: Glyph; label: string; width: number; pill?: boolean; children: (shut: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  return (
    <>
      <span ref={anchor} className="flex"><Tool glyph={glyph} label={label} on={open} onClick={() => setOpen(!open)} /></span>
      <FloatPanel open={open} onClose={() => setOpen(false)} anchor={anchor} label={label} width={width} align="center" pill={pill}>{children(() => setOpen(false))}</FloatPanel>
    </>
  );
}

export const Switch = ({ name, on, off = false, onChange }: { name: string; on: boolean; off?: boolean; onChange: () => void }) => (
  <label className={CALL_LINE}><span className={'flex-1 ' + (off ? 'text-[var(--text-default-subtle)]' : '')}>{name}</span><SwitchButton label={name} on={on} disabled={off} onChange={onChange} /></label>
);

/** Where the call was, once it is over for you. */
export function Over({ art, title, body, children }: { art?: ReactNode; title: string; body: string; children: ReactNode }) {
  return (
    <div role="status" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[8px] px-[24px] text-center">
      {art && <div className="mb-[8px] flex">{art}</div>}
      <p className={'text-[var(--text-default-heading)] ' + TITLE_1}>{title}</p>
      <p className={'text-[var(--color-grey-600)] ' + BODY_4A}>{body}</p>
      <div className="mt-[16px] flex gap-[8px]">{children}</div>
    </div>
  );
}

/** The line being said: one line, whatever the width. */
export function Caption({ l, width, phone }: { l: Live; width: number; phone: boolean }) {
  const who = l.talking ? firstOf(l.talking) : '';
  const part = useCue(l.line, Math.max(16, Math.min(56, Math.floor((width - (phone ? 32 : 40)) / 8.6) - who.length - 2)));
  if (!l.captions || !l.talking || !part) return null;
  return (
    <p key={l.talking + part} className="salon-said max-w-full truncate rounded-[16px] bg-[var(--color-yellow-100)] px-[20px] py-[8px] text-center text-[16px] font-medium leading-[24px] text-[var(--text-default-heading)] max-[740px]:px-[16px] max-[740px]:py-[6px]">
      <span className="text-[var(--text-primary-default)]">{who}:</span> {part}
    </p>
  );
}

/** The caption's row, under the pictures. It sits midway between them and what is
 *  below. With over 80 clear on both sides it would float, so it stands 32 above
 *  what is below (owner, 2026-12-28). `under`: from this row's foot to the next
 *  thing down. `inset`: how far in the picture it belongs to starts and ends. */
export function Said({ l, width, phone, gutter, rise, under, inset = [0, 0] }: { l: Live; width: number; phone: boolean; gutter: number; rise: number; under: number; inset?: [number, number] }) {
  /* The line's own space inside this row: 16 over it and 8 under, 2 more each on a phone. */
  const [top, foot] = phone ? [18, 10] : [16, 8];
  const adrift = Math.min(top - rise, foot + under - rise) > 80;
  const shift = adrift ? foot + under - 32 : rise;
  if (!l.captions) return <div className="h-[20px] shrink-0" />;
  return (
    <div aria-live="polite" className="salon-ease grid min-h-[64px] shrink-0 place-items-center pb-[8px] pt-[16px]" style={{ paddingLeft: gutter + inset[0], paddingRight: gutter + inset[1], transform: `translateY(${shift}px)` }}>
      <Caption l={l} width={width} phone={phone} />
    </div>
  );
}
