import { PRELUDE } from './prelude';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * 4 · CHOO-CHOO. ON ITS WAY, AND YOU CAN SEE WHAT IS DRIVING IT.
 *
 * `Empty States: Copy Spec` #4, rethought. The departing envelope said "gone";
 * this says "on its way", which is the copy. A small locomotive comes in from
 * the right edge, crosses, and leaves by the left, puffing as it goes. The
 * card clips it, so it is always arriving from somewhere and going somewhere.
 *
 * THE LINKAGE IS THE POINT. A piston slides in its cylinder; a crosshead on a
 * slide bar carries it; the main rod turns that back-and-forth into the front
 * driver's rotation through a crank pin; the coupling rod hands the same turn
 * to the rear driver. Every part is solved from one number, the distance
 * travelled, so nothing is animated by hand and nothing can drift:
 *
 *   wheel angle   TH = distance / R          (rolling, no slip)
 *   crank pin     C + CRANK (cos TH, sin TH)
 *   crosshead     pin.x - sqrt(ROD^2 - dy^2), on the axle line
 *
 * The coupling rod stays level because both pins share one phase, which is
 * true of the real thing and is what makes it read as a rod and not a stick.
 *
 * THE PUFFS ARE THE CHOO. Two per wheel turn, released at the chimney when the
 * crank is at either dead centre, and left where they were released: the train
 * moves on and they do not, which says "travelling" better than speed does.
 *
 * TWO COACHES FOLLOW, on direction: boxy, three windows a side, a roof that
 * overhangs, small wheels with a spoke cross so they visibly turn, each
 * coupled to the one ahead. The pass runs on until the last has left.
 *
 * LOOPS, WITH A BREATH. One pass, then a short empty card, then the next. The
 * pass is long enough that the last visible puff has gone before the clock
 * wraps, so the seam is an empty frame meeting an empty frame.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
