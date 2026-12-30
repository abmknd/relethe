import { useEffect, useState, type ReactNode, type Ref } from 'react';
import { Calendar02Icon, Mic02Icon, Tick02Icon, PlusSignIcon, SentIcon } from '../../assets/system-icons';
import { BadgeButton } from './BadgeButton';
import { Icon } from './Icon';
import { FieldCancel } from './Settings';
import { Tooltip } from './Tooltip';
import { BODY_4A, BODY_6 } from './type';

/**
 * CHAT — the three pieces a thread is made of, as `messages / messages`
 * 1128:13796 draws them.
 *
 * They were written inside `app/messages.tsx` because that was the only screen
 * with a thread on it. The assistant panel is the second, so they move here
 * rather than being typed again: the same promotion `CountNob` got when the
 * goals, ice-breaker, signal-log and notification counts turned out to be one
 * component.
 *
 *     Bubble        `bubble` 1163:16129 / 1163:16182, `status-bubble` 1163:16220
 *     MessageMeta   `meta-data` 1163:16040
 *     MessageField  `message-input-wrap` 1145:10418 over `Field` 1163:16243
 */

/**
 * `px-14 py-12` on Body 4A, so one line is 44 and two are 64. THE TAIL IS A
 * CORNER, not a pointer: three corners are 12 and the fourth marks the
 * speaker. Incoming and the status bubble square off the BOTTOM LEFT to
 * 4; outgoing squares the BOTTOM RIGHT, and the file sets that one to 0 rather
 * than 4, which is the asymmetry this reproduces rather than tidies.
 */
const BUBBLE = 'w-full px-[14px] py-[12px] text-[var(--text-default-body)] ' + BODY_4A;

const BUBBLE_TONE = {
  in: 'bg-[var(--surface-neutral-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  out: 'bg-[var(--surface-primary-subtle)] rounded-bl-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  /** Relethe saying what happened (owner, 2026-12-28; it was green). */
  status: 'bg-[var(--color-yellow-100)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  /** A call that is off, or that they moved. */
  'status-off': 'bg-[var(--surface-error-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
} as const;

/**
 * A bubble, with the file's PARAGRAPH SPACING on it.
 *
 * `whitespace-pre-line` was wrong and the frame caught it. 1163:16163 is 108
 * for a four-line text block: 12 + 84 + 12. Four lines of Body 4A are 80, not
 * 84, and the missing 4 is `paragraphSpacing` on the one bubble in the thread
 * that contains a line break. A pre-line break is a line break with no
 * paragraph gap, so it came out 104 and dragged every entry below it 4 up.
 *
 * So a break opens a new paragraph here rather than a new line, and the gap is
 * 4. Single-paragraph bubbles are unaffected, which is why bubbles 1, 3 and 4
 * measured right all along.
 *
 * `children` is for a bubble that holds more than text — the assistant's
 * handoff puts an action under its last paragraph. It takes the same 4.
 */
