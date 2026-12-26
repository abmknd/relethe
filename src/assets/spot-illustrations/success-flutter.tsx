import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/success-flutter.webp';

/**
 * 4 · A BUTTERFLY FLIES OFF, AND CONFETTI FALLS IN BEHIND IT.
 *
 * The success mark. A butterfly facing the viewer, wings open, flapping. It
 * eases off the mark on quickening beats and keeps climbing, a little away
 * from the viewer, until the card has clipped it out of the top. As it goes,
 * confetti starts falling in from above and never stops: a steady, tumbling,
 * swaying rain across the whole width of the card.
 *
 * SATURATE, THEN LOOP. The flight is the one-time arrival and its clock pins
 * with the butterfly gone. The rain runs on. Nothing reverses and nothing
 * comes back: confetti falls, the butterfly has left.
 *
 * THE CARD CLIPS IT, ON PURPOSE, like the train: the butterfly leaves through
 * the top edge and every piece of confetti enters at the top and leaves at
 * the bottom. A rain that stayed inside the card looked like a snow globe.
 *
 * THE WINGS ARE AUTHORED. Shape is geometry: a forewing and a hindwing a side,
 * thin slabs hinged at the body. Pattern is density, written on the wing in
 * its own flat coordinates after the march: a dark border set with pale
 * dots, veins fanning from the root, a pale field that deepens toward the
 * body, and an eyespot on each hindwing. Shading could never draw veins.
 *
 * THE RAIN IS EVEN. Every piece is reborn on a fresh lane across the full
 * width each time it falls, nearer pieces on narrower lanes so perspective
 * does not crowd them to the middle: measured, each tenth of the card's
 * width carries 6 to 11 percent of the ink. Its first falls are staggered
 * over one fall time, so it arrives a few pieces at a time.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const FLUTTER = /* glsl */ `${PRELUDE}
const float LIFT_T0 = 0.10;     /* off the mark almost at once */
const float CLIMB   = 3.40;     /* s, from lift-off to clear of the top edge: slow */
const float Y_LOW   = -0.115;
const float RISE    = 0.720;    /* far enough that it is gone, wingtips and all */
const float AWAY    = 0.180;    /* and a little away from the viewer as it goes */
const float FLAP_HZ = 2.20;     /* the beat at rest */
const float BOOST   = 1.60;     /* extra beats a second while climbing */
const float RAIN_T0 = 0.80;     /* the rain starts falling in as it climbs out */
const int   NCONF   = 54;
const float BSCALE  = 1.30;     /* the butterfly, against the rain */
const float FALL_T  = 2.30;     /* s, one piece top to bottom */

float gT, gY, gZ, gA, gRW;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

/* A 2D ellipse, tilted: close enough near the edge, which is all the wing
   outline and the border band ask of it. */
float ell2(vec2 p, vec2 c, vec2 r, float a){
  p -= c;
  float ca = cos(a), sa = sin(a);
  p = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  return (length(p / r) - 1.0) * min(r.x, r.y);
}

/* One wing pair's outline in its own flat plane, x outward from the hinge. */
float wing2(vec2 w){
  /* forewing long and swept up, hindwing rounder and lower */
  float fore = ell2(w, vec2(0.110, 0.058), vec2(0.118, 0.064), 0.52);
  float hind = ell2(w, vec2(0.074, -0.052), vec2(0.072, 0.062), -0.50);
  float d = smin(fore, hind, 0.020);
  return max(d, 0.010 - w.x);          /* nothing past the hinge */
}

/* Mirrored space to the wing's flat space: hinge at the body, swung back. */
vec3 wingSpace(vec3 p){
  vec3 m = vec3(abs(p.x), p.y, p.z);
  m -= vec3(0.012, 0.0, 0.0);
  return rotY(gA) * m + vec3(0.012, 0.0, 0.0);
}

float wings(vec3 p){
  vec3 w = wingSpace(p);
  float d2 = wing2(w.xy);
  vec2 q = vec2(d2, abs(w.z) - 0.0035);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - 0.0015;
}

float body(vec3 p){
  float d = sdCapsuleY(p - vec3(0.0, -0.052, 0.0), 0.050, 0.015);     /* abdomen */
  d = smin(d, sdSphere(p - vec3(0.0, 0.018, 0.0), 0.022), 0.010);     /* thorax */
  d = smin(d, sdSphere(p - vec3(0.0, 0.054, 0.004), 0.017), 0.006);   /* head */
  /* antennae: up and out, each ending in a club */
  vec3 m = vec3(abs(p.x), p.y, p.z);
  vec3 a = vec3(0.006, 0.066, 0.004), b = vec3(0.048, 0.132, -0.004);
  vec3 pa = m - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  d = min(d, length(pa - ba * h) - 0.0042);
  d = min(d, sdSphere(m - b, 0.0090));
  return d;
}

float butterfly(vec3 p){ return min(body(p), wings(p)); }

/* One piece of rain. Returns the distance; 'tone' says solid or not. */
float piece(vec3 p, int i, out float tone){
  float fi = float(i);
  float ph = hash1(fi + 1.0);
  float born = RAIN_T0 + ph * FALL_T;            /* staggered: it arrives a few at a time */
  tone = mod(fi, 2.0);
  if(gT < born) return 1.0;
  float u = fract((gT - born) / FALL_T);
  float cycle = floor((gT - born) / FALL_T);
  /* a fresh lane every time round, across the whole card, so the rain never
     repeats in step and never bunches in the middle */
  float lane = hash1(fi * 3.1 + cycle * 7.7);
  float z = mix(-0.12, 0.16, hash1(fi + 9.0 + cycle));
  float x = mix(-gRW, gRW, lane) * (1.0 - 0.45 * z);   /* nearer pieces need less x to reach the edge */
  float sway = 0.034 * sin(gT * (2.2 + 1.6 * hash1(fi + 5.0)) + fi);
  /* IN AT THE TOP, OUT AT THE BOTTOM. It falls into the card from above
     the edge and out through the bottom, clipped by the card both ways. */
  float y = mix(0.42, -0.42, u);
  vec3 q = p - vec3(x + sway, y, z);
  float spin = gT * (3.0 + 4.0 * hash1(fi + 13.0));
  q = rotX(spin) * rotZ(0.7 * spin + fi) * q;
  float shape = hash1(fi + 17.0);
  return shape < 0.6
    ? sdRoundBox3(q, vec3(0.020, 0.012, 0.0035), 0.0015)        /* cards */
    : sdRoundCylY(vec3(q.x, q.z, q.y), 0.0035, 0.013, 0.0015);  /* discs */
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
  float d = rain(p, tone);
  if(gY < Y_LOW + RISE)               /* once it is gone, it is gone */
    d = min(d, butterfly((p - vec3(0.0, gY, gZ)) / BSCALE) * BSCALE);
  return d;
}

/* THE WING PATTERN, in the wing's flat coordinates. */
float wingInk(vec2 w){
  float d2 = wing2(w);
  float inside = -d2;                                   /* depth from the edge */
  vec2  root = vec2(0.012, 0.0);
  vec2  r = w - root;
  float ang = atan(r.y, r.x);
  float rad = length(r);

  /* the border, dark, set with a row of pale dots along its middle */
  if(inside < 0.021){
    float k = fract(ang * 4.6 + (w.y < 0.0 ? 0.5 : 0.0));
    float along = abs(k - 0.5) * rad / 4.6;   /* arc length to the nearest dot centre */
    return length(vec2(along, inside - 0.0105)) < 0.0062 ? 0.10 : 0.96;
  }
  /* pale windows near the forewing tip, the way a monarch's are set */
  vec2 tip = w - vec2(0.150, 0.110);
  if(length(tip - vec2(0.000, 0.000)) < 0.0090 || length(tip - vec2(-0.020, 0.010)) < 0.0070) return 0.08;
  /* the eyespot on each hindwing: dark ring, pale heart */
  float eye = length(w - vec2(0.080, -0.064));
  if(eye < 0.019) return eye < 0.009 ? 0.12 : 0.94;

  /* veins fanning from the root, wide enough to survive the dither */
  float vk = abs(fract(ang * 1.6 + 0.5) - 0.5);
  if(vk * rad / 1.6 < 0.0030 && rad > 0.028) return 0.90;

  /* the field: pale, deepening toward the body */
  return mix(0.62, 0.16, smoothstep(0.020, 0.110, rad));
}

void main(){
  gT = u_time;
  /* on a modal the canvas bleeds to the dialog's width: rain across all of it */
  gRW = 0.40 + max(0.0, halfWidth(1.50, 2.20) - 0.5 * (220.0 / 180.0) * 1.50 / 2.20);
  /* THE CLIMB, once, slow and steady from the first beat. It leaves the
     mark AT SPEED and gathers a little more as it goes, so it reads as flying
     away rather than as being lifted to a shelf, and it goes on until the
     card has clipped it out completely. The first version started from zero
     speed (u squared): it moved about 3 px in its first second and a half
     and read as stuck on the ground. The beat's phase is the integral of its
     rate, so the extra beats while climbing never jump. */
  float u = clamp((gT - LIFT_T0) / CLIMB, 0.0, 1.0);
  float climb = u * (0.45 + 0.55 * u);
  float phase = FLAP_HZ * gT + BOOST * clamp(gT - LIFT_T0, 0.0, CLIMB);
  gY = Y_LOW + RISE * climb;
  gZ = -AWAY * climb;
  /* the stroke: open to the viewer at the bottom of it, swung well back at
     the top, never quite edge-on */
  gA = 0.12 + 0.95 * (0.5 + 0.5 * sin(6.2832 * phase));

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.50);
  vec3 ta = vec3(0.0, 0.010, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.20);

  float t = 1.0;
  bool hit = false;
  for(int i = 0; i < 96; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 2.4) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3  bp   = (pos - vec3(0.0, gY, gZ)) / BSCALE;
  float tone;
  float rd2 = rain(pos, tone);
  if(rd2 < 0.0020){
    if(tone > 0.5) dens = max(dens, 0.92);     /* every other piece solid */
  } else if(gY < Y_LOW + RISE && wings(bp) < 0.0016){
    dens = wingInk(wingSpace(bp).xy);
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A butterfly flies up and out of the card, and confetti falls in behind it,
 * for good.
 *
 * STILL 1.555 s: the wings at the open end of a stroke, the butterfly high in
 * the card and the first of the rain already falling under it.
 */
export function SuccessFlutter(props: SpotProps) {
  return <SpotIllustration source={FLUTTER} width={220} still={1.555} poster={poster} {...props} />;
}

export const FLUTTER_SOURCE = FLUTTER;
