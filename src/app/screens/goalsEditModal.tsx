import { useState } from 'react';
import { ButtonText, ChoiceTile, DiscardDialog, Modal, useLeave, SaveButton, SettingsBar, BODY_6 } from '../ds';
import { GOAL_CAP, GOAL_OPTIONS } from './synthesizerGoalsData';

/**
 * SYNTHESIZER / GOALS / EDIT — `modal-card` 1475:78817, 560x481, over
 * `synthesizer / goals`.
 *
 * Measured off `figma-screens/synthesizer/goals/edit.png` at 3x:
 *
 *     modal-bar    64    `SettingsBar` + `SaveButton`, the bar every
 *                        settings modal carries (SAVE 70x32 at 16 in)
 *     hint         16    "Pick up to 3." Body 6 (12/16 Light) caption, 16 under the bar
 *     grid        308    four rows of `ChoiceTile`, 68 on an 80 pitch,
 *                        12 under the hint, p-20 either side
 *     footer       64    "3 selected" left, Body 6 caption; Cancel right, 14px heading ink
 *                        inside a px-16 py-8 box 20 from the edge
 *
 *     64 + 16 + 16 + 12 + 308 + 64 = 480, + the card's 1 = 481  ✓ 1475:78817
 *
 * The two 12px lines are LIGHT, read by width: rendered in Archivo, "Pick up
 * to 3." is 63.3 Light and 64.3 Regular against an export ink of 61 plus about
 * 2.5 of bearing; "3 selected" 53.6 against 54.5, export 52 plus 1.5.
 *
 * SAVE IS DISABLED IN THE EXPORT WITH THREE PICKED, which is `SaveButton`'s
 * "nothing has changed yet" state rather than a cap warning. It enables when
 * the pick differs from what was saved.
 */
export function GoalsEditModal({
  saved,
  onSave,
  onClose,
}: {
  /** The labels currently saved, from `GOAL_OPTIONS`. */
  saved: string[];
  onSave: (picked: string[]) => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<string[]>(saved);
  const changed = picked.length !== saved.length || picked.some((p) => !saved.includes(p));
  const full = picked.length >= GOAL_CAP;
  const guard = useLeave(changed, onClose);

  return (
    <Modal open onClose={guard.leave} label="Edit goals" top="tall">
      <DiscardDialog guard={guard} />
      <SettingsBar
        title="Edit goals"
        action={
          <SaveButton
            disabled={!changed}
            onClick={() => {
              onSave(picked);
              onClose();
            }}
          />
        }
      />

      <div className="flex w-full flex-col gap-[12px] px-[20px] pt-[16px]">
        {/* AT THE CAP THE HINT TURNS INTO THE RULE, in Red 700, so the
            greyed-out tiles have a reason beside them. Owner's copy. */}
        <p
          className={
            (full ? 'text-[var(--color-error-700)] ' : 'text-[var(--text-default-caption)] ') + BODY_6
          }
          aria-live="polite"
        >
          {full ? `Only ${GOAL_CAP} selection allowed` : `Pick up to ${GOAL_CAP}.`}
        </p>
        <div className="grid w-full grid-cols-3 gap-[12px]">
          {GOAL_OPTIONS.map((g) => {
            const on = picked.includes(g.label);
            return (
              <ChoiceTile
                key={g.label}
                label={g.label}
                icon={g.icon}
                selected={on}
                disabled={!on && full}
                onToggle={() =>
                  setPicked((p) => (on ? p.filter((x) => x !== g.label) : [...p, g.label]))
                }
              />
            );
          })}
        </div>
      </div>

      <div className="flex w-full items-center justify-between px-[20px] py-[16px]">
        <p className={'text-[var(--text-default-caption)] ' + BODY_6} aria-live="polite">
          {picked.length} selected
        </p>
        <span className="flex px-[16px] py-[8px]">
          <ButtonText color="black" onClick={guard.leave}>Cancel</ButtonText>
        </span>
      </div>
    </Modal>
  );
}
