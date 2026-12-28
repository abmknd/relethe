import { useContext, useState, type ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { BadgeButton } from './BadgeButton';
import { Avatar } from './Avatar';
import { Burst, POP_OFF, POP_ON } from './Burst';
import { Icon } from './Icon';
import { MediaViewer, VideoPlayer } from './Media';
import { compactCount } from './count';
import { ReplyContext, useBarred, usePersonLink, ViewerHandleContext } from './personLink';
import { ComposeReply } from './Modal';
import { PersonPeek } from './PersonPeek';
import { ShareMenu } from './ShareMenu';
import type { PanelRow } from './PanelDropdown';
import { PostMenu, type PostOutcome } from './PostMenu';
import { blueUpdateToast } from './toast';
import { ButtonText } from './Button';
import { Tooltip } from './Tooltip';
import { UserMeta } from './UserMeta';
import { VerifiedBadge } from './VerifiedBadge';
import { PostTagRow } from './CheckTag';
import type { PostTag } from './postTags';
import {
  Bookmark02Icon, ClapFilledIcon, ClapIcon, FavouriteIcon, FileAttachmentIcon, MessageMultiple02Icon, PinIcon,
  MoreHorizontalCircle01Icon, Share05Icon, Tag01Icon, ThumbsDownFilledIcon, ThumbsDownIcon, WifiLocationIcon,
} from '../../assets/system-icons';
import { BODY_3A, BODY_4A, BODY_5B, TITLE_4B, TITLE_6, USER_META_NAME, type UserMetaSize } from './type';

/**
 * THE POST FAMILY — Figma `Post`, as placed in `home / feed` 750:184.
 *
 * The feed places six instances: 1187:23929, 1211:47153, 1187:24116,
 * 1187:24192, 1187:24268, 1187:24344. Read from the first (text only) plus the
 * three that carry media.
 *
 * THIS REPLACES AN INLINE POST IN `AppShell.tsx` THAT PREDATED THE COMPONENT,
 * and the differences are not cosmetic. Four of them:
 *
 *   1. PADDING IS NOT UNIFORM. `pt-20 pb-16 px-20`, not `p-20`. The bottom is
 *      4px tighter because the action bar's own 6px of button padding already
 *      pays for part of it.
 *   2. THE INTERNAL GAP IS 12, NOT 16. `post-content` stacks user-header,
 *      caption and media on a 12 gap; `post-container` puts 8 between the body
 *      and the action bar. The old 16 made every post 4px tall per gap.
 *   3. THE ECHO GLYPH IS NOT `approximately-equal-circle`. That was the
 *      pre-component feed's. `action-icon` Type=echo drew `keyframes-double`
 *      when this file was written and draws `wifi-location` now — a location
 *      pin under two signal arcs. Third reading, so the lesson is the glyph
 *      and not the name: re-read Type=echo from the component rather than
 *      from whatever the last version of this comment said.
 *   4. SAVE AND SHARE ARE NOT `icons/neutral/default`. Every action in this
 *      component, glyph and count alike, is `icons/disabled/default` #585454.
 *      `icons/neutral/default` #100a0a is not among the node's variables at
 *      all, which is how the old reading was caught.
 *
 * HEIGHT CHECK, because this is the component where a 1px error compounds six
 * times. The text-only post: pt 20 + (40 header + 12 + 60 caption) + 8 + 28
 * action bar + pb 16 + 1 border = 185, which is what Figma reports for
 * 1187:23929. The 205 one is the same with a four-line caption.
 *
 * STATES THAT ARE IN THE NODE AND NOT YET IN THIS FILE. `get_variable_defs` on
 * 1187:23929 returns five colours nothing at rest uses:
 * `surface/primary/subtle`, `icons/primary/default`,
 * `icons/primary/default-hover`, `surface/error/default` and
 * `icons/error/default-hover`. The first is the action pill's hover — it is the
 * only paintable background in the component and the only unexplained surface,
 * so it is implemented. The other four belong to the LIKED and ECHOED/SAVED on
 * states, which no frame in `home / feed` shows. They are left out rather than
 * assigned by inference: read them off the `action-icon` set when a frame
 * places one.
 */

/** Figma's `Post Media` 1207:26164 — a Type axis that swaps one media child.
 *
 *  `aspect` is width/height and is the IMAGE's own ratio, not a fixed box: the
 *  frame's photo post is 276.438 tall because 384 / (1478/1064) is 276.438.
 *  Video is the one fixed ratio, 1280/720.
 *
 *  `Gif Media` is the fourth arm of the axis and no frame in `home / feed`
 *  places one, so it is absent for the same reason `Badge Icon Shape=star` is. */
export type PostMediaSpec =
  | { kind: 'video'; src?: string; poster?: string; aspect?: string }
  | { kind: 'photo'; photos: { src: string; aspect: string; alt?: string }[] }
  | { kind: 'link'; src: string; aspect: string; subject: string; source: string }
  | { kind: 'file'; name: string; size: string };

export type PostRecord = {
  name: string;
  handle: string;
  /** Relative for recent posts, an absolute date past a week — the frame shows
   *  both, so this is a formatted string and not a Date. */
  time: string;
  body: string;
  avatar?: AvatarName;
  avatarSrc?: string;
  /** Draws `Verified Badge` beside the name. */
  verified?: boolean;
  media?: PostMediaSpec | null;
  likes: number;
  replies: number;
  echoes: number;
  /**
   * `Action Icon` at `Status=active`, as the FRAME sets it per post. These are
   * not decoration: `home / feed` likes posts 1 and 4 and echoes post 2, and
   * `home / bookmarks` has every row saved, because a list of saved posts is a
   * list of things you saved. Figma states them per instance, so they
   * belong on the record rather than being defaulted off everywhere.
   */
  liked?: boolean;
  echoed?: boolean;
  saved?: boolean;
  /** Your own claps, which `likes` counts already. A room's posts have claps
   *  where the feed has likes. */
  claps?: number;
  /** Thumbs down, which only a room's posts have. The count includes yours. */
  dislikes?: number;
  disliked?: boolean;
};

// `VerifiedBadge` lives in `./VerifiedBadge` — it is a three-paint mark and
// cannot go through `Icon`, which paints in `currentColor` only.

/**
 * USER HEADER — `user-header` 1183:5401.
 *
 * Name, badge, a 4px `Badge Icon` separator and the timestamp on one row; the
 * handle underneath with NO gap between the two rows. `icons/neutral/subtle`
 * #c3c1c1 is the dot, and it is drawn rather than exported because a circle has
 * no design in it.
 *
 * The name block is `flex-1 min-w-0` twice over — on `user-meta` and on
 * `user-id` — so a long name truncates instead of pushing the more-options
 * control off the row.
 */
export function UserHeader({
  name, handle, time, avatar, avatarSrc, verified,
  trailing, onMore, onProfile: onProfileProp, size = 'small', status,
}: Pick<PostRecord, 'name' | 'handle' | 'avatar' | 'avatarSrc' | 'verified'> & {
  time?: string;
  /**
   * Opens `profile / others` 1241:55466. The AVATAR AND THE NAME BLOCK are the
   * hit area and the timestamp is not, which is the split Figma draws: the dot
   * and the time sit outside `user-id`, the layer the prototype links from.
   */
  onProfile?: () => void;
  /**
   * The row's trailing control. Figma models this as four sibling layers that
   * are hidden per placement — `more-options`, `Badge Button`, `Button`, and a
   * `Badge Text` inside `user-meta`. A post turns on `more-options`; a
   * `who-to-follow` row turns on `Badge Button` and turns `more-options` off.
   * One slot covers both without pretending the layers are one component.
   *
   * Omitted gives `more-options`, which is what the Post places. Pass `null`
   * for a row with no trailing control at all.
   */
  trailing?: ReactNode;
  /**
   * `Badge Text` inside `user-meta`, which is a SIBLING of `user-id` rather
   * than part of the name row — `user-meta` is `flex gap-6 items-start` over
   * [user-id] [Badge Text], so the pill sits beside the two-line name block and
   * aligns to the top of it, not inline after the name.
   *
   * The match cards are what place it: `Upcoming` is `Status=default` (Blue 50
   * behind `text/default/highlight-blue`) and `Met` is `Status=success` (Green
   * 50 behind `text/success/deep`). It is hidden on the post and on every
   * `follow-profile`, where the row's own note is a Badge Text one level up.
   */
  status?: ReactNode;
  /**
   * THE NAME HAS A SIZE AXIS AND THE DEFAULT WAS WRONG ON EVERY CARD.
   *
   *     small   Title 4B, 14/20   a `follow-profile` row (I1208:32706;1180:11846)
   *     big     Title 3,  16/20   a card (I1211:52376;1211:47471, I1211:48908;1211:47869)
   *
   * The handle stays 14/20 in both, the avatar stays 40 in both, and the block
   * is 40 tall either way — which is exactly why measuring the frame never
   * caught it. Only `get_design_context` on the header says which.
   *
   * `small` is the default because the narrow 320 column places far more of
   * them; the 424 cards pass `big`. The two are `UserMeta`'s.
   */
  size?: UserMetaSize;
  onMore?: () => void;
}) {
  const onProfile = usePersonLink({ avatar, handle, name }, onProfileProp);
  const who = { avatar, handle, name };
  return (
    <UserMeta
      size={size}
      art={
        <span
          className={onProfile ? 'flex shrink-0 cursor-pointer' : 'flex shrink-0'}
          onClick={onProfile}
          role={onProfile ? 'link' : undefined}
          tabIndex={onProfile ? -1 : undefined}
          aria-hidden={onProfile ? true : undefined}
        >
          <PersonPeek who={who}>
            <Avatar name={avatar} src={avatarSrc} person={name} size="lg" />
          </PersonPeek>
        </span>
      }
      name={
        <div
          className={
            'flex min-w-0 items-center justify-center gap-[6px] ' +
            (onProfile ? 'cursor-pointer hover:underline' : '')
          }
          onClick={onProfile}
          role={onProfile ? 'link' : undefined}
          tabIndex={onProfile ? 0 : undefined}
          onKeyDown={onProfile ? (e) => { if (e.key === 'Enter') onProfile(); } : undefined}
        >
          <PersonPeek who={who}>
            <p className={'truncate text-[var(--text-default-heading)] ' + USER_META_NAME[size]}>{name}</p>
          </PersonPeek>
          {verified && <VerifiedBadge label={`${name} is verified`} />}
        </div>
      }
      time={time}
      tags={status}
      detail={handle}
      trailing={
        trailing === undefined ? (
          <button
            type="button"
            aria-label="More"
            onClick={onMore}
            className="flex shrink-0 items-center justify-center text-[var(--icons-neutral-default)]"
          >
            <Icon as={MoreHorizontalCircle01Icon} size={16} />
          </button>
        ) : (
          trailing
        )
      }
    />
  );
}

/** The 15% black wash both `Video Media` and `Link Media` lay over their
 *  thumbnail, so white sits on a photo of any brightness. */
const MEDIA_SCRIM = 'pointer-events-none absolute inset-0 bg-[rgba(0,0,0,0.15)]';

/**
 * THE FRAME FOLLOWS THE FILE. A post's photo or video is drawn at the asset's
 * own aspect, not cropped into one landscape box (owner's direction,
 * 2026-12-14, with Twitter and Substack as the reference: both size the frame
 * to the media). `aspect` on the record is the FILE'S width/height, read off
 * the file itself.
 *
 *   landscape   fills the 384 column, as tall as its shape makes it
 *   square      384 x 384
 *   portrait    capped at MEDIA_MAX_H tall and narrowed to keep its shape,
 *               sitting left the way both references sit it: a 9:16 clip is
 *               270 x 480, a 2:3 photo 320 x 480
 *
 * The cap is what stops a phone video running the length of the feed.
 */
const MEDIA_MAX_H = 480;

/** `'1280/720'` -> 1.777. */
const ratio = (aspect: string) => {
  const [w, h] = aspect.split('/').map(Number);
  return w && h ? w / h : 16 / 9;
};

/** The frame's box for an asset of this aspect. */
const mediaFrame = (aspect: string) => ({
  width: `min(100%, ${Math.round(MEDIA_MAX_H * ratio(aspect))}px)`,
});

/** `Photo Media` 1206:26125 — a row of `Photo Container`s on an 8 gap, each
 *  `min-w-188` so two fit the 384 column exactly (188 + 8 + 188). */
function PhotoMedia({ photos, onOpen }: {
  photos: { src: string; aspect: string; alt?: string }[];
  /** Opens the expanded viewer on this photo. */
  onOpen?: (index: number) => void;
}) {
  return (
    <div className="flex w-full items-start gap-[8px]" data-node="1206:26125">
      {photos.map((p, i) => (
        <button
          type="button"
          key={p.src}
          aria-label={p.alt ? `Open image: ${p.alt}` : 'Open image'}
          onClick={() => onOpen?.(i)}
          /* One photo takes its own frame; two or more share the row at the
             component's 188 minimum and crop to it, as `Photo Media` draws. */
          style={photos.length === 1 ? mediaFrame(p.aspect) : undefined}
          className={
            'flex cursor-zoom-in flex-col items-start overflow-hidden rounded-[12px] ' +
            (photos.length === 1 ? '' : 'min-w-[188px] flex-1 ') +
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
          }
        >
          <div className="w-full" style={{ aspectRatio: p.aspect }}>
            <img src={p.src} alt={p.alt ?? ''} className="size-full object-cover" />
          </div>
        </button>
      ))}
    </div>
  );
}

/** `Link Media` 1206:26133 — a `Thumbnail Container`, the scrim, a `link-subject`
 *  chip on `surface/neutral/deep`, and the bare host underneath on a 6 gap.
 *
 *  The chip's 4px radius is a literal in the file, not `Border/Radius/xs` (2),
 *  so it stays a literal here. */
function LinkMedia({ src, aspect, subject, source }: {
  src: string; aspect: string; subject: string; source: string;
}) {
  return (
    <div className="flex w-full flex-col items-start gap-[6px]" data-node="1206:26133">
      <div className="relative w-full overflow-hidden rounded-[12px]">
        <div className="w-full" style={{ aspectRatio: aspect }}>
          <img src={src} alt="" className="size-full object-cover" />
        </div>
        <div className={MEDIA_SCRIM} />
        <p
          className={
            'absolute bottom-[12px] left-[12px] flex items-center justify-center rounded-[4px] ' +
            'bg-[var(--surface-neutral-deep)] p-[4px] text-[var(--text-neutral-heading)] ' + TITLE_6
          }
        >
          {subject}
        </p>
      </div>
      <p className={'text-[var(--text-default-subtle)] ' + TITLE_6}>{source}</p>
    </div>
  );
}

export function PostMedia({ media, onOpen }: {
  media: PostMediaSpec;
  /** Opens the expanded viewer: a photo's index, or the video's current time. */
  onOpen?: (at: number) => void;
}) {
  if (media.kind === 'video') {
    const aspect = media.aspect ?? '1280/720';
    return (
      <div style={mediaFrame(aspect)}>
        <VideoPlayer src={media.src} poster={media.poster} aspect={aspect} onExpand={onOpen} />
      </div>
    );
  }
  if (media.kind === 'file') {
    return (
      <div className="flex w-full items-center gap-[8px] rounded-[12px] bg-[var(--surface-primary-subtle)] p-[12px] text-[var(--icons-neutral-default)]">
        <Icon as={FileAttachmentIcon} size={16} />
        <span className={'min-w-0 flex-1 truncate text-[var(--text-default-heading)] ' + BODY_4A}>{media.name}</span>
        <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_5B}>{media.size}</span>
      </div>
    );
  }
  if (media.kind === 'photo') return <PhotoMedia photos={media.photos} onOpen={onOpen} />;
  return <LinkMedia {...media} />;
}

