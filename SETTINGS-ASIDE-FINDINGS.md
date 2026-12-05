# Settings aside: what Figma actually says (read, not yet built)

Read with `get_design_context` on 2026-12-05. Everything below is transcribed
from the file. Nothing here is built yet except where marked DONE.

## 1. The illustrated card is per-page, and it is NOT 340

Our build renders one shared card at **316** tall with a `LEARN MORE` action.
The file has **five different cards, none with an action**, and the comment in
`settings.tsx` claiming "the shared one is 340" is wrong.

Every card is the same drawing:

- 1px `border/neutral/default`, radius 16, `overflow-clip`
- `banner-image` **140** tall, holding `networked_city_lights 1` at
  `size-[320px] left-[-0.24px] top-[-90.43px]` — i.e. the crop already in
  `notificationsCard.tsx`: `height: '228.571%', top: '-64.595%'`.
  **Same artwork and same crop on all five**, so
  `src/rebrand/assets/app/networked-city-lights.png` serves every page.
- `card-content` `pt-16 pb-24 px-20`; `text-group` `gap-8`
- title: Title 2 (18/20 Medium) `text/default/heading`
- body: Body 3A (16/20 Regular) `text/default/subtle`, with the LEADING phrase
  in `text/default/highlight-blue`
- no action row at all

| page | node | height | title | body (blue part first) |
|---|---|---|---|---|
| account | 1334:38677 | 268 | Keep your account current | **Account settings** ` keep your personal details, languages, and connected services up to date.` |
| preferences | 1334:38643 | 268 | Shape your feed | **Preferences** ` let you decide what appears in your feed and how your timeline is organized.` |
| privacy | 1334:38609 | 268 | Your privacy, your choice | **Privacy settings** ` let you control who sees your content, joins your calls, and finds your profile.` |
| security | 1334:38575 | **288** | Secure your account | **Security settings** ` help protect your account. Set up two-factor authentication and review active sessions regularly.` |
| notifications | 1330:38110 | 268 | Stay in the loop | DONE — in `notificationsCard.tsx` |

Security is 288 because its body runs four lines where the others run three.
140 + 16 + 20 + 8 + 80 + 24 = 288; the rest are 140 + 16 + 20 + 8 + 60 + 24.

## 2. Every tip has blue inline highlights, and we render them flat

`SETTINGS_TIPS` is `string[]`. Each `signal-banner` is a run of spans with the
setting names in `text/default/highlight-blue`. The shape wanted is the one
`SignalBanner` already takes: `(string | { link: string })[]`.

`bar-content` is `px-16 pt-16 pb-20`, list `gap-12`; each banner is
`px-14 py-12` on a radius 8 of `surface/primary/subtle`, Body 4A (14/20).

**account** 1334:38690 (176)
1. `Keep your details current by reviewing ` **Email address** `, ` **Location** `, and ` **Languages** `.`
2. `Add another sign-in option by connecting ` **Apple** `.`

**preferences** 1334:38656 (196 — first banner is 84, two lines)
1. `For a more focused feed, turn on ` **Show only verified** ` and keep ` **Show sensitive stuff** ` off.`
2. `Prefer posts in order? Set ` **Timeline ranking** ` to ` **Chronological** `.`

**privacy** 1334:38622 (196) — WE HAVE NONE OF THIS. `SETTINGS_TIPS.Privacy`
is `[]`, which is why the panel measures 88 against the frame's 248.
1. `Keep your content within your circle by turning on ` **Private posts** ` and reviewing ` **Post tagging** `.`
2. `Protect calls by keeping ` **Allow recording** ` off unless everyone agrees.`

**security** 1334:38588 (176)
1. `Set up ` **Two-factor authentication** ` with ` **Text message** ` or an ` **Authentication app** `.`
2. `Review ` **Active sessions** ` and sign out of devices you don't recognize.`

**notifications** 1330:38122 (176)
1. `For a quieter experience, turn off Likes and keep ` **Replies** ` and ` **Messages** ` on.`
2. `To avoid missing important changes, keep ` **Match Updates** ` on.`

Note the file's own slip in notifications tip 1: "Likes" is NOT blue where
"Replies" and "Messages" are. Transcribe it, do not tidy it.

## 3. Measured gap, at a 1440 viewport, after the APPLY fix

| tab | panel now / frame | card now / frame | aside now / frame |
|---|---|---|---|
| Account | 228 / 228 OK | 316 / 268 | 564 / 516 |
| Preferences | 248 / 248 OK | 316 / 268 | 584 / 536 |
| Privacy | **88 / 248** | 316 / 268 | 424 / 536 |
| Security | 228 / 228 OK | 316 / **288** | 564 / 536 |
| Notifications | 228 / 228 OK | 268 / 268 OK | 516 / 516 OK |

`settings / availability` 1313:44097 has no right sidebar at all — the page is
764 wide and still unbuilt, so its aside should not be rendering one.

## 4. Order of work

1. `SETTINGS_TIPS` becomes `Record<SettingsTab, (string | { link: string })[][]>`;
   fill Privacy from §2.
2. A `SETTINGS_CARDS` record from §1, art and crop shared, `action: null` on
   all five; fold `NOTIFICATIONS_CARD` into it and drop the special case in
   `AppPreviewPage.tsx:167`.
3. `SettingsAside` renders tip parts as spans and stops defaulting to the
   `LEARN MORE` card.
4. Re-measure all six tabs against §3.
