import { useLocation, useNavigate } from 'react-router';
import '../styles/app.css';
import { KYCFlow } from './components/kyc/KYCFlow';
import { KYCGround } from './components/kyc/KYCGround';

/**
 * Onboarding, previewable in the real router at /prototype/onboarding — the same
 * arrangement as "/" for the landing.
 *
 * This is NOT a second implementation. It mounts the identical `KYCFlow` the
 * product mounts inside `KYCModal`. A preview that re-creates the screens is a
 * preview that can lie about them.
 *
 * Nothing is added around it. The step-jumping control this page used to carry
 * came from the KYC round's HTML guide, and it made the preview misrepresent
 * the product: onboarding has no pagination, because a flow you can skip around
 * is not a flow. It now lives in the gallery, where jumping is the point, as
 * `NumberPagination`. Here you walk the steps the way a user does.
 */
export default function OnboardingPrototypePage() {
  const navigate = useNavigate();
  const firstName = (useLocation().state as { firstName?: string } | null)?.firstName;
  // The demo's entrance: the password opens here, and finishing (or
  // MAYBE LATER) goes on into the prototype.
  const enter = () => navigate('/prototype');
  return (
    // dvh, not vh: on mobile the browser's own chrome shrinks the visual
    // viewport, and vh keeps measuring the larger one — which is precisely how
    // a primary action ends up under the address bar.
    <div className="app-root h-[100dvh] w-full overflow-hidden">
      <KYCGround>
        <KYCFlow preview firstName={firstName ?? 'Aby'} onComplete={enter} onClose={enter} />
      </KYCGround>
    </div>
  );
}