/**
 * The post's media at full size, inside `MediaViewer`. The frame is sized
 * from the window and the asset's own aspect, so a portrait photo and a
 * 16:9 clip each fill as much of the screen as they can without cropping.
 */
function ExpandedMedia({ media, at, onClose }: { media: PostMediaSpec; at: number; onClose: () => void }) {
  if (media.kind === 'video') {
    const aspect = media.aspect ?? '1280/720';
    return (
      <div style={{ width: `min(100%, calc((100vh - 200px) * ${ratio(aspect)}))` }}>
        <VideoPlayer src={media.src} poster={media.poster} aspect={aspect} large autoPlay startAt={at} onShrink={onClose} />
      </div>
    );
  }
  if (media.kind === 'file') return null; /* A file has nothing to enlarge. */
  if (media.kind === 'photo') {
    const p = media.photos[at] ?? media.photos[0];
    return (
      <img
        src={p.src}
        alt={p.alt ?? ''}
        /* THE FILE'S OWN SHAPE, NOT THE FEED'S. The feed crops to the
           declared aspect; here the whole picture is shown, so the box hugs
           the image and the 12 radius lands on its corners. */
        className="block h-auto max-h-full w-auto max-w-full rounded-[12px]"
      />
    );
  }
  return null;
}

/**
 * ACTION ICON — `Action Icon` 1054:5152, a 12-variant component set.
 *
 *     Status  default · hover · active
 *     Type    like · comment · echo · save
 *
 * THE GLYPH NEVER CHANGES. All three statuses of a type draw the same node at
 * the same insets; only the ink does, which is why this is a colour table and
 * not three icons. Read off the set's own variables:
 *
 *                default        hover                    active
 *     like       disabled       error/default-hover      error/default  + FILL
 *     comment    disabled       primary/default-hover    primary/default
 *     echo       disabled       success/default-hover    success/default + FILL
 *     save       disabled       secondary/default-hover  secondary      + FILL
 *
 * Three of the four fill when active, so the outline-only one is comment. The
 * glyphs ship `fill="none"` with a `currentColor` stroke, so filling is a CSS
 * override on the path rather than a second icon.
 *
 * ECHO FILLS ONLY ITS CLOSED PATH, WHICH IS WHY IT CANNOT USE `[&_path]`. The
 * glyph is three paths — two open signal arcs over a closed pin — and `fill` on
 * an open path fills the region its ends imply, so filling all three turns the
 * arcs into solid half-discs. `path[d$="Z"]` picks the pin by the thing that
 * makes it fillable rather than by its position, which matters because the
 * position is exactly what moved last time.
 *
 * THE RULE IS THE COMPONENT'S, NOT THIS DRAWING'S. `figma-screens` still
 * holds frames from before the glyph changed, and the active echo in them is
 * `keyframes-double` with its DIAMOND solid and its chevron left as an outline.
 * Closed path filled, open path not, across two different glyphs — so the
 * selector is the component's behaviour and not a coincidence of the new pin.
 *
 * ECHO'S ACTIVE INK IS SUCCESS 700, NOT THE 600 THE TABLE ABOVE NAMES, and this
 * component has been drawing the wrong one. Measured rather than read: the only
 * saturated green anywhere in `home / feed`, `profile / yours` or
 * `home / activity-echoes` is #00c310, over 181, 182 and 1072 sampled pixels,
 * and the active variant exported from the component is #00c310 on both its
 * stroke and its pin fill. #00f314 — `icons/success/default` — is drawn
 * nowhere. The token that carries 700 is `icons/success/default-hover`, which
 * is the alias the synth's own resting success bars already reach for, so
 * the odd name is the file's and not this component's.
 *
 * That leaves hover and active resolving to the same green. Status=hover was
 * not among the variants exported, so which step it takes is unread, and
 * guessing it would be the third wrong reading of this one icon.
 *
 * `hover` is a browser state, so it is CSS here and not a prop, per the
 * folder's rule 4. That leaves `active` as the only argument.
 */
