import { createContext } from 'react';

/**
 * THE DOT ON SOMEONE'S PICTURE (owner, 2026-12-30). It has two meanings and one per place:
 *
 *   online    Green 600    in Messages: they are here now
 *   message   Orange 600   anywhere else: they left you a message you haven't read
 *
 * The app says who; `Avatar` draws it from 40 up. `null` is no dots, as in a call.
 */
export type AvatarDot = 'online' | 'message';
/**
 * WHERE A DOT SITS on a round thing `px` across: its middle on the edge, up and to the
 * right, so half of it is on the picture. The edge you see is 2 in, inside the ring.
 */
export const dotInset = (px: number, dot: number) => 2 + (px - 4) * 0.1464 - dot / 2;
export const AvatarDotContext = createContext<((name: string) => AvatarDot | null) | null>(null);
