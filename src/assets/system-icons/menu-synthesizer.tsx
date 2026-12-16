/**
 * menu-synthesizer — GENERATED from Figma node 1124:13078. Do not edit.
 *
 * Synthesizer, in the Profile Menu dropdown. LIBRARY NAME UNRESOLVED; `elements` is 667:22162. Figma draws it rotated 180 and flipped on X, which is a net vertical flip — applied at the call site, not baked in, per the repo rule that a mirror belongs to the usage.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function MenuSynthesizerIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.8334 -0.8334 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="7.16667" cy="6.5" r="2.66667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <circle cx="7.16667" cy="12.5" r="1.33333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <circle cx="1.83333" cy="1.83333" r="1.33333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <circle cx="12.5" cy="1.83333" r="1.33333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M7.16667 9.16667V11.1667M11.5 2.83333L9.16667 4.5M2.83333 2.83333L5.16667 4.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
MenuSynthesizerIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
MenuSynthesizerIcon.weight = 1;