const ACTION_TONE = {
  /* `fill` is the hover pill, in the action's OWN family at its 50 step
     (owner's direction, 2026-12-14): a red heart lifts on Red 50, a blue
     reply on Blue 50, a green echo on Green 50, a yellow save on Yellow
     50. Share has no colour of its own, so it keeps Grey 50. */
  like: {
    on: 'text-[var(--icons-error-default)] [&_path]:fill-current',
    off: 'hover:text-[var(--icons-error-default-hover)]',
    fill: 'hover:bg-[var(--surface-error-subtle)]',
  },
  /** A room's applause, where the feed has a like (owner, 2026-12-25). Every
   *  press is one more, so it only ever turns on. */
  clap: {
    on: 'text-[var(--icons-success-default-hover)]',
    off: 'hover:text-[var(--icons-success-default-hover)]',
    fill: 'hover:bg-[var(--surface-success-subtle)]',
  },
  comment: {
    on: 'text-[var(--icons-primary-default)]',
    off: 'hover:text-[var(--icons-primary-default-hover)]',
    fill: 'hover:bg-[var(--surface-primary-subtle)]',
  },
  echo: {
    on: 'text-[var(--icons-success-default-hover)] [&_path[d$="Z"]]:fill-current',
    off: 'hover:text-[var(--icons-success-default-hover)]',
    fill: 'hover:bg-[var(--surface-success-subtle)]',
  },
  save: {
    on: 'text-[var(--icons-secondary-default)] [&_path]:fill-current',
    off: 'hover:text-[var(--icons-secondary-default-hover)]',
    fill: 'hover:bg-[var(--surface-secondary-subtle)]',
  },
  /** A room's third action, where the feed has echo. */
  dislike: {
    on: 'text-[var(--icons-warning-default)]',
    off: 'hover:text-[var(--icons-warning-default)]',
    fill: 'hover:bg-[var(--surface-warning-subtle)]',
  },
  /** `action-share` is NOT an Action Icon. It has no Status axis in the file,
   *  so it stays `icons/disabled/default` and only the cursor reacts. */
  share: { on: '', off: '', fill: 'hover:bg-[var(--surface-neutral-subtle)]' },
} as const;

