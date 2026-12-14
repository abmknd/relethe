import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 6 · A CLAW DIPS INTO AN UPTURNED HAT AND COMES UP EMPTY.
 *
 * Replaces the pen as the mark for nothing written yet. An opera hat stands
 * upside down on the floor, its mouth open to the viewer, and an arcade crane
 * claw comes down from above the card, reaches in, closes on nothing, lifts
 * out with its jaws shut on air, snips twice as if to say so, and leaves.
 *
 * THE HAT. A slightly tapered crown standing on its top, hollowed from the
 * mouth with a wall thick enough to stay solid in the dither, a wide brim
 * with a rolled edge, and a hatband just proud of the crown under the brim so
 * the tight AO draws one clean line round it. The camera looks down into it,
 * so the hollow is a deep AO well: it reads as empty before anything moves.
 *
 * THE CLAW. Chunky on purpose: thin rods break up under the temporal dither.
 * A stout housing with a collar, two heavy knuckles, and two thick crescent
 * jaws with blunt tips, hung from a shaft that runs up out of the top of the
 * card like a gantry. Fully open the jaws span about 0.17, the crown's mouth
 * is 0.25 across inside, so they never touch the wall: a union where they
 * crossed would grow false seams.
 *
 * ONE CYCLE, 5.2 s, no ping-pong:
 *
 *   0.00 to 1.10   down from above the card into the hat, jaws open
 *   1.10 to 1.60   the grab: the jaws snap shut on nothing, a small tug, and
 *                  the hat rocks a hair where the claw brushed it
 *   1.60 to 2.50   up out of the hat to hover over it, jaws shut on air
 *   2.50 to 3.60   two snips, eased open and snapped shut, with a small
 *                  shrug of the housing, then the jaws relax open
 *   3.60 to 4.40   back up out of the card
 *   4.40 to 5.20   the hat alone
 *
 * The claw starts and ends the cycle in the same place, fully above the card
 * with its jaws at rest, so the seam is the empty hat meeting itself.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const CLAW_HAT = /* glsl */ `${PRELUDE}
const float CYCLE   = 5.20;

/* THE HAT, standing on its crown */
const float H_TALL  = 0.290;    /* crown height */
const float R_FOOT  = 0.182;    /* crown radius at the floor (the hat's top) */
const float R_MOUTH = 0.176;    /* and at the mouth, under the brim */
const float WALL    = 0.013;    /* thin, so the opening is nearly the body's full width */
const float BOTTOM  = 0.028;    /* thickness of the crown's top, now its floor */
const float BRIM_R  = 0.262;    /* the brim keeps its full overhang past the wider mouth */
const float BRIM_H  = 0.007;
const float ROLL_R  = 0.013;    /* the brim's rolled edge */
const float BAND_H  = 0.016;

/* THE CLAW */
const float SHAFT_R = 0.015;
const float HOUSE_R = 0.050;
const float HOUSE_H = 0.034;    /* half height */
const vec3  HINGE   = vec3(0.030, -0.046, 0.0);   /* from the housing centre */
const float JAW_R   = 0.012;
const float OPEN    = 0.42;     /* rad, at rest */
const float SHUT    = 0.05;     /* rad, tips nearly touching */
const float WIDE    = 0.58;     /* rad, the snip's open */
const float CY_OUT  = 0.720;    /* housing centre: claw wholly above the card */
const float CY_DIP  = 0.040;    /* jaw tips well down in the crown */
const float CY_HOV  = 0.285;    /* tips clear above the brim */

float gCY, gA, gTilt, gRock;

float hatTop(){ return FLOORY + H_TALL; }

/* A tapered cylinder standing on y0, h tall, radius r0 at y0 to r1 at the
   top, bevelled by b. The taper is slight, so the scaled distance is close
   enough near the surface. */
float taper(vec3 p, float y0, float h, float r0, float r1, float b){
  float k = clamp((p.y - y0) / h, 0.0, 1.0);
  vec2 d = vec2(length(p.xz) - mix(r0, r1, k) + b, abs(p.y - y0 - 0.5 * h) - 0.5 * h + b);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - b;
}

float bandSDF(vec3 p);   /* defined below, read here */

/* Hat space: the rock pivots on the edge of the crown's foot nearest the
   claw's brush, which is enough to read as a nudge. */
vec3 hatSpace(vec3 p){
  return rotZ(gRock) * (p - vec3(-R_FOOT, FLOORY, 0.0)) + vec3(-R_FOOT, FLOORY, 0.0);
}

float hat(vec3 p){
  p = hatSpace(p);
  float top = hatTop();
  float outer = taper(p, FLOORY, H_TALL, R_FOOT, R_MOUTH, 0.012);
  float inner = taper(p, FLOORY + BOTTOM, H_TALL, R_FOOT - WALL, R_MOUTH - WALL, 0.010);
  float d = max(outer, -inner);
  /* the brim, a flat ring round the mouth with a rolled outer edge */
  vec3 b = p - vec3(0.0, top - BRIM_H, 0.0);
  float brim = sdRoundCylY(b, BRIM_H, BRIM_R - ROLL_R, 0.004);
  brim = min(brim, sdTorusY(b, BRIM_R - ROLL_R, ROLL_R));
  brim = max(brim, -(length(p.xz) - (R_MOUTH - WALL)));
  d = min(d, brim);
  return min(d, bandSDF(p));
}

/* Claw space: centred on the housing, then the shrug about the shaft's foot. */
vec3 clawSpace(vec3 p){
  vec3 q = p - vec3(0.0, gCY, 0.0);
  vec3 piv = vec3(0.0, HOUSE_H, 0.0);
  return rotZ(gTilt) * (q - piv) + piv;
}

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float jaws(vec3 q){
  vec3 m = vec3(abs(q.x), q.y, q.z);
  vec3 j = rotZ(gA) * (m - HINGE);           /* opens the jaw outward by gA */
  float d = seg(j, vec3(0.0), vec3(0.020, -0.060, 0.0), JAW_R);
  d = smin(d, seg(j, vec3(0.020, -0.060, 0.0), vec3(-0.020, -0.108, 0.0), JAW_R - 0.002), 0.010);
  /* the knuckle: a short heavy pin across the hinge */
  d = min(d, sdRoundCylY(vec3(m.x - HINGE.x, m.z, m.y - HINGE.y), 0.022, 0.014, 0.004));
  return d;
}

float claw(vec3 p){
  vec3 q = clawSpace(p);
  float d = sdRoundCylY(q, HOUSE_H, HOUSE_R, 0.010);                       /* housing */
  d = min(d, sdTorusY(q - vec3(0.0, -HOUSE_H + 0.004, 0.0), HOUSE_R - 0.004, 0.010));   /* collar */
  d = min(d, sdRoundCylY(q - vec3(0.0, HOUSE_H + 0.010, 0.0), 0.010, 0.024, 0.004));    /* cap */
  d = min(d, jaws(q));
  /* the shaft, straight up out of the card, unshrugged */
  vec3 s = p - vec3(0.0, gCY + HOUSE_H + 1.0, 0.0);
  d = min(d, sdCylY(s, 1.0, SHAFT_R));
  return d;
}

float bandSDF(vec3 p){
  float top = hatTop();
  vec3 b = p - vec3(0.0, top - 2.0 * BRIM_H - BAND_H, 0.0);
  float band = sdRoundCylY(b, BAND_H, R_MOUTH + 0.005, 0.003);
  /* A RING, NOT A DISC. Solid, the band filled the crown's hollow at its
     height, so anything down there (the claw, the inner wall) tested as
     inside it and was inked solid: the claw and the hat merged into one
     flickering dark mass whenever it was in. */
  return max(band, -(length(p.xz) - R_MOUTH + 0.012));
}

/* THE BOW, on the front of the band: two loops either side of a knot and
   two short tails, flat against the crown. It rocks with the hat. */
float ellip(vec3 p, vec3 r){ return (length(p / r) - 1.0) * min(r.x, min(r.y, r.z)); }
/* where the bow's knot sits: high on the front of the crown, just under
   the band and the brim, standing just off the tapered wall at that height */
const float BOW_Y = FLOORY + H_TALL - 2.0 * BRIM_H - 2.0 * BAND_H - 0.034;
vec3 bowC(){
  float k = (BOW_Y - FLOORY) / H_TALL;
  return vec3(0.0, BOW_Y, mix(R_FOOT, R_MOUTH, k) + 0.012);
}
float bowSDF(vec3 p){
  vec3 b = p - bowC();
  vec3 m = vec3(abs(b.x), b.y, b.z);
  /* the loops, big, tipped up at their outer ends */
  vec3 l = rotZ(-0.30) * (m - vec3(0.060, 0.008, -0.004));
  float d = ellip(l, vec3(0.058, 0.036, 0.015));
  d = smin(d, ellip(b, vec3(0.021, 0.024, 0.016)), 0.007);   /* the knot */
  /* the tails, down and out over the crown */
  d = min(d, seg(m, vec3(0.008, -0.014, -0.003), vec3(0.044, -0.080, -0.006), 0.011));
  return d;
}

float map(vec3 p){
  return min(min(hat(p), bowSDF(hatSpace(p))), claw(p));
}

void main(){
  float s = mod(u_time, CYCLE);

  /* where the housing is */
  float down = smoothstep(0.00, 1.10, s);
  float tug  = 0.012 * sin(PI * clamp((s - 1.30) / 0.30, 0.0, 1.0));
  float up   = smoothstep(1.60, 2.50, s);
  float out1 = smoothstep(3.60, 4.40, s);
  gCY = mix(mix(mix(CY_OUT, CY_DIP, down), CY_HOV, up), CY_OUT, out1) + tug;

  /* the jaws: shut fast at the grab, and two snips over the hat, each eased
     open over most of its beat and snapped shut at the end */
  float grab = smoothstep(1.10, 1.24, s);
  float a = mix(OPEN, SHUT, grab);
  float k1 = clamp((s - 2.55) / 0.45, 0.0, 1.0);
  float k2 = clamp((s - 3.00) / 0.45, 0.0, 1.0);
  float snip = smoothstep(0.0, 0.70, k1) * (1.0 - smoothstep(0.80, 0.95, k1))
             + smoothstep(0.0, 0.70, k2) * (1.0 - smoothstep(0.80, 0.95, k2));
  a += (WIDE - SHUT) * snip;
  a = mix(a, OPEN, smoothstep(3.45, 3.62, s));     /* relax open for the exit */
  gA = a;

  /* the shrug, one each way across the two snips */
  gTilt = 0.08 * sin(2.0 * PI * clamp((s - 2.55) / 0.90, 0.0, 1.0));
  /* the hat's rock where the jaws brushed it, dying away */
  float r = clamp((s - 1.18) / 0.40, 0.0, 1.0);
  gRock = 0.020 * sin(PI * 3.0 * r) * (1.0 - r) * step(0.0, s - 1.18);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.58, 1.55);
  vec3 ta = vec3(0.0, 0.050, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.20);

  float t = 0.8;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3 hp = hatSpace(pos);
  if(bowSDF(hp) < 0.0020){
    /* the bow is inked dark against the pale crown, the knot darkest */
    dens = length((hp - bowC()) / vec3(0.021, 0.024, 0.016)) < 1.12
         ? max(dens, 0.95) : 0.16 + 0.84 * dens * dens * dens;   /* pale faces, dark grazing edges: an outline on any crown */
  }
  else if(abs(bandSDF(hp)) < 0.0020) dens = max(dens, 0.92);    /* the hatband's outside only */
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * An upturned opera hat, and a crane claw that reaches in, comes up with
 * nothing, snips twice to say so, and leaves.
 */
export function ClawHat(props: SpotProps) {
  return <SpotIllustration source={CLAW_HAT} width={200} still={2.9} {...props} />;
}

export const CLAW_HAT_SOURCE = CLAW_HAT;
