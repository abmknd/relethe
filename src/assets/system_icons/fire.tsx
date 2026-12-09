/**
 * fire — GENERATED from Figma node 1342:8615. Do not edit.
 *
 * `synthesizer / ice breakers` — the "3 / 5" written-badge in the panel bar.
 * Figma strokes it Yellow 700 directly; here the caller sets
 * `icons/secondary/default-hover`, which is that step, so the glyph stays a
 * `currentColor` draw like every other icon in the set.
 *
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function FireIcon({ size = 16, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-1.8334 -0.8334 16 16"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M7.40431 13.8333C15.5524 11.8333 10.9894 3.83333 5.44871 0.500001C4.79711 2.83333 3.81916 3.5 1.86356 5.83333C-0.725618 8.9226 0.559909 12.5 4.14504 13.8333C3.60184 13.1667 2.19996 11.7672 3.16691 9.83333C3.50024 9.16667 4.16691 8.5 3.83358 7.16667C4.48543 7.5 5.83358 7.83333 6.16691 9.5C6.71011 8.83333 7.27384 7.43333 6.75244 5.83333C10.8336 8.83333 9.16691 11.8333 7.40431 13.8333Z" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/>
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
FireIcon.grid = 16;

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
FireIcon.weight = 1;
