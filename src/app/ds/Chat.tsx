import type { ReactNode } from 'react';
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
 * speaker. Incoming and the green status bubble square off the BOTTOM LEFT to
 * 4; outgoing squares the BOTTOM RIGHT, and the file sets that one to 0 rather
 * than 4, which is the asymmetry this reproduces rather than tidies.
 */
const BUBBLE = 'w-full px-[14px] py-[12px] text-[var(--text-default-body)] ' + BODY_4A;

const BUBBLE_TONE = {
  in: 'bg-[var(--surface-neutral-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  out: 'bg-[var(--surface-primary-subtle)] rounded-bl-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  status: 'bg-[var(--surface-success-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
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
  children,
}: {
  /** Omitted when the bubble's content is all `children` — the assistant's
   *  answers carry a heading and blue links, which a plain string cannot. */
  text?: string;
  tone: keyof typeof BUBBLE_TONE;
  children?: ReactNode;
}) {
  const paras = text ? text.split('\n') : [];
  return (
    <div className={BUBBLE + ' flex flex-col gap-[4px] ' + BUBBLE_TONE[tone]}>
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
 * The mark is passed in rather than resolved here: a thread puts an `Avatar`
 * or the `Brandmark` in it, and which one is the caller's fact, not the
 * component's.
 */
export function MessageMeta({
  side,
  time,
  mark,
}: {
  side: 'in' | 'out';
  time: string;
  mark: ReactNode;
}) {
  const stamp = (
    <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>{time}</span>
  );
  return (
    <span
      className={'flex items-center gap-[4px] ' + (side === 'out' ? 'justify-end' : '')}
      data-node="1163:16040"
    >
      {side === 'in' ? <>{mark}{stamp}</> : <>{stamp}{mark}</>}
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
          'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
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
