import { trainSource } from './train';
import { SpotIllustration, type SpotProps } from './SpotIllustration';

/**
 * CHOO-PAUSED. THE SAME TRAIN, AND SOMEBODY PULLED THE BRAKE.
 *
 * Matching is on hold, so the choo-choo comes in at speed, slams to a stop in
 * the middle of the card, and stays there (owner, 2026-12-22). It never loops.
 *
 * THE JERK IS THREE THINGS, all from one clock that starts at the brake:
 *
 *   the wheels lock at once, and the train skids a little further on them
 *   the top runs on ahead of the wheels, swings back past upright, settles
 *   the coaches shunt into the one ahead, the last one latest and hardest
 *
 * ALREADY COMING (owner, 2026-12-30). It opens with its nose on the card, its clock
 * runs from when the page showed it rather than from when the shader was ready, and
 * pages that may show it compile it ahead (`warmShaders`).
 *
 * The chimney's last puffs drift off after it, so what is left is a train
 * standing still. The still frame is that same picture.
 *
 * No backticks in the GLSL below: it lives inside a template literal.
 */
const BRAKE = /* glsl */ `
const float STOP = -0.20;   /* where the engine rests: the whole train is centred */
const float SKID =  0.26;   /* seconds from brake to standstill */

/* a knock that arrives at s = 0, peaks at once and is gone in half a second */
float shunt(float s){ return s < 0.0 ? 0.0 : exp(-5.0 * s) * abs(sin(9.0 * s)); }

void drive(float extra){
  gT = u_time;
  gX0 -= 0.20;                               /* its nose is on the card in the first frame */
  float slide = 0.5 * V * SKID;
  gPass = (gX0 - STOP - slide) / V;          /* the brake: no puff after it */
  gTau  = gT;
  float s = max(0.0, gT - gPass);
  float k = min(s, SKID);
  gRoll = V * min(gT, gPass);
  gTx   = gX0 - gRoll - V * (k - 0.5 * k * k / SKID);
  gLean = -0.42 * exp(-4.6 * s) * sin(12.0 * s);
  gC1   = 0.036 * shunt(s - 0.06);
  gC2   = gC1 + 0.044 * shunt(s - 0.14);
}`;

const CHOO_PAUSED = trainSource('0.62', BRAKE);

/** The choo-choo, braked hard in the middle of the card, and staying there. */
export function ChooPaused(props: SpotProps) {
  return <SpotIllustration source={CHOO_PAUSED} width={240} still={14.0} prompt {...props} />;
}

export const CHOO_PAUSED_SOURCE = CHOO_PAUSED;
