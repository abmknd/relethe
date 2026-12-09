import type { ReactNode } from 'react';
import {
  Avatar, CountNob, Icon, NavItem, SearchBar, SettingRow, SettingsBlock,
  SettingsList, Sidebar, SwitchButton,
  BODY_3A, BODY_4A, BODY_5A, BODY_6, TITLE_2, TITLE_3, TITLE_5,
} from '../ds';
import {
  Clock03Icon, FavouriteIcon, Message02Icon, MoonIcon, Notification01Icon,
  NotificationOff01Icon, PuzzleIcon, UserGroupIcon, ZapIcon,
} from '../../assets/system_icons';
import {
  LIST_NOTE, NOTIFICATION_FILTERS, PAUSE_NOTE, QUIET_HOURS,
  type NotificationFilter, type NotificationLead, type NotificationPart,
  type NotificationRecord,
} from './notificationsData';

/**
 * NOTIFICATIONS — the page behind the header's bell.
 *
 * THERE IS NO FIGMA FRAME FOR THIS. `settings / notifications` 1323:51522 is
 * the only notification surface the file draws, and it is a preferences page,
 * so the bell used to open it — see `settingsNotifications.tsx`, which is that
 * page and is now named for what it is. A separate prototype supplied this
 * one, and what is here is that prototype re-expressed in the kit rather than
 * ported: the three columns are the app's own 248 / 424 / 320, every colour is
 * a token, every size is a step on the scale, and every glyph is a library
 * icon. `notificationsData.ts` lists what changed in the translation and why.
 *
 * ONE LIST, FILTERED BY THE RAIL, newest first. The prototype's own rule is
 * kept because it is a good one: nothing is flagged as needing you, and a row
 * either carries buttons or it does not.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';
const RULE = 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]';

/**
 * A system row's tile is `Compact Icon` 817:2103 at `Type=primary` — a 40 box,
 * `p-12` on a radius 8 — which is the same tile the Suggested flow and the
 * settings rows place. The only thing this page adds is the TINT, because a
 * notification's bucket is worth seeing before you read the line.
 */
const LEAD_TINT = {
  primary: 'bg-[var(--surface-primary-subtle)] text-[var(--icons-primary-default)]',
  secondary: 'bg-[var(--surface-secondary-subtle)] text-[var(--icons-secondary-default-hover)]',
  success: 'bg-[var(--surface-success-subtle)] text-[var(--icons-success-default)]',
  warning: 'bg-[var(--surface-warning-subtle)] text-[var(--icons-warning-default)]',
} as const;

/** A run of parts: plain text, a `{ strong }` fact, a `{ link }` destination. */
function Parts({ parts, dim }: { parts: NotificationPart[]; dim?: boolean }) {
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === 'string') return <span key={i}>{part}</span>;
        if ('link' in part) {
          return <span key={i} className="text-[var(--text-default-highlight-blue)]">{part.link}</span>;
        }
        return (
          <span
            key={i}
            className={
              /* A READ ROW STEPS BACK rather than an unread one being marked.
                 Nothing is added to say "new": the name loses its weight and
                 the tile loses its tint, so the only thing that reads as new
                 is the colour still left on the rows that are. */
              dim
                ? 'font-medium text-[var(--text-default-body)]'
                : 'font-semibold text-[var(--text-default-heading)]'
            }
          >
            {part.strong}
          </span>
        );
      })}
    </>
  );
}

/** The head of a row: an `Avatar` at `lg` when a person sent it, a
 *  `Compact Icon` when the system did. Both are 40, which is what every other
 *  row in the app leads with — the prototype's 36 was its own number. */
function Lead({ lead, dim }: { lead: NotificationLead; dim: boolean }) {
  if ('person' in lead) {
    return (
      <span className="flex shrink-0">
        <Avatar name={lead.avatar} person={lead.person} size="lg" />
      </span>
    );
  }
  return (
    <span
      className={
        'inline-flex shrink-0 items-center overflow-hidden rounded-[8px] p-[12px] ' +
        (dim
          ? 'bg-[var(--surface-neutral-subtle-hover)] text-[var(--icons-neutral-default)]'
          : LEAD_TINT[lead.tone])
      }
      data-node="817:2103"
    >
      <Icon as={lead.glyph} size={16} />
    </span>
  );
}

/**
 * One row. `p-16` with the rule INSET, so a list of them stacks without the
 * hairline growing the box — the same test the settings kit applies.
 *
 * THE UNREAD DOT SHARES THE MESSAGE'S LINE, not the row's. The meta line below
 * runs the full width, so only the message pays for the dot and a read row
 * keeps the same text measure as a new one — which is why the dot is hidden
 * rather than removed once it is spent.
 */
