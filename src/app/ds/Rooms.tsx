import type { ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { SentIcon } from '../../assets/system-icons';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { BODY_4A, BODY_6B, TITLE_1, TITLE_3, TITLE_4B } from './type';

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

/** ROOM MARK: a person is round, a room is square. 40 in a list; 88 on the
 *  room's own card, with a white ring where it sits over the banner. */
export function RoomMark({ name, src, size = 40 }: { name: string; src?: string; size?: 40 | 88 }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={
        'grid shrink-0 place-items-center overflow-hidden bg-[var(--surface-neutral-subtle-hover)] text-[var(--text-default-caption)] ' +
        (size === 88
          ? 'rounded-[12px] shadow-[0_0_0_4px_var(--surface-neutral-default)] ' + TITLE_1
          : 'rounded-[8px] ' + TITLE_4B)
      }
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initialsOf(name)}
    </span>
  );
}

/**
 * SEAT FIELD: a room's 111 places as three rows of 37 dots, one dot, one
 * person. `row` is the 4 dot meter under a room's name; `banner` is the 8 dot
 * field a room wears until it has a banner of its own.
 */
export function SeatField({ taken, total = 111, size = 'row' }: { taken: number; total?: number; size?: 'row' | 'banner' }) {
  const big = size === 'banner';
  return (
    <div
      role="img"
      aria-label={`${taken} of ${total} places taken`}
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

/** DATE TILE: the month over the day, before an event's name. */
export function DateTile({ month, day }: { month: string; day: number }) {
  return (
    <span
      aria-hidden
      className="flex w-[48px] shrink-0 flex-col overflow-hidden rounded-[8px] bg-[var(--surface-neutral-subtle)] pb-[6px] pt-[4px] text-center"
    >
      <span className={'uppercase text-[var(--text-default-subtle)] ' + BODY_6B}>{month}</span>
      <span className={'text-[var(--text-default-heading)] ' + TITLE_1}>{day}</span>
    </span>
  );
}

/**
 * LIST HEAD: `UserHeader`'s measurements for things that are not a person with
 * a handle: a 40 picture, 6, then Title 3 over Body 4A. The title is a button
 * when it opens something; inside a `StretchRow` it covers the whole row.
 */
export function ListHead({
  art,
  title,
  tags,
  line,
  trailing,
  onOpen,
  openLabel,
}: {
  art: ReactNode;
  title: ReactNode;
  tags?: ReactNode;
  line?: ReactNode;
  trailing?: ReactNode;
  onOpen?: () => void;
  openLabel?: string;
}) {
  const name = 'min-w-0 truncate text-left text-[var(--text-default-heading)] ' + TITLE_3;
  return (
    <div className="flex w-full items-start justify-between gap-[12px]">
      <div className="flex min-w-0 flex-1 items-center gap-[6px]">
        {art}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex w-full items-center gap-[6px]">
            {onOpen ? (
              <button
                type="button"
                aria-label={openLabel}
                onClick={onOpen}
                className={name + ' focus-visible:outline-none focus-visible:underline'}
                data-part="open"
              >
                {title}
              </button>
            ) : (
              <span className={name}>{title}</span>
            )}
            {tags}
          </div>
          {line && <p className={'w-full truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{line}</p>}
        </div>
      </div>
      {trailing && <div className="relative z-[1] flex shrink-0 items-center gap-[8px]">{trailing}</div>}
    </div>
  );
}

/** STRETCH ROW: a list row that opens something. The one button in it (a
 *  `ListHead` title) covers the row; whatever else can be pressed sits above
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
