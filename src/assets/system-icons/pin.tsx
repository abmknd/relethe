/**
 * pin — GENERATED from Figma node owner export. Do not edit.
 *
 * Pin a post, and the badge on a pinned one. Exported by hand by the owner, 2026-12-26.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function PinIcon({ size = 32, strokeWidth, className }: {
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
      <path d="M4 28.0002L10.6667 21.3335" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M6.83812 14.322C7.97133 19.313 12.687 24.0286 17.678 25.1618C18.4685 25.3413 18.8637 25.431 19.5044 25.1714C20.1452 24.9118 20.3437 24.5944 20.7407 23.9595C21.6493 22.5067 21.92 20.9424 21.7629 19.3145C21.5494 17.1008 21.4426 15.994 21.7366 15.424C22.0306 14.8541 22.7169 14.4712 24.0896 13.7056L25.872 12.7114C27.0197 12.0713 27.5936 11.7512 27.8641 10.9983C28.1346 10.2453 27.9708 9.79222 27.6431 8.88598C26.8769 6.76673 25.2333 5.12314 23.114 4.35695C22.2078 4.02932 21.7547 3.86551 21.0018 4.13602C20.2489 4.40653 19.9288 4.98037 19.2886 6.12805L18.3169 7.87025C17.5497 9.24556 17.1662 9.93322 16.6017 10.2273C16.0373 10.5214 14.9058 10.4213 12.6429 10.2212C11.0301 10.0785 9.47615 10.3635 8.04102 11.2601C7.40617 11.6567 7.08874 11.855 6.82889 12.496C6.56904 13.1369 6.65873 13.5319 6.83812 14.322Z" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
PinIcon.grid = 32;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
PinIcon.weight = 1;
