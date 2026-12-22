import type { StepProps } from './kycData';
import { AVAILABILITY_DAYS, AVAILABILITY_WINDOWS } from '../../constants/kyc';
import { DaylightBand } from '../landing/primitives';
import { FieldGroup } from '../../ds';
import { ChoiceRows, Choices, DayAxis, Em, Step } from './kycKit';

const DAY_LABELS = AVAILABILITY_DAYS.map((d) => d.label);

/**
 * Step 10. The three windows are the input: they carry the hours the matcher
 * reads. The band under them draws the answer in step 2's language.
 */
export function Step10Availability({ data, updateData }: StepProps) {
  const toggleDay = (value: number) => {
    const next = new Set(data.availabilityDays);
    if (!next.delete(value)) next.add(value);
    updateData({ availabilityDays: next });
  };
  const toggleWindow = (key: string) => {
    const next = new Set(data.availabilityWindows);
    if (!next.delete(key)) next.add(key);
    updateData({ availabilityWindows: next });
  };

  const slots = data.availabilityDays.size * data.availabilityWindows.size;
  const chosen = AVAILABILITY_WINDOWS.filter((w) => data.availabilityWindows.has(w.key));

  return (
    <Step heading={<>When are you <Em>free?</Em></>} body="Pick what usually works. You can change it anytime.">
      <FieldGroup label="Days" note={`${data.availabilityDays.size} selected`}>
        <Choices
          options={DAY_LABELS}
          isOn={(_, i) => data.availabilityDays.has(AVAILABILITY_DAYS[i].value)}
          onToggle={(_, i) => toggleDay(AVAILABILITY_DAYS[i].value)}
        />
      </FieldGroup>
      <FieldGroup label="Times" note={`${chosen.length} selected`}>
        <ChoiceRows
          rows={AVAILABILITY_WINDOWS.map((w) => ({
            label: w.label,
            note: w.hint,
            on: data.availabilityWindows.has(w.key),
            onToggle: () => toggleWindow(w.key),
          }))}
        />
      </FieldGroup>
      <FieldGroup label="Your week" note={`${slots} ${slots === 1 ? 'slot' : 'slots'}`}>
        <div className="flex w-full flex-col gap-[8px] rounded-[8px] border border-[var(--border-neutral-default)] p-[16px]">
          <DaylightBand
            windows={chosen.map((w) => [w.startHour, w.endHour] as [number, number])}
            tone="me"
            label={
              chosen.length
                ? `Your day, with ${chosen.map((w) => w.label.toLowerCase()).join(' and ')} marked`
                : 'Your day, with nothing marked yet'
            }
          />
          <DayAxis />
        </div>
      </FieldGroup>
    </Step>
  );
}
