import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 7 · A CAT LOOKING OVER THE TOP OF A CUSHION.
 *
 * Head only, from the ear tips down to the tip of the nose, with the rest of
 * the animal behind a bolster lying on the floor. It has come up to see
 * whether anything is happening. Nothing is, so it waits.
 *
 * ── Why the entrance is behind the cushion ──────────────────────────────────
 *
 * The one hard rule on entrances is that nothing may cross a frame edge, and
 * every asset so far has obeyed it by starting its travel INSIDE the frame,
 * which always costs something: the move gets shorter than it wants to be.
 *
 * This mark does not have to pay that. The cat rises from BEHIND the bolster,
 * so at the start of the arrival it is occluded rather than off-screen. The
 * travel can be as long as the composition wants (0.24, which is more than a
 * head's height) and the frame never sees any of it, because the thing hiding
 * the cat is another solid rather than the edge of the picture.
 *
 * Worth reaching for again. When a mark needs a real entrance, give it
 * something to come out from.
 *
 * ── Chunky on purpose ───────────────────────────────────────────────────────
 *
 * The density floor is 0.13, and a feature narrower than about four screen
 * pixels cannot hold it: the dither has nowhere to put the ink and the feature
 * breaks into speckle. That is the whole reason the ear tips are rounded at
 * 0.020 rather than coming to a point, and why the bolster is a stout 0.16
 * rather than a slim one. A cat drawn thin here would come apart.
 *
 * ── The eyes are carved, not added ──────────────────────────────────────────
 *
 * This pipeline has exactly one way to put a dark mark on a lit surface, and
 * it is a pocket: AO pools in concavities, and nothing else in the shader can
 * darken a face that the light reaches. So the eyes are subtracted spheres,
 * 'max(d, -sdSphere(...))', shallow enough to stay on the face and deep enough
 * for the pool to register. Added spheres would have read as two pale lumps.
 *
 * ── Two gestures that never overlap ─────────────────────────────────────────
 *
 * A bob, then an ear flick, then a rest, on one four-beat phase. Both windows
 * come out of the same trick and neither needs a branch:
 *
 *     bob    = sin(PI * clamp(phase, 0.0, 1.0))
 *     twitch = sin(PI * clamp((phase - 2.0) / 0.5, 0.0, 1.0))
 *
 * The clamp does the gating. Outside its window the argument is pinned at 0 or
 * 1 and the sine is exactly zero, so each gesture starts and ends at rest with
 * no discontinuity and no conditional. Cleaner than the ternary 'pen.tsx' uses
 * and it should be the house pattern from here.
 *
 * ONE bob, not two. Two would be a nod, and a nod means yes to something.
 * The flick lands in the far half of the phase so the two are never moving at
 * once: a mark doing two things at the same time looks nervous, and this one
 * is meant to look patient.
 */
export const CAT = /* glsl */ `${PRELUDE}
float gT;

/* THE BOLSTER. A capsule and not a cylinder, because a cylinder's rim is an
   edge and the grazing term inks edges solid, which would hoop a plush
   cushion with two hard black rings. Squashed in y, because something soft
   resting on the floor spreads under its own weight. */
const float BOL_R  = 0.1300;
const float BOL_L  = 0.2000;
const float BOL_SQ = 1.1400;
/* FLOORY plus the squashed radius, so it sits ON the floor rather than in it. */
const float BOL_Y  = -0.1210;

/* THE HEAD, well behind the bolster so the muzzle clears its back face. At
   HEAD_Z the nose reaches z = -0.202, and the bolster's back is at -0.160: if
   those overlapped the two would fuse into one blob at the union. */
const float HEAD_R  = 0.1700;
const float HEAD_SQ = 1.1200;
const float HEAD_Y  = 0.0500;
const float HEAD_Z  = -0.4200;

/* How far down it starts, and when it has finished coming up. The rise is
   larger than a head is tall and still never touches an edge, because the
   bolster is what hides it. */
const float RISE   = 0.2400;
const float UP_AT  = 1.4500;

/* One beat. Four of them is the phase: bob, nothing, flick, nothing. */
const float BEAT = 1.1500;

float bolster(vec3 p){
  vec3 s = p - vec3(0.0, BOL_Y, 0.0);
  s.y *= BOL_SQ;
  /* Swing the capsule's axis from Y round to X. Done AFTER the squash, so the
     squash stays vertical in world terms rather than riding the rotation. */
  s = rotZ(1.5708) * s;
  /* Divided by the squash factor: scaling a sample point non-uniformly
     overestimates the distance by up to that factor, and an overestimate is
     what makes a marcher step through a surface. */
  return sdCapsuleY(s, BOL_L, BOL_R) / BOL_SQ;
}

float head(vec3 q, float twitch){
  vec3 s = q;
  s.y *= HEAD_SQ;
  float d = sdSphere(s, HEAD_R) / HEAD_SQ;

  /* THE MUZZLE, and the single change that stops this reading as a bear. A
     round ball of a snout is a bear or a mouse; a cat's muzzle is WIDE and
     LOW, so this is an ellipsoid squashed hard in y and a little in z. The
     nose is the lowest thing the viewer is meant to see, and the whole
     composition is set from it: the bolster's top edge crosses just below. */
  vec3 mz = q - vec3(0.0, -0.0800, 0.1050);
  mz.y *= 1.4500;
  mz.z *= 1.2000;
  d = min(d, sdSphere(mz, 0.0920) / 1.4500);
  d = min(d, sdSphere(q - vec3(0.0, -0.0540, 0.1740), 0.0250));

  /* EARS, and the second thing that decides whether this is a cat.
   *
   * A round cone is a SPIKE, and two spikes on a head are horns. Two passes
   * went that way before the reason was obvious: a cat's ear is not a cone of
   * revolution at all, it is a flat triangular flap, wide across the skull and
   * thin front to back. So the sample point is squashed in z by 2.1 before the
   * cone is evaluated, which turns the same primitive into a flap 0.20 across
   * and 0.095 deep. Divided by 2.1 afterwards, as every non-uniform scale here
   * has to be.
   *
   * They also moved IN and UP, from 0.105 to 0.090 and from 0.085 to 0.095.
   * Out at 0.105 the base cleared the skull's own silhouette by 0.056 and the
   * ear read as bolted on; seated inside it, the base disappears into the head
   * and only the triangle shows, which is what an ear looks like.
   *
   * Each tip is a sphere of radius 0.024 rather than a point: a point is both
   * a singularity the marcher steps past and a feature too narrow for the
   * density floor to hold.
   *
   * The right one carries the flick and the left one never moves. Two ears
   * twitching together is a rabbit. */
  vec3 er = q - vec3(0.0900, 0.0950, -0.0050);
  er = rotZ(0.3000 - twitch) * er;
  er.z *= 2.1000;
  d = min(d, sdRoundConeY(er, 0.1000, 0.0240, 0.1150) / 2.1000);

  vec3 el = q - vec3(-0.0900, 0.0950, -0.0050);
  el = rotZ(-0.3000) * el;
  el.z *= 2.1000;
  d = min(d, sdRoundConeY(el, 0.1000, 0.0240, 0.1150) / 2.1000);

  /* THE EYES, carved. Centred a hair outside the skull's surface so each
     pocket is shallow and stays a mark on the face instead of a hole through
     it. Dropped from 0.046 to 0.038 after the first render, where two pockets
     that size read as sockets and gave the thing a skull. */
  d = max(d, -sdSphere(q - vec3(-0.0780, 0.0350, 0.1500), 0.0380));
  d = max(d, -sdSphere(q - vec3( 0.0780, 0.0350, 0.1500), 0.0380));
  return d;
}

float map(vec3 p){
  /* THE RISE, saturating. It happens once; a cat that sank and rose again on
     a loop would be a jack-in-the-box. */
  float up = smoothstep(0.2000, UP_AT, gT);

  float bt    = max(gT - UP_AT, 0.0);
  float phase = mod(bt / BEAT, 4.0);

  /* Both gestures gated by the clamp alone. Outside its window the sine's
     argument pins at 0 or PI and the result is exactly zero, so each one
     leaves and returns to rest with no branch and no step. */
  float bob    = sin(PI * clamp(phase, 0.0, 1.0));
  float twitch = 0.3800 * sin(PI * clamp((phase - 2.0) / 0.5, 0.0, 1.0));

  /* A swing rather than a turn. Carried round, the head would pass behind the
     bolster's end cap and the face would be gone, and the face is the mark. */
  p = rotY(0.1800 * sin(gT * 0.3415)) * p;

  float d = bolster(p);

  /* Up into view, then a small lift on the bob. It lifts rather than ducks:
     ducking would take the nose below the cushion line, and the nose is the
     bottom of what the mark is supposed to show. */
  float y = mix(HEAD_Y - RISE, HEAD_Y, up) + 0.0200 * bob;
  return min(d, head(p - vec3(0.0, y, HEAD_Z), twitch));
}

void main(){
  gT = u_time;
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.1400, 1.3000);
  vec3 ta = vec3(0.0, 0.0102, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.2918);

  float t = 0.0;
  bool hit = false;
  for(int i = 0; i < 72; i++){
    float d = map(ro + rd * t);
    if(d < 0.0015){ hit = true; break; }
    t += d;
    if(t > 4.0) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }

  gl_FragColor = inkFrom(shadeDensity(ro + rd * t, rd));
}
`;

/**
 * A cat looking over a cushion to see whether anything has happened yet.
 *
 * NATURAL BOX set by measurement; the bolster runs horizontally and the swing
 * carries it, so this one is wider than the square-ish assets.
 */
export function PeekingCat(props: SpotProps) {
  return <SpotIllustration source={CAT} width={240} still={9.2} {...props} />;
}

export const CAT_SOURCE = CAT;
