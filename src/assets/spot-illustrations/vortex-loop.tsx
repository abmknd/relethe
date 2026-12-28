import { PRELUDE } from './prelude';
import { outerProfile, type Profile } from './profile';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import logo from '../logos/brandmark_blue.svg?raw';
import poster from './posters/vortex-loop.webp';
import posterOnBlue from './posters/vortex-loop-blue.webp';

/**
 * VORTEX LOOP. The brand in motion: crowns of petals born at a bright core
 * and opening outward, ring after ring, while the whole body turns (owner,
 * 2026-12-21, after a kaleidoscope mandala).
 *
 * On the first step of sign-up and on the landing page's closing section. It is
 * the one mark here that reports no state: it says who is speaking.
 *
 * EVERY CROWN IS THE LOGO'S WAVE. The silhouette and each ring inside it are
 * scaled to the logo's outer edge, read from the file (`profile.ts`), so the
 * six waves of the mark are in every layer. Crowns alternate six petals and
 * twelve, half a petal apart, the way the reference layers them; the gaps
 * between petals stay open and fall dark, which is its holes.
 *
 * NO OUTLINE. The edge is wherever the last crown is, and it frays: the outer
 * petals thin out into stipple as they leave.
 *
 * INSIDE OUT. Depth is the logarithm of the radius, so a crown that opens from
 * the core is the same crown, larger, wherever it is. Each turns a little
 * against its neighbours.
 *
 * THE BREATH. Once a cycle the body swells a little and comes apart: every
 * petal drifts outward and round by its own amount, so the cracks between them
 * open, and then it closes up the way it came. A sine gated by 'clamp'
 * (illustration.md 11), so the rest of the cycle is exactly still of it.
 *
 * AUTHORED, NOT MARCHED. A mandala is a relief seen square on: its height is
 * written as a field over the picture and lit from that field's slope, so it
 * shades like the other marks without a scene to march. Nothing is ever solid
 * ink, as nothing in the set is.
 */
