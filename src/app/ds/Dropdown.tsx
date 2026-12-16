import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown01SharpIcon, Tick02Icon } from '../../assets/system-icons';
import { ButtonText } from './Button';
import { Icon } from './Icon';
import { BODY_3A } from './type';

/**
 * DROPDOWN BUTTON — a choice among a few options, shown as the blue Button
 * Text that read-backs and panel feet use ("Goals >"), named for the option
 * that is chosen, with its chevron pointing DOWN (it turns up while open).
 * Replaces a segmented tab switch in a title row, where three or four tabs
 * do not fit the 432 center column or the 320 panel (owner, 2026-12-16).
 *
 * The list is the Profile Menu's surface and rows (1124:13067), as the post
 * menu uses: white, 16 radius, Neutral 100 hairline, p-8, rows of px-12
 * py-10 on an 8 radius in Body 3A, the chosen row carrying a tick. It hangs
 * under the button, right edges aligned, and closes on a pick, a press
 * outside, Escape or a scroll.
 */
export function DropdownButton<K extends string>({
  items,
  value,
  onPick,
  label,
}: {
  items: { key: K; label: string }[];
  value: K;
  onPick: (k: K) => void;
  /** What is being chosen, for assistive tech: "Period", "Window". */
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = items.find((i) => i.key === value) ?? items[0];

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const scroll = () => setOpen(false);
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative flex" aria-label={label} role="group">
      <ButtonText trail={ArrowDown01SharpIcon} turned={open} expanded={open} onClick={() => setOpen((o) => !o)}>
        {current.label}
      </ButtonText>
      {open && (
        <div
          id={id}
          role="menu"
          aria-label={label}
          className={
            'absolute right-0 top-[calc(100%+8px)] z-50 flex min-w-[168px] flex-col overflow-hidden ' +
            'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
            'origin-top-right motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
          }
        >
          <div className="flex flex-col gap-[2px] p-[8px]">
            {items.map((i) => {
              const on = i.key === value;
              return (
                <button
                  key={i.key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={on}
                  onClick={() => {
                    onPick(i.key);
                    setOpen(false);
                  }}
                  className={
                    'flex w-full items-center justify-between gap-[10px] rounded-[var(--border-radius-md)] px-[12px] py-[10px] ' +
                    'text-left text-[var(--text-default-heading)] transition-colors hover:bg-[var(--surface-primary-subtle)] ' +
                    BODY_3A
                  }
                >
                  {i.label}
                  {on && (
                    <span className="flex text-[var(--icons-primary-default)]">
                      <Icon as={Tick02Icon} size={20} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
