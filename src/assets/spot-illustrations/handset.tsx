import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 11 · A HANDSET IN ITS CRADLE GIVES ONE POLITE NUDGE.
 *
 * For Matches, before there are any. A classic desk telephone: a heavy base
 * with a sloped front carrying a rotary dial, two cradle forks on its back,
 * and the handset lying across them, earpiece and mouthpiece cupped at each
 * end. Every so often the handset gives a short, damped nudge in its cradle,
 * two small hops and a rock, as if it is thinking about ringing, then sits
 * still. Not a ring and not a glitch. No wire.
 *
 * SATURATE, THEN LOOP A GESTURE. One cycle, 5.0 s:
 *
 *   0.0 to 1.2   still
 *   1.2 to 2.0   the nudge: two small hops and a rock, damped, windowed to
 *                exactly zero
 *   2.0 to 5.0   a calm rest
 *
 * Only the handset moves. It hops about its own middle and rocks about its
 * long axis, never sinking into the forks.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const HANDSET = /* glsl */ `${PRELUDE}
const float CYCLE  = 5.00;
const float YAW    = 0.38;

/* THE BASE */
const float BW     = 0.175;     /* half width */
const float BD     = 0.125;     /* half depth */
const float BTOP   = FLOORY + 0.115;
const vec3  SLOPE_N = vec3(0.0, 0.743, 0.669);   /* the sloped front face's normal */

/* THE CRADLE AND HANDSET */
const float FORK_X = 0.118;
const float FORK_Z = -0.040;
const float HY     = BTOP + 0.050;   /* the handset grip's axis */
const float GRIP_R = 0.021;

float gHop, gRoll, gT;
mat3  gYaw;

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* a disc of radius r and half thickness h facing along n */
float discN(vec3 p, vec3 n, float r, float h, float b){
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 sx = normalize(cross(up, n));
  vec3 sy = cross(n, sx);
  vec3 q = vec3(dot(p, sx), dot(p, n), dot(p, sy));
  return sdRoundCylY(q, h, r, b);
}

/* where the dial sits on the sloped face */
vec3 dialC(){ return vec3(0.0, FLOORY + 0.066, 0.058); }

float base(vec3 p){
  /* a heavy body, a little narrower toward the top, its front cut on a
     slope for the dial */
  float k = clamp((p.y - FLOORY) / (BTOP - FLOORY), 0.0, 1.0);
  vec3 q = p - vec3(0.0, 0.5 * (FLOORY + BTOP), 0.0);
  q.x /= mix(1.0, 0.88, k);
  float d = sdRoundBox3(q, vec3(BW, 0.5 * (BTOP - FLOORY), BD), 0.030) * 0.88;
  float cut = dot(p - vec3(0.0, BTOP, 0.0), SLOPE_N);
  d = max(d, cut);
  /* soften the slope's top edge */
  d = smin(d, sdRoundBox3(p - vec3(0.0, BTOP - 0.012, -0.040), vec3(BW * 0.86 - 0.010, 0.012, 0.070), 0.012), 0.010);
  /* THE DIAL: a raised disc with ten finger holes and a centre cap */
  vec3 c = p - dialC();
  float dial = discN(c, SLOPE_N, 0.060, 0.006, 0.004);
  vec3 sx = normalize(cross(vec3(0.0, 1.0, 0.0), SLOPE_N));
  vec3 sy = cross(SLOPE_N, sx);
  vec2 uv = vec2(dot(c, sx), dot(c, sy));
  for(int i = 0; i < 10; i++){
    float a = radians(70.0 + 27.0 * float(i));
    vec2 h = 0.041 * vec2(cos(a), sin(a));
    vec3 hp = c - (sx * h.x + sy * h.y) - SLOPE_N * 0.008;
    dial = max(dial, -(length(hp) - 0.0085));
  }
  dial = min(dial, discN(c - SLOPE_N * 0.006, SLOPE_N, 0.017, 0.004, 0.003));
  d = min(d, dial);
  /* THE CRADLE: two forks on the back plateau, each with a notch */
  vec3 m = vec3(abs(p.x), p.y, p.z);
  float fork = sdRoundBox3(m - vec3(FORK_X, BTOP + 0.024, FORK_Z), vec3(0.022, 0.030, 0.024), 0.008);
  fork = max(fork, -seg(m, vec3(FORK_X - 0.05, HY, FORK_Z), vec3(FORK_X + 0.05, HY, FORK_Z), GRIP_R + 0.003));
  d = smin(d, fork, 0.008);
  return d;
}

/* the handset, in its own space: centred over the cradle, rocking about
   its long axis and hopping */
vec3 handsetSpace(vec3 p){
  vec3 q = p - vec3(0.0, HY + gHop, FORK_Z);
  return rotX(gRoll) * q;
}
float handset(vec3 p){
  vec3 q = handsetSpace(p);
  vec3 m = vec3(abs(q.x), q.y, q.z);
  float d = seg(q, vec3(-0.128, 0.0, 0.0), vec3(0.128, 0.0, 0.0), GRIP_R);
  /* the necks down to the cups */
  d = smin(d, seg(m, vec3(0.120, 0.0, 0.0), vec3(0.160, -0.026, 0.0), GRIP_R - 0.002), 0.012);
  /* the cups: earpiece and mouthpiece, broad and facing down, hollowed */
  vec3 c = m - vec3(0.172, -0.040, 0.0);
  float cup = sdRoundCylY(c, 0.020, 0.044, 0.010);
  cup = max(cup, -sdRoundCylY(c + vec3(0.0, 0.018, 0.0), 0.010, 0.032, 0.006));
  d = smin(d, cup, 0.014);
  return d;
}

float map(vec3 pw){
  vec3 p = gYaw * pw;
  return min(base(p), handset(p));
}

void main(){
  gT = mod(u_time, CYCLE);
  float t = gT;
  gYaw = rotY(YAW);

  /* THE NUDGE: two small hops and a rock, damped, exactly zero outside */
  float k = t - 1.20;
  float win = k > 0.0 ? (1.0 - smoothstep(0.55, 0.80, k)) : 0.0;
  gHop  = 0.014 * abs(sin(PI * k / 0.22)) * exp(-3.5 * k) * win;
  gRoll = 0.100 * sin(2.0 * PI * k / 0.30) * exp(-4.0 * k) * win;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.52, 1.55);
  vec3 ta = vec3(-0.004, -0.150, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.75);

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
  vec3  p3   = gYaw * pos;
  /* THE HANDSET is the darkest thing, so it reads against the base */
  if(handset(p3) < 0.002) dens = 0.28 + 0.72 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A telephone handset in its cradle gives one polite nudge, then rests.
 */
export function Handset(props: SpotProps) {
  return <SpotIllustration source={HANDSET} width={220} still={0.5} {...props} />;
}

export const HANDSET_SOURCE = HANDSET;
