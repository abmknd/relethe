/**
 * WHAT A POST IN A ROOM IS FOR (owner, 2026-12-23). One to three of these,
 * Discourse unless you say otherwise.
 *
 *     discourse  a conversation, the default
 *     salon      about a salon
 *     offer      a favor, or something of value to give
 *     ask        a question, or a favor wanted
 *     tea        a personal update, or something worth passing on
 *     admin      an instruction or announcement everyone should see. Only for
 *                whoever runs the room
 *     urgent     needs an answer soon. A member's, in admin's place and colour
 */
export const POST_TAGS = {
  discourse: { label: 'Discourse', tone: 'primary' },
  salon: { label: 'Salon', tone: 'secondary' },
  offer: { label: 'Offer', tone: 'success' },
  ask: { label: 'Ask', tone: 'neutral' },
  tea: { label: 'Tea', tone: 'warning' },
  admin: { label: 'Admin', tone: 'error' },
  urgent: { label: 'Urgent', tone: 'error' },
} as const;
export type PostTag = keyof typeof POST_TAGS;
export const POST_TAG_MAX = 3;
