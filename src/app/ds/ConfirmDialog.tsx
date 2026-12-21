import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { BODY_4A, TITLE_2 } from './type';

/**
 * CONFIRM DIALOG — the small "are you sure" card (owner's reference,
 * 2026-12-14: Twitter's "Unfollow @NFL?").
 *
 * The reference's shape in our system:
 *
 *   scrim     the modal scrim: `surface/neutral/deep` at 20% with the 2px
 *             page blur, exactly as `Modal` draws it
 *   card      `surface/neutral/default`, the modal's 16 radius and shadow,
 *             320 wide (the reference's width), p-24, centred in the window
 *   title     Title 2 in `text/default/heading`
 *   body      Body 4A in `text/default/caption`
 *   actions   two FULL-WIDTH buttons stacked 12 apart: the action as `fill`
 *             (our primary), or `danger` red for what cannot come back, and
 *             CANCEL as `neutral`, the quiet outline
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
  art,
  children,
  disabled = false,
  tone = 'default',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: ReactNode;
  body?: ReactNode;
  /** The action's label, e.g. UNFOLLOW. */
  action: string;
  /** The quiet button's label: CANCEL, or NEVERMIND on a retract. */
  cancel?: string;
  /** A spot illustration over the title, centred (the retract's cat). */
  art?: ReactNode;
  /** A choice the action depends on, between the copy and the buttons
   *  (Disavow's reasons). */
  children?: ReactNode;
  /** The action waits for that choice. */
  disabled?: boolean;
  /** `danger`: the action is red and focus opens on the quiet button, so a
   *  stray Enter keeps things as they are. For what cannot come back. */
  tone?: 'default' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const card = useRef<HTMLDivElement>(null);
  const quiet = useRef<HTMLDivElement>(null);
  /* Read through a ref: the callers pass a new function every render, and an
     effect that re-ran for it would take the focus out of a field in the card
     at every key typed. */
  const cancelNow = useRef(onCancel);
  cancelNow.current = onCancel;

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const first = card.current?.querySelector<HTMLElement>('input:not([type=checkbox]), textarea');
    if (first) first.focus();
    else if (tone === 'danger') quiet.current?.querySelector<HTMLButtonElement>('button:last-child')?.focus();
    else card.current?.querySelector<HTMLButtonElement>('button')?.focus();
    /* CAPTURED, AND STOPPED HERE: the dialog often stands over a modal or a
       panel that also closes on Escape, and one press answers one question. */
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      cancelNow.current();
    };
    document.addEventListener('keydown', key, true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key, true);
      document.body.style.overflow = prev;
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
          'flex w-[320px] max-w-full flex-col gap-[24px] rounded-[16px] bg-[var(--surface-neutral-default)] p-[24px] ' +
          'shadow-[0_8px_32px_0_rgba(0,0,0,0.24)] motion-safe:animate-[rb-tip-in_220ms_cubic-bezier(.34,1.4,.64,1)_both]'
        }
      >
        {art && <div className="-mb-[8px] flex justify-center">{art}</div>}
        <div className="flex flex-col gap-[8px]">
          <h2 id="rb-confirm-title" className={'text-[var(--text-default-heading)] ' + TITLE_2}>
            {title}
          </h2>
          {body && (
            <p id="rb-confirm-body" className={'text-[var(--text-default-caption)] ' + BODY_4A}>
              {body}
            </p>
          )}
        </div>
        {children}
        <div ref={quiet} className="flex flex-col gap-[12px]">
          <Button tone={tone === 'danger' ? 'danger' : 'fill'} block disabled={disabled} onClick={onConfirm}>
            {action}
          </Button>
          <Button tone="neutral" block onClick={onCancel}>
            {cancel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