export type ActionType = keyof typeof ACTION_TONE;

/**
 * An action pill: `p-6` around a 16 glyph, so 28 tall. The count rides beside
 * it in Body 5B.
 *
 * THE COUNT DOES NOT TAKE THE ACTIVE INK. `action-like` keeps its label on
 * `icons/disabled/default` in every variant of the set, so a liked post shows a
 * red heart beside a grey 48. That looked like a bug and is not.
 *
 * HOVER IS THE PILL ITSELF: fully rounded, `surface/neutral/subtle` (Grey 50)
 * behind the glyph and count, as the file draws it. It fades in rather than
 * cutting on.
 *
 * PRESSING A TOGGLE MOVES IT (owner's direction, 2026-12-14, after a like
 * motion reference; drawn in the kit's own inks):
 *
 *   on    the glyph squashes small, springs past full size and settles
 *   off   a small dip and back
 *   like  turning on also throws a ring of eight dots in the heart's own red,
 *         which shrink and fade inside half a second
 *   count rolls one line, up when it rises and down when it falls
 *
 * Nothing plays on first paint: each animation is keyed to a press, so a
 * post that loads already liked just shows a red heart. All of it sits behind
 * `motion-safe:`.
 */

/** A number that rolls a line when it changes. The previous value leaves as
 *  the new one arrives, both inside one clipped line, so the row never
 *  shifts height. */
/**
 * WHAT A PLACE ADDS TO A POST. A room's posts are the feed's own `Post` and
 * `Reply` with these: the feed passes none of them.
 */
export type PostExtras = {
  /**
   * A ROOM'S ACTIONS (owner, 2026-12-23): clap, comment and thumbs down; then
   * how many tags the post carries, which is not a button, and save. No echo,
   * no share, and a menu of Hide and Report. `tags` is left out of a comment.
   */
  room?: {
    tags?: PostTag[];
    /** Someone you blocked, shown because you asked: there is nothing to press. */
    still?: boolean;
  };
  /** Its own header, for a post that a place introduces rather than a person. */
  head?: (trailing: ReactNode) => ReactNode;
  /** Beside the name: Owner, Admin. */
  status?: ReactNode;
  /** Pinned, which a badge before the 3-dots says. A function: you pinned it, so
   *  pressing the badge takes it down. */
  pinned?: boolean | (() => void);
  /** Menu rows after Copy link. */
  rows?: PanelRow[];
  link?: string;
  /** The place's own answer to Hide, Mute, Report or Delete. A `Post` then
   *  leaves its one-line notice to the place. */
  onOutcome?: (o: PostOutcome) => void;
  /** One more clap from you. */
  onClap?: () => void;
  /** Keeps a press after the post leaves the screen. */
  onToggle?: (what: 'liked' | 'disliked' | 'echoed' | 'saved', on: boolean) => void;
};