export const CHOO_CHOO = /* glsl */ `${PRELUDE}
const float V     = 0.24;     /* speed, units a second */
const float R     = 0.050;    /* driving wheel radius */
const float CY    = 0.050;    /* axle height: wheels sit on y = 0 */
const float CRANK = 0.024;    /* crank pin radius */
const float ROD   = 0.085;    /* main rod, crosshead to pin */
const float XF    = -0.040;   /* front driver */
const float XR    =  0.080;   /* rear driver */
const float CHIM  = -0.125;   /* chimney, along the body */

const float X0    =  0.76;    /* starts off the right edge */
const float X1    = -0.68;    /* finishes off the left edge */
const float GAP   = 0.50;     /* the empty card between passes */
const float DT    = 0.5 * PI * R / V;   /* a puff every quarter turn: two cylinders, double acting */
const float LIFE  = 1.00;
/* THE COACHES, two, coupled behind the cab */
const float CW    = 0.040;    /* coach wheel radius */
const float C1    = 0.300;    /* coach centres, behind the engine */
const float C2    = 0.535;
const float TAIL  = 0.66;     /* the last coach's far end: the pass runs on until it is gone */
float gT, gTau, gTx, gTh, gX0, gX1, gPass;

float cylX(vec3 d, float h, float r, float b){ return sdRoundCylY(vec3(d.y, d.x, d.z), h, r, b); }
float cylZ(vec3 d, float h, float r, float b){ return sdRoundCylY(vec3(d.x, d.z, d.y), h, r, b); }
float seg(vec3 p, vec3 a, vec3 b, float r){
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float linkage(vec3 q, float th);

float locomotive(vec3 q, float th){
  /* BODY */
  float b = cylX(q - vec3(-0.060, 0.178, 0.0), 0.110, 0.058, 0.014);         /* boiler */
  b = min(b, cylX(q - vec3(-0.150, 0.178, 0.0), 0.014, 0.062, 0.005));        /* smokebox band */
  b = min(b, cylX(q - vec3(-0.172, 0.214, 0.0), 0.006, 0.013, 0.003));        /* lamp */
  b = smin(b, sdSphere(q - vec3(-0.010, 0.236, 0.0), 0.026), 0.012);          /* dome */
  float ch = sdRoundConeY(q - vec3(CHIM, 0.215, 0.0), 0.019, 0.030, 0.060);
  ch = min(ch, sdRoundCylY(q - vec3(CHIM, 0.300, 0.0), 0.008, 0.035, 0.004));
  b = smin(b, ch, 0.010);                                                    /* chimney */

  float cab = sdRoundBox3(q - vec3(0.100, 0.205, 0.0), vec3(0.056, 0.090, 0.068), 0.010);
  float win = sdRoundBox3(vec3(q.x - 0.098, q.y - 0.238, abs(q.z) - 0.068),
                          vec3(0.026, 0.028, 0.008), 0.006);
  cab = max(cab, -win);
  cab = min(cab, sdRoundBox3(q - vec3(0.100, 0.302, 0.0), vec3(0.068, 0.009, 0.080), 0.007));
  b = min(b, cab);

  b = min(b, sdRoundBox3(q - vec3(-0.030, 0.112, 0.0), vec3(0.185, 0.010, 0.074), 0.004)); /* running board */
  b = min(b, sdRoundBox3(q - vec3(-0.030, 0.085, 0.0), vec3(0.160, 0.020, 0.048), 0.004)); /* frame */
  b = min(b, sdRoundBox3(q - vec3(-0.212, 0.092, 0.0), vec3(0.010, 0.020, 0.070), 0.004)); /* buffer beam */
  b = min(b, cylX(vec3(q.x + 0.230, q.y - 0.090, abs(q.z) - 0.045), 0.010, 0.010, 0.003)); /* buffers */

  /* CYLINDERS, both sides, on the axle line, with the saddle that holds them */
  vec3 cq = vec3(q.x + 0.192, q.y - CY, abs(q.z) - 0.088);
  b = min(b, cylX(cq, 0.028, 0.022, 0.006));
  b = min(b, sdRoundBox3(vec3(q.x + 0.192, q.y - 0.088, abs(q.z) - 0.076), vec3(0.020, 0.018, 0.010), 0.003));

  /* WHEELS, both sides, nearest of the two drivers */
  vec2 dir = vec2(cos(th), sin(th));
  vec3 w = vec3(q.x - (q.x < 0.020 ? XF : XR), q.y - CY, abs(q.z) - 0.062);
  float wh = cylZ(w, 0.010, R, 0.004);
  wh = min(wh, length(vec2(length(w.xy) - R + 0.005, w.z - 0.010)) - 0.0055);  /* rim */
  wh = min(wh, cylZ(w - vec3(0.0, 0.0, 0.010), 0.005, 0.011, 0.002));          /* hub */
  float cw = cylZ(w - vec3(-0.024 * dir, 0.011), 0.004, 0.022, 0.002);        /* counterweight */
  wh = min(wh, max(cw, length(w.xy) - (R - 0.012)));
  b = min(b, wh);

  return min(b, linkage(q, th));
}

/* THE LINKAGE, near side: piston, crosshead, main rod, crank, coupling rod.
   Its own function because main() asks it again to ink it solid. */
float linkage(vec3 q, float th){
  vec2 dir = vec2(cos(th), sin(th));
  vec2 pf = vec2(XF, CY) + CRANK * dir;
  vec2 pr = vec2(XR, CY) + CRANK * dir;
  float dy = pf.y - CY;
  float hx = pf.x - sqrt(ROD * ROD - dy * dy);
  float lk = min(cylZ(q - vec3(pf, 0.086), 0.012, 0.0065, 0.002),
                 cylZ(q - vec3(pr, 0.086), 0.012, 0.0065, 0.002));              /* crank pins */
  lk = min(lk, sdRoundBox3(q - vec3(0.5 * (pf.x + pr.x), pf.y, 0.084),
                           vec3(0.5 * (XR - XF) + 0.008, 0.0055, 0.0035), 0.003)); /* coupling rod */
  lk = min(lk, seg(q, vec3(hx, CY, 0.094), vec3(pf, 0.094), 0.0055));           /* main rod */
  lk = min(lk, sdRoundBox3(q - vec3(hx, CY, 0.090), vec3(0.011, 0.009, 0.007), 0.003)); /* crosshead */
  lk = min(lk, sdRoundBox3(q - vec3(-0.128, CY + 0.012, 0.090), vec3(0.040, 0.0025, 0.004), 0.002)); /* slide bar */
  lk = min(lk, seg(q, vec3(hx, CY, 0.088), vec3(-0.170, CY, 0.088), 0.0035));   /* piston rod */
  return lk;
}

/* ONE COACH, in its own space: a box body with carved windows, a roof
   overhanging it, a frame, two wheels a side with a spoke cross so their
   turn shows, and a coupling bar reaching forward */
float coach(vec3 c, float th){
  float b = sdRoundBox3(c - vec3(0.0, 0.165, 0.0), vec3(0.095, 0.058, 0.064), 0.012);
  float wx = c.x - 0.062 * clamp(floor(c.x / 0.062 + 0.5), -1.0, 1.0);
  float win = sdRoundBox3(vec3(wx, c.y - 0.180, abs(c.z) - 0.064), vec3(0.020, 0.020, 0.008), 0.005);
  b = max(b, -win);
  b = min(b, sdRoundBox3(c - vec3(0.0, 0.232, 0.0), vec3(0.104, 0.010, 0.073), 0.008));   /* roof */
  b = min(b, sdRoundBox3(c - vec3(0.0, 0.094, 0.0), vec3(0.088, 0.014, 0.046), 0.004));   /* frame, down onto the wheels */
  b = min(b, sdRoundBox3(c - vec3(-0.116, 0.098, 0.0), vec3(0.024, 0.005, 0.006), 0.002)); /* coupling */
  vec3 w = vec3(c.x - (c.x < 0.0 ? -0.055 : 0.055), c.y - CW, abs(c.z) - 0.052);
  float wh = cylZ(w, 0.008, CW, 0.003);
  vec2 r = mat2(cos(th), -sin(th), sin(th), cos(th)) * w.xy;
  float sp = min(sdRoundBox3(vec3(r, w.z - 0.009), vec3(0.030, 0.0035, 0.002), 0.001),
                 sdRoundBox3(vec3(r.yx, w.z - 0.009), vec3(0.030, 0.0035, 0.002), 0.001));
  return min(b, min(wh, sp));
}
float coaches(vec3 q, float th){
  float bb = sdRoundBox3(q - vec3(0.415, 0.13, 0.0), vec3(0.26, 0.13, 0.10), 0.0);
  if(bb > 0.04) return bb;
  return min(coach(q - vec3(C1, 0.0, 0.0), th), coach(q - vec3(C2, 0.0, 0.0), th));
}

float puffs(vec3 p, float tau){
  float d = 1e3;
  float k0 = floor(tau / DT);
  for(int i = 0; i < 4; i++){
    float te = (k0 - float(i)) * DT;
    if(te < 0.0 || te > gPass) continue;
    float a = tau - te;
    if(a > LIFE) continue;
    float u = a / LIFE;
    /* out fast, then thinning away rather than popping */
    float r = 0.028 * smoothstep(0.0, 0.16, u) * (1.0 - smoothstep(0.40, 1.0, u)) * (0.75 + 0.55 * u);
    vec3 c = vec3(gX0 - V * te + CHIM, 0.318 + 0.10 * a, 0.0);
    float g = 0.6 + u;
    float s = sdSphere(p - c, r);
    s = smin(s, sdSphere(p - c - vec3( 0.022, -0.006, 0.000) * g, r * 0.75), 0.020);
    s = smin(s, sdSphere(p - c - vec3(-0.018,  0.005, 0.008) * g, r * 0.65), 0.020);
    d = min(d, s);
  }
  return d;
}

float map(vec3 p){
  vec3 q = p - vec3(gTx, 0.0, 0.0);
  /* A box around the whole engine: far from it, its distance is a safe step. */
  float bb = sdRoundBox3(q - vec3(-0.030, 0.165, 0.0), vec3(0.225, 0.170, 0.115), 0.0);
  float d = bb > 0.04 ? bb : locomotive(q, gTh);
  d = min(d, coaches(q, (gX0 - gTx) / CW));
  return min(d, puffs(p, gTau));
}

void main(){
  gT   = u_time;
  /* on a modal the canvas bleeds to the dialog's width: start and finish
     that much further out, so the train still enters and leaves unseen */
  float extra = max(0.0, halfWidth(1.983, 3.0) - 0.5 * (240.0 / 180.0) * 1.983 / 3.0);
  gX0 = X0 + extra;
  gX1 = X1 - extra - TAIL;        /* run on until the last coach has gone */
  gPass = (gX0 - gX1) / V;
  if(extra > 0.0) gT += 1.2;      /* a wide card should not open empty */
  gTau = mod(gT, gPass + GAP);
  gTx  = gX0 - V * min(gTau, gPass);
  gTh  = (gX0 - gTx) / R;          /* rolling left turns the wheels anticlockwise */
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 ro = vec3(0.0, 0.56, 1.95);
  vec3 ta = vec3(0.0, 0.20, 0.0);
  vec3 rd = aimed(lookAt(ro, ta), p, 3.0);

  float t = 1.2;
  bool hit = false;
  for(int i = 0; i < 90; i++){
    float d = map(ro + rd * t);
    if(d < 0.0008){ hit = true; break; }
    t += d;
    if(t > 3.2) break;
  }
  if(!hit){ gl_FragColor = vec4(u_ink, 0.0); return; }
  vec3 pos = ro + rd * t;
  float dens = shadeDensity(pos, rd);
  /* SOLID RODS ON PALE WHEELS. Shaded honestly, the rods and the wheel faces
     both land in the same mid stipple and the linkage disappears into the
     wheels. So the linkage is inked solid and the wheel faces are lifted,
     and the mechanism reads as dark lines turning over light discs. */
  vec3 q = pos - vec3(gTx, 0.0, 0.0);
  if(linkage(q, gTh) < 0.0025) dens = max(dens, 0.92);
  else {
    vec3 w = vec3(q.x - (q.x < 0.020 ? XF : XR), q.y - CY, q.z - 0.062);
    float face = (1.0 - step(R - 0.010, length(w.xy))) * step(0.006, w.z) * (1.0 - step(0.0108, w.z));
    dens = mix(dens, 0.5 * dens, face);
  }
  /* On blue the ink is white: light and shade change places, so the engine is
     a pale solid with its mechanism cut into it in blue. */
  if(u_onblue > 0.5) dens = clamp(1.12 - dens, 0.10, 1.0);
  gl_FragColor = inkFrom(dens);
}
`;

/**
 * A small locomotive pulling two coaches crosses the card right to left,
 * its piston and rods turning the wheels, puffing as it goes. On its way.
 */
export function ChooChoo(props: SpotProps) {
  return <SpotIllustration source={CHOO_CHOO} width={240} still={4.0} {...props} />;
}

export const CHOO_CHOO_SOURCE = CHOO_CHOO;
