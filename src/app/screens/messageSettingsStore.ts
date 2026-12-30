import { createStore } from './store';

/** MESSAGE SETTINGS, from Messages' own menu. They take effect as you pick them. */
export const REQUESTS = ['Everyone', 'Verified members', 'People in your rooms', 'No one'] as const;
export const CALLS = ['Anyone you message', 'Your matches only', 'No one'] as const;

export const messageSettings = createStore<{ requests: string; calls: string; receipts: boolean; lastSeen: boolean }>({
  requests: 'Everyone', calls: 'Your matches only', receipts: true, lastSeen: true,
});
