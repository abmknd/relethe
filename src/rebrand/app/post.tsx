import { Avatar, Post, Reply, BODY_3A, BODY_5A, TITLE_2, TITLE_6 } from '../ds';
import { ArrowLeft02RoundIcon } from '../../assets/system_icons';
import type { PostRecord } from '../ds';
import { REPLIES } from './appDemo';

/**
 * HOME / POST — `home / post` 1045:15072, the surface a post opens into.
 *
 *     top-bar          52    back arrow, "Post", and a views stat on the right
 *
 * The top-bar and composer rules are INSET, not borders: 52 is exactly
 * 16 + 20 + 16 and 72 is exactly 12 + 48 + 12, so the hairline is inside the
 * box. A border put each of them 1 over.
 *     main-post              the Post itself, undivided
 *     data-summary     40    HIDDEN in the file
 *     reply-composer   72
 *     replies                six `reply-*` instances
 *
 * The right column is the feed's: search bar, illustrated card, who-to-follow.
 * The shell supplies it, so this view is the middle column only.
 *
 * `data-summary` 1059:6376 is drawn and hidden on the frame — a timestamp
 * ("9:41 AM · June 12, 2025") and a "Relevant" sort control. It is not built,
 * because building a hidden layer puts something on screen the design does not
 * show. Noted here so it is a decision rather than an oversight.
 */

/** `top-bar` 1045:16185 — 52 tall: `p-16` around a 20 row, and a rule below.
 *  `frame-title` puts the back arrow and the title on one 20 line at a 10 gap
 *  (the arrow is 20 wide and the title starts at x=30). */
function PostTopBar({ views, onBack }: { views: string; onBack?: () => void }) {
  return (
    <div
      className="flex w-full items-center justify-between p-[16px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]"
      data-node="1045:16185"
    >
      <div className="flex min-w-0 items-center gap-[10px]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-neutral-default)]"
          data-node="1045:16198"
        >
          <ArrowLeft02RoundIcon size={20} />
        </button>
        <h1 className={'truncate text-[var(--text-default-heading)] ' + TITLE_2}>Post</h1>
      </div>
      {/* `stat` 1045:16210 — the count and its label on one 16 line at a 2 gap,
          both Body 5A. The label is the subtle ink, the number is not. */}
      <div className="flex shrink-0 items-center gap-[2px]" data-node="1045:16210">
        <span className={'text-[var(--text-default-heading)] ' + BODY_5A}>{views}</span>
        <span className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>Views</span>
      </div>
    </div>
  );
}

/**
 * `reply-composer` 1059:6428 — 72 tall: `px-16 py-12` around a 48 row.
 *
 * `Reply Composer` 1066:16353 is a `field-content` with the avatar inset by 4
 * on all sides, so the 40 avatar sits in a 48 box, and the placeholder starts
 * at x=52. The trailing `Button` is drawn and HIDDEN at rest; it appears once
 * there is something to post, which is what `value` drives here.
 */
function ReplyComposer({ onReply }: { onReply?: (text: string) => void }) {
  return (
    <form
      className="flex w-full items-center px-[16px] py-[12px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]"
      data-node="1059:6428"
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem('reply') as HTMLInputElement | null;
        if (input?.value.trim()) {
          onReply?.(input.value.trim());
          input.value = '';
        }
      }}
    >
      <div
        className="flex w-full items-center gap-[8px] rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)] p-[4px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]"
        data-node="1066:16355"
      >
        <Avatar name="elena-voss" size="lg" />
        <input
          name="reply"
          placeholder="Post your reply"
          aria-label="Post your reply"
          className={
            'min-w-0 flex-1 bg-transparent py-[8px] text-[var(--text-default-body)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_3A
          }
        />
      </div>
    </form>
  );
}

export function PostPageView({
  post,
  onBack,
  onOpenProfile,
}: {
  post: PostRecord;
  onBack?: () => void;
  /** Any author on the page — the post's or a reply's — opens their profile. */
  onOpenProfile?: (p: PostRecord) => void;
}) {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
      <PostTopBar views="3.2k" onBack={onBack} />
      {/* `main-post` 1208:37995 is the same Post component the feed places. */}
      <Post post={post} onProfile={onOpenProfile && (() => onOpenProfile(post))} />
      <ReplyComposer />
      <div data-node="1208:38071">
        {REPLIES.map((r, i) => (
          <Reply
            key={r.handle + i}
            post={r}
            divided={i < REPLIES.length - 1}
            onProfile={onOpenProfile && (() => onOpenProfile(r))}
          />
        ))}
      </div>
    </div>
  );
}

/** The count line under a thread, kept here because only this page shows it. */
export function ReplyCount({ n }: { n: number }) {
  return <p className={'text-[var(--text-default-subtle)] ' + TITLE_6}>{n} replies</p>;
}
