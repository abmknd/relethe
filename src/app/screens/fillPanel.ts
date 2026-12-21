/**
 * A CHAT PANEL FILLS THE WINDOW. Messages and the Synthesizer hold a thread
 * between a bar and a composer, so their card is exactly the window less the
 * header (64) and the mainframe's 20 above and below: the whole container is
 * always in view, the thread scrolls INSIDE it, and the composer never leaves
 * its foot. On a phone the numbers are the top bar (56), the page's 12 and the
 * tab bar's clearance (104).
 */
export const FILL_WINDOW =
  'h-[calc(100dvh-104px)] min-h-[420px] max-[640px]:h-[calc(100dvh-172px-env(safe-area-inset-bottom))]';
