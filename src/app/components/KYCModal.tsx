import { KYCFlow } from './kyc/KYCFlow';
import { KYCGround } from './kyc/KYCGround';

export type { KYCData } from './kyc/kycData';

interface KYCModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
  userId?: string;
  accessToken?: string;
}

/**
 * Sign-up over the live app. The same ground and the same card the preview
 * mounts, edge to edge: nothing behind it is yours to use yet.
 */
export function KYCModal({ isOpen, onClose, onComplete, userId, accessToken }: KYCModalProps) {
  if (!isOpen) return null;

  return (
    <div className="app-root fixed inset-0 z-[200]" role="dialog" aria-modal="true" aria-label="Set up your profile">
      <KYCGround>
        <KYCFlow onClose={onClose} onComplete={onComplete} userId={userId} accessToken={accessToken} />
      </KYCGround>
    </div>
  );
}
