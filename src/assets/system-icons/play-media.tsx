/**
 * play-media — GENERATED from Figma node 671:1777. Do not edit.
 *
 * Video controls, play: the filled triangle on the 12 grid. Named apart from `play`, the 16px library glyph the centre button uses. Exported by hand by the owner, 2026-12-14, on the media button's 12px glyph grid.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function PlayMediaIcon({ size = 12, strokeWidth, className }: {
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
      <path d="M9.44529 6.42299C9.26857 7.0945 8.43334 7.56901 6.76287 8.51804C5.14802 9.43546 4.3406 9.89418 3.68992 9.70979C3.4209 9.63356 3.1758 9.48878 2.97812 9.28934C2.5 8.80695 2.5 7.8713 2.5 6C2.5 4.1287 2.5 3.19305 2.97812 2.71066C3.1758 2.51122 3.4209 2.36644 3.68992 2.29021C4.3406 2.10582 5.14802 2.56454 6.76287 3.48196C8.43333 4.43098 9.26857 4.9055 9.44529 5.57701C9.51824 5.85419 9.51824 6.14581 9.44529 6.42299Z" fill="currentColor" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
PlayMediaIcon.grid = 12;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
PlayMediaIcon.weight = 1;
