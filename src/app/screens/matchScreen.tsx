import { useEffect, useRef } from 'react';
import { Avatar, FieldCancel, TITLE_3 } from '../ds';
import { personOf } from './roomsSeed';
import { firstOf, type Live } from './roomsStore';
import { Caption } from './callPageParts';
import { SharedBook } from './salonStage';

const BAR = 56;
const WIDE = 16 / 9;

/** THEIR SCREEN, EXPANDED: over the call, as large as the window allows, with
 *  the caption under the page, never on it. Upright
 *  phones turn it on its side. The cross, Escape or a press outside shrinks it. */
export function MatchScreen({ l, vw, onClose }: { l: Live; vw: number; onClose: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const vh = window.innerHeight;
  const who = l.h.host;
  const whose = `${firstOf(who)}’s`;
  const phone = vw < 740;
  const turn = phone && vh > vw;
  const side = vw < 1000 ? 20 : 48;
  const w = turn ? Math.min(vh - BAR, vw * WIDE) : Math.min(vw - 2 * side, (vh - 40 - 72 - BAR) * WIDE);
  const h = w / WIDE;

  useEffect(() => {
    const el = card.current;
    const buttons = () => [...(el?.querySelectorAll<HTMLElement>('button') ?? [])];
    buttons().at(-1)?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === 'Tab') {
        const all = buttons();
        const i = all.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
      }
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      document.querySelector<HTMLElement>('[data-expand]')?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-[40] bg-[var(--surface-neutral-deep)]/20 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-label={`${whose} screen`}
        className={'absolute flex overflow-hidden bg-[var(--surface-neutral-default)] ' + (turn ? 'left-1/2 top-1/2 flex-row-reverse items-center' : 'flex-col rounded-[20px] shadow-[0_8px_32px_0_rgba(0,0,0,0.24)]')}
        style={turn ? { width: vh, height: vw, transform: 'translate(-50%, -50%) rotate(90deg)' } : { left: (vw - w) / 2, top: 40 + Math.max(0, (vh - 40 - 72 - BAR - h) / 2), width: w, height: BAR + h }}
      >
        <div className={'flex shrink-0 items-center gap-[12px] ' + (turn ? 'h-full flex-col py-[12px]' : 'px-[20px]')} style={turn ? { width: BAR } : { height: BAR }}>
          <span className={'flex rounded-full transition-shadow duration-300 ' + (l.talking === who ? 'shadow-[0_0_0_2px_var(--color-white),0_0_0_4px_var(--color-yellow-400)]' : '')}>
            <Avatar name={personOf(who).avatar} person={who} size="sm" />
          </span>
          {turn ? <span className="flex-1" /> : <h2 className={'min-w-0 flex-1 truncate text-[var(--text-default-heading)] ' + TITLE_3}>{whose} screen</h2>}
          <span className="flex p-[4px]"><FieldCancel label={`Shrink ${whose} screen`} onClick={onClose} /></span>
        </div>
        <div className={'relative shrink-0 overflow-hidden ' + (turn ? 'm-auto' : '')} style={{ width: w, height: h }}><SharedBook meet whose={whose} /></div>
        {turn && <div className="pointer-events-none absolute inset-x-[56px] bottom-[10px] grid place-items-center"><Caption l={l} width={w} phone /></div>}
      </div>
      {!turn && <div className="pointer-events-none absolute inset-x-[16px] bottom-[16px] grid place-items-center"><Caption l={l} width={Math.min(720, vw - 32)} phone={phone} /></div>}
    </div>
  );
}