function RollingCount({ value }: { value: number }) {
  const said = compactCount(value);
  const [roll, setRoll] = useState<{ cur: number; prev: string | null; up: boolean }>({
    cur: value, prev: null, up: true,
  });
  /* 1,240 to 1,241 reads 1.2k either way, so nothing rolls. */
  if (roll.cur !== value) setRoll({ cur: value, prev: compactCount(roll.cur) === said ? null : compactCount(roll.cur), up: value > roll.cur });
  /* Written out whole: Tailwind reads source text, so a class assembled at
     runtime is never generated. */
  const out = roll.up
    ? 'motion-safe:animate-[rb-count-out-up_360ms_cubic-bezier(.37,0,.63,1)_both]'
    : 'motion-safe:animate-[rb-count-out-down_360ms_cubic-bezier(.37,0,.63,1)_both]';
  const into = roll.up
    ? 'motion-safe:animate-[rb-count-in-up_360ms_cubic-bezier(.37,0,.63,1)_both]'
    : 'motion-safe:animate-[rb-count-in-down_360ms_cubic-bezier(.37,0,.63,1)_both]';
  return (
    <span className="relative inline-flex overflow-hidden">
      {roll.prev !== null && (
        <span
          key={'out' + roll.prev + '-' + roll.cur}
          aria-hidden
          className={'absolute inset-0 opacity-0 ' + out}
        >
          {roll.prev}
        </span>
      )}
      <span
        key={'in' + roll.cur}
        className={roll.prev === null ? '' : into}
      >
        {said}
      </span>
    </span>
  );
}

function Action({
  type, glyph, count, label, round, active = false, barred, still = false, onClick,
}: {
  type: ActionType;
  glyph: Parameters<typeof Icon>[0]['as'];
  count?: number;
  label: string;
  /** `right-actions` are square and take a 36 radius; the counted ones take 40.
   *  Both are rounder than their own height, so both render as pills — the two
   *  numbers are the file's and they are kept rather than merged. */
  round?: boolean;
  active?: boolean;
  /** True when the author has you blocked. The press stops there. */
  barred?: () => boolean;
  /** Only a count: your own claps. */
  still?: boolean;
  onClick?: () => void;
}) {
  const tone = ACTION_TONE[type];
  /* Which press this is, and which way it went. 0 is "never pressed", which
     is what keeps a post that loads liked from bursting on arrival. */
  const [press, setPress] = useState<{ n: number; on: boolean }>({ n: 0, on: false });
  const toggles = type === 'like' || type === 'echo' || type === 'save' || type === 'dislike' || type === 'clap';
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        aria-disabled={still || undefined}
        aria-pressed={type === 'share' || type === 'clap' ? undefined : active}
        onClick={() => {
          if (still || barred?.()) return;
          if (toggles) setPress((p) => ({ n: p.n + 1, on: type === 'clap' || !active }));
          onClick?.();
        }}
        className={
          'flex shrink-0 items-center gap-[6px] p-[6px] transition-[color,background-color] duration-[300ms] ' +
          'ease-[cubic-bezier(.37,0,.63,1)] ' +
          (still ? 'cursor-default' : tone.fill) + ' ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
          (round ? 'justify-center rounded-[36px] ' : 'rounded-[40px] ') +
          BODY_5B + ' ' +
          (active
            ? tone.on
            : 'text-[var(--icons-disabled-default)] ' + (still ? '' : tone.off))
        }
        data-node="1054:5152"
      >
        <span className="relative flex">
          <span
            key={press.n}
            className={
              'flex ' +
              (press.n === 0
                ? ''
                : press.on
                  ? POP_ON
                  : POP_OFF)
            }
          >
            <Icon as={glyph} size={16} />
          </span>
          {/* Every toggle that turns ON throws the burst: like, repost and
              save (owner, 2026-12-17; it was the like's alone). A thumbs
              down is not a celebration. */}
          {press.n > 0 && press.on && type !== 'dislike' && <Burst key={'burst' + press.n} />}
        </span>
        {/* THE COUNT TAKES THE BUTTON'S INK, so on hover it turns with the glyph
            (owner's direction, 2026-12-14). At rest that ink is the disabled
            grey anyway; once the action is ON the count goes back to grey,
            which is the set's own active variant. */}
        {count !== undefined && (
          <span className={active ? 'flex text-[var(--icons-disabled-default)]' : 'flex'}>
            <RollingCount value={count} />
          </span>
        )}
      </button>
    </Tooltip>
  );
}

/** The bar under anything said in a room, and under an Open-house, which has
 *  Share where a post has its tags (owner, 2026-12-24). */
