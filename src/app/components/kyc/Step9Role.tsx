import type { StepProps } from './kycData';
import { MEETABLE_ROLE_OPTIONS, ROLE_OPTIONS, ROLE_OTHER_INDEX } from '../../constants/roles';
import { FieldGroup, SettingRow, SettingsField, SettingsList, SwitchButton } from '../../ds';
import { UserMultipleIcon } from '../../../assets/system-icons';
import { Choices, Em, Step } from './kycKit';

/**
 * Step 9. Role FAMILIES, not job titles: see constants/roles.ts for why.
 *
 * "Open to anyone" stands over the roles rather than among them, because it is
 * the answer that makes the list moot: on, the list goes.
 */
export function Step9Role({ data, updateData }: StepProps) {
  const togglePreferred = (index: number) => {
    const next = new Set(data.preferredUserTypes);
    if (!next.delete(index)) next.add(index);
    updateData({ preferredUserTypes: next });
  };

  return (
    <Step heading={<>What best describes <Em>you?</Em></>}>
      <FieldGroup label="I am a" note="Pick one">
        <Choices options={ROLE_OPTIONS} isOn={(_, i) => data.userType === i} onToggle={(_, i) => updateData({ userType: i })} />
        {data.userType === ROLE_OTHER_INDEX && (
          <SettingsField
            label="Your role"
            value={data.roleOther}
            onChange={(v) => updateData({ roleOther: v })}
            placeholder="Drone pilot, midwife, luthier..."
          />
        )}
      </FieldGroup>

      <FieldGroup label="I’d like to meet" note={data.openToAnyone ? 'Everyone' : `${data.preferredUserTypes.size} selected`}>
        <SettingsList>
          <SettingRow
            glyph={UserMultipleIcon}
            tone="blue"
            tile={40}
            title="Open to anyone"
            sub="Common ground decides, not the job title."
            last
            trailing={
              <SwitchButton
                label="Open to anyone"
                on={data.openToAnyone}
                onChange={(on) => updateData({ openToAnyone: on, preferredUserTypes: on ? new Set() : data.preferredUserTypes })}
              />
            }
          />
        </SettingsList>
        {!data.openToAnyone && (
          <div className="pt-[8px]">
            <Choices
              options={MEETABLE_ROLE_OPTIONS}
              isOn={(_, i) => data.preferredUserTypes.has(i)}
              onToggle={(_, i) => togglePreferred(i)}
            />
          </div>
        )}
      </FieldGroup>
    </Step>
  );
}
