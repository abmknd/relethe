/**
 * telegram — GENERATED from Figma node 644:16481. Do not edit.
 *
 * `profile / setting` 1258:23425 — a social link on the edit-profile modal. NOT `sent`, which is a plain hollow plane; this one carries the fold line.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function TelegramIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M7.99094 10.2722L10.1518 12.729C10.9525 13.6393 11.3528 14.0944 11.7718 13.9836C12.1908 13.8728 12.3345 13.2738 12.6219 12.0759L14.2159 5.4306C14.6585 3.58555 14.8798 2.66302 14.3879 2.208C13.896 1.75298 13.0433 2.0915 11.338 2.76854L3.42649 5.90966C2.0626 6.45116 1.38066 6.72191 1.33736 7.18723C1.33293 7.23482 1.33286 7.28275 1.33714 7.33036C1.37901 7.79581 2.06013 8.06884 3.42235 8.61488C4.03957 8.86229 4.34818 8.986 4.56945 9.22291C4.59433 9.24955 4.61825 9.27713 4.64117 9.3056C4.84504 9.55891 4.93204 9.89137 5.10604 10.5563L5.43167 11.8007C5.60099 12.4477 5.68564 12.7712 5.90737 12.8153C6.1291 12.8594 6.32215 12.5912 6.70825 12.0546L7.99094 10.2722ZM7.99094 10.2722L7.77907 10.0514C7.53794 9.8001 7.41738 9.67445 7.41738 9.51831C7.41738 9.36217 7.53794 9.23652 7.77907 8.98522L10.161 6.50273" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
TelegramIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
TelegramIcon.weight = 1;
