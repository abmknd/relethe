/**
 * x-twitter — GENERATED from Figma node 1291:25891. Do not edit.
 *
 * `profile / setting` 1258:23425 — a social link on the edit-profile modal.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function XTwitterIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M2 14L7.032 8.968M7.032 8.968L2 2H5.33333L8.968 7.032M7.032 8.968L10.6667 14H14L8.968 7.032M14 2L8.968 7.032" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
XTwitterIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
XTwitterIcon.weight = 1;
