import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * PREMIUM ACTIVATED · A STAR IS BORN, STRAINS, AND BURSTS INTO CONFETTI.
 *
 * The success pop-up after a user goes premium: "You're now on premium.
 * Synth is now fully accessible to you." Modelled on a birth: a star,
 * or a universe, from a point. (Replaced the two reaching hands on
 * direction, 14 Dec.)
 *
 * THE PHYSICS, IN ORDER:
 *
 *   0.25 to 0.95   INFLATION. A point in the middle of the card grows
 *                  exponentially into a three-point star, turning slowly,
 *                  to about 40 px across.
 *   0.95 to 1.85   ACCRETION. It keeps growing, slower now, and loses its
 *                  points: the rays draw in and it thickens toward a ball,
 *                  about a third of the card tall.
 *   1.55 to 2.40   TENSION. It strains: a tremor that rises in both pitch
 *                  and amplitude, its surface ripples, it pulses faster and
 *                  faster, and in the last beat it draws in on itself.
 *   2.40           THE BURST. The ball itself breaks apart: in one frame its
 *                  volume becomes confetti, which flies out radially, fast at
 *                  first and slowing as if against drag, then falls away.
 *                  No ring (removed on direction: the ball is what bursts).
 *   from 2.90      confetti rains across the card, forever.
 *
 * SATURATE, THEN LOOP A GESTURE: the birth happens once; only the rain
 * loops. Every envelope before the burst is windowed so the ball is exactly
 * absent after it.
 *
 * THREE POINTS, NOT FOUR, on direction: the star is a polar SDF whose
 * radius follows the three lobes, and roundness blends that radius to a
 * constant, so the star becomes the ball without a seam.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const PREMIUM_ACTIVATED = /* glsl */ `${PRELUDE}
const float BORN_T   = 0.25;
const float INFL_T   = 0.95;
const float ROUND_T  = 1.85;
const float TENSE_T0 = 1.55;
const float BURST_T  = 2.40;
const float RAIN_T0  = 2.90;
const float STAR_R   = 0.058;   /* outer radius at the end of inflation: about 40 px across */
const float BALL_R   = 0.085;   /* the ball before the burst: about a third of the card */
const int   NBURST   = 56;
const int   NCONF    = 34;
const float FALL_T   = 2.00;

float gT, gR, gRound, gSpin, gRipple, gRW;
vec2  gShake;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

/* THE STAR, OR THE BALL: a three-lobed polar radius, blended to a circle by
   gRound, with a thickness that fills out to a sphere as it rounds */
float body(vec3 p){
  if(gR <= 0.0005) return 1.0;
  vec3 q = p - vec3(gShake, 0.0);
  q = rotZ(gSpin) * q;
  float th = atan(q.y, q.x);
  /* rim: 1 at the silhouette, 0 at the pole facing the viewer, where an
     angle-based shape would pinch into radial seams */
  float rim = dot(q.xy, q.xy) / max(dot(q, q), 1e-6);
  float lobe = pow(0.5 + 0.5 * cos(3.0 * th), 3.5);
  float shape = mix(mix(0.62, 0.42 + 0.58 * lobe, mix(1.0, rim, gRound)), 1.0, gRound);
  shape *= 1.0 + gRipple * rim * sin(6.0 * th + 40.0 * gT);
  float zs = mix(0.45, 1.0, gRound);                     /* flat star, full ball */
  vec3 e = vec3(q.xy, q.z / zs);
  return (length(e) - gR * shape) * min(zs, 1.0) * 0.5;
}

float bit(vec3 q, float fi){
  return hash1(fi + 17.0) < 0.6
    ? sdRoundBox3(q, vec3(0.012, 0.0075, 0.0025), 0.001)
    : sdRoundCylY(vec3(q.x, q.z, q.y), 0.0025, 0.0085, 0.001);
}

/* THE BURST: the ball itself breaks into the confetti. Every piece starts
   somewhere inside the ball's volume, so at the instant of the burst the
   pieces fill the ball's outline, then fly apart, slowing under drag, and
   fall away. Nothing else marks the moment: no ring, no flash. */
float burst(vec3 p, out float tone){
  float tau = gT - BURST_T;
  tone = 0.0;
  if(tau < 0.0 || tau > 3.0) return 1.0;
  float d = 1.0;
  for(int i = 0; i < NBURST; i++){
    float fi = float(i) + 40.0;
    float a = 6.2832 * (float(i) + 0.6 * hash1(fi)) / float(NBURST);
    float el = (hash1(fi + 2.0) - 0.5) * 1.2;              /* mostly in the card's plane */
    vec3 dir = vec3(cos(a) * cos(el), sin(a) * cos(el), sin(el));
    float v = 0.55 + 0.45 * hash1(fi + 3.0);
    float travel = v * (1.0 - exp(-3.0 * tau)) / 3.0;
    float r0 = BALL_R * 0.87 * pow(hash1(fi + 7.0), 0.33);   /* inside the ball, filling it evenly */
    vec3 c = dir * (r0 + travel * (0.4 + 0.6 * r0 / BALL_R)) - vec3(0.0, 0.10 * tau * tau, 0.0);
    if(length(p - c) > d + 0.016) continue;
    float spin = tau * (5.0 + 6.0 * hash1(fi + 13.0));
    float di = bit(rotX(spin) * rotZ(0.7 * spin + fi) * (p - c), fi);
    if(di < d){ d = di; tone = mod(float(i), 2.0); }
  }
  return d;
}

float rain(vec3 p, out float tone){
  float d = 1.0; tone = 0.0;
  for(int i = 0; i < NCONF; i++){
    float fi = float(i);
    float born = RAIN_T0 + hash1(fi + 1.0) * FALL_T;
    if(gT < born) continue;
    float u = fract((gT - born) / FALL_T);
    float cycle = floor((gT - born) / FALL_T);
    float z = mix(-0.10, 0.12, hash1(fi + 9.0 + cycle));
    float x = mix(-gRW, gRW, hash1(fi * 3.1 + cycle * 7.7));
    float sway = 0.020 * sin(gT * (2.2 + 1.6 * hash1(fi + 5.0)) + fi);
    vec3 q = p - vec3(x + sway, mix(0.29, -0.29, u), z);
    if(length(q) > d + 0.016) continue;
    float spin = gT * (3.0 + 4.0 * hash1(fi + 13.0));
    float di = bit(rotX(spin) * rotZ(0.7 * spin + fi) * q, fi);
    if(di < d){ d = di; tone = mod(fi, 2.0); }
  }
  return d;
}

float map(vec3 p){
  float tone;
  float d = body(p);
  d = min(d, burst(p, tone));
  return min(d, rain(p, tone));
}

void main(){
  /* It was slow to get going (owner, 2026-12-30): the birth runs 2.4 times faster, so it
     bursts one second in, and the confetti 1.5 times. The times above are the drawing's. */
  float born = BURST_T / 2.4;
  gT = u_time < born ? u_time * 2.4 : BURST_T + (u_time - born) * 1.5;
  float t = gT;
  /* on a modal the canvas bleeds to the dialog's width: rain across all of it */
  gRW = 0.33 + max(0.0, halfWidth(1.50, 3.00) - 0.5 * (220.0 / 180.0) * 1.50 / 3.00);

  /* INFLATION: exponential, from a point */
  float ui = clamp((t - BORN_T) / (INFL_T - BORN_T), 0.0, 1.0);
  float infl = (exp(4.0 * ui) - 1.0) / (exp(4.0) - 1.0);
  /* ACCRETION: slower growth, rounding off */
  float ua = smoothstep(INFL_T, ROUND_T, t);
  gRound = ua;
  float R = mix(STAR_R * infl, BALL_R, ua);
  /* TENSION: rising tremor, faster pulse, a last draw-in */
  float ten = smoothstep(TENSE_T0, BURST_T, t) * step(t, BURST_T);
  float ph = 2.0 * PI * (3.0 * (t - TENSE_T0) + 4.0 * (t - TENSE_T0) * (t - TENSE_T0));   /* the pulse quickens */
  R *= 1.0 + 0.05 * ten * sin(ph);
  R *= 1.0 - 0.13 * smoothstep(BURST_T - 0.16, BURST_T - 0.02, t);
  gR = t < BURST_T ? R : 0.0;
  float f = 40.0 + 60.0 * ten;
  gShake = 0.0075 * ten * ten * vec2(sin(f * t * 1.3), sin(f * t * 1.7 + 1.1));
  gRipple = 0.035 * ten * ten;
  gSpin = 0.6 * t * (1.0 - 0.5 * ua);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.0, 1.50);
  vec3 ta = vec3(0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.00);

  float tt = 1.20;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0008){ hit = true; break; }
    tt += d;
    if(tt > 1.90) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  float tone;
  if(body(pos) < 0.003) dens = 0.22 + 0.78 * dens;        /* solid, so the star reads at any size */
  else if(burst(pos, tone) < 0.002 || rain(pos, tone) < 0.002){ if(tone > 0.5) dens = max(dens, 0.92); }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * Premium is on: a star is born from a point, swells round, strains, and
 * bursts into confetti. Still at 1.3 s: the burst flying out.
 */
export function PremiumActivated(props: SpotProps) {
  return <SpotIllustration source={PREMIUM_ACTIVATED} width={220} still={1.3} {...props} />;
}

export const PREMIUM_ACTIVATED_SOURCE = PREMIUM_ACTIVATED;
