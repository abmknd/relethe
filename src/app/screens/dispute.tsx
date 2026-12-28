import { useState } from 'react';
import { Button, ButtonText, EmptyState, FieldGroup, Modal, SettingsBar, SettingsField } from '../ds';
import { SuccessFlutter } from '../../assets/spot-illustrations';
import { ChoiceRows, Em, Step } from '../components/kyc/kycKit';
import { reported } from './dmStore';
import { disputeMiss } from './missedStore';
import { firstOf } from './roomsStore';
import { COMPLAINTS } from './supportData';

/**
 * TELLING RELETHE SOMETHING WENT WRONG with a match (2026-12-28), in the review's own
 * parts. Two things, never mixed:
 *
 * `miss`    a missed call that shouldn't count against you. A person decides, and the
 *           answer comes in your messages. It counts until then.
 * `person`  how they behaved: Support's Report an account, with who it is filled in. They
 *           are never told, so nothing about it shows in your messages.
 */
const ELSE = 'Something else';
const MISSED = ['I was in the call', 'I couldn’t get in', 'I had moved or cancelled it', ELSE];
const PERSON = COMPLAINTS.find((c) => c.id === 'k2')?.pick?.opts ?? [];

export function Dispute({ name, about, onClose }: { name: string; about: 'miss' | 'person'; onClose: (sent: boolean) => void }) {
  const first = firstOf(name);
  const miss = about === 'miss';
  const [why, setWhy] = useState<string | null>(null);
  const [words, setWords] = useState('');
  const [sent, setSent] = useState(false);
  const title = miss ? 'Dispute missed call' : `Report ${first}`;
  /* "Something else" on its own tells us nothing. */
  const ready = why !== null && (why !== ELSE || words.trim() !== '');

  return (
    <Modal open width={480} onClose={() => onClose(sent)} label={title}>
      <div data-component="dispute" className="flex w-full flex-col">
        {sent ? (
          <EmptyState
            kind="success"
            art={SuccessFlutter}
            bleed
            title={miss ? 'Thanks for telling us!' : 'Thanks for reporting!'}
            body={miss ? 'We’ll look at the call and answer within a day, here in your messages.' : `A person reads it today. ${first} won’t be told it was you.`}
            action="DONE"
            onAction={() => onClose(true)}
          />
        ) : (
          <>
            <SettingsBar title={title} />
            <div className="flex flex-col pt-[16px]">
              <Step
                heading={<>What <Em>happened?</Em></>}
                body={miss ? 'A person looks at it. The missed call counts until they decide.' : `This goes straight to a person. ${first} won’t be told it was you.`}
              >
                <ChoiceRows one rows={(miss ? MISSED : PERSON).map((o) => ({ label: o, on: why === o, onToggle: () => setWhy(o) }))} />
                <FieldGroup label={why === ELSE ? 'Tell us what happened' : 'Anything else we should know?'} htmlFor="dispute-words">
                  <SettingsField id="dispute-words" rows={80} value={words} onChange={(v) => setWords(v.slice(0, 500))} placeholder="In your own words..." />
                </FieldGroup>
              </Step>
            </div>
            <div className="flex w-full shrink-0 items-center justify-end gap-[16px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
              <ButtonText color="black" onClick={() => onClose(false)}>Cancel</ButtonText>
              <Button
                tone="fill"
                disabled={!ready}
                onClick={() => {
                  if (miss) disputeMiss(name);
                  else reported.set((all) => [...all, name]);
                  setSent(true);
                }}
              >
                SEND
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
