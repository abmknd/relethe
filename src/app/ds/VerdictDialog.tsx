import type { ReactNode } from 'react';
import { Gavel } from '../../assets/spot-illustrations';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * VERDICT — what follows a yes on a confirmation that JUDGES someone: disavow,
 * retract, un-endorse, revoke, report, block (owner, 2026-12-21). The gavel
 * comes down, one line says what now stands, and DONE closes it. The question
 * before it carries no illustration: the mark belongs to the answer.
 */
export function VerdictDialog({ title, body, onClose }: { title: ReactNode; body: ReactNode; onClose: () => void }) {
  return (
    <ConfirmDialog
      open
      art={<Gavel size={150} />}
      centred
      title={title}
      body={body}
      action="DONE"
      cancel={null}
      onConfirm={onClose}
      onCancel={onClose}
    />
  );
}
