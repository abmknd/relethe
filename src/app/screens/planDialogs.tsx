import { useState } from 'react';
import { Button, ConfirmDialog, DiscardDialog, FieldGroup, Modal, ModalForm, SettingsBar, SettingsField, useLeave } from '../ds';
import { BASIC_INCLUDES, FEATURES, PLAN } from './subscriptionData';

/** What Plus has and Basic does not, in the plan cards' own words. */
const LOST = FEATURES.slice(BASIC_INCLUDES).map((f, i) => (i === 0 ? f.t : f.t.toLowerCase()));

/**
 * LEAVING PLUS: `cancel` stops the plan, `switch` moves to Basic. Both land on
 * the same day and lose the same things, so both say when and what.
 */
export function LeavePlusDialog({ kind, onConfirm, onCancel }: {
  kind: 'cancel' | 'switch';
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const what = `${LOST.slice(0, -1).join(', ')} and ${LOST[LOST.length - 1]}`;
  return (
    <ConfirmDialog
      open
      title={kind === 'cancel' ? 'Cancel Plus?' : 'Switch to Basic?'}
      body={`You keep everything until ${PLAN.renews}, and you won’t be charged again. After that you’re on Basic, without ${what}. Your matches and messages stay.`}
      action={kind === 'cancel' ? 'CANCEL PLUS' : 'SWITCH TO BASIC'}
      cancel="KEEP PLUS"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

export type Card = { network: string; ending: string; expires: string };

const digits = (s: string) => s.replace(/\D/g, '');
const networkOf = (n: string) =>
  n.startsWith('4') ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTERCARD' : /^3[47]/.test(n) ? 'AMEX' : 'CARD';

/** UPDATE, on the card on file. Only the last four digits and the date are
 *  kept, in this tab; the live build hands the number to the payment provider. */
export function CardModal({ onSave, onClose }: { onSave: (c: Card) => void; onClose: () => void }) {
  const [number, setNumber] = useState('');
  const [expires, setExpires] = useState('');
  const [cvc, setCvc] = useState('');
  const n = digits(number);
  const month = Number(digits(expires).slice(0, 2));
  const ready = n.length >= 14 && digits(expires).length === 4 && month >= 1 && month <= 12 && digits(cvc).length >= 3;
  const guard = useLeave(Boolean(number || expires || cvc), onClose);
  return (
    <Modal open onClose={guard.leave} label="Update your card" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Update your card"
        onBack={guard.leave}
        action={
          <Button
            tone="fill"
            disabled={!ready}
            onClick={() => onSave({ network: networkOf(n), ending: `Ending in ${n.slice(-4)}`, expires: `Expires ${expires}` })}
          >
            SAVE
          </Button>
        }
      />
      <ModalForm>
        <FieldGroup label="Card number" htmlFor="card-number">
          <SettingsField
            id="card-number"
            value={number}
            onChange={(v) => setNumber(digits(v).slice(0, 19).replace(/(.{4})(?=.)/g, '$1 '))}
            placeholder="1234 5678 9012 3456"
          />
        </FieldGroup>
        <div className="grid grid-cols-2 gap-[12px]">
          <FieldGroup label="Expires" htmlFor="card-expires">
            <SettingsField
              id="card-expires"
              value={expires}
              onChange={(v) => {
                const d = digits(v).slice(0, 4);
                setExpires(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
              }}
              placeholder="MM/YY"
            />
          </FieldGroup>
          <FieldGroup label="Security code" htmlFor="card-cvc">
            <SettingsField id="card-cvc" value={cvc} onChange={(v) => setCvc(digits(v).slice(0, 4))} placeholder="CVC" />
          </FieldGroup>
        </div>
      </ModalForm>
    </Modal>
  );
}
