import { useEffect, useRef, useState } from 'react';
import {
  BadgeText, EmptyState, Icon, InviteCard, PeopleCard, Post, SearchBar, Tilt, Tooltip,
  BODY_4B, BODY_5B, TITLE_2, TITLE_3,
} from '../ds';
import { ArrowRight01SharpIcon, PlusSignIcon } from '../../assets/system-icons';
import { useInvite } from './useInvite';
import { CATEGORIES, FOLLOW, FOLLOW_MORE } from './appDemo';
import { explorePosts, exploreQuery } from './exploreData';
import { NothingMatches } from './searching';
import { Magnifier } from '../../assets/spot-illustrations';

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
function CategoryRail({ picked, onPick }: { picked: string | null; onPick: (title: string | null) => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = () => {
    const el = rail.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
  };
  useEffect(measure, []);
  /* Two cards at a time: 2 x (200 + 20). */
  const nudge = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * 440, behavior: 'smooth' });
  return (
    <section className={'relative w-full overflow-hidden ' + CARD} data-node="1019:8122">
      {/* THE GLASS CHEVRON (audit item 9): Figma's `chevron-right` 1028:9209,
          floated over the rail's right edge as a blue glass disc (Blue 600
          at 35%, a 4px blur, a white hairline) around a white chevron, and
          its mirror on the left once there is something to go
          back to. Each moves the rail two cards. */}
      {!edge.start && <RailNudge dir={-1} onClick={() => nudge(-1)} />}
      {!edge.end && <RailNudge dir={1} onClick={() => nudge(1)} />}
      <div
        ref={rail}
        onScroll={measure}
        className="flex gap-[20px] overflow-x-auto p-[20px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {CATEGORIES.map((c) => (
          /* TILT on hover (owner's reference, 2026-12-14): the card leans
             toward the pointer, 10deg at most in an 800 perspective. The
             rail's 20 padding is the room its corners lean into. */
          <Tilt key={c.title} className="w-[200px] shrink-0">
          {/* SELECTED IS THE FRAME'S FIRST CARD: Blue 50 behind a Blue 600
              ring. The rest are white on the Neutral 100 hairline. Picking
              one names the timeline; picking it again goes back to
              Featured. */}
          <button
            type="button"
            aria-pressed={picked === c.title}
            onClick={() => onPick(picked === c.title ? null : c.title)}
            className={
              'flex w-full flex-col items-center overflow-hidden rounded-[16px] text-left transition-[background-color,box-shadow] duration-200 ' +
              (picked === c.title
                ? 'bg-[var(--surface-primary-subtle)] shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
                : 'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] hover:shadow-[inset_0_0_0_1px_var(--border-primary-on-color-focus)]')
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
          </button>
          </Tilt>
        ))}
      </div>
    </section>
  );
}

/** The glass chevron over the rail's edge, vertically on the pictures. */
function RailNudge({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  return (
    <span className={'absolute top-[76px] z-10 flex ' + (dir === 1 ? 'right-[12px]' : 'left-[12px]')}>
      <Tooltip label={dir === 1 ? 'More categories' : 'Back'}>
        <button
          type="button"
          onClick={onClick}
          aria-label={dir === 1 ? 'Scroll categories right' : 'Scroll categories left'}
          className={
            'grid size-[32px] place-items-center rounded-full text-[var(--text-neutral-heading)] ' +
            /* Blue 600 at 35% under the blur, as the frame reads it over the
               art: white glass alone washed the white chevron out. */
            'bg-[rgb(0_0_242/0.35)] backdrop-blur-[4px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5)] ' +
            'transition-[background-color] hover:bg-[rgb(0_0_242/0.5)]'
          }
        >
          <Icon as={ArrowRight01SharpIcon} size={16} className={dir === -1 ? '-scale-x-100' : undefined} />
        </button>
      </Tooltip>
    </span>
  );
}

export function ExploreView() {
  const [picked, setPicked] = useState<string | null>(null);
  const query = exploreQuery.use();
  const posts = explorePosts(picked, query);
  return (
    <main className="flex w-full min-w-0 flex-col gap-[20px]" data-node="1019:8691">
      <CategoryRail picked={picked} onPick={setPicked} />

      {/* `bottom-thread` 1019:8692 — back to the normal two columns. */}
      <div className="flex w-full items-start gap-[20px] max-[1000px]:flex-col" data-node="1019:8692">
        <div className={'flex w-[432px] min-w-0 flex-col overflow-hidden max-[1000px]:w-full ' + CARD}>
          {/* `top-bar` 1028:9642 — 52 tall like every other page bar, but with a
              `Badge Text` on the right rather than a glyph. */}
          <div className="flex w-full items-center justify-between p-[16px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>Curated Timeline</span>
            {/* "Featured", not "For you" (owner, audit item 9): the curated
                timeline is the featured one until a category is picked. */}
            <BadgeText>{picked ?? (query.trim() ? 'Search' : 'Featured')}</BadgeText>
          </div>
          {posts.map((post) => (
            <Post key={'explore-' + post.handle + post.body.slice(0, 24)} post={post} />
          ))}
          {posts.length === 0 &&
            (query.trim() ? (
              <NothingMatches onClear={() => exploreQuery.set('')} />
            ) : (
              <EmptyState
                kind="empty"
                art={Magnifier}
                title={`Nothing in ${picked} today`}
                body="The timeline is short on purpose. Try another category, or come back tomorrow."
                action="Back to featured"
                onAction={() => setPicked(null)}
              />
            ))}
        </div>

        <aside className="flex w-full max-w-[320px] shrink-0 flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1019:9009">
          <SearchBar placeholder="Search posts and people" value={query} onChange={exploreQuery.set} />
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
          <PeopleCard title="Who to follow" people={FOLLOW} more={FOLLOW_MORE} action={PlusSignIcon} actionLabel={(n) => `Follow ${n}`} />
        </aside>
      </div>
    </main>
  );
}
