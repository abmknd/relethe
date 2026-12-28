import { useContext, useState, type ReactNode } from 'react';
import { Brandmark } from '../components/landing/brand';
import {
  AppGoContext, Avatar, AvatarStack, BadgeButton, BODY_3A, BODY_4A, BODY_5A, BODY_5B,
  Button, CaughtUp, ComposePost, Divider, EmptyState, FloatingTabBar, Icon, InviteCard,
  MOBILE_TABBAR_CLEARANCE, MobileTopBar, RailStrip,
  NavItem, PageBar, PeopleCard, PersonCard, Post, ProfileMenu,
  SectionLabel, SubCard, useMessage, Sidebar, SuggestedProfile, TabBar as TabBarRow,
  Tag, TITLE_4B, TITLE_6,
  ToggleButton, type PostRecord,
} from '../ds';
import studioArt from '../../assets/app/architectural-studio.webp';
import { Handset, Orbit } from '../../assets/spot-illustrations';
import {
  KarmaOutlinedIcon,
  Calendar03Icon, ChartRelationshipIcon, CheckmarkBadge02Icon,
  Clock03Icon, GlobalIcon, Home01Icon, Linkedin02Icon, MailOpenIcon,
  Message01Icon,
  Notification01Icon, PlusSignIcon, PuzzleIcon,
  SearchingIcon, SentIcon, Setting03Icon, SubstackIcon, UserAdd02Icon,
  UserCheck02Icon, RoomsOutlinedIcon, SalonOutlinedIcon, UserMultipleIcon, UserRemove02Icon, VolleyballIcon,
} from '../../assets/system-icons';
import {
  FEED_RAIL, FOLLOW, FOLLOW_MORE, MATCHES, ME, NAV, POSTS, RAILS,
  type Profile,
  type MatchRow,
} from './appDemo';
import { MeetingTag } from './meetingTag';
import { myPosts, postKey } from './profileStore';
import type { Meeting } from './upcomingData';
import { dateOf, meetings, metOn, missedCalls } from './upcomingStore';
import { MatchingHeldLine } from './missedCall';
import { useMatching } from './missedStore';
import { dms, wroteSince } from './dmStore';
import { useInvite } from './useInvite';
import { useProfilePin } from './useProfilePin';
import { PageSearch } from './searching';

/**
 * THE APP SHELL — `relethe-feed` 907:22311 (Matches) and 911:4246 (Suggested).
 *
 * A header, a three-column grid, and the views that swap inside it.
 *
 * ── How this was built, and how the last attempt was not ────────────────────
 *
 * Every number, token and glyph below comes from `get_design_context` on a
 * named node, which returns the file's real CSS and its exported assets. The
 * previous pass used `get_metadata` — boxes and positions only — and inferred
 * the rest. The result measured correctly and looked wrong in about a dozen
 * places at once, because geometry does not carry which token a fill is, which
 * of two `chat` glyphs a control uses, or that the emphasis in a signal bullet
 * is a colour change rather than a bold.
 *
 * Components live in ./components.tsx, one per Figma component, with the node
 * id on each. Nothing here re-implements one inline.
 *
 * ── The corrections, so they are not quietly re-made ────────────────────────
 *
 *   logo            the exported `brandmark_blue`, not seven circles I drew
 *   header controls `Badge Button`: white, 1px `text/neutral/deep`, 16px icon
 *   rail icons      eleven of eighteen were the wrong glyph. Explore is
 *                   `searching`, not `compass`; Activity is `clock-03`, not
 *                   `flash`; Matches is `puzzle`; the user-* and calendar and
 *                   checkmark-badge items are all the `-02` draw, not `-01`
 *   third rail      `Sidebar` has a `communities` type. It was never built
 *   banner          `card-playful-illustrated` is a BLUE card with the artwork
 *                   in `mix-blend-lighten`, white heading, Blue 200 body — not
 *                   a white card with a photo pasted on top
 *   tags            the role chip and the meeting formats are `default`
 *                   (Blue 50); only the interests are `neutral`
 *   list actions    follow / message are `Badge Button` `subtle`, 32 round on
 *                   Blue 50 — not a bordered white one
 *   section labels  12/16 Regular placeholder, not 13/16 Medium with tracking
 *   scrollbar       suppressed on the surface, per the source stylesheet
 */

const CARD = 'rounded-[16px] bg-[var(--surface-neutral-default)]';

// ---------------------------------------------------------------- header
//
// `app-header` 911:4247. 64 tall, `border/neutral/default` underneath, px-32,
// and both containers are flex-1 so the tab bar sits left and the controls sit
// hard right regardless of what either contains.

/** The header's `Tab Bar` 843:3146 — Toggle Buttons on `Type=transparent,
 *  Style=nav`, so the selected tab is marked by weight and ink with no pill
 *  behind it. Both components come from the library; nothing is redrawn here. */
