import { useContext, useState } from 'react';
import {
  AppGoContext, Avatar, AvatarStack, BadgeButton, Button, CaughtUp, ComposePost, FollowButton, EmptyState, GenderMeta, LocationMeta,
  PersonLinkContext, Post, PostMenu, Reply, Tag, TabBar, ToggleButton, useFollowing, VerifiedBadge, blueUpdateToast, type PersonRef,
  BODY_3A, BODY_4A, BODY_5A, BODY_5B, TITLE_1, TITLE_4B, TITLE_6, SettingsBar,
} from '../ds';
import { MessageAdd01Icon, PinIcon } from '../../assets/system-icons';
import { NothingHere } from '../../assets/spot-illustrations';
import type { PostExtras, PostRecord } from '../ds';
import {
  MY_FEED, PROFILE_FEED, PROFILE_OTHER, type ProfileRecord,
} from './profileData';
import { pinnedPost, postKey, useMyProfile } from './profileStore';
import { ME } from './appDemo';
import { echoesOf, repliesOf } from './personaActivity';

/**
 * PROFILE / OTHERS — `profile / others` 1241:55466.
 *
 * THE ONLY PAGE IN THE APP WITH A GRID OF ITS OWN. Everything else is
 * 248 rail + 424 main + 320 aside inside a 1080 `app-grid`. This one drops the
 * rail entirely and runs 1200 wide:
 *
 *     left-profile-info   1241:55467   x=24    320 x 908
 *     main-content                     x=364   472
 *     right-profile-info  1241:55530   x=856   320 x 489
 *
 * 24 + 320 + 20 + 472 + 20 + 320 + 24 = 1200. So the view owns its whole grid
 * area and `AppShell` is handed `wide`, which drops the Sidebar and widens the
 * container from 1080.
 *
 * THE SIDE COLUMNS ARE ONE CARD SPLIT BY RULES, not stacks of cards. The rules
 * are REAL 1px borders, not inset shadows: the four left sections measure
 * 337 + 264 + 210 + 94 = 905 against a 908 column, and the three `Divider`
 * frames are the missing 3. Same on the right, 486 in a 489. When a frame's
 * stated size exceeds its content sum, the hairline is a border.
 *
 * SECTION PADDING IS NOT UNIFORM and is not worth rounding off. Reading down
 * the left column the vertical padding is 20/20, 20/20, 16/16, 16/20, and the
 * right column is 20/20, 16/16, 16/16, 16/20. The two trailing sections take
 * the 20, which is what keeps the bottom of each card from looking tight.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

/** `Divider` — a real 1px row between sections. See the note above on why this
 *  is a border and not the inset shadow the DS uses for strokes INSIDE a box. */
const RULE = 'border-b border-[var(--border-neutral-default)]';

/**
 * `section-label` — Title 6B (12/16 Regular) in `text/default/placeholder`,
 * uppercase, on a 16 line. Every section in both side columns opens with one.
 *
 * NOT `text/default/caption`. The label is the quietest ink on the page and
 * the caption grey is several steps darker, which made every heading compete
 * with the answer underneath it.
 */
function SectionLabel({ children }: { children: string }) {
  return (
    <p className={'w-full uppercase text-[var(--text-default-placeholder)] ' + TITLE_6}>
      {children}
    </p>
  );
}

/**
 * The answer / goal card. `ice-breaker` 1522:37907 and `goal-01` 1241:55473 are
 * the same box on two fills: white inside the tinted ice-breaker block, and
 * `surface/neutral/subtle` in the goals section, where the block is white.
 *
 * `px-6 py-4` ON AN 8 RADIUS, which is tighter than it looks on the frame. The
 * numbers are the file's: a 68-tall card holds 60 of text, and a 280-wide one
 * holds 268. Padding it out to 14/12 put the left column 72 over.
 */
function AnswerCard({ children, fill }: { children: string; fill: 'white' | 'subtle' }) {
  return (
    <p
      className={
        'flex w-full gap-[4px] rounded-[8px] px-[6px] py-[4px] text-[var(--text-default-heading)] ' +
        BODY_4A + ' ' +
        (fill === 'white'
          ? 'bg-[var(--surface-neutral-default)]'
          : 'bg-[var(--surface-neutral-subtle)]')
      }
    >
      {children}
    </p>
  );
}

