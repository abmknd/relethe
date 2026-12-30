import { EmptyState } from '../../ds';
import { BlastOff } from '../../../assets/spot-illustrations';

/** The end of sign-up: the rocket that waited at the start goes (owner, 2026-12-30; it
 *  was the orbit). */
export function KYCDone({ firstName, onFinish }: { firstName?: string; onFinish: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <EmptyState
        kind="success"
        art={BlastOff}
        bleed
        title={firstName ? `Blast off, ${firstName}!` : 'Blast off!'}
        body="Your first contact arrives next week. Until then, the entire space is yours to explore!"
        action="GO TO MY FEED"
        onAction={onFinish}
      />
    </div>
  );
}
