import { useContext, useState } from 'react';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { RetractDialog } from './Disavow';
import { DisavowContext } from './personLink';
const PILL =
  'group/follow inline-flex shrink-0 items-center justify-center whitespace-nowrap ' +
  'rounded-[var(--border-radius-round)] ' +
  'font-medium uppercase leading-[16px] tracking-[0px] ' +
  'transition-[color,background-color,box-shadow,scale] duration-[300ms] ease-[cubic-bezier(.37,0,.63,1)] ' +
  'active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100 ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ';

/** `Button`'s own two heights: 32 on a profile, 20 on the hover card. */
const PILL_SIZE = { md: 'px-[16px] py-[8px] text-[14px] ', sm: 'px-[12px] py-[2px] text-[13px] ' } as const;

/** Two words in one cell, so the pill never changes width on hover. */
function Swap({ rest, hover }: { rest: string; hover: string }) {
  return (
    <span aria-hidden="true" className="grid">
      <span className="col-start-1 row-start-1 text-center transition-opacity duration-[200ms] group-hover/follow:opacity-0">{rest}</span>
      <span className="col-start-1 row-start-1 text-center opacity-0 transition-opacity duration-[200ms] group-hover/follow:opacity-100">{hover}</span>
    </span>
  );
}

/**
 * FOLLOW / FOLLOWING / UNFOLLOW on `profile / others` (owner's direction,
 * 2026-12-14, with Twitter's Unfollow as the hover reference).
 *
 *   not following   FOLLOW, `subtle` (Blue 50 behind blue ink), as Figma draws
 *   following       FOLLOWING, a 1.5px blue outline on a TRANSPARENT fill
 *   following+hover UNFOLLOW, the outline, ink and a faint fill all turn red
 *
 * The hover is the one place a button's fill changes on hover, because the
 * reference is exactly that: the red tint is the warning that a click undoes
 * something. Both labels sit in one grid cell, so the button keeps the width
 * of the longer word and does not jump when the label swaps.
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
     error ink, whether you followed them or not. Hovering offers the way
     back, as FOLLOWING does, and it asks first. */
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
            'shadow-[inset_0_0_0_1.5px_var(--border-error-subtle-hover)] hover:shadow-[inset_0_0_0_1.5px_var(--border-error-highlight)]'
          }
        >
          <Swap rest="DISAVOWED" hover="RETRACT" />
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
        PILL + PILL_SIZE[size] + 'bg-transparent text-[var(--text-primary-default)] shadow-[inset_0_0_0_1.5px_var(--border-primary-default)] ' +
        'hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error-default)] ' +
        'hover:shadow-[inset_0_0_0_1.5px_var(--border-error-highlight)]'
      }
    >
      <Swap rest="FOLLOWING" hover="UNFOLLOW" />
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
