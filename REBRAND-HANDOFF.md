# Rebrand handoff

Read this first in a new session. It is the state of the rebrand, the rules
that govern it, and the things that were learned the hard way.

**Branch:** `front-end-demo-updates` · **Baseline tag:** `pre-rebrand-baseline`
**Companion docs:** `redesign.md` (the system) · `REBRAND-PLAN.md` (the phases)
`illustration.md` (generated art)

---

## 0. Starting a new chat — paste this

Everything below is deliberately self-contained. Paste it as the first message
of a new session; it names every file worth reading and the order to read them.

```text
We are mid-way through Phase 4 of the Relethe blue/yellow rebrand. Read these
before touching anything, in this order:

  1. REBRAND-HANDOFF.md   — state, rules, traps, retired work, sunset. START HERE.
  2. redesign.md          — the design system. Normative. Supersedes design.md,
                            which is STALE and must not be followed.
  3. REBRAND-PLAN.md      — the phases and what each one owns.
  4. docs/backend-gaps.md — which profile fields actually have a column, and
                            which the design asks for but the API cannot supply.
  5. illustration.md      — how the generated art is made. Read before touching
                            anything in src/assets/spot-illustrations.

The surface we are building is `src/rebrand/app/AppShell.tsx` (FEED tab is now
"FOR YOU" / MATCHES / COMMUNITIES), previewed at `/rebrand/app`. Its design
system is `src/rebrand/ds/` — one file per Figma component, node id on each.
Icons are generated: `scripts/icons.manifest.json` plus
`node scripts/import-figma-icons.mjs`. Never hand-write a glyph.

FIGMA IS THE SINGLE SOURCE OF TRUTH for the design system and for every page.
All 42 in-app frames are drawn; section 1a lists them with node ids. Build to
the letter and raise feature-architecture concerns rather than improvising.
The remaining work is tracked in the file's own `What's left` note,
`1576:29436`, not in this doc.

There are TWO environments and they are not the same build. The PROTOTYPE
(every page fully populated, for pitches) is built FIRST. PRODUCTION shows
EMPTY STATES where a new user has no content, and Figma draws those cases
explicitly. Phase 5 is where the rebrand integrates into prod.

THREE NOTION PAGES ARE NORMATIVE and are not in the repo:
  - `Feedback States: Copy & Illustration Spec` (was `Feedback States: Copy & Illustration Spec`) — the copy for every empty state, and the build
    order for all eleven spot illustrations. Never write new empty-state copy.
  - `Relethe Changelog` — every change gets an entry the same session it lands.
  - `Roadmap to Sanity` — the live Relethe checklist and the launch date.

The CONNECT design is RETIRED. `ConnectSurface`, `SuggestionCard`, `MatchCard`
and the old `AppHeader` carry a FROZEN header — do not extend them. `/connect`
is already migrated onto AppShell as MATCHES/Suggested and is the template for
migrating the remaining pages.

Figma file key `d4i3aGDu0mH8BRe5zxmMmA`. Two rules that cost real time:
  - ALWAYS call `get_design_context` on a named node. `get_metadata` gives
    boxes only and will produce something that measures right and looks wrong.
  - NEVER read a placed icon through an `I<frame>;<component>;<slot>` path. It
    returns the COMPONENT DEFAULT, not the override. Read the top-level node.

`npm run check:frontend` (typecheck -> lint -> build) must pass before any
commit. `vite build` alone is not a typecheck and has shipped runtime errors.

