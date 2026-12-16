import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Flag02Icon } from '../../assets/system-icons';
import type { AvatarName } from '../../assets/avatars';
import { AvatarStack } from './Avatar';
import { Icon } from './Icon';
import { TipLines } from './Tooltip';
import { useHoverTip } from './useHoverTip';
import { BODY_5L, BODY_6B, DATA_1, DATA_1R, LABEL_6, TITLE_4B } from './type';

/**
 * THE INSIGHTS CHARTS — built 2026-12-16 from the owner's Insights redesign.
 *
 * Each chart is drawn from its data and nothing else: no chart here knows the
 * page it sits on, and every mark that carries a number opens our tooltip
 * (`useHoverTip`) with that number. Colours are the `--data-*` tokens; type
 * is the library's. The shared cell is a 12 square on a 3 radius, 4 apart.
 */

const AXIS = 'tabular-nums text-[var(--text-default-subtle)] ' + BODY_6B;

// ---------------------------------------------------------------- range rows

/**
 * RANGE ROWS — two readings of one group on a shared scale: what you ASKED
 * for (a Yellow 600 dot) and who you MET (a Blue 600 dot), joined by a bar
 * that is Blue 200 when you met more than you asked and Black 200 when less.
 * Each row names the group, stacks the faces behind it and states the gap in
 * points. The axis underneath shares the rows' columns so its ticks land on
 * the track. A phone puts the name, faces and gap on one line and the track
 * full width under it.
 */
export type RangeRow = {
  group: string;
  sub: string;
  ask: number;
  met: number;
  people: { name: AvatarName; person: string }[];
  total: number;
};

/* THE CENTER COLUMN IS 432 AT THE 1080 MAINFRAME (Insights v19), so a row
   always takes the arrangement a phone used: name, faces and delta on one
   line, the track full width beneath. */
const RANGE_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_auto] [grid-template-areas:'g_stack_dv'_'track_track_track'] " +
  'items-center gap-x-[12px] gap-y-[12px]';

