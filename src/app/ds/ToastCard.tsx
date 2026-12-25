import type { CSSProperties } from 'react';
import { toast as engine } from 'sonner';
import { Alert02Icon, InformationDiamondIcon, SynthesizerFilledIcon, Tick02Icon } from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';
import { KarmaMark } from './KarmaMark';
import { BODY_5A, BUTTON_3A, TITLE_5 } from './type';

/**
 * TOAST CARD: the one snackbar (owner, 2026-12-21 and 2026-12-25).
 *
 *     [mark]  Title                        [ UNDO ] or [ OKAY ]
 *             One line under it
 *     ━━━━━━━━━━━━━━━━━━──────────────  2px, the time it has left, with UNDO
 *
 * Filled with the 50 of its own colour (Yellow 100 for a match), the 12 radius,
 * 356 wide (the tab bar's full width on a phone). Every word is 13 in Grey 900.
 * The mark and the bar carry the colour itself; the bar waits while the pointer
 * is on the stack. With OKAY there is no bar, because it stays until it is
 * pressed. No cross: the one button is the way out.
 *
 * Never placed by hand: each of the six has its own call in `./toast`.
 */
export type ToastType =
  | 'red-error-toast' | 'grey-update-toast' | 'yellow-match-toast'
  | 'green-success-toast' | 'orange-done-toast' | 'blue-update-toast';

/** Without a glyph of its own the mark is `Check` at Shape=circle, picked: 16
 *  around a 12 tick. */
const INK: Record<ToastType, { box: string; mark: string; bar: string; glyph?: Glyph }> = {
  'red-error-toast': { box: 'bg-[var(--color-red-50)] border-[var(--color-red-200)]', mark: 'text-[var(--color-red-600)]', bar: 'bg-[var(--color-red-600)]', glyph: Alert02Icon },
  'grey-update-toast': { box: 'bg-[var(--color-grey-50)] border-[var(--color-grey-200)]', mark: 'text-[var(--color-grey-800)]', bar: 'bg-[var(--color-grey-800)]', glyph: InformationDiamondIcon },
  'yellow-match-toast': { box: 'bg-[var(--color-yellow-100)] border-[var(--color-yellow-300)]', mark: 'text-[var(--color-yellow-700)]', bar: 'bg-[var(--color-yellow-700)]', glyph: SynthesizerFilledIcon },
  'green-success-toast': { box: 'bg-[var(--color-green-50)] border-[var(--color-green-200)]', mark: 'bg-[var(--color-green-600)] text-[var(--color-grey-900)]', bar: 'bg-[var(--color-green-600)]' },
  'orange-done-toast': { box: 'bg-[var(--color-orange-50)] border-[var(--color-orange-200)]', mark: 'bg-[var(--color-orange-600)] text-[var(--color-grey-900)]', bar: 'bg-[var(--color-orange-600)]' },
  'blue-update-toast': { box: 'bg-[var(--color-blue-50)] border-[var(--color-blue-200)]', mark: 'bg-[var(--color-blue-600)] text-[var(--text-neutral-heading)]', bar: 'bg-[var(--color-blue-600)]' },
};

export function ToastCard({
  id,
  type,
  title,
  description,
  undo,
  karma = false,
  duration,
}: {
  id: string | number;
  type: ToastType;
  title: string;
  description?: string;
  undo?: () => void;
  /** Wears the karma mark. */
  karma?: boolean;
  duration: number;
}) {
  const ink = INK[type];
  return (
    <div
      role={type === 'red-error-toast' ? 'alert' : 'status'}
      data-component="toast"
      data-type={type}
      className={
        'app-root relative h-full w-[356px] max-w-full overflow-hidden rounded-[12px] border max-[600px]:w-full ' + ink.box +
        ' text-[var(--text-default-heading)] shadow-[0_8px_24px_0_rgba(0,0,0,0.08)]'
      }
    >
      <div data-toast-body className="flex w-full items-start gap-[10px] p-[16px] transition-opacity duration-200">
        <span className="flex h-[16px] shrink-0 items-center">
          {karma ? (
            <KarmaMark size={20} />
          ) : ink.glyph ? (
            <span className={'flex ' + ink.mark}><Icon as={ink.glyph} size={16} /></span>
          ) : (
            <span aria-hidden className={'grid size-[16px] place-items-center rounded-full ' + ink.mark}>
              <Icon as={Tick02Icon} size={12} />
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
          <span className={TITLE_5}>{title}</span>
          {description && <span className={BODY_5A}>{description}</span>}
        </span>
        <button
          type="button"
          onClick={() => {
            undo?.();
            engine.dismiss(id);
          }}
          className={
            'row-glare -my-[4px] flex h-[24px] shrink-0 items-center rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)] px-[12px] ' +
            'shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)] ' + BUTTON_3A
          }
        >
          {undo ? 'UNDO' : 'OKAY'}
        </button>
      </div>
      {undo && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px]">
          <span
            className={'toast-time block h-full w-full origin-left ' + ink.bar}
            style={{ '--toast-time': `${duration}ms` } as CSSProperties}
          />
        </span>
      )}
    </div>
  );
}
