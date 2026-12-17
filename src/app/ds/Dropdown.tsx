import { useId, useRef, useState } from 'react';
import { ArrowDown01SharpIcon } from '../../assets/system-icons';
import { ButtonText } from './Button';
import { PanelDropdown } from './PanelDropdown';
import { useDismiss } from './useDismiss';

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
