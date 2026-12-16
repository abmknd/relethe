import { useState } from 'react';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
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
}: {
  following: boolean;
  onToggle?: () => void;
  /** Names the action for assistive tech: "Unfollow Daniel Hartmann". */
  person: string;
  /** For the confirm's title: "Unfollow @danielhartmann?". */
  handle: string;
}) {
  /* UNFOLLOW ASKS FIRST, as the reference does: the click opens a confirm
     and only its UNFOLLOW undoes the follow. Following is one click. */
  const [asking, setAsking] = useState(false);
  if (!following) {
    return (
      <Button tone="subtle" wide onClick={onToggle}>
        FOLLOW
      </Button>
    );
  }
  return (
    <>
    <button
      type="button"
      onClick={() => setAsking(true)}
      aria-label={`Following ${person}. Unfollow`}
      className={
        'group/follow inline-flex shrink-0 items-center justify-center whitespace-nowrap ' +
        'rounded-[var(--border-radius-round)] bg-transparent px-[16px] py-[8px] ' +
        'text-[14px] font-medium uppercase leading-[16px] tracking-[0px] ' +
        'text-[var(--text-primary-default)] shadow-[inset_0_0_0_1.5px_var(--border-primary-default)] ' +
        'transition-[color,background-color,box-shadow,scale] duration-[300ms] ease-[cubic-bezier(.37,0,.63,1)] ' +
        'hover:bg-[var(--surface-error-subtle)] hover:text-[var(--text-error-default)] ' +
        'hover:shadow-[inset_0_0_0_1.5px_var(--border-error-highlight)] ' +
        'active:scale-[.98] motion-reduce:transition-none motion-reduce:active:scale-100 ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
      }
    >
      <span aria-hidden="true" className="grid">
        <span className="col-start-1 row-start-1 text-center transition-opacity duration-[200ms] group-hover/follow:opacity-0">
          FOLLOWING
        </span>
        <span className="col-start-1 row-start-1 text-center opacity-0 transition-opacity duration-[200ms] group-hover/follow:opacity-100">
          UNFOLLOW
        </span>
      </span>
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
