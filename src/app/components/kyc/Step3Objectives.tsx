import type { StepProps } from './kycData';
import { MAX_OBJECTIVES, OBJECTIVES } from '../../constants/kyc';
import { ChoiceTile, FieldGroup } from '../../ds';
import binoculars from '../../../assets/goal-icons/binoculars-black.svg';
import box from '../../../assets/goal-icons/box-black.svg';
import connect from '../../../assets/goal-icons/connect-black.svg';
import contacts from '../../../assets/goal-icons/contacts-black.svg';
import house from '../../../assets/goal-icons/house-black.svg';
import human from '../../../assets/goal-icons/human-black.svg';
import lightbulb from '../../../assets/goal-icons/lightbulb-black.svg';
import person from '../../../assets/goal-icons/person-black.svg';
import { Em, Step } from './kycKit';

/** The same picture each of these goals has in Edit goals, where it is there. */
const ICON: Record<(typeof OBJECTIVES)[number], string> = {
  'Build in public': house,
  'Find a cofounder': binoculars,
  'Grow my network': connect,
  'Meet interesting people': human,
  'Get mentored': contacts,
  'Mentor others': person,
  'Explore new fields': box,
  'Share knowledge': lightbulb,
};

/** Step 3. The question Synth / Edit goals asks, so the tiles it asks
 *  it with. */
export function Step3Objectives({ data, updateData }: StepProps) {
  const full = data.objectives.size >= MAX_OBJECTIVES;
  const toggle = (index: number) => {
    const next = new Set(data.objectives);
    if (next.has(index)) next.delete(index);
    else if (!full) next.add(index);
    updateData({ objectives: next });
  };

  return (
    <Step heading={<>What brings you <Em>here?</Em></>} body="This shapes who we introduce you to.">
      <FieldGroup label={`Pick up to ${MAX_OBJECTIVES}`} note={`${data.objectives.size}/${MAX_OBJECTIVES}`}>
        <div className="grid w-full grid-cols-2 gap-[12px]">
          {OBJECTIVES.map((label, index) => (
            <ChoiceTile
              big
              key={label}
              label={label}
              icon={ICON[label]}
              selected={data.objectives.has(index)}
              disabled={full && !data.objectives.has(index)}
              onToggle={() => toggle(index)}
            />
          ))}
        </div>
      </FieldGroup>
    </Step>
  );
}
