import { Button, ConfirmDialog, DiscardDialog, Modal, ModalForm, SettingsBar, useLeave } from '../ds';
import { CardFields } from './cardFields';
import { useCard } from './useCard';
import type { Card } from './cardNumber';
import { BASIC_INCLUDES, FEATURES } from './subscriptionData';

/** What Plus has and Basic does not, in the plan cards' own words. */
const LOST = FEATURES.slice(BASIC_INCLUDES).map((f, i) => (i === 0 ? f.t : f.t.toLowerCase()));

/**
 * LEAVING PLUS: `cancel` stops the plan, `switch` moves to Basic. Both land on
 * the same day and lose the same things, so both say when and what.
 */
export function LeavePlusDialog({ kind, until, onConfirm, onCancel }: {
  kind: 'cancel' | 'switch';
  /** The day it renews, which becomes the day it ends. */
  until: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const what = `${LOST.slice(0, -1).join(', ')} and ${LOST[LOST.length - 1]}`;
  return (
    <ConfirmDialog
      open
      title={kind === 'cancel' ? 'Cancel Plus?' : 'Switch to Basic?'}
      body={`You keep everything until ${until}, and you won’t be charged again. After that you’re on Basic, with up to 5 meetings a week and without ${what}. Your matches and messages stay.`}
      action={kind === 'cancel' ? 'CANCEL PLUS' : 'SWITCH TO BASIC'}
      cancel="KEEP PLUS"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

/** UPDATE, on the card on file. Only the last four digits and the date are
 *  kept, in this tab; the live build hands the number to the payment provider. */
export function CardModal({ onSave, onClose }: { onSave: (c: Card) => void; onClose: () => void }) {
  const card = useCard();
  const guard = useLeave(card.typed, onClose);
  return (
    <Modal open onClose={guard.leave} label="Update your card" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Update your card"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={!card.ready}
            onClick={() => onSave(card.card)}
          >
            SAVE
          </Button>
        }
      />
      <ModalForm>
        <CardFields card={card} />
      </ModalForm>
    </Modal>
  );
}
