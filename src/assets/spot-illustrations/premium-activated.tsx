import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * PREMIUM ACTIVATED · TWO HANDS REACH, A SPARK CATCHES, CONFETTI FALLS.
 *
 * The success pop-up after a user goes premium: "You're now on premium.
 * Synthesizer is now fully accessible to you." Two sculptural hands, after
 * the Creation of Adam composition, reach in toward each other and stop a
 * hair apart. As they near, a crisp four-point spark lights in the gap
 * between the index fingertips, and confetti starts falling across the
 * whole card.
 *
 * SATURATE, THEN LOOP A GESTURE (illustration.md, section on loop patterns).
 * The reach happens once and saturates; after it the hands only breathe, the
 * spark pulses on the spot, and the rain runs forever on its own clock, the
 * same rain as success-flutter.
 *
 * NOTHING CROSSES A FRAME EDGE EXCEPT THE RAIN. The guide had the forearms
 * running off the card. Here each arm ends in a draped sleeve cuff well
 * inside the frame, and the reach is short enough that the cuffs never touch
 * an edge. The rain is the accepted exception, as in success-flutter: it
 * falls in through the top and out through the bottom.
 *
 * SCULPTURAL ANATOMY. No thin separate fingers, which the dither turns to
 * crumbs at this size: each hand is smin-blended masses (a wrist, an arched
 * palm, one ridge of curled fingers, a tucked thumb) and one bold extended
 * index finger, about seven pixels thick at 180.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const PREMIUM_ACTIVATED = /* glsl */ `${PRELUDE}
const float REACH_T0 = 0.10;    /* the hands set off almost at once */
const float REACH_DT = 0.90;    /* s, an ease-out into the poised reach */
const float SPARK_T0 = 0.80;    /* the spark lights as the fingertips near */
const float RAIN_T0  = 0.86;    /* and the confetti starts on the spark */
const int   NCONF    = 54;
const float FALL_T   = 2.30;    /* s, one piece top to bottom */
const float SLIDE    = 0.050;
const float HS       = 1.22;    /* the hands are drawn this much larger than the guide's numbers */   /* how far each hand travels: short, so the cuffs stay in frame */

float gT, gReach, gSpark, gBreath;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

/* a capsule between two points, tapering from ra to rb */
float taper(vec3 p, vec3 a, vec3 b, float ra, float rb){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

/* ONE HAND, reaching toward +x. The tip of the index finger is the origin;
   the wrist and the sleeve run back toward -x. */
float handBase(vec3 p){
  /* the extended index finger, bold, gently arched to the tip */
  float d = smin(taper(p, vec3(-0.095, 0.014, 0.0), vec3(-0.044, 0.008, 0.0), 0.0175, 0.0145),
                 taper(p, vec3(-0.044, 0.008, 0.0), vec3(-0.008, 0.000, 0.0), 0.0145, 0.0110), 0.008);
  /* the arched palm */
  d = smin(d, sdRoundBox3(rotZ(-0.10) * (p - vec3(-0.145, -0.004, 0.0)), vec3(0.052, 0.024, 0.024), 0.016), 0.022);
  /* the curled fingers as one ridge, so the AO finds the fold */
  float c1 = taper(p, vec3(-0.102, -0.014, -0.005), vec3(-0.072, -0.032, -0.006), 0.016, 0.013);
  float c2 = taper(p, vec3(-0.118, -0.022,  0.002), vec3(-0.092, -0.042,  0.000), 0.016, 0.013);
  float c3 = taper(p, vec3(-0.136, -0.026,  0.008), vec3(-0.115, -0.044,  0.006), 0.015, 0.012);
  d = smin(d, smin(smin(c1, c2, 0.014), c3, 0.014), 0.016);
  /* the thumb along the near side of the palm */
  d = smin(d, taper(p, vec3(-0.158, 0.002, 0.016), vec3(-0.108, 0.018, 0.018), 0.016, 0.0115), 0.014);
  /* the wrist and a short forearm */
  d = smin(d, taper(p, vec3(-0.190, -0.006, 0.0), vec3(-0.228, 0.000, 0.0), 0.027, 0.031), 0.022);
  return d;
}

/* THE SLEEVE: a draped cuff the forearm comes out of, so the arm has
   somewhere to end inside the frame */
float sleeve(vec3 p){
  float s = taper(p, vec3(-0.228, 0.000, 0.0), vec3(-0.270, 0.004, 0.0), 0.038, 0.046);
  /* a rolled hem at the opening */
  vec3 h = rotZ(0.5 * PI) * (p - vec3(-0.228, 0.000, 0.0));
  float hem = sdTorusY(h, 0.038, 0.008);
  return smin(s, hem, 0.006);
}

/* the upper-left hand, reaching slightly down toward the spark */
vec3 godSpace(vec3 p){
  float slide = -SLIDE * (1.0 - gReach);
  vec3 q = p - vec3(-0.024 + slide, 0.032 - 0.35 * slide + gBreath, 0.010);
  return rotY(-0.16) * rotZ(-0.40) * q;   /* the arm runs up to the top left */
}
/* the lower-right hand, reaching up with a relaxed wrist, mirrored */
vec3 adamSpace(vec3 p){
  float slide = SLIDE * (1.0 - gReach);
  vec3 q = p - vec3(0.024 + slide, -0.026 - 0.42 * slide - 0.8 * gBreath, -0.008);
  q.x = -q.x;
  return rotY(-0.18) * rotZ(0.50) * q;    /* and this one down to the bottom right */
}
float hands(vec3 p){
  vec3 g = godSpace(p) / HS, a = adamSpace(p) / HS;
  return min(handBase(g), handBase(a)) * HS;
}
float sleeves(vec3 p){
  return min(sleeve(godSpace(p) / HS), sleeve(adamSpace(p) / HS)) * HS;
}

/* THE SPARK: a crisp four-point star in the gap, with a pale core */
float spark(vec3 p){
  if(gSpark <= 0.001) return 1.0;
  vec3 q = (p - vec3(0.0, 0.003, 0.002)) / gSpark;
  q = rotZ(0.10 * sin(gT * 1.4)) * q;   /* faces you, so it reads as a star and not a box */
  vec3 a = abs(q);
  float sx = max(length(a.yz) - max(0.0, 0.017 * (1.0 - a.x / 0.050)), a.x - 0.050);
  float sy = max(length(a.xz) - max(0.0, 0.017 * (1.0 - a.y / 0.058)), a.y - 0.058);
  float star = smin(sx, sy, 0.008);
  return min(star, sdSphere(q, 0.011)) * gSpark;
}
float sparkCore(vec3 p){
  if(gSpark <= 0.001) return 1.0;
  return sdSphere(p - vec3(0.0, 0.003, 0.002), 0.0125 * gSpark);
}

/* THE RAIN, as in success-flutter: in at the top, out at the bottom, a
   fresh lane every time round */
float piece(vec3 p, int i, out float tone){
  float fi = float(i);
  float born = RAIN_T0 + hash1(fi + 1.0) * FALL_T;
  tone = mod(fi, 2.0);
  if(gT < born) return 1.0;
  float u = fract((gT - born) / FALL_T);
  float cycle = floor((gT - born) / FALL_T);
  float lane = hash1(fi * 3.1 + cycle * 7.7);
  float z = mix(-0.14, 0.16, hash1(fi + 9.0 + cycle));
  float x = mix(-0.40, 0.40, lane) * (1.0 - 0.45 * z);
  float sway = 0.032 * sin(gT * (2.2 + 1.6 * hash1(fi + 5.0)) + fi);
  vec3 q = p - vec3(x + sway, mix(0.42, -0.42, u), z);
  float spin = gT * (3.0 + 4.0 * hash1(fi + 13.0));
  q = rotX(spin) * rotZ(0.7 * spin + fi) * q;
  return hash1(fi + 17.0) < 0.6
    ? sdRoundBox3(q, vec3(0.020, 0.012, 0.0035), 0.0015)
    : sdRoundCylY(vec3(q.x, q.z, q.y), 0.0035, 0.013, 0.0015);
}
float rain(vec3 p, out float tone){
  float d = 1.0; tone = 0.0;
  for(int i = 0; i < NCONF; i++){
    float tn;
    float di = piece(p, i, tn);
    if(di < d){ d = di; tone = tn; }
  }
  return d;
}

float map(vec3 p){
  float tone;
  float d = min(hands(p), sleeves(p));
  d = min(d, spark(p));
  return min(d, rain(p, tone));
}

void main(){
  gT = u_time;
  /* THE REACH, once: a quintic ease-out that saturates */
  float ru = clamp((gT - REACH_T0) / REACH_DT, 0.0, 1.0);
  float inv = 1.0 - ru;
  gReach = 1.0 - inv * inv * inv * inv * inv;
  /* then only a breath */
  gBreath = 0.0035 * sin(max(0.0, gT - REACH_T0 - REACH_DT) * 1.8) * gReach;
  /* THE SPARK pops in with an overshoot, then pulses calmly */
  float su = clamp((gT - SPARK_T0) / 0.28, 0.0, 1.0);
  float pop = su < 1.0 ? sin(su * 2.0944) / 0.8660 : 1.0 + 0.14 * sin((gT - SPARK_T0 - 0.28) * 3.4);
  gSpark = su <= 0.0 ? 0.0 : max(0.0, pop);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.04, 1.50);
  vec3 ta = vec3(0.0, 0.00, 0.00);
  vec3 rd = aimed(lookAt(ro, ta), p, 1.95);

  float t = 0.90;
  bool hit = false;
  for(int i = 0; i < 96; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 2.40) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  float tone;
  if(spark(pos) < 0.002) dens = sparkCore(pos) < 0.003 ? 0.06 : max(dens, 0.94);   /* a lit core in ink rays */
  else if(sleeves(pos) < 0.002) dens = 0.40 + 0.60 * dens;   /* cloth a step darker than skin */
  else if(hands(pos) < 0.002) dens = 0.14 + 0.86 * dens;     /* skin toned up so the palm does not wash out */
  else if(rain(pos, tone) < 0.002){ if(tone > 0.5) dens = max(dens, 0.92); }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * Premium is on: two hands reach, a spark lights between the fingertips,
 * and confetti falls. Still at 1.65 s: the hands poised at the spark with
 * the first confetti across the card.
 */
export function PremiumActivated(props: SpotProps) {
  return <SpotIllustration source={PREMIUM_ACTIVATED} width={220} still={1.65} {...props} />;
}

export const PREMIUM_ACTIVATED_SOURCE = PREMIUM_ACTIVATED;
