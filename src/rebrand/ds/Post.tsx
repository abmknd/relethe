import { useRef, useState, type ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { VerifiedBadge } from './VerifiedBadge';
import {
  Bookmark02Icon, FavouriteIcon, MessageMultiple02Icon,
  MoreHorizontalCircle01Icon, PlayIcon, Share05Icon, WifiLocationIcon,
} from '../../assets/system_icons';
import { BODY_3A, BODY_4A, BODY_5B, TITLE_3, TITLE_4B, TITLE_6 } from './type';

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
 *   4. BOOKMARK AND SHARE ARE NOT `icons/neutral/default`. Every action in this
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
  | { kind: 'link'; src: string; aspect: string; subject: string; source: string };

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
   * `home / bookmarks` has every row bookmarked, because a bookmarks list is a
   * list of things you bookmarked. Figma states them per instance, so they
   * belong on the record rather than being defaulted off everywhere.
   */
  liked?: boolean;
  echoed?: boolean;
  bookmarked?: boolean;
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
  trailing, onMore, onProfile, size = 'md', status,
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
   *     md   Title 4B, 14/20   a `follow-profile` row (I1208:32706;1180:11846)
   *     lg   Title 3,  16/20   a card (I1211:52376;1211:47471, I1211:48908;1211:47869)
   *
   * The handle stays 14/20 in both, the avatar stays 40 in both, and the block
   * is 40 tall either way — which is exactly why measuring the frame never
   * caught it. Only `get_design_context` on the header says which.
   *
   * `md` is the default because the narrow 320 column places far more of them;
   * the 424 cards pass `lg`.
   */
  size?: 'md' | 'lg';
  onMore?: () => void;
}) {
  return (
    <div className="flex w-full items-start justify-between" data-node="1183:5401">
      <div className="flex min-w-0 flex-1 items-center gap-[6px]">
        {/* `avatar-rack` is self-stretch + items-center. At 40 the avatar fills
            the row, so the rack is the avatar; it earns a wrapper only once a
            frame stacks something under it. */}
        <span
          className={onProfile ? 'flex shrink-0 cursor-pointer' : 'flex shrink-0'}
          onClick={onProfile}
          role={onProfile ? 'link' : undefined}
          tabIndex={onProfile ? -1 : undefined}
          aria-hidden={onProfile ? true : undefined}
        >
          <Avatar name={avatar} src={avatarSrc} person={name} size="lg" />
        </span>
        <div className="flex min-w-0 flex-1 items-start gap-[6px]">
          {/* `flex-1` HERE IS WHAT PUT THE BADGE ON THE WRONG SIDE OF THE ROW.
              `user-meta` is [user-id] [Badge Text] at a 6 gap, and `user-id`
              carried `flex-1` so it could truncate a long name without pushing
              the trailing control off the row. With nothing beside it that is
              invisible; with a Badge Text beside it the name block grew to the
              full width and shoved the pill to the far right, where it read as
              part of the trailing `message-add-01` rather than as part of the
              person. `matches / upcoming` 1085:19187 draws UPCOMING right after
              the verified mark.

              So the name block only fills when it is alone. `min-w-0` without
              `flex-1` still shrinks and still truncates — a flex child's
              default `shrink` is 1 — it just stops growing past its text. */}
          <div className={'flex min-w-0 flex-col ' + (status ? '' : 'flex-1')}>
            <div className="flex w-full items-center gap-[6px]">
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
                <p
                  className={
                    'truncate text-[var(--text-default-heading)] ' +
                    (size === 'lg' ? TITLE_3 : TITLE_4B)
                  }
                >
                  {name}
                </p>
                {verified && <VerifiedBadge label={`${name} is verified`} />}
              </div>
              {time && (
                <>
                  <span
                    aria-hidden
                    className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]"
                  />
                  <p className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>{time}</p>
                </>
              )}
            </div>
            <div className="flex w-full items-center overflow-hidden">
              <p className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{handle}</p>
            </div>
          </div>
          {status}
        </div>
      </div>
      {trailing === undefined ? (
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
      )}
    </div>
  );
}

/**
 * The glass play button's material. Figma reports `action-glass`:
 * `Effect(type: GLASS, radius: 4)` on a `rgba(255,255,255,0.5)` fill, which is
 * a 4px BACKGROUND blur behind a half-white surface. Alpha here is a material,
 * which is the one thing tokens.css allows it to be.
 */
const ACTION_GLASS =
  'bg-[rgba(255,255,255,0.5)] backdrop-blur-[4px] ' +
  'border-[length:var(--border-width-sm)] border-[var(--border-neutral-default)]';

/** The 15% black wash both `Video Media` and `Link Media` lay over their
 *  thumbnail, so white sits on a photo of any brightness. */
const MEDIA_SCRIM = 'pointer-events-none absolute inset-0 bg-[rgba(0,0,0,0.15)]';

