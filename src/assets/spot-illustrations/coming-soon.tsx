import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 7 · A ROCKET THAT IS ABOUT TO GO, AND DOESN'T.
 *
 * For the coming-soon states: Communities and Subscription. It replaces the
 * scaffold in the build order. A compact, stout rocket stands upright in a
 * forked launch stand. Its engine sputters twice, each time rocking it a few
 * degrees on its pivot and coughing out one small puff, and then it settles
 * back upright and waits. Imminent, but not yet. It never launches.
 *
 * THE ROCKET is chunky on purpose: a short round-shouldered body, a broad
 * soft nose, four thick swept fins on the diagonals, a stout flared nozzle
 * hollowed so its mouth pools AO, and one carved band round the lower body.
 * No portholes, rivets, stripes or lettering.
 *
 * THE STAND is a cradle, not a scene: two thick arms rising from a short
 * crossbar to pads that cup the body at its left and right. The rocket rocks
 * about the point between those pads, so the rock is a rigid rotation about
 * the support and never about its own middle; at the pads' own height the
 * body barely moves, so it never pushes into them. The arms meet the body
 * between the fins, which sit on the diagonals, so nothing crosses at any
 * angle the rock reaches.
 *
 * ONE CYCLE, 4.5 s, no ping-pong:
 *
 *   0.00 to 0.60   quiet: upright, nothing moving
 *   0.60 to 1.50   first sputter: a rock one way, a puff out to the left
 *   1.50 to 2.50   second sputter, a little stronger: a rock the other way,
 *                  a bigger puff out to the right
 *   2.50 to 3.30   both rocks have decayed to exactly zero; the puffs thin
 *                  out and are gone
 *   3.30 to 4.50   completely still
 *
 * THE PUFFS ARE LEFT BEHIND. Each is released where the nozzle was at that
 * moment and drifts out and up on its own, not with the rocket. It grows a
 * little, and fades by its density thinning in the dither, to nothing,
 * inside its own window.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const COMING_SOON = /* glsl */ `${PRELUDE}
const float CYCLE  = 4.50;
const float YAW    = 0.35;      /* a slight turn: the fins read in depth, the cradle stays at the sides */

/* THE ROCKET, upright on y */
const float BODY_R = 0.075;
const float BODY_H = 0.100;     /* half height */
const float BODY_Y = -0.020;    /* centre */
const float NOSE_H = 0.105;
const float NOSE_TIP = 0.024;
const float NOZ_TOP = BODY_Y - BODY_H;    /* the body's floor */
const float NOZ_H  = 0.045;
const float NOZ_BOT = NOZ_TOP - NOZ_H;
const float PIN_Y  = -0.060;    /* the cradle's contact: the pivot of the rock */

/* THE STAND */
const float PAD_X  = BODY_R + 0.011;   /* the pads, either side of the body */
const float FOOT_X = 0.128;
const float FOOT_Y = FLOORY + 0.012;

float gRock, gT;
mat3 gYaw;

/* iq's capped cone: radius r1 at y = -h, r2 at y = +h. */
float sdCappedCone(vec3 p, float h, float r1, float r2){
  vec2 q  = vec2(length(p.xz), p.y);
  vec2 k1 = vec2(r2, h);
  vec2 k2 = vec2(r2 - r1, 2.0 * h);
  vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
  vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot(k2, k2), 0.0, 1.0);
  float sg = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return sg * sqrt(min(dot(ca, ca), dot(cb, cb)));
}

float sdSeg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* Signed distance to one edge of a counter-clockwise polygon. */
float edge(vec2 p, vec2 a, vec2 b){
  vec2 e = b - a;
  return dot(p - a, normalize(vec2(e.y, -e.x)));
}

/* One fin, in its own frame: r out from the axis, y up, t through it. A
   swept trapezoid, root along the body, tip lower and further out. */
float fin(vec3 f){
  vec2 p = vec2(f.x, f.y);
  vec2 A = vec2(0.055, -0.030), B = vec2(0.055, -0.128);
  vec2 C = vec2(0.150, -0.180), D = vec2(0.150, -0.118);
  float d2 = max(max(edge(p, A, B), edge(p, B, C)), max(edge(p, C, D), edge(p, D, A)));
  vec2 w = vec2(d2 + 0.005, abs(f.z) - 0.009 + 0.005);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.005;
}

float rocket(vec3 p){
  /* body and nose, blended at the shoulder */
  float d = sdRoundCylY(p - vec3(0.0, BODY_Y, 0.0), BODY_H, BODY_R, 0.022);
  d = smin(d, sdRoundConeY(p - vec3(0.0, BODY_Y + BODY_H - 0.012, 0.0), BODY_R - 0.002, NOSE_TIP, NOSE_H), 0.018);
  /* one carved band round the lower body */
  vec3 b = p - vec3(0.0, BODY_Y - 0.052, 0.0);
  d = max(d, -(length(vec2(length(b.xz) - BODY_R, b.y)) - 0.0065));

  /* four fins on the diagonals, by folding angle into one quadrant */
  float a = atan(p.z, p.x) - 0.25 * PI;
  a = mod(a + 0.25 * PI, 0.5 * PI) - 0.25 * PI;
  float r = length(p.xz);
  vec3 f = vec3(r * cos(a), p.y, r * sin(a));
  d = smin(d, fin(f), 0.006);

  /* the nozzle: a short flared bell, hollowed from below */
  vec3 n = p - vec3(0.0, NOZ_TOP - 0.5 * NOZ_H, 0.0);
  float bell = sdCappedCone(n, 0.5 * NOZ_H, 0.050, 0.034) - 0.004;
  float hole = sdCappedCone(n + vec3(0.0, 0.010, 0.0), 0.5 * NOZ_H, 0.038, 0.016);
  d = min(d, max(bell, -hole));
  return d;
}

float stand(vec3 p){
  vec3 m = vec3(abs(p.x), p.y, p.z);
  /* a cradle at the sides: each arm rises from its foot to a pad that cups
     the body at the pivot's height */
  float d = sdSeg(m, vec3(FOOT_X, FOOT_Y + 0.010, 0.0), vec3(PAD_X + 0.008, PIN_Y, 0.0), 0.016);
  d = min(d, sdRoundBox3(m - vec3(PAD_X + 0.004, PIN_Y, 0.0), vec3(0.010, 0.022, 0.026), 0.007));
  /* the feet and the crossbar that ties them, under the nozzle */
  d = min(d, sdRoundBox3(m - vec3(FOOT_X, FOOT_Y, 0.0), vec3(0.026, 0.012, 0.060), 0.006));
  d = min(d, sdRoundBox3(p - vec3(0.0, FOOT_Y - 0.002, 0.0), vec3(FOOT_X, 0.010, 0.020), 0.005));
  return d;
}

/* World to rocket space: the turn, then the rock about the pins. */
vec3 objSpace(vec3 p){ return gYaw * p; }
vec3 rocketSpace(vec3 o){
  vec3 piv = vec3(0.0, PIN_Y, 0.0);
  return rotZ(gRock) * (o - piv) + piv;
}

/* THE PUFFS. Released at the nozzle at time t0, out to one side and up, a
   little toward the viewer, two blended lobes that swell, then shrink. */
vec3 puffPos(float e, float side, float big){
  float out1 = 1.0 - (1.0 - e) * (1.0 - e);
  /* out of the nozzle toward the viewer and to one side, so nothing of the
     stand is ever in front of it, and rising as it goes */
  return vec3(side * 0.120 * big * out1,
              NOZ_BOT - 0.026 + 0.085 * e * e,
              0.140 * out1);
}
float puffR(float e, float big){
  return big * 0.040 * smoothstep(0.0, 0.16, e) * (1.0 - 0.35 * smoothstep(0.5, 1.0, e))
         * step(e, 0.999);
}
float puff(vec3 o, float t0, float side, float big, out float fade){
  float e = clamp((gT - t0) / 0.95, 0.0, 1.0);
  fade = e;
  float r = puffR(e, big);
  if(gT < t0 || r <= 0.0) return 1.0;
  vec3 c = puffPos(e, side, big);
  float d = sdSphere(o - c, r);
  /* three lobes, stout and blended: a cloud, not a ball, and nothing small
     enough to break up in the dither */
  d = smin(d, sdSphere(o - c - vec3(side * 0.70 * r, 0.40 * r, 0.0), 0.74 * r), 0.5 * r);
  d = smin(d, sdSphere(o - c - vec3(-side * 0.55 * r, 0.30 * r, 0.10 * r), 0.62 * r), 0.5 * r);
  return d;
}

float map(vec3 pw){
  vec3 o = objSpace(pw);
  float d = min(stand(o), rocket(rocketSpace(o)));
  /* the puffs are in world-ish object space: they do not rock */
  float f;
  d = min(d, puff(o, 0.72, -1.0, 1.0, f));
  d = min(d, puff(o, 1.62,  1.0, 1.25, f));
  return d;
}

/* One sputter's rock: a kick, a damped swing, windowed to exactly zero. */
float kick(float t, float t0, float amp){
  float k = t - t0;
  if(k <= 0.0) return 0.0;
  return amp * sin(22.0 * k) * exp(-5.0 * k) * (1.0 - smoothstep(0.55, 0.85, k));
}

void main(){
  gT = mod(u_time, CYCLE);
  gYaw = rotY(YAW);
  gRock = kick(gT, 0.70, 0.075) + kick(gT, 1.60, -0.095);   /* about 4 and 5.5 degrees */

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.012, 0.12, 1.60);
  vec3 ta = vec3(0.012, -0.025, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.85);

  float t = 0.9;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3  o    = objSpace(pos);
  /* A PUFF thins out as it goes: its density falls to nothing, so the dither
     drops its dots and it fades rather than shrinking to a point. */
  float f1, f2;
  /* exhaust is pale, a soft fill inside an inked outline, and it thins */
  if(puff(o, 0.72, -1.0, 1.0, f1) < 0.002)       dens = (0.06 + 0.45 * dens) * (1.0 - smoothstep(0.35, 1.0, f1));
  else if(puff(o, 1.62, 1.0, 1.25, f2) < 0.002)  dens = (0.06 + 0.45 * dens) * (1.0 - smoothstep(0.35, 1.0, f2));
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A stout rocket in its stand sputters twice, rocks, puffs, and waits.
 * Coming soon.
 */
export function ComingSoon(props: SpotProps) {
  return <SpotIllustration source={COMING_SOON} width={200} still={0.3} {...props} />;
}

export const COMING_SOON_SOURCE = COMING_SOON;
