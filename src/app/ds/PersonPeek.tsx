import { useContext, type ReactNode } from 'react';
import { MessageAdd01Icon } from '../../assets/system-icons';
import { Avatar } from './Avatar';
import { BadgeButton } from './BadgeButton';
import { FollowButton } from './Follow';
import { HoverCard, PeekCounts } from './HoverCard';
import { PersonLinkContext, PersonPeekContext, useFollowing, type PersonPeekData, type PersonRef } from './personLink';
import { GenderMeta, LocationMeta } from './Meta';
import { Tag } from './Tag';
import { VerifiedBadge } from './VerifiedBadge';
import { BODY_4A, TITLE_3 } from './type';

/**
 * PERSON PEEK — the card a name or a face opens on hover (owner's reference,
 * 2026-12-17): who they are before you commit to their page. A small profile
 * card: the banner across the top, the face hung over its edge, MESSAGE and
 * FOLLOW opposite, then the name, three lines of bio at most and the two
 * counts. The surface and the timing are `HoverCard`'s.
 *
 * WHO it shows comes from `PersonPeekContext`, which the app fills from its
 * cast; a person it does not know opens no card.
 */
export function PersonPeek({
  who,
  inline = false,
  children,
}: {
  who: PersonRef;
  /** Inside a sentence (the retract's name): the trigger stays in the line. */
  inline?: boolean;
  children: ReactNode;
}) {
  const data = useContext(PersonPeekContext)?.lookup(who);
  if (!data) return <>{children}</>;
  return (
    <HoverCard
      inline={inline}
      label={`${data.name}, at a glance`}
      card={(close) => <PersonCardBody who={who} data={data} onClose={close} />}
    >
      {children}
    </HoverCard>
  );
}

/** The same card standing in a page: beside a match's call, in its Brief. What
 *  they do, where, and their pronouns, one under the other, in place of the bio
 *  (owner, 2026-12-28). `onLeave`
 *  runs before it opens their profile or your messages. */
export function PersonGlance({ who, onLeave }: { who: PersonRef; onLeave: () => void }) {
  const data = useContext(PersonPeekContext)?.lookup(who);
  if (!data) return null;
  return (
    <section aria-label={`${data.name}, at a glance`} className="flex w-full flex-col overflow-hidden rounded-[16px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)]">
      <PersonCardBody who={who} data={data} onClose={onLeave} facts />
    </section>
  );
}

function PersonCardBody({ who, data, onClose, facts = false }: { who: PersonRef; data: PersonPeekData; onClose: () => void; facts?: boolean }) {
  const message = useContext(PersonPeekContext)?.message;
  const openProfile = useContext(PersonLinkContext);
  const [following, setFollowing] = useFollowing(data.handle);
  const go = () => {
    onClose();
    openProfile?.(who);
  };
  return (
    <>
      <div className="relative h-[96px] w-full overflow-hidden bg-[var(--surface-primary-subtle)]">
        {data.banner && (
          <img src={data.banner} alt="" className="absolute left-0 top-0 aspect-square w-full max-w-none -translate-y-[27.542%] object-cover" />
        )}
      </div>
      <div className="relative flex w-full flex-col gap-[12px] px-[16px] pb-[16px]">
        <div className="flex h-[44px] items-start justify-end gap-[8px] pt-[12px]">
          <button
            type="button"
            onClick={go}
            aria-label={`Open ${data.name}’s profile`}
            className="absolute left-[16px] top-[-32px] flex rounded-full bg-[var(--surface-neutral-default)] p-[3px]"
          >
            <Avatar name={data.avatar} person={data.name} size="xl" />
          </button>
          <BadgeButton
            size="sm"
            label={`Message ${data.name}`}
            glyph={MessageAdd01Icon}
            onClick={() => {
              onClose();
              if (message) message(who);
              else openProfile?.(who);
            }}
          />
          <FollowButton
            size="sm"
            tone="fill"
            following={following}
            onToggle={() => setFollowing(!following)}
            person={data.name}
            handle={data.handle}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-[2px]">
          <button type="button" onClick={go} className="flex min-w-0 items-center gap-[6px] self-start text-left hover:underline">
            <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_3}>{data.name}</span>
            {data.verified && <VerifiedBadge label={`${data.name} is verified`} />}
          </button>
          <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{data.handle}</span>
        </div>
        {facts && (
          <div className="flex flex-col items-start gap-[8px]">
            {data.vocation && <Tag size="xs">{data.vocation}</Tag>}
            {data.location && <LocationMeta>{data.location}</LocationMeta>}
            {data.gender && <GenderMeta type={data.gender} size="md">{data.pronouns}</GenderMeta>}
          </div>
        )}
        {!facts && data.bio && <p className={'line-clamp-3 text-[var(--text-default-body)] ' + BODY_4A}>{data.bio}</p>}
        {data.followers && data.following && (
          <PeekCounts items={[[data.following, 'Following'], [data.followers, 'Followers']]} />
        )}
      </div>
    </>
  );
}
