import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/invite-sent.webp';

/**
 * INVITE SENT · THE CARRIER PIGEON TAKES THE INVITE AWAY, AND COMES BACK FOR
 * THE NEXT.
 *
 * The invite modal's sent state ("On its way"). The same wind-up pigeon,
 * pedestal and scroll as nothing-sent.tsx (#3), which only tries and drops
 * it; this one delivers.
 *
 * It drops onto its roll once with one soft bounce and that clock pins.
 * Then a loop, every CYCLE seconds:
 *
 *   0.00 to 0.80   the head turns to the right edge, holds, comes back
 *   0.85 to 1.25   a crouch, wings open and beating, it rises with the roll
 *                  gripped in its claws
 *   1.20 to 2.20   it flies off to the right, climbing a little and
 *                  gathering speed, and leaves the card with the scroll
 *   2.20           the moment it is gone, a fresh scroll drops onto the
 *                  pedestal and clatters still: the next invite, waiting
 *   2.60 to 3.90   the bird flies back in from the left edge, empty-footed,
 *                  slowing as it comes
 *   3.90 to 4.30   it comes down onto the new roll, the claws close round
 *                  it, a crouch on landing, wings fold
 *   4.60 to 5.20   nothing moves; the end is the start
 *
 * ON DIRECTION the bird crosses the right edge going out and the left edge
 * coming back, carried right off the card: a delivery has to leave.
 * Everything else stays inside the frame.
 *
 * ONE SCROLL, TWO LIVES. Only one roll is ever on the card: the one in the
 * claws until it is gone off the right, then the next one on the pedestal.
 * So a single roll does both, carried with the bird until it is off the
 * card and dropped onto the pedestal in the same instant.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const INVITE_SENT = /* glsl */ `${PRELUDE}
const float YAW     = -0.50;    /* turned toward the viewer, beak to the right */

const float DROP    = 0.075;    /* starts inside the frame, no higher than the hover: 0.14 put the crown through the top edge */
const float GRAV    = 2.10;
const float RELEASE = 0.15;
const float SETTLE  = 0.68;     /* stillness after landing, before the first gesture */
const float CYCLE   = 5.20;
const float AWAY    = 0.85;     /* far enough off either edge that none of the bird shows */
const float LOOK    = -0.75;    /* rad, the head to the exit edge */
const float SPREAD  = 0.62;     /* rad, wings open about their shoulders */
const float BEATAMP = 0.38;     /* rad, each wingbeat either side of open */
const float BEAT    = 0.25;     /* s, one wingbeat */
const float HOP     = 0.070;    /* how high it gets with the scroll */
const float CROUCH  = 0.006;
const float LEAN    = 0.14;     /* rad, into the take-off, about the feet */

/* THE SCROLL IS THE PERCH. It lies on the pedestal's lip along the bird's own
   length and the bird stands on it. In the yawed space, not the bird's, so it
   can leave the bird and come back. */
const float SCR_L   = 0.150;    /* half length: long, like the invite form's rolled scroll */
const float SCR_R   = 0.036;
const vec3  SCR_C   = vec3(0.0, 0.115 + SCR_R, 0.0);
const float BAND_X  = 0.050;    /* two ribbons, either side of the feet */
const float BAND_W  = 0.008;
const float FOOT_Z  = 0.022;    /* feet close together, both on the roll */
/* The bird stands on the roll's top, which is RAISE above where the old bar
   put its feet: the roll's surface at FOOT_Z off its axis, less a hair. */
const float RAISE   = 0.031;
const vec3  FEET    = vec3(0.0, 0.152, 0.0);   /* bird space: the lean pivots here */

/* THE CLATTER */
const float RELS    = 1.40;     /* s in the gesture: it slips out of the feet */
const float REST_E  = 0.55;     /* restitution: hard and lively, so three bounces show */
const float TILT0   = 0.24;     /* rad, nose-down as it slips */

const vec3  NECK    = vec3(0.075, 0.0, 0.0);   /* the head turns about this vertical */
const vec3  HEAD    = vec3(0.095, 0.385, 0.0);
const float HEAD_R  = 0.056;
const vec3  EYE     = vec3(0.022, 0.014, 0.043);   /* from the head centre */
const float EYE_R   = 0.0135;

const vec3  WING_C  = vec3(-0.020, 0.252, 0.078);
const vec3  WING_R  = vec3(0.088, 0.048, 0.016);
const vec3  HINGE   = vec3(0.045, 0.285, 0.064);
const float WING_A  = 0.22;     /* rad, the wing's slope down toward the tail */

/* THE GRIP. The roll's axis in bird space at rest, and how far round it each
   toe curls: from just off the top to past the side when gripping, back to
   barely over the top when the claws let go. Angles from straight up, toward
   the bird's own side. */
const float ROLL_YB = 0.120;    /* SCR_C.y less RAISE */
const float TOE_R   = 0.0085;
const float CURL_ON = 2.05;     /* rad: round the side and under */
const float CURL_OFF = 0.70;    /* rad: open, the roll falls free */

float gT, gY, gLook, gFlap, gRock, gSY, gTilt, gGrip, gX, gSX, gAway, gDrop;
mat3 gYaw;

/* iq's ellipsoid bound: not exact, close enough near the surface. */
float sdEll(vec3 p, vec3 r){
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* Height above rest of a hard object dropped from h0: the fall, then a run of
   bounces each REST_E of the last, then rest. Five bounces is past what the
   dither can show; after that it is exactly zero. */
float bounceY(float t, float h0, out float t1){
  float v = sqrt(2.0 * GRAV * max(h0, 0.0));
  t1 = v / GRAV;
  if(t < t1) return h0 - 0.5 * GRAV * t * t;
  t -= t1;
  for(int i = 0; i < 5; i++){
    v *= REST_E;
    float d = 2.0 * v / GRAV;
    if(t < d) return v * t - 0.5 * GRAV * t * t;
    t -= d;
  }
  return 0.0;
}

/* THE PEDESTAL: a heavy bevelled drum and a narrower lip. The roll lies on
   the lip, so the bar and its posts are gone. */
const float PED_W = 1.40;   /* the drum stretched along the scroll, not deeper */
float pedestal(vec3 P){
  P.x /= PED_W;              /* a stretch only lowers the gradient: still a safe step */
  float d = sdRoundCylY(P - vec3(0.0, 0.048, 0.0), 0.048, 0.150, 0.012);
  return min(d, sdRoundCylY(P - vec3(0.0, 0.105, 0.0), 0.010, 0.122, 0.006));
}

/* Yawed space to the roll's own space: lifted, then rocked end over end. */
vec3 scrollSpace(vec3 P){
  return rotZ(gTilt) * (P - SCR_C - vec3(0.0, gSY, 0.0));
}
float scrollSDF(vec3 P){
  vec3 s = scrollSpace(P);
  return sdRoundCylY(vec3(s.y, s.x, s.z), SCR_L, SCR_R, 0.007);
}
float bandSDF(vec3 P){
  vec3 s = scrollSpace(P);
  vec2 r = vec2(length(s.yz) - SCR_R - 0.002, abs(abs(s.x) - BAND_X) - BAND_W + 0.003);
  return min(max(r.x, r.y), 0.0) + length(max(r, 0.0)) - 0.003;
}

/* Head space: the turn about the neck, then centred on the head. */
vec3 headSpace(vec3 q){
  return rotY(gLook) * (q - NECK) + NECK - HEAD;
}

float headSDF(vec3 h){
  float d = sdSphere(h, HEAD_R);
  vec3 e = vec3(h.x, h.y, abs(h.z)) - EYE;
  d = max(d, -(length(e) - 0.0175));          /* socket, carved first */
  d = min(d, length(e) - EYE_R);              /* then the eyeball, convex in it */
  vec3 b = h - vec3(0.040, -0.006, 0.0);
  d = smin(d, sdRoundConeY(vec3(b.y, b.x, b.z), 0.019, 0.006, 0.050), 0.008);  /* beak along +x */
  return d;
}

float bird(vec3 q){
  /* torso, pitched breast-up, blended into a thicker chest */
  vec3 b = rotZ(-0.12) * (q - vec3(-0.005, 0.248, 0.0));
  float d = smin(sdEll(b, vec3(0.115, 0.082, 0.078)),
                 sdSphere(q - vec3(0.055, 0.290, 0.0), 0.066), 0.040);

  /* wings: a pocket carved at the rest pose, then the plate inside it,
     turned out about its shoulder by the wingbeat. The gap is the groove. */
  vec3 c = vec3(q.x, q.y, abs(q.z));
  float pocket = sdEll(rotZ(WING_A) * (c - WING_C), WING_R) - 0.006;
  d = max(d, -pocket);
  vec3 w = rotX(-gFlap) * (c - HINGE) + HINGE;
  float wing = sdEll(rotZ(WING_A) * (w - WING_C), WING_R);

  /* tail: a flat wedge back and up, fanning wider toward its end */
  vec3 t = rotZ(-0.70) * (q - vec3(-0.095, 0.268, 0.0));
  float fan = 1.0 + 0.6 * clamp(-t.x / 0.10, 0.0, 1.0);
  float tail = 0.7 * sdRoundBox3(vec3(t.x + 0.050, t.y, t.z / fan), vec3(0.052, 0.012, 0.032), 0.009);
  d = smin(d, tail, 0.020);

  /* head and neck */
  d = smin(d, headSDF(headSpace(q)), 0.035);
  d = min(d, wing);

  /* feet: the leg into the body, then two toes each side that curl round the
     roll's girth like a grip on a branch. Each toe is an arc about the roll's
     axis, from just off the top round toward the bird's own side, as far as
     the grip says. */
  vec3 f = vec3(q.x, q.y, abs(q.z));
  float feet = seg(f - vec3(0.0, 0.0, FOOT_Z), vec3(0.000, 0.160, 0.0), vec3(0.000, 0.190, 0.0), 0.010);
  vec2  yz   = vec2(f.y - ROLL_YB, f.z);
  float ang  = clamp(atan(yz.y, yz.x), 0.30, mix(CURL_OFF, CURL_ON, gGrip));
  vec2  on   = (SCR_R + TOE_R) * vec2(cos(ang), sin(ang));
  float arc  = length(yz - on);
  feet = min(feet, length(vec2(arc, f.x - 0.016)) - TOE_R);   /* front toe */
  feet = min(feet, length(vec2(arc, f.x + 0.016)) - TOE_R);   /* back toe */
  d = min(d, feet);

  /* the wind-up key in the middle of the back: a stout shaft and a bow with
     two finger holes */
  vec3 k = q - vec3(-0.080, 0.0, 0.0);
  float key = sdRoundCylY(k - vec3(0.0, 0.335, 0.0), 0.030, 0.009, 0.003);
  vec3 bw = k - vec3(0.0, 0.390, 0.0);
  float bow = sdRoundBox3(bw, vec3(0.034, 0.021, 0.008), 0.010);
  bow = max(bow, -sdRoundCylY(vec3(abs(bw.x) - 0.016, bw.z, bw.y), 0.020, 0.0082, 0.002));
  d = min(d, min(key, bow));
  return d;
}

vec3 birdSpace(vec3 p){
  vec3 q = gYaw * p;
  q.y -= gY + RAISE;
  return rotZ(gRock) * (q - FEET) + FEET;   /* the lean pivots on the feet */
}

float map(vec3 p){
  vec3 P = gYaw * p;
  vec3 Ps = gYaw * (p - vec3(gSX, 0.0, 0.0));     /* the roll, carried off with the bird */
  float d = min(pedestal(P), min(scrollSDF(Ps), bandSDF(Ps)));
  vec3 q = birdSpace(p - vec3(gX, 0.0, 0.0));
  /* far from the bird, its bounding sphere is a safe step */
  float bb = length(q - vec3(-0.030, 0.290, 0.0)) - 0.27;
  return min(d, bb > 0.03 ? bb : bird(q));
}

/* THE AUTHORED PART: density on the front of an eyeball, or -1. */
float eyeInk(vec3 h){
  vec3 e = vec3(h.x, h.y, abs(h.z)) - EYE;
  if(length(e) > EYE_R + 0.0030) return -1.0;
  vec3 n = normalize(e);
  vec3 f = normalize(EYE);
  if(dot(n, f) < 0.30) return -1.0;
  float iris = smoothstep(0.34, 0.50, dot(n, f));
  vec3  cl   = normalize(f + vec3(0.35, 0.60, 0.15));
  float spec = smoothstep(0.975, 0.988, dot(n, cl));
  return clamp(mix(0.30, 1.0, iris) * (1.0 - spec), 0.0, 1.0);
}

/* how high the bird is over its rest while it is in the air: up with the
   roll, a bob on the wingbeats, climbing as it goes, and back down onto the
   new roll */
float liftAt(float s){
  float air = smoothstep(0.95, 1.25, s) * (1.0 - smoothstep(3.95, 4.25, s));
  float bob = -0.006 * sin(2.0 * PI * (s - 1.05) / BEAT);
  float climb = s < 2.50 ? 0.020 * clamp((s - 1.20) / 1.25, 0.0, 1.0)
                         : 0.020 * (1.0 - smoothstep(2.60, 3.90, s));
  return (HOP + bob + climb) * air;
}
/* where it is across the card: away right, then back in from the left */
float xAt(float s){
  if(s < 2.50){
    float u = clamp((s - 1.20) / 1.25, 0.0, 1.0);
    return gAway * u * u;                                   /* gathering speed */
  }
  float u = clamp((s - 2.60) / 1.30, 0.0, 1.0);
  return -gAway * (1.0 - u) * (1.0 - u);                    /* slowing as it arrives */
}

void main(){
  gT = u_time;
  /* on a modal the canvas bleeds to the dialog's width: fly that much further */
  gAway = AWAY + max(0.0, halfWidth(1.606, 2.42) - 0.5 * 1.000 * 1.606 / 2.42);
  /* the new roll drops the moment the bird has cleared the edge, wherever
     that edge is: x = AWAY u^2, cleared at half the card plus the bird */
  float clear = halfWidth(1.606, 2.42) + 0.24;
  gDrop = 1.20 + 1.25 * sqrt(min(clear / gAway, 1.0));
  gYaw = rotY(YAW);
  float landed;
  float lt = max(gT - RELEASE, 0.0);
  gY = fallWithBounce(lt, DROP, 0.0, GRAV, 0.0, landed);

  /* THE GESTURE CLOCK, from the moment it has settled. Before that it sits at
     zero, where every gesture term is exactly zero. */
  float s = mod(max(lt - landed - SETTLE, 0.0), CYCLE);
  gLook = LOOK * (smoothstep(0.0, 0.25, s) - smoothstep(0.55, 0.80, s));

  /* wings open at 0.85, beat through the whole flight, fold by 4.60 */
  float open = smoothstep(0.85, 1.00, s) * (1.0 - smoothstep(4.25, 4.60, s));
  gFlap = open * (SPREAD + BEATAMP * sin(2.0 * PI * (s - 1.05) / BEAT));
  /* crouch to spring, and crouch again landing on the new roll */
  float dip = sin(PI * clamp((s - 0.87) / 0.18, 0.0, 1.0)) + sin(PI * clamp((s - 4.15) / 0.20, 0.0, 1.0));
  gY += liftAt(s) - CROUCH * dip;
  gRock = -LEAN * open;
  gX = xAt(s);
  /* the claws hold the roll all the way off the card, are open coming back,
     and close round the new roll on landing */
  gGrip = s < 2.50 ? 1.0 : smoothstep(4.00, 4.20, s);

  /* THE ROLL: carried until the bird is off the card, then the next one
     drops onto the pedestal and clatters still */
  gTilt = 0.0;
  gSX = 0.0;
  gSY = 0.0;
  if(s < gDrop){
    gSX = gX;
    gSY = liftAt(s);
  } else {
    float t1;
    float tau = s - gDrop;
    gSY = bounceY(tau, 0.060, t1);
    float k = tau - t1;
    gTilt = k < 0.0 ? 0.0 : 0.5 * TILT0 * exp(-5.5 * k) * cos(38.0 * k) * (1.0 - smoothstep(0.55, 0.85, k));
    gSY += abs(sin(gTilt)) * SCR_L;
  }

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.40, 1.60);
  vec3 ta = vec3(0.0, 0.262, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.42);

  float t = 1.0;
  bool hit = false;
  for(int i = 0; i < 96; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 2.6) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  float ink  = eyeInk(headSpace(birdSpace(pos - vec3(gX, 0.0, 0.0))));
  vec3  P    = gYaw * (pos - vec3(gSX, 0.0, 0.0));
  if(ink >= 0.0) dens = ink;
  /* the roll: parchment pale, ribbons dark, contour kept */
  else if(bandSDF(P) < 0.0020) dens = max(dens, 0.92);
  else if(scrollSDF(P) < 0.0020 && dens < 0.85) dens = 0.08 + 0.35 * dens;
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * The carrier pigeon flies the invite off the right of the card, a fresh
 * scroll drops onto its pedestal, and it flies back in from the left for it.
 */
export function InviteSent(props: SpotProps) {
  return <SpotIllustration source={INVITE_SENT} width={180} still={2.88} poster={poster} {...props} />;
}

export const INVITE_SENT_SOURCE = INVITE_SENT;
