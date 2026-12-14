import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * INVITE SOMEONE · AN INVITE IS WRITTEN, ROLLED, TIED, AND READY TO GO.
 *
 * Sits atop the invite-someone form (the modal's compose state). In place
 * of the retired envelope, on direction: a scroll.
 *
 * THE LOOP, every 6.6 s, on direction. A stack: the front scroll stands on
 * a rolled, tied invite lying on the floor, and two blank open scrolls peek
 * out behind it, each a step back, up and right.
 *
 *   0.00 to 0.60   the next scroll steps forward into the front; its own
 *                  bottom roll disappears into the tied roll; the stack
 *                  behind steps up and a new blank grows in at the back
 *   0.75 to 2.75   eight lines of neat, illegible cursive write themselves in
 *   2.85 to 3.20   the two ropes slip off the tied roll
 *   3.30 to 4.70   the top roll winds down the sheet, growing, and merges
 *                  with the roll at the bottom: one roll
 *   4.80 to 5.70   two satin ropes slap on, one from the right edge, one
 *                  from the left, wrap once and knot, like the bands on the
 *                  pigeon's scroll
 *   then a still hold, and the next scroll steps forward
 *
 * THE WRITING IS PAINTED, NOT MODELLED: a density override on the sheet's
 * front face, read in the sheet's own coordinates, revealed by a write head
 * that runs along each line in turn.
 *
 * THE ROPES ENTER ACROSS THE LEFT AND RIGHT EDGES, on direction (on a modal,
 * its edges). Nothing else crosses a frame edge.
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
const float UNTIE_T0 = 2.85;             /* the ropes slip off the bottom roll */
const float UNTIE_T1 = 3.20;
const float ROLL_T0  = 3.30;
const float ROLL_T1  = 4.70;
const float TIE_T0   = 4.80;             /* and slap back on, one from each side */
const float TIE_T1   = 5.70;
const float CYCLE    = 6.60;
const float ROPE_R   = 0.0060;
const float BX       = 0.092;            /* the two ropes, either side of centre */
const vec3  TIED     = vec3(0.0, FLOORY + RF, 0.0);   /* the bottom roll's axis */

float gT, gYt, gRt, gRb, gAdv, gSl, gIn, gWrap, gKnot, gHW;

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
   and rolled down. Its own bottom roll disappears into the tied roll as it
   arrives: from then on the tied roll is its bottom. */
vec3 frontSpace(vec3 p){ return p - slotPos(1.0 - gAdv); }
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

/* THE TIED ROLL: always on the floor at slot 0, the last invite rolled up */
float tRoll(vec3 p){ return rollX(p, TIED.y, RF); }
float tKnobs(vec3 p){ return knobs(p, TIED.y); }

/* ONE ROPE, in the tied roll's space, at band x = dir BX, coming in from
   the dir side along the top, wrapping once toward the viewer, knotted */
float rope1(vec3 q, float dir){
  float rr = RF + 0.004;
  float bx = dir * BX;
  float d = 1.0;
  if(gIn > 0.002){
    float x0 = mix(gHW + 0.06, BX, gSl);
    vec3 a = vec3(dir * x0, rr, 0.0), b = vec3(dir * (x0 + gIn), rr + 0.006, 0.0);
    vec3 pa = q - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    d = length(pa - ba * h) - ROPE_R;
  }
  vec3 w = q - vec3(bx, 0.0, 0.0);
  if(gWrap > 0.001){
    float al = atan(w.z, w.y);
    if(al < 0.0) al += 2.0 * PI;
    float sweep = gWrap * 2.0 * PI;
    float tor = length(vec2(length(w.yz) - rr, w.x)) - ROPE_R;
    if(al <= sweep) d = min(d, tor);
    else {
      vec3 e0 = vec3(0.0, rr, 0.0);
      vec3 e1 = vec3(0.0, rr * cos(sweep), rr * sin(sweep));
      d = min(d, min(length(w - e0), length(w - e1)) - ROPE_R);
    }
  }
  if(gKnot > 0.001){
    vec3 k = vec3(0.0, rr * 0.80, rr * 0.62);
    d = min(d, sdSphere(w - k, 0.011 * gKnot));
    vec3 t1 = k + gKnot * vec3( 0.016 * dir, -0.044, 0.018);
    vec3 t2 = k + gKnot * vec3(-0.010 * dir, -0.048, 0.016);
    vec3 pa = w - k, b1 = t1 - k, b2 = t2 - k;
    float h1 = clamp(dot(pa, b1) / max(dot(b1, b1), 1e-6), 0.0, 1.0);
    float h2 = clamp(dot(pa, b2) / max(dot(b2, b2), 1e-6), 0.0, 1.0);
    d = min(d, length(pa - b1 * h1) - ROPE_R * 0.9);
    d = min(d, length(pa - b2 * h2) - ROPE_R * 0.9);
  }
  return d;
}
float ropes(vec3 p){
  if(gIn < 0.002 && gWrap < 0.001) return 1.0;
  vec3 q = p - TIED;
  return min(rope1(q, 1.0), rope1(q, -1.0));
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
  float d = min(tRoll(p), tKnobs(p));
  d = min(d, ropes(p));
  d = min(d, frontAll(p));
  return min(d, backScrolls(p));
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
  gHW = halfWidth(1.52, 2.95);

  gAdv = smoothstep(ADV_T0, ADV_T1, t);
  gRb  = R0 * (1.0 - smoothstep(0.55, 1.0, gAdv));

  /* THE WRITING */
  gWrote = float(NLINES) * clamp((t - WRITE_T0) / (WRITE_T1 - WRITE_T0), 0.0, 1.0);

  /* THE ROLL-DOWN, into the tied roll */
  float ur = clamp((t - ROLL_T0) / (ROLL_T1 - ROLL_T0), 0.0, 1.0);
  float L = SHEET_H * ur * ur * (3.0 - 2.0 * ur);
  float m = smoothstep(0.85, 1.0, L / SHEET_H);
  gRt = mix(sqrt(R0 * R0 + PAPER * L / PI), RF, m);
  gYt = max(Y_TOP0 - L, TIED.y - (RF - gRt));
  gYt = mix(gYt, TIED.y, m);

  /* THE ROPES: tied from the start, slipped off before the roll, slapped
     back on after it. One progress value, read three ways. */
  float tp = 1.0 - smoothstep(UNTIE_T0, UNTIE_T1, t) + smoothstep(TIE_T0, TIE_T1, t);
  gSl   = smoothstep(0.00, 0.40, tp);
  gWrap = smoothstep(0.40, 0.82, tp);
  gKnot = smoothstep(0.80, 1.00, tp);
  gIn   = tp > 0.001 ? mix(0.22, 0.0, gWrap) : 0.0;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.50);
  vec3 ta = vec3(0.0, -0.020, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.95);

  float tt = 1.0;
  bool hit = false;
  for(int i = 0; i < 120; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0008){ hit = true; break; }
    tt += d;
    if(tt > 2.2) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  vec3  q    = frontSpace(pos);
  if(ropes(pos) < 0.002) dens = 0.50 + 0.50 * dens;                   /* satin */
  else if(min(tKnobs(pos), fKnobs(q)) < 0.002) dens = 0.35 + 0.65 * dens;
  else if(tRoll(pos) < 0.002) dens = 0.10 + 0.60 * dens;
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
 * A stack of scrolls: the front one is written, rolls down into the tied
 * roll at its foot, and two ropes slap on from either side; the next steps
 * forward. Still at 2.80 s: the written scroll and the stack behind it.
 */
export function InviteSomeone(props: SpotProps) {
  return <SpotIllustration source={INVITE_SOMEONE} width={220} still={2.8} {...props} />;
}

export const INVITE_SOMEONE_SOURCE = INVITE_SOMEONE;
