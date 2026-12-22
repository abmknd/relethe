import type { CSSProperties } from 'react';
import { toast as engine } from 'sonner';
import {
  Alert02Icon, Cancel01Icon, InformationDiamondIcon, Tick02Icon,
} from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';
import { KarmaMark } from './KarmaMark';
import { BODY_4A, BODY_5A, BUTTON_2A, TITLE_5 } from './type';

/**
 * TOAST CARD — the one snackbar (owner's reference, 2026-12-21: shadcn's
 * toast, with the remaining-time bar from the second reference and nothing
 * else of it).
 *
 *     [mark]  Title                        [ UNDO ]  ✕
 *             One line under it
 *     ━━━━━━━━━━━━━━━━━━──────────────  2px, the time it has left
 *
 * White, the Neutral 100 hairline, the 12 radius, 356 wide (the tab bar's full
 * width on a phone). The mark says what kind of news it is; the bar takes the
 * mark's colour, shrinks in real time, and waits while the pointer is on the
 * stack. A `loading` toast has no end, so it has no bar.
 *
 * Never placed by hand: call `toast` or `karmaToast` from `./toast`.
 */
export type ToastType = 'success' | 'info' | 'warning' | 'error' | 'loading' | 'karma';

const INK: Record<ToastType, { mark: string; bar: string; glyph?: Glyph }> = {
  success: { mark: '', bar: 'bg-[var(--surface-success-default)]' },
  info: { mark: 'text-[var(--icons-primary-default)]', bar: 'bg-[var(--surface-primary-default)]', glyph: InformationDiamondIcon },
  warning: { mark: 'text-[var(--icons-warning-default)]', bar: 'bg-[var(--surface-warning-default)]', glyph: Alert02Icon },
  error: { mark: 'text-[var(--icons-error-default)]', bar: 'bg-[var(--surface-error-default)]', glyph: Alert02Icon },
  karma: { mark: '', bar: 'bg-[var(--surface-primary-default)]' },
  loading: { mark: 'text-[var(--icons-neutral-placeholder)]', bar: '' },
};

export function ToastCard({
  id,
  type,
  title,
  description,
  action,
  duration,
}: {
  id: string | number;
  type: ToastType;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  duration: number;
}) {
  const ink = INK[type];
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      data-component="toast"
      className={
        'app-root relative h-full w-[356px] max-w-full overflow-hidden rounded-[12px] border border-[var(--border-neutral-default)] max-[600px]:w-full ' +
        'bg-[var(--surface-neutral-default)] shadow-[0_8px_24px_0_rgba(0,0,0,0.08)]'
      }
    >
      <div data-toast-body className="flex w-full items-start gap-[10px] p-[16px] transition-opacity duration-200">
        <span className={'flex h-[20px] shrink-0 items-center ' + ink.mark}>
          {type === 'karma' ? (
            <KarmaMark size={20} />
          ) : type === 'loading' ? (
            <span aria-hidden className="size-[16px] rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />
          ) : type === 'success' ? (
            /* `Check` at Shape=circle, picked, as Privacy settings has it:
               16 around a 12 tick, in Green 600 (owner, 2026-12-22). */
            <span aria-hidden className="grid size-[16px] place-items-center rounded-full bg-[var(--surface-success-default)] text-[var(--text-neutral-heading)]">
              <Icon as={Tick02Icon} size={12} />
            </span>
          ) : (
            ink.glyph && <Icon as={ink.glyph} size={16} />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className={'text-[var(--text-default-heading)] ' + (description ? TITLE_5 : BODY_4A)}>{title}</span>
          {description && <span className={'text-[var(--text-default-caption)] ' + BODY_5A}>{description}</span>}
        </span>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              engine.dismiss(id);
            }}
            className={
              '-my-[4px] flex h-[28px] shrink-0 items-center rounded-[var(--border-radius-round)] px-[10px] text-[var(--text-default-heading)] ' +
              'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] transition-colors hover:bg-[var(--surface-primary-subtle)] ' + BUTTON_2A
            }
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          aria-label="Close"
          onClick={() => engine.dismiss(id)}
          className="flex h-[20px] w-[16px] shrink-0 items-center text-[var(--icons-neutral-placeholder)] transition-colors hover:text-[var(--icons-neutral-default)]"
        >
          <Icon as={Cancel01Icon} size={16} />
        </button>
      </div>
      {type !== 'loading' && (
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
