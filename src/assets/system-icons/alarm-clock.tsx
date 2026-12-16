/**
 * alarm-clock — GENERATED from Figma node 671:536. Do not edit.
 *
 * `Compact Item` Meeting reminder on `settings / notifications`. Figma description: time, clock.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function AlarmClockIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.8334 -0.8334 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <circle cx="7.16659" cy="7.83333" r="6" strokeLinecap="round" stroke="currentColor"/>
      <path d="M2.49992 11.8333L1.16659 13.1667M11.8333 11.8333L13.1666 13.1667" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M11.8333 1.54647L12.2303 1.34797C12.7938 1.06621 13.0054 1.09846 13.4535 1.54647C13.9015 1.99447 13.9337 2.20616 13.652 2.76967L13.4535 3.16667M2.49992 1.54647L2.10292 1.34797C1.53941 1.06621 1.32772 1.09846 0.879719 1.54647C0.431715 1.99447 0.399467 2.20616 0.68122 2.76967L0.879719 3.16667" strokeLinecap="round" stroke="currentColor"/>
      <path d="M7.16659 5.5V8.16667L8.49992 9.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M7.16659 1.5V0.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M5.83325 0.5H8.49992" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
AlarmClockIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
AlarmClockIcon.weight = 1;
