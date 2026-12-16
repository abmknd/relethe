import { PROFILE_MINE } from './profileData';
/**
 * SETTINGS DATA — the copy and the tab list, kept out of `settings.tsx`.
 *
 * Split off for the fast-refresh boundary: a module that exports a constant
 * beside a component loses it, and the six settings pages are exactly the kind
 * of surface you want to edit with the state still in place.
 */

/**
 * A `signal-banner`'s text, as the file writes it: a run of spans where the
 * SETTING NAMES are `text/default/highlight-blue` and the connective tissue is
 * `text/default/heading`.
 *
 * These were flat strings and every tip rendered entirely black, which lost
 * the one thing the banner is doing — pointing at a control by name. A plain
 * string here is plain text; `{ link }` is a blue phrase.
 */
export type TipPart = string | { link: string };

/**
 * ELENA'S ACCOUNT, for `settings / account`. The frame draws every field as a
 * grey placeholder; the pitch build is always populated, so her details fill
 * them (owner's direction, 2026-12-16). The location is her profile's; the
 * email and birthday are crafted for the persona, as the rest of her is.
 */
export const ACCOUNT = {
  email: 'elena@voss.design',
  birthday: '14/03/1991',
  location: PROFILE_MINE.location,
} as const;


/**
 * HOW YOU MOVE BETWEEN THE SIX SETTINGS PAGES.
 *
 * FIGMA DRAWS NO WAY TO. Each of the six frames is a leaf: a `modal-bar` with
 * a title and a SAVE button, a back arrow that is `hidden` on all six, and no
 * index, no tabs, no list. The dropdown's "Settings" row points at the group,
 * not at one page.
 *
 * So this is prototype navigation, and it is flagged as such rather than
 * presented as the file's. It is built from `Tab Bar` and `Toggle Button` —
 * the same pair `home / activity` uses for its three streams — so it is at
 * least made of components the file does have, placed the way it places them.
 */
export const SETTINGS_TABS = [
  'Account', 'Availability', 'Preferences', 'Privacy', 'Security', 'Notifications',
] as const;

export type SettingsTab = (typeof SETTINGS_TABS)[number];

/**
 * The two `signal-banner` tips in each page's `related-settings`, read off
 * `bar-content` on all five: account 1334:38690, preferences 1334:38656,
 * privacy 1334:38622, security 1334:38588, notifications 1330:38122.
 *
 * Privacy had NO tips at all here, which is why its panel measured 88 against
 * the frame's 248.
 */
export const SETTINGS_TIPS: Record<SettingsTab, TipPart[][]> = {
  Account: [
    [
      'Keep your details current by reviewing ', { link: 'Email address' }, ', ',
      { link: 'Location' }, ', and ', { link: 'Languages' }, '.',
    ],
    ['Add another sign-in option by connecting ', { link: 'Apple' }, '.'],
  ],
  /** `settings / availability` 1313:44097 has no right sidebar at all. */
  Availability: [],
  Preferences: [
    [
      'For a more focused feed, turn on ', { link: 'Show only verified' },
      ' and keep ', { link: 'Show sensitive stuff' }, ' off.',
    ],
    [
      'Prefer posts in order? Set ', { link: 'Timeline ranking' }, ' to ',
      { link: 'Chronological' }, '.',
    ],
  ],
  Privacy: [
    [
      'Keep your content within your circle by turning on ', { link: 'Private posts' },
      ' and reviewing ', { link: 'Post tagging' }, '.',
    ],
    ['Protect calls by keeping ', { link: 'Allow recording' }, ' off unless everyone agrees.'],
  ],
  Security: [
    [
      'Set up ', { link: 'Two-factor authentication' }, ' with ', { link: 'Text message' },
      ' or an ', { link: 'Authentication app' }, '.',
    ],
    ['Review ', { link: 'Active sessions' }, ' and sign out of devices you don’t recognize.'],
  ],
  Notifications: [
    /* "Likes" is NOT blue here where "Replies" and "Messages" are. That is the
       file's own slip (1330:38126) and it is transcribed, not tidied. */
    [
      'For a quieter experience, turn off Likes and keep ', { link: 'Replies' },
      ' and ', { link: 'Messages' }, ' on.',
    ],
    ['To avoid missing important changes, keep ', { link: 'Match Updates' }, ' on.'],
  ],
};

/**
 * THE ILLUSTRATED CARD IS PER-PAGE, AND THERE IS NO `LEARN MORE` ON ANY OF
 * THEM.
 *
 * One shared card with an action was rendering on every page at 316 tall. The
 * file draws five, each with its own title and copy, each 268 — security is
 * 288 because its body runs four lines where the others run three — and not
 * one of them has an `actions-row`.
 *
 * They are otherwise the same drawing and the same picture:
 * `networked_city_lights 1` as a 320 square at y=-90.433 inside a 140 band, on
 * `surface/neutral/default` behind a 1px `border/neutral/default`.
 *
 *     account        1334:38677   268
 *     preferences    1334:38643   268
 *     privacy        1334:38609   268
 *     security       1334:38575   288
 *     notifications  1330:38110   268
 *
 * `lead` is the opening phrase in `text/default/highlight-blue`; `rest` is the
 * remainder in `text/default/subtle`. Every one of the five is built that way.
 */
export type SettingsCard = { title: string; lead: string; rest: string };

export const SETTINGS_CARDS: Record<SettingsTab, SettingsCard | null> = {
  Account: {
    title: 'Keep your account current',
    lead: 'Account settings',
    rest: ' keep your personal details, languages, and connected services up to date.',
  },
  Availability: null,
  Preferences: {
    title: 'Shape your feed',
    lead: 'Preferences',
    rest: ' let you decide what appears in your feed and how your timeline is organized.',
  },
  Privacy: {
    title: 'Your privacy, your choice',
    lead: 'Privacy settings',
    rest: ' let you control who sees your content, joins your calls, and finds your profile.',
  },
  Security: {
    title: 'Secure your account',
    lead: 'Security settings',
    rest: ' help protect your account. Set up two-factor authentication and review active sessions regularly.',
  },
  Notifications: {
    title: 'Stay in the loop',
    lead: 'Notifications',
    rest: ' help you catch the moments that matter — new matches, introductions, replies, and invitations.',
  },
};

/*
 * `SETTINGS_NODE` WAS HERE, and it is gone because all six pages are built.
 * It fed a placeholder that named the frame an unbuilt tab was waiting on;
 * with the union exhausted that branch narrows to `never`, so the map had no
 * reader left. Each page's own file carries its node instead. For the record:
 *
 *     Account        1256:21675
 *     Availability   1313:44097      the 764-wide one
 *     Preferences    1323:49611
 *     Privacy        1323:50302
 *     Security       1323:50912
 *     Notifications  1323:51522
 */
