/**
 * mic-02 — GENERATED from Figma node 679:44604. Do not edit.
 *
 * `synthesizer / synthesizer` Prompt Bar — the voice control in the "In your own words..." field.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function Mic02Icon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2.1667 -0.8334 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M9.16667 6.5V3.83333C9.16667 1.99238 7.67428 0.5 5.83333 0.5C3.99238 0.5 2.5 1.99238 2.5 3.83333V6.5C2.5 8.34095 3.99238 9.83333 5.83333 9.83333C7.67428 9.83333 9.16667 8.34095 9.16667 6.5Z" stroke="currentColor"/>
      <path d="M11.1667 6.5C11.1667 9.44552 8.77885 11.8333 5.83333 11.8333M5.83333 11.8333C2.88782 11.8333 0.5 9.44552 0.5 6.5M5.83333 11.8333V13.8333M5.83333 13.8333H7.83333M5.83333 13.8333H3.83333" strokeLinecap="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
Mic02Icon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
Mic02Icon.weight = 1;
