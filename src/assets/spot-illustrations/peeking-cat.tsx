import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 7 · A CAT LOOKING OVER A BOLSTER CUSHION.
 *
 * It comes up to see whether anything has happened, holds, blinks once, and
 * ducks back down. Nothing has happened, so it does it again.
 *
 * ── This is the second build. The first one was wrong ───────────────────────
 *
 * Kept here because every line of it was a shape decision that looked fine in
 * isolation and read as the wrong animal on the page:
 *
 *   A CAPSULE IS A HOTDOG. Hemispherical ends say "pill". A bolster cushion
 *   has FLAT circular ends with a piping seam set in from the rim, and that
 *   seam is the single detail that makes it read as something sewn rather than
 *   something extruded. Now 'sdRoundCylY' with a 0.012 bevel, plus a torus at
 *   each end.
 *
 *   A CONE OF REVOLUTION IS A HORN. Squashing it flat got closer but still
 *   read as a bear, because a cat's ear is not just flat, it is HOLLOW. The
 *   scoop is the thing. 'max(outer, -inner)' carves it, and the concavity is
 *   exactly what the AO was built to pool in, so the inner ear shades dark
 *   while the rim stays crisp.
 *
 *   A SUBTRACTED SPHERE IS AN EMPTY SOCKET. Carving the eyes gave it a skull.
 *   A cat's eye reads because it is GLOSSY: a dark iris filling most of the
 *   opening with one hard catchlight. That is not something geometry and
 *   lighting will produce on their own, so the eyes are the one place in this
 *   set where the density is authored directly. See below.
 *
 *   TWO SPHERES ARE A DOG'S SNOUT. The muzzle is now two shallow cheek pads
 *   blended into the jaw with 'smin' so there is no seam across the face, and
 *   a small inverted-triangle nose between them.
 *
 * ── The one departure from the spec, and why ────────────────────────────────
 *
 * Every other asset here is a shape and a timeline, and the density falls out
 * of the geometry. THE EYES DO NOT. After the march, the hit point is mapped
 * back into head space and, if it lands on an eyeball, the density is written
 * rather than shaded: near-solid ink across the iris, zero on a small
 * catchlight above and outside.
 *
 * The reason is that there is no specular term in this pipeline, and there
 * should not be one for a general lighting model. But a catchlight is not
 * lighting, it is the thing that makes an eye look wet and alive, and at
 * 180px it is about three pixels. No arrangement of geometry and AO produces
 * three white pixels inside a dark disc.
 *
 * Kept honest by being narrow: the override is confined to the front
 * hemisphere of two small spheres, and it is the only authored density in the
 * file.
 *
 * ── The blink is the lid line, not a lid ────────────────────────────────────
 *
 * The obvious build is an eyelid solid that sweeps down. It was tried and it
 * is a trap: parked open, the lid has to hide somewhere, and the only places
 * to hide it are outside the skull (where it bulges the forehead) or inside it
 * (where it does not fit).
 *
 * So the lid is a LINE in the override instead. Points on the eyeball above it
 * fall through to ordinary shading, which renders them as the lit curve of the
 * eyeball, which is exactly what a closed lid looks like: pale, convex, and
 * the same material as the face. The line sweeps from above the eye to below
 * it and back in 0.25s. No geometry, nothing to hide, and the eye closes from
 * the top like a real one.
 *
 * ── Timeline ────────────────────────────────────────────────────────────────
 *
 * Ping-pong, because a peek reverses by nature. One cycle is 6.0s:
 *
 *      0.00–0.45   down, with about 60% of each ear over the cushion
 *      0.45–1.15   rises, with one small overshoot and settle
 *      1.15–4.90   holds, and blinks once at 2.60
 *      4.90–5.50   ducks back down
 *      5.50–6.00   rest
 *
 * The rise overshoots and the duck does not, which is not an inconsistency: a
 * head coming up fast carries past where it meant to stop, and a head going
 * down deliberately does not. The hidden stretch is kept under a second on
 * purpose, because an empty state whose art is absent for longer than that
 * reads as a broken image rather than as a pause.
 */