export function Bubble({
  text,
  tone,
  tail = true,
  children,
}: {
  /** Off for every bubble of a run but its last: the squared corner points at
   *  who spoke, and a run is signed once (`chatRuns.ts`). `top`: the signature is
   *  over the run, as in a salon's chat, so the corner under it is the square one. */
  tail?: boolean | 'top';
  /** Omitted when the bubble's content is all `children` — the assistant's
   *  answers carry a heading and blue links, which a plain string cannot. */
  text?: string;
  tone: keyof typeof BUBBLE_TONE;
  children?: ReactNode;
}) {
  const paras = text ? text.split('\n') : [];
  return (
    <div className={BUBBLE + ' flex flex-col gap-[4px] ' + BUBBLE_TONE[tone] + (tail === 'top' ? ' !rounded-[12px] ' + (tone === 'out' ? '!rounded-tr-[4px]' : '!rounded-tl-[4px]') : tail ? '' : ' !rounded-[12px]')}>
      {paras.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
      {children}
    </div>
  );
}

/**
 * `meta-data` 1163:16040 — a 20 mark and the time at a 4 gap, Body 6 in the
 * placeholder ink. Incoming reads mark-then-time; outgoing reads time-then-mark.
 *
 * IN A GROUP CALL `name` says whose line it is, on both sides: the mark, the
 * first name in dark ink, a comma and the time (owner, 2026-12-26).
 *
 * The mark is passed in rather than resolved here: a thread puts an `Avatar`
 * or the `Brandmark` in it, and which one is the caller's fact, not the
 * component's.
 */
export function MessageMeta({
  side,
  time,
  mark,
  name,
}: {
  side: 'in' | 'out';
  time: string;
  name?: string;
  mark: ReactNode;
}) {
  const stamp = (
    <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>
      {name && <span className="text-[var(--text-default-heading)]">{name}</span>}{name && ', '}{time}
    </span>
  );
  return (
    <span
      className={'flex items-center gap-[4px] ' + (side === 'out' ? 'justify-end' : '')}
      data-node="1163:16040"
      data-part="meta"
    >
      {side === 'in' || name ? <>{mark}{stamp}</> : <>{stamp}{mark}</>}
    </span>
  );
}

/**
 * `message-input-wrap` 1145:10418 — 88 tall on the messages page: a 48 field
 * in a 20 gutter.
 *
 *     48 = 8 + 6 + 20 + 6 + 8, and the 1px `border/neutral/default` is INSIDE
 *     that. A real border put the field at 50 and the wrap at 90 against the
 *     frame's 88.
 *
 * `trailing` is the field's own control: the messages composer places the
 * `FieldBadgeButton` for Schedule, the assistant places Send. `pad` is the
 * gutter, 20 on the page and 16 inside a floating panel, where 20 would read
 * as more than the rest of the card.
 */
export function MessageField({
  value,
  onChange,
  onSend,
  placeholder = 'Start typing...',
  label = 'Message',
  trailing,
  pad = 20,
}: {
  value: string;
  onChange: (text: string) => void;
  onSend: (text: string) => void;
  placeholder?: string;
  label?: string;
  trailing?: ReactNode;
  pad?: 16 | 20;
}) {
  return (
    <form
      className="flex w-full"
      style={{ padding: pad }}
      data-node="1145:10418"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSend(value.trim());
      }}
    >
      <div
        className={
          'flex w-full items-center gap-[8px] rounded-[var(--border-radius-md)] ' +
          'bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
          'shadow-[inset_0_0_0_1px_var(--border-neutral-default)]'
        }
        data-node="1163:16243"
      >
        <input
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          placeholder={placeholder}
          aria-label={label}
          className={
            'min-w-0 flex-1 bg-transparent py-[6px] text-[var(--text-default-body)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
          }
        />
        {trailing}
      </div>
    </form>
  );
}

/**
 * CHAT COMPOSER — the thread's floating message box (owner's reference,
 * audit item 24).
 *
 *     [+] [calendar]  ( Message...                          mic )
 *
 * Two 32 white outlined Badge Buttons (attach, schedule a meeting), then a
 * round 40 field with the mic INSIDE it, on the right. Once there is text
 * the mic gives way to Send in Blue 600, so the one slot is always the next
 * thing to do. It has NO focus ring (owner, 2026-12-21): the caret says it is
 * being typed in. It floats: the caller pins it to the bottom of the thread
 * (`sticky`), and a white fade behind it lets the messages slide under.
 */
