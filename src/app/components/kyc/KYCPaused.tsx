import { BODY_3A, Button } from '../../ds';
import { ChooChoo } from '../../../assets/spot-illustrations';

/**
 * The one blue screen in sign-up.
 *
 * SURFACE ENCODES WHAT IS KNOWN (design.md 5.11): matching is held and nothing
 * is known yet, so this is the one place that earns Blue 600. Its buttons are
 * the plan card's, which stand on the same blue.
 */
export function KYCPaused({ onCompleteNow, onMaybeLater }: { onCompleteNow: () => void; onMaybeLater: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-[32px] py-[56px] text-center">
      {/* THE CHOO-CHOO, in white, crossing the whole card rather than its own
          frame (`bleed`): it comes round again when you do. */}
      <ChooChoo size={180} surface="blue" bleed />
      <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-neutral-heading)]">
        Matching is on pause.
      </h2>
      <p className={'mt-[12px] max-w-[42ch] text-[var(--text-neutral-heading)] ' + BODY_3A}>
        Finish your profile whenever you’re ready. It waits in Matches.
      </p>
      <div className="mt-[24px] flex items-center gap-[16px]">
        <Button tone="on-color" onClick={onCompleteNow}>COMPLETE NOW</Button>
        <Button tone="outline-white" onClick={onMaybeLater}>MAYBE LATER</Button>
      </div>
    </div>
  );
}
