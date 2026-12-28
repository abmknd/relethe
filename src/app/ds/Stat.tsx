import { Children, Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown01SharpIcon } from '../../assets/system-icons';
import type { AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { Tag } from './Tag';
import { useHoverTip } from './useHoverTip';
import { BLEED } from './bleed';
import { BODY_5A, BODY_5L, BODY_6B, DATA_1, DATA_1R, LABEL_6, TITLE_2, TITLE_3, TITLE_4B, TITLE_6 } from './type';

/**
 * THE ANALYTICS KIT — the pieces the Insights page is made of.
 *
 * REBUILT 2026-12-16 FROM THE OWNER'S INSIGHTS REDESIGN (`Relethe Insights
 * redesign.html`), which replaces `home / insights` 1001:4623. Names the
 * library already had keep their names and take the new drawing (`Section`,
 * `StatTile`, `MeterRow`, `TrendBadge`); `MetricCard` and
 * `ColumnChart` are gone with the sections that used them. The charts live in
 * `Charts.tsx`.
 *
 * HOW THE REDESIGN MAPS ONTO OUR TOKENS, once, so no component re-decides it:
 *
 *     ink / ink-2 / ink-3     text/default/heading / body / subtle
 *     line (Grey 200)        border/neutral/subtle   a panel's own rules
 *     Grey 100 rules         border/neutral/default  a row's hairline
 *     blue links              text/primary/default (ButtonText)
 *     delta, up / down        TrendBadge, our triangles and inks
 *     chart marks             the --data-* tokens (tokens.css)
 *     18/20 Medium titles     Title 2
 *     24 numbers              Data 1 / Data 1R
 *     12 labels and keys      Body 6B
 *     13/20 sentences         Body 5L
 *
 * PANEL EDGES. A panel carries no padding of its own; each block inside
 * carries `--px`, so a rule runs edge to edge of the card. `InsightCard` sets
 * it: 24 in the main column, 20 in the side column, 16 on a phone.
 */

// ---------------------------------------------------------------- glyphs
//
// `trend-icon` 1012:2987 / 1012:2993, COPIED VERBATIM from Figma's SVG
// export, and the insight star from the redesign. KARMA IS NOT DRAWN HERE:
// it is `KarmaMark` (ds/KarmaMark.tsx), the owner's own export.

function Glyph({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d={d} fill="currentColor" />
    </svg>
  );
}

const STAR =
  'M7.99987 2C7.99987 2 8.85321 4.69555 10.0788 5.9211C11.3043 7.14665 13.9999 8 13.9999 8C13.9999 8 11.3043 8.85334 10.0788 10.0789C8.85321 11.3044 7.99987 14 7.99987 14C7.99987 14 7.14652 11.3044 5.92097 10.0789C4.69542 8.85334 1.99987 8 1.99987 8C1.99987 8 4.69542 7.14665 5.92097 5.9211C7.14652 4.69555 7.99987 2 7.99987 2Z';

/**
 * INSIGHT STAR — the four-point star that opens a read-back: "here is what
 * the numbers above mean". It marks an INSIGHT, not karma, and is never
 * swapped for the karma mark. Takes the ink of its parent; read-backs set
 * it in `icons/primary/default` at 14.
 */
export function InsightStar({ size = 14 }: { size?: number }) {
  return <Glyph d={STAR} size={size} />;
}

const TREND_UP =
  'M7.14251 3.42916C7.53091 2.78182 8.46909 2.78182 8.85749 3.42915L13.0913 10.4855C13.4912 11.152 13.0111 12 12.2338 12H3.76619C2.9889 12 2.50878 11.152 2.9087 10.4855L7.14251 3.42916Z';
const TREND_DOWN =
  'M7.14251 12.5708C7.53091 13.2182 8.46909 13.2182 8.85749 12.5708L13.0913 5.5145C13.4912 4.84797 13.0111 4 12.2338 4H3.76619C2.9889 4 2.50878 4.84797 2.9087 5.5145L7.14251 12.5708Z';
/**
 * TREND BADGE — `trend-badge` 1004:4044 / `trend-badge-neg` 1004:4060.
 *
 * The redesign's `.delta`, in our glyph and inks: up in `text/success/deep`
 * with the rising triangle, down in `text/error/default`. `flat` is the
 * redesign's third state, a change of zero: subtle ink and no glyph.
 */
export function TrendBadge({ delta, down = false, flat = false }: { delta: string; down?: boolean; flat?: boolean }) {
  return (
    <span
      className={
        'inline-flex shrink-0 items-start gap-px whitespace-nowrap rounded-[4px] py-[2px] tabular-nums ' + TITLE_6 + ' ' +
        (flat
          ? 'text-[var(--text-default-subtle)]'
          : down ? 'text-[var(--text-error-default)]' : 'text-[var(--text-success-deep)]')
      }
      data-node={down ? '1004:4060' : '1004:4044'}
    >
      {!flat && <Glyph d={down ? TREND_DOWN : TREND_UP} />}
      {delta}
    </span>
  );
}

// ---------------------------------------------------------------- chrome


/**
 * INSIGHT CARD — a white 16-radius panel whose sections are divided by a
 * `border/neutral/subtle` rule, never by a gap. `side` sets the 20 inset of
 * the right column; a phone takes 16 either way.
 */
export function InsightCard({ side = false, children }: { side?: boolean; children: ReactNode }) {
  return (
    <section
      className={
        'relative flex w-full min-w-0 flex-col divide-y divide-[var(--border-neutral-subtle)] rounded-[16px] ' +
        'bg-[var(--surface-neutral-default)] max-[640px]:[--px:16px] ' +
        (side ? '[--px:20px]' : '[--px:24px]')
      }
    >
      {children}
    </section>
  );
}

/**
 * SECTION — one block of a card: `--px` all round, a header row of a Title 2
 * and either a Body 6B meta pinned right or a control. `note` is the sentence
 * under the header, Body 5L subtle.
 */
export function Section({
  title,
  meta,
  action,
  note,
  heading = 'h2',
  lead = false,
  children,
}: {
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  note?: ReactNode;
  /** The Patterns section is the page's title, so it is the `h1`. */
  heading?: 'h1' | 'h2';
  /**
   * The page's lead question, set as a Data 1R result at most 20 characters
   * wide, with the meta held to its first line: the Patterns section.
   */
  lead?: boolean;
  children?: ReactNode;
}) {
  const H = heading;
  return (
    <div className="relative min-w-0 p-[var(--px)]">
      {/* TITLE STACK (v20): title left, its partner far right while both fit;
          when they do not, the partner drops under the title, left-aligned. */}
      <div
        className={
          'flex flex-wrap justify-between gap-x-[12px] gap-y-[8px] [&>*]:max-w-full ' +
          (lead ? 'items-start' : 'items-center')
        }
      >
        <H className={'text-[var(--text-default-heading)] ' + (lead ? 'max-w-[20ch] ' + DATA_1R : TITLE_2)}>{title}</H>
        {meta && (
          <span className={'whitespace-nowrap text-[var(--text-default-subtle)] ' + (lead ? 'mt-[8px] ' : '') + BODY_6B}>
            {meta}
          </span>
        )}
        {action && <span className="flex">{action}</span>}
      </div>
      {note && <p className={'mt-[8px] text-[var(--text-default-subtle)] ' + BODY_5L}>{note}</p>}
      {children}
    </div>
  );
}

/**
 * INSIGHT PANEL — a right-column card: a 20-inset head (title, then a
 * control or meta), a body under a 16 gap, and an optional ruled foot that
 * pairs a short sentence with a link.
 */
export function InsightPanel({
  title,
  trailing,
  foot,
  flush = false,
  children,
}: {
  title: ReactNode;
  trailing?: ReactNode;
  /** No gap between head and body, for a body that opens on its own sub-line. */
  flush?: boolean;
  foot?: { text: ReactNode; action: ReactNode };
  children: ReactNode;
}) {
  return (
    <section className="relative flex w-full min-w-0 flex-col rounded-[16px] bg-[var(--surface-neutral-default)] [--px:20px] max-[640px]:[--px:16px]">
      <div className="flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[8px] px-[var(--px)] pt-[20px] [&>*]:max-w-full">
        <h2 className={'text-[var(--text-default-heading)] ' + TITLE_2}>{title}</h2>
        {trailing && <span className="flex">{trailing}</span>}
      </div>
      <div className={'relative px-[var(--px)] pb-[20px] ' + (flush ? 'pt-0' : 'pt-[16px]')}>{children}</div>
      {foot && (
        <div
          className={
            'flex items-center gap-[24px] border-t border-[var(--border-neutral-default)] px-[var(--px)] pb-[20px] pt-[16px] ' +
            'text-[var(--text-default-body)] ' + BODY_5L
          }
        >
          <span className="max-w-[176px]">{foot.text}</span>
          <span className="ml-auto flex">{foot.action}</span>
        </div>
      )}
    </section>
  );
}

/**
 * READ-BACK — what the section's numbers mean, in one sentence, with the
 * place to act on it. The insight star in Blue 600, a Body 5L sentence whose
 * `<b>` figures are Medium heading, and a link pinned right.
 */
export function ReadBack({ children, action, flush = false }: { children: ReactNode; action?: ReactNode; flush?: boolean }) {
  return (
    <div
      className={
        'flex items-start gap-[8px] border-t border-[var(--border-neutral-default)] pt-[16px] ' + BLEED + ' ' +
        (flush ? '' : 'mt-[20px]')
      }
    >
      <span className="mt-[3px] flex text-[var(--icons-primary-default)]">
        <InsightStar />
      </span>
      <p
        className={
          'flex-[0_1_auto] text-[var(--text-default-body)] ' +
          '[&_b]:font-medium [&_b]:text-[var(--text-default-heading)] ' + BODY_5L
        }
      >
        {children}
      </p>
      {action && <span className="ml-auto flex shrink-0 pl-[24px]">{action}</span>}
    </div>
  );
}

/**
 * STAT TILE — a number over its label: Stat value (Title 1) over Body 6B
 * subtle, `p-12`. It has no fill of its own: tiles sit in one `StatTiles`
 * well and split it evenly. On a phone the label may wrap.
 */
export function StatTile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="flex min-w-0 flex-[1_1_0] flex-col gap-[8px] p-[12px]">
      <b className={'text-[var(--text-default-heading)] ' + DATA_1}>{value}</b>
      <span className={'text-[var(--text-default-subtle)] ' + BODY_6B}>{label}</span>
    </div>
  );
}