/**
 * `left-profile-info` 1241:55467 — 320 x 908.
 *
 * `ice-breaker-container` 1522:37902 sits on `surface/primary/subtle` where
 * every other section is white, which is what separates a person's answers
 * from their stated facts. It is the only tinted block on the page, and the
 * reason its cards are white where the goals' cards are grey.
 */
function ProfileLeft({ person, onBack }: { person: ProfileRecord; onBack?: () => void }) {
  return (
    <div className={CARD + ' self-start'} data-node="1241:55467">
      {/* A room page's own way back (owner, 2026-12-24). */}
      {onBack && <SettingsBar title="Back" backLabel="Back" onBack={onBack} />}
      {/* 337 = 20 + 92 + 20 + 72 + 20 + 92 + 20. */}
      <div
        className={
          'flex w-full flex-col gap-[20px] bg-[var(--surface-primary-subtle)] p-[20px] ' + RULE
        }
        data-node="1522:37902"
      >
        {person.iceBreakers.map((b) => (
          <div key={b.label} className="flex w-full flex-col gap-[8px]">
            <SectionLabel>{b.label}</SectionLabel>
            <AnswerCard fill="white">{b.answer}</AnswerCard>
          </div>
        ))}
      </div>

      {/* 264 = 20 + 16 + 8 + 200 + 20. The label and the list share the 8. */}
      <div className={'flex w-full flex-col gap-[8px] p-[20px] ' + RULE} data-node="1241:55469">
        <SectionLabel>Goals</SectionLabel>
        <div className="flex w-full flex-col gap-[8px]">
          {person.goals.map((g) => (
            <AnswerCard key={g} fill="subtle">{g}</AnswerCard>
          ))}
        </div>
      </div>

      {/* 210 = 16 + 16 + 10 + 152 + 16. Seven `Tag` instances at 32, wrapping
          to four rows at an 8 gap — NOT the 24-tall chip `InterestTags` draws
          for `1107:18251`, which belongs to a different frame. */}
      <div
        className={'flex w-full flex-col gap-[10px] px-[20px] py-[16px] ' + RULE}
        data-node="1241:55486"
      >
        <SectionLabel>Interests</SectionLabel>
        <div className="flex w-full flex-wrap gap-[8px]">
          {person.interests.map((t) => (
            <Tag key={t} tone="neutral">{t}</Tag>
          ))}
        </div>
      </div>

      {/* 94 = 16 + 16 + 10 + 32 + 20. The format tags are the BLUE Tag; the
          interests above are the grey one. */}
      <div
        className="flex w-full flex-col gap-[10px] px-[20px] pb-[20px] pt-[16px]"
        data-node="1241:55498"
      >
        <SectionLabel>Meeting format</SectionLabel>
        <div className="flex w-full flex-wrap gap-[8px]">
          {person.formats.map((f) => (
            <Tag key={f}>{f}</Tag>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * `profile-card` 1241:55505 — 472 x 286: a 130 banner and a 156 block, with the
 * avatar hung over the seam between them.
 *
 * THE BANNER IS A CROP OF A SQUARE, not a cover fill. `paul_atreides 1` is
 * 472 x 472 placed at y=-130 inside a 130-tall window, so the band on show is
 * rows 130..260 of the artwork. `object-cover` alone would centre it and show
 * a different band. The shift is written as a PERCENTAGE of the image's own
 * height — 130/472 — so the crop holds at any column width.
 *
 * `Suggested-Profile` 1241:55521 is 88 and placed at y=-55 inside
 * `top-info-block`, so 33 of it overlaps the banner and 55 hangs below the
 * seam. It is absolute, as is the button stack at y=20, because the block's
 * own flow starts at the meta-block's 40.
 */
function ProfileCard({ person, following, onFollow, own = false, onEdit }: {
  person: ProfileRecord;
  following?: boolean;
  onFollow?: () => void;
  /**
   * `profile-card` 1173:17189 — the same card on YOUR OWN page, which differs
   * from `others` in four small ways and nothing else:
   *
   *   - the button stack is one 127-wide EDIT PROFILE; the `Badge Button`
   *     beside it is placed and `hidden`, exactly as on `others`
   *   - `top-info-block` is 160, not 156: the bottom padding is 20
   *   - the card carries a bottom RULE and no rounded bottom, because the
   *     posts sit flush under it in one card (291 then 291) rather than in a
   *     second card 20 below
   *   - and there is no `profile-nav` Tab Bar at all
   *
   * Four differences on one component is a flag, not a fork, so it is a flag.
   */
  own?: boolean;
  onEdit?: () => void;
}) {
  const go = useContext(AppGoContext);
  const message = go ? (who: PersonRef) => go('messages', who) : undefined;
  return (
    <div className="flex w-full flex-col" data-node={own ? '1173:17189' : '1241:55505'}>
      <div className="relative h-[130px] w-full overflow-hidden bg-[var(--surface-primary-subtle)]" data-node="1241:55506">
        {/* The crop differs by a third of a percent between the two frames and
            it is the file's, not a rounding: `others` hangs its 472 square at
            y=-130 and `yours` at y=-132. */}
        {person.banner && (
          <img
            src={person.banner}
            alt=""
            className={
              'absolute left-0 top-0 w-full max-w-none object-cover ' +
              (person.banner.startsWith('blob:')
                ? 'h-full'
                : 'aspect-square ' + (own ? '-translate-y-[27.966%]' : '-translate-y-[27.542%]'))
            }
          />
        )}
      </div>

      {/* 156 = 40 + 100 + 16, and 160 + a rule on your own page. */}
      <div
        className={
          'relative w-full px-[20px] pt-[40px] ' +
          (own ? 'pb-[20px] ' + RULE : 'pb-[16px]')
        }
        data-node="1241:55508"
      >
        <div className="absolute left-[20px] top-[-55px]" data-node="1241:55521">
          <Avatar name={person.avatar} src={person.avatarSrc} person={person.name} size="xxxl" />
        </div>

        <div
          className="absolute right-[20px] top-[20px] flex items-center gap-[10px]"
          data-node={own ? '1241:56389' : '1241:56345'}
        >
          {own ? (
            <Button tone="subtle" wide onClick={onEdit}>EDIT PROFILE</Button>
          ) : (
            <>
              {/* The 3-dots badge (audit item 21): the post menu's rows,
                  about the person. */}
              <PostMenu
                subject="profile"
                name={person.name}
                handle={person.handle}
                avatar={person.avatar}
                link={`${window.location.origin}/prototype#${person.handle.slice(1)}`}
              />
              {/* `message-add-01`, not `user-add-02`. */}
              <BadgeButton
                label={`Message ${person.name}`}
                glyph={MessageAdd01Icon}
                tone="outline"
                onClick={() => message?.({ name: person.name, handle: person.handle, avatar: person.avatar })}
              />
              {/* `md-fill-subtle` 768:3483, with the `Scale/500` padding the
                  FOLLOW instance sets in place of the variant's `Scale/400`. */}
              <FollowButton following={following === true} onToggle={onFollow} person={person.name} handle={person.handle} />
            </>
          )}
        </div>

        {/* `meta-block` 1241:55509 — 100 tall: pt-4, then 24 / 32 / 16 at a 12
            gap. The name row's own 4 is what lifts it clear of the avatar. */}
        <div className="flex w-full flex-col gap-[12px] pt-[4px]" data-node="1241:55509">
          <div className="flex w-full items-start gap-[8px]" data-node="1241:55510">
            <h1 className={'text-[var(--text-default-heading)] ' + TITLE_1}>{person.name}</h1>
            {/* 24, not 16. A post's badge is `SIze=xs`; this one is `sm`. */}
            {person.verified && (
              <VerifiedBadge size="sm" label={`${person.name} is verified`} />
            )}
          </div>

          <div className="flex w-full items-start" data-node="1241:55513">
            <Tag>{person.vocation}</Tag>
          </div>

          <div className="flex items-center gap-[6px]" data-node="1241:55515">
            <LocationMeta>{person.location}</LocationMeta>
            {/* A SEPARATOR, not a badge: a plain 4px Grey 300 dot (owner's
                correction, 2026-12-14). It was `BadgeIcon`, the blue unread
                mark, which read as something to act on. */}
            <span aria-hidden className="size-[4px] shrink-0 rounded-[var(--border-radius-round)] bg-[var(--color-grey-400)]" />
            <GenderMeta type={person.gender}>{person.pronouns}</GenderMeta>
          </div>
        </div>
      </div>
    </div>
  );
}

/** `right-profile-info` 1241:55530 — 320 x 489: bio 164, stats 138, endorsed 90
 *  and socials 94, plus the three rules between them. */
function ProfileRight({ person }: { person: ProfileRecord }) {
  return (
    <div className={CARD + ' self-start'} data-node="1241:55530">
      {/* 164 = 20 + 16 + 8 + 100 + 20. Body 3A at 16/20, five lines. */}
      <div className={'flex w-full flex-col gap-[8px] p-[20px] ' + RULE} data-node="1241:55532">
        <SectionLabel>Bio</SectionLabel>
        <p className={'w-full text-[var(--text-default-heading)] ' + BODY_3A}>{person.bio}</p>
      </div>

      {/* `stats-grid` 1241:55539 — 280 x 106 for six tiles: three 88 columns at
          an 8 gap, two 48 rows at a 10. The row gap is NOT the column gap. */}
      <div className={'flex w-full flex-col px-[20px] py-[16px] ' + RULE} data-node="1241:55538">
        <div className="grid w-full grid-cols-3 gap-x-[8px] gap-y-[10px]">
          {person.stats.map((s) => (
            <div
              key={s.label}
              className="flex flex-col gap-[4px] overflow-hidden rounded-[8px] bg-[var(--surface-neutral-subtle)] px-[6px] py-[4px]"
            >
              <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{s.value}</span>
              <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_5B}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 90 = 16 + 16 + 10 + 32 + 16. `items-end`, so the names sit on the
          bottom of the 32 avatar row rather than centred against it. */}
      <div
        className={'flex w-full flex-col gap-[10px] px-[20px] py-[16px] ' + RULE}
        data-node="1241:55573"
      >
        <SectionLabel>Endorsed by</SectionLabel>
        <div className="flex w-full items-end gap-[8px]" data-node="1241:55576">
          <AvatarStack people={person.endorsers} size="md" />
          <span className="flex min-w-0 flex-1 items-center gap-[2px]">
            <span className={'shrink-0 text-[var(--text-default-caption)] ' + TITLE_4B}>
              {person.endorsers[0].person}
            </span>
            <span className={'min-w-0 flex-1 text-[var(--text-default-placeholder)] ' + BODY_5A}>
              {` and ${person.endorsementCount} others.`}
            </span>
          </span>
        </div>
      </div>

      {/* 94 = 16 + 16 + 10 + 32 + 20. `Badge Button` `Fill=subtle` at a 12 gap,
          with NEUTRAL ink — the blue-ink socials row is the one on the
          suggested card, not this one. */}
      <div
        className="flex w-full flex-col gap-[10px] px-[20px] pb-[20px] pt-[16px]"
        data-node="1241:55584"
      >
        <SectionLabel>Socials</SectionLabel>
        <div className="flex w-full flex-wrap items-center gap-[12px]" data-node="1241:55587">
          {person.socials.map(({ label, glyph: G, href }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer noopener" className="flex">
              <BadgeButton label={label} glyph={G} tone="subtle" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/* The owner's update to `profile / others` (2026-12-14): a person's page
   sorts what THEY wrote, so the tabs are their posts, replies and echoes. */
const PROFILE_TABS = ['POSTS', 'REPLIES', 'ECHOES'] as const;

export function ProfileOthersView({
  person = PROFILE_OTHER,
  posts = PROFILE_FEED,
  onOpenPost,
  onBack,
}: {
  onBack?: () => void;
  person?: ProfileRecord;
  posts?: PostRecord[];
  onOpenPost?: (p: PostRecord) => void;
}) {
  const [tab, setTab] = useState<(typeof PROFILE_TABS)[number]>('POSTS');
  const [following, setFollowing] = useFollowing(person.handle);
  const replies = repliesOf(person);
  const echoes = echoesOf(person);
  const shownCount = { POSTS: posts, REPLIES: replies, ECHOES: echoes }[tab].length;

  return (
    /* A GRID, NOT A FLEX ROW. The columns are fixed at 320 and the middle is
       what is left, which a grid states directly:

           320 + 20 + minmax(0,1fr) + 20 + 320 = 1152, so the middle is 472

       A flex row needed `w-[320px]` on each side column to say the same thing,
       and `w-[320px]` lost to the `w-full` already inside CARD — two width
       utilities on one element resolve by stylesheet order, not string order,
       so all three columns came out 1152 and the middle collapsed to 0. */
    <div
      className={
        'grid w-full grid-cols-[320px_minmax(0,1fr)_320px] items-start gap-[20px] ' +
        'max-[1180px]:grid-cols-[minmax(0,1fr)]'
      }
      data-node="1241:55466"
    >
      <ProfileLeft person={person} onBack={onBack} />

      {/* ONE CARD: the profile card, its tab bar and the posts run on without
          a gap (owner's update, 2026-12-14). They were two cards 20 apart,
          which detached the tabs from the person they sort. */}
      <div className={'min-w-0 ' + CARD}>
        <ProfileCard
          person={person}
          following={following}
          onFollow={() => setFollowing(!following)}
        />
          {/* `profile-nav` 1241:56529 — 60 tall: the Tab Bar is 32 in `py-14`
              (the frame's 64 less 4, owner, 2026-12-21), and it is inset by 12 rather than the usual 16. The
              row is a BLUE 50 BAR across the card (owner's update,
              2026-12-14, measured #f2f2fd edge to edge), so the white pill
              reads on it as it does on the activity and messages tracks. */}
          <div
            className={'flex w-full items-center bg-[var(--surface-primary-subtle)] px-[12px] py-[14px] ' + RULE}
            data-node="1241:56529"
          >
            {/* 32 tall and no rounded track of its own: the bar is the row.
                `Scale/200` padding on every tab, read off the update's spacing
                (labels about 14 apart). */}
            <TabBar label="Profile sections">
              {/* NO PILL: the active and resting tabs are both clear, and the
                  active one is told by its blue ink alone; hover is the
                  label's ripple, and the ink eases between tabs. */}
              {PROFILE_TABS.map((t) => (
                <ToggleButton
                  key={t}
                  color="blue"
                  pad={6}
                  active={t === tab}
                  onClick={() => setTab(t)}
                >
                  {t}
                </ToggleButton>
              ))}
            </TabBar>
          </div>
          {/* Every post here is the person whose page this is, so the author is
              NOT a link: tapping it would reload the page you are already on.
              On REPLIES and ECHOES the other authors are links as usual. */}
          {tab === 'REPLIES' &&
            replies.map(({ post, reply }, i) => (
              <div key={reply.body} className={i < replies.length - 1 ? RULE : ''}>
                <Reply post={post} thread divided={false} />
                <PersonLinkContext.Provider value={null}>
                  <Reply post={reply} divided={false} />
                </PersonLinkContext.Provider>
              </div>
            ))}
          {tab === 'ECHOES' &&
            echoes.map((p, i) => (
              <Post
                key={'echo-' + p.handle + p.time}
                post={p}
                divided={i < echoes.length - 1}
                onOpen={onOpenPost && (() => onOpenPost(p))}
              />
            ))}
          {shownCount === 0 && (
            <EmptyState
              kind="empty"
              art={NothingHere}
              title={tab === 'POSTS' ? 'No posts yet' : tab === 'REPLIES' ? 'No replies yet' : 'No echoes yet'}
              body={`When ${person.name.split(' ')[0]} ${tab === 'POSTS' ? 'posts' : tab === 'REPLIES' ? 'answers someone' : 'echoes a post'}, it shows here.`}
            />
          )}
          <PersonLinkContext.Provider value={null}>
            {tab === 'POSTS' && posts.map((p, i) => (
              <Post
                key={p.handle + i}
                post={p}
                onOpen={onOpenPost && (() => onOpenPost(p))}
              />
            ))}
            {tab === 'POSTS' && posts.length > 0 && <CaughtUp />}
          </PersonLinkContext.Provider>
      </div>

      <ProfileRight person={person} />
    </div>
  );
}

/**
 * PROFILE / YOURS — `profile / yours` 1163:18807.
 *
 * Where the `View profile` row of the header's dropdown goes. It was landing
 * on a "not built yet" card, which is worse than it sounds: the menu looked
 * wired and went nowhere.
 *
 * THE SAME GRID AS `others`, to the pixel — app-grid 1200 at x=120, so no
 * rail, and `AppShell` is handed `wide`:
 *
 *     left-profile-info   1173:15809   x=24    320 x 808
 *     main-content        1173:11021   x=364   472 x 2040
 *     right-profile-info  1173:11785   x=856   320 x 489
 *
 * BOTH SIDE COLUMNS ARE THE `others` COMPONENTS, unchanged. The right one is
 * 489 on both frames; the left is 808 here against 908 there purely because
 * Elena's answers are shorter than Daniel's, and the sections size to their
 * content. So this view adds no column of its own.
 *
 * WHAT IT DOES ADD IS THE MIDDLE, and the middle is where the two frames
 * actually differ:
 *
 *     profile-card    1173:17189   472 x 291   EDIT PROFILE, pb-20, a rule
 *     main-content    1173:16037   472 x 1749  six posts, FLUSH under it
 *
 * `others` puts a `profile-nav` Tab Bar between the two and a 20 gap around
 * it. This frame has NEITHER: 291 + 1749 = 2040 exactly, with the posts
 * starting at y=291, so the header and the feed are one card divided by one
 * rule. Rendering the `others` middle here would have added 84 of chrome the
 * file does not draw.
 */
export function ProfileYoursView({
  person: given,
  posts = MY_FEED,
  onOpenPost,
  onEdit,
  onBack,
  empty = false,
}: {
  onBack?: () => void;
  person?: ProfileRecord;
  posts?: PostRecord[];
  onOpenPost?: (p: PostRecord) => void;
  onEdit?: () => void;
  /** PRODUCTION's new user, who has not posted. The header stays; the posts
   *  give way to the copy spec's empty state. */
  empty?: boolean;
}) {
  /* WRITE A POST opens `home / compose-post`, the same modal the feed's bar
     opens. A post written here lands at the top of this list, so the empty
     state gives way to the post the way it would in the product. */
  const mine = useMyProfile();
  const person = given ?? mine;
  const [composing, setComposing] = useState(false);
  const [drafts, setDrafts] = useState<PostRecord[]>([]);
  /* ONE POST CAN BE PINNED (owner, 2026-12-25). It goes first, and only what
     you wrote can be. */
  const top = pinnedPost.use();
  const all = [...drafts, ...(empty ? [] : posts)];
  const shown = [...all.filter((p) => postKey(p) === top), ...all.filter((p) => postKey(p) !== top)];
  const pinning = (p: PostRecord): PostExtras => {
    const on = postKey(p) === top;
    const press = () => {
      pinnedPost.set(on ? null : postKey(p));
      blueUpdateToast(on ? 'Unpinned' : 'Pinned to the top of your profile', { undo: () => pinnedPost.set(top) });
    };
    return { rows: [{ label: on ? 'Unpin' : 'Pin to your profile', glyph: PinIcon, onSelect: press }], pinned: on && press };
  };
  return (
    <div
      className={
        'grid w-full grid-cols-[320px_minmax(0,1fr)_320px] items-start gap-[20px] ' +
        'max-[1180px]:grid-cols-[minmax(0,1fr)]'
      }
      data-node="1163:18819"
    >
      <ComposePost
        open={composing}
        onClose={() => setComposing(false)}
        name={ME.name}
        handle={ME.handle}
        avatar={ME.avatar}
        onPost={(body, _nsfw, media) =>
          setDrafts((d) => [{ ...ME, time: 'now', body, media, likes: 0, replies: 0, echoes: 0 }, ...d])
        }
      />
      <ProfileLeft person={person} onBack={onBack} />

      <div className={CARD} data-node="1173:11021">
        <ProfileCard person={person} own onEdit={onEdit} />
        {/* Your own posts, so the author is not a link for the same reason it
            is not one on `others`: it would reload the page you are on. */}
        {shown.length === 0 ? (
          /* `Your profile (no posts)` in the copy spec, verbatim, with the
             pen (nothing-here), which replaced the peeking cat here on
             direction 14 Dec. It sits
             under the header's own rule, in the card, where the posts would. */
          <EmptyState
            kind="empty"
            art={NothingHere}
            title="You haven't posted yet"
            body="A post or two helps your matches know what you think about."
            action="Write a post"
            onAction={() => setComposing(true)}
          />
        ) : (
          <>
            {shown.map((p) => (
              <Post key={p.handle + postKey(p)} post={p} onOpen={onOpenPost && (() => onOpenPost(p))} extras={p.handle === ME.handle ? pinning(p) : undefined} />
            ))}
            <CaughtUp />
          </>
        )}
      </div>

      <ProfileRight person={person} />
    </div>
  );
}
