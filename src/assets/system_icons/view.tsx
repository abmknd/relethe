/**
 * view — GENERATED from Figma node 679:20375. Do not edit.
 *
 * `synthesizer / goals` — "View source" on a Synthesized card, and the SHOWN ON PROFILE tag.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function ViewIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.8334 -2.8334 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="Ellipse 1333" stroke="currentColor"/>
      <path d="Ellipse 1334" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
ViewIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
ViewIcon.weight = 1;
