import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/reading-nook.webp';

/**
 * READING NOOK. A STUFFED ARMCHAIR, A STOOL, AND A BOOK THAT LANDS.
 *
 * For the create-a-room modal only (on direction, 16 Dec): a room is a place
 * you settle into, so the mark is one. An overstuffed one-seater after the
 * owner's engraved loveseat reference, cut down to a single seat: rolled arms
 * with a piped scroll on the front, a puffed back cushion, a tufted seat
 * cushion with piping round its top, a deep plinth on four bun feet. Beside
 * it a round stool on splayed legs with a stretcher ring.
 *
 * A hardcover book drops in from above the card, flat side turning to face
 * down as it falls, lands on the stool, bounces once and rattles on its long
 * edge, and settles. Then the scene holds: the book has arrived and stays.
 *
 * THE TIMELINE, never loops (an arrival, like the box opening once):
 *
 *   0.00 to 0.50   the empty stool
 *   0.50 to 1.02   the book falls from above the top edge, turning flat
 *   1.02 to 1.45   two bounces, a hardcover thud (restitution 0.30)
 *   1.02 to 1.92   the rattle on its long edge, windowed to exactly zero
 *   from 1.92      still
 *
 * Only the book moves. The rattle lifts the book's centre by |sin(tilt)|
 * times its half width, so the low edge rides the stool's top and never
 * sinks into it.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const READING_NOOK = /* glsl */ `${PRELUDE}
const float YAW  = -0.34;

/* THE ARMCHAIR, centred at AX */
const float AX    = -0.105;
const float SEATY = FLOORY + 0.170;     /* seat cushion centre */

/* THE STOOL, centred at (SX, SZ) */
const float SX    = 0.235;
const float SZ    = 0.060;
const float STOP  = FLOORY + 0.172;     /* the stool's top face */

/* THE BOOK */
const vec3  BH    = vec3(0.068, 0.017, 0.050);   /* half extents */
const float T0    = 0.50;                        /* the drop starts */
const float DROP  = 0.62;                        /* how far above its rest */
const float G     = 4.4;
const float E1    = 0.30;                        /* restitution */
const float RATTLE = 0.90;                       /* rattle window after impact */
const float SETTLE = 1.92;

vec3 gBook;  mat3 gBookR;  mat3 gYaw;

float ellip(vec3 p, vec3 r){ return (length(p / r) - 1.0) * min(r.x, min(r.y, r.z)); }

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* a rounded rectangle in 2D, b its half size, r its corner radius */
float rrect(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

/* PIPING: a cord of radius w round a rounded rectangle in the xz plane at y */
float piping(vec3 p, vec2 b, float r, float y, float w){
  return length(vec2(rrect(p.xz, b, r), p.y - y)) - w;
}

float chair(vec3 p){
  vec3 c = p - vec3(AX, 0.0, 0.0);
  vec3 m = vec3(abs(c.x), c.y, c.z);

  /* the plinth on four bun feet */
  float d = sdRoundBox3(c - vec3(0.0, FLOORY + 0.088, 0.0), vec3(0.205, 0.052, 0.150), 0.026);
  d = min(d, ellip(vec3(m.x - 0.160, c.y - (FLOORY + 0.019), abs(c.z) - 0.112), vec3(0.026, 0.020, 0.026)));

  /* the back: a padded frame behind a puffed cushion */
  float back = sdRoundBox3(c - vec3(0.0, FLOORY + 0.222, -0.124), vec3(0.172, 0.128, 0.042), 0.040);
  /* the cushion stands proud of the frame, as on the reference */
  vec3 bc = rotX(-0.16) * (c - vec3(0.0, FLOORY + 0.300, -0.070));
  float cush = sdRoundBox3(bc, vec3(0.120, 0.096, 0.032), 0.034);
  cush = smin(cush, ellip(bc - vec3(0.0, 0.004, 0.014), vec3(0.114, 0.092, 0.044)), 0.020);
  /* one tuft line across the cushion, carved so the AO finds it */
  cush = max(cush, -(length(vec2(bc.y + 0.010, bc.z - 0.040)) - 0.007));
  back = min(back, cush);

  /* the seat cushion: puffed, tufted twice, piped round the top */
  vec3 sc = c - vec3(0.0, SEATY, 0.030);
  float seat = sdRoundBox3(sc, vec3(0.118, 0.032, 0.120), 0.030);
  seat = smin(seat, ellip(sc - vec3(0.0, 0.010, 0.0), vec3(0.110, 0.040, 0.112)), 0.016);
  vec3 tm = vec3(abs(sc.x), sc.y, sc.z);
  seat = max(seat, -sdSphere(tm - vec3(0.052, 0.058, 0.010), 0.020));
  seat = min(seat, piping(sc, vec2(0.116, 0.118), 0.032, 0.028, 0.0055));

  /* the rolled arms: a block, and a roll that flares outward, with a piped
     scroll on its front face */
  vec3 am = m - vec3(0.168, 0.0, 0.0);
  float arm = sdRoundBox3(am - vec3(0.0, FLOORY + 0.160, 0.0), vec3(0.040, 0.070, 0.142), 0.024);
  vec3 rp = am - vec3(0.012, FLOORY + 0.236, 0.0);
  float roll = sdRoundCylY(vec3(rp.x, rp.z, rp.y), 0.140, 0.050, 0.020);
  arm = smin(arm, roll, 0.030);
  float scroll = sdTorusY(vec3(rp.x, rp.z - 0.140, rp.y), 0.034, 0.0055);
  arm = min(arm, scroll);

  return min(min(min(d, back), seat), arm);
}

float stool(vec3 p){
  vec3 s = p - vec3(SX, 0.0, SZ);
  float d = sdRoundCylY(s - vec3(0.0, STOP - 0.012, 0.0), 0.012, 0.086, 0.005);
  /* four splayed legs and a stretcher ring */
  vec3 q = vec3(abs(s.x), s.y, abs(s.z));
  vec3 top = vec3(0.040, STOP - 0.026, 0.040);
  vec3 foot = vec3(0.058, FLOORY + 0.002, 0.058);
  d = min(d, seg(q, top, foot, 0.009));
  d = min(d, sdTorusY(s - vec3(0.0, FLOORY + 0.062, 0.0), 0.064, 0.0055));
  return d;
}

/* THE BOOK: two boards and a spine round a page block set in from the three
   open sides. The page block is authored pale in main(). */
float pages(vec3 b){
  return sdRoundBox3(b - vec3(0.003, 0.0, 0.0), vec3(BH.x - 0.008, BH.y - 0.0035, BH.z - 0.006), 0.0015);
}
float book(vec3 p){
  vec3 b = gBookR * (p - gBook);
  float boards = sdRoundBox3(b, BH, 0.004);
  /* hollow the fore-edge so the pages sit inside the boards */
  float slot = sdRoundBox3(b - vec3(0.012, 0.0, 0.0), vec3(BH.x - 0.004, BH.y - 0.0032, BH.z - 0.0025), 0.001);
  boards = max(boards, -slot);
  /* a rounded spine on the left */
  boards = smin(boards, sdRoundCylY(vec3(b.x + BH.x - 0.004, b.z, b.y), BH.z, BH.y + 0.001, 0.003), 0.003);
  return min(boards, pages(b));
}

float map(vec3 pw){
  vec3 p = gYaw * pw;
  return min(min(chair(p), stool(p)), book(p));
}

void main(){
  float t = min(u_time, SETTLE + 0.4);
  gYaw = rotY(YAW);

  /* THE FALL, then two bounces */
  float rest  = STOP + BH.y;
  float t1    = sqrt(2.0 * DROP / G);
  float vImp  = G * t1;
  float v1    = E1 * vImp;
  float b1    = 2.0 * v1 / G;
  float v2    = E1 * v1;
  float b2    = 2.0 * v2 / G;
  float tl    = T0 + t1;                  /* impact */
  float y;
  if(t < tl){ float s = max(t - T0, 0.0); y = rest + DROP - 0.5 * G * s * s; }
  else if(t < tl + b1){ float s = t - tl; y = rest + v1 * s - 0.5 * G * s * s; }
  else if(t < tl + b1 + b2){ float s = t - tl - b1; y = rest + v2 * s - 0.5 * G * s * s; }
  else y = rest;

  /* TURNING FLAT AS IT FALLS: the pitch arrives at zero at impact and the
     yaw at its resting angle, both moving forward only, then frozen. */
  float pre   = max(tl - t, 0.0);
  float pitch = 2.6 * pre;
  float spin  = 0.90 + 1.10 * pre;

  /* THE RATTLE on the long edge, windowed to exactly zero */
  float s  = clamp((t - tl) / RATTLE, 0.0, 1.0);
  float rt = 0.20 * (1.0 - s) * (1.0 - s) * sin(2.0 * PI * 4.5 * s * RATTLE) * step(tl, t);
  y += abs(sin(rt)) * BH.z;

  gBook  = vec3(SX + 0.004, y, SZ + 0.004);
  /* world to book: the inverse of spin, then pitch, then rattle */
  gBookR = rotY(-spin) * rotX(-pitch) * rotX(-rt);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(-0.049, 0.46, 1.55);
  vec3 ta = vec3(-0.029, -0.060, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.55);

  float tt = 0.9;
  bool hit = false;
  for(int i = 0; i < 120; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0009){ hit = true; break; }
    tt += d;
    if(tt > 3.2) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  /* THE PAGE BLOCK is pale paper, not shaded board */
  vec3 o = gYaw * pos;
  vec3 b = gBookR * (o - gBook);
  /* boards inked deep so the pale block reads as pages between them; a book
     drawn in the stool's own tone vanished into its seat at modal size */
  if(pages(b) < 0.0015) dens = 0.08 + 0.25 * dens;
  else if(book(o) < 0.0015) dens = max(dens, 0.62);
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A stuffed armchair and a stool; a book drops onto the stool and settles.
 * A room, ready for you.
 */
export function ReadingNook(props: SpotProps) {
  return <SpotIllustration source={READING_NOOK} width={240} still={2.4} poster={poster} {...props} />;
}

export const READING_NOOK_SOURCE = READING_NOOK;
