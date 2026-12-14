import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * PREMIUM ACTIVATED · TWO HANDS TOUCH, A SPARK POPS INTO CONFETTI.
 *
 * The success pop-up after a user goes premium: "You're now on premium.
 * Synthesizer is now fully accessible to you."
 *
 * Close in on two hands, wrist to fingertip, after the Creation of Adam:
 * one comes in from the left edge, one from the right, each pointing with
 * its index finger, the other three fingers loose and fanned below it and
 * the thumb along the top. They glide in, the fingertips touch, and they
 * softly back away. In the gap a tiny spark pops, then bursts, and the
 * burst becomes confetti falling across the card.
 *
 * REAL FINGERS. Each finger is three tapered phalanges with a small bend
 * at every joint, set on a knuckle, so its outline reads as a finger and
 * the gaps between fingers show. The back of the hand faces the viewer, so
 * the fingers stack top to bottom (index, middle, ring, little) instead of
 * hiding behind one another. Every finger is at least eight pixels thick at
 * 180, above what the dither eats.
 *
 * FROM THE SIDES, ON DIRECTION. The wrists run off the left and right edges
 * of the card, and the hands start wholly outside it. That is the one
 * departure from "nothing crosses a frame edge", asked for: a close-up of
 * hands needs its wrists cut by the frame. The confetti crosses top and
 * bottom, as in success-flutter.
 *
 * SATURATE, THEN LOOP A GESTURE:
 *
 *   0.15 to 1.50   the hands glide in from the sides
 *   1.50 to 1.75   the fingertips touch and hold
 *   1.75 to 2.55   they softly back away
 *   1.80 to 2.15   a tiny spark pops in the gap
 *   2.15 to 2.30   it bursts: confetti flies out of it
 *   from 2.35      confetti falls across the card, forever; the hands breathe
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const PREMIUM_ACTIVATED = /* glsl */ `${PRELUDE}
const float IN_T0   = 0.15;
const float IN_T1   = 1.50;
const float AWAY_T0 = 1.75;
const float AWAY_T1 = 2.55;
const float SPARK_T0 = 1.80;
const float BURST_T = 2.15;
const float RAIN_T0 = 2.35;
const float ENTER   = 0.30;     /* how far out each hand starts: wholly off the card */
const float APART   = 0.042;    /* how far each backs away after the touch */
const float TIP_R   = 0.0115;   /* the index fingertip's radius: touching is 2 x this */
const int   NBURST  = 18;
const int   NCONF   = 34;
const float FALL_T  = 2.00;

float gT, gOff, gAway, gSpark, gBreath;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

float taper(vec3 p, vec3 a, vec3 b, float ra, float rb){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
vec3 dir2(float a){ return vec3(cos(a), sin(a), 0.0); }

/* ONE FINGER: three phalanges from the knuckle m, setting off at angle a
   in the hand's plane, bending down by b at each joint and curling a
   little away from the viewer by c */
float finger(vec3 p, vec3 m, float a, float b, float c, vec3 l, float r){
  vec3 j1 = m  + dir2(a) * l.x;            j1.z -= c;
  vec3 j2 = j1 + dir2(a - b) * l.y;        j2.z -= 2.0 * c;
  vec3 j3 = j2 + dir2(a - 2.0 * b) * l.z;  j3.z -= 3.0 * c;
  float d = taper(p, m, j1, r, 0.92 * r);
  d = smin(d, taper(p, j1, j2, 0.92 * r, 0.84 * r), 0.004);
  d = smin(d, taper(p, j2, j3, 0.84 * r, 0.78 * r), 0.004);
  return d;
}

/* ONE HAND, back toward the viewer, pointing along +x. The index
   fingertip is near the origin. */
float fingers(vec3 p){
  /* the index: long and nearly straight */
  float d = finger(p, vec3(-0.106,  0.000, 0.000),  0.00, 0.03, 0.000, vec3(0.050, 0.032, 0.022), 0.0150);
  /* middle, ring, little: loose, fanned downward, each a little more bent */
  d = min(d, finger(p, vec3(-0.110, -0.031, -0.002), -0.26, 0.30, 0.004, vec3(0.050, 0.034, 0.025), 0.0148));
  d = min(d, finger(p, vec3(-0.115, -0.060, -0.004), -0.50, 0.34, 0.005, vec3(0.045, 0.031, 0.023), 0.0138));
  d = min(d, finger(p, vec3(-0.123, -0.085, -0.006), -0.78, 0.34, 0.005, vec3(0.034, 0.025, 0.020), 0.0122));
  return d;
}
float thumb(vec3 p){
  /* along the top, angled up and forward, in front of the palm */
  float d = taper(p, vec3(-0.205, 0.006, 0.010), vec3(-0.158, 0.040, 0.016), 0.022, 0.018);
  d = smin(d, taper(p, vec3(-0.158, 0.040, 0.016), vec3(-0.124, 0.058, 0.016), 0.018, 0.0150), 0.004);
  d = smin(d, taper(p, vec3(-0.124, 0.058, 0.016), vec3(-0.100, 0.064, 0.014), 0.0150, 0.0125), 0.004);
  return d;
}
float handBase(vec3 p){
  /* a cheap bound first: a fat capsule round the whole hand and wrist */
  float bound = taper(p, vec3(-0.06, -0.035, 0.0), vec3(-0.52, -0.045, 0.0), 0.115, 0.115);
  if(bound > 0.02) return bound;
  float d = fingers(p);
  /* the back of the hand, and the knuckles standing a little proud of it */
  float palm = sdRoundBox3(rotZ(-0.10) * (p - vec3(-0.168, -0.040, -0.002)), vec3(0.052, 0.056, 0.014), 0.012);
  vec3 k = p - vec3(-0.112, 0.0, 0.008);
  float knuckles = sdSphere(k, 0.015);
  knuckles = min(knuckles, sdSphere(k - vec3(-0.004, -0.031, -0.002), 0.015));
  knuckles = min(knuckles, sdSphere(k - vec3(-0.009, -0.060, -0.004), 0.014));
  knuckles = min(knuckles, sdSphere(k - vec3(-0.017, -0.085, -0.006), 0.012));
  palm = smin(palm, knuckles, 0.010);
  d = smin(d, palm, 0.010);
  d = smin(d, thumb(p), 0.012);
  /* the wrist, running off the edge of the card */
  d = smin(d, taper(p, vec3(-0.215, -0.036, -0.002), vec3(-0.520, -0.050, -0.002), 0.040, 0.046), 0.018);
  return d;
}

vec3 leftSpace(vec3 p){
  vec3 q = p - vec3(-(TIP_R + gOff + gAway), 0.002 + gBreath, 0.0);
  return rotY(0.22) * rotZ(0.05) * q;
}
vec3 rightSpace(vec3 p){
  vec3 q = p - vec3(TIP_R + gOff + gAway, -0.002 - gBreath, 0.0);
  q.x = -q.x;
  return rotY(0.22) * rotZ(0.09) * q;
}
float hands(vec3 p){ return min(handBase(leftSpace(p)), handBase(rightSpace(p))); }

/* THE SPARK: tiny, a flat four-point star facing the viewer, pale core */
const vec3 SPARK_C = vec3(0.0, 0.0, 0.004);
float spark(vec3 p){
  if(gSpark <= 0.001) return 1.0;
  vec3 q = (p - SPARK_C) / gSpark;
  q = rotZ(0.12 * sin(gT * 2.0)) * q;
  vec3 a = abs(q);
  float sx = max(length(a.yz) - max(0.0, 0.0075 * (1.0 - a.x / 0.024)), a.x - 0.024);
  float sy = max(length(a.xz) - max(0.0, 0.0075 * (1.0 - a.y / 0.028)), a.y - 0.028);
  return min(smin(sx, sy, 0.003), sdSphere(q, 0.0055)) * gSpark;
}

/* a piece of confetti, small, in its own spin */
float bit(vec3 q, float fi){
  return hash1(fi + 17.0) < 0.6
    ? sdRoundBox3(q, vec3(0.012, 0.0075, 0.0025), 0.001)
    : sdRoundCylY(vec3(q.x, q.z, q.y), 0.0025, 0.0085, 0.001);
}

/* THE BURST: pieces thrown out of the spark in every direction, falling
   away under gravity and out of the card */
float burst(vec3 p, out float tone){
  float tau = gT - BURST_T;
  tone = 0.0;
  if(tau < 0.0 || tau > 1.6) return 1.0;
  float grow = smoothstep(0.0, 0.08, tau);
  float d = 1.0;
  for(int i = 0; i < NBURST; i++){
    float fi = float(i) + 40.0;
    float a = 6.2832 * float(i) / float(NBURST) + 0.5 * hash1(fi);
    float v = 0.32 + 0.30 * hash1(fi + 3.0);
    vec3 c = SPARK_C + vec3(cos(a) * v * tau, sin(a) * v * tau - 0.75 * tau * tau, (hash1(fi + 6.0) - 0.5) * 0.10 * tau);
    float spin = tau * (5.0 + 5.0 * hash1(fi + 13.0));
    if(length(p - c) > d + 0.016) continue;   /* too far to matter: skip the spin */
    vec3 q = rotX(spin) * rotZ(0.7 * spin + fi) * (p - c);
    float di = grow > 0.01 ? bit(q / grow, fi) * grow : 1.0;
    if(di < d){ d = di; tone = mod(float(i), 2.0); }
  }
  return d;
}

/* THE RAIN, as in success-flutter, scaled to this close-up */
float rain(vec3 p, out float tone){
  float d = 1.0; tone = 0.0;
  for(int i = 0; i < NCONF; i++){
    float fi = float(i);
    float born = RAIN_T0 + hash1(fi + 1.0) * FALL_T;
    if(gT < born) continue;
    float u = fract((gT - born) / FALL_T);
    float cycle = floor((gT - born) / FALL_T);
    float z = mix(-0.10, 0.12, hash1(fi + 9.0 + cycle));
    float x = mix(-0.30, 0.30, hash1(fi * 3.1 + cycle * 7.7));
    float sway = 0.020 * sin(gT * (2.2 + 1.6 * hash1(fi + 5.0)) + fi);
    vec3 q = p - vec3(x + sway, mix(0.27, -0.27, u), z);
    if(length(q) > d + 0.016) continue;
    float spin = gT * (3.0 + 4.0 * hash1(fi + 13.0));
    float di = bit(rotX(spin) * rotZ(0.7 * spin + fi) * q, fi);
    if(di < d){ d = di; tone = mod(fi, 2.0); }
  }
  return d;
}

float map(vec3 p){
  float tone;
  float d = min(hands(p), spark(p));
  d = min(d, burst(p, tone));
  return min(d, rain(p, tone));
}

void main(){
  gT = u_time;
  /* in from the sides, easing to the touch */
  float u = clamp((gT - IN_T0) / (IN_T1 - IN_T0), 0.0, 1.0);
  float e = u * u * (3.0 - 2.0 * u);
  e = 1.0 - (1.0 - e) * (1.0 - e);
  gOff  = ENTER * (1.0 - e);
  /* then softly apart */
  gAway = APART * smoothstep(AWAY_T0, AWAY_T1, gT);
  gBreath = 0.0025 * sin(max(0.0, gT - AWAY_T1) * 1.7);
  /* the spark pops with an overshoot, swells a beat, then bursts to nothing */
  float su = clamp((gT - SPARK_T0) / 0.18, 0.0, 1.0);
  float pop = su < 1.0 ? sin(su * 2.0944) / 0.8660 : 1.0;
  gSpark = su <= 0.0 ? 0.0 : pop * (1.0 + 0.6 * smoothstep(BURST_T - 0.06, BURST_T, gT)) * (1.0 - smoothstep(BURST_T, BURST_T + 0.15, gT));

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, -0.030, 1.50);
  vec3 ta = vec3(0.0, -0.030, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.30);

  float t = 1.20;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * t);
    if(d < 0.0008){ hit = true; break; }
    t += d;
    if(t > 1.90) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  float tone;
  if(spark(pos) < 0.002) dens = length(pos - SPARK_C) < 0.0065 * max(gSpark, 0.01) ? 0.06 : max(dens, 0.94);
  else if(hands(pos) < 0.002) dens = 0.12 + 0.88 * dens;   /* skin toned up so it never washes out */
  else if(burst(pos, tone) < 0.002 || rain(pos, tone) < 0.002){ if(tone > 0.5) dens = max(dens, 0.92); }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * Premium is on: two hands come in from the sides, touch, back away, and
 * the spark between them bursts into confetti. Still at 2.90 s: the hands
 * apart, the confetti falling.
 */
export function PremiumActivated(props: SpotProps) {
  return <SpotIllustration source={PREMIUM_ACTIVATED} width={220} still={2.9} {...props} />;
}

export const PREMIUM_ACTIVATED_SOURCE = PREMIUM_ACTIVATED;
