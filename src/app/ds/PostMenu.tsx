import { useContext, useEffect, useId, useRef, useState } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { Bin } from '../../assets/spot-illustrations';
import {
  BlockIcon, CopyIcon, Delete02Icon, Flag02Icon, HideIcon, MoreHorizontalCircle01Icon, MuteIcon,
  Tick02Icon, UserAdd02Icon, UserCheck02Icon, UserRemove02Icon,
} from '../../assets/system-icons';
import { BadgeButton } from './BadgeButton';
import { ConfirmDialog } from './ConfirmDialog';
import { DisavowDialog, RetractDialog } from './Disavow';
import { VerdictDialog } from './VerdictDialog';
import { BlockContext, DisavowContext, useFollowing } from './personLink';
import { Icon } from './Icon';
import { PanelDropdown, type PanelRow } from './PanelDropdown';
import { useDismiss } from './useDismiss';
import { Tooltip } from './Tooltip';
import { blueUpdateToast } from './toast';

/**
 * POST MENU — what a post's `more-options` opens (owner's reference,
 * 2026-12-14).
 *
 * The reference's list, in our system, on `PanelDropdown` (padded
 * surface, rounded rows, Body 4A labels and 16 glyphs). The three rows that act
 * AGAINST someone (Mute, Block, Report) take the error ink and an error tint
 * on hover, the way the reference sets them apart in red.
 *
 *   someone else's post   Copy link, Follow / Unfollow, Hide post,
 *                         Mute, Block, Report post
 *   your own post         Copy link, Delete post
 *
 * Unfollow, Block, Report and Delete ask first, in the same `ConfirmDialog` as the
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
  extra = [],
  room = false,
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
  /** Rows that only this place has, after Copy link: Pin, in a room you run. */
  extra?: PanelRow[];
  /** Said in a room: Follow, Copy link, Hide and Report. You share the room
   *  with them, and a thumbs down answers a post you don't care for (owner,
   *  2026-12-23 and 24). */
  room?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [following, setFollowing] = useFollowing(handle);
  const [asking, setAsking] = useState<null | 'unfollow' | 'block' | 'delete' | 'disavow' | 'retract' | 'report'>(null);
  /* A judgement is answered by the gavel, and only then folds the post: the
     fold unmounts this menu, and the gavel with it. */
  const [verdict, setVerdict] = useState<{ title: string; body: string; then?: PostOutcome } | null>(null);
  const disavow = useContext(DisavowContext);
  const profile = subject === 'profile';
  const wrap = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  useDismiss(open, () => setOpen(false), menu, wrap);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 900);
    return () => window.clearTimeout(t);
  }, [copied]);

  /* ON A PROFILE there is no post to fold away, so the choice says itself in
     a toast and the row turns into its own way back. */
  const [muted, setMuted] = useState(false);
  /* The app's list when there is one, so every page knows. */
  const list = useContext(BlockContext);
  const [blockedHere, setBlockedHere] = useState(false);
  const blocked = list ? list.has(handle) : blockedHere;
  const setBlocked = (on: boolean) => (list ? list.set(handle, on) : setBlockedHere(on));
  const mute = () => {
    if (!profile) {
      onOutcome?.('muted');
      return;
    }
    setMuted(!muted);
    blueUpdateToast(muted ? `You’ll see ${handle}’s posts again.` : `You muted ${handle}. Their posts won’t show in your feed.`, { undo: () =>
      setMuted(muted) });
  };

  const copy: Row = {
    label: copied ? 'Link copied' : 'Copy link',
    glyph: copied ? Tick02Icon : CopyIcon,
    stay: true,
    onSelect: () => {
      void navigator.clipboard?.writeText(link).catch(() => undefined);
      setCopied(true);
    },
  };

  const report: Row = {
    label: profile ? 'Report profile' : 'Report post',
    glyph: Flag02Icon,
    danger: true,
    onSelect: () => setAsking('report'),
  };
  const hide: Row = { label: 'Hide post', glyph: HideIcon, onSelect: () => onOutcome?.('hidden') };

  const rows: Row[] = own
    ? [
        copy,
        ...extra,
        { label: 'Delete post', glyph: Delete02Icon, danger: true, onSelect: () => setAsking('delete') },
      ]
    : room ? [
        following
          ? { label: `Following ${handle}`, glyph: UserCheck02Icon, onSelect: () => setAsking('unfollow') }
          : { label: `Follow ${handle}`, glyph: UserAdd02Icon, onSelect: () => setFollowing(true) },
        copy, ...extra, hide, report,
      ] : [
        copy,
        ...extra,
        following
          ? { label: `Unfollow ${handle}`, glyph: UserRemove02Icon, onSelect: () => setAsking('unfollow') }
          : { label: `Follow ${handle}`, glyph: UserAdd02Icon, onSelect: () => setFollowing(true) },
        ...(profile ? [] : [hide]),
        { label: `${muted ? 'Unmute' : 'Mute'} ${handle}`, glyph: MuteIcon, danger: true, onSelect: mute },
        /* DISAVOW sits with the rows that act against someone, before Block:
           the lighter of the two (owner, 2026-12-17). */
        disavow?.has(handle)
          ? { label: 'Retract disavowal', glyph: UserRemove02Icon, onSelect: () => setAsking('retract') }
          : { label: `Disavow ${handle}`, glyph: UserRemove02Icon, danger: true, onSelect: () => setAsking('disavow') },
        blocked
          ? { label: `Unblock ${handle}`, glyph: BlockIcon, onSelect: () => setBlocked(false) }
          : { label: `Block ${handle}`, glyph: BlockIcon, danger: true, onSelect: () => setAsking('block') },
        report,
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
      run: () => {
        if (profile || list) setBlocked(true);
        setVerdict({
          title: `${name.split(' ')[0]} is blocked`,
          body: 'Neither of you sees the other’s posts or messages now. You can unblock them from this menu.',
          then: profile ? undefined : 'blocked',
        });
      },
    },
    report: {
      title: profile ? `Report ${handle}?` : 'Report this post?',
      body: `A person on our team reads it and decides what happens next. ${name} won’t be told it was you.`,
      action: 'REPORT',
      run: () => {
        setVerdict({
          title: 'Thanks for reporting',
          body: `We’ll review this ${profile ? 'profile' : 'post'}. ${name.split(' ')[0]} won’t be told it was you.`,
          then: profile ? undefined : 'reported',
        });
      },
    },
    /* The delete copy is the Feedback States spec's, one line for every
       delete in the product. */
    delete: {
      title: 'Delete this for good?',
      body: 'Once it’s gone, it’s gone. There’s no getting it back.',
      action: 'DELETE',
      run: () => onOutcome?.('deleted'),
    },
  } as const;

  return (
    <div ref={wrap} className="relative flex shrink-0">
      {profile ? (
        /* The profile's 3-dots BADGE: the 32 outline Badge Button beside
           MESSAGE, opening the menu under it. */
        <BadgeButton label="More" glyph={MoreHorizontalCircle01Icon} tone="outline" onClick={() => setOpen((o) => !o)} />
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
          onConfirm={(reasons, words) => disavow?.add({ name, handle, avatar }, reasons, words)}
          onCancel={() => setAsking(null)}
          onDone={() => {
            setAsking(null);
            onOutcome?.('disavowed');
          }}
        />
      )}
      {asking === 'retract' && (
        <RetractDialog name={name} onRetract={() => disavow?.retract(handle)} onClose={() => setAsking(null)} />
      )}
      {verdict && (
        <VerdictDialog
          title={verdict.title}
          body={verdict.body}
          onClose={() => {
            setVerdict(null);
            if (verdict.then) onOutcome?.(verdict.then);
          }}
        />
      )}
      {asking && asking !== 'disavow' && asking !== 'retract' && (
        <ConfirmDialog
          open
          tone={asking === 'delete' ? 'danger' : 'default'}
          art={asking === 'delete' ? <Bin size={120} /> : undefined}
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
