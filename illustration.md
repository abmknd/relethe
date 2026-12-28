# Illustration

How Relethe's generated art is made. This is the normative reference for the
animated **spot illustrations** in `src/assets/spot-illustrations/`, and for the
dither that ties them to the rendered plates.

They are **feedback-state illustrations**: one mark per state the product
reports back to the user (nothing here yet, work underway, done, an error, a
meeting coming, coming soon, a delete about to happen), not only empty
states. Which mark goes on which state, and its copy, lives in Notion's
`Feedback States: Copy & Illustration Spec` (was `Empty States: Copy Spec`).

Companion docs: `design.md` (the design system) · `HANDOFF.md` (state
and rules) · `docs/archive/brand-migration-plan.md` (the phases).

---

## 1. What these are

A spot illustration is an **animated 3D mark, generated in a fragment shader**.
No sprite sheet, no video, no Lottie. Each one is a ~3KB module that renders a
signed-distance field, lights it, and reduces it to one bit of ink through an
ordered dither.

They live in `src/assets` beside the images because that is what they are:
finished art you import and place. They are simply generated rather than stored,
which buys three things a sprite cannot:

- **resolution independence** — sharp at any size and any DPR, no `@2x`
- **token awareness** — the ink is read off the CSS custom properties at
  runtime, so a brand colour change reaches the art with no re-export
- **real motion** — physics rather than keyframes, so a bounce is a bounce

```tsx
import { EmptyBox } from '../../assets/spot-illustrations';
<EmptyBox size={180} />
```

### The files

