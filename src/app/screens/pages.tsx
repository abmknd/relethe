import { useContext, useState } from 'react';
import {
  AppGoContext, BadgeButton, Button, CaughtUp, ConfirmDialog, EmptyState, FollowRow, IllustratedCard, InterestTags,
  InviteCard, Modal, OptionsMenu, PageBar, Panel, PanelInfoCard, PeopleCard, PersonCard, PersonPeek, Post, Reply, SearchBar,
  BannerInfo, DisavowContext, DisavowDialog, RetractDialog, SettingsBar, TabBar, ToggleButton, greyUpdateToast, useMessage, VerdictDialog, type PanelRow, type PersonRecord,
} from '../ds';
import { Cancel01Icon, HelpCircleIcon, KarmaOutlinedIcon, MessageAdd01Icon, PlusSignIcon, SearchIcon, SortByNewestIcon, SortByOldestIcon, UserAdd02Icon, UserRemove02Icon } from '../../assets/system-icons';
import { useInvite } from './useInvite';
import { endorsed, unendorse } from './endorsedStore';
import { matching } from './exploreData';
import { CallReview } from './callReview';
import { matchLeft, reviewPast, useToReview } from './matchCallStore';
import { activating, plan } from './planStore';
import { NothingMatches, PageSearch } from './searching';
import { NothingSent } from '../../assets/spot-illustrations';
import {
  ACTIVITY_REPLIES, CONSIDER_ENDORSING, DISAVOWED, ENDORSED_BY_INVITE,
  FOLLOW, FOLLOW_MORE, INVITED, INVITED_TAGS, ME, POSTS, type DisavowedRow,
} from './appDemo';
import { PERSONAS } from './personas';

/**
 * THE PAGES.
 *
 * One component per Figma page frame, assembled from `ds/` and nothing else.
 * Every one of these is `app-header` + `app-grid` with a 424 middle column and
 * a 320 right one; what changes between them is which kit pieces go in which
 * column and in what order. That is the whole point of having built the kit:
 * these are configuration, not construction.
 *
 * WHAT IS READ FROM THE FRAME AND WHAT IS NOT. Structure, geometry, copy and
 * order come from `get_metadata` on each frame — Figma names a text layer
 * after its own content, so the dump carries the copy too. Fills and type
 * styles are NOT in a metadata dump; those were read with `get_design_context`
 * on the COMPONENTS, once each, which is why the components live in `ds/` and
 * the pages live here. `scripts/figma-page.mjs` is how a frame is read.
 *
 * WHERE THE DEMO CONTENT COMES FROM. The frames repeat one placeholder persona
 * ("Devito Ramit") across most lists. That is lorem, not design, so the cast is
 * the crafted one from `appDemo` throughout. Structure is the frame's; the
 * people are not.
 */

/** `right-sidebar` is 320 and its cards sit on a 20 gap, on every page. */
function Aside({ children }: { children: React.ReactNode }) {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none">
      <PageSearch />
      {children}
    </aside>
  );
}

function Column({ children }: { children: React.ReactNode }) {
  return <main className="flex min-w-0 flex-col gap-[20px]">{children}</main>;
}

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

// ---------------------------------------------------------------- home

/**
 * FEED / FOLLOWING — `home / following` 1001:3001.
 *
 * The feed's own shape with a different right column: `card-playful-illustrated`
 * comes FIRST here at y=60 and `who-to-follow` after it, which is the reverse of
 * `matches` and the same as the feed. The composer bar is present.
 *
 * The posts are the feed's, reordered. A prototype with no backend has one pool
 * of posts; pretending there are two is a lie the demo does not need to tell.
 */
export function FollowingView() {
  return (
    <div className={'overflow-hidden ' + CARD}>
      {POSTS.slice(1).concat(POSTS.slice(0, 1)).map((post) => (
        <Post key={'following-' + post.handle + post.time} post={post} />
      ))}
      <CaughtUp />
    </div>
  );
}

export function FollowingAside() {
  return (
    <Aside>
      <InviteCard onAction={useInvite()} />
      <PeopleCard title="Who to follow" people={FOLLOW} more={FOLLOW_MORE} action={PlusSignIcon} actionLabel={(n) => `Follow ${n}`} />
    </Aside>
  );
}

/**
 * SAVED — `home / bookmarks` 1031:3488, which is now a tab of Activity (owner,
 * 2026-12-25). Its bar is 52 tall: a label, and a 20 box holding a 16 `search`.
 */
