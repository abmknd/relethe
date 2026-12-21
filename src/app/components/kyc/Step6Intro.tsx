import type { StepProps } from './kycData';
import { INTRO_EXAMPLES, INTRO_MAX, INTRO_MIN } from '../../constants/kyc';
import { BODY_4A, FieldGroup, SettingRow, SettingsField, SettingsList, SwitchButton } from '../../ds';
import { UserAccountIcon } from '../../../assets/system-icons';
import { Em, Step } from './kycKit';

export function Step6Intro({ data, updateData }: StepProps) {
  const short = INTRO_MIN - data.intro.trim().length;
  return (
    <Step heading={<>How would you <Em>introduce yourself?</Em></>} body="It’s the first thing your match reads.">
      <FieldGroup
        label="Your intro"
        htmlFor="kyc-intro"
        note={`${data.intro.length}/${INTRO_MAX}`}
        /* CONTINUE is shut until then, so the field says why. */
        hint={short > 0 ? (data.intro ? `${short} more to go.` : `At least ${INTRO_MIN} characters.`) : undefined}
      >
        <SettingsField
          id="kyc-intro"
          rows={116}
          value={data.intro}
          onChange={(v) => updateData({ intro: v.slice(0, INTRO_MAX) })}
          placeholder="I’m a product designer who thinks about the ethics of what we build..."
        />
      </FieldGroup>

      <SettingsList>
        <SettingRow
          glyph={UserAccountIcon}
          tone="blue"
          tile={40}
          title="Make this my profile bio"
          sub="Everyone on Relethe can read it."
          last
          trailing={
            <SwitchButton
              label="Make this my profile bio"
              on={data.bioAsProfile}
              onChange={(on) => updateData({ bioAsProfile: on })}
            />
          }
        />
      </SettingsList>

      <FieldGroup label="Some examples">
        {INTRO_EXAMPLES.map((example) => (
          <p key={example} className={'rounded-[8px] bg-[var(--surface-neutral-subtle)] px-[14px] py-[12px] text-[var(--text-default-body)] ' + BODY_4A}>
            {example}
          </p>
        ))}
      </FieldGroup>
    </Step>
  );
}
