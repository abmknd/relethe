import { useRef, useState } from 'react';
import { Delete02Icon, Image02Icon } from '../../assets/system-icons';
import { Button } from './Button';
import { PanelDropdown } from './PanelDropdown';
import { useDismiss } from './useDismiss';

/** EDIT AVATAR: the pill at the right of a picture you can change, on your
 *  profile and on a room. It offers a new photo and, if there is one, taking
 *  it away. */
export function EditAvatarButton({ label = 'Your photo', onUpload, onRemove }: {
  /** Names the menu for assistive tech. */
  label?: string;
  onUpload: () => void;
  /** Left out when there is nothing to remove. */
  onRemove?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), box);
  return (
    <div ref={box} className="relative flex">
      <Button tone="subtle" glyph={Image02Icon} onClick={() => setOpen((o) => !o)}>
        EDIT AVATAR
      </Button>
      {open && (
        <PanelDropdown
          label={label}
          onClose={() => setOpen(false)}
          rows={[
            { label: 'Upload a photo', glyph: Image02Icon, onSelect: onUpload },
            ...(onRemove ? [{ label: 'Remove photo', glyph: Delete02Icon, danger: true, onSelect: onRemove }] : []),
          ]}
        />
      )}
    </div>
  );
}
