import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';
import poster from './posters/labyrinth.webp';

/**
 * LABYRINTH — a round garden maze seen from straight above, and two people
 * finding each other in it.
 *
 * Owner's direction, 2026-12-22. It opens on the shuffle it also ends on
 * (2026-12-23): the hedges ratchet round against each other and settle, the
 * two carried round with the outer ring. One dot then waits at the gate on the
 * right and one at the gate on the left. They walk in, wind through four rings of hedge
 * and meet at the middle, where they become one dot of the same size with a
 * small hop. Then the maze runs like an engine: its hedges ratchet round
 * against each other, the whole thing spins hard on its axis, and it snaps
 * back to where it began with the two at their gates.
 *
 * TWO-FOLD SYMMETRY does most of the work. The maze is its own half turn, so
 * the left dot's walk is the right one's, negated; they cannot arrive apart.
 * And every hedge turns by a whole number of half turns in the shuffle, so
 * "snaps back to the original" is exact rather than corrected.
 *
 * THE WAY THROUGH IS REAL. Hedge i has a gate at GATE i, and between two
 * gates the walk goes the open way round; the bar in each corridor stands on
 * the way that is not walked, so it closes the ring without blocking anyone.
 */

const LABYRINTH = PRELUDE + /* glsl */ `
/* No solid here: the maze is drawn in plan, as a relief. */
float map(vec3 p){ return 1.0; }

const float HALF  = 0.0135;     /* half a hedge */
const float STEP  = 0.068;      /* hedge to hedge */
const float R0    = 0.384;      /* the outer hedge */
const float GAP   = 0.040;      /* half a gate, along the hedge */
const float SHRUB = 0.434;      /* the ring of clipped shrubs outside it */
const float DOT   = 0.0200;     /* the walkers, before and after they meet */

/* THE CLOCK, in seconds */
const float OPEN0 = 0.4;                    /* the opening shuffle, done by 3.3 */
const float WALK0 = 3.7, WALK1 = 10.0;
const float SHUF0 = 11.0;                   /* the closing one */
const float SPIN0 = 13.8, SPIN1 = 15.8;
const float LOOP  = 17.2;

float gT;

float ringR(float i){ return R0 - STEP * i; }
/* where each hedge opens, and where each corridor is barred */
float gate(float i){
  if(i < 0.5) return 0.0;
  if(i < 1.5) return 2.40;
  if(i < 2.5) return 0.30;
  if(i < 3.5) return 2.52;
  return 0.55;
}
float bar(float i){
  if(i < 0.5) return 2.78;
  if(i < 1.5) return 2.92;
  if(i < 2.5) return 2.86;
  return 3.12;
}

float ease(float x){ x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
/* A ratchet's click: over a little, and back. */
float click(float x){
  x = clamp(x, 0.0, 1.0);
  float y = x - 1.0;
  return 1.0 + 2.6 * y * y * y + 1.6 * y * y;
}

/* THE SHUFFLE: three clicks of a sixth of a turn, each hedge against its
   neighbours and a beat behind the one outside it. Three sixths is a half
   turn, which is the maze again, so the loop can open on one and close on
   another and the walk between them still fits its gates. */
float clicks(float from, float i){
  float t = (gT - from - 0.11 * i) / 0.82;
  return click(t) + click(t - 1.0) + click(t - 2.0);
}
float shuffle(float i){
  float n = clicks(OPEN0, i) + clicks(SHUF0, i);
  float dir = mod(i, 2.0) < 0.5 ? 1.0 : -1.0;
  return dir * n * PI / 3.0;
}
/* The hedges also slide in and out as they turn, like pistons. */
float piston(float i){
  float on = smoothstep(OPEN0, OPEN0 + 0.4, gT) * (1.0 - smoothstep(WALK0 - 0.9, WALK0 - 0.2, gT))
           + smoothstep(SHUF0, SHUF0 + 0.4, gT) * (1.0 - smoothstep(SPIN0 + 0.2, SPIN0 + 0.9, gT));
  return on * 0.010 * sin(gT * 7.7 + i * 2.1);
}
/* THE SPIN: three turns, wound up and let go, with a last small overshoot. */
float spinAt(float t){
  float u = (t - SPIN0) / (SPIN1 - SPIN0);
  float after = max(0.0, t - SPIN1);
  return -6.0 * PI * ease(u) - 0.16 * exp(-7.0 * after) * sin(17.0 * after);
}

vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }

/* Fold the plane so a hedge's two gates are one gate at angle 0. */
vec2 fold(vec2 p, float a){ p = turn(p, a); return p.x < 0.0 ? -p : p; }

/* Distance to the hedges, negative inside one. */
float hedges(vec2 p){
  float r = length(p);
  float d = 1.0;
  for(int k = 0; k < 5; k++){
    float i = float(k);
    float w = ringR(i) + piston(i);
    if(abs(r - w) > 2.2 * STEP) continue;
    float a = shuffle(i);
    vec2 q = fold(p, gate(i) + a);
    q.y = abs(q.y);
    float g = GAP / w;
    vec2 cap = w * vec2(cos(g), sin(g));
    /* past the gate it is the ring; inside the gate, the hedge's round end */
    float ring = q.y * cap.x > q.x * cap.y ? abs(r - w) : length(q - cap);
    d = min(d, ring - HALF);
    if(k < 4){
      vec2 b = fold(p, bar(i) + a);
      float x = clamp(b.x, w - STEP, w);
      d = min(d, length(b - vec2(x, 0.0)) - HALF * 0.92);
    }
  }
  /* The clipped shrubs, forty of them less the ones at the two gates. */
  vec2 s = turn(p, -shuffle(1.0));
  float c = 2.0 * PI / 40.0;
  float n = floor(atan(s.y, s.x) / c + 0.5);
  float away = abs(mod(n + 10.0, 20.0) - 10.0);
  if(away > 0.5) d = min(d, length(s - SHRUB * vec2(cos(n * c), sin(n * c))) - 0.0135);
  return d;
}

/* How high the hedge stands: a clipped top with rounded shoulders. */
float tall(float d){ float x = clamp(-d / 0.0105, 0.0, 1.0); return sqrt(x * (2.0 - x)); }

/* INK for one instant of the maze. 0 is bare path. */
float garden(vec2 p){
  float d = hedges(p);
  /* the shade a hedge throws down and to the left */
  float shade = 0.42 * (1.0 - smoothstep(-0.004, 0.007, hedges(p + vec2(0.0085, 0.0105))));
  if(d > 0.0) return shade;
  float e = 0.0035;
  float h = tall(d);
  vec2 slope = vec2(tall(hedges(p + vec2(e, 0.0))) - h, tall(hedges(p + vec2(0.0, e))) - h) / e * 0.0105;
  float lit = dot(slope, -normalize(vec2(0.62, 0.78)));   /* up the near side of the light */
  float leaf = cellHash(p * 150.0 + 40.0) - 0.5;
  return clamp(0.66 - 0.40 * lit + 0.22 * leaf, 0.16, 1.0);
}

/* THE WALK. Corners at gates, arcs between them; u is distance walked. */
vec2 polar(float r, float a){ return r * vec2(cos(a), sin(a)); }
float lane(float i){ return ringR(i) - 0.5 * STEP; }
float walkLength(){
  float s = SHRUB - lane(0.0);
  for(int k = 0; k < 4; k++){
    float i = float(k);
    s += abs(gate(i + 1.0) - gate(i)) * lane(i);
    s += k < 3 ? STEP : lane(3.0);
  }
  return s;
}
vec2 walk(float u){
  float s = SHRUB - lane(0.0);
  if(u < s) return polar(SHRUB - max(u, 0.0), 0.0);
  u -= s;
  for(int k = 0; k < 4; k++){
    float i = float(k);
    float a0 = gate(i), a1 = gate(i + 1.0), r = lane(i);
    float arc = abs(a1 - a0) * r;
    if(u < arc) return polar(r, mix(a0, a1, u / arc));
    u -= arc;
    float in_ = k < 3 ? STEP : r;
    if(u < in_) return polar(r - u, a1);
    u -= in_;
  }
  return vec2(0.0);
}
/* A person rounds a corner: the walk averaged over a stride. */
vec2 stroll(float u){
  vec2 q = vec2(0.0);
  for(int k = 0; k < 7; k++) q += walk(u + (float(k) - 3.0) * 0.0085);
  return q / 7.0;
}

/* A walker: a small ball, dark, with the light on its shoulder. */
float ball(vec2 q, float r){
  vec2 n = q / r;
  float z = sqrt(max(0.0, 1.0 - dot(n, n)));
  float lit = dot(vec3(n, z), normalize(vec3(0.50, 0.62, 0.60)));
  return mix(1.0, 0.34, smoothstep(0.72, 1.0, lit));
}

void main(){
  gT = mod(u_time, LOOP);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  if(length(p) > 0.475){ gl_FragColor = vec4(u_ink, 0.0); return; }

  /* The maze, smeared along its turn while it spins. */
  float now = spinAt(gT);
  float blur = spinAt(gT + 0.022) - now;
  float dens = 0.0;
  if(abs(blur) < 0.01) dens = garden(turn(p, now));
  else {
    for(int j = 0; j < 4; j++) dens += garden(turn(p, now + blur * float(j) / 3.0));
    dens *= 0.25;
  }

  /* THE TWO. In by their gates, one at the middle, flung home by the spin. */
  float u = smoothstep(0.0, 1.0, (gT - WALK0) / (WALK1 - WALK0));
  vec2 a = stroll(u * walkLength());
  if(u >= 1.0) a = vec2(0.0);
  /* Waiting, they stand in the shrubs' two gaps and ride the ring round. Its
     half turn swaps them, and two dots swapped are the same two dots. */
  if(u <= 0.0) a = turn(vec2(SHRUB, 0.0), shuffle(1.0));
  float home = ease((gT - SPIN0 - 0.5) / (SPIN1 - SPIN0 - 0.5));
  if(gT > SPIN0) a = turn(vec2(SHRUB * home, 0.0), -now);

  /* The hop when they meet: up, down, and a smaller one. Seen from above a
     hop is a dot coming nearer, so it swells a touch and its shade slips. */
  float b = gT - WALK1 + 0.25;
  float hop = b > 0.0 ? abs(sin(b * 8.6)) * exp(-3.4 * b) : 0.0;
  float r = DOT * (1.0 + 0.34 * hop);
  vec2 up = vec2(0.0, 0.026 * hop);

  vec2 qa = p - a - up, qb = p + a - up;
  float near = min(length(qa), length(qb));
  float drop_ = min(length(p - a + vec2(0.007, 0.009)), length(p + a + vec2(0.007, 0.009)));
  /* a clear margin, so a walker never sinks into a hedge */
  dens *= smoothstep(r, r + 0.010, near);
  dens = max(dens, 0.34 * (1.0 - smoothstep(DOT * 0.8, DOT * 1.15, drop_)));
  float onBall = 1.0 - step(r, near);
  if(onBall > 0.5) dens = length(qa) < length(qb) ? ball(qa, r) : ball(qb, r);

  /* On blue the ink is white, so light and shade change places: the tops of
     the hedges are lit and the shade is simply the blue. */
  if(u_onblue > 0.5){
    if(onBall > 0.5) dens = 1.0;
    else dens = dens < 0.44 && dens > 0.0 && hedges(turn(p, now)) > 0.0 ? 0.0 : clamp(1.06 - dens, 0.0, 1.0) * step(0.02, dens);
  }
  gl_FragColor = inkFrom(min(dens, 0.97));
}
`;

/** The hedges shuffle into place, two dots walk a round garden maze from opposite gates, meet in the middle
 *  and become one; then the maze shuffles again, spins and resets. */
export function Labyrinth(props: SpotProps) {
  return <SpotIllustration source={LABYRINTH} width={180} still={6.4} poster={poster} {...props} />;
}

export const LABYRINTH_SOURCE = LABYRINTH;
