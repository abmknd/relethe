/**
 * message-02 — GENERATED from Figma node 671:315. Do not edit.
 *
 * WRONG GLYPH until 2026-12-04. The entry carried nodeId 671:331, which Figma reports as `message-add-01`, so the generated file drew a message bubble with a PLUS. Caught by comparing committed path data against both nodes: 671:315 is the three-dot bubble, 671:331 the plus. Repointed at 671:315 and re-exported.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function Message02Icon({ size = 16, strokeWidth, className }: {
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
      <path d="M14.64 8.65993C14.4572 11.4882 12.2359 13.741 9.44723 13.9264C8.49584 13.9896 7.50254 13.9895 6.55309 13.9264C6.22614 13.9046 5.86976 13.8266 5.56283 13.7002C5.22134 13.5596 5.05056 13.4892 4.96379 13.4999C4.87701 13.5106 4.7511 13.6034 4.49928 13.7891C4.05529 14.1165 3.49594 14.3517 2.66645 14.3315C2.247 14.3213 2.03728 14.3162 1.94339 14.1561C1.8495 13.996 1.96644 13.7744 2.2003 13.3312C2.52466 12.7166 2.73017 12.0129 2.41877 11.4491C1.88245 10.6438 1.42689 9.69001 1.36032 8.65993C1.32455 8.10647 1.32455 7.5333 1.36032 6.97983C1.5431 4.1516 3.76442 1.89877 6.55309 1.7134C7.50254 1.65029 8.49584 1.65016 9.44723 1.7134C12.2359 1.89877 14.4572 4.1516 14.64 6.97983C14.6758 7.5333 14.6758 8.10647 14.64 8.65993Z" strokeLinejoin="round" stroke="currentColor"/>
      <path d="M7.99717 8H8.00315M10.6608 8H10.6668M5.3335 8H5.33948" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
Message02Icon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
Message02Icon.weight = 1;
