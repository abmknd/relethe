import { useEffect, useId, useRef, useState } from 'react';
import {
  BlockIcon, CopyIcon, Delete02Icon, Flag02Icon, HideIcon, MoreHorizontalCircle01Icon, MuteIcon, Tick02Icon,
  UserAdd02Icon, UserRemove02Icon,
} from '../../assets/system_icons';
import { ConfirmDialog } from './ConfirmDialog';
import { Icon, type Glyph } from './Icon';
import { Tooltip } from './Tooltip';
import { BODY_3A } from './type';

/**
 * POST MENU — what a post's `more-options` opens (owner's reference,
 * 2026-12-14).
 *
 * The reference's list, in our system. The SURFACE and the ROWS are the
 * Profile Menu's (1124:13067): white, a 16 radius, the Neutral 100 hairline,
 * `dropdown-shadow-01`, p-8 around rows of px-12 py-10 on an 8 radius, the
 * label in Body 3A and a 20 glyph on the right. The three rows that act
 * AGAINST someone (Mute, Block, Report) take the error ink and an error tint
 * on hover, the way the reference sets them apart in red.
 *
 *   someone else's post   Copy link, Follow / Unfollow, Hide post,
 *                         Mute, Block, Report post
 *   your own post         Copy link, Delete post
 *
 * Unfollow, Block and Delete ask first, in the same `ConfirmDialog` as the
 * profile's Unfollow. What a choice does to the post is the post's business:
 * the menu reports it through `onOutcome`.
 *
 * GLYPHS, all from the exported set: Copy link, Hide, Mute and Block are
 * the owner's own exports (2026-12-14), the rest were already in.
 *
 * "Save as image" from the reference is left out: it needs the post drawn to
 * a picture, which nothing here does yet, and a row that does nothing is
 * worse than no row.
 */
export type PostOutcome = 'hidden' | 'muted' | 'blocked' | 'reported' | 'deleted';

type Row = {
  label: string;
  glyph?: Glyph;
  danger?: boolean;
  onSelect: () => void;
  /** Keep the menu open after choosing (Copy link shows its tick first). */
  stay?: boolean;
};

export function PostMenu({
  name,
  handle,
  own = false,
  link,
  onOutcome,
}: {
  name: string;
  handle: string;
  own?: boolean;
  /** What Copy link copies. */
  link: string;
  onOutcome?: (o: PostOutcome) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [following, setFollowing] = useState(false);
  const [asking, setAsking] = useState<null | 'unfollow' | 'block' | 'delete'>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    // Any press outside the menu closes it, captured so nothing on the page
    // can swallow it first; a scroll closes it too, since it no longer sits
    // on its dots once the post moves.
    const down = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const scroll = () => setOpen(false);
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 900);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy: Row = {
    label: copied ? 'Link copied' : 'Copy link',
    glyph: copied ? Tick02Icon : CopyIcon,
    stay: true,
    onSelect: () => {
      void navigator.clipboard?.writeText(link).catch(() => undefined);
      setCopied(true);
    },
  };

  const rows: Row[] = own
    ? [
        copy,
        { label: 'Delete post', glyph: Delete02Icon, danger: true, onSelect: () => setAsking('delete') },
      ]
    : [
        copy,
        following
          ? { label: `Unfollow ${handle}`, glyph: UserRemove02Icon, onSelect: () => setAsking('unfollow') }
          : { label: `Follow ${handle}`, glyph: UserAdd02Icon, onSelect: () => setFollowing(true) },
        { label: 'Hide post', glyph: HideIcon, onSelect: () => onOutcome?.('hidden') },
        { label: `Mute ${handle}`, glyph: MuteIcon, danger: true, onSelect: () => onOutcome?.('muted') },
        { label: `Block ${handle}`, glyph: BlockIcon, danger: true, onSelect: () => setAsking('block') },
        { label: 'Report post', glyph: Flag02Icon, danger: true, onSelect: () => onOutcome?.('reported') },
      ];

  const confirm = {
    unfollow: {
      title: `Unfollow ${handle}?`,
      body: 'Their posts will no longer show up in your Following feed. You can still view their profile.',
      action: 'UNFOLLOW',
      run: () => setFollowing(false),
    },
    block: {
      title: `Block ${handle}?`,
      body: `${name} won’t be able to see your posts or message you, and you won’t see theirs.`,
      action: 'BLOCK',
      run: () => onOutcome?.('blocked'),
    },
    delete: {
      title: 'Delete post?',
      body: 'This can’t be undone, and it will be removed from your profile and every feed it appears in.',
      action: 'DELETE',
      run: () => onOutcome?.('deleted'),
    },
  } as const;

  return (
    <div ref={wrap} className="relative flex shrink-0">
      <Tooltip label="More">
        <button
          type="button"
          aria-label="More"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen((o) => !o)}
          className={
            'flex shrink-0 items-center justify-center rounded-[var(--border-radius-round)] text-[var(--icons-neutral-default)] ' +
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
          }
        >
          <Icon as={MoreHorizontalCircle01Icon} size={16} />
        </button>
      </Tooltip>

      {open && (
        /* ON THE DOTS: the menu's top-right corner sits on the trigger's
           top-right and it grows out of that corner, as the reference opens
           it, so the dots are under the menu while it is open. */
        <div
          ref={menu}
          id={id}
          role="menu"
          aria-label={`Options for ${name}’s post`}
          className={
            'absolute -right-[4px] -top-[4px] z-50 flex w-[248px] flex-col overflow-hidden ' +
            'rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
            'origin-top-right motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
          }
          data-node="1124:13067"
        >
          <div className="flex flex-col gap-[2px] p-[8px]">
            {rows.map((r) => (
              <button
                key={r.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  r.onSelect();
                  if (!r.stay) setOpen(false);
                }}
                className={
                  'flex w-full items-center justify-between gap-[10px] rounded-[var(--border-radius-md)] px-[12px] py-[10px] ' +
                  'text-left transition-colors ' +
                  (r.danger
                    ? 'text-[var(--text-error-default)] hover:bg-[var(--surface-error-subtle)]'
                    : 'text-[var(--text-default-heading)] hover:bg-[var(--surface-primary-subtle)]')
                }
              >
                <span className={'min-w-0 flex-1 truncate ' + BODY_3A}>{r.label}</span>
                <span
                  className={
                    'flex size-[20px] shrink-0 items-center justify-center ' +
                    (r.danger ? 'text-[var(--icons-error-default)]' : 'text-[var(--icons-neutral-default)]')
                  }
                >
                  {r.glyph && <Icon as={r.glyph} size={20} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {asking && (
        <ConfirmDialog
          open
          title={confirm[asking].title}
          body={confirm[asking].body}
          action={confirm[asking].action}
          onConfirm={() => {
            confirm[asking].run();
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </div>
  );
}
