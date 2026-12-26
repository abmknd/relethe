import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/orbit.webp';

/**
 * 2 · ENGINE AT WORK. A small body runs a tilted ring around a turning centre.
 *
 * `Empty States: Copy Spec` #2, for Feed, Suggested, Insights and Signal log:
 * the pages where nothing is missing, the engine simply has not finished with
 * your data yet. So the mark must read as WORKING, never as stuck and never as
 * a spinner. Steady and unhurried, and nothing in it ever arrives.
 *
 * NEVER LOOPS. There is no event, so there is no seam: every position is a
 * plain function of the global clock and the motion carries on forever. The
 * two speeds are deliberately not in a simple ratio, so the bead and the
 * grooves do not line up into a visible repeat.
 *
 * THE CENTRE HAS TO SHOW THAT IT TURNS. A smooth sphere turning about its own
 * axis renders identically every frame, so the turn would be invisible. Its
 * meridians are CARVED: the AO radii pool dark in a groove of this size while
 * the land between stays lit, which is the one way this pipeline puts a dark
 * line on a lit face (`illustration.md` §11, "carve, do not add").
 *
 * THE BEAD MUST NEVER TOUCH THE CENTRE ON SCREEN. The first proportions
 * (centre 0.125, ring 0.265, tilt 0.34) let the bead's contour run into the
 * centre's lower edge as it came round the front, which read as one lumpy
 * object. Measured by rendering the two alone and taking the nearest pixels
 * between them while the bead is in front: now 11.2px at 180 tall, never
 * less. Behind the centre it is simply hidden, which is what a far side does.
 *
 * ONE TILT FOR THE WHOLE SYSTEM. The ring is the body's own equator and both
 * share a single rotation, so it reads as one machine rather than a ball with
 * a hoop floating near it. The bead sits ON the ring, threaded by its tube.
 */
export const ORBIT = /* glsl */ `${PRELUDE}
float gT;

const float BODY_R  = 0.110;   /* the centre; 0.125 let the bead touch it */
const float RING_R  = 0.300;   /* the orbit, measured from the centre */
const float TUBE_R  = 0.0095;  /* the ring's tube: about 4px across at 180 */
const float BEAD_R  = 0.042;   /* the orbiting body */
const float GROOVES = 8.0;     /* carved meridians on the centre */
const float SPIN    = 0.32;    /* the centre's turn, rad/s */
const float RUN     = 0.71;    /* the bead's orbit, rad/s: not a multiple of SPIN */

mat3 tilt(){ return rotX(0.44) * rotZ(0.42); }

float body(vec3 q){
  float s = sdSphere(q, BODY_R);
  /* Angular repetition about the axis: each point measured from its nearest
     meridian plane. The carve is that slab, limited to a shell 0.011 deep. */
  float sector = 2.0 * PI / GROOVES;
  float a  = atan(q.z, q.x) + SPIN * gT;
  float al = mod(a + 0.5 * sector, sector) - 0.5 * sector;
  float side = length(q.xz) * sin(al);
  float groove = max(abs(side) - 0.0055, (BODY_R - 0.011) - length(q));
  return max(s, -groove);
}

float map(vec3 p){
  vec3 q = tilt() * p;
  float d = body(q);
  d = min(d, sdTorusY(q, RING_R, TUBE_R));
  float th = RUN * gT;
  d = min(d, sdSphere(q - vec3(RING_R * cos(th), 0.0, RING_R * sin(th)), BEAD_R));
  return d;
}

void main(){
  gT = u_time;
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.26, 1.60);
  /* Solved, not judged: the union of ink over 40s of motion is 160 rows of
     180 with ZERO inked border pixels, margins 9 / 9 / 10 / 9. */
  vec3 ta = vec3(0.013, -0.030, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.909);

  float t = 0.0;
  bool hit = false;
  for(int i = 0; i < 90; i++){
    float d = map(ro + rd * t);
    if(d < 0.0012){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }
  gl_FragColor = inkFrom(shadeDensity(ro + rd * t, rd));
}
`;

/**
 * A bead runs a tilted ring around a turning, grooved centre. The engine is
 * working on this; nothing is stuck.
 *
 * NATURAL BOX 230x180. The ring is the widest thing in it, and the width is
 * what leaves it about nine pixels of air at either end.
 */
export function Orbit(props: SpotProps) {
  return <SpotIllustration source={ORBIT} width={230} still={1.1} poster={poster} {...props} />;
}

export const ORBIT_SOURCE = ORBIT;
