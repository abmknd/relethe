import { PRELUDE } from './prelude';
import { ROCKET } from './rocket';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * BLAST-OFF: COMING-SOON'S ROCKET, AND THIS TIME IT GOES (owner, 2026-12-30).
 *
 * For the end of sign-up. It shakes on its pad, lights, and climbs out of the top
 * of the card on a column of flame, leaving its smoke behind. Then we catch it up:
 * it rises into the middle and keeps flying, with stars streaming past. The launch
 * happens once; the flying never ends.
 *
 *   0.00 to 0.70   the engine lights, the rocket shivers, smoke rolls out
 *   0.70 to 1.90   it climbs, faster and faster, and is gone
 *   1.70 to 2.50   the pad and the smoke thin out in the dither
 *   2.20 to 3.60   it rises into the middle, and stays, stars going by
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
const BLAST_OFF = /* glsl */ `${PRELUDE}
${ROCKET}
const float GO   = 0.70;    /* the pad lets go */
const float MEET = 2.20;    /* we catch it up */

float gUp;       /* how high the rocket is */
float gFlame;    /* how long its flame is */
float gLeft;     /* what is left of the pad and the smoke, 1 to 0 */

vec3 inRocket(vec3 p){ return gYaw * (p - vec3(gRock, gUp, 0.0)); }

/* THE FLAME: a tongue under the nozzle that never holds still. */
float flame(vec3 r){
  vec3 f = vec3(r.x, NOZ_BOT + 0.006 - r.y, r.z);
  f.x += 0.006 * sin(38.0 * gT + 30.0 * f.y) * smoothstep(0.0, 0.08, f.y);
  return sdRoundConeY(f, 0.030, 0.006, gFlame);
}

/* THE SMOKE: six lobes rolling out along the pad, low and wide. */
float smoke(vec3 p){
  float e = clamp((gT - 0.10) / 1.9, 0.0, 1.0);
  if(e <= 0.0 || gLeft <= 0.0) return 1.0;
  float o = 1.0 - (1.0 - e) * (1.0 - e);
  float d = 1.0;
  for(int i = 0; i < 6; i++){
    float k = float(i);
    float s = mod(k, 2.0) < 0.5 ? -1.0 : 1.0;
    float n = floor(k * 0.5);
    vec3 c = vec3(s * (0.05 + (0.09 + 0.085 * n) * o), FLOORY + 0.030 + 0.030 * o * (2.0 - n) * 0.6, 0.085 - 0.02 * n);
    float r = (0.018 + (0.052 - 0.009 * n) * o) * smoothstep(0.02 * k, 0.02 * k + 0.25, e);
    d = smin(d, sdSphere(p - c, r + 0.002 * sin(9.0 * gT + 2.0 * k)), 0.030);
  }
  return d;
}

float map(vec3 p){
  vec3 r = inRocket(p);
  float d = min(rocket(r), flame(r) * 0.8);
  if(gLeft > 0.0) d = min(d, min(stand(p), smoke(p)));
  return d;
}

float hash1(float n){ return fract(sin(n * 91.345) * 47453.5453); }

/* STARS GOING BY, behind it: short upright dashes, each in its own lane. */
float stars(vec2 p){
  float on = smoothstep(MEET, MEET + 0.8, gT);
  if(on <= 0.0) return 0.0;
  float lane = floor(p.x / 0.052);
  float h = hash1(lane + 7.0);
  if(h < 0.35) return 0.0;
  float x = (fract(p.x / 0.052) - 0.5) * 0.052;
  float len = 0.018 + 0.040 * hash1(lane + 31.0);
  float y = mod(p.y + gT * (0.45 + 0.75 * h) + h * 9.0, 1.3) - 0.65;
  float d = length(vec2(x, max(0.0, abs(y) - len)));
  return on * step(d, 0.0036) * (0.55 + 0.45 * h);
}

void main(){
  gT = u_time;
  gYaw = rotY(YAW);
  float climb = max(0.0, gT - GO);
  float met = clamp((gT - MEET) / 1.4, 0.0, 1.0);
  float in1 = 1.0 - pow(1.0 - met, 3.0);
  if(gT < MEET) gUp = 0.62 * climb * climb;
  else gUp = mix(-0.75, 0.045, in1) + 0.010 * sin(2.1 * (gT - MEET)) * met;
  /* it shivers hardest just before it goes */
  gRock = 0.0032 * sin(74.0 * gT) * (gT < MEET ? smoothstep(0.0, GO, gT) : 0.45);
  gFlame = gT < MEET ? 0.012 + 0.110 * smoothstep(0.15, GO + 0.5, gT) : 0.085;
  gFlame *= 1.0 + 0.16 * sin(47.0 * gT) * sin(19.0 * gT);
  gLeft = 1.0 - smoothstep(1.70, 2.50, gT);

  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.14, 1.60);
  vec3 ta = vec3(0.0, -0.002, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 2.55);

  float t = 0.9;
  bool hit = false;
  for(int i = 0; i < 110; i++){
    float d = map(ro + rd * t);
    if(d < 0.0009){ hit = true; break; }
    t += d;
    if(t > 3.0) break;
  }
  if(!hit){
    float s = stars(p);
    gl_FragColor = s > 0.0 ? inkFrom(s) : vec4(u_ink, 0.0);
    return;
  }

  vec3  pos  = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  vec3  r    = inRocket(pos);
  if(flame(r) < 0.003 && rocket(r) > 0.002){
    /* hottest at the nozzle, so palest there, and inked toward its tip */
    float far = clamp((NOZ_BOT - r.y) / max(gFlame, 0.01), 0.0, 1.0);
    dens = mix(0.12, 0.92, far);
  }
  else if(gLeft > 0.0 && smoke(pos) < 0.002) dens = (0.10 + 0.50 * dens) * gLeft;
  else if(gLeft > 0.0 && stand(pos) < 0.002) dens *= gLeft;
  else dens = glass(r, dens);
  gl_FragColor = inkFrom(dens);
}
`;

/** The rocket lifts off its pad, climbs out of the card, and flies on. */
export function BlastOff(props: SpotProps) {
  return <SpotIllustration source={BLAST_OFF} width={240} still={4.2} {...props} />;
}

export const BLAST_OFF_SOURCE = BLAST_OFF;
