/**
 * moon — GENERATED from Figma node 679:24505. Do not edit.
 *
 * The notifications page — the "Quiet hours" row in the Pause panel.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function MoonIcon({ size = 20, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.5 -0.5 20 20"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="Vector" stroke="currentColor"/>
      <path d="Vector_2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="Vector_3" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="Ellipse 1593" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
MoonIcon.grid = 20;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
MoonIcon.weight = 1;
