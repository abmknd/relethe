/**
 * tongue — GENERATED from Figma node 694:64970. Do not edit.
 *
 * `Sidebar` Type=settings 1323:50315 / Account. The file MIRRORS it: the layer carries `rotate(-180) scaleX(-1)`, which composes to a vertical flip, so the same transform is applied here and the path data stays byte-identical to the export.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function TongueIcon({ size = 20, strokeWidth, className }: {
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
        <circle cx="8.83333" cy="8.83333" r="8.33333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <path d="M5.50748 11.3333H5.5M12.1667 11.3333H12.1592" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <path d="M5.5 7.16667C6.2601 6.15463 7.47028 5.5 8.83333 5.5C10.1964 5.5 11.4066 6.15463 12.1667 7.16667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
        <path d="M7.16667 5.5V4.25C7.16667 3.32952 7.91286 2.58333 8.83333 2.58333C9.75381 2.58333 10.5 3.32952 10.5 4.25V5.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      </g>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
TongueIcon.grid = 20;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
TongueIcon.weight = 1;
