import { useRef, useState } from 'react';
import { Tag01Icon, Tick02Icon } from '../../assets/system-icons';
import { Icon } from './Icon';
import { POST_TAG_MAX, POST_TAGS, type PostTag } from './postTags';
import { useCopied } from './useCopied';
import { useDismiss } from './useDismiss';
import { TITLE_6 } from './type';

/**
 * CHECK TAG: a 28 pill in one colour with a round 16 check inside it. NSFW in
 * the compose modals, and each of a room post's tags (owner, 2026-12-23).
 */
const TONE = {
  primary: {
    fill: 'bg-[var(--surface-primary-subtle)]',
    ink: 'text-[var(--text-primary-default)] ',
    on: 'bg-[var(--surface-primary-default)] text-[var(--text-neutral-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--icons-primary-default)]',
  },
  secondary: {
    fill: 'bg-[var(--surface-secondary-subtle-hover)]',
    ink: 'text-[var(--text-primary-default)] ',
    on: 'bg-[var(--surface-secondary-default-hover)] text-[var(--text-default-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--surface-secondary-default-hover)]',
  },
  success: {
    fill: 'bg-[var(--surface-success-subtle)]',
    ink: 'text-[var(--text-success-deep)] ',
    on: 'bg-[var(--surface-success-default-hover)] text-[var(--text-neutral-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--surface-success-default-hover)]',
  },
  neutral: {
    fill: 'bg-[var(--surface-neutral-subtle)]',
    ink: 'text-[var(--text-default-heading)] ',
    on: 'bg-[var(--surface-neutral-deep)] text-[var(--text-neutral-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--surface-neutral-deep)]',
  },
  warning: {
    fill: 'bg-[var(--surface-warning-subtle)]',
    ink: 'text-[var(--text-warning-default-hover)] ',
    on: 'bg-[var(--surface-warning-default)] text-[var(--text-neutral-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--icons-warning-default)]',
  },
  error: {
    fill: 'bg-[var(--surface-error-subtle)]',
    ink: 'text-[var(--text-error-default)] ',
    on: 'bg-[var(--surface-error-default)] text-[var(--text-neutral-heading)]',
    ring: 'shadow-[inset_0_0_0_1px_var(--icons-error-default)]',
  },
} as const;
export type CheckTagTone = keyof typeof TONE;

const PILL = 'inline-flex h-[28px] shrink-0 items-center gap-[6px] rounded-[var(--border-radius-round)] ' + TITLE_6 + ' ';

export function CheckTag({ checked, onChange, label, tone = 'warning', disabled }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  tone?: CheckTagTone;
  disabled?: boolean;
}) {
  const t = TONE[tone];
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={
        PILL + 'pl-[6px] pr-[12px] ' +
        (disabled ? 'cursor-not-allowed bg-[var(--surface-neutral-subtle)] text-[var(--text-default-placeholder)]' : t.fill + ' ' + t.ink)
      }
    >
      <span
        aria-hidden
        className={
          'grid size-[16px] place-items-center rounded-full p-[2px] transition-colors ' +
          (checked
            ? t.on
            : 'bg-[var(--surface-neutral-default)] ' + (disabled ? 'shadow-[inset_0_0_0_1px_var(--border-neutral-subtle)]' : t.ring))
        }
      >
        {checked && <Icon as={Tick02Icon} size={12} />}
      </span>
      {label}
    </button>
  );
}

/** COPY TAG: NSFW's pill without the check. It holds a code and copies it. */
export function CopyTag({ text, label }: { text: string; label: string }) {
  const [copied, copy] = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={copied ? 'Copied' : label}
      className={PILL + 'relative justify-center px-[12px] ' + TONE.primary.fill + ' ' + TONE.primary.ink}
    >
      <span aria-hidden className={copied ? 'invisible' : ''}>{text}</span>
      {copied && <span aria-live="polite" className="absolute inset-0 grid place-items-center">Copied</span>}
    </button>
  );
}

/** The tags a post carries, between its words and its actions: `BadgeText`'s
 *  6 radius box in the tag's fill, and one ink for all of them, Neutral 600
 *  (owner, 2026-12-24). */
export function PostTagRow({ tags }: { tags: PostTag[] }) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-[8px]">
      {tags.map((k) => (
        <li key={k} className={'rounded-[6px] px-[8px] py-[2px] text-[var(--icons-disabled-default)] ' + TITLE_6 + ' ' + TONE[POST_TAGS[k].tone].fill}>
          {POST_TAGS[k].label}
        </li>
      ))}
    </ul>
  );
}

/** ADD TAGS: NSFW's pill in Blue 50, with the tag glyph where the check is.
 *  It opens the tags in three columns. Up to three at a time. */
export function TagPicker({ value, offered, onChange }: {
  value: PostTag[];
  offered: PostTag[];
  onChange: (v: PostTag[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), wrap);
  const full = value.length >= POST_TAG_MAX;
  return (
    <div ref={wrap} className="relative flex">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={PILL + 'pl-[8px] pr-[12px] ' + TONE.primary.fill + ' ' + TONE.primary.ink}
      >
        <Icon as={Tag01Icon} size={16} />
        Add tags
      </button>
      {open && (
        <div
          role="group"
          aria-label={`Tags, up to ${POST_TAG_MAX}`}
          className={
            'absolute right-0 top-[calc(100%+8px)] z-50 grid origin-top-right grid-cols-[repeat(3,max-content)] gap-[8px] p-[12px] ' +
            'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
            'motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both] [&>button]:w-full'
          }
        >
          {offered.map((k) => {
            const on = value.includes(k);
            return (
              <CheckTag
                key={k}
                tone={POST_TAGS[k].tone}
                label={POST_TAGS[k].label}
                checked={on}
                disabled={!on && full}
                onChange={() => onChange(on ? value.filter((x) => x !== k) : [...value, k])}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
