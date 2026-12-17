import { useContext, useEffect, useId, useRef, useState } from 'react';
import type { AvatarName } from '../../assets/avatars';
import {
  BlockIcon, CopyIcon, Delete02Icon, Flag02Icon, HideIcon, MoreHorizontalCircle01Icon, MoreHorizontalIcon, MuteIcon,
  Tick02Icon, UserAdd02Icon, UserRemove02Icon,
} from '../../assets/system-icons';
import { BadgeButton } from './BadgeButton';
import { ConfirmDialog } from './ConfirmDialog';
import { DisavowDialog } from './Disavow';
import { DisavowContext } from './personLink';
import { Icon } from './Icon';
import { PanelDropdown, type PanelRow } from './PanelDropdown';
import { useDismiss } from './useDismiss';
import { Tooltip } from './Tooltip';

/**
 * POST MENU — what a post's `more-options` opens (owner's reference,
 * 2026-12-14).
 *
 * The reference's list, in our system, on `PanelDropdown` (no surface
 * padding, rows edge to edge, Body 4A labels and 16 glyphs). The three rows that act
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
export type PostOutcome = 'hidden' | 'muted' | 'blocked' | 'reported' | 'deleted' | 'disavowed';

type Row = PanelRow;

export function PostMenu({
  name,
  handle,
  avatar,
  own = false,
  link,
  onOutcome,
  subject = 'post',
}: {
  name: string;
  handle: string;
  avatar?: AvatarName;
  own?: boolean;
  /**
   * WHAT THE MENU IS ABOUT (audit item 21). `post`: the dots in a post's
   * header. `profile`: the 3-dots badge beside MESSAGE on someone's page,
   * the same menu without the post's own rows (Hide post becomes nothing,
   * Report post becomes Report profile) and opening under its badge.
   */
  subject?: 'post' | 'profile';
  /** What Copy link copies. */
  link: string;
  onOutcome?: (o: PostOutcome) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [following, setFollowing] = useState(false);
  const [asking, setAsking] = useState<null | 'unfollow' | 'block' | 'delete' | 'disavow'>(null);
  const disavow = useContext(DisavowContext);
  const profile = subject === 'profile';
  const wrap = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  useDismiss(open, () => setOpen(false), menu);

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
        ...(profile ? [] : [{ label: 'Hide post', glyph: HideIcon, onSelect: () => onOutcome?.('hidden') }]),
        { label: `Mute ${handle}`, glyph: MuteIcon, danger: true, onSelect: () => onOutcome?.('muted') },
        /* DISAVOW sits with the rows that act against someone, before Block:
           the lighter of the two (owner, 2026-12-17). */
        { label: `Disavow ${handle}`, glyph: UserRemove02Icon, danger: true, onSelect: () => setAsking('disavow') },
        { label: `Block ${handle}`, glyph: BlockIcon, danger: true, onSelect: () => setAsking('block') },
        {
          label: profile ? 'Report profile' : 'Report post',
          glyph: Flag02Icon,
          danger: true,
          onSelect: () => onOutcome?.('reported'),
        },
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
      {profile ? (
        /* The profile's 3-dots BADGE: the 32 outline Badge Button beside
           MESSAGE, opening the menu under it. */
        <BadgeButton label="More" glyph={MoreHorizontalIcon} tone="outline" onClick={() => setOpen((o) => !o)} />
      ) : (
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
      )}

      {open && (
        /* ON THE DOTS: the menu sits on the trigger from its top-right corner
           and grows out of it, as the reference opens it. */
        <PanelDropdown
          menuRef={menu}
          id={id}
          place={profile ? 'below' : 'over'}
          label={profile ? `Options for ${name}` : `Options for ${name}’s post`}
          rows={rows}
          onClose={() => setOpen(false)}
        />
      )}

      {asking === 'disavow' && (
        <DisavowDialog
          name={name}
          handle={handle}
          onConfirm={(reasons) => {
            disavow?.({ name, handle, avatar }, reasons);
            setAsking(null);
            onOutcome?.('disavowed');
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking && asking !== 'disavow' && (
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
