import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 4 · THE SAME ENVELOPE, LEAVING. IT DOES NOT COME BACK.
 *
 * `Empty States: Copy Spec` #4, the counterpart to #3: sealed, same body,
 * opposite vector. It rests on the surface for a moment, lifts with its
 * leading edge up, then travels away from the viewer, rising and shrinking
 * until there is nothing left to draw.
 *
 * NEVER LOOPS. An invite that comes back is an invite that bounced, so the
 * last frame is an empty canvas and it stays empty. That is the one mark in
 * the set that ends on nothing, which is why `still` (reduced motion) is a
 * frame in flight rather than the end state: the still has to show the
 * picture, and the end state has none.
 *
 * THE SAME OBJECT BY CONSTRUCTION. `sdEnvelope` lives in the prelude and both
 * marks call it, with #3's camera, yaw and rest pose, so a viewer who has seen
 * one arrive recognises this one leaving. Moving it there changed #3 by zero
 * pixels (hashed before and after).
 *
 * SHRINKING IS SCALE, NOT DISTANCE. Perspective alone would need it to fly
 * hundreds of units to reach one pixel, far past what the marcher can reach,
 * so it travels a short way and the body scales down underneath that. The
 * field is scaled back by the same factor, which keeps it a true distance.
 *
 * GOING AWAY IS ALSO GOING UP. The camera looks down, so every unit it travels
 * away climbs the frame: at 0.90 it left through the top edge, at 0.45 it
 * still grazed it. At 0.22 the vanishing point sits a quarter of the way down.
 *
 * MEASURED in a 240 x 180 box, 0 to 4 s at 100 frames a second: 205 of 240
 * columns and 139 of 180 rows, margins 16 / 19 / 21 / 20, zero inked border
 * pixels. Ink falls from 2026 pixels at rest to none at 2.44 s and stays
 * there. Under about 20 pixels the dither resolves the speck a little
 * differently frame to frame (at most +6), which reads as a speck winking
 * out, not as a flicker.
 */
export const ENVELOPE_SENT = /* glsl */ `${PRELUDE}
const float REST  = FLOORY + ENV_T;
const float YAW   = 0.12;     /* #3's, so the two are the same object */

const float WAIT  = 0.45;     /* at rest first: it has to be seen to be here */
const float LIFT  = 0.40;     /* off the surface, leading edge up */
const float AWAY  = 1.70;     /* the flight, accelerating */
const float PITCH = 0.30;     /* rad, leading edge up at the top of the lift */
const float RISE  = 0.05;     /* how far it climbs over the flight */
const float TRAVEL = 0.22;    /* how far it goes, away from the viewer */
float gT;

float map(vec3 p){
  /* ONE CLOCK, AND IT ONLY RUNS FORWARD. Both phases are clamped, so past
     the end every value is pinned and the scene is empty for good. */
  float lift = smoothstep(0.0, 1.0, clamp((gT - WAIT) / LIFT, 0.0, 1.0));
  float u    = clamp((gT - WAIT - LIFT) / AWAY, 0.0, 1.0);
  float fly  = u * u;                           /* accelerating away */
  float s    = pow(1.0 - u, 1.4);              /* scale, to nothing */
  if(s < 0.02) return 1.0;                      /* gone: nothing to hit */

  vec3 q = rotY(YAW) * p;
  q -= vec3(0.0, REST + 0.045 * lift + RISE * fly, -TRAVEL * fly);
  /* Leading edge up: the far edge (-z) is the one it travels toward, and it
     rises first, like paper taking off rather than a box being lifted. */
  q = rotX(PITCH * lift) * q;
  return sdEnvelope(q / s) * s;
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
 * The sealed envelope lifts off and travels away until it is gone. Sent, and
 * not coming back.
 */
export function EnvelopeSent(props: SpotProps) {
  return <SpotIllustration source={ENVELOPE_SENT} width={240} still={1.4} {...props} />;
}

export const ENVELOPE_SENT_SOURCE = ENVELOPE_SENT;
