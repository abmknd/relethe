import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 4 · A FLYING FAIRY TOY THAT BURSTS INTO CONFETTI, AND COMES BACK.
 *
 * The success mark, replacing the monument that stacked itself. A small doll
 * in the shape of the hovering fairy toys: hair up in a bun, arms raised, a
 * bell skirt, legs together to a point, and a four-blade wing rotor round
 * her waist that never stops turning. That rotor is the toy's whole trick and
 * it is the one clock here that runs on its own.
 *
 * THE MOMENT, every 5.0 s:
 *
 *   0.00 to 0.70   hovering, bobbing on the rotor
 *   0.70 to 1.30   lifts
 *   1.30 to 1.90   BURSTS: she shrinks to nothing about her waist while
 *                  eighteen pieces of confetti grow out of points on her and
 *                  fly outward, tumbling
 *   1.90 to 2.20   the confetti hangs
 *   2.20 to 2.90   COALESCES: every piece runs its own path in reverse, so it
 *                  goes back to exactly where it came from, and she grows
 *                  back out of them
 *   2.90 to 3.50   settles back to the hover height
 *   3.50 to 5.00   hovering, and the rotor never stopped
 *
 * ONE NUMBER, b, IS THE BURST. Every piece's position, spin and size, and her
 * own scale, are pure functions of it, so coalescing is the burst played
 * backwards for free and cannot drift from it: the reversal the ping-pong
 * marks use, applied to one beat instead of the whole clock.
 *
 * At b = 0 the confetti has no size and sits inside her, so the hover frames
 * are her alone and every one of them is exactly the same apart from the
 * rotor and the bob.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const FAIRY = /* glsl */ `${PRELUDE}
const float CYCLE  = 5.00;
const float SPIN   = 6.2832;    /* rad a second: one turn of the rotor */
const float BOB_HZ = 2.40;
const float BOB    = 0.008;
const float LIFT   = 0.060;
const int   NCONF  = 18;
const float SPREAD = 0.250;     /* how far the confetti flies */

float gT, gB, gS, gY, gRot;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

/* THE WING ROTOR: four petal blades round the waist, pitched like a
   propeller, folded into one sector by angle so one blade does all four. */
float rotor(vec3 p){
  float a = atan(p.z, p.x) + gRot;
  float sector = 1.5708;
  a = mod(a + 0.5 * sector, sector) - 0.5 * sector;
  float r = length(p.xz);
  vec3 b = vec3(r * cos(a), p.y, r * sin(a));
  b -= vec3(0.112, 0.0, 0.0);
  b = rotX(0.30) * b;                       /* the blade pitch */
  /* a petal: long along the radius, wide across it, thin, rounder at the tip */
  float k0 = length(b / vec3(0.092, 0.010, 0.050));
  float k1 = length(b / (vec3(0.092, 0.010, 0.050) * vec3(0.092, 0.010, 0.050)));
  return k0 * (k0 - 1.0) / k1;
}

/* iq's capped cone: radius r1 at y = -h, r2 at y = +h. A frustum with a
   true flat hem, where a round cone's spherical caps made the skirt a bulb. */
float sdCappedCone(vec3 p, float h, float r1, float r2){
  vec2 q  = vec2(length(p.xz), p.y);
  vec2 k1 = vec2(r2, h);
  vec2 k2 = vec2(r2 - r1, 2.0 * h);
  vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
  vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot(k2, k2), 0.0, 1.0);
  float sg = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return sg * sqrt(min(dot(ca, ca), dot(cb, cb)));
}

/* THE FAIRY, waist at the origin. */
float fairy(vec3 p){
  /* bell skirt, flaring from the waist, and a bodice above it */
  float d = sdCappedCone(p - vec3(0.0, -0.050, 0.0), 0.040, 0.078, 0.028) - 0.007;
  d = smin(d, sdCapsuleY(p - vec3(0.0, 0.045, 0.0), 0.040, 0.030), 0.015);
  /* the rotor hub: a band at the waist */
  d = min(d, sdTorusY(p - vec3(0.0, 0.004, 0.0), 0.038, 0.009));

  /* head, neck, and hair: a cap over the back of the head and a bun on top */
  d = smin(d, sdCapsuleY(p - vec3(0.0, 0.104, 0.0), 0.010, 0.014), 0.010);
  float head = sdSphere(p - vec3(0.0, 0.165, 0.008), 0.056);
  /* Hair as its own mass set back over the crown, unioned with a plain min
     so the hairline is a crease the AO finds. A plane cut off the face read
     as a visor across the eyes. */
  float hair = sdSphere(p - vec3(0.0, 0.184, -0.022), 0.058);
  hair = smin(hair, sdSphere(p - vec3(0.0, 0.250, -0.030), 0.031), 0.012);   /* the bun */
  d = smin(d, min(head, hair), 0.006);

  /* arms raised up and out, a V */
  vec3 m = vec3(abs(p.x), p.y, p.z);
  vec3 pa = m - vec3(0.026, 0.074, 0.0), ba = vec3(0.110, 0.070, 0.010);
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  d = smin(d, length(pa - ba * h) - 0.011, 0.010);

  /* legs together, tapering to a pointed foot */
  vec3 l = p - vec3(0.0, -0.255, 0.0);
  d = smin(d, sdRoundConeY(l, 0.009, 0.024, 0.160), 0.010);

  return min(d, rotor(p));
}

/* One piece of confetti: a small flat card. */
float confetti(vec3 p, int i){
  float fi = float(i);
  /* where on her it comes from, and which way it flies */
  vec3 anchor = vec3(0.060 * sin(fi * 2.40), -0.200 + 0.400 * fract(fi * 0.618), 0.030 * cos(fi * 1.70));
  /* RADIAL, round her on the golden angle so no two neighbours go the same
     way, from a little below level to well up: a burst, not a column. */
  float az = fi * 2.39996;
  float el = mix(-0.45, 0.95, hash1(fi + 7.0));
  vec3 dir = vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el));
  float out1 = 1.0 - (1.0 - gB) * (1.0 - gB);          /* fast out, slowing */
  vec3 c = anchor + dir * SPREAD * (0.65 + 0.35 * hash1(fi + 11.0)) * out1
         - vec3(0.0, 0.030 * gB * gB, 0.0);           /* and drifting down a little */
  float size = smoothstep(0.0, 0.30, gB);
  if(size <= 0.0) return 1.0;
  vec3 q = p - c;
  q = rotX(gB * (5.0 + 6.0 * hash1(fi + 5.0))) * rotZ(gB * (4.0 + 7.0 * hash1(fi + 9.0)) + fi) * q;
  return sdRoundBox3(q / size, vec3(0.026, 0.016, 0.0040), 0.002) * size;
}

float map(vec3 p){
  vec3 w = p - vec3(0.0, gY, 0.0);
  float d = 1.0;
  if(gS > 0.0) d = fairy(w / gS) * gS;
  if(gB > 0.0){
    for(int i = 0; i < NCONF; i++) d = min(d, confetti(w, i));
  }
  return d;
}

void main(){
  gT = u_time;
  float s = mod(gT, CYCLE);
  gRot = SPIN * gT;

  /* the burst, one number: out over 1.30 to 1.90, held, back over 2.20 to 2.90 */
  gB = smoothstep(1.30, 1.90, s) - smoothstep(2.20, 2.90, s);
  /* she is gone by b = 0.3 and back from it: shrunk about her waist */
  gS = 1.0 - smoothstep(0.0, 0.30, gB);

  float lift = smoothstep(0.70, 1.30, s) - smoothstep(2.90, 3.50, s);
  gY = LIFT * lift + BOB * sin(2.0 * PI * BOB_HZ * gT);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.42, 1.50);
  vec3 ta = vec3(0.0, 0.056, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.20);

  float t = 1.0;
  bool hit = false;
  for(int i = 0; i < 96; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 2.6) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }
  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  /* THE FACE IS AUTHORED. Under a camera this high the lower half of the
     head falls into shadow and read as a visor across the eyes. On the front
     of the head the density is written instead: pale skin, two solid eyes,
     and the contour left alone. */
  if(gS > 0.5){
    vec3 f = (pos - vec3(0.0, gY, 0.0)) / gS;
    vec3 hc = f - vec3(0.0, 0.165, 0.008);
    if(abs(length(hc) - 0.056) < 0.004 && hc.z > 0.032){
      vec2 e = vec2(abs(f.x) - 0.021, f.y - 0.160);
      dens = length(e * vec2(1.0, 0.8)) < 0.0095 ? 1.0 : 0.20;
    }
  }
  /* CONFETTI IS TWO COLOURS. Every other piece is inked solid, so the cloud
     reads as confetti and not as one material in pieces. */
  if(gB > 0.0){
    vec3 w = pos - vec3(0.0, gY, 0.0);
    for(int i = 0; i < NCONF; i += 2){
      if(confetti(w, i) < 0.0020){ dens = max(dens, 0.92); break; }
    }
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A flying fairy toy, hovering on her wing rotor, who bursts into confetti and
 * pulls herself back together. Done.
 */
export function SuccessFairy(props: SpotProps) {
  return <SpotIllustration source={FAIRY} width={220} still={0.35} {...props} />;
}

export const FAIRY_SOURCE = FAIRY;
