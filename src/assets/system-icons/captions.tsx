/**
 * captions — GENERATED from Figma node 0:0. Do not edit.
 *
 * STAND-IN, Lucide (ISC) scaled to the 16 grid. Captions, in a salon. Replace with the library's own.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function CaptionsIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M3.333 3.333h9.334a1.333 1.333 0 0 1 1.333 1.334v6.666a1.333 1.333 0 0 1-1.333 1.334H3.333A1.333 1.333 0 0 1 2 11.333V4.667a1.333 1.333 0 0 1 1.333-1.334Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4.667 10h2.666M10 10h1.333M4.667 7.333H6M8.667 7.333h2.666" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
CaptionsIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
CaptionsIcon.weight = 1;
