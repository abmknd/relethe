import { useContext, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { Ref } from 'react';
import {
  AppGoContext, Avatar, AvatarStack, BadgeButton, BadgeIcon, Bubble, Chip, EmptyState,
  FieldBadgeButton, MessageField, MessageMeta, SearchBar, TabBar, Tag,
  OptionsMenu, PersonLinkContext, ToggleButton, VerifiedBadge,
  BODY_4A, BODY_5A, TITLE_2, TITLE_4B, TITLE_6,
} from '../ds';
import {
  Calendar02Icon, Delete02Icon, Mail01Icon, MailOpenIcon, MessageAdd01Icon, MessageUser01Icon, MuteIcon,
  PlusSignIcon, Setting01Icon, ViewIcon,
} from '../../assets/system-icons';
import { Brandmark } from '../components/landing/brand';
import { PeekingCat } from '../../assets/spot-illustrations';
import {
  CHAT_PARTNER, CONVERSATIONS, SUGGESTIONS, THREAD,
  type ChatEntry, type Conversation,
} from './messagesData';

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
 * rather than flush, and the avatar carries a 6px unread mark. Building it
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
          : 'hover:bg-[var(--surface-neutral-subtle)]')
      }
      data-node="1211:53017"
    >
      <span className="flex min-w-0 flex-1 items-center gap-[6px]">
        <span className="relative flex shrink-0">
          <Avatar name={conv.avatar} person={conv.name} size="lg" />
          {/* `Badge Icon` `Size=sm` pinned 3 from the top right of the 40. */}
          {conv.unread && (
            <span className="absolute right-[3px] top-[3px] flex">
              <BadgeIcon size="sm" ring />
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="flex w-full items-center gap-[6px]">
            <span className={'shrink-0 text-[var(--text-default-heading)] ' + TITLE_4B}>
              {conv.name}
            </span>
            {conv.verified && <VerifiedBadge label={`${conv.name} is verified`} />}
            <BadgeIcon size="xs" />
            <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>
              {conv.time}
            </span>
          </span>
          <span className={'w-full truncate text-[var(--text-default-placeholder)] ' + BODY_5A}>
            {conv.preview}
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
  conversations, active, onPick, tab, onTab, searchRef, onNewChat, onReadAll,
}: {
  /** Passed in, not read from the data module: `MessagesView`'s `empty` had
   *  never reached this column, so the empty frame drew a full inbox. */
  conversations: typeof CONVERSATIONS;
  active: number;
  onPick: (i: number) => void;
  tab: string;
  onTab: (t: string) => void;
  /** The panel's own search field, so NEW CHAT can put the caret in it. */
  searchRef?: Ref<HTMLInputElement>;
  onNewChat?: () => void;
  onReadAll?: () => void;
}) {
  const go = useContext(AppGoContext);
  const list = tab === 'UNREAD' ? conversations.filter((c) => c.unread) : conversations;
  return (
    /**
     * THE ONE LEFT COLUMN IN THE APP THAT IS BOTH STUCK AND FLOORED.
     *
     * Everywhere else the left column is a `Sidebar` of six rows — short, so
     * pinning it costs nothing and it has no height of its own to state. Here
     * it is the conversation list, which is the page's primary navigation and
     * which you scroll a thread against: it has to stay on screen while the
     * middle column moves, and it has to fill the window rather than stopping
     * after four conversations and leaving a short white card beside a long
     * one.
     *
     * The floor is arithmetic, like the rail's offset: the header is 64 and
     * the grid's own top padding is 24, so a column pinned at 88 has
     * `100vh - 88` of window below it, and the page's `pb-80` is what keeps
     * the bottom edge off the viewport floor. `self-stretch` is gone with it —
     * it stretched the card to the row, which is the tallest column, not the
     * window.
     */
    <div
      className={CARD + ' sticky top-[88px] min-h-[calc(100vh-168px)] max-[1180px]:static max-[1180px]:min-h-0'}
      data-node="1145:10159"
    >
      <div
        className="flex w-full flex-col border-b border-[var(--border-neutral-default)]"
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
                onSelect: () => toast('No message requests. People you haven’t matched with land here.'),
              },
              { label: 'Message settings', glyph: Setting01Icon, onSelect: () => go?.('notifications') },
            ]}
          />
        </div>

        {/* 128 = 16 + 40 + 16 + 40 + 16. */}
        <div className="flex w-full flex-col gap-[16px] p-[16px]" data-node="1128:15164">
          <SearchBar inputRef={searchRef} />
          <div className="flex w-full items-center justify-between" data-node="1163:14257">
            {/* 234 x 40 — the TRACKED Tab Bar, and ALL carries the unread dot. */}
            <TabBar label="Conversation filter" track>
              {CONV_TABS.map((t) => (
                <ToggleButton
                  key={t}
                  fill
                  dot={t === 'ALL'}
                  active={t === tab}
                  onClick={() => onTab(t)}
                >
                  {t}
                </ToggleButton>
              ))}
            </TabBar>
            <BadgeButton
              label="New chat"
              glyph={MessageAdd01Icon}
              tone="outline"
              onClick={onNewChat}
            />
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col" data-node="1145:10172">
        {list.length === 0 ? (
          /* `messages / empty` 1163:18782 — one centred line 64 below the
             rule, and no illustration in this column. */
          <p className={'w-full px-[16px] pt-[64px] text-center text-[var(--text-default-placeholder)] ' + BODY_4A}>
            No messages yet.
          </p>
        ) : (
          list.map((c, i) => (
            <ConversationRow
              key={c.name}
              conv={c}
              active={i === active}
              onPick={() => onPick(i)}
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
 *  block, and `more-options` on the right. */
function ChatHeader({ onLeave }: { onLeave?: () => void }) {
  const p = CHAT_PARTNER;
  const openProfile = useContext(PersonLinkContext);
  const [muted, setMuted] = useState(false);
  return (
    <div
      className="flex w-full items-start justify-between px-[20px] py-[10px]"
      data-node="1163:14596"
    >
      <div className="flex min-w-0 items-start gap-[8px]" data-node="1163:14597">
        <span className="mt-[1px] flex shrink-0">
          <Avatar name={p.avatar} person={p.name} size="lg" />
        </span>
        <div className="flex min-w-0 flex-col" data-node="1163:14599">
          <div className="flex items-center gap-[6px]" data-node="1163:14600">
            <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_4B}>
              {p.name}
            </span>
            {p.verified && <VerifiedBadge label={`${p.name} is verified`} />}
          </div>
          <span className={'mt-[2px] truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>
            {p.matchedOn}
          </span>
        </div>
      </div>
      <span className="mt-[13px] flex">
        <OptionsMenu
          label="Conversation options"
          rows={[
            { label: 'View profile', glyph: ViewIcon, onSelect: () => openProfile?.({ avatar: p.avatar, name: p.name }) },
            {
              label: muted ? 'Unmute conversation' : 'Mute conversation',
              glyph: MuteIcon,
              onSelect: () => {
                setMuted((m) => !m);
                toast(muted ? `${p.name.split(' ')[0]}’s messages notify you again.` : `Muted. ${p.name.split(' ')[0]}’s messages won’t notify you.`);
              },
            },
            {
              label: 'Mark as unread',
              glyph: Mail01Icon,
              onSelect: () => {
                onLeave?.();
              },
            },
            {
              label: 'Delete conversation',
              glyph: Delete02Icon,
              danger: true,
              onSelect: () => toast('Conversations can’t be deleted in the demo.'),
            },
          ]}
        />
      </span>
    </div>
  );
}

/** `messages-area` 1145:10394 — the thread. Entries sit at a 20 gap in a 20
 *  gutter; an `automated` run stacks its bubbles at 6 under one mark. */
function ChatThread({
  entries,
  onSuggest,
}: {
  entries: ChatEntry[];
  /** A suggestion chip drops its text into the reply field rather than sending
   *  it, which is what the prototype's own flow does. */
  onSuggest?: (text: string) => void;
}) {
  const partner = CONVERSATIONS[0];
  return (
    <div className="flex w-full flex-col gap-[16px] px-[20px] pt-[20px]" data-node="1145:10394">
      {entries.map((e, i) => {
        if (e.kind === 'date') {
          return (
            <p
              key={i}
              className={'w-full text-center text-[var(--text-default-placeholder)] ' + TITLE_6}
              data-node="1145:10395"
            >
              {e.label}
            </p>
          );
        }
        if (e.kind === 'status') {
          return (
            <div key={i} data-node="1163:16220" className="flex w-full">
              <Bubble text={e.text} tone="status" />
            </div>
          );
        }
        if (e.kind === 'automated') {
          return (
            <div key={i} className="flex w-full flex-col gap-[6px]" data-node="1163:15996">
              {e.text.map((t, j) => (
                <Bubble key={j} text={t} tone="in" />
              ))}
              <MessageMeta side="in" time={e.time} mark={<ReletheMark />} />
            </div>
          );
        }
        const out = e.kind === 'out';
        return (
          <div
            key={i}
            className={'flex w-full flex-col gap-[6px] ' + (out ? 'pl-[36px]' : '')}
            data-node={out ? '1163:16179' : '1163:16126'}
          >
            <Bubble text={e.text} tone={out ? 'out' : 'in'} />
            <MessageMeta
              side={e.kind}
              time={e.time}
              mark={
                out ? (
                  <Avatar name="elena-voss" person="Elena Voss" size="xs" />
                ) : (
                  <Avatar name={partner.avatar} person={partner.name} size="xs" />
                )
              }
            />
          </div>
        );
      })}

      {/* `message-suggestions` 1163:16885 — 52 tall: two 32 Chips at y=10, so
          the row's own 10 is what separates the last bubble from the field.

          THE CHIPS ARE `Size=md`, NOT THE COMPONENT'S DEFAULT `sm`. 1163:17187
          is 160x32 and 1163:17199 is 164x32; `sm` draws 24 and takes the type
          down to Body 5A with it. This is the axis-default trap again. */}
      <div className="flex w-full flex-wrap gap-[8px] py-[10px]" data-node="1163:16885">
        {SUGGESTIONS.map((s) => (
          <Chip key={s} size="md" onClick={onSuggest ? () => onSuggest(s) : undefined}>
            {s}
          </Chip>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ right column

/** `main-content` 1163:15576 — who you are talking to. Four sections split by
 *  real 1px `Divider` frames: 286 + 178 + 100 + 100 and three rules = 667. */
function PartnerPanel() {
  const p = CHAT_PARTNER;
  const RULE = 'border-b border-[var(--border-neutral-default)]';
  return (
    <div className={CARD + ' self-start'} data-node="1163:15576">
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

export function MessagesView({ empty = false }: { empty?: boolean }) {
  const [tab, setTab] = useState<string>('ALL');
  // -1 is `messages / default`: a list with nothing selected. The frame opens
  // on it, so the prototype does too, and picking a row opens the thread.
  const [open, setOpen] = useState(-1);
  const [sent, setSent] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState('');

  /* MARK ALL AS READ clears the dots; MARK AS UNREAD closes the thread and
     puts its dot back (audit item 19). */
  const [readAll, setReadAll] = useState(false);
  const [unread, setUnread] = useState<string[]>([]);
  const list = empty
    ? []
    : CONVERSATIONS.map((c) => ({ ...c, unread: unread.includes(c.name) || (!readAll && c.unread) }));
  const showThread = !empty && open >= 0;

  /**
   * NEW CHAT — the blue button the empty column is missing.
   *
   * `empty-state-content` 1163:18786 draws it and the build left it off, which
   * made the one screen in the product whose entire job is "pick someone or
   * start one" offer no way to start one. It is `Button` at `Style=with-icon`
   * carrying `plus-sign`, which `EmptyState` now passes through.
   *
   * WHAT IT DOES, since there is no compose-a-new-thread frame to open: it
   * puts the caret in the conversations search, because starting a chat on
   * Relethe is finding the person. The panel's own `New chat` badge button in
   * the header had no handler either, so both now do the same thing — one
   * action, two places, which is what they looked like already.
   */
  const searchRef = useRef<HTMLInputElement>(null);
  const newChat = () => {
    setOpen(-1);
    searchRef.current?.focus();
  };

  return (
    <div
      className={
        'grid w-full items-start gap-[20px] max-[1180px]:grid-cols-[minmax(0,1fr)] ' +
        (showThread
          ? 'grid-cols-[320px_minmax(0,1fr)_320px]'
          : 'grid-cols-[320px_minmax(0,1fr)]')
      }
      data-node="1128:13808"
    >
      <ConversationsPanel
        conversations={list}
        active={open}
        onPick={setOpen}
        tab={tab}
        onTab={setTab}
        searchRef={searchRef}
        onNewChat={newChat}
        onReadAll={() => {
          setReadAll(true);
          setUnread([]);
        }}
      />

      <div className={CARD} data-node="1145:10351">
        {showThread ? (
          <>
            <ChatHeader
              onLeave={() => {
                setUnread((u) => [...u, CONVERSATIONS[open]?.name].filter(Boolean) as string[]);
                setOpen(-1);
              }}
            />
            <ChatThread entries={[...THREAD, ...sent]} onSuggest={setDraft} />
            <MessageField
              trailing={<FieldBadgeButton label="Schedule" glyph={Calendar02Icon} />}
              value={draft}
              onChange={setDraft}
              onSend={(text) => {
                setSent((s) => [
                  ...s,
                  {
                    kind: 'out',
                    text,
                    time: new Date().toLocaleTimeString('en-GB', {
                      hour: '2-digit', minute: '2-digit', hour12: true,
                    }).toUpperCase(),
                  },
                ]);
                setDraft('');
              }}
            />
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
            glyph={PlusSignIcon}
            onAction={newChat}
          />
        )}
      </div>

      {showThread && <PartnerPanel />}
    </div>
  );
}
