import type { ChatEntry } from './messagesData';
import { ENDORSED, MATCHES } from './appDemo';
import { personaFor } from './personas';
import { MEETINGS } from './upcomingData';
import { dateOf } from './upcomingStore';

/** HOW A MATCH'S THREAD STARTS: Relethe introduces the two of you, here and by
 *  email, then says what has happened with the call. What happens from now on is in
 *  `dmStore.ts`. */

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const an = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

export const matchOf = (name: string) => MATCHES.find((m) => m.name === name);

export const introLine = (name: string) => `Elena, please meet ${name}.`;

/** THE CALL YOU HAVE BOOKED, AS A MESSAGE (owner, 2026-12-28; it was a strip under the
 *  title). There is only ever one. It comes after the introduction, again after each
 *  change of plan, and the next call you have comes back today. */
export function withMeeting(before: ChatEntry[], now: ChatEntry[], next: boolean): { before: ChatEntry[]; now: ChatEntry[] } {
  const at = now.map((e) => e.kind === 'status' && Boolean(e.plan)).lastIndexOf(true);
  /* Asked if you're ready: that is the call now, until you answer. */
  if (now.map((e) => e.kind).lastIndexOf('ready') > at) return { before, now };
  if (at >= 0) {
    const e = now[at];
    return { before, now: [...now.slice(0, at + 1), { kind: 'meeting', time: (e.kind === 'status' && e.time) || '09:30 AM' }, ...now.slice(at + 1)] };
  }
  if (next) return { before, now: [{ kind: 'meeting', time: '09:30 AM' }, ...now] };
  const day = before.findIndex((e, i) => i > 0 && e.kind === 'date');
  const end = day < 0 ? before.length : day;
  return { before: [...before.slice(0, end), { kind: 'meeting', time: '09:00 AM' }, ...before.slice(end)], now };
}

export function matchThread(name: string): ChatEntry[] | undefined {
  const m = matchOf(name);
  if (!m) return undefined;
  const first = name.split(' ')[0];
  const p = personaFor({ name });
  const call = MEETINGS.find((x) => x.name === name);
  const when = call && `${dateOf(call.when)} (EST)`;
  const out: ChatEntry[] = [
    { kind: 'date', label: m.introduced },
    {
      kind: 'automated',
      time: '09:00 AM',
      text: [
        introLine(name),
        ...(p ? [`${first} is ${an(p.vocation)} ${p.vocation}, based in ${p.location}.`] : []),
        ...(call ? [`You both like ${list(call.shared)}.`] : []),
        'We found a time you’re both free for a video call, here on Relethe.',
      ],
    },
  ];
  if (call?.confirmed) out.push({ kind: 'status', text: `${first} confirmed the call.` });
  if (call?.moved === 'them') out.push({ kind: 'status', text: `${first} moved the call to ${when}.`, bad: true });
  if (call?.moved === 'you') out.push({ kind: 'status', text: `You moved the call to ${when}.` });
  if (m.dropped) out.push({ kind: 'status', text: `${first} cancelled the call.`, bad: true });
  if (m.met) out.push({ kind: 'date', label: m.met.split(',').slice(0, 2).join(',') }, { kind: 'status', text: `You and ${first} met.` });
  if (ENDORSED.some((x) => x.name === name)) out.push({ kind: 'status', text: `You endorsed ${first}.` });
  if (m.met && m.inTouch) out.push({ kind: 'in', text: 'Still turning over your last question. Same again soon?', time: '08:20 PM' });
  return out;
}