function NotificationRow({
  record, last, onOpen,
}: {
  record: NotificationRecord;
  last: boolean;
  onOpen: () => void;
}) {
  const dim = !record.unread;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={
        'flex w-full items-start gap-[12px] bg-[var(--surface-neutral-default)] p-[16px] text-left ' +
        'transition-colors hover:bg-[var(--surface-neutral-subtle)] ' + (last ? '' : RULE)
      }
    >
      <Lead lead={record.lead} dim={dim} />
      <span className="flex min-w-0 flex-1 flex-col gap-[6px]">
        <span className="flex w-full items-start gap-[12px]">
          <span
            className={
              'min-w-0 flex-1 ' + BODY_4A + ' ' +
              (dim ? 'text-[var(--text-default-subtle)]' : 'text-[var(--text-default-body)]')
            }
          >
            <Parts parts={record.text} dim={dim} />
          </span>
          <span
            aria-hidden
            className={
              'mt-[6px] size-[8px] shrink-0 rounded-full bg-[var(--surface-primary-default)] ' +
              (record.unread ? '' : 'invisible')
            }
          />
        </span>
        <span className="flex w-full items-center gap-[6px]">
          <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>
            {record.day}
          </span>
          <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
          <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>
            {record.when}
          </span>
          {/* The source closes the line, same size and ink as the day and the
              time. It is the third fact about the row and nothing more. */}
          <span className={'ml-auto shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6}>
            {record.from}
          </span>
        </span>
      </span>
    </button>
  );
}

/**
 * `panel-bar` — a FIXED 52 with the rule inset, the same bar the synthesizer
 * and the settings pages draw.
 *
 * THE COUNT IS A `CountNob`, NOT A NUMBER BESIDE THE TITLE. A bare 5 next to
 * a heading reads as part of the heading; the nob is the kit's own marker for
 * a count, and is what the synthesizer puts on every month, goal and tab.
 */
function PanelBar({ title, count, action }: { title: string; count?: number; action?: ReactNode }) {
  return (
    <div className={'flex h-[52px] w-full items-center gap-[8px] px-[16px] ' + RULE}>
      <h1 className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2}>{title}</h1>
      {count ? <CountNob tone="secondary">{count}</CountNob> : null}
      {action && <span className="ml-auto flex shrink-0">{action}</span>}
    </div>
  );
}

/** The footnote under a panel, over a real rule: it closes the card rather
 *  than sitting inside the list. */
function PanelNote({ parts }: { parts: NotificationPart[] }) {
  return (
    <p
      className={
        'w-full border-t border-[var(--border-neutral-default)] px-[16px] pb-[20px] pt-[16px] ' +
        'text-[var(--text-default-subtle)] ' + BODY_6
      }
    >
      <Parts parts={parts} />
    </p>
  );
}

export function NotificationsView({
  filter,
  query,
  items,
  onOpen,
  onMarkAll,
}: {
  filter: NotificationFilter;
  query: string;
  items: NotificationRecord[];
  onOpen: (id: string) => void;
  onMarkAll: () => void;
}) {
  /* The count belongs to what you are LOOKING AT. A global tally on a
     filtered pane says five when the pane shows one. */
  const inBucket = items.filter((n) => filter === 'All' || n.kind === filter);
  const unread = inBucket.filter((n) => n.unread).length;
  const shown = items.filter((n) => {
    if (filter !== 'All' && n.kind !== filter) return false;
    if (!query) return true;
    const flat =
      n.text.map((p) => (typeof p === 'string' ? p : 'link' in p ? p.link : p.strong)).join('') +
      ' ' + n.from;
    return flat.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className={CARD}>
      <PanelBar
        title={filter === 'All' ? 'Notifications' : filter}
        count={unread}
        action={
          /* The kit's bare action, not a pill. Disabled is a STATE rather than
             the control disappearing, so the bar does not reflow when the last
             unread is spent. */
          <button
            type="button"
            onClick={onMarkAll}
            disabled={unread === 0}
            className={
              'uppercase ' + TITLE_5 + ' ' +
              (unread === 0
                ? 'cursor-not-allowed text-[var(--text-default-placeholder)]'
                : 'text-[var(--text-default-highlight-blue)]')
            }
          >
            Mark all read
          </button>
        }
      />
      {shown.length === 0 ? (
        <p className={'w-full px-[20px] py-[34px] text-center text-[var(--text-default-subtle)] ' + BODY_4A}>
          Nothing here matches that.
        </p>
      ) : (
        shown.map((n, i) => (
          <NotificationRow
            key={n.id}
            record={n}
            last={i === shown.length - 1}
            onOpen={() => onOpen(n.id)}
          />
        ))
      )}
      <PanelNote parts={LIST_NOTE} />
    </div>
  );
}

// ------------------------------------------------------------ right column

export function NotificationsAside({
  query,
  onQuery,
  pauseAll,
  onPauseAll,
  quiet,
  onQuiet,
}: {
  query: string;
  onQuery: (v: string) => void;
  pauseAll: boolean;
  onPauseAll: (v: boolean) => void;
  quiet: boolean;
  onQuiet: (v: boolean) => void;
}) {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none">
      {/* `SearchBar` 907:22405 — the one the app already uses on the matches
          rail and in conversations: a 40 pill at `px-12 py-8`, ringed because
          it sits on the page's grey. Not a settings field with a glyph bolted
          on, which is what was here. */}
      <SearchBar placeholder="Search notifications" value={query} onChange={onQuery} />

      <div className={CARD}>
        <PanelBar title="Pause" />
        <SettingsBlock label="While you are heads down" gap={8} last>
          <SettingsList>
            <SettingRow
              glyph={NotificationOff01Icon}
              title="Pause everything"
              sub="Match updates still come through."
              trailing={
                <SwitchButton on={pauseAll} size="sm" label="Pause everything" onChange={onPauseAll} />
              }
            />
            <SettingRow
              glyph={MoonIcon}
              title="Quiet hours"
              sub="Hold anything that is not urgent overnight."
              trailing={<SwitchButton on={quiet} size="sm" label="Quiet hours" onChange={onQuiet} />}
              last
            />
          </SettingsList>
        </SettingsBlock>
        {/* The hours only exist while the switch above is on, so the row is
            mounted by it rather than greyed out beside it. */}
        {quiet && (
          <div className="flex w-full items-center px-[16px] pb-[16px]">
            <span
              className={
                'flex w-full items-center gap-[8px] rounded-[8px] bg-[var(--surface-neutral-subtle)] ' +
                'px-[12px] py-[11px]'
              }
            >
              <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
                <Icon as={Clock03Icon} size={16} />
              </span>
              <span className={'min-w-0 flex-1 text-[var(--text-default-subtle)] ' + BODY_5A}>
                Quiet hours
              </span>
              <span className={'shrink-0 text-[var(--text-default-heading)] ' + TITLE_5}>
                {QUIET_HOURS}
              </span>
            </span>
          </div>
        )}
        <PanelNote parts={[PAUSE_NOTE]} />
      </div>
    </aside>
  );
}

