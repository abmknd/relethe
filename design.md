# Relethe Design System

**Status:** Normative. The design system lives in [src/app/ds/](src/app/ds/). The previous brand's doc is archived at [docs/archive/old-brand-design.md](docs/archive/old-brand-design.md) for history only.

**Surfaces:** the marketing site is Blue 600. **The app is light**, and blue is spent only where it is earned — see [7](#7-theme-and-the-onboarding-surface) and [5.11](#511-match-card-and-the-surface-convention).

**Principle:** Electric blue is the canvas. White and pale lavender are the panels that sit on it. Yellow is emphasis, never a surface (except the warm light-section canvas, Yellow 50).

The runtime source of truth for these tokens is [src/styles/tokens.css](src/styles/tokens.css), on `:root` and shared by the app and the rebrand so there is exactly one definition of every colour. The surface itself — the two fonts, the element reset, the scroll chrome — is [src/styles/surface.css](src/styles/surface.css), scoped to `.app-root` and imported by **both** stylesheets: Phase 4 mounts rebrand components inside the live app, so `.app-root` has to mean the same thing in both places.

---

## 1. Typography

Two fonts, non-overlapping roles. **No Inter** — everything that is not a display heading is Archivo.

| Font | Role |
|---|---|
| **Parkinsans** | Display: hero, section headings, card titles. Weight 400 (Regular) everywhere except the wordmark. |
| **Archivo** | Everything else: body, UI, buttons, tags, footer, input. Variable font pinned to `wdth 100`. Weight 400 / 500. |
| **Kristi** | The **tertiary font** (`--font-tertiary`; owner, 2026-12-26), for special occasions only. So far: the signature on a room's greeting card. The two above are the primary fonts, and what the browser falls back to when they can't load are the secondaries. |

Loaded weights: Parkinsans 400 / 600, Archivo **300** / 400 / 500. Both families
are loaded by `src/styles/fonts.css` (the app) and by the head of
`src/styles/app.css` (the rebrand entries), so a rebrand component carries
the right faces wherever it is mounted.

### No third face for data

Tabular data — clock ticks, UTC offsets, indices, step counters — is Archivo
with `font-variant-numeric: tabular-nums`. Even digit widths were the only
reason to reach for a monospace, and a third family is a bigger cost than
uneven `1`s. There is therefore **no sanctioned face for code or spec display**;
if the system wants one it has to be specified, not improvised into a component.

### Named text styles (from Figma)

Headings — Parkinsans:

| Style | Size / Line-height / Tracking | Weight |
|---|---|---|
| Heading 1 | 80 / 120% / 1px | Regular |
| Heading 2 | 64 / 110% / 1px | Regular |
| Heading 3 | 40 / 100% / 0 | Regular |
| Heading 4 | 32 / 100% / 0 | Regular |
| Heading 5 | 24 / 100% / 0 | Medium |
| Heading 6 | 20 / 100% / 0 | Medium |

Titles / Buttons / Body — Archivo:

| Style | Size / Line-height / Tracking | Weight |
|---|---|---|
| Title 1 | 20 / 100% / 0 | Medium |
| Title 2 | 18 / 20px / 0.5px | SemiBold |
| Title 3 | 16 / 20px / 0.5px | Medium |
| Title 4A | 14 / 100% / 0.5px (uppercase) | Medium |
| Title 4B | 14 / 16px / 0 | Medium |
| Title 5 | 13 / 120% / 1.5px | Medium |
| Title 6 | 12 / 120% / 0 | Medium |
| Button 1 | 16 / 20px / 0 | Medium |
| Button 2 | 14 / 16px / 1px | Medium |
| Button 3 | 13 / 120% / 1px | Medium |
| Body 1 | 20 / 120% / 0 | Regular |
| Body 2 | 18 / 120% / 0 | Regular |
| Body 3 | 16 / 120% / 0 | Regular |
| Body 4 | 14 / 16px / 0 | Regular |
| Body 5A | 13 / 18px / 0 | Regular |
| Body 5B | 13 / 16px / 0 | Regular |
| Body 6 | 12 / 120% / 0 | Regular |

> Note: earlier extractions labelled Body 5A/5B and the tags as "Inter". That was wrong — they are Archivo. (Archivo Light 300 is now loaded, so Body 6 and the timezone label render as specified rather than falling back to Regular.)

#### Corrections from the Figma variables, 2026-08-23

The table above predates the file's type variables. Where they disagree, **the
variables win** — they are what the frames actually reference:

| Style | This document said | Figma variable |
|---|---|---|
| Heading 6 | Parkinsans Medium 20 / 100% | **Parkinsans Medium 24 / 28** |
| Body 4 | Archivo Regular 14 / 16 | **Archivo Regular 14 / 20** |
| Body 5A | Archivo Regular 13 / 18 | **Archivo Regular 13 / 16** |
| Body 5B | Archivo Regular 13 / 16 | **Archivo Light 13 / 16** |
| Title 4B | Archivo Medium 14 / 16 | **Archivo Medium 14 / 20** |
| Title 6 | Archivo Medium 12 / 120% | **Archivo Medium 12 / 16** |
| Button 3 | Archivo Medium 13 / 120% / 1px | **Archivo Medium 13 / 16 / 1px** |

The line-heights are the substantive change: the paragraph scale is `P4 20`,
`P5 16`, `P6 16`, so 14px body copy leads at 20 and everything at 13 or 12 leads
at 16. Body 5B is also **Light (300)**, not Regular — which is why 300 had to be
in the font import.

#### Added 2026-12-25

Every named style is a constant in `ds/type.ts`.

| Style | Value | Where from |
|---|---|---|
| Title 6B | Archivo Regular 12 / 16, uppercase labels | used for a while, never written down |
| Button 4A | Archivo Medium 12 / 16, uppercase | derived from the Button scale; the owner still has to confirm it |

### How styles are actually applied

| Role | Style |
|---|---|
| Wordmark "RELETHE" | Parkinsans **SemiBold** 13 / 16 / 4px, uppercase (bespoke — not a named style) |
| Nav links + nav/pill buttons (COHORT, MANIFESTO, JOIN NOW, SIGN IN) | Button 3 (Archivo Medium 13 / 1px) |
| Hero headline | Heading 1 |
| Story + Survey headings (64px) | Heading 2 |
| Quote + card titles | Heading 3 |
| Card body copy | Body 3 |
| Email placeholder, tags, footer text | Body 5A (Archivo Regular 13 / 18) |
| Form "JOIN NOW" | Title 5 (1.5px tracking) |
| "RUN DIAGNOSTIC" | Button 2 |

---

## 2. Color

**This is the whole colour system (the owner's official sheet, 2026-12-25).**
Six ramps of ten steps, plus black and white. Nothing else exists, and every
step below is a `--color-<hue>-<step>` in `tokens.css`.

```
        900     800     700     600     500     400     300     200     100     50
Blue    000061  000091  0000B8  0000F2  3333F5  6666F7  9999FA  CCCCFC  E6E6FE  F2F2FE
Yellow  998500  CCB100  EFCF00  FFDD00  FFE433  FFEB66  FFF199  FFF8CC  FFFCE6  FFFDF2
Grey    100A0A  282323  403B3B  585454  706C6C  9C9C9C  C3C1C1  DBDADA  F2F2F2  FAFAFA
Red     660002  990002  CC0003  FF0004  FF3336  FF6668  FF999B  FFCCCD  FFE6E6  FFF2F2
Green   006108  00920C  00C310  00F314  33F643  66F872  99FAA1  CCFDD0  E6FEE8  F2FEF3
Orange  662A00  994000  CC5500  FF6A00  FF8833  FFA666  FFC399  FFE1CC  FFF1E6  FFF7F2
Black   000000
White   FFFFFF
```

**"Dark" means Grey 900, 800 or 700.** When the owner says "dark" or "dark
color", pick whichever of the three suits the text.

### 2.1 Figma's semantic layer

Earlier versions of this file had a "Black" ramp, a "Neutral" ramp numbered by
guesswork, and orange steps that weren't the owner's. All are retired.

**A semantic layer.** Figma names colour by ROLE, and the frames reference those
names. The code uses the same vocabulary — `/` becomes `-` — so a frame and a
component describe one thing rather than two:

```
surface-page-beta         Grey 50    the page ground
surface-neutral-default   White         cards, bars
surface-neutral-subtle    Grey 50    tags, inset rows
surface-primary-subtle    Blue 50       primary-tinted fills
surface-primary-default   Blue 600

surface-success-subtle    Green 50

text-default-heading      Grey 900   a name, a card title, body copy in a
                                        card — heavier than `body`
text-default-body         Grey 800   body copy
text-default-caption      Grey 700   tag and secondary text
text-default-subtle       Grey 500   avatar initials, DAILY GOAL, the right
                                        half of a two-part label row
text-default-placeholder  Grey 400   labels, meta, hints
text-default-highlight-blue  Blue 600
text-primary-default      Blue 600      a Button label, a Button Text link
text-neutral-heading      White         a heading ON Blue 600
text-neutral-hover        Blue 200      body copy ON Blue 600
text-neutral-deep         Grey 100   the Badge Button hairline
text-success-deep         Green 800
text-primary-on-color     Blue 50       label ON Blue 600 — not White
text-on-color-heading     White

border-neutral-default    Grey 100   every divider and card edge
border-neutral-subtle     Grey 200   the quiet outline on a list-row Button
border-disabled-deep      Grey 100
border-primary-default    Blue 600
border-primary-highlight  White         the ring around an Avatar
border-page-alpha         White         the ring that separates a badge

icons-neutral-default     Grey 900
icons-neutral-subtle      Grey 300   the post separation dot
icons-primary-default     Blue 600
icons-disabled-default    Grey 600   an action-bar count
icons-disabled-on-color   Grey 400
```

Figma also carries its border scale as variables, and the code takes them
verbatim rather than re-deriving them:

```
border-width-sm     1px      Avatar at 32 and under, the list-row Button
border-width-md     1.5px    every 32-tall outline Button
border-width-lg     2px      Avatar at 40 and over
border-radius-md    8px      Tag
border-radius-round 240px    every pill and every round control
```

`round` is 240 rather than 9999 because 240 is the number in the file, and no
control is tall enough for the two to differ.

**Figma strokes are INSIDE the shape; CSS borders are not.** A `Button` is 32
tall in the file with 8px padding and a 1.5px stroke: 8 + 16 + 8 = 32, stroke
included. Declaring that as `border` renders 35. Where a component's box size is
specified, the stroke is drawn as an inset `box-shadow`, which paints inside the
box and costs no layout. Where the box has an explicit width and height, a
`border` is fine — `box-sizing: border-box` already absorbs it.

Defined in [src/styles/tokens.css](src/styles/tokens.css). Each resolves to a
ramp step; none carries its own hex.

### Retired one-offs

These appeared in early Figma exports. All are drift and now resolve to ramp
tokens; none may be reintroduced.

```
#EEEEF7  ->  White (title-pill) or Blue 50 (descriptive-pill), by surface
#8F8FFF  ->  Blue 300          input placeholder
#3A3AFF  ->  Blue 500          border on a Blue 600 surface
#EBEBFA  ->  Grey 100         inactive scroll segment
```

### Usage rules

- **Blue 600 `#0000F2`** is the primary canvas: hero, story, survey, footer.
- **Yellow 50 `#FFFDF2`** is the light section canvas: "Who is this for?" and
  "How it works".
- **Blue 100 / Blue 50** are light card fills; White is a card fill in-app.
- **Blue 900 `#000061`** is the Salon pass's card and its EXCLUSIVE tag, nowhere else yet. An ended Open-house's card is Blue 700.
- **Blue 700 `#0000B8`** is the recessed level: title-pills on blue, inset wells.
- **Emphasis is surface-dependent and never mixed:**

| Surface | Heading | Emphasis |
|---|---|---|
| Blue 600 | White | **Yellow 600** |
| White / Blue 50 / Blue 100 | Black | **Blue 600** |

  Yellow never appears on a light surface.
- Borders are one ramp step lighter than the surface they sit on.

### Token naming

CSS custom properties mirror the Figma style names: `--color-<hue>-<step>`. The full
ramps are defined on `:root` in [src/styles/tokens.css](src/styles/tokens.css):

```
--color-white
--color-black
--color-blue-900 … --color-blue-50      (000061 … F2F2FE)
--color-yellow-900 … --color-yellow-50  (998500 … FFFDF2)
--color-grey-900 … --color-grey-50      (100A0A … FAFAFA)
--color-red-900 … --color-red-50        (660002 … FFF2F2)
--color-green-900 … --color-green-50    (006108 … F2FEF3)
--color-orange-900 … --color-orange-50  (662A00 … FFF7F2)
```

Semantic aliases are permitted, but each must resolve to a ramp token and
never to a new hex:

```
--color-surface-base      -> --color-blue-600    the canvas
--color-surface-recessed  -> --color-blue-700    inset wells, title-pills on blue
--color-surface-raised    -> --color-blue-500    inputs, borders on base
--color-placeholder       -> --color-blue-300    on blue surfaces
--color-scroll-off        -> --color-grey-100   inactive indicator segment
```

The four earlier `--color-tag-neutral` / `--color-card-border` style aliases
that carried their own hex values are retired.

---

### 2.x Reconciliation rule

The ramps above are the source of truth. Any hex arriving from Figma that is
not in them is drift, and snaps to the nearest ramp step. New hex values are
never introduced; semantic aliases may be added, but they must resolve to an
existing ramp token.

Values reconciled from the in-app spec:

| Figma | Snaps to | | Figma | Snaps to |
|---|---|---|---|---|
| `#3A3AFF` | Blue 500 | | `#696969` | Grey 500 |
| `#5B5BFF` | Blue 400 | | `#A4A4AC` | Grey 400 |
| `#9090FF` | Blue 300 | | `#FFE101` | **Yellow 600** |
| `#CCCCFF` | Blue 200 | | `#00C103` | Green 700 |
| `#EEEEF7` | Grey 100 | | `#E7FDE5` | Green 100 |
| `#4646FF` | Blue 500 | | `#F20000` | Red 600 |
| `#2323FF` | see elevation, below | | `#FFEFEF` | Red 50 |

**Blue elevation.** `#2323FF` and `#3A3AFF` both snap to Blue 500, which would
make a card's fill and its border the same colour. They are really one idea
drawn twice, so blue surfaces use a three-level model instead:

```
recessed / well   --color-blue-700    inset containers, list wells
base surface      --color-blue-600    the card itself
raised / input    --color-blue-500    inputs, search fields, borders on base
```

A border is always one step lighter than the surface it sits on.

---

## 3. Space & shape

- **Radii:** cards `16px`; pill buttons `40px`; email field `48px`; tags `8px`;
  in-card containers and wells `12px`; rows `10px`; fields and chips `8px`;
  daylight bands `4px`.
- **Spacing (4px base), observed:** tag/label internal `4px`, card content stacks `12–16px`, section-inner gaps `16–36px`, large section padding `64 / 120px`.
- **Section paddings:** Story `220 / 120`; Who + How `120`; Survey `277 / 64`; Nav `40 / 12`.
- **Effect — `toggle-shadow`:** symmetric double drop-shadow, `2px −2px` and `−2px 2px`, both 10px blur, 0 spread, black @ 10%.

### Vertical rhythm — normative

One scale, 4px base, applied to every in-app step. These intervals are **not
chosen per screen**:

```
label → heading                6
heading → body                12
header block → content        24
group → sibling group         24
group label → its group        8
item → item within a group   4–8
inside a card / well         12–16
```

**These are OPTICAL values, not metric ones**, and the difference bit once
already. `heading → body` was 4 in the first cut, taken straight from the
reference. It read cramped, and measuring says why: the heading is 32px set at
`line-height: 100%`, so there is **zero leading beneath it** — its descenders
sit flush on the box edge — while the body's 120% line-height contributes only
1.6px above. A metric 4 was therefore a ~5.6px optical gap, *tighter* than the
metric 6 above it, under a heading four times the label's size.

So when two elements have different internal leading, the number that makes
their gaps *read* equal is not the same number. Set the value by what it looks
like and record the reason; do not derive it from the box model alone.

Margins must not double-count. Where a section label follows body copy, the
copy drops its bottom margin and the label owns the 24. Body copy is capped at
**44ch** — past that a 560px card starts reading like a document.

### The 1080 mainframe — normative

Every in-app page sits in ONE mainframe, from the Figma rebrand's `app-grid`
(750:201) and restated by the owner on 2026-12-16 (Insights v17/v18):

- **1080 wide at most, padding included.** The padding is inside the 1080,
  on all four sides, and it is the gap under the top nav.
- **Three columns:** rail **248** | center **fluid** | right panel **320**,
  on **20** gaps.
- **The padding is 20 on every page** (owner, 2026-12-16): 20 + 248 + 20 +
  **432** + 20 + 320 + 20 = 1080. It replaces Figma `app-grid`'s 24.
- **Below 1080 the right panel drops UNDER the center column** (column 2), it
  does not disappear, on any page whose panel is part of the reading. Below
  741 the rail becomes the strip and everything is one column; below 641 the
  phone rules (3a) take over.
- **Content is designed for the center column's width, not the window's.**
  At 432 a center panel takes the arrangement a phone would: stacked KPIs,
  single-column tiles, track rows under their labels, no spark or secondary
  columns. Do not lay out a center panel for a width it never gets.
- **Title stacks:** a heading and its partner (meta, link, toggle) share a
  row while both fit; when they do not, the partner drops under the title,
  left-aligned (8 row gap; 4 inside a tile). Never `margin-left: auto` a
  partner so it strands at the right on its own line.
- **Panel insets:** 24 in a center card, 20 in a right-panel card, 16 on a
  phone.

Exceptions on record: the profile frames are a 1200 container with no rail
(Figma `profile / others` 1241:55466).

---

## 3a. Mobile — normative

Mobile is not a narrower desktop. These rules apply to every surface, and a
surface is not finished until it has been checked at **375** as well as at
desktop.

### The primary action must always be reachable

Non-negotiable, and the rule most easily broken by accident. The onboarding
preview shipped for a few hours with CONTINUE **94px below the fold** on a
375px screen, unreachable, because a fixed pixel height assumed how tall the
surrounding chrome was.

```
never   h-[min(760px, 100vh)]     a guess about the space, and vh is the wrong unit
always  a flex column with min-h-0 on the scrolling child
```

The container gives the height; the surface fills it. Only the card BODY
scrolls, so the footer stays put.

### Units and insets

- **`dvh`, never `vh`.** Mobile browser chrome shrinks the visual viewport and
  `vh` keeps measuring the larger one. That is exactly how a primary action ends
  up under the address bar.
- **Safe areas are not padding the browser gives you.** Anything pinned to an
  edge takes `max(<pad>, env(safe-area-inset-*))`.
- Touch targets are **44px** minimum, even where the graphic is smaller — pad
  the hit area rather than growing the mark (SegmentedBar already does this).

### Layout transforms

Breakpoints are **container** queries wherever a component can be mounted at
more than one width — a modal, a preview route and a gallery frame are three
different widths for the same component, and a viewport query gets all three
wrong.

Sign-up is one card at every width, so it has no breakpoint: 560 at most, the
window less a 16 gutter below that, 720 tall at most (9).

### Page padding

```
page gutter    12 mobile · 24 desktop
card padding   16 everywhere
```

### Images

A surface that shows art at two very different sizes ships **two sources** and
lets `srcset` choose.

The rhythm is owned by `StepHeader` and `StepSection` (5.13) rather than
re-applied per screen, so it is a property of the system and not eleven
independent decisions that drift apart.

#### Generation prompts — normative

Every illustration in the product is generated from one of **two templates**.
They are recorded here so a new plate matches the existing ones instead of being
re-derived, and so the house style survives whoever writes the next prompt.

Both are Cyber-Classical: **micro-mosaic dithered pointillism**, where the whole
image is an ultra-dense pixelated matrix of dithered micro-dots on a flat solid
ground. Shadow and mass come *only* from varying dot density, letting the ground
bleed through natively — never from a second colour. Both are edge-to-edge and
**frameless**: no outer boxes, no framing edges. The two differ only in which
way the two brand colours run.

**Cobalt-themed** — white dots on electric cobalt blue, square:

> An edge-to-edge Cyber-Classical illustration in a square aspect ratio
> featuring an exterior perspective of the Roman Pantheon and its massive
> octastyle Corinthian portico. Scholars stand in the foreground plaza looking
> up toward a beam of radial light and vector grids bursting from the dome's
> top. Completely frameless and borderless composition with no outer boxes or
> framing edges. Executed in a hyper-detailed micro-mosaic dithered pointillism
> style, where every portico column, triangular pediment, stone dome curve, and
> plaza cobblestone is rendered entirely through an ultra-dense pixelated matrix
> of dithered stark white micro-dots onto a flat, solid electric cobalt blue
> background. Deep structural shadows and architectural mass are formed solely
> through varying dot densities, allowing the cobalt blue canvas to bleed
> through natively to create shading. Radial polar grids and guilloche wave
> rings radiate outward from the dome. Esoteric technology aesthetic, early
> digital display artifact, flat graphic wallpaper, square aspect ratio.

**Light-themed** — cobalt dots on stark white, 7:9 vertical:

> An edge-to-edge Cyber-Classical illustration in a 7:9 vertical aspect ratio
> with HD resolution clarity. Depicting two elderly men intently engaged in a
> game of chess at a concrete park table, surrounded by a standing crowd of
> curious onlookers watching the next move. Executed in a hyper-detailed
> micro-mosaic dithered pointillism style, where every carved chess piece,
> furrowed brow, wool coat texture, and park tree leaf is rendered entirely
> through an ultra-dense pixelated matrix of dithered electric cobalt blue
> micro-dots onto a flat, solid stark white background. Deep structural shadows
> and intense mental concentration are formed solely through varying dot
> densities, allowing the white canvas to bleed through natively. Strategic
> decision tree vectors and game-probability grids hover over the chessboard.
> Completely frameless and borderless composition with no outer boxes or
> framing edges. Esoteric technology aesthetic, early digital display artifact,
> flat graphic wallpaper, ultra-high-definition, HD fidelity, 7:9 aspect ratio.
> `--ar 7:9`

**To generate a new plate, swap only the subject clause** — the Pantheon, the
chess game — and the clause naming what the dots resolve into (*every portico
column…*, *every carved chess piece…*). Everything else is the style contract
and stays verbatim. Changing the ground colour, introducing a third colour,
adding a frame, or dropping the density-only shading rule takes the image out
of the system.

Pick **cobalt** where the art sits on or against a Blue 600 field, and **light**
where it sits on white or Yellow 50.

---

## 4. Section-by-section application

| Section | Background | Notes |
|---|---|---|
| Hero | Blue 600 | `sanctuary_of_lethe` art, full-bleed, anchored `object-bottom` so the fountain holds the lower frame and the headline sits in clear field above; H1 white + "never alone…" Yellow 600; nav pill with SIGN IN (secondary) + JOIN NOW (primary); bottom email capture (radius 48, 1px White border, padding 4 / left 24). |
| Story | Blue 600 | `WHY DO I NEED THIS?` depth tag; H2 with yellow second line. |
| Who is this for | **Yellow 50** | Blue 100 card, image left + quote right (Heading 3, `#0000F2` lead-in + black); title-pill `WHO NEEDS THIS?` (White) / descriptive-pill `CREATORS` (Blue 600); scroller indicates the rotating audience. |
| How it works | **Yellow 50** | 4 cards. Steps 1 & 4 Blue 100 (Black text, White title-pill + Blue 600 descriptive-pill). Steps 2 & 3 Blue 600 with 1.25px Blue 500 border (White text, Blue 700 title-pill + Blue 50 descriptive-pill). |
| Survey | Blue 600 | Spirograph flower; `NETWORK DIAGNOSTIC` depth tag; H2 (no yellow highlight); `RUN DIAGNOSTIC` primary pill. |
| Footer | Blue 600 | `RELETHE, INC · 2026` / centered logomark / `NETWORKING WITHOUT PERFORMANCE`, Archivo 13. |

---

## 5. Components

Status key: **[observed]** read from Figma. **[proposed]** a decision we are
making, not yet in Figma. Never blur the two.

### 5.1 Pills

Three categories, distinguished by what they *are*, not by how they look:

| Category | Role | Quantity | Content |
|---|---|---|---|
| **title-pill** | Names the block it sits in | One per block | Authored |
| **descriptive-pill** | Qualifies that block | One per block | Authored |
| **signal-pill** | Data belonging to the user | Many, wraps | Derived |

The split matters because title and descriptive pills are chrome, fixed at
author time, while signal pills arrive in variable quantity, wrap to multiple
rows, and may become interactive. Different layout and state needs, so a
different component rather than a variant.

#### Shared anatomy [observed]

```
padding        4px vertical, 6px horizontal
radius         8px
typography     Body 5A - Archivo Regular 13px / 18px / 0 tracking
text transform none (copy is authored uppercase)
white-space    nowrap (title + descriptive) / normal (signal)
```

#### Surface matrix [observed]

Fill is chosen by the surface the pill sits ON. Text colour follows for
contrast; it is never chosen independently.

| Category | On light surface (Blue 50 / Blue 100 / White) | On Blue 600 |
|---|---|---|
| **title-pill** | fill `--color-white` · text `--color-black` | fill `--color-blue-700` · text `--color-white` |
| **descriptive-pill** | fill `--color-blue-600` · text `--color-white` | fill `--color-blue-50` · text `--color-blue-600` |
| **signal-pill** (neutral) | fill `--color-grey-100` · text `--color-black` | no fill · 1px Blue 500 border · White text |

This retires the `#EEEEF7` one-off entirely: it was standing in for pure white
under title-pills and for Blue 50 under descriptive-pills.

#### descriptive-pill, icon variant [observed]

```
icon    16 x 16, inherits text colour
gap     2px between icon and label
```

#### States [proposed]

Title and descriptive pills are non-interactive: they carry no hover, focus or
pressed state, and must not be rendered as `<button>`.

Signal pills are non-interactive by default. Where they become filterable they
take: hover = surface one ramp step darker; focus-visible = 2px
`--color-blue-600` outline, 2px offset; selected = descriptive-pill fill for
that surface.

#### signal-pill, selected [closed]

The old *TBD* on blue is closed:

```
on blue    unselected  no fill, 1px Blue 500 border, White text
           selected    White fill, Blue 600 text      (the primary-button pair)
on light   unselected  Grey 100 fill, Black text
           selected    Blue 600 fill, White text      (the primary-button pair)
```

Yellow 600 is emphasis and is never a fill, so it does not appear here on
either surface. A selected pill takes the primary-button pair because
"selected" and "the affirmative action" are the same weight of statement.

The interactive form of this is **Chip** (5.13) — a real `<button>`. Title- and
descriptive-pills stay non-interactive.

#### Open [proposed]

signal-pill variants beyond neutral are undefined. A *matched* variant is
likely (COMMON INTERESTS is semantically "these overlap") but has not been
specified, so it is not invented here.


### 5.2 Button

Axes: `variant` (primary | secondary) x `surface` (light | blue) x `size`.
Radius is always `40px`. Never rendered with opacity; disabled has its own fill.

| | Light surface | Blue 600 surface |
|---|---|---|
| **primary** | fill Blue 600 · text White | fill White · text Blue 600 |
| **secondary** | 1px Blue 600 border · text Blue 600 · no fill | 1px White border · text White · no fill |
| **tertiary** | text Grey 500 · no fill, no border | text Blue 200 · no fill, no border |

`tertiary` is the **deferral slot**: SKIP, LATER, dismiss. It exists so a
sidestep can sit directly under a primary without competing with it, and it is
the only variant whose default state draws no boundary at all. Hover follows
the same text-only rule — the label steps to Black / White.

```
sm   padding 8 / 16    Button 3  (Archivo Medium 13 / 120% / 1px)
md   padding 8 / 20    Button 3     BEFRIEND, EDIT PROFILE
lg   padding 12 / 20   Button 2  (Archivo Medium 14 / 16px / 1px)
```

`fullWidth` stretches to the container (CONTINUE). Icon variant: 16px icon,
gap 2px, icon inherits text colour.

### 5.3 Input

```
radius        8px   (in-card fields)  |  48px  (hero email capture)
padding       12 / 16                 |  4, with 24 left so the placeholder
                                          aligns optically with body copy
placeholder   Archivo Regular 14 / 100%
```

| | Fill | Border | Text | Placeholder | Icon |
|---|---|---|---|---|---|
| On blue | Blue 500 | 1px Blue 500 | White | Blue 300 | Blue 300 |
| On light | White | 1px Grey 200 | Black | Grey 400 | Grey 500 |

### 5.4 Card

```
radius   16px      clips content
width    560px on the in-app grid; fluid on marketing
```

| Variant | Fill | Border | Text |
|---|---|---|---|
| light | Blue 50 | none | Black |
| white | White | 1px Grey 100 | Black |
| blue | Blue 600 | 1.25px Blue 500 | White |

Padding is per-composition, not per-card: feature `16 / 16 / 24`, KYC `16` all
round, post card `0` with the sections carrying their own inset.

### 5.5 Icon button

`40 x 40`, padding `10px`, radius `40px`. Icon `20px`, stroke per 5.5.1.

### 5.5.1 Icon stroke — normative

**The weight is the LIBRARY's, not ours.** Figma ships each glyph with a `Size`
of 16, 20 or 32 and a `Weight` of 1px or 2px, and that is what renders.

An earlier house rule here computed a size-relative curve — 1px at 16, 1.25px at
24 — and it was wrong twice over: **24 is not a size this library draws**, and a
computed weight disagreed with the drawn one on every 20px glyph in the sidebars.
It has been removed rather than kept for the record, because a superseded rule
sitting under a live one is a rule someone will implement.

**An outline icon must be STROKES, never a flattened fill.** A flattened outline
scales with the glyph, so a 1px line drawn at 16 is 1.25px in a 20 rail while its
neighbours hold 1px (the Synthesizer mark, 2026-12-21). Before importing a
hand-exported outline, check it carries `stroke=`; if it does not, export it again
without Outline Stroke or Flatten.

**Do NOT read an instance path for a placed icon.** `get_design_context` on
`I<frame>;<component>;<slot>` returns the COMPONENT'S DEFAULT for that slot, not
the frame's override — both sidebars' selected rows come back as `home-03`
because that is what `Nav Item`'s icon slot defaults to. Reading those paths is
what produced a phantom "the sidebar mixes 16px and 20px glyphs" report. Read
the TOP-LEVEL node (the Sidebar itself); its ternary's false branch is the 16px
variant, and that reflects what is actually placed.

**The rail is on 16px exports.** md nav rows place 16px icons, so the manifest
entries are 16px nodes. The importer now GUARDS this: if an export is more than
1.5 units wider or taller than its recorded `size`, it throws instead of
centring — a 20px draw in a 16 viewBox loses a slice off every edge and reads as
a slightly-wrong icon rather than an error. It caught `user-group` on the first
run at 19.33x14.33; that one is recorded at its real grid of 20 and still
renders 1px at 16 because `Icon` scales the stroke.

**Spot illustrations are generated, not stored.** The animated marks in
`src/assets/spot-illustrations/` are raymarched SDFs dithered to one bit through
the brand's Bayer construction, recovered from the retired hero (31d2b93). They
sit with the images because that is what they are, they follow the colour tokens
at runtime, and they are documented in full in `illustration.md` — read that
before changing one.

**`Button Text` hover is a WEIGHT step, not an underline.** `Status=hover`
keeps the size, the leading and the ink and moves Body 4B to Title 4C — both
14/16, Regular to Medium. "See all" measures 42 in both states, so the step
costs no layout shift.

**The right sidebars' follow / message actions are `Badge Button` `outline`,
not `subtle`** — white with a 1px `text/neutral/deep` ring, the same skin as the
header controls. `subtle` (Blue 50) stays for the socials row only.

**"Would you like to meet?" came back as a COMPONENT — `Suggested-Profile`
972:13736 (frame 972:13311).** Not as the old banner heading, which stays
hidden. It is the 88 avatar plus a `Suggestion Bubble` (`Status=default,
Type=long`, 142x20) pinned at `right:76` so its right edge lands at x=12 and its
tail points back into the avatar. THE NAME IS NOT IN IT — the bubble asks the
question, the h2 directly below answers who. Two layers, both drawn in the
default state: the filled shape (`surface/neutral/subtle`, tail in the path) and
a dashed outline that ships as a 1.7KB raster because its vector carries an
effect. `Type=compact` exists and is not built; no frame places it.

**The Suggested card was REDESIGNED — 956:12189 replaces 911:4246.** Not a
revision; almost nothing of the old card survives. The heading "Would you like
to meet X?" is gone (the node is still there, `hidden="true"`). A new 130-tall
`prompt-banner` carries a band of artwork. The avatar is 88 (`Size=xxxl`, a new
Avatar variant), centred, lifted -57 so it straddles the banner edge. Name and
role are centred beneath it; About is centred, full width, above the columns.
SIGNAL moved out of the right column into a full-width band below both columns
with its header hidden — no bulb, no label, bullets only, 16/20 rather than
14/20. `location-meta` is dropped from the card. Left column is now interests +
formats; right is endorsed + socials. Verified at 760x728 with a 130 banner, an
88 avatar and 459/1/300 columns.

**`Nav Item` has a `Size` axis, and the app is on `md`.** 792:3012 ships md (40
tall) and lg (48). Every rail in the product places md: p-12, a 16 glyph, P4
14/16 type, Title 4C when selected. A six-item `Sidebar` is 276, not 324. This
was built at lg before the axis existed, so the whole rail was one size too
large — verified corrected at 248x276 with 40 rows.

**Export from the size the frame PLACES.** A glyph is redrawn per size in this
library, not scaled: `favourite` occupies 75% of its 16px box (`inset-[12.5%_8.33%]`)
and 83.3% of its 20px one. Exporting the heart from an 18px node put it at 66.7%
and it read visibly small next to its four neighbours in the post action bar —
which are all 16px variants. If a frame places 16, the manifest entry is 16.

**And the viewBox is centred.** Figma exports the `elements` group, so the
export's viewBox is that group's BOUNDING BOX — `searching` at 20px comes back
17.6667 x 16, not 20 x 20. Dropping those coordinates into a `0 0 20 20` box
pinned every glyph to its top-left corner at the wrong scale, which is what made
the Badge Buttons read as off-centre. The importer now offsets the viewBox by
half the difference on each axis, which is exact because the group is centred in
the icon box.

**The rule, in full:**

| | |
|---|---|
| Sizes the library draws | **16 · 20 · 32** |
| Weights the library draws | **1px · 2px** |
| What a glyph renders at | its own `Size` and `Weight`, unchanged |
| Manifest entry | the size and weight of the node the frame PLACES |

`stroke-width` is in viewBox units, so it is only ever rescaled when a call site
asks for a size other than the glyph's own: `iconStroke(size, grid, weight)`
returns `weight * grid / size`, which is just `weight` in the normal case.

`grid` is required. It briefly had a default of 24, and two call sites in the
KYC flow kept passing one argument — computing `NaN` and dropping the stroke off
both glyphs on a green build. Caught by `npm run typecheck`, which is why that
gate exists.

This is a *stroke* width. The 1.25px card borders elsewhere in this document are
a different property and are unchanged.

> The library (`system-icons`, HugeIcons) is drawn at 1.5 in a 24 viewBox, which
> renders 1.5px at 24. We render it lighter on purpose — the drawn weight is the
> vendor's decision, the rendered weight is ours.

| Intent | Fill | Icon |
|---|---|---|
| neutral | Grey 100 | Blue 600 |
| positive | Green 100 | Green 700 |
| destructive | Red 50 | Red 600 |

### 5.6 Segmented toggle

Track padding `4px`, radius `40px`, fill Grey 100. Segments fill width,
padding `8 / 12`, radius `40px`, Button 3 type.

```
active     fill White        text Blue 600
inactive   transparent       text Grey 400
```

### 5.7 Compact list, and the list container rule

Container radius `16px`, 1px Grey 200 border. Items padding `12px`, gap
`28px`, space-between, 1px Grey 200 bottom border (last item none).

```
complete     fill Grey 100   icon tile Blue 200   check Blue 600 20px
incomplete   no fill          icon tile Grey 100  no check
icon tile    48 x 48, padding 14, radius 12
title        Body 4   Archivo Medium 14 / 16px / Black
description  Body 5A  Archivo Regular 13 / 18px / Grey 500
```

**The container owns the boundary.** Rows inside a bordered list draw no border
of their own; only the *selected* row resolves into a surface (selFill +
selLine). Two boundaries for one object reads as a list of boxes rather than a
list.

**A list's chrome lives inside it.** The search field and the column header
belong within the container, divided off by a rule — never floating above it as
peers, which reads as two unrelated objects that happen to be stacked.

**Corollary: one scroll region per card.** Never nest a scrolling list inside a
scrolling card body. Two nested scroll regions means the user's wheel does
something different depending on a pixel of cursor position.

### 5.8 Progress bar

Track padding `2px`, gap `2px`, radius `40px`. Segments 4px tall, fill width,
first rounds left `8px`, last rounds right `8px`.

| | Track | Complete / active | Remaining |
|---|---|---|---|
| On blue | Blue 700 | **Yellow 600** | Blue 500 |
| On light | Grey 100 | **Blue 600** | Grey 200 |

Yellow is absent from the light flow entirely, so on a light surface progress
fills blue. Non-interactive, and `aria-hidden` when it is a read-out: the step
is already announced in the copy.

### 5.9 Card media

```
zoom      image scales to 1.05 inside a clipped frame on card hover, 500ms
          ease-out. The card does not move, only its media.
focal     images containing a PERSON anchor object-position: top centre.
          Centre-anchoring crops from both edges as the frame narrows and
          takes the head off first; top-centre sacrifices the feet instead.
radius    8px inner, inside the card's own 16px
```

Owned by the `CardImage` primitive so no caller has to remember either rule.
`hasPerson` is declared per illustration in the section's data, not guessed.

### 5.10 Avatar

Circle. `48px` inline, `120px` profile header. Placeholder fill Grey 200 on
white surfaces, Blue 100 on Blue 50 surfaces, so it never matches its own
container.

An EMPTY avatar is a 135° hatch of Grey 50 / Grey 100 with the word it is
waiting for set in a chip on top ("portrait"). A flat grey disc reads as a photo
that failed to load; a hatch reads as nothing here yet.

### 5.12 DaylightBand [proposed]

A 24-hour track with a window drawn on it, **always in the viewer's local
frame**. A timezone is unreadable as a number and obvious as a picture: "UTC+9"
says nothing about whether you can meet someone, and a bar that does or does not
sit under yours says it immediately.

```
height 16 · radius 4 · track spans the full 24h
                        on blue        on light
--s-bandTrack           Blue 700       Grey 100
--s-bandFill            Blue 400       Blue 300     overlaps you
--s-bandOff             Blue 500       Grey 300    does not overlap
--s-bandMe              White          Blue 600     the user's own window
```

A window that crosses midnight renders as **two segments**, one at each end,
never a single wrapped bar — a wrapped bar draws 9pm–1am as though it ran
backwards through the entire day. Multiple windows on one band are sorted and
merged, so two adjacent windows draw as one continuous bar.

Where a band is readable as data it carries an axis (`12a 6a 12p 6p 12a`) and an
`aria-label` saying what the window is in words, because a gradient is not
available to a screen reader.

Used by Step 2 (one per city, plus one for the user) and Step 10 (the week the
user just chose). Any future surface answering "when can these people meet"
inherits it rather than inventing a second time notation.

### 5.13 Step scaffolding

**Sign-up no longer uses these (2026-12-21).** Its steps are built on `ds/`
like every other screen; see [9](#9-onboarding--the-kyc-flow). What is listed
here stays for the gallery and the marketing pages.

The onboarding card's reusable parts. All are light-only by construction: there
is no `surface` prop to flip, so a step *cannot* accidentally be built on blue.

| Component | What it is |
|---|---|
| **SectionLabel** | Title 4A, uppercase, Grey 500. The label above a heading or a group. |
| **StepHeader** | label → heading → body, carrying the 6 / 4 / 24 rhythm and the 44ch cap. Heading 4, Black, with Blue 600 emphasis inside it. |
| **StepSection** | A labelled group: 8 to its content, 24 from the group above. Optional right-hand counter ("1 of 3"). |
| **Well** | Recessed container: Grey 50 fill, Grey 200 border, radius 12, padding 16. The light-surface equivalent of a Blue 700 well. |
| **ListContainer** / **ListBand** | The bordered list of 5.7, and the divided strip (search, column header) that lives inside it. `recessed` gives the strip a Grey 50 fill. |
| **IconTile** | 48 (radius 12) in a list row, 28 (radius 8) inline in a field. Blue 100 fill, Blue 600 mark. |
| **CheckDot** | 20px. On: Blue 600 fill, white check. Off: an empty Grey 200 ring. Never an opacity change. |
| **SelectRow** | One selectable row. Selection is a surface change (Blue 100 fill, Blue 600 border) plus the dot. `bare` drops its border for use inside a ListContainer. |
| **Chip** | The interactive pill. Unselected Grey 100 / Black; selected Blue 600 / White. |
| **FieldShell** / **FieldInput** | A field that carries more than its input — a mark, a fixed label, a hint. The border and focus ring belong to the shell so the composite lights up as one control. |
| **Textarea** | White fill, Grey 200 border, radius 8, Body 3. |
| **Accordion** | A disclosure with a count, where the count answers "did I do this one?". |

**A country is its flag (owner, 2026-12-21).** It was a two-letter code. The
flag sits in a `CompactIcon` at the icon's own 16, drawn from
`src/assets/flags`, never typed as an emoji: Windows has no flag emoji and
shows bare letters. The colours are the countries', so that folder is the one
place a hex is written outside the tokens. A new city from a new country needs
its flag added there.

### 5.14 Review-surface components

Components for looking at the product, never part of it. They live in the
primitive layer because they are reused across review surfaces, and they are
listed separately so nobody reaches for one on a real screen.

| Component | Where it belongs |
|---|---|
| **NumberPagination** | The gallery, and previews whose purpose is jumping between states. **Not onboarding.** |

**NumberPagination is not a progress control.** It arrived from the KYC round's
HTML guide, where jumping straight to screen 9 is the whole point of the page,
and it does not belong in the flow itself: a sequence you can skip around is not
a sequence. The product's progress read-out is the **SegmentedBar** ([5.8](#58-progress-bar)),
which is deliberately non-interactive and `aria-hidden`, because the step is
already announced in the copy.

### 5.15 The design system folder — normative

`src/app/ds/` holds **one module per Figma component, named as Figma names
it**, with the node id in the module's own doc comment. **A screen imports from
here; it never re-implements one inline.** That rule exists because the first
pass at the app shell did re-implement them, and eleven separate mismatches
followed from it.

The four rules the folder keeps:

1. **Read the node.** Every number, token and glyph comes from
   `get_design_context` on a named node — never a screenshot, never a frame's
   bounding boxes. Geometry does not carry which token a fill is, or which of
   three `chat` glyphs a control uses.
2. **Never draw a glyph.** Icons come from `src/assets/system-icons`. The only
   exceptions are a circle and a hairline, which have no drawing in them.
3. **Figma strokes are INSIDE the shape** ([2.1](#21-the-neutral-ramp-and-figmas-semantic-layer)).
4. **Figma's variant axes are the props, minus the ones the browser owns.**
   `Status=hover` is a CSS state, not an argument.

Built: Avatar · Avatar Stack · Badge Button · Badge Icon · Badge Text · Button ·
Button Text · Button Text Cap · Check · Compact Icon · Compact Item · Divider ·
Enter Button · Field Normal · Field Buttoned · Hint · Info Text · Input · Item
Button Text · Label · Nav Button Text · Nav Item · Nob · Number Symbol ·
Placeholder · Question Item · Questionnaire · Sidebar · Switch Button · Switch
Toggle · Symbols · Tab Bar · Tag · Text Field · Text Icon Menu · Text Icon Nav ·
Text Input · Toggle Button · location-meta · gender · birthday.

Also built: **Chip** (863:4043) and **Text Icon Menu**.

Not built: **Badge Icon `Shape=star`** — no surviving frame places one. The
circle is exact in CSS; the star waits until a screen asks for it.

### 5.15.2 The surface — normative

**`src/app/screens/AppShell.tsx` is the app.** FOR YOU / MATCHES / ROOMS in
the top bar, built from `relethe-feed` 750:184 (feed), 907:22311 (matches) and
911:4246 (suggested).

**There is no Connect page.** The old CONNECT design was deleted on 2026-12-21.
What it did is the **Suggested** row of the MATCHES tab, `relethe-feed`
911:4246. `src/app/SuggestedPage.tsx` (live, at `/suggested`) supplies real
recommendations where `PrototypePage` supplies demo ones; nothing else differs.
The old `/connect` address redirects to `/suggested`.

`AppShell` is a LAYOUT, not a screen — header, rail, grid, `children`, optional
`aside`. Omitting `aside` drops the grid to two columns, which is the real
difference between 911:4246 (248 + 760) and 907:22311 (248 + 416 + 320).

**`/matches` is the next live page to join this shell**: it is the Matches row
of the same rail and still draws its older design.

### 5.15.1 A variant set is AXES, not cases — normative

`Chip` has 224 variants. It is 190 lines, because Figma composes those 224 from
five independent axes and the component takes five props:

```
Status  default · hover · focus · disabled · success · error · warning   (7)
Type    choice · tag · input · meta                                      (4)
Size    sm · md                                                          (2)
State   inactive · active                                                (2)
Style   subtle-fill · grey-fill                                          (2)
```

**Enumerating a variant set is the wrong shape.** Read what each axis changes,
express that, and the matrix falls out. Two of the seven Statuses — `hover` and
`focus` — are browser states and become CSS rather than props, per rule 4.

**But derive from READS, not from a pattern.** Every remaining Status was read
from its own node (default 863:4132, disabled 863:4176, success 863:4187, error
863:4198, warning 863:4209), and the ramp turned out not to be uniform:
`border/success/subtle-hover` is Success **200** where error and warning border
on their **100**. A rule inferred from one hue would have got the other three
wrong and looked deliberate.

What each axis actually changes, for the next set:

| Axis | Effect |
|---|---|
| Size | `sm` py-4 + Body 5A → 24; `md` py-6 + Body 4A → 32. **The type size moves with it** — md is not sm with more padding. |
| Type | `choice`/`tag` px-8 radius 8; `input`/`meta` px-12 radius 240. `meta` adds a leading 4px Badge Icon; `input` overrides the fill. |
| State | `active` swaps to `surface/{status}/default` with a white label, drops the border, and tightens the gap 8 → 4. `tag`/`input`/`meta` gain a trailing 12px `cancel-01` — the +16 those variants show in the file. |
| Style | `grey-fill` is the same drawing with the hue removed: Grey 50 behind `border/disabled/deep`, body ink. |

| Component | Figma | What it is |
|---|---|---|
| **Button** | 767:3012 | `md` px-12 py-8 → 32 tall, Button 2A; `sm` px-12 py-2 → 20 tall, Body 5C. Tones: `outline`, `outline-on-color`, `fill`, `subtle`, `neutral`. **Weight is per tone, not per size** — PASS is Medium and MATCH beside it is Regular. |
| **ButtonText** | 893:19211 | A label-only action. "See all". |
| **BadgeButton** | 865:5792 | 32 round, a 16 glyph, p-8. `outline` = white with a 1px `text/neutral/deep` ring; `subtle` = Blue 50, no ring. **Ink is a separate axis from fill** — the glyph's `Color` variant is `Neutral` in both right sidebars and `Primary` only in the socials row, so a `subtle` fill does NOT imply blue ink. Optional 6px Blue 600 dot pinned 1.5 from the top right. `dot="yellow"` is the salon call's: 8, Yellow 600, in the corner. |
| **Tag** | 863:3673 | px-12 py-8, radius 8, Body 4B in `text/default/caption` → 32 tall. `default` = Blue 50, `neutral` = Grey 50. |
| **BadgeText** | 863:3236 / 860:2688 | px-8 py-2, radius 6, Title 6 → 20 tall. NOT a small Tag: different padding, radius and type. Statuses: `neutral` (Grey 50 / caption), `default` (Blue 50 / Blue 600), `success`. **It HUGS its label** — every `follow-profile` sets `items-start` on the column that holds it, and a flex column's default `align-items: stretch` will otherwise pull it to full width. |
| **NavItem** | 791:2951 / 792:3042 | p-14, radius 12, a 20 glyph and a 16/20 label → 48 tall, which is what makes a six-item `Sidebar` exactly 324. |
| **SectionLabel** | — | 12/16 **Regular** in `text/default/placeholder`. Not 13/16 Medium with a 1px tracking, which is what four sections were carrying. |
| **Divider** | — | 1px of `border/neutral/default`. |
| **Avatar / AvatarStack** | 903:19925 / 935:4357 | Sizes xxs 16 · xs 20 · sm 32 · lg 40 · xl 64 · xxl 72 — **there is no md**. A white `border/primary/highlight` ring on every avatar: 1px at 32 and under, 2px at 40 and over. Initials sit under the image. |
| **Brandmark** | 708:137 | The exported `brandmark_blue`, inset 5% of its box. `src/assets/logos` holds eight marks; nothing draws one. |

**Tag against BadgeText** is the distinction that gets confused. A Tag is a
32-tall attribute of a person — a role, an interest, a meeting format. A Badge
Text is a 20-tall annotation on a row — a status beside a name, a note under a
handle. Reach for the one whose height the row already implies.

### 5.15.3 Menus, banners, forms (owner's audit, 2026-12-17) — normative

- **Two dropdowns.** `NavDropdown` (the Profile Menu) is the top bar's and the phone tab bar's: padded surface, Body 3A rows, 20 glyphs. `PanelDropdown` is every menu that opens from inside a page (post and profile options, a title row's dropdown button, a panel's 3-dots): an 8 padding round the rows, which are 2 apart with their own radius (`rounded-md px-12 py-10`), like the sidebar (owner, 2026-12-21; it was edge to edge), Body 4A labels and 16 glyphs, one rung under the page's own text. `useDismiss` closes either on a press outside, Escape or a scroll. A `PanelDropdown` always hangs over the page, never inside the panel that opened it, so nothing can cut it off; near the foot of the window it opens upwards (owner, 2026-12-26). A choice with an icon of its own (Newest first, Oldest first) keeps it, with the tick beside it.
- **Stat values** are Title 1 (20/24 Medium); `DATA_1` adds tabular figures.
- **Stat strips** (`StatTiles`) are one Blue 50 well, tiles divided by 1px Blue 100 rules inset 12 from the top and bottom.
- **Three banners** (`ds/Banner.tsx`, owner 2026-12-21). `BannerAnnouncement`: Yellow 100, radius 8, black text with blue figures, led by a 32 `BannerBadge` tile on Yellow 400 with an outlined Blue 600 glyph; Invite someone and Create a room. `BannerFyi`: Blue 50, fully round, led by a plain 16 info icon, no tile. `BannerInfo`: the Blue 50 note under a person in Matches.
- **Form modals** (`ModalForm`): 24 between groups; 8 label to field, row to row and field to hint or error; 16 from the last row to the group's own action. A field's lead glyph is `--icons-neutral-placeholder` (`FieldLead`). An email row is checked when it is left, never while typed in: red ring, Body 5A error under it. Success states take `SettingsBar backLabel="Back"` and list recipients in a `RecipientsDropdown` (Blue 50, 32 tall).

### 5.15.4 Confirmations, toasts, chat panels (owner, 2026-12-21) — normative

- **Tooltips are 1 to 6 words** saying what the thing is for (owner, 2026-12-25). Never a sentence of explanation.
- **Names** (owner, 2026-12-26): the top tab and the first row of its rail are both **Feed**, with the home icon; notifications from it are filed under Feed too. They were Home and For you. A room's posts are the **Rooms feed**, always with the word Rooms. Keeping a post is **Save** and **Saved**, never bookmark. The AI feature is **Synth**. In Rooms, thumbs down is a **dislike**.
- **Matches' titles** (owner, 2026-12-26): the Matches page is **Your matches**, and Invited is **Your invites**.
- **Counts on posts** (`ds/count.ts`, `compactCount`; owner, 2026-12-26): whole up to 999, then k and m. One decimal under ten (1.2k, 1.2m), none above (58k, 58m), always rounded down.
- **You can't clap for yourself** (owner, 2026-12-26). On your own post in a room the claps are a count, not a button. Liking your own post in Feed is fine.
- **`PanelInfoCard`** (`ds/Panel.tsx`), the panel-info-card (owner, 2026-12-26): every card in a right column that only explains something. The usual title bar over plain words, as Rooms notification in Manage has it. Its button is optional, and always the one Rooms notification has.
- **`SubCard`** (`ds/SubCard.tsx`): the Blue 50 card inside a list item, in Open-house, Matches and Upcoming. The words in Body 4A ink, then one line in Body 5A subtle, such as the date and time. In Matches the words are when you are meeting or met ("Meeting on...", "Met on..."), then what has happened with it, in Blue 600, which opens your messages with them. When they cancelled or moved the meeting ("They’ve cancelled.", "They’ve rescheduled.") it is Red 600. When you were introduced ("Introduced on...") is the line under, since it matters less (owner, 2026-12-28). Upcoming's is `ruled`: a 2 thick white line, edge to edge, between the two, with 12 on either side. On Matches it is ruled too, and says only when you were introduced and what has happened since ("They've confirmed the call.", "You've rescheduled since then.", "You've kept in touch since.", or that they haven't), over when you are meeting or when you met (owner, 2026-12-28).
- **Meeting tags** (`screens/meetingTag.tsx`, owner, 2026-12-28) are the same on Matches and Upcoming, and there are four: UPCOMING (orange), NEXT UP (blue), IN PROGRESS (green, with a breathing dot, while the call is on) and MET (grey, once you have had the call).
- **Two confirmations** (`ConfirmDialog`). `compact` (320): words and two stacked buttons, nothing else. `complex` (480): anything more to press or fill in, even one tick box; buttons side by side. Where it asks why, the field's placeholder is "In your own words" with no title. The dialog's children pick the variant. Neither carries an illustration, except Delete for good (the Bin).
- **The gavel** (`VerdictDialog`) follows any confirmed judgement: disavow, retract, un-endorse, revoke, report, block, and a complaint sent from Support. One button, DONE.
- **Toast** (`ds/toast.ts`, `ToastCard`; owner, 2026-12-25). The six have the owner's names, and each name is its function. The type picks the fill and the corner:

  | Type | Corner | When |
  |---|---|---|
  | `green-success-toast`, Green 50 | bottom right | you did something that reaches other people: sent an invite, left a room, pinned a room's post |
  | `orange-done-toast`, Orange 50 | bottom right | what others did or decided reaches you: a reaction to your post, an invite, a call that started or ended |
  | `blue-update-toast`, Blue 50 | bottom right | something only you are affected by: saved settings, a finished upload, your subscription, a pin on your profile |
  | `red-error-toast`, Red 50 | top right | you can't do that: you're already in a call, or they have you blocked |
  | `grey-update-toast`, Grey 50 | top right | news from the app, or Support answering a case |
  | `yellow-match-toast`, Yellow 100 | top right | Synth and matching |

  One with an `undo` leaves by itself after 6 seconds, with the time bar and UNDO. Any other stays until OKAY. Those are the only two buttons, and there is no cross. All its text is 13 in Grey 900. Give an `undo` only when it really undoes. Call `greenSuccessToast(message, { description, undo })` and its five siblings, or `karmaToast(points, reason)`; never `sonner` directly.
- **Inside an input, an icon is bare** (`FieldAction`, and `FieldCancel` for the cross): the plain 16 glyph for add, edit, copy, send or clear. No circle, ring or tile, ever: the field is already the container. `BadgeButton` and `CompactIcon` never go in one (owner, 2026-12-21).
- **The toast's tick** is `Check` at `Shape=circle`, as in Privacy settings, in Green 600 with a white tick (owner, 2026-12-22).
- **A choice list marks the choice the way its trigger does.** Where the trigger carries a coloured 4px dot, the picked row of its `PanelDropdown` carries the same dot (`dot`) instead of the tick: Synth's mode, the Signal log's filter.
- **`ThemeSwitch`** (owner, 2026-12-22): light, dark, same as device. Three 32 x 28 segments in a Blue 100 track, 100 x 32 on every screen, a sliding white thumb. It changes nothing yet: there is no dark theme (section 7).
- **`DownloadButton`** (owner, 2026-12-22): any file the page hands over. A leaning sheet, a badge that goes arrow, ring, tick, and the file's name under the label.
- **Words and pills in one line** (Goals' insight, Today's log, the Signal log): 10 between every run and pill, 8 of padding, radius 8.
- **Support is three things**: answers (middle), complaints (left, each a modal, answered by the gavel and filed under Your tickets) and Ask Relethe. The "Tell us what happened" panel was retired on 2026-12-22 because those three already did its job.
- **REFRESH closes every See all bar** (owner, 2026-12-22): `RefreshButton`, SAVE's shape in Blue 50 with Blue 600 ink. The bar has no "Go to page" (owner, 2026-12-24). It returns to the top and `DotField` stands in for the list while it loads; the rows are hidden, not unmounted, so the modal keeps its height.
- **Three loaders, by what is being waited for** (`Loaders.tsx`, owner, 2026-12-22). `DotField`: a page, a list, search results, and the first stage of a two-stage success card. `Progress`: a task that moves toward done, with its percent, or travelling when the size is unknown (`value={null}`). `BrokenRing`: one row's own tile while its switch saves (`CompactIcon busy`), in the tile's own ink. The other two are Blue 600. Still under reduced motion. `DownloadButton` keeps its own ring.
- **A success that takes a moment has two stages, in one card** (Create a room, owner, 2026-12-22). The button goes straight to the feedback card: `DotField` where the mark will be, a title and a line, no button and no way out. Then the mark, the title and DONE take its place, and the card keeps its size. No progress bar inside a form.
- **Selected text** (owner, 2026-12-22) is never the browser's blue. In the app: Blue 500 with white text on light surfaces; white with Blue 600 text on Blue 400 and up; white with black text on dark greys and photos. On the website and in sign-up (`data-select="brand"`): Yellow 500, blue text stays blue and every other ink turns black. The surface's own class sets it (`surface.css`), so a new screen does nothing; a new surface TOKEN must be added to the list there.
- **Your cohort is not shown to people** (owner, 2026-12-22). `CohortPanel` is kept, unplaced, for the admin screens.
- **Admin** (`screens/adminKit.tsx`, 2026-12-30): two managers, one frame (`AdminShell`): the list on the left, what is open on the right, one at a time on a phone. **Solutions** decides disputes and reports. **Connections** has the match queue: soonest free time first, matches on hold last. Approve, change (the words or the time; another person is a new match) or reject, never without a reason. What a choice will do is said in Blue 50 before it is sent. "Why this match" lists each signal's whole points, which add up to the score. Only admin sees the number; members see high, medium or low. An open report puts that person's matches ON HOLD, and pausing them takes the matches out of the queue; Connections is never told why or who reported.
- **A member's file** (`AdminMembersPage.tsx`, 2026-12-30): who they are, matches and calls, cases, trust history. One page, two views: Connections never sees a case or that there was one; Solutions never sees a match before it goes out, or a score. Calls kept and missed are counted from the trust history, never typed. A line is never edited or removed: **Correct** (Solutions only) strikes it through, stops it counting and adds a new line saying why. What is open is kept in the address, so Back returns to the match or case you came from.
- **Standing** (`screens/standing.ts`, 2026-12-30): warn, pause matching, close one part (messages, rooms or matching) until a day, suspend. Solutions takes a step from a member's file or as the answer to a report; never without a reason, and what it will do is said first. The member reads what the team wrote for them, never who told us, and can appeal once: lift it, end it sooner (a limit only), or keep it, within two days. Leaving out why also leaves out the appeal, for when telling them could put someone at risk. Solutions can only suggest suspending for good; the owner decides. Connections reads "Matching paused" and no more. On the member's side the closed part says so in its own place: a page for Rooms, Suggested and a suspension, a line for Your matches and the message box, a pop-up for a warning.
- **See all** lists start 8 under the title bar, are ruled between rows, and end on 16 of padding.
- **`FILL_WINDOW`** (`screens/fillPanel.ts`): a chat's card is exactly the window less the header and the mainframe's 20s. Its thread scrolls inside; its composer never leaves the foot. Messages and the Synthesizer.
- **Every chat signs once per run** (`ds/chatRuns.ts`; Messages, Synth, Ask Relethe). Messages by one person within 3 minutes, with nobody else, date or notice between them, are one run: only the last has the avatar, the time and the squared corner. Three gaps, no others: 8 between bubbles in a run, and to a pair of answers under them (the gap between a question's answers; owner, 2026-12-26, it was 4), 6 to the avatar row, 24 between runs.
- **More options is `MoreHorizontalCircle01Icon`** everywhere, bare or in a badge. The thin `more-horizontal` is deleted.
- **NSFW** sits top right in both compose modals, 16 down and 20 in.
- **Hover card** (`PersonPeek`): banner, overlapping avatar, message badge and FOLLOW at their small size (20), name, handle, bio, counts. `PersonGlance` is the same card standing in a page.

### 5.16 Sidebar — normative

`Sidebar` (907:22811) has **three types**, six items each, and each item's glyph
is fixed by the file. It is recorded here because it was got wrong once:

```
feed          Feed home-01 · Following user-multiple · Insights chart-relationship
              Explore searching · Karma lotus · Activity clock-03
matches       Matches puzzle · Suggested user-check-02 · Upcoming calendar-03
              Endorsed checkmark-badge-02 · Invited user-add-02 · Disavowed user-remove-02
rooms         Rooms user-group · Invites mail-open · Open-house volleyball
              Salons · Manage setting-03 · Activity clock-03
```

Eleven of those eighteen were previously a different glyph, chosen by reading
the label and picking something that fit the word — `compass` for Explore,
`flash` for Activity, the `-01` draw wherever the file uses the `-02`. **A label
does not name its icon.** Read the component.

### 5.17 Feed post — normative

**Rewritten 2026-12-04 from the `Post` COMPONENT.** What was here described
`post-N`, a hand-laid frame that predated the component, and three of its
numbers are wrong against it. They are kept below, struck, because a wrong
number that was once believed is worth recognising on sight.

```
Post              px-20 pt-20 pb-16, border-b        (was ~~p-20~~)
  post-container  gap 8
    post-body     gap 12
      post-content  gap 12                           (was ~~gap 16~~)
        user-header   40
        post-caption  Body 3A in text/default/body
      Post Media      see below
    action-bar      28
```

- **user-header** is its own component and is shared with `who-to-follow`.
  Name (Title 4B, `text/default/heading`) · `Verified Badge` · a 4px
  `icons/neutral/subtle` `Badge Icon` · timestamp, all on one line with gap 6;
  the handle underneath in Body 4A `text/default/placeholder`, no gap between
  the rows. Trailing is a SLOT: `more-options` in a post, `Badge Button` in a
  follow row, with `thread-line`, `Badge Text` and `Button` as the other
  switchable layers.
- **action-bar** items are `p-6` around a 16 glyph — a 28 control, not 32 or 36 —
  and the count is Body 5B (13/16 **Light**). Left group radius 40, right group
  36. **Every action is `icons/disabled/default`, glyph and count alike**, left
  and right. Not ~~`icons/neutral/default`~~, which is not among the node's
  variables at all. The echo glyph is **`keyframes-double`**, not
  ~~`approximately-equal-circle`~~.
- **Post Media** is a Type axis, and the media's height comes from the ASSET's
  own ratio, never a fixed box. Video is the one fixed ratio.

  | arm | geometry |
  |---|---|
  | `Video Media` | 16:9, radius 12, a 15% black scrim, a centred glass play button |
  | `Photo Media` | a row of `Photo Container`s, gap 8, each `min-w-188` so two fit 384 |
  | `Link Media` | `Thumbnail Container` + scrim + a `surface/neutral/deep` subject chip at bottom-left (radius 4, p-4, Title 6A in white), then the bare host underneath on a gap of 6 |

- **composer-bar** is px-16 py-12 around a 40 avatar (64 tall) with its own
  bottom rule, an **18px** placeholder, and a 20 `sent` centred in a 24 box.

### 5.17.1 Glass, normative

Five names (owner, 2026-12-24 and 28), in `ds/glass.ts`. A button glass is pressed, a
tag glass is read.

| Name | Where | Edge |
|---|---|---|
| `button-glass-dark` | the media controls | 1 rim, black 50% |
| `button-glass-light` | the phone's floating tab bar; play on a video at rest | inset highlight; a 1 border over media |
| `bar-glass-on-blue` | the waiting room's title bar, over a blue artwork: Blue 600 at 45% to 65%, with white ink (owner, 2026-12-28) | lit top edge, 1 rim |
| `tag-glass-dark` | "Since June, 2026" on a room's banner | none, ever |
| `tag-glass-light` | "Would you like to meet?" on Suggested; whose Open-house it is, round and without the tail (`GlassPill`) | its dashed border |

The rest of this section is where `button-glass-light` over media came from.

Figma's **`action-glass`: `Effect(type: GLASS, radius: 4)`** is a 4px
BACKGROUND blur behind a `rgba(255,255,255,0.5)` fill, with a 1px
`border/neutral/default` ring:

```css
background: rgba(255, 255, 255, 0.5);
backdrop-filter: blur(4px);
```

Read off `Video Media` 1206:26114, which reports the fill and the effect
together on the play button, so neither half is chosen.

**This is the only sanctioned alpha surface in the system.** Section 2's rule
is that no opacity produces a colour and alpha survives only as a material —
this is that material, and it is a named constant (in
`ds/glass.ts`), not a per-surface improvisation. The two 15% black media scrims
are the same exemption for the same reason: they are a wash over photography,
not a step on a ramp.

### 5.18 card-playful-illustrated — TWO cards, normative

The banner is not one component reused. `feed` 877:18748 and `matches`
907:22465 share a skeleton — a 140 image, then gap-16 / px-20 / pt-16 / pb-24
content, then an action row — and agree on nothing else:

| | feed | matches |
|---|---|---|
| surface | Blue 50 | Blue 600 |
| artwork | cafe, plain | fresco, `mix-blend-lighten` |
| heading | `text/default/heading` | `text/neutral/heading` |
| body | `text/default/subtle` | `text/neutral/hover` |
| action | Button `fill` | Button `outline-on-color` |

Drawing the matches card in both places is what "the feed banner is wrong"
meant. Check which frame a card belongs to before reusing one.

---

### 5.19 Insight star, karma mark, dropdown button — normative

Added 2026-12-16 on the owner's direction.

- **`InsightStar`** (`ds/Stat.tsx`): the four-point star that opens a
  read-back. It marks an INSIGHT. It is never replaced by the karma mark.
- **`KarmaMark`** (`ds/KarmaMark.tsx`): the owner's karma glyph and the only
  thing that stands for karma. Variants are the glyph alone: shape
  `filled` | `outlined` by tone `primary` (Blue 600) | `neutral` (the
  export's ink) | `on-color` (white, on Blue 600). A Compact Icon tile
  around it is the tile's variant, not the mark's.
- **The Karma page** (`screens/karma.tsx`; owner's draft, 2026-12-25): `KarmaHero`
  is a Blue 900 card with the count, the tier, a segmented bar and the tier's
  body drawn in dither (`KarmaSky`, `karmaBodies.ts`, painted from the tokens).
  Under it, what karma is, in a `SubCard`'s Blue 50 and text. Then the **Karmic ledger**
  (the total by category) and **Karmic events**; on the right, how to earn it and the six
  tiers. Under 1000 how to earn it follows the hero and the tiers come last.
  - **Karma measures what you helped make possible, never how much you used Relethe**
    (owner, 2026-12-30). Every point comes from one recorded event (`KarmaLine`): the
    trail, whose it was, why, and whether it is pending or reversed. Insights reads the
    same events. Engagement never earns.
  - **The 42 karmic trails** (`karmaTrails.ts`, from *Karma mechanics* in Notion), in six
    categories; the pop-up is titled "All 42 trails". ONLY THREE VALUES ARE AGREED: 3 and 6 for an invite, 10 for being endorsed.
    The other 39 are proposals. What never earns is a Blue 50 note that closes the list.
  - **How to earn it** always shows the next three you haven't done, in order, and its
    outline button DOES the one of them worth the most that can be done now (`karmaActions.ts`): it confirms a call, starts a
    salon, creates a room. It never only takes you to a page to look. See all lists the 42 as a salon's people are
    listed, a rule between categories and none between rows.
  - **Tiers you have reached**, and the one you are in, wear a 12 white check on Green 700.
  - **Being endorsed** (`endorsedYou.ts`): a `karmaToast`, a line under the bell and one in
    your messages. Two a month earn; after that it is still said, without karma.
- **Karma token and karma score** (`KarmaToken`, `KarmaScore` in `ds/KarmaMark.tsx`; owner's names, 2026-12-30). Both 24 tall, the figure in Title 4B and the filled mark at 16, dark.
  - **Token**: what a trail CAN earn. Mark first, then "+3", on Yellow 50.
  - **Score**: what you HAVE earned, in the Karmic ledger, Karmic events and Insights. "+3" first, then the mark, on Green 50. Lost karma is "−3" on Red 50. The ledger's total has no sign.
- **`DropdownButton`** (`ds/Dropdown.tsx`): a choice among a few options in
  a title row. The blue Button Text with a DOWN chevron (turns up while
  open), labelled with the chosen option ("Week", "All time"); the list is
  the Profile Menu's surface and rows with a tick on the chosen row. Use it
  instead of a segmented tab switch in a title row: Insights' At a glance
  (Week, Month, Quarter, Year) and Primary orbit (Month, All time).

### 5.20 Rooms (2026-12-23), normative

`ds/Rooms.tsx`. Everything else on those pages is an existing component.

- **`RoomMark`**: a person is round, a room is square. 40 at radius 8 in a list, 88 at radius 12 on the room's own card with a 4 white ring over the banner. Without a picture it carries the name's initials, "The" left out.
- **`SeatField`**: a room's 111 seats as three rows of 37 dots, one dot a member, shown only to its owner and admins. `row` is 4 dots under a name; `banner` is 8 dots on Blue 50, which a room wears until it has a banner. Taken is Blue 600.
- **`DateTile`**: the month over the day, 48 wide, before a salon's name: Blue 50 while it is still to come, Grey 50 once it is past, White on a `SalonCard`. **`NowTile`** is the same tile while it runs: Blue 50, NOW, and a Blue 600 play disc of 20, 4 further under the word, so the tile keeps its height. While you're in that salon the disc is four 2 wide round bars that move like a voice, the Open-house's own. The list shows HOSTING or ATTENDING beside a live salon too, because this tile already says it is live.
- **`SalonPass`** (`ds/SalonPass.tsx`): a salon's details as a ticket on Blue 900, at most 488 wide on a Blue 50 ground, lit by a band of fine dithered Blue 700 dots, no lighter so the words stay readable (`ditheredGlow.ts`). The filled salon icon and the room, a picture with its state, the topic in Parkinsans, how many are in, in yellow, the link to copy in white, EXCLUSIVE at the picture's bottom right (white, Blue 900 star and ink) for someone not invited, a perforation, the time, and one 32 button. Hovering the barcode draws the invite code across it on Yellow 600; pressing copies it. It leans to the pointer (`Tilt`), and not under reduced motion. A past one is plain Blue 900 and still.
- **`PassCard`** (`ds/PassCard.tsx`): the card under `SalonPass` and an Open-house's card. `over` drops the dither and the tilt; `soft` with it makes the card Blue 800, for an ended Open-house. A salon that is over stays Blue 900. An Open-house's has its state, the question, a 20 `AvatarStack` with "and 11 others are in" (or "joined", which opens the Attendees list), the perforation, then one row: its host's picture, name and Host tag on the left, the time on the far right. JOIN IN stays in the pop-up's title bar.
- **A salon's call** (owner's design, `Salon call.html`, 2026-12-27; it replaced the grid-view and spotlight-view call). A white full screen: a 64 bar (minimise, title, details, link, host controls, the red round button that ends it for all), the room's name and the clock, the stage, the caption, the listeners, then a 72 bar of controls in the middle.
  - **The stage** (`salonStage.tsx`, sizes in `salonLayout.ts`) shows only people whose camera is on. One large picture with the rest beside it, or under it on a phone; Yellow round whoever speaks. Pressing a picture keeps it large, with a pin at its top right, on dark glass with no border (owner, 2026-12-28). "Everyone the same size" in the More menu evens them out. A phone's upright camera stands on its own blur.
  - **Listeners** are a row of faces under the caption: everyone whose camera is off, you first, then raised hands. A green mic marks one who can be heard.
  - **One screen at a time, in every call** (owner, 2026-12-28): while someone's is up, Share your screen is off (`BadgeButton` `off`) and its tooltip says who ("Iris is sharing"). Whoever runs a salon can STOP theirs first.
  - **Sharing** puts the screen on the stage, and a Blue 50 banner under the bar says who is presenting, with STOP. The same banner says who is waiting to come in, with NOT NOW and LET IN.
  - **People and Chat** slide in on the right, 344 wide, and the stage makes room. A chat message is signed above its bubble. Removing someone asks first.
  - **Minimised**, in two steps (owner, 2026-12-28), for a salon and a match's call: the full call's chevron folds it to a 320 by 300 window (`salonFloat.tsx`), and the same chevron on the window folds that to the disc. The window's bar has that chevron alone, bare at 20 as on the full call: no cross, and no expand, since the round button at its foot goes back: `BadgeButton` `subtle` with the outlined `call-on` handset in blue (owner, 2026-12-28). The disc opens the full call too.
  - **Leaving** shows "You left the salon", with GO BACK IN and CLOSE. Captions are on from the start, on Yellow 100 (owner, 2026-12-28). **Where a call's caption sits:** midway between the pictures and what is under it; with over 80 clear on both sides, 32 above what is under it (owner, 2026-12-28). **Captions, in every call and the Open-house, are one line, always**, and move at the speed of speech: a longer sentence is said in parts (`captions.ts`). **Test devices** (owner, 2026-12-28; never "Mic and camera") is the one dialog where mic, camera and speaker are chosen and tested (`callDevices.tsx`).
- **A match in your messages** (`matchThread.ts`, `matchDm.tsx`, `dmStore.ts`; owner, 2026-12-28).
  - **Two kinds of system message, and only two.** *Relethe talking to you*: Grey 50, with its mark and the time. The introduction and the call you have booked; the only kind that can ask something of you, with answers under it. *What happened between you*: a Yellow 100 bubble with no mark, time or button. Confirming, moving, proposing, cancelling, having met and endorsing, theirs or yours, wherever they were done (Red 50 for a call that is off or that they moved).
  - **The introduction** (also sent by email; the thread doesn't say so): who they are, what you both like, that a time was found.
  - **A missed call** (built 2026-12-28, `missedStore.ts` and `missedCall.tsx`). A call is missed when its 30 minutes run out with one person in it, or when that person leaves and answers "No, I waited" in the review (owner, 2026-12-28). Moving or cancelling beforehand is never a miss. *They miss it:* the wait becomes a page (the handset, FIND ANOTHER TIME, MESSAGE), or an orange toast if you had shrunk the call. *You miss it:* you are told once, kindly, with what happens after three. Either way the meeting leaves Upcoming, the tag is Intro'd, Matches says who missed it, and the thread has a Red 50 record, then Relethe asking whether you want another time (Not now, Find another time). A missed time is never offered again.
  - **After three, matching is on pause.** Suggested is the white `EmptyState` with choo-paused, never a blue box; Your matches says it in a `BannerInfo` with no button, whose *Availability* is a link; a yellow-match-toast and the bell say it once. Calls already booked stay on. **Pause matching, in Settings under Availability, is the one switch** (`setMatching`): Upcoming's menu, TURN ON MATCHING on the empty Matches and paused Suggested pages, and the three misses all turn it, there and then, with no trip to Settings and no SAVE. Every turn shows a yellow-match-toast with UNDO (owner, 2026-12-30). On again after three misses, the count starts over (owner, 2026-12-28). The total ever missed (`missedInAll`) is never reset: it is for karma and Synth, and nothing shows it yet.
  - **The review opens on "Did they show up?"** (owner, 2026-12-28), then who you expected, how it went, and an endorsement or what was off: four steps. "No, I waited" skips the rest and goes to the thank you. HOW'D IT GO? is there whether or not they came.
  - **When something went wrong** (`dispute.tsx`, 2026-12-28): one step in the review's parts, for two things that are never mixed. **Dispute missed call** ("That's wrong" under the message, or the chat's 3 dots): it counts until a person decides, the answer comes in the messages, and a yes takes it off both counts and lifts a pause it caused. The team decides both on **Disputes and reports** (`AdminPrototypePage.tsx`, `/prototype/admin`, 2026-12-30): longest wait first, what they said, what our record shows, who it could count against, then a decision that says what it does and needs a reason. Whoever asked is told; someone reported never learns who told us. **Report someone** (the 3 dots, or "Something more serious?" in the review): Support's own reasons. They are never told, and nothing about it shows in the thread.
  - **Activate Synth** (`activatePlus.tsx`, 2026-12-30, from the owner's second draft): one 760 pop-up, one page. Left, how you pay; right, Blue 50 with the order and what it comes to, no picture. Saved cards are offered with their network's logo (`CardLogo`). The card's fields are `CardFields`, shared with Update your card. While it is paying, nothing closes it. PAY that can't be pressed yet is white (`offOnTint`), being on Blue 50. Paid, the pop-up keeps its size: `PremiumActivated` above, and the receipt on Blue 50 along the foot, on the left, as "Plan: Plus, monthly" with the name in grey. `planStore` is the one answer to which plan you are on. `?card=saved` shows it with cards saved.
  - **Thirty minutes before a call** (`reminder.ts`, 2026-12-30) your messages with them ask "Will you be joining?", with *Let's reschedule* and *I'm ready*, in place of the call's own message, so only one asks. `?call=soon` shows it at once.
  - **Last seen has one source** (`presence.ts`): the latest of when they opened Relethe, wrote, posted or did something with you. Never typed beside a conversation. In a call with you they are here. *Read* is said once, under your last message.
  - **Message settings** (`messageSettings.tsx`): the 3 dots over the list open it. One list, a page for each row, and it takes effect as you pick. What reaches you stays in Settings, Notifications, which its last row opens.
  - **Review matches** is for calls you were there for and haven't reviewed. REVIEW opens the review on who you met and when, then its first step. Someone who missed the call themselves is never asked.
- **`Dropzone`** (`ds/Dropzone.tsx`, 2026-12-30): a file, dropped or browsed for. `media` in a circle, what to drop, the formats and size, and one button. It refuses a wrong file and says why.
- **The square `Check`** has a radius of 4 (owner, 2026-12-30).
- **Turn off all**, in Notifications, is the last row of its group: the rows' own box in red, with a bare 16 icon, and a red `Check` when it is on. Opened from Message settings, Notifications goes Back to Messages.
- **The dot on an avatar means one of two things** (`ds/avatarDot.ts`; owner, 2026-12-30). In Messages, Green 600: they are here now, the same answer as *Active now* (`presence.ts`). Everywhere else, Orange 600: they left you a message. Never in a call. Its middle sits on the picture's edge (`dotInset`); on a `BadgeButton`, on the icon's corner. Messages has its dot only when something is unread.
- **The prototype is the full app, with everything filled in.** `?empty` is only for looking at empty states, which are for the real app we build next (owner, 2026-12-30).
- **An empty state is only for what waits on you** (owner, 2026-12-30): your matches, rooms, invites. The feed and Open-houses are other people's, so a new member (`?empty`) finds them full, with a welcome from Relethe first.
- **A list that scrolls is `relative`**: without it, labels only a screen reader hears spill out and the pop-up scrolls on into nothing.
- An unread conversation is dark words and a small blue mark at the row's end, not a dot on the face.
- **`Button` `outline-deep`**: Blue 700 line and words, no fill. The second choice under a solid button, as wide as it (sign up's ONBOARD LATER).
- **A room's members, from Manage** (`roomMembers.tsx`, 2026-12-30): a pop-up titled Members, with a second bar on Blue 50 holding the room's name. Both stay put as the list scrolls.
  - **The match emails** (`src/emails/matchEmails.ts`, 2026-12-28; seen at `/prototype/emails`): the introduction, a new time, waiting for you, and a missed call for whoever waited, whoever missed it, and a third miss. One white 480 card on Grey 50, the logomark, and their face opposite it. Three sizes (24 heading, 15 to read, 13 quiet) in two weights, regular and semibold. One Blue 600 button and at most one Blue 50 beside it. Tables and inline styles only, because inboxes read little else; most show the device's own font. A button only opens a page: inboxes open links by themselves, so none may confirm or move a call.
  - **Sign in and sign up** (`authPage.tsx`, owner's design, 2026-12-28; `/prototype/sign-in`, `/prototype/sign-up`). One 1120 by 724 card on Yellow 100, the form left and a drawing right that changes with the step; on a phone the drawing is a 200 band on top. Email and a 6-digit code, or Google or Apple, never a password. Its buttons are the `lg` (40) size, used nowhere else. Signing in with an unknown email asks for a name and makes the account.
  - **The call you have booked** is a message that says when it is; the tag is in the title bar, not on the bubble. Under the bubble, never on it, what you can do, as Synth puts its answers (`ChatChoice`, 32 tall, sharing the row): Reschedule, Confirm until you have, Join call on the next one. The last is Blue 50, the rest Grey 50. There is only ever one: after the introduction, again under each change of plan, and the next call comes back today. In the call it goes: the call's own window is there. Both of you confirm, with the same button.
  - **Over the field**: a nudge, REVIEW YOUR CALL, and openers for before, after or a cancelled call. The openers never show beside a question: not while a call waits for your Confirm, nor while you owe a review. They go once you write or do anything (propose, confirm, move, cancel), so what you did is the last thing there; having met brings the next ones.
  - **The tag** in the title bar is the one in Matches (`MeetingTag`): Next up, Upcoming, In progress, Met, or Intro'd for a match you never met. Someone Relethe didn't introduce has none.
  - **No solid blue button in a panel** unless it is a banner: `outline` for the main one, `subtle` for the rest, NEW CHAT included.
  - The calendar in the composer moves the booked call; with none, it proposes one.
- **A match's call** (`screens/matchCall.tsx`, 2026-12-28, not yet approved): the salon's call for two, from JOIN CALL on Upcoming.
  - **Before it opens** (`matchDoor.tsx`): the lobby. You on the left with your mic and camera, both off. On the right, a card the same size, with their face and whether they're here, over I'M READY. Both cards are white, each with its buttons in a foot, under a 1px Grey 100 line (owner, 2026-12-28). Pressed early, you go in first and are alone in the call. Someone late gets MESSAGE and RESCHEDULE in place of I'M READY. `nymphaeum-fountain.webp` fills the page, and the title bar floats over it in `bar-glass-on-blue`, white ink, 56 tall, as wide as the two cards together (owner, 2026-12-28). Test devices is a Blue 50 pill. The green dot for "here" sits at the top right of the face. No ice breakers here: they are in the Brief. Whether they were who you expected is asked after the call, in its review (owner, 2026-12-28), never before it.
  - **In it** (owner's design, `Match call.html`, 2026-12-28; all but its top bar, which stays ours). `matchStage.tsx`, sizes in `matchLayout.ts`. They fill the call at 16:9, and you are small on their picture: a fifth of its width, 132 to 248, radius 14, a 2 white edge, 16 in from the corner. Drag it, or use the arrow keys, to any corner. **Nothing is pinned**: pressing whatever is small makes it large. On a phone, one over the other. Salons keep their pin.
  - **Alone**: you full size, a line saying "You're alone in the call." and NUDGE. It folds the call to its window and opens your messages with them, where the line is already written over the field, "Sent here and to Iris's email", with SEND NUDGE. They answer, then come in with a chime and an `orange-done-toast`, "Iris has joined the call!". It goes when you open the full call, and stands top right while the call's window has the corner (`clear`). No clock, caption or screen sharing until then. On a phone the call waits as the disc, so the nudge isn't covered (owner, 2026-12-28).
  - **You share**: your screen is large, with the two of you small inside it, side by side in a corner; press one and your screen takes its place. It doesn't expand, since you're on another tab (owner, 2026-12-28). On a phone the two sit under it. **They share**: their screen has the frame to itself, centred, with the two of you as faces in a row under the caption, a salon's `Listeners`; whoever speaks has the yellow ring. The banner has ASK TO SHARE: they finish, and it offers SHARE SCREEN. A round 32 button on `tag-glass-dark` at the screen's top right expands it.
  - **Expanded** (`matchScreen.tsx`): their screen over the call, as large as the window allows, with whose it is and the cross in its 56 bar, no mic or camera (owner, 2026-12-28), and the caption under the page, never on it. The cross, Escape or a press outside shrinks it. Upright phones turn it on its side.
  - **The three dots**: Captions, Side by side (two equal pictures; not on a phone) and Test devices. On a phone, the reactions and Share your screen too.
  - **After it** (`callReview.tsx`, owner, 2026-12-28): the peeping cat, "You left the call", GO BACK IN and HOW'D IT GO? If they never came, GO BACK IN alone. HOW'D IT GO? opens the review, in sign-up's own parts (`kycKit`: `Step`, `ChoiceRows`, `Choices`; its bar, segments and footer) on a 480 `Modal`. (1) "Was Iris who you expected?" (2) "How did it go?", four faces. (3) Both good: "Would you endorse Iris?", with what for. Otherwise "What was off?", with a field for their own words. Someone you already endorse gets "What made it good?" **Maybe later** on any step goes to the endorsement; there, it ends the review if you answered, or puts it off. No way back into the call from here. It always ends on the butterfly: "Thanks for giving a review!" Put off, REVIEW YOUR CALL waits in your messages with them.
  - **Minimised**, its disc is blue, like every other call's (owner, 2026-12-28).
  - Nobody hosts: no People list, raised hand, link, or ending it for both. The bulb opens the Brief beside Chat: their hover card, standing in the page (`PersonGlance`) with job title, place and pronouns under one another in place of the bio, then the ice breakers and what you both like.
  - What both calls share is in `callPage.ts` and `callPageParts.tsx`.
- **`SalonCard`** (`screens/roomsKit.tsx`): a salon in the room page's Salons panel. One Yellow 100 card, with everything that sits on it in white (the tile, the +N and the tag; owner, 2026-12-26): the `DateTile` or `NowTile` beside the title and its time ("7:00 PM to 8:00 PM (EST)", or "7:20 AM (EST), started 48 mins ago"), a 2 thick white dashed line, then the `AvatarStack` on the left and HOSTING, ATTENDING or EXCLUSIVE on the right. No button: the card opens the salon. **Exclusive** is what someone not invited reads, never "Not invited".
- **`GreetingCard`** (`ds/GreetingCard.tsx`, owner's draft, 2026-12-26): the owner's greeting as a letterpress card on Blue 50, printed with WebGL2 (`letterpress.ts`). Pressing it opens the cover, and the note slides out, turns over and signs itself; pressing again or Escape closes it. The rings of faces on the note are always full: the room's people first, then the avatar library. The signature is in the tertiary font. The cover's edge waves all round like the logo's, shallow (`ds/wavyEdge.ts`: 1.5 deep, 32 waves). The half-open cover throws a soft Blue 900 shadow on the bars it crosses, which shrinks as the cover lies flat. With no greeting, the empty card stands instead. The owner's "3D card" switch under the greeting in Edit room turns it off, and the greeting is then a plain white note on Blue 50, signed with their face and name (owner, 2026-12-28). It is on from the start.
- **`PoolBar`** (`ds/PoolBar.tsx`), the pool-bar: "you have x of y", in green, blue or yellow. The count in caps, the segments, one line under. Upcoming's meetings and Rooms created. KYC's progress has the same look.
- **The Open-house widget** (`screens/openHouse.tsx`): 360 by 560, 24 off the corner, and 60 further left on Support so both discs show. With Support's chat open it crosses to the bottom left, or the top left on a phone. On a phone it otherwise sits above the tab bar. Whoever speaks has a Yellow 400 ring and three moving bars. The mic is 32 tall, green on and red off. With captions on, the faces lose their boxes and names, and the name shows on hover.
- **The room page** is the profile grid: 320, 480, 320, 20 apart, with the room's card over the last two. Under 1180 it is one column and the rules fold.
- **`RoomPicker`**: `PeoplePicker` for one room: a 20 picture, the name, a round radio. `CopyTag` is a Blue 50 pill that copies what it says.
- **`Button` `danger-subtle`** is Red 50 with Red 700 ink, for leaving; **`yellow`** is Yellow 600 with Blue 600 ink, on the Salon pass only. **`fill-off`** is JOIN IN for someone who isn't invited: Blue 50 with Blue 200 ink, always disabled.
- **`EmptyState` `small`** sets its heading in Title 1, for a widget or a card. The display size is for a whole panel.
- **`UserMeta`** (`ds/UserMeta.tsx`): a 40 picture beside a name (with its badge, tag or time) over one line of Body 4A. `big` sets the name in Title 3 (Upcoming, the Rooms page); `small` in Title 4B (Feed, a room's posts, member lists). `UserHeader` is this for a person. In a **`StretchRow`** the name is the row's one button and covers it. Hover is `.row-glare`.
- **`ButtonPair`** (`ds/Button.tsx`): the two answers in a panel's list row. 24 tall, 12 apart: Grey 50 with a 1 outline and dark ink on the left, Blue 50 with Blue 600 ink on the right. Only there: navs, modals, KYC, empty states, right-column banners, Suggested and the website keep the 32 `Button`.
- **`HoverCard`** (`ds/HoverCard.tsx`): the surface and timing under `PersonPeek` and `RoomPeek`. A room's card has its banner, square picture, invite badge (owner and admins), LEAVE ROOM, description, and members, discourses and salons, each number 2 over its word.
- **`OverviewPanel`** (`ds/Overview.tsx`): a right-column panel of counts: a round total, one tinted sentence, then dot, name and tinted number per row. The Rooms page and `CohortPanel`.
- **`ModeDropdown`** (`ds/Dropdown.tsx`): a 4 dot, the choice in dark ink and a chevron; the list marks the choice with the same dot, not a tick. Synth and every Rooms title row. Insights keeps `DropdownButton`.
- **`CheckTag`, `TagPicker`, `PostTagRow`** (`ds/CheckTag.tsx`): a 28 pill with a round 16 check, in one colour. NSFW is Warning. A room post's tags (`ds/postTags.ts`): Discourse blue, Salon Yellow 100 with Blue 600, Offer green, Ask neutral, Tea orange, Admin and Urgent red. On a post they are `BadgeText`'s 6 radius box in the tag's fill, all in Grey 600 ink; the pills are for picking.
- **LIVE**: `Tag` `success-solid` for a salon, `success` for an Open-house. Always the word Live.
- **`GlassTag`** (`ds/Media.tsx`): `tag-glass-dark` with white ink, on words you only read. No border. A room's "Since", on its banner.
- **`EditAvatarButton`**: EDIT AVATAR and its menu, on your profile and on a room.
- **`OptionsMenu`** `badge="subtle"` is the Blue 50 round one in a panel's list row.
- **`Avatar` with no picture**: two initials (one for an email) in Medium on Yellow 100, 14 at size 40.
- **`Panel` `count`**: the total in a yellow `CountNob` after the title.
- **`CaughtUp`**: the end of every list of posts. One line, Body 4A subtle, centred.
- **`PillButton`** in settings rows is 24 tall: Button 3A in 12 by 4.
- **`BadgeButton tone="neutral"`**: Grey 50, for turning something down (Flash Intros).
- **`FloatPanel`** (`ds/FloatPanel.tsx`): a popover with anything in it, over the page so a modal can't cut it. The dropdowns' surface, 8 off its anchor, 150 in and 120 out from 95%. Escape and a press outside close it alone, not the modal under it. `HelpPopover` is the question mark after a settings title. `align="center"` centres it on its anchor and `pill` rounds it fully.
- **`Modal` `width`** sets a dialog's width and centres it. **`Bubble` `tail="top"`** puts the square corner at the top, for a message signed above.
- **`PeoplePicker`**: goes in a `FloatPanel` to tick people. A 20 face, the name, a round check at the far right, no handle, an optional title.
- **`DateField`, `TimeField`** (`ds/DateTime.tsx`): the 48 settings field as a button, with a calendar (300 wide, 36 round days, today ringed, chosen Blue 600) or three wheels (hour, minutes by 5, AM or PM; the chosen row on Blue 50). Months slide 8 through a 3 blur in 250. Arrows, Page Up and Page Down, Enter and Escape work in both. Never `type="date"` or `type="time"`: the browser paints its own blue in them. `PickField` is the field alone.
- **`useScrollLock`**: the one way a pop-up holds the page still. Never set `body` overflow by hand: two pop-ups at once left it locked.
- **`ComposerRow`**: your face and an open line, opening the compose modal.
- **`Post` in a room** (`extras.room`): clap, comment and thumbs down on the left, each with its own number. A clap can be given again and again and every one counts; yours is filled, in green. A thumbs down you gave is filled; on the right a Blue 50 count of its tags, which is not a button, then save. No echo or share. The tags sit between the words and the actions. `extras.head` replaces the author row: the Rooms feed leads with the room's picture and handle over the poster's 20 face and name. A pinned post has a pin left of its three dots, which unpins it, and no fill: the outlined icon at 16 in dark ink, the size of the action buttons, in a Blue 50 round of 28 (`BadgeButton` `size="action"`). Your own profile pins one post the same way. The feed passes none of it.
- **Two ways out of a dialog** (`ConfirmDialog` `actions`, `note`): when there are two actions rather than one and CANCEL, the buttons stack, the title carries the cross, and one line may close the card under a rule. An owner leaving a room is the case.
- **Under 1000** the right column goes. Anything on it has another way in.
- **`SwitchButton` on touch** keeps its drawn size and reaches 44 with an invisible margin. The app-wide touch rule had been growing it into a circle.

## 5.11 Match card, and the surface convention

**SURFACE ENCODES WHAT IS KNOWN.**

```
Blue 600 surface   not yet known    the blind offer
Light surface      known            everything after the reveal
```

The app is light mode after onboarding, so a blue card is visually rare and
reads as a held breath. When a match reveals, it resolves into the light with
the rest of the product, which is the same idea the brand's dither-resolve
expresses. Any later screen with a "not yet known" state inherits this rather
than inventing its own treatment.

### Why one card, not two

The in-app reference showed a name, socials and named mutuals above PASS /
MATCH. Those cannot coexist: PASS/MATCH is the decision taken while the match
is still BLIND, and the blind gate exists so no identity crosses it before both
sides commit. The API enforces it — while blind, `candidate` is null and only
`blindRationale` ships.

So the match card is ONE component with two states. The information
architecture is identical; only the resolution changes. The user recognises the
card they accepted, and the reveal is that same object coming into focus.

| | Blind | Revealed |
|---|---|---|
| Surface | Blue 600 | White, Blue 100 header band |
| Headline | role category | display name |
| Overlap | descriptive-pills | signal-pills + prose |
| Confidence | band, never a number | n/a |
| Mutuals | withheld | avatar stack + sentence |
| Availability | compatibility sentence | concrete day + windows |
| Decision | PASS / ACCEPT | NOT NOW / SCHEDULE |

### Supporting components

- **SignalGroup** — a labelled block. Every group on a match or profile card is
  one, so vertical rhythm is a system property, not a per-screen decision.
- **ConfidenceBand** — reuses SegmentedBar, so confidence and progress read as
  one visual language. Three steps, never a percentage.
- **AvatarStack** — caps at `max` and returns the remainder to the caller,
  because "+3" and "and 3 others have met her" are different sentences.
- **AvailabilitySlot** — a day and its concrete windows. Availability is never
  a vague "evenings".
- **DecisionBar** — PASS hugs, the affirmative takes the remaining width, so
  commitment is physically the larger target.

---

## 6. State matrix

Applies to every interactive component. **[proposed]** except where a state is
visible in the Figma frames.

| State | Rule |
|---|---|
| default | as specified above |
| hover | **THE LABEL RIPPLES.** Each letter rises 2px and settles, one after the next (`RippleLabel`, `ds/Hover.tsx`); fill, border and ink hold. A button must not restate itself as a different object on hover. Never opacity. Website and app alike since 2026-12-16; the website's old colour step along the ramp is retired. |
| pressed | the control eases to **0.98** while held, on the sine in-out (`HOVER_PRESS`); no fill change. App-wide by one rule in `surface.css` (2026-12-16), which a control's own `HOVER_PRESS` overrides. |
| focus-visible | 2px Blue 600 outline, 2px offset. On blue surfaces, White. Never removed. App-wide by one rule in `surface.css` (2026-12-16). A text field shows focus as its own border stepping to `border/primary/default` while typed in (`Field` 771:5115 Status=focus). |
| disabled | its own fill, chosen by surface — **Grey 100** on light, **White** on blue — text Grey 400, no border, `cursor: not-allowed`. The fill must differ from the surface: a white disabled button on a white card does not read as inert, it reads as absent. |
| loading | label swaps to progressive text, control stays sized, pointer events off |
| error | 1px Red 600 border, message below in Body 5A / Red 600 |
| selected | descriptive-pill fill for that surface |

Non-interactive by definition: title-pill, descriptive-pill, progress bar.
These must not render as `<button>`.

---

## 7. Theme, and the onboarding surface

The rebrand ships **one theme**. Blue 600 is the canvas; light surfaces are
Blue 50, Blue 100 and White sitting on it. The old dark/light dual-token model
(`theme.css` light-default vs `colors_and_type.css` dark-default, with opposite
defaults) is retired rather than ported.

The nav's theme control (`ThemeSwitch`) is drawn and does nothing yet. If theming returns it must be specified as a
full surface matrix, not a per-component override, since every fill in this
system is chosen by the surface beneath it.

### Onboarding is the app, and the app is light — decision

Steps 1–10 and Done are **White cards on Grey 100 lines with Blue 600
emphasis**. Blue 600 is spent only where nothing is known: the **Paused** state,
and the blind match card. The all-blue alternative was built, compared and
dropped. This is **normative, not a preference**.

Consequences, all of which follow from the one decision:

- The progress bar's complete segments are Blue 600 on light, Yellow 600 on blue.
- **Yellow is absent from the light flow entirely** — it has no legal use on a
  light surface, so onboarding has no yellow in it at all until Paused.
- Emphasis inside every heading is Blue 600.
- Paused earns blue by the 5.11 rule: matching is suspended and nothing is known
  yet. It is the same held breath as the blind card.

### Chrome: scroll and type

- **No platform scrollbar on a rebrand surface.** `Relethe App.dc.html`
  suppresses it globally and none of the app frames draw one, so a default grey
  bar down the feed column reads as a foreign object. `.app-root` and
  everything inside it hide it; so do `html` and `body` on a page that mounts a
  rebrand surface, matched with `:root:has(.app-root)` so an app page that
  does not keeps its own. **Both `html` and `body` have to be named** — the
  legacy stylesheet puts `overflow-y: auto` on `body`, and hiding it on `html`
  alone still left a live bar and a 15px gutter. Scrolling is untouched; only
  the chrome is gone.
- **Correction, 2026-08-30.** The rule below is now the opt-IN, not the default.
  It applies where a scroll region genuinely needs to advertise itself.
- Where a track is drawn, it gets a **reserved gutter**
  (`scrollbar-gutter: stable`, 8px thumb inset 2px, Grey 100 on light / Blue
  500 on blue, no arrow buttons) via `.app-scroll`. A track never overlays content, so a row
  does not reflow the moment a list gets one item longer.
- A card's header and footer are **fixed**; only the body scrolls. Progress and
  the primary action never move between steps.
- **No emoji in the type system, with no exceptions.** The objectives list loses
  its emoji. Country flags are drawn artwork, not emoji
  ([5.13](#513-step-scaffolding)).
- **No italic display face exists**, so former italic quotes become Body 5A in a
  well — same role, different signal.

---

## 8. Type roles

| Role | Style | Token |
|---|---|---|
| Card heading, large | Parkinsans Regular 40 / 100% | Heading 3 |
| Card heading, small | Parkinsans Regular 32 / 100% | Heading 4 |
| Profile name, large | Archivo Medium 20 / 100% | Title 1 |
| Profile name, small | Archivo Medium 16 / 20px / 0.5px | Title 3 |
| Section label | Archivo Medium 14 / 100% / 0.5px | Title 4A |
| Body, large | Archivo Regular 16 / 120% | Body 3 |
| Body, small | Archivo Regular 14 / 16px | Body 4 |
| Pill, handle, description | Archivo Regular 13 / 18px | Body 5A |
| Button | Archivo Medium 13 / 120% / 1px | Button 3 |
| Step counter | Archivo Medium 13 / 120% / 1.5px | Title 5 |
| Metadata | Archivo Light 12 / 120% | Body 6 |

Two fonts only: **Parkinsans** display, **Archivo** everything else. Any
"Inter" in a Figma export is Archivo.

Archivo **Light (300)** is now loaded in both entry points, so Body 6 and the
timezone label render as specified. The remaining type gap is the absence of a
face for code or spec display (see 1, "No third face").

---

## 9. Onboarding — the KYC flow

Twelve screens. Ten steps, plus Done and Paused. **Rebuilt on `ds/` on
2026-12-21**: the first version came before the design system and drew its own
fields, pills, rows and icons.

```
ground      beach_bonfire, edge to edge, object-cover     KYCGround
card        560 wide at most · 720 tall at most · radius 16 · the modal shadow
title bar   64    SettingsBar: back, the step's name, "2 of 10"
progress    py-16 px-20, ten segments
body        px-20 pb-20, groups 24 apart, the only thing that scrolls
footer      a rule, then the quiet action and CONTINUE, on the right
```

**One card, no picture beside it.** Each step had its own plate; the owner
took them out. The plates stay on disk in `src/assets/kyc`.

**A step says little.** One heading in the display face at 30/110, with Blue
600 on the word it turns on, then at most ONE line of Body 4A. Rows take a
one-line sub or none.

| # | Step | Built from |
|---|---|---|
| 1 | Getting started | `Labyrinth` at 180, then a `SettingsList` of three `SettingRow`s, tile 40 |
| 2 | Your timezone | A dithered globe turned to where you are, a guess to confirm, and a search over cities (`Step2Timezone`, `timezone/`; owner's draft, 2026-12-30) |
| 3 | Your intent | `ChoiceTile` `big` (64 icons, 108 tall; owner, 2026-12-28), two across, capped at three. Edit goals keeps 24 |
| 4 | Your match | ruled rows with a square `Check`, then region chips |
| 5 | Your texture | chips, and a field that adds to them |
| 6 | Your voice | `SettingsField` with a counter, a `SwitchButton` row, two examples |
| 7 | Your profile | `Avatar` at 88 and one button. Skippable. |
| 8 | Your presence | `SocialRow`s, the same as Edit Profile. Skippable. |
| 9 | Your role | role chips, the "Open to anyone" switch, then the meet-list |
| 10 | Your calendar | day chips, three window rows, the week on a band |
| 11 | Done | `EmptyState` with the Orbit illustration |
| 12 | Paused | **Blue.** Nothing is known yet. Choo-paused, in white, runs in from the card's edge, brakes hard in the middle and stays. |

**Pills:** `Chip` at `md`, dashed until picked and Blue 600 once it is. Pass
`toggle` so a reader hears which are on.

**The quiet action's meaning depends on the step:** Skip for now where the
answer is optional (7, 8), Finish later everywhere else, which goes to Paused.

**Hover on a row** is the palest grey (`surface/neutral/subtle`), eased over
200ms. Blue 50 across a whole row reads as picked. The search field stands 12
clear of the city list.

### Step 2 asks one thing (owner, 2026-12-30)

It was a search over city rows, each with its evening drawn on your clock: more than
the step needed. Now we guess the city from the device, show it on a globe, and ask if
it is right. Someone elsewhere searches; nothing else is on the step.

### Data: role families, not job titles

Replaces `ROLE_OPTIONS`.

```
Founder · Operator · Engineer · Designer
Researcher · Writer · Artist · Investor
Educator · Healthcare · Public service
Trades & craft · Student · Something else
```

A title list can never be complete — it fails the drone pilot, the midwife, the
machinist — and an incomplete list does not read as "we missed one", it reads as
"people like you are not who this is for". Families cover the space.

- **"Something else"** opens a free-text field and **persists as typed**, never
  as the literal string "Something else". The step will not advance on an empty
  field, because an empty role silently drops the user out of role-fit matching.
- **"Open to anyone"** sits ABOVE the meet-list, clears it and supersedes it: it
  is not one more checkbox, it is the answer that makes the list moot. It
  persists as an empty preference list, which the matcher already reads as "do
  not filter on role".
- `Creative` and `Other` are retired. Profiles written before the rebrand still
  carry them; they are recognised, not offered.

### Removed

- Step 1's "See it in motion" video block. A user already inside the product
  does not need a demo of it.
- Cormorant Garamond, Inter, `#7FFF00`, and every alpha-derived colour across
  all twelve screens.
- Emoji from the objectives list.
- The plates beside each step, the numbered list on step 3, the accordions on
  step 4 and the YES/NO toggle on step 6 (2026-12-21).

### Open

- **Step 10 as a band.** The three window rows stay as the input — they carry
  the `startHour`/`endHour` bounds the matcher consumes, and a coarse preset is
  what the product promises. Replacing them with a draggable 24-hour track is a
  different interaction, unspecified anywhere, and is not invented here. The
  band currently reads out what the rows chose.
- **Unselected control contrast.** An unselected CheckDot ring and an unselected
  row border are Grey 100/200 on White, which is below the 3:1 non-text
  contrast guideline. It is what the reference specifies and it is applied as
  specified; whether the ring should step to Grey 300 is a real decision, not a
  detail.
