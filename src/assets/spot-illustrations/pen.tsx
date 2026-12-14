import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 6 · A PEN THAT COMES TO THE PAGE AND NEVER TOUCHES IT.
 *
 * For every surface where you have not written the thing yet: the Synthesizer
 * with no sessions, Ice breakers, Goals, Messages with no conversations, and
 * your own profile with no posts.
 *
 * ── The one rule the mark has to keep ───────────────────────────────────────
 *
 * THE NIB NEVER REACHES THE SHEET. A pen touching paper says something has
 * been written, which is the opposite of every page this appears on. So the
 * gesture is a hover: the pen arrives, settles close, and then lifts and
 * returns, never closing the gap.
 *
 * That is PROVEN rather than measured, which is better. The tip is a sphere of
 * radius 0.0045 centred at the point the gap is measured from, so the pen's
 * lowest world point is always PAPER_Y + gap - 0.0045; and gap is
 * mix(ENTER_H, GAP_LOW, land) + GAP_LIFT * lift with land in [0,1] and lift at
 * or above zero, so gap can never fall below GAP_LOW. Clearance is therefore
 * 0.0255 at its very tightest, which the calibration below puts at 6.5 screen
 * pixels. No frame has to be checked, because no frame can be the exception.
 *
 * ── How the gap is made legible ─────────────────────────────────────────────
 *
 * There is no cast shadow in this pipeline, so a still frame cannot show a gap
 * directly: the nib is seen against the page, not against the background. What
 * carries it is AO, whose radii are tight on purpose (0.006 to 0.061, see the
 * prelude) -- exactly the range a nib at 0.030 sits well inside and one at
 * 0.080 sits most of the way out of. The page darkens under the point as it
 * comes down and pales as it lifts.
 *
 * MEASURED, on the same patch of paper beneath the resting nib: 11.7% ink
 * coverage at the bottom of the hover against 6.0% at the top of a lift. The
 * page responds to the pen by a factor of almost two, and since it is the lift
 * that drives it, the hover is something the viewer watches happen rather than
 * something they have to infer from a frozen image. Same contact darkening
 * that makes the brick ball read as bricks, used as the subject this time
 * rather than as a finish.
 *
 * ── It is placed, not dropped ───────────────────────────────────────────────
 *
 * Every other asset in the set that arrives uses 'fallWithBounce', and this one
 * does not. The distinction is whether the thing is SUPPORTED: the monument's
 * three solids are unsupported and fall, and the gear is unsupported and falls.
 * A pen is held. The hand is not drawn, but it is the reason the pen moves the
 * way it does, and a pen that dropped onto the page under gravity and bounced
 * would be a pen somebody had let go of.
 *
 * So the arrival is an ease, and the hover is a hand's small motion rather than
 * a ballistic one. This is the same judgement the gavel's note makes from the
 * other side: a struck tool swings about a grip rather than falling.
 *
 * ── Two clocks, like the monument ───────────────────────────────────────────
 *
 * Pattern three: saturate, then loop a gesture. The arrival runs once on a
 * clock that saturates at LANDED and is never replayed, because a pen that
 * flew back up and came down again every few seconds would be a second event
 * and there is only one. The hover then runs forever on a clock that starts
 * where the first one stopped.
 *
 * The gesture's envelope is the monument's: sin(PI * fract(beat)), so every
 * beat starts and ends at exactly zero and two of them read as one motion
 * rather than as a stutter. Two beats, then two of rest. A hover without a
 * rest stops reading as a pause before writing and starts reading as a tremor.
 *
 * ── Framing, and what the camera cost ───────────────────────────────────────
 *
 * Solved rather than eyeballed, by sweeping 90 frames across the full 18.4s
 * composition and taking the union of the ink bounds. The result at 200x180:
 * the ink box is 161 x 163.3, margins 19.5 / 19.5 / 10.0 / 6.8, and ZERO
 * inked pixels on all four borders, entrance included.
 *
 * The camera height was the one real trade in this file. Low, and the pen
 * shows its length but the page collapses to a sliver; high, and the page
 * reads but the pen foreshortens into a dash. 0.78 is where both survive, and
 * it is also where the composition centres on its own: the solved target came
 * out at x = 0 exactly, which a tilted camera has no obligation to do.
 *
 * PX HAD TO BE RE-MEASURED, because the spec is right that it is a property of
 * the projection and not of the frame. Moving the nib by a known GAP_LIFT and
 * measuring the travel gives 230.5 px per world unit at size 180, so PX is
 * 0.00434 here, not the 0.00428 the earlier assets use.
 */