export function ChatComposer({
  value,
  onChange,
  onSend,
  onAttach,
  onSchedule,
  onVoice,
  placeholder = 'Message',
  inputRef,
}: {
  value: string;
  onChange: (text: string) => void;
  onSend: (text: string) => void;
  onAttach?: () => void;
  onSchedule?: () => void;
  /** A voice note was sent, `length` as "0:07". */
  onVoice?: (length: string) => void;
  placeholder?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const ready = value.trim().length > 0;
  /* RECORDING takes the field over: a red dot and the running time where the
     words go, a cross to throw it away, and Send in the mic's place. The
     prototype keeps the time only; it never opens the microphone. */
  const [secs, setSecs] = useState<number | null>(null);
  const recording = secs !== null;
  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSecs((s) => (s === null ? s : s + 1)), 1000);
    return () => window.clearInterval(t);
  }, [recording]);
  const length = `${Math.floor((secs ?? 0) / 60)}:${String((secs ?? 0) % 60).padStart(2, '0')}`;
  return (
    <form
      className={
        'sticky bottom-0 z-10 flex w-full items-center gap-[8px] px-[20px] pb-[20px] pt-[24px] ' +
        'bg-[linear-gradient(to_bottom,transparent,var(--surface-neutral-default)_40%)]'
      }
      data-component="chat-composer"
      onSubmit={(e) => {
        e.preventDefault();
        if (recording) {
          onVoice?.(length);
          setSecs(null);
        } else if (ready) onSend(value.trim());
      }}
    >
      <BadgeButton label="Add a file or photo" glyph={PlusSignIcon} onClick={onAttach} />
      <BadgeButton label="Schedule a meeting" glyph={Calendar02Icon} onClick={onSchedule} />
      <div
        className={
          'flex h-[40px] min-w-0 flex-1 items-center gap-[8px] rounded-[var(--border-radius-round)] pl-[16px] pr-[6px] ' +
          'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default),0_4px_16px_0_rgba(0,0,0,0.06)]'
        }
      >
        {recording ? (
          <span role="status" className={'flex min-w-0 flex-1 items-center gap-[8px] text-[var(--text-default-body)] ' + BODY_4A}>
            <span aria-hidden className="size-[8px] shrink-0 rounded-full bg-[var(--surface-error-default)] motion-safe:animate-pulse" />
            Recording {length}
            <span className="ml-auto flex">
              <FieldCancel label="Throw it away" onClick={() => setSecs(null)} />
            </span>
          </span>
        ) : (
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
            placeholder={placeholder}
            aria-label="Message"
            className={
              'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
              'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
            }
          />
        )}
        {ready || recording ? (
          <button
            type="submit"
            aria-label="Send"
            className={
              'grid size-[28px] shrink-0 place-items-center rounded-full bg-[var(--surface-primary-default)] ' +
              'text-[var(--text-neutral-heading)] motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
            }
          >
            <Icon as={SentIcon} size={16} />
          </button>
        ) : (
          <Tooltip label="Record a voice note">
            <button
              type="button"
              aria-label="Record a voice note"
              onClick={onVoice && (() => setSecs(0))}
              className="grid size-[28px] shrink-0 place-items-center rounded-full text-[var(--icons-neutral-default)]"
            >
              <Icon as={Mic02Icon} size={16} />
            </button>
          </Tooltip>
        )}
      </div>
    </form>
  );
}

/** AN ANSWER UNDER A MESSAGE, never on its bubble: Synth's two choices, and what you
 *  can do about a booked call in Messages (owner, 2026-12-28). They share the row, 8
 *  apart and 8 under the bubble. The one we'd expect is blue and last. */
export function ChatChoice({ label, tone, picked = false, retired = false, onClick }: {
  label: string;
  tone: 'grey' | 'blue';
  picked?: boolean;
  /** The other one was chosen and this one is closed. */
  retired?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={retired || picked}
      aria-pressed={picked || undefined}
      className={
        'flex h-[32px] min-w-0 flex-1 items-center justify-center gap-[6px] rounded-[12px] px-[12px] transition-colors ' + BODY_4A + ' ' +
        (tone === 'blue'
          ? 'bg-[var(--surface-primary-subtle)] enabled:hover:bg-[var(--surface-primary-subtle-hover)] '
          : 'bg-[var(--surface-neutral-subtle)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] enabled:hover:bg-[var(--surface-neutral-subtle-hover)] ') +
        (picked
          ? 'text-[var(--color-blue-400)]'
          : retired
            ? 'text-[var(--text-default-placeholder)]'
            : 'text-[var(--text-default-body)]')
      }
    >
      {picked && (
        <span aria-hidden className="grid size-[16px] shrink-0 place-items-center rounded-full bg-[var(--color-blue-200)] text-[var(--icons-neutral-on-color)]">
          <Icon as={Tick02Icon} size={12} />
        </span>
      )}
      <span className="truncate">{label}</span>
    </button>
  );
}
