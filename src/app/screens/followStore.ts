import { createStore } from './store';

/** WHO YOU FOLLOW, by handle: every menu, FOLLOW and hover card reads this one
 *  list. No back end, so a reload starts over from these. */
export const follows = createStore<string[]>(['@irismorrow', '@anyakurosawa', '@abelkant', '@priyanair']);
export const setFollows = (handle: string, on: boolean) =>
  follows.set((l) => (on ? [...new Set([...l, handle])] : l.filter((x) => x !== handle)));
