import { iconStroke } from '../components/landing/primitives';

/**
 * VERIFIED BADGE — Figma `Verified Badge` 1101:16847.
 *
 * IT IS THREE COLOURS, AND WE SHIPPED IT AS ONE. That is what was wrong with
 * it: the badge was rendered through the generic `Icon`, which paints a glyph
 * in `currentColor` and nothing else, so the whole mark came out as a hollow
 * yellow outline with a yellow tick. The file draws:
 *
 *     rosette fill     #FFDD00   Yellow 600   icons/secondary/default
 *     rosette stroke   #0000F2   Blue 600     icons/primary/default
 *     tick stroke      #0000B8   Blue 700     icons/primary/default-hover
 *
 * A yellow seal with a BLUE edge and a DARKER BLUE tick. Read off the export
 * of `checkmark-badge-02` 1101:16813 inside the badge, where the vector group
 * carries a fill path and a stroke path over the same outline, then the tick.
 *
 * So this is not a tinted icon and it cannot go through `Icon`: a multi-paint
 * mark needs its paints named per path. It is its own module for that reason,
 * rather than a flag on `Icon`, which exists precisely so that no caller sets
 * a colour.
 *
 * THE GEOMETRY IS THE LIBRARY'S, NOT DRAWN HERE. Both `d` strings are the
 * verbatim export of that node and are byte-identical to the two paths in
 * `src/assets/system-icons/checkmark-badge-02.tsx`; the viewBox is that file's
 * too, so the mark sits on the same grid at the same optical size. Only the
 * paints differ, and all three are tokens.
 *
 * `SIze` IS AN AXIS AND THE DEFAULT IS NOT THE ONLY ONE PLACED. xs 16
 * (1101:16846), sm 24 (1101:16875), md 32 (1101:16848). A post's header takes
 * xs; `profile / others` 1241:55512 takes sm.
 *
 * `Type=star` (1101:16853 / 16877 / 16903) is the other axis. No frame in the
 * app places one, so it waits for a screen that asks.
 */

/** The rosette outline. Verbatim from the export; carries fill AND stroke. */
const ROSETTE =
  'M11.827 11.8333H11.8333M11.827 11.8333C11.4119 12.245 10.6595 12.1425 10.132 12.1425C9.48434 12.1425 ' +
  '9.17248 12.2691 8.71029 12.7313C8.31673 13.1249 7.78915 13.8333 7.16668 13.8333C6.5442 13.8333 6.01662 ' +
  '13.1249 5.62305 12.7313C5.16086 12.2691 4.84899 12.1425 4.20138 12.1425C3.67379 12.1425 2.92146 12.245 ' +
  '2.50633 11.8333C2.08787 11.4184 2.19085 10.6629 2.19085 10.1319C2.19085 9.46094 2.0441 9.15239 1.56625 ' +
  '8.67456C0.855425 7.96374 0.500011 7.6083 0.5 7.16665C0.500006 6.72501 0.855416 6.3696 1.56624 ' +
  '5.65878C1.9928 5.23221 2.19085 4.80952 2.19085 4.20137C2.19085 3.67377 2.08833 2.92143 2.5 ' +
  '2.5063C2.91495 2.08786 3.6704 2.19084 4.20139 2.19084C4.80952 2.19084 5.23221 1.9928 5.65877 ' +
  '1.56625C6.3696 0.855415 6.72501 0.5 7.16667 0.5C7.60832 0.5 7.96374 0.855415 8.67457 1.56625C9.10103 ' +
  '1.99271 9.52364 2.19084 10.1319 2.19084C10.6596 2.19084 11.4119 2.08831 11.827 2.5C12.2455 2.91495 ' +
  '12.1425 3.67039 12.1425 4.20137C12.1425 4.87239 12.2892 5.18092 12.7671 5.65878C13.4779 6.3696 13.8333 ' +
  '6.72501 13.8333 7.16665C13.8333 7.6083 13.4779 7.96374 12.7671 8.67456C12.2892 9.15238 12.1425 9.46095 ' +
  '12.1425 10.1319C12.1425 10.6629 12.2455 11.4184 11.827 11.8333Z';

/** The tick. Verbatim from the export. */
const TICK = 'M5.16667 7.7619L6.36667 8.83333L9.16667 5.5';

const BADGE_SIZE = { xs: 16, sm: 24, md: 32 } as const;

export function VerifiedBadge({
  label = 'Verified',
  size = 'xs',
}: {
  label?: string;
  size?: keyof typeof BADGE_SIZE;
}) {
  const px = BADGE_SIZE[size];
  // Drawn on a 16 grid at weight 1, like every other library icon, so the
  // stroke thins as the mark grows instead of scaling with it.
  const sw = iconStroke(px, 16, 1);
  return (
    <span className="flex shrink-0 items-center">
      <svg
        width={px}
        height={px}
        viewBox="-0.8334 -0.8334 16 16"
        fill="none"
        role="img"
        aria-label={label}
      >
        <path
          d={ROSETTE}
          fill="var(--icons-secondary-default)"
          stroke="var(--icons-primary-default)"
          strokeWidth={sw}
        />
        <path
          d={TICK}
          stroke="var(--icons-primary-default-hover)"
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
