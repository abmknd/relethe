import type { ComponentType } from 'react';
import {
  BulbIcon, Calendar03Icon, ChartRadarIcon, SynthesizerOutlinedIcon, SmileIcon,
  UserAccountIcon, ViewIcon,
} from '../../assets/system-icons';
import cafeArt from '../../assets/app/cafe-illustration.webp';
import adamArt from '../../assets/app/creation-of-adam.webp';

/**
 * `synthesizer / subscription` 1545:51381 — every string and glyph the page
 * places, read off the frame.
 *
 * THE SEVEN FEATURES ARE ONE LIST, NOT TWO. Both plan cards print the same
 * seven rows in the same order; Basic greys the last three and Plus enables
 * all of them. Writing them twice is how the two cards end up disagreeing
 * about what Plus includes, so the list is the data and `plus` is a number.
 *
 * The glyphs are the ones the library already holds for this page —
 * `user-account` and `chart-radar` both carry `synthesizer / subscription`
 * 1545:51381 in their own generated headers, which is to say they were
 * imported FOR these two rows.
 */

export type Feature = { t: string; glyph: ComponentType<{ size?: number }> };

export const FEATURES: Feature[] = [
  { t: 'Weekly matching, up to 5 meetings', glyph: Calendar03Icon },
  { t: 'Flash Intros', glyph: SmileIcon },
  { t: 'Declared signals from onboarding', glyph: BulbIcon },
  { t: 'Observed engagement', glyph: ViewIcon },
  { t: 'Synth deep sessions', glyph: SynthesizerOutlinedIcon },
  { t: 'Public profile signals', glyph: UserAccountIcon },
  { t: 'Deep behavioral reading', glyph: ChartRadarIcon },
];

/** The first row again on Plus, which meets twice as many (owner's draft, 2026-12-29). */
export const PLUS_MEETINGS = 'Weekly matching, up to 10 meetings';

/** What Plus adds, as Activate Synth says it. */
export const ADDS: (Feature & { say: string })[] = [
  { t: 'Up to 10 meetings a week', say: 'Twice as many as Basic.', glyph: Calendar03Icon },
  { t: 'Synth deep sessions', say: 'Talk through who you’d like to meet next.', glyph: SynthesizerOutlinedIcon },
  { t: 'Public profile signals', say: 'What you share publicly helps Synth know you.', glyph: UserAccountIcon },
  { t: 'Deep behavioral reading', say: 'Synth learns from what holds your attention.', glyph: ChartRadarIcon },
];

/** How many of the seven the Basic plan lights up. The rest render greyed. */
export const BASIC_INCLUDES = 4;

export const PLANS = [
  {
    id: 'basic',
    title: 'Basic',
    badge: 'FREE',
    say: 'Try Relethe’s matching system for free.',
    price: '$0',
    per: '/ month',
    action: 'SWITCH TO BASIC',
    art: cafeArt,
    /**
     * WHICH BAND OF THE SQUARE THE 164 WINDOW SHOWS, as a percentage of
     * the image's own height so it holds at any column width.
     *
     * Solved rather than eyeballed: the exported frame's art band was
     * rescaled to the card's 357 and slid against the source square until the
     * squared difference bottomed out. Basic lands at 107/357 and Plus at
     * 98/357, which is a different band for each and not a shared rule.
     */
    artShift: '-30%',
  },
  {
    id: 'plus',
    title: 'Plus',
    badge: null,
    say: 'The sharpest matches Relethe can make.',
    price: '$10',
    per: '/ month',
    action: 'ACTIVATE',
    art: adamArt,
    artShift: '-27.45%',
  },
] as const;

/** `your-plan` 1545:51382 — the card at the top. */
export const PLAN = {
  name: 'Plus',
  price: '$10',
  per: 'USD / month',
  year: '$100 / year',
  offer: 'Go annual, save $20',
  card: { network: 'VISA', ending: 'Ending in 4242', expires: 'Expires 08/29' },
  renews: 'December 11, 2026',
};

export type Payment = { on: string; what: string; amount: string };

/** `billing-history` 1545:51476 — five rows, newest first. */
export const PAYMENTS: Payment[] = [
  { on: 'November 11, 2026', what: 'Plus, monthly', amount: '$10.00' },
  { on: 'October 11, 2026', what: 'Plus, monthly', amount: '$10.00' },
  { on: 'September 11, 2026', what: 'Plus, monthly', amount: '$10.00' },
  { on: 'August 11, 2026', what: 'Plus, monthly', amount: '$10.00' },
  { on: 'July 11, 2026', what: 'Plus, monthly', amount: '$10.00' },
];
