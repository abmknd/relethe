/**
 * light-mode — GENERATED from Figma node owner export. Do not edit.
 *
 * The theme switch: light. Exported by hand by the owner, 2026-12-26.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function LightModeIcon({ size = 32, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M22.6666 16.0002C22.6666 19.682 19.6818 22.6668 15.9999 22.6668C12.318 22.6668 9.33325 19.682 9.33325 16.0002C9.33325 12.3183 12.318 9.3335 15.9999 9.3335C19.6818 9.3335 22.6666 12.3183 22.6666 16.0002Z" stroke="currentColor"/>
      <path d="M16.0001 2.6665V4.6665M16.0001 27.3332V29.3332M25.4278 25.4282L24.0135 24.014M7.98576 7.98552L6.57155 6.5713M29.3334 15.9998H27.3334M4.66675 15.9998H2.66675M25.4285 6.57145L24.0142 7.98566M7.98641 24.0141L6.5722 25.4284" strokeLinecap="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
LightModeIcon.grid = 32;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
LightModeIcon.weight = 1;
