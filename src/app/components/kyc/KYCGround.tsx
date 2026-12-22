import type { ReactNode } from 'react';
import ground from '../../../assets/kyc/kyc-ground.webp';

/**
 * WHAT THE SIGN-UP CARD STANDS ON: the beach bonfire, edge to edge, with the
 * card in the middle (owner, 2026-12-21; each step had its own plate beside
 * it before). The preview page and the live modal both place it, so what is
 * reviewed is what ships.
 */
export function KYCGround({ children }: { children: ReactNode }) {
  return (
    <div
      data-select="brand"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--surface-neutral-default)]"
      // The notch and the home indicator are not padding the browser gives you.
      style={{
        padding:
          'max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))',
      }}
    >
      <img src={ground} alt="" aria-hidden className="absolute inset-0 h-full w-full select-none object-cover" />
      <div className="relative h-full max-h-[720px] w-full max-w-[560px]">{children}</div>
    </div>
  );
}
