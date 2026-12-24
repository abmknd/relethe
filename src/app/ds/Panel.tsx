import { useState, type ReactNode, type Ref } from 'react';
import { CountNob } from './CountNob';
import { SeeAllModal } from './SeeAll';
import type { AvatarName } from '../../assets/avatars';
import { BadgeButton } from './BadgeButton';
import { BadgeText } from './Tag';
import { Button, ButtonText } from './Button';
import { Icon, type Glyph } from './Icon';
import { UserHeader } from './Post';
import { MessageAdd01Icon, PlusSignIcon, SearchIcon, Tick02Icon } from '../../assets/system-icons';
import { useFollowing, useMessage } from './personLink';
import { OptionsMenu } from './OptionsMenu';
import type { PanelRow } from './PanelDropdown';
import adamArt from '../../assets/app/creation-of-adam.webp';
import cafeArt from '../../assets/app/cafe-illustration.webp';
import { BODY_3A, TITLE_2 } from './type';

/**
 * THE RIGHT-COLUMN KIT — `search-bar`, `header-row` + `bar-content`,
 * `follow-profile`, `card-playful-illustrated` and `info-banner`.
 *
 * Every one of these was written inline in `AppShell` for the feed and the
 * matches screen. They are here because the file reuses them everywhere, and an
 * inline copy is how the five wrong Matches pages happened:
 *
 *     header-row     27 pages        card-playful-illustrated  17 pages
 *     bar-content    27 pages        search-bar                18 pages
 *     follow-profile 15 pages        suggestions-list          21 pages
 *
 * `IllustratedCard` and `PeopleCard` came over from `AppShell` unchanged apart
 * from their names. Their geometry was measured against the frame when the feed
 * was built, so this is a move, not a re-derivation — the crop percentages on
 * the blue card in particular are the frame's own and should not be tidied.
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

/**
 * SEARCH BAR — `search-bar` 907:22405, and `search-bar` 1128:15126 in the
 * conversations panel.
 *
 * A 40 pill: `px-12 py-8` around a 24 box, not `py-10`. The glyph is MIRRORED
 * in the file, so the handle points the other way from the library's `search`.
 *
 * ONE DRAWING, EVERYWHERE. There used to be a `ring` axis: 907:22405 has no
 * stroke and `icons/neutral/default` for its glyph, 1128:15126 adds a 1px
 * `border/neutral/default` and drops the glyph to `icons/disabled/on-color`.
 * Six call sites split three and three, and they do NOT split by surface — the
 * notifications and support asides sit on the page's grey and took the ringed
 * one, the feed aside sits on the same grey and did not. So the axis was
 * producing two different search bars on two pages that are otherwise
 * identical, which is the thing a component is supposed to prevent.
 *
 * The ringed drawing is the one kept, for two reasons:
 *
 *   - it is the only one that works on BOTH surfaces. A white pill with no
 *     edge on a white panel is not a field, it is a gap with text in it.
 *   - its glyph is `icons/disabled/on-color`, which resolves to the same
 *     Neutral 300 as `text/default/placeholder`. The mark and the word
 *     "Search" are one piece of placeholder, at one weight of grey, and they
 *     stop competing with the value once there is one.
 *
 * `icons/neutral/default` is Neutral 900 — full-strength ink on a control
 * holding nothing. That is what the other half of the call sites were drawing.
 */
export function SearchBar({
  placeholder = 'Search',
  value,
  onChange,
  onSubmit,
  autoFocus,
  inputRef,
}: {
  autoFocus?: boolean;
  placeholder?: string;
  /** Enter, for a bar that takes you somewhere rather than filtering here. */
  onSubmit?: () => void;
  /** Controlled when both are given; uncontrolled, and purely decorative,
   *  when neither is — which is how the matches rail places it. */
  value?: string;
  onChange?: (v: string) => void;
  /** The field itself, for a caller that needs to put the caret in it.
   *  `messages`' NEW CHAT does: starting a chat is finding the person. */
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div
      className={
        'flex w-full items-center gap-[6px] rounded-[40px] px-[12px] py-[8px] ' + CARD +
        ' shadow-[inset_0_0_0_1px_var(--border-neutral-default)] focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
      }
      data-node="907:22405"
    >
      <span
        className="grid size-[24px] shrink-0 place-items-center rounded-[36px] p-[4px] text-[var(--icons-disabled-on-color)]"
      >
        <Icon as={SearchIcon} size={16} className="-scale-x-100" />
      </span>
      <input
        ref={inputRef}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={onChange && ((e) => onChange(e.currentTarget.value))}
        onKeyDown={onSubmit && ((e) => { if (e.key === 'Enter') onSubmit(); })}
        className={
          'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
          'placeholder:text-[var(--text-default-placeholder)] ' + BODY_3A
        }
      />
    </div>
  );
}

