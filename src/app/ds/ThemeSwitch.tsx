import { ComputerIcon, DarkModeIcon, LightModeIcon } from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';

/**
 * THEME SWITCH — light, dark, or whatever the device says (owner's reference,
 * 2026-12-22). It replaced a two-way Switch Button in the profile menu.
 *
 *     ( [sun]  moon  computer )     100 x 32
 *
 * Three 32 x 28 segments in a `p-2` Blue 100 track, a white thumb sliding
 * between them. The thumb runs a little past its stop and settles, and the
 * glyph it lands on wakes: the sun turns a quarter, the moon swings upright,
 * the computer lifts.
 *
 * ONE SIZE EVERYWHERE. It hugs its three segments, so nothing in it depends on
 * the menu's width, and each target reaches 8 past its segment above and below
 * (44 tall under a thumb) without the drawing growing on a phone. Hence
 * `rb-hit-exempt`: the app-wide 44 floor would inflate the track instead.
 */
export type Theme = 'light' | 'dark' | 'system';

const OPTIONS: { value: Theme; label: string; glyph: Glyph; asleep: string }[] = [
  { value: 'light', label: 'Light', glyph: LightModeIcon, asleep: '-rotate-90' },
  { value: 'dark', label: 'Dark', glyph: DarkModeIcon, asleep: '-rotate-[35deg]' },
  { value: 'system', label: 'Same as device', glyph: ComputerIcon, asleep: 'translate-y-[1px] scale-90' },
];

const SPRING = 'duration-[380ms] ease-[cubic-bezier(.34,1.4,.64,1)] motion-reduce:transition-none';

export function ThemeSwitch({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  const at = OPTIONS.findIndex((o) => o.value === value);
  return (
    <div
      role="group"
      aria-label="Theme"
      className="relative flex shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle-hover)] p-[2px]"
      data-component="theme-switch"
    >
      <span
        aria-hidden
        className={
          'absolute left-[2px] top-[2px] h-[28px] w-[32px] rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)] ' +
          'shadow-[0_1px_3px_0_rgba(0,0,0,0.08)] transition-transform ' + SPRING
        }
        style={{ transform: `translateX(${at * 32}px)` }}
      />
      {OPTIONS.map((o, i) => (
        <button
          key={o.value}
          type="button"
          role="menuitemradio"
          aria-checked={i === at}
          aria-label={o.label}
          title={o.label}
          onClick={() => onChange(o.value)}
          className={
            'rb-hit-exempt relative grid h-[28px] w-[32px] place-items-center rounded-[var(--border-radius-round)] transition-colors ' +
            'before:absolute before:inset-x-0 before:-inset-y-[8px] before:content-[""] ' +
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--border-primary-default)] ' +
            (i === at
              ? 'text-[var(--icons-neutral-default)]'
              : 'text-[var(--icons-neutral-placeholder)] hover:text-[var(--icons-neutral-default)]')
          }
        >
          <span className={'flex transition-transform ' + SPRING + ' ' + (i === at ? '' : o.asleep)}>
            <Icon as={o.glyph} size={16} />
          </span>
        </button>
      ))}
    </div>
  );
}
