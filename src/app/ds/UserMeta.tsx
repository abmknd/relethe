import type { ReactNode } from 'react';
import { BODY_4A, USER_META_NAME, type UserMetaSize } from './type';

/**
 * USER META: a picture, and beside it a name over one line of detail (owner,
 * 2026-12-23). The row every person, room and salon is introduced by.
 *
 *     [40]  name  badge  tag  · time          trailing
 *           detail
 *
 * TWO VARIANTS, and only the name moves between them. The detail is Body 4A
 * and the picture 40 in both.
 *
 *     big     Title 3, 16/20    Upcoming, Matches, the Rooms page
 *     small   Title 4B, 14/20   For You, a room's posts, a members list, any
 *                               320 panel
 *
 * `UserHeader` is this for a person with a profile: it brings the picture, the
 * verified mark, the hover card and the link.
 */
export function UserMeta({
  art, name, size = 'big', tags, time, detail, trailing, onOpen, openLabel, open = false, peek = (inside) => inside,
}: {
  art: ReactNode;
  /** A string takes the variant's own type. A node brings its own. */
  name: ReactNode;
  size?: UserMetaSize;
  /** After the name: a badge, a role, SALON. */
  tags?: ReactNode;
  time?: string;
  /** A handle, or any one line. */
  detail?: ReactNode;
  trailing?: ReactNode;
  /** The name becomes a button. In a `StretchRow` it covers the whole row. */
  onOpen?: () => void;
  openLabel?: string;
  /** 2 more between the name and the detail (the Rooms page's rows). */
  open?: boolean;
  /** Wraps the picture and the words in what hovering them shows. */
  peek?: (inside: ReactNode) => ReactNode;
}) {
  const ink = 'min-w-0 truncate text-left text-[var(--text-default-heading)] ' + USER_META_NAME[size];
  return (
    <div className="flex w-full items-start justify-between gap-[12px]" data-component="user-meta" data-size={size}>
      {peek(
        <div className="flex min-w-0 flex-1 items-center gap-[6px]">
          {art}
          <div className={'flex min-w-0 flex-1 flex-col ' + (open ? 'gap-[2px]' : '')}>
            <div className="flex w-full items-center gap-[6px]">
              {onOpen ? (
                <button
                  type="button"
                  aria-label={openLabel}
                  onClick={onOpen}
                  className={'rb-hit-exempt focus-visible:underline focus-visible:outline-none ' + ink}
                  data-part="open"
                >
                  {name}
                </button>
              ) : typeof name === 'string' ? (
                <span className={ink}>{name}</span>
              ) : (
                name
              )}
              {time && (
                <>
                  <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
                  <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>{time}</span>
                </>
              )}
              {tags}
            </div>
            {detail && (
              <div className={'w-full truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{detail}</div>
            )}
          </div>
        </div>,
      )}
      {trailing && <div className="relative z-[1] flex shrink-0 items-center gap-[8px]">{trailing}</div>}
    </div>
  );
}
