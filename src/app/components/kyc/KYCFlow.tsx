import { useEffect, useState } from 'react';
import { Button, ButtonText, LabelNote, SettingsBar, redErrorToast, } from '../../ds';
import { warmShaders } from '../../../assets/spot-illustrations';
import { SegmentedBar } from '../landing/primitives';
import { emptyKYCData, type KYCData } from './kycData';
import { Step1HowItWorks } from './Step1HowItWorks';
import { Step2Timezone } from './Step2Timezone';
import { Step3Objectives } from './Step3Objectives';
import { Step4MeetKind } from './Step4MeetKind';
import { Step5Hobbies } from './Step5Hobbies';
import { Step6Intro } from './Step6Intro';
import { Step7ProfileImage } from './Step7ProfileImage';
import { Step8Socials } from './Step8Socials';
import { Step9Role } from './Step9Role';
import { Step10Availability } from './Step10Availability';
import { KYCDone } from './KYCDone';
import { KYCPaused } from './KYCPaused';
import { AVAILABILITY_WINDOWS, INTRO_MIN, OBJECTIVES, WHERE_ANYWHERE, WHERE_OPTIONS } from '../../constants/kyc';
import { bridgeRoleTaxonomy, MEETABLE_ROLE_OPTIONS, ROLE_OPTIONS, ROLE_OTHER_INDEX } from '../../constants/roles';
import { getUserProfile, saveUserProfile } from '../../api';

export const TOTAL_STEPS = 10;
export const STEP_DONE = 11;
export const STEP_PAUSED = 12;

/** Each step's name, in the title bar. */
const STEP_TITLE = [
  'Getting started', 'Your timezone', 'Your intent', 'Your match', 'Your texture',
  'Your voice', 'Your profile', 'Your presence', 'Your role', 'Your calendar',
] as const;

/** Steps where the answer is genuinely optional and the flow says so out loud. */
const SKIPPABLE = new Set([7, 8]);

interface KYCFlowProps {
  onComplete?: () => void;
  /** The prototype's walk-through: no account, so finishing saves nothing
   *  and simply hands over to `onComplete`. */
  preview?: boolean;
  /** Who just signed up, for the send-off at the end. */
  firstName?: string;
  onClose?: () => void;
  userId?: string;
  accessToken?: string;
  /** Drive the step from outside (the gallery does). Uncontrolled otherwise. */
  step?: number;
  onStep?: (step: number) => void;
}

/**
 * THE SIGN-UP CARD, without what it stands on (`KYCGround`). The gallery
 * mounts it bare so all twelve screens can be reviewed without auth.
 *
 *     title bar   64    `SettingsBar`: back, the step's name, "2 of 10"
 *     progress          ten segments, one per step
 *     body              the only thing that scrolls
 *     footer      65    a rule, then the quiet action and CONTINUE, on the
 *                       right as every modal has them
 *
 * A FIXED 560 box, the modals' width: bar and footer never move between steps,
 * so CONTINUE stays under the cursor. (Rebuilt on the design system on the
 * owner's word, 2026-12-21; design.md 9.)
 */