// ------------------------------------------------------------------- rail

/** Every glyph is the library's, and each is the one the rest of the app
 *  already uses for that idea: `puzzle` is the matches rail's, `user-group`
 *  the communities rail's, `message-02` the header's chat mark. */
const FILTER_ICON: Record<NotificationFilter, typeof Notification01Icon> = {
  All: Notification01Icon,
  Matching: PuzzleIcon,
  Communities: UserGroupIcon,
  Reactions: FavouriteIcon,
  Messages: Message02Icon,
  Updates: ZapIcon,
};

/**
 * NO PILLS IN THE RAIL, AND NOW NO NOB EITHER.
 *
 * The count was a `CountNob` at `secondary` — a 16 round of Yellow 700 with
 * white digits — which is the right marker for the TITLE BAR, where a number
 * beside a heading would otherwise read as part of the heading. It is the
 * wrong one for a rail, and the reason is that it says the same loud thing on
 * all six rows: six yellow coins down the left edge is six alarms, and the
 * rail is a filter, not an inbox.
 *
 * So the number is the number. No fill, no padding, no box — and no ink of
 * its own either: it INHERITS the row's, which is `text/default/highlight-
 * blue` on the selected row and `text/default/body` on the rest. That is the
 * same pair the glyph and the label already resolve, so a row reads as one
 * piece of type rather than a label with a badge stuck to it, and the
 * selected row's count goes blue with everything else in it for free.
 *
 * It takes the row's own type too — Title 3 selected, Body 3A at rest — which
 * is `Nav Item` at `lg`. A count set at a second size would be a third thing
 * in a two-thing row.
 *
 * The title bar's `CountNob` is untouched. Two different jobs, two markers.
 */
export function NotificationsRail({
  filter,
  onFilter,
  items,
}: {
  filter: NotificationFilter;
  onFilter: (f: NotificationFilter) => void;
  items: NotificationRecord[];
}) {
  return (
    <Sidebar>
      {NOTIFICATION_FILTERS.map((f) => {
        const unread = items.filter((n) => (f === 'All' || n.kind === f) && n.unread).length;
        return (
          <NavItem
            key={f}
            label={f}
            glyph={FILTER_ICON[f]}
            selected={f === filter}
            size="lg"
            onClick={() => onFilter(f)}
            /* A row with nothing unread still carries nothing: an inventory
               number on all six rows makes all six look like work. NO DIVIDER
               and no settings row either — `Sidebar` 907:22811 is a flat list
               of `Nav Item`, and the three the file draws have neither. */
            trailing={
              unread > 0 ? (
                <span
                  aria-hidden
                  className={
                    'shrink-0 tabular-nums ' + (f === filter ? TITLE_3 : BODY_3A)
                  }
                >
                  {unread}
                </span>
              ) : undefined
            }
          />
        );
      })}
    </Sidebar>
  );
}
