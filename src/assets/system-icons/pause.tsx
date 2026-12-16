/**
 * pause — GENERATED from Figma node 671:1776. Do not edit.
 *
 * Video controls, pause. Exported by hand by the owner, 2026-12-14, on the media button's 12px glyph grid.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function PauseIcon({ size = 12, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M2 3.49902C2 2.79192 2 2.43836 2.21967 2.21869C2.43934 1.99902 2.79289 1.99902 3.5 1.99902C4.20711 1.99902 4.56066 1.99902 4.78033 2.21869C5 2.43836 5 2.79192 5 3.49902L5 8.49902C5 9.20613 5 9.55968 4.78033 9.77935C4.56066 9.99902 4.20711 9.99902 3.5 9.99902C2.79289 9.99902 2.43934 9.99902 2.21967 9.77935C2 9.55968 2 9.20613 2 8.49902L2 3.49902Z" fill="currentColor"/>
      <path d="M7 3.49902C7 2.79192 7 2.43836 7.21967 2.21869C7.43934 1.99902 7.79289 1.99902 8.5 1.99902C9.20711 1.99902 9.56066 1.99902 9.78033 2.21869C10 2.43836 10 2.79192 10 3.49902L10 8.49902C10 9.20613 10 9.55968 9.78033 9.77935C9.56066 9.99902 9.20711 9.99902 8.5 9.99902C7.79289 9.99902 7.43934 9.99902 7.21967 9.77935C7 9.55968 7 9.20613 7 8.49902L7 3.49902Z" fill="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
PauseIcon.grid = 12;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
PauseIcon.weight = 1;
