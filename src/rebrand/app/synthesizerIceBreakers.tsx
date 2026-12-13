import { useState } from 'react';
import { Avatar, CountNob, Icon, VerifiedBadge, BODY_4A, BODY_6B, TITLE_3, TITLE_5 } from '../ds';
import { FireIcon, PlusSignIcon, ViewIcon } from '../../assets/system_icons';
import { BarButton, CARD, EmptyPanel, GoalRow, PanelBar, VisibilityBar } from './synthesizerKit';
import { ICE_BREAKERS, MATCH_PREVIEW, WRITTEN } from './synthesizerIceBreakersData';

/**
 * SYNTHESIZER / ICE BREAKERS — `synthesizer / ice breakers` 1510:35903.
 *
 *     main           1510:35917   424 x 698   one `ice-breakers` card
 *     right-sidebar  1510:36078   320 x 506   `profile-preview`
 *
 * THE SAME CARD AS `goals`, which is why the pieces are in `synthesizerKit`
 * rather than written twice. What this frame adds is a header badge, and two
 * EMPTY rows on the end — a dashed number and a placeholder line — so the
 * card shows you the three you have written against the five you may.
 */

/** `written-badge` 1519:30015 — `px-8 py-4` on a radius SIX, which is its own
 *  step and not the kit's `md`. The written count is `text/default/caption`
 *  and the cap is `text/default/heading`, so the number you can still change
 *  is the darker of the two. */
function WrittenBadge({ written, cap }: { written: number; cap: number }) {
  return (
    <span
      className={
        'flex shrink-0 items-center gap-[4px] rounded-[6px] bg-[var(--surface-secondary-subtle)] px-[8px] py-[4px]'
      }
      data-node="1519:30015"
    >
      <span className="flex shrink-0 text-[var(--icons-secondary-default-hover)]">
        <Icon as={FireIcon} size={16} />
      </span>
      <span className={'text-[var(--text-default-caption)] ' + TITLE_5}>{`${written} /`}</span>
      <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>{cap}</span>
    </span>
  );
}

/**
 * `breaker-row-empty` 1519:30302 — a slot you have not filled.
 *
 * `p-16 gap-8` with a DASHED `Nob`: the same 16 round the written rows use,
 * with a 1px dashed `border/neutral/highlight` instead of the blue fill. Its
 * digit hangs at `top:-1` in the file, which is the ring eating a pixel of
 * the line box, so the number is nudged rather than the row being retuned.
 */
function EmptyRow({ n }: { n: number }) {
  return (
    <button
      type="button"
      /* NO RULE ON EITHER EMPTY ROW. The frame puts them at y=490 and y=542
         and the stack ends at 594, so both are a flat 52: the slots you have
         not filled are not separate entries, they are one empty area. */
      className="flex w-full items-center gap-[8px] p-[16px] text-left"
    >
      <CountNob tone="empty">{n}</CountNob>
      <span className={'min-w-0 flex-1 text-[var(--text-default-title)] ' + BODY_4A}>
        Add another ice-breaker
      </span>
      <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
        <Icon as={PlusSignIcon} size={16} />
      </span>
    </button>
  );
}

export function IceBreakersView({ empty = false }: { empty?: boolean }) {
  /* The last written row opens, which is the state the frame draws. */
  const [open, setOpen] = useState<string | null>(ICE_BREAKERS[ICE_BREAKERS.length - 1].title);

  /* PRODUCTION, nothing written yet. Copy is the spec's, verbatim. The
     action is unwired: the add flow is `ice breakers / edit` 1526:45868,
     which this preview does not route to from here. */
  if (empty) {
    return (
      <EmptyPanel
        title="Ice breakers"
        headline="No ice breakers yet"
        line="Add a line or two people can open with when they meet you."
        action="Add an ice breaker"
      />
    );
  }

  return (
    <div className={CARD} data-node="1510:35957">
      <PanelBar
        title="Ice breakers"
        action={
          <>
            <WrittenBadge written={WRITTEN.written} cap={WRITTEN.cap} />
            <BarButton glyph={PlusSignIcon}>Add</BarButton>
          </>
        }
      />
      <div className="flex w-full flex-col items-start">
        {ICE_BREAKERS.map((b) => (
          <GoalRow
            key={b.title}
            goal={b}
            n={b.n}
            open={open === b.title}
            onToggle={() => setOpen(open === b.title ? null : b.title)}
            last={false}
            hint={open === b.title ? `${b.tags.length}/1` : undefined}
            tight={open !== b.title}
          />
        ))}
        {/* The slots left. `last` drops the rule on the final one so the
            footer's own top rule is the only line there. */}
        {Array.from({ length: WRITTEN.cap - WRITTEN.written }, (_, i) => (
          <EmptyRow key={i} n={WRITTEN.written + i + 1} />
        ))}
      </div>
      <VisibilityBar glyph={ViewIcon} label="Shown on profile" hint="Others can see these." />
    </div>
  );
}

// ------------------------------------------------------------ right column

/**
 * `profile-preview` 1515:37611 — 320x506, "What a match sees".
 *
 * The one place in the app that shows your own answers as somebody else gets
 * them, which is why it is a PREVIEW and not another editor: the whole body
 * sits on `surface/primary/subtle` with the answers as white cards, so it
 * reads as a quoted surface rather than part of the page.
 */
export function IceBreakersAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      <div className={CARD} data-node="1515:37611">
        <PanelBar
          height={56}
          title="What a match sees"
          action={
            <span
              className={
                'flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-round)] ' +
                'bg-[var(--surface-primary-subtle)] px-[12px] py-[4px] ' +
                'text-[var(--text-default-heading)] ' + TITLE_5
              }
            >
              View
              <Icon as={ViewIcon} size={16} />
            </span>
          }
        />
        {/* `bar-content` 1510:36084 — `px-16 pb-16` and NO top padding, with
            `profile-info` inset to 288. The lavender is a quoted surface, so
            it stops short of the card's own edges. */}
        <div className="flex w-full flex-col items-start px-[16px] pb-[16px]">
         <div className="flex w-full flex-col items-start overflow-hidden rounded-[12px] bg-[var(--surface-primary-subtle)]">
          {/* `user-header` 1511:36902 is stated 81 against 80 of content, so
              this rule is REAL where the card's others are inset. */}
          <div className="flex w-full items-center gap-[8px] border-b border-[var(--border-neutral-default)] p-[20px]">
            <Avatar name={MATCH_PREVIEW.avatar} person={MATCH_PREVIEW.name} size="lg" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-[6px]">
                <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_3}>
                  {MATCH_PREVIEW.name}
                </span>
                <VerifiedBadge label={`${MATCH_PREVIEW.name} is verified`} />
              </span>
              <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>
                {MATCH_PREVIEW.handle}
              </span>
            </span>
          </div>
          <div className="flex w-full flex-col items-start gap-[16px] p-[16px]">
            {ICE_BREAKERS.map((b) => (
              <div key={b.title} className="flex w-full flex-col items-start gap-[8px]">
                <span className={'w-full uppercase text-[var(--text-default-placeholder)] ' + BODY_6B}>
                  {b.title}
                </span>
                <p
                  className={
                    'w-full rounded-[8px] bg-[var(--surface-neutral-default)] px-[12px] py-[6px] ' +
                    'text-[var(--text-default-heading)] ' + BODY_4A
                  }
                >
                  {b.answer}
                </p>
              </div>
            ))}
          </div>
         </div>
        </div>
      </div>
    </aside>
  );
}