export function RangeRows({ rows, max, ticks }: { rows: RangeRow[]; max: number; ticks: number[] }) {
  const x = (p: number) => `${(p / max) * 100}%`;
  return (
    <div className="mt-[8px]">
      {rows.map((r) => {
        const lo = Math.min(r.ask, r.met);
        const hi = Math.max(r.ask, r.met);
        const d = r.met - r.ask;
        const up = d >= 0;
        return (
          <div
            key={r.group}
            role="group"
            aria-label={`${r.group}: asked ${r.ask}%, met ${r.met}%`}
            className={RANGE_GRID + ' border-b border-[var(--border-neutral-default)] py-[12px] last:border-b-0'}
          >
            <span className={'text-[var(--text-default-heading)] [grid-area:g] ' + TITLE_4B}>
              {r.group}
              <small className={'mt-[4px] block text-[var(--text-default-subtle)] ' + BODY_6B}>{r.sub}</small>
            </span>
            <span className="relative h-[24px] [grid-area:track]">
              <span className="absolute inset-x-0 top-[11px] h-[2px] rounded-[1px] bg-[var(--data-empty)]" />
              <span
                className="absolute top-[10px] h-[4px] rounded-[2px]"
                style={{
                  left: x(lo),
                  width: `calc(${x(hi)} - ${x(lo)})`,
                  background: up ? 'var(--data-faint)' : 'var(--data-muted)',
                }}
              />
              {(['ask', 'met'] as const).map((k) => (
                <span
                  key={k}
                  className="absolute top-[12px] -ml-[6.5px] -mt-[6.5px] size-[13px] rounded-[var(--border-radius-round)] shadow-[0_0_0_3px_var(--surface-neutral-default)]"
                  style={{ left: x(r[k]), background: k === 'ask' ? 'var(--data-highlight)' : 'var(--data-primary)' }}
                />
              ))}
            </span>
            <span className="flex justify-end [grid-area:stack]">
              <AvatarStack people={r.people} size="md" more={r.total - r.people.length} />
            </span>
            <span
              className={
                'text-right tabular-nums [grid-area:dv] ' + TITLE_4B.replace('14px', '13px') + ' ' +
                (up ? 'text-[var(--text-primary-default)]' : 'text-[var(--text-default-subtle)]')
              }
            >
              {up ? '+' : '−'}
              {Math.abs(d)} pts
            </span>
          </div>
        );
      })}
      {/* The axis runs the full width, under the tracks. */}
      <div className="mt-[4px]">
        <div className="relative h-[14px]">
          {ticks.map((t) => (
            <span key={t} className={'absolute -translate-x-1/2 ' + AXIS} style={{ left: x(t) }}>
              {t}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- traits

/**
 * TRAIT GRID — four findings stacked in one column, a rule between each, run
 * edge to edge of the section (Insights v19: the 432 center column has no
 * room for a 2x2).
 */
export function TraitGrid({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-[var(--px)] mt-[24px] grid grid-cols-1 border-t border-[var(--border-neutral-subtle)]">
      {children}
    </div>
  );
}

/**
 * TRAIT TILE — one finding: a label and its window, the answer as a Data 1R
 * result with its unit, a one-line Body 6B reading whose lead figure is
 * Medium in a tone, and the chart that shows it, pinned to the tile's foot so
 * the four charts line up across the grid.
 */
export function TraitTile({
  label,
  period,
  value,
  unit,
  sub,
  children,
}: {
  label: string;
  period: string;
  value: string;
  unit: string;
  sub: { lead: string; tone: 'positive' | 'primary'; rest: string };
  children: ReactNode;
}) {
  return (
    <div
      className={
        'relative flex min-w-0 flex-col border-[var(--border-neutral-subtle)] px-[var(--px)] pb-[24px] pt-[20px] ' +
        '[&:nth-child(n+2)]:border-t'
      }
    >
      {/* TITLE STACK (v20): label left, period far right while both fit, else
          the period drops under the label, left-aligned, 4 below. */}
      <div className="flex flex-wrap items-center justify-between gap-x-[8px] gap-y-[4px] [&>*]:max-w-full">
        <span className={'text-[var(--text-default-subtle)] ' + BODY_6B}>{label}</span>
        <em className={'whitespace-nowrap not-italic text-[var(--text-default-subtle)] ' + BODY_6B}>{period}</em>
      </div>
      <div className="mt-[16px] flex items-baseline gap-[8px]">
        <b className={'text-[var(--text-default-heading)] ' + DATA_1R}>{value}</b>
        <span className={'text-[var(--text-default-subtle)] ' + BODY_5L}>{unit}</span>
      </div>
      <p className={'mt-[8px] text-[var(--text-default-subtle)] ' + BODY_6B}>
        <b
          className={
            'font-medium ' +
            (sub.tone === 'positive' ? 'text-[var(--data-positive)]' : 'text-[var(--text-primary-default)]')
          }
        >
          {sub.lead}
        </b>{' '}
        {sub.rest}
      </p>
      <div className="mt-auto pt-[20px]">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------- day grid

/**
 * DAY GRID — twelve weeks, Monday to Saturday, one 12-tall cell a day, week
 * by week left to right. A cell is coloured when the day had a meeting and
 * stays `--data-empty` when it did not; hovering a coloured one names it.
 * The cells stretch flat across a wide column and stay 12 tall.
 */
export type DayCell = { color: string; tip: ReactNode } | null;

export function DayGrid({ cells, label }: { cells: DayCell[]; label: string }) {
  const { bind, tip } = useHoverTip();
  return (
    <>
      <div
        aria-label={label}
        className="grid grid-flow-col grid-cols-[repeat(12,minmax(0,1fr))] grid-rows-[repeat(6,12px)] gap-[4px]"
      >
        {cells.map((c, i) => (
          <i
            key={i}
            className="h-[12px] rounded-[3px]"
            style={{ background: c ? c.color : 'var(--data-empty)' }}
            {...(c ? bind(c.tip) : {})}
          />
        ))}
      </div>
      <div className={'mt-[8px] flex justify-between ' + AXIS}>
        <span>12 weeks ago</span>
        <span>Now</span>
      </div>
      {tip}
    </>
  );
}

// ---------------------------------------------------------------- gauge

/**
 * GAUGE — a semicircle of 46 radial ticks in runs, one per outcome, with a
 * Blue 600 pointer just inside the arc where the first run ends. The figure
 * and its caption sit in the bowl; 0 and the total sit under the ends.
 * Hovering a run gives its count.
 */
export type GaugeRun = { label: string; value: number; color: string };

export function Gauge({ runs, value, caption }: { runs: GaugeRun[]; value: string; caption: string }) {
  const { bind, tip } = useHoverTip();
  const total = runs.reduce((t, r) => t + r.value, 0);
  const N = 46;
  const cx = 125;
  const cy = 122;
  const r1 = 92;
  const r2 = 114;
  const ends: number[] = [];
  let acc = 0;
  runs.forEach((r) => {
    acc += r.value;
    ends.push(acc / total);
  });
  const runOf = (i: number) => {
    const p = i / (N - 1);
    const k = ends.findIndex((e) => p <= e);
    return k < 0 ? runs.length - 1 : k;
  };
  const P = (r: number, a: number) => [cx + r * Math.cos(a), cy - r * Math.sin(a)].map((v) => v.toFixed(1)).join(' ');
  const t = Math.PI - ends[0] * Math.PI;
  return (
    <>
      <div className="relative mx-auto w-full max-w-[210px]">
        <svg viewBox="9 6 232 118" className="block h-auto w-full overflow-visible" aria-hidden>
          {Array.from({ length: N }, (_, i) => {
            const a = Math.PI - (i / (N - 1)) * Math.PI;
            const k = runOf(i);
            const run = runs[k];
            const [x1, y1] = P(r1, a).split(' ');
            const [x2, y2] = P(r2, a).split(' ');
            const line = { x1, y1, x2, y2 };
            return (
              <g key={i}>
                <line {...line} stroke={run.color} strokeWidth={3} strokeLinecap="round" />
                <line
                  {...line}
                  stroke="transparent"
                  strokeWidth={10}
                  {...bind(<TipLines title={run.label} lines={[`${run.value} of ${total} meetings`]} />)}
                />
              </g>
            );
          })}
          <path
            d={`M${P(86, t)}L${P(72, t + 0.085)}L${P(72, t - 0.085)}Z`}
            fill="var(--data-primary)"
            stroke="var(--data-primary)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </svg>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center">
          <b className={'block text-[var(--text-default-heading)] ' + DATA_1}>{value}</b>
          <span className={'mt-[4px] block text-[var(--text-default-subtle)] ' + BODY_6B}>{caption}</span>
        </div>
      </div>
      <div className={'mx-auto mt-[8px] flex max-w-[210px] justify-between ' + AXIS}>
        <span>0</span>
        <span>{total}</span>
      </div>
      {tip}
    </>
  );
}

// ---------------------------------------------------------------- stream

/**
 * STREAM — series stacked as smooth areas across the same twelve weeks, the
 * rising one on top in the strongest blue, each edged in a white hairline so
 * the bands read apart. The shape is lightly smoothed (a three-week kernel);
 * the tooltip keeps the raw counts. Drawn at its own measured width.
 */
export type StreamSeries = { label: string; color: string; values: number[] };

export function Stream({ series, weeks, max = 5.2, height = 118 }: {
  series: StreamSeries[];
  weeks: string[];
  max?: number;
  height?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const { bind, tip } = useHoverTip();
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = weeks.length;
  const H = height;
  const X = (i: number) => (i / (n - 1)) * W;
  const Y = (v: number) => H - (v / max) * H;
  // A smooth path through the points: Catmull-Rom, written as cubic beziers.
  const curve = (pts: number[][]) =>
    pts
      .map((p, i) => {
        if (!i) return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
        const p0 = pts[i - 2] ?? pts[i - 1];
        const p1 = pts[i - 1];
        const p3 = pts[i + 1] ?? p;
        const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6];
        const c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
        return `C${c1.map((v) => v.toFixed(1)).join(' ')} ${c2.map((v) => v.toFixed(1)).join(' ')} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      })
      .join('');
  const smooth = (a: number[]) => a.map((v, i) => ((a[i - 1] ?? v) + 2 * v + (a[i + 1] ?? v)) / 4);

  const bands: ReactNode[] = [];
  if (W) {
    let base = Array<number>(n).fill(0);
    series.forEach((s) => {
      const vals = smooth(s.values);
      const top = base.map((b, i) => b + vals[i]);
      const up = top.map((v, i) => [X(i), Y(v)]);
      const down = base.map((v, i) => [X(i), Y(v)]).reverse();
      const back = curve(down);
      bands.push(
        <g key={s.label}>
          <path
            d={`${curve(up)}L${down[0][0].toFixed(1)} ${down[0][1].toFixed(1)}${back.slice(back.indexOf('C') > -1 ? back.indexOf('C') : 0)}Z`}
            fill={s.color}
          />
          <path d={curve(up)} fill="none" stroke="var(--surface-neutral-default)" strokeWidth={1.5} />
        </g>,
      );
      base = top;
    });
  }

  return (
    <>
      <div ref={box} className="relative" style={{ height: H }}>
        {W > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`} className="block size-full overflow-visible" aria-hidden>
            {[1, 2, 3, 4].map((k) => (
              <line key={k} x1={0} x2={W} y1={Y(k)} y2={Y(k)} stroke="var(--data-empty)" strokeWidth={1} />
            ))}
            {bands}
            {weeks.map((w, i) => (
              <rect
                key={w}
                x={X(i) - W / n / 2}
                y={0}
                width={W / n}
                height={H}
                fill="transparent"
                {...bind(<TipLines title={`Week of ${w}`} lines={series.map((s) => `${s.label}: ${s.values[i]}`)} />)}
              />
            ))}
          </svg>
        )}
      </div>
      <div className={'mt-[8px] flex justify-between ' + AXIS}>
        <span>{weeks[0]}</span>
        <span>Now</span>
      </div>
      {tip}
    </>
  );
}

// ---------------------------------------------------------------- rhythm

/**
 * RHYTHM — twelve weeks as columns of six day cells, Monday at the top: met,
 * booked, open but not filled, or closed in your availability. Sessions that
 * changed things are flagged ABOVE their week with a dashed drop to the
 * column, so cause and effect sit in one picture. On a phone the flags shrink
 * to their mark and the axis keeps four dates and Now.
 */
export type DayState = 'met' | 'booked' | 'open' | '';
export type RhythmWeek = { label: string; days: DayState[]; tip: ReactNode };

const DAY_FILL: Record<DayState, string> = {
  met: 'bg-[var(--data-primary)] group-hover/wk:bg-[var(--data-primary-hover)]',
  booked: 'bg-[var(--data-soft)]',
  open: 'bg-[var(--data-wash)]',
  '': 'bg-[var(--data-empty)]',
};

/* No day labels (v20): the twelve weeks take the full width. */
const RHYTHM_GRID = 'grid grid-cols-[repeat(12,minmax(0,1fr))] gap-[8px]';

export function Rhythm({ weeks, flags, flagLabel }: { weeks: RhythmWeek[]; flags: number[]; flagLabel: string }) {
  const chart = useRef<HTMLDivElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);
  const [marks, setMarks] = useState<{ left: number; drop: number }[]>([]);
  const { bind, tip } = useHoverTip();

  useLayoutEffect(() => {
    const el = chart.current;
    if (!el) return;
    const place = () => {
      const a = el.getBoundingClientRect();
      setMarks(
        flags.map((i) => {
          const c = cols.current[i];
          const b = c?.getBoundingClientRect();
          const top = c?.firstElementChild?.getBoundingClientRect().top ?? a.top;
          return { left: b ? b.left - a.left + b.width / 2 : 0, drop: Math.max(0, top - a.top - 28) };
        }),
      );
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [flags]);

  return (
    <div ref={chart} className="relative mt-[24px] pt-[40px]">
      <div className={RHYTHM_GRID + ' items-end'}>
        {weeks.map((w, i) => (
          <div
            key={w.label}
            ref={(n) => {
              cols.current[i] = n;
            }}
            className="group/wk relative flex flex-col gap-[4px] px-[2px]"
            {...bind(w.tip)}
          >
            {w.days.map((d, k) => (
              <i key={k} className={'h-[12px] rounded-[3px] transition-colors duration-150 ' + DAY_FILL[d]} />
            ))}
          </div>
        ))}
      </div>
      {/* Four dates and Now (v19, v20): the first pinned to the left edge, Now
          to the right, the rest centred on their week. */}
      <div className={RHYTHM_GRID + ' mt-[8px]'}>
        {weeks.map((w, i) => {
          const last = i === weeks.length - 1;
          return (
            <span
              key={w.label}
              className={
                'flex whitespace-nowrap ' +
                (i === 0 ? 'justify-start ' : last ? 'justify-end ' : 'justify-center ') +
                (last ? 'font-medium text-[var(--text-default-heading)]! ' : '') + AXIS
              }
            >
              {last ? 'Now' : i % 4 ? '' : w.label}
            </span>
          );
        })}
      </div>
      {marks.map((m, k) => (
        <div
          key={flags[k]}
          className="pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: m.left }}
        >
          {/* The flag shows its mark only (v19) and answers hover with the
              shared tooltip (v21); the dashed leader stays inert. */}
          <b
            aria-label={`${flagLabel}, week of ${weeks[flags[k]]?.label ?? ''}`}
            className={
              'pointer-events-auto inline-flex h-[24px] cursor-default items-center rounded-[var(--border-radius-round)] px-[6px] ' +
              'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)] ' +
              'text-[var(--text-default-body)] ' + LABEL_6
            }
            {...bind(<TipLines title={flagLabel} lines={[`Week of ${weeks[flags[k]]?.label ?? ''}`]} />)}
          >
            <span className="flex text-[var(--icons-primary-default)]">
              <Icon as={Flag02Icon} size={12} />
            </span>
          </b>
          <u className="block w-0 border-l border-dashed border-[var(--data-soft)]" style={{ height: m.drop }} />
        </div>
      ))}
      {tip}
    </div>
  );
}

// ---------------------------------------------------------------- sieve

/**
 * SIEVE — what an engine did with what it read, as rings, each a stage a
 * profile had to pass to get closer. The outer ring is every profile read,
 * one tick each; the rings inside hold those that got further, one dot each;
 * the Yellow 600 core is what reached the calendar, with its count. The rings
 * turn slowly in opposite directions, and stop for reduced motion. Hover a
 * ring for its count.
 */
export type SieveStage = { label: string; value: number; color: string; r: number; mark: 'tick' | 'dot'; size?: number };

export function Sieve({ stages, core, of }: {
  stages: SieveStage[];
  core: { label: string; value: number; color: string };
  of: number;
}) {
  const { bind, tip } = useHoverTip();
  const C = 68;
  return (
    <>
      <svg
        viewBox="0 0 136 136"
        className="size-[136px] shrink-0 overflow-visible"
        role="img"
        aria-label={`${of} profiles read, ${stages.slice(1).map((s) => `${s.value} ${s.label.toLowerCase()}`).join(', ')}, ${core.value} ${core.label.toLowerCase()}`}
      >
        {stages.map((st, k) => (
          <g key={st.label}>
            <g
              className={
                k % 2
                  ? 'motion-safe:animate-[rb-turn_200s_linear_infinite_reverse]'
                  : 'motion-safe:animate-[rb-turn_140s_linear_infinite]'
              }
              style={{ transformBox: 'view-box', transformOrigin: `${C}px ${C}px` }}
            >
              {Array.from({ length: st.value }, (_, i) => {
                const a = -Math.PI / 2 + (i / st.value) * Math.PI * 2;
                const c = Math.cos(a);
                const s = Math.sin(a);
                return st.mark === 'tick' ? (
                  <line
                    key={i}
                    x1={(C + (st.r - 4) * c).toFixed(1)}
                    y1={(C + (st.r - 4) * s).toFixed(1)}
                    x2={(C + (st.r + 4) * c).toFixed(1)}
                    y2={(C + (st.r + 4) * s).toFixed(1)}
                    stroke={st.color}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ) : (
                  <circle key={i} cx={(C + st.r * c).toFixed(1)} cy={(C + st.r * s).toFixed(1)} r={st.size ?? 2.5} fill={st.color} />
                );
              })}
            </g>
            <circle
              cx={C}
              cy={C}
              r={st.r}
              fill="none"
              stroke="transparent"
              strokeWidth={14}
              {...bind(<TipLines title={st.label} lines={[`${st.value} of ${of} profiles`]} />)}
            />
          </g>
        ))}
        <circle
          cx={C}
          cy={C}
          r={18}
          fill={core.color}
          {...bind(<TipLines title={core.label} lines={[`${core.value} of ${of} profiles`]} />)}
        />
        <text
          x={C}
          y={C + 4}
          textAnchor="middle"
          fontSize={13}
          fontWeight={500}
          fill="var(--text-default-heading)"
          pointerEvents="none"
        >
          {core.value}
        </text>
      </svg>
      {tip}
    </>
  );
}

/** A dashed-ruled header row over a chart: a window on the left, a total on
 *  the right. */
export function ChartHead({ left, right }: { left: string; right: string }) {
  return (
    <div
      className={
        '-mx-[var(--px)] mt-[20px] flex justify-between border-t border-dashed border-[var(--border-neutral-subtle)] px-[var(--px)] pt-[16px] ' +
        'text-[var(--text-default-subtle)] ' + BODY_6B
      }
    >
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}