function AppTabBar({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  return (
    <TabBarRow label="Sections">
      {NAV.map((label, i) => (
        <ToggleButton key={label} active={i === active} onClick={() => onPick(i)}>
          {label}
        </ToggleButton>
      ))}
    </TabBarRow>
  );
}

function Header({
  nav,
  onNav,
  onMenu,
  onBell,
  onChat,
}: {
  nav: number;
  onNav: (i: number) => void;
  /** A `Profile Menu` row was picked. The dropdown's five destinations are
   *  pages in their own right, not rail rows, so routing them is the caller's
   *  job and the shell only reports the click. */
  onMenu?: (label: string) => void;
  /** The bell. `settings / notifications` 1323:51522 is the ONLY notification
   *  surface the file draws — there is no notifications page — so the caller
   *  routes this to that settings tab rather than to a page that does not
   *  exist. */
  onBell?: () => void;
  /** The chat mark, which opens `messages / default` 1163:17419. */
  onChat?: () => void;
}) {
  // The header's INVITE, from the context rather than a prop: the shell would
  // otherwise carry a handler all the way through for one pill. See
  // `inviteModal` for why the opener is a context at all.
  const invite = useInvite();
  return (
    <header className="sticky top-0 z-40 flex h-[64px] items-center justify-between border-b border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] px-[32px] max-[640px]:hidden">
      <div className="flex min-w-0 flex-1 items-center">
        {/* No gap: the frame butts the tab bar straight onto the 32 logo and
            lets the first toggle's own px-12 do the separating. */}
        <Brandmark size={32} />
        <div className="min-w-0 flex-1 max-[560px]:hidden">
          <AppTabBar active={nav} onPick={onNav} />
        </div>
      </div>
      <div className="flex flex-1 shrink-0 items-center justify-end gap-[14px]">
        <span className="max-[560px]:hidden">
          <Button tone="outline" onClick={invite}>INVITE</Button>
        </span>
        {/* Bell first, chat second, and the dot is on the chat — which is the
            order and the placement the frame draws, not the reverse. */}
        <BadgeButton label="Notifications" glyph={Notification01Icon} onClick={onBell} />
        <BadgeButton label="Messages" glyph={Message01Icon} dot onClick={onChat} />
        {/* `Profile Menu` 1124:13151. It was a static avatar button, which is
            why nothing happened on click: the component's `State=opened` holds
            the whole dropdown, and every page frame shows only the 32 closed
            state, so there was nothing on a page to build it from. */}
        <ProfileMenu name={ME.name} avatar={ME.avatar} onSelect={onMenu} />
      </div>
    </header>
  );
}

// ---------------------------------------------------------------- rail
//
// `Sidebar` 907:22811 — three types, six items each, and EVERY glyph is the one
// the file places. This map is the whole correction: read it against the old
// one and eleven entries changed.

const RAIL_ICON: Record<string, typeof Home01Icon> = {
  // Type=feed, 795:3285
  Feed: Home01Icon,
  Following: UserMultipleIcon,
  Insights: ChartRelationshipIcon,
  Explore: SearchingIcon,
  Karma: KarmaOutlinedIcon,
  Activity: Clock03Icon,
  // Type=matches, 907:22812
  Matches: PuzzleIcon,
  Suggested: UserCheck02Icon,
  Upcoming: Calendar03Icon,
  Endorsed: CheckmarkBadge02Icon,
  Invited: UserAdd02Icon,
  Disavowed: UserRemove02Icon,
  // Type=communities, 908:22878
  Rooms: RoomsOutlinedIcon,
  Invites: MailOpenIcon,
  'Open-house': VolleyballIcon,
  Salons: SalonOutlinedIcon,
  Manage: Setting03Icon,
};

/** What waits behind a row: the bare number, in the row's own ink, as the
 *  notifications rail sets it. */
function RailCount({ n }: { n?: number }) {
  return n ? <span className={'flex shrink-0 items-center tabular-nums ' + BODY_5B}>{n}</span> : null;
}

function Rail({ items, active, onPick, counts }: {
  items: readonly string[];
  active: number;
  onPick: (i: number) => void;
  counts?: Record<string, number>;
}) {
  return (
    <div>
      <Sidebar>
        {items.map((label, i) => (
          <NavItem
            key={label}
            label={label}
            glyph={RAIL_ICON[label]}
            selected={i === active}
            size="lg"
            onClick={() => onPick(i)}
            trailing={<RailCount n={counts?.[label]} />}
          />
        ))}
      </Sidebar>
    </div>
  );
}

// ---------------------------------------------------------------- feed
//
// `relethe-feed` 750:184 — a real frame, which the previous pass did not open.
// Everything below is that frame rather than a guess assembled from the match
// list, which is what was here and why the spacing, the type and the action bar
// were all slightly off at once.
//
// The structure the frame names, and it matters because the 8 is between the
// two of them rather than around any one part:
//
//     post-N  p-20, gap 8, border-b
//       post-content   gap 16
//         post-header  ·  post-caption  ·  post-media
//       action-bar     28 tall

function FeedView({ onOpenPost, onOpenProfile, empty = false, onFinishProfile }: {
  onOpenPost?: (p: PostRecord) => void;
  onOpenProfile?: (p: PostRecord) => void;
  /** PRODUCTION's new user: no edition yet. The composer stays, because a
   *  new user can still post; the edition is what has not arrived. */
  empty?: boolean;
  /** FINISH YOUR PROFILE. */
  onFinishProfile?: () => void;
}) {
  const [composing, setComposing] = useState(false);
  const drafts = myPosts.use();
  const pinning = useProfilePin();

  return (
    <div className={'overflow-hidden ' + CARD}>
      {/* composer-bar 750:222: px-16 py-12 around a 40 avatar — 64 tall — with
          its own bottom rule, an 18px placeholder, and a 20 `sent` centred in a
          24 box.

          IT OPENS `home / compose-post` 1071:17294. The bar was a button with
          no handler, which is why clicking it did nothing: the modal is a
          separate frame and was never built. */}
      <button
        type="button"
        onClick={() => setComposing(true)}
        className="flex w-full items-center justify-between px-[16px] py-[12px] text-left shadow-[inset_0_-1px_0_0_var(--border-neutral-default)] transition-colors hover:bg-[var(--surface-primary-subtle)]"
      >
        <span className="flex min-w-0 items-center gap-[12px]">
          <Avatar name={ME.avatar} person={ME.name} size="lg" />
          <span className="truncate text-[18px] font-normal text-[var(--text-default-placeholder)]">
            What&rsquo;s up?
          </span>
        </span>
        <span className="grid size-[24px] shrink-0 place-items-center text-[var(--icons-neutral-default)]">
          <Icon as={SentIcon} size={20} />
        </span>
      </button>

      {/* The rows are `ds/Post`, which carries its own bottom rule. The last one
          keeps it: the component always draws it, the frame's last instance is
          no exception, and the card clips it to its own edge. */}
      {/* `Feed` in the copy spec, verbatim, with Orbit (#2). Anything the
          user posts this session still lands above it. */}
      {empty && drafts.length === 0 && (
        <EmptyState
          kind="empty"
          art={Orbit}
          title="Your first edition is on its way"
          body="Each day brings a short, finite set of posts. Yours starts once you've told us a little about you."
          action="Finish your profile"
          onAction={onFinishProfile}
        />
      )}
      {[...drafts, ...(empty ? [] : POSTS)].map((post) => (
        <Post
          key={post.handle + postKey(post)}
          post={post}
          extras={pinning(post)}
          onOpen={onOpenPost && (() => onOpenPost(post))}
          onProfile={onOpenProfile && (() => onOpenProfile(post))}
        />
      ))}
      {!(empty && drafts.length === 0) && <CaughtUp />}

      <ComposePost
        open={composing}
        onClose={() => setComposing(false)}
        name={ME.name}
        handle={ME.handle}
        avatar={ME.avatar}
        /* The prototype has no backend, so a post lands at the top of the
           column and lives for the session. That is what a pitch build needs
           it to do; nothing here pretends to persist. */
        onPost={(body, _nsfw, media) =>
          myPosts.set((d) => [
            {
              name: ME.name, handle: ME.handle, time: 'now', body, media,
              avatar: ME.avatar, verified: true,
              likes: 0, replies: 0, echoes: 0,
            },
            ...d,
          ])
        }
      />
    </div>
  );
}

// ---------------------------------------------------------------- matches
//
// `main-content` 908:23113 — `PageBar` over a list of `PersonCard`.
//
// THIS REPLACED `MatchListView`, WHICH WAS WRONG FOR FOUR OF ITS FIVE RAILS.
// That component rendered one layout for Matches, Upcoming, Endorsed, Invited
// and Disavowed, differing only by a `status` filter on Upcoming. Figma draws
// five separate pages. What the old code got wrong, per 907:22311:
//
//   the bar      `p-16` + Title 2, not `px-22 py-16` + Title 3
//   the card     IS `User Header` — the Post's own component — with the status
//                `Badge Text` inside `user-meta` and a `Badge Button` trailing.
//                It was a hand-rolled avatar + name + handle + message pill,
//                which is how it drifted from the component in the first place.
//   the glyph    `message-add-01`, not `message-02`
//   the heights  212 / 212 / 192, set by the banner's line count. The old card
//                had `pb-18 pt-14` around the bio and no fixed relationship to
//                the frame at all.
//   the aside    Activate Synth, then Review matches (owner, 2026-12-26)
//
// Only `matches / matches` is built. The other four rails say so rather than
// drawing this page under their name — see MATCH_PAGES in appDemo.

/** What has happened with the meeting, said after when it is or was. */
const since = (m: MatchRow, call?: Meeting, wrote?: boolean, missed?: { by: 'you' | 'them'; disputed?: boolean; cleared?: boolean }) => {
  if (m.met) return m.inTouch || wrote ? 'You’ve kept in touch since.' : 'You haven’t been in touch since.';
  if (!call && missed?.cleared) return 'It no longer counts as missed.';
  if (!call && missed) return missed.by === 'them' ? 'They missed the call.' : missed.disputed ? 'You’ve disputed the missed call.' : 'You missed the call.';
  if (!call) return m.dropped ? 'They’ve cancelled.' : 'You’ve cancelled the call.';
  if (call.moved) return call.moved === 'them' ? 'They’ve rescheduled.' : 'You’ve rescheduled it.';
  if (call.confirmed) return call.mine ? 'You’ve both confirmed the call.' : 'They’ve confirmed the call.';
  return call.mine ? 'You’ve confirmed. They haven’t yet.' : 'They haven’t confirmed yet.';
};

/** That sentence opens your messages with them. Blue, or red when they called the
 *  meeting off or moved it (owner, 2026-12-28). */
function Since({ m, call }: { m: MatchRow; call?: Meeting }) {
  const message = useMessage({ name: m.name, handle: m.handle, avatar: m.avatar });
  const wrote = wroteSince(dms.use()[m.name]?.entries);
  const missed = missedCalls.use()[m.name];
  const theirs = !m.met && (call ? call.moved === 'them' : m.dropped || missed?.by === 'them');
  return (
    <button type="button" onClick={message} className={'rb-hit-exempt inline text-left ' + (theirs ? 'text-[var(--text-error-default)] ' : 'text-[var(--text-primary-default)] ') + BODY_4A}>
      {since(m, call, wrote, missed)}
    </button>
  );
}

function MatchesView({ empty = false }: {
  /** PRODUCTION's new user, before any match. */
  empty?: boolean;
} = {}) {
  const go = useContext(AppGoContext);
  const booked = meetings.use();
  const { held } = useMatching();
  /* Whoever you meet soonest first, as on Upcoming; the ones you have met after. */
  const soon = (name: string) => (booked.findIndex((b) => b.name === name) + 1) || booked.length + 1;
  const lately = metOn.use();
  const rows = MATCHES.map((m) => ({ ...m, met: m.met ?? lately[m.name] })).sort((a, b) => soon(a.name) - soon(b.name)).map((m) => ({ m, call: booked.find((b) => b.name === m.name) }));
  const invite = useInvite();   /* before any return: hooks run in the same order every render */
  /* `Matches` in the copy spec, verbatim, with the handset (#11): it gives
     one polite nudge in its cradle, then rests. Nothing has called yet. */
  if (empty) {
    return (
      <div className="flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
        <EmptyState
          kind="empty"
          art={Handset}
          title="You haven't had any matches yet"
          body="Turn on matching and set your availability. Up to five introductions a week, scheduled for you."
          action="Turn on matching"
          onAction={() => go?.('availability')}
        />
      </div>
    );
  }
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
      <PageBar title="Your matches" menu={[{ label: 'Invite someone', glyph: UserAdd02Icon, onSelect: invite }]} />
      {held && <MatchingHeldLine />}
      {rows.map(({ m, call }, i) => (
        <PersonCard key={m.handle} person={{ ...m, status: <MeetingTag name={m.name} /> }} divided={i < rows.length - 1}>
          <SubCard ruled line={`Introduced on ${m.introduced}`}>{m.met ? `Met on ${m.met} (EST). ` : call ? `Meeting on ${dateOf(call.when)} (EST). ` : 'No meeting booked. '}<Since m={m} call={call} /></SubCard>
        </PersonCard>
      ))}
    </div>
  );
}

