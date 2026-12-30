import type { ReactNode } from 'react';
import { InformationDiamondIcon } from '../../assets/system-icons';
import { BannerBadge } from './Compact';
import { Icon, type Glyph } from './Icon';
import { BODY_4A } from './type';

/**
 * THE THREE BANNERS (owner, 2026-12-21). One sentence each, on one text style,
 * with its values picked out in blue. The fill says what kind of sentence it is:
 *
 *     BannerAnnouncement   Yellow 100, the 8 radius, a badge in front. A
 *                          promise or a rule stated before you start: the
 *                          karma an invite earns, what a room is.
 *     BannerFyi            Blue 50, FULLY ROUND, a plain 16 info icon. A small
 *                          fact about the field it stands under.
 *     BannerInfo           Blue 50, the 12 radius, no icon. Why this person is
 *                          here: the foot of every Matches card.
 *
 * `SettingsBanner` is the fourth drawing, the tip in a settings aside, and
 * stays in the settings kit: it has no icon and no variant.
 */
export type BannerPart = string | {
  link: string;
  /** Makes it a real link, for a place in the app. */
  go?: () => void;
};

const BLUE = 'text-[var(--text-default-highlight-blue)]';

function words(parts: readonly BannerPart[], ink = BLUE): ReactNode {
  return parts.map((part, i) =>
    typeof part === 'string' ? part : part.go ? <button key={i} type="button" onClick={part.go} className={'rb-hit-exempt inline hover:underline ' + BODY_4A + ' ' + ink}>{part.link}</button> : <span key={i} className={ink}>{part.link}</span>,
  );
}

/**
 * The badge stands in a transparent box with 4 above and below, so a two-line
 * sentence and the 32 badge keep the same air. The badge itself is Yellow 400
 * with an OUTLINED glyph in Blue 600.
 */
export function BannerAnnouncement({ glyph, parts }: { glyph: Glyph; parts: readonly BannerPart[] }) {
  return (
    <div
      className={
        'flex w-full items-center gap-[12px] rounded-[8px] bg-[var(--surface-secondary-subtle-hover)] px-[14px] py-[12px] ' +
        'text-[var(--text-default-heading)] ' + BODY_4A
      }
      data-component="banner-announcement"
    >
      <span className="flex shrink-0 py-[4px]">
        <BannerBadge glyph={glyph} />
      </span>
      <p className="min-w-0 flex-1">{words(parts)}</p>
    </div>
  );
}

export function BannerFyi({ parts, glyph = InformationDiamondIcon }: { parts: readonly BannerPart[]; glyph?: Glyph }) {
  return (
    <div
      className={
        'flex w-full items-center gap-[8px] rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)] px-[16px] py-[10px] ' +
        'text-[var(--text-default-heading)] ' + BODY_4A
      }
      data-component="banner-fyi"
    >
      <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
        <Icon as={glyph} size={16} />
      </span>
      <p className="min-w-0 flex-1">{words(parts)}</p>
    </div>
  );
}

/**
 * BANNER INFO — `signal-banner` 908:23131, `SignalBanner` until 2026-12-21.
 *
 * The tinted strip at the bottom of a card that says WHY the person is there.
 * `surface/primary/subtle` on a 12 radius, `px-14 py-12`, Body 4A.
 *
 *     12 + 40 + 12 = 64 for two lines, 12 + 20 + 12 = 44 for one
 *
 * which is exactly why `match-card-2` is 192 where the other two are 212. The
 * card does not fix its own height; the banner's line count sets it.
 *
 * THE MIDDLE SPAN IS A SEPARATE COLOUR AND IT IS NOT ALWAYS BLUE. An upcoming
 * call reads `text/default/highlight-blue` because the date is actionable; a
 * meeting that already happened reads `text/default/subtle`. 908:23164 is the
 * grey one, so the tone is per-signal rather than a property of the component.
 */
export function BannerInfo({
  pre,
  link,
  post,
  parts,
  tone = 'blue',
  foot,
}: {
  pre?: string;
  link?: string;
  post?: string;
  /** For a banner with MORE THAN ONE highlight. `signal-banner` 1085:19219 on
   *  `matches / upcoming` colours two spans, the person and the city. */
  parts?: readonly BannerPart[];
  tone?: 'blue' | 'subtle';
  /** Under the sentence: who you know in a room you're invited to. */
  foot?: ReactNode;
}) {
  const list = parts ?? [pre ?? '', ...(link ? [{ link }] : []), post ?? ''];
  return (
    <div
      className="flex w-full flex-col gap-[12px] rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px]"
      data-node="908:23131"
      data-component="banner-info"
    >
      <p className={'min-w-0 text-[var(--text-default-heading)] ' + BODY_4A}>
        {words(list, tone === 'blue' ? BLUE : 'text-[var(--text-default-subtle)]')}
      </p>
      {foot}
    </div>
  );
}
