/**
 * molecules — GENERATED from Figma node 694:40678. Do not edit.
 *
 * `Sidebar` Type=synthesizer 1334:39859 / Synthesizer, the selected row. THE FILE FLIPS IT: the layer carries `rotate(-180) scaleX(-1)`, which composes to a vertical mirror, so the same transform is applied here in the SVG and the path data stays byte-identical to the export.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function MoleculesIcon({ size = 20, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-1.1667 -1.1667 20 20"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <g transform="translate(0 17.6667) scale(1 -1)">
        <circle cx="8.83333" cy="8" r="3.33333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <circle cx="8.83333" cy="15.5" r="1.66667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <circle cx="2.16667" cy="2.16667" r="1.66667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <circle cx="15.5" cy="2.16667" r="1.66667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <path d="M8.83333 11.3333V13.8333M14.25 3.41667L11.3333 5.5M3.41667 3.41667L6.33333 5.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      </g>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
MoleculesIcon.grid = 20;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
MoleculesIcon.weight = 1;
