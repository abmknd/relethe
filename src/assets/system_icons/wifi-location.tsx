/**
 * wifi-location — GENERATED from Figma node 671:2446. Do not edit.
 *
 * The ECHO action's glyph — `action-icon` 1054:5152 Type=echo — a location pin under two signal arcs. REPLACES `keyframes-double`, which Type=echo drew when the component was first read and does not draw now. Exported by hand from Status=default 1054:5125, so it is stroke-only; Status=active 1054:5135 is the same three paths in `icons/success/default` with a fill on the pin, which is a state rather than a second icon. NAME NOT CONFIRMED against the Figma layer: the export carries the instance's name, not the glyph's, and `wifi-location` is the library entry whose drawing this matches. If the layer says otherwise, rename here and re-run.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function WifiLocationIcon({ size = 16, strokeWidth, className }: {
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
      <path d="M14.6663 8.00126C14.6663 4.31936 11.6816 1.33459 7.99967 1.33459C4.31778 1.33459 1.33301 4.31936 1.33301 8.00126" strokeLinecap="round" stroke="currentColor"/>
      <path d="M10.5 10.0833C10.5 7.55273 9.38071 5.50128 8 5.50128C6.61929 5.50128 5.5 7.55273 5.5 10.0833C5.5 12.6139 8 14.6653 8 14.6653C8 14.6653 10.5 12.6139 10.5 10.0833Z" stroke="currentColor"/>
      <path d="M12.4995 8C12.4995 5.51458 10.4847 3.49976 7.99927 3.49976C5.51385 3.49976 3.49902 5.51458 3.49902 8" strokeLinecap="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
WifiLocationIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
WifiLocationIcon.weight = 1;
