import type { ReactNode } from 'react';
import { CopyIcon, SalonOutlinedIcon, Tick02Icon } from '../../assets/system-icons';
import art from '../../assets/app/architectural-studio-square.webp';
import { Icon } from './Icon';
import { Tilt } from './Tilt';
import { useCopied } from './useCopied';
import { BODY_3A, BODY_5A, TITLE_4B, TITLE_5 } from './type';

/**
 * SALON PASS (owner's card, 2026-12-24): a salon as a ticket. The face says
 * what it is and whose; the stub, past the notches, says when, how many are
 * in, a bar a person, and has the link and the way in. It leans a little
 * toward the pointer, and the picture and the light move with it: never on
 * touch, never under reduced motion.
 *
 * NAVY is Blue 600 taken down to black, there being no token that dark.
 */
const NAVY = 'color-mix(in srgb, var(--color-blue-600) 28%, var(--color-black))';
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='128' height='128' filter='url(%23n)'/%3E%3C/svg%3E\")";
const BARS = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 2, 3];
const MOST_BARS = 24;
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-yellow-600)] ';

export function SalonPass({ title, room, about, status, live = false, label, when, count, countLabel, yours, link, note, action }: {
  title: string;
  room: string;
  about?: string;
  /** LIVE, UPCOMING, PAST, CANCELLED. */
  status: string;
  live?: boolean;
  /** Over the time: the day, or how long it has been on. */
  label: string;
  when: string;
  count: number;
  countLabel: string;
  /** One of the bars is you. */
  yours: boolean;
  link: string;
  /** In place of the button, when there is nothing to press. */
  note?: string;
  action?: { label: string; onClick: () => void };
}) {
  const [copied, copy] = useCopied();
  const bars = Math.min(count, MOST_BARS);
  const notch = 'absolute top-0 size-[20px] -translate-y-1/2 rounded-full bg-[var(--surface-neutral-default)] ';
  return (
    <Tilt maxTilt={2} className="w-full">
      <article
        className="relative w-full overflow-hidden rounded-[20px] text-[var(--text-neutral-heading)]"
        style={{ background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY} 22%, var(--color-blue-600) 100%)` }}
        data-component="salon-pass"
        data-select="brand"
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
        <div className="relative px-[20px] pb-[18px] pt-[16px] max-[480px]:px-[16px]">
          <div className="mb-[14px] flex h-[20px] items-center justify-between">
            <span className="flex items-center gap-[8px]">
              <span aria-hidden className="size-[8px] rounded-[2px] bg-[var(--color-yellow-600)]" />
              <span className={'tracking-[1px] ' + TITLE_5}>SALON PASS</span>
            </span>
            <Icon as={SalonOutlinedIcon} size={20} />
          </div>
          <div className="relative h-[176px] w-full overflow-hidden rounded-[12px]">
            <img
              src={art}
              alt=""
              className="absolute -inset-[16px] h-[calc(100%+32px)] w-[calc(100%+32px)] max-w-none object-cover object-[50%_32%]"
              style={{ transform: 'translate(calc(var(--lean-x, 0) * -9px), calc(var(--lean-y, 0) * -9px))' }}
            />
            <span
              className={'absolute left-[10px] top-[10px] flex h-[26px] items-center gap-[6px] rounded-full pl-[9px] pr-[11px] tracking-[1px] ' + TITLE_5}
              style={{ background: NAVY }}
            >
              {live && <span aria-hidden className="size-[8px] rounded-full bg-[var(--color-success-600)] motion-safe:animate-[rb-pulse_2.4s_ease-in-out_infinite]" />}
              {status}
            </span>
          </div>
          <h2 className="type-display mt-[18px] text-balance break-words text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-[var(--text-neutral-heading)]">{title}</h2>
          <p className={'mt-[10px] flex items-center gap-[8px] text-[var(--color-yellow-600)] ' + TITLE_4B}>
            <span aria-hidden className="h-[1.5px] w-[18px] shrink-0 bg-current" />
            <span className="min-w-0 truncate">In {room}</span>
          </p>
          {about && <p className={'mt-[12px] break-words text-[var(--color-blue-100)] ' + BODY_3A}>{about}</p>}
        </div>
        <div className="relative px-[20px] pb-[20px] pt-[18px] max-[480px]:px-[16px]">
          <span aria-hidden className={notch + 'left-0 -translate-x-1/2'} />
          <span aria-hidden className={notch + 'right-0 translate-x-1/2'} />
          <span aria-hidden className="absolute inset-x-[18px] top-0 border-t-2 border-dashed border-[var(--color-blue-200)]" />
          <div className="flex items-end justify-between gap-[16px]">
            <div className="flex min-w-0 flex-col gap-[2px]">
              <span className={'text-[var(--color-blue-200)] ' + BODY_5A}>{label}</span>
              <span className={TITLE_4B}>{when}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-[6px]">
              <span className={'tabular-nums ' + TITLE_5}>{count.toLocaleString('en-US')} {countLabel}</span>
              {bars > 0 && (
                <span aria-hidden className="flex h-[30px] items-stretch gap-[2px]">
                  {Array.from({ length: bars }, (_, i) => (
                    <span
                      key={i}
                      style={{ width: BARS[i % BARS.length] }}
                      className={yours && i === bars - 1 ? 'bg-[var(--color-yellow-600)]' : 'bg-[var(--color-blue-100)]'}
                    />
                  ))}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => copy(`https://${link}`)}
            aria-label={copied ? 'Link copied' : 'Copy the salon’s link'}
            className={FOCUS + 'mt-[6px] flex min-h-[44px] w-full items-center justify-between gap-[12px] rounded-[10px] text-left text-[var(--color-blue-200)] ' + BODY_5A}
          >
            <span className="min-w-0 truncate" aria-live="polite">{copied ? 'Link copied' : link}</span>
            <Icon as={copied ? Tick02Icon : CopyIcon} size={16} />
          </button>
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className={
                FOCUS + 'mt-[6px] flex h-[44px] w-full items-center justify-center rounded-full bg-[var(--surface-neutral-default)] ' +
                'text-[var(--color-blue-600)] transition-colors hover:bg-[var(--color-blue-100)] ' + TITLE_4B
              }
            >
              {action.label}
            </button>
          )}
          {note && <p className={'mt-[6px] text-[var(--color-blue-100)] ' + BODY_5A}>{note}</p>}
        </div>
        {/* The light across it. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 motion-reduce:hidden [@media(hover:none)]:hidden"
          style={{
            background: 'linear-gradient(108deg, transparent 42%, rgb(255 255 255 / .14) 50%, transparent 58%) no-repeat',
            backgroundSize: '320% 100%',
            backgroundPosition: 'calc(50% + var(--lean-x, 0) * 34%) 0',
          }}
        />
      </article>
    </Tilt>
  );
}

/** A copy that says so for a moment: the invite code under a salon's address. */
export function CopyInline({ text, label, children }: { text: string; label: string; children: ReactNode }) {
  const [copied, copy] = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={copied ? 'Copied' : label}
      className="rb-hit-exempt text-[var(--text-primary-default)] hover:underline focus-visible:underline focus-visible:outline-none"
    >
      {copied ? 'Copied' : children}
    </button>
  );
}