export const VORTEX_LOOP = /* glsl */ `${PRELUDE}
float gT;

/* The prelude's marcher wants a scene; this mark is lit from a height field. */
float map(vec3 p){ return 1.0; }

const float SIZE   = 0.84;    /* the logo's reach (profile is about 0.5 at its tips) */
const float CROWNS = 3.3;     /* crowns per e-fold of radius */
const float FLOW   = 0.34;    /* crowns per second, outward */
const float SPIN   = 0.050;   /* the body's turn, rad/s */
const float CYCLE  = 11.0;    /* seconds between breaths */

float hash2(vec2 c){ return fract(sin(dot(c, vec2(41.31, 289.17))) * 43758.5453); }

/* How far into the breath we are: 0 at rest, 1 at its widest. */
float breath(){
  float c = mod(gT, CYCLE);
  float b = sin(PI * clamp((c - 7.2) / 3.4, 0.0, 1.0));
  return b * b;
}

/* One crown's petal at this point, or a negative height if the point falls
   between petals. x runs 0 at the crown's inner edge to 1 at its outer;
   the petal reaches past it onto the crown outside. */
float petal(float k, float m, float ang, out float rim, out float lace){
  float lobes = mod(m, 2.0) < 0.5 ? 6.0 : 12.0;
  float turn  = 0.5 * mod(m, 2.0) / lobes + 0.04 * sin(0.7 * m) + (mod(m, 2.0) - 0.5) * 0.012 * gT;
  float phi   = fract(ang * lobes / (2.0 * PI) + turn);
  float across = abs(2.0 * phi - 1.0);              /* 0 down the middle, 1 at its sides */
  float x     = m - k + 1.0;                          /* 0 at its root, up to 1.9 at the tip */
  float edge  = 1.90 - 1.15 * across * across;        /* how far out the petal reaches here */
  rim  = 0.0; lace = 0.0;
  if(x < 0.0 || x > edge) return -1.0;
  float along = x / edge;
  rim  = smoothstep(0.86, 1.0, along) + smoothstep(0.80, 0.97, across) * step(along, 0.92);
  /* A row of small holes set in from the edge, the reference's lace. */
  vec2  dot_ = vec2(across * 3.0, along * 4.0);
  lace = 1.0 - smoothstep(0.12, 0.20, length(fract(dot_) - 0.5)) * step(0.55, along);
  return sin(PI * 0.5 * min(along * 1.25, 1.0)) * (1.0 - 0.55 * across * across);
}

/* The height of the relief, and its rim and lace, at a point. */
float relief(vec2 p, out float rim, out float lace, out float fray){
  float b   = breath();
  float r   = length(p);
  float a   = atan(p.y, p.x) + SPIN * gT;
  float R   = SIZE * (1.0 + 0.035 * b) * profile(a);
  float k   = -log(max(r, 1e-4) / R) * CROWNS + FLOW * gT;

  /* The breath: each petal moves out and round by its own amount. */
  float n0  = floor(k);
  float cellA = floor(fract(a / (2.0 * PI)) * 12.0);
  float h   = hash2(vec2(n0, cellA));
  k   += b * (0.08 + 0.24 * h);
  a   -= b * (h - 0.5) * 0.16;

  float n   = floor(k);
  fray = smoothstep(0.0, 0.85, k - FLOW * gT);        /* 0 at the silhouette */
  float rr, ll;
  /* The crown further in sits on top, as in the reference. */
  float top = petal(k, n + 1.0, a, rr, ll);
  if(top >= 0.0){ rim = rr; lace = ll; return 0.35 + 0.65 * top; }
  float under = petal(k, n, a, rr, ll);
  if(under >= 0.0){ rim = rr; lace = ll; return 0.65 * under; }
  rim = 0.0; lace = 0.0;
  return -1.0;
}

void main(){
  gT = u_time;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float r = length(p);
  if(r > 0.49){ gl_FragColor = vec4(u_ink, 0.0); return; }

  float rim, lace, fray;
  float h = relief(p, rim, lace, fray);
  if(h < 0.0 && fray < 0.02){ gl_FragColor = vec4(u_ink, 0.0); return; }

  /* Lit from the slope of the relief: two more samples a pixel apart. */
  float e = 1.5 / u_res.y;
  float r1, l1, f1, r2, l2, f2;
  float hx = relief(p + vec2(e, 0.0), r1, l1, f1);
  float hy = relief(p + vec2(0.0, e), r2, l2, f2);
  /* RELIEF: a petal stands about a twentieth of its own length. Steeper and
     every flank goes dark and the petals read as holes. */
  const float RELIEF = 0.05;
  vec3  n  = normalize(vec3(-RELIEF * (max(hx, 0.0) - max(h, 0.0)), -RELIEF * (max(hy, 0.0) - max(h, 0.0)), e));

  float d;
  if(h < 0.0){
    d = 0.92;                                   /* a hole between petals */
  } else {
    /* Pale where the petal stands high, darker down its flanks and on the
       side turned from the light: the reference's pale petals, shaded at
       their folds. */
    float slope = clamp(1.0 - n.z, 0.0, 1.0);
    float away  = clamp(-dot(n.xy, normalize(LIG.xy)) * 2.0, 0.0, 1.0);
    d = mix(0.46, 0.03, smoothstep(0.0, 0.85, h));
    d = clamp(d + 0.55 * slope * (0.4 + 0.6 * away), 0.0, 1.0);
    d = max(d, 0.88 * clamp(rim, 0.0, 1.0));
    d = mix(d, 0.70, 0.70 * lace);
  }

  /* The core: light pours out of it, with the lace still drawn through. */
  float glow = 1.0 - smoothstep(0.03, 0.15, r);
  d = mix(d, 0.06 + 0.30 * lace + 0.25 * rim, glow);

  /* The outer crowns thin to stipple as they leave. */
  float lost = hash2(floor(gl_FragCoord.xy * 0.5) + floor(gT * 6.0));
  d *= fray;
  if(fray < 0.9 && lost > fray * 1.4) d *= 0.35;

  if(u_onblue > 0.5) d = h < 0.0 ? d * fray * 0.18 : (1.0 - d) * fray;
  gl_FragColor = inkFrom(min(d, 0.86));
}
`;

/** Measured once, the first time the mark is placed. */
let measured: Profile | null = null;
const field = () => (measured ??= outerProfile(logo, 250, 450));

/** Crowns of petals opening out of a bright core, in the logo's own wave. */
export function VortexLoop(props: SpotProps) {
  return <SpotIllustration source={VORTEX_LOOP} width={180} still={3.0} poster={props.surface === 'blue' ? posterOnBlue : poster} field={field} {...props} />;
}

export const VORTEX_LOOP_SOURCE = VORTEX_LOOP;
