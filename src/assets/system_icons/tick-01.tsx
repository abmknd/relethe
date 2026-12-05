/**
 * tick-01 — GENERATED from Figma node 671:459. Do not edit.
 *
 * The 12px mark inside a BOOKED availability Badge Text on `matches / upcoming` (I1101:15960;1094:12945). A different glyph from tick-02 (671:457), which is the Check's mark. Figma description: accept, tick, done.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function Tick01Icon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2.8332 -3.8333 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M0.5 5.50014C0.5 5.50014 1.5 5.50014 2.83333 7.83347C2.83333 7.83347 6.53922 1.72236 9.83333 0.500136" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
Tick01Icon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
Tick01Icon.weight = 1;