/**
 * A rail row whose page IS drawn in Figma and is NOT built here.
 *
 * It names the frame, because the alternative is what this replaced: the
 * matches list rendered under four other titles, which looks finished and is
 * not. A demo that admits a gap is worth more than one that hides it behind the
 * wrong screen.
 */
function UnbuiltView({ title, node, what }: { title: string; node: string; what: string }) {
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
      <PageBar title={title} />
      <div className="flex flex-col gap-[12px] px-[20px] py-[32px]">
        <p className={'text-[var(--text-default-heading)] ' + BODY_3A}>{what}</p>
        <p className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>Figma {node}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- suggestions
//
// `relethe-feed` 956:12189 — A COMPLETE REDESIGN of the Suggested card, not a
// revision of 911:4246. What changed, since almost none of the old card
// survived:
//
//   heading     "Would you like to meet X?" is GONE. The frame still carries
//               the text node, set hidden="true"
//   banner      NEW. A 130-tall `prompt-banner` on `surface/neutral/default-
//               hover` showing a band of a 760 square artwork
//   avatar      88, centred, and lifted -57 so it straddles the banner edge.
//               It was 72 and sat top-left
//   identity    name and role are CENTRED under the avatar. They were a
//               left-aligned column beside it
//   about       centred, full width, px-32, and promoted ABOVE the columns.
//               It used to be the first section of the left column
//   signal      moved OUT of the right column to a full-width 760 band below
//               both columns, its header hidden — no bulb, no SIGNAL label,
//               just the bullets. Body went 14/20 to 16/20
//   location    dropped from the card entirely
//   columns     left is now interests + formats only; right is endorsed +
//               socials only
//
// The whole thing is one 16-radius card: `main-content` 956:12203 owns the
// background and the clip, so the banner needs no radius of its own.

/** Keyed, so a profile names which socials it has rather than the view always
 *  drawing all three. A live record under the blind gate has none. */
const SOCIALS = {
  linkedin: { label: 'LinkedIn', glyph: Linkedin02Icon, href: 'https://www.linkedin.com' },
  website: { label: 'Personal website', glyph: GlobalIcon, href: 'https://example.com' },
  substack: { label: 'Substack', glyph: SubstackIcon, href: 'https://substack.com' },
} as const;

export type SocialKey = keyof typeof SOCIALS;

/**
 * `prompt-banner` 956:12204.
 *
 * Figma lays a 760x760 artwork at `bottom:-358.5` inside a 130-tall window, so
 * only the band at y 271.5..401.5 is ever seen. THE ASSET IS PRE-CROPPED TO
 * THAT BAND — it is dithered micro-dot artwork, which is the worst case for
 * lossy compression, and the full square would not go below 470KB where the
 * band lands at 191. If the offset moves in Figma, re-crop: the band is
 * `y = 271.5/760` to `401.5/760` of the square.
 */
function PromptBanner() {
  return (
    <div className="h-[130px] w-full shrink-0 overflow-hidden border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default-hover)]">
      <img src={studioArt} alt="" className="size-full object-cover" />
    </div>
  );
}

/**
 * THE END OF THE RUN — `matches / suggested` once every card is spent.
 *
 * THE FRAME DOES NOT DRAW THIS AND THE PREVIOUS BUILD HID IT: the demo took
 * `PROFILES[idx % PROFILES.length]`, so the deck wrapped round forever and the
 * last decision looked exactly like the first. A weekly batch that never ends
 * is the one claim this surface must not make — the daily-goal dots along the
 * bottom bar spend down to ten and then say nothing, which is worse than
 * saying nothing at all.
 *
 * It is `EmptyState` at `success`, not at `empty`. The open box means nothing
 * arrived; here ten things arrived and you dealt with all of them, which is
 * the `success-flutter`: a butterfly that flies off while confetti falls
 * in behind it and does not stop, which is what finishing the batch feels like.
 *
 * The copy carries over from the old brand's own run-out card, which said the
 * right thing: what just happened, when the next one comes, and the one place
 * worth going instead.
 */
function SuggestionsDone({ onMatches }: { onMatches?: () => void }) {
  return (
    <div className="flex min-w-0 flex-col">
      <div className={CARD}>
        <EmptyState
          kind="success"
          title="That’s all for this week."
          body="Come by next week for the next batch of 10 suggestions. Anyone you matched with is waiting in your matches."
          action={onMatches && 'MY MATCHES'}
          onAction={onMatches}
        />
      </div>
    </div>
  );
}

/**
 * NO SUGGESTIONS THIS WEEK — the empty case, which is not the run-out above.
 *
 * `SuggestionsDone` is ten things arrived and you dealt with them, a success.
 * This is nothing has arrived yet because the engine is still reading, which
 * is the copy spec's `Suggested` row and its mark, Orbit (#2). Same card,
 * different statement, so a different mark.
 */
function SuggestionsEmpty({ onSynth }: { onSynth?: () => void }) {
  return (
    <div className="flex min-w-0 flex-col">
      <div className={CARD}>
        <EmptyState
          kind="empty"
          art={Orbit}
          title="No suggestions this week"
          body="The engine is still reading your signals. A deep session with Synth speeds it up."
          action="Open Synth"
          onAction={onSynth}
        />
      </div>
    </div>
  );
}

function SuggestionsView({
  profile, done, onPass, onMatch, busy = false,
}: {
  profile: Profile;
  /** How many of the ten daily dots are spent. */
  done: number;
  onPass: () => void;
  onMatch: () => void;
  /** A decision is in flight; both buttons lock so it cannot be double-sent. */
  busy?: boolean;
}) {
  const first = profile.name.split(' ')[0];
  return (
    <div className="flex min-w-0 flex-col">
      {/* main-content 956:12203 — one card, and it owns the clip. */}
      <div className={'flex flex-col overflow-hidden ' + CARD}>
        <PromptBanner />

        {/* top-info-block 956:12619 */}
        <div className="relative flex w-full flex-col items-center px-[20px] pb-[20px] pt-[40px]">
          {/* The avatar straddles the banner edge. 336 of 760 is dead centre
              for an 88, so this is a centred element in the file rather than a
              nudged one — translate, not a magic left. */}
          {/* `Suggested-Profile` 972:13736 — the 88 avatar AND the bubble that
              carries "Would you like to meet?". The question came back in the
              redesign as this component rather than as the old banner heading,
              and it no longer repeats the name, which is the h2 right below. */}
          <div className="absolute left-1/2 top-[-57px] flex -translate-x-1/2">
            <SuggestedProfile name={profile.name} avatar={profile.avatar} src={profile.avatarSrc} />
          </div>

          <div className="flex w-full flex-col items-center gap-[12px] pt-[4px]">
            <p className="text-center text-[20px] font-medium leading-[20px] text-[var(--text-default-heading)]">
              {profile.name}
            </p>
            {profile.role && (
              <div className="flex w-full items-center justify-center">
                <Tag>{profile.role}</Tag>
              </div>
            )}
          </div>

          {profile.about && (
            <div className="flex w-full flex-col px-[32px] pt-[20px]">
              <p className={'w-full text-center text-[var(--text-default-heading)] ' + BODY_3A}>
                {profile.about}
              </p>
            </div>
          )}
        </div>

        {/* profile-detail-card 956:12207 */}
        <Divider />

        <div className="flex items-stretch max-[1000px]:flex-col">
          {/* left-profile-info 956:12209 */}
          <div className="flex min-w-0 flex-[1_1_459px] flex-col">
            {profile.interests.length > 0 && (
              <section className="flex flex-col gap-[10px] p-[20px]">
                <SectionLabel>COMMON INTEREST</SectionLabel>
                <div className="flex flex-wrap gap-[8px]">
                  {profile.interests.map((t) => <Tag key={t} tone="neutral">{t}</Tag>)}
                </div>
              </section>
            )}

            {profile.interests.length > 0 && profile.formats.length > 0 && <Divider />}

            {profile.formats.length > 0 && (
              <section className="flex flex-col gap-[10px] px-[20px] pb-[24px] pt-[20px]">
                <div className={'flex items-center justify-between gap-[16px] whitespace-nowrap py-[2px] ' + TITLE_6}>
                  <span className="text-[var(--text-default-placeholder)]">MEETING FORMAT</span>
                  <span className="text-[var(--text-default-subtle)]">{first}&rsquo;s preference</span>
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  {profile.formats.map((f) => <Tag key={f}>{f}</Tag>)}
                </div>
              </section>
            )}
          </div>

          <Divider vertical />

          {/* right-profile-sidebar 956:12248 — 300 wide */}
          <div className="flex w-[300px] shrink-0 flex-col max-[1000px]:w-auto">
            {profile.endorsers.length > 0 && (
              <section className="flex flex-col gap-[12px] p-[20px]">
                <SectionLabel>ENDORSED BY</SectionLabel>
                <div className="flex h-[32px] items-end gap-[8px]">
                  <AvatarStack people={profile.endorsers} size="md" />
                  <span className="flex min-w-0 flex-1 items-center gap-[2px]">
                    <span className={'shrink-0 text-[var(--text-default-caption)] ' + TITLE_4B}>
                      {profile.endorseName}
                    </span>
                    <span className={'min-w-0 flex-1 text-[var(--text-default-placeholder)] ' + BODY_5A}>
                      {' '}{profile.endorseRest}
                    </span>
                  </span>
                </div>
              </section>
            )}

            {profile.endorsers.length > 0 && profile.socials.length > 0 && <Divider />}

            {profile.socials.length > 0 && (
              <section className="flex flex-col gap-[12px] p-[20px]">
                <SectionLabel>SOCIALS</SectionLabel>
                <div className="flex flex-wrap items-center gap-[12px]">
                  {/* The one place the file uses PRIMARY ink on a subtle fill.
                      Every other Badge Button in the app is neutral. */}
                  {profile.socials.map((key) => (
                    <a key={key} href={SOCIALS[key].href} target="_blank" rel="noreferrer noopener" className="flex">
                      <BadgeButton
                        label={SOCIALS[key].label}
                        glyph={SOCIALS[key].glyph}
                        tone="subtle"
                        ink="primary"
                      />
                    </a>
                  ))}
                </div>
              </section>
            )}
            <div className="flex-1" />
          </div>
        </div>

        {/* signal-section 967:12761 — FULL WIDTH now, below both columns, and
            its header is hidden in the frame: no bulb, no SIGNAL label. The
            bullets carry it alone, at 16/20 rather than the old 14/20. */}
        {profile.bullets.length > 0 && (
          <section className="flex flex-col gap-[14px] bg-[var(--surface-primary-subtle)] p-[20px]">
            <div className="flex flex-col gap-[10px]">
              {profile.bullets.map((b, i) => (
                <div key={i} className="flex items-start gap-[10px]">
                  <span className="flex shrink-0 items-start pt-[7px]">
                    <span className="size-[5px] rounded-full bg-[var(--text-default-body)]" />
                  </span>
                  {/* The emphasis is a COLOUR step, placeholder up to heading —
                      not a bold. */}
                  <p className={'min-w-0 flex-1 text-[var(--text-default-placeholder)] ' + BODY_3A}>
                    {b.pre}
                    <span className="text-[var(--text-default-heading)]">{b.emph}</span>
                    {b.post}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* bottom-bar 956:12286 — its top rule is a border on the bar, as an
            inset ring so the 1px does not push 74 to 75. */}
        <div className="flex items-center justify-between px-[24px] pb-[24px] pt-[18px] shadow-[inset_0_1px_0_0_var(--border-neutral-default)]">
          <div className="flex items-center gap-[12px]">
            <span className="text-[13px] font-medium uppercase tracking-[1px] text-[var(--text-default-subtle)]">
              DAILY GOAL
            </span>
            <div className="flex items-center gap-[5px]">
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className={
                    'size-[8px] rounded-full ' +
                    (i < done ? 'bg-[var(--surface-primary-default)]' : 'bg-[var(--border-neutral-subtle)]')
                  }
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-[12px]">
            <Button tone="subtle-dark" onClick={onPass} disabled={busy}>PASS</Button>
            <Button tone="fill" onClick={onMatch} disabled={busy}>MATCH</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- aside
//
// `right-sidebar` 907:22404 — 320 wide, gap 20 between its cards.
//
// `PromoCard` AND `PeopleCard` MOVED TO `ds/Panel.tsx` as `IllustratedCard` and
// `PeopleCard`. They were inline here while the feed was the only screen that
// used them; `card-playful-illustrated` is on 17 of the 42 page frames and the
// panel shape on 27, so an inline copy was going to be re-derived once per
// page. Their internals are unchanged — the blue card's crop percentages in
// particular are the designer's manual crop off 918:8050, not a computation.
//
// `card-playful-illustrated` IS TWO DIFFERENT CARDS, not one reused:
//
//              feed 877:18748              matches 907:22465
//   surface    Blue 50                     Blue 600
//   artwork    cafe, plain                 fresco, `mix-blend-lighten`
//   heading    text/default/heading        text/neutral/heading (white)
//   body       text/default/subtle         text/neutral/hover (Blue 200)
//   action     Button `fill`               Button `outline-on-color`

function AsideColumn() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none">
      <PageSearch />
      <InviteCard onAction={useInvite()} />
      <PeopleCard
        title="Who to follow"
        people={FOLLOW}
        more={FOLLOW_MORE}
        action={PlusSignIcon}
        actionLabel={(n) => `Follow ${n}`}
      />
    </aside>
  );
}

// ---------------------------------------------------------------- shell

/**
 * APP SHELL — `relethe-feed`'s `app-header` + `app-grid`, and nothing else.
 *
 * A LAYOUT, NOT A SCREEN. It owns the header, the rail and the grid; the caller
 * owns the state and supplies the middle column. That split is what lets the
 * live `/suggested` page and the demo preview render the same chrome from very
 * different data, instead of the shell reaching for one fixed source.
 *
 * `aside` is omitted on Suggested, and the grid drops to two columns to match —
 * 911:4246 has no right-hand column, 907:22311 does.
 */
export function AppShell({
  nav,
  rail,
  onNav,
  onRail,
  onMenu,
  onBell,
  onChat,
  aside,
  wide,
  railSlot,
  railCounts,
  assistant,
  dashboard = false,
  children,
}: {
  /**
   * THE DASHBOARD GRID — Insights. It obeys THE 1080 MAINFRAME like every
   * page (Insights v17/v18): 1080 including a 20 padding on all four sides,
   * 20 gaps, so 20 + 248 + 20 + 432 + 20 + 320 + 20. The right column
   * STACKS rather than goes: under the middle column below 1080, under
   * everything on a phone, because its panels are part of the page's reading
   * (design.md 3a: a side-by-side layout stacks, it does not drop its other
   * half).
   */
  dashboard?: boolean;
  /** Index into NAV: 0 FEED · 1 MATCHES · 2 ROOMS. */
  nav: number;
  /** Index into this tab's rail. */
  rail: number;
  onNav: (i: number) => void;
  onRail: (i: number) => void;
  /** A `Profile Menu` row was picked — "Settings", "Synth", and so on. */
  onMenu?: (label: string) => void;
  /** The header's bell and chat mark. See `Header` for where each goes. */
  onBell?: () => void;
  onChat?: () => void;
  /** The right-hand 320 column. Omit it and the grid becomes two columns. */
  aside?: ReactNode;
  /**
   * NO RAIL, AND 1200 RATHER THAN 1080. The profile frames are the only ones
   * that change the container: `profile / others` 1241:55466 is an app-grid at
   * x=120 in a 1440 page, so 1200 wide, and it carries no Sidebar at all —
   * 24 + 320 + 20 + 472 + 20 + 320 + 24 = 1200. The child draws all three of
   * its own columns, so the shell hands it the whole area.
   */
  wide?: boolean;
  /**
   * A rail OTHER than the three `Sidebar` types, for a surface that brings its
   * own. `Sidebar` 1258:22763 has a fourth type, `settings`, and the six
   * `settings / *` frames place it where the feed places `Type=feed`.
   *
   * It is a slot rather than a fourth entry in `RAILS` because its selection
   * is a page name, not an index into this tab's rail, and because picking one
   * must not move the `nav`/`rail` pair underneath the settings surface.
   */
  railSlot?: ReactNode;
  /** How many things wait behind a rail row, by its label. */
  railCounts?: Record<string, number>;
  /**
   * A surface that floats OVER the page rather than sitting in a column, and
   * that every screen can reach: today the "Ask Relethe" panel.
   *
   * It is rendered after the grid and outside it, which is what the prototype
   * means by "lives outside `.page`". A slot rather than a mount here, because
   * the shell is a layout with no data of its own and the panel files tickets.
   */
  assistant?: ReactNode;
  children: ReactNode;
}) {
  const railItems = RAILS[nav] ?? FEED_RAIL;
  const invite = useInvite();

  return (
    <div className="app-root min-h-screen bg-[var(--surface-page-beta)] text-[var(--text-default-body)]">
      <Header nav={nav} onNav={onNav} onMenu={onMenu} onBell={onBell} onChat={onChat} />
      {/* THE PHONE'S SHELL (mobile-design, from the owner's Insights redesign,
          2026-12-16): a 56 bar with the brand, INVITE and the avatar, and the
          sections, messages and bell in the floating tab bar at the foot. */}
      <MobileTopBar
        onInvite={invite}
        menu={<ProfileMenu name={ME.name} avatar={ME.avatar} onSelect={onMenu} dot />}
      />

      {/* THE 1080 MAINFRAME (design.md 3): 1080 wide INCLUDING a 20 padding on
          all four sides, 20 gaps, so 20 + 248 + 20 + 432 + 20 + 320 + 20. The
          padding was Figma `app-grid` 750:201's 24 (center 424) until the
          owner set it to 20 for every page, 2026-12-16.

          History, the gap: `app-grid` used a 20 GAP — not 24.
          Read off the frame's own x-positions rather than assumed: the Sidebar
          is x=24 w=248 so it ends at 272, and main-content starts at 292. Same
          20 on the other side, 736 against 716.

              24 + 248 + 20 + 424 + 20 + 320 + 24 = 1080

          The 24 that used to be here left the middle column at 416, and a
          416 column wraps the first post's caption to four lines, which made a
          185-tall Post measure 205. The component was right; the grid was 8
          short. Columns are not independent of their gaps. */}
      <div
        className={
          'mx-auto grid items-start max-[640px]:p-[12px] ' + MOBILE_TABBAR_CLEARANCE + ' ' +
          (dashboard
            ? 'max-w-[1080px] gap-[20px] p-[20px] grid-cols-[248px_minmax(0,1fr)_320px] ' +
              'max-[1080px]:grid-cols-[248px_minmax(0,1fr)] max-[740px]:grid-cols-[minmax(0,1fr)] max-[840px]:min-[641px]:p-[16px] '
            : 'gap-[20px] p-[20px] ') +
          (dashboard ? '' : wide
            ? 'max-w-[1200px] grid-cols-[minmax(0,1fr)] '
            : 'max-w-[1080px] ') +
          (wide || dashboard
            ? ''
            : aside
              /* THE TWO FLEXIBLE COLUMNS SHARE A SQUEEZE, in the frame's own
                 ratio. With the aside pinned at 320 and the middle at `1fr`,
                 every pixel below 1080 came off the middle while the aside
                 held 320 beside a narrower card — the panel looked bolted on
                 and its content stopped filling it.

                 CAPPING BOTH IN PIXELS DOES NOT FIX IT. Grid maximises tracks
                 by handing out free space EQUALLY and freezing each one as it
                 reaches its limit, so at 1040 the 704 available split 352/352,
                 the aside froze at its 320 cap, and the whole 384 remainder
                 went to the middle — the same behaviour, spelled differently.

                 Fractions are what distribute proportionally. 432/320 is
                 1.35, so at the full 1080 the tracks resolve to exactly 432
                 and 320 — 20 + 248 + 20 + 432 + 20 + 320 + 20 — and below it
                 both give way together. */
              ? 'grid-cols-[248px_minmax(0,1.35fr)_minmax(0,1fr)] max-[1000px]:grid-cols-[248px_minmax(0,1fr)] max-[740px]:grid-cols-[minmax(0,1fr)]'
              : 'grid-cols-[248px_minmax(0,1fr)] max-[740px]:grid-cols-[minmax(0,1fr)]')
        }
      >
        {/* STICKY GOES ON THE GRID ITEM. The grid is `items-start`, so a child
            shrinks to its content — a `sticky` element nested inside it has a
            containing block exactly its own height and therefore nowhere to
            travel, which is why neither column actually stuck before. A grid
            item's containing block is its GRID AREA, which spans the full row,
            so the sticky has the whole column to move through. */}
        {!wide && (
          <div className="sticky top-[84px] max-[740px]:hidden">
            {railSlot ?? <Rail items={railItems} active={rail} onPick={onRail} counts={railCounts} />}
          </div>
        )}
        {/* Without a left column the rail becomes a strip that scrolls
            sideways above the page, so a phone can still reach Insights. */}
        {!wide && !railSlot && (
          <div className="min-w-0 min-[741px]:hidden">
            <RailStrip label={`${NAV[nav] ?? NAV[0]} sections`}>
              {railItems.map((label, i) => (
                <NavItem
                  key={label}
                  label={label}
                  glyph={RAIL_ICON[label]}
                  selected={i === rail}
                  onClick={() => onRail(i)}
                  trailing={<RailCount n={railCounts?.[label]} />}
                />
              ))}
            </RailStrip>
          </div>
        )}

        {children}

        {aside && !wide && (
          /**
           * THE RIGHT COLUMN IS NOT CAPPED AND NOT STUCK. It is an ordinary
           * grid item that runs to whatever height its cards come to, and the
           * page scroll is what reaches the bottom of it.
           *
           * It used to be `sticky` under a `max-h-[calc(100vh-168px)]` with
           * its own `overflow-y-auto`, which was a fix for the wrong problem.
           * A pinned panel has to be shorter than the window or it gets
           * shoved at the end of the scroll, so the cap was there to keep it
           * shorter — and the cost of that is a column with a cut bottom edge
           * and a second, hidden scroller inside the page's own. On the
           * matches and support columns, which are genuinely taller than a
           * laptop window, the last card simply ended mid-air and the only
           * way to it was to find the invisible scroll region and use it.
           *
           * Nothing is lost by letting it flow. The two columns stop at
           * different heights, which is what two columns of different content
           * do, and the whole page scrolls as one surface. The rail opposite
           * is the thing that should stay put — it is navigation, and it is
           * short enough to pin without any of this.
           */
          <div className={dashboard ? 'min-w-0 max-[1080px]:col-start-2 max-[740px]:col-start-1' : 'max-[1000px]:hidden'}>
            {aside}
          </div>
        )}
      </div>
      {assistant}
      <FloatingTabBar
        tabs={[
          { label: 'Feed', glyph: Home01Icon, active: nav === 0, onClick: () => onNav(0) },
          { label: 'Matches', glyph: PuzzleIcon, active: nav === 1, onClick: () => onNav(1) },
          { label: 'Rooms', glyph: RoomsOutlinedIcon, active: nav === 2, onClick: () => onNav(2) },
          { label: 'Messages', glyph: Message01Icon, dot: true, onClick: onChat },
          { label: 'Notifs', glyph: Notification01Icon, onClick: onBell },
        ]}
      />
    </div>
  );
}

/**
 * A card that says why the column is empty — loading, caught up, nothing yet,
 * or a rail row with no screen behind it.
 *
 * It carries no `<main>` of its own so it can sit inside one, and it is one
 * component rather than a "coming soon" and an "empty state" that would drift
 * apart the first time either was touched.
 */
export function MessageView({ title, body }: { title: string; body: string }) {
  return (
    <div className={'flex flex-col items-center gap-[12px] px-[32px] py-[64px] text-center ' + CARD}>
      <h2 className="type-display text-[30px] leading-[110%] text-[var(--text-default-heading)]">{title}</h2>
      <p className={'max-w-[44ch] text-[var(--text-default-caption)] ' + BODY_3A}>{body}</p>
    </div>
  );
}

export {
  FeedView, MatchesView, UnbuiltView, SuggestionsDone, SuggestionsEmpty, SuggestionsView, AsideColumn,
};