/**
 * PANEL — `header-row` 936:8393 over `bar-content` 936:8728.
 *
 * The titled box the right column is made of: `your-faves`, `who-to-follow`,
 * `endorsed-by-invite`, `review-past-matches`, `Your availability`.
 *
 * THE RULE IS AN INSET RING, NOT A BORDER. `header-row` is 52 WITH its stroke
 * — 16 + 20 + 16 — and `bar-content` starts at exactly 52, so a real border
 * would push it to 53. `PageBar` is the opposite case and the frame says which:
 * there the stroke is drawn inside a 52 whose sibling starts at 52 anyway.
 *
 * `pad` IS THE FRAME'S, AND IT VARIES. `your-faves` and `endorsed-by-invite`
 * put their list at y=6 inside a 356 `bar-content` (6 + 344 + 6);
 * `review-past-matches` puts it at y=0 inside 264. So the padding is a
 * property of the placement, not of the component, and it is a prop rather
 * than a number baked in to suit the first caller.
 */
export function Panel({
  title,
  action = 'see-all',
  pad = 6,
  onAction,
  menu,
  seeAll,
  count,
  children,
}: {
  title: string;
  /** How many there are in all, in the yellow `CountNob` after the title. */
  count?: number;
  /** `Button Text` "See all" on most panels, `more-options` on
   *  `Your availability` 1101:15937. `null` for a title on its own. */
  action?: 'see-all' | 'more' | ReactNode;
  pad?: number;
  onAction?: () => void;
  /** What `more` opens (audit item 19). */
  menu?: PanelRow[];
  /** The whole list, which "See all" opens in a modal (audit item 12). */
  seeAll?: ReactNode;
  children: ReactNode;
}) {
  const [seeing, setSeeing] = useState(false);
  return (
    <div className={'flex w-full flex-col ' + CARD}>
      <div className="flex items-center justify-between p-[16px] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]">
        <span className="flex items-center gap-[6px]">
          <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>{title}</span>
          {count !== undefined && <CountNob tone="secondary">{count}</CountNob>}
          {count !== undefined && <span className="sr-only">{count} in all</span>}
        </span>
        {action === 'see-all' ? (
          <ButtonText onClick={seeAll ? () => setSeeing(true) : onAction}>See all</ButtonText>
        ) : action === 'more' ? (
          menu ? <OptionsMenu label={`${title} options`} rows={menu} /> : null
        ) : (
          (action as ReactNode)
        )}
      </div>
      <div className="flex flex-col" style={{ paddingTop: pad, paddingBottom: pad }}>
        {children}
      </div>
      {seeing && (
        <SeeAllModal title={title} count={count} onClose={() => setSeeing(false)}>
          {seeAll}
        </SeeAllModal>
      )}
    </div>
  );
}

export type PersonRow = {
  name: string;
  handle: string;
  avatar?: AvatarName;
  /** The row's own `Badge Text`, a SIBLING of `user-header` rather than the
   *  pill inside it. `review-past-matches` rows carry none. */
  note?: string;
  /** Per person. `endorsed-by-invite` 1101:16967 leaves Maya Frost's tick
   *  off, so this is data rather than a constant. Defaults to true. */
  verified?: boolean;
};

/**
 * FOLLOW PROFILE — `follow-profile` 936:8730.
 *
 * `px-16` either side, and the vertical padding depends on whether the row has
 * a note, because the frame gives the two cases different heights:
 *
 *     with a note      8 + 40 + 8 + 24 + 8 = 88     1101:16974 (was 84 with
 *                      a 20 badge; the `sm` Badge Text is 24, read 2026-12-14)
 *     without one     12 + 40 + 12        = 64     1116:19208
 *
 * `items-start` on the column is load-bearing. Without it the flex default
 * `align-items: stretch` pulls the Badge Text to the full 288 and the note
 * reads as a bar rather than a badge. Every `follow-profile` in the file sets
 * it.
 */
