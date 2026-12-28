import { createElement } from 'react';
import { toast as engine } from 'sonner';
import { ToastCard, type ToastType } from './ToastCard';

/**
 * TOASTS: what every screen calls to say a thing happened (owner, 2026-12-25;
 * design.md 5.15.4). Sonner keeps the stack, the swipe and the timer;
 * `ToastCard` is the drawing. There are six, called by the owner's names:
 *
 *     top right
 *       redErrorToast       you can't do that, or it didn't work
 *       greyUpdateToast     the app itself: a new feature, Support's reply
 *       yellowMatchToast    Synth, and matching
 *     bottom right
 *       greenSuccessToast   you did something that reaches other people
 *       orangeDoneToast     someone else did something that reaches you
 *       blueUpdateToast     something that is yours alone is done
 *
 * GREEN OR BLUE: will anybody else see or feel it, now or later? Leaving a room
 * is green, saving your settings is blue.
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
  undo?: () => void;
  /** Up to the top right, when the call's own window has the bottom corner. */
  clear?: boolean;
};

const PLACE: Record<ToastType, 'top-right' | 'bottom-right'> = {
  'red-error-toast': 'top-right',
  'grey-update-toast': 'top-right',
  'yellow-match-toast': 'top-right',
  'green-success-toast': 'bottom-right',
  'orange-done-toast': 'bottom-right',
  'blue-update-toast': 'bottom-right',
};
const RUNS = 6000;

function show(type: ToastType, message: string, { undo, clear, ...options }: ToastOptions, karma = false) {
  let title = message;
  let description = options.description;
  if (description === undefined) {
    const end = message.search(/[.!?] (?=[A-ZÀ-Ý])/);
    if (end > 0) {
      title = message.slice(0, end + 1);
      description = message.slice(end + 2);
    }
  }
  return engine.custom((id) => createElement(ToastCard, { id, type, title, description, undo, karma, duration: RUNS }), {
    /* The same news twice is one toast. */
    id: undo ? undefined : `${type}:${title}`,
    position: clear ? 'top-right' : PLACE[type],
    duration: undo ? RUNS : Infinity,
  });
}

/** What a toast said has been seen another way, so it goes by itself. */
export const clearToast = (id: string | number) => void engine.dismiss(id);

const of = (type: ToastType) => (message: string, options: ToastOptions = {}) => show(type, message, options);
export const redErrorToast = of('red-error-toast');
export const greyUpdateToast = of('grey-update-toast');
export const yellowMatchToast = of('yellow-match-toast');
export const greenSuccessToast = of('green-success-toast');
export const orangeDoneToast = of('orange-done-toast');
export const blueUpdateToast = of('blue-update-toast');

/** A blue one with the karma mark: "You just earned 3 karmas!" over its reason
 *  (owner's wording, 2026-12-21). Moving a meeting earns none by itself: that
 *  rule waits for a match to agree a new time (owner, 2026-12-25). */
export function karmaToast(points: number, reason: string) {
  return show('blue-update-toast', `You just earned ${points} karma${points === 1 ? '' : 's'}!`, { description: `For ${reason}` }, true);
}
