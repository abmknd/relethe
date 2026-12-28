/** Fetches every still ahead of time, so the first one shown is there at once.
 *  A page that may open many of these calls it once it is idle. */
export function warmPosters() {
  const get = () => {
    for (const src of Object.values(import.meta.glob<string>('./posters/*.webp', { eager: true, import: 'default' }))) new Image().src = src;
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(get, { timeout: 4000 });
  else setTimeout(get, 1500);
}
