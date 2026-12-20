import type { ReactNode } from 'react';
import {
  BrokenBall, BrokenGear, EmptyBox, SuccessFlutter,
} from '../../assets/spot-illustrations';
import { Button } from './Button';
import type { Glyph } from './Icon';
import { BODY_3A } from './type';

/**
 * EMPTY STATE — one component, four kinds of end-of-the-road.
 *
 * The four are not interchangeable and the distinction is the whole point:
 *
 *   `empty`   the page works, there is simply nothing in it yet. The user's
 *             move. An open box turning slowly, because nothing is wrong.
 *   `client`  the request did not arrive — offline, flaky, a bad route. Their
 *             end. A ball built from bricks that stops holding together.
 *   `server`  we broke it. Ours. A gear that rolls, cracks and snaps.
 *   `success` you finished the thing. Ours to celebrate, yours to leave. A
 *             butterfly that flies up out of the card while confetti falls
 *             in behind it, for good: `success-flutter`, which replaced the
 *             self-building monument (and, briefly, a fairy).
 *
 * Getting the first three backwards is the failure mode worth guarding:
 * telling someone their connection is bad when our server is down sends them
 * to reboot their router, and apologising for an outage when their wifi
 * dropped makes us look like we do not know what is happening. `success` is
 * the fourth because reaching the bottom of a queue is NOT an empty state:
 * the open box says "nothing arrived", and the whole point of the suggestion
 * run is that ten things arrived and you dealt with all of them.
 *
 * COPY IS BAKED IN for `client` and `server` and overridable for `empty` and
 * `success`. The two error states say the same thing everywhere they appear,
 * and a per-caller override is how a hundred slightly different apologies get
 * written. A success is per-surface by nature — what you just finished is
 * different every time.
 */

export type EmptyStateKind = 'empty' | 'client' | 'server' | 'success';

/** A spot illustration: owns its natural width, takes a height. */
export type SpotArt = (p: { size?: number; bleed?: boolean }) => JSX.Element;

/** Each illustration owns its own natural width and still frame, so this only
 *  picks which mark belongs to which kind of nothing. */
const PRESET: Record<EmptyStateKind, { Art: SpotArt; title: string; body: string }> = {
  empty: {
    Art: EmptyBox,
    title: 'Nothing here yet.',
    body: 'Once there is something worth showing, it will show up here.',
  },
  client: {
    Art: BrokenBall,
    title: 'Oops, don’t look at us...',
    body: 'Looks like things are laggy on your end. Refresh or try again later',
  },
  server: {
    Art: BrokenGear,
    title: 'Don’t worry, this is on us.',
    body: 'We’re currently looking into the issue and will fix it asap. Sorry 😬',
  },
  success: {
    Art: SuccessFlutter,
    title: 'That’s all for this week.',
    body: 'Come by next week for the next batch of 10 suggestions.',
  },
};

export function EmptyState({
  kind,
  title,
  body,
  action,
  onAction,
  glyph,
  art,
  bleed = false,
  extra,
}: {
  kind: EmptyStateKind;
  /** `empty` and `success` are per-page and expected to override. The error
   *  copy is fixed. */
  title?: string;
  body?: ReactNode;
  action?: string;
  onAction?: () => void;
  /**
   * The glyph inside the action, which is `Button` at `Style=with-icon`.
   *
   * This used to be a note saying it could not be done because `Button` took
   * no glyph. `Button` takes one now — 16px at the set's base gap of 2 — so
   * the note is a prop, and the mock's NEW CHAT button can carry its plus.
   */
  glyph?: Glyph;
  /**
   * The mark, for `empty` and `success` only. `Empty States: Copy Spec` maps
   * a mark PER PAGE (eleven of them), so the kind cannot pick it alone: a
   * kind is the class of nothing, the art is which nothing. Ignored on the
   * two error kinds for the same reason their copy is fixed.
   */
  art?: SpotArt;
  /** On a modal: let the dialog clip the art, not its canvas, so a bird or
   *  train leaving and confetti across the width run to the dialog's edge. */
  bleed?: boolean;
  /** Between the copy and the action: a control the state carries, such as
   *  a success state's `RecipientsDropdown`. Not inside the paragraph. */
  extra?: ReactNode;
}) {
  const preset = PRESET[kind];
  const isError = kind === 'client' || kind === 'server';
  const Art = (!isError && art) || preset.Art;

  return (
    <div
      // `status` for the empty and success cases, `alert` for a failure: a
      // screen reader should interrupt for a broken page, and not for an
      // empty one or for good news.
      role={isError ? 'alert' : 'status'}
      className="flex flex-col items-center px-[32px] py-[56px] text-center"
    >
      <Art size={180} bleed={bleed} />
      <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
        {title ?? preset.title}
      </h2>
      <p className={'mt-[12px] max-w-[42ch] text-[var(--text-default-caption)] ' + BODY_3A}>
        {body ?? preset.body}
      </p>
      {extra && <div className="mt-[16px] flex justify-center">{extra}</div>}
      {action && (
        <span className="mt-[24px]">
          <Button tone="fill" glyph={glyph} onClick={onAction}>
            {action}
          </Button>
        </span>
      )}
    </div>
  );
}