function Saved() {
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const kept = POSTS.filter((p) => p.media).concat(POSTS.filter((p) => !p.media));
  const shown = matching(kept, q);
  return (
    <div className={'overflow-hidden ' + CARD}>
      <PageBar
        title="Saved"
        trailing={
          <button
            type="button"
            aria-label={searching ? 'Close search' : 'Search saved posts'}
            aria-expanded={searching}
            onClick={() => {
              setSearching(!searching);
              setQ('');
            }}
            className="grid size-[20px] shrink-0 place-items-center text-[var(--icons-neutral-default)]"
          >
            {searching ? <Cancel01Icon size={16} /> : <SearchIcon size={16} />}
          </button>
        }
      />
      {searching && (
        <div className="border-b border-[var(--border-neutral-default)] px-[16px] py-[12px]">
          <SearchBar autoFocus placeholder="Search your saved posts" value={q} onChange={setQ} />
        </div>
      )}
      {/* EVERY ROW IS SAVED. `home / bookmarks` sets `Action Icon` to
          `Status=active, Type=bookmark` on all of them, which is the only
          honest state for a list of things you saved. The record's own
          like and echo flags still ride along. */}
      {shown.map((post) => (
        <Post key={'saved-' + post.handle + post.time} post={{ ...post, saved: true }} />
      ))}
      {shown.length === 0 && <NothingMatches onClear={() => setQ('')} />}
    </div>
  );
}

/**
 * FEED / ACTIVITY — `activity-likes` 1034:4714, `activity-replies` 1043:8535,
 * `activity-echoes` 1043:8825.
 *
 * SAVED IS THE FOURTH TAB, and the page the rail's Bookmarks opened before.
 * THREE FRAMES, ONE PAGE. Each draws a `Tab Bar` 254x40 above a column of
 * Posts and differs only in which tab is selected, so this is one component
 * with a tab rather than three views. The column is 416 inside a 424
 * `main-frame`, which is the Tab Bar's 4px inset on each side.
 */
const ACTIVITY_TABS = ['Likes', 'Replies', 'Echoes', 'Saved'] as const;

export function ActivityView() {
  const [tab, setTab] = useState(0);
  // No backend: one pool, rotated per tab so the three read as different
  // streams without inventing engagement data that means nothing.
  const posts = POSTS.slice(tab).concat(POSTS.slice(0, tab));
  return (
    <div className="flex flex-col gap-[20px]">
      {/* `Tab Bar` 1034:11855 is 254 x 40: the TRACKED form, a Blue 50 rail
          with a white pill in it. It was a bare row of three buttons. */}
      <TabBar label="Activity" track>
        {ACTIVITY_TABS.map((t, i) => (
          <ToggleButton key={t} fill active={i === tab} onClick={() => setTab(i)}>
            {t}
          </ToggleButton>
        ))}
      </TabBar>
      {ACTIVITY_TABS[tab] === 'Saved' ? <Saved /> : <div className={'overflow-hidden ' + CARD}>
        {/* REPLIES IS ITS OWN FRAME (audit item 13): each post Elena
            answered, its avatar's thread line running down to her reply,
            then a rule before the next pair. */}
        {ACTIVITY_TABS[tab] === 'Replies'
          ? ACTIVITY_REPLIES.map(({ post, reply }) => (
              <div key={'re-' + post.handle} className="border-b border-[var(--border-neutral-default)] last:border-b-0">
                <Reply post={post} thread divided={false} />
                <Reply post={reply} divided={false} />
              </div>
            ))
          : posts.map((post) => (
              <Post key={'act-' + tab + post.handle + post.time} post={post} />
            ))}
        <CaughtUp />
      </div>}
    </div>
  );
}

export function HomeAside() {
  return (
    <Aside>
      <InviteCard onAction={useInvite()} />
      <PeopleCard title="Who to follow" people={FOLLOW} more={FOLLOW_MORE} action={PlusSignIcon} actionLabel={(n) => `Follow ${n}`} />
    </Aside>
  );
}

// ---------------------------------------------------------------- matches

/**
 * MATCHES / ENDORSED — `matches / endorsed` 1101:16263.
 * MATCHES / INVITED  — `matches / invited`  1107:17702.
 *
 * The same page twice. `PersonCard` with `interest-tags` under the bio instead
 * of a signal banner, which is what makes the card 204 rather than 212:
 *
 *     20 + 40 + 68 + 56 + 20 = 204   ✓ 1101:16919
 */
