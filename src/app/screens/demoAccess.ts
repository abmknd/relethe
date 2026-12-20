/**
 * What a browser remembers about the demo door (`demoGate.tsx`).
 *
 * The SHA-256 it opened with, so changing the password re-locks everyone.
 * Kept out of the gate's .tsx so the prototype's Logout can forget it too
 * without the gate module exporting a non-component (fast refresh).
 */

export const EXPECTED = (import.meta.env.VITE_DEMO_PASSWORD_SHA256 ?? '').trim().toLowerCase();
const REMEMBER = 'relethe-demo';

/** True when this browser already opened the door with today's password.
 *  Unset in `npm run dev`, the door stands open. */
export function demoRemembered() {
  if (!EXPECTED) return import.meta.env.DEV;
  try {
    return localStorage.getItem(REMEMBER) === EXPECTED;
  } catch {
    return false;
  }
}

export function rememberDemo(hash: string) {
  try {
    localStorage.setItem(REMEMBER, hash);
  } catch {
    /* Private mode can refuse storage. The door still opens for this visit;
       it just asks again next time. */
  }
}

/** The prototype's Logout: shut the door, so the next visit starts at the
 *  password and walks the KYC again. */
export function forgetDemo() {
  try {
    localStorage.removeItem(REMEMBER);
  } catch {
    /* Nothing stored to forget. */
  }
}
