import { useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode, Ref } from 'react';
import type { AvatarName } from '../../assets/avatars';
import {
  Avatar, AvatarDotContext, AvatarStack, BadgeButton, BadgeIcon, Bubble, ChatComposer, Check, chatRun, RUN, type Said, ConfirmDialog, EmptyState, Icon, Modal, readImage, blueUpdateToast, greenSuccessToast,
  MessageMeta, SettingsBar, SearchBar, TabBar, Tag,
  OptionsMenu, PersonLinkContext, ToggleButton, VerifiedBadge, type PersonRef,
  BODY_4A, BODY_5A, TITLE_2, TITLE_4B, TITLE_6, 
} from '../ds';
import {
  ArrowLeft02RoundIcon, Delete02Icon, FileAttachmentIcon, Flag02Icon, Mail01Icon, Mic02Icon, MailOpenIcon, MessageAdd01Icon, MessageUser01Icon, MuteIcon,
  PlusSignIcon, Setting01Icon, TelephoneIcon, ViewIcon,
} from '../../assets/system-icons';
import { Brandmark } from '../components/landing/brand';
import { PeekingCat } from '../../assets/spot-illustrations';
import {
  CHAT_PARTNER, CONVERSATIONS, THREAD,
  type ChatEntry, type Conversation,
} from './messagesData';
import { ME } from './appDemo';
import { PERSONAS, personaFor } from './personas';
import { MoveMeeting, PickTimeDialog } from './meetingDialogs';
import { meetings, missedCalls } from './upcomingStore';
import { MEETINGS } from './upcomingData';
import { live } from './roomsStore';
import { clockNow, dmOpen, dms, markRead, tell } from './dmStore';
import { MessageSettings } from './messageSettings';
import { messageSettings } from './messageSettingsStore';
import { usePresence, usePresences } from './presence';
import { readMarks, useUnread } from './unread';
import { matchOf, matchThread, withMeeting } from './matchThread';
import { MatchFoot, MeetingMessage, ReadyMessage } from './matchDm';
import { useCall } from './matchCallStore';
import { Dispute } from './dispute';
import { MissedMessage } from './missedCall';
import { proposeTime } from './missedStore';
import { MeetingTag } from './meetingTag';
import { useMyStanding } from './myStanding';
import { ShutLine } from './standingMine';
import { FILL_WINDOW } from './fillPanel';

/**
 * MESSAGES — `messages / messages` 1128:13796, `messages / default` 1163:17419
 * and `messages / empty` 1163:18084.
 *
 * THREE FRAMES, ONE SCREEN. They are the same shell in three states, so they
 * are one component with two switches rather than three files:
 *
 *     default   a conversation list and nothing selected   1163:17419
 *     messages  a thread open, and a third column for who  1128:13796
 *     empty     no conversations at all                    1163:18084
 *
 * The grid is the profile's, not the feed's — 1200 wide with no Sidebar:
 *
 *     conversations-panel   x=24    320
 *     chat-panel            x=364   812 with nothing open, 472 with a thread
 *     main-content          x=856   320, only when a thread is open
 *
 * 24 + 320 + 20 + 812 + 24 = 1200, and 24 + 320 + 20 + 472 + 20 + 320 + 24 is
 * the same 1200. The chat panel takes the third column's width back when there
 * is no one to show in it, which is why the two layouts are one grid with the
 * middle column spanning.
 */

const CARD = 'flex min-w-0 flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

// ------------------------------------------------------------ conversations

/**
 * `conv-marcus` 1211:53017 — a 68-tall row: `px-16 py-14` around a 40 avatar.
 *
 * This is `user-header` 1173:18152, which is NOT the post's `user-header`
 * 1183:5401. Same name in Figma, different component: the handle line is
 * replaced by a message preview at Body 5A, the two lines sit at a 2 gap
 * rather than flush, and an unread one's preview is dark with a 6px mark. Building it
 * here rather than adding a mode to `Post`'s header keeps the two apart.
 */
function ConversationRow({
  conv, active, onPick,
}: {
  conv: Conversation;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-current={active ? 'true' : undefined}
      className={
        'flex w-full items-start px-[16px] py-[14px] text-left transition-colors ' +
        (active
          ? 'bg-[var(--surface-primary-subtle)]'
          : 'hover:bg-[var(--surface-primary-subtle)]')
      }
      data-node="1211:53017"
    >
      <span className="flex min-w-0 flex-1 items-center gap-[6px]">
        {/* Its dot says they are online. Unread is said by the words (owner, 2026-12-30). */}
        <Avatar name={conv.avatar} person={conv.name} size="lg" />
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="flex w-full items-center gap-[6px]">
            <span className={'shrink-0 text-[var(--text-default-heading)] ' + TITLE_4B}>
              {conv.name}
            </span>
            {conv.verified && <VerifiedBadge label={`${conv.name} is verified`} />}
            <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
            <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>
              {conv.time}
            </span>
          </span>
          <span className="flex w-full items-center gap-[8px]">
            <span className={'min-w-0 flex-1 truncate ' + (conv.unread ? 'font-medium text-[var(--text-default-heading)] ' : 'text-[var(--text-default-placeholder)] ') + BODY_5A}>
              {conv.preview}
            </span>
            {conv.unread && <span role="img" aria-label="Unread" className="flex"><BadgeIcon size="sm" /></span>}
          </span>
        </span>
      </span>
    </button>
  );
}

