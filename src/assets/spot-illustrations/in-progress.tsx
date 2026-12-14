import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * IN-PROGRESS. A HEAVY POT SIMMERS.
 *
 * Work is underway; the result is not ready yet. A stout, old-fashioned
 * cooking pot: a wide rounded belly narrowing to the shoulder, a thick flat
 * base, a heavy lip, two short cast handles, and a shallow domed lid with a
 * big round knob, its rim overlapping the pot's. Pressure builds under the
 * lid: it lifts on one side, pivoting on the opposite edge of the rim, a
 * plump puff of steam escapes from the gap, and the lid settles back with a
 * small weighty tap. A second, smaller release follows. Then the pot rests.
 *
 * ONE CYCLE, 4.8 s, clock-driven:
 *
 *   0.0 to 0.7   quiet; a faint tremble of the lid
 *   0.7 to 1.5   pressure builds; the lid lifts on its right edge and rocks
 *   1.5 to 2.1   the first puff escapes; the lid peaks and starts down
 *   2.1 to 2.8   the lid comes back to the rim and taps; the puff thins out
 *   2.8 to 3.5   a second, smaller lift and a smaller puff
 *   3.5 to 4.2   the lid settles, the steam is gone
 *   4.2 to 4.8   still; every motion variable is exactly zero
 *
 * THE POT NEVER MOVES. Only the lid and the steam do, so the pot is the
 * weight and the lid and steam are the activity. The lid's angle is never
 * negative: it cannot sink into the rim, only lift off it.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const IN_PROGRESS = /* glsl */ `${PRELUDE}
const float CYCLE  = 4.80;
const float YAW    = 0.32;

/* THE POT: an ellipsoidal belly cut flat at the base and at the shoulder */
const float BR     = 0.205;     /* belly radius */
const float BH     = 0.135;     /* belly half height */
const float CY     = FLOORY + 0.115;
const float TOPY   = CY + 0.085;
const float RIM_R  = 0.159;     /* the opening's radius at the cut */
const float WALL   = 0.014;

/* THE LID */
const float LID_R  = RIM_R + 0.016;   /* overlaps the lip */
const float LID_T  = 0.011;

float gLid, gT;
mat3  gYaw;

float ellip(vec3 p, vec3 r){ return (length(p / r) - 1.0) * min(r.x, min(r.y, r.z)); }

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float pot(vec3 p){
  vec3 c = p - vec3(0.0, CY, 0.0);
  float d = ellip(c, vec3(BR, BH, BR));
  d = max(d, p.y - TOPY);                       /* open at the shoulder */
  d = max(d, FLOORY + 0.004 - p.y);             /* a flat, thick base */
  /* hollow, so the gap under a lifted lid looks into dark */
  float inner = ellip(c, vec3(BR - WALL, BH - WALL, BR - WALL));
  d = max(d, -max(inner, FLOORY + 0.030 - p.y));
  /* the heavy lip */
  d = smin(d, sdTorusY(p - vec3(0.0, TOPY - 0.002, 0.0), RIM_R - 0.004, 0.013), 0.008);
  /* two cast handles at the shoulder: a short curved grip on each side */
  vec3 m = vec3(abs(p.x), p.y, p.z);
  float hy = TOPY - 0.040;
  float h = seg(m, vec3(BR - 0.030, hy - 0.004, 0.0), vec3(BR + 0.030, hy + 0.006, 0.0), 0.019);
  h = min(h, seg(m, vec3(BR + 0.030, hy + 0.006, 0.0), vec3(BR + 0.046, hy + 0.020, 0.0), 0.016));
  d = smin(d, h, 0.020);
  return d;
}

/* The lid pivots on the LEFT edge of the rim and lifts on the right. */
vec3 lidSpace(vec3 p){
  vec3 piv = vec3(-RIM_R, TOPY + 0.010, 0.0);
  return rotZ(-gLid) * (p - piv) + piv;
}
float lid(vec3 p){
  vec3 q = lidSpace(p);
  vec3 b = q - vec3(0.0, TOPY + 0.010 + LID_T, 0.0);
  /* a thick flat rim and a shallow dome on it */
  float d = sdRoundCylY(b, LID_T, LID_R, 0.007);
  float dome = ellip(b - vec3(0.0, 0.002, 0.0), vec3(LID_R - 0.020, 0.050, LID_R - 0.020));
  dome = max(dome, -b.y);
  d = smin(d, dome, 0.012);
  /* the knob on a short neck */
  d = smin(d, sdCylY(b - vec3(0.0, 0.058, 0.0), 0.010, 0.012), 0.008);
  d = smin(d, ellip(b - vec3(0.0, 0.078, 0.0), vec3(0.028, 0.020, 0.028)), 0.006);
  return d;
}

/* STEAM: three blended lobes released from the gap on the right, driven
   by their own age e in 0..1. They swell, drift up and a little out, and
   thin to nothing in the dither. */
vec3 puffC(float e){
  return vec3(RIM_R + 0.012 + 0.040 * e, TOPY + 0.030 + 0.170 * e * (0.6 + 0.4 * e), 0.020);
}
float puffSDF(vec3 p, float t0, float life, float size, out float age){
  float e = (gT - t0) / life;
  age = clamp(e, 0.0, 1.0);
  if(e <= 0.0 || e >= 1.0) return 1.0;
  float r = size * (0.45 + 0.55 * smoothstep(0.0, 0.45, e));
  vec3 c = puffC(e);
  vec3 q = p - c;
  float d = sdSphere(q, r);
  d = smin(d, sdSphere(q - vec3(-0.70 * r, -0.35 * r, 0.10 * r), 0.72 * r), 0.45 * r);
  d = smin(d, sdSphere(q - vec3(0.55 * r, 0.55 * r, -0.05 * r), 0.68 * r), 0.45 * r);
  return d;
}

float map(vec3 pw){
  vec3 p = gYaw * pw;
  float d = min(pot(p), lid(p));
  float a;
  d = min(d, puffSDF(p, 1.45, 1.25, 0.064, a));
  d = min(d, puffSDF(p, 2.95, 1.05, 0.046, a));
  return d;
}

/* a non-negative swell that is exactly zero outside [t0, t1] */
float bump(float t, float t0, float t1){
  float x = clamp((t - t0) / (t1 - t0), 0.0, 1.0);
  return sin(PI * x) * sin(PI * x);
}

void main(){
  gT = mod(u_time, CYCLE);
  float t = gT;
  gYaw = rotY(YAW);

  /* THE LID'S ANGLE, never below zero */
  float tremble = 0.006 * bump(t, 0.25, 0.70) * (0.5 + 0.5 * sin(2.0 * PI * 7.0 * t));
  float lift1 = 0.150 * smoothstep(0.70, 1.55, t) * (1.0 - smoothstep(1.75, 2.55, t));
  float rock1 = 0.018 * bump(t, 0.95, 1.55) * (0.5 + 0.5 * sin(2.0 * PI * 5.0 * t));
  float tap1  = 0.014 * bump(t, 2.55, 2.80);
  float lift2 = 0.085 * bump(t, 2.80, 3.55);
  float tap2  = 0.008 * bump(t, 3.55, 3.85);
  gLid = tremble + lift1 + rock1 + tap1 + lift2 + tap2;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.46, 1.60);
  vec3 ta = vec3(0.035, -0.035, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.05);

  float tt = 0.9;
  bool hit = false;
  for(int i = 0; i < 120; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0009){ hit = true; break; }
    tt += d;
    if(tt > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  vec3  o    = gYaw * pos;
  /* THE STEAM is pale inside an inked outline, and thins out with age */
  float a1, a2;
  if(puffSDF(o, 1.45, 1.25, 0.064, a1) < 0.002)      dens = (0.12 + 0.55 * dens) * (1.0 - smoothstep(0.50, 1.0, a1));
  else if(puffSDF(o, 2.95, 1.05, 0.046, a2) < 0.002) dens = (0.12 + 0.55 * dens) * (1.0 - smoothstep(0.50, 1.0, a2));
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A heavy pot simmers: the lid rocks on its rim and lets out two puffs of
 * steam, then settles. Work is underway.
 */
export function InProgress(props: SpotProps) {
  return <SpotIllustration source={IN_PROGRESS} width={220} still={1.8} {...props} />;
}

export const IN_PROGRESS_SOURCE = IN_PROGRESS;
