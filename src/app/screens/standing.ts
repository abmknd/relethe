import { cases, type Case, type Step, type StepKind } from './casesStore';
import { dayName, TODAY } from './demoDays';

/**
 * STANDING (Notion, "Admin"; owner, 2026-12-30): what we do about a person, lightest
 * first. A warning stays in their history. The other three hold until they end: a limit on
 * its date, a pause or a suspension when we lift it, any of them by appeal. Only the owner
 * can suspend for good.
 */
export const PARTS = { messages: 'Messages', rooms: 'Rooms', matching: 'Matching' } as const;
export type Shut = keyof typeof PARTS;
const verb = (p: Shut) => (p === 'matching' ? 'is' : 'are');

export const endOf = (s: Step) => s.shorter?.to ?? s.until;
export const isOn = (s: Step) => s.kind !== 'warn' && !s.over && !(endOf(s) && endOf(s)! <= TODAY);
export const onNow = (steps: Step[], who: string) => steps.filter((s) => s.who === who && isOn(s));
export const matchingOff = (s: Step) => s.kind === 'pause' || s.kind === 'suspend' || s.part === 'matching';

/** What it is called, on both admin pages and in the history. */
export function stepName(s: Pick<Step, 'kind' | 'part' | 'forGood'>, until?: string) {
  if (s.kind === 'warn') return 'Warned';
  if (s.kind === 'pause') return 'Matching paused';
  if (s.kind === 'suspend') return s.forGood === 'yes' ? 'Suspended for good' : 'Suspended';
  return `${PARTS[s.part ?? 'messages']} closed${until ? ` until ${dayName(until)}` : ''}`;
}
export const overName = (s: Step) =>
  s.kind === 'warn' ? 'The warning was taken back' : s.kind === 'pause' ? 'Matching allowed again' : s.kind === 'suspend' ? 'The suspension was lifted' : `${PARTS[s.part ?? 'messages']} opened again`;

/** What the step does, said before it is taken. */
export function stepDoes(kind: StepKind, first: string, part: Shut, until: string, quiet: boolean) {
  const told = quiet ? `${first} hears what has changed, and nothing about why.` : `${first} reads what you wrote, and can appeal.`;
  if (kind === 'warn') return `${told} It stays in their history, and nothing is closed to them.`;
  if (kind === 'pause') return `${first} meets nobody new until we lift it. Booked calls are still on. ${told}`;
  if (kind === 'suspend') return `${first} can’t use Relethe until we lift it. Their booked calls are called off and their matches leave the queue. ${told}`;
  return `${PARTS[part]} ${verb(part)} closed to ${first} until ${dayName(until)}, then open${part === 'matching' ? 's' : ''} by ${part === 'matching' ? 'itself' : 'themselves'}. Everything else works. ${told}`;
}

/** The same step, said to the person it is about. */
export function stepSays(s: Step) {
  if (s.kind === 'warn') return 'A warning from Relethe';
  if (s.kind === 'pause') return 'We’ve paused your matching.';
  if (s.kind === 'suspend') return s.forGood === 'yes' ? 'Your account is closed.' : 'Your account is suspended.';
  const part = s.part ?? 'messages';
  return `${PARTS[part]} ${verb(part)} closed to you until ${dayName(endOf(s)!)}.`;
}

/** One appeal a step: waiting, or answered. */
export const appealOf = (all: Case[], decided: ReturnType<typeof cases>['decided'], s: Step) => {
  const c = all.find((x) => x.kind === 'appeal' && x.step === s.id);
  return c ? { c, d: decided[c.id] } : undefined;
};
