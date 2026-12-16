/**
 * notification-circle — GENERATED from Figma node 694:1762. Do not edit.
 *
 * `Sidebar` Type=settings 1258:22769 / Notifications row. The 20px draw, because every Sidebar is Nav Item `lg`.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function NotificationCircleIcon({ size = 20, strokeWidth, className }: {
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
      <path d="M17.1667 3.41667C17.1667 5.0275 15.8608 6.33333 14.25 6.33333C12.6392 6.33333 11.3333 5.0275 11.3333 3.41667C11.3333 1.80584 12.6392 0.5 14.25 0.5C15.8608 0.5 17.1667 1.80584 17.1667 3.41667Z" stroke="currentColor"/>
      <path d="M17.1255 8C17.1527 8.27409 17.1667 8.55208 17.1667 8.83333C17.1667 13.4357 13.4357 17.1667 8.83333 17.1667C4.23096 17.1667 0.5 13.4357 0.5 8.83333C0.5 4.23096 4.23096 0.5 8.83333 0.5C9.11458 0.5 9.39258 0.513933 9.66667 0.541146" strokeLinecap="round" stroke="currentColor"/>
      <path d="M5.5 7.16667H8.83333" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M5.5 11.3333H12.1667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
NotificationCircleIcon.grid = 20;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
NotificationCircleIcon.weight = 1;
