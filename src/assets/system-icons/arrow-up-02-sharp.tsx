/**
 * arrow-up-02-sharp — GENERATED from Figma node 679:12567. Do not edit.
 *
 * `synthesizer / synthesizer` Prompt Bar — the send control in the "In your own words..." field.
 *
 * THE LIBRARY DRAWS THIS ONE SIDEWAYS. The component's own vectors are a
 * LEFT-pointing arrow — a horizontal shaft with the head at the left — and the
 * frame stands it up with a `rotate(-90) scaleX(-1)` on the layer rather than
 * in the path data. The same rotation is applied here, in the SVG, so the path
 * stays byte-identical to the export and only its orientation is ours:
 * rotating the box 90 degrees clockwise maps (x, y) to (-y, x), so the 11.5286
 * by 7.6667 drawing becomes 7.6667 by 11.5286 and is translated back into view.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function ArrowUp02SharpIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-4.1667 -2.1667 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <g transform="translate(7.66667 0) rotate(90)">
        <path d="M1.0286 3.83333L11.0286 3.83333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <path d="M3.69526 0.5L0.833333 3.36193C0.611111 3.58415 0.5 3.69526 0.5 3.83333C0.5 3.9714 0.611111 4.08252 0.833333 4.30474L3.69526 7.16667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      </g>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
ArrowUp02SharpIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
ArrowUp02SharpIcon.weight = 1;
