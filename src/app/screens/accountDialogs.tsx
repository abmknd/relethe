import { useState } from 'react';
import { ConfirmDialog, SettingsField } from '../ds';
import { Bin } from '../../assets/spot-illustrations';
import { ME } from './appDemo';

/** The shortest password we take, here and on sign-up. */
const MIN = 8;

/**
 * DELETE ACCOUNT. The one dialog that makes you type: there is no way back,
 * so the button stays shut until your own handle is in the field.
 */
export function DeleteAccountDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  const [typed, setTyped] = useState('');
  const match = typed.trim().toLowerCase().replace(/^@/, '') === ME.handle.slice(1).toLowerCase();
  return (
    <ConfirmDialog
      open
      tone="danger"
      art={<Bin size={120} />}
      title="Delete this for good?"
      body={
        <>
          Your matches, messages, posts and karma go with your account. Once it’s gone, it’s gone. There’s no getting it
          back. Type <span className="text-[var(--text-default-highlight-blue)]">{ME.handle}</span> to confirm.
        </>
      }
      action="DELETE"
      disabled={!match}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <SettingsField value={typed} onChange={setTyped} placeholder={ME.handle} label="Your handle" />
    </ConfirmDialog>
  );
}

/**
 * IT'S REALLY YOU: changing how you sign in is not a yes or no, it is a
 * password. `new` asks for the next one as well.
 */
export function PasswordDialog({
  title,
  body,
  action,
  next = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  action: string;
  next?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const [current, setCurrent] = useState('');
  const [fresh, setFresh] = useState('');
  return (
    <ConfirmDialog
      open
      title={title}
      body={body}
      action={action}
      disabled={!current || (next && fresh.length < MIN)}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <div className="flex flex-col gap-[12px]">
        <SettingsField type="password" value={current} onChange={setCurrent} placeholder="Current password" label="Current password" />
        {next && (
          <SettingsField
            type="password"
            value={fresh}
            onChange={setFresh}
            placeholder={`New password, ${MIN} characters or more`}
            label="New password"
          />
        )}
      </div>
    </ConfirmDialog>
  );
}
