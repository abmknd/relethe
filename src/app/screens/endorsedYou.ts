import { karmaToast } from '../ds';
import { addNotification } from './useNotifications';
import { note } from './dmStore';
import { ENDORSED_CAP, ENDORSED_KARMA, endorsedThisMonth, endorsedYouLine, karmaLog } from './karmaData';
import { personaFor } from './personas';
import { createStore } from './store';

/** Who has endorsed you this session. Each of them does it once. */
const theirs = createStore<string[]>([]);

/** SOMEONE YOU MET ENDORSES YOU: your messages with them say so, a toast says what it
 *  earned, and it stays under the bell and on the Karma page (owner, 2026-12-28). */
export function endorsedYou(name: string) {
  const p = personaFor({ name });
  if (!p || theirs.get().includes(name)) return;
  theirs.set((all) => [...all, name]);
  const first = name.split(' ')[0];
  note(name, `${first} endorsed you.`, { theirs: true });
  const earns = endorsedThisMonth(karmaLog.get()) < ENDORSED_CAP;
  if (earns) karmaLog.set((log) => [endorsedYouLine(new Date().toLocaleDateString('en-CA'), name), ...log]);
  addNotification({
    id: `endorsed-${p.handle}`,
    kind: 'Matching',
    day: 'Today',
    when: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(),
    unread: true,
    lead: { person: p.name, avatar: p.avatar },
    text: earns
      ? [{ strong: p.name }, ' endorsed you after your call. You earned ', { strong: `${ENDORSED_KARMA} karmas` }, '.']
      : [{ strong: p.name }, ' endorsed you after your call. Two a month earn karma, and you’ve had yours.'],
    from: 'Matching',
  });
  if (earns) karmaToast(ENDORSED_KARMA, `${first}’s endorsement`);
}
