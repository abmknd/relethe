import { useState, type ReactNode } from 'react';
import { Chip } from './Chip';
import { ConfirmDialog } from './ConfirmDialog';
import { SettingsField } from './Settings';
import { VerdictDialog } from './VerdictDialog';

/**
 * DISAVOW — what an options menu's Disavow row opens (audit item 21).
 *
 * A disavowal is not a block: it tells Relethe never to suggest this person
 * again and WHY, and `matches / disavowed` reads the why back ("You disavowed
 * Jeremy because of inappropriate comment and sharing spam messages"). So it
 * asks: the complex confirm with the reasons as choice chips and a field for
 * your own words, one of the two before DISAVOW wakes. A yes is answered by
 * the gavel (`VerdictDialog`), which only DONE closes.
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
  onDone,
}: {
  name: string;
  handle: string;
  /** DISAVOW was pressed. The gavel is still to come. */
  onConfirm: (reasons: string[], words: string) => void;
  onCancel: () => void;
  /** The gavel panel was closed: the caller unmounts this. */
  onDone: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [words, setWords] = useState('');
  const [done, setDone] = useState(false);
  const first = name.split(' ')[0];
  if (done) {
    return (
      <VerdictDialog
        title={`${first} is disavowed`}
        body={`Relethe won’t suggest ${first} to you again. They’re never told it was you. You can retract this under Matches, Disavowed.`}
        onClose={onDone}
      />
    );
  }
  return (
    <ConfirmDialog
      open
      variant="complex"
      title={`Disavow ${handle}?`}
      body={`Relethe won’t suggest ${first} to you again. Tell us what happened, so your matches learn from it. You can retract this later.`}
      action="DISAVOW"
      disabled={picked.length === 0 && !words.trim()}
      onConfirm={() => {
        onConfirm(picked, words.trim());
        setDone(true);
      }}
      onCancel={onCancel}
    >
      <div className="flex flex-col gap-[16px]">
        <div role="group" aria-label="What happened" className="flex flex-wrap gap-[8px]">
          {DISAVOW_REASONS.map((r) => (
            <Chip
              key={r}
              size="md"
              type="choice"
              active={picked.includes(r)}
              onClick={() => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}
            >
              {r}
            </Chip>
          ))}
        </div>
        <SettingsField rows={64} value={words} onChange={setWords} placeholder="In your own words" label="What happened, in your own words" />
      </div>
    </ConfirmDialog>
  );
}

/**
 * RETRACT — taking a disavowal back, from the Disavowed page or from the
 * DISAVOWED button on a profile (audit item 20). The question has no art; the
 * gavel answers it.
 */
export function RetractDialog({
  name,
  who,
  onRetract,
  onClose,
}: {
  name: string;
  /** The name as the sentence sets it, where the page gives it a hover card. */
  who?: ReactNode;
  onRetract: () => void;
  onClose: () => void;
}) {
  const [done, setDone] = useState(false);
  const first = name.split(' ')[0];
  if (done) {
    return (
      <VerdictDialog
        title="Retracted"
        body={`What you flagged about ${first} is gone, and they can be suggested to you again.`}
        onClose={onClose}
      />
    );
  }
  return (
    <ConfirmDialog
      open
      title="Are you sure?"
      body={
        <>
          You’re about to retract what you flagged about{' '}
          {who ?? <span className="font-medium text-[var(--text-default-highlight-blue)]">{name}</span>}.
        </>
      }
      action="I’M SURE"
      cancel="NEVERMIND"
      onConfirm={() => {
        onRetract();
        setDone(true);
      }}
      onCancel={onClose}
    />
  );
}
