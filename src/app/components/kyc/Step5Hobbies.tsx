import { useState } from 'react';
import type { StepProps } from './kycData';
import { HOBBIES } from '../../constants/kyc';
import { BadgeButton, FieldGroup, SettingsField } from '../../ds';
import { PlusSignIcon } from '../../../assets/system-icons';
import { Choices, Em, Step } from './kycKit';

export function Step5Hobbies({ data, updateData }: StepProps) {
  const [custom, setCustom] = useState('');

  const toggle = (hobby: string) => {
    const next = new Set(data.hobbies);
    if (!next.delete(hobby)) next.add(hobby);
    updateData({ hobbies: next });
  };

  /* What you added joins the others, so it comes off the same way. Kept for
     this visit even when it is off, or a tap would make it vanish. */
  const [added, setAdded] = useState(() => [...data.hobbies].filter((h) => !(HOBBIES as readonly string[]).includes(h)));
  const all: string[] = [...HOBBIES, ...added];

  const add = () => {
    const word = custom.trim();
    if (!word) return;
    /* "coffee" is the Coffee already here. */
    const known = all.find((h) => h.toLowerCase() === word.toLowerCase());
    if (!known) setAdded((a) => [...a, word]);
    updateData({ hobbies: new Set(data.hobbies).add(known ?? word) });
    setCustom('');
  };

  return (
    <Step heading={<>What are you <Em>into?</Em></>}>
      <FieldGroup label="Your interests" note={`${data.hobbies.size} selected`}>
        <Choices options={all} isOn={(h) => data.hobbies.has(h)} onToggle={toggle} />
      </FieldGroup>
      <FieldGroup label="Something else" htmlFor="kyc-hobby">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <SettingsField
            id="kyc-hobby"
            value={custom}
            onChange={setCustom}
            placeholder="Add yours..."
            action={<BadgeButton label="Add this interest" glyph={PlusSignIcon} glyphSize={12} onClick={add} />}
          />
        </form>
      </FieldGroup>
    </Step>
  );
}