export function FollowRow({
  person,
  action,
  actionLabel,
  trailing,
}: {
  person: PersonRow;
  /** The `Badge Button` in the row's trailing slot. The Badge Button's own icon
   *  slot 865:6479 defaults to `message-add-01`; `who-to-follow` swaps it for
   *  `plus-sign`. Omit for a row with no control. */
  action?: Glyph;
  actionLabel?: (name: string) => string;
  /**
   * A node in the trailing slot instead of a Badge Button, for the rows that
   * carry a LABELLED control rather than a glyph: `review-past-matches`
   * 1116:19201 puts a 20-tall REVIEW Button there
   * (I1208:32706;1180:11856), which is why those rows looked bare.
   */
  trailing?: ReactNode;
}) {
  const message = useMessage({ name: person.name, handle: person.handle, avatar: person.avatar });
  const [following, setFollowing] = useFollowing(person.handle);
  return (
    <div
      className={
        'flex flex-col items-start px-[16px] ' +
        (person.note ? 'gap-[8px] py-[8px]' : 'py-[12px]')
      }
      data-node="936:8730"
    >
      <UserHeader
        name={person.name}
        handle={person.handle}
        avatar={person.avatar}
        verified={person.verified ?? true}
        trailing={
          trailing ??
          (action ? (
            /* Blue 50, no ring (owner's call, 2026-12-14): in a panel row the
               fill is what makes the breathe visible, and it sits cleaner than
               an outline. The same goes for every Message badge button in a
               panel card. */
            <BadgeButton
              label={actionLabel ? actionLabel(person.name) : person.name}
              glyph={action}
              tone="subtle"
              /* FOLLOW's plus turns into a check, with the success pop
                 (owner, 2026-12-17). */
              doneGlyph={action === PlusSignIcon ? Tick02Icon : undefined}
              doneLabel={action === PlusSignIcon ? `Following ${person.name}` : undefined}
              /* A message glyph opens their chat (audit item 11). */
              onClick={action === MessageAdd01Icon ? message : action === PlusSignIcon ? () => setFollowing(!following) : undefined}
              done={action === PlusSignIcon ? following : undefined}
            />
          ) : null)
        }
      />
      {/* `Size=sm`, so the note is Body 5A. Every `bar-content` row in a right
          column carries this badge and the file now sets them all at `sm`; the
          box is unchanged at 20, so the row stays 84 with a note and 64
          without. */}
      {person.note && <BadgeText size="sm">{person.note}</BadgeText>}
    </div>
  );
}

/**
 * A `Panel` of `follow-profile` rows — `your-faves` 936:8392 and
 * `who-to-follow` 1208:29411, which are the same shape with a different glyph.
 *
 * The list carries 8 more below its last row on top of `bar-content`'s own
 * padding. Both numbers are the frame's — 6 + 344 + 6 is its 356 — and the 8
 * has no stated purpose, so it is kept rather than tidied.
 *
 * THE FRAME SHOWS FOUR ROWS AND THIS RENDERS WHAT IT IS GIVEN. Dropping to
 * three was the standing product decision about the "Devito Ramit" placeholder,
 * not drift; it now lives in the data rather than in this component.
 */
export function PeopleCard({
  title,
  people,
  action,
  actionLabel,
  onAction,
  more = [],
}: {
  title: string;
  people: PersonRow[];
  action?: Glyph;
  actionLabel?: (name: string) => string;
  onAction?: () => void;
  /** Who the full list adds under the panel's few, in its See all modal. */
  more?: PersonRow[];
}) {
  return (
    <Panel
      title={title}
      onAction={onAction}
      seeAll={[...people, ...more].map((p) => (
        <FollowRow key={p.handle} person={p} action={action} actionLabel={actionLabel} />
      ))}
    >
      <div className="flex flex-col pb-[8px]">
        {people.map((p) => (
          <FollowRow key={p.handle} person={p} action={action} actionLabel={actionLabel} />
        ))}
      </div>
    </Panel>
  );
}

/**
 * CARD PLAYFUL ILLUSTRATED — `card-playful-illustrated` 907:22465, on 17 pages.
 *
 * A 140 illustration over a title, a body and one action.
 *
 * THE CARD'S 1px STROKE IS AN INSIDE ONE: a real border pushes 340 to 342.
 *
 * THE BLUE VARIANT'S IMAGE IS `mix-blend-lighten` OVER BLUE 600, and the crop
 * is the frame's: the img is 227.84% tall at top -52.55%, which is what puts
 * the hands in the middle of the 140 band. Those two numbers look arbitrary
 * because they are — they are a designer's manual crop, read off 918:8050
 * rather than recomputed.
 */
