import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/bin.webp';

/**
 * 9 · A PEDAL BIN TAKES ONE CRUMPLED SHEET AND SLAMS SHUT.
 *
 * For the delete confirmations: delete post, community, account, signal
 * log. A big square pedal bin stands on the floor. Its pedal goes down and
 * its lid swings out sideways round a post at its back left corner, tipping
 * up as it goes, so it opens to the side and stays inside the card; a
 * crumpled ball of paper drops in from above the card, tumbling, straight
 * into the mouth; the pedal lets go and the lid swings back and slams shut,
 * hard enough to bounce once and jolt the whole bin. Then it stands still.
 *
 * THE BODY SAYS BIN without help: square and buff, a little wider at the
 * top, ribbed down every face like pressed steel between a rolled rim and a
 * heavy foot, a carry handle on each side, a cushioned lid with a grip, the
 * hinge post at the back corner and a broad pedal at the front. The first
 * build was a round can and read thin; square fills the card. A lid hinged
 * along the back stood up out of the top of the card once the bin was this
 * tall, hence the side swing. The inside is hollow and pools dark, so the
 * open mouth reads as an opening.
 *
 * ONE CYCLE, 5.0 s, clock-driven:
 *
 *   0.00 to 0.35   shut and still
 *   0.35 to 0.85   the pedal goes down, the lid swings out to the side
 *   1.28 to 1.64   the paper falls in from above the card, tumbling,
 *                  and drops out of sight inside
 *   2.00 to 2.16   the pedal lets go: the lid slams
 *   2.16 to 2.80   one bounce of the lid and a jolt of the body, both
 *                  windowed to exactly zero
 *   2.80 to 5.00   still
 *
 * The paper starts above the card and ends inside the shut bin, unseen at
 * both ends, so the seam is clean.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const BIN = /* glsl */ `${PRELUDE}
const float CYCLE  = 5.00;
const float YAW    = 0.30;      /* turned so the hinge, a handle and the pedal all read */

/* THE BIN: square, buff, a little wider at the top */
const float H      = 0.360;     /* body height */
const float BW     = 0.190;     /* half width at the top */
const float BD     = 0.140;     /* half depth at the top */
const float TAPER  = 0.90;      /* the foot is this share of the top */
const float BR     = 0.030;     /* corner rounding */
const float WALL   = 0.010;
const float TOPY   = FLOORY + H;

/* THE LID, hinged at the back */
const float LID_T  = 0.011;     /* half thickness of the plate */
const float OPEN_A = 2.25;      /* rad: the lid swings out round its back corner to the side */
const float TILT_A = -0.55;     /* rad: and tips up as it goes, so it reads as swinging open */

/* THE PAPER */
const float BALL_R = 0.048;
const float BALL_Y0 = 0.60;     /* above the card's top edge */
const float BALL_YS = FLOORY + 0.075;   /* where it comes to rest, inside */

float gLid, gTilt, gLift, gPedal, gHop, gT;
vec3  gBall;
mat3  gYaw, gSpin;

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* how much the footprint has narrowed at height y */
float taperAt(float y){ return mix(TAPER, 1.0, clamp((y - FLOORY) / H, 0.0, 1.0)); }

/* a rounded rectangle in the xz plane, half extents b, corner radius r */
float rrect(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

/* true while a point at (x, z, y) is inside the hollow */
float innerRect(vec3 p){
  float k = taperAt(p.y);
  return rrect(p.xz / k, vec2(BW - WALL, BD - WALL), BR - WALL * 0.5) * TAPER;
}

float body(vec3 p){
  float y = p.y;
  float k = taperAt(y);
  vec2 xz = p.xz / k;
  float plan = rrect(xz, vec2(BW, BD), BR);
  /* RIBS, carved: vertical grooves down every face between the rims, the
     look of a pressed-steel bin */
  float u = (abs(xz.y) / BD > abs(xz.x) / BW) ? xz.x : xz.y;
  float rib = pow(0.5 + 0.5 * cos(u * 2.0 * PI / 0.040), 8.0);
  float band = smoothstep(FLOORY + 0.035, FLOORY + 0.050, y) * (1.0 - smoothstep(TOPY - 0.050, TOPY - 0.035, y));
  float side = (plan + 0.005 * rib * band) * TAPER * 0.85;
  float cap  = max(y - TOPY, FLOORY + 0.006 - y);
  float d = max(side, cap);
  /* the hollow, open at the top, with a floor */
  d = max(d, -max(innerRect(p), FLOORY + 0.016 - y));
  /* a rolled rim and a heavy foot, both proud of the body */
  float rimY = abs(y - (TOPY - 0.006)) - 0.008;
  d = min(d, max(max(rrect(p.xz, vec2(BW + 0.006, BD + 0.006), BR + 0.006), rimY), -innerRect(p)) - 0.002);
  float footY = abs(y - (FLOORY + 0.014)) - 0.012;
  d = min(d, max(rrect(p.xz, vec2(BW * TAPER + 0.008, BD * TAPER + 0.008), BR), footY) - 0.003);
  /* two carry handles, on the sides: a bar on two posts */
  vec3 h = vec3(abs(p.x), p.y - (TOPY - 0.065), p.z);
  float hx = BW * taperAt(TOPY - 0.065) + 0.024;
  float handle = seg(h, vec3(hx, 0.0, -0.045), vec3(hx, 0.0, 0.045), 0.0085);
  handle = min(handle, seg(h, vec3(hx - 0.026, 0.0, -0.045), vec3(hx, 0.0, -0.045), 0.0075));
  handle = min(handle, seg(h, vec3(hx - 0.026, 0.0,  0.045), vec3(hx, 0.0,  0.045), 0.0075));
  d = min(d, handle);
  /* the hinge post at the back left corner, the lid's pivot */
  d = min(d, sdRoundCylY(p - vec3(-BW - 0.006, TOPY - 0.004, -BD - 0.006), 0.024, 0.014, 0.004));
  return d;
}

/* The lid, in hinge space: it pivots on the post at the back left corner,
   swinging out sideways round it (about y) and tipping up as it goes, so
   it opens to the side and never climbs out of the card. */
vec3 lidSpace(vec3 p){
  vec3 hp = p - vec3(-BW - 0.006, TOPY + LID_T + gLift, -BD - 0.006);
  hp = rotY(gLid) * hp;
  return rotX(gTilt) * hp;
}
vec3 lidLocal(vec3 p){ return lidSpace(p) - vec3(BW + 0.006, 0.0, BD + 0.006); }
float lid(vec3 p){
  vec3 q = lidLocal(p);
  /* a square plate overhanging the rim, and a low cushion on it */
  float plate = max(rrect(q.xz, vec2(BW + 0.012, BD + 0.012), BR + 0.010), abs(q.y) - LID_T) - 0.004;
  float pad = max(rrect(q.xz, vec2(BW - 0.020, BD - 0.020), BR), abs(q.y - LID_T - 0.006) - 0.008) - 0.006;
  float d = smin(plate, pad, 0.008);
  /* the grip: a bar across the front edge */
  d = min(d, sdRoundBox3(q - vec3(0.0, LID_T + 0.010, BD - 0.004), vec3(0.050, 0.009, 0.012), 0.008));
  return d;
}

/* The pedal: a broad tab out from the foot at the front, pivoting at its root. */
float pedal(vec3 p){
  vec3 q = p - vec3(0.0, FLOORY + 0.022, BD * TAPER + 0.008);
  q = rotX(-gPedal) * q;
  return sdRoundBox3(q - vec3(0.0, 0.0, 0.032), vec3(0.060, 0.008, 0.034), 0.006);
}

/* The crumpled sheet: a ball with its surface pushed about by folds. */
float paper(vec3 p){
  vec3 q = gSpin * (p - gBall);
  float d = length(q) - BALL_R;
  if(d > 0.03) return d;
  float c = sin(31.0 * q.x + 1.3) * sin(27.0 * q.y + 0.4) * sin(29.0 * q.z + 2.1);
  float c2 = abs(sin(19.0 * q.x - 13.0 * q.z) * sin(17.0 * q.y + 11.0 * q.x));
  return (d + 0.009 * c - 0.007 * c2) * 0.6;
}

vec3 canSpace(vec3 pw){
  vec3 o = gYaw * pw;
  o.y -= gHop;
  return o;
}

float map(vec3 pw){
  vec3 o = canSpace(pw);
  float d = min(body(o), lid(o));
  d = min(d, pedal(o));
  return min(d, paper(gYaw * pw));
}

void main(){
  gT = mod(u_time, CYCLE);
  float s = gT;
  gYaw = rotY(YAW);

  /* pedal and lid: open over 0.35 to 0.85 with a small settle, slam at 2.0 */
  float o = smoothstep(0.35, 0.85, s);
  float k = s - 0.85;
  float settle = k > 0.0 ? 0.08 * sin(12.0 * k) * exp(-7.0 * k) * (1.0 - smoothstep(0.35, 0.60, k)) : 0.0;
  float c = clamp((s - 2.00) / 0.16, 0.0, 1.0);
  float shut = c * c;                                 /* gathering speed: a slam */
  float b = s - 2.16;
  float bounce = b > 0.0 ? 0.30 * abs(sin(9.0 * b)) * exp(-9.0 * b) * (1.0 - smoothstep(0.40, 0.64, b)) : 0.0;
  float open = (o + settle) * (1.0 - shut) + bounce / OPEN_A;
  gLid  = OPEN_A * open;
  gTilt = TILT_A * clamp(open, 0.0, 1.2);
  gLift = 0.014 * clamp(open, 0.0, 1.0);
  gPedal = 0.42 * o * (1.0 - smoothstep(1.98, 2.06, s));
  /* the jolt: the bin hops on the slam and lands */
  gHop = b > 0.0 ? 0.010 * abs(sin(14.0 * b)) * exp(-10.0 * b) * (1.0 - smoothstep(0.30, 0.50, b)) : 0.0;

  /* the paper: falls from above, tumbling, comes to rest inside */
  float f = max(s - 0.70, 0.0);
  float y = BALL_Y0 - 0.60 * f * f;   /* a slow-motion toss: in view about 0.35 s, top edge to rim */
  y = max(y, BALL_YS);
  gBall = vec3(0.0, s < 0.70 ? 5.0 : y, 0.0);   /* parked far off the card until it drops */
  float spin = 4.0 * min(f, 1.05);
  gSpin = rotX(spin) * rotZ(0.7 * spin);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(-0.085, 0.44, 1.60);
  vec3 ta = vec3(-0.085, 0.002, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.12);

  float t = 0.9;
  bool hit = false;
  for(int i = 0; i < 120; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.2) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3  cs   = canSpace(pos);
  /* THE MOUTH IS DARK: the inside of the can, seen past the rim */
  if(innerRect(cs) < 0.002 && cs.y < TOPY - 0.014 && cs.y > FLOORY + 0.010
     && paper(gYaw * pos) > 0.002) dens = max(dens, 0.88);
  /* THE LID'S UNDERSIDE IS DARK, so the pale paper reads in front of the
     open lid instead of vanishing into it */
  if(lid(cs) < 0.002 && lidLocal(cs).y < -0.002) dens = max(dens, 0.74);
  /* THE PAPER IS PAPER: pale, with its folds left to the shading */
  if(paper(gYaw * pos) < 0.002) dens = 0.06 + 0.55 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A pedal bin opens, a crumpled sheet drops in, and the lid slams shut.
 */
export function Bin(props: SpotProps) {
  return <SpotIllustration source={BIN} width={280} still={1.48} poster={poster} {...props} />;
}

export const BIN_SOURCE = BIN;
