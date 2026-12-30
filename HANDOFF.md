# Handoff

Read this first in a new session. It is the state of Relethe's front end,
the rules that govern it, and the things that were learned the hard way.

**Where are we, and what is next?** One page answers that, and it is the only
place dates and status are kept: **[Relethe Launch Plan](https://app.notion.com/p/43dc106a400881b48505dc2ef5fb7bf4)**
in Notion. This file holds the rules and traps, not the schedule.

**Folder:** `C:\Users\Beably\relethe` · **Branch:** `missed-calls`, cut
from `match-call-2` on 2026-12-28 while its PR (#130, into `main`) was open. Once
that is merged, this one needs its own PR into `main`. **relethe.com updates only
when `main` does**: a merge into `front-end-demo-updates` makes a preview and
nothing more. Merging is the owner's. Once it is merged, new work needs a new
branch from `main` and a new PR. Run `gh pr list` and `git status -sb` for the
truth today.
**Companion docs:** `design.md` (the system) · `illustration.md` (generated
art) · `docs/backend-gaps.md` · `docs/archive/brand-migration-plan.md` (the
phases, historical)

---

## 0. Starting a new chat: paste this

Paste the block below as the first message of a new session. It is
self-contained.

```text
We are working on Relethe's front end in C:\Users\Beably\relethe (the ONE
folder; a standalone git clone on branch missed-calls). Read these
before touching anything, in this order:

  1. HANDOFF.md            state, rules, traps, open flags. START HERE.
  2. design.md             the design system. Normative.
  3. docs/backend-gaps.md  which fields the API has and which it does not.
  4. illustration.md       how the animated spot illustrations are made.
                           Read before touching src/assets/spot-illustrations.

FIRST, open the Relethe Launch Plan in Notion
(https://app.notion.com/p/43dc106a400881b48505dc2ef5fb7bf4).
It has the current stage, the dates, what is next and what waits on the
owner. Tick items there as they land, and keep its "Now / Next / Last
updated" box true. Do not start a second list of next steps anywhere.
Then run `git status` and `gh pr list`.

SCOPE (owner, 2026-12-21): the desktop prototype launched 20 Dec. The front
end is finished in the PROTOTYPE first, Rooms included, by 5 Jan 2027. Only
then do its screens move into the live app. Product launch: 30 Jan 2027,
first 10 invited people.

WHERE IT STOPPED (2026-12-26): batches 1A (audit gaps) and 1B (Rooms, Karma)
are built and APPROVED by the owner. Small flaws found later get fixed, but
they don't hold up launch. Group chats are dropped for good.

NEXT, IN THIS ORDER:
  1. The SALON'S CALL was rebuilt to the owner's own design (`Salon call.html`,
     2026-12-27). The design stands: don't redesign it unasked.
  2. Batch 1C, the screens that don't exist yet. The match call is built (lobby
     and call; 2026-12-28), with the owner's notes in, and so are
     the review after it, a match's messages, missed calls, sign in and
     sign up, the match emails, disputes and Activate Synth (Plus).
     The owner's seven-area audit of 30 Dec is in too. Karma's values for 39 of the
     42 trails are proposals (`karmaTrails.ts`). Admin is two
     pages, mapped in Notion ("Admin", https://app.notion.com/p/446c106a40088176a466e8969e5c5c4f):
     `/prototype/admin/connections` has the match queue and why each match was made;
     `/prototype/admin/solutions` has disputes, reports, appeals and standing. `/prototype/admin` opens the
     first. A member's file (`AdminMembersPage.tsx`, `screens/members.ts`) opens from any name in
     either, at `/prototype/admin/<manager>/members/<handle>`. The rest of the map
     (standing, new members, outcomes, then the inbox, the review dial and the cohort map) is
     next, on the branch `admin` (moved up from after launch, 2026-12-30). The queue's asks, offers and signals
     are written for the demo; its weights are the live matcher's. Its decisions are
     forgotten on reload, and approving sends nothing.
HANDOFF.md section 1, "Batch 1C: before you start", has the detail. Desktop
only: phones wait for 1E. On screen the feature is always ROOMS, though the
owner may call it "communities". Read "Batch 1B" too: its audits are rules.

THE FOLDER, and how to keep it (the owner is AuDHD and needs it clean):
  src/app/                 the app: routes.tsx, pages (*Page.tsx), api, auth
    ds/                    THE DESIGN SYSTEM, one file per component (+ mobile-design/)
    screens/               every in-app screen and its demo data, shared by
                           the prototype and the live app (AppShell lives here)
    components/landing/    the website's landing sections
    components/kyc/        the live sign-up flow (already on the new design)
    components/, admin/,   the live app's older pages and parts, still how
    context/, hooks/       real users use Relethe; each goes as its new
                           version replaces it
  src/assets/              folders only, no loose files:
    system-icons/ (GENERATED), spot-illustrations/, avatars/, dummies/,
    app/, kyc/, landing/, goal-icons/, logos/, post-images/, post-videos/,
    old-app/ (images only the older live pages use), artworks/ (366MB,
    git-ignored, NO git backup)
  src/styles/              tokens.css, app.css, surface.css, ...
  figma-screens/           Figma exports for reference (git-ignored)
  mvp/, supabase/          the backend (mvp/ is live backend logic, not old)
  docs/, docs/archive/     notes; archive is history only
Rules for the folder: no file or folder named "rebrand" (the brand is just
the brand); no hash-named or duplicate files; nothing loose in src/assets;
a new file goes in the folder above that already holds its kind; folder
names use HYPHENS (post-images, system-icons), never underscores (the one
exception is supabase/functions/_shared, a Supabase convention). Delete dead
CODE and true duplicates, but NEVER delete the owner's library files (logos,
post-images, post-videos, artworks, avatars) because nothing uses them yet:
the owner keeps them as substitutes and variants for later. Never touch the archives beside
this folder (relethe-rebrand, relethe-retired, relethe - old,
relethe-defunct, relethe-toddler), and never bring in anything Codex wrote.

ROUTES: "/" the landing page · "/prototype" the pitch build (populated) ·
"/prototype/onboarding" · "/prototype/states" (every feedback state) ·
"?empty" on /prototype shows production empty states · everything else is
the live app.

TWO ENVIRONMENTS, ONE DESIGN SYSTEM. The PROTOTYPE is for pitching: crafted
personas, always populated, no backend. The LIVE APP is for users: real
sign-in and API, empty states for new users. They share src/app/ds and
src/app/screens and nothing else. Each live page is moved onto the new
screens one at a time, wired to the real API.

INSPECT, RECOGNIZE, REUSE. The owner often sends drafts (HTML from another
AI agent). Never build a draft as drawn: map every element to an existing
ds component, token, type style or icon; anything genuinely new becomes a
named, reusable ds component registered in design.md 5.

THE 1080 MAINFRAME (design.md 3), every in-app page: 1080 wide INCLUDING a
20 padding on all four sides; rail 248 | center fluid (432) | panel 320 on 20
gaps; below 1080 the panel drops under the center; center content is laid
out for 432, not the window; a title's partner wraps under it, left-aligned.

NAMED MARKS (design.md 5.19): InsightStar opens a read-back and is NEVER
karma; KarmaMark (filled/outlined x primary/neutral/on-color) is the only
karma symbol; DropdownButton replaces tab switches in title rows.

VOCABULARY: ROOM (up to 111, handle r/<slug>, action "Create a room", opens
30 January); NETWORK is Relethe's whole membership, never "community";
MEETING is one-to-one, its live channel a CALL; OPEN-HOUSE is a live
conversation, VOICE ONLY, that anyone can join; a SALON (code and product term: event) is a call one room
holds, everyone in the room invited unless the host takes them off the list.

FIGMA (file d4i3aGDu0mH8BRe5zxmMmA) and the owner's files are the source of
truth. Always get_design_context on a named node; never read a placed icon
through an I<frame>;<component> path. Icons are generated from
scripts/icons.manifest.json with `node scripts/import-figma-icons.mjs`
(ONLY=name for one); never hand-draw a glyph. The owner drops raw SVG
exports in src/assets/system-icons: move them to scripts/icons/ and import.

FOUR NOTION PAGES ARE NORMATIVE: `Relethe Launch Plan` (dates, status,
next), `Feedback States: Copy & Illustration
Spec` (copy and which of the 23 marks goes where), `Relethe Changelog` (log
every change the same session), `Roadmap to Sanity` (the owner's life plan;
it repeats only the launch date).

MECHANICS:
  - `npm run check:frontend` (typecheck, lint, build) must pass before any
    commit; 4 old lint warnings are allowed. Constants go in .ts files, not
    .tsx (a non-component export from .tsx adds a warning).
  - Dev server: preview config "relethe-dev" (port 5173). ~8GB RAM: stop the
    dev server before `vite build` or it can run out of memory. Moving a
    file Vite has served leaves a cached 500: restart the server.
  - `.lf.py` rewrites CRLF in EVERY changed file, images included, and
    corrupts them. Stage binary files before running it.
  - Commit: run `python -I scripts/.lf.py` (untracked on purpose), write the
    message to .commitmsg.txt, `git commit -q -F .commitmsg.txt`, delete it.
    Push from Bash (PowerShell cannot prompt for credentials), and only the
    branch you are on.
      git push origin HEAD
    If it asks for a password: git -c credential.helper=
      -c credential.helper='!gh auth git-credential' push origin HEAD
  - With every commit, update the Launch Plan and the Changelog in Notion.
    Check `gh pr list` before saying a PR carries a push: a merged PR takes
    no new commits. Never push to main; "deploy" means a PR.
  - .env.local holds the REAL keys (incl. the service-role key). Never print
    its values; never commit it.

Conventions: no em-dashes in anything written. Draft PR reviews, never
submit them. Split open items into "In my court" and "In your court".

Tell me you have read these and what you understand the next step to be.
```

## 1. Where we are

| Phase | State |
|---|---|
| 0 · Safety, branch, baseline tag | done |
| 1 · Specify the system in `design.md` | done |
| 2 · Primitive layer | done |
| 3 · Landing page on the system | done |
| 4 · **In-app screens** | **in progress** |
| 5 · Non-React surfaces (email, favicon, og-image) | not started |
| 6 · Promote out of the staging folder | done 2026-12-16 (restructure) |

### Phase 4, part one — onboarding (done, 2026-08)
- Token spine at `:root` in `src/styles/tokens.css`, shared by app and rebrand.
- **All twelve onboarding screens** on the ramp, desktop two-column per the
  Figma spec frame, 11 portrait plates committed.
- Primitives: DaylightBand, SelectRow, CheckDot, Chip, Well, ListContainer,
  FieldShell, Textarea, Accordion, IconTile, StepHeader, Button `tertiary`.
- `src/styles/surface.css`, imported by app AND rebrand.
- Component gallery at `gallery.html`.

**Superseded 2026-12-21:** sign-up was rebuilt on `ds/`: one 560 card on the
beach bonfire (`kyc/KYCGround.tsx`), no plates, real flags from
`src/assets/flags`, shared step parts in `kyc/kycKit.tsx`. The marketing
footer's logo opens it at `/prototype/onboarding`. design.md 9 is current.
Step 8 still saves only LinkedIn (docs/backend-gaps.md).

### Phase 4, part two — the app shell (current work, 2026-08-30/31)

**THE SURFACE IS `src/app/screens/AppShell.tsx`** — FOR YOU / MATCHES /
ROOMS (COMMUNITIES until 16 Dec), built from `relethe-feed` 750:184 (feed), 907:22311 (matches) and
972:13311 (suggested). Preview at `/prototype`.

**There is no Connect page.** The old CONNECT design was deleted 2026-12-21; its
job is Matches > Suggested.

**A design system exists at `src/app/ds/`** — one file per Figma component,
node id on each, re-exported from `ds/index.ts`. Avatar, AvatarStack,
BadgeButton, BadgeIcon, BadgeText, Button, ButtonText, Chip, Divider, Icon,
LocationMeta, NavItem, SectionLabel, Sidebar, SuggestedProfile, TabBar, Tag,
ToggleButton, Questionnaire, and the type scale in `ds/type.ts`.

**Icons are local, generated, and committed.** `scripts/icons.manifest.json`
records name → Figma node → size → provenance URL; `node scripts/import-figma-icons.mjs`
regenerates `src/assets/system-icons/`. Never hand-write a glyph.

**Suggested (live, `/suggested`) has been migrated** onto AppShell. It
is the first real page on the new shell and the template for the rest.

### Phase 4, part three — spot illustrations (DONE 2026-12-14)

**All 21 feedback-state marks are built**, one file each in
`src/assets/spot-illustrations/`, sharing `prelude.ts` and the
`SpotIllustration` host, exported from `index.ts`, and shown on
`/prototype/states`. They are GENERATED: a raymarched SDF, lit, dithered to
one bit. Not images. The owner declared the set done on 14 Dec.

| Placed | Mark (file) | Where |
|---|---|---|
| yes | empty-box, broken-ball, broken-gear, success-flutter | `EmptyState` defaults for `empty` / `client` / `server` / `success` |
| yes | orbit | Feed, Suggested, Insights, Signal log |
| yes | peeking-cat | Synth, Ice breakers, Goals, Messages |
| yes | nothing-here | Your profile, no posts |
| yes | handset | Matches |
| yes | no-upcoming | Upcoming |
| yes | nothing-sent (was carrier-bird) | Invited, Notifications |
| yes | invite-someone | atop the Invite modal's form |
| yes | invite-sent | the Invite modal's "On its way" state |
| yes | choo-paused | Sign-up, paused (white on blue, bleeds to the card) |
| yes | labyrinth | Sign-up, step 1 |
| waiting | choo-choo, upcoming-date, in-progress, bin, coming-soon, magnifier, gavel, claw-hat, premium-activated | screens that do not exist yet (see the spec) |

Production empty states are behind `/prototype?empty`, so the pitch build
stays populated. A page holds about sixteen live WebGL contexts, so
`SpotIllustration` builds a canvas only near the viewport and gives its
context back when it scrolls away.

**On a modal, the modal clips, not the canvas.** Pass `bleed` (on
`EmptyState` or the asset): the canvas takes the dialog's width and its
`overflow-hidden` does the clipping, so anything travelling sideways or
confetti across the width runs to the dialog's edge. Never bleed off a modal.

**Read `illustration.md` before touching any of them**, and verify by
measuring pixels (offscreen render, ink bounds, edge counts, loop seams), not
by looking.

### Phase 4, part four — pages, modals, Insights, Rooms (2026-12-14 to 16)

- **Pages to the frames:** Endorsed, Invited, Disavowed (`5b31c5c`).
- **Modals:** compose-reply, goals edit, ice breaker picker, and the empty
  actions wired (`a336f06`); edit profile, invite, create a room. All form
  modals share one kit in `ds/Settings.tsx`: `SettingsBar` (back arrow in a
  20 box, centred on the 20 title line), `ModalForm`, `FieldGroup`,
  `EmailFields`, and `SettingsBanner` (an icon banner puts its glyph in a
  white `CompactIcon` tile). Build any new form modal from these.
- **Interactions:** content hovers, ripples, breathe, tooltip, post menu,
  media player (`b17aae0`, `deccee3`).
- **Insights** rebuilt to the owner's redesign (`a47635b`): `ds/Stat.tsx`
  (panels, KPIs, meters, podium, karma rows), `ds/Charts.tsx` (range rows,
  day grid, gauge, stream, rhythm, sieve), `--data-*` chart tokens, and a
  1340 dashboard grid whose panels stack below 1180.
- **Phone shell** in `ds/mobile-design/`: floating glass tab bar, 56 top
  bar, rail strip, `MOBILE_TABBAR_CLEARANCE`. App-wide below 641.
- **Rooms** (`404c836`, `44e99e3`): every Rooms rail row is the coming-soon
  rocket with a CREATE A ROOM button; the modal takes a name, shows the r/
  handle, takes first members, and says the room launches 30 January.
  Rooms has the owner's rooms-filled and rooms-outlined (the pyramid is
  gone); the owner's karma-filled and karma-outlined for
  karma.

### The owner's 28-item audit (2026-12-17 to 20, merged in #125)

The list is verbatim in `latest-audit.md` with its checklist. The reference
images are in `docs/latest-audit-refs/`, git-ignored because they hold
third-party content; never commit them.

| Commit | Items | What |
|---|---|---|
| `f9afe95` | 1, 7, 8 | brand assets, sign-up flow behind the demo password, footer door |
| `f836669` | 4, 5, 6, 17, 18 | stat strips, `PanelDropdown`, `BannerBadge`, form spacing |
| `eea919b` | 15 | `Burst` success pop; follow's plus turns into a check |
| `d83a36a` | 2, 19 to 22 | `PersonPeek` hover card, 3-dots menus, disavow, retract |
| `e4f39a8` | 14, 16 | reply modal from any post, `ShareMenu` |
| `b1f3234` | 11, 24, 25 | message buttons open a chat, floating composer, New chat |
| `de9bee1` | 9, 10 | Explore's category rail, ten Suggested people |
| `7e5df25` | 23 | Synthesizer topic picker |
| `e783456` | 12, 13, 26 | `SeeAllModal`, Activity > Replies, one Support chat |
| `4ba706b` | 3 | confirmation pop-ups mapped in Notion, none built |

- **Checked 20 Dec at `4ba706b`:** typecheck and lint pass (the 5 allowed
  warnings), and Vercel's build of that commit succeeded. No local build was
  run: the laptop had 0.9GB of memory free.
- **See all:** pass `seeAll` to `Panel` (`PeopleCard` does it itself, with
  `more` for extra people). There is no "Go to page" (owner, 2026-12-24).
- **`overflow-hidden` clips menus.** The Synthesizer's session strip hid its
  own topic picker until the clip came off. Look there first when a menu's
  chevron turns and nothing shows.
- **Contexts live in `ds/personLink.ts`**, and hooks and constants stay in
  `.ts` files, so component files export components only.

---

### Batch 1A (2026-12-21, commit 5a8e11f): dead buttons and pop-ups

Every button on the Launch Plan's 1A list now does something, and the pop-up
map (Rebrand Tracker, 4d) is built except the three room ones and "remove a
payment method", which has no feature yet. **Reuse these, do not rebuild them:**

| Piece | What it is for |
|---|---|
| `ds/ConfirmDialog` | `tone="danger"` is red, only where it cannot be undone; focus then sits on the quiet button. Takes children (a field, a list) |
| `ds/useLeave` + `ds/DiscardDialog` | "Discard this?" on a form. `const guard = useLeave(dirty, onClose)`; give `guard.leave` to the Modal's `onClose`, Back and Cancel; render `<DiscardDialog guard={guard} />` inside |
| `ds/toast` | Six toasts by name, e.g. `blueUpdateToast(message, { undo })` for anything private and reversible |
| `ds/readImage` | A picked file to `{src, aspect, name}`, or null if not an image |
| `screens/store.ts` | `createStore(initial)` gives `{get, set, use}`, for a value two columns share. Session only: a reload resets it |
| `screens/meetingDialogs` | `PickTimeDialog`, `CancelMeetingDialog` |
| `screens/searching` | `PageSearch` (the aside's search, opens Explore) and `NothingMatches` |
| `AppGoContext` (`ds/personLink.ts`) | `go('matches')` and the other places; add a place to `AppPlace` and handle it in `PrototypePage` `appGo` |

The rule for which to use: ask when it cannot be undone, reaches another
person, or throws away typing. Otherwise a toast with UNDO. Likes and echoes
get neither, because the button undoes itself.

Leaving Settings with unsaved changes is guarded in `PrototypePage` by
`guarded(...)`. Wrap any new way of leaving that page in it.

Demo only, on purpose: voice notes keep a time and never open the microphone;
card details keep the last four digits in the tab.

Left as is: `upcomingData.ts` says both "oct 17, THU" and "oct 18, THU". That
is the Figma file's slip, kept verbatim; the owner has been told.

### Batch 1A, second round (2026-12-21): the owner's 18 items

design.md 5.15.3 and 5.15.4 hold the rules. The files:

| Piece | What to know |
|---|---|
| `screens/synthChat.tsx`, `synthChatStore.ts` | Synth's middle column. The owner's two screens word for word; what Synth says on other branches is invented and listed in the Feedback States spec |
| `screens/fillPanel.ts` | `FILL_WINDOW`. A page that uses it sets `data-fill`, and `PrototypePage` keeps its column still while a taller aside scrolls |
| `screens/endorsedStore.ts` | `endorse(name)`, `unendorse(handle)`: shared by Endorsed, Insights, Synth and the call review |
| `screens/endorsedYou.ts` | Someone endorses you: the line in your messages, the toast, the bell and 10 karma |
| `screens/personaActivity.ts` | Replies and echoes for every persona's profile |
| `DisavowContext` | `{has, add, retract}`. A disavowed person's FOLLOW reads DISAVOWED anywhere |

- **On purpose:** "Confirm all" starts chosen, because the screen already shows
  "Schedule confirmed" under it. Log pills wrap where the screen cuts them off.
- **Third round, same day:** the chat rule (`ds/chatRuns.ts`), confirmations
  that pick their own width, NSFW on a new post. The NSFW tick is not stored or
  shown on the post yet: what readers see is undecided (Launch Plan, 1D).
- **Avatar files are cut round.** For a square photo use `assets/dummies/`.
- **Phones:** Synth's other five pages cannot be reached on a phone.
  It is in the Launch Plan, 1E.
- **Rooms tables** are scoped in Notion, "Rooms back end: the plan".

### 22 December: what changed, and what to reuse

| Piece | What to know |
|---|---|
| `ds/Loaders.tsx` | `DotField`: lists, pages, a card's first stage. `BrokenRing`: one row's tile while its switch saves (`CompactIcon busy`), not on a screen yet. `Progress`: uploads, not on a screen yet; the owner rejected a progress bar inside a form |
| Two-stage success | `CreateRoomModal` in `screens/rooms.tsx`: dot field, then the mark, in one card that keeps its size. On a timer until there is a back end |
| `ds/SeeAll.tsx` | Every "See all" has REFRESH, which plays the dot field |
| Text selection, `surface.css` | Colours follow the surface: blue on light, white on dark, yellow on the website and sign-up (`data-select="brand"`). It works from a list of surface tokens, so a new dark or blue surface has to be added to that list |
| `.row-glare` | The hover for rows. It replaces every background fill |
| `ds/DownloadButton`, `ds/ThemeSwitch` | The switch changes nothing yet: there is no dark theme. Its icons are the owner's light mode and dark mode, and a computer for same as device |
| Illustrations | `labyrinth` opens sign-up, `choo-paused` is the pause screen, `vortex-loop` is only on the website |
| Support | "Tell us what happened" is gone; "Something is broken" is a complaint; a sent complaint ends on the gavel |
| `CohortPanel` | Hidden from the Synthesizer, kept for the admin screens (1C). The word "cohort" is still in Insights, Support answers and two delete pop-ups; the owner has been told |

**Rules the owner has had to repeat. Do not make them say these again:**

- No background fill on hover. Use `.row-glare`, unless they ask for a fill.
- An icon inside a field is a bare 16px glyph, never in a circle.
- Do not reinvent a component. Look in `ds/` first: search bar, fields,
  title bar with its back arrow (`SettingsBar`), option cards, menus.
- Pop-up content follows the convention: 20 padding, 24 between groups.
- Space things out. Text and pills stacked tight get sent back.
- Update the docs and commit every round. Push only when they say so.
- Check a PR is still open before saying a push joins it.

**Known gaps:** the fix that stops an intro becoming a public bio without
consent has not been tried with a real account. Sign-up saves only the
LinkedIn link.

### Batch 1B: Rooms (built 2026-12-23, ten audit rounds done by 2026-12-26)

Built from the owner's draft (`C:\Users\Beably\Downloads\Relethe Rooms.html`)
and the Notion page "Rooms: System Architecture & UX Analysis". The draft's
structure and words were kept; its hand-made parts became ours.

**Where things are** (all in `src/app/screens/`):

| File | What it holds |
|---|---|
| `roomsScreen.tsx` | Which page and right column a place shows |
| `roomsHome.tsx` | Rooms (Rooms feed, All Rooms, Your Rooms), Invites, Manage |
| `roomInside.tsx` | A room, its members, one post |
| `roomsLive.tsx` | Open-house: the list, History, and one Open-house's pop-up |
| `openHouse.tsx` | The floating Open-house widget |
| `salonCall.tsx` | A salon you have joined, full screen, and what shows after you leave or it ends |
| `salonStage.tsx`, `salonLayout.ts` | The pictures, the shared screen and the listeners; the sizes they take |
| `salonFloat.tsx`, `callDevices.tsx` | The small window while you present; the Test devices dialog |
| `matchCall.tsx`, `matchDoor.tsx` | A match's call; the lobby before it |
| `matchStage.tsx`, `matchLayout.ts`, `matchScreen.tsx` | Its pictures; where they go; the other person's screen, expanded |
| `callReview.tsx` | The page after a match's call, and its three-step review in KYC's parts |
| `matchThread.ts`, `matchDm.tsx`, `dmStore.ts` | A match's introduction; the booked call as a message, nudge and openers in Messages; what is said this session |
| `matchCallStore.ts`, `matchTalk.ts` | Its steps and the `?call=` scenes; sample talk |
| `callPage.ts`, `callPageParts.tsx` | What the two full-screen calls share |
| `captions.ts` | Captions: one line, at the speed of speech |
| `meetingTag.tsx` | The four meeting tags, on Matches and Upcoming |
| `salonTalk.ts` | Sample talk, chat and raised hand for "Portfolio review" |
| `callParts.tsx` | What those two share: people, chat, mic, reactions, settings |
| `roomsEvents.tsx` | Salons, and one salon's pop-up |
| `roomsModals.tsx` | Every pop-up, mounted once; `roomModal` says which |
| `roomsSettings.tsx` | Room settings and its tabs: Manage admins, Room rules, Room successor |
| `roomsKit.tsx`, `roomsShared.ts` | Rows and values the pages share |
| `roomsSeed.ts` | Sample rooms, people, posts, salons, and the limits |
| `roomsStore.ts` | The state, who may do what, every action |

`rooms.tsx` keeps the coming-soon cards and `CreateRoomModal`, which takes
`live` once Rooms are open. New ds pieces: `ds/Rooms.tsx` (design.md 5.20).

**Seeing the states that are hard to reach:** add one of these to `/prototype`,
then open ROOMS. `?rooms=new` (nothing yet), `full` (an invite to a room that
fills first), `handed` (an owner left you their room), `failed`, `lost` and
`ended` (a call that will not connect, drops, or is closed by its host),
`waiting`, `presenting` and `cohost` (in "Portfolio review": people wait to come
in, Marcus presents, or you join as a guest and are made a co-host),
`blocked` (you blocked Marcus Webb, an admin of Second-time Founders). `?empty` shows Rooms for someone in none yet.

**The rules in it:** 111 people a room, owner included; 111 rooms joined; 11
owned. Owner and admins invite, remove members, edit, pin and create salons. Only the owner makes admins, appoints successors or deletes
it. A salon is edited by its host and co-hosts only. An invite holds no seat.
Leaving a room takes you off its salons. The word for a role is Owner, Admin or
Member; "Host" is whoever opened an Open-house or a salon.

**The owner's first audit (2026-12-23), as rules:**
- **Salon** is the word people read; `event` stays in the code. Everyone in the
  room is invited, and the host takes people off by hand. Anyone taken off still
  sees LIVE on the room and can open it, but not join. No passcodes, email
  invites or capacity.
- **Members** and **seats**, never people and places. **Join in**, never walk in.
- **"Rooms page"** is the tab; **"room page"** or **"room"** is inside one.
- **User-meta big** (Title 3) is Upcoming and the Rooms page; **small** (Title
  4B) is Feed, posts and member lists. Both are `ds/UserMeta.tsx`.
- The pair of buttons in a panel's list row is `ButtonPair`, 24 tall. Nowhere else.
- The seat dots show only to an owner or admin.
- The Rooms feed is one list by time, never split into New and Earlier.
- A room's post has like, comment, thumbs down; then the tag count and save. Its
  menu is Follow, Copy link, Hide and Report. One to three tags, Discourse by default.
- No Open-house inside a room page.

**The second audit (2026-12-24), as rules:**
- **"X invited you"**, never "put your name forward".
- **LIVE** is the word for both: solid green for a salon, light green for an
  Open-house. In a room it sits on the banner, top left, with "Since" in dark
  glass at the top right.
- **Room settings** is a pop-up: Room account, then Room admin. An owner has Delete under Leave.
- **From inside a room**, Invite and Create a salon are about that room only.
  Only the Invites and Salons pages ask which. Sending invites asks "Are you
  sure?" first, and the success card after it doesn't repeat the emails.
- **Members:** the seat bar is for owners and admins, on the room page too. The
  total is the yellow number after the title. Each person has one menu:
  Message, Follow, Report, Remove member (owner and admins). An owner also has
  Make admin there.
- **Admin** is an owner's or admin's tag; a member has **Urgent** in its place.
- **Every list of posts ends** with `CaughtUp`: "You're all caught up", alone.
- **No picture** means two initials on Yellow 100, everywhere.
- Who you follow is one list (`followStore.ts`), read by every menu and button.

**The third audit (2026-12-24), as rules:**
- **Room admin** in Room settings: Manage admins, Room rules, Room successor.
  Each EDIT opens a tab in the settings' place, with a back arrow. An admin who
  isn't the owner sees only Room rules; a member reads the rules from Room
  account. The question mark by the title says who can do what.
- **Room successor:** the owner appoints up to 3 members, admins or not. When
  the owner leaves, they all become owners. With none, the room is deleted.
- **Salon form:** our own `DateField` and `TimeField`, never the browser's.
  Salon address is the salon's link, to copy. Invited always says Everyone in
  the room; Exclude members ticks who isn't, and they are named under the field.
- **The host starts a salon** with START SALON on its pass. Ending it moves it
  to Past.
- **References the owner sends are rebuilt in our system**, never installed.

**The fourth audit (2026-12-24), as rules:**
- **Open-house is voice only.** GO LIVE or JOIN IN opens a widget that floats
  over every page; minimised, it is a blue disc with the filled ball and how
  many are in. In it: who's here, people (host, 2 co-hosts, 10 speakers,
  listeners), asking to speak, reactions, captions, chat, and who can speak
  (everyone, people you follow, only people you invite). It never opens a real
  microphone in the prototype. One at a time.
- **An Open-house row** has one button, JOIN IN, in a Blue 600 outline inside
  the Blue 50 card, over "10:00 AM, started 20 mins ago". Under it: like,
  comment, thumbs down, save, share. No PASS and no reason for being shown. A
  comment lands in its chat.
- **History** in the right column lists the Open-houses you held.
- **Salons is one list by time**, with no Ongoing and Upcoming bands. LIVE marks
  what's on; the others say HOSTING or ATTENDING. A salon opens as a pop-up led
  by its Salon pass.
- **Invite code:** three letters from the room's name, the salon's number in
  that room, the room's number on Relethe, two digits each (#TTR2812). Pressing
  it copies it. The room numbers in the sample data are made up.
- **Leaving a room you own:** TRANSFER OWNERSHIP on top, LEAVE AND DELETE ROOM
  under it in Red 50, always in those words. Transfer opens Room successor with LEAVE ROOM
  in its bar, off until someone is appointed. Back returns to the leave pop-up.
- Appointing a successor and taking one back both ask first.
- **Room rules:** each rule is a Grey 50 card (how adding works is below).
- No New badge in the Salons panel. On an invite the people
  line reads "3+ people you know".
- **Illustrations never leave a gap:** each shows its opening frame at once
  (illustration.md 10).

**The fifth audit (2026-12-24), as rules:**
- **While the widget is there, you're in.** An Open-house then says YOU'RE IN,
  never GO BACK IN. Only LEAVE takes you out.
- **An Open-house opens as a pop-up**, from the list or History: its card, its
  actions and its comments. Comments and the widget's chat are one list.
- **People lists are always complete.** The widget shows five faces and "+N",
  which opens People. A salon's pop-up lists every attendee.
- **Joining a salon opens a full-screen surface**, not a page, and minimises to
  the same disc. Hosts choose who can come in, and can ask people in. No real
  camera, microphone or screen is opened.
- **The Salon pass** says the room, LIVE, how many are in and the link. The
  barcode shows the invite code on hover. GO BACK IN is Yellow 600 there.
- **Ownership doesn't come back.** Once an owner has left, only an invite gets
  them into the room again. No copy may suggest otherwise.
- **Making someone an admin asks first**, from the Members menu too. Several at
  once read "Make Abel Kant and (faces) 2 other members admins?".
- **Adding a rule:** NEW RULE opens a blank one with both buttons off. A title
  wakes ADD RULE, which needs both fields. SAVE keeps added rules only. NEW RULE
  again flashes the one not added. Leaving with added rules unsaved asks first.
- **A room's posts open inside the room**, as "Room post", with the same reply
  box as Feed.
- **The room page has no app sidebar.** Its left panel has Back (to wherever
  you came from), the owner's greeting card, and the rules. Only the owner
  edits the greeting. The grid is the profile page's.
- **Rooms notifications live only in Settings > Notifications.** Muting one room
  stays in its menu.
- **Follow and Disavow buttons don't change words on hover.** The confirmation
  says what pressing does.

**The sixth audit (2026-12-24), as rules:**
- **A salon's call is light**, built from the Open-house's parts. Only the Salon
  pass is dark.
- **A room's left panel is only read.** No Edit or Add there: that is Edit room
  and Room settings. With nothing written, its card stays, with "You haven't
  made one yet" in the middle.
- **A profile has the same Back bar** on its left panel. It returns to wherever
  you opened the profile from, at the same scroll.
- **Not invited to a running salon:** the room's card keeps JOIN IN, faded and
  off, in place of a "Not invited" tag. In a list the tag is EXCLUSIVE.
- **"Salon details"** is what the host wrote, under the pass and in the form.
- **The rule flash** is Blue 200, three pulses, then gone.

**The seventh audit (2026-12-25), as rules:**
- **The colours are complete**: six ramps from 900 to 50, black and white, in
  design.md 2 and `tokens.css`. Never tell the owner a step is missing.
- **One call at a time.** A salon, an Open-house and a meeting are all calls.
  Joining a second one is refused with a red toast (`busy` in `roomsStore.ts`).
- **A host can leave and come back.** The call ends when its time is up, or
  when a host or co-host presses the red button or End call.
- **The salon call's layout** is the owner's design of 2026-12-27 (design.md 5.20).
- **Rooms and Open-houses are clapped, not liked.** Each clap counts.
- **Postpone salon** keeps everything fixed and adds a new date under the old
  one. Only a host or co-host, and only before it starts.
- **"Your salons"** beside the list holds the ones you host or co-host.
- **A room never says who takes over** on Manage: members and seats left only.
- **Every Settings tab has a Back button.** It returns to the page underneath.
- **Toasts** have two corners and two buttons (design.md 5.15.4).
- `?rooms=blocked` makes Theo Lark have you blocked, to see that toast.

**The eighth audit (2026-12-25), as rules:**
- **Synthesizer is now Synth**, in copy, code and file names (`synth*.tsx`).
  Only Figma frame names and the icon library's own names keep the old word.
- **Saved**: see Names in design.md 5.15.4. Saved is a tab of
  Activity. Karma took Bookmarks' place in the rail (`karma.tsx`, `karmaData.ts`).
- **Rooms have an Activity page** (`roomsActivity.tsx`): Claps, Replies,
  Dislikes, Saved. It took Create a room's place in the rail. The banner at the
  right and the foot of Your Rooms still create one.
- **Six toasts, by the owner's names** (design.md 5.15.4). The map of confirmations
  against toasts is the owner's, in Notion: Feedback States, last section.
- **Whoever has you blocked can't be replied to or reacted to**, in the feed, in
  Rooms or on their profile (`BarredContext`). You can still read and save.
- **The call's grid grows with the people in it**, and a room's roles show in it.
- **Insights' karma and the Karma page use the same numbers.**
- **Moving a meeting earns no karma.** The rule waits for the real flow: you
  can't make a match meeting, you message them, they pick a new time and the new
  call is set. It is pending in the Notion page "Karmic system", section 3.
- **Phones wait.** Desktop first until batches 1A to 1D are done, then 1E.

**The ninth audit (2026-12-26), as rules:**
- **Home and For you are both Feed**, in the top bar, the rail, notifications and
  Support (Names in design.md 5.15.4). The icon stays the house.
- **Pinning says where.** "Pin to your room" on a room's post, for its owner and
  admins; "Pin to your profile" on a post you wrote, on Feed or your profile
  (`useProfilePin.ts`). The post then shows its pin and goes first there. What you
  post is one list, `myPosts` in `profileStore.ts`, so both pages have it.
- **Exclusive**, never "Not invited", on a salon someone was left out of.
- **In an Open-house you come right after the host**, so your raised hand and
  reactions always show. The hand on a face is the emoji; the button is the icon.
- **Icons:** the owner supplies outlined ones and we take the filled from them.
  Never ask for the filled version of an icon we already have outlined.
- "Room invites", "Room rules" and "Ledger" (Karma) are the titles.

**The tenth audit (2026-12-26), as rules** (the parts are in design.md 5.15.4 and 5.20):
- **"Your matches"** is the Matches page; **"Your invites"** is Invited.
- **Disavowed's three dots:** Retract all, Disavow someone, Karma loss (opens
  Karma at the Ledger). Being disavowed shows there as a total, never who or
  when. The 3 karma it costs is a placeholder until the owner sets it.
