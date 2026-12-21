import { createElement } from 'react';
import { toast as engine } from 'sonner';
import { ToastCard, type ToastType } from './ToastCard';

/**
 * TOAST — what every screen calls to say a thing happened. Sonner keeps the
 * stack, the swipe and the timer; `ToastCard` is the drawing.
 *
 * A message of two sentences becomes a title and the line under it: the first
 * says what happened, the rest what it means ("Moved to 24 July." / "Iris has
 * been told."). Pass `description` to set the split yourself.
 */
export type ToastOptions = {
  description?: string;
  type?: ToastType;
  action?: { label: string; onClick: () => void };
  duration?: number;
};

export function toast(message: string, options: ToastOptions = {}) {
  const { type = 'success', action, duration = 5000 } = options;
  let title = message;
  let description = options.description;
  if (description === undefined) {
    const end = message.search(/[.!?] (?=[A-ZÀ-Ý])/);
    if (end > 0) {
      title = message.slice(0, end + 1);
      description = message.slice(end + 2);
    }
  }
  return engine.custom((id) => createElement(ToastCard, { id, type, title, description, action, duration }), {
    duration: type === 'loading' ? Infinity : duration,
  });
}

/** A thing you did earned you karma: "You just earned 3 karmas!" over
 *  "For Meeting rescheduled" (owner's wording, 2026-12-21). */
export function karmaToast(points: number, reason: string) {
  return toast(`You just earned ${points} karma${points === 1 ? '' : 's'}!`, {
    description: `For ${reason}`,
    type: 'karma',
    duration: 6000,
  });
}
