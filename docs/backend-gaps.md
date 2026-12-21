# Backend gaps found during the rebrand

> **Where are we, and what is next?** See [Relethe Launch Plan](https://app.notion.com/p/43dc106a400881b48505dc2ef5fb7bf4) in Notion. This file
> is the detail behind its Stage 2, not a schedule.

**Deferred by decision** until the front end is finished (5 January 2027). This file exists so the findings are not
re-derived later from memory.

**How these were found:** rebuilding a surface against its Figma frame forces
every field on screen to come from somewhere. When it cannot, that is a gap.

**Check the schema, not the payload.** The first version of this file called
seven fields missing because they were absent from one API projection. Five of
them had columns. A field you cannot see from where you are standing is not the
same as a field that does not exist, and the difference is a projection change
versus a migration.

**The rule the UI follows meanwhile:** a missing field renders EMPTY, never
invented. An empty COMMON INTEREST block is an honest gap; a card filled with
plausible fiction is a lie that reaches production and is much harder to find.

---

## 1. The blind gate contradicts the Suggested design — DECISION NEEDED FIRST

Everything else in this file is a column. This one is a product decision, and
it changes what the other entries even mean.

**The model today.** Relethe matches double-blind: you decide before you see who
it is. `design.md` 5.11 specifies it and the API enforces it — while a match
is blind, `Recommendation.candidate` is `null` and only `blindRationale` ships.
The type carries a comment saying so. The stated reason is that the gate stops
anyone browsing or targeting a specific person, and stops identity crossing
before both sides commit.

**The design.** `connect-default` / `connect-open` show name, photo, role,
location, pronouns, birthday, endorsements and socials — all above PASS / MATCH.

**This has flipped before, which is why it needs an actual decision rather than
an assumption.** Three data points, in order:

1. The **Lethe-era prototype** showed full identity at suggestion time — name,
   handle, photo, role, location, pronouns, "94% match", availability.
2. The **old Connect page this rebuild replaced** was blind. Checked at `27d82ef~1`:
   it renders only `blindRationale.roleCategory`, `confidenceBand`,
   `overlapThemes` and `availabilityCompatibility`. No `candidate.displayName`
   anywhere in the file.
3. The **new Figma frames** show identity again.

So the gate was added after the prototype and the new design returns to the
earlier model. Neither direction is a mistake — but the API, `design.md` 5.11
and the frames currently describe two different products, and the fields in 2b
only matter under one of them.

Two ways this resolves, and they lead to different work:

| | What changes |
|---|---|
| **Blind gate dropped** | API ships identity at suggestion time. `design.md` 5.11 and the match card get rewritten. Every gap below becomes real work. |
| **Blind gate stays** | This screen is the POST-REVEAL view. Suggestions needs a separate blind variant, and the gaps below apply only after reveal. |

Until this is answered, `SuggestedPage` maps what exists and leaves the rest
blank.

---

## 2. Fields the Suggested card needs

**Corrected 2026-08-23.** An earlier version of this list said seven fields had
"no column". That was wrong, and wrong in a way worth naming: I read
`Recommendation.candidate` — `{ id, displayName, handle, location, timezone,
introText }` — and treated its shape as the schema. Most of these fields do have
columns; they are simply not in that one projection.

Two very different kinds of problem, and only the second is real work:

### 2a. Has a column, not in the payload — widen the projection

| Field | Lives at | Verified |
|---|---|---|
| `role` | `preferences.user_type` | `user_type TEXT NOT NULL DEFAULT ''` |
| `meetingFormats` | `preferences.meeting_format` | `meeting_format TEXT NOT NULL DEFAULT 'video'` |
| `avatarUrl` | `users.avatar_url` | Written by KYC Step 7 |
| `availability` | `availability_slots` table | Own table, indexed on user and day |
| `interests` | `preferences.interests` | `JSONB` |

One change unblocks all five: return them on `candidate`. This is a projection
widening, not a migration.

**One genuine mismatch inside 2a:** `meeting_format` is a scalar `TEXT` in the
database while `Preferences.meetingFormat` is `string[]` in TypeScript, and the
design shows multiple format pills. So the column exists but cannot hold what
the screen displays. Scalar → array is a real migration, just a small one.

### 2a-ii. Signal bullets — RESOLVED 2026-08-30, and my first diagnosis was wrong

**The fix shipped: `blindRationale.overlapThemes` now carries `{pre, emph, post}`
alongside `label`.** The card renders the design's two-colour emphasis on live
data. `label === pre + emph + post`, so existing consumers are untouched.

I first recorded this as "`whyMatched` is flat and needs an emphasis span". That
was wrong on both halves, and the correction is worth keeping:

**`whyMatched` is not the signal copy.** It is the matcher's internal scoring
diagnostics — `Ask-offer fit 73%`, `Role fit 50% (founder ↔ investor)`,
`Availability overlap 3.5h (timezone-normalized)`. Audit output. Adding an
emphasis span to it would have produced three-part diagnostics, and putting any
of it on the card would show users raw scoring internals.

**And it is empty on every card the design shows.** The blind gate in
`supabase/functions/api/index.ts` sends `whyMatched: []`, `insightText: null`,
`score: null` and `candidate: null` while a match is blind — which is every row
on Suggested. The mapper was reading a field that is deliberately empty, so
SIGNAL rendered with a heading and no bullets.

The real source was already there. `buildBlindRationale` composes each theme as
a stock phrase plus the shared tokens (`Shared interest in ` + `Architecture and
Cats`), and that seam is exactly the emphasis: the part that is about these two
people rather than the framing around it. Splitting at the point where the two
halves are already separate is free; joining them and asking the client to find
the seam again is not.

`availabilityCompatibility` is appended as a final bullet with no emphasis — no
phrase in it is more "theirs" than the rest.

**The colour tokens were never implicated.** Verified in the browser: base
renders `rgb(156,156,156)`, emphasis `rgb(40,35,35)`, and
`--text-default-placeholder` resolves to `#9c9c9c`.

Still open: **interest chips have no blind source.** `overlapThemes` are
sentences, not tags, and a sentence in a Tag chip is a chip used as a paragraph.
COMMON INTEREST is empty on blind records and the section hides itself.

### 2b. No column anywhere — real work

| Field | Where it shows | Note |
|---|---|---|
| `pronouns` | Header meta row | Nothing in any table |
| `birthday` | Header meta row | Nothing. Also a PII question, not just a schema one |
| `endorsedBy` | Signal panel | No endorsement concept at all — see 3 |
| `socials` beyond LinkedIn | Signal panel | KYC Step 8 collects four, only `linkedinUrl` is persisted |

**Cheapest fix for socials:** three of the four collected values are dropped on
save. Persisting all four is a small change and unblocks most of the Signal
panel's socials row.

---

## 3. Endorsements do not exist

The Signal panel shows "George Tracy and 3 others" over an avatar stack. There
is no endorsement entity, table, or write path — no way for one user to endorse
another, and no way to read it back.

This is a feature, not a field. It needs its own design: who can endorse whom,
whether it is mutual, whether it decays like the feed does, and whether it is
visible before a match resolves (which interacts with 1).

---

## 4. Role taxonomy migration

`ROLE_OPTIONS` went from six entries to fourteen families. Profiles written
before the rebrand still carry `Creative` or `Other`, which nothing new will
produce.

**Not urgent, and the reason matters:** role fit is a SCORE component, not a
filter. The hard gate is "2 of 3 primary signals" — intent, interest,
complementarity — and role fit is none of them. So a legacy value costs score,
not eligibility. The frontend bridges preference lists in both directions
(`bridgeRoleTaxonomy` in `constants/roles.ts`), which holds until a backfill
happens.

**Open:** whether to backfill identities. `Creative` maps to Designer, Writer or
Artist — three different answers — so a migration would be guessing on someone's
behalf. Probably better to prompt those users to re-pick.

---

## 5. Surfaces with no data source

| Surface | Needs |
|---|---|
| DAILY GOAL (10 dots) | **Not a gap.** The pre-rebrand page already showed "0 of 10 reviewed", derived client-side from the recommendations list, and the dots are the same number drawn differently. Only *persistence* is missing — the index resets on reload |
| Notification badge | An unread count. Currently hardcoded true |
| Posts, likes, bookmarks, follows | No tables at all (checked 2026-12-21). The For you page cannot be live without them |
| Endorsements, notifications, Rooms | No tables at all (checked 2026-12-21) |
| UPCOMING tab | A scheduled-meetings-for-me query. Currently routes to `/matches?filter=upcoming`, which nothing reads |
| MATCHES tab | Routes to the older `/matches` page |

---

## 6. Carried over from before the rebrand

- **OAuth providers unset.** LinkedIn OIDC is the primary, Google/Microsoft the
  fallback. The `verification_tier` column exists; nothing writes it. Blocks the
  verification tiers and the higher-stakes investor-intro gate.
- **`preferredLocations`** is saved from KYC Step 4 but no filter consumes it.
- **HITL dial** has `GET/PUT /api/v1/admin/hitl-config` and no UI. That one is a
  frontend gap, listed here only so it is not lost.

---

## 7. Not a gap, but a trap worth recording

**`preferredUserTypes: []` means "wants nobody", not "no preference".** Role fit
is `preferredUserTypes.has(candidate.userType)`, so an empty set answers no to
everyone. "Open to anyone" therefore persists as EVERY family rather than an
empty list. Anything that later writes this field has to know that.

---

## 8. Billing and subscription: designed, specified, entirely unbuilt

Added 2026-12-01 during the Figma review. The rebrand draws subscription
surfaces (`synthesizer / subscription` `1545:51381` and `1570:29603`). **This is
not new scope.** It has been in the product architecture since March 2026, in
*Relethe — Product & Intelligence Roadmap (v5, Canonical)* and *Relethe Matching
Architecture — Signal Map & Data Strategy* in Notion. It was simply never
carried into this repo, which is why it reads as a surprise.

### What exists in the codebase

Nothing. No payment provider, no plan or subscription table, no entitlement
column, no migration, no edge route. `users.verification_tier` is about identity
verification and is NOT a billing tier. Do not overload it.

### What the spec says

- **$10/mo.** One paid tier. Enterprise and cohort licensing for accelerators,
  VC networks and communities is in the pipeline, unpriced.
- **CEP is the paywall.** Free users see an upgrade modal where CEP would live,
  listing three benefits including "chat with Relethe AI to fine-tune your
  matches." CEP Full (the one-time deep session) is paid-only; CEP Lite (the
  weekly nudge) is free and already built.
- **Paid users get a Matching Preferences page**, the pill Log / All-time view,
  marketed as "access to all signals driving your match decisions."
- **Within-group community routing is paid-only.** Free users get cross-group
  matching by default.

### The entitlement check the UI will need

Gating is per SIGNAL, not per page, so the matcher and the UI need the same
answer. Paid unlocks: CEP preference pills, character-trait preferences,
network-gap declaration, weekly current-focus refresh, all Delta enrichment,
dwell time and profile visits, complementary-needs detection, contextual
proximity, named-entity extraction. Everything else is free, **including saves
and echoes**, which are free-tier matching signals.

### Two unresolved items, both carried from the source docs

1. **The MAU gate contradicts the deck.** The roadmap says no paid tier until
   5,000 MAU; Deck v5 projects $2k MRR in Year 1. The roadmap itself flags that
   one of these must move before Deck v6. Until it is resolved, the ship date
   for billing is undefined.
2. **No provider has been chosen.** Stripe is the obvious default but nothing is
   on record, and the choice determines the schema.

Until both land, treat the subscription frames as **UI only**. They can be built
for the prototype; they cannot charge anyone.
