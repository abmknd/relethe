import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { BadgeIcon } from './BadgeIcon';
import { Avatar } from './Avatar';
import { Icon, type Glyph } from './Icon';
import { SwitchButton } from './Switch';
import {
  MenuLogoutIcon, MenuSupportIcon, MenuSynthesizerIcon, Setting01Icon,
} from '../../assets/system-icons';
import { BODY_3A } from './type';

/**
 * PROFILE MENU — `Profile Menu` 1124:13151, `State=opened` 1124:13057.
 *
 * The avatar in the top nav and the panel it opens. The component has exactly
 * two states and the closed one is a 32 avatar, which is why every one of the
 * 42 page frames shows only that: the open state lives in the component, not on
 * any page. Reading it off a frame was never going to work.
 *
 * `dropdown-panel` 1124:13067 — 248 wide, pinned under the trigger and aligned
 * to its RIGHT edge. Figma places it at x=-216 y=40 against a 32 trigger:
 * -216 + 248 = 32, so the panel's right edge meets the avatar's, and the 40 is
 * the avatar's 32 plus an 8 gap.
 *
 * FIVE ITEMS, A RULE, AND A THEME ROW:
 *
 *     View profile    trailing is a 20px AVATAR, not an icon
 *     Synthesizer     carries a `Nob` count badge, Yellow, white 10px label
 *     Settings        setting-01
 *     Support         page NOT DRAWN — the designer's `What's left` note lists it
 *     Logout
 *     ──────────
 *     Theme           + Switch Button
 *
 * TWO THINGS IN THE FRAME ARE FIGMA SLIPS AND ARE NOT REPRODUCED. The divider
 * is a raw `#e8e8eb` where every other rule in the file is
 * `border/neutral/default`, and the "Theme" label is `Inter` at a raw `#100a0a`
 * where the whole app is Archivo on `text/default/heading`. Both read as a
 * layer pasted in from elsewhere rather than a decision, so this uses the
 * tokens. Flagged rather than silently matched.
 *
 * THE THEME TOGGLE IS DRAWN AND HAS NOTHING BEHIND IT. There is no dark theme
 * in `tokens.css`. It renders because the frame draws it; it is inert, and
 * `onTheme` exists so the day it does something there is a place to put it.
 */

export type ProfileMenuItem = {
  label: string;
  /** The trailing 16px glyph. `View profile` has none — it shows an avatar. */
  glyph?: Glyph;
  /** Figma draws the Synthesizer arrow rotated 180 and flipped on X, which is
   *  a net flip on Y. The mirror belongs to the usage, not the exported file. */
  flipped?: boolean;
  /** The `Nob` count badge in `item-stack`. */
  count?: number;
  /** Shows the 20px avatar in the trailing slot instead of a glyph. */
  avatar?: boolean;
  onSelect?: () => void;
};

/** The five rows of 1128:13310, in the frame's order. Not exported: a caller
 *  that needs different rows passes `items`, and exporting a constant beside a
 *  component costs the file its fast-refresh boundary. */
const PROFILE_MENU_ITEMS: ProfileMenuItem[] = [
  { label: 'View profile', avatar: true },
  { label: 'Synthesizer', glyph: MenuSynthesizerIcon, flipped: true, count: 4 },
  { label: 'Settings', glyph: Setting01Icon },
  { label: 'Support', glyph: MenuSupportIcon },
  { label: 'Logout', glyph: MenuLogoutIcon },
];

/**
 * `Nob` 1128:13197 as the Synthesizer row's count — 16px round,
 * `surface/secondary/default-hover` behind a white 10px label. The 10 is
 * `scale/350`, which is below every type style in the file; it is a number in a
 * dot, not text.
 */
function CountNob({ n }: { n: number }) {
  return (
    <span
      className={
        'inline-flex size-[16px] shrink-0 items-center justify-center rounded-[var(--border-radius-xxl)] ' +
        'bg-[var(--surface-secondary-default-hover)] text-[10px] leading-[16px] text-[var(--text-neutral-heading)]'
      }
    >
      {n}
    </span>
  );
}

export function ProfileMenu({
  name,
  avatar,
  avatarSrc,
  items = PROFILE_MENU_ITEMS,
  onSelect,
  onTheme,
  footer,
  dot = false,
}: {
  /**
   * An unread mark on the avatar: our 8 `Badge Icon`, ringed, on its top
   * right. The phone's top bar sets it, since the messages mark that carries
   * the unread on desktop is not in that bar (mobile-design, 2026-12-16).
   */
  dot?: boolean;
  name: string;
  avatar?: AvatarName;
  avatarSrc?: string;
  items?: ProfileMenuItem[];
  onSelect?: (label: string) => void;
  onTheme?: (dark: boolean) => void;
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();

  // Close on an outside click or on Escape. Both, because a menu that only
  // closes one way strands the keyboard user on every page it appears on —
  // which is all 42 of them.
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative shrink-0" data-node="1124:13151">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Close profile menu' : 'Open profile menu'}
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-[32px] items-center justify-center rounded-[var(--border-radius-round)]"
      >
        <Avatar name={avatar} src={avatarSrc} person={name} size="sm" />
        {dot && (
          <span className="absolute -right-px -top-px flex">
            <BadgeIcon size="md" ring />
          </span>
        )}
      </button>

      {open && (
        <div
          id={id}
          role="menu"
          /* x=-216 against a 32 trigger is right-alignment; y=40 is the
             trigger's 32 plus an 8 gap. `dropdown-shadow-01` is two 10px
             shadows at 2% black, one down and one right. */
          className={
            'absolute right-0 top-[40px] z-50 flex w-[248px] flex-col gap-[2px] overflow-hidden ' +
            'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)]'
          }
          data-node="1124:13067"
        >
          <div className="flex flex-col gap-[2px] p-[8px]">
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                  onSelect?.(item.label);
                }}
                className={
                  'flex w-full items-center justify-between rounded-[var(--border-radius-md)] px-[12px] py-[10px] ' +
                  'text-left transition-colors hover:bg-[var(--surface-primary-subtle)]'
                }
              >
                <span className="flex min-w-0 flex-1 items-center gap-[10px]">
                  {/* BODY 3A, which is `Nav Item` at `lg` — the size every
                      left sidebar in the app sets its rows at. The dropdown
                      is a sidebar that opens downward: same six-ish
                      destinations, same one-line rows, same job. At Body 4A
                      it was the only navigation in the product set two steps
                      smaller than the rest of it. */}
                  <span className={'text-[var(--text-default-heading)] ' + BODY_3A}>{item.label}</span>
                  {item.count !== undefined && <CountNob n={item.count} />}
                </span>
                <span className="flex size-[20px] shrink-0 items-center justify-center overflow-hidden text-[var(--icons-neutral-default)]">
                  {item.avatar ? (
                    <Avatar name={avatar} src={avatarSrc} person={name} size="xs" />
                  ) : (
                    item.glyph && <Icon as={item.glyph} size={16} className={item.flipped ? '-scale-y-100' : undefined} />
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className="h-px w-full bg-[var(--border-neutral-default)]" />

          <div className="flex h-[40px] w-full items-center justify-between px-[20px] py-[10px]">
            <span className={'text-[var(--text-default-heading)] ' + BODY_3A}>Theme</span>
            <SwitchButton
              on={dark}
              size="sm"
              label="Dark theme"
              onChange={(v) => {
                setDark(v);
                onTheme?.(v);
              }}
            />
          </div>
          {footer}
        </div>
      )}
    </div>
  );
}
