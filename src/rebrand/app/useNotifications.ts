import { useState } from 'react';
import {
  NOTIFICATIONS, UPDATE_NOTIFICATIONS,
  type NotificationFilter, type NotificationRecord,
} from './notificationsData';

/** One list, and `Updates` is part of it: a product change is something that
 *  reached you, so it belongs in All alongside everything else that did. */
const ALL: NotificationRecord[] = [...NOTIFICATIONS, ...UPDATE_NOTIFICATIONS];

/** The page's own state, so `AppPreviewPage` holds one object rather than
 *  five. Read is sticky for the session, which is what a prototype needs for
 *  the read state to be worth anything. */
export function useNotifications() {
  const [items, setItems] = useState<NotificationRecord[]>(ALL);
  const [filter, setFilter] = useState<NotificationFilter>('All');
  const [query, setQuery] = useState('');
  const [pauseAll, setPauseAll] = useState(false);
  const [quiet, setQuiet] = useState(true);

  return {
    items, filter, query, pauseAll, quiet,
    setFilter, setQuery, setPauseAll, setQuiet,
    open: (id: string) =>
      setItems((xs) => xs.map((n) => (n.id === id ? { ...n, unread: false } : n))),
    markAll: () => setItems((xs) => xs.map((n) => ({ ...n, unread: false }))),
  };
}
