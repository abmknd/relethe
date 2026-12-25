import { CopyIcon, SalonFilledIcon, StarFilledIcon, Tick02Icon } from '../../assets/system-icons';
import art from '../../assets/app/architectural-studio-square.webp';
import { Button } from './Button';
import { Icon } from './Icon';
import { GlassTag } from './Media';
import { Tag } from './Tag';
import { Tilt } from './Tilt';
import { Tooltip } from './Tooltip';
import { useCopied } from './useCopied';
import { ditheredGlow } from './ditheredGlow';
import { BODY_5A, TITLE_4B, TITLE_5, TITLE_6 } from './type';

/**
 * SALON PASS (owner's card, 2026-12-24): a salon as a ticket, on Blue 900. The
 * face says whose it is, what it is about and where; the stub, past the
 * notches, says when and has the way in. It leans a little toward the pointer,
 * and the picture and the light move with it: never on touch, never under
 * reduced motion.
 *
 * THE LIGHT IS DITHERED, like our pictures: square Blue 700 dots that thin out
 * from the middle of the band (`ditheredGlow`).
 *
 * THE BARS ARE THE INVITE CODE. Pointing at them, or reaching them with the
 * keyboard, draws the code across them on Yellow 600, and pressing copies it.
 *
 * EXCLUSIVE, for a salon that isn't open to you: LIVE's twin in the opposite
 * corner of the picture, white with Blue 900 ink (owner, 2026-12-25).
 *
 * It stands on Blue 50 (`salon` in the pop-up), so its notches are Blue 50.
 */
const BARS = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 2, 3, 3, 1, 2, 4, 1, 3];
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-yellow-600)] ';

function CodeBars({ code }: { code: string }) {
  const [copied, copy] = useCopied();
  return (
    <Tooltip label={copied ? 'Invite code copied' : 'Copy invite code'}>
      <button
        type="button"
        onClick={() => copy(code)}
        aria-label={copied ? 'Invite code copied' : `Copy the invite code ${code}`}
        className={FOCUS + 'group/code rb-hit-exempt relative flex h-[32px] items-stretch gap-[2px] rounded-[2px]'}
      >
        {BARS.map((w, i) => <span key={i} aria-hidden style={{ width: w }} className="bg-[var(--color-blue-100)]" />)}
        <span
          aria-hidden
          className={
            'absolute inset-x-0 top-[8px] grid h-[16px] place-items-center whitespace-nowrap bg-[var(--color-yellow-600)] uppercase text-[var(--text-primary-default)] ' +
            'transition-[clip-path] duration-[320ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ' +
            'group-hover/code:[clip-path:inset(0)] group-focus-visible/code:[clip-path:inset(0)] ' +
            (copied ? '[clip-path:inset(0)] ' : '[clip-path:inset(0_50%)] ') + TITLE_6
          }
        >
          {copied ? 'Copied' : code}
        </span>
      </button>
    </Tooltip>
  );
}

