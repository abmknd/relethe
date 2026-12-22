import { trainSource } from './train';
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
const PASS = /* glsl */ `
void drive(float extra){
  gT  = u_time;
  gX1 = X1 - extra - TAIL;        /* run on until the last coach has gone */
  gPass = (gX0 - gX1) / V;
  if(extra > 0.0) gT += 1.2;      /* a wide card should not open empty */
  gTau  = mod(gT, gPass + GAP);
  gTx   = gX0 - V * min(gTau, gPass);
  gRoll = gX0 - gTx;
}`;

const CHOO_CHOO = trainSource('0.24', PASS);

/**
 * A small locomotive pulling two coaches crosses the card right to left,
 * its piston and rods turning the wheels, puffing as it goes. On its way.
 */
export function ChooChoo(props: SpotProps) {
  return <SpotIllustration source={CHOO_CHOO} width={240} still={4.0} {...props} />;
}

export const CHOO_CHOO_SOURCE = CHOO_CHOO;
