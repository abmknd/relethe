/**
 * raise-hand — GENERATED from Figma node 0:0. Do not edit.
 *
 * STAND-IN, Lucide (ISC) scaled to the 16 grid. Raise your hand, in a salon. Replace with the library's own.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function RaiseHandIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M12 7.333V4a1.333 1.333 0 0 0-2.667 0M9.333 6.667V2.667a1.333 1.333 0 0 0-2.667 0V4M6.667 7V4A1.333 1.333 0 0 0 4 4v5.333" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 5.333a1.333 1.333 0 1 1 2.667 0v4a5.333 5.333 0 0 1-5.334 5.334H8c-1.867 0-3-.574-3.993-1.56l-2.4-2.4a1.333 1.333 0 0 1 1.886-1.88L4.667 10" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
RaiseHandIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
RaiseHandIcon.weight = 1;
