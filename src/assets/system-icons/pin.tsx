/**
 * pin — GENERATED from Figma node 0:0. Do not edit.
 *
 * STAND-IN, Lucide (ISC) scaled to the 16 grid. A pinned post. Replace with the library's own.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function PinIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M8 11.333v3.333M6 7.173a1.333 1.333 0 0 1 -0.74 1.193l-1.187 0.6A1.333 1.333 0 0 0 3.333 10.16V10.667a0.667 0.667 0 0 0 0.667 0.667h8a0.667 0.667 0 0 0 0.667 -0.667v-0.507a1.333 1.333 0 0 0 -0.74 -1.193l-1.187 -0.6A1.333 1.333 0 0 1 10 7.173V4.667a0.667 0.667 0 0 1 0.667 -0.667 1.333 1.333 0 0 0 0 -2.667H5.333a1.333 1.333 0 0 0 0 2.667 0.667 0.667 0 0 1 0.667 0.667z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
PinIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
PinIcon.weight = 1;
