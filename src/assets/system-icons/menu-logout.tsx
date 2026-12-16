/**
 * menu-logout — GENERATED from Figma node 1124:13110. Do not edit.
 *
 * Logout, in the Profile Menu dropdown. LIBRARY NAME UNRESOLVED, same reason as menu-support; its `elements` is 667:18950. Checked against logout-03 671:1582 and it is NOT that glyph.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function MenuLogoutIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-1.5 -1.5 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M7.83333 0.563344C7.52866 0.52161 7.21702 0.5 6.9 0.5C3.36538 0.5 0.5 3.18629 0.5 6.5C0.5 9.81371 3.36538 12.5 6.9 12.5C7.21702 12.5 7.52866 12.4784 7.83333 12.4367" strokeLinecap="round" stroke="currentColor"/>
      <path d="M12.5 6.5L5.83333 6.5M12.5 6.5C12.5 6.03318 11.1705 5.16102 10.8333 4.83333M12.5 6.5C12.5 6.96682 11.1705 7.83898 10.8333 8.16667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
MenuLogoutIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
MenuLogoutIcon.weight = 1;