const CONV_TABS = ['ALL', 'DIRECT', 'UNREAD'] as const;

/**
 * `conversations-panel` 1145:10159 — 320 wide.
 *
 * `conv-header` is 180 and the rule under it is a real 1px `divider` frame, so
 * the header box is 180 and the list starts at 181:
 *
 *     messages-title-bar   52    p-16 around a 20 line
 *     messages-nav        128    16 + 40 + 16 + 40 + 16
 */
function ConversationsPanel({
  conversations, active, onPick, tab, onTab, searchRef, onNewChat, onReadAll, onRequests, onSettings,
}: {
  onSettings?: () => void;
  onRequests?: () => void;
  /** Passed in, not read from the data module: `MessagesView`'s `empty` had
   *  never reached this column, so the empty frame drew a full inbox. */
  conversations: typeof CONVERSATIONS;
  /** The open conversation's name; names, not indexes, so the UNREAD tab's
   *  shorter list still opens the right thread. */
  active: string | null;
  onPick: (name: string) => void;
  tab: string;
  onTab: (t: string) => void;
  /** The panel's own search field, so NEW CHAT can put the caret in it. */
  searchRef?: Ref<HTMLInputElement>;
  onNewChat?: () => void;
  onReadAll?: () => void;
}) {
  const [q, setQ] = useState('');
  const list = (tab === 'UNREAD' ? conversations.filter((c) => c.unread) : conversations).filter((c) =>
    (c.name + ' ' + c.preview).toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    /* AS TALL AS THE THREAD BESIDE IT, and both as tall as the window
       (`FILL_WINDOW`): the list scrolls inside its card and neither column
       moves the page. */
    <div
      className={CARD + ' ' + FILL_WINDOW + (active ? ' max-[860px]:hidden' : '')}
      data-node="1145:10159"
    >
      <div
        className="flex w-full shrink-0 flex-col border-b border-[var(--border-neutral-default)]"
        data-node="1145:10160"
      >
        <div className="flex w-full items-center justify-between p-[16px]" data-node="1128:15115">
          <h1 className={'text-[var(--text-default-heading)] ' + TITLE_2}>Messages</h1>
          {/* Audit item 19: what the dots open. */}
          <OptionsMenu
            label="Message options"
            rows={[
              { label: 'Mark all as read', glyph: MailOpenIcon, onSelect: () => onReadAll?.() },
              {
                label: 'Message requests',
                glyph: MessageUser01Icon,
                onSelect: () => onRequests?.(),
              },
              { label: 'Message settings', glyph: Setting01Icon, onSelect: () => onSettings?.() },
            ]}
          />
        </div>

        {/* 128 = 16 + 40 + 16 + 40 + 16. */}
        <div className="flex w-full flex-col gap-[16px] p-[16px]" data-node="1128:15164">
          <SearchBar inputRef={searchRef} value={q} onChange={setQ} />
          <div className="flex w-full items-center justify-between" data-node="1163:14257">
            {/* 234 x 40 — the TRACKED Tab Bar, and ALL carries the unread dot. */}
            <TabBar label="Conversation filter" track>
              {CONV_TABS.map((t) => (
                <ToggleButton
                  key={t}
                  fill
                  dot={t === 'ALL' && conversations.some((c) => c.unread)}
                  active={t === tab}
                  onClick={() => onTab(t)}
                >
                  {t}
                </ToggleButton>
              ))}
            </TabBar>
            {/* Blue 50 (owner, audit item 25): it starts something. */}
            <BadgeButton
              label="New chat"
              glyph={MessageAdd01Icon}
              tone="subtle"
              onClick={onNewChat}
            />
          </div>
        </div>
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto" data-node="1145:10172">
        {list.length === 0 ? (
          /* `messages / empty` 1163:18782 — one centred line 64 below the
             rule, and no illustration in this column. */
          <p className={'w-full px-[16px] pt-[64px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A}>
            {q.trim() ? 'Nobody by that name yet.' : tab === 'UNREAD' && conversations.length > 0 ? 'You’re all caught up.' : 'No messages yet.'}
          </p>
        ) : (
          list.map((c) => (
            <ConversationRow
              key={c.name}
              conv={c}
              active={c.name === active}
              onPick={() => onPick(c.name)}
            />
          ))
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------------- chat

/** The 20 mark slot `meta-data` states, holding the brand rather than a face:
 *  the thread's automated run is Relethe speaking, not a person. */
function ReletheMark() {
  return (
    <span className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-primary-default)]">
      <Brandmark size={20} />
    </span>
  );
}

/** `chat-header` 1163:14596 — 62 tall: a 40 avatar at y=10 beside a two-line
 *  block, and `more-options` on the right.
 *
 *  THE PERSON IS A LINK to their profile, here and only here: the list on the
 *  left picks a thread and the column on the right is already about them.
 *  After the name, the tag they have in Matches, or none if Relethe didn't introduce
 *  you (owner, 2026-12-28); under it, when they were last here. */
function ChatHeader({ p, onBack, onLeave, onDelete }: {
  p: Partner;
  /** One column wide, the thread covers the list: this brings it back. */
  onBack: () => void;
  onLeave?: () => void;
  onDelete?: (forBoth: boolean) => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const [both, setBoth] = useState(false);
  const first = p.name.split(' ')[0];
  const seen = usePresence(p.name);
  const openProfile = useContext(PersonLinkContext);
  const [muted, setMuted] = useState(false);
  const missed = missedCalls.use()[p.name];
  const [telling, setTelling] = useState<'miss' | 'person' | null>(null);
  const visit = () => openProfile?.({ avatar: p.avatar, name: p.name });
  return (
    <div
      className="flex w-full shrink-0 items-start justify-between gap-[12px] border-b border-[var(--border-neutral-default)] px-[20px] py-[10px]"
      data-node="1163:14596"
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to messages"
        className="mt-[11px] hidden size-[20px] shrink-0 items-center justify-center text-[var(--icons-neutral-default)] max-[860px]:flex"
      >
        <Icon as={ArrowLeft02RoundIcon} size={20} />
      </button>
      <div className="flex min-w-0 flex-1 items-start gap-[8px]" data-node="1163:14597">
        <button type="button" onClick={visit} aria-label={`Open ${p.name}’s profile`} className="mt-[1px] flex shrink-0 rounded-full">
          <Avatar name={p.avatar} person={p.name} size="lg" />
        </button>
        <div className="flex min-w-0 flex-col" data-node="1163:14599">
          <div className="flex min-w-0 items-center gap-[6px]" data-node="1163:14600">
            <button type="button" onClick={visit} className={'min-w-0 truncate text-left text-[var(--text-default-heading)] hover:underline ' + TITLE_4B}>
              {p.name}
            </button>
            {p.verified && <VerifiedBadge label={`${p.name} is verified`} />}
            {matchOf(p.name) && <MeetingTag name={p.name} />}
          </div>
          <span className={'mt-[2px] truncate text-[var(--text-default-placeholder)] ' + BODY_5A}>
            {seen ? seen.text : matchOf(p.name)?.handle ?? personaFor({ name: p.name })?.handle}
          </span>
        </div>
      </div>
      <span className="mt-[13px] flex">
        <OptionsMenu
          label="Conversation options"
          rows={[
            { label: 'View profile', glyph: ViewIcon, onSelect: visit },
            {
              label: muted ? 'Unmute conversation' : 'Mute conversation',
              glyph: MuteIcon,
              onSelect: () => {
                setMuted((m) => !m);
                blueUpdateToast(muted ? `${first}’s messages notify you again.` : `Muted. ${first}’s messages won’t notify you.`, { undo: () => setMuted(muted) });
              },
            },
            {
              label: 'Mark as unread',
              glyph: Mail01Icon,
              onSelect: () => {
                onLeave?.();
              },
            },
            ...(missed?.by === 'you' && !missed.disputed
              ? [{ label: 'Dispute missed call', glyph: TelephoneIcon, onSelect: () => setTelling('miss') }]
              : []),
            { label: `Report ${first}`, glyph: Flag02Icon, danger: true, onSelect: () => setTelling('person') },
            {
              label: 'Delete conversation',
              glyph: Delete02Icon,
              danger: true,
              onSelect: () => setDeleting(true),
            },
          ]}
        />
        {telling && <Dispute name={p.name} about={telling} onClose={() => setTelling(null)} />}
        {deleting && (
          /* The owner's reference (2026-12-21): the question, the warning, and
             the copy they keep unless you say otherwise. Its auto-delete link
             came off the same day. */
          <ConfirmDialog
            open
            tone="danger"
            title={`Are you sure you want to delete all message history with ${p.name}?`}
            body="This action cannot be undone."
            action="DELETE"
            onConfirm={() => onDelete?.(both)}
            onCancel={() => {
              setDeleting(false);
              setBoth(false);
            }}
          >
            <label className={'flex cursor-pointer items-center gap-[8px] text-[var(--text-default-body)] ' + BODY_4A}>
              <Check checked={both} onChange={setBoth} />
              Also delete for {first}
            </label>
          </ConfirmDialog>
        )}
      </span>
    </div>
  );
}

/** Who said an entry, for the chat rule. Dates and notices end a run. */
const saidBy = (e: ChatEntry): Said =>
  e.kind === 'date' || e.kind === 'status' ? null : { who: e.kind === 'meeting' || e.kind === 'ready' || e.kind === 'missed' ? 'automated' : e.kind, time: e.time };

/** `messages-area` 1145:10394 — the thread, in a 20 gutter. What is signed and
 *  how far apart things sit is `ds/chatRuns.ts`, not this file. */
function ChatThread({
  entries,
  foot,
  partner,
}: {
  entries: ChatEntry[];
  partner: { name: string; avatar?: AvatarName };
  /** What a match has waiting, over the field. */
  foot?: ReactNode;
}) {
  const said = entries.map(saidBy);
  /* READ is said once, under your last message, when they have been here since. */
  const { receipts } = messageSettings.use();
  const here = usePresence(partner.name)?.here;
  const mine = entries.map((e) => e.kind).lastIndexOf('out');
  const read = receipts && mine >= 0 && (here || entries.slice(mine).some((e) => e.kind === 'in' || (e.kind === 'status' && e.theirs)));
  return (
    <div className="flex w-full flex-1 shrink-0 flex-col px-[20px] pt-[20px]" data-node="1145:10394">
      {entries.map((e, i) => {
        const { gap, signs } = chatRun(said, i);
        if (e.kind === 'date') {
          return (
            <p
              key={i}
              className={gap + ' w-full text-center text-[var(--text-default-placeholder)] ' + TITLE_6}
              data-node="1145:10395"
            >
              {e.label}
            </p>
          );
        }
        if (e.kind === 'status') {
          return (
            <div key={i} data-node="1163:16220" className={'flex w-full ' + gap}>
              <Bubble text={e.text} tone={e.bad ? 'status-off' : 'status'} />
            </div>
          );
        }
        if (e.kind === 'meeting') {
          return (
            <div key="meeting" className={RUN + ' ' + gap}>
              <MeetingMessage name={partner.name} tail={signs} />
              {signs && <MessageMeta side="in" time={e.time} mark={<ReletheMark />} />}
            </div>
          );
        }
        if (e.kind === 'ready') {
          return (
            <div key={i} className={RUN + ' ' + gap}>
              <ReadyMessage name={partner.name} tail={signs} />
              {signs && <MessageMeta side="in" time={e.time} mark={<ReletheMark />} />}
            </div>
          );
        }
        if (e.kind === 'missed') {
          return (
            <div key={i} className={RUN + ' ' + gap}>
              <MissedMessage name={partner.name} text={e.text} tail={signs} />
              {signs && <MessageMeta side="in" time={e.time} mark={<ReletheMark />} />}
            </div>
          );
        }
        if (e.kind === 'automated') {
          return (
            <div key={i} className={RUN + ' ' + gap} data-node="1163:15996">
              {e.text.map((t, j) => (
                <Bubble key={j} text={t} tone="in" tail={signs && j === e.text.length - 1} />
              ))}
              {signs && <MessageMeta side="in" time={e.time} mark={<ReletheMark />} />}
            </div>
          );
        }
        const out = e.kind === 'out';
        return (
          <div
            key={i}
            className={RUN + ' ' + gap + (out ? ' pl-[36px]' : '')}
            data-node={out ? '1163:16179' : '1163:16126'}
          >
            <Bubble text={e.text || undefined} tone={out ? 'out' : 'in'} tail={signs}>
              {e.file?.src ? (
                <img src={e.file.src} alt={e.file.name} className="max-h-[240px] w-full rounded-[8px] object-cover" />
              ) : e.file ? (
                <span className="flex items-center gap-[8px]">
                  <Icon as={FileAttachmentIcon} size={16} />
                  <span className="min-w-0 truncate">{e.file.name}</span>
                </span>
              ) : e.voice ? (
                <span className="flex items-center gap-[8px]">
                  <Icon as={Mic02Icon} size={16} />
                  Voice note, {e.voice}
                </span>
              ) : null}
            </Bubble>
            {signs && (
              <MessageMeta
                side={e.kind}
                time={e.time + (e.emailed ? ', also by email' : '') + (read && i === mine ? ', read' : '')}
                mark={
                  out ? (
                    <Avatar name="elena-voss" person="Elena Voss" size="xs" />
                  ) : (
                    <Avatar name={partner.avatar} person={partner.name} size="xs" />
                  )
                }
              />
            )}
          </div>
        );
      })}

      {foot && <div className="-mx-[20px]">{foot}</div>}
    </div>
  );
}

// ------------------------------------------------------------ right column

/** `main-content` 1163:15576 — who you are talking to. Four sections split by
 *  real 1px `Divider` frames: 286 + 178 + 100 + 100 and three rules = 667. */
function PartnerPanel({ p }: { p: Partner }) {
  const RULE = 'border-b border-[var(--border-neutral-default)]';
  return (
    <div className={CARD + ' max-h-[calc(100dvh-104px)] self-start overflow-y-auto max-[1180px]:hidden'} data-node="1163:15576">
      {/* 286 = 20 + 64 + 4 + 62 + 4 + 112 + 20, centred on the avatar. */}
      <div className={'flex w-full flex-col items-center px-[20px] py-[20px] ' + RULE} data-node="1163:15580">
        <Avatar name={p.avatar} person={p.name} size="xl" />
        <div className="mt-[4px] flex w-full flex-col items-center gap-[10px] pt-[4px]" data-node="1163:15581">
          <div className="flex items-center gap-[6px]" data-node="1163:15582">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{p.name}</span>
            {p.verified && <VerifiedBadge label={`${p.name} is verified`} />}
          </div>
          <Tag>{p.vocation}</Tag>
        </div>
        <p className={'mt-[12px] w-full text-center text-[var(--text-default-heading)] ' + BODY_4A}>
          {p.bio}
        </p>
      </div>

      {/* 178 = 20 + 16 + 10 + 112 + 20. Seven Tags over three rows at an 8. */}
      <div className={'flex w-full flex-col gap-[10px] p-[20px] ' + RULE} data-node="1163:15596">
        <p className={'w-full uppercase text-[var(--text-default-placeholder)] ' + TITLE_6}>
          Common interest
        </p>
        <div className="flex w-full flex-wrap gap-[8px]">
          {p.interests.map((t) => (
            <Tag key={t} tone="neutral">{t}</Tag>
          ))}
        </div>
      </div>

      {/* 100 = 20 + 16 + 12 + 32 + 20. */}
      <div className={'flex w-full flex-col gap-[12px] p-[20px] ' + RULE} data-node="1163:15617">
        <p className={'w-full uppercase text-[var(--text-default-placeholder)] ' + TITLE_6}>
          Endorsed by
        </p>
        <div className="flex w-full items-end gap-[8px]">
          <AvatarStack people={p.endorsers} size="md" />
          <span className="flex min-w-0 flex-1 items-center gap-[2px]">
            <span className={'shrink-0 text-[var(--text-default-caption)] ' + TITLE_4B}>
              {p.endorsers[0].person}
            </span>
            <span className={'min-w-0 flex-1 text-[var(--text-default-placeholder)] ' + BODY_5A}>
              {` and ${p.endorsementCount} others.`}
            </span>
          </span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-[12px] p-[20px]" data-node="1163:15628">
        <p className={'w-full uppercase text-[var(--text-default-placeholder)] ' + TITLE_6}>
          Socials
        </p>
        <div className="flex w-full flex-wrap items-center gap-[12px]">
          {p.socials.map(({ label, glyph: G, href }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer noopener" className="flex">
              <BadgeButton label={label} glyph={G} tone="subtle" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ screen

/** Who a thread is with: Marcus is the frame's own, everyone else is drawn
 *  from their persona, so the right column is always the person you are
 *  writing to. */
type Partner = typeof CHAT_PARTNER;

function partnerFor(c: Conversation): Partner {
  if (c.name === CHAT_PARTNER.name) return CHAT_PARTNER;
  const p = personaFor({ avatar: c.avatar, name: c.name });
  if (!p) return { ...CHAT_PARTNER, name: c.name, avatar: c.avatar };
  return {
    name: p.name,
    avatar: p.avatar ?? c.avatar,
    verified: p.verified ?? false,
    vocation: p.vocation,
    bio: p.bio,
    interests: MEETINGS.find((m) => m.name === c.name)?.shared ?? p.interests,
    endorsers: p.endorsers,
    endorsementCount: p.endorsementCount,
    socials: p.socials,
  };
}

/** The frame draws one thread, Marcus's. Every other row opens on the
 *  message its preview shows; a new conversation opens empty. */
function threadFor(c: Conversation, cleared: string[]): ChatEntry[] {
  if (cleared.includes(c.name)) return [];
  const intro = matchThread(c.name) ?? [];
  if (c.name === CHAT_PARTNER.name) return [...intro, ...THREAD];
  if (c.fresh || c.quiet) return intro;
  return [
    ...intro,
    { kind: 'date', label: c.day ?? 'Today' },
    { kind: 'in', text: c.full ?? c.preview, time: c.at ?? '09:00 AM' },
  ];
}

/** A row for someone the app has written to for you, whom you had no thread with. */
const freshWith = (name: string): Conversation => {
  const p = personaFor({ name });
  return { name, avatar: p?.avatar as AvatarName, verified: p?.verified, time: 'now', preview: '', fresh: true };
};

/** What was said before, then what was said in this visit under its own
 *  "Today", unless the thread is already on today. */
function withToday(before: ChatEntry[], now: ChatEntry[]): ChatEntry[] {
  if (now.length === 0) return before;
  const last = [...before].reverse().find((e) => e.kind === 'date');
  return last?.kind === 'date' && last.label === 'Today' ? [...before, ...now] : [...before, { kind: 'date', label: 'Today' }, ...now];
}

export function MessagesView({
  empty = false,
  to,
}: {
  empty?: boolean;
  /**
   * WHO TO WRITE TO (audit item 11): a MESSAGE button on a profile, a match
   * or a post opens Messages on that person. An existing conversation opens;
   * otherwise a new one starts at the top of the list. Either way the field
   * holds "Hi Abel, " with the caret after it, the way apps start one.
   */
  to?: PersonRef | null;
}) {
  const [tab, setTab] = useState<string>('ALL');
  // `null` is `messages / default`: a list with nothing selected. The frame
  // opens on it, so the prototype does too, and picking a row opens it.
  const [open, setOpen] = useState<string | null>(null);
  const [convs, setConvs] = useState<Conversation[]>(CONVERSATIONS);
  const sent = dms.use();
  const [draft, setDraft] = useState('');
  const [picking, setPicking] = useState(false);
  /* Closed to you for now: you can read, and answer about a booked call. */
  const shut = useMyStanding().shut('messages');
  const field = useRef<HTMLInputElement>(null);

  /* MARK ALL AS READ clears the dots; MARK AS UNREAD closes the thread and
     puts its dot back (audit item 19). */
  const isUnread = useUnread();
  const presence = usePresences();
  const setUnread = (next: (u: string[]) => string[]) => readMarks.set((m) => ({ ...m, unread: next(m.unread) }));
  /* Deleted threads: writing to that person again starts empty. */
  const [cleared, setCleared] = useState<string[]>([]);
  const list = empty
    ? []
    : [...Object.keys(sent).filter((n) => !convs.some((c) => c.name === n) && !cleared.includes(n)).map(freshWith), ...convs].map((c) => ({ ...c, ...(sent[c.name] ? { preview: sent[c.name].preview, time: 'now' } : {}), unread: c.name !== open && isUnread(c.name) }));
  const current = list.find((c) => c.name === open) ?? null;
  const showThread = !empty && current !== null;
  const lines = open ? sent[open]?.entries.length ?? 0 : 0;
  useEffect(() => {
    if (!open) return;
    markRead(open);
    /* Reading it ends MARK AS UNREAD too. */
    if (readMarks.get().unread.includes(open)) readMarks.set((m) => ({ ...m, unread: m.unread.filter((x) => x !== open) }));
  }, [open, lines]);

  /** Open a thread with someone, starting one if there is none, and put
   *  the greeting in the field. */
  const startWith = (who: PersonRef) => {
    const p = personaFor(who);
    const name = p?.name ?? who.name;
    if (!name) return;
    if (!convs.some((c) => c.name === name)) {
      const avatar = (p?.avatar ?? who.avatar) as AvatarName;
      setConvs((cs) => [{ name, avatar, verified: p?.verified, time: 'now', preview: 'New conversation', fresh: true }, ...cs]);
    }
    setTab('ALL');
    setOpen(name);
    setDraft(`Hi ${name.split(' ')[0]}, `);
    window.setTimeout(() => {
      const el = field.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 60);
  };

  /* Opening Messages ON someone (`to`) starts or opens their thread once
     per person asked for. */
  const asked = useRef<string | null>(null);
  useEffect(() => {
    const key = to ? to.handle ?? to.name ?? to.avatar ?? null : null;
    if (!to || !key || asked.current === key) return;
    asked.current = key;
    startWith(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);

  /**
   * NEW CHAT opens the New message modal (owner's reference, audit item
   * 25): To, and the people you can write to.
   */
  const newChat = () => setPicking(true);

  /* A nudge brings you to one person's thread, with nothing in the field. */
  const wanted = dmOpen.use();
  useEffect(() => {
    if (!wanted) return;
    startWith({ name: wanted });
    setDraft('');
    dmOpen.set(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);

  const send = (text: string, extra: { file?: { name: string; src?: string }; voice?: string } = {}) => {
    if (!current) return;
    const entry: ChatEntry = {
      kind: 'out',
      text,
      ...extra,
      time: clockNow(),
    };
    tell(current.name, entry, `You: ${text || extra.file?.name || 'Voice note'}`);
    if (text) setDraft('');
  };
  const attach = useRef<HTMLInputElement>(null);
  const [scheduling, setScheduling] = useState(false);
  const [requests, setRequests] = useState(false);
  const [settings, setSettings] = useState(false);

  const partner = current ? partnerFor(current) : null;
  const booked = meetings.use().find((m) => m.name === current?.name);
  /* In the call, its own window is on the page instead. */
  /* From the row as it was: the list's preview is now whatever was said last. */
  const calling = useCall(current?.name ?? '');
  const said = { before: current ? threadFor(convs.find((c) => c.name === current.name) ?? current, cleared) : [], now: (current && sent[current.name]?.entries) || [] };
  const all = booked && !calling ? withMeeting(said.before, said.now, Boolean(booked.actions)) : said;
  const entries = withToday(all.before, all.now);

  /* THE THREAD OPENS AT ITS NEWEST MESSAGE and stays there as you write, and when
     the nudge comes up over the field. */
  const alone = live.use()?.them === 'away';
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroll.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, entries.length, alone]);

  return (
    <AvatarDotContext.Provider value={(name) => (presence(name)?.here ? 'online' : null)}>
    <div
      className={
        'grid w-full items-start gap-[20px] max-[860px]:grid-cols-[minmax(0,1fr)] ' +
        (showThread
          ? 'grid-cols-[320px_minmax(0,1fr)_320px] max-[1180px]:min-[861px]:grid-cols-[280px_minmax(0,1fr)]'
          : 'grid-cols-[320px_minmax(0,1fr)] max-[1180px]:min-[861px]:grid-cols-[280px_minmax(0,1fr)]')
      }
      data-node="1128:13808"
    >
      <ConversationsPanel
        conversations={list}
        active={open}
        onPick={(n) => {
          setOpen(n);
          setDraft('');
        }}
        tab={tab}
        onTab={setTab}
        onNewChat={newChat}
        onRequests={() => setRequests(true)}
        onSettings={() => setSettings(true)}
        onReadAll={() => {
          const before = readMarks.get();
          Object.keys(sent).forEach(markRead);
          readMarks.set({ all: true, unread: [] });
          blueUpdateToast('Everything is marked as read.', { undo: () => readMarks.set(before) });
        }}
      />

      {/* THE WHOLE CARD IS ALWAYS IN VIEW, 20 clear of the window's foot. The
          bar and the composer hold still and only the thread moves. */}
      <div className={CARD + ' ' + FILL_WINDOW + (showThread ? '' : ' max-[860px]:h-auto max-[860px]:min-h-0')} data-node="1145:10351">
        {showThread && current && partner ? (
          <>
            <ChatHeader
              key={current.name}
              p={partner}
              onBack={() => setOpen(null)}
              onLeave={() => {
                const name = current.name;
                setUnread((u) => [...u, name]);
                setOpen(null);
                blueUpdateToast('Marked as unread.', { undo: () => {
                  setUnread((u) => u.filter((x) => x !== name));
                  setOpen(name);
                } });
              }}
              onDelete={(forBoth) => {
                const name = current.name;
                setConvs((cs) => cs.filter((c) => c.name !== name));
                dms.set(({ [name]: _gone, ...rest }) => rest);
                setCleared((c) => [...c, name]);
                setOpen(null);
                (forBoth ? greenSuccessToast : blueUpdateToast)(forBoth ? `Conversation deleted for you and ${name.split(' ')[0]}.` : 'Conversation deleted.');
              }}
            />
            <input
              ref={attach}
              type="file"
              hidden
              onChange={async (e) => {
                const input = e.currentTarget;
                const file = input.files?.[0];
                input.value = '';
                if (!file) return;
                const image = await readImage(file);
                send('', { file: { name: file.name, src: image?.src } });
              }}
            />
            {scheduling && booked && <MoveMeeting meeting={booked} onClose={() => setScheduling(false)} />}
            {scheduling && !booked && (
              <PickTimeDialog
                name={partner.name}
                title={`Meet ${partner.name.split(' ')[0]}?`}
                action="PROPOSE THIS TIME"
                onConfirm={(when, note) => {
                  setScheduling(false);
                  proposeTime(current.name, when);
                  if (note) send(note);
                }}
                onCancel={() => setScheduling(false)}
              />
            )}
            <div ref={scroll} className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto">
            {entries.length === 0 ? (
              <p className={'flex-1 px-[20px] pt-[40px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A}>
                This is the start of your conversation with {partner.name.split(' ')[0]}.
              </p>
            ) : (
              <ChatThread
                entries={entries}
                partner={partner}
                foot={
                  <MatchFoot
                    key={current.name}
                    name={current.name}
                    onSay={(text) => {
                      setDraft(text);
                      field.current?.focus();
                    }}
                  />
                }
              />
            )}
            {shut ? <div className="sticky bottom-0 mt-auto bg-[var(--surface-neutral-default)] p-[20px]"><ShutLine s={shut} /></div> : <ChatComposer
              inputRef={field}
              value={draft}
              onChange={setDraft}
              onSend={send}
              onAttach={() => attach.current?.click()}
              onSchedule={() => setScheduling(true)}
              onVoice={(voice) => send('', { voice })}
            />}
            </div>
          </>
        ) : (
          /* `empty-state-content` 1163:18749 / 1163:18786. The frame's mark
             is the spirograph stand-in, which the copy spec retired on
             2026-12-09; the spec assigns `PeekingCat` here, so both states
             of this card carry it rather than swapping marks between them.
             The no-conversations copy is the spec's, verbatim: the frame's
             string said "turn on matches", which the spec forbids. */
          <EmptyState
            kind="empty"
            art={PeekingCat}
            title={list.length === 0 ? 'Nothing to see yet' : 'Start Conversation'}
            body={
              list.length === 0
                ? 'Start a fireside conversation with someone. Or turn on matching to get the conversation rolling automatically.'
                : 'Choose from your existing conversations, or start a new one.'
            }
            action="NEW CHAT"
            tone="outline"
            glyph={PlusSignIcon}
            onAction={newChat}
          />
        )}
      </div>

      {showThread && partner && <PartnerPanel p={partner} />}

      {settings && <MessageSettings onClose={() => setSettings(false)} />}
      {requests && (
        <Modal open onClose={() => setRequests(false)} label="Message requests" top="tall">
          <SettingsBar
            title="Message requests"
            onBack={() => setRequests(false)}
          />
          <NoRequests />
        </Modal>
      )}
      {picking && (
        <NewChatModal
          onClose={() => setPicking(false)}
          onPick={(who) => {
            setPicking(false);
            startWith(who);
          }}
        />
      )}
    </div>
    </AvatarDotContext.Provider>
  );
}

/** Nobody is waiting: people you have not matched with land here. */
function NoRequests() {
  return (
    <div className="flex w-full justify-center">
      <EmptyState
        kind="empty"
        art={PeekingCat}
        title="No message requests"
        body="When someone you haven’t matched with writes to you, they wait here until you let them in."
      />
    </div>
  );
}

/**
 * NEW MESSAGE — what NEW CHAT opens (owner's reference, audit item 25).
 *
 * The modal's own bar (the back arrow and the title), then the To field in
 * `SearchBar`'s drawing, then the people you can write to: a 40 avatar beside
 * name (Title 4B, verified) over handle (Body 4A placeholder), in a padded
 * list whose rows take the sidebars' rounded Blue 50 hover. Typing filters by name or
 * handle; picking one opens their thread with the greeting in the field.
 */
function NewChatModal({ onClose, onPick }: { onClose: () => void; onPick: (who: PersonRef) => void }) {
  const [q, setQ] = useState('');
  const people = Object.values(PERSONAS)
    .filter((p): p is NonNullable<typeof p> => Boolean(p) && p?.handle !== ME.handle)
    .filter((p) => {
      const n = q.trim().toLowerCase().replace(/^@/, '');
      return !n || p.name.toLowerCase().includes(n) || p.handle.toLowerCase().includes(n);
    });
  return (
    <Modal open onClose={onClose} label="New message" top="tall">
      <SettingsBar
        title="New message"
        onBack={onClose}
      />
      <div className="flex w-full flex-col gap-[8px] px-[20px] pt-[16px]">
        <label
          className={
            'flex h-[40px] w-full items-center gap-[8px] rounded-[var(--border-radius-round)] px-[16px] ' +
            'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ' +
            'focus-within:shadow-[inset_0_0_0_1px_var(--border-primary-default)]'
          }
        >
          <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>To:</span>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
            placeholder="Name or handle"
            aria-label="To"
            className={
              'min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
              'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
            }
          />
        </label>
      </div>
      <div className="flex mb-[16px] max-h-[420px] w-full flex-col gap-[2px] overflow-y-auto px-[8px] pt-[8px]">
        {people.map((p) => (
          <button
            key={p.handle}
            type="button"
            onClick={() => onPick({ name: p.name, handle: p.handle, avatar: p.avatar })}
            className="flex w-full items-center gap-[12px] rounded-[var(--border-radius-md)] px-[12px] py-[10px] text-left transition-colors hover:bg-[var(--surface-primary-subtle)]"
          >
            <Avatar name={p.avatar} person={p.name} size="lg" />
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-[6px]">
                <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_4B}>{p.name}</span>
                {p.verified && <VerifiedBadge label={`${p.name} is verified`} />}
              </span>
              <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{p.handle}</span>
            </span>
          </button>
        ))}
        {people.length === 0 && (
          <p className={'px-[20px] py-[24px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A}>
            Nobody by that name yet.
          </p>
        )}
      </div>
    </Modal>
  );
}
