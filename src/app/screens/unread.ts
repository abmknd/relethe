import { useCallback } from 'react';
import { CONVERSATIONS } from './messagesData';
import { dms, readTo } from './dmStore';
import { createStore, isNew } from './store';

/** MARK ALL AS READ, and the threads you marked as unread again. */
export const readMarks = createStore<{ all: boolean; unread: string[] }>({ all: false, unread: [] });

/** Has this person left you a message you haven't read? One answer, for the list in
 *  Messages and for the dot on their picture everywhere else. */
export function useUnread(): (name: string) => boolean {
  const sent = dms.use();
  const seenTo = readTo.use();
  const marks = readMarks.use();
  return useCallback((name) => {
    if (marks.unread.includes(name)) return true;
    /* Something came from them, or from us, since you last had it open. */
    if ((sent[name]?.entries.slice(seenTo[name] ?? 0) ?? []).some((e) => e.kind === 'in' || e.kind === 'ready' || e.kind === 'missed' || (e.kind === 'status' && !e.yours))) return true;
    return !marks.all && !(name in seenTo) && Boolean(CONVERSATIONS.find((c) => c.name === name)?.unread);
  }, [sent, seenTo, marks]);
}

/** Is anything unread, for the dot on Messages itself. */
export function useAnyUnread() {
  const from = useUnread();
  const sent = dms.use();
  return !isNew && [...CONVERSATIONS.map((c) => c.name), ...Object.keys(sent)].some(from);
}
