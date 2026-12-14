import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 4 · A BUTTERFLY LIFTS OFF, AND IT RAINS CONFETTI.
 *
 * The success mark. A butterfly facing the viewer, wings open, flapping. It
 * starts low, rises with quicker beats so the lift is unmistakable, and as it
 * reaches the top the confetti starts to fall, and never stops: a steady,
 * tumbling, swaying rain round a butterfly hovering on its wingbeats.
 *
 * SATURATE, THEN LOOP. The lift is the one-time arrival and its clock pins.
 * The flapping, the hover bob and the rain all run on, and none of them
 * reverses: confetti falls, it does not come back.
 *
 * THE WINGS ARE AUTHORED. Shape is geometry: a forewing and a hindwing a side,
 * thin slabs hinged at the body. Pattern is density, written on the wing in
 * its own flat coordinates after the march: a dark border set with pale
 * dots, veins fanning from the root, a pale field that deepens toward the
 * body, and an eyespot on each hindwing. Shading could never draw veins.
 *
 * THE RAIN STAYS IN THE CARD. Each piece is born small near the top, grows,
 * falls swaying and tumbling, and shrinks away before the bottom, then is
 * born again at its own phase. So the rain is continuous without a single
 * piece ever crossing an edge, and it starts staggered, a few pieces at a
 * time, as the butterfly arrives.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const BUTTERFLY = /* glsl */ `${PRELUDE}
const float LIFT_T0 = 0.40;     /* starts low, then rises */
const float LIFT_T1 = 1.50;
const float Y_LOW   = -0.115;
const float Y_HIGH  =  0.020;
const float FLAP_HZ = 2.20;     /* the hover beat */
const float BOOST   = 1.60;     /* extra beats a second while lifting */
const float RAIN_T0 = 1.10;     /* the rain starts as it reaches the top */
const int   NCONF   = 36;
const float BSCALE  = 1.30;     /* the butterfly, against the rain */
const float FALL_T  = 2.80;     /* s, one piece top to bottom */

float gT, gY, gA;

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
  float born = RAIN_T0 + ph * FALL_T * 0.9;      /* staggered start */
  tone = mod(fi, 2.0);
  if(gT < born) return 1.0;
  float u = fract((gT - born) / FALL_T);
  float cycle = floor((gT - born) / FALL_T);
  /* a fresh lane every time round, so the rain never repeats in step */
  float lane = hash1(fi * 3.1 + cycle * 7.7);
  float x = mix(-0.27, 0.27, lane);
  float sway = 0.030 * sin(gT * (2.2 + 1.6 * hash1(fi + 5.0)) + fi);
  float y = mix(0.275, -0.250, u);
  float z = mix(-0.10, 0.14, hash1(fi + 9.0 + cycle));
  float size = smoothstep(0.0, 0.10, u) * (1.0 - smoothstep(0.86, 1.0, u));
  if(size <= 0.0) return 1.0;
  vec3 q = p - vec3(x + sway, y, z);
  float spin = gT * (3.0 + 4.0 * hash1(fi + 13.0));
  q = rotX(spin) * rotZ(0.7 * spin + fi) * q;
  float shape = hash1(fi + 17.0);
  float d = shape < 0.6
    ? sdRoundBox3(q / size, vec3(0.020, 0.012, 0.0035), 0.0015)   /* cards */
    : sdRoundCylY(vec3(q.x, q.z, q.y) / size, 0.0035, 0.013, 0.0015);   /* discs */
  return d * size;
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
  return min(butterfly((p - vec3(0.0, gY, 0.0)) / BSCALE) * BSCALE, rain(p, tone));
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
  /* THE LIFT, once: low and slow to high, with extra beats while it climbs.
     The beat's phase is the integral of its rate, so speeding up never jumps. */
  float lift = smoothstep(LIFT_T0, LIFT_T1, gT);
  float phase = FLAP_HZ * gT + BOOST * clamp(gT - LIFT_T0, 0.0, LIFT_T1 - LIFT_T0);
  float bob = 0.010 * sin(6.2832 * 0.55 * gT) * lift;
  gY = mix(Y_LOW, Y_HIGH, lift) + bob;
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
  vec3  bp   = (pos - vec3(0.0, gY, 0.0)) / BSCALE;
  float tone;
  float rd2 = rain(pos, tone);
  if(rd2 < 0.0020){
    if(tone > 0.5) dens = max(dens, 0.92);     /* every other piece solid */
  } else if(wings(bp) < 0.0016){
    dens = wingInk(wingSpace(bp).xy);
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A butterfly lifts off and hovers while confetti rains round it, for good.
 */
export function SuccessButterfly(props: SpotProps) {
  return <SpotIllustration source={BUTTERFLY} width={220} still={5.905} {...props} />;
}

export const BUTTERFLY_SOURCE = BUTTERFLY;