export function KYCFlow({ onComplete, onClose, userId, accessToken, step, onStep, preview = false, firstName }: KYCFlowProps) {
  /* The train and the blast-off are both ahead, and both arrive. */
  useEffect(warmShaders, []);
  const [internalStep, setInternalStep] = useState(1);
  const current = step ?? internalStep;
  const go = (n: number) => {
    setInternalStep(n);
    onStep?.(n);
  };

  const [data, setData] = useState<KYCData>(emptyKYCData);
  const updateData = (updates: Partial<KYCData>) => setData((prev) => ({ ...prev, ...updates }));

  const inFlow = current <= TOTAL_STEPS;

  const canAdvance = () => {
    if (current === 2) return !!data.city;
    if (current === 3) return data.objectives.size > 0;
    if (current === 4) return data.meetWho.size + data.meetWhere.size > 0;
    if (current === 6) return data.intro.trim().length >= INTRO_MIN;
    if (current === 9) {
      if (data.userType === null) return false;
      // "Something else" persists AS TYPED, so an empty field would save an
      // empty role and silently drop the user out of role-fit matching.
      if (data.userType === ROLE_OTHER_INDEX && !data.roleOther.trim()) return false;
      return data.openToAnyone || data.preferredUserTypes.size > 0;
    }
    // A user must give at least one day and one time window so they finish
    // onboarding matchable (closes the unmatchable-on-finish gap, L1-S8).
    if (current === 10) return data.availabilityDays.size > 0 && data.availabilityWindows.size > 0;
    return true;
  };

  const goNext = () => {
    if (!canAdvance()) return;
    go(current >= TOTAL_STEPS ? STEP_DONE : current + 1);
  };

  const handleFinish = async () => {
    if (preview) {
      onComplete?.();
      return;
    }
    if (!userId) {
      redErrorToast('Sign in to finish setting up.');
      return;
    }
    try {
      // Pre-fetch the existing profile so we merge KYC data on top instead of
      // wiping fields we don't touch — especially availability, which the
      // backend re-writes from whatever array we send (so [] = delete all).
      let existing: Awaited<ReturnType<typeof getUserProfile>> | null = null;
      try {
        existing = await getUserProfile(userId, accessToken);
      } catch {
        // First-time KYC may have no profile yet — fall through with null.
      }

      const timezone = data.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
      // Availability slots always carry a valid IANA timezone (city labels like
      // "PST (UTC-8)" are not parseable), so the matcher's overlap math works.
      const ianaTimezone = data.zone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const windowByKey = new Map(AVAILABILITY_WINDOWS.map((w) => [w.key, w] as const));
      const availabilitySlots = [...data.availabilityDays].flatMap((dayOfWeek) =>
        [...data.availabilityWindows]
          .map((key) => windowByKey.get(key as (typeof AVAILABILITY_WINDOWS)[number]['key']))
          .filter((w): w is (typeof AVAILABILITY_WINDOWS)[number] => Boolean(w))
          .map((w) => ({ dayOfWeek, startHour: w.startHour, endHour: w.endHour, timezone: ianaTimezone })),
      );

      const objectiveLabels = [...data.objectives].map((i) => OBJECTIVES[i]).filter(Boolean);
      // "Something else" is never stored as itself: what the user typed is the
      // role. Anything else stores its family name.
      const userType =
        data.userType === null
          ? ''
          : data.userType === ROLE_OTHER_INDEX
            ? data.roleOther.trim()
            : ROLE_OPTIONS[data.userType];
      // "Open to anyone" persists as EVERY family, not an empty list. The
      // matcher scores role fit as `preferredUserTypes.has(candidate.userType)`
      // — an empty set answers "no" to everyone, so the most open answer in the
      // flow would have scored the same as the most closed one. Storing the
      // full list says the true thing in the vocabulary the matcher speaks, and
      // also keeps the admin "at least one preferred role" check satisfied.
      //
      // Bridged either way, so role fit still fires against profiles saved
      // under the old six-entry taxonomy. See constants/roles.ts.
      const preferredUserTypes = bridgeRoleTaxonomy(
        data.openToAnyone
          ? [...MEETABLE_ROLE_OPTIONS]
          : [...data.preferredUserTypes].map((i) => MEETABLE_ROLE_OPTIONS[i]).filter(Boolean),
      );

      await saveUserProfile(
        userId,
        {
          user: {
            ...(existing?.user ?? {}),
            id: userId,
            location: data.city ?? '',
            timezone,
            matchingEnabled: true,
            // The switch on step 6. Off, whatever bio they had stays.
            ...(data.bioAsProfile ? { bio: data.intro } : {}),
            // #78.2 — Step7 uploaded to the avatars bucket and stored the
            // public URL on data.profileImage. Persist it on users.avatar_url
            // so Settings + match cards pick it up. Empty string → leave
            // existing avatar untouched (COALESCE in the SQL upsert).
            ...(data.profileImage ? { avatarUrl: data.profileImage } : {}),
          },
          preferences: {
            ...(existing?.preferences ?? {}),
            introText: data.intro,
            interests: [...data.hobbies],
            objectives: objectiveLabels,
            matchIntent: objectiveLabels,
            userType,
            preferredUserTypes,
            preferredLocations: [...data.meetWhere]
              .map((i) => WHERE_OPTIONS[i])
              .filter((l) => l && l !== WHERE_ANYWHERE),
            // LinkedIn URL captured in Step8 doubles as the HITL spot-check
            // artifact for same-org verification (Phase 2, item 1).
            ...(data.socials.linkedin ? { linkedinUrl: data.socials.linkedin } : {}),
          },
          // Availability is now captured in KYC (Step 10). Fall back to any
          // existing slots only if the user somehow submitted none.
          availability: availabilitySlots.length > 0 ? availabilitySlots : (existing?.availability ?? []),
        } as never,
        accessToken,
      );
    } catch (err) {
      redErrorToast('Your profile didn’t save. Try again.', { description: err instanceof Error ? err.message : undefined });
      return;
    }

    onComplete?.();
    onClose?.();
  };

  const paused = current === STEP_PAUSED;

  return (
    <div
      data-bleed
      className={
        'flex h-full w-full max-w-[560px] flex-col overflow-hidden rounded-[16px] shadow-[0_8px_32px_0_rgba(0,0,0,0.24)] ' +
        (paused ? 'bg-[var(--surface-primary-default)]' : 'bg-[var(--surface-neutral-default)]')
      }
    >
      {inFlow && (
        <>
          <SettingsBar
            title={STEP_TITLE[current - 1]}
            onBack={current > 1 ? () => go(current - 1) : undefined}
            action={<LabelNote>{current} of {TOTAL_STEPS}</LabelNote>}
          />
          <div className="shrink-0 px-[20px] py-[16px]">
            <SegmentedBar count={TOTAL_STEPS} active={current - 1} surface="light" />
          </div>
        </>
      )}

      {/* Keyed on the step, so each opens at its top and animates in while the
          card around it holds still. */}
      <div key={current} className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden overscroll-contain">
        <div className="step-in flex flex-1 flex-col">
          {current === 1 && <Step1HowItWorks />}
          {current === 2 && <Step2Timezone data={data} updateData={updateData} />}
          {current === 3 && <Step3Objectives data={data} updateData={updateData} />}
          {current === 4 && <Step4MeetKind data={data} updateData={updateData} />}
          {current === 5 && <Step5Hobbies data={data} updateData={updateData} />}
          {current === 6 && <Step6Intro data={data} updateData={updateData} />}
          {current === 7 && <Step7ProfileImage data={data} updateData={updateData} userId={userId} preview={preview} />}
          {current === 8 && <Step8Socials data={data} updateData={updateData} />}
          {current === 9 && <Step9Role data={data} updateData={updateData} />}
          {current === 10 && <Step10Availability data={data} updateData={updateData} />}
          {current === STEP_DONE && <KYCDone firstName={firstName} onFinish={handleFinish} />}
          {current === STEP_PAUSED && (
            <KYCPaused onCompleteNow={() => go(1)} onMaybeLater={() => onClose?.()} />
          )}
        </div>
      </div>

      {inFlow && (
        <div className="flex w-full shrink-0 items-center justify-end gap-[16px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
          {/* Skip THIS answer where it is optional; otherwise leave the flow. */}
          {SKIPPABLE.has(current) ? (
            <ButtonText color="black" onClick={() => go(current + 1)}>Skip for now</ButtonText>
          ) : (
            <ButtonText color="black" onClick={() => go(STEP_PAUSED)}>Finish later</ButtonText>
          )}
          <Button tone="fill" onClick={goNext} disabled={!canAdvance()}>
            {current === TOTAL_STEPS ? 'FINISH' : 'CONTINUE'}
          </Button>
        </div>
      )}
    </div>
  );
}
