import type { Case, Verdict } from './casesStore';
import { firstOf } from './roomsStore';

/** How a case and its decision are said, on Solutions and in a member's file. */
export const caseAbout = (c: Case) => (c.kind === 'appeal' ? `Appeals: ${c.why.charAt(0).toLowerCase()}${c.why.slice(1)}` : c.kind === 'missed' ? `Disputes a missed call with ${firstOf(c.about)}` : `Reports ${firstOf(c.about)}: ${c.why.toLowerCase()}`);
export const VERDICT: Record<Verdict, (c: Case) => string> = {
  clear: () => 'Take the missed call off',
  counts: () => 'The missed call counts',
  nothing: () => 'Nothing to act on',
  warn: (c) => `Warn ${firstOf(c.about)}`,
  pause: (c) => `Pause ${firstOf(c.about)}’s matching`,
  limit: (c) => `Limit ${firstOf(c.about)}`,
  suspend: (c) => `Suspend ${firstOf(c.about)}`,
  lift: () => 'They’re right. Lift it',
  shorten: () => 'End it sooner',
  keep: () => 'It stays as it is',
};
