/**
 * smile — GENERATED from Figma node 671:2151. Do not edit.
 *
 * `home / compose-reply` 1071:16541 and `synthesizer / subscription` 1545:51381. The file holds it twice, Neutral and Primary; the paths are identical to 0.001 and one component serves both.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function SmileIcon({ size = 16, strokeWidth, className }: {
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
      <circle cx="7.99967" cy="7.9987" r="6.66667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M5.33301 9.99854C5.94109 10.8082 6.90923 11.3319 7.99967 11.3319C9.09012 11.3319 10.0583 10.8082 10.6663 9.99854" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M5.33899 5.99854L5.33301 5.99854M10.6663 5.99853L10.6604 5.99853" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
SmileIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
SmileIcon.weight = 1;