function TaggedList({
  title,
  people,
  tags,
  extra = [],
  undo,
  onUndo,
}: {
  title: string;
  people: PersonRecord[];
  tags: string[][];
  /** The page's own rows, above the shared Sort (audit item 19). */
  extra?: PanelRow[];
  /** What each card's own menu takes back, and what it asks first. */
  undo: { label: string; title: (first: string) => string; body: (first: string) => string; action: string; done: (first: string) => { title: string; body: string } };
  /** Where the list is kept outside this page. */
  onUndo?: (handle: string) => void;
}) {
  const [gone, setGone] = useState<string[]>([]);
  const [asking, setAsking] = useState<PersonRecord | null>(null);
  const [verdict, setVerdict] = useState<{ title: string; body: string } | null>(null);
  /* NEWEST FIRST is the file's order; the menu flips it. */
  const [oldest, setOldest] = useState(false);
  const rows = people.map((p, i) => ({ p, tags: tags[i] ?? [] })).filter(({ p }) => !gone.includes(p.handle));
  if (oldest) rows.reverse();
  return (
    <div className={'overflow-hidden ' + CARD}>
      <PageBar
        title={title}
        menu={[
          ...extra,
          { label: 'Newest first', glyph: SortByNewestIcon, checked: !oldest, onSelect: () => setOldest(false) },
          { label: 'Oldest first', glyph: SortByOldestIcon, checked: oldest, onSelect: () => setOldest(true) },
        ]}
      />
      {rows.map(({ p, tags: t }, i) => (
        <PersonCard
          key={p.handle}
          person={p}
          divided={i < rows.length - 1}
          trailing={
            <span className="flex items-center gap-[10px]">
              <MessageBadge person={p} />
              <OptionsMenu
                label={`Options for ${p.name}`}
                rows={[{ label: undo.label, glyph: UserRemove02Icon, danger: true, onSelect: () => setAsking(p) }]}
              />
            </span>
          }
        >
          <InterestTags tags={t} />
        </PersonCard>
      ))}
      {rows.length === 0 && (
        <EmptyState kind="empty" title="Nobody here now" body="You’ve taken back the last one." />
      )}
      {asking && (
        <ConfirmDialog
          open
          title={undo.title(asking.name.split(' ')[0])}
          body={undo.body(asking.name.split(' ')[0])}
          action={undo.action}
          onConfirm={() => {
            if (onUndo) onUndo(asking.handle);
            else setGone((g) => [...g, asking.handle]);
            setVerdict(undo.done(asking.name.split(' ')[0]));
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      {verdict && <VerdictDialog title={verdict.title} body={verdict.body} onClose={() => setVerdict(null)} />}
    </div>
  );
}

/** The message badge a person card carries, beside that card's own menu. */
function MessageBadge({ person }: { person: PersonRecord }) {
  const message = useMessage({ name: person.name, handle: person.handle, avatar: person.avatar });
  return <BadgeButton label={`Message ${person.name}`} glyph={MessageAdd01Icon} tone="subtle" onClick={message} />;
}

/** The Endorsed page's list alone, for Insights' See all modal (audit
 *  item 12): no bar, no menu, no side panels. */
export function EndorsedList() {
  const list = endorsed.use();
  return (
    <>
      {list.map(({ person: p, tags }, i) => (
        <PersonCard key={p.handle} person={p} divided={i < list.length - 1}>
          <InterestTags tags={tags} />
        </PersonCard>
      ))}
    </>
  );
}

export function EndorsedView() {
  const list = endorsed.use();
  return (
    <TaggedList
      title="People you endorsed"
      people={list.map((e) => e.person)}
      tags={list.map((e) => e.tags)}
      onUndo={unendorse}
      undo={{
        label: 'Un-endorse',
        title: (n) => `Un-endorse ${n}?`,
        body: (n) => `${n}’s matches stop seeing your name beside theirs. They won’t be notified.`,
        action: 'UN-ENDORSE',
        done: (n) => ({ title: `You no longer endorse ${n}`, body: `Your name is gone from ${n}’s matches. They won’t be notified.` }),
      }}
      extra={[
        {
          label: 'How endorsing works',
          glyph: HelpCircleIcon,
          onSelect: () =>
            greyUpdateToast('An endorsement vouches for someone in their matches. You can quietly un-endorse without them being notified.'),
        },
      ]}
    />
  );
}

export function InvitedView({ empty = false }: {
  /** PRODUCTION's new user: nobody invited yet. */
  empty?: boolean;
}) {
  const invite = useInvite();
  /* `Invited` in the copy spec, verbatim, with the carrier bird (#3).
     The page bar stays, so the page still says where you are. INVITE SOMEONE
     opens the same modal as the header pill. */
  if (empty) {
    return (
      <div className={'overflow-hidden ' + CARD}>
        <PageBar title="Your invites" />
        <EmptyState
          kind="empty"
          art={NothingSent}
          title="You haven't invited anyone"
          body="Bring in someone you'd vouch for. You earn karma when they take their first meeting."
          action="Invite someone"
          onAction={invite}
        />
      </div>
    );
  }
  return (
    <TaggedList
      title="Your invites"
      people={INVITED}
      tags={INVITED_TAGS}
      undo={{
        label: 'Revoke invite',
        title: (n) => `Revoke ${n}’s invite?`,
        body: (n) => `The link you sent stops working and your endorsement of ${n} goes with it. If ${n} has already joined, they keep their account.`,
        action: 'REVOKE',
        done: (n) => ({ title: 'Invite revoked', body: `${n}’s link has stopped working, and your endorsement went with it.` }),
      }}
      extra={[{ label: 'Invite someone', glyph: UserAdd02Icon, onSelect: invite }]}
    />
  );
}

export function EndorsedAside() {
  return (
    <Aside>
      <PeopleCard
        title="Endorsed by invite"
        people={ENDORSED_BY_INVITE}
        action={MessageAdd01Icon}
        actionLabel={(n) => `Message ${n}`}
      />
    </Aside>
  );
}

/**
 * `matches / invited`'s right column is NOT Endorsed's. 1107:17765 places
 * "Consider endorsing" (1107:17771, same 424 panel, its own four people) and
 * then the invite card (1107:18217, 340, 69-wide INVITE). This rendered the
 * Endorsed panel with no card under it.
 */
export function InvitedAside() {
  return (
    <Aside>
      <PeopleCard
        title="Consider endorsing"
        people={CONSIDER_ENDORSING}
        action={MessageAdd01Icon}
        actionLabel={(n) => `Message ${n}`}
      />
      <InviteCard onAction={useInvite()} />
    </Aside>
  );
}

/**
 * MATCHES / DISAVOWED — `matches / disavowed` 1116:19110.
 *
 * `signal-banner` carrying the REASON rather than a meeting, so the card is
 * 212 again. The right column is the only one in the family that leads with
 * `card-playful-illustrated` and follows with a panel whose rows have no note
 * — 64-tall `follow-profile` rather than 84.
 *
 * THE CARDS CARRY A RETRACT BUTTON AND THE PAGE WAS SHIPPED WITHOUT IT. The
 * `User Header` on every `disavowed-card` sets its trailing slot to a Button
 * (I1211:52376;1211:47481): `surface/success/subtle` behind
 * `text/success/default-hover`, `px-12 py-2` round, Button 3A uppercase, 20
 * tall. A metadata dump shows that slot as a bare `<instance name="User
 * Header" 384x40>`, so reading the frame structure alone will never find it;
 * it took `get_design_context` on the card to see the override.
 *
 * Retracting removes the row, because the whole point of the page is that a
 * disavowal is reversible and the banner says so.
 */
export function DisavowedView({ rows: list = DISAVOWED, onRetract, onRetractAll }: {
  /** Newest first. The app holds the list, so a profile and this page agree. */
  rows?: DisavowedRow[];
  onRetract?: (handle: string) => void;
  onRetractAll?: () => void;
}) {
  const go = useContext(AppGoContext);
  const [asking, setAsking] = useState<DisavowedRow | null>(null);
  const [doing, setDoing] = useState<null | 'all' | 'pick' | 'done'>(null);
  return (
    <div className={'overflow-hidden ' + CARD}>
      <PageBar
        title="People you disavowed"
        menu={[
          ...(list.length > 0 ? [{ label: 'Retract all', glyph: UserAdd02Icon, onSelect: () => setDoing('all') }] : []),
          { label: 'Disavow someone', glyph: UserRemove02Icon, onSelect: () => setDoing('pick') },
          { label: 'Karma loss', glyph: KarmaOutlinedIcon, onSelect: () => go?.('karma') },
        ]}
      />
      {list.map((p, i) => (
        <PersonCard
          key={p.handle}
          person={p}
          divided={i < list.length - 1}
          trailing={
            <Button
              size="sm"
              tone="success-subtle"
              onClick={() => setAsking(p)}
            >
              RETRACT
            </Button>
          }
        >
          <BannerInfo parts={p.reason} />
        </PersonCard>
      ))}
      {asking && (
        <RetractDialog
          name={asking.name}
          who={
            <PersonPeek inline who={{ name: asking.name, handle: asking.handle, avatar: asking.avatar }}>
              <span className="font-medium text-[var(--text-default-highlight-blue)]">{asking.name}</span>
            </PersonPeek>
          }
          onRetract={() => onRetract?.(asking.handle)}
          onClose={() => setAsking(null)}
        />
      )}
      {doing === 'all' && (
        <ConfirmDialog
          open
          title="Retract all?"
          body={`What you flagged about ${list.length === 1 ? 'the one person' : `all ${list.length} people`} here goes, and they can be suggested to you again.`}
          action="RETRACT ALL"
          onConfirm={() => {
            onRetractAll?.();
            setDoing('done');
          }}
          onCancel={() => setDoing(null)}
        />
      )}
      {doing === 'done' && <VerdictDialog title="All retracted" body="Nobody is disavowed now. They can all be suggested to you again." onClose={() => setDoing(null)} />}
      {doing === 'pick' && <DisavowSomeone gone={list.map((p) => p.handle)} onClose={() => setDoing(null)} />}
      {list.length === 0 && (
        <div className="px-[20px] py-[40px]">
          <EmptyState
            kind="empty"
            title="Nobody is disavowed"
            body="You have brought everyone back. Disavow someone again at any time from their profile."
          />
        </div>
      )}
    </div>
  );
}

/** DISAVOW SOMEONE, from the page's 3-dots: find them, then the same questions
 *  a post's or a profile's menu asks. */
function DisavowSomeone({ gone, onClose }: {
  /** Already disavowed, so not offered. */
  gone: string[];
  onClose: () => void;
}) {
  const disavow = useContext(DisavowContext);
  const [q, setQ] = useState('');
  const [who, setWho] = useState<{ name: string; handle: string; avatar?: PersonRecord['avatar'] } | null>(null);
  const find = q.trim().toLowerCase();
  const people = Object.values(PERSONAS)
    .filter((p) => p.handle !== ME.handle && !gone.includes(p.handle) && `${p.name} ${p.handle}`.toLowerCase().includes(find))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (who) {
    return (
      <DisavowDialog
        name={who.name}
        handle={who.handle}
        onConfirm={(reasons, words) => disavow?.add(who, reasons, words)}
        onCancel={() => setWho(null)}
        onDone={onClose}
      />
    );
  }
  return (
    <Modal open onClose={onClose} label="Disavow someone" top="tall">
      <SettingsBar title="Disavow someone" onBack={onClose} />
      <div className="w-full px-[16px] pt-[16px]">
        <SearchBar autoFocus placeholder="Find someone" value={q} onChange={setQ} />
      </div>
      <div className="app-scroll relative flex h-[min(480px,calc(100vh-280px))] w-full flex-col overflow-y-auto py-[8px]">
        {people.map((p) => (
          <FollowRow
            key={p.handle}
            person={{ name: p.name, handle: p.handle, avatar: p.avatar, verified: p.verified }}
            trailing={<Button size="sm" tone="subtle" onClick={() => setWho({ name: p.name, handle: p.handle, avatar: p.avatar })}>DISAVOW</Button>}
          />
        ))}
        {people.length === 0 && <NothingMatches onClear={() => setQ('')} />}
      </div>
    </Modal>
  );
}

export function DisavowedAside() {
  return (
    <Aside>
      <InviteCard onAction={useInvite()} />
      <PanelInfoCard title="How disavowing works">
        Relethe stops suggesting someone you disavow, and your matches learn from why. They’re never told it was you. Retract it at any time and they can be suggested to you again.
      </PanelInfoCard>
    </Aside>
  );
}

/** People you have met, each with REVIEW: `review-past-matches` 1116:19201. It
 *  stood on Disavowed until 2026-12-26. */
export function MatchesAside() {
  const { plus } = plan.use();
  const open = matchLeft.use();
  const rows = useToReview().map((p) => (
    <FollowRow
      key={p.handle}
      person={p}
      trailing={<Button size="sm" tone="subtle" onClick={() => reviewPast(p.name, p.on, p.came)}>REVIEW</Button>}
    />
  ));
  return (
    <Aside>
      {/* An offer, so it goes once you have taken it. */}
      {!plus && (
        <IllustratedCard
          variant="blue"
          title="Activate Synth"
          action="ACTIVATE"
          onAction={() => activating.set(true)}
          body="Set your own standards for who reaches you, meet beyond your weekly five, and let the engine work a wider circle on your behalf."
        />
      )}
      {open?.past && <CallReview key={open.h.host} left={open} />}
      {rows.length > 0 && (
        <Panel title="Review matches" pad={0} seeAll={rows}>
          <div className="flex flex-col pb-[8px]">{rows.slice(0, 4)}</div>
        </Panel>
      )}
    </Aside>
  );
}

export { Aside, Column };
