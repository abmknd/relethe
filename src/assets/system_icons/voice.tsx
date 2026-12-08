/**
 * voice — GENERATED from Figma node 671:1752. Do not edit.
 *
 * `settings / availability` 1313:44097 — MEETING FORMAT / "Voice call". A waveform, not a handset.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function VoiceIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M8.0013 14.3321C5.01574 14.3321 3.52296 14.3321 2.59546 13.4046C1.66797 12.4771 1.66797 10.9843 1.66797 7.99874C1.66797 5.01318 1.66797 3.5204 2.59546 2.5929C3.52296 1.66541 5.01574 1.66541 8.0013 1.66541C10.9869 1.66541 12.4796 1.66541 13.4071 2.5929C14.3346 3.5204 14.3346 5.01318 14.3346 7.99874C14.3346 10.9843 14.3346 12.4771 13.4071 13.4046C12.4796 14.3321 10.9869 14.3321 8.0013 14.3321Z" stroke="currentColor"/>
      <path d="M8 5.33203V10.6654" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M6 6.66541V9.33207" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M4 7.33203V8.66536" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M10 6.66541V9.33207" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M12 7.33203V8.66536" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
VoiceIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
VoiceIcon.weight = 1;
