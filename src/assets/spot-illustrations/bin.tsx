import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 9 · A PEDAL BIN TAKES ONE CRUMPLED SHEET AND SLAMS SHUT.
 *
 * For the delete confirmations: delete post, community, account, signal
 * log. A pedal bin stands on the floor. Its pedal goes down and its lid
 * swings up and back on the hinge; a crumpled ball of paper drops in from
 * above the card, tumbling, straight into the mouth; the pedal lets go and
 * the lid slams shut, hard enough to bounce once and jolt the whole bin.
 * Then it stands still.
 *
 * THE BODY SAYS BIN without help: a tall can, a little wider at the top,
 * with a rolled rim and a rolled foot, fluted all round between them, two
 * carry handles on its sides, a domed lid with a grip, the hinge at the back
 * and the pedal at the front. The inside is hollow and pools dark, so the
 * open mouth reads as an opening.
 *
 * ONE CYCLE, 5.0 s, clock-driven:
 *
 *   0.00 to 0.35   shut and still
 *   0.35 to 0.85   the pedal goes down, the lid swings open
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

/* THE CAN */
const float H      = 0.300;     /* body height */
const float R_BOT  = 0.112;
const float R_TOP  = 0.128;
const float WALL   = 0.008;
const float TOPY   = FLOORY + H;

/* THE LID, hinged at the back */
const float LID_R  = R_TOP + 0.010;
const float LID_T  = 0.010;     /* half thickness of the plate */
const float OPEN_A = 1.40;      /* rad: the lid stands up behind the mouth, in view */

/* THE PAPER */
const float BALL_R = 0.048;
const float BALL_Y0 = 0.60;     /* above the card's top edge */
const float BALL_YS = FLOORY + 0.075;   /* where it comes to rest, inside */

float gLid, gPedal, gHop, gT;
vec3  gBall;
mat3  gYaw, gSpin;

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* the can's radius at height y */
float canR(float y){ return mix(R_BOT, R_TOP, clamp((y - FLOORY) / H, 0.0, 1.0)); }

float body(vec3 p){
  float r = length(p.xz);
  float y = p.y;
  /* FLUTES, carved into the outside: shallow vertical grooves between the
     rims, so the body reads as a bin and not a plain jar */
  float a = atan(p.z, p.x);
  float flute = pow(0.5 + 0.5 * cos(18.0 * a), 6.0);
  float band = smoothstep(FLOORY + 0.030, FLOORY + 0.045, y) * (1.0 - smoothstep(TOPY - 0.045, TOPY - 0.030, y));
  /* the shell: a tapered tube, open at the top, with a floor */
  float side  = (r - canR(y) + 0.0045 * flute * band) * 0.85;
  float inner = r - (canR(y) - WALL);
  float cap   = max(y - TOPY, FLOORY + 0.006 - y);
  float d = max(max(side, cap), -max(inner, FLOORY + 0.014 - y));
  /* the rolled rim and the rolled foot */
  d = min(d, sdTorusY(p - vec3(0.0, TOPY - 0.004, 0.0), R_TOP, 0.0075));
  d = min(d, sdTorusY(p - vec3(0.0, FLOORY + 0.012, 0.0), R_BOT + 0.002, 0.0085));
  /* two carry handles, on the sides: loops standing off the wall */
  vec3 h = vec3(abs(p.x) - canR(TOPY - 0.060) - 0.004, p.y - (TOPY - 0.060), p.z);
  float handle = length(vec2(length(vec2(max(h.x, 0.0), h.z)) - 0.026, h.y)) - 0.0065;
  d = min(d, max(handle, -h.x - 0.002));
  /* the hinge block at the back, under the lid */
  d = min(d, sdRoundBox3(p - vec3(0.0, TOPY - 0.012, -R_TOP - 0.010), vec3(0.030, 0.012, 0.010), 0.004));
  return d;
}

/* The lid, in hinge space: the hinge line runs along x at the back of the
   rim; the lid's centre is LID_R forward of it. */
vec3 lidSpace(vec3 p){
  vec3 hp = p - vec3(0.0, TOPY + LID_T, -R_TOP - 0.012);
  return rotX(-gLid) * hp;   /* negative: the front edge rises */
}
float lid(vec3 p){
  vec3 q = lidSpace(p) - vec3(0.0, 0.0, LID_R + 0.012);
  /* a plate with a rolled edge, and a low dome on it */
  float d = sdRoundCylY(q, LID_T, LID_R, 0.006);
  vec3 dm = (q - vec3(0.0, 0.004, 0.0)) / vec3(1.0, 0.30, 1.0);
  d = smin(d, (length(dm) - (LID_R - 0.012)) * 0.30, 0.010);
  /* the grip: a short bar on the crown of the dome */
  d = min(d, sdRoundBox3(q - vec3(0.0, 0.046, 0.0), vec3(0.040, 0.009, 0.011), 0.008));
  return d;
}

/* The pedal: a tab out from the foot at the front, pivoting at its root. */
float pedal(vec3 p){
  vec3 q = p - vec3(0.0, FLOORY + 0.020, R_BOT + 0.004);
  q = rotX(-gPedal) * q;
  return sdRoundBox3(q - vec3(0.0, 0.0, 0.030), vec3(0.042, 0.007, 0.032), 0.005);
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
  gLid = (OPEN_A * o + settle) * (1.0 - shut) + bounce;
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
  vec3 ro = vec3(0.0, 0.40, 1.60);
  vec3 ta = vec3(0.0, 0.040, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.20);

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
  if(length(cs.xz) < canR(cs.y) - WALL + 0.002 && cs.y < TOPY - 0.006 && cs.y > FLOORY + 0.010
     && paper(gYaw * pos) > 0.002) dens = max(dens, 0.88);
  /* THE LID'S UNDERSIDE IS DARK, so the pale paper reads in front of the
     open lid instead of vanishing into it */
  if(lid(cs) < 0.002 && (lidSpace(cs) - vec3(0.0, 0.0, LID_R + 0.012)).y < -0.002) dens = max(dens, 0.74);
  /* THE PAPER IS PAPER: pale, with its folds left to the shading */
  if(paper(gYaw * pos) < 0.002) dens = 0.06 + 0.55 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A pedal bin opens, a crumpled sheet drops in, and the lid slams shut.
 */
export function Bin(props: SpotProps) {
  return <SpotIllustration source={BIN} width={200} still={1.48} {...props} />;
}

export const BIN_SOURCE = BIN;