/**
 * STAT TILES — ONE Blue 50 well on the 10 radius, its tiles divided by 1px
 * rules in Blue 100 (one step up from the fill, the border rule) that stop
 * 12 short of the top and bottom, so a rule never touches the well's edge
 * (owner, 2026-12-17; it was three detached wells on an 8 gap).
 */
export function StatTiles({ children }: { children: ReactNode }) {
  const tiles = Children.toArray(children);
  return (
    <div className="mt-[20px] flex rounded-[10px] bg-[var(--surface-primary-subtle)]">
      {tiles.map((tile, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span aria-hidden className="my-[12px] w-px shrink-0 bg-[var(--border-primary-subtle-hover)]" />
          )}
          {tile}
        </Fragment>
      ))}
    </div>
  );
}

/**
 * CHART KEY — the legend under a chart: an 8 dot (or a 2x8 tick, for a
 * series drawn in ticks) before a Body 6B label in body ink. `columns`
 * sets it as a two-column grid; `ruled` puts a dashed rule above it, as the
 * gauge and the stream carry.
 */
export type KeyItem = { label: string; color: string; mark?: 'dot' | 'tick' };

export function ChartKey({
  items,
  columns = false,
  stack = false,
  ruled = false,
  className = '',
}: {
  items: KeyItem[];
  columns?: boolean;
  /** One item per line, 12 apart: a key that stands beside its chart. */
  stack?: boolean;
  ruled?: boolean;
  className?: string;
}) {
  return (
    <div
      className={
        (stack
          ? 'flex flex-col gap-[12px] whitespace-nowrap '
          : columns ? 'grid grid-cols-2 gap-x-[20px] gap-y-[8px] ' : 'flex flex-wrap gap-x-[16px] gap-y-[8px] ') +
        (ruled ? 'border-t border-dashed border-[var(--border-neutral-subtle)] pt-[12px] ' : '') +
        'text-[var(--text-default-body)] ' + BODY_6B + ' ' + className
      }
    >
      {items.map((k) => (
        <span key={k.label} className="flex min-w-0 items-center gap-[8px]">
          <i
            aria-hidden
            className={
              'shrink-0 ' +
              (k.mark === 'tick' ? 'mx-[3px] h-[8px] w-[2px] rounded-[1px]' : 'size-[8px] rounded-[var(--border-radius-round)]')
            }
            style={{ background: k.color }}
          />
          <span className="truncate">{k.label}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * TICK METER — THE TICK. One component, one pitch: every tick is 2 wide on a
 * 4 gap wherever it appears, so only the length of the lit run changes. The
 * count comes from the width it is given, measured, so a meter never shows a
 * part tick and two meters side by side always share a pitch.
 *
 * `soft` lights it in Blue 300 instead of 600: a signal too broad to count.
 */
export function TickMeter({ pct, soft = false, className = '' }: { pct: number; soft?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setN(Math.max(1, Math.floor((el.clientWidth + 4) / 6))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const on = Math.round((pct / 100) * n);
  return (
    <span aria-hidden ref={ref} className={'flex h-[16px] min-w-0 gap-[4px] overflow-hidden ' + className}>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          className="w-[2px] shrink-0 grow-0 rounded-[1px]"
          style={{ background: i < on ? (soft ? 'var(--data-soft)' : 'var(--data-primary)') : 'var(--data-muted)' }}
        />
      ))}
    </span>
  );
}

/**
 * PILL BAR — the original Insights bar: 4 tall, fully rounded, and stacked
 * parts sit 4 apart. Each part takes its share by `flex`, and hovering one
 * opens our tooltip with what it is.
 */
export type BarPart = { value: number; color: string; tip?: ReactNode };

export function PillBar({ parts, className = '' }: { parts: BarPart[]; className?: string }) {
  const { bind, tip } = useHoverTip();
  return (
    <div aria-hidden className={'flex h-[4px] gap-[4px] ' + className}>
      {parts.map((p, i) => (
        <i
          key={i}
          className="rounded-[var(--border-radius-round)]"
          style={{ flex: p.value, background: p.color }}
          {...(p.tip ? bind(p.tip) : {})}
        />
      ))}
      {tip}
    </div>
  );
}

/**
 * METER ROW — one shared tag and how much it pulled: the tag as our `Tag`
 * (Blue 50; `broad` takes the neutral fill), a tick meter, the percentage in
 * Title 4B, and how many meetings it decided. A phone narrows the tag column
 * and drops the meetings.
 */
export function MeterRow({
  label,
  pct,
  broad = false,
}: {
  label: string;
  pct: number;
  broad?: boolean;
}) {
  return (
    <div
      className={
        // 136 tag column, no meetings column (Insights v19).
        'grid grid-cols-[136px_minmax(0,1fr)_40px] items-center gap-[12px] py-[8px]'
      }
    >
      <span className="flex min-w-0 [&>span]:max-w-full [&>span]:overflow-hidden">
        <Tag tone={broad ? 'neutral' : 'default'}>
          <span className="truncate">{label}</span>
        </Tag>
      </span>
      <TickMeter pct={pct} soft={broad} />
      <span className={'text-right tabular-nums text-[var(--text-default-heading)] ' + TITLE_4B}>{pct}%</span>
    </div>
  );
}

/**
 * KPI — a headline number with its unit, its change and a tick meter of how
 * full it is. Three share a row, divided by `border/neutral/subtle` rules; a
 * phone stacks them with the rules on top.
 */
export type KpiSpec = {
  label: string;
  value: string;
  unit?: string;
  delta: string;
  down?: boolean;
  vs: string;
  pct: number;
};

export function KpiRow({ items }: { items: KpiSpec[] }) {
  return (
    <div className="mt-[20px] grid grid-cols-1">
      {items.map((k, i) => (
        <div
          key={k.label}
          className={
            // The three stack, a rule on top of each after the first (v19).
            'min-w-0 ' + (i ? 'mt-[20px] border-t border-[var(--border-neutral-subtle)] pt-[20px]' : '')
          }
        >
          <span className={'text-[var(--text-default-subtle)] ' + BODY_6B}>{k.label}</span>
          <div className="mt-[12px] flex items-baseline gap-[8px]">
            <span className={'text-[var(--text-default-heading)] ' + DATA_1}>{k.value}</span>
            {k.unit && <span className={'text-[var(--text-default-subtle)] ' + BODY_5L}>{k.unit}</span>}
          </div>
          <div className="mt-[8px] flex items-center gap-[8px]">
            <TrendBadge delta={k.delta} down={k.down} />
            <span className={'whitespace-nowrap text-[var(--text-default-subtle)] ' + BODY_6B}>{k.vs}</span>
          </div>
          <TickMeter pct={k.pct} className="mt-[16px]" />
        </div>
      ))}
    </div>
  );
}

/** SPARK — a run of 2-wide bars on the tick pitch, the last one in Blue 600:
 *  a metric's recent trend, read at a glance and never as numbers. */
export function Spark({ values }: { values: number[] }) {
  const max = Math.max(...values);
  // Midpoints between neighbours double the resolution without inventing a
  // reading: the redesign draws its sparks this way.
  const bars = values.flatMap((t, k) => (k < values.length - 1 ? [t, (t + values[k + 1]) / 2] : [t]));
  return (
    <span aria-hidden className="flex h-[22px] items-end gap-[4px] overflow-hidden max-[640px]:hidden">
      {bars.map((t, i) => (
        <i
          key={i}
          className="w-[2px] shrink-0 rounded-[1px]"
          style={{
            height: `${Math.round((t / max) * 100)}%`,
            background: i === bars.length - 1 ? 'var(--data-primary)' : 'var(--data-soft)',
          }}
        />
      ))}
    </span>
  );
}

/**
 * METRIC ROW — one line of a numbers table: a label with its explanation, the
 * value, its spark and its change. Hairline-ruled, edge to edge.
 */
export type MetricSpec = {
  label: string;
  detail: string;
  value: string;
  delta: string;
  down?: boolean;
  flat?: boolean;
  trend: number[];
};

export function MetricRow({ m }: { m: MetricSpec }) {
  return (
    <div
      className={
        // No sparkline in the 432 center column (v19).
        'grid grid-cols-[minmax(0,1fr)_64px_64px] items-center gap-[16px] border-b ' +
        'border-[var(--border-neutral-default)] py-[12px] last:border-b-0 ' + BLEED
      }
    >
      <span className={'text-[var(--text-default-body)] ' + TITLE_4B.replace('font-medium', 'font-normal')}>
        {m.label}
        <small className={'mt-[4px] block text-[var(--text-default-subtle)] ' + BODY_6B}>{m.detail}</small>
      </span>
      <span className={'text-right tabular-nums text-[var(--text-default-heading)] ' + TITLE_3}>{m.value}</span>
      <span className="flex justify-end">
        <TrendBadge delta={m.delta} down={m.down} flat={m.flat} />
      </span>
    </div>
  );
}

/**
 * DISCLOSURE — a ruled, full-width row that opens what is under it: label,
 * a subtle count, and a chevron that turns. `Collapse` is the drawer: it
 * animates its own height from nothing, so the page grows rather than jumps.
 */
export function DisclosureRow({
  label,
  count,
  open,
  onToggle,
}: {
  label: string;
  count?: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={
        'mt-[24px] flex w-[calc(100%+2*var(--px))] items-center gap-[8px] border-t border-[var(--border-neutral-subtle)] pt-[16px] ' +
        'text-left text-[var(--text-default-body)] transition-colors hover:text-[var(--text-default-heading)] ' +
        BLEED + ' ' + LABEL_6.replace('12px', '13px')
      }
    >
      {label}
      {count && <span className="font-normal text-[var(--text-default-subtle)]">{count}</span>}
      <span
        className={
          'ml-auto flex text-[var(--text-default-subtle)] transition-[rotate] duration-[280ms] ease-[cubic-bezier(.23,1,.32,1)] ' +
          (open ? 'rotate-180' : '')
        }
      >
        <Icon as={ArrowDown01SharpIcon} size={16} />
      </span>
    </button>
  );
}

export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className={
        'grid transition-[grid-template-rows,opacity] duration-[320ms] ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none ' +
        (open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')
      }
      aria-hidden={!open}
      // `inert` keeps a closed drawer's links out of the tab order. React 18
      // does not type it, so it is set on the node.
      ref={(el) => {
        if (el) el.toggleAttribute('inert', !open);
      }}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------- ranking

/** RANK BADGE — a 22 disc with the place in it: black, or Blue 600 for first,
 *  ringed white so it can sit over an avatar's edge. */
export function RankBadge({ n, first = false, className = '' }: { n: number; first?: boolean; className?: string }) {
  return (
    <span
      className={
        'grid size-[22px] shrink-0 place-items-center rounded-[var(--border-radius-round)] text-[12px] font-medium leading-[16px] ' +
        'text-[var(--text-neutral-heading)] ' +
        (first ? 'bg-[var(--surface-primary-default)] ' : 'bg-[var(--surface-neutral-deep)] ') + className
      }
    >
      {n}
    </span>
  );
}

export type RankedPerson = { name: string; avatar: AvatarName; count: number; detail: string };

/**
 * PODIUM — a ranking's top three, standing. First is in the middle on the
 * tallest step, ringed in Blue 600 at `xxl`; second and third flank it at
 * `xl`. The DOM keeps 1, 2, 3 for a screen reader and CSS order lifts first
 * into the middle.
 */
export function Podium({ people, unit }: { people: RankedPerson[]; unit: string }) {
  const STEP = ['h-[60px] bg-[var(--data-muted)]', 'h-[38px] bg-[var(--data-empty)]', 'h-[22px] bg-[var(--data-empty)]'];
  const ORDER = ['order-2', 'order-1', 'order-3'];
  return (
    <ol className="mt-[24px] grid grid-cols-3 items-end gap-[8px]" aria-label="Top three">
      {people.slice(0, 3).map((p, i) => (
        <li key={p.name} className={'flex min-w-0 flex-col items-center gap-[8px] ' + ORDER[i]}>
          <span
            className={
              'relative flex rounded-[var(--border-radius-round)] ' +
              (i === 0 ? 'shadow-[0_0_0_2px_var(--surface-neutral-default),0_0_0_4px_var(--surface-primary-default)]' : '')
            }
          >
            <Avatar name={p.avatar} person={p.name} size={i === 0 ? 'xxl' : 'xl'} />
            <RankBadge
              n={i + 1}
              first={i === 0}
              className="absolute -bottom-[3px] -right-[3px] shadow-[0_0_0_2.5px_var(--surface-neutral-default)]"
            />
          </span>
          <span className="w-full min-w-0 text-center">
            <b className={'block truncate text-[var(--text-default-heading)] ' + TITLE_4B}>{p.name.split(' ')[0]}</b>
            <span className={'mt-[4px] block tabular-nums text-[var(--text-default-subtle)] ' + BODY_6B}>
              {p.count} {unit}
            </span>
          </span>
          <span
            aria-hidden
            className={
              'w-full rounded-t-[10px] transition-[height] duration-[300ms] ease-[cubic-bezier(.23,1,.32,1)] ' + STEP[i]
            }
          />
        </li>
      ))}
    </ol>
  );
}

/** RANK ROW — fourth place down: the place, the face, the name over what the
 *  count is made of, and the count. Hairline-ruled. */
export function RankRows({ people, from = 4 }: { people: RankedPerson[]; from?: number }) {
  return (
    <ol className="border-t border-[var(--border-neutral-subtle)] pt-[4px]" aria-label="The rest">
      {people.map((p, i) => (
        <li
          key={p.name}
          className="grid grid-cols-[22px_40px_minmax(0,1fr)_auto] items-center gap-[12px] border-b border-[var(--border-neutral-default)] py-[12px] last:border-b-0"
        >
          <RankBadge n={from + i} />
          <Avatar name={p.avatar} person={p.name} size="lg" />
          <span className="min-w-0">
            <b className={'block truncate text-[var(--text-default-heading)] ' + TITLE_4B}>{p.name}</b>
            <span className={'mt-[4px] block truncate text-[var(--text-default-subtle)] ' + BODY_6B}>{p.detail}</span>
          </span>
          <span className={'tabular-nums text-[var(--text-default-heading)] ' + TITLE_4B.replace('font-medium', 'font-normal')}>
            {p.count}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** KARMA ROW — one source of points: what it was, the signed total, and a
 *  pill bar of it against the largest source, lost points in Orange 600.
 *  `note`, under the bar, says what the total is made of. */
export function KarmaRow({ label, points, of, note }: { label: string; points: number; of: number; note?: string }) {
  const up = points > 0;
  const n = Math.abs(points);
  return (
    <div>
      <span className={'flex items-baseline gap-[8px] text-[var(--text-default-body)] ' + BODY_5L}>
        {label}
        <b
          className={
            'ml-auto tabular-nums ' + TITLE_4B + ' ' +
            (up ? 'text-[var(--data-positive)]' : 'text-[var(--data-negative)]')
          }
        >
          {up ? '+' : '−'}
          {n}
        </b>
      </span>
      <PillBar
        className="mt-[8px]"
        parts={[
          { value: n, color: up ? 'var(--data-primary)' : 'var(--data-negative)' },
          { value: of - n, color: 'var(--data-empty)' },
        ]}
      />
      {note && <p className={'mt-[6px] text-[var(--text-default-subtle)] ' + BODY_5A}>{note}</p>}
    </div>
  );
}
