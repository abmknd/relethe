/**
 * SETTINGS DATA — the copy and the tab list, kept out of `settings.tsx`.
 *
 * Split off for the fast-refresh boundary: a module that exports a constant
 * beside a component loses it, and the six settings pages are exactly the kind
 * of surface you want to edit with the state still in place.
 */

export const ACCOUNT_TIPS = [
  'Keep your details current by reviewing Email address, Location, and Languages.',
  'Add another sign-in option by connecting Apple.',
];

export const SECURITY_TIPS = [
  'Set up Two-factor authentication with Text message or an Authentication app.',
  'Review Active sessions and sign out of devices you don’t recognize.',
];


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

export const SETTINGS_TIPS: Record<SettingsTab, string[]> = {
  Account: ACCOUNT_TIPS,
  Availability: [],
  Preferences: [
    'For a more focused feed, turn on Show only verified and keep Show sensitive stuff off.',
    'Prefer posts in order? Set Timeline ranking to Chronological.',
  ],
  Privacy: [],
  Security: SECURITY_TIPS,
  /* `signal-banner` 1330:38126 and 1330:38129 in `related-settings`. */
  Notifications: [
    'For a quieter experience, turn off Likes and keep Replies and Messages on.',
    'To avoid missing important changes, keep Match Updates on.',
  ],
};

/** Which frame each unbuilt tab is waiting on, so the placeholder names it. */
export const SETTINGS_NODE: Record<SettingsTab, string> = {
  Account: '1256:21675',
  Availability: '1313:44097 — 764 wide, with Day Selection and Tag Selection.',
  Preferences: '1323:49611 — a Feed block over two Tag Selections.',
  Privacy: '1323:50302 — four blocks, one of them a Radio Selection.',
  Security: '1323:50912',
  Notifications: '1323:51522',
};
