import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 6 · A MAGNIFYING GLASS SEARCHES AN EMPTY SURFACE.
 *
 * For Explore when a search finds nothing. A plain slab lies on the desk. A
 * magnifying glass, held at a lean toward the viewer, sweeps across it to
 * the right, stops, dips closer to look, finds nothing, and sweeps back to
 * the left to do the same. There is nothing on the surface to find, which is
 * the whole message.
 *
 * PING-PONG, the gavel's pattern, written out rather than reversed: the left
 * leg mirrors the right one, and each pause holds a peer (a dip toward the
 * surface and back) so the stop reads as looking rather than as a stall.
 *
 *   0.00 to 1.20   sweep right, lifting a little mid-sweep, leaning into it
 *   1.20 to 2.00   at the right end: a peer, then still
 *   2.00 to 3.20   sweep left
 *   3.20 to 4.00   at the left end: a peer, then still
 *
 * THE LENS IS AUTHORED. Glass has no colour in a one-bit pipeline, so the
 * lens face is written: a light tint that deepens toward the rim, and two
 * clean diagonal glints. Those glints are what say glass.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const MAGNIFIER = /* glsl */ `${PRELUDE}
const float CYCLE  = 4.00;
const float SWEEP  = 0.095;     /* the glass's centre, either side of middle */
const float GLASS_Y = -0.060;  /* low over the surface, the handle clear of it even mid-peer */
const float GLASS_Z = 0.075;   /* forward, so it reads as over the surface, not beyond it */
const float TILT   = 0.62;      /* rad, the lens leaned back to face up and out */
const float LEAN   = 0.16;      /* rad, into the direction of travel */
const float PEER   = 0.022;     /* how far it dips to look */

/* THE GLASS */
const float RIM_R  = 0.090;     /* lens radius, to the rim's centre line */
const float RIM_W  = 0.0135;
const float LENS_T = 0.0045;
const float HANDLE_A = -0.55;   /* rad, the handle's angle off the rim, down and right */

/* THE SURFACE */
const vec3  SLAB   = vec3(0.205, 0.014, 0.135);

float gX, gY, gLean;

float sdSeg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* World to the lens's own frame: centred, leaned with the sweep, tilted back.
   The lens lies in this frame's xy plane, its face toward +z. */
vec3 glassSpace(vec3 p){
  vec3 q = p - vec3(gX, gY, GLASS_Z);
  q = rotZ(gLean) * q;
  return rotX(TILT) * q;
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

void main(){
  float s = mod(u_time, CYCLE);

  /* where along the sweep, from -1 (left) to +1 (right) */
  float pos = s < 2.0 ? mix(-1.0, 1.0, ease(s / 1.20))
                      : mix(1.0, -1.0, ease((s - 2.0) / 1.20));
  gX = SWEEP * pos;

  /* moving: a lift mid-sweep and a lean into it; stopped: a peer */
  float legR = clamp(s / 1.20, 0.0, 1.0) * step(s, 1.20);
  float legL = clamp((s - 2.0) / 1.20, 0.0, 1.0) * step(2.0, s) * step(s, 3.20);
  float lift = 0.018 * (sin(PI * legR) + sin(PI * legL));
  float look = peer((s - 1.25) / 0.70) + peer((s - 3.25) / 0.70);
  gY = GLASS_Y + lift - PEER * look;
  gLean = -LEAN * (sin(PI * legR) - sin(PI * legL));

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.042, 0.52, 1.50);
  vec3 ta = vec3(0.042, -0.142, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.05);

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
 * look closer, and finds nothing.
 */
export function Magnifier(props: SpotProps) {
  return <SpotIllustration source={MAGNIFIER} width={220} still={1.6} {...props} />;
}

export const MAGNIFIER_SOURCE = MAGNIFIER;
