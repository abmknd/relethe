import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/magnifier.webp';

/**
 * 6 · A MAGNIFYING GLASS SEARCHES AN EMPTY SURFACE.
 *
 * For Explore when a search finds nothing. A plain slab lies on the desk. A
 * magnifying glass is held UPRIGHT above it, lens to the viewer, handle
 * hanging down and a little right, twisted slightly so it reads as round.
 * It sweeps right, stops, dips to look, finds nothing, and sweeps back to
 * the left to do the same. There is nothing on the surface to find. It
 * untwists to face you square, and gives up: it tips back and drops flat on
 * the slab, twisting a quarter turn as it falls so the handle lands
 * pointing right, and clatters still.
 *
 * A low, near-frontal camera: from above, the upright glass and the flat
 * one both read as ellipses and the two poses looked alike.
 *
 * THE SEARCH, THEN GIVING UP. 8.8 s:
 *
 *   0.00 to 1.20   sweep right, lifting a little mid-sweep, leaning into it
 *   1.20 to 2.00   at the right end: a peer, then still
 *   2.00 to 3.20   sweep left
 *   3.20 to 4.00   at the left end: a peer, then still
 *   4.00 to 4.70   to the middle, and round to face you
 *   4.70 to 5.00   held there, looking at you
 *   5.00 to 6.14   it tips back and drops flat on the slab, and CLATTERS:
 *                  bounces each 0.42 of the last, a rattle end over end and
 *                  a wobble side to side, windowed to exactly zero
 *   6.14 to 7.80   lying flat, perfectly still: resignation
 *   7.80 to 8.80   it lifts back into the pose it started in
 *
 * Each pause holds a peer (a dip toward the surface and back) so the stops
 * read as looking rather than as stalls, and every rattle lifts the centre
 * by the edge it raises, so the low rim rides the slab instead of sinking
 * into it.
 *
 * THE LENS IS AUTHORED. Glass has no colour in a one-bit pipeline, so the
 * lens face is written: a light tint that deepens toward the rim, and two
 * clean diagonal glints. Those glints are what say glass.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const MAGNIFIER = /* glsl */ `${PRELUDE}
const float CYCLE  = 8.80;
const float SWEEP  = 0.095;     /* the glass's centre, either side of middle */
const float GLASS_Y = 0.075;    /* held UPRIGHT, the handle hanging down: high
                                   enough that its end clears the slab mid-peer */
const float GLASS_Z = 0.030;
const float TILT   = 0.08;      /* rad, upright: just enough lean back to face the camera */
const float TWIST  = 0.22;      /* rad about the vertical while it searches */
const float LEAN   = 0.16;      /* rad, into the direction of travel */
const float PEER   = 0.012;     /* how far it dips to look */

/* THE GLASS */
const float RIM_R  = 0.090;     /* lens radius, to the rim's centre line */
const float RIM_W  = 0.0135;
const float LENS_T = 0.0045;
const float HANDLE_A = -1.27;   /* rad, the handle's angle off the rim: down, a little right */

/* THE SURFACE */
const vec3  SLAB   = vec3(0.205, 0.014, 0.135);

/* THE RESIGNATION */
const float FRONT  = 0.08;      /* rad of tilt that faces the lens at the camera */
const float Y_HANG = 0.085;     /* where it hangs, facing you, before it drops */
const float Y_REST = -0.188;    /* lying flat: the slab's top plus the collar's radius */
const float Z_FLAT = -0.005;
const float X_FLAT = -0.070;    /* lying flat it shifts left, so the handle fits on the slab */
const float YAW_FLAT = -1.57;   /* rad: falling, it twists so the handle ends up pointing right */
const float REST_E = 0.42;      /* restitution of the clatter */
const float GRAV   = 2.10;

float gX, gY, gZ, gTilt, gLean, gTwist;

float sdSeg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* World to the lens's own frame: centred, leaned with the sweep, tilted back.
   The lens lies in this frame's xy plane, its face toward +z. */
vec3 glassSpace(vec3 p){
  vec3 q = p - vec3(gX, gY, gZ);
  q = rotY(gTwist) * q;
  q = rotZ(gLean) * q;
  return rotX(gTilt) * q;
}

float lensSDF(vec3 q){
  vec2 d = vec2(length(q.xy) - RIM_R, abs(q.z) - LENS_T);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

float glass(vec3 p){
  vec3 q = glassSpace(p);
  float d = length(vec2(length(q.xy) - RIM_R, q.z)) - RIM_W;      /* the rim */
  d = min(d, lensSDF(q));
  /* the handle: a collar at the rim, a neck, then a fat grip */
  vec2 dir = vec2(cos(HANDLE_A), sin(HANDLE_A));
  vec3 a = vec3(dir * (RIM_R + RIM_W), 0.0);
  vec3 b = vec3(dir * (RIM_R + 0.040), 0.0);
  vec3 c = vec3(dir * (RIM_R + 0.150), 0.0);
  d = min(d, sdSeg(q, a, b, 0.0115));                             /* the neck */
  d = min(d, sdSeg(q, b - vec3(dir * 0.004, 0.0), b + vec3(dir * 0.008, 0.0), 0.0185));   /* the collar */
  d = smin(d, sdSeg(q, b + vec3(dir * 0.012, 0.0), c, 0.0165), 0.006);   /* the grip */
  return d;
}

float slab(vec3 p){
  return sdRoundBox3(p - vec3(0.0, FLOORY + SLAB.y, 0.0), SLAB, 0.010);
}

float map(vec3 p){
  return min(slab(p), glass(p));
}

/* Ease in and out over a leg. */
float ease(float x){ x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
/* A peer: down and back up, with a short hold at the bottom. */
float peer(float x){
  x = clamp(x, 0.0, 1.0);
  return smoothstep(0.0, 0.35, x) * (1.0 - smoothstep(0.60, 0.95, x));
}

/* Height above rest of a hard object dropped from h0: the fall, then a run
   of bounces each REST_E of the last, then exactly zero. t1 is the first
   strike. */
float bounceY(float t, float h0, out float t1){
  float v = sqrt(2.0 * GRAV * max(h0, 0.0));
  t1 = v / GRAV;
  if(t < t1) return h0 - 0.5 * GRAV * t * t;
  t -= t1;
  for(int i = 0; i < 4; i++){
    v *= REST_E;
    float d = 2.0 * v / GRAV;
    if(t < d) return v * t - 0.5 * GRAV * t * t;
    t -= d;
  }
  return 0.0;
}

void main(){
  float s = mod(u_time, CYCLE);

  /* THE SEARCH, 0 to 4: the original ping-pong, untouched */
  float pos = s < 2.0 ? mix(-1.0, 1.0, ease(s / 1.20))
                      : mix(1.0, -1.0, ease((s - 2.0) / 1.20));
  float legR = clamp(s / 1.20, 0.0, 1.0) * step(s, 1.20);
  float legL = clamp((s - 2.0) / 1.20, 0.0, 1.0) * step(2.0, s) * step(s, 3.20);
  float lift = 0.018 * (sin(PI * legR) + sin(PI * legL));
  float look = peer((s - 1.25) / 0.70) + peer((s - 3.25) / 0.70);
  gX = SWEEP * pos;
  gY = GLASS_Y + lift - PEER * look;
  gZ = GLASS_Z;
  gTilt = TILT;
  gTwist = TWIST;
  gLean = -LEAN * (sin(PI * legR) - sin(PI * legL));

  /* THE TURN, 4.0 to 4.7: to the middle, up a little, and round to face you.
     Held to 5.0. */
  float turn = ease((s - 4.00) / 0.70);
  if(s > 4.0){
    gX = mix(-SWEEP, 0.0, turn);
    gY = mix(GLASS_Y, Y_HANG, turn);
    gTilt = mix(TILT, FRONT, turn);
    gTwist = mix(TWIST, 0.0, turn);
  }

  /* THE CLATTER, from 5.0: it tips back and falls flat, rotating onto its
     back by the first strike, then a run of bounces with a rattle end over
     end and a wobble side to side, both windowed to exactly zero. Each
     rattle lifts the centre so the low edge rides the slab, not through it. */
  if(s > 5.0){
    float t1;
    float tau = s - 5.0;
    float y = bounceY(tau, Y_HANG - Y_REST, t1);
    float fall = smoothstep(0.0, t1, tau);
    float k = tau - t1;
    float env = k > 0.0 ? exp(-5.5 * k) * (1.0 - smoothstep(0.55, 0.85, k)) : 0.0;
    float rattle = -0.16 * env * cos(34.0 * k);
    float wobble =  0.10 * env * sin(27.0 * k + 0.6);
    gX = mix(0.0, X_FLAT, fall);
    gTwist = mix(0.0, YAW_FLAT, smoothstep(0.0, 1.0, fall));
    gZ = mix(GLASS_Z, Z_FLAT, fall);
    gTilt = mix(FRONT, 0.5 * PI, fall * fall) + rattle;
    gLean = wobble;
    gY = Y_REST + y + (abs(sin(rattle)) + abs(sin(wobble))) * RIM_R * step(0.0, k);
  }

  /* BACK UP, 7.8 to 8.8: it lifts off the slab into the pose it started in,
     so the loop closes on itself. */
  if(s > 7.8){
    float up = ease((s - 7.8) / 1.0);
    gX = mix(X_FLAT, -SWEEP, up);
    gY = mix(Y_REST, GLASS_Y, up) + 0.035 * sin(PI * up);
    gZ = mix(Z_FLAT, GLASS_Z, up);
    gTilt = mix(0.5 * PI, TILT, up);
    gTwist = mix(YAW_FLAT, TWIST, up);
    gLean = 0.0;
  }

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.24, 1.55);    /* lower and more frontal */
  vec3 ta = vec3(0.0, -0.040, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.95);

  float t = 0.9;
  bool hit = false;
  for(int i = 0; i < 100; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos3 = ro + rd * t;
  float dens = shadeDensity(pos3, rd);

  /* THE LENS FACE, written */
  vec3 q = glassSpace(pos3);
  float r = length(q.xy) / RIM_R;
  if(lensSDF(q) < 0.0020 && r < 0.86){
    vec2 u = q.xy / RIM_R;
    float v = dot(u, normalize(vec2(-1.0, 1.0)));    /* across the glints */
    float w = dot(u, normalize(vec2(1.0, 1.0)));     /* along them */
    bool glint = (abs(v - 0.30) < 0.075 || abs(v - 0.50) < 0.030) && abs(w) < 0.55;
    dens = glint ? 0.0 : 0.38 + 0.30 * smoothstep(0.30, 0.86, r);   /* dark enough that the glints show */
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A magnifying glass sweeps across an empty surface, stops at each end to
 * look closer, finds nothing, turns to face you, and drops flat in
 * resignation.
 *
 * STILL 4.85 s: facing you, the whole lens and both glints showing.
 */
export function Magnifier(props: SpotProps) {
  return <SpotIllustration source={MAGNIFIER} width={220} still={4.85} poster={poster} {...props} />;
}

export const MAGNIFIER_SOURCE = MAGNIFIER;
