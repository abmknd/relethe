/**
 * play — GENERATED from Figma node 671:1775. Do not edit.
 *
 * Centred in `Video Media`'s glass play-button. Listed at its `elements` node, as `share-05` and `approximately-equal-circle` already are. Provenance corrected 2026-12-04 from scripts/icons.figma-index.json: the recorded nodeId was not this icon's 16px/Neutral symbol. Artwork NOT yet re-exported from the corrected node.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function PlayIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2.5 -2.5 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M6.18383 8.85738C8.41111 7.59202 9.52476 6.95934 9.76039 6.06398C9.85765 5.69441 9.85765 5.30559 9.76039 4.93602C9.52476 4.04066 8.41111 3.40798 6.18383 2.14262C4.0307 0.919383 2.95413 0.307766 2.08656 0.553614C1.72787 0.655256 1.40106 0.848298 1.1375 1.11421C0.5 1.7574 0.5 3.00493 0.5 5.5C0.5 7.99507 0.5 9.2426 1.1375 9.88579C1.40106 10.1517 1.72787 10.3447 2.08656 10.4464C2.95413 10.6922 4.0307 10.0806 6.18383 8.85738Z" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
PlayIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
PlayIcon.weight = 1;
