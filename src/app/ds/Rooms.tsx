import type { ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { PlayMediaIcon, SentIcon } from '../../assets/system-icons';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { BODY_6B, TITLE_1, TITLE_4B } from './type';

/**
 * THE PIECES ROOMS BROUGHT WITH IT (owner's draft, 2026-12-23; design.md
 * 5.20). Everything else on those pages is an existing component.
 */

const initialsOf = (name: string) =>
  name
    .replace(/^the /i, '')
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => [...w][0].toUpperCase())
    .join('');

/** ROOM MARK: a person is round, a room is square. 20 in a field; 40 in a list; 64 on
 *  its hover card and 88 on its own card, with a white ring where it sits over
 *  the banner. */
export function RoomMark({ name, src, size = 40 }: { name: string; src?: string; size?: 20 | 40 | 64 | 88 }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={
        'grid shrink-0 place-items-center overflow-hidden bg-[var(--surface-neutral-subtle-hover)] text-[var(--text-default-caption)] ' +
        (size > 40
          ? 'rounded-[12px] shadow-[0_0_0_4px_var(--surface-neutral-default)] ' + TITLE_1
          : size === 20 ? 'rounded-[4px] text-[9px] font-medium leading-[12px]' : 'rounded-[8px] ' + TITLE_4B)
      }
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initialsOf(name)}
    </span>
  );
}

/**
 * SEAT FIELD: a room's 111 seats as three rows of 37 dots, one dot, one
 * member. `row` is the 4 dot meter under a room's name; `banner` is the 8 dot
 * field a room wears until it has a banner of its own.
 */
export function SeatField({ taken, total = 111, size = 'row' }: { taken: number; total?: number; size?: 'row' | 'banner' }) {
  const big = size === 'banner';
  return (
    <div
      role="img"
      aria-label={`${taken} of ${total} seats taken`}
      className={
        'grid w-full grid-cols-[repeat(37,minmax(0,1fr))] place-items-center ' + (big ? 'h-full' : 'gap-y-[4px]')
      }
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={
            'rounded-full ' + (big ? 'size-[8px] max-[740px]:size-[5px] ' : 'size-[4px] ') +
            (i < taken
              ? 'bg-[var(--surface-primary-default)]'
              : big ? 'bg-[var(--border-primary-subtle-focus)]' : 'bg-[var(--surface-primary-subtle-hover)]')
          }
        />
      ))}
    </div>
  );
}

/** DATE TILE: the month over the day, before a salon's name. Blue 50 while it is
 *  still to come, Grey 50 once it is `over` (owner, 2026-12-25), white on a
 *  tinted card (`onColor`, 2026-12-26). */
export function DateTile({ month, day, over = false, onColor = false }: { month: string; day: number; over?: boolean; onColor?: boolean }) {
  return (
    <span
      aria-hidden
      className={
        'flex w-[48px] shrink-0 flex-col overflow-hidden rounded-[8px] pb-[6px] pt-[4px] text-center ' +
        (onColor ? 'bg-[var(--surface-neutral-default)]' : over ? 'bg-[var(--surface-neutral-subtle)]' : 'bg-[var(--surface-primary-subtle)]')
      }
    >
      <span className={'uppercase text-[var(--text-default-subtle)] ' + BODY_6B}>{month}</span>
      <span className={'text-[var(--text-default-heading)] ' + TITLE_1}>{day}</span>
    </span>
  );
}

/** The date tile of a salon that is on: NOW, 4, and a 20 play button, together as
 *  tall as the day is, on Blue 50. While you are in it the button is a moving
 *  waveform the same size and no disc: four bars, as thick as the Open-house's
 *  (owner, 2026-12-25). */
export function NowTile({ inside = false, onColor = false }: { inside?: boolean; onColor?: boolean }) {
  return (
    <span
      aria-hidden
      className={'flex w-[48px] shrink-0 flex-col items-center overflow-hidden rounded-[8px] pb-[6px] pt-[4px] text-center ' + (onColor ? 'bg-[var(--surface-neutral-default)]' : 'bg-[var(--surface-primary-subtle)]')}
    >
      <span className={'uppercase text-[var(--text-default-caption)] ' + BODY_6B}>Now</span>
      {inside ? (
        <span className="mt-[4px] flex size-[20px] items-center justify-center gap-[2px] text-[var(--icons-primary-default)]">
          {[10, 18, 14, 8].map((h, i) => (
            <span key={i} className="house-bar w-[2px] rounded-full bg-current" style={{ height: h, animationDelay: `${i * -210}ms` }} />
          ))}
        </span>
      ) : (
        <span className="mt-[4px] grid size-[20px] place-items-center rounded-full bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]">
          <Icon as={PlayMediaIcon} size={10} />
        </span>
      )}
    </span>
  );
}

/** STRETCH ROW: a list row that opens something. The one button in it (a
 *  `UserMeta` name) covers the row; whatever else can be pressed sits above
 *  it. Hover is the sweep, never a fill. */
export function StretchRow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={
        'row-glare flex w-full items-center border-b border-[var(--border-neutral-default)] last:border-b-0 ' +
        '[&_[data-part=open]]:before:absolute [&_[data-part=open]]:before:inset-0 [&_[data-part=open]]:before:content-[""] ' + className
      }
    >
      {children}
    </div>
  );
}

/** COMPOSER ROW: your face and an open line. It opens the compose modal. */
export function ComposerRow({
  name,
  avatar,
  children,
  onClick,
}: {
  name: string;
  avatar?: AvatarName;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="row-glare flex w-full items-center gap-[12px] px-[16px] py-[12px] text-left"
    >
      <Avatar name={avatar} person={name} size="lg" />
      <span className="min-w-0 flex-1 truncate text-[18px] font-normal leading-[20px] text-[var(--text-default-placeholder)]">
        {children}
      </span>
      <span className="grid size-[24px] shrink-0 place-items-center text-[var(--icons-neutral-default)]">
        <Icon as={SentIcon} size={20} />
      </span>
    </button>
  );
}
