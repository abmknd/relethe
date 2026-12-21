import { EmptyState } from '../../ds';
import { Orbit } from '../../../assets/spot-illustrations';

/** The end of sign-up. The orbit is the engine at work, and it is: it has your
 *  answers now (owner, 2026-12-21; it was a tick). */
export function KYCDone({ onFinish }: { onFinish: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <EmptyState
        kind="success"
        art={Orbit}
        title="You’re live."
        body="Your first match arrives next week. Until then, the feed is yours."
        action="GO TO MY FEED"
        onAction={onFinish}
      />
    </div>
  );
}
