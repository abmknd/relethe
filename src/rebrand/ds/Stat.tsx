import type { ReactNode } from 'react';
import { BODY_5A, BODY_6, TITLE_2, TITLE_5, TITLE_6 } from './type';

/**
 * THE ANALYTICS KIT — the pieces `home / insights` 1001:4623 is made of.
 *
 * These are not Figma components. The insights page draws its own sections
 * rather than placing library instances, so there is no node to point at for a
 * `MetricCard`; what there is, is four of them side by side with identical
 * geometry. Each piece here is read off the first instance of its shape and
 * carries that node id.
 *
 * THE THREE GLYPHS ON THIS PAGE ARE NOT LIBRARY ICONS. `trend-icon` and
 * `karma-icon` export as bare filled paths with no `<g id="elements">`, which
 * is the importer's test for a library symbol, and it rejects them. They are
 * shapes the designer drew on the page: two rounded triangles and a
 * four-pointed sparkle. So they live here rather than in
 * `src/assets/system_icons`, whose `index.ts` is generated from the manifest
 * and would orphan a hand-written file.
 *
 * The `d` strings below are COPIED VERBATIM from Figma's own SVG export of
 * nodes 1012:2987, 1012:2993 and 1019:3366. Nothing about them is authored
 * here — that is the whole point of exporting rather than drawing. Their fills
 * were `#00920C`, `#FF0004` and `#0000F2`, which are `text/success/deep`,
 * `text/error/default` and `text/default/highlight-blue`; they are
 * `currentColor` here so the caller sets the token, as every other icon does.
 */

function Glyph({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** `trend-icon` 1012:2987 — the rising triangle. */
const TREND_UP =
  'M7.14251 3.42916C7.53091 2.78182 8.46909 2.78182 8.85749 3.42915L13.0913 10.4855C13.4912 11.152 13.0111 12 12.2338 12H3.76619C2.9889 12 2.50878 11.152 2.9087 10.4855L7.14251 3.42916Z';
/** `trend-icon` 1012:2993, inside `trend-badge-neg` 1004:4060 — the falling one. */
const TREND_DOWN =
  'M7.14251 12.5708C7.53091 13.2182 8.46909 13.2182 8.85749 12.5708L13.0913 5.5145C13.4912 4.84797 13.0111 4 12.2338 4H3.76619C2.9889 4 2.50878 4.84797 2.9087 5.5145L7.14251 12.5708Z';
/** `karma-icon` 1019:3366 — the four-pointed sparkle in `karma-balance`. */
const KARMA =
  'M7.99987 2C7.99987 2 8.85321 4.69555 10.0788 5.9211C11.3043 7.14665 13.9999 8 13.9999 8C13.9999 8 11.3043 8.85334 10.0788 10.0789C8.85321 11.3044 7.99987 14 7.99987 14C7.99987 14 7.14652 11.3044 5.92097 10.0789C4.69542 8.85334 1.99987 8 1.99987 8C1.99987 8 4.69542 7.14665 5.92097 5.9211C7.14652 4.69555 7.99987 2 7.99987 2Z';

export function KarmaGlyph({ size = 16 }: { size?: number }) {
  return <Glyph d={KARMA} size={size} />;
}

/**
 * TREND BADGE — `trend-badge` 1004:4044 and `trend-badge-neg` 1004:4060.
 *
 * `py-2` on a 4 radius with a 1px gap, which is not a typo: Figma's gap on this
 * row really is `gap-px`, and at 16px the triangle already carries its own
 * optical margin.
 *
 * The two variants differ in GLYPH AND INK ONLY. There is no fill behind either
 * one, so "badge" names the shape it would have, not one it has.
 */
export function TrendBadge({ delta, down = false }: { delta: string; down?: boolean }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-start gap-px rounded-[4px] py-[2px] ' + TITLE_6 + ' ' +
        (down ? 'text-[var(--text-error-default)]' : 'text-[var(--text-success-deep)]')
      }
      data-node={down ? '1004:4060' : '1004:4044'}
    >
      <Glyph d={down ? TREND_DOWN : TREND_UP} />
      {delta}
    </span>
  );
}

