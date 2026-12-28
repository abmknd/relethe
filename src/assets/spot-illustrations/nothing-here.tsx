import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/nothing-here.webp';

/**
 * NOTHING HERE · A PEN THAT CAN'T WAIT TO BE PICKED UP.
 *
 * For your own profile when you have not posted anything. The pen from the
 * retired pen.tsx (same nib, collar, capsule barrel and clip, on the same
 * sheet), brought back on direction with a new temperament: it is impatient.
 *
 * THE GESTURE, ONCE, THEN IT HOLDS:
 *
 *   0.00 to 0.30   it stands on its nib on the blank sheet
 *   0.30 to 1.26   three quick hops, swaying and twisting as it goes
 *   1.26 to 1.90   it wiggles side to side, then two small taps
 *   2.20 to 2.50   it gives up waiting and leans into a writing pose
 *   2.50 to 3.90   it scribbles a nonsense doodle (four loose loops) across
 *                  the page; the line stays where it went
 *   3.95 to 4.40   it hops off the doodle to the lower part of the sheet,
 *                  turning side-on (on direction: it must not cover the line)
 *   4.45 to 4.75   it tips over about its nib
 *   4.75 to 5.50   and clatters on the page, bouncing to a stop
 *   from 5.50      still: a pen lying across the bottom of the sheet, below
 *                  its doodle
 *
 * NEVER LOOPS (illustration.md, loop patterns): the doodle cannot un-draw,
 * so the clock saturates at END and the mark holds its final pose. Every
 * decaying envelope is windowed to exactly zero before END.
 *
 * THE INK IS PAINTED, NOT MODELLED. The doodle is a density override on the
 * sheet's top face: where the march lands on paper, the distance to the
 * drawn part of the path (64 segments) decides ink or paper. It costs
 * nothing anywhere else, and a raised line would only add a false edge.
 *
 * THE PEN PIVOTS ON ITS NIB in every pose: the sway, the lean and the fall
 * are all rotations about the tip, which sits on the paper, so the nib never
 * sinks into the sheet. At rest it lies at 1.41 rad, where the barrel's
 * underside meets the paper with the tip still on it.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const NOTHING_HERE = /* glsl */ `${PRELUDE}
float gT;

const float PAPER_Y = -0.1540;   /* the sheet's top face */
const float TILT    = 0.640;     /* the writing lean, off vertical */
const float UPRIGHT = 0.060;     /* standing on its nib, barely leaning */
const float REST    = 1.410;     /* lying down: barrel on the page, tip on the page */
const float YAW     = 0.620;
const float END     = 5.60;

const float DANCE_T0 = 0.30;
const float LEAN_T0  = 2.20;
const float LEAN_T1  = 2.50;
const float SCRIB_T1 = 3.90;
const float MOVE_T0  = 3.95;     /* it hops off the doodle to the lower page */
const float MOVE_T1  = 4.40;
const float LAND_TILT = 0.30;    /* the lean it falls from, down there */
const float FALL_T0  = 4.45;
const float FALL_DT  = 0.30;

vec3  gTip;
float gTilt, gYaw;

/* THE DOODLE: a prolate cycloid, so it throws four loose loops as it runs
   left to right, with a slow wave through it. s runs 0 to 1. */
vec2 doodle(float s){
  float w = 6.2832 * 4.0 * s;
  return vec2(-0.115 + 0.230 * s - 0.030 * sin(w),
              -0.010 + 0.030 * cos(w) - 0.030 + 0.018 * sin(6.2832 * s));
}

/* the pen, nib-down, tip at the origin, barrel up +y: as in pen.tsx */
float pen(vec3 q){
  float d = sdRoundConeY(q, 0.0045, 0.0300, 0.0720);
  d = min(d, sdCylY(q - vec3(0.0, 0.0760, 0.0), 0.0100, 0.0340));
  d = min(d, sdCapsuleY(q - vec3(0.0, 0.1900, 0.0), 0.1040, 0.0300));
  d = min(d, sdRoundBox3(q - vec3(0.0315, 0.2600, 0.0), vec3(0.0055, 0.0420, 0.0145), 0.0040));
  return d;
}
vec3 penSpace(vec3 p){ return rotZ(gTilt) * (rotY(-gYaw) * (p - gTip)); }

float sheet(vec3 p){
  return sdRoundBox3(p - vec3(0.0, PAPER_Y - 0.0060, 0.0), vec3(0.2100, 0.0060, 0.2700), 0.0040);
}

float map(vec3 p){ return min(sheet(p), pen(penSpace(p))); }

void main(){
  gT = min(u_time, END);
  float t = gT;

  /* THE DANCE, on its nib */
  float k = t - DANCE_T0;
  float hopA = (k > 0.0 && k < 0.96) ? 0.034 * abs(sin(PI * k / 0.32)) : 0.0;
  float swayA = (k > 0.0 && k < 0.96) ? 0.12 * sin(2.0 * PI * k / 0.64) : 0.0;
  float twist = (k > 0.0 && k < 0.96) ? 0.55 * sin(2.0 * PI * k / 0.64) : 0.0;
  float kw = k - 0.96;
  float wig = (kw > 0.0 && kw < 0.64) ? 0.30 * sin(2.0 * PI * kw / 0.32) * sin(PI * kw / 0.64) : 0.0;
  float kb = k - 1.60;
  float hopB = (kb > 0.0 && kb < 0.30) ? 0.020 * abs(sin(PI * kb / 0.15)) : 0.0;

  /* THE LEAN, THE SCRIBBLE, THE FALL */
  float lean = smoothstep(LEAN_T0, LEAN_T1, t);
  float s = clamp((t - LEAN_T1) / (SCRIB_T1 - LEAN_T1), 0.0, 1.0);
  vec2 start = vec2(-0.070, 0.020);
  vec2 at = mix(start, doodle(0.0), lean);
  if(t > LEAN_T1) at = doodle(s);
  float scrib = (t > LEAN_T1 && t < SCRIB_T1) ? 1.0 : 0.0;
  /* OFF THE DOODLE: a little hop down to the lower part of the sheet,
     turning side-on, so it falls across the bottom and not over the line */
  float mv = smoothstep(MOVE_T0, MOVE_T1, t);
  at = mix(at, vec2(0.150, 0.170), mv);
  float hopC = 0.045 * sin(PI * clamp((t - MOVE_T0) / (MOVE_T1 - MOVE_T0), 0.0, 1.0));

  float tf = t - FALL_T0;
  float fall = 0.0;
  if(tf > 0.0){
    float a = clamp(tf / FALL_DT, 0.0, 1.0);
    fall = (REST - LAND_TILT) * a * a;                  /* tipping over, gathering speed */
    float tb = tf - FALL_DT;
    if(tb > 0.0) fall -= 0.20 * abs(sin(PI * tb / 0.17)) * exp(-5.0 * tb) * (1.0 - smoothstep(0.55, 0.75, tb));
  }
  float rattle = 0.0;
  if(tf > FALL_DT){
    float tb = tf - FALL_DT;
    rattle = 0.10 * sin(2.0 * PI * tb / 0.12) * exp(-6.0 * tb) * (1.0 - smoothstep(0.55, 0.75, tb));
  }

  gTip  = vec3(at.x, PAPER_Y + hopA + hopB + hopC + 0.0045, at.y);
  gTilt = mix(mix(UPRIGHT + swayA + wig, TILT + 0.05 * sin(30.0 * t) * scrib, lean), LAND_TILT, mv) + fall;
  gYaw  = mix(YAW, 0.0, mv) + twist + rattle;   /* yaw 0: it lies along the bottom of the page */

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.7800, 1.1600);
  vec3 ta = vec3(0.0, -0.0746, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.1494);

  float tt = 0.0;
  bool hit = false;
  for(int i = 0; i < 90; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0012){ hit = true; break; }
    tt += d;
    if(tt > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  /* THE DOODLE: on the sheet's top face, ink wherever the drawn path ran */
  if(pen(penSpace(pos)) > 0.002 && pos.y > PAPER_Y - 0.002 && s > 0.0){
    float best = 1.0;
    vec2 a = doodle(0.0);
    for(int i = 1; i <= 64; i++){
      float si = float(i) / 64.0;
      if(si - 1.0 / 64.0 >= s) break;
      vec2 b = doodle(min(si, s));
      vec2 pa = pos.xz - a, ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
      best = min(best, length(pa - ba * h));
      a = b;
    }
    if(best < 0.0058) dens = 0.95;
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A pen dances on its nib, waiting to be picked up, scribbles a doodle and
 * falls over below it. Nothing posted yet. Still at 5.6 s: the pen lying
 * across the bottom of the sheet, under its doodle.
 */
export function NothingHere(props: SpotProps) {
  return <SpotIllustration source={NOTHING_HERE} width={200} still={5.6} poster={poster} {...props} />;
}

export const NOTHING_HERE_SOURCE = NOTHING_HERE;