export function RoomBar({ post, extras, onReply, share }: {
  post: PostRecord;
  extras: PostExtras;
  onReply?: () => void;
  share?: { link: string; title: string; what: string };
}) {
  const barred = useBarred(post);
  /* You can't clap for yourself (owner, 2026-12-26). Liking your own post, in the
     feed, is fine. */
  const own = useContext(ViewerHandleContext) === post.handle;
  const [claps, setClaps] = useState(post.claps ?? 0);
  const [disliked, setDisliked] = useState(post.disliked ?? false);
  const [saved, setSaved] = useState(post.saved ?? false);
  const tags = extras.room?.tags;
  const dislike = (on: boolean) => {
    setDisliked(on);
    extras.onToggle?.('disliked', on);
  };
  const save = (on: boolean) => {
    setSaved(on);
    extras.onToggle?.('saved', on);
  };
  return (
    <div className="flex w-full items-center justify-between">
      <div className="flex shrink-0 items-start gap-[8px]">
        {/* Clapping takes your thumbs down off. Claps already given stay. */}
        <Action
          type="clap"
          barred={barred}
          glyph={claps > 0 ? ClapFilledIcon : ClapIcon}
          count={post.likes + claps - (post.claps ?? 0)}
          still={own}
          label={own ? 'Claps' : claps > 0 ? 'Clap again' : 'Clap'}
          active={claps > 0}
          onClick={() => {
            if (disliked) dislike(false);
            setClaps(claps + 1);
            extras.onClap?.();
          }}
        />
        <Action type="comment" barred={barred} glyph={MessageMultiple02Icon} count={post.replies} label="Comment" onClick={onReply} />
        <Action
          type="dislike"
          barred={barred}
          glyph={disliked ? ThumbsDownFilledIcon : ThumbsDownIcon}
          count={(post.dislikes ?? 0) + (disliked ? 1 : 0) - (post.disliked ? 1 : 0)}
          label={disliked ? 'Undo thumbs down' : 'Thumbs down'}
          active={disliked}
          onClick={() => dislike(!disliked)}
        />
      </div>
      <div className="flex shrink-0 items-center gap-[8px]">
        {tags && (
          <span
            role="img"
            aria-label={`${tags.length} ${tags.length === 1 ? 'tag' : 'tags'}`}
            className={
              'flex items-center gap-[6px] rounded-[40px] bg-[var(--surface-primary-subtle)] p-[6px] pr-[8px] text-[var(--icons-primary-default)] ' + BODY_5B
            }
          >
            <Icon as={Tag01Icon} size={16} />
            {tags.length}
          </span>
        )}
        <Action
          type="save"
          glyph={Bookmark02Icon}
          label={saved ? 'Unsave' : 'Save'}
          active={saved}
          onClick={() => {
            save(!saved);
            if (saved) blueUpdateToast('Removed from Saved.', { undo: () => save(true) });
          }}
          round
        />
        {share && (
          <ShareMenu
            {...share}
            trigger={(toggle) => <Action type="share" glyph={Share05Icon} label="Share" round onClick={toggle} />}
          />
        )}
      </div>
    </div>
  );
}

/**
 * POST — `Post` 1187:23929.
 *
 * `divided` is the component's own bottom rule. It is on by default because the
 * component always carries it; the post detail page is the surface that will
 * want it off.
 *
 * THE THREE TOGGLES ARE LOCAL STATE, seeded from the record. The prototype has
 * no backend, so liking a post has to be real somewhere; keeping it here means
 * a page does not have to thread a handler per post to make the action bar
 * behave. A real client passes `onLike` and lifts it.
 */