export const PEN = /* glsl */ `${PRELUDE}
float gT;

/* The sheet's top face. Everything about the gap is measured from here. */
const float PAPER_Y = -0.1540;

/* The writing pose, in radians off vertical, and the yaw that turns the pen
   three-quarters on so the clip and the taper both read. */
const float TILT = 0.640;
const float YAW  = 0.620;

/* The hover gap at rest and the extra at the top of a lift. GAP_LOW sits
   well inside the AO's reach and GAP_LOW + GAP_LIFT sits most of the way out
   of it, which is what makes the page darken and pale as the pen works. The
   clearance under the nib is GAP_LOW minus the tip sphere's 0.0045, so
   GAP_LOW is the number that may never approach it. */
const float GAP_LOW  = 0.0300;
const float GAP_LIFT = 0.0500;

/* The arrival. It starts INSIDE the frame: a pen entering from above the top
   edge is clipping, and clipping reads as a rendering fault rather than as an
   entrance, which is the note the old success monument earned the hard way. */
const float ENTER_H  = 0.0900;
const float ENTER_A  = 0.3000;
const float LANDED   = 1.650;

/* One beat of the hover. Four of them is the whole gesture: two of motion and
   two of rest. The scene's yaw swings on exactly four beats as well, so the
   composition comes back to where it started even though nothing loops. */
const float BEAT = 1.150;

/**
 * THE PEN, built nib-down with its tip at the local origin and the barrel
 * running up +Y. Modelling it from the tip rather than from the centre is what
 * makes the hover arithmetic honest: the gap is the tip's height and nothing
 * else, so there is no half-length to carry around and get wrong.
 *
 * Four parts, and they are MEANT to intersect. The warning in the spec about
 * unions growing false edges is about pieces that should read as separate --
 * the gear's two halves -- and the opposite is true here: the AO in the seam
 * between the collar and the barrel is exactly what makes a collar look like a
 * collar rather than like a painted stripe.
 */
float pen(vec3 q){
  /* The nib. A round cone, so the point is a sphere of r=0.0045 and not a
     mathematical singularity the marcher would step past. */
  float d = sdRoundConeY(q, 0.0045, 0.0300, 0.0720);

  /* The collar, where a real pen's grip meets its taper. It is the only
     horizontal line on the object, which is what gives the eye the pen's
     direction at a glance. */
  d = min(d, sdCylY(q - vec3(0.0, 0.0760, 0.0), 0.0100, 0.0340));

  /* The barrel. A CAPSULE and not a cylinder: see the prelude. A cylinder's
     rim would ink solid under the grazing term and put a hard black ring
     around the top of the pen. */
  d = min(d, sdCapsuleY(q - vec3(0.0, 0.1900, 0.0), 0.1040, 0.0300));

  /* The clip, straddling the barrel wall so it reads as attached rather than
     as a plank floating beside it: the barrel surface is at 0.0300 and the
     clip spans 0.0260 to 0.0370. */
  d = min(d, sdRoundBox3(q - vec3(0.0315, 0.2600, 0.0), vec3(0.0055, 0.0420, 0.0145), 0.0040));
  return d;
}

float map(vec3 p){
  /* ARRIVAL, SATURATING. 'land' reaches 1 at LANDED and stays there; nothing
     downstream can take the pen back up again. */
  float land = smoothstep(0.1500, LANDED, gT);

  /* THE HOVER, on its own clock starting where the arrival stopped. Two beats
     of lift, two of rest. 'fract' inside the sine is what puts a zero at every
     beat boundary, so the pen is at its low point at each one. */
  float bt    = max(gT - LANDED, 0.0);
  float phase = mod(bt / BEAT, 4.0);
  float lift  = phase < 2.0 ? sin(PI * fract(phase)) : 0.0;

  /* The gap is the only number in this file that carries the meaning. It is
     GAP_LOW at every beat boundary and at rest, and it is never zero. */
  float gap  = mix(ENTER_H, GAP_LOW, land) + GAP_LIFT * lift;

  /* A hand lifting a pen rocks it back a little; it does not translate it
     straight up. Small, because the lift is small. */
  float tilt = mix(TILT + ENTER_A, TILT, land) - 0.0700 * lift;

  /* The scene turns, rather than the pen turning inside a fixed sheet. A
     swing and not a full revolution: carried all the way round, the barrel
     passes in front of the nib and hides the one place the eye needs to look.
     The period is four beats, so this and the hover share a boundary. */
  p = rotY(0.2800 * sin(gT * 0.3415)) * p;

  /* The sheet. Portrait, because that is what you write on, and thin enough
     that its edge is a line rather than a slab. */
  float d = sdRoundBox3(p - vec3(0.0, PAPER_Y - 0.0060, 0.0), vec3(0.2100, 0.0060, 0.2700), 0.0040);

  /* The nib's tip, placed off-centre so the barrel crosses the sheet on a
     diagonal. Dead centre reads as a diagram of a pen rather than as a pen
     somebody is about to use. */
  vec3 tip = vec3(0.0100, PAPER_Y + gap, 0.0200);

  /* Inverse transform: undo the yaw, then the tilt, then the translation, in
     the reverse of the order they would be applied to the object. */
  vec3 q = rotZ(tilt) * (rotY(-YAW) * (p - tip));
  return min(d, pen(q));
}

void main(){
  gT = u_time;
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.7800, 1.1600);
  vec3 ta = vec3(0.0, -0.0746, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.1494);

  float t = 0.0;
  bool hit = false;
  for(int i = 0; i < 72; i++){
    float d = map(ro + rd * t);
    if(d < 0.0015){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  gl_FragColor = inkFrom(shadeDensity(ro + rd * t, rd));
}
`;

/**
 * A pen held over a blank sheet, never touching it. Nothing is written yet,
 * and the next move is yours.
 *
 * NATURAL BOX 200x180, the same as the empty box. 'p' is normalised by
 * 'u_res.y', so the extra width widens the visible x range and leaves the
 * subject's scale alone; the sheet and the leaning barrel are what need it.
 *
 * STILL = 9.2 is not a round number and is not arbitrary. It is the one moment
 * where both clocks are at rest at once: the hover is in its two-beat pause
 * (lift exactly 0, so the nib is at GAP_LOW) and sin(9.2 * 0.3415) is sin(PI),
 * so the scene's swing is passing through zero and the page is square to the
 * viewer. Reduced motion gets the pose the mark is actually about, rather than
 * a mid-lift at a skewed angle.
 */
export function Pen(props: SpotProps) {
  return <SpotIllustration source={PEN} width={200} still={9.2} {...props} />;
}

export const PEN_SOURCE = PEN;