| File | What |
|---|---|
| `prelude.ts` | the shared GLSL: dither, primitives, marcher, lighting, clock, ballistics |
| `SpotIllustration.tsx` | the WebGL host — one triangle, one shader, one draw call |
| `empty-box.tsx` | an open box, turning. Nothing is wrong |
| `broken-ball.tsx` | a ball of bricks that spins up and comes apart. Their end |
| `broken-gear.tsx` | a gear that drops, cracks and splits. Our end |
| `success-flutter.tsx` | a front-facing butterfly with patterned wings climbs on quickening beats until the card clips it out of the top, while confetti falls in behind it across the full width and never stops. Replaced `success-monument.tsx` (and briefly `success-fairy.tsx`). Renamed from `success-butterfly.tsx` on 14 Dec |
| `gavel.tsx` | a gavel is swung onto a sounding block, then set down beside it. A decision landing |
| `upcoming-date.tsx` | **a meeting is coming** (booked, not here yet): a twin-bell alarm clock: the hands advance on the one chunky marker at twelve, the whole clock starts to shake like a cartoon alarm (a rattle, a rock about its feet, a hop) with the bells rocking on their mounts as the minute hand closes in, the hands stop just short with a visible gap, the bells settle. Never rings. Saturates at 5.0 s and holds; still from 4.12 s. The hands are ridged blades, diamond in section (a pointed minute hand, a spade hour hand) under a pale pivot cap, so they read as raised metal and not shadows; about 20% smaller than first built |
| `handset.tsx` | Matches before any: a classic rotary desk telephone after the engraving reference: a narrow body whose front is mostly dial (pale finger plate, ten large dark holes, label, finger stop), a raised cradle on a central stem with a crossbar and two hooks holding the handset high, and a handset with broad flat-faced cups (the flared bells tried once read wrong and were reverted). Turned so its side shows. The handset lifts clear, turns its earpiece to you and back once, and settles back. No wire. 5.6 s, still from 3.74 s |
| `invite-someone.tsx` | atop the invite-someone form (the modal's compose state). **Two stacks, on direction (2026-12-21), 480 wide.** Left: open scrolls one behind the other, the front one being written. Right: eight rolled scrolls, one behind the other, spaced so the stack is as tall as the left one. 6.05 s loop: the next scroll steps forward (0 to 0.6), eight lines of illegible cursive write themselves in (0.75 to 2.75), the top roll winds down (3.1 to 4.5), and the finished roll crosses to the foot of the right stack (4.7 to 5.7) while that line shifts back one and its last roll tips off the end. The leaving roll drops away; it must not rise, or it meets the canvas's top edge. No ropes. Still 2.8. |
| `nothing-here.tsx` | your profile, no posts: the pen from the retired pen.tsx, brought back on direction. It stands on its nib on a blank sheet and fidgets impatiently (three hops with a sway and a twist, a wiggle, two taps), leans into a writing pose, scribbles a loose four-loop doodle that stays on the page, then hops down to the lower part of the sheet, turns side-on and tips over, clattering to a stop across the bottom so the doodle stays clear. Never loops; still from 5.50 s. Replaced the peeking cat on the own-profile empty state |
| `premium-activated.tsx` | premium is on (the success pop-up: "You're now on premium. Synthesizer is now fully accessible to you."): a star is born. A point in the middle inflates exponentially into a three-point star (about 40 px), keeps growing as it loses its points into a ball a third of the card tall, strains (a tremor rising in pitch and amplitude, a quickening pulse, a rippling surface, a last draw-in), then the ball itself bursts: its volume becomes the confetti, thrown out against drag, falling away, and the rain takes over. No ring. Replaced the reaching hands on direction, 14 Dec. Saturate, then loop. Still 2.85 s |
| `in-progress.tsx` | work underway: a heavy, round-bellied pot with cast handles and a domed lid. The lid chatters on its rim the whole time from the boil; it lifts on one edge and puffs steam, then a second release shoves it half off to show dark broth with pale bubbles, and it slides back. Only the lid, steam and soup move. 5.6 s loop, no still hold (on direction): every frequency is a whole number of cycles per loop, so the seam is clean |
| `bin.tsx` | a big square pedal bin, ribbed like pressed steel, with carry handles: the pedal goes down and the lid swings out sideways round its back corner on a tilt, a crumpled sheet tumbles in from above the card, and the lid slams shut with one bounce and a jolt. 5.0 s, still from 2.76 s. For the delete confirmations |
| ~~`door.tsx`~~ | **retired 14 Dec** on direction (no surface for it yet). Two pale doors swung wide onto a turning galaxy; restore from `d1d1b99` if a "you're in" moment is built |
| `coming-soon.tsx` | a classic rocket (pointed nose, one porthole, three fin legs) standing on a low pad sputters twice, rocking on its feet and coughing out a puff each time, then settles upright and waits. It never launches. Replaced the planned scaffold |
| `magnifier.tsx` | a magnifying glass held upright, handle down, sweeps across an empty surface, stops at each end to look closer, finds nothing, faces you square, then drops flat on the slab (handle landing to the right) and clatters still in resignation. Explore, no results |
| `no-upcoming.tsx` | **nothing booked** (the Upcoming empty state; named upcoming-date until 14 Dec): an A-frame desk calendar with eight rings turns a page over the top; the readout on the new page scrambles like a departure board and locks back to 00:00:00. Nothing booked |
| `claw-hat.tsx` | an arcade claw comes down into an upturned opera hat, closes on nothing, lifts out empty, snips twice and leaves. Nothing written yet. Replaced `pen.tsx`. Since 14 Dec the two jaws are a single gaff hook (shank, round bend, needle point) on the same housing and shaft; it swings on its knuckle where the jaws opened and shut |
| `peeking-cat.tsx` | a cat rises from behind a bolster cushion, looks, blinks once, ducks |
| `vortex-loop.tsx` | **the brand in motion** (21 Dec, after the owner's kaleidoscope mandala), and the only mark that reports no state: the landing page's closing section, on blue (sign-up's first step is `labyrinth`'s since 22 Dec). Crowns of petals open out of a bright core, ring after ring, each crown scaled to the logo's outer wave (read from the file), alternating six petals and twelve. No outline: the outer crowns fray to stipple. The body turns slowly; once every 11 s it breathes out, each petal drifting apart by its own amount, and closes again. Lit from an authored height field, not marched. Never loops; still 3.0. Natural box 180x180, about 140 of 180 at rest, no inked border pixel even at the breath. Takes `surface="blue"`. Two builds before it were rejected: the six petals in front of a wire tunnel, then a chequered Escher tunnel |
| `labyrinth.tsx` | **two people finding each other** (22 Dec, owner's concept): a round garden maze from straight above, five clipped hedges and a ring of shrubs, lit as a relief. It opens on the hedges' shuffle, the two dots carried round with the outer ring (23 Dec). A dot then waits at the right gate and one at the left; they walk in, wind through four corridors, meet at the middle and become one dot of the same size with a small hop. Then the hedges ratchet round against each other in three clicks, sliding like pistons, the whole maze spins three turns, and it snaps back with the two at their gates. The walk is real: each corridor's bar stands on the way not walked. Whole loop 17.2 s; still 6.4. Natural box 180x180, no inked border pixel. Takes `surface="blue"`. Placed on sign-up's first step |
| `choo-paused.tsx` | **the brake pulled** (22 Dec, owner's concept): the choo-choo's second variant. Same train (`trainSource` in `train.ts`), its own `drive()`: it runs in at 0.42, the wheels lock, it skids 0.26 s, the top lurches ahead of the wheels and swings back, the coaches shunt into the one ahead, and it stays centred in the card for good. Never loops; still 14.0. White on blue, bleeding to the card. Placed on sign-up's pause screen |
| `profile.ts` | reads how far an SVG's art reaches at each angle, for a mark whose edge must match a file |
| `orbit.tsx` | a bead runs a tilted ring around a turning, grooved centre. The engine at work |
| `nothing-sent.tsx` | a wind-up carrier pigeon stands on an undelivered scroll on its pedestal; it glances at the exit edge, then lifts off with the scroll gripped in its claws, lets go, hovers while it clatters to rest, and lands back on it, claws closing round it. Ready to go, waiting on you. Replaced `envelope.tsx` as #3. Renamed from `carrier-bird.tsx` on 14 Dec The scroll is long (half length 0.150) and the pedestal drum is stretched 1.40 along it (wider, not deeper, not taller), so the roll reads like the invite form's rolled scroll. |
| `invite-sent.tsx` | the invite modal's sent state ("On its way"): the same pigeon, pedestal and scroll as nothing-sent. It glances right, takes off with the scroll in its claws and flies off the right edge; the instant it is gone a fresh scroll drops onto the pedestal; it flies back in from the left empty-footed and lands on the new roll, claws closing. Loops every 5.2 s, the end the start. Crosses the side edges on direction. Replaced the choo-choo there Same long scroll and wide pedestal as nothing-sent. |
| `choo-choo.tsx` | a small locomotive crosses the card right to left, piston, crosshead, main rod and coupling rod turning the wheels, puffing as it goes. On its way. Replaced `envelope-sent.tsx` as #4 **Two coaches** follow (on direction, 14 Dec): boxy bodies with three carved windows a side, an overhanging roof, wheels of radius 0.040 with a spoke cross so they turn, coupled behind the cab at x 0.300 and 0.535. The pass runs on (TAIL 0.66) until the last coach is gone; still 4.0 shows engine and both coaches. Takes `surface="blue"` (22 Dec): light and shade change places, so it is a pale solid on the blue. Its braking twin `choo-paused` has the pause screen. |
| `reading-nook.tsx` | the create-a-room modal only (16 Dec, on direction): an overstuffed one-seater after the owner's engraved loveseat reference (rolled arms with a piped scroll, a puffed back cushion standing proud of its frame, a tufted, piped seat cushion, a plinth on bun feet) and a round stool on splayed legs with a stretcher ring. A hardcover (boards, rounded spine, a pale page block set in from the open sides) drops in through the top edge turning flat, lands on the stool, bounces twice (restitution 0.30) and rattles on its long edge, windowed to zero by 1.92 s. Never loops; still 2.4. The top edge is crossed only by the entrance, on direction |
| `index.ts` | the barrel |

Every asset is `PRELUDE + its own map() + its own main()`. An asset file should
be a **shape and a timeline** and nothing else; anything a second asset would
also need belongs in the prelude.

---

## 2. The pipeline

```
SDF geometry  →  raymarch  →  light  →  luminance  →  Bayer dither  →  1-bit ink
```

**Why 3D and not flat.** A dithered flat shape is just a noisy shape. A dithered
*shaded* shape is an engraving: the stipple density becomes the shading, which
is the entire point of the technique and the reason the brand's rendered plates
read as they do. Two earlier passes drew flat SDF silhouettes; they were legible
and dead.

**Why SDFs and not meshes.** No geometry to ship, no loader, no rig. Rigid-body
motion is a transform on the sample point, so "this piece broke off and is now
tumbling" costs one matrix rather than a skinning pipeline.

---

## 3. The dither

Recovered, not invented. The GLSL hero was retired in `39078d9`; its eight
shaders live in `31d2b93`, and `hero/src/shaders/dither.frag.glsl` is the house
style. **Do not re-derive this — read that file.**

An 8×8 ordered Bayer threshold, blended toward per-cell hash noise, density in
and one bit out.

| Constant | Value | Why |
|---|---|---|
| `DITHER_NOISE` | **0.10** | The hash blend exists to stop pure Bayer weaving a visible grid. At the hero's landscape scale that grid is the problem; at spot scale the **speckle** is, and it eats the seams between parts. The hero used 0.30. |
| `CLUSTER` | **1.0** | Device pixels per threshold cell. Tried 0.5 (2×2 blocks) to fight a washed-out look; the grain got heavy and lumpy and the silhouette got no crisper. It was the wrong lever — see §5. |
| threshold remap | `t * 63/64 + 0.5/64` | Into (0,1) exclusive, so density 0 **never** inks and density 1 **always** does. Without it the empty corners speckle and the solid core holes. |
| `TEMPORAL_HZ` | **12** | The lattice steps through 8 whole-cell offsets. Whole cells because a sub-cell offset resamples the lattice and shimmers; 12Hz because at 60 the stipple boils and at 0 it freezes into a visible weave. |

The temporal offsets are the hero's, verbatim:
`[0,0] [3,1] [6,4] [1,6] [5,2] [2,5] [7,7] [4,3]`.

**Ink is darkness.** `density = 1 - luminance`. Lit faces get few dots, shadowed
ones get many. That is the engraving convention and it is what makes a lit top
and a shadowed underside read as one solid form.

---

## 4. Colour: the duotone

Coverage is one bit — a pixel is inked or it is not — but **the ink takes one of
two tones by how dark the area is**:

```glsl
vec3 col = mix(u_ink2, u_ink, smoothstep(0.08, 0.88, density));
```

- `u_ink` — **Blue 600** (`--color-blue-600`), carries the shadows
- `u_ink2` — **Blue 500** (`--color-blue-500`), carries the mid-lit stipple

A shaded underside then separates from a lit face **by hue as well as by dot
count**, which is what stops the composition reading flat.

Blue 500 rather than a tint of Blue 600, deliberately: both tones are real steps
on the ramp, so the lighter one stays saturated. A washed tint is exactly the
flatness this is meant to fix.

The `0.08..0.88` band is wide on purpose. A narrow crossover makes the two inks
read as two flat plates; graded across nearly the whole range they read as a
ramp between them.

Both are read from the cascade at runtime, never hard-coded in the shader.

---

## 5. The contrast curve, and the silhouette

### The curve

```glsl
lum = clamp((lum - 0.16) / (0.88 - 0.16), 0.0, 1.0);   // expand the useful band
lum = lum * lum * (3.0 - 2.0 * lum);                    // then an S-curve
dens = mix(0.13, 1.0, 1.0 - lum);                       // floor, so lit ≠ empty
```

Expansion **alone** would clip the deeps flat. The S keeps the midtones that
carry the shading and only steepens the slope between them.

The floor of **0.13** matters as much as the curve: at 0.02 a lit face went
essentially empty and merged with the card.

### The silhouette is drawn solid

```glsl
float graze = 1.0 - abs(dot(n, -rd));
float edge  = smoothstep(0.62, 0.93, graze);
return max(dens, edge);
```

**This is the single highest-value line in the shading.** A lit face has low ink
density *by design*, so a lit face at the object's edge dissolves against a
white card and the form loses its boundary. Shading cannot fix that, because the
problem is exactly where shading says "bright".

So the grazing band is forced to full ink regardless of light. The object always
has a hard contour; inside it, the ramp does its normal work.

Reaching for heavier dither clustering to solve this is the wrong instinct and
was tried first. Contrast problems at the **boundary** are fixed at the
boundary.

---

## 6. Lighting

Diffuse with a key, hemispheric ambient, five-tap AO, and a grazing term. **No
cast shadow, and no ground plane.**

Dropping both removed an 18-step shadow march from every shaded pixel — most of
what these cost — and AO alone gives all the contact darkening the eye asks for
at this size. The floor is the bottom of the frame; falling pieces clamp to a
rest height and stop.

AO radii are **tight** (`0.006 … 0.061`). The near taps are what darken a *seam*
between two touching parts, which is the whole reason a brick ball reads as
bricks rather than as a lump.

---

## 7. Motion

### Reverse-method looping

```glsl
float pingPong(float t, float cycle){
  float ph = mod(t, cycle * 2.0);
  return ph < cycle ? ph : cycle * 2.0 - ph;
}
```

Every position and angle downstream is a **pure function of this clock**, so
running it backwards runs the whole animation backwards: pieces rise off the
ground, retrace the exact arcs they fell along, and reassemble.

This is the only way to get a reversal that *matches* the break. Hand-animating
a separate reassembly drifts from the path the pieces actually took.

It is also seamless for free: the turning points are where velocity is zero and
the frames either side are identical, so **there is nothing to fade**. Verified
pixel-exact — frames at `t` and `2·CYCLE − t` differ by zero pixels.

### Not every asset should reverse

Ping-pong is right when the event is a **collapse**: running it backwards is a
free, exactly-matching reassembly. It is wrong when the event is an **arrival**.

There are three looping patterns in use, and picking the wrong one is a
storytelling mistake rather than a technical one:

| Pattern | Used by | Why |
|---|---|---|
| ping-pong | `broken-ball`, `broken-gear`, `gavel` | the event is reversible in kind — a collapse rebuilds, a strike lifts |
| never loops | `empty-box`, `orbit`, `vortex-loop` | the lid opens once and stays; the turn carries on underneath. The orbit has no event at all, so nothing is ever replayed |
| **one event, and it stays** | `choo-paused` | the stop is the message, so nothing may start it again. Everything after the brake is a decaying function of one clock |
| **a story, then a reset that is part of it** | `labyrinth` | the meeting has an end, so the maze itself takes it apart: shuffle, spin, snap. It opens on the same shuffle, a whole half turn each time. The first frame and the last are the same drawing |
| **pass, breath, pass** | `choo-choo` | a journey has no reverse and no end state, so it repeats whole: in at one edge, out at the other, an empty card, again. The seam is an empty frame meeting an empty frame, so the pass must outlast its last puff |
| **saturate, then loop a gesture** | `carrier-bird`, `success-flutter` (and the retired `success-monument`) | the build (or the landing) is a one-time arrival, so its clock saturates at `min(gT, BUILT)` and the dance runs forever on a second clock |

Un-stacking the monument would undo the very thing the mark exists to say. Two
clocks — one that saturates, one that loops — is how an asset arrives once and
then keeps expressing.

A repeating gesture also needs a **rest**. The monument rocks for two beats then
holds for two. Rocking without pause stops reading as celebration and starts
reading as a wobble it cannot control.

### Assembly is the same physics as collapse

The retired `success-monument` built rather than broke, and it uses `fallWithBounce`
unchanged: each piece is dropped with `v0 = 0` onto the one below and thuds into
place. **A success and a failure obeying the same arithmetic is the point** —
what differs is the sequence, not the mechanics, and that is why the set reads
as one family.

It also demonstrates the reversal paying for itself twice over. There is no
disassembly animation anywhere in that file; running the clock backwards lifts
every piece along the exact arc it fell on.

Two details worth copying:

- the celebratory rock pivots at the **base**, not the centre. A monument tips
  on its footing; pivoting at the middle reads as a floating object being
  waggled.
- the rock's envelope is `sin(PI * fract(beat))`, so every beat starts and ends
  at exactly zero. The stack is upright at each boundary, which is what makes
  two hops read as one gesture rather than as a stutter.

### Ballistics

```glsl
float fallWithBounce(tau, h0, v0, g, rest, out landed)
```

Two arcs then still. **Restitution 0.34** — a dead plastic thud, not a rubber
ball. The first impact speed comes out of the ballistic itself, so the bounce is
proportional to the fall rather than a fixed hop.

Position is `p0 + v·t + ½g·t²` and orientation is `ω·t`. No easing curves: a
thing that has broken should obey the same arithmetic a dropped object does.

### Never animate an angle backwards

The most expensive bug in this work, hit twice:

- a spin written `w * ta * (1 - set)` **unwinds to zero** as a piece settles. It
  visibly rotates back the way it came.
- a tilt lerped to a fixed `-π/2` from wherever it happens to be takes the long
  way round and rolls the piece over.

**Freeze** the spin at its landing value, and ease the tilt to the *nearest*
flat pose:

```glsl
ax = mix(ax, rnd1((ax - 1.5708) / PI) * PI + 1.5708, set);
```

At most a quarter turn, always forward.

### A struck tool swings; it does not fall

`gavel` was built three times before the blow read, and each failure is worth
keeping:

1. **A thin cylinder with a rod on the end is a lollipop, not a gavel.** The head
   is a stout BARREL with collars, and the handle leaves its *side* at a right
   angle to its axis. Head along body X, handle along body Z.
2. **A judge strikes with the FACE.** At contact the head's axis is *vertical*
   and the flat circular end meets the block. The second build struck along the
   barrel's length, like a rolling pin, which is the one thing the mark exists
   to show.
3. **The blow is an ARC about a hand, not a vertical drop.** A gavel is gripped
   near the end of the handle, so every point on it travels a circle about that
   grip — the head lifts up and back, and the handle is *slanted* the whole way.
   Translating it straight down with the handle level reads as a falling object.

The fix for (3) is one angle for the whole body:

```glsl
mat3 M0   = rotY(YAW) * rotZ(HALF_PI);          /* the impact pose */
vec3 hand = impact - M0 * vec3(0.0, 0.0, -HAND_Z);
mat3 R    = M0 * rotY(-SWING + 0.5 * ANGA * ta * ta);   /* ballistic in ANGLE */
gHead = hand + R * vec3(0.0, 0.0, -HAND_Z);
gM    = R;
```

Rotating about **body Y** keeps the swing in the vertical plane the handle lies
in, and the angle reaching exactly zero at the bottom of the arc is what puts
the face square on the stone. Position and orientation come from the same
number, so they cannot disagree. The head's speed at contact, `ANGA*t1*HAND_Z`,
is what the rebound is built from — the bounce is proportional to the swing.

### A barrel is lowest MID-roll

Upright, a barrel hangs `HEAD_L` below its centre; on its side, `COL_R`. Between
those it stands on the corner between face and side, at
`sqrt(HEAD_L² + COL_R²)` — **more than either end pose**. Rolling it over while
it was still above the sounding block drove it 0.029 through the stone. Delay
the roll until the head is past the obstacle, and finish it before touchdown.

The same shape explains why interpolating a topple is wrong: a lerp between the
two end heights passes *under* the true profile for the whole move. Rotate about
the real contact edge, or wait until there is nothing to hit.

### Rotation order

`rotX(tilt) * rotZ(spin)`, **not** the reverse. Composed the other way, the tilt
lays a disc flat and then `rotZ` — about the *world* z — stands it straight back
up on its edge. The spin belongs in body space and the lay-flat in world space,
so the tilt comes first in the product.

### Check the sign before trusting a yaw

This prelude's `rotY(a)` maps `(0,0,1)` to `(-sin a, 0, cos a)` — the *negative*
sine, because `mat3(...)` fills column by column. Assuming the other convention
mirrored the whole gavel and left the handle pointing at the block where the
head should have been, which measured as two objects merging into one blob at
rest. Derive the sign from the constructor, or render one frame and look.

---

## 8. Framing

### Use a look-at

Tilting the ray about the origin does **not** aim a camera; it swings the frame
off the subject. With `ro=(0,0.10,1.52)` and a `-0.20` tilt the visible band at
z=0 ran `-0.674..+0.208` — the subject sat near the top edge and anything on the
floor fell out of shot.

### The canvas is not square

`p` is normalised by `u_res.y`, so a **wider** canvas widens the visible x range
and leaves the subject's scale alone. Assets whose pieces travel sideways get
the room: 200×180 for the box, 270×180 for the two that scatter, 250×180 for the
gavel, which swings across the frame and then sets down beside its block.

### Fill the height, and know which way zoom runs

`aimed(cam, p, zoom)` — visible height is `dist / zoom`, so a **larger** zoom
magnifies. Getting that backwards scaled the gavel *down* while trying to scale
it up. Fit by measurement: render the whole cycle into an oversized frame, take
the union of the ink bounds, and solve for the target and the zoom. The gavel
sits at 160 of 180 rows with no frame touching a border.

Each asset owns its natural width and scales it with `size`, so a caller only
ever sets a height.

### Entrances are not exempt

A piece falling in from above the frame is still clipping. The retired
`success-monument` dropped its pieces from 0.30 above rest, which put the sphere's crown outside
the top edge for the whole first beat; it reads as a rendering bug, not as an
entrance. Measured down to 0.15, where the whole cycle is clean.

### Depth scatter is not free

A piece thrown *toward* the camera projects larger and leaves through the
**bottom** edge. That reads as a clipping bug, not as a throw. Keep the spread
mostly in the picture plane — depth scatter at roughly a third of the lateral.

### Measure the edges

Do not eyeball this. Render the asset across its whole cycle and count inked
pixels on each of the four borders; every count should be **0**.

---

## 9. Two things that must be measured, not assumed

### `PX` — one screen pixel

"One unit is the canvas height" holds **only** for an untilted camera with the
subject at the target depth. Neither is true here: the cameras are tilted and
the gear sits in front of its target. With `PX = 1/180` a 4px roll rendered as
**5.54px**.

Calibrate by rendering the motion and measuring its centroid travel, then
dividing. Currently `0.00428`, giving 4.14px against a 4px target.

**Re-measure if the camera moves.** It is a property of the projection, not of
the canvas.

### Parts must not overlap

A union of two intersecting solids grows edges where they cross, and those
edges read as *extra pieces*. The gear's two halves looked like four.

The trap is that footprint **changes with pose**: in the air a gear half is a
half-disc ~0.165 across; once it settles flat its footprint is the full diameter
~0.33. A separation that clears the first will not clear the second.

Check it with a connected-component count on the landed frame, after dilating to
close the dither's gaps. The answer should equal the number of pieces.

---

## 10. The host

`SpotIllustration.tsx`. One fullscreen triangle, one fragment shader, one draw
call. It takes a shader **source**, not a name from a registry, so an asset file
is self-contained and importable on its own.

What it handles, none of it optional:

- **reduced motion** — freezes the clock at a chosen still frame, and freezes
  the dither with it, or a "reduced motion" asset strobes on the spot
- **off-screen pause** — an IntersectionObserver stops the loop when the canvas
  scrolls away
- **tab visibility** — rAF throttles in a background tab anyway, but the clock
  would keep accumulating and the animation would jump on return
- **context loss** — browsers drop GL contexts under memory pressure
- **teardown** — program, shaders and buffer released on unmount

**Never call `WEBGL_lose_context` in cleanup.** A canvas only ever has one
context: `getContext` returns the same object every time and losing it is
permanent for that element. React StrictMode mounts, tears down and remounts on
the *same* canvas, so force-losing on cleanup hands the second mount a dead
context and every compile fails with a null info log. Nothing leaks by omitting
it — the objects are released and the context goes with the element.

**The first frame is there at once.** Compiling a shader takes up to a second,
which used to leave an empty box. Each drawing passes a `poster`, a small still
of its opening frame, shown as the canvas's background until the shader has
drawn; the app fetches them all when idle (`warmPosters`). The compile is
polled, never waited on. After changing how a drawing opens, remake its still
with `scripts/spot-posters.mjs`. A drawing that opens on an empty stage
(choo-choo, choo-paused, premium-activated) has none.

**No WebGL means the still stays**, and the heading and body still carry the message.
The art is never the only carrier of meaning.

---

## 11. Working notes

**Backticks.** These shaders are TypeScript template literals. A backtick inside
one — including in a comment — terminates it early and produces a baffling TS
parse error a long way from the cause. Use `'quotes'` in GLSL comments. This has
bitten three times.

**Verify by measurement.** Nearly every real bug here was found by rendering
offscreen and counting pixels, not by looking: the overlap, the edge clipping,
the `PX` scale, the reversal, the drop-and-return. Screenshots confirm; numbers
prove.

**Give an entrance something to come out from.** The rule that nothing may
cross a frame edge has, until now, been paid for by shortening the move: every
arrival starts inside the frame, so it is never as long as it wants to be.
`peeking-cat.tsx` does not pay it. The cat rises from BEHIND the bolster, so at
the start it is occluded rather than off-screen, and the travel can be longer
than the subject is tall while the frame never sees any of it. When a mark
needs a real entrance, put a second solid in front of where it starts.

**Gate a gesture with `clamp`, not a branch.** The house pattern is now

```glsl
float bob    = sin(PI * clamp(phase, 0.0, 1.0));
float twitch = sin(PI * clamp((phase - 2.0) / 0.5, 0.0, 1.0));
```

Outside its window the argument pins at 0 or PI and the sine is exactly zero,
so each gesture leaves and returns to rest with no conditional and no step.
Verified by rendering with each gesture forced off and diffing: at a rest beat
both change **exactly 0 pixels**. The retired `pen.tsx` used a ternary for the same job and
should move to this when it is next touched.

**A non-uniform scale is a modelling tool, not just a cheat.** Squashing the
sample point before a primitive turns one primitive into a different shape, and
twice in `peeking-cat.tsx` that was the difference between the thing reading and
not: an ellipsoid muzzle instead of a ball stops a cat being a bear, and a cone
squashed 2.1x in z becomes the flat triangular flap that stops two ears being
horns. Always divide the result by the largest scale factor; an overestimated
distance is what lets a marcher step through a surface.

**A rounded end is a different object.** `peeking-cat.tsx` first built its
bolster from `sdCapsuleY`, and the review it got was "hotdog". It was right: a
capsule's hemispherical ends are a pill, and nothing about the rest of the
drawing could argue with them. A cushion needs FLAT circular ends — now
`sdRoundCylY` with a 0.012 bevel — and, more than that, it needs the **piping
seam** set in from each end. One torus a side is what makes the thing read as
sewn rather than extruded. When a mark is not reading, suspect the silhouette's
ends before you touch the shading.

**A hollow is a shape, and this pipeline is built for it.** The cat's ears were
cones, which are horns, and then flattened cones, which are fins. What made
them ears was carving a second cone out of the front: `max(outer, -inner)`. The
AO radii run 0.006 to 0.061, so a concavity of about that size pools dark while
the rim stays crisp, and that contrast IS the ear. Adding geometry reads pale
here; subtracting it is the only way to get a dark mark on a lit surface. Reach
for the carve first.

**Falling through to default shading cannot close an eye.** The blink was built
as a lid LINE rather than a lid solid (the right call — a lid solid parked open
has nowhere to hide that is not either outside the skull or too big for it),
but the first version let points above the line fall through to ordinary
shading, assuming the lit eyeball would render as a pale lid. The render said
the blink frame was indistinguishable from the hold. The eyeball sits in a
carved socket, the socket pools AO, so the fallback there was already dark.
**Falling back to the default only works if you know what the default looks
like at that point.** The lid now authors its own density, pale with a hard
crease at the edge, and the crease is the part that reads.

**Authored density is allowed, and must stay narrow.** Every other mark here is
a shape and a timeline with the density falling out of the geometry. The cat's
eyes are not: after the march the hit point is mapped back into head space and,
on the front hemisphere of two small spheres, the density is written directly —
near-solid iris, zero on a catchlight. The reason is that a catchlight is not
lighting, it is what makes an eye look wet, it is about three pixels at 180,
and no arrangement of geometry and AO produces three white pixels inside a dark
disc. Adding a specular term to `shadeDensity` for this would have changed
every asset in the set to fix one. **Prefer the local override to the global
one, and keep it confined to geometry you can name.**

**The dither sets the smallest detail you are allowed.** The cat's ducked pose
was first set so the ear tips cleared the cushion by seven rows. Measured, that
was two to ten pixels PER ROW: a cone tip is thin, the density there is pale,
and what survived the dither was crumbs that read as a rendering fault. The
fix was not more contrast, it was more ear — about 60% of each one now stands
clear. **A detail that is correct and sub-threshold is worse than one you left
out**, because the viewer reads it as breakage rather than as absence.

**Check the sign of a rotation in mirrored space.** `c.x = abs(c.x)` is the
cheap way to build a symmetric pair from one set of numbers, and it silently
redefines which way is out: `+x` is now OUTWARD for both. `rotZ(+a)` therefore
leans the pair TOWARD the midline. The cat's ears were pinned back for three
passes because of it. Same family as the yaw sign above; mirror first, then
re-derive your directions.

**Texture was considered and declined.** The reference for the cat is an
engraved tabby, markings and whiskers included. Neither is here: whiskers are
sub-pixel at this size, and forehead striping would have made this the only
mark in the set carrying surface pattern. The four things that were actually
wrong were all FORM — ends, ears, eyes, muzzle. Fix the form; do not reach for
texture to cover a shape that is not reading.

**Prove it before you measure it.** The retired `pen.tsx` had one requirement — the nib may
never touch the sheet — and the first instinct was to check the gap frame by
frame. The better move was to make the clearance a consequence of the
arithmetic: the tip is a sphere of known radius at the point the gap is measured
from, and the gap is built so it cannot fall below its floor, so no frame can be
the exception and none has to be checked. Sweep for things that *vary* (the ink
bounds, the edges); prove the things that must never happen.

**A turn about its own axis is invisible.** A smooth sphere spinning in place
renders the same pixels every frame, so `orbit.tsx`'s centre carries eight
CARVED meridians, the same carve-not-add rule as the cat's ears. If a mark has
to show rotation, give the rotating surface something the AO can find.

**Measure separation between parts on screen, not in the world.** The orbit's
bead cleared the centre by 0.125 world units in 3D and still touched it on
screen as it came round the front, because projection collapses depth. Render
each part ALONE (delete the others' lines from the source), take the nearest
pixels between the two masks over the frames you care about, and solve the
proportions against that number. A ratio sweep found the fix in one pass:
ring out to 0.30, centre down to 0.110, gap 0 to 11.2px.

**A never-loops mark should not quietly repeat.** Two speeds in a simple ratio
come back into the same arrangement and the eye catches the period. Check one
cycle of the faster motion against the next: the orbit's frames one bead-orbit
apart differ by 569 pixels, because the centre has turned on.

**A flat face lit from above dithers to nothing.** The envelope's first build
was a pale outline with no face: a plane square to the light is evenly bright,
and evenly bright is almost no ink. Curving it (a letter inside lifts the
middle) gives the light a gradient to draw. A field whose box grows with
position overestimates distance, so scale it (`0.7 *`) or the marcher steps
through.

**Tie a falling object's tilt to its height and no corner can reach the
floor.** Lowest corner = `(y - rest)(1 - halfDepth * tip)`, never negative
while `tip < 1 / halfDepth`. The arithmetic proves it for every frame.

**Rock on an edge, not the middle.** The envelope lifts one side about the
other side's floor contact, and swaps pivots at a beat boundary where the angle
is zero, so the swap cannot be seen.

**Two marks that are one object share the body through the prelude.**
`sdEnvelope` served the old #3 and #4 (both since replaced, and the body
removed from the prelude). Prove a move like that changed nothing: hash the
old mark's pixels over a handful of frames before and after; #3's hash was
identical.

**A drop has to be framed, not just the rest pose.** The carrier bird's first
drop of 0.14 put its crown through the top edge on every arrival frame while
the rest pose sat comfortably inside. Measure the union over the whole
timeline; it is now 0.08, and the rest pose keeps a deliberately taller top
margin for the landing to fall through.

**Wings as plates in pockets.** Carve the wing's rest shape, grown by 0.006,
out of the body, then add the wing inside it. The gap is a groove all round
that pools AO, so the wing reads as a separate part; rotating the plate about
its shoulder for a wingbeat opens that groove further, which is the motion.

**A prop that carries the meaning gets its own density and its own angle.**
The bird's scroll first sat crosswise and then lengthwise on the back, and
both times the head hid it and the body's shading swallowed it. It now lies
square to the camera (its own yaw undoes the body's), sits high on a saddle
so it clears the back's outline, and is authored pale with one dark ribbon.
(Later on direction it moved under the feet and became the perch, which is
both more visible and the whole story.)

**A clatter is a bounce run plus a rattle.** Bounces alone (restitution 0.42)
showed one 4 px rebound and read as a thud. At 0.55 three show, and an
end-over-end tilt, decaying and faded to exactly zero by a window, lifts the
centre by |sin(tilt)| times the half length so the low end rides the surface
instead of sinking into it. Settle it before anything lands on it.

**Shrink by scale, not by distance.** Perspective alone needs hundreds of units
to bring a body down to a pixel, far beyond the march. Scale the sample point
(`sdBody(q / s) * s`) and stop drawing below a floor (`s < 0.02`).

**Under a top-down camera, away is up.** Every unit the sent envelope travels
from the viewer climbs the frame: 0.90 left through the top edge, 0.45 grazed
it, 0.22 fits.

**A mark that ends on nothing needs `still` mid-motion** and, on the review
page, a Replay: a remount with a new `key` restarts the host's clock. (The
sent envelope was retired for the train; the lesson stands.)

**Solve a mechanism from one number.** The train's wheel angle is distance
over radius; the crank pin, crosshead and both rods follow from it in closed
form, so the linkage cannot drift out of step with the rolling.

**Ink a mechanism solid when it overlaps its own parts.** Honestly shaded, the
rods and the wheel faces land in the same mid stipple and the linkage vanishes.
main() asks the linkage SDF again at the hit point, inks it solid, and halves
the wheel faces' density: dark lines turning over pale discs.

**Things left behind say "moving" better than speed does.** The puffs are
released at the chimney and stay where they were released.

**An eye's outline comes from its socket, so a round socket is a round eye.**
The cat's almond eyes still read round until the carved socket went: its AO
ring drew a circle whatever the override painted inside, and mid-blink it
left an empty oval. Blend the ball into the face and let the painted shape
be the only outline. A closed eye is one lash line along the bottom of the
lens, not a ring.

**A burst can be a substitution.** Fragmenting an arbitrary SDF is hard; the
retired fairy did not try. She shrinks to nothing about her waist over the first
third of the burst while each piece of confetti grows from zero size at a
point on her and flies out. At b = 0 the confetti has no size, so the
unburst frames are her alone; coalescing is the same function of b run
down, so every piece returns to exactly where it left.

**Author a face when the camera puts it in shadow.** Looking down on a small
head, its lower half goes dark and reads as a visor. Write the density on the
front of the head instead: pale skin, solid eyes, the contour untouched.

**Rain belongs to the whole card.** The butterfly's first rain was born and
died inside the card (grow near the top, shrink before the bottom) and read
as a snow globe. It now falls in through the top edge and out through the
bottom, clipped like the train, each piece reborn on a fresh lane across the
full width. Nearer pieces get narrower lanes or perspective crowds the
middle. Measure the spread: a column histogram of ink over a long run should
be flat (it is 6 to 11 percent per tenth).

**Wing patterns are authored, and measured in arc length.** Dots set along a
border and veins fanning from a root are spaced by angle, so their size has
to be angle times radius over the count, not times 2 pi: the first build was
six times too big and every dot vanished into the band.

**Clearance is a number, check it before the union.** The claw's jaws span
about 0.17 fully open and the upturned hat's mouth is 0.25 across inside, so
they can dip in and snip without ever touching the wall. Had they crossed it,
the union would have grown false seams along the crossing.

**Entering from above is fine when it is a mechanism.** The claw's shaft runs
out of the top of the card on every frame and the claw itself arrives and
leaves through that edge; only the left, right and bottom edges are kept
clear. A falling object clipped at the top reads as a bug; a crane on a
gantry clipped at the top reads as a crane.

**The prelude's round box takes full extents.** `sdRoundBox3(p, b, r)`
already subtracts the rounding inside, so `b` is the box's real half size.
Passing `b - r`, the usual iq habit, makes everything thinner by `r`: the
calendar's page face sat 0.004 short of where its authored readout looked for
it, and no digit drew at all.

**A rest you cannot see can still move pixels.** The calendar's settle-rock
was an exponential decay, invisible after a third of a second but still
changing the frame hash for another 0.4, so the hold was never truly still.
Window every decaying term to exactly zero.

**Sheets that come and go without a seam.** The flipping page is drawn only
while it is in the air. At rest it would lie exactly inside the top layer of
one stack or the other, so adding it at lift-off and removing it at landing
changes no pixel.

**Glass needs a tint to show its glints.** The magnifier's lens is authored:
two white diagonal glints are what say glass. On a pale tint (0.16) they
vanished into the paper around them; at 0.38, deepening to the rim, they
read at once. A highlight needs something darker to sit on.

**An angle-based shape pinches at the pole that faces you.** The star's
three lobes and the tense ball's ripple are both functions of the polar
angle about z, so on the front face every angle meets at one point and the
dither drew radial seams there. Weighting both by the rim factor
(xy length squared over length squared, 1 at the silhouette, 0 at the
front pole) kept the outline and cleared the face.

**A page holds about sixteen live WebGL contexts.** At nineteen marks the
states page lost three. SpotIllustration now builds its context only when
the canvas comes within 200px of the viewport, gives it back with
WEBGL_lose_context when it leaves, and restores it on the way back, so a
page holds only the marks on screen. Losing a context on unmount is still
forbidden (see the cleanup note); parking happens only while mounted, and
a remount onto a parked canvas asks for it back.

**On a modal, the modal clips, not the canvas (on direction, 14 Dec).**
Anything that travels off the side (the pigeon flying away and back, the
train passing) and any confetti that rains across the width must run to the
modal's own clipped edge, not stop at the canvas's box. Pass `bleed` (on
`EmptyState`, or straight to the asset): the canvas then takes the nearest
`[role="dialog"]`'s full width and overflows its own block evenly, and the
dialog's `overflow-hidden` does the clipping. Each moving asset widens its
travel by `halfWidth(dist, zoom)` from the prelude minus its natural half
width, so at the natural width nothing changes and on the modal it still
leaves the card entirely. Off a modal, do NOT bleed: the natural box stands
and the card clips as before. Assets that honour it: invite-sent (flight,
and the new roll drops when the bird clears the actual edge), choo-choo,
success-flutter and premium-activated (rain width), invite-someone (a roll tips off the right-hand stack).

**Fingers need a phalanx each.** The first premium hands were blended
masses (a palm, one ridge for the curled fingers) and read as mittens. Three
tapered capsules per finger, a bend at each joint, a knuckle at the base, and
the back of the hand to the viewer so the fingers stack instead of hiding,
made them hands. At eight pixels and up a finger survives the dither.

**A star turned in depth is a box.** The premium spark was first a 3D
four-point star tilted on two axes; at this size the dither filled the
gaps between its points and it read as a dark square. Facing the camera,
with thinner spikes, it reads as a star.

**Build for the silhouette first.** The first telephone was a low slab
with a small dial and read as a box with a bar on it. The classic outline
(a tall trapezoid body, a big dial filling the sloped front, horns standing
up to hold the handset) made it a telephone before any shading, and the
dial only read once it was authored: a pale plate with dark holes.

**A thin flying sheet needs its own steady tone.** The calendar's page,
shaded like any surface, ran from near-black to a sparse ghost as it
turned, and at the top of the swing it read as see-through. Authoring its
back face to a narrow mid band keeps it opaque all the way over.

**Keep anything that moves off the plane that carries the meaning.** The
clock's bells first sat on the case's centre plane; their domes reached in
front of the dial and hid the marker and the minute hand's tip, which is
the whole point of the mark. Mounting them a little behind the dial's plane
cleared it at no cost to the silhouette.

**Something that falls in front of a pale surface needs a dark one behind
it.** The bin's crumpled paper vanished against the open lid's pale
underside; inking that underside dark (it faces the viewer only while open)
made the paper read on its whole way down.

**Scale an asset in its object space, not by the camera.** The calendar
grew wider and taller by dividing x and y in objSpace by 1.25 and 1.22.
Every authored mark (the readout, the header) is computed in that same
space, so it all follows; and with scales above one a distance measured
there is never longer than the true one, so the march stays safe without
any correction.

**A scene seen through an opening is authored, not modelled.** The door's
galaxy is written on a flat panel just inside the frame, in the panel's own
coordinates: space as near-solid ink, light as paper, every star a clean
hole. Inverting the usual mapping is what makes a doorway read as a window
onto something bright, and it costs one panel in the march.

**At 180 rows the outline is the object.** The rocket's first build was
stubby, four fins on the diagonals, held in a cradle: it read as a capsule.
Taller proportions, a pointed nose, fins out at the sides in silhouette and
one porthole made it a rocket at a glance; no amount of shading would have.
Keep the front open (no fin, no stand arm in front) and send anything
released, the puffs, out toward the viewer and clear of pale surfaces.

**Smoke is a pale fill inside an inked outline.** Shaded like a solid, a
puff read as a ball. Remapping its density low (0.06 plus a fraction of the
shading) keeps the grazing outline and leaves the inside soft, and lowering
it further over the puff's life thins the dots out: a fade, in one bit.

**A useful offscreen harness** creates its own canvas with
`preserveDrawingBuffer: true`, compiles the shader, sets `u_time` explicitly and
reads pixels back. `readPixels` returns zeros on a normally-composited canvas,
which is why the flag matters. If you build several programs on one context,
**`useProgram` before every draw** — uniforms otherwise land on whichever was
last bound.

**HMR wipes `window`.** The harness is convenient to hang off `window` while
iterating, but re-importing the asset module after an edit tears the page's
globals down with it and the next call dies on `__harness is not a function`.
Define it inside each call instead of trusting it to survive.

**`PX` is per-camera, not per-asset.** The retired `pen.tsx` moved the camera and comes out
at 230.5 px per world unit, so `PX` is 0.00434 there against the 0.00428 the
earlier assets use. Measure it by translating something a known distance and
counting the travel; do not inherit it.

**When the edge must BE a file, read the file.** The logo looks like one petal
turned six times and is not: a true sixfold copy matches 81% of it. Written
into a shader as edges it locked the page for the better part of a minute while
the compiler unrolled it. `profile.ts` measures the SVG once in JavaScript and
the prelude's `profile(angle)` reads it back as one texture lookup.

**Make one thing, not a frame with a thing in it.** The petals and the tunnel
behind them were each fine and never belonged together. In `vortex-loop` every
crown is the logo's wave again, so the mark is one body all the way in.

**A relief seen square on is a height field, not a scene.** Write the height
over the picture and light it from its slope (two more samples a pixel apart).
Scale the slope down hard (0.05 here): at full height every flank came out
dark and the petals read as holes.

**Build the reset into the symmetry.** The labyrinth is its own half turn, so
the second walker is the first one negated and they cannot arrive apart, and
every hedge can turn by whole half turns and land exactly where it began.
Nothing is corrected at the seam.

**Blue ground needs light and shade swapped, not just white ink.** Ink marks
shade, so white ink alone draws a negative, and a mark made of thin dark lines
(the pen) disappears. Invert the density when `u_onblue` is set.

**A tunnel is graded by the logarithm of its depth.** Rings evenly spaced in
depth crowd into mush by the middle of the frame. In log depth every ring is
the last one scaled, squares stay square, a steady turn is a true spiral, and a
ray's walk down the wall is a walk along one number, so blocks can stand out of
it with no distance field. Step finely (0.014): at 0.030 the blocks' long edges
came out saw-toothed.

**Keep relief away from an edge that means something.** Blocks standing at the
mouth were sliced open by it and hid the logo under grey. They start flat there
and grow with depth.

**Full density is not solid.** `Bayer8` in the prelude tops out above 1, so one
dot in sixteen stays empty at density 1. Every shaded mark was tuned with that
and it suits them; do not fix it. A mark that needs true black writes the ink
itself above 0.985.

**On Blue 600 the ink is white, and light is ink.** `surface="blue"` hands the
shader white and Blue 200 and sets `u_onblue`. Turn the tones over (lit parts
fill, depth empties) and leave the contour drawn, or the mark reads as a
photographic negative.

**Check a blue one on a production build, not only the dev server.** The build
shortens `#ffffff` to `#fff`. The host once read only six digits, so on the
website white ink came out blue (fixed 2026-12-28).

---

## 12. Open

- The lift tone is roughly one in eight inked pixels. Physically right —
  highlights are sparse — but if the duotone should read more evenly split, the
  lever is the `smoothstep` band in §4.
- Performance is measured at **16.6ms/frame with three assets** on a GTX 1650.
  Untested on integrated graphics; if it bites, cut march steps before DPR.
- No standalone `.html` per asset. It was considered and rejected: a static page
  cannot import the `.ts` source without a build, so it would mean a second copy
  of every shader, and two copies drift. `/prototype/states` is the preview.
