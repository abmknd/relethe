/**
 * customize — GENERATED from Figma node 694:42782. Do not edit.
 *
 * `Sidebar` Type=settings 1323:50315 / Preferences.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function CustomizeIcon({ size = 20, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-2 -2 20 20"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M15.5 12.5833C15.5 14.1942 14.1942 15.5 12.5833 15.5C10.9725 15.5 9.66667 14.1942 9.66667 12.5833C9.66667 10.9725 10.9725 9.66667 12.5833 9.66667C14.1942 9.66667 15.5 10.9725 15.5 12.5833Z" stroke="currentColor"/>
      <path d="M3.41667 15.5H12.5833C14.1942 15.5 15.5 14.1942 15.5 12.5833C15.5 10.9725 14.1942 9.66667 12.5833 9.66667H3.41667C1.80584 9.66667 0.5 10.9725 0.5 12.5833C0.5 14.1942 1.80584 15.5 3.41667 15.5Z" stroke="currentColor"/>
      <path d="M0.5 3.41667C0.5 5.0275 1.80584 6.33333 3.41667 6.33333C5.0275 6.33333 6.33333 5.0275 6.33333 3.41667C6.33333 1.80584 5.0275 0.5 3.41667 0.5C1.80584 0.5 0.5 1.80584 0.5 3.41667Z" stroke="currentColor"/>
      <path d="M12.5833 6.33333H3.41667C1.80584 6.33333 0.5 5.0275 0.5 3.41667C0.5 1.80584 1.80584 0.5 3.41667 0.5H12.5833C14.1942 0.5 15.5 1.80584 15.5 3.41667C15.5 5.0275 14.1942 6.33333 12.5833 6.33333Z" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
CustomizeIcon.grid = 20;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
CustomizeIcon.weight = 1;
