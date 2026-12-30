import { blueUpdateToast, orangeDoneToast } from '../ds';
import { InformationDiamondIcon } from '../../assets/system-icons';
import { cases, changeStep, file, keepSteps, takeStep, useCases, watchCases, type NewStep, type Step } from './casesStore';
import { dayAt, dayIn, dayName, minutesNow } from './demoDays';
import { ME } from './roomsSeed';
import { PAUSE, pauseNow, savedAvailability } from './settingsStore';
import { appealOf, endOf, isOn, matchingOff, overName, stepName, stepSays, type Shut } from './standing';
import { addNotification } from './useNotifications';

/**
 * WHAT RELETHE HAS DONE ABOUT YOU, on your side of it (owner, 2026-12-30). Solutions takes
 * the step in a member's file, in another tab of the same browser, and it reaches you here
 * at once. For looking at one: `?standing=warned`, `paused`, `messages`, `rooms`,
 * `matching`, `suspended`.
 */
const mine = (steps: Step[]) => steps.filter((s) => s.who === ME);
const offNow = () => mine(cases().steps).find((s) => isOn(s) && matchingOff(s));
/** Whether matching is off because of us. You can't turn that back on yourself. */
export const matchingShut = () => Boolean(offNow());

export function useMyStanding() {
  const { cases: list, decided, steps } = useCases();
  const on = mine(steps).filter(isOn);
  return {
    warned: mine(steps).find((s) => s.kind === 'warn' && !s.over && !s.read),
    suspended: on.find((s) => s.kind === 'suspend'),
    matching: on.find(matchingOff),
    shut: (part: Shut) => on.find((s) => s.part === part),
    appeal: (s: Step) => appealOf(list, decided, s),
    /** The heaviest one an appeal from Support is about. */
    latest: on.filter((s) => s.told && !appealOf(list, decided, s)).at(-1),
  };
}
export const readWarning = (s: Step) => changeStep(s.id, { read: true });

export function appeal(s: Step, why: string, words: string) {
  const before = mine(cases().steps).filter((x) => x.id !== s.id);
  const warnings = before.filter((x) => x.kind === 'warn' && !x.over).length;
  file({
    kind: 'appeal', by: ME, about: ME, step: s.id, why, words,
    record: before.map((x) => [dayName(dayAt(x.at)), `${stepName(x, x.until)}.`]),
    history: [['Warnings', warnings ? String(warnings) : 'None'], ['Appeals before this', String(cases().cases.filter((c) => c.kind === 'appeal' && c.by === ME).length || 'None')]],
  });
}

const bell = (id: string, text: string) =>
  addNotification({
    id, kind: 'Releases', day: 'Today', unread: true, lead: { glyph: InformationDiamondIcon }, text: [{ strong: text }], from: 'Relethe',
    when: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(),
  });

const SCENES: Record<string, Omit<NewStep, 'who' | 'why'>> = {
  warned: { kind: 'warn', told: 'We heard that your calls have been mostly about what you sell. Get to know people before you offer them anything.' },
  paused: { kind: 'pause', told: 'Three people told us your calls ended after a few minutes, with no word why. Tell us you’ll stay, or leave kindly, and we’ll start again.' },
  messages: { kind: 'limit', part: 'messages', until: dayIn(7), told: 'You sent the same message, with a link, to three people. Messages are for talking, not selling.' },
  rooms: { kind: 'limit', part: 'rooms', until: dayIn(7), told: 'Two of your posts named someone who had asked you not to. Leave other people’s stories to them.' },
  matching: { kind: 'limit', part: 'matching', until: dayIn(14), told: 'You asked two people for money on a first call. That isn’t what an introduction is for.' },
  suspended: { kind: 'suspend', told: 'You kept writing to someone after they asked you to stop. We take that seriously, every time.' },
};

/** What each step was when you last heard about it. */
const heard = new Map<string, string>();
let shutByUs = false;
let wasPaused = false;
function look(fresh: boolean) {
  mine(cases().steps).forEach((s) => {
    const now = s.over ? 'over' : `${endOf(s) ?? ''}${s.forGood === 'yes' ? 'good' : ''}`;
    const was = heard.get(s.id);
    if (was === now) return;
    heard.set(s.id, now);
    if (s.over) {
      if (was === undefined) return;
      const text = `${overName(s)}.${s.over.appeal ? ' You were right to ask.' : ''}`;
      bell(`${s.id}-over`, text);
      blueUpdateToast(text);
      return;
    }
    const text = was === undefined ? stepSays(s) : s.kind === 'limit' ? `We looked again. It now ends on ${dayName(endOf(s)!)}.` : stepSays(s);
    bell(`${s.id}-${now}`, text);
    if (fresh && s.kind !== 'warn' && s.kind !== 'suspend') orangeDoneToast(text);
  });
  const off = matchingShut();
  if (off === shutByUs) return;
  shutByUs = off;
  if (off) wasPaused = savedAvailability().status[PAUSE];
  pauseNow(off || wasPaused);
}
/** The answer to an appeal that changes nothing. The others say so as the step changes. */
export const appealKept = () => {
  bell(`kept-${Date.now()}`, 'We looked at your appeal. Our decision stays as it is.');
  orangeDoneToast('We looked at your appeal. Our decision stays as it is.');
};

/** Listens for as long as the prototype is open. What was done to you in the demo is
 *  forgotten an hour later, so nobody is locked out of it for good. */
let begun = false;
export function startStanding() {
  /* React starts it twice in development: the scene is shown once. */
  if (begun) return watchCases(() => look(true));
  begun = true;
  const scene = SCENES[new URLSearchParams(window.location.search).get('standing') ?? ''];
  keepSteps((s) => s.who !== ME || (s.why !== 'Shown by the prototype.' && minutesNow() - s.at < 60));
  if (scene) takeStep({ ...scene, who: ME, why: 'Shown by the prototype.' });
  look(false);
  return watchCases(() => look(true));
}
