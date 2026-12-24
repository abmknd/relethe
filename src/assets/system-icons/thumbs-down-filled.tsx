/**
 * thumbs-down-filled — GENERATED from Figma node 671:210. Do not edit.
 *
 * STAND-IN, like thumbs-down, and drawn from it: the hand and the cuff filled, with a 1px gap at the wrist where the line was. Replace both together.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function ThumbsDownFilledIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M12.3333 1.3333H13.3333a1.3333 1.3333 0 0 1 1.3333 1.3333v5.3333a1.3333 1.3333 0 0 1 -1.3333 1.3333H12.3333Z" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 12.08 6.6667 9.3333H2.78a1.3333 1.3333 0 0 1 -1.28 -1.7067l1.5533 -5.3333A1.3333 1.3333 0 0 1 4.3333 1.3333H10.3V10.0733L8 14.6667a2.0867 2.0867 0 0 1 -2 -2.5867Z" fill="currentColor" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
ThumbsDownFilledIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
ThumbsDownFilledIcon.weight = 1;
