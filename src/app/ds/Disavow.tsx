import { useState } from 'react';
import { Chip } from './Chip';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * DISAVOW — what an options menu's Disavow row opens (audit item 21).
 *
 * A disavowal is not a block: it tells Relethe never to suggest this person
 * again and WHY, and `matches / disavowed` reads the why back ("You disavowed
 * Jeremy because of inappropriate comment and sharing spam messages"). So it
 * asks: the confirm card with the reasons as choice chips, at least one
 * before DISAVOW wakes. Retracting it later, from that page, is one click and
 * a "Are you sure?".
 */
const DISAVOW_REASONS = [
  'Inappropriate comment',
  'Sharing spam messages',
  'Harassment',
  'Unsolicited promotions',
  'Misleading profile',
  'Fake endorsements',
  'Didn’t show up',
] as const;

export function DisavowDialog({
  name,
  handle,
  onConfirm,
  onCancel,
}: {
  name: string;
  handle: string;
  onConfirm: (reasons: string[]) => void;
  onCancel: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const first = name.split(' ')[0];
  return (
    <ConfirmDialog
      open
      title={`Disavow ${handle}?`}
      body={`Relethe won’t suggest ${first} to you again. Tell us what happened, so your matches learn from it. You can retract this later.`}
      action="DISAVOW"
      disabled={picked.length === 0}
      onConfirm={() => onConfirm(picked)}
      onCancel={onCancel}
    >
      <div role="group" aria-label="What happened" className="flex flex-wrap gap-[8px]">
        {DISAVOW_REASONS.map((r) => (
          <Chip
            key={r}
            size="sm"
            type="choice"
            active={picked.includes(r)}
            onClick={() => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}
          >
            {r}
          </Chip>
        ))}
      </div>
    </ConfirmDialog>
  );
}
