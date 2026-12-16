/** Enough to tell a typo from an address. Anything stricter belongs on the
 *  server, which is the only place that can actually know. */
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
