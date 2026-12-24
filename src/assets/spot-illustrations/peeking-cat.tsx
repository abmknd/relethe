import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/peeking-cat.webp';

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
 *   A ROUND DARK EYE IS A STARE (third pass, 14 Dec). Glossy was right but
 *   round was not: a dark disc in a round socket read as scary, not as a
 *   cat. The eye is now an ALMOND, tilted outer corner up, with a dark
 *   iris (a pale one read as a white eye with a ring in it), a soft glow
 *   along its lower rim and a tall solid pupil, and the round socket is gone because its AO
 *   ring drew a circle round the eye whatever was painted inside it. The
 *   ball is blended into the face with 'smin', so the almond the override
 *   draws is the only outline the eye has.
 *
 *   NO WHISKERS WAS NOT YET A CAT (same pass). Three a side, rooted in the
 *   cheek pads and fanned up and out, so their outer halves clear the
 *   cushion's top edge while the muzzle stays hidden behind it.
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
const float EYE_R = 0.0470;
const vec3  EYE_FWD = vec3(0.3600, -0.0400, 0.9300);

/* THE EYE SHAPE. A round dark eye read as a stare, not a cat. A cat's eye is
   an ALMOND, tilted so the outer corner sits higher, with a pale iris and a
   tall pupil. The ball and its socket are squashed EYE_SQ in y and tilted
   EYE_TILT (outer corner up), and the almond itself is drawn by the override:
   a lens of half width ALM_W and half height ALM_H in the eye's own frame. */
const float EYE_SQ   = 1.4500;
const float EYE_TILT = 0.2200;
const float ALM_W    = 0.9000;
const float ALM_H    = 0.8000;
const float PUPIL_W  = 0.2400;   /* half width of the pupil at its middle: a soft slit, not a blade */

/* THE WHISKERS, three a side, rooted in the cheek pads and fanned up and out
   so their outer halves clear the cushion's top edge when the cat is up. */
const float WHISK_R  = 0.0048;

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

float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

/* Mirrored head space to the eye's own space: centred, tilted, squashed. */
vec3 eyeSpace(vec3 c){
  vec3 e = rotZ(EYE_TILT) * (c - vec3(EYE_X, EYE_Y, EYE_Z));
  e.y *= EYE_SQ;
  return e;
}

float whiskers(vec3 c){
  vec3 a = vec3(0.0950, -0.0620, 0.1500);
  float w = seg(c, a + vec3(0.0, 0.0100, 0.0), vec3(0.3300,  0.0000, 0.0800), WHISK_R);
  w = min(w, seg(c, a,                         vec3(0.3400, -0.0340, 0.0850), WHISK_R));
  w = min(w, seg(c, a - vec3(0.0, 0.0100, 0.0), vec3(0.3250, -0.0660, 0.0900), WHISK_R));
  return w;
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
  /* No socket any more. A carved round socket pools AO in a ring, and that
     ring drew a round eye whatever the override painted inside it, worst of
     all mid-blink. The ball is blended into the face instead, so the only
     outline the eye has is the almond the override draws. */
  vec3 ec = eyeSpace(c);
  d = smin(d, sdSphere(ec, EYE_R) / EYE_SQ, 0.0200);

  return min(d, whiskers(c));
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
  vec3 e = eyeSpace(c);
  if(length(e) > EYE_R + 0.0100) return -1.0;

  vec3 n = normalize(e);
  vec3 f = normalize(EYE_FWD);
  /* Only the front of the eyeball. The back of it is inside the head and the
     rim belongs to the socket, which must keep its own AO. */
  if(dot(n, f) < 0.3000) return -1.0;

  /* The eye's own frame: r outward, u up, both across the face of the ball. */
  vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), f));
  vec3 u = cross(f, r);
  float ux = dot(n, r), uy = dot(n, u);

  /* THE ALMOND: a lens, pointed at both corners. The blink brings the top
     edge down to the bottom one, so the eye still closes from the top. */
  float lim = ALM_H * max(1.0 - (ux * ux) / (ALM_W * ALM_W), 0.0);
  float outside = max(abs(uy) - lim, abs(ux) - ALM_W);

  /* Outside the lens it is skin, pale, with a hard dark rim right at the
     edge. That rim is the eye's outline and it is what reads at 180px. It
     fades as the eye closes: a closed eye is one line, not an empty ring. */
  if(outside > 0.0){
    float crease = smoothstep(0.1600, 0.0000, outside) * (1.0 - blink);
    /* past the rim, the face's own shading stands */
    if(crease < 0.0500) return -1.0;
    return clamp(crease, 0.0, 1.0);
  }

  /* THE LID comes down inside the lens: pale above its edge, with the lash
     as a hard line at the edge itself. Fully down, that line lies along the
     bottom of the lens, which is what a closed cat's eye is. */
  float top = lim * mix(1.0000, -1.0000, blink);
  if(uy > top){
    float lash = smoothstep(0.1600, 0.0000, uy - top) * blink;
    return clamp(mix(0.1600, 1.0000, lash), 0.0, 1.0);
  }
  if(blink > 0.0 && top - uy < 0.1600) return 1.0;   /* the lash, from below */

  /* THE PUPIL: tall, tapering to the corners of the lens, a little soft so
     the cat looks curious rather than cold. */
  float pw = PUPIL_W * sqrt(max(1.0 - (uy * uy) / (ALM_H * ALM_H), 0.0));
  if(abs(ux) < pw) {
    vec3  cl   = normalize(f + 0.4600 * r + 0.6200 * u);
    float spec = smoothstep(0.9820, 0.9930, dot(n, cl));
    return 1.0 - spec;
  }

  /* THE IRIS: dark, like the first build, because a pale iris against the
     dark rim read as a white eye with a ring in it. Two touches keep it from
     being a hole: it deepens toward the upper lid, and a soft crescent of
     light pools along the lower rim, the way light sits in the bottom of a
     glossy eye. The pupil stays solid, a shade past the iris. */
  float v    = uy / max(lim, 0.0010);
  float iris = mix(0.8200, 0.9600, smoothstep(-0.4000, 0.8000, v));
  iris = mix(iris, 0.5200, smoothstep(-0.5500, -0.9000, v) * smoothstep(ALM_W, 0.3000, abs(ux)));
  vec3  cl   = normalize(f + 0.4600 * r + 0.6200 * u);
  float spec = smoothstep(0.9820, 0.9930, dot(n, cl));
  return clamp(iris * (1.0 - spec), 0.0, 1.0);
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
 * NATURAL BOX set by measurement: the ink runs 188 x 157 inside 210 x 180,
 * margins 11 / 12 / 11 / 12, no inked pixel on any border across 740 frames
 * (re-measured with the whiskers, which stay inside the cushion's width).
 * The cushion runs horizontally and the swing carries it, so this is the
 * widest asset in the set.
 *
 * STILL 9.24 is the one instant all three clocks are at rest together: the
 * scene swing is sin(9.24 * 0.34) = sin(PI), so exactly zero and facing
 * front, and 9.24 falls at 3.24 in the cycle, which is after the blink and
 * before the ear flick.
 */
export function PeekingCat(props: SpotProps) {
  return <SpotIllustration source={CAT} width={210} still={9.24} poster={poster} {...props} />;
}

export const CAT_SOURCE = CAT;