/**
 * SECTION — `section-profile-overview` 1004:4034 and its three siblings.
 *
 * `p-20` with a 16 gap, and a rule along the bottom. THE RULE IS INSIDE THE
 * 244: the next section starts at y=244 and the content measures 20 + 20 + 16 +
 * 168 + 20 = 244 exactly, so a real `border-b` would make it 245. Inset
 * box-shadow, per the stroke rule in `index.ts`.
 *
 * `last` drops the rule, because the four sections sit in one rounded card and
 * the bottom one would draw its line over the card's own edge.
 */
export function Section({
  title,
  meta,
  note,
  action,
  last = false,
  children,
}: {
  title: string;
  /** The right-hand note — "Last 30 days", "Past 8 weeks". */
  meta?: string;
  /**
   * The SECOND LINE of the header, on `section-signal-strength` 1004:4105.
   *
   * It belongs to the header and not to the body, which is the whole reason it
   * is a prop rather than a child. `section-header` is 40 tall there against 20
   * everywhere else — 20 + 4 + 16 — and the gap below it grows from 16 to 20.
   * Passing it as a child instead puts a third 16 gap in the stack and makes
   * the section 276 where the frame says 268, which is exactly what the first
   * version of this did and what the browser caught.
   */
  note?: string;
  /** Or a control, where the frame places a `Button Text` instead. */
  action?: ReactNode;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={
        'flex w-full flex-col items-start p-[20px] ' +
        (note ? 'gap-[20px] ' : 'gap-[16px] ') +
        (last ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
      }
      data-node="1004:4034"
    >
      <div className="flex w-full flex-col gap-[4px]">
        <div className="flex w-full items-center justify-between">
          <h2 className={'text-[var(--text-default-heading)] ' + TITLE_2}>{title}</h2>
          {meta && <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_5A}>{meta}</span>}
          {action}
        </div>
        {note && <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_6}>{note}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * METRIC CARD — `metric-card-views` 1004:4039.
 *
 * `px-12 py-16` with a 10 gap on a 12 radius, a 1px ring, and `flex-1` with a
 * 124 floor — the row is `flex-wrap gap-12`, so two land per 384 and the rest
 * wrap. The 186 in the frame is what that arithmetic produces, not a width the
 * card carries.
 *
 * 16 + 16 + 10 + 20 + 16 = 78, which is the frame's height with NO border in
 * it, so the ring is inset and not a `border`.
 */
export function MetricCard({ label, value, trend }: { label: string; value: string; trend?: ReactNode }) {
  return (
    <div
      className={
        'flex min-w-[124px] flex-1 flex-col items-start gap-[10px] rounded-[12px] bg-[var(--surface-neutral-default)] ' +
        'px-[12px] py-[16px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
      }
      data-node="1004:4039"
    >
      <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>{label}</span>
      <span className="flex items-start gap-[6px]">
        <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>{value}</span>
        {trend}
      </span>
    </div>
  );
}

/**
 * STAT TILE — `stat-tile-meetings` 1004:4068.
 *
 * The yellow one. `p-14` with a 6 gap on a 10 radius over
 * `surface/secondary/subtle-hover`, which is the only place in the app that
 * token appears as a resting fill rather than a hover.
 *
 * `badge` is the `trend` frame in `tile-header` 1012:3211. EVERY ONE OF THEM IS
 * `hidden="true"` in the file — six tiles across two sections, all with a badge
 * drawn and all switched off. They are not rendered, and the prop exists so the
 * day one is switched back on there is a place for it.
 */
export function StatTile({ value, label, badge }: { value: string; label: string; badge?: ReactNode }) {
  return (
    <div
      className="flex min-w-[100px] flex-1 flex-col items-start gap-[6px] rounded-[10px] bg-[var(--surface-secondary-subtle-hover)] p-[14px]"
      data-node="1004:4068"
    >
      <div className="flex w-full items-center justify-between">
        <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>{value}</span>
        {badge}
      </div>
      {/* `whitespace-nowrap`, as the frame has it. "Invite Acceptance" measures
          94 inside a 120 tile with 28 of padding, so it overruns its 92 by two
          pixels and Figma lets it. Allowed to wrap it is 86 tall, not 70, and
          the section goes 328 against the frame's 312. */}
      <span className={'whitespace-nowrap text-[var(--text-default-subtle)] ' + BODY_6}>{label}</span>
    </div>
  );
}

/**
 * COLUMN CHART — `chart-bars` 1004:4079.
 *
 * Eight columns, `items-end` so they grow off a shared baseline, each `flex-1`
 * with a 4 gap between bar and label. The bar heights are the designer's own
 * numbers in pixels against a 72 ceiling; `value` is that pixel height rather
 * than a percentage, because scaling it would move W4 and W8 off the marks the
 * frame puts them on.
 *
 * TWO OF THE EIGHT ARE BLUE and the rest are `surface/primary/subtle`. The blue
 * ones are W4 and W8, the two tallest: the chart highlights its peaks, it does
 * not highlight "now".
 */
export function ColumnChart({
  title,
  bars,
}: {
  title: string;
  bars: { label: string; h: number; lit?: boolean }[];
}) {
  return (
    <div className="flex w-full flex-col gap-[10px] rounded-[12px] bg-[var(--surface-neutral-subtle)] p-[16px]" data-node="1004:4077">
      <span className={'text-[var(--text-default-subtle)] ' + BODY_6}>{title}</span>
      <div className="flex h-[92px] w-full items-end gap-[8px]" data-node="1004:4079">
        {bars.map((b) => (
          <div key={b.label} className="flex min-w-px flex-1 flex-col items-center gap-[4px]">
            <div
              className={
                'w-full shrink-0 rounded-[4px] ' +
                (b.lit ? 'bg-[var(--surface-primary-default-focus)]' : 'bg-[var(--surface-primary-subtle)]')
              }
              style={{ height: b.h }}
            />
            <span className={'text-[var(--text-default-placeholder)] ' + BODY_6}>{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * METER ROW — `interest-row-1` 1007:2978.
 *
 * A fixed 160 chip, a meter, and a 56 right-aligned percentage on a 12 gap.
 *
 * THE METER IS THIRTY SEPARATE BARS, not one bar with a width. Each is
 * `flex-1 max-w-4` inside a `gap-2` row, and the fill is carried by how many of
 * them are blue — 90% is 27 of 30. A continuous bar would be simpler and would
 * not look like this at any width.
 *
 * The chip's fill is `border/primary/subtle`, a BORDER token used as a paint.
 * It resolves to the same `#f2f2fe` as `surface/primary/subtle`, so this is
 * cosmetically invisible and recorded rather than corrected.
 */
const METER_SEGMENTS = 30;

export function MeterRow({ label, pct }: { label: string; pct: number }) {
  const lit = Math.round((pct / 100) * METER_SEGMENTS);
  return (
    <div className="flex w-full items-center gap-[12px]" data-node="1007:2978">
      <span
        className={
          'flex w-[160px] shrink-0 items-start overflow-hidden rounded-[6px] bg-[var(--border-primary-subtle)] ' +
          'px-[10px] py-[4px] text-[var(--text-default-heading)] ' + TITLE_5
        }
      >
        <span className="min-w-px flex-1 truncate">{label}</span>
      </span>
      <span className="flex h-[6px] min-w-px flex-1 items-center gap-[2px]">
        {Array.from({ length: METER_SEGMENTS }, (_, i) => (
          <span
            key={i}
            className={
              'h-[6px] max-w-[4px] min-w-px flex-1 rounded-[100px] ' +
              (i < lit ? 'bg-[var(--surface-primary-default-focus)]' : 'bg-[var(--surface-primary-subtle)]')
            }
          />
        ))}
      </span>
      <span className={'w-[56px] shrink-0 text-right text-[var(--text-default-subtle)] ' + BODY_5A}>{pct}%</span>
    </div>
  );
}
