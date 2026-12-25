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
 * White, the Grey 100 hairline, the 12 radius, 356 wide (the tab bar's full
 * width on a phone). Every word is 13 in Grey 900. The mark and the bar carry
 * the type's colour; the bar waits while the pointer is on the stack. With
 * OKAY there is no bar, because it stays until it is pressed. No cross: the
 * one button is the way out.
 *
 * Never placed by hand: call `toast` or `karmaToast` from `./toast`.
 */
export type ToastType = 'success' | 'done' | 'karma' | 'error' | 'message' | 'match';

/** `tick`: `Check` at Shape=circle, picked: 16 around a 12 tick. */
const INK: Record<ToastType, { mark: string; bar: string; glyph?: Glyph; tick?: boolean }> = {
  success: { mark: 'bg-[var(--color-green-600)]', bar: 'bg-[var(--color-green-600)]', tick: true },
  done: { mark: 'bg-[var(--color-orange-600)]', bar: 'bg-[var(--color-orange-600)]', tick: true },
  karma: { mark: '', bar: 'bg-[var(--color-blue-600)]' },
  error: { mark: 'text-[var(--color-red-600)]', bar: 'bg-[var(--color-red-600)]', glyph: Alert02Icon },
  message: { mark: 'text-[var(--color-blue-600)]', bar: 'bg-[var(--color-blue-600)]', glyph: InformationDiamondIcon },
  match: { mark: 'text-[var(--color-yellow-700)]', bar: 'bg-[var(--color-yellow-700)]', glyph: SynthesizerFilledIcon },
};

export function ToastCard({
  id,
  type,
  title,
  description,
  undo,
  duration,
}: {
  id: string | number;
  type: ToastType;
  title: string;
  description?: string;
  undo?: () => void;
  duration: number;
}) {
  const ink = INK[type];
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      data-component="toast"
      data-type={type}
      className={
        'app-root relative h-full w-[356px] max-w-full overflow-hidden rounded-[12px] border border-[var(--border-neutral-default)] max-[600px]:w-full ' +
        'bg-[var(--surface-neutral-default)] text-[var(--text-default-heading)] shadow-[0_8px_24px_0_rgba(0,0,0,0.08)]'
      }
    >
      <div data-toast-body className="flex w-full items-start gap-[10px] p-[16px] transition-opacity duration-200">
        <span className="flex h-[16px] shrink-0 items-center">
          {type === 'karma' ? (
            <KarmaMark size={20} />
          ) : ink.tick ? (
            <span aria-hidden className={'grid size-[16px] place-items-center rounded-full text-[var(--text-neutral-heading)] ' + ink.mark}>
              <Icon as={Tick02Icon} size={12} />
            </span>
          ) : (
            ink.glyph && <span className={'flex ' + ink.mark}><Icon as={ink.glyph} size={16} /></span>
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
            'row-glare -my-[4px] flex h-[24px] shrink-0 items-center rounded-[var(--border-radius-round)] px-[12px] ' +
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
