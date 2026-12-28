import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { FieldCancel } from './Settings';
import { BODY_4A, BODY_5A, TITLE_2 } from './type';
import { useScrollLock } from './useScrollLock';

/**
 * CONFIRM DIALOG — the small "are you sure" card (owner's reference,
 * 2026-12-14: Twitter's "Unfollow @NFL?").
 *
 * The reference's shape in our system:
 *
 *   scrim     the modal scrim: `surface/neutral/deep` at 20% with the 2px
 *             page blur, exactly as `Modal` draws it
 *   card      `surface/neutral/default`, the modal's 16 radius and shadow,
 *             p-24, centred in the window, in one of two widths (below)
 *   title     Title 2 in `text/default/heading`
 *   body      Body 4A in `text/default/caption`
 *   actions   two FULL-WIDTH buttons stacked 12 apart: the action as `fill`
 *             (our primary), or `danger` red for what cannot come back, and
 *             CANCEL as `neutral`, the quiet outline
 *
 * TWO VARIANTS (owner, 2026-12-21), and what is being asked picks one:
 *
 *   compact   320. Words and the two buttons, nothing else. Unfollow, Log
 *             out, deleting a post.
 *   complex   480. ANYTHING ELSE TO PRESS OR FILL IN (owner's second word on
 *             it, the same day): a checkbox, reasons, open times, a field.
 *             The two buttons go side by side. Delete conversation, Pass,
 *             Disavow, a password, every meeting change. Where it asks why,
 *             the field's placeholder is "In your own words", with no title.
 *
 * SO THE CHILDREN PICK THE VARIANT. Pass `compact` by hand only when the
 * children are words too (the support ticket's preview).
 *
 * Escape and a click on the scrim cancel. Focus lands on the action when it
 * opens and goes back to whatever opened it when it closes.
 */
export function ConfirmDialog({
  open,
  title,
  body,
  action,
  cancel = 'CANCEL',
  variant: asked,
  centred = false,
  art,
  over,
  children,
  disabled = false,
  tone = 'default',
  actions,
  note,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: ReactNode;
  body?: ReactNode;
  /** The action's label, e.g. UNFOLLOW. */
  action: string;
  /** The quiet button's label: CANCEL, or NEVERMIND on a retract. `null`
   *  leaves the one button (the verdict's DONE). */
  cancel?: string | null;
  variant?: 'compact' | 'complex';
  /** The words centred under the art, for a panel that answers rather than
   *  asks. */
  centred?: boolean;
  /** A spot illustration over the title, centred (the delete's bin). */
  art?: ReactNode;
  /** What it is about, named over the title: the room people are invited to. */
  over?: ReactNode;
  /** A choice the action depends on, between the copy and the buttons
   *  (Disavow's reasons). */
  children?: ReactNode;
  /** The action waits for that choice. */
  disabled?: boolean;
  /** `danger`: the action is red and focus opens on the quiet button, so a
   *  stray Enter keeps things as they are. For what cannot come back;
   *  `danger-subtle` is the same for leaving a room. */
  tone?: 'default' | 'danger' | 'danger-subtle';
  /** Stacked buttons in place of the pair, when there are two ways to go
   *  rather than one and a CANCEL. The title then carries the cross. */
  actions?: ReactNode;
  /** One centred line under a rule, at the card's foot. */
  note?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const variant = asked ?? (children ? 'complex' : 'compact');
  const card = useRef<HTMLDivElement>(null);
  const quiet = useRef<HTMLDivElement>(null);
  /* Read through a ref: the callers pass a new function every render, and an
     effect that re-ran for it would take the focus out of a field in the card
     at every key typed. */
  const cancelNow = useRef(onCancel);
  cancelNow.current = onCancel;
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    /* A field takes the focus only when it is the first thing asked (a
       password). Under a set of choices it is the last, and waits. */
    const first = card.current?.querySelector<HTMLElement>('button, input, textarea');
    if (first?.matches('input:not([type=checkbox]):not([type=radio]), textarea')) first.focus();
    else if (tone !== 'default') quiet.current?.querySelector<HTMLButtonElement>('button:last-child')?.focus();
    else card.current?.querySelector<HTMLButtonElement>('button')?.focus();
    /* CAPTURED, AND STOPPED HERE: the dialog often stands over a modal or a
       panel that also closes on Escape, and one press answers one question. */
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      cancelNow.current();
    };
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('keydown', key, true);
      before?.focus?.();
    };
  }, [open, tone]);

  if (!open) return null;
  return createPortal(
    <div
      className={
        'app-root fixed inset-0 z-[120] flex items-center justify-center px-[16px] ' +
        'bg-[var(--surface-neutral-deep)]/20 backdrop-blur-[2px] text-[var(--text-default-body)]'
      }
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => {
        /* A portal still bubbles to its React parents, and the parent is often
           a modal that reads a press outside its card as "close". */
        e.stopPropagation();
        if (!card.current?.contains(e.target as Node)) onCancel();
      }}
    >
      <div
        ref={card}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="rb-confirm-title"
        aria-describedby={body ? 'rb-confirm-body' : undefined}
        data-component="confirm-dialog"
        className={
          (variant === 'complex' ? 'w-[480px] ' : 'w-[320px] ') +
          'flex max-h-[calc(100dvh-32px)] max-w-full flex-col overflow-y-auto gap-[24px] rounded-[16px] bg-[var(--surface-neutral-default)] p-[24px] ' +
          'shadow-[0_8px_32px_0_rgba(0,0,0,0.24)] motion-safe:animate-[rb-tip-in_220ms_cubic-bezier(.34,1.4,.64,1)_both]'
        }
      >
        {art && <div className="-mb-[8px] flex justify-center">{art}</div>}
        <div className={'flex flex-col gap-[8px] ' + (centred ? 'text-center' : '')}>
          {over && <div className={'flex pb-[4px] ' + (centred ? 'justify-center' : '')}>{over}</div>}
          <div className="flex items-start justify-between gap-[12px]">
            <h2 id="rb-confirm-title" className={'min-w-0 flex-1 text-[var(--text-default-heading)] ' + TITLE_2}>
              {title}
            </h2>
            {actions && <FieldCancel label="Close" onClick={onCancel} />}
          </div>
          {body && (
            <p id="rb-confirm-body" className={'text-[var(--text-default-caption)] ' + BODY_4A}>
              {body}
            </p>
          )}
        </div>
        {children}
        {actions ? (
          <div ref={quiet} className="flex flex-col gap-[12px]">{actions}</div>
        ) : (
        <div
          ref={quiet}
          className={variant === 'complex' ? 'flex flex-row-reverse gap-[12px] *:flex-1 max-[480px]:flex-col' : 'flex flex-col gap-[12px]'}
        >
          <Button tone={tone === 'default' ? 'fill' : tone} block disabled={disabled} onClick={onConfirm}>
            {action}
          </Button>
          {cancel !== null && (
            <Button tone="neutral" block onClick={onCancel}>
              {cancel}
            </Button>
          )}
        </div>
        )}
        {note && (
          <p
            className={
              '-mx-[24px] -mb-[24px] border-t border-[var(--border-neutral-default)] px-[24px] py-[16px] text-center ' +
              'text-[var(--text-default-subtle)] ' + BODY_5A
            }
          >
            {note}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
