import type { StepProps } from './kycData';
import { SOCIAL_FIELDS } from '../../constants/kyc';
import { FieldGroup, SettingsList, SocialRow } from '../../ds';
import { GlobalIcon, Linkedin02Icon, SubstackIcon, XTwitterIcon } from '../../../assets/system-icons';
import { Em, Step } from './kycKit';

const GLYPH = { linkedin: Linkedin02Icon, twitter: XTwitterIcon, website: GlobalIcon, substack: SubstackIcon } as const;

/** Step 8. Edit Profile's social links, in the same rows. */
export function Step8Socials({ data, updateData }: StepProps) {
  return (
    <Step heading={<>Let others <Em>find you.</Em></>} body="Shown on your match profile.">
      <FieldGroup label="Social links" note="Optional">
        <SettingsList>
          {SOCIAL_FIELDS.map((f, i) => (
            <SocialRow
              key={f.key}
              label={f.label}
              glyph={GLYPH[f.key]}
              placeholder={f.placeholder}
              value={data.socials[f.key]}
              onChange={(v) => updateData({ socials: { ...data.socials, [f.key]: v } })}
              last={i === SOCIAL_FIELDS.length - 1}
            />
          ))}
        </SettingsList>
      </FieldGroup>
    </Step>
  );
}