export function Post({
  post,
  divided = true,
  onOpen,
  onReply,
  onProfile,
  extras = {},
}: {
  post: PostRecord;
  extras?: PostExtras;
  divided?: boolean;
  /** Opens `home / post` 1045:15061. The caption and media are the hit area;
   *  the action bar is not, so a Like does not also navigate. */
  onOpen?: () => void;
  onReply?: () => void;
  /** Opens `profile / others` 1241:55466 from the author's name or face. */
  onProfile?: () => void;
}) {
  const barred = useBarred(post);
  const [liked, setLiked] = useState(post.liked ?? false);
  const [echoed, setEchoed] = useState(post.echoed ?? false);
  const [saved, setSaved] = useState(post.saved ?? false);
  /* The expanded viewer: which photo, or where the clip was when EXPAND was
     pressed. `null` is closed. */
  const [viewing, setViewing] = useState<number | null>(null);
  /* What the post menu did to this post. Anything but `null` folds the post
     to a one-line notice with UNDO, which is how the reference treats Hide,
     Mute, Block and Report: the choice lands at once and can be taken back. */
  const [outcome, setOutcome] = useState<PostOutcome | null>(null);
  const viewer = useContext(ViewerHandleContext);
  /* REPLY OPENS THE REPLY MODAL where the post is (audit item 14); it used
     to open the post page. Once sent, the app opens the page with the
     reply under it. A caller's own `onReply` (the post page's) wins. */
  const replyTo = useContext(ReplyContext);
  const [replying, setReplying] = useState(false);
  const reply = onReply ?? (replyTo ? () => setReplying(true) : undefined);
  const link = extras.link ?? `${window.location.origin}/prototype#post-${post.handle.slice(1)}-${post.time.replace(/\s+/g, '')}`;

  const actionBar = extras.room ? (
    !extras.room.still && <RoomBar post={post} extras={extras} onReply={reply} />
  ) : (
    <div className="flex w-full items-center justify-between" data-node="1173:17273">
      <div className="flex shrink-0 items-start gap-[8px]">
        <Action
          type="like"
          barred={barred}
          glyph={FavouriteIcon}
          count={post.likes + (liked ? 1 : 0) - (post.liked ? 1 : 0)}
          label={liked ? 'Unlike' : 'Like'}
          active={liked}
          onClick={() => {
            setLiked(!liked);
            extras.onToggle?.('liked', !liked);
          }}
        />
        <Action
          type="comment"
          barred={barred}
          glyph={MessageMultiple02Icon}
          count={post.replies}
          label="Reply"
          onClick={reply}
        />
        <Action
          type="echo"
          barred={barred}
          glyph={WifiLocationIcon}
          count={post.echoes + (echoed ? 1 : 0) - (post.echoed ? 1 : 0)}
          label={echoed ? 'Undo echo' : 'Echo'}
          active={echoed}
          onClick={() => {
            setEchoed(!echoed);
            extras.onToggle?.('echoed', !echoed);
          }}
        />
      </div>
      <div className="flex shrink-0 items-start gap-[8px]">
        <Action
          type="save"
          glyph={Bookmark02Icon}
          label={saved ? 'Unsave' : 'Save'}
          active={saved}
          onClick={() => {
            setSaved(!saved);
            extras.onToggle?.('saved', !saved);
            /* Taking one OFF is the press you make by accident; the glyph
               itself undoes the other way round. */
            if (saved) blueUpdateToast('Removed from Saved.', { undo: () => {
              setSaved(true);
              extras.onToggle?.('saved', true);
            } });
          }}
          round
        />
        {/* SHARE OPENS ITS MENU (audit item 16). */}
        <ShareMenu
          link={link}
          title={`${post.name} on Relethe`}
          trigger={(toggle) => (
            <Action type="share" glyph={Share05Icon} label="Share" round onClick={toggle} />
          )}
        />
      </div>
    </div>
  );

  if (outcome) {
    const notice: Record<PostOutcome, string> = {
      hidden: 'Post hidden. You won’t see it in your feed again.',
      muted: `You muted ${post.handle}. Their posts won’t show in your feed.`,
      blocked: `You blocked ${post.handle}.`,
      reported: 'Thanks for reporting. We’ll review this post.',
      deleted: 'Post deleted.',
      disavowed: `You disavowed ${post.handle}. They’re under Matches, Disavowed, if you change your mind.`,
    };
    return (
      <article
        className={
          'flex w-full items-center justify-between gap-[12px] px-[20px] py-[16px] ' +
          (divided ? 'border-b border-[var(--border-neutral-default)]' : '')
        }
        aria-live="polite"
      >
        <p className={'min-w-0 flex-1 text-[var(--text-default-caption)] ' + BODY_4A}>{notice[outcome]}</p>
        {/* A disavowal is undone where it is kept, with RETRACT. */}
        {outcome !== 'deleted' && outcome !== 'disavowed' && (
          <ButtonText color="blue" onClick={() => setOutcome(null)}>
            UNDO
          </ButtonText>
        )}
      </article>
    );
  }

  const menu = (
    <div className="flex shrink-0 items-center gap-[8px]">
      {extras.pinned && (
        typeof extras.pinned === 'function'
          ? <BadgeButton size="action" tone="subtle" glyph={PinIcon} label="Unpin" onClick={extras.pinned} />
          : (
            <Tooltip label="Pinned">
              <span role="img" aria-label="Pinned" className="grid size-[28px] place-items-center rounded-full bg-[var(--surface-primary-subtle)] text-[var(--icons-neutral-default)]">
                <Icon as={PinIcon} size={16} />
              </span>
            </Tooltip>
          )
      )}
      <PostMenu
        name={post.name}
        handle={post.handle}
        avatar={post.avatar}
        own={viewer !== undefined && viewer === post.handle}
        link={link}
        extra={extras.rows}
        room={Boolean(extras.room)}
        onOutcome={extras.onOutcome ?? setOutcome}
      />
    </div>
  );

  return (
    <article
      className={
        'flex w-full flex-col items-start px-[20px] pb-[16px] pt-[20px] ' +
        (divided ? 'border-b border-[var(--border-neutral-default)]' : '')
      }
      data-node="1187:23929"
    >
      <div className="flex w-full flex-col items-start gap-[8px]">
        <div className="flex w-full flex-col items-start gap-[12px]">
          <div className="flex w-full flex-col items-start gap-[12px]">
            {extras.head ? extras.head(menu) : (
              <UserHeader
                name={post.name}
                handle={post.handle}
                time={post.time}
                avatar={post.avatar}
                avatarSrc={post.avatarSrc}
                verified={post.verified}
                onProfile={onProfile}
                status={extras.status}
                trailing={menu}
              />
            )}
            {post.body && <div
              className={'flex w-full items-center justify-center ' + (onOpen ? 'cursor-pointer' : '')}
              onClick={onOpen}
              role={onOpen ? 'link' : undefined}
              tabIndex={onOpen ? 0 : undefined}
              onKeyDown={onOpen ? (e) => { if (e.key === 'Enter') onOpen(); } : undefined}
            >
              <p className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_3A}>{post.body}</p>
            </div>}
          </div>
          {post.media && <PostMedia media={post.media} onOpen={setViewing} />}
          {extras.room?.tags && <PostTagRow tags={extras.room.tags} />}
        </div>

        {actionBar}
      </div>
      {post.media && (
        <MediaViewer
          open={viewing !== null}
          onClose={() => setViewing(null)}
          label={`${post.name}'s ${post.media.kind === 'video' ? 'video' : 'image'}`}
        >
          <ExpandedMedia media={post.media} at={viewing ?? 0} onClose={() => setViewing(null)} />
        </MediaViewer>
      )}
      {replyTo && replying && (
        <ComposeReply
          open
          onClose={() => setReplying(false)}
          post={post}
          me={replyTo.me}
          onPost={(body, nsfw, media) => replyTo.onReplied(post, body, nsfw, media)}
        />
      )}
    </article>
  );
}

