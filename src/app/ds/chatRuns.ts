/**
 * THE CHAT RULE (owner, 2026-12-21), for every thread in the product.
 *
 * Messages from one person sent within three minutes of each other, with
 * nobody else and no date or notice between them, are ONE RUN: said in one
 * breath, so signed once. Only the last carries the avatar and the time. Over
 * three minutes apart, each is signed.
 *
 * THE RHYTHM says the same thing in space, and only these three gaps exist:
 *
 *     8    bubble to bubble inside a run, and to a pair of answers under them
 *     6    the last bubble to its avatar and time
 *     24   one run to the next, and around a date or a notice
 *
 * The inner gap is the one between a question's answers (owner, 2026-12-26; it
 * was 4). The outer is three times it, because the avatar row sits
 * between two runs and has to read as the end of the first, not the start of
 * the second.
 */
export const RUN_MINUTES = 3;

export const CHAT_GAP = { inside: 'mt-[8px]', between: 'mt-[24px]' } as const;

/** The two halves of one run: 8 between bubbles, 6 to the signature. */
export const RUN = 'flex w-full flex-col gap-[8px] [&>[data-part=meta]]:-mt-[2px]';

/** Who said it and when ("06:26 AM"); `null` for a date, a notice, a card. */
export type Said = { who: string; time: string } | null;

function minutes(time: string): number | null {
  const m = /(\d{1,2}):(\d{2})\s*([ap])/i.exec(time);
  if (!m) return null;
  return (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toLowerCase() === 'p' ? 720 : 0);
}

function sameRun(a: Said | undefined, b: Said | undefined): boolean {
  if (!a || !b || a.who !== b.who) return false;
  const from = minutes(a.time);
  const to = minutes(b.time);
  if (from === null || to === null) return a.time === b.time;
  /* Across midnight, 11:59 PM to 12:01 AM is two minutes. */
  return (to - from + 1440) % 1440 <= RUN_MINUTES;
}

/** Where entry `i` sits: its gap above, and whether it signs. */
export function chatRun(said: Said[], i: number): { gap: string; signs: boolean } {
  return {
    gap: i === 0 ? '' : sameRun(said[i - 1], said[i]) ? CHAT_GAP.inside : CHAT_GAP.between,
    signs: !sameRun(said[i], said[i + 1]),
  };
}
