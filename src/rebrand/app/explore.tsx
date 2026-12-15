import {
  BadgeText, InviteCard, PeopleCard, Post, SearchBar, Tilt,
  BODY_4B, BODY_5B, TITLE_2, TITLE_3,
} from '../ds';
import { PlusSignIcon } from '../../assets/system_icons';
import { useInvite } from './useInvite';
import { CATEGORIES, FOLLOW, POSTS } from './appDemo';

/**
 * HOME / EXPLORE — `home / explore` 1019:3421.
 *
 * THE ONLY PAGE WITH A DIFFERENT GRID. Every other surface is a 424 middle
 * column beside a 320 right one. Explore's `main-frame` 1019:8691 is 764 wide
 * — the two columns plus their 20 gap — and the category rail spans the whole
 * of it. Underneath, `bottom-thread` 1019:8692 goes back to 424 + 320.
 *
 * That is why this page does not use the shared `Aside`: its right column is
 * nested inside its own content rather than being the shell's, and the shell
 * is given nothing.
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

/**
 * `Selected Categories` 1019:8122 — a 760-wide card holding a row of NINE
 * 200x212 cards on a 20 gap, which is 1960 of content in a 720 window. It
 * scrolls, and Figma draws a `chevron-right` 1028:9209 floated over the right
 * edge to say so. Here the overflow is a real scroller and the chevron is a
 * button that drives it: the drawn affordance only works if it does something.
 */
function CategoryRail() {
  return (
    <section className={'relative w-full overflow-hidden ' + CARD} data-node="1019:8122">
      <div className="flex gap-[20px] overflow-x-auto p-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {CATEGORIES.map((c) => (
          /* TILT on hover (owner's reference, 2026-12-14): the card leans
             toward the pointer, 10deg at most in an 800 perspective. The
             rail's 20 padding is the room its corners lean into. */
          <Tilt key={c.title} className="w-[200px] shrink-0">
          <article
            className={
              'flex w-full flex-col items-center overflow-hidden rounded-[16px] ' +
              'bg-[var(--surface-primary-subtle)] shadow-[inset_0_0_0_1px_var(--border-primary-on-color-focus)]'
            }
            data-node="1019:8123"
          >
            {/* The image is a 200x200 SQUARE cropped to a 140 window, and each
                card carries its OWN vertical offset — Figma places them at
                y=-46, -6, -47, -15, 0, -1, 0, -39 and -31. That is the
                designer framing nine pictures by hand, so `crop` is per card
                and not a shared rule.

                THE SQUARE HAS TO STAY SQUARE, and it was not. `size-full` sets
                `height:100%`, which beats `aspect-square` — an explicit height
                wins over an aspect ratio — so the picture rendered 200x140 and
                then `top: -46px` slid that 140 up and left 46px of empty card
                showing beneath it. Every card shifted by its own offset, which
                is exactly the inconsistency: nine windows all stated at 140,
                nine pictures of nine different visible heights.

                `h-auto` with `aspect-square` is what makes the element 200x200
                again, so the offset slides a 200 inside a 140 and every window
                stays full. The window is `h-[140px] shrink-0`; the card body
                under it hugs to 72 — 12 + 20 + 8 + 16 + 16 — so the card is
                140 + 72 = 212, which is what 1019:8123 states. */}
            <div className="relative h-[140px] w-full shrink-0 overflow-hidden">
              <img
                src={c.src}
                alt=""
                className="absolute inset-x-0 aspect-square h-auto w-full max-w-none object-cover"
                style={{ top: c.crop }}
              />
            </div>
            <div className="flex w-full shrink-0 flex-col gap-[8px] px-[16px] pb-[16px] pt-[12px]">
              <span className={'w-full truncate text-[var(--text-default-heading)] ' + TITLE_3}>{c.title}</span>
              <span className="flex w-full items-center justify-center gap-[10px]">
                <span className={'min-w-px flex-1 text-[var(--text-default-caption)] ' + BODY_4B}>{c.posts}</span>
                <span className={'min-w-px flex-1 text-right text-[var(--text-default-placeholder)] ' + BODY_5B}>
                  {c.fresh}
                </span>
              </span>
            </div>
          </article>
          </Tilt>
        ))}
      </div>
    </section>
  );
}

export function ExploreView() {
  return (
    <main className="flex w-full min-w-0 flex-col gap-[20px]" data-node="1019:8691">
      <CategoryRail />

      {/* `bottom-thread` 1019:8692 — back to the normal two columns. */}
      <div className="flex w-full items-start gap-[20px] max-[1000px]:flex-col" data-node="1019:8692">
        <div className={'flex w-[424px] min-w-0 flex-col overflow-hidden max-[1000px]:w-full ' + CARD}>
          {/* `top-bar` 1028:9642 — 52 tall like every other page bar, but with a
              `Badge Text` on the right rather than a glyph. */}
          <div className="flex w-full items-center justify-between p-[16px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Curated Timeline</span>
            <BadgeText>For you</BadgeText>
          </div>
          {POSTS.map((post) => (
            <Post key={'explore-' + post.handle + post.time} post={post} />
          ))}
        </div>

        <aside className="flex w-full max-w-[320px] shrink-0 flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1019:9009">
          <SearchBar />
          {/* `What's trending` 1031:4438 STOOD HERE and is gone. It was the
              one panel in the right column that reported the room rather than
              asking the reader for anything, and the column's job on every
              other page is the opposite: invite, then follow. The card that
              does the inviting is the one the file places on seventeen frames,
              so Explore now leads with it like Following, Bookmarks, Activity
              and Disavowed do. `TrendRow` and `TRENDING` went with it rather
              than being left behind as dead code; both are in git if the
              panel comes back. */}
          <InviteCard onAction={useInvite()} />
          <PeopleCard title="Who to follow" people={FOLLOW} action={PlusSignIcon} actionLabel={(n) => `Follow ${n}`} />
        </aside>
      </div>
    </main>
  );
}
