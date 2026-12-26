import type { ReactNode } from 'react';
import type { AvatarName } from '../../assets/avatars';
import { BadgeButton } from './BadgeButton';
import { BadgeText, Tag } from './Tag';
import { Icon } from './Icon';
import { UserHeader } from './Post';
import { ArrowLeft02RoundIcon, MessageAdd01Icon, PlusSignIcon } from '../../assets/system-icons';
import { OptionsMenu } from './OptionsMenu';
import { useMessage } from './personLink';
import type { PanelRow } from './PanelDropdown';
import { BODY_3A, TITLE_2 } from './type';

/**
 * THE MAIN-COLUMN KIT — `invite-top-bar`, the person card, and `signal-banner`.
 *
 * THESE ARE NOT MATCHES COMPONENTS. They are the shape nearly every list page
 * in the file is drawn from, which is why they live in `ds/` rather than beside
 * one screen. Counted over all 42 page frames on `Pages` 0:1:
 *
 *     main-content    30 pages        signal-banner   16 pages
 *     header-row      27 pages        follow-profile  15 pages
 *
 * THIS REPLACES `MatchListView`, WHICH WAS ONE LAYOUT SERVING FIVE RAIL ROWS.
 * Figma draws matches / endorsed / invited / disavowed as four separate pages
 * that share this skeleton and differ in three places only: the bar's label,
 * what sits under the bio, and the right column. The old code rendered the
 * matches list for all five and filtered by `status` for Upcoming, so three
 * rails showed a page that does not exist in the design.
 *
 * `matches / upcoming` 1085:19187 is NOT one of these four. It is a schedule:
 * `meet-info` (a Tag and a date) over a bordered `meeting-match` box over
 * `action-buttons`, with an availability timeline in the right column. It needs
 * its own build and does not belong here.
 */

/**
 * INVITE TOP BAR — `invite-top-bar` 908:23114.
 *
 * `main-content`'s 52-tall heading row. Despite the name it is not about
 * inviting: every page in the matches family uses it for its own title, and
 * only `matches / matches` puts "Invite someone" in it. The name is Figma's.
 *
 *     p-16 + Title 2 (18/20) + a 16px trailing glyph = 52
 *
 * THE RULE IS AN INSET RING, NOT A BORDER, and this was wrong on the first
 * pass. `cards-list` starts at y=52 and `invite-top-bar` is 52 tall, so the
 * stroke is drawn INSIDE the 52 — a `border-b` makes the row 53 and pushes
 * every card down a pixel. Measured, not reasoned: the first version of this
 * file argued a border "lands on the same pixel either way" and the browser
 * reported 53 against Figma's 52.
 */
export function PageBar({
  title,
  trailing = 'more',
  onAction,
  menu,
  onBack,
}: {
  title: string;
  /** The way back, where a page is come to from elsewhere: Karma. */
  onBack?: () => void;
  /** What the 3-dots opens (audit item 19). Without it the dots are not
   *  drawn: a control that opens nothing is not offered. */
  menu?: PanelRow[];
  /** `plus` on `matches / matches`, `more` on every other page in the family.
   *  A node replaces the glyph; `null` leaves the row with a title only. */
  trailing?: 'more' | 'plus' | ReactNode;
  onAction?: () => void;
}) {
  const glyph = trailing === 'plus' ? PlusSignIcon : null;
  return (
    <div
      className={
        'flex w-full items-center justify-between p-[16px] ' +
        'bg-[var(--surface-neutral-default)] shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]'
      }
      data-node="908:23114"
    >
      <span className="flex min-w-0 items-center gap-[8px]">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back" className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-neutral-default)]">
            <Icon as={ArrowLeft02RoundIcon} size={20} />
          </button>
        )}
        <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>{title}</span>
      </span>
      {trailing === 'more' ? (
        menu ? <OptionsMenu label={`${title} options`} rows={menu} /> : null
      ) : glyph ? (
        <button
          type="button"
          onClick={onAction}
          aria-label={trailing === 'plus' ? title : `${title} options`}
          className="flex shrink-0 items-center justify-center text-[var(--icons-neutral-default)]"
        >
          <Icon as={glyph} size={16} />
        </button>
      ) : (
        (trailing as ReactNode)
      )}
    </div>
  );
}

/** The view model every page in the matches family renders a list of. */
export type PersonRecord = {
  name: string;
  handle: string;
  /** `bio-container` 908:23129 — two lines of Body 3A at 384 wide. */
  bio: string;
  avatar?: AvatarName;
  avatarSrc?: string;
  verified?: boolean;
  /** The `Badge Text` inside `user-meta`. `matches` is the only page that sets
   *  it; endorsed, invited and disavowed leave the slot empty. */
  status?: { label: string; tone: 'primary' | 'success' };
};