/** `Video Media` 1206:26114 — a 16:9 frame, the scrim, and the play button. */
/**
 * `Video Media` 1206:26114 — the play control over a 12-radius frame.
 *
 * IT PLAYS. Figma can only draw the resting state, so the frame shows a poster
 * and a play button and nothing else; a prototype that stops there is a picture
 * of a video. `src` mounts a real `<video>`, the button starts it and then gets
 * out of the way, and controls appear once it is running.
 *
 * With no `src` it falls back to the poster alone, so a post whose video has
 * not been picked yet still draws the frame rather than a hole.
 */
function VideoMedia({
  src, poster, aspect = '1280/720',
}: {
  src?: string;
  poster?: string;
  aspect?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative w-full overflow-hidden rounded-[12px]" data-node="1206:26114">
      <div className="w-full bg-[var(--surface-neutral-subtle)]" style={{ aspectRatio: aspect }}>
        {src ? (
          <video
            ref={ref}
            src={src}
            poster={poster}
            playsInline
            controls={playing}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="size-full object-cover"
          />
        ) : (
          poster && <img src={poster} alt="" className="size-full object-cover" />
        )}
      </div>
      {!playing && (
        <>
          <div className={MEDIA_SCRIM} />
          <button
            type="button"
            aria-label="Play video"
            onClick={() => ref.current?.play()}
            className={
              'absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center ' +
              'justify-center rounded-[var(--border-radius-round)] p-[8px] ' +
              'text-[var(--icons-neutral-default)] ' + ACTION_GLASS
            }
          >
            <Icon as={PlayIcon} size={16} />
          </button>
        </>
      )}
    </div>
  );
}

/** `Photo Media` 1206:26125 — a row of `Photo Container`s on an 8 gap, each
 *  `min-w-188` so two fit the 384 column exactly (188 + 8 + 188). */