export function SalonPass({ title, room, status, live = false, label, when, people, link, code, exclusive = false, action }: {
  title: string;
  room: string;
  /** Upcoming, Past, Cancelled. LIVE is its own tag. */
  status: string;
  live?: boolean;
  /** Over the time: the day, or how long it has been on. */
  label: string;
  when: string;
  /** "18 people in the salon". */
  people: string;
  link: string;
  code: string;
  /** You aren't one of its attendees. */
  exclusive?: boolean;
  /** `back`: you are in it already, so the button is Yellow 600. */
  action?: { label: string; onClick: () => void; back?: boolean };
}) {
  const [copied, copy] = useCopied();
  const notch = 'absolute top-0 size-[20px] -translate-y-1/2 rounded-full bg-[var(--surface-primary-subtle)] ';
  return (
    <Tilt maxTilt={2} className="mx-auto w-full max-w-[488px]">
      <article
        className="relative w-full overflow-hidden rounded-[20px] bg-[var(--color-blue-900)] text-[var(--text-neutral-heading)]"
        data-component="salon-pass"
        data-select="brand"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-x-[96px] inset-y-0 [image-rendering:pixelated]"
          style={{
            backgroundImage: `url(${ditheredGlow()})`,
            backgroundSize: '100% 100%',
            transform: 'translateX(calc(var(--lean-x, 0) * 72px))',
          }}
        />
        <div className="relative px-[20px] pb-[18px] pt-[16px] max-[480px]:px-[16px]">
          <div className="mb-[14px] flex h-[20px] items-center gap-[8px]">
            <span className="flex shrink-0 text-[var(--color-yellow-600)]"><Icon as={SalonFilledIcon} size={20} /></span>
            <span className={'min-w-0 truncate uppercase tracking-[1px] ' + TITLE_5}>{room}</span>
          </div>
          <div className="relative h-[176px] w-full [clip-path:inset(0_round_12px)]">
            <img
              src={art}
              alt=""
              className="absolute -inset-[16px] h-[calc(100%+32px)] w-[calc(100%+32px)] max-w-none object-cover object-[50%_32%]"
              style={{ transform: 'translate(calc(var(--lean-x, 0) * -9px), calc(var(--lean-y, 0) * -9px))' }}
            />
            <span className="absolute left-[12px] top-[12px] flex">
              {live ? <Tag size="sm" tone="success-solid" live>Live</Tag> : <GlassTag><span className="uppercase">{status}</span></GlassTag>}
            </span>
            {exclusive && (
              <span className="absolute bottom-[12px] right-[12px] flex">
                <Tooltip label="You’re not an attendee">
                  <span
                    tabIndex={0}
                    className={FOCUS + 'inline-flex items-center gap-[8px] rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] px-[10px] py-[2px] uppercase text-[var(--color-blue-900)] ' + TITLE_6}
                  >
                    <Icon as={StarFilledIcon} size={12} />
                    Exclusive
                  </span>
                </Tooltip>
              </span>
            )}
          </div>
          <h2 className="type-display mt-[18px] text-balance break-words text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-[var(--text-neutral-heading)]">{title}</h2>
          <p className={'mt-[10px] flex items-center gap-[8px] text-[var(--color-yellow-600)] ' + TITLE_4B}>
            <span aria-hidden className="h-[1.5px] w-[18px] shrink-0 bg-current" />
            <span className="min-w-0 truncate">{people}</span>
          </p>
          <button
            type="button"
            onClick={() => copy(`https://${link}`)}
            aria-label={copied ? 'Link copied' : 'Copy the salon’s link'}
            className={FOCUS + 'mt-[12px] flex max-w-full items-center gap-[8px] rounded-[4px] text-left text-[var(--color-blue-200)] ' + BODY_5A}
          >
            <span className="min-w-0 truncate bg-[var(--color-yellow-600)] px-px text-[var(--text-primary-default)]" aria-live="polite">{copied ? 'Link copied' : link}</span>
            <span className="flex shrink-0"><Icon as={copied ? Tick02Icon : CopyIcon} size={16} /></span>
          </button>
        </div>
        <div className="relative flex flex-col gap-[20px] px-[20px] pb-[20px] pt-[20px] max-[480px]:px-[16px]">
          <span aria-hidden className={notch + 'left-0 -translate-x-1/2'} />
          <span aria-hidden className={notch + 'right-0 translate-x-1/2'} />
          <span aria-hidden className="absolute inset-x-[18px] top-0 border-t-2 border-dashed border-[var(--color-blue-200)]" />
          <div className="flex items-center justify-between gap-[16px]">
            <div className="flex min-w-0 flex-col gap-[2px]">
              <span className={'text-[var(--color-blue-200)] ' + BODY_5A}>{label}</span>
              <span className={TITLE_4B}>{when}</span>
            </div>
            <span className="flex shrink-0"><CodeBars code={code} /></span>
          </div>
          {action && <Button block tone={action.back ? 'yellow' : 'on-color'} onClick={action.onClick}>{action.label}</Button>}
        </div>
      </article>
    </Tilt>
  );
}