WHERE WE ARE RIGHT NOW (9 Dec 2026). Two threads, in this order:

  1. BUILDING THE EMPTY-STATE MARKS. Eleven are specified in Notion's
     `Feedback States: Copy & Illustration Spec`, in build order, with motion and loop pattern
     chosen for each. FIVE are shipped: `pen.tsx` (#10, since replaced by
     `claw-hat.tsx`), `peeking-cat.tsx`
     (#1), `orbit.tsx` (#2), `carrier-bird.tsx` (#3, replaced `envelope.tsx`) and `choo-choo.tsx`
     (#4, not placed; it replaced `envelope-sent.tsx`). The cat, the orbit
     and the carrier bird are PLACED (14 Dec), reachable with
     `/rebrand/app?empty`; the bird on Invited and Notifications only,
     because Community Invites is unbuilt. The pen is placed nowhere. SIX
     remain. Next is #5 Calendar.
  2. THEN RESUME THE PAGE AUDIT. A punch-list pass over the built pages
     against their Figma frames. The last two rounds landed as `9db0147`
     (eleven corrections, two missing screens) and `c7650d0` (seven
     corrections, the INVITE modal). The remaining list lives in the Figma
     file's own "What's left" list, which is the tracker, not this doc.

BRANCH AND MECHANICS. These bite in the first five minutes:

  - The main checkout is `C:\Users\Beably\relethe`. This session may be in a
    WORKTREE at `C:\Users\Beably\relethe-pages` on `front-end-demo-pages`.
    That branch is kept fast-forwarded onto `front-end-demo-updates`, so
    PUSH BOTH: `git push origin front-end-demo-pages` and
    `git push origin front-end-demo-pages:front-end-demo-updates`.
  - The open PR is #121. It already carries this branch, so a push updates it
    and a new PR is not needed.
  - LINE ENDINGS. HEAD stores LF, the worktree has CRLF on disk, and the Edit
    tool writes LF. Run `python -I scripts/.lf.py` BEFORE EVERY COMMIT; it
    converts every changed file to LF. That script is untracked on purpose.
  - A worktree-isolated session REFUSES compound git commands. Commit by
    writing the message to a file: write `.commitmsg.txt`, then
    `git commit -q -F .commitmsg.txt`, then delete it.
  - `git push` through PowerShell fails on credentials ("cannot prompt").
    Use the Bash tool for pushes.

Conventions: "deploy"/"commit" means commit, push, and open a PR to main,
never push to main. Draft PR review text only, never submit to GitHub unless
asked. No em-dashes in output. Log every change in the "Relethe Changelog"
Notion doc the same session it lands. Split flags into "In my court" and
"In your court".

Tell me you have read these and what you understand the next step to be.
```

---

## 1. Where we are

| Phase | State |
|---|---|
| 0 · Safety, branch, baseline tag | done |
| 1 · Specify the system in `redesign.md` | done |
| 2 · Primitive layer | done |
| 3 · Landing page on the system | done |
| 4 · **In-app screens** | **in progress** |
| 5 · Non-React surfaces (email, favicon, og-image) | not started |
| 6 · Promote and sunset `src/rebrand/` | not started |

### Phase 4, part one — onboarding (done, 2026-08)
- Token spine at `:root` in `src/styles/tokens.css`, shared by app and rebrand.
- **All twelve onboarding screens** on the ramp, desktop two-column per the
  Figma spec frame, 11 portrait plates committed.
- Primitives: DaylightBand, SelectRow, CheckDot, Chip, Well, ListContainer,
  FieldShell, Textarea, Accordion, IconTile, StepHeader, Button `tertiary`.
- `src/styles/rebrand-surface.css`, imported by app AND rebrand.
- Component gallery at `gallery.html`.

### Phase 4, part two — the app shell (current work, 2026-08-30/31)

**THE SURFACE IS `src/rebrand/app/AppShell.tsx`** — FEED / MATCHES /
COMMUNITIES, built from `relethe-feed` 750:184 (feed), 907:22311 (matches) and
972:13311 (suggested). Preview at `/rebrand/app`.

**The CONNECT design is RETIRED.** CONNECT / FEED in the top bar, a three-up tab
rail, a 600-wide card. `ConnectSurface`, `SuggestionCard`, `MatchCard` and the
old `AppHeader` carry a FROZEN header and take no further investment. Its
preview route is deleted. They still exist only because `/connect` mounts them.

**A design system exists at `src/rebrand/ds/`** — one file per Figma component,
node id on each, re-exported from `ds/index.ts`. Avatar, AvatarStack,
BadgeButton, BadgeIcon, BadgeText, Button, ButtonText, Chip, Divider, Icon,
LocationMeta, NavItem, SectionLabel, Sidebar, SuggestedProfile, TabBar, Tag,
ToggleButton, Questionnaire, and the type scale in `ds/type.ts`.

**Icons are local, generated, and committed.** `scripts/icons.manifest.json`
records name → Figma node → size → provenance URL; `node scripts/import-figma-icons.mjs`
regenerates `src/assets/system_icons/`. Never hand-write a glyph.

**`/connect` (live) has been migrated** onto AppShell as MATCHES/Suggested. It
is the first real page on the new shell and the template for the rest.

### Phase 4, part three — spot illustrations (2026-09, resumed 2026-12-09)

**Seven animated marks live in `src/assets/spot-illustrations/`**, one file
each, sharing `prelude.ts` and the `SpotIllustration` host: `empty-box`,
`broken-ball`, `broken-gear`, `success-monument` (since replaced by
`success-flutter`), `gavel`, and, added
2026-12-09, `pen` and `peeking-cat`. They are GENERATED — a raymarched SDF,
lit, dithered to one bit — not images.

**Nine more are specified and unbuilt.** `Feedback States: Copy & Illustration Spec` in Notion
carries the full list of eleven in build order, each with its motion and loop
pattern already chosen, plus which surfaces it covers and how many of those
are actually reachable in the demo today. That page is the tracker for this
work; do not re-derive the order. **#2 Orbit, #3 Envelope and #4
Envelope-sent shipped 2026-12-14**, and #4 was then rebuilt as **Choo-choo**
the same day: a locomotive crossing right to left with a working rod linkage,
looping. It is reviewable at the top of `/rebrand/states`. #3 was likewise
rebuilt as **Carrier bird** (a wind-up pigeon on a pedestal with an
undelivered scroll under its feet; it lifts the scroll, drops it, and lands back on it) and took the envelope's two placements. Next up is **#5 Calendar**
(`calendar.tsx`), the one that needs a bend added to the prelude.

**The cat is placed (2026-12-14)** on all five surfaces the spec gives it:
Messages, your profile (no posts), and the Synthesizer's Synthesizer, Goals and
Ice breakers tabs. Each view takes an `empty` prop that renders the spec's copy
verbatim, and `/rebrand/app?empty` is the one door to them, so the pitch build
stays populated. `EmptyState` gained an `art` prop because the spec maps a mark
per PAGE, not per kind. The pen is still placed nowhere.

**`prelude.ts` gained five primitives in December**: `sdCapsuleY` and
`sdRoundConeY` with the pen; `sdRoundCylY`, `sdTorusY` and `smin` with the
cat's rebuild. Only a bend is still owed, for the calendar. Orbit and
Magnifier are unblocked on geometry.

**Read `illustration.md` before touching any of them.** It documents the whole
technique and every constant that was measured rather than chosen. Reinventing
the approach produces washed-out mush; this is the third pipeline that worked.

`EmptyState` (`src/rebrand/ds/EmptyState.tsx`) wraps them as
`empty` / `client` / `server` / `success`. All seven are on `/rebrand/states`.

**Verify these by measuring pixels, not by looking.** Render the cycle to an
offscreen canvas and count: ink bounds, frames touching a border, connected
components on a 3x downsampled mask, reversal exactness by XOR. Every real
defect here was found that way; several were invisible in a screenshot.

---

## 1a. The Figma file is the source of truth, and it is bigger than this doc was

Reviewed in full 2026-12-01. **Figma file `d4i3aGDu0mH8BRe5zxmMmA`, page `Pages`
(`0:1`) carries 42 page frames.** Every in-app surface is drawn. Build to the
letter.

**Corrected 2026-12-04: this said 46, and 46 was the node count, not the frame
count.** Page `0:1` has 46 depth-1 nodes. Four are not surfaces: `focus-layer`
`1028:9194` (34×34), two stray `more-options` glyphs `1069:10165` and
`1069:10168` (16×16), and the `What's left` note `1576:29436`. The table below
always listed 42 and was right; the sentence above it was not.

| Section | Frames (node id) |
|---|---|
| **home** | feed `750:184` · following `1001:3001` · insights `1001:4623` · explore `1019:3421` · bookmarks `1031:3488` (+ empty `996:14339`) · activity-likes `1034:4714` · activity-replies `1043:8535` · activity-echoes `1043:8825` · post `1045:15072` · compose-post `1071:17294` · compose-reply `1071:16541` |
| **matches** | matches `907:22311` (+ empty `1071:18722`) · suggested `972:13311` · upcoming `1085:19187` · endorsed `1101:16263` · invited `1107:17702` · disavowed `1116:19110` |
| **messages** | messages `1128:13796` · default `1163:17419` · empty `1163:18084` |
| **profile** | yours `1163:18807` · others `1241:55454` · setting `1258:23425` |
| **settings** | account `1256:21675` · availability `1313:44097` · preferences `1323:49611` · privacy `1323:50302` · security `1323:50912` · notifications `1323:51522` |
| **synthesizer** | synthesizer `1361:28066` · goals `1449:32091` (+ edit `1475:77739`) · interests/opened `1477:79990`, `1499:92477` · ice breakers `1510:35903` (+ edit `1526:45868`) · signal log `1533:28710` · subscription `1545:51381`, `1570:29603` · communities `1576:29666` |

**Not drawn yet**, per the designer's own `What's left` note (`1576:29436`):
Subscription page, Support page, and all six Community pages (All, Invites,
Open spaces, Events, Manage, start-a-community pop-up). Do not invent them.

### Four of those 42 are MODALS, not pages — added 2026-12-04

The table above reads as 42 pages and it is not. Four frames draw a
`modal-overlay` over their parent surface and a 560-wide `modal-card` on top of
it. Built as standalone pages they would be wrong, and the table alone does not
say so, which is why this section exists.

| Frame | over | `modal-card` | size |
|---|---|---|---|
| `home / compose-post` `1071:17294` | the feed | `1073:7166` | 560×297 |
| `home / compose-reply` `1071:16541` | `home / post` | `1075:6821` | 560×333 |
| `synthesizer / goals / edit` `1475:77739` | `synthesizer / goals` | `1475:78817` | 560×481 |
| `profile / setting` `1258:23425` | `profile / yours` | `1258:25592` | 560×1138 |

The overlay is full-bleed at the parent's own height (1440×2250, ×1873, ×1397,
×2152 respectively), so the modal is drawn IN SITU rather than on an empty
artboard. That is a gift: the page behind each one is the page to build it on.

**Checked and NOT modals**, though their names suggest it: `ice breakers / edit`
`1526:45868`, both `interests / opened` frames, `home / post`, and the two
`empty` frames. Each is a plain `app-header` + `app-grid` page.

**The pop-up MENUS are components, not frames**, and are already in the unbuilt
list in 1c: `Profile Menu` (+ Item), `Time Menu` (+ Item), `Tag Menu` (+ Item),
`Day Selection`, `Tag Selection`, `Radio Selection`. `Profile Menu` is placed on
all 42 pages but only ever in its 32×32 closed state, so its open state has to
come from the component in `Brand` `430:102`, never from a page frame.

### TWO ENVIRONMENTS. SEPARATE PRODUCTS, ONE SHARED COMPONENT LAYER.

This is the decision that governs everything below. Established 2026-12-01.

They are **not** one build with two states. They are two destinations that
happen to share a component library. **The only thing connecting them is the
marketing website, which has a door to each.**

| | PROD | PROTOTYPE |
|---|---|---|
| What it is | the app that launches, that users sign in to | a pitch and showcase build for stakeholders |
| Reached by | the website's forms | the website's **"Explore demo"** trigger, password-gated, footer later |
| Auth | real sign-in | a password at the door, no accounts |
| Data | the real API | crafted personas |
| New-user view | **EMPTY STATES** wherever there is no content | always fully populated |
| Billing | real, but gated (see below) | none at all |

**Build the PROTOTYPE first.** It needs no backend, so nothing blocks it.

Personas come from the Figma frames; where a Figma persona is thin, fill the
demographics and personal details from the hardcoded personas in
`src/app/Feed.tsx`. The crafted set in Figma is expected to be sufficient.

**What they share is `src/rebrand/ds/` and `AppShell`, and nothing else.** Both
render the same components; only the data source and the door differ. This is
already the shape of the code: `AppPreviewPage` drives `AppShell` from
`appDemo.ts`, the live `ConnectPage` drives the same shell from the API. Keeping
one component layer is what stops the pitch build and the real app drifting, and
a pitch that no longer looks like the product is worse than no pitch.

**Consequence: the sunset plan in section 5 is now wrong.** Step C-4 says
"delete the demo data that only fed the preview". `appDemo.ts` is a maintained
fixture of a shipping product now, not scaffolding. Do not delete it. The same
goes for the prototype's route tree.

**Honest limit on the password.** A password checked in the browser is not
security: the bundle ships every page to anyone who opens it, and the check can
be stepped over in a devtools console. For a demo carrying invented personas and
no real user data that is an acceptable trade, and it is the cheapest thing that
puts a door on it. If the prototype must be genuinely private, the gate has to
move to the server (a protected route, or basic auth at the host) and that is a
deploy-level decision, not a code one. Flagged rather than assumed.

### Feedback states: the copy is specified, do not write new copy

Renamed 14 Dec from "empty states": the same pattern now covers empty,
success, error, in-progress, coming-soon, upcoming and delete-confirmation
states. Copy written on direction is added to the spec the same day and
marked as such.


`Feedback States: Copy & Illustration Spec` in Notion is normative for **every** empty state.
Headline, line and action are given per page. Two standing rules from it:

- The phrase is **"Turn on matching"**, never "turn on matches".
- **The weekly cap is five introductions.** Any copy implying more is wrong.

If a page needs an empty state the spec does not list, **flag it rather than
writing copy**.

**"Coming soon" is its own empty state**, used in PROD for the Subscription
page, the paid half of the Synthesizer, and the Communities pages. The spec
gives the copy ("Paid plans aren't open yet" / "Everything is free while we
build. We'll tell you before anything changes.") and assigns it a new mark,
`scaffold.tsx`, which must not resemble `SuccessFlutter` (or the retired
monument): no landing, no bounce, the frame always visible.

The spec lists **eleven spot illustrations** in build order, each with its
motion and loop pattern already chosen (reordered twice on 2026-12-09, first
by live surface coverage and then on direction). **Two are shipped**, `pen`
at #10 and `peeking-cat` at #1; the order runs `peeking-cat`, `orbit`,
`envelope`, `choo-choo` (was `envelope-sent`), `calendar`, `magnifier`, `scaffold`, `door`,
`bin`, `pen`, `handset`. `illustration.md` stays normative for how they are
made; the Notion page is normative for what they are and in what order.

**Which surfaces the cat takes is still an open question**, recorded under the
build table on that page. It is provisionally against all five the pen was
speced for.

### Next up — in this order

**Updated 2026-12-09.** The two live threads come first; the page list below
them is the standing backlog, not the current task.

0. **Finish the empty-state marks, then resume the page audit.** Nine of the
   eleven marks are unbuilt and `#2 Orbit` is next. After that, the audit:
   a punch-list pass over the built pages against their Figma frames, which
   last ran as `9db0147` and `c7650d0` on 2026-12-09. The remaining audit
   items live in the Figma file's own "What's left" list.

   **Launch date on record: 2026-12-20**, per `Roadmap to Sanity` in Notion
   (it read 2026-12-10 until the page was edited on 2026-12-13). Ask before
   assuming it moved again.

1. **`home / feed` `750:184`** — the FOR YOU tab and the first page. `AppShell`
   was already built from this frame, so this is completion and wiring, not a
   cold start.

   **Centre and right columns done 2026-12-04** (`3ee692d`, `001a2b9`). The
   rows are `ds/Post` with all three media arms, and the aside was rebuilt
   against the current nodes. Measured against Figma: a three-line post 185.000,
   video media 384×216, photo 384×276.438, link 384×298.438, header-row 52,
   follow row 84, search-bar 40, aside 320, middle column 424.

   **One 8px error fell out of it and it was not in the Post.** `app-grid` used
   a 24 gap where the frame's own x-positions give 20 — the sidebar ends at 272
   and main-content starts at 292. The middle column had been 416 since the
   shell was built, which wrapped the first caption to a fourth line. Columns
   are not independent of their gaps; measure the column, not the gap.

   **Still open on this frame:** `app-header` 750:185 (the `Profile Menu`
   1124:13158 is unbuilt) and the composer bar, which is a button standing in
   for `compose-post` 1071:17294.
2. **The rest of `home`** — following, insights, explore, bookmarks, the three
   activity streams, post, compose-post, compose-reply. They share the shell.
3. **`matches`** — `/matches` still renders its own old page while the shell's
   own rail has a MATCHES tab. Same migration shape as `/connect`.
4. **messages, profile, settings**, then **synthesizer**.
5. **Burn down the legacy type errors** (29 as of 2026-11-11, not the 32 long
   quoted here) so `tsconfig.check.json` can collapse into `tsconfig.json`.
6. **Phase 6 sunset** once the pages are migrated (see section 6).

---

## 1b. Feature architecture the design assumes

Three things in the Figma file have no counterpart in this repo's docs. All
three are long-standing product architecture, not new scope. Confirmed with the
product owner 2026-12-01.

### Synthesizer IS Superconnector, properly fleshed out

The eleven `synthesizer/*` frames are the user-facing surface of **CEP**, the
Chat Extraction Point, which the canonical roadmap defines as the Beta signal
layer. `superconnector` already exists as a sidebar item in `AppShell.tsx`.

| Frame | What it is |
|---|---|
| synthesizer | the CEP chat interface itself |
| goals (+ edit) | "Goals settings", where CEP lives. The weekly nudge sits at the top |
| interests / opened | preference pills by category, the All-time tab |
| signal log | pills by day, the Log tab, showing how preferences evolved |
| ice breakers (+ edit) | "what a good meeting looks like" |
| subscription | the paid tier |
| communities | community routing (within-group matching) |

**CEP has two modes and they must not be conflated in code, copy or docs:**
- **CEP Lite** — free, from Stage 2. Weekly current-focus prompt, 7-day expiry,
  decay semantics. Already built (Phase 7A).
- **CEP Full** — PAID. One-time deep guided session at paid-tier activation,
  optional restart from Settings, daily nudge between restarts. Stage 3.

### Billing and subscription were always in the architecture

Sources: *Relethe — Product & Intelligence Roadmap (v5, Canonical)* and
*Relethe Matching Architecture — Signal Map & Data Strategy*, both in Notion.
They were simply never carried into the repo. Price is **$10/mo**.

**Locked decision: CEP is paywalled.** Free users see an upgrade modal where CEP
would live, listing three short benefits including "chat with Relethe AI to
fine-tune your matches."

**Locked decision: paid users get a Matching Preferences page** (the pill
log/categories view), marketed as "access to all signals driving your match
decisions". Two tabs: Log and All-time. This is `synthesizer / signal log` plus
`synthesizer / interests / opened`.

Tier split, abridged to what the UI must gate:

| | Basic | Paid |
|---|---|---|
| All KYC fields, post-topic NLP (21-day), communities joined, location/timezone, **saves and echoes**, suggestion feedback, activity time patterns | yes | yes |
| CEP preference pills, character-trait preferences, network-gap declaration, weekly current-focus refresh | no | yes |
| Delta enrichment (LinkedIn, Twitter, GitHub, reading list) | no | yes |
| Deep behavioural (dwell time, profile visits), complementary-needs detection, contextual proximity, named-entity extraction | no | yes |

Two caveats carried over from the source docs, neither resolved:
- **No paid tier until 5,000 MAU**, which conflicts with the deck's Year 1 $2k
  MRR projection. The roadmap flags this as needing resolution before Deck v6.
- There is **no payment infrastructure of any kind** in the repo: no provider,
  no plan tables, no migrations. The subscription frames are UI only until that
  lands.

### Echoes are not new

`activity-echoes` is an existing primitive. `PostCard.tsx` already ships
`"echo this post"` with the `approximately-equal-circle` glyph, and the
canonical roadmap lists "Interaction primitives (echoes, saves)" under Phase 10.
Echoes and saves are **free-tier matching signals**, per the tier split above.

## 1c. Design system: Figma against prod, audited 2026-12-01

Audited by reading Figma's own variable definitions (`get_variable_defs` on
`750:184`) and the Brand page component inventory (`430:102`), then comparing
against `src/styles/tokens.css`, `src/rebrand/ds/type.ts` and `ds/index.ts`.

### Colour: clean. No drift anywhere.

Every colour variable Figma reports resolves to the correct step of the local
ramp. Checked one by one: the five surfaces, six text roles, three borders, six
icon roles, and the error surface. `Blue 600` is `#0000F2` on both sides, and
the awkward ones match too (`text/default/subtle` `#706c6c` = Neutral 500,
`icons/neutral/subtle` `#c3c1c1` = Neutral 250). The ramps are right. Do not
re-derive them.

### Type: one real gap — CLOSED 2026-12-04

**`Title 2` (18/20 Medium, P2) is now in `ds/type.ts` as `TITLE_2`.** Three
places were drawing it as Title 1: the invite card heading, the Matches promo
heading and the `who-to-follow` title. Figma reports each of those rows 20 tall,
and a 20/24 style cannot be 20 tall, which is how the substitution was caught.

Everything else lines up: Button 2A, Body 3A/4A/4B/4C, Body 5B, Body 6,
Title 4B, Title 4C all match on size, weight and line-height.

Two notes rather than faults. Figma names the 12/16 Regular style `Title 6A`
while the local constant is `TITLE_6`. And Figma genuinely reports `Body 4B` and
`Body 4C` as identical (14/16 Regular); `type.ts` already aliases `BODY_4C` to
`BODY_4B`, which was the right call.

### Semantic aliases that exist in Figma and not in `tokens.css` — CLOSED 2026-12-04

All seven are in `tokens.css`. Each value was already in a ramp, so these are
alias lines, not new colours.

| Figma variable | value | ramp step | in use |
|---|---|---|---|
| `surface/neutral/deep` | `#000000` | Black 700 | `Link Media`'s subject chip |
| `icons/neutral/on-color` | `#ffffff` | White | |
| `icons/primary/default-hover` | `#0000b8` | Blue 700 | a Post action's on state |
| `icons/secondary/default` | `#ffdd00` | Yellow 600 | `Verified Badge` |
| `icons/error/default-hover` | `#cc0003` | Error 700 | a Post action's liked state |
| `icons/success/default-hover` | `#00c310` | Success 700 | |
| `Border/Radius/no` | `0` | n/a | |

`surface/neutral/deep` is Black 700 and must NOT snap to Neutral 900. It is the
one place the file asks for a true black surface rather than warm ink.

### `action-glass` — ANSWERED 2026-12-04, by the frame rather than by a decision

**`action-glass`: `Effect(type: GLASS, radius: 4)` is `backdrop-filter:
blur(4px)` behind a `rgba(255,255,255,0.5)` fill.** It needed no judgement in
the end: `Video Media` 1206:26114 puts it on the play button and reports the
fill alongside the effect, so both halves are read rather than chosen.

This satisfies rule 2 — alpha here is a material, which is the one thing alpha
is allowed to be — and rule 4, since it is a named constant (`ACTION_GLASS` in
`ds/Post.tsx`) rather than a per-surface improvisation. **Still owed:** a line
in `redesign.md` registering it as a convention.

### Roughly 30 Figma components are not built, and nearly all are the feed's

The `ds/` folder covers the onboarding and shell components well. What is
missing is almost exactly the home surface, which is why it reads as a gap only
now:

- **Post family (14):** ~~`Post`~~, ~~`User Header`~~, ~~`Post Media`~~,
  `Media Buttons`, `Playback Counter`, ~~`Video Media`~~, ~~`Photo Media`~~,
  `Gif Media`, ~~`Link Media`~~, ~~`Video Container`~~, `Gif Container`,
  ~~`Photo Container`~~, ~~`Thumbnail Container`~~, `profile-banner`
- **Menus and selections (9):** `Profile Menu` (+ Item), `Time Menu` (+ Item),
  `Tag Menu` (+ Item), `Day Selection`, `Tag Selection`, `Radio Selection`
- **Others (6):** `Radio`, ~~`Verified Badge`~~, ~~`Search bar`~~, `Fields`,
  `Flags`, `action-icon`

Build these as `ds/` components with their node ids, the same as the rest. Do
not inline them into a page.

**Struck through: built 2026-12-04, in `ds/Post.tsx`.** Ten of the thirty.

Three of the four left in the Post family are deliberate, not forgotten.
`Gif Media` and `Gif Container` are the fourth arm of the `Post Media` axis and
no frame in `home / feed` places one; `Media Buttons` and `Playback Counter`
belong to the `post` detail frame 1045:15072, not to a feed row. Each waits for
the frame that asks, the same way `Badge Icon Shape=star` does.

`Search bar` is built where it lives, in `AsideColumn`, rather than as its own
module — it is one pill with an input in it and has no second call site yet.
Promote it when a second surface places one.

---

## 2. Rules that must not be broken

These came from the user directly. Violating one is a defect, not a preference.

1. **Tokens are the source of truth.** Any hex not in a ramp is drift and snaps
   to the nearest step. Never introduce a new hex. Semantic aliases are allowed
   but must resolve to a ramp token.
2. **No opacity produces a colour.** Hover moves a ramp step, pressed moves two,
   disabled has its own fill. Alpha survives only as a material effect
   (overlapping ink in the spirograph), never as a stand-in for a token.
3. **Website hover is a TEXT change only.** Fills and borders hold.
4. **Everything must be replicable.** No one-off button or card. If it is built,
   it registers in `redesign.md` as a component or a convention.
5. **Two fonts only:** Parkinsans display, Archivo everything else. Any "Inter"
   in a Figma export means Archivo.
6. **Emphasis is surface-dependent.** On blue: white heading, Yellow 600
   emphasis. On light: Black 700 heading, **Blue 600** emphasis. Yellow never
   appears on a light surface.
7. **Missing screens get built in-phase**, not deferred. If a screen we are
   rebranding links to one that does not exist yet, build it then.
8. **The app is light mode, onboarding included**, unless a blue surface is
   semantically earned (see the surface convention below). The all-blue
   onboarding built earlier was compared against this and dropped. Normative.

### Conventions established
- **SURFACE ENCODES WHAT IS KNOWN.** Blue 600 = not yet known (the blind
  offer). Light = known (after reveal). Any future screen with an unknown state
  inherits this.
- **Blue elevation:** Blue 700 recessed / Blue 600 base / Blue 500 raised. A
  border is always one ramp step lighter than its surface.
- **Pills are three categories:** title-pill (names the block), descriptive-pill
  (qualifies it), signal-pill (user data, wraps). The first two are never
  interactive and must not render as `<button>`.

---

## 3. Hard-won knowledge

### The cascade (this one cost the most)
`colors_and_type.css` was **unlayered**, and unlayered CSS outranks every
cascade layer. Its bare `h1`–`h6` and `p` rules were beating every Tailwind
utility inside rebrand components. Three parts to the fix, each of which failed
alone:

1. `@import './colors_and_type.css' layer(legacy);` — no rule inside it changed.
2. The element reset lives in `@layer base`: above legacy so it clears the old
   styles, below utilities so components still win. Unlayered it flattened
   every heading to 16px.
3. **The `@layer` order statement must come BEFORE `@import 'tailwindcss'`.**
   Layer statements are legally allowed there. After it, Tailwind declares its
   layers first and `legacy` is appended LAST, becoming the highest priority.

**If a rebrand component ignores its own classes, check the cascade before the
component.** Debug by injecting a probe element and comparing a utility that is
used in source against one that is not, which separates a Tailwind scanning
problem from a cascade problem.

### Reskin means markup only
A "verbatim" copy of the diagnostic questions was not verbatim: question 1 was
paraphrased and its options reordered. Scoring maps by **option letter**, so it
silently computed the wrong archetype while looking correct. Domain logic now
lives in `src/lib/diagnostic.ts`, extracted **mechanically by line range**, not
retyped. `npm run verify:diagnostic` asserts scoring and all 12 result variants.

**Any time a migration involves retyping content, extract it instead.**

### The cascade, part two
Two more of the same class, both found by measuring rather than looking:

- `.rebrand-root` was **unlayered**, so its `background: Blue 600` beat the
  `bg-*` utility on the same element and the onboarding scrim rendered blue
  instead of Black 700 at 80%. It now sits in `@layer base`.
- Moving `.rebrand-display` into `base` alongside it then broke every heading:
  the element reset `.rebrand-root :is(h1…h6, p…)` is `(0,2,0)` and
  `.rebrand-display` is `(0,1,0)`, so `font: inherit` won and Parkinsans
  silently became Archivo. Fixed by declaring it after the reset at matching
  specificity.

**And the one nobody had noticed:** the app entry never imported `rebrand.css`,
so in the REAL app `.rebrand-root` matched nothing — no fonts, no reset — while
the gallery looked perfect. The surface now lives in
`src/styles/rebrand-surface.css`, imported by both. Check the app, not only the
gallery.

### Reading Figma — the two rules that matter most

**Call `get_design_context`, never `get_metadata` alone.** Metadata is boxes and
positions. It does not carry which token a fill is, which of two `chat` glyphs a
control uses, or that an emphasis is a colour step rather than a bold. A pass
built from metadata measured correctly and looked wrong in a dozen places.

**Do NOT read a placed icon through an instance path.**
`get_design_context` on `I<frame>;<component>;<slot>` returns the COMPONENT'S
DEFAULT for that slot, not the frame's override — both sidebars' selected rows
come back as `home-03` because that is what `Nav Item`'s icon slot defaults to.
Reading those paths produced a phantom "the sidebar mixes 16px and 20px glyphs"
report that was chased twice and did not exist. Read the TOP-LEVEL node; in its
generated ternary the false branch is the 16px variant, and that reflects what
is actually placed.

Related: the `size="20px"` prop in generated code is an artifact of the same
collapsing. Trust `className`/geometry and the top-level read, not the prop.

### Other traps hit
- An inline or `block` box inside a button is sized by TYPOGRAPHY, not contents:
  a 32 avatar measured 39, an 88 avatar measured 95, a 6px dot measured 6x24.
  The fix is always `flex` on the wrapper.
- `vite build` is NOT a typecheck. It shipped a duplicate declaration, a missing
  import and a stale object key, each of which threw in the browser on a green
  build. `npm run typecheck` exists now; use it.
- Icon exports are the ELEMENTS bounding box, not the icon box. They must be
  centred into a `size` viewBox, and if `size` is wrong the glyph crops in
  silence. The importer guards this now.
- Guarding with `if ('vLocal' not in src)` matched the existing `vLocalY`, so a
  varying was never added and the program silently failed to link.
- The gallery must import the app stylesheet too, or KYC steps stack
  unpositioned and it looks exactly like a broken migration.
- `fullWidth` (`w-full`) fights a sibling in a flex row. Use `flex-1`.
- A JSX comment cannot be the first thing inside an expression container.

---

## 4. How to run things

```bash
npm run dev                  # app + previews on :5173
```

| URL | What |
|---|---|
| `/rebrand-preview.html` | the rebranded landing, standalone |
| `/gallery.html` | in-app components without auth |
| `/rebrand` | the landing inside the real router |

```bash
npm run check:frontend       # typecheck -> lint -> build. MUST pass before any commit
npm run typecheck            # scoped gate: src/rebrand + src/assets. Green.
npm run typecheck:all        # whole of src. 29 pre-existing errors, being burned down
node scripts/import-figma-icons.mjs      # regenerate icons from the manifest
npx tsx scripts/verify-diagnostic.mjs    # survey scoring intact
node scripts/optimize-illustrations.mjs  # masters -> WebP q94 @1280
```

`/rebrand/app` is the app-shell preview. `/rebrand/states` previews every spot
illustration. `/rebrand/connect` is GONE — it previewed the retired design.

### Committing from a worktree (added 2026-12-09)

Sessions have been running in a git **worktree** at `C:\Users\Beably\relethe-pages`
on branch `front-end-demo-pages`, with the main checkout at
`C:\Users\Beably\relethe`. Four things follow from that and all four have cost
time:

```bash
python -I scripts/.lf.py     # BEFORE EVERY COMMIT. Converts changed files to LF.
```

- **Line endings.** HEAD stores LF, the worktree has CRLF on disk, and the
  editor writes LF, so every touched file shows as wholly rewritten unless
  `scripts/.lf.py` runs first. That script is deliberately untracked.
- **Compound git commands are refused** in a worktree-isolated session. Commit
  by writing the message to `.commitmsg.txt`, running
  `git commit -q -F .commitmsg.txt`, then deleting the file.
- **Push both branches.** `front-end-demo-pages` is kept fast-forwarded onto
  `front-end-demo-updates`:
  `git push origin front-end-demo-pages` and
  `git push origin front-end-demo-pages:front-end-demo-updates`.
- **Push from Bash, not PowerShell.** PowerShell cannot prompt for credentials
  and fails with "could not read Username for 'https://github.com'".

The open PR is **#121**; a push updates it, so do not open another.

---

## 5. How the rebrand lands in the product

The sunset plan, so it is not re-derived every session.

**A · Build.** Surfaces live in `src/rebrand/`, previewed at `/rebrand/*`,
built from `get_design_context` on named nodes.

**B · Migrate, page by page, never big-bang.** The `/connect` → MATCHES/Suggested
move is the template: split the shell into a layout, leave the page's real
data-fetching alone, swap only what it renders, verify, ship. One small PR per
page so any of them can be reverted alone.

**C · Sunset by subtraction.** A file is deleted only when nothing imports it:
1. delete the `/rebrand/*` preview route once its live page is migrated
2. move the component out of `src/rebrand/` into its permanent home
3. delete the retired component (the frozen Connect build)
4. delete the demo data that only fed the preview

**D · Cleanup you can trust.** With `noUnusedLocals` on, an unreferenced export
is a BUILD ERROR, not something to hunt for — dead code announces itself. Burn
down the 29 legacy errors here, then `tsconfig.check.json` collapses into
`tsconfig.json` and the gate covers all of `src`.

---

## 6. Retired work, and where to find it

Things deliberately removed. All of it is in git and none of it needs
archaeology, but nothing in this doc pointed at it until now, which is exactly
how deleted work gets re-derived from scratch.

**Restore a whole tree:** `git checkout <commit> -- <path>/`
**Read one file without restoring:** `git show <commit>:<path>`

### The GLSL hero (`hero/`)

A standalone Three.js workspace: a procedural dithered engraving of three
figures pushing a boulder up a topographic hill. **41 files**, including eight
GLSL shaders.

| | |
|---|---|
| Removed in | `39078d9` "Scrap the WebGL hero; sanctuary_of_lethe ships" |
| **Last commit containing it** | **`31d2b93`** |
| On the remote | yes, on `origin/front-end-demo-updates` and `origin/main` |

```
hill.frag.glsl        106  3D topographic contours, three layered temporal motions
boulder.frag.glsl     129  analytic geodesic, 58 Fibonacci facets, rotates on scroll
figures.frag.glsl      87  engraving generated at SCREEN res from atlas density
sky.frag.glsl          83  concentric node fields
lib.glsl               79  3D simplex + fbm3 / fbm3lo
dither.frag.glsl       40  8x8 Bayer with an organic stipple blend
figures.vert.glsl      53  instanced quads, tremor, camera
fullscreen.vert.glsl    8
```

Plus `scripts/make-atlas.mjs` (SDF anatomy and engraving generator),
`purity.mjs` (asserts `scrub(p)` is a pure function of p), `shoot.mjs`,
`perf.mjs`, `poster.mjs`, and `src/figures/choreography.js`.

Two ideas in there are reusable even though the hero is not:

- **Store art as grayscale DENSITY, output 1-bit.** Every animation becomes
  arithmetic on one number, and every transition reads as a dither dissolve.
- **Generate marks in the SHADER, not the texture.** Anything authored at
  texture resolution is mip-averaged into flat grey once minified. Fixing that
  is what made the figures read at all, and it is the same reason
  `DaylightBand` draws rather than ships an image.

`hero/SPEC.md` and `hero/WEAKNESSES.md` are worth reading before any revival:
the second is an honest register of what was still weak.

Note it had its own `package.json` and needed `three`, which was removed from
the root `package.json` in the same commit. Reviving it standalone means
`npm install` inside `hero/`.

### The CONNECT app design

CONNECT / FEED in the top bar, a three-up tab rail, a 600-wide profile card.
Superseded by `AppShell` (FOR YOU / MATCHES / COMMUNITIES).

| | |
|---|---|
| Preview route deleted in | `174df09` "Retire the Connect preview…" |
| Components frozen, not deleted | `ConnectSurface`, `SuggestionCard`, `MatchCard`, old `AppHeader` |

They still exist only because `/connect` mounted them, and `/connect` has since
moved onto `AppShell` (`c4a666f`). They carry a FROZEN header. Do not extend
them; delete them at Phase 6 sunset once nothing imports them.

### The all-blue onboarding

Twelve onboarding screens on a Blue 600 canvas throughout, dropped in favour of
light mode after comparing the two. This is why rule 8 exists. The light
rebuild is `f780263`; the blue version is in the history before it.

---

## 7. Open flags

**In my court**
- `/matches` still renders its own old page; it is the Matches row of the shell's
  own rail and should join it next.
- **`SuccessFlutter` replaced `SuccessMonument` (14 Dec, via a short-lived fairy)** everywhere the success
  state renders: `EmptyState kind="success"` (the Suggested run-out and the
  Invite modal's sent state).
- **No state component wraps `Gavel`.** Earlier this line also named the
  monument. Both were finished
  and reviewable on `/rebrand/states`, but no screen has asked for one yet, so
  the surface was not invented for them. Wiring either in is a few lines once
  the destination is known — the gavel is for a match request being accepted.
- **Six spot illustrations left to build** of eleven specified in
  `Feedback States: Copy & Illustration Spec`. Motion and loop pattern are already chosen for
  each. `pen` and `peeking-cat` shipped 2026-12-09, `orbit`, `envelope` and
  `envelope-sent` 2026-12-14, then rebuilt as `carrier-bird` (#3) and
  `choo-choo` (#4); **`#5 calendar`
  is next**. Where #4 goes is
  open: the spec says the Invite modal's compose state, while its sent state
  already carries the monument. Orbit is placed on Feed,
  Suggested, Insights and Signal log behind `?empty`, every action wired. The
  carrier bird is placed on Invited and Notifications; its third surface,
  Community Invites, waits on the Communities rail being built.
- **Under `?empty`, Invited drops its aside** (14 Dec, on direction): it
  listed the people you invited beside "You haven't invited anyone". The page
  goes to two columns. The header bell still keeps its unread dot.
- **`?empty` leaves Matches populated.** Its mark is #11, the handset, which is
  not built; the Insights and Signal log asides also stay populated.
  Follow `illustration.md`; verify by pixel count, not by eye.
- ~~Neither `Pen` nor `PeekingCat` is placed.~~ CLOSED 2026-12-14 for the cat,
  which is on its five surfaces behind `?empty`. `Pen` was never placed, and
  on 14 Dec it was replaced outright by `ClawHat` (an arcade claw dipping
  into an upturned hat and coming up empty), which is also unplaced.
- **`NoUpcoming` (#5, 14 Dec; was `UpcomingDate`)** is built and placed on Upcoming behind
  `?empty`, with the copy spec's text and no aside. Events (its second
  surface) waits on the Communities rail.
- **`UpcomingDate` (14 Dec; built as `UpcomingMeeting`)**: a twin-bell
  alarm clock, hands stopping just short of the mark: a meeting is booked
  and coming. Distinct from `NoUpcoming`, the calendar for the empty state.
  On `/rebrand/states` with copy written on direction ("Almost time");
  no surface for it yet.
- **`Handset` (#11, 14 Dec)**: placed on Matches behind `?empty` with the
  spec copy (`MatchesView({ empty })` in AppShell).
- **`InProgress` (14 Dec)**: a simmering pot, lid rocking on its rim and
  puffing steam. Work underway. On `/rebrand/states` with copy written on
  direction ("Working on it"); no surface for it yet.
- **`Bin` (#9, 14 Dec)**: a big square pedal bin takes a crumpled sheet
  and slams shut, its lid swinging out to the side on a tilt. On
  `/rebrand/states` with delete copy written on direction ("Delete this for
  good?"); the delete modals are not built.
- **`Door` (#8) retired 14 Dec** on direction: no surface for it yet.
  Restore from `d1d1b99`.
- **`ComingSoon` (#7, 14 Dec)** replaces the planned scaffold on direction:
  a rocket that sputters twice and never launches. On `/rebrand/states`
  only; neither coming-soon surface (Communities, Subscription) is built.
- **`Magnifier` (#6, 14 Dec)** is built and on `/rebrand/states`, but has no
  live surface: Explore's search box is decorative and never filters, so
  there is no no-results state to put it on yet.
- ~~`messages.tsx` renders "turn on matches".~~ CLOSED 2026-12-14: it renders
  the spec's line. The same pass found `MessagesView`'s `empty` prop had never
  reached the left column, so the empty frame drew a full inbox.
- **Four empty-state actions have no destination yet.** SET YOUR GOALS (the
  goals edit modal `1475:77739` is unbuilt), ADD AN ICE BREAKER, WRITE A POST
  (the composer is not reachable from the profile) render but do nothing.
  START A SESSION and NEW CHAT both work.
- **The asides stay populated under `?empty`.** Goals still shows Synthesized
  suggestions, Ice breakers a filled "What a match sees", the profile 370 posts.
  The spec gives no empty copy for any of them, so they were left alone rather
  than invented.
- ~~The Synthesizer card on the Matches screen is wrong.~~ CLOSED 2026-12-01:
  the body now reads "weekly five". The label was already `ACTIVATE`, resolved
  earlier when Figma's `INVITE` was confirmed as stale copy. Grepped the rest of
  `src/` for any other copy implying a different cap: clean.
- **`illustration.md` has no dark-surface rule.** Blue 600 stipple on black
  nearly vanishes; the ink needs to step up the ramp on dark surfaces, the same
  fix as dark-mode text. Add it before any mark is placed on blue.
- 29 legacy type errors under `typecheck:all` — mostly unused shadcn leftovers
  in `src/app/components/ui/` importing a `buttonVariants` that was never
  exported, plus a `button.tsx`/`Button.tsx` casing collision.
- `bulb` in the icon manifest has a stale provenance URL. The committed
  `bulb.tsx` is fine; only a re-run needs the refresh.
- The old `src/app/components/DiagnosticModal.tsx` still holds its own copy of
  the survey data. It should import from `src/lib/diagnostic.ts` so the two
  cannot drift, or be deleted once the rebrand landing goes live.
- `SignalPill` exists but nothing uses it on the landing; it is for in-app.
- Determine which of the 59 `src/imports` Figma dumps are live; the rest are
  dead weight that can reintroduce old brand values.
- `OnboardingOne/Two/Three.tsx` and `AdminOnboardingPage` are still old brand.
  Admin now offers the 14 role families through the same `ROLE_OPTIONS`, so it
  is correct but ugly.

**In your court**
- ~~The Gavel mark is under review and may be dead.~~ CLOSED 2026-12-01:
  **the gavel stays.** `Feedback States: Copy & Illustration Spec` had it as repurpose-or-retire
  because the new flow has no accept step; the decision is to keep the asset.
  Its `illustration.md` row now reads "a decision landing" rather than naming
  the accept step. Its destination surface is still unassigned, which is the
  standing flag below, not a new one.
- ~~Two empty-state arts disagree.~~ **CLOSED 2026-12-09: the spec wins and the
  spirograph flower is not used.** Measured first, because the frames and the
  spec disagreed: all three drawn empty states place the *same* mark at
  136 × 137 with 6909 inked pixels, pixel-identical, so it is one component
  instance placed three times, which is a stand-in rather than an intent. A
  pinwheel cannot distinguish "the engine is working on this" from "nothing
  arrived" from "this part is not finished", which is the whole job of the set.
  `SpirographFlower` stays the Survey pinwheel in `brand.tsx` on the marketing
  page. **The build deviates from those three frames knowingly.**
- **Which surfaces `PeekingCat` takes is an assumption, not a decision.** It is
  recorded against all five surfaces the pen was speced for (Synthesizer, Ice
  breakers, Goals, Messages, Your profile) because that is the only reading in
  which demoting the pen to #10 leaves no gap. If the cat was meant for the
  Synthesizer alone, four surfaces go back to needing the pen and it returns to
  the top of the build list.
- **Confirm the direct-message rule before launch.** Messages are limited to
  people who share a community or a match, which makes a brand-new user's "New
  chat" picker empty. The spec covers the copy; the rule itself is unconfirmed.
- ~~Notion changelog entries cite the wrong PR.~~ CLOSED, and the claim was
  wrong: no entry ever mis-cited #119. What was actually stale was nine #119
  entries still marked "pushed, NOT merged" after it merged on 2026-09-03, and
  the illustration work having no entry at all. Both fixed 2026-09-04; the
  illustrations are logged against [PR #120](https://github.com/abmknd/relethe/pull/120).
- ~~The blind Suggested card.~~ CLOSED. `candidate` is null while blind (the
  type says so) and Suggested fetches exactly those rows, but the card is not
  empty: the role chip is `blindRationale.roleCategory`, About is `insightText`,
  SIGNAL is `overlapThemes`. The avatar falls back to initials, which is the
  Avatar component's designed behaviour and literally what Figma's placeholder
  draws. A blind card missing a face and a surname is the FEATURE, not a gap.
- **`whyMatched` emphasis.** The design colours part of each signal bullet;
  `blindRationale.overlapThemes` now carries `{pre, emph, post}` so it renders,
  but any new bullet source needs the same split.
- **Committed art weight.** Onboarding added 5.0MB of WebP. Dropping the KYC
  encode to 760px q82 would halve it; the constant is one line in
  `scripts/optimize-illustrations.mjs`.
- **Role taxonomy migration.** `ROLE_OPTIONS` went from 6 entries to 14
  families. Profiles saved before this carry `Creative` or `Other`, which are no
  longer offered — the matcher compares these strings, so those users are
  matching against values nothing new will produce. Needs a backfill decision.
- **Step 10 as a band** and the **unselected-control contrast** question, both
  logged under redesign.md 9 "Open".
- `src/assets/artworks/` is ~366MB, gitignored, and **not backed up by
  git**. A manual folder copy exists. It needs a real home.
- OAuth credentials (LinkedIn OIDC primary) are unset; blocks verification
  tiers and the sign-in screen design.
- `design.md` still describes the OLD system. `redesign.md` replaces it at
  Phase 6; until then design.md is stale and should not be followed.
- Roadmap screens that do not exist yet are listed in `REBRAND-PLAN.md` 4a
  (call join screen, lobby, reminders, suspension, reviews, disputes, admin
  surfaces). Decision on record: build them as encountered during Phase 4.
