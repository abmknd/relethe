import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 3 · CARRIER BIRD. READY TO GO, WAITING ON YOU.
 *
 * `Empty States: Copy Spec` #3, rethought. The sealed envelope sat on the
 * floor and did nothing, which is what an empty Invited page already says.
 * This says what the page is FOR: a wind-up carrier pigeon on its pedestal,
 * an undelivered scroll strapped to its back, looking down the route it would
 * fly. The invite is ready; the user has not sent it.
 *
 * A TOY, LIKE THE TRAIN. Pedestal, perch bar, a wind-up key in its back and
 * wings that are separate plates set into carved pockets, so it has the same
 * stamped-tin charm as #4 and every part is a bold, closed form that holds a
 * contour through the dither. Nothing thinner than about seven pixels.
 *
 * SATURATE, THEN LOOP A GESTURE. It drops onto the perch once with one soft
 * bounce and that clock pins. A second clock then runs a 4.2 s gesture:
 *
 *   0.00 to 0.80   the head turns to the right edge, holds, comes back
 *   0.90 to 2.00   ALMOST TAKES OFF: a crouch, wings open and beat three
 *                  times, it leans in and hops clear of the bar, comes back
 *                  down onto it with a second little crouch, wings fold
 *   2.00 to 4.20   nothing moves at all
 *
 * Every term is an envelope that is exactly zero outside its window, so the
 * rest is truly still. The hop is lower than the arrival drop, so whatever
 * the drop fits, the hop fits. The rest is longer than the gesture on
 * purpose: ready to go, still waiting on you.
 *
 * THE SCROLL IS THE INVITE, SO IT IS DRAWN TO BE SEEN. It runs lengthwise
 * along the back, where it adds to the silhouette instead of hiding behind
 * the head, and it is the second authored density: pale parchment tied with one
 * dark ribbon round the middle, so it reads as a rolled message at a glance
 * whatever the light is doing to the body under it.
 *
 * THE EYES ARE AUTHORED, the cat's technique: after the march the hit point
 * is mapped back into head space and, on the front of an eyeball, the density
 * is written: a dark iris with one hard catchlight.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const CARRIER_BIRD = /* glsl */ `${PRELUDE}
const float BAR_Y   = 0.135;    /* perch bar axis */
const float BAR_R   = 0.017;
const vec3  FEET    = vec3(0.0, 0.152, 0.0);   /* top of the bar: the rock pivots here */
const float YAW     = -0.50;    /* turned toward the viewer, beak to the right */

const float DROP    = 0.080;    /* starts inside the frame: 0.14 put the crown through the top edge */
const float GRAV    = 2.10;
const float RELEASE = 0.15;
const float SETTLE  = 0.68;     /* stillness after landing, before the first gesture */
const float CYCLE   = 4.20;
const float LOOK    = -0.75;    /* rad, the head to the exit edge */
const float SPREAD  = 0.62;     /* rad, wings open about their shoulders */
const float BEATAMP = 0.38;     /* rad, each wingbeat either side of open */
const float HOP     = 0.055;    /* clear of the bar, and lower than DROP */
const float CROUCH  = 0.009;
const float LEAN    = 0.14;     /* rad, into the take-off, about the feet */

/* THE SCROLL, lengthwise on the back */
const vec3  SCROLL  = vec3(-0.052, 0.378, 0.0);  /* high, on a saddle: it must clear the back's outline */
const float SCR_L   = 0.054;    /* half length */
const float SCR_R   = 0.034;
const float BAND_W  = 0.010;
const float SCR_YAW = 0.50;     /* undoes the body's turn: the scroll lies square to the viewer */    /* half width of the one ribbon */

const vec3  NECK    = vec3(0.075, 0.0, 0.0);   /* the head turns about this vertical */
const vec3  HEAD    = vec3(0.095, 0.385, 0.0);
const float HEAD_R  = 0.056;
const vec3  EYE     = vec3(0.022, 0.014, 0.043);   /* from the head centre */
const float EYE_R   = 0.0135;

const vec3  WING_C  = vec3(-0.020, 0.252, 0.078);
const vec3  WING_R  = vec3(0.088, 0.048, 0.016);
const vec3  HINGE   = vec3(0.045, 0.285, 0.064);
const float WING_A  = 0.22;     /* rad, the wing's slope down toward the tail */

float gT, gY, gLook, gFlap, gRock;
mat3 gYaw;

/* iq's ellipsoid bound: not exact, close enough near the surface. */
float sdEll(vec3 p, vec3 r){
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* THE PEDESTAL: a heavy bevelled drum, a narrower lip, two posts and the bar.
   In the bird's yawed space so the bar always runs under its feet. */
float pedestal(vec3 p){
  float d = sdRoundCylY(p - vec3(0.0, 0.048, 0.0), 0.048, 0.150, 0.012);
  d = min(d, sdRoundCylY(p - vec3(0.0, 0.105, 0.0), 0.010, 0.122, 0.006));
  vec3 b = vec3(p.x, p.y - BAR_Y, p.z);
  d = min(d, sdCapsuleY(vec3(b.x, b.z, b.y), 0.100, BAR_R));
  d = min(d, sdRoundCylY(vec3(p.x, p.y - 0.122, abs(p.z) - 0.075), 0.012, 0.011, 0.003));
  return d;
}

/* Head space: the turn about the neck, then centred on the head. */
vec3 headSpace(vec3 q){
  return rotY(gLook) * (q - NECK) + NECK - HEAD;
}

float headSDF(vec3 h){
  float d = sdSphere(h, HEAD_R);
  vec3 e = vec3(h.x, h.y, abs(h.z)) - EYE;
  d = max(d, -(length(e) - 0.0175));          /* socket, carved first */
  d = min(d, length(e) - EYE_R);              /* then the eyeball, convex in it */
  vec3 b = h - vec3(0.040, -0.006, 0.0);
  d = smin(d, sdRoundConeY(vec3(b.y, b.x, b.z), 0.019, 0.006, 0.050), 0.008);  /* beak along +x */
  return d;
}

vec3 scrollSpace(vec3 q){ return rotY(SCR_YAW) * (q - SCROLL); }
float scrollSDF(vec3 q){
  vec3 s = scrollSpace(q);
  return sdRoundCylY(vec3(s.y, s.x, s.z), SCR_L, SCR_R, 0.007);
}
float bandSDF(vec3 q){
  vec3 s = scrollSpace(q);
  /* one ribbon round the middle: a flat ring standing just proud */
  vec2 r = vec2(length(s.yz) - SCR_R - 0.002, abs(s.x) - BAND_W + 0.003);
  return min(max(r.x, r.y), 0.0) + length(max(r, 0.0)) - 0.003;
}

float bird(vec3 q){
  /* torso, pitched breast-up, blended into a thicker chest */
  vec3 b = rotZ(-0.12) * (q - vec3(-0.005, 0.248, 0.0));
  float d = smin(sdEll(b, vec3(0.115, 0.082, 0.078)),
                 sdSphere(q - vec3(0.055, 0.290, 0.0), 0.066), 0.040);

  /* wings: a pocket carved at the rest pose, then the plate inside it,
     turned out about its shoulder by the ruffle. The gap is the groove. */
  vec3 c = vec3(q.x, q.y, abs(q.z));
  float pocket = sdEll(rotZ(WING_A) * (c - WING_C), WING_R) - 0.006;
  d = max(d, -pocket);
  vec3 w = rotX(-gFlap) * (c - HINGE) + HINGE;
  float wing = sdEll(rotZ(WING_A) * (w - WING_C), WING_R);

  /* tail: a flat wedge back and up, fanning wider toward its end */
  vec3 t = rotZ(-0.70) * (q - vec3(-0.095, 0.268, 0.0));
  float fan = 1.0 + 0.6 * clamp(-t.x / 0.10, 0.0, 1.0);
  float tail = 0.7 * sdRoundBox3(vec3(t.x + 0.050, t.y, t.z / fan), vec3(0.052, 0.012, 0.032), 0.009);
  d = smin(d, tail, 0.020);

  /* head and neck */
  d = smin(d, headSDF(headSpace(q)), 0.035);
  d = min(d, wing);

  /* feet: a toe along the bar and one curled over its front, each side */
  vec3 f = vec3(q.x, q.y, abs(q.z) - 0.032);
  float feet = seg(f, vec3(-0.028, 0.157, 0.0), vec3(0.020, 0.157, 0.0), 0.0105);
  feet = min(feet, seg(f, vec3(0.020, 0.157, 0.0), vec3(0.030, 0.135, 0.0), 0.009));
  feet = min(feet, seg(f, vec3(0.000, 0.157, 0.0), vec3(0.000, 0.190, 0.0), 0.010));
  d = min(d, feet);

  /* the scroll, lengthwise on the back: flat ends, two raised bands */
  d = min(d, min(scrollSDF(q), bandSDF(q)));
  d = min(d, sdRoundBox3(q - vec3(-0.050, 0.333, 0.0), vec3(0.034, 0.016, 0.028), 0.008));  /* saddle */

  /* the wind-up key on the rump, behind the scroll: a stout shaft and a bow
     with two finger holes */
  vec3 k = q - vec3(-0.150, 0.0, 0.0);
  float key = sdRoundCylY(k - vec3(0.0, 0.300, 0.0), 0.035, 0.009, 0.003);
  vec3 bw = k - vec3(0.0, 0.362, 0.0);
  float bow = sdRoundBox3(bw, vec3(0.032, 0.020, 0.008), 0.010);
  bow = max(bow, -sdRoundCylY(vec3(abs(bw.x) - 0.015, bw.z, bw.y), 0.020, 0.0080, 0.002));
  d = min(d, min(key, bow));
  return d;
}

vec3 birdSpace(vec3 p){
  vec3 q = gYaw * p;
  q.y -= gY;
  return rotZ(gRock) * (q - FEET) + FEET;   /* the lean pivots on the feet */
}

float map(vec3 p){
  float d = pedestal(gYaw * p);
  vec3 q = birdSpace(p);
  /* far from the bird, its bounding sphere is a safe step */
  float bb = length(q - vec3(-0.030, 0.290, 0.0)) - 0.27;
  return min(d, bb > 0.03 ? bb : bird(q));
}

/* THE AUTHORED PART: density on the front of an eyeball, or -1. */
float eyeInk(vec3 h){
  vec3 e = vec3(h.x, h.y, abs(h.z)) - EYE;
  if(length(e) > EYE_R + 0.0030) return -1.0;
  vec3 n = normalize(e);
  vec3 f = normalize(EYE);
  if(dot(n, f) < 0.30) return -1.0;
  float iris = smoothstep(0.34, 0.50, dot(n, f));
  vec3  cl   = normalize(f + vec3(0.35, 0.60, 0.15));
  float spec = smoothstep(0.975, 0.988, dot(n, cl));
  return clamp(mix(0.30, 1.0, iris) * (1.0 - spec), 0.0, 1.0);
}

void main(){
  gT = u_time;
  gYaw = rotY(YAW);
  float landed;
  float lt = max(gT - RELEASE, 0.0);
  gY = fallWithBounce(lt, DROP, 0.0, GRAV, 0.0, landed);

  /* THE GESTURE CLOCK, from the moment it has settled. Before that it sits at
     zero, where every gesture term is exactly zero. */
  float s = mod(max(lt - landed - SETTLE, 0.0), CYCLE);
  gLook = LOOK * (smoothstep(0.0, 0.25, s) - smoothstep(0.55, 0.80, s));

  /* the attempt: wings open over 0.90 to 1.05, beat three times, fold by 2.00 */
  float open = smoothstep(0.90, 1.05, s) * (1.0 - smoothstep(1.70, 2.00, s));
  gFlap = open * (SPREAD + BEATAMP * sin(2.0 * PI * (s - 1.05) / 0.25));
  /* crouch, hop clear of the bar 1.10 to 1.55, crouch again on landing */
  float u = clamp((s - 1.10) / 0.45, 0.0, 1.0);
  float hop = HOP * 4.0 * u * (1.0 - u);
  float dip = sin(PI * clamp((s - 0.92) / 0.18, 0.0, 1.0)) + sin(PI * clamp((s - 1.55) / 0.20, 0.0, 1.0));
  gY += hop - CROUCH * dip;
  gRock = -LEAN * open;           /* negative tips the head down and forward, into it */

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.40, 1.60);
  vec3 ta = vec3(0.0, 0.248, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.55);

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
  vec3  bq   = birdSpace(pos);
  float ink  = eyeInk(headSpace(bq));
  if(ink >= 0.0) dens = ink;
  /* the scroll: parchment pale, bands and caps dark, contour kept */
  else if(scrollSDF(bq) < 0.0020 || bandSDF(bq) < 0.0020){
        bool band = bandSDF(bq) < 0.0020;
    if(band) dens = max(dens, 0.92);
    else if(dens < 0.85) dens = 0.08 + 0.35 * dens;
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A wind-up carrier pigeon on its pedestal with an undelivered scroll on its
 * back, glancing at the way out and waiting.
 */
export function CarrierBird(props: SpotProps) {
  return <SpotIllustration source={CARRIER_BIRD} width={180} still={1.2} {...props} />;
}

export const CARRIER_BIRD_SOURCE = CARRIER_BIRD;
