/**
 * THE ROCKET AND ITS PAD, shared by `coming-soon` and `blast-off`, as `train.ts` is by
 * the two trains. Each brings its own timeline, `map()` and `main()`.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const ROCKET = /* glsl */ `const float YAW    = 0.25;      /* a slight turn: the side fins stay in silhouette */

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

/* THE WINDOW: glass inside the rim, darker than the hull, with one glint.
   Takes a point on the rocket and gives back its density. */
float glass(vec3 r, float dens){
  vec3 n = portDir();
  vec3 v = r - (PORT + n * BODY_R);
  float h = dot(v, n);
  vec3 inpl = v - h * n;
  if(length(inpl) >= PORT_R - 0.004 || abs(h) >= 0.012 || dot(normalize(r.xz), n.xz) <= 0.5) return dens;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec2 u = vec2(dot(inpl, normalize(cross(up, n))), dot(inpl, up)) / PORT_R;
  bool glint = abs(length(u - vec2(0.10, -0.10)) - 0.55) < 0.11 && u.x < -0.05 && u.y > 0.05;
  return glint ? 0.0 : 0.62;
}
`;
