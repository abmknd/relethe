import { clockNow, dms, tell } from './dmStore';
import { live } from './roomsStore';
import { matchLeft } from './matchCallStore';
import { meetings } from './upcomingStore';
import { addNotification } from './useNotifications';

/** THIRTY MINUTES BEFORE A CALL (owner, 2026-12-30): your messages with them ask whether
 *  you'll be there, and the bell says so. Once for each call. In the prototype the half
 *  hour arrives 20 seconds in, or at once on `?call=soon`. */
const soon = new URLSearchParams(window.location.search).get('call') === 'soon';
let asked = false;
export function startReminders() {
  if (asked) return;
  asked = true;
  const at = meetings.get()[0]?.when;
  window.setTimeout(() => {
    const m = meetings.get()[0];
    if (!m || m.when !== at || live.get()?.h.host === m.name || matchLeft.get()) return;
    if (dms.get()[m.name]?.entries.some((e) => e.kind === 'ready')) return;
    const first = m.name.split(' ')[0];
    tell(m.name, { kind: 'ready', time: clockNow() }, `Your call with ${first} starts in 30 minutes.`);
    addNotification({
      id: `soon-${m.handle}`, kind: 'Matching', day: 'Today', unread: true, lead: { person: m.name, avatar: m.avatar },
      text: ['Your call with ', { strong: m.name }, ' starts in 30 minutes.'], from: 'Matching',
      when: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(),
    });
  }, soon ? 1000 : 20000);
}