/**
 * PERSON CARD — `match-card-0` 908:23117, and the same box on endorsed
 * (`endorsed-card-0` 1101:16919), invited and disavowed.
 *
 *     p-20 + User Header 40 + bio-container 68 + children + (border)
 *
 * NO GAP BETWEEN THE CHILDREN. `bio-container` carries its own `py-14`, which
 * is what separates the header from the bio and the bio from the banner. A gap
 * on the column would add to that rather than replace it, and the card would
 * run tall by 2 x gap.
 *
 *     matches   20 + 40 + 68 + 64 + 20 = 212   ✓ 908:23117
 *     endorsed  20 + 40 + 68 + 56 + 20 = 204   ✓ 1101:16919
 *
 * THE TRAILING CONTROL IS `message-add-01`, NOT `message-02`. The Badge Button
 * icon slot 865:6479 resolves to it on both the match cards and the
 * `your-faves` rows. The app drew the right artwork under the wrong name until
 * 2026-12-04 — `icons.manifest.json` had `message-02` pointing at 671:331,
 * which is message-add-01's node. See that entry's note.
 *
 * THE DIVIDER IS AN INSET RING. `cards-list` puts card-1 at exactly y=212 and
 * card-0 is 212 tall, so the stroke is inside the card. A real `border-b` makes
 * it 213. The Post is the opposite case — there Figma's 185 is 184 of box PLUS
 * the stroke — so the two genuinely differ and only the frame's own
 * y-positions say which is which.
 *
 * ON THE LAST CARD'S BORDER. 908:23117 and 908:23133 carry `border-b`;
 * 908:23149 carries `border` on all four sides. Inside a `main-content` that
 * clips at a 16 radius that would paint left, right and bottom hairlines on the
 * final row only, which is inconsistent with the two above it and reads as a
 * Figma slip rather than an intent. `divided` is therefore per-row and the
 * caller drops it on the last one.
 */
export function PersonCard({
  person,
  divided = true,
  trailing,
  children,
}: {
  person: PersonRecord;
  divided?: boolean;
  /** Replaces the message button. `null` for a card with no trailing control. */
  trailing?: ReactNode;
  /** `signal-banner`, `interest-tags`, or whatever the page puts under the bio. */
  children?: ReactNode;
}) {
  const message = useMessage({ name: person.name, handle: person.handle, avatar: person.avatar });
  return (
    <article
      className={
        'flex w-full flex-col items-start p-[20px] ' +
        (divided ? 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]' : '')
      }
      data-node="908:23117"
    >
      <UserHeader
        name={person.name}
        handle={person.handle}
        avatar={person.avatar}
        avatarSrc={person.avatarSrc}
        verified={person.verified}
        /* Title 3, not Title 4B. A card's name is 16/20 where a 320-column
           list row's is 14/20 — see the axis on `UserHeader`. */
        size="big"
        status={
          person.status && (
            <BadgeText tone={person.status.tone}>{person.status.label}</BadgeText>
          )
        }
        trailing={
          trailing === undefined ? (
            <BadgeButton label={`Message ${person.name}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />
          ) : (
            trailing
          )
        }
      />
      <div className="flex w-full flex-col items-start py-[14px]">
        <p className={'w-full text-[var(--text-default-heading)] ' + BODY_3A}>{person.bio}</p>
      </div>
      {children}
    </article>
  );
}

/**
 * INTEREST TAGS — `interest-tags` 1107:18251, what `endorsed` puts under the
 * bio instead of a banner.
 *
 * Two rows of `Tag` on a 32 pitch — 24 tall with an 8 gap — so the block is 56
 * at two rows. `flex-wrap` rather than a fixed two rows: the frame's seven tags
 * happen to fall 3 + 4 at 384 wide, and hard-coding the break would put the
 * wrong number on a row the moment the copy changes.
 *
 * THE TAGS ARE 24 TALL HERE, NOT 32. `Tag` 863:3673 at `px-12 py-8` on Body 4B
 * is 32, which is what the interests screens place. Every tag in this block is
 * the compact placement, now `Tag size="xs"`.
 */
export function InterestTags({ tags }: { tags: string[] }) {
  return (
    <div className="flex w-full flex-wrap gap-[8px]" data-node="1107:18251">
      {/* 2026-12-14, read with `get_design_context` on 1101:16919: every Tag
          here is BLUE 50 (`surface/primary/subtle`), not the neutral grey this
          drew, at `px-10 py-4` on Body 5A rather than `px-12` on Body 4A. The
          grey and the 14/20 label were a guess made from metadata. */}
      {tags.map((t) => (
        <Tag key={t} size="xs">
          {t}
        </Tag>
      ))}
    </div>
  );
}
