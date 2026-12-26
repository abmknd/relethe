/**
 * mic-on — GENERATED from Figma node owner export. Do not edit.
 *
 * A mic that is on, in any call. Exported by hand by the owner, 2026-12-26.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function MicOnIcon({ size = 32, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M22.6663 14.665V9.33171C22.6663 5.64981 19.6816 2.66504 15.9997 2.66504C12.3178 2.66504 9.33301 5.64981 9.33301 9.33171V14.665C9.33301 18.3469 12.3178 21.3317 15.9997 21.3317C19.6816 21.3317 22.6663 18.3469 22.6663 14.665Z" stroke="currentColor"/>
      <path d="M26.6663 14.665C26.6663 20.5561 21.8907 25.3317 15.9997 25.3317M15.9997 25.3317C10.1086 25.3317 5.33301 20.5561 5.33301 14.665M15.9997 25.3317V29.3317M15.9997 29.3317H19.9997M15.9997 29.3317H11.9997" strokeLinecap="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
MicOnIcon.grid = 32;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
MicOnIcon.weight = 1;
