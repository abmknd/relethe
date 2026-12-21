/**
 * PASSING ON SOMEONE asks the first time only (Rebrand Tracker 4d). Ten cards
 * a week that each asked "are you sure" would teach you to stop reading the
 * question. Once per visit, or never again if you tick the box.
 */
const QUIET = 'relethe.demo.pass-quiet';
let asked = false;

export function shouldAskToPass(): boolean {
  if (asked) return false;
  try {
    return localStorage.getItem(QUIET) !== '1';
  } catch {
    return true;
  }
}

export function passed(neverAsk: boolean) {
  asked = true;
  if (!neverAsk) return;
  try {
    localStorage.setItem(QUIET, '1');
  } catch {
    /* Private window: it asks again next visit. */
  }
}
