import { createElement } from 'react';
import { toast as engine } from 'sonner';
import { ToastCard, type ToastType } from './ToastCard';

/**
 * TOAST: what every screen calls to say a thing happened (owner, 2026-12-25;
 * design.md 5.15.4). Sonner keeps the stack, the swipe and the timer;
 * `ToastCard` is the drawing.
 *
 * THE TYPE SAYS WHAT KIND OF NEWS IT IS, and with it the corner:
 *
 *     top right      error     you can't do that, or it didn't work
 *                    message   the app itself: a new feature, Support's reply
 *                    match     the Synthesizer, and matching
 *     bottom right   success   something you just did
 *                    done      something you did earlier has come back: a clap,
 *                              a comment, an invite, a call that ended
 *
 * WHETHER IT CAN BE TAKEN BACK SAYS HOW LONG IT STAYS. With an `undo` it runs
 * out, over a draining bar, with UNDO. Without one it waits for OKAY. There is
 * no third button.
 *
 * A message of two sentences becomes a title and the line under it. Pass
 * `description` to set the split yourself.
 */
export type ToastOptions = {
  description?: string;
  type?: ToastType;
  undo?: () => void;
};

const PLACE: Record<ToastType, 'top-right' | 'bottom-right'> = {
  success: 'bottom-right', done: 'bottom-right', karma: 'bottom-right',
  error: 'top-right', message: 'top-right', match: 'top-right',
};
const RUNS = 6000;

export function toast(message: string, options: ToastOptions = {}) {
  const { type = 'success', undo } = options;
  let title = message;
  let description = options.description;
  if (description === undefined) {
    const end = message.search(/[.!?] (?=[A-ZÀ-Ý])/);
    if (end > 0) {
      title = message.slice(0, end + 1);
      description = message.slice(end + 2);
    }
  }
  return engine.custom((id) => createElement(ToastCard, { id, type, title, description, undo, duration: RUNS }), {
    /* The same news twice is one toast. */
    id: undo ? undefined : `${type}:${title}`,
    position: PLACE[type],
    duration: undo ? RUNS : Infinity,
  });
}

/** A thing you did earned you karma: "You just earned 3 karmas!" over
 *  "For Meeting rescheduled" (owner's wording, 2026-12-21). */
export function karmaToast(points: number, reason: string) {
  return toast(`You just earned ${points} karma${points === 1 ? '' : 's'}!`, { description: `For ${reason}`, type: 'karma' });
}
