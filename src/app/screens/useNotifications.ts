import { useState } from 'react';
import { createStore } from './store';
import {
  NOTIFICATIONS, UPDATE_NOTIFICATIONS,
  type NotificationFilter, type NotificationRecord,
} from './notificationsData';

/** One list, and `Updates` is part of it: a product change is something that
 *  reached you, so it belongs in All alongside everything else that did. */
const list = createStore<NotificationRecord[]>([...NOTIFICATIONS, ...UPDATE_NOTIFICATIONS]);

/** Something just reached you: it goes to the top, unread. */
export const addNotification = (n: NotificationRecord) => list.set((xs) => [n, ...xs]);

/** The page's own state, so `PrototypePage` holds one object rather than
 *  five. Read is sticky for the session, which is what a prototype needs for
 *  the read state to be worth anything. */
export function useNotifications() {
  const items = list.use();
  const [filter, setFilter] = useState<NotificationFilter>('All');
  const [query, setQuery] = useState('');
  const [pauseAll, setPauseAll] = useState(false);
  const [quiet, setQuiet] = useState(true);

  return {
    items, filter, query, pauseAll, quiet,
    setFilter, setQuery, setPauseAll, setQuiet,
    open: (id: string) =>
      list.set((xs) => xs.map((n) => (n.id === id ? { ...n, unread: false } : n))),
    markAll: () => list.set((xs) => xs.map((n) => ({ ...n, unread: false }))),
  };
}
