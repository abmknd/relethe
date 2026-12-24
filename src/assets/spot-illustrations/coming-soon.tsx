import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/coming-soon.webp';

/**
 * 7 · A ROCKET THAT IS ABOUT TO GO, AND DOESN'T.
 *
 * For the coming-soon states: Communities and Subscription. It replaces the
 * scaffold in the build order. A compact, stout rocket stands upright in a
 * forked launch stand. Its engine sputters twice, each time rocking it a few
 * degrees on its pivot and coughing out one small puff, and then it settles
 * back upright and waits. Imminent, but not yet. It never launches.
 *
 * THE ROCKET has the classic outline, because at 180 rows the outline is
 * all that reads: a tall round body about three times its width, a tall
 * pointed nose with a soft tip, ONE round porthole facing you, a carved band
 * round the lower body, a flared nozzle hollowed from below, and three big
 * swept fins, left, right and back, that are also its legs. The first build
 * was stubby with four fins on the diagonals and stood in a side cradle; it
 * read as a capsule or a bottle. The silhouette fixed it, and the porthole
 * is the one detail worth breaking "no portholes" for.
 *
 * THE STAND is a low round pad the fins stand on, the object's own base and
 * not a scene. The rocket rocks ON ITS FEET: leaning left it pivots on the
 * left foot and the right one lifts, and the other way round, a rigid
 * rotation about the planted foot, so it never sinks into the pad.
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
 * moment and drifts out, up and toward you on its own, not with the rocket,
 * clear of the pale pad so it reads against empty card. It grows a
 * little, and fades by its density thinning in the dither, to nothing,
 * inside its own window.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const COMING_SOON = /* glsl */ `${PRELUDE}
const float CYCLE  = 4.50;
const float YAW    = 0.25;      /* a slight turn: the side fins stay in silhouette */

/* THE ROCKET, upright on y: classic proportions, about three bodies tall */
const float BODY_R = 0.066;
const float BODY_H = 0.115;     /* half height */
const float BODY_Y = 0.000;     /* centre */
const float NOSE_H = 0.140;     /* a tall pointed nose, its tip still round */
const float NOSE_TIP = 0.016;
const float NOZ_TOP = BODY_Y - BODY_H;    /* the body's floor */
const float NOZ_H  = 0.040;
const float NOZ_BOT = NOZ_TOP - NOZ_H;

/* THE PAD it stands on, on its fins */
const float PAD_R  = 0.178;
const float PAD_TOP = FLOORY + 0.020;
const float FOOT_R = 0.160;     /* how far out the fins' feet are */
const vec3  PORT   = vec3(0.0, 0.032, 0.0);   /* the porthole's height */
const float PORT_R = 0.027;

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

/* One fin, in its own frame: r out from the axis, y up, t through it. A big
   swept fin that is also a leg: root along the lower body, sweeping out and
   down to a foot on the pad. */
float fin(vec3 f){
  vec2 p = vec2(f.x, f.y);
  vec2 A = vec2(0.048, -0.005), B = vec2(0.048, -0.112);
  vec2 C = vec2(FOOT_R, PAD_TOP + 0.002), D = vec2(FOOT_R + 0.004, -0.130);
  float d2 = max(max(edge(p, A, B), edge(p, B, C)), max(edge(p, C, D), edge(p, D, A)));
  vec2 w = vec2(d2 + 0.005, abs(f.z) - 0.013 + 0.005);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.005;
}

/* Which way the porthole faces: straight at the camera, in object space. */
vec3 portDir(){ return vec3(-sin(YAW), 0.0, cos(YAW)); }

float rocket(vec3 p){
  /* body and nose, blended at the shoulder */
  float d = sdRoundCylY(p - vec3(0.0, BODY_Y, 0.0), BODY_H, BODY_R, 0.020);
  d = smin(d, sdRoundConeY(p - vec3(0.0, BODY_Y + BODY_H - 0.010, 0.0), BODY_R - 0.002, NOSE_TIP, NOSE_H), 0.016);
  /* one carved band round the lower body */
  vec3 b = p - vec3(0.0, BODY_Y - 0.068, 0.0);
  d = max(d, -(length(vec2(length(b.xz) - BODY_R, b.y)) - 0.0060));

  /* the porthole: a raised rim on the body, facing you */
  vec3 n = portDir();
  vec3 v = p - (PORT + n * BODY_R);
  float h = dot(v, n);
  float rr = length(v - h * n);
  d = min(d, length(vec2(rr - PORT_R, h)) - 0.0068);

  /* three fins: left, right and back, so their silhouettes stand out at the
     sides and the front stays open for the window and the exhaust */
  d = smin(d, fin(vec3( p.x, p.y, p.z)), 0.006);
  d = smin(d, fin(vec3(-p.x, p.y, p.z)), 0.006);
  d = smin(d, fin(vec3(-p.z, p.y, p.x)), 0.006);

  /* the nozzle: a short flared bell, hollowed from below */
  vec3 nz = p - vec3(0.0, NOZ_TOP - 0.5 * NOZ_H, 0.0);
  float bell = sdCappedCone(nz, 0.5 * NOZ_H, 0.046, 0.032) - 0.004;
  float hole = sdCappedCone(nz + vec3(0.0, 0.010, 0.0), 0.5 * NOZ_H, 0.035, 0.015);
  d = min(d, max(bell, -hole));
  return d;
}

/* THE PAD: a low round plinth the fins stand on. The stand is the object's
   own base, not a scene. */
float stand(vec3 p){
  return sdRoundCylY(p - vec3(0.0, FLOORY + 0.010, 0.0), 0.010, PAD_R, 0.005);
}

/* World to rocket space: the turn, then the rock. It rocks ON ITS FEET:
   leaning left it pivots on the left foot, leaning right on the right, so
   one fin stays planted and the other lifts, as a standing thing would. */
vec3 objSpace(vec3 p){ return gYaw * p; }
vec3 rocketSpace(vec3 o){
  vec3 piv = vec3(gRock > 0.0 ? -FOOT_R : FOOT_R, PAD_TOP, 0.0);
  return rotZ(gRock) * (o - piv) + piv;
}

/* THE PUFFS. Released at the nozzle at time t0, out to one side and up, a
   little toward the viewer, two blended lobes that swell, then shrink. */
vec3 puffPos(float e, float side, float big){
  float out1 = 1.0 - (1.0 - e) * (1.0 - e);
  /* out of the nozzle toward the viewer and to one side, so nothing of the
     stand is ever in front of it, and rising as it goes */
  return vec3(side * 0.150 * big * out1,
              NOZ_BOT - 0.012 + 0.140 * e * (0.4 + 0.6 * e),
              0.100 * out1);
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
  gRock = kick(gT, 0.70, 0.060) + kick(gT, 1.60, -0.080);   /* about 3.5 and 4.5 degrees, on its feet */

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.14, 1.60);
  vec3 ta = vec3(0.008, -0.002, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.55);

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
  /* THE WINDOW: glass inside the rim, darker than the hull, with one glint */
  {
    vec3 r = rocketSpace(o);
    vec3 n = portDir();
    vec3 v = r - (PORT + n * BODY_R);
    float h = dot(v, n);
    vec3 inpl = v - h * n;
    float rr = length(inpl);
    if(rr < PORT_R - 0.004 && abs(h) < 0.012 && dot(normalize(r.xz), n.xz) > 0.5){
      vec3 up = vec3(0.0, 1.0, 0.0);
      vec3 sx = normalize(cross(up, n));
      vec2 u = vec2(dot(inpl, sx), dot(inpl, up)) / PORT_R;
      bool glint = abs(length(u - vec2(0.10, -0.10)) - 0.55) < 0.11 && u.x < -0.05 && u.y > 0.05;
      dens = glint ? 0.0 : 0.62;
    }
  }
  /* exhaust is pale, a soft fill inside an inked outline, and it thins */
  if(puff(o, 0.72, -1.0, 1.0, f1) < 0.002)       dens = (0.10 + 0.50 * dens) * (1.0 - smoothstep(0.45, 1.0, f1));
  else if(puff(o, 1.62, 1.0, 1.25, f2) < 0.002)  dens = (0.10 + 0.50 * dens) * (1.0 - smoothstep(0.45, 1.0, f2));
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A stout rocket in its stand sputters twice, rocks, puffs, and waits.
 * Coming soon.
 */
export function ComingSoon(props: SpotProps) {
  return <SpotIllustration source={COMING_SOON} width={200} still={0.3} poster={poster} {...props} />;
}

export const COMING_SOON_SOURCE = COMING_SOON;
