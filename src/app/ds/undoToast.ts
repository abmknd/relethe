import { toast } from './toast';

/**
 * A PRIVATE, REVERSIBLE CHOICE DOES NOT ASK FIRST: it happens, says so, and
 * offers UNDO (Rebrand Tracker 4d). Mute, mark as read, pause, remove a
 * bookmark. Anything that reaches another person or cannot come back takes a
 * `ConfirmDialog` instead.
 */
export function undoToast(message: string, undo: () => void) {
  toast(message, { duration: 6000, action: { label: 'UNDO', onClick: undo } });
}
