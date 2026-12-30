import { useEffect, useState } from 'react';
import { CONVERSATIONS } from './messagesData';
import { dms } from './dmStore';
import { messageSettings } from './messageSettingsStore';
import { personaFor, postsFor } from './personas';
import { live } from './roomsStore';

/**
 * WHEN SOMEONE WAS LAST HERE, from one place (owner, 2026-12-30). It used to be a line
 * typed beside each conversation, so it could say an hour ago under a message sent just
 * now. It is now the latest of everything they did: opened Relethe, wrote to you, posted,
 * or did something in this session. In a call or a room with you, they are here.
 */
const HOUR = 60;
const DAY = 24 * HOUR;

/** When they last opened Relethe, in minutes before you arrived. */
const OPENED: Record<string, number> = {
  'Iris Morrow': HOUR, 'Anika Sharma': 12 * HOUR, 'Daniel Hartmann': 4 * HOUR, 'Theo Lark': 17 * HOUR, 'River Castellano': 26 * HOUR,
};
/** On Relethe for as long as you are. */
const ONLINE = ['Marcus Jin'];
const arrived = Date.now();

/** "3h" or "1d" on a post, in minutes. A dated one is too old to matter. */
function minutesOf(time = '') {
  const m = /^(\d+)\s*(m|h|d)/.exec(time);
  return m ? Number(m[1]) * { m: 1, h: HOUR, d: DAY }[m[2] as 'm' | 'h' | 'd'] : Infinity;
}

function minutesAway(name: string) {
  const since = (Date.now() - arrived) / 60000;
  const wrote = CONVERSATIONS.find((c) => c.name === name && !c.quiet)?.ago ?? Infinity;
  const p = personaFor({ name });
  const posted = p ? Math.min(...postsFor(p).map((x) => minutesOf(x.time)), Infinity) : Infinity;
  const before = Math.min(OPENED[name] ?? Infinity, wrote, posted);
  const now = dms.get()[name]?.heard;
  return now ? (Date.now() - now) / 60000 : before + since;
}

/** Under their name: "Active now", or "Last seen: 3hrs ago". Nothing when one of you hides
 *  it, or when it has been so long that it says nothing. */
export function usePresence(name: string) {
  return usePresences()(name);
}

/** The same for anyone, so the green dot and the line can never disagree. */
export function usePresences(): (name: string) => { here: boolean; text: string } | null {
  dms.use();
  const l = live.use();
  const { lastSeen } = messageSettings.use();
  /* "Active now" runs out by itself. */
  const [, tick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 30000);
    return () => window.clearInterval(t);
  }, []);
  return (name) => presenceOf(name, l, lastSeen);
}

function presenceOf(name: string, l: ReturnType<typeof live.get>, lastSeen: boolean): { here: boolean; text: string } | null {
  if (l?.h.on.includes(name) || (l?.h.host === name && l.them === 'here')) return { here: true, text: l.h.meet ? 'In your call' : 'Active now' };
  if (!lastSeen) return null;
  const m = ONLINE.includes(name) ? 0 : minutesAway(name);
  if (m < 2) return { here: true, text: 'Active now' };
  if (m === Infinity) return null;
  const n = Math.floor(m < HOUR ? m : m < DAY ? m / HOUR : m / DAY);
  const ago = m < HOUR ? `${n} minutes ago` : m < DAY ? `${n}${n === 1 ? 'hr' : 'hrs'} ago` : n === 1 ? 'yesterday' : `${n} days ago`;
  return { here: false, text: `Last seen: ${ago}` };
}
