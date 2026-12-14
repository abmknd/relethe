import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * INVITE SCROLL · A WRITTEN INVITE ROLLS UP, IS TIED, AND IS READY TO GO.
 *
 * For the invite-someone modal, once the invite is sent ("On its way").
 * In place of the retired envelope, on direction: a scroll.
 *
 * FROM THE JUMP the scroll stands open on its bottom roll, and on the sheet
 * is everything an invite carries: a sketched headshot in an oval frame, a
 * few lines of neat, illegible cursive, and a looped signature with its
 * underline. Nothing writes itself; it is already done.
 *
 * THE MOTION, ONCE:
 *
 *   0.00 to 0.90   held open, to be read
 *   0.90 to 2.30   the top roll winds down the sheet, swallowing it line by
 *                  line, and grows as it goes; at the bottom the two rolls
 *                  become one
 *   2.30 to 2.75   the roll lifts to the middle of the card
 *   2.75 to 3.35   a satin rope slides in from the right edge along the top
 *                  of the roll to its middle
 *   3.35 to 3.95   it wraps once round the roll
 *   3.90 to 4.20   a knot, and two short tails drop down the front
 *
 * THEN A GESTURE, FOREVER, every 2.4 s: two quick hops and a wiggle (one
 * end up, then the other), then a rest. Ready to go.
 *
 * SATURATE, THEN LOOP A GESTURE. The roll-up and the tie happen once.
 *
 * THE WRITING IS PAINTED, NOT MODELLED, as the pen's doodle is: a density
 * override on the sheet's front face, read in the sheet's own coordinates.
 * The sheet never moves while it is open, only shortens from the top, so
 * whatever the roll has not reached stays exactly where it was.
 *
 * THE ROPE ENTERS ACROSS THE RIGHT EDGE, on direction ("moves in from the
 * right side"). Nothing else crosses a frame edge.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const INVITE_SCROLL = /* glsl */ `${PRELUDE}
const float R0      = 0.016;              /* a roll's radius with no paper on it */
const float SW      = 0.150;              /* the sheet's half width */
const float Y_BOT   = FLOORY + R0;        /* the bottom roll's axis, on the floor */
const float SHEET_H = 0.340;
const float Y_TOP0  = Y_BOT + SHEET_H;
const float PAPER   = 0.0050;             /* how fast a roll grows as it winds */
const float RF      = 0.033;              /* the single roll at the end */
const float KNOB_X  = SW + 0.020;

const float ROLL_T0 = 0.90;
const float ROLL_T1 = 2.30;
const float LIFT_T0 = 2.30;
const float LIFT_T1 = 2.75;
const float LIFT_Y  = 0.165;              /* up off the floor to the middle of the card */
const float SLIDE_T0 = 2.75;
const float SLIDE_T1 = 3.35;
const float WRAP_T1 = 3.95;
const float KNOT_T0 = 3.90;
const float KNOT_T1 = 4.20;
const float DANCE_T0 = 4.30;
const float BEAT    = 2.40;
const float ROPE_R  = 0.0060;

float gT, gL, gYt, gRt, gRb, gHop, gRock, gWrap, gSlideX, gIn, gKnot, gLift;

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
  vec3 q = p - vec3(0.0, gHop + gLift, 0.0);
  vec3 c = vec3(0.0, gYt, 0.0);
  return rotZ(gRock) * (q - c) + c;
}

