import type { StepProps } from './kycData';
import { WHERE_ANYWHERE, WHERE_OPTIONS, WHO_OPTIONS } from '../../constants/kyc';
import { FieldGroup } from '../../ds';
import { ChoiceRows, Choices, Em, Step } from './kycKit';

const ANYWHERE = WHERE_OPTIONS.indexOf(WHERE_ANYWHERE);

/** Step 4. Who, then where. */
export function Step4MeetKind({ data, updateData }: StepProps) {
  const toggleWho = (index: number) => {
    const next = new Set(data.meetWho);
    if (!next.delete(index)) next.add(index);
    updateData({ meetWho: next });
  };
  /* "Anywhere" and a region cannot both be true, so picking one lets the
     other go. */
  const toggleWhere = (index: number) => {
    const next = new Set(data.meetWhere);
    if (!next.delete(index)) {
      if (index === ANYWHERE) next.clear();
      else next.delete(ANYWHERE);
      next.add(index);
    }
    updateData({ meetWhere: next });
  };

  return (
    <Step heading={<>I want to meet people <Em>who…</Em></>}>
      <FieldGroup label="Who they are" note={`${data.meetWho.size} selected`}>
        <ChoiceRows
          rows={WHO_OPTIONS.map((label, i) => ({ label, on: data.meetWho.has(i), onToggle: () => toggleWho(i) }))}
        />
      </FieldGroup>
      <FieldGroup label="Where they are based" note={`${data.meetWhere.size} selected`}>
        <Choices options={WHERE_OPTIONS} isOn={(_, i) => data.meetWhere.has(i)} onToggle={(_, i) => toggleWhere(i)} />
      </FieldGroup>
    </Step>
  );
}
