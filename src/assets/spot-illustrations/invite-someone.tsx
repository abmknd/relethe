import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/invite-someone.webp';

/**
 * INVITE SOMEONE · INVITES WRITTEN ON THE LEFT, ROLLED ON THE RIGHT.
 *
 * Sits atop the invite-someone form (the modal's compose state) and runs
 * across the card (owner, 2026-12-21; it was one stack in the middle).
 *
 *   LEFT    the writing stack: a front scroll and two blank ones peeking out
 *           behind it, each a step back, up and right
 *   RIGHT   eight finished invites, rolled up, one behind the other in
 *           the same direction, spaced so the line-up stands exactly as tall
 *           as the writing stack
 *
 * THE LOOP, every 6.05 s:
 *
 *   0.00 to 0.60   the next scroll steps forward into the front; the stack
 *                  behind steps up and a new blank grows in at the back
 *   0.75 to 2.75   eight lines of neat, illegible cursive write themselves in
 *   3.10 to 4.50   the top roll winds down the sheet, growing, and merges
 *                  with the roll at the foot: one roll
 *   4.70 to 5.70   it hops across to the front of the rolled stack. The eight
 *                  there each step back one, and the last hops off the card's
 *                  right edge to give it the place
 *
 * So there are eight on the right whenever the loop turns over, and the turn
 * cannot be seen.
 *
 * THE WRITING IS PAINTED, NOT MODELLED: a density override on the sheet's
 * front face, read in the sheet's own coordinates, revealed by a write head
 * that runs along each line in turn.
 *
 * Only the invite that leaves crosses a frame edge, the right one, and it
 * clears it at any width (halfWidth in the prelude).
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const INVITE_SOMEONE = /* glsl */ `${PRELUDE}
const float R0      = 0.016;              /* a roll's radius with no paper on it */
const float SW      = 0.150;              /* the sheet's half width */
const float Y_BOT   = FLOORY + R0;        /* the bottom roll's axis, on the floor */
const float SHEET_H = 0.340;
const float Y_TOP0  = Y_BOT + SHEET_H;
const float PAPER   = 0.0050;             /* how fast a roll grows as it winds */
const float RF      = 0.033;              /* the single roll at the end */
const float KNOB_X  = SW + 0.020;

const float ADV_T0   = 0.00;             /* the next scroll steps forward */
const float ADV_T1   = 0.60;
const float WRITE_T0 = 0.75;
const float WRITE_T1 = 2.75;
const float ROLL_T0  = 3.10;
const float ROLL_T1  = 4.50;
const float HOP_T0   = 4.70;             /* across to the rolled stack */
const float HOP_T1   = 5.70;
const float CYCLE    = 6.05;             /* a beat after it lands, the next steps in */
const float ZOOM     = 2.95;
const float X_L      = -0.300;           /* the writing stack stands here */
const float X_R      =  0.200;           /* and the front of the rolled one here */
const vec3  BOTTOM     = vec3(0.0, FLOORY + RF, 0.0);   /* the finished roll's axis */

float gT, gYt, gRt, gRb, gAdv, gShift;
vec3  gHopAt;                            /* where the finished roll is, from the left stack */
vec3  gLeave;                            /* where the ninth is, from the back of the right one */

/* --- rolls and knobs --- */
float rollX(vec3 p, float y, float r){
  vec3 q = p - vec3(0.0, y, 0.0);
  return sdRoundCylY(vec3(q.y, q.x, q.z), SW + 0.006, r, 0.003);
}
float knobs(vec3 p, float y){
  vec3 q = vec3(abs(p.x), p.y - y, p.z);
  float d = sdSphere(q - vec3(KNOB_X, 0.0, 0.0), 0.011);
  return smin(d, sdRoundCylY(vec3(q.y, q.x - (SW + 0.008), q.z), 0.008, 0.006, 0.002), 0.004);
}

/* --- the stack: slot 0 is the front, each further slot a step back, up
   and right, far enough out that a good strip of each shows --- */
vec3 slotPos(float s){ return vec3(0.034 * s, 0.036 * s, -0.050 * s); }
const vec3 SHEET_C = vec3(0.0, 0.5 * (Y_TOP0 + Y_BOT), 0.0);

/* THE FRONT SCROLL steps forward from slot 1 into slot 0, then is written
   and rolled down onto its own bottom roll, then hops across. */
vec3 frontSpace(vec3 p){ return p - vec3(X_L, 0.0, 0.0) - slotPos(1.0 - gAdv) - gHopAt; }
float fSheet(vec3 q){
  float h = 0.5 * (gYt - Y_BOT);
  if(h < 0.0005) return 1.0;
  return sdRoundBox3(q - vec3(0.0, 0.5 * (gYt + Y_BOT), 0.0), vec3(SW, h, 0.0015), 0.0008);
}
float fRolls(vec3 q){
  float d = rollX(q, gYt, gRt);
  if(gRb > 0.0008) d = min(d, rollX(q, Y_BOT, gRb));
  return d;
}
float fKnobs(vec3 q){
  float d = knobs(q, gYt);
  if(gRb > 0.0008) d = min(d, (knobs((q - vec3(0.0, Y_BOT, 0.0)) / (gRb / R0), 0.0)) * (gRb / R0));
  return d;
}

/* THE ROLLED STACK: slot 0 is the front one, on the floor; each further slot
   a step back, up and right. Eight of them stand as tall as the writing
   stack: 7 steps of 0.0535 and one roll. */
vec3 rollSlot(float j){ return vec3(X_R + 0.0170 * j, BOTTOM.y + 0.0535 * j, -0.041 * j); }
vec3 rolledPos(int j){
  vec3 c = rollSlot(float(j) + gShift);
  return j == 7 ? c + gLeave : c;
}
float oneRoll(vec3 q){ return min(rollX(q, 0.0, RF), knobs(q, 0.0)); }
float rolled(vec3 p){
  vec3 c = rollSlot(3.5);
  float b = sdRoundBox3(p - c, vec3(SW + 0.085, 0.27, 0.22), 0.0);
  float d = oneRoll(p - rolledPos(7));                     /* the one that leaves the box */
  if(b > 0.03) return min(d, b);
  for(int j = 0; j < 7; j++) d = min(d, oneRoll(p - rolledPos(j)));
  return d;
}

/* --- the two blank scrolls behind --- */
float openScroll(vec3 q){
  float d = sdRoundBox3(q - SHEET_C, vec3(SW, 0.5 * SHEET_H, 0.0015), 0.0008);
  d = min(d, min(rollX(q, Y_TOP0, R0), rollX(q, Y_BOT, R0)));
  return min(d, min(knobs(q, Y_TOP0), knobs(q, Y_BOT)));
}
/* k = 0 steps from slot 2 to slot 1; k = 1 grows in at slot 2 from behind */
vec3 backSpace(vec3 p, int k, out float sc){
  sc = 1.0;
  p.x -= X_L;
  if(k == 0) return p - slotPos(2.0 - gAdv);
  sc = mix(0.30, 1.0, gAdv);
  vec3 c = slotPos(2.0) + vec3(0.0, 0.0, -0.040 * (1.0 - gAdv)) + SHEET_C;
  return (p - c) / sc + SHEET_C;
}
float backScrolls(vec3 p){
  float d = 1.0;
  for(int k = 0; k < 2; k++){
    float sc;
    vec3 q = backSpace(p, k, sc);
    float b = sdRoundBox3(q - SHEET_C, vec3(SW + 0.035, 0.5 * SHEET_H + 0.025, 0.025), 0.0);
    d = min(d, (b > 0.02 ? b : openScroll(q)) * sc);
  }
  return d;
}

float frontAll(vec3 p){
  vec3 q = frontSpace(p);
  return min(min(fSheet(q), fRolls(q)), fKnobs(q));
}
float map(vec3 p){
  return min(min(frontAll(p), backScrolls(p)), rolled(p));
}

/* --- the writing on the sheet: distances in the sheet's x, y --- */
float seg2(vec2 p, vec2 a, vec2 b){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float ellipseLine(vec2 p, vec2 c, vec2 r){
  vec2 q = (p - c) / r;
  return abs(length(q) - 1.0) * min(r.x, r.y);
}
/* THE WRITING: eight lines of neat, illegible cursive filling the sheet,
   written in left to right, line by line. Each line is a wavy graph with
   gaps between words; its distance is corrected by its slope. */
const float LINE_Y0 = 0.088;
const float LINE_DY = 0.032;
const int   NLINES  = 8;
float gWrote;                                 /* lines written so far, fractional */
float cursiveF(float x, float i){
  return 0.0058 * sin(x * 235.0 + i * 1.7) * (0.55 + 0.45 * sin(x * 61.0 + i))
       + 0.0022 * sin(x * 520.0 + i * 3.1);
}
float writing(vec2 p){
  float i = floor((LINE_Y0 + 0.5 * LINE_DY - p.y) / LINE_DY);
  if(i < 0.0 || i > float(NLINES - 1)) return 1.0;
  float x0 = -0.122;
  float x1 = i == float(NLINES - 1) ? 0.010 : 0.122 - 0.022 * fract(sin(i * 7.31) * 91.7);
  float reveal = clamp(gWrote - i, 0.0, 1.0);          /* how much of this line is written */
  float xr = mix(x0, x1, reveal);
  if(p.x < x0 || p.x > xr) return 1.0;
  if(sin(p.x * 38.0 + i * 2.3) > 0.80) return 1.0;      /* the gaps between words */
  float base = LINE_Y0 - LINE_DY * i;
  float f = cursiveF(p.x, i);
  float df = (cursiveF(p.x + 0.0005, i) - cursiveF(p.x - 0.0005, i)) / 0.001;
  return abs(p.y - base - f) / sqrt(1.0 + df * df);
}

void main(){
  gT = u_time;
  float t = mod(gT, CYCLE);

  gAdv = smoothstep(ADV_T0, ADV_T1, t);

  /* THE WRITING */
  gWrote = float(NLINES) * clamp((t - WRITE_T0) / (WRITE_T1 - WRITE_T0), 0.0, 1.0);

  /* THE ROLL-DOWN, into the bottom roll */
  float ur = clamp((t - ROLL_T0) / (ROLL_T1 - ROLL_T0), 0.0, 1.0);
  float L = SHEET_H * ur * ur * (3.0 - 2.0 * ur);
  float m = smoothstep(0.85, 1.0, L / SHEET_H);
  gRt = mix(sqrt(R0 * R0 + PAPER * L / PI), RF, m);
  gYt = max(Y_TOP0 - L, BOTTOM.y - (RF - gRt));
  gYt = mix(gYt, BOTTOM.y, m);
  gRb = m > 0.5 ? 0.0 : R0;                      /* swallowed by the finished roll */

  /* ACROSS */
  float uh = clamp((t - HOP_T0) / (HOP_T1 - HOP_T0), 0.0, 1.0);
  float eh = uh * uh * (3.0 - 2.0 * uh);
  gHopAt = vec3((X_R - X_L) * eh, 0.150 * sin(PI * uh), 0.060 * sin(PI * uh));
  /* the line steps back while it is in the air, and the last one is off */
  gShift = smoothstep(HOP_T0 + 0.10, HOP_T0 + 0.75, t);
  /* it does not step up with the others: it tips off the end and drops away,
     so it never meets the top edge */
  float ul = clamp((t - HOP_T0) / (CYCLE - HOP_T0), 0.0, 1.0);
  gLeave = vec3((halfWidth(1.90, ZOOM) + 0.05) * ul * ul, 0.022 * sin(PI * min(ul * 2.5, 1.0)) - 0.0535 * gShift - 0.24 * ul * ul, 0.0);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.50);
  vec3 ta = vec3(0.0, -0.020, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, ZOOM);

  float tt = 1.0;
  bool hit = false;
  for(int i = 0; i < 120; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0008){ hit = true; break; }
    tt += d;
    if(tt > 2.5) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  vec3  q    = frontSpace(pos);
  if(rolled(pos) < 0.002){
    for(int j = 0; j < 8; j++){
      vec3 c = pos - rolledPos(j);
      if(oneRoll(c) > 0.002) continue;
      dens = knobs(c, 0.0) < 0.002 ? 0.35 + 0.65 * dens : 0.10 + 0.60 * dens;
      break;
    }
  }
  else if(fKnobs(q) < 0.002) dens = 0.35 + 0.65 * dens;
  else if(fSheet(q) < 0.002 && q.z > 0.0){
    dens = 0.04 + 0.35 * dens;                                       /* pale paper */
    if(writing(q.xy) < 0.0030) dens = 0.93;
  }
  else if(fRolls(q) < 0.002) dens = 0.10 + 0.60 * dens;
  else {
    for(int k = 0; k < 2; k++){
      float sc;
      vec3 b = backSpace(pos, k, sc);
      if(openScroll(b) * sc > 0.002) continue;
      if(min(knobs(b, Y_TOP0), knobs(b, Y_BOT)) * sc < 0.002) dens = 0.35 + 0.65 * dens;
      else if(sdRoundBox3(b - SHEET_C, vec3(SW, 0.5 * SHEET_H, 0.0015), 0.0008) * sc < 0.002 && b.z > 0.0) dens = 0.04 + 0.35 * dens;
      else dens = 0.10 + 0.60 * dens;
      break;
    }
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * Invites are written on the left, rolled, and hop to the line of eight on the
 * right. Still at 2.80 s: the written scroll, and the eight.
 */
export function InviteSomeone(props: SpotProps) {
  return <SpotIllustration source={INVITE_SOMEONE} width={480} still={2.8} poster={poster} {...props} />;
}

export const INVITE_SOMEONE_SOURCE = INVITE_SOMEONE;
