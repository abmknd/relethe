import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/upcoming-date.webp';

/**
 * UPCOMING-DATE. A TWIN-BELL ALARM CLOCK THAT NEVER RINGS.
 *
 * Not the empty state: that is no-upcoming, the calendar whose readout locks
 * to 00:00:00. This one is for a meeting that is booked and on its way.
 *
 * A meeting is coming, but it is not here yet. A solid old-fashioned alarm
 * clock: a round, deep case with a stout bezel round a dished dial, two big
 * bell domes on top with a short thick handle arching between them, and two
 * chunky splayed feet. Its hands advance steadily toward the one chunky
 * marker at twelve. As the minute hand closes in, the bells begin to wobble
 * on their mounts, as though the alarm is about to go. The hands slow and
 * stop just short of the marker, leaving a gap. The bells settle. Nothing
 * rings.
 *
 * SATURATES, NEVER LOOPS. Time does not run backwards, so the clock plays
 * once and holds its final pose: the hands just short of the mark, the
 * bells still.
 *
 *   0.0 to 1.5   the hands advance steadily; the bells are still
 *   1.5 to 2.7   the minute hand nears the marker; a restrained wobble
 *   2.7 to 3.5   the hands slow and stop just short; one bigger wobble
 *   3.5 to 4.2   the bells settle, windowed to exactly zero
 *   4.2 on       still, waiting
 *
 * THE WHOLE CLOCK SHAKES, the way a cartoon alarm does when it goes off: a
 * fast side-to-side rattle, a rock about its feet and a tiny hop, with each
 * bell also rocking on its own mount, out of phase. It rides one envelope:
 * building from 1.5 s, strongest as the hands come to rest, and windowed to
 * exactly zero by 4.2 s. (First built with only the bells moving; changed on
 * direction.)
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const UPCOMING_DATE = /* glsl */ `${PRELUDE}
const float END    = 5.00;      /* the clock saturates here and holds */
const float YAW    = 0.26;      /* a little turned, so the case has depth */

/* THE CASE: a deep disc facing +z */
const float R      = 0.150;
const float DEPTH  = 0.058;     /* half depth */
const float CY     = FLOORY + 0.198;
const float RF     = R - 0.030; /* the dial's radius inside the bezel */

/* THE BELLS */
const float BELL_A = 0.80;      /* rad from straight up, each side */
const float BELL_R = 0.078;
const float STEM   = 0.030;

/* THE HANDS: angles clockwise from twelve, in radians */
const float MIN_START = -1.90;  /* about eighteen minutes to */
const float MIN_END   = -0.40;  /* stops this far short of twelve: a gap of about 7 px at 180 */
const float MIN_LEN   = 0.098;
const float HR_LEN    = 0.054;

float gMin, gHr, gWobL, gWobR;
vec3  gShakeT;   /* the whole clock's jitter */
float gShakeR;
mat3  gYaw;

/* local frame of the case: x right, y up, z out of the dial */
vec3 caseLocal(vec3 o){ return o - vec3(0.0, CY, 0.0); }

/* a cylinder along z, by swapping the prelude's y-axis one round */
float cylZ(vec3 q, float h, float r, float b){ return sdRoundCylY(vec3(q.x, q.z, q.y), h, r, b); }

float caseBody(vec3 q){
  float d = cylZ(q, DEPTH, R, 0.024);
  /* the bezel: a stout ring standing proud round the dial */
  d = smin(d, sdTorusY(vec3(q.x, q.z - DEPTH + 0.004, q.y), R - 0.016, 0.016), 0.006);
  /* the dial, dished: deeper at the centre, carved out of the front */
  float r = length(q.xy);
  float zf = DEPTH - 0.004 - 0.016 * (1.0 - (r / RF) * (r / RF));
  float dish = max(r - RF, zf - q.z);
  d = max(d, -dish);
  /* three quiet hour dots, carved, at three, six and nine */
  for(int i = 1; i < 4; i++){
    float a = float(i) * 0.5 * PI;
    vec2 c = (RF - 0.017) * vec2(sin(a), cos(a));
    float zc = DEPTH - 0.004 - 0.016 * (1.0 - ((RF - 0.017) / RF) * ((RF - 0.017) / RF));
    d = max(d, -(length(vec3(q.xy - c, q.z - zc - 0.004)) - 0.0075));
  }
  return d;
}

/* the one marker that matters: a chunky raised block at twelve */
float marker(vec3 q){
  float zc = DEPTH - 0.004 - 0.016 * (1.0 - ((RF - 0.020) / RF) * ((RF - 0.020) / RF));
  return sdRoundBox3(q - vec3(0.0, RF - 0.022, zc), vec3(0.011, 0.020, 0.008), 0.004);
}

/* the pivot cap: a small pale domed button over the hands' centre */
float pivotCap(vec3 q){
  return sdSphere(vec3(q.x, q.y, (q.z - (DEPTH + 0.000)) * 1.6), 0.013) / 1.6;
}

/* one hand: a ridged blade, diamond in section, so its two faces catch the
   light differently and it reads as a solid raised piece of metal and not a
   flat shadow on the dial. A short tail behind the pivot, a point at the tip,
   and an optional spade (a lozenge) partway along. */
float hand(vec3 q, float ang, float len, float w0, float w1, float th, float spade, float z){
  vec3 h = rotZ(-ang) * vec3(q.x, q.y, 0.0);   /* ang below zero: that far anticlockwise of twelve */
  h.z = q.z - z;
  float k = clamp(h.y / len, 0.0, 1.0);
  float w = mix(w0, w1, k) * (1.0 - smoothstep(0.82, 1.0, k) * 0.85);   /* taper to a point */
  float blade = (abs(h.x) / w + abs(h.z) / th - 1.0) * min(w, th) * 0.55;
  blade = max(blade, max(-h.y - 0.016, h.y - len));
  if(spade > 0.0){
    float sy = h.y - 0.66 * len;
    float lz = (abs(h.x) / spade + abs(sy) / (1.25 * spade) + abs(h.z) / th - 1.0) * min(spade, th) * 0.55;
    blade = min(blade, lz);
  }
  return blade;
}

float hands(vec3 q){
  float zc = DEPTH - 0.020;
  float d = hand(q, gMin, MIN_LEN, 0.0130, 0.0080, 0.0070, 0.0, zc + 0.016);
  d = min(d, hand(q, gHr, HR_LEN, 0.0150, 0.0095, 0.0075, 0.0200, zc + 0.009));
  return min(d, pivotCap(q));
}

/* one bell: pivots about its mount on the case, a domed shell opening
   toward the case, on a short stem */
float bell(vec3 q, float side, float wob){
  float a = side * BELL_A;
  vec2 dir = vec2(sin(a), cos(a));
  vec3 m = vec3(dir * (R - 0.012), -0.030);        /* the mount, on the rim, behind the dial's plane so the bells never cover it */
  vec3 b = rotZ(a + wob) * (q - m);                 /* bell frame: +y out from the case */
  float d = sdCapsuleY(b - vec3(0.0, 0.5 * STEM, 0.0), 0.5 * STEM, 0.010);
  vec3 c = b - vec3(0.0, STEM + 0.010, 0.0);
  float dome = sdSphere(c, BELL_R);
  dome = max(dome, -c.y);                            /* a hemisphere, broad base down */
  dome = max(dome, -(sdSphere(c + vec3(0.0, 0.012, 0.0), BELL_R - 0.010)));   /* hollow, so the mouth pools dark */
  /* a rolled lip round the base */
  dome = min(dome, sdTorusY(c, BELL_R - 0.004, 0.0065));
  /* a small knob on the crown */
  dome = min(dome, sdSphere(c - vec3(0.0, BELL_R, 0.0), 0.011));
  return min(d, dome);
}

float handle(vec3 q){
  /* a short thick arch over the top, rising straight out of the case */
  vec3 t = q - vec3(0.0, R - 0.020, 0.0);
  float arch = length(vec2(length(t.xy) - 0.052, t.z)) - 0.0125;
  return max(arch, -t.y);
}

float feet(vec3 q){
  vec3 m = vec3(abs(q.x), q.y, q.z);
  float a = 2.42;
  vec2 dir = vec2(sin(a), cos(a));
  vec3 s = vec3(dir * (R - 0.020), 0.0);
  vec3 e = vec3(dir * (R + 0.034), 0.0) + vec3(0.010, 0.0, 0.0);
  vec3 pa = m - s, ba = e - s;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float d = length(pa - ba * h) - mix(0.020, 0.016, h);
  /* a flat sole at the floor */
  return max(d, FLOORY - (q.y + CY));
}

/* THE WHOLE CLOCK SHAKES, cartoon style: a fast rattle side to side, a
   rock about its feet and a tiny hop, so the entire object buzzes the way
   a drawn alarm does when it goes off. */
vec3 clockSpace(vec3 pw){
  vec3 o = gYaw * pw - gShakeT;
  vec3 piv = vec3(0.0, FLOORY, 0.0);
  o = rotZ(gShakeR) * (o - piv) + piv;
  return caseLocal(o);
}

float map(vec3 pw){
  vec3 q = clockSpace(pw);
  float d = caseBody(q);
  d = min(d, marker(q));
  d = min(d, hands(q));
  d = min(d, handle(q));
  d = min(d, feet(q));
  d = min(d, bell(q, -1.0, gWobL));
  d = min(d, bell(q,  1.0, gWobR));
  return d;
}

/* the minute hand's progress: steady, then a slowing to rest at 3.5 s */
float progress(float t){
  float v = 1.0 / 3.1;                      /* so it covers 1 by the end */
  if(t < 2.7) return v * t;
  float x = clamp((t - 2.7) / 0.8, 0.0, 1.0);
  return v * (2.7 + 0.8 * (x - 0.5 * x * x) * 2.0 * 0.5);
}

void main(){
  float t = min(u_time, END);
  gYaw = rotY(YAW);

  float pr = clamp(progress(t), 0.0, 1.0);
  float minA = mix(MIN_START, MIN_END, pr);          /* clockwise from twelve */
  gMin = minA;
  gHr  = minA / 12.0;                                /* the hour hand keeps pace, a twelfth as far */

  /* THE WOBBLE: restrained from 1.5 s, one bigger swell 2.7 to 3.5 s,
     settled to exactly zero by 4.2 s */
  float amp = 0.040 * smoothstep(1.5, 1.9, t)
            + 0.025 * smoothstep(2.7, 3.0, t) * (1.0 - smoothstep(3.1, 3.5, t));
  amp *= 1.0 - smoothstep(3.5, 4.2, t);
  float w = 2.0 * PI * 6.5 * t;
  gWobL = amp * sin(w);
  gWobR = amp * sin(w + 2.3);
  /* the shake rides the same envelope, faster: a buzz, not a sway */
  float sh = amp / 0.065;                    /* 0 to about 1 */
  float z = 2.0 * PI * 15.0 * t;
  gShakeT = vec3(0.011 * sh * sin(z), 0.006 * sh * abs(sin(1.5 * z + 0.7)), 0.0);
  gShakeR = 0.085 * sh * sin(z * 1.31 + 1.1);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.60);
  vec3 ta = vec3(0.0, -0.012, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.88);   /* about 20% smaller than first built */

  float tt = 0.9;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0009){ hit = true; break; }
    tt += d;
    if(tt > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  vec3  q    = clockSpace(pos);
  /* THE HANDS AND THE MARKER ARE INKED: they carry the meaning, so they are
     the darkest things on the dial, and the dial itself is kept pale */
  if(pivotCap(q) < 0.002) dens = 0.10 + 0.40 * dens;
  else if(hands(q) < 0.002) dens = 0.68 + 0.32 * dens;   /* dark, but the lit face shows */
  else if(marker(q) < 0.002) dens = max(dens, 0.93);
  /* THE BELLS ARE METAL: shaded a step darker than the case, so the two
     domes read as solid bells and not pale ears */
  else if(min(bell(q, -1.0, gWobL), bell(q, 1.0, gWobR)) < 0.002) dens = 0.30 + 0.70 * dens;
  else if(length(q.xy) < RF - 0.002 && q.z > DEPTH - 0.024 && caseBody(q) < 0.002) dens = 0.04 + 0.45 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A twin-bell alarm clock: the hands stop just short of the mark, the
 * bells wobble and settle, and it never rings. A meeting is coming.
 */
export function UpcomingDate(props: SpotProps) {
  return <SpotIllustration source={UPCOMING_DATE} width={200} still={5.0} poster={poster} {...props} />;
}

export const UPCOMING_DATE_SOURCE = UPCOMING_DATE;
