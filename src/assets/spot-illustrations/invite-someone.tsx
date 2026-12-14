import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * INVITE SOMEONE · AN INVITE IS WRITTEN, ROLLED, TIED, AND READY TO GO.
 *
 * Sits atop the invite-someone form (the modal's compose state). In place
 * of the retired envelope, on direction: a scroll.
 *
 * THE MOTION, ONCE:
 *
 *   0.25 to 2.25   on the open scroll, eight lines of neat, illegible
 *                  cursive write themselves in, left to right, line by
 *                  line, until they cover most of the sheet
 *   2.60 to 4.00   the top roll winds down the sheet, swallowing it line by
 *                  line, and grows as it goes; the two rolls become one
 *   4.00 to 4.45   the roll lifts to the middle of the card
 *   4.45 to 5.05   a satin rope slides in from the right edge along the top
 *   5.05 to 5.65   it wraps once round the roll
 *   5.60 to 5.90   a knot, and two short tails drop down the front
 *
 *   6.00 to 7.40   two quick hops and a wiggle: ready to go
 *   7.45 to 8.25   and it goes, hopping off the right edge
 *
 * THE STACK, on direction: two more open scrolls, blank, peek out behind the
 * one being written, each a step back, up and to the right. As the written
 * one is rolled up and lifted clear, the stack steps forward (4.10 to 4.80):
 * the next scroll is already where the last one stood, and a new one grows
 * in at the back, from behind the others. So the end of the cycle is its
 * start, one scroll on: a continuous 8.4 s loop.
 *
 * THE WRITING IS PAINTED, NOT MODELLED: a density override on the sheet's
 * front face, read in the sheet's own coordinates, revealed by a write head
 * that runs along each line in turn.
 *
 * THE ROPE ENTERS ACROSS THE RIGHT EDGE, on direction. Nothing else crosses
 * a frame edge.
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

const float WRITE_T0 = 0.25;
const float WRITE_T1 = 2.25;
const float ROLL_T0 = 2.60;
const float ROLL_T1 = 4.00;
const float LIFT_T0 = 4.00;
const float LIFT_T1 = 4.45;
const float LIFT_Y  = 0.165;              /* up off the floor to the middle of the card */
const float SLIDE_T0 = 4.45;
const float SLIDE_T1 = 5.05;
const float WRAP_T1 = 5.65;
const float KNOT_T0 = 5.60;
const float KNOT_T1 = 5.90;
const float DANCE_T0 = 6.00;
const float BEAT    = 1.40;              /* the one dance before it goes */
const float EXIT_T0 = 7.45;
const float EXIT_T1 = 8.25;
const float CYCLE   = 8.40;
const float ADV_T0  = 4.10;
const float ADV_T1  = 4.80;
const float PACK_Z  = 0.100;             /* lifted clear, in front of the next sheet */
const float ROPE_R  = 0.0060;

float gT, gL, gYt, gRt, gRb, gHop, gRock, gWrap, gSlideX, gIn, gKnot, gLift, gPZ, gEX, gEY, gAdv;

/* --- the open scroll --- */
float rollX(vec3 p, float y, float r){
  vec3 q = p - vec3(0.0, y, 0.0);
  return sdRoundCylY(vec3(q.y, q.x, q.z), SW + 0.006, r, 0.003);
}
float knobs(vec3 p, float y){
  vec3 q = vec3(abs(p.x), p.y - y, p.z);
  float d = sdSphere(q - vec3(KNOB_X, 0.0, 0.0), 0.011);
  return smin(d, sdRoundCylY(vec3(q.y, q.x - (SW + 0.008), q.z), 0.008, 0.006, 0.002), 0.004);
}
float sheet(vec3 p){
  float h = 0.5 * (gYt - Y_BOT);
  if(h < 0.0005) return 1.0;
  return sdRoundBox3(p - vec3(0.0, 0.5 * (gYt + Y_BOT), 0.0), vec3(SW, h, 0.0015), 0.0008);
}
float rolls(vec3 p){
  float d = rollX(p, gYt, gRt);
  if(gRb > 0.0008) d = min(d, rollX(p, Y_BOT, gRb));
  return d;
}
float allKnobs(vec3 p){
  float d = knobs(p, gYt);
  if(gRb > 0.0008) d = min(d, knobs(p, Y_BOT));
  return d;
}

/* --- the stack behind: blank open scrolls, a step back, up and right --- */
vec3 slotPos(float s){ return vec3(0.020 * s, 0.024 * s, -0.050 * s); }
const vec3 SHEET_C = vec3(0.0, 0.5 * (Y_TOP0 + Y_BOT), 0.0);
float openScroll(vec3 q){
  float d = sdRoundBox3(q - SHEET_C, vec3(SW, 0.5 * SHEET_H, 0.0015), 0.0008);
  d = min(d, min(rollX(q, Y_TOP0, R0), rollX(q, Y_BOT, R0)));
  return min(d, min(knobs(q, Y_TOP0), knobs(q, Y_BOT)));
}
/* scroll k of the three behind, in its own space, and its scale: the two
   nearer step forward one slot; the back one grows in from behind them */
vec3 backSpace(vec3 p, int k, out float sc){
  sc = 1.0;
  if(k < 2) return p - slotPos(float(k) + 1.0 - gAdv);
  sc = mix(0.30, 1.0, gAdv);
  vec3 c = slotPos(2.0) + vec3(0.0, 0.0, -0.040 * (1.0 - gAdv)) + SHEET_C;
  return (p - c) / sc + SHEET_C;
}
float backScrolls(vec3 p){
  float d = 1.0;
  for(int k = 0; k < 3; k++){
    float sc;
    vec3 q = backSpace(p, k, sc);
    float b = sdRoundBox3(q - SHEET_C, vec3(SW + 0.035, 0.5 * SHEET_H + 0.025, 0.025), 0.0);
    d = min(d, (b > 0.02 ? b : openScroll(q)) * sc);
  }
  return d;
}

/* --- the rope, in the roll's frame --- */
float rope(vec3 p){
  float rr = gRt + 0.004;                    /* the band sits on the paper */
  vec3 c = vec3(0.0, gYt, 0.0);
  vec3 q = p - c;
  float top = rr;
  float d = 1.0;
  /* the incoming run, lying along the top of the roll */
  if(gIn > 0.002){
    vec3 a = vec3(gSlideX, top, 0.0), b = vec3(gSlideX + gIn, top + 0.006, 0.0);
    vec3 pa = q - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    d = length(pa - ba * h) - ROPE_R;
  }
  /* the wrap: a torus round the roll's axis, swept from the top toward
     the viewer and on round, gWrap of the way */
  if(gWrap > 0.001){
    float al = atan(q.z, q.y);
    if(al < 0.0) al += 2.0 * PI;
    float sweep = gWrap * 2.0 * PI;
    float tor = length(vec2(length(q.yz) - rr, q.x)) - ROPE_R;
    if(al <= sweep) d = min(d, tor);
    else {
      vec3 e0 = vec3(0.0, rr, 0.0);
      vec3 e1 = vec3(0.0, rr * cos(sweep), rr * sin(sweep));
      d = min(d, min(length(q - e0), length(q - e1)) - ROPE_R);
    }
  }
  /* the knot and its two tails */
  if(gKnot > 0.001){
    vec3 k = vec3(0.0, rr * 0.80, rr * 0.62);          /* on the upper front of the roll */
    d = min(d, sdSphere(q - k, 0.0125 * gKnot));
    vec3 t1 = k + gKnot * vec3(0.020, -0.052, 0.020);  /* two tails hanging down the front */
    vec3 t2 = k + gKnot * vec3(-0.016, -0.056, 0.018);
    vec3 pa = q - k;
    vec3 b1 = t1 - k, b2 = t2 - k;
    float h1 = clamp(dot(pa, b1) / max(dot(b1, b1), 1e-6), 0.0, 1.0);
    float h2 = clamp(dot(pa, b2) / max(dot(b2, b2), 1e-6), 0.0, 1.0);
    d = min(d, length(pa - b1 * h1) - ROPE_R * 0.9);
    d = min(d, length(pa - b2 * h2) - ROPE_R * 0.9);
  }
  return d;
}

/* the dance moves the rolled, tied scroll as one: a hop, a rock about the
   roll's centre */
vec3 packSpace(vec3 p){
  vec3 q = p - vec3(gEX, gHop + gLift + gEY, gPZ);
  vec3 c = vec3(0.0, gYt, 0.0);
  return rotZ(gRock) * (q - c) + c;
}

float map(vec3 pw){
  vec3 p = packSpace(pw);
  float d = min(sheet(p), rolls(p));
  d = min(d, allKnobs(p));
  d = min(d, rope(p));
  return min(d, backScrolls(pw));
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

  /* THE WRITING */
  gWrote = float(NLINES) * clamp((t - WRITE_T0) / (WRITE_T1 - WRITE_T0), 0.0, 1.0);

  /* THE ROLL-UP */
  float ur = clamp((t - ROLL_T0) / (ROLL_T1 - ROLL_T0), 0.0, 1.0);
  gL = SHEET_H * ur * ur * (3.0 - 2.0 * ur);
  float m = smoothstep(0.85, 1.0, gL / SHEET_H);
  float rt = sqrt(R0 * R0 + PAPER * gL / PI);
  gRt = mix(rt, RF, m);
  gRb = R0 * (1.0 - m);
  gYt = max(Y_TOP0 - gL, FLOORY + gRt);
  gLift = LIFT_Y * smoothstep(LIFT_T0, LIFT_T1, t);
  gPZ   = PACK_Z * smoothstep(3.70, LIFT_T1, t);
  gAdv  = smoothstep(ADV_T0, ADV_T1, t);

  /* THE ROPE */
  float sl = smoothstep(SLIDE_T0, SLIDE_T1, t);
  /* on a modal the canvas bleeds to the dialog's width: the rope comes in from its edge */
  gSlideX = mix(0.36 + max(0.0, halfWidth(1.52, 2.95) - 0.5 * (220.0 / 180.0) * 1.52 / 2.95), 0.0, sl);
  gWrap = smoothstep(SLIDE_T1, WRAP_T1, t);
  gIn = t < SLIDE_T0 ? 0.0 : mix(0.26, 0.0, gWrap);
  gKnot = smoothstep(KNOT_T0, KNOT_T1, t);

  /* THE DANCE */
  float ph = (t > DANCE_T0 && t < DANCE_T0 + BEAT) ? t - DANCE_T0 : -1.0;
  gHop = (ph >= 0.0 && ph < 0.60) ? 0.032 * abs(sin(PI * ph / 0.30)) : 0.0;
  gRock = (ph >= 0.60 && ph < 1.40) ? 0.20 * sin(2.0 * PI * (ph - 0.60) / 0.40) * sin(PI * (ph - 0.60) / 0.80) : 0.0;
  gRock += (ph >= 0.0 && ph < 0.60) ? 0.06 * sin(2.0 * PI * ph / 0.60) : 0.0;

  /* THE EXIT: hopping off the right edge, wherever that edge is */
  float ue = clamp((t - EXIT_T0) / (EXIT_T1 - EXIT_T0), 0.0, 1.0);
  gEX = (halfWidth(1.42, 2.95) + 0.24) * ue * ue;
  gEY = 0.045 * abs(sin(PI * 2.5 * ue));

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.50);
  vec3 ta = vec3(0.0, -0.030, 0.0);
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
  vec3  q    = packSpace(pos);
  float front = min(min(sheet(q), rolls(q)), min(allKnobs(q), rope(q)));
  if(front > 0.002){
    /* one of the blank scrolls behind */
    for(int k = 0; k < 3; k++){
      float sc;
      vec3 b = backSpace(pos, k, sc);
      if(openScroll(b) * sc > 0.002) continue;
      if(min(knobs(b, Y_TOP0), knobs(b, Y_BOT)) * sc < 0.002) dens = 0.35 + 0.65 * dens;
      else if(sdRoundBox3(b - SHEET_C, vec3(SW, 0.5 * SHEET_H, 0.0015), 0.0008) * sc < 0.002 && b.z > 0.0) dens = 0.04 + 0.35 * dens;
      else dens = 0.10 + 0.60 * dens;
      break;
    }
  }
  else if(rope(q) < 0.002) dens = 0.50 + 0.50 * dens;                 /* satin, the darkest thing */
  else if(allKnobs(q) < 0.002) dens = 0.35 + 0.65 * dens;        /* turned wood */
  else if(sheet(q) < 0.002 && q.z > 0.0){
    dens = 0.04 + 0.35 * dens;                                   /* pale paper */
    vec2 s = q.xy;
    if(writing(s) < 0.0030) dens = 0.93;
  }
  else if(rolls(q) < 0.002) dens = 0.10 + 0.60 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * An invite writes itself, rolls up, is tied with a satin rope, hops, and
 * goes; the next scroll in the stack behind is already in its place.
 * Still at 2.40 s: the open scroll, fully written, the stack behind it.
 */
export function InviteSomeone(props: SpotProps) {
  return <SpotIllustration source={INVITE_SOMEONE} width={220} still={2.4} {...props} />;
}

export const INVITE_SOMEONE_SOURCE = INVITE_SOMEONE;