export const CAT = /* glsl */ `${PRELUDE}
float gT;

/* Set once in main, read by map. The hit point has to be mapped back into head
   space for the eye override, and recomputing the clock in two places is how
   the drawing and the shading drift apart. */
float gHeadY;
mat3  gSwing;

/* THE BOLSTER. A real cylinder: flat ends, bevelled rim, piping set in from
   each end. Sitting on the floor, not squashed into it. */
const float BOL_R    = 0.1500;
const float BOL_HALF = 0.3300;
const float BOL_Y    = -0.0850;

/* THE HEAD. Far enough back that the nose clears the cushion's back face at
   z = -0.150; if they overlapped the two would fuse at the union. */
const float HEAD_R = 0.1950;
const float HEAD_Z = -0.4000;

/* Where it rests when up, and how far it drops.
 *
 * THE DROP IS SET BY WHAT SURVIVES THE DITHER, not by how much is hidden. At
 * 0.302 the tips cleared the cushion by about seven rows and MEASURED at two
 * to ten pixels a row: a cone tip is thin, the density there is pale, and what
 * came out the other side of the dither was crumbs that read as a rendering
 * fault rather than as ears. At 0.230 roughly 60% of each ear stands over the
 * cushion, which is two solid triangles, and the eyes are still well under.
 * Hiding a cat is only worth doing if the viewer can tell a cat is hiding. */
const float HEAD_UP   = 0.1230;
const float HEAD_DROP = 0.2300;

/* THE EYES, in head space. Mirrored in x, so one set of numbers does both.
   EYE_FWD is where they look: out and very slightly down, which is the
   difference between curious and vacant. */
const float EYE_X = 0.0800;
const float EYE_Y = -0.0050;
const float EYE_Z = 0.1450;
const float EYE_R = 0.0400;
const vec3  EYE_FWD = vec3(0.3600, -0.0400, 0.9300);

const float CYCLE = 6.0000;

/* How far up the cat is, 0 down and 1 up, plus the blink on its own clock. */
float peekAt(float t){
  float tc = mod(t, CYCLE);
  /* The rise, with one overshoot. An exponential envelope on a cosine is a
     damped spring in closed form: zero at u=0, one small pass beyond 1 near
     u=0.45, settled by u=1. */
  float u  = clamp((tc - 0.4500) / 0.7000, 0.0, 1.0);
  float up = 1.0 - exp(-5.2000 * u) * cos(7.0000 * u);
  /* The duck. No overshoot, because this one is deliberate. */
  float dn = smoothstep(4.9000, 5.5000, tc);
  return up * (1.0 - dn);
}

float blinkAt(float t){
  float tc = mod(t, CYCLE);
  /* One blink, 0.25s, gated by clamp alone: outside the window the argument
     pins at 0 or PI and the sine is exactly zero, so there is no branch and no
     step. Same trick as the gestures in the first build, which measured at
     exactly 0 changed pixels at rest. */
  return sin(PI * clamp((tc - 2.6000) / 0.2500, 0.0, 1.0));
}

float bolster(vec3 p){
  /* Swing the cylinder's axis from Y round to X. */
  vec3 s = rotZ(1.5708) * (p - vec3(0.0, BOL_Y, 0.0));
  float d = sdRoundCylY(s, BOL_HALF, BOL_R, 0.0120);

  /* THE PIPING. Two seams set 0.045 in from the ends, which is what turns a
     cylinder into a cushion somebody sewed. They stand 0.004 proud of the
     tube, so the ring catches the grazing term on its own and draws as a line
     rather than depending on AO to find it. */
  vec3 a = s; a.y = abs(a.y) - (BOL_HALF - 0.0450);
  d = min(d, sdTorusY(a, BOL_R - 0.0020, 0.0130));
  return d;
}

/* One ear, built around +Y from its base, mirrored by the caller. */
float ear(vec3 e){
  /* Flat triangular flap, not a spike: the cone is evaluated on a point
     squashed 2.1 in z, and the result divided by the same, because an
     overestimated distance is what lets a marcher step through a surface. */
  vec3 f = e; f.z *= 2.1000;
  float outer = sdRoundConeY(f, 0.0850, 0.0150, 0.1750) / 2.1000;

  /* THE SCOOP, and the reason this reads as a cat's ear rather than a fin.
     A second, smaller cone pushed forward and carved out, leaving a hollow
     whose walls face each other. The AO radii run 0.006 to 0.061 and the
     hollow is inside that, so the inner ear shades dark while the rim stays
     crisp. That contrast IS the ear. */
  vec3 g = e - vec3(0.0, 0.0200, 0.0280);
  g.z *= 2.9000;
  float inner = sdRoundConeY(g, 0.0560, 0.0100, 0.1350) / 2.9000;
  return max(outer, -inner);
}

float head(vec3 q, float flick){
  /* Skull: wider than tall and a little shallow, which is a cat's proportion
     and not a bear's. */
  vec3 s = q;
  s.y *= 1.1400;
  s.z *= 1.0800;
  float d = sdSphere(s, HEAD_R) / 1.1400;

  /* CHEEK PADS, blended rather than unioned. 'min' would leave a crease
     across the face and a crease there reads as a join in a toy. k is small,
     0.055, so the blend softens the meeting without inflating the skull. */
  vec3 c = q; c.x = abs(c.x);
  vec3 cp = c - vec3(0.0580, -0.0900, 0.1300);
  cp.z *= 1.3000;
  float cheek = sdSphere(cp, 0.0640) / 1.3000;
  d = smin(d, cheek, 0.0550);

  /* THE NOSE. An inverted triangle: the cone is flipped in y so its wide end
     is up, and squashed in z so it is a wedge against the face rather than a
     beak off it. */
  vec3 n = q - vec3(0.0, -0.0420, 0.1800);
  n.y = -n.y;
  n.z *= 1.9000;
  d = min(d, sdRoundConeY(n, 0.0280, 0.0090, 0.0240) / 1.9000);

  /* EARS. Wide-set and seated INSIDE the skull's own silhouette: out past it
     they read as bolted on, inside it only the triangle shows. The right one
     carries the flick and the left one never moves, because two ears twitching
     together is a rabbit. */
  vec3 er = c - vec3(0.1100, 0.0950, -0.0180);
  /* Mirrored space, so +x is OUTWARD and the sign matters: rotZ(+a) leans
     the ear toward the midline, which is a kitten pressing its ears back.
     Negative splays them, which is a kitten paying attention. */
  er = rotZ(-0.3000 - flick) * er;
  d = min(d, ear(er));

  /* EYEBALLS. Convex domes standing proud of a shallow socket rim, so the
     eye is a bulge catching light and not a hole. Carved first, added second:
     the rim is where the AO pools and gives the eye its setting. */
  vec3 ec = c - vec3(EYE_X, EYE_Y, EYE_Z);
  d = max(d, -sdSphere(ec, EYE_R + 0.0100));
  d = min(d, sdSphere(ec, EYE_R));
  return d;
}

float map(vec3 p){
  p = gSwing * p;
  float d = bolster(p);

  /* The ear flick, in the back half of the hold where nothing else is moving.
     A mark doing two things at once looks nervous and this one is patient. */
  float tc = mod(gT, CYCLE);
  float flick = 0.3200 * sin(PI * clamp((tc - 3.7000) / 0.4500, 0.0, 1.0));
  return min(d, head(p - vec3(0.0, gHeadY, HEAD_Z), flick));
}

/**
 * THE AUTHORED PART. Returns the density to use at a point that landed on an
 * eyeball, or -1 to say this is not an eye and ordinary shading should stand.
 */
float eyeInk(vec3 q, float blink){
  vec3 c = q; c.x = abs(c.x);
  vec3 e = c - vec3(EYE_X, EYE_Y, EYE_Z);
  float L = length(e);
  if(L > EYE_R + 0.0040) return -1.0;

  vec3 n = normalize(e);
  vec3 f = normalize(EYE_FWD);
  /* Only the front of the eyeball. The back of it is inside the head and the
     rim belongs to the socket, which must keep its own AO. */
  if(dot(n, f) < 0.4200) return -1.0;

  /* THE LID, as a line rather than a solid.
   *
   * The first version let points above the line fall through to ordinary
   * shading, on the theory that the lit curve of the eyeball would read as a
   * pale lid. IT DID NOT, and the render said so: the blink frame was
   * indistinguishable from the hold. The eyeball sits in a carved socket, the
   * socket pools AO, and so the fallback shading there is DARK. Falling
   * through to the thing that is already dark cannot close an eye.
   *
   * So the lid authors its own density too: pale skin above the line, with a
   * hard crease right at the edge. That crease is the lash, and it is the
   * part that actually reads at 180px, because a pale lid alone is just the
   * eye vanishing. */
  float lid = mix(1.2000, -1.1000, blink);
  float ny  = e.y / EYE_R;
  if(ny > lid){
    float crease = smoothstep(0.1600, 0.0000, ny - lid);
    return clamp(mix(0.1600, 1.0000, crease), 0.0, 1.0);
  }

  /* Iris across most of the opening, easing to a narrow rim so the eye does
     not weld itself to the socket shadow. */
  float iris = smoothstep(0.4400, 0.5600, dot(n, f));

  /* THE CATCHLIGHT: up and outward, hard-edged on purpose. A soft one is a
     smudge at this size; a hard one is the glint. */
  vec3  cl   = normalize(f + vec3(0.4600, 0.6200, 0.0));
  float spec = smoothstep(0.9820, 0.9930, dot(n, cl));

  return clamp(mix(0.2000, 1.0000, iris) * (1.0 - spec), 0.0, 1.0);
}

void main(){
  gT = u_time;
  gHeadY = HEAD_UP - HEAD_DROP * (1.0 - peekAt(gT));
  /* A swing, not a turn. Carried round, the head would pass behind the
     cushion's end cap and the face would be gone, and the face is the mark. */
  gSwing = rotY(0.1500 * sin(gT * 0.3400));

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.1000, 1.3500);
  vec3 ta = vec3(0.0, 0.0500, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 1.9000);

  float t = 0.0;
  bool hit = false;
  for(int i = 0; i < 80; i++){
    float d = map(ro + rd * t);
    if(d < 0.0015){ hit = true; break; }
    t += d;
    if(t > 4.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);

  float ink = eyeInk(gSwing * pos - vec3(0.0, gHeadY, HEAD_Z), blinkAt(gT));
  if(ink >= 0.0) dens = ink;

  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A cat looking over a bolster cushion to see whether anything has happened.
 *
 * NATURAL BOX set by measurement: the ink runs 187 x 157 inside 210 x 180,
 * margins 12 / 11 / 12 / 11, no inked pixel on any border across 121 frames.
 * The cushion runs horizontally and the swing carries it, so this is the
 * widest asset in the set.
 *
 * STILL 9.24 is the one instant all three clocks are at rest together: the
 * scene swing is sin(9.24 * 0.34) = sin(PI), so exactly zero and facing
 * front, and 9.24 falls at 3.24 in the cycle, which is after the blink and
 * before the ear flick.
 */
export function PeekingCat(props: SpotProps) {
  return <SpotIllustration source={CAT} width={210} still={9.24} {...props} />;
}

export const CAT_SOURCE = CAT;
