import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 11 · A TELEPHONE'S HANDSET LIFTS, CHECKS FOR A CALL, AND GOES BACK.
 *
 * For Matches, before there are any. A classic rotary desk telephone, built
 * for its silhouette: a body that is wide at the foot and narrow at the top,
 * its front cut on a steep slope that carries a big rotary dial (a raised
 * ring, a pale finger plate, ten dark finger holes, a centre label), and
 * two cradle horns standing up from the top with the handset bridged across
 * them, earpiece and mouthpiece cupped down at each end.
 *
 * THE GESTURE: the handset lifts clean off its cradle, turns its earpiece
 * toward you as if someone is checking it for a voice, back and forth once,
 * and lowers back into the horns with a small settle. Nothing on the line.
 * No ring, no wire.
 *
 * ONE CYCLE, 5.6 s:
 *
 *   0.00 to 0.80   resting in the cradle
 *   0.80 to 1.40   lifts clear, coming a little toward you
 *   1.40 to 2.90   turns its earpiece to you and back, once
 *   2.90 to 3.50   lowers into the horns
 *   3.50 to 3.75   a small settle, windowed to exactly zero
 *   3.75 to 5.60   still
 *
 * The body never moves.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const HANDSET = /* glsl */ `${PRELUDE}
const float CYCLE  = 5.60;
const float YAW    = 0.24;

/* THE BODY: a boxy shell, its front cut on a broad slope for the dial */
const float BTOP   = FLOORY + 0.150;
const float ZB_BACK = -0.120;   /* foot, back */
const float ZB_FRONT = 0.165;   /* foot, front */
const float ZT_BACK = -0.110;   /* top, back */
const float ZT_FRONT = 0.022;   /* top, front: the slope runs from here down */
const float W_FOOT = 0.200;     /* half width at the foot */
const float W_TOP  = 0.172;     /* and at the top */

/* THE CRADLE AND HANDSET */
const float HORN_X = 0.100;
const float HORN_Z = -0.050;
const float CRADLE_TOP = BTOP + 0.032;   /* the raised cradle housing */
const float HY     = BTOP + 0.090;       /* the grip's axis, resting */
const float GRIP_R = 0.022;

float gLift, gFwd, gRoll, gTip, gT;
mat3  gYaw;

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* signed distance to one edge of a counter-clockwise polygon in (z, y) */
float edgeZY(vec2 p, vec2 a, vec2 b){
  vec2 e = b - a;
  return dot(p - a, normalize(vec2(e.y, -e.x)));
}

/* the dial's frame on the front slope: centre, normal, and in-plane axes */
vec3 slopeN(){
  vec2 e = vec2(ZT_FRONT - ZB_FRONT, BTOP - FLOORY);   /* up the slope, in (z, y) */
  vec2 n = normalize(vec2(e.y, -e.x));                  /* out of it */
  return normalize(vec3(0.0, n.y, n.x));
}
vec3 dialC(){
  return vec3(0.0, FLOORY + 0.5 * (BTOP - FLOORY) + 0.006, 0.5 * (ZB_FRONT + ZT_FRONT) + 0.004);
}

float body(vec3 p){
  vec2 q = vec2(p.z, p.y);
  /* the side profile, counter-clockwise: foot back, foot front, top front, top back */
  vec2 A = vec2(ZB_BACK, FLOORY), B = vec2(ZB_FRONT, FLOORY);
  vec2 C = vec2(ZT_FRONT, BTOP),  D = vec2(ZT_BACK, BTOP);
  float prof = max(max(edgeZY(q, A, B), edgeZY(q, B, C)), max(edgeZY(q, C, D), edgeZY(q, D, A)));
  float k = clamp((p.y - FLOORY) / (BTOP - FLOORY), 0.0, 1.0);
  float side = abs(p.x) - mix(W_FOOT, W_TOP, k);
  vec2 w = vec2(prof + 0.022, side + 0.022);
  float d = (min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.022) * 0.85;
  /* THE CRADLE HOUSING: a raised block on the back of the top, behind the dial */
  d = smin(d, sdRoundBox3(p - vec3(0.0, BTOP + 0.012, HORN_Z), vec3(HORN_X + 0.018, 0.022, 0.044), 0.014), 0.010);
  /* a plinth lip round the foot */
  d = min(d, sdRoundBox3(p - vec3(0.0, FLOORY + 0.010, 0.5 * (ZB_BACK + ZB_FRONT)), vec3(W_FOOT + 0.008, 0.010, 0.5 * (ZB_FRONT - ZB_BACK) + 0.008), 0.008));
  return d;
}

/* the dial in its own plane: x across, y up the slope, z out of it */
vec3 dialLocal(vec3 p){
  vec3 n = slopeN();
  vec3 sx = vec3(1.0, 0.0, 0.0);
  vec3 sy = cross(n, sx);
  vec3 c = p - dialC();
  return vec3(dot(c, sx), dot(c, sy), dot(c, n));
}
float dial(vec3 p){
  vec3 q = dialLocal(p);
  float r = length(q.xy);
  /* the raised ring and the finger plate inside it */
  float ring = length(vec2(r - 0.073, q.z - 0.004)) - 0.0080;
  float plate = max(r - 0.069, abs(q.z - 0.004) - 0.005) - 0.002;
  /* ten finger holes, carved through the plate */
  for(int i = 0; i < 10; i++){
    float a = radians(62.0 + 28.0 * float(i));
    vec2 h = 0.048 * vec2(cos(a), sin(a));
    plate = max(plate, -(length(vec3(q.xy - h, q.z - 0.010)) - 0.0125));
  }
  /* the centre label, a little proud */
  float label = max(r - 0.024, abs(q.z - 0.010) - 0.003) - 0.002;
  /* the finger stop, at about four o'clock */
  float stop = seg(q, vec3(0.050, -0.040, 0.010), vec3(0.068, -0.052, 0.012), 0.0045);
  return min(min(ring, plate), min(label, stop));
}

float horns(vec3 p){
  vec3 m = vec3(abs(p.x), p.y, p.z);
  /* two forks rising from the ends of the cradle housing to the grip,
     each a post with a U cut in its top */
  float d = sdRoundBox3(m - vec3(HORN_X, 0.5 * (CRADLE_TOP + HY), HORN_Z), vec3(0.016, 0.5 * (HY - CRADLE_TOP) + 0.006, 0.022), 0.008);
  d = max(d, -seg(m, vec3(HORN_X - 0.05, HY, HORN_Z), vec3(HORN_X + 0.05, HY, HORN_Z), GRIP_R + 0.003));
  return d;
}

/* the handset, in its own space: lifted, brought forward, rolled about its
   long axis to show the earpiece, and tipped */
vec3 handsetSpace(vec3 p){
  vec3 q = p - vec3(0.0, HY + gLift, HORN_Z + gFwd);
  return rotX(gRoll) * rotZ(gTip) * q;
}
float handset(vec3 p){
  vec3 q = handsetSpace(p);
  vec3 m = vec3(abs(q.x), q.y, q.z);
  /* the grip, gently arched */
  float d = seg(m, vec3(0.0, 0.007, 0.0), vec3(0.118, 0.0, 0.0), GRIP_R);
  /* the necks bending down and out to the cups */
  d = smin(d, seg(m, vec3(0.108, 0.0, 0.0), vec3(0.158, -0.030, 0.0), GRIP_R - 0.001), 0.014);
  /* THE CUPS: big flared bells, tipped out a little, their mouths
     hollowed: earpiece and mouthpiece are what make it a handset */
  vec3 c = m - vec3(0.166, -0.034, 0.0);
  c = rotZ(-0.38) * c;                          /* tip the bell outward */
  vec3 cd = vec3(c.x, -c.y, c.z);               /* the cone opens downward */
  float cup = sdRoundConeY(cd, 0.024, 0.052, 0.046) - 0.002;
  cup = max(cup, -(sdRoundConeY(cd - vec3(0.0, 0.020, 0.0), 0.016, 0.042, 0.040)));
  d = smin(d, cup, 0.012);
  return d;
}

float map(vec3 pw){
  vec3 p = gYaw * pw;
  return min(min(body(p), dial(p)), min(horns(p), handset(p)));
}

/* zero outside [t0, t1], a smooth hump inside */
float bump(float t, float t0, float t1){
  float x = clamp((t - t0) / (t1 - t0), 0.0, 1.0);
  return sin(PI * x) * sin(PI * x);
}

void main(){
  gT = mod(u_time, CYCLE);
  float t = gT;
  gYaw = rotY(YAW);

  /* lift clear, hold up while inspecting, lower back */
  float up = smoothstep(0.80, 1.40, t) * (1.0 - smoothstep(2.90, 3.50, t));
  gLift = 0.125 * up;
  gFwd  = 0.070 * up;
  /* the inspection: earpiece turned toward you, then back past level, then home */
  float s = clamp((t - 1.40) / 1.50, 0.0, 1.0);
  gRoll = -1.05 * sin(2.0 * PI * s) * smoothstep(0.0, 0.15, s) * (1.0 - smoothstep(0.85, 1.0, s));
  gTip  = 0.22 * bump(t, 1.30, 3.00);
  /* the settle in the horns */
  float k = t - 3.50;
  gLift += k > 0.0 ? 0.006 * abs(sin(PI * k / 0.12)) * (1.0 - smoothstep(0.10, 0.25, k)) : 0.0;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.46, 1.60);
  vec3 ta = vec3(0.0, -0.040, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.80);

  float tt = 0.9;
  bool hit = false;
  for(int i = 0; i < 130; i++){
    float d = map(ro + rd * tt);
    if(d < 0.0009){ hit = true; break; }
    tt += d;
    if(tt > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * tt;
  float dens = shadeDensity(pos, rd);
  vec3  p3   = gYaw * pos;
  /* THE DIAL: a pale finger plate, dark holes, a pale label, so it reads
     as a dial at a glance; the handset darker than the body */
  if(dial(p3) < 0.002){
    vec3 q = dialLocal(p3);
    float r = length(q.xy);
    if(r < 0.026)       dens = 0.05 + 0.25 * dens;                 /* label */
    else if(r < 0.070)  dens = q.z < 0.0075 ? 0.95 : 0.06 + 0.30 * dens;   /* holes dark, plate pale */
    else                dens = 0.45 + 0.50 * dens;                 /* the ring */
  }
  else if(handset(p3) < 0.002) dens = 0.30 + 0.70 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A telephone handset lifts off its cradle, checks for a call, and goes
 * back. Nothing on the line yet.
 */
export function Handset(props: SpotProps) {
  return <SpotIllustration source={HANDSET} width={220} still={0.5} {...props} />;
}

export const HANDSET_SOURCE = HANDSET;
