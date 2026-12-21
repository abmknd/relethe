import { ConfirmDialog } from './ConfirmDialog';
import type { Leave } from './useLeave';

/**
 * DISCARD DIALOG: the one card every form shows when you leave it with
 * something typed. The title names what is lost, KEEP EDITING is the way back.
 */
export function DiscardDialog({
  guard,
  title = 'Leave without saving?',
  body = 'Your changes will be lost.',
  action = 'DISCARD',
}: {
  guard: Leave;
  title?: string;
  body?: string;
  action?: string;
}) {
  return (
    <ConfirmDialog
      open={guard.asking}
      tone="danger"
      title={title}
      body={body}
      action={action}
      cancel="KEEP EDITING"
      onConfirm={guard.go}
      onCancel={guard.stay}
    />
  );
}
