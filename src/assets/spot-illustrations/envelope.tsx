import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 3 · A SEALED ENVELOPE ARRIVES, AND IS NEVER OPENED.
 *
 * `Empty States: Copy Spec` #3, for Community Invites, Invited and
 * Notifications: the pages where something CAN arrive and nothing has yet.
 * The envelope drops onto the surface, gives one soft bounce, settles, and
 * then rocks gently on its edges with a rest between. The flap never lifts.
 * An opened envelope would say "here is your mail", which is the one thing
 * these pages cannot say.
 *
 * SATURATE, THEN LOOP A GESTURE, the same two clocks as `success-monument`.
 * The arrival happens once and its clock pins at the landing; the rock runs
 * forever on a second clock underneath it.
 *
 * SEEN FROM ABOVE AND BEHIND. A flat rectangle reads as a card, a tile or a
 * book until the flap shows, so the camera looks down on the BACK, where the
 * flap's V is. The V is CARVED, not laid on: a groove pools dark under the AO
 * while the paper either side stays lit, which is the only way this pipeline
 * draws a dark line on a lit face (`illustration.md` §11). The round seal at
 * the point is the one raised part, because "sealed" is the message and a
 * seal is the thing a viewer looks for.
 *
 * THE TILT IS TIED TO HEIGHT, SO NO CORNER CAN REACH THE FLOOR. On the way
 * down the envelope tips forward like paper, by an angle proportional to how
 * far above rest it is. Its lowest corner then sits at
 * (y - rest)(1 - HALF_D * TIP) above the floor, which is never negative while
 * TIP < 1 / HALF_D. Proven by the arithmetic, so no frame has to be checked.
 *
 * MEASURED in a 240 x 180 box over 60 s: 220 of 240 columns and 140 of 180
 * rows, margins 10 / 10 / 20 / 20, zero inked border pixels. It is wide, so the
 * width sets the zoom. The rock changes 838 and 949 pixels at its two peaks
 * and exactly zero between them, so the rest between gestures is real
 * stillness, not a drift too small to see.
 */
export const ENVELOPE = /* glsl */ `${PRELUDE}
const float HALF_W = 0.195;   /* across */
const float HALF_D = 0.128;   /* front to back: about the 1.5 of a letter */
const float HALF_T = 0.010;   /* thickness at the edges */
const float BULGE  = 0.030;   /* the letter inside, at the middle */
const float REST   = FLOORY + HALF_T;
const float DROP   = 0.150;   /* starts inside the frame: entrances are not exempt */
const float GRAV   = 2.10;
const float RELEASE = 0.25;
const float TIP    = 2.0;     /* rad per unit of height; must stay < 1 / HALF_D */
const float YAW    = 0.12;    /* just off square, so it has a near and a far edge */

const float SETTLE = 0.45;    /* stillness after landing, before the first rock */
const float BEAT   = 0.55;
const float ROCK   = 0.060;   /* rad: a nudge, not a wobble */
float gT;

/* Distance in the xz plane from p to the segment a-b. */
float seg(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

float envelope(vec3 q){
  /* PILLOWED, NOT FLAT. A flat face lit from above is uniformly bright, and
     uniformly bright dithers to almost nothing: the first build was a pale
     outline with no face. A letter inside lifts the middle, the face curves,
     and the light has a gradient to draw. It also says the thing the mark is
     for: something is in here. Half-thickness grows from HALF_T at the edges
     to HALF_T + BULGE in the middle; the bottom stays flat on the floor. */
  float fx = max(1.0 - (q.x * q.x) / (HALF_W * HALF_W), 0.0);
  float fz = max(1.0 - (q.z * q.z) / (HALF_D * HALF_D), 0.0);
  float bulge = BULGE * fx * fz;
  float top = HALF_T + bulge;
  /* x0.7: a field whose box changes size with position overestimates, and an
     overestimate is what lets the marcher step through a surface. */
  float d = 0.7 * sdRoundBox3(q - vec3(0.0, 0.5 * bulge, 0.0),
                              vec3(HALF_W, HALF_T + 0.5 * bulge, HALF_D), 0.006);

  /* The flap's edge: a V from the two far corners to a point just past the
     middle, carved 0.0045 into the top face wherever that face is. */
  vec2 apex = vec2(0.0, 0.030);
  float v = min(seg(q.xz, vec2(-HALF_W + 0.012, -HALF_D + 0.010), apex),
                seg(q.xz, vec2( HALF_W - 0.012, -HALF_D + 0.010), apex));
  float groove = max(v - 0.0045, (top - 0.0045) - q.y);
  d = max(d, -groove);

  /* The seal, sitting on the point of the V. */
  float seal = sdRoundCylY(q - vec3(apex.x, top + 0.003, apex.y), 0.005, 0.032, 0.003);
  return min(d, seal);
}

float map(vec3 p){
  /* ── the arrival, once ── */
  float landed;
  float lt = max(gT - RELEASE, 0.0);
  float y  = fallWithBounce(lt, REST + DROP, 0.0, GRAV, REST, landed);
  float tip = TIP * (y - REST);

  /* ── the rock, forever, on its own clock ──────────────────────────────────
     Two beats, one lifting each side, then four beats of rest. Each lift
     pivots on the edge that stays down, so the envelope rocks ON the surface
     rather than about its middle. Gated by clamp, not a branch: outside its
     window each sine is exactly zero, and at the beat boundary where the
     pivot changes sides the angle is zero, so the switch cannot be seen. */
  float rt   = max(lt - landed - SETTLE, 0.0);
  float beat = mod(rt, BEAT * 6.0) / BEAT;
  float up1  = sin(PI * clamp(beat, 0.0, 1.0));
  float up2  = sin(PI * clamp(beat - 1.0, 0.0, 1.0));
  float roll = ROCK * (up1 - up2);
  float pivotX = mix(-HALF_W, HALF_W, step(1.0, beat));

  vec3 q = rotY(YAW) * p;
  /* lift one edge about the other, on the floor */
  vec3 piv = vec3(pivotX, FLOORY, 0.0);
  q = rotZ(roll) * (q - piv) + piv;
  /* the fall, and the paper's tip toward the viewer on the way down */
  q -= vec3(0.0, y, 0.0);
  q = rotX(-tip) * q;
  return envelope(q);
}

void main(){
  gT = u_time;
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.62, 1.05);
  vec3 ta = vec3(0.012, -0.180, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.57);

  float t = 0.0;
  bool hit = false;
  for(int i = 0; i < 80; i++){
    float d = map(ro + rd * t);
    if(d < 0.0010){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }
  gl_FragColor = inkFrom(shadeDensity(ro + rd * t, rd));
}
`;

/**
 * A sealed envelope lands, settles and rocks gently. Something can arrive
 * here; nothing has yet.
 */
export function Envelope(props: SpotProps) {
  return <SpotIllustration source={ENVELOPE} width={240} still={3.0} {...props} />;
}

export const ENVELOPE_SOURCE = ENVELOPE;
