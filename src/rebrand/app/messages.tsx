import { useState } from 'react';
import {
  Avatar, AvatarStack, BadgeButton, BadgeIcon, Chip, EmptyState,
  FieldBadgeButton, Icon, SearchBar, TabBar, Tag, ToggleButton, VerifiedBadge,
  BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_4B, TITLE_6,
} from '../ds';
import {
  Calendar02Icon, MessageAdd01Icon, MoreHorizontalCircle01Icon,
} from '../../assets/system_icons';
import { Brandmark } from '../brand';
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
  active, onPick, tab, onTab,
}: {
  active: number;
  onPick: (i: number) => void;
  tab: string;
  onTab: (t: string) => void;
}) {
  const list = tab === 'UNREAD' ? CONVERSATIONS.filter((c) => c.unread) : CONVERSATIONS;
  return (
    <div className={CARD + ' self-stretch'} data-node="1145:10159">
      <div
        className="flex w-full flex-col border-b border-[var(--border-neutral-default)]"
        data-node="1145:10160"
      >
        <div className="flex w-full items-center justify-between p-[16px]" data-node="1128:15115">
          <h1 className={'text-[var(--text-default-heading)] ' + TITLE_2}>Messages</h1>
          <button
            type="button"
            aria-label="Message options"
            className="flex shrink-0 text-[var(--icons-neutral-default)]"
          >
            <Icon as={MoreHorizontalCircle01Icon} size={16} />
          </button>
        </div>

        {/* 128 = 16 + 40 + 16 + 40 + 16. */}
        <div className="flex w-full flex-col gap-[16px] p-[16px]" data-node="1128:15164">
          <SearchBar ring />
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
            <BadgeButton label="New chat" glyph={MessageAdd01Icon} tone="outline" />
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

/**
 * `bubble` 1163:16129 / 1163:16182 / `status-bubble` 1163:16220.
 *
 * `px-14 py-12` on Body 4A, so one line is 44 and two are 64. THE TAIL IS A
 * CORNER, not a pointer: three corners are 12 and the fourth marks the
 * speaker. Incoming and the green status bubble square off the BOTTOM LEFT to
 * 4; outgoing squares the BOTTOM RIGHT, and the file sets that one to 0 rather
 * than 4, which is the asymmetry the component reproduces rather than tidies.
 */
const BUBBLE = 'w-full px-[14px] py-[12px] text-[var(--text-default-body)] ' + BODY_4A;

const BUBBLE_TONE = {
  in: 'bg-[var(--surface-neutral-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  out: 'bg-[var(--surface-primary-subtle)] rounded-bl-[12px] rounded-tl-[12px] rounded-tr-[12px]',
  status: 'bg-[var(--surface-success-subtle)] rounded-bl-[4px] rounded-br-[12px] rounded-tl-[12px] rounded-tr-[12px]',
} as const;

/**
 * A bubble, with the file's PARAGRAPH SPACING on it.
 *
 * `whitespace-pre-line` was wrong and the frame caught it. 1163:16163 is 108
 * for a four-line text block: 12 + 84 + 12. Four lines of Body 4A are 80, not
 * 84, and the missing 4 is `paragraphSpacing` on the one bubble in the thread
 * that contains a line break. A pre-line break is a line break with no
 * paragraph gap, so it came out 104 and dragged every entry below it 4 up.
 *
 * So a break opens a new paragraph here rather than a new line, and the gap is
 * 4. Single-paragraph bubbles are unaffected, which is why bubbles 1, 3 and 4
 * measured right all along.
 */
function Bubble({ text, tone }: { text: string; tone: keyof typeof BUBBLE_TONE }) {
  const paras = text.split('\n');
  return (
    <div className={BUBBLE + ' flex flex-col gap-[4px] ' + BUBBLE_TONE[tone]}>
      {paras.map((t, i) => (
        <p key={i}>{t}</p>
      ))}
    </div>
  );
}

/** `meta-data` — a 20 mark and the time at a 4 gap, Body 6 in the placeholder
 *  ink. Incoming reads mark-then-time; outgoing reads time-then-mark. */
function MsgMeta({ side, time, who }: { side: 'in' | 'out'; time: string; who: 'relethe' | Conversation | 'me' }) {
  const mark =
    who === 'relethe' ? (
      <span className="flex size-[20px] shrink-0 items-center justify-center text-[var(--icons-primary-default)]">
        <Brandmark size={20} />
      </span>
    ) : who === 'me' ? (
      <Avatar name="elena-voss" person="Elena Voss" size="xs" />
    ) : (
      <Avatar name={who.avatar} person={who.name} size="xs" />
    );
  const stamp = (
    <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>{time}</span>
  );
  return (
    <span
      className={'flex items-center gap-[4px] ' + (side === 'out' ? 'justify-end' : '')}
      data-node="1163:16040"
    >
      {side === 'in' ? <>{mark}{stamp}</> : <>{stamp}{mark}</>}
    </span>
  );
}

/** `chat-header` 1163:14596 — 62 tall: a 40 avatar at y=10 beside a two-line
 *  block, and `more-options` on the right. */
function ChatHeader() {
  const p = CHAT_PARTNER;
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
      <button
        type="button"
        aria-label="Conversation options"
        className="mt-[13px] flex shrink-0 text-[var(--icons-neutral-default)]"
      >
        <Icon as={MoreHorizontalCircle01Icon} size={16} />
      </button>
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
              <MsgMeta side="in" time={e.time} who="relethe" />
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
            <MsgMeta side={e.kind} time={e.time} who={out ? 'me' : partner} />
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

/** `message-input-wrap` 1145:10418 — 88 tall: a 48 `Field Buttoned` in a 20
 *  gutter. Its trailing control is the same `FieldBadgeButton` the settings
 *  fields place: `p-4` round on a 12 glyph. */
function MessageInput({
  value,
  onChange,
  onSend,
}: {
  value: string;
  onChange: (text: string) => void;
  onSend: (text: string) => void;
}) {
  return (
    <form
      className="flex w-full p-[20px]"
      data-node="1145:10418"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSend(value.trim());
      }}
    >
      <div
        /* 48 = 8 + 6 + 20 + 6 + 8, and the 1px `border/neutral/default` is
           INSIDE that. A real border put the field at 50 and the wrap at 90
           against the frame's 88. */
        className="flex w-full items-center gap-[8px] rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] px-[16px] py-[8px] shadow-[inset_0_0_0_1px_var(--border-neutral-default)]"
        data-node="1163:16243"
      >
        <input
          value={value}
          onChange={(e) => onChange(e.currentTarget.value)}
          placeholder="Start typing..."
          aria-label="Message"
          className={
            'min-w-0 flex-1 bg-transparent py-[6px] text-[var(--text-default-body)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
          }
        />
        <FieldBadgeButton label="Schedule" glyph={Calendar02Icon} />
      </div>
    </form>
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

  const list = empty ? [] : CONVERSATIONS;
  const showThread = !empty && open >= 0;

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
        active={open}
        onPick={setOpen}
        tab={tab}
        onTab={setTab}
      />

      <div className={CARD} data-node="1145:10351">
        {showThread ? (
          <>
            <ChatHeader />
            <ChatThread entries={[...THREAD, ...sent]} onSuggest={setDraft} />
            <MessageInput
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
          /* `empty-state-content` 1163:18749 / 1163:18786. The frame's mark is
             a spirograph that is not in `spot-illustrations` yet, so this uses
             `empty` — the open box, which is the same kind of nothing: the
             page works and it is the reader's move. */
          <EmptyState
            kind="empty"
            title={list.length === 0 ? 'Nothing to see yet' : 'Start Conversation'}
            body={
              list.length === 0
                ? 'Start a fireside conversation with someone. Or turn on matches to get the convo automatically rolling.'
                : 'Choose from your existing conversations, or start a new one.'
            }
          />
        )}
      </div>

      {showThread && <PartnerPanel />}
    </div>
  );
}
