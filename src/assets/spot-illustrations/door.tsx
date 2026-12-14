import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 8 · TWO DOORS SWING OPEN ONTO A GALAXY.
 *
 * YOU'RE IN. Shown once you accept an invite to a community. A door frame
 * stands on the desk with a pair of panelled doors in it. They swing right
 * round toward you, overshoot a little and settle, standing open either side
 * of the frame with their panels to you, and through the doorway is not a
 * room but open space: a spiral galaxy, turning slowly, and stars that
 * glitter. The door was opened for you; a whole world is on the other side.
 *
 * THE DOORS SWING WIDE, about 146 degrees, so both stay in the picture once
 * open; at 60 they went edge-on and vanished. Their hinges stand proud of
 * the frame's moulding so a door swung that far clears it, and the panels
 * and knobs are on both faces, because it is the back that ends up facing
 * you. The card is 260 wide to hold them.
 *
 * SATURATE, THEN LOOP. The doors open once and stay open. The galaxy turns
 * and the stars twinkle for as long as the card is up; neither has an event
 * to replay, so there is no seam to hide.
 *
 *   0.00 to 0.40   shut
 *   0.40 to 1.60   they swing open toward you, right round
 *   1.60 to 2.40   a small overshoot and settle, windowed to exactly zero
 *   then           the galaxy turns, the stars glitter, forever
 *
 * THE GALAXY IS AUTHORED, on a panel set just inside the frame. Space is ink
 * and light is paper, so the doorway is the darkest thing on the card and
 * every star is a clean hole in it: a pale spiral of two arms round a bright
 * core, a field of small stars that each twinkle at their own rate, and a
 * few big ones that flare into four-point sparkles.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const DOOR = /* glsl */ `${PRELUDE}
const float YAW    = 0.14;      /* turned a little toward the light, so the faces read pale and the frame has depth */

/* THE FRAME, standing on the floor, opening facing +z */
const float OPEN_W = 0.130;     /* half width of the doorway */
const float OPEN_B = FLOORY + 0.014;   /* the threshold */
const float OPEN_T = FLOORY + 0.414;   /* the head */
const float JAMB   = 0.040;     /* frame width around the opening */
const float DEPTH  = 0.032;     /* half depth of the frame */

/* THE DOORS */
const float LEAF_T = 0.016;     /* thickness */
const float OPEN_A = 2.55;      /* rad, about 146 degrees: swung right round, each door stands open beside
                                   the frame at an angle, its panels toward you */
const float HINGE_Z = DEPTH + 0.010;   /* the hinge stands proud of the moulding, so a door swung wide clears it */

float gT, gSwing;
mat3 gYaw;

float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float box(vec3 p, vec3 c, vec3 h){ return sdRoundBox3(p - c, h, 0.004); }

float frame(vec3 p){
  float yc = 0.5 * (OPEN_B + OPEN_T);
  float hh = 0.5 * (OPEN_T - OPEN_B);
  float outer = box(p, vec3(0.0, 0.5 * (FLOORY + OPEN_T + JAMB), 0.0),
                    vec3(OPEN_W + JAMB, 0.5 * (OPEN_T + JAMB - FLOORY), DEPTH));
  float hole = sdRoundBox3(p - vec3(0.0, yc, 0.0), vec3(OPEN_W, hh, DEPTH + 0.02), 0.002);
  float d = max(outer, -hole);
  /* a moulding: the face of the frame stands a little proud of its sides */
  d = min(d, max(box(p, vec3(0.0, 0.5 * (FLOORY + OPEN_T + JAMB), DEPTH),
                     vec3(OPEN_W + JAMB + 0.008, 0.5 * (OPEN_T + JAMB - FLOORY), 0.006)),
                 -sdRoundBox3(p - vec3(0.0, yc, 0.0), vec3(OPEN_W + 0.010, hh + 0.010, 0.05), 0.002)));
  return d;
}

/* THE PORTAL: a thin panel just inside the frame that the galaxy is
   written on. */
const float PORTAL_Z = -0.020;
float portal(vec3 p){
  float yc = 0.5 * (OPEN_B + OPEN_T);
  return sdRoundBox3(p - vec3(0.0, yc, PORTAL_Z), vec3(OPEN_W, 0.5 * (OPEN_T - OPEN_B), 0.004), 0.001);
}

/* One door, in the folded half-space x > 0: hinged on the jamb at the
   front face, swinging its free edge out toward the viewer. */
vec3 leafSpace(vec3 m){
  vec3 h = m - vec3(OPEN_W, 0.0, HINGE_Z);
  return rotY(gSwing) * h;   /* positive: the free edge comes toward the viewer */
}
float leaf(vec3 m){
  vec3 q = leafSpace(m);
  float yc = 0.5 * (OPEN_B + OPEN_T);
  vec3 c = vec3(-0.5 * OPEN_W, yc, -0.5 * LEAF_T);
  float d = sdRoundBox3(q - c, vec3(0.5 * OPEN_W - 0.002, 0.5 * (OPEN_T - OPEN_B) - 0.002, 0.5 * LEAF_T), 0.003);
  /* two sunk panels on the front, an upper and a lower */
  float px = -0.5 * OPEN_W;
  /* on both faces, so a door swung right round still reads as a door */
  vec3 qf = vec3(q.x, q.y, abs(q.z + 0.5 * LEAF_T) + 0.5 * LEAF_T);
  float up = sdRoundBox3(qf - vec3(px, yc + 0.090, LEAF_T), vec3(0.040, 0.075, 0.004), 0.004);
  float lo = sdRoundBox3(qf - vec3(px, yc - 0.095, LEAF_T), vec3(0.040, 0.070, 0.004), 0.004);
  d = max(d, -min(up, lo));
  /* a knob each side, near the meeting edge */
  d = min(d, sdSphere(qf - vec3(-OPEN_W + 0.020, yc - 0.008, LEAF_T + 0.008), 0.0105));
  return d;
}

vec3 objSpace(vec3 p){ return gYaw * p; }

float map(vec3 pw){
  vec3 p = objSpace(pw);
  float d = min(frame(p), portal(p));
  vec3 m = vec3(abs(p.x), p.y, p.z);
  return min(d, leaf(m));
}

/* THE GALAXY, in the portal's own plane: (x, y) from the doorway's centre. */
float galaxyInk(vec2 uv){
  float t = gT;
  /* the disc, tilted: an ellipse turned a little off level */
  vec2 g = uv - vec2(0.010, 0.015);
  float ca = cos(0.45), sa = sin(0.45);
  g = vec2(ca * g.x + sa * g.y, -sa * g.x + ca * g.y);
  g.y *= 2.1;
  float r = length(g);
  float th = atan(g.y, g.x) - 0.25 * t;              /* it turns, slowly */
  /* two log-spiral arms */
  float arm = 0.5 + 0.5 * cos(2.0 * th - 7.5 * log(max(r, 0.004)));
  arm = pow(arm, 3.0) * smoothstep(0.125, 0.020, r);
  float core = smoothstep(0.034, 0.0, r);
  float light = clamp(1.25 * core + 0.85 * arm, 0.0, 1.0);

  /* small stars: one chance per cell, each twinkling at its own rate */
  float cell = 0.017;
  vec2 id = floor(uv / cell);
  vec2 f = uv / cell - id - 0.5;
  float h = hash2(id);
  float star = 0.0;
  if(h < 0.30){
    vec2 off = vec2(hash2(id + 3.1), hash2(id + 7.7)) - 0.5;
    float tw = 0.5 + 0.5 * sin(t * (1.5 + 4.0 * hash2(id + 1.3)) + 6.2832 * h * 3.0);
    float rad = mix(0.10, 0.24, hash2(id + 9.1)) * (0.35 + 0.65 * tw);
    star = step(length(f - off * 0.6), rad);
  }
  /* a few big ones that flare into four-point sparkles */
  for(int i = 0; i < 4; i++){
    float fi = float(i);
    vec2 c = vec2(mix(-0.10, 0.10, hash1(fi + 0.5)), mix(-0.17, 0.17, hash1(fi + 4.5)));
    vec2 d = abs(uv - c);
    float fl = 0.5 + 0.5 * sin(t * (1.1 + 0.6 * fi) + fi * 2.1);
    float len = 0.006 + 0.016 * fl * fl;
    float spark = max(step(d.x, 0.0018) * step(d.y, len), step(d.y, 0.0018) * step(d.x, len));
    spark = max(spark, step(length(uv - c), 0.0042));
    star = max(star, spark);
  }
  float dens = 0.94 - 0.90 * light;                 /* space is ink, light is paper */
  return star > 0.5 ? 0.0 : dens;
}

void main(){
  gT = u_time;
  gYaw = rotY(YAW);

  /* the swing: open over 0.4 to 1.4, a small overshoot and settle */
  float u = clamp((gT - 0.40) / 1.20, 0.0, 1.0);
  float open = u * u * (3.0 - 2.0 * u);
  float k = gT - 1.60;
  float settle = k > 0.0 ? 0.10 * sin(11.0 * k) * exp(-5.0 * k) * (1.0 - smoothstep(0.50, 0.80, k)) : 0.0;
  gSwing = OPEN_A * open + settle;

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.10, 1.60);
  vec3 ta = vec3(0.0, -0.025, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.70);  /* the card is wider instead */

  float t = 0.9;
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
  vec3  o    = objSpace(pos);
  /* THE DOORS AND FRAME ARE PALE: paper with a light stipple, the shading
     kept only as a whisper, so they stand apart from the dark of open space
     instead of melting into it. Edges and the carved panels keep a line. */
  vec3 om = vec3(abs(o.x), o.y, o.z);
  if(leaf(om) < 0.0020 || frame(o) < 0.0020) dens = 0.10 + 0.52 * dens;
  /* the portal's face: the galaxy, written */
  if(portal(o) < 0.0020 && o.z > PORTAL_Z + 0.002){
    float yc = 0.5 * (OPEN_B + OPEN_T);
    dens = galaxyInk(vec2(o.x, o.y - yc));
  }
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * You're in: a pair of doors swings wide open, and on the other side is a
 * galaxy.
 */
export function Door(props: SpotProps) {
  return <SpotIllustration source={DOOR} width={260} still={4.0} {...props} />;
}

export const DOOR_SOURCE = DOOR;