/** The end of a list of posts, and all it says (owner, 2026-12-24). */
export function CaughtUp() {
  return <p className={'px-[20px] py-[32px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>You’re all caught up</p>;
}

/**
 * REPLY — `reply-1` 1212:16079 and its five siblings on `home / post`.
 *
 * NOT `Post` 1187:23929 with an indent. The two differ in layout, not spacing:
 *
 *   Post    avatar INSIDE `user-header`, which is two lines — name row over a
 *           handle row — and the caption sits below the whole header.
 *   Reply   avatar in its own full-height `authorship` column, and
 *           `user-header` 1183:5471 is ONE 20-tall line, so the caption starts
 *           beside the avatar rather than under it.
 *
 *     16 + post-container + 16 + 1 = 197 with a 100 caption, 177 with an 80
 *
 * `authorship` is 40 wide and full height so `thread-line` can run down it.
 * The line is DRAWN AND HIDDEN on all six replies in the file: this is a flat
 * list, not a tree, and the component is ready for one. `thread` turns it on
 * rather than leaving dead markup.
 *
 * Every reply shows counts on all three left actions, including zeros, where a
 * feed Post hides a count it does not have. That is the file's, not a default.
 */
export function Reply({
  post,
  thread = false,
  divided = true,
  onProfile: onProfileProp,
  extras = {},
}: {
  post: PostRecord;
  extras?: PostExtras;
  thread?: boolean;
  divided?: boolean;
  /** Opens `profile / others` 1241:55466 from the replier's name or face. */
  onProfile?: () => void;
}) {
  const onProfile = usePersonLink(post, onProfileProp);
  const barred = useBarred(post);
  const [liked, setLiked] = useState(post.liked ?? false);
  const [echoed, setEchoed] = useState(post.echoed ?? false);
  const [saved, setSaved] = useState(post.saved ?? false);
  const [viewing, setViewing] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<PostOutcome | null>(null);
  const viewer = useContext(ViewerHandleContext);
  const link = extras.link ?? `${window.location.origin}/prototype#post-${post.handle.slice(1)}-${post.time.replace(/\s+/g, '')}`;
  /* A reply answers like a post does: the modal, then that reply's page. */
  const replyTo = useContext(ReplyContext);
  const [replying, setReplying] = useState(false);
  /* A hidden or muted reply folds away; Post carries the notice and UNDO. */
  if (outcome) return null;
  return (
    <article
      className={
        'flex w-full items-start gap-[6px] px-[20px] pt-[16px] ' +
        /* A threaded post sits close over its reply, and its line runs on to
           4 short of the reply's avatar, the gap it left its own. */
        (thread ? 'pb-[4px] ' : 'pb-[16px] ') +
        (divided ? 'border-b border-[var(--border-neutral-default)]' : '')
      }
      data-node="1212:16079"
    >
      <div className="relative flex w-[40px] shrink-0 flex-col items-center self-stretch" data-node="1173:17291">
        <span
          className={onProfile ? 'flex cursor-pointer' : 'flex'}
          onClick={onProfile}
          aria-hidden={onProfile ? true : undefined}
        >
          <Avatar name={post.avatar} src={post.avatarSrc} person={post.name} size="lg" />
        </span>
        {thread && (
          <span
            aria-hidden
            className="-mb-[16px] mt-[4px] w-px flex-1 bg-[var(--border-neutral-default)]"
            data-node="1173:17293"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[8px]" data-node="1173:17294">
        {/* `user-header` 1183:5471 — one line, so name, handle and time share a
            row instead of the handle dropping under the name. */}
        <div className="flex w-full items-center gap-[6px] overflow-hidden" data-node="1183:5471">
          <span
            className={
              'shrink-0 text-[var(--text-default-heading)] ' + TITLE_4B + ' ' +
              (onProfile ? 'cursor-pointer hover:underline' : '')
            }
            onClick={onProfile}
            role={onProfile ? 'link' : undefined}
            tabIndex={onProfile ? 0 : undefined}
            onKeyDown={onProfile ? (e) => { if (e.key === 'Enter') onProfile(); } : undefined}
          >
            {post.name}
          </span>
          {post.verified && <VerifiedBadge label={`${post.name} is verified`} />}
          {extras.status}
          <span className={'min-w-0 truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.handle}</span>
          {post.time && (
            <>
              <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
              <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.time}</span>
            </>
          )}
          {/* THE 3-DOTS, as on every post (Activity > Replies frame). */}
          <span className="ml-auto flex shrink-0">
            <PostMenu
              name={post.name}
              handle={post.handle}
              avatar={post.avatar}
              own={viewer !== undefined && viewer === post.handle}
              link={link}
              room={Boolean(extras.room)}
              onOutcome={(o) => {
                setOutcome(o);
                extras.onOutcome?.(o);
              }}
            />
          </span>
        </div>

        {post.body && <p className={'w-full text-[var(--text-default-body)] ' + BODY_3A}>{post.body}</p>}
        {/* MEDIA, for the post a reply answers (Activity > Replies). */}
        {post.media && <PostMedia media={post.media} onOpen={setViewing} />}

        {extras.room ? (
          !extras.room.still && <RoomBar post={post} extras={extras} onReply={replyTo ? () => setReplying(true) : undefined} />
        ) : (
        <div className="flex w-full items-center justify-between" data-node="1173:17305">
          <div className="flex shrink-0 items-start gap-[8px]">
            <Action
              type="like"
              barred={barred}
              glyph={FavouriteIcon}
              count={post.likes + (liked ? 1 : 0) - (post.liked ? 1 : 0)}
              label={liked ? 'Unlike' : 'Like'}
              active={liked}
              onClick={() => {
            setLiked(!liked);
            extras.onToggle?.('liked', !liked);
          }}
            />
            <Action
              type="comment"
              barred={barred}
              glyph={MessageMultiple02Icon}
              count={post.replies}
              label="Reply"
              onClick={replyTo ? () => setReplying(true) : undefined}
            />
            <Action
              type="echo"
              barred={barred}
              glyph={WifiLocationIcon}
              count={post.echoes + (echoed ? 1 : 0) - (post.echoed ? 1 : 0)}
              label={echoed ? 'Undo echo' : 'Echo'}
              active={echoed}
              onClick={() => {
            setEchoed(!echoed);
            extras.onToggle?.('echoed', !echoed);
          }}
            />
          </div>
          <div className="flex shrink-0 items-start gap-[8px]">
            <Action
              type="save"
              glyph={Bookmark02Icon}
              label={saved ? 'Unsave' : 'Save'}
              active={saved}
              onClick={() => {
                setSaved(!saved);
            extras.onToggle?.('saved', !saved);
                if (saved) blueUpdateToast('Removed from Saved.', { undo: () => {
              setSaved(true);
              extras.onToggle?.('saved', true);
            } });
              }}
              round
            />
            <ShareMenu
              link={link}
              title={`${post.name} on Relethe`}
              trigger={(toggle) => <Action type="share" glyph={Share05Icon} label="Share" round onClick={toggle} />}
            />
          </div>
        </div>
        )}
      </div>
      {post.media && (
        <MediaViewer
          open={viewing !== null}
          onClose={() => setViewing(null)}
          label={`${post.name}'s ${post.media.kind === 'video' ? 'video' : 'image'}`}
        >
          <ExpandedMedia media={post.media} at={viewing ?? 0} onClose={() => setViewing(null)} />
        </MediaViewer>
      )}
      {replyTo && replying && (
        <ComposeReply
          open
          onClose={() => setReplying(false)}
          post={post}
          me={replyTo.me}
          onPost={(body, nsfw, media) => replyTo.onReplied(post, body, nsfw, media)}
        />
      )}
    </article>
  );
}
