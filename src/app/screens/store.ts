import { useSyncExternalStore } from 'react';

/** `?empty`: someone who has just joined. They have nothing of their own yet; what other
 *  people post and host is there. */
export const isNew = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('empty');

/**
 * A VALUE TWO COLUMNS READ. A page's middle column and its aside are siblings
 * with no parent of their own, so a change in one (an interest picked, a
 * meeting moved) could not reach the other. This is the smallest thing that
 * fixes it: a value outside React that both subscribe to. It lives for the
 * session; there is no backend behind the prototype.
 */
export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  const get = () => value;
  const set = (next: T | ((v: T) => T)) => {
    value = typeof next === 'function' ? (next as (v: T) => T)(value) : next;
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  };
  const useValue = () => useSyncExternalStore(subscribe, get);
  return { get, set, use: useValue, watch: subscribe };
}