- **An Upcoming item** has no three dots. Every meeting has RESCHEDULE, and
  cancelling is inside it ("Cancel the meeting instead").
- **Karma has a Back** to wherever it was opened from.
- A rail page opens at its top.
- **In a call's chat** the line under a bubble is the face, the name, a comma,
  then the time.

**Not done:**
- The owner's reference for the Room rules tab never arrived; it was built
  without one.
- Group chats are dropped, not owed (owner, 2026-12-26): people create a room.
- Illustrations for "You're not in any rooms" and "No Open-house running". Both
  use the empty box for now.
- Words the Feedback States spec does not have yet: "You haven't created a
  room", "No invites sent", "This room isn't here", "This salon isn't here",
  "This post isn't here", "Joining in", "Opening the door",
  "Nothing to see yet", "No upcoming salons", "Reconnecting", "Couldn't get you in",
  "This Open-house has ended", "That's a wrap". They need adding there.
- No back end ([the plan](https://app.notion.com/p/43dc106a400881e09fc9c2c20502c577)).
  A reload starts the sample data over, and mic and camera only change the button.
- `volleyball-filled` is drawn by us, from the library's outline. The other
  stand-ins were replaced with the owner's own exports on 2026-12-26. No icon is
  owed.

**For the owner to decide:** filled Rooms by default with coming-soon behind
`?empty`; whether an Open-house can be replayed; what being
disavowed costs in karma (3 stands in). The theme switch changes nothing until
there is a dark theme, which is after launch; hiding it was suggested on
26 December and not answered, so it stays.

### Batch 1C: before you start (written 2026-12-26)

**First, the salon's call.** It was rebuilt to the owner's design on 2026-12-27,
because the match call will reuse much of it. They settle it first. To see it: Rooms > Salons >
"Portfolio review" > JOIN IN. The rules it follows now are in design.md 5.20 ("A
salon's call"). A change to a shared part also changes the Open-house widget, so
check both.

| Part | Where |
|---|---|
| The pictures, the shared screen and the listeners | `salonStage.tsx`, `salonLayout.ts` |
| Choosing and testing mic and camera | `callDevices.tsx` |
| The small window while you present | `salonFloat.tsx` |
| Mic, camera, tools, reactions, clock, chat, people, settings | `callParts.tsx` |
| The call that is on, and `busy` (one call at a time) | `roomsStore.ts` |
| The small widget | `openHouse.tsx` |
| JOIN CALL and RESCHEDULE | `upcoming.tsx`, `meetingDialogs.tsx`, `upcomingStore.ts` |

**The match call is built** (2026-12-28; rules in design.md 5.20, "A match's
call"). To see it: Matches > Upcoming > JOIN CALL. `/prototype?call=late` (they
don't turn up), `gone` (their connection drops), `lost` (yours does) and `failed`
(it won't open) show the rest; `presenting` has them share their screen, and `alone` lets you
go in before they come (then press NUDGE, which goes through Messages). `missed`: they never
come. `youmissed` and `held` need no call: you miss Iris's, for the first time or the third. JOIN CALL opens at
any time in the prototype. Shrinking is two steps in both calls: the floating
window, then the disc. One person shares a screen at a time.

**Decided (owner, 2026-12-28):** suggestions show the name and photo.
"Is this who you expected?" is not asked before the call. It is a step of the
review after it (`callReview.tsx`), built 2026-12-28 with the owner's notes in. Emails are only named in the prototype: none is sent, and the introduction
email's own page isn't designed.
The call follows the owner's `Match call.html`, apart from its top bar.
**A meeting that couldn't be scheduled is not a screen** (owner, 2026-12-28): Relethe
finds a time you are both free or doesn't introduce you at all. The match emails are
designed (`src/emails/matchEmails.ts`; look at them on `/prototype/emails`). The owner's
examples were Lunchclub's. NOTHING SENDS THEM: Stage 2 swaps them into
`supabase/functions/_shared/email.ts`, which still sends the old introduction.

**Disputes** (`dispute.tsx`): `?call=youmissed`, then "That's wrong" in Iris's messages, then
decide it on `/prototype/admin/solutions` in another tab of the same browser (`casesStore.ts`): the
answer lands in the first tab. `?call=held` and `?call=upheld` answer by themselves in
about 12 seconds, a yes and a no. Reloading the prototype forgets what was filed.

**Standing** (`standing.ts`, `myStanding.ts`, `standingMine.tsx`, `standingPart.tsx`): open Elena's file on
`/prototype/admin/solutions/members/elenavoss`, TAKE A STEP, and watch `/prototype` in another tab of the same
browser. To look at one: `?standing=warned`, `paused`, `messages`, `rooms`, `matching`, `suspended`. A step taken
about Elena is forgotten when the prototype is opened an hour later. There are no admin roles yet, so FOR GOOD is
on the page for whoever opens it: only the owner should have it.

**Sign in and sign up** (`authPage.tsx`, from the owner's `Log in Sign up.html`):
`/prototype/sign-in` and `/prototype/sign-up`; `?invite=marcusjin` is an invite's link.
The demo's password now opens onto sign up, then the KYC. Nothing is sent: any six digits
work except 000000. The live app's `/auth` is untouched.

**Claude's choices, for the owner to confirm:** the four drawings on sign in and sign up
(the draft came without them); the
ice breakers as the conversation starters; the page on your shared screen in a
match's call is Mill's On Liberty (Berlin is still in copyright).

**Activate Synth** (`activatePlus.tsx`, 2026-12-29): the prototype now starts on Basic.
`?plan=plus` starts on Plus with the five payments the page was drawn with. No real card is
charged or kept: 4000 0000 0000 0002 is declined, any other number goes through. Plus is now
up to 10 meetings a week, from the owner's draft. The draft's country and ZIP were left out:
the payment provider asks for those.

**The rest of 1C** is admin, which is the first to be cut.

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
Subscription page, Support page, and all six Community (now Rooms) pages.
Rooms is covered until 30 Jan by the coming-soon pages and the Create a room
modal; the after-launch pages wait on the owner's `communities.html` draft
being rebuilt from the kit. Do not invent the others.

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

**What they share is `src/app/ds/` and `AppShell`, and nothing else.** Both
render the same components; only the data source and the door differ. This is
already the shape of the code: `PrototypePage` drives `AppShell` from
`appDemo.ts`, the live `SuggestedPage` drives the same shell from the API. Keeping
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
page, the paid half of Synth, and the Rooms pages until 30 Jan. The spec
gives the copy ("Paid plans aren't open yet" / "Everything is free while we
build. We'll tell you before anything changes.") and its mark is
`coming-soon.tsx` (a rocket that sputters and never launches; it replaced
the planned scaffold).

**Every mark is built** (21 on 14 Dec, plus reading-nook on 16 Dec for the
create-a-room modal only). The spec page is the catalogue of
which goes where; `illustration.md` stays normative for how they are made.
When a waiting mark's screen gets built, place it from the spec, do not
choose a new one.

### Next up

Kept in the [Relethe Launch Plan](https://app.notion.com/p/43dc106a400881b48505dc2ef5fb7bf4),
not here. Two notes it does not carry:

- The prototype's password: `screens/demoGate.tsx` is a layout route over all
  three `/prototype` pages. The password is set as its SHA-256 in
  `VITE_DEMO_PASSWORD_SHA256` (the command is in the file's header). Unset, a
  production build stays SHUT and `npm run dev` stays open. A browser remembers
  the hash it opened with, so changing the password re-locks everyone.
- Moving a live page: Suggested is the template (section 5). Delete each older
  page in `src/app`, its parts and its `assets/old-app/` images as the
  replacement lands.

---

## 1b. Feature architecture the design assumes

Three things in the Figma file have no counterpart in this repo's docs. All
three are long-standing product architecture, not new scope. Confirmed with the
product owner 2026-12-01.

### Synth (once Synthesizer, before that Superconnector), properly fleshed out

The eleven `synthesizer/*` frames are the user-facing surface of **CEP**, the
Chat Extraction Point, which the canonical roadmap defines as the Beta signal
layer. The name is SYNTH everywhere (owner, 2026-12-25): never
"Synthesizer" or "Superconnector" in copy, labels or comments.

| Frame | What it is |
|---|---|
| synthesizer (the frame's name) | the CEP chat interface itself |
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
against `src/styles/tokens.css`, `src/app/ds/type.ts` and `ds/index.ts`.

### Colour: clean. No drift anywhere.

Every colour variable Figma reports resolves to the correct step of the local
ramp. Checked one by one: the five surfaces, six text roles, three borders, six
icon roles, and the error surface. `Blue 600` is `#0000F2` on both sides, and
the awkward ones match too (`text/default/subtle` `#706c6c` = Grey 500,
`icons/neutral/subtle` `#c3c1c1` = Grey 300). The ramps are right. Do not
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
| `surface/neutral/deep` | `#000000` | Black | `Link Media`'s subject chip |
| `icons/neutral/on-color` | `#ffffff` | White | |
| `icons/primary/default-hover` | `#0000b8` | Blue 700 | a Post action's on state |
| `icons/secondary/default` | `#ffdd00` | Yellow 600 | `Verified Badge` |
| `icons/error/default-hover` | `#cc0003` | Red 700 | a Post action's liked state |
| `icons/success/default-hover` | `#00c310` | Green 700 | |
| `Border/Radius/no` | `0` | n/a | |

`surface/neutral/deep` is Black and must NOT snap to Grey 900. It is the
one place the file asks for a true black surface rather than warm ink.

### `action-glass` — ANSWERED 2026-12-04, by the frame rather than by a decision

**`action-glass`: `Effect(type: GLASS, radius: 4)` is `backdrop-filter:
blur(4px)` behind a `rgba(255,255,255,0.5)` fill.** It needed no judgement in
the end: `Video Media` 1206:26114 puts it on the play button and reports the
fill alongside the effect, so both halves are read rather than chosen.

This satisfies rule 2 — alpha here is a material, which is the one thing alpha
is allowed to be — and rule 4, since it is a named constant (`ACTION_GLASS` in
`ds/Post.tsx`) rather than a per-surface improvisation. **Still owed:** a line
in `design.md` registering it as a convention.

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
3. **Website hover moves the TEXT only.** Fills and borders hold; the label
   ripples, as in the app (`RippleLabel`, 2026-12-16).
4. **Everything must be replicable.** No one-off button or card. If it is built,
   it registers in `design.md` as a component or a convention.
5. **Two fonts only:** Parkinsans display, Archivo everything else. Any "Inter"
   in a Figma export means Archivo.
6. **Emphasis is surface-dependent.** On blue: white heading, Yellow 600
   emphasis. On light: Black heading, **Blue 600** emphasis. Yellow never
   appears on a light surface.
7. **Missing screens get built in-phase**, not deferred. If a screen we are
   rebranding links to one that does not exist yet, build it then.
8. **The app is light mode, onboarding included**, unless a blue surface is
   semantically earned (see the surface convention below). The all-blue
   onboarding built earlier was compared against this and dropped. Normative.
9. **THE 1080 MAINFRAME.** Every in-app page: 1080 at most including a 20
   padding on all four sides, rail 248 | center fluid | panel 320 on 20
   gaps (center 432 at full width); the panel drops under the center below
   1080; center content is laid out for the center column's width. Full
   rule in `design.md` 3, "The 1080 mainframe". (Owner, 2026-12-16.)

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

- `.app-root` was **unlayered**, so its `background: Blue 600` beat the
  `bg-*` utility on the same element and the onboarding scrim rendered blue
  instead of Black at 80%. It now sits in `@layer base`.
- Moving `.type-display` into `base` alongside it then broke every heading:
  the element reset `.app-root :is(h1…h6, p…)` is `(0,2,0)` and
  `.type-display` is `(0,1,0)`, so `font: inherit` won and Parkinsans
  silently became Archivo. Fixed by declaring it after the reset at matching
  specificity.

**And the one nobody had noticed:** the app entry never imported `app.css`,
so in the REAL app `.app-root` matched nothing — no fonts, no reset — while
the gallery looked perfect. The surface now lives in
`src/styles/surface.css`, imported by both. Check the app, not only the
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
| `/` | the landing page |
| `/prototype` | the pitch build; add `?empty` for production empty states |
| `/prototype/onboarding` | the sign-up flow, previewed |
| `/prototype/states` | every feedback state and its illustration |
| `/gallery.html` | onboarding components without auth |

```bash
npm run check:frontend       # typecheck -> lint -> build. MUST pass before any commit
npm run typecheck            # scoped gate: ds, screens, landing, pages, assets. Green.
npm run typecheck:all        # whole of src. 29 pre-existing errors, being burned down
node scripts/import-figma-icons.mjs      # regenerate icons from the manifest
npx tsx scripts/verify-diagnostic.mjs    # survey scoring intact
node scripts/optimize-illustrations.mjs  # masters -> WebP q94 @1280
```


### Committing (updated 2026-12-16)

Work happens in `C:\Users\Beably\relethe`, a standalone clone (its branch is
named at the top of this file). Until 2026-12-16 it was a worktree at
`relethe-pages`; that folder is now the archive `relethe-rebrand`.

```bash
python -I scripts/.lf.py     # BEFORE EVERY COMMIT. Converts changed files to LF.
```

- **Commit from a message file** if a session refuses compound git commands:
  write `.commitmsg.txt`, run `git commit -q -F .commitmsg.txt`, delete it.
- **Push only the branch you are on.** The owner's merge does the rest.
- **Push from Bash, not PowerShell.** PowerShell cannot prompt for credentials
  and fails with "could not read Username for 'https://github.com'".

The open PR is **#125** (2026-12-20); a push updates it until it merges. Run
`gh pr list` before assuming that: #124 merged on 17 Dec and later pushes
were wrongly reported as being in it.

---

## 5. How the new design lands in the product

The sunset plan, so it is not re-derived every session.

**A · Build.** Screens live in `src/app/screens/` on the design system in
`src/app/ds/`, previewed in `/prototype`, built from `get_design_context` on
named nodes or the owner's files.

**B · Migrate, page by page, never big-bang.** The Suggested page
(`/suggested`, once `/connect`) is the template: split the shell into a layout, leave the page's real
data-fetching alone, swap only what it renders, verify, ship. One small PR per
page so any of them can be reverted alone.

**C · Sunset by subtraction.** A file is deleted only when nothing imports it:
1. delete the older page in `src/app` once its replacement is live
2. delete the parts only it used (its components, `assets/old-app/` images,
   `src/imports` dumps)
3. KEEP the prototype's demo data: the prototype is a maintained product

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
Superseded by `AppShell` (FOR YOU / MATCHES / ROOMS).

| | |
|---|---|
| Preview route deleted in | `174df09` "Retire the Connect preview…" |
| Code deleted | 2026-12-21; in git history before that |

### The all-blue onboarding

Twelve onboarding screens on a Blue 600 canvas throughout, dropped in favour of
light mode after comparing the two. This is why rule 8 exists. The light
rebuild is `f780263`; the blue version is in the history before it.

---

## 7. Open flags

Technical notes only. What to do next, and what waits on the owner, is in the
Launch Plan.

**In my court**
- **Built but thin, from the audit:** picking an Explore category only
  changes the tag, since posts carry no category. "Delete conversation"
  only shows a toast. Session-strip answers are per topic but the count
  stays "4 questions".
- `/matches` still renders its own old page; it is the Matches row of the shell's
  own rail and should join it next.
- **Feedback-state marks are done (14 Dec).** Nine wait on screens that do
  not exist yet; the spec says which screen each takes. Place them when the
  screen lands, nothing more.
- **Under `?empty`, Invited drops its aside** (14 Dec, on direction): the
  page goes to two columns. The header bell keeps its unread dot.
- **`Magnifier` has no live surface**: Explore's search box is decorative
  and never filters, so there is no no-results state yet.
- ~~Four empty-state actions have no destination yet.~~ CLOSED 2026-12-14
  (`a336f06`): SET YOUR GOALS, ADD AN ICE BREAKER and WRITE A POST all open
  their modals.
- **Only Insights has been checked on a phone.** The mobile shell applies
  app-wide below 641; every other page needs its 375 pass.
- **The room handle is derived, not editable.** Ask the owner if members
  should be able to edit it before Rooms launch.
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
  fix as dark-mode text. Owed before dark mode ships.
- **`Roadmap to Sanity` has a run-on item**: "Implement modals and pop-ups
  across pagesClean up insights page" is two items.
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
- **Deploy the Supabase email function.** `email.ts` has the new brand
  colour; live emails keep the old one until it is deployed.
- **Read the invented copy:** the "why you two" lines on the seven new
  Suggested people, the extra people in the See all lists, and the
  Synthesizer's Interests and Deal breakers questions.
- **Icon gaps**, Rebrand Tracker 4e: two sort glyphs stand in as a plus.
- ~~Mainframe padding, 20 or 24?~~ CLOSED 2026-12-16: 20 on every page
  (center 432).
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
- ~~Communities becomes Rooms?~~ CLOSED 2026-12-16: Rooms, everywhere. The live
  app's older pages are `RoomsPage` and `RoomPage` since 2026-12-21, and the old
  `/communities` addresses redirect. Figma's frames and variant names
  (`Type=communities`) are the owner's to rename.
- **Rooms after launch copy** in the Notion spec is a draft reworded from the
  old Communities copy. It needs the owner's approval before those screens
  are built.
- **The demo password** is read from `VITE_DEMO_PASSWORD_SHA256` in Vercel.
  The fix for spaces around it went live with #124. To change it, change
  the variable and redeploy.
- **Profile banner images**, to be generated in Gemini.
- **Confirm the direct-message rule before launch.** Messages are limited to
  people who share a room or a match, which makes a brand-new user's "New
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
  logged under design.md 9 "Open".
- `src/assets/artworks/` is ~366MB, gitignored, and **not backed up by
  git**. A manual folder copy exists. It needs a real home.
- OAuth credentials (LinkedIn OIDC primary) are unset; blocks verification
  tiers and the sign-in screen design.
- `docs/archive/old-brand-design.md` still describes the OLD system. `design.md` replaces it at
  Phase 6; until then docs/archive/old-brand-design.md is stale and should not be followed.
- Roadmap screens that do not exist yet are listed in `docs/archive/brand-migration-plan.md` 4a
  (call join screen, lobby, reminders, suspension, reviews, disputes, admin
  surfaces). Decision on record: build them as encountered during Phase 4.