function PhotoMedia({ photos }: { photos: { src: string; aspect: string; alt?: string }[] }) {
  return (
    <div className="flex w-full items-start gap-[8px]" data-node="1206:26125">
      {photos.map((p) => (
        <div
          key={p.src}
          className="flex min-w-[188px] flex-1 flex-col items-start overflow-hidden rounded-[12px]"
        >
          <div className="w-full" style={{ aspectRatio: p.aspect }}>
            <img src={p.src} alt={p.alt ?? ''} className="size-full object-cover" />
          </div>
        </div>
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

export function PostMedia({ media }: { media: PostMediaSpec }) {
  if (media.kind === 'video') return <VideoMedia src={media.src} poster={media.poster} aspect={media.aspect} />;
  if (media.kind === 'photo') return <PhotoMedia photos={media.photos} />;
  return <LinkMedia {...media} />;
}

/**
 * ACTION ICON — `Action Icon` 1054:5152, a 12-variant component set.
 *
 *     Status  default · hover · active
 *     Type    like · comment · echo · bookmark
 *
 * THE GLYPH NEVER CHANGES. All three statuses of a type draw the same node at
 * the same insets; only the ink does, which is why this is a colour table and
 * not three icons. Read off the set's own variables:
 *
 *                default        hover                    active
 *     like       disabled       error/default-hover      error/default  + FILL
 *     comment    disabled       primary/default-hover    primary/default
 *     echo       disabled       success/default-hover    success/default + FILL
 *     bookmark   disabled       secondary/default-hover  secondary      + FILL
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
 * THE RULE IS THE COMPONENT'S, NOT THIS DRAWING'S. `rebrand-screens` still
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
 * is the alias the synthesizer's own resting success bars already reach for, so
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
  like: {
    on: 'text-[var(--icons-error-default)] [&_path]:fill-current',
    off: 'hover:text-[var(--icons-error-default-hover)]',
  },
  comment: {
    on: 'text-[var(--icons-primary-default)]',
    off: 'hover:text-[var(--icons-primary-default-hover)]',
  },
  echo: {
    on: 'text-[var(--icons-success-default-hover)] [&_path[d$="Z"]]:fill-current',
    off: 'hover:text-[var(--icons-success-default-hover)]',
  },
  bookmark: {
    on: 'text-[var(--icons-secondary-default)] [&_path]:fill-current',
    off: 'hover:text-[var(--icons-secondary-default-hover)]',
  },
  /** `action-share` is NOT an Action Icon. It has no Status axis in the file,
   *  so it stays `icons/disabled/default` and only the cursor reacts. */
  share: { on: '', off: '' },
} as const;

export type ActionType = keyof typeof ACTION_TONE;

/**
 * An action pill: `p-6` around a 16 glyph, so 28 tall. The count rides beside
 * it in Body 5B.
 *
 * THE COUNT DOES NOT TAKE THE ACTIVE INK. `action-like` keeps its label on
 * `icons/disabled/default` in every variant of the set, so a liked post shows a
 * red heart beside a grey 48. That looked like a bug and is not.
 */
function Action({
  type, glyph, count, label, round, active = false, onClick,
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
  onClick?: () => void;
}) {
  const tone = ACTION_TONE[type];
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={type === 'share' ? undefined : active}
      onClick={onClick}
      className={
        'flex shrink-0 items-center gap-[6px] p-[6px] transition-colors ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
        (round ? 'justify-center rounded-[36px] ' : 'rounded-[40px] ') +
        BODY_5B + ' ' +
        (active ? tone.on : 'text-[var(--icons-disabled-default)] ' + tone.off)
      }
      data-node="1054:5152"
    >
      <Icon as={glyph} size={16} />
      {count !== undefined && (
        <span className="text-[var(--icons-disabled-default)]">{count}</span>
      )}
    </button>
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
}: {
  post: PostRecord;
  divided?: boolean;
  /** Opens `home / post` 1045:15061. The caption and media are the hit area;
   *  the action bar is not, so a Like does not also navigate. */
  onOpen?: () => void;
  onReply?: () => void;
  /** Opens `profile / others` 1241:55466 from the author's name or face. */
  onProfile?: () => void;
}) {
  const [liked, setLiked] = useState(post.liked ?? false);
  const [echoed, setEchoed] = useState(post.echoed ?? false);
  const [saved, setSaved] = useState(post.bookmarked ?? false);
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
            <UserHeader
              name={post.name}
              handle={post.handle}
              time={post.time}
              avatar={post.avatar}
              avatarSrc={post.avatarSrc}
              verified={post.verified}
              onProfile={onProfile}
            />
            <div
              className={'flex w-full items-center justify-center ' + (onOpen ? 'cursor-pointer' : '')}
              onClick={onOpen}
              role={onOpen ? 'link' : undefined}
              tabIndex={onOpen ? 0 : undefined}
              onKeyDown={onOpen ? (e) => { if (e.key === 'Enter') onOpen(); } : undefined}
            >
              <p className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_3A}>{post.body}</p>
            </div>
          </div>
          {post.media && <PostMedia media={post.media} />}
        </div>

        <div className="flex w-full items-center justify-between" data-node="1173:17273">
          <div className="flex shrink-0 items-start gap-[6px]">
            <Action
              type="like"
              glyph={FavouriteIcon}
              count={post.likes + (liked ? 1 : 0) - (post.liked ? 1 : 0)}
              label={liked ? 'Unlike' : 'Like'}
              active={liked}
              onClick={() => setLiked((v) => !v)}
            />
            <Action
              type="comment"
              glyph={MessageMultiple02Icon}
              count={post.replies}
              label="Reply"
              onClick={onReply}
            />
            <Action
              type="echo"
              glyph={WifiLocationIcon}
              count={post.echoes + (echoed ? 1 : 0) - (post.echoed ? 1 : 0)}
              label={echoed ? 'Undo echo' : 'Echo'}
              active={echoed}
              onClick={() => setEchoed((v) => !v)}
            />
          </div>
          <div className="flex shrink-0 items-start gap-[6px]">
            <Action
              type="bookmark"
              glyph={Bookmark02Icon}
              label={saved ? 'Remove bookmark' : 'Bookmark'}
              active={saved}
              onClick={() => setSaved((v) => !v)}
              round
            />
            <Action type="share" glyph={Share05Icon} label="Share" round />
          </div>
        </div>
      </div>
    </article>
  );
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
  onProfile,
}: {
  post: PostRecord;
  thread?: boolean;
  divided?: boolean;
  /** Opens `profile / others` 1241:55466 from the replier's name or face. */
  onProfile?: () => void;
}) {
  const [liked, setLiked] = useState(post.liked ?? false);
  const [echoed, setEchoed] = useState(post.echoed ?? false);
  const [saved, setSaved] = useState(post.bookmarked ?? false);
  return (
    <article
      className={
        'flex w-full items-start gap-[6px] px-[20px] py-[16px] ' +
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
            className="mt-[4px] w-px flex-1 bg-[var(--border-neutral-default)]"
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
          <span className={'min-w-0 truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.handle}</span>
          {post.time && (
            <>
              <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
              <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.time}</span>
            </>
          )}
        </div>

        <p className={'w-full text-[var(--text-default-body)] ' + BODY_3A}>{post.body}</p>

        <div className="flex w-full items-center justify-between" data-node="1173:17305">
          <div className="flex shrink-0 items-start gap-[6px]">
            <Action
              type="like"
              glyph={FavouriteIcon}
              count={post.likes + (liked ? 1 : 0) - (post.liked ? 1 : 0)}
              label={liked ? 'Unlike' : 'Like'}
              active={liked}
              onClick={() => setLiked((v) => !v)}
            />
            <Action type="comment" glyph={MessageMultiple02Icon} count={post.replies} label="Reply" />
            <Action
              type="echo"
              glyph={WifiLocationIcon}
              count={post.echoes + (echoed ? 1 : 0) - (post.echoed ? 1 : 0)}
              label={echoed ? 'Undo echo' : 'Echo'}
              active={echoed}
              onClick={() => setEchoed((v) => !v)}
            />
          </div>
          <div className="flex shrink-0 items-start gap-[6px]">
            <Action
              type="bookmark"
              glyph={Bookmark02Icon}
              label={saved ? 'Remove bookmark' : 'Bookmark'}
              active={saved}
              onClick={() => setSaved((v) => !v)}
              round
            />
            <Action type="share" glyph={Share05Icon} label="Share" round />
          </div>
        </div>
      </div>
    </article>
  );
}
