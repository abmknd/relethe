/**
 * record — GENERATED from Figma node 671:1770. Do not edit.
 *
 * `settings / privacy` YOUR CALLS / Allow recording (I1328:21717;1299:43404;1278:26741).
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function RecordIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2.1666 -2.1666 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="5.83333" cy="5.83333" r="5.33333" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
RecordIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
RecordIcon.weight = 1;
