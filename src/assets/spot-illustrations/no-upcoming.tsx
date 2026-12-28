import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/no-upcoming.webp';

/**
 * 5 · NO-UPCOMING. A DESK CALENDAR TURNS A PAGE, AND THE CLOCK FINDS NOTHING
 * BOOKED. (Named upcoming-date until 14 Dec; that name now belongs to the
 * alarm clock, for when a meeting is coming.)
 *
 * For Upcoming and Events with nothing scheduled. An A-frame easel calendar
 * stands on the desk at a three-quarter turn, eight stout rings along its
 * top. The front page lifts, swings up and over the rings with a little bow
 * in the card, and slaps down on the back. The page it uncovers carries a
 * six-digit readout, and its digits roll through numbers and scrambled
 * segments like a departure board hunting for a time, slow, then lock back
 * to 00:00:00 pair by pair. Nothing is booked; the clock says so.
 *
 * ONE CYCLE, 4.5 s:
 *
 *   0.00 to 0.90   the flip: up off the stack, over the rings, onto the back
 *   0.90           it lands, and the easel rocks a hair
 *   0.90 to 2.01   the scramble, slowing, locking left to right a pair at a
 *                  time; a last small nudge as the final pair locks
 *   2.01 to 4.50   00:00:00, perfectly still
 *
 * THE LOOP IS SEAMLESS BY CONSTRUCTION. The flipping sheet is drawn only
 * while it is in the air. At rest it would lie exactly inside the top layer
 * of one stack or the other, so the front stack's face is what shows before
 * it lifts and the back stack's face is what it lands into: removing it at
 * either end changes no pixel. The readout reads 00:00:00 at both ends.
 *
 * THE DIGITS ARE AUTHORED, not carved: at 180 rows a digit is about a dozen
 * pixels tall and a carved groove that narrow does not pool enough AO to
 * read. After the march, a hit on a page face is mapped into the page's own
 * flat coordinates and the seven segments are written as ink, the way the
 * cat's eyes and the bird's scroll are. The header strip across the top of
 * the page is written the same way.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const NO_UPCOMING = /* glsl */ `${PRELUDE}
const float CYCLE  = 4.50;
const float YAW    = 0.30;      /* three-quarter turn */
const float SCALE_X = 1.25;     /* wider */
const float SCALE_Y = 1.22;     /* and taller */

/* THE EASEL, an A-frame prism */
const float APEX   = 0.035;     /* height of the ridge */
const float SLOPE  = 0.28;      /* rad from vertical, each face */
const float EHW    = 0.170;     /* half width */
const float EBEV   = 0.014;

/* THE PAGES, in each face's own frame: s down the slope from the ring axis,
   t out from the easel face */
const float PHW    = 0.185;     /* page half width */
const float S0     = 0.016;     /* top edge, just past the ring axis */
const float PLEN   = 0.240;
const float T_FRONT = 0.030;    /* the stack still to come */
const float T_BACK  = 0.012;    /* the pages already turned */
const float SHEET  = 0.009;
const float CURL   = 0.050;

/* THE RINGS, eight across, about an axis along x through the ridge */
const float RING_R = 0.028;
const float RING_W = 0.0115;
const float RING_SP = 0.046;

/* THE READOUT, in page coordinates: u across, v down the page */
const float DW     = 0.038;     /* digit width */
const float DH     = 0.074;     /* digit height */
const float DK     = 0.22;      /* segment thickness, as a share of the width */
const float DV     = 0.122;     /* top of the digits, down the page */
const float X0     = -0.155;    /* left edge of the first digit */

float gFlip, gRock, gT;
mat3 gYaw;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }

/* the ring axis, in object space (y, z) */
vec2 ringC(){ return vec2(APEX + 0.004, 0.0); }

/* (y, z) to a face frame whose page runs down at angle phi from straight
   down: phi = +SLOPE is the front face, -SLOPE the back. */
vec2 faceST(vec2 yz, float phi){
  vec2 v = yz - ringC();
  vec2 d = vec2(-cos(phi), sin(phi));    /* down the page */
  vec2 n = vec2(sin(phi), cos(phi));     /* out of its face */
  return vec2(dot(v, d), dot(v, n));
}

float box2(vec2 p, vec2 c, vec2 h){
  vec2 d = abs(p - c) - h;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}

/* A slab in a face frame: x across, s down, t out, between t0 and t1. */
float slab(vec3 p, float phi, float t0, float t1, float r){
  vec2 st = faceST(p.yz, phi);
  vec3 q = vec3(p.x, st.x - S0 - 0.5 * PLEN, st.y - 0.5 * (t0 + t1));
  return sdRoundBox3(q, vec3(PHW, 0.5 * PLEN, 0.5 * (t1 - t0)), r);   /* the prelude's box takes full extents */
}

/* iq's isosceles triangle: tip at the origin, base at y = q.y below it. */
float sdTriIso(vec2 p, vec2 q){
  p.x = abs(p.x);
  vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0);
  vec2 b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  float s = -sign(q.y);
  vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)),
               vec2(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

float easel(vec3 p){
  float H = APEX - FLOORY;
  float d2 = sdTriIso(vec2(p.z, APEX - p.y), vec2(H * tan(SLOPE), H)) + EBEV;
  vec2 w = vec2(d2, abs(p.x) - EHW + EBEV);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - EBEV;
}

float rings(vec3 p){
  float k = clamp(floor(p.x / RING_SP), -4.0, 3.0);
  float xc = (k + 0.5) * RING_SP;
  vec2 q = vec2(length(p.yz - ringC()) - RING_R, p.x - xc);
  return length(q) - RING_W;
}

/* THE FLIPPING SHEET: the front page's top layer, swung about the ring axis
   up and over, bowing as it goes. Only drawn in the air. */
float flipPhi(){ return SLOPE + (2.0 * PI - 2.0 * SLOPE) * gFlip; }
float sheet(vec3 p){
  if(gFlip <= 0.0 || gFlip >= 1.0) return 1.0;
  float phi = flipPhi();
  vec2 st = faceST(p.yz, phi);
  float sn = clamp((st.x - S0) / PLEN, 0.0, 1.0);
  /* the bow: the free end trails the swing, most in the middle of it */
  float bow = CURL * sin(PI * gFlip) * sn * sn;
  vec3 q = vec3(p.x, st.x - S0 - 0.5 * PLEN, st.y - (T_FRONT - 0.5 * SHEET) + bow);
  return 0.8 * sdRoundBox3(q, vec3(PHW, 0.5 * PLEN, 0.5 * SHEET), 0.003);
}

vec3 objSpace(vec3 p){
  vec3 o = gYaw * p;
  /* the rock tips about the front foot of the easel */
  vec3 piv = vec3(0.0, FLOORY, (APEX - FLOORY) * tan(SLOPE));
  o = rotX(gRock) * (o - piv) + piv;
  /* BIGGER: the whole calendar stretched wider and taller about the floor.
     Everything, readout included, is built and inked in this space, so it
     all follows. The scales are above one, so a distance measured here is
     never longer than the true one and the march stays safe. */
  return vec3(o.x / SCALE_X, FLOORY + (o.y - FLOORY) / SCALE_Y, o.z);
}

float map(vec3 pw){
  vec3 p = objSpace(pw);
  float d = easel(p);
  d = min(d, slab(p,  SLOPE, -0.002, T_FRONT, 0.004));
  d = min(d, slab(p, -SLOPE, -T_BACK, 0.002, 0.004));   /* this frame's t points into the easel */
  d = min(d, rings(p));
  return min(d, sheet(p));
}

/* SEVEN SEGMENTS. Bits a..g are 1, 2, 4 ... 64: a top, b top right,
   c bottom right, d bottom, e bottom left, f top left, g middle. */
float digitMask(float n){
  if(n < 0.5) return 63.0;
  if(n < 1.5) return 6.0;
  if(n < 2.5) return 91.0;
  if(n < 3.5) return 79.0;
  if(n < 4.5) return 102.0;
  if(n < 5.5) return 109.0;
  if(n < 6.5) return 125.0;
  if(n < 7.5) return 7.0;
  if(n < 8.5) return 127.0;
  return 111.0;
}
float bit(float m, float i){ return mod(floor(m / exp2(i)), 2.0); }

/* Is (u, v) in a lit segment of a cell with this mask? u, v in 0..1 across
   and down the cell. */
float segInk(vec2 c, float m){
  float k = DK;
  float kv = DK * DW / DH;          /* the same stroke, as a share of the height */
  float hu = step(k * 0.6, c.x) * step(c.x, 1.0 - k * 0.6);
  float on = 0.0;
  on = max(on, bit(m, 0.0) * hu * step(c.y, kv));
  on = max(on, bit(m, 3.0) * hu * step(1.0 - kv, c.y));
  on = max(on, bit(m, 6.0) * hu * step(abs(c.y - 0.5), 0.5 * kv));
  float top = step(kv * 0.5, c.y) * step(c.y, 0.5);
  float bot = step(0.5, c.y) * step(c.y, 1.0 - kv * 0.5);
  on = max(on, bit(m, 5.0) * step(c.x, k) * top);
  on = max(on, bit(m, 1.0) * step(1.0 - k, c.x) * top);
  on = max(on, bit(m, 4.0) * step(c.x, k) * bot);
  on = max(on, bit(m, 2.0) * step(1.0 - k, c.x) * bot);
  return on;
}

float cellLeft(float i){
  if(i < 1.5) return X0 + i * (DW + 0.010);
  if(i < 3.5) return X0 + 0.112 + (i - 2.0) * (DW + 0.010);
  return X0 + 0.224 + (i - 4.0) * (DW + 0.010);
}

/* What slot i shows. Locked at zero outside the scramble; inside it, a
   stepped hash that slows toward its lock time, sometimes a digit and
   sometimes a garbled set of segments. */
float slotMask(float i, float s, bool live){
  if(!live) return 63.0;
  float tau = s - 0.90;
  float lockT = 0.55 + 0.25 * floor(i * 0.5) + 0.06 * mod(i, 2.0);
  if(tau <= 0.0 || tau >= lockT) return 63.0;
  float rate = 17.0 + 3.0 * i;
  float step1 = floor(rate * (tau - 0.30 * tau * tau / lockT));
  float h = hash1(step1 * 1.37 + i * 7.1);
  if(h < 0.22) return 1.0 + floor(hash1(step1 + i * 3.3) * 126.0);
  return digitMask(floor(hash1(step1 * 2.9 + i) * 10.0));
}

/* Ink for a page face at (u, v), or -1 for plain paper. */
float pageInk(vec2 uv, float s, bool live){
  /* the header strip under the rings */
  if(uv.y > 0.050 && uv.y < 0.086 && abs(uv.x) < PHW - 0.016) return 0.94;
  /* the colons */
  float mid = DV + 0.5 * DH;
  for(int c = 0; c < 2; c++){
    float cx = X0 + (c == 0 ? 0.099 : 0.211);
    if(length(vec2(uv.x - cx, abs(uv.y - mid) - 0.017)) < 0.0068) return 0.96;
  }
  /* the six digits */
  for(int j = 0; j < 6; j++){
    float i = float(j);
    vec2 c = vec2((uv.x - cellLeft(i)) / DW, (uv.y - DV) / DH);
    if(c.x >= 0.0 && c.x <= 1.0 && c.y >= 0.0 && c.y <= 1.0){
      return segInk(c, slotMask(i, s, live)) > 0.5 ? 0.96 : -1.0;
    }
  }
  return -1.0;
}

void main(){
  gT = u_time;
  float s = mod(gT, CYCLE);
  gYaw = rotY(YAW);

  /* the flip: slow off the stack, gathering speed, landing with it */
  float f = clamp(s / 0.90, 0.0, 1.0);
  gFlip = f * f * (2.2 - 1.2 * f);
  if(s >= 0.90) gFlip = 1.0;

  /* the rock: a slap as it lands, a smaller nudge as the last pair locks */
  float r1 = s - 0.90, r2 = s - 2.01;
  /* each windowed to exactly zero, or its tail keeps nudging pixels long
     after it can be seen and the hold is never still */
  gRock = (r1 > 0.0 ? 0.012 * exp(-9.0 * r1) * sin(28.0 * r1) * (1.0 - smoothstep(0.20, 0.40, r1)) : 0.0)
        + (r2 > 0.0 ? 0.006 * exp(-9.0 * r2) * sin(28.0 * r2) * (1.0 - smoothstep(0.20, 0.40, r2)) : 0.0);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.020, 0.40, 1.60);
  vec3 ta = vec3(0.020, 0.075, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.26);

  float t = 0.9;
  bool hit = false;
  for(int i = 0; i < 160; i++){   /* the edge-on sheet needs the extra steps, or rays slip through it */
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3  o    = objSpace(pos);

  /* PAGE FACES. The front stack's face shows the live readout; the sheet's
     front face, while it is in the air, shows the page it was: 00:00:00. */
  vec2 fst = faceST(o.yz, SLOPE);
  bool onFront = slab(o, SLOPE, -0.002, T_FRONT, 0.004) < 0.002 && fst.y > T_FRONT - 0.003;
  bool onSheet = false;
  vec2 sst = vec2(0.0);
  if(sheet(o) < 0.002){
    sst = faceST(o.yz, flipPhi());
    float sn = clamp((sst.x - S0) / PLEN, 0.0, 1.0);
    float bow = CURL * sin(PI * gFlip) * sn * sn;
    onSheet = sst.y + bow > T_FRONT - 0.002;
  }
  float ink = -1.0;
  if(onSheet)      ink = pageInk(vec2(o.x, sst.x), s, false);
  else if(onFront) ink = pageInk(vec2(o.x, fst.x), s, true);
  if(onSheet || onFront){
    dens = ink >= 0.0 ? ink : 0.06 + 0.30 * dens;     /* paper, pale */
  }
  /* THE BACK OF THE FLYING SHEET is solid paper too. Shaded plainly it ran
     from near-black to a sparse ghost as it turned, and at the top of the
     swing it looked see-through. A steady mid tone, its edges still inked
     by the shading, keeps it reading as one opaque page the whole way. */
  else if(sheet(o) < 0.002) dens = 0.36 + 0.26 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A desk calendar turns a page, and the readout on the new one rolls
 * through times and settles on 00:00:00. Nothing is booked.
 */
export function NoUpcoming(props: SpotProps) {
  return <SpotIllustration source={NO_UPCOMING} width={270} still={3.0} poster={poster} {...props} />;
}

export const NO_UPCOMING_SOURCE = NO_UPCOMING;