float map(vec3 pw){
  vec3 p = packSpace(pw);
  float d = min(sheet(p), rolls(p));
  d = min(d, allKnobs(p));
  return min(d, rope(p));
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
/* the headshot: an oval frame, a head, the shoulders */
float headshot(vec2 p){
  vec2 fc = vec2(0.0, 0.068);
  float d = ellipseLine(p, fc, vec2(0.044, 0.050));
  vec2 hc = vec2(0.0, 0.082);
  d = min(d, abs(length(p - hc) - 0.0175));
  /* the shoulders: the top of a circle, inside the frame, behind the head */
  vec2 sc = vec2(0.0, 0.034);
  float sh = abs(length(p - sc) - 0.033);
  bool inFrame = length((p - fc) / vec2(0.044, 0.050)) < 0.97;
  if(p.y > sc.y + 0.004 && inFrame && length(p - hc) > 0.0175) d = min(d, sh);
  /* the neck */
  d = min(d, seg2(vec2(abs(p.x), p.y), vec2(0.0065, 0.066), vec2(0.0065, 0.060)));
  /* a little hatching for hair */
  if(length(p - hc) < 0.0175 && p.y > hc.y + 0.006) d = min(d, abs(fract((p.x + p.y) * 160.0) - 0.5) / 160.0 + 0.0006);
  return d;
}
/* cursive: a wavy graph with word gaps, its distance corrected by slope */
float cursiveF(float x, float i){
  return 0.0058 * sin(x * 235.0 + i * 1.7) * (0.55 + 0.45 * sin(x * 61.0 + i))
       + 0.0022 * sin(x * 520.0 + i * 3.1);
}
float cursive(vec2 p){
  float d = 1.0;
  for(int k = 0; k < 3; k++){
    float i = float(k);
    float base = -0.006 - 0.027 * i;
    float x1 = k == 0 ? 0.112 : (k == 1 ? 0.098 : 0.030);
    if(p.x < -0.112 || p.x > x1) continue;
    if(sin(p.x * 38.0 + i * 2.3) > 0.80) continue;          /* the gaps between words */
    float f = cursiveF(p.x, i);
    float df = (cursiveF(p.x + 0.0005, i) - cursiveF(p.x - 0.0005, i)) / 0.001;
    d = min(d, abs(p.y - base - f) / sqrt(1.0 + df * df));
  }
  return d;
}
/* the signature: three loose loops, then an underline */
vec2 sig(float s){
  float w = 6.2832 * 3.0 * s;
  return vec2(0.020 + 0.090 * s - 0.010 * sin(w), -0.102 + 0.011 * cos(w) - 0.011 + 0.010 * s);
}
float signature(vec2 p){
  if(p.x < 0.0 || p.x > 0.13 || p.y < -0.13 || p.y > -0.075) return 1.0;
  float d = 1.0;
  vec2 a = sig(0.0);
  for(int i = 1; i <= 36; i++){
    vec2 b = sig(float(i) / 36.0);
    d = min(d, seg2(p, a, b));
    a = b;
  }
  return min(d, seg2(p, vec2(0.012, -0.124), vec2(0.124, -0.119)));
}

void main(){
  gT = u_time;
  float t = gT;

  /* THE ROLL-UP */
  float ur = clamp((t - ROLL_T0) / (ROLL_T1 - ROLL_T0), 0.0, 1.0);
  gL = SHEET_H * ur * ur * (3.0 - 2.0 * ur);
  float m = smoothstep(0.85, 1.0, gL / SHEET_H);
  float rt = sqrt(R0 * R0 + PAPER * gL / PI);
  gRt = mix(rt, RF, m);
  gRb = R0 * (1.0 - m);
  gYt = max(Y_TOP0 - gL, FLOORY + gRt);
  gLift = LIFT_Y * smoothstep(LIFT_T0, LIFT_T1, t);

  /* THE ROPE */
  float sl = smoothstep(SLIDE_T0, SLIDE_T1, t);
  gSlideX = mix(0.36, 0.0, sl);
  gWrap = smoothstep(SLIDE_T1, WRAP_T1, t);
  gIn = t < SLIDE_T0 ? 0.0 : mix(0.26, 0.0, gWrap);
  gKnot = smoothstep(KNOT_T0, KNOT_T1, t);

  /* THE DANCE */
  float k = t - DANCE_T0;
  float ph = k > 0.0 ? mod(k, BEAT) : -1.0;
  gHop = (ph >= 0.0 && ph < 0.60) ? 0.032 * abs(sin(PI * ph / 0.30)) : 0.0;
  gRock = (ph >= 0.60 && ph < 1.40) ? 0.20 * sin(2.0 * PI * (ph - 0.60) / 0.40) * sin(PI * (ph - 0.60) / 0.80) : 0.0;
  gRock += (ph >= 0.0 && ph < 0.60) ? 0.06 * sin(2.0 * PI * ph / 0.60) : 0.0;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.50);
  vec3 ta = vec3(0.0, -0.055, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.30);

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
  if(rope(q) < 0.002) dens = 0.50 + 0.50 * dens;                 /* satin, the darkest thing */
  else if(allKnobs(q) < 0.002) dens = 0.35 + 0.65 * dens;        /* turned wood */
  else if(sheet(q) < 0.002 && q.z > 0.0){
    dens = 0.04 + 0.35 * dens;                                   /* pale paper */
    vec2 s = q.xy;
    float ink = min(min(headshot(s), cursive(s)), signature(s));
    if(ink < 0.0030) dens = 0.93;
  }
  else if(rolls(q) < 0.002) dens = 0.10 + 0.60 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A written invite, with a sketched headshot and a signature, rolls up, is
 * tied with a satin rope, and hops: ready to go. Still at 4.25 s: just
 * tied, at rest.
 */
export function InviteScroll(props: SpotProps) {
  return <SpotIllustration source={INVITE_SCROLL} width={220} still={4.25} {...props} />;
}

export const INVITE_SCROLL_SOURCE = INVITE_SCROLL;
