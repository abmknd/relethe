import { useContext, useState } from 'react';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { RetractDialog } from './Disavow';
import { RippleLabel } from './Hover';
import { DisavowContext } from './personLink';
const PILL =
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap ' +
  'rounded-[var(--border-radius-round)] ' +
  'font-medium uppercase leading-[16px] tracking-[0px] ' +
  'transition-[color,background-color,box-shadow,scale] duration-[300ms] ease-[cubic-bezier(.37,0,.63,1)] ' +
  'active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100 ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ';

/** `Button`'s own two heights: 32 on a profile, 20 on the hover card. */
const PILL_SIZE = { md: 'px-[16px] py-[8px] text-[14px] ', sm: 'px-[12px] py-[2px] text-[13px] ' } as const;

/**
 * FOLLOW / FOLLOWING, and DISAVOWED over both.
 *
 *   not following   FOLLOW, `subtle` (Blue 50 behind blue ink)
 *   following       FOLLOWING, a 1.5px blue outline on no fill
 *   disavowed       DISAVOWED, in the error ink
 *
 * HOVER IS EVERY OTHER BUTTON'S: the letters ripple and nothing else changes
 * (owner, 2026-12-24). It used to turn into UNFOLLOW or RETRACT, in red. The
 * "are you sure" a press opens says that already.
 */
export function FollowButton({
  following,
  onToggle,
  person,
  handle,
  tone = 'subtle',
  size = 'md',
}: {
  following: boolean;
  onToggle?: () => void;
  /** Names the action for assistive tech: "Unfollow Daniel Hartmann". */
  person: string;
  /** For the confirm's title: "Unfollow @danielhartmann?". */
  handle: string;
  /** FOLLOW's fill at rest: Blue 50 on a profile, Blue 600 on the hover card,
   *  where it is the card's one action. */
  tone?: 'subtle' | 'fill';
  size?: keyof typeof PILL_SIZE;
}) {
  /* UNFOLLOW ASKS FIRST, as the reference does: the click opens a confirm
     and only its UNFOLLOW undoes the follow. Following is one click. */
  const [asking, setAsking] = useState(false);
  /* DISAVOWED TAKES THE BUTTON OVER (owner, 2026-12-21): the same pill in the
     error ink, whether you followed them or not. Pressing it offers the way
     back, and asks first. */
  const disavow = useContext(DisavowContext);
  const [retracting, setRetracting] = useState(false);
  const retract = retracting && (
    <RetractDialog name={person} onRetract={() => disavow?.retract(handle)} onClose={() => setRetracting(false)} />
  );
  if (disavow?.has(handle)) {
    return (
      <>
        <button
          type="button"
          onClick={() => setRetracting(true)}
          aria-label={`${person} is disavowed. Retract`}
          className={
            PILL + PILL_SIZE[size] + 'bg-[var(--surface-error-subtle)] text-[var(--text-error-default)] ' +
            'shadow-[inset_0_0_0_1.5px_var(--border-error-subtle-hover)]'
          }
        >
          <RippleLabel>DISAVOWED</RippleLabel>
        </button>
        {retract}
      </>
    );
  }
  if (!following) {
    return (
      <>
        <Button tone={tone} size={size} wide={size === 'md'} onClick={onToggle}>
          FOLLOW
        </Button>
        {retract}
      </>
    );
  }
  return (
    <>
    {retract}
    <button
      type="button"
      onClick={() => setAsking(true)}
      aria-label={`Following ${person}. Unfollow`}
      className={
        PILL + PILL_SIZE[size] + 'bg-transparent text-[var(--text-primary-default)] shadow-[inset_0_0_0_1.5px_var(--border-primary-default)]'
      }
    >
      <RippleLabel>FOLLOWING</RippleLabel>
    </button>
    <ConfirmDialog
      open={asking}
      title={`Unfollow ${handle}?`}
      body="Their posts will no longer show up in your Following feed. You can still view their profile."
      action="UNFOLLOW"
      onConfirm={() => {
        setAsking(false);
        onToggle?.();
      }}
      onCancel={() => setAsking(false)}
    />
    </>
  );
}
