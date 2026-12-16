/**
 * arrow-left-02-round — GENERATED from Figma node 644:13876. Do not edit.
 *
 * `modal-bar`s back arrow. HIDDEN on all six settings frames and on the modals; exported because the component places it and a back control is the obvious next state.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function ArrowLeft02RoundIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M2.6665 8L13.3332 8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M5.99981 11.3337C5.99981 11.3337 2.66651 8.8787 2.6665 8.0003C2.6665 7.1219 5.99984 4.66699 5.99984 4.66699" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
ArrowLeft02RoundIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
ArrowLeft02RoundIcon.weight = 1;