export function IllustratedCard({
  variant,
  title,
  body,
  action,
  art,
  artCrop,
  surface = 'subtle',
  onAction,
}: {
  variant: 'light' | 'blue';
  title: string;
  body: ReactNode;
  /**
   * The card's own fill. 907:22465 is Blue 50, and so is every placement in
   * the feed and matches columns. The five `card-playful-illustrated` on the
   * settings asides are `surface/neutral/default` — WHITE — behind the same
   * 1px ring, which is the only thing separating them from the card above.
   */
  surface?: 'subtle' | 'neutral';
  /**
   * `null` for a card with NO `actions-row`. 1330:38110 on
   * `settings / notifications` is 268 rather than 340 for exactly that reason:
   * 140 + 16 + 88 + 24, with the 16 gap and the 32 button taken out.
   */
  action?: string | null;
  /** A different `banner-image`. `networked_city_lights 1` 1330:38112 is the
   *  one `settings / notifications` places. */
  art?: string;
  /** That image's crop, as the frame states it: a 320 square at y=-90.433
   *  inside a 140 band, so 228.571% tall at -64.595%. A hand crop like the
   *  blue variant's, so it is passed rather than computed. */
  artCrop?: { height: string; top: string };
  onAction?: () => void;
}) {
  const blue = variant === 'blue';
  return (
    <div
      className={
        'flex w-full flex-col overflow-hidden rounded-[16px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
        /* 4 UNDER `card-content` WHEN THERE IS A BUTTON. 1107:18217 is 340
           with `card-content` at y=140, h=196, so the card ends 4 below its
           content; the export measures 340 too. This rendered 336. The
           no-action placement (1330:38110, 268 = 140 + 128) has no such 4,
           so it is tied to the actions row. Measured 2026-12-14. */
        (action != null ? 'pb-[4px] ' : '') +
        (blue
          ? 'isolate bg-[var(--surface-primary-default)]'
          : surface === 'neutral'
            ? 'bg-[var(--surface-neutral-default)]'
            : 'bg-[var(--surface-primary-subtle)]')
      }
      data-node="907:22465"
    >
      {art ? (
        <div className="relative h-[140px] w-full overflow-hidden">
          <img
            src={art}
            alt=""
            className="absolute left-0 w-full max-w-none object-cover"
            style={artCrop}
          />
        </div>
      ) : blue ? (
        <div className="relative h-[140px] w-full overflow-hidden mix-blend-lighten">
          <img src={adamArt} alt="" className="absolute left-0 top-[-52.55%] h-[227.84%] w-full max-w-none object-cover" />
        </div>
      ) : (
        <img src={cafeArt} alt="" className="block h-[140px] w-full object-cover" />
      )}
      <div className="flex flex-col gap-[16px] px-[20px] pb-[24px] pt-[16px]">
        <div className="flex flex-col gap-[8px]">
          <p className={(blue ? 'text-[var(--text-neutral-heading)] ' : 'text-[var(--text-default-heading)] ') + TITLE_2}>
            {title}
          </p>
          <p className={(blue ? 'text-[var(--text-neutral-hover)] ' : 'text-[var(--text-default-subtle)] ') + BODY_3A}>
            {body}
          </p>
        </div>
        {action != null && (
          <div className="flex items-center justify-between">
            <Button tone={blue ? 'outline-on-color' : 'fill'} onClick={onAction}>
              {action}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * THE INVITE CARD — `card-playful-illustrated` 877:18748, the Blue 50 one.
 *
 * It is the most-placed card in the file and it was written out at four call
 * sites, three of them with the body duplicated verbatim. Now it is one thing.
 *
 * ITS MIDDLE CLAUSE IS HIGHLIGHTED, which is why the body is a node rather
 * than a string: `3 karma` is `text/default/highlight-blue` at Medium inside a
 * `text/default/subtle` paragraph (1116:19198). Singular `karma`, as 877:18753
 * writes it.
 *
 * FOUR LINES AT 280 WIDE is what makes `text-group` 108 and the card 340. A
 * shorter body renders three lines and the card comes out 20 short, so the
 * copy is part of the geometry and is not a per-caller prop.
 */
export function InviteCard({ onAction }: { onAction?: () => void }) {
  return (
    <IllustratedCard
      variant="light"
      title="Invite someone"
      action="INVITE"
      onAction={onAction}
      body={
        <>
          Help grow the Relethe network by inviting someone. Earn{' '}
          <span className="font-medium text-[var(--text-default-highlight-blue)]">3 karma</span>
          {' '}when they sign up, and earn 6 more when they take their first meeting.
        </>
      }
    />
  );
}

/**
 * INFO BANNER — `info-banner` 1107:17298.
 *
 * `card-playful-illustrated` with the picture and the button taken away: a
 * tinted note at the bottom of a right column. `actions-row` is present in the
 * frame and HIDDEN on both placements, so it is absent here rather than
 * optional.
 *
 * THE RADIUS IS 8, NOT 16. `border/radius/md`, where every other card in the
 * column is 16. It is the one box in the right column that is not a card.
 *
 *     px-20, py-24, gap-8   →  24 + 20 + 8 + 60 + 24 = 136   ✓ 1107:17298
 *                              24 + 20 + 8 + 100 + 24 = 176  ✓ 1101:15983
 */
export function InfoBanner({ title, body }: { title: string; body: ReactNode }) {
  return (
    <div
      className="flex w-full flex-col items-start rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle)] px-[20px] py-[24px]"
      data-node="1107:17298"
    >
      <div className="flex w-full flex-col items-start gap-[8px]">
        <p className={'w-full text-[var(--text-default-heading)] ' + TITLE_2}>{title}</p>
        <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_3A}>{body}</p>
      </div>
    </div>
  );
}
