import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontalCircle01Icon, PlusSignIcon } from '../../assets/system-icons';
import { BadgeButton } from './BadgeButton';
import { Icon } from './Icon';
import { PanelDropdown, type PanelRow } from './PanelDropdown';
import { Tooltip } from './Tooltip';
import { useDismiss } from './useDismiss';

/**
 * OPTIONS MENU — a title bar's 3-dots and what it opens (audit item 19).
 *
 * Every `more-options` in a page bar, a panel bar or a list row opened
 * nothing. This is the one trigger they all place: the 16 dots, a tooltip,
 * and a `PanelDropdown` hanging under it, right edges aligned.
 *
 * A row with no glyph of its own shows `plus-sign`: the owner draws the
 * missing icons, and the list of them lives in the Rebrand Tracker (4e).
 */
export function OptionsMenu({ label, rows, badge = false, float = false }: {
  label: string;
  rows: PanelRow[];
  /** The 32 outline Badge Button, first in a card's row of actions, as on a
   *  profile. `subtle` is the Blue 50 one a panel's list row has. */
  badge?: boolean | 'subtle';
  /** The menu hangs over the page rather than in it, so a list that scrolls
   *  (a See all) can't cut it. It opens upward when the window ends first. */
  float?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ right: number; top?: number; bottom?: number }>({ right: 0 });
  useDismiss(open, () => setOpen(false), float ? menu : wrap, wrap);
  const toggle = () => {
    const r = wrap.current?.getBoundingClientRect();
    if (float && r) {
      const up = window.innerHeight - r.bottom < rows.length * 42 + 32;
      setAt({ right: window.innerWidth - r.right, ...(up ? { bottom: window.innerHeight - r.top } : { top: r.bottom }) });
    }
    setOpen((o) => !o);
  };
  const list = open && (
    <PanelDropdown
      id={id}
      menuRef={menu}
      place={float && at.bottom !== undefined ? 'above' : 'below'}
      label={label}
      rows={rows.map((r) => ({ ...r, glyph: r.glyph ?? PlusSignIcon }))}
      onClose={() => setOpen(false)}
    />
  );
  return (
    <div ref={wrap} className="relative flex shrink-0">
      {badge ? (
        <BadgeButton label={label} glyph={MoreHorizontalCircle01Icon} tone={badge === 'subtle' ? 'subtle' : 'outline'} onClick={toggle} />
      ) : (
      <Tooltip label="More">
        <button
          type="button"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={toggle}
          className="flex shrink-0 items-center justify-center rounded-full text-[var(--icons-neutral-default)]"
        >
          <Icon as={MoreHorizontalCircle01Icon} size={16} />
        </button>
      </Tooltip>
      )}
      {float ? list && createPortal(
        /* The presses stay here: a modal reads one outside its card as Close. */
        <div className="app-root fixed z-[110] h-0 !bg-transparent" style={at} onMouseDown={(e) => e.stopPropagation()}>{list}</div>,
        document.body,
      ) : list}
    </div>
  );
}
