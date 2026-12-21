import { useState } from 'react';
import { BODY_4A, Check, ConfirmDialog } from '../ds';
import { passed } from './passing';

/** "Pass on Iris?", for Suggested's PASS and a flash intro's dismiss. */
export function PassDialog({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  const [never, setNever] = useState(false);
  const first = name.split(' ')[0];
  return (
    <ConfirmDialog
      open
      title={`Pass on ${first}?`}
      body={`You won’t be suggested ${first} again. They’re never told.`}
      action="PASS"
      onConfirm={() => {
        passed(never);
        onConfirm();
      }}
      onCancel={onCancel}
    >
      <label className={'flex cursor-pointer items-center gap-[8px] text-[var(--text-default-body)] ' + BODY_4A}>
        <Check checked={never} onChange={setNever} />
        Don’t ask me again
      </label>
    </ConfirmDialog>
  );
}
