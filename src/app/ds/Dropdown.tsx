import { useId, useRef, useState } from 'react';
import { ArrowDown01SharpIcon } from '../../assets/system-icons';
import { ButtonText } from './Button';
import { PanelDropdown } from './PanelDropdown';
import { Icon } from './Icon';
import { useDismiss } from './useDismiss';
import { BODY_5A } from './type';

/**
 * DROPDOWN BUTTON — a choice among a few options, shown as the blue Button
 * Text that read-backs and panel feet use ("Goals >"), named for the option
 * that is chosen, with its chevron pointing DOWN (it turns up while open).
 * Replaces a segmented tab switch in a title row, where three or four tabs
 * do not fit the 432 center column or the 320 panel (owner, 2026-12-16).
 *
 * The list is a `PanelDropdown`, the chosen row carrying the tick. It hangs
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

  useDismiss(open, () => setOpen(false), wrap);

  return (
    <div ref={wrap} className="relative flex" aria-label={label} role="group">
      <ButtonText trail={ArrowDown01SharpIcon} turned={open} expanded={open} onClick={() => setOpen((o) => !o)}>
        {current.label}
      </ButtonText>
      {open && (
        <PanelDropdown
          id={id}
          label={label}
          width={168}
          rows={items.map((i) => ({ label: i.label, checked: i.key === value, onSelect: () => onPick(i.key) }))}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

const BLUE_DOT = 'bg-[var(--icons-primary-default)]';

/**
 * MODE DROPDOWN: a choice shown as a 4 dot in its own colour, its name in
 * heading ink and the chevron. The open list marks the same choice with the
 * same dot, never a tick. Conversational and Questionnaire on the
 * Synthesizer, and every title row on the Rooms pages (owner, 2026-12-23).
 */
export function ModeDropdown<K extends string>({ items, value, onPick, label, place = 'below', width = 168 }: {
  items: { key: K; label: string; dot?: string }[];
  value: K;
  onPick: (k: K) => void;
  label: string;
  place?: 'below' | 'above';
  width?: number;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = items.find((i) => i.key === value) ?? items[0];
  useDismiss(open, () => setOpen(false), wrap);
  return (
    <div ref={wrap} className="relative flex">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className={'flex items-center gap-[6px] text-[var(--text-default-heading)] ' + BODY_5A}
      >
        <span aria-hidden className={'size-[4px] rounded-full ' + (current.dot ?? BLUE_DOT)} />
        {current.label}
        <span className={'flex text-[var(--icons-neutral-default)] transition-transform duration-200 ' + (open ? 'rotate-180' : '')}>
          <Icon as={ArrowDown01SharpIcon} size={16} />
        </span>
      </button>
      {open && (
        <PanelDropdown
          id={id}
          label={label}
          place={place}
          width={width}
          rows={items.map((i) => ({ label: i.label, checked: i.key === value, dot: i.dot ?? BLUE_DOT, onSelect: () => onPick(i.key) }))}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
