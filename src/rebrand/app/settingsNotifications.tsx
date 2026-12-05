import { useState } from 'react';
import { Check, CompactItem, SettingsBar, SettingsBlock, SettingsList } from '../ds';
import { BODY_4A } from '../ds/type';
import { NOTIFICATION_GROUPS } from './settingsNotificationsData';

/**
 * SETTINGS / NOTIFICATIONS — `settings / notifications` 1323:51522.
 *
 * THE PAGE THE BRIEF ASKED FOR. There is no standalone notifications screen
 * anywhere in the file — no `home / notifications`, no inbox, no popover — so
 * this is the only notification surface drawn, and the header's bell routes
 * here rather than to a page that does not exist.
 *
 * Four groups, each a Label over a bordered list of toggle rows and a red
 * "Turn off all" field:
 *
 *     modal-bar                     424x64     16 + a 32 SAVE + 16
 *     Engagements    (4 rows)       424x379
 *     Messaging      (2 rows)       424x251
 *     match updates  (3 rows)       424x315
 *     Community      (3 rows)       424x315
 *     main-content                  424x1324
 *
 * Each block is 16 + 16 + 12 + (64n + 2) + 12 + 48 + 16 + 1, where the +2 is
 * the container's own border and the +1 is the block's bottom rule.
 *
 * TWO COMPONENT DEFAULTS WERE WRONG AGAIN, and both were invisible to a
 * metadata dump because they live inside instances:
 *
 *   - `Compact Icon` here is the GREY tile: `surface/neutral/subtle-hover`
 *     with `p-8` on a radius 4, a 32 box. The component's default is Blue 50
 *     with `p-12` on a radius 8, which is 40 — so the rows would have run
 *     8 tall each and the page 96 long.
 *
 *   - The trailing `Check` is a SQUARE. `CompactItem` hard-coded a circle,
 *     which is a radio: it tells the reader they can only have one kind of
 *     notification on. Every row here is an independent toggle.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

/**
 * TURN OFF ALL — `Fields` 1328:34126, the red field that closes every group.
 *
 * `Field Buttoned` on the error ramp and it is NOT a button: the control is a
 * 16 unchecked Check, so turning a group off is a toggle you can turn back on
 * rather than an action you fire.
 *
 *     8 + 4 + 2 + 20 + 2 + 4 + 8 = 48
 *
 * The 1px edge is `surface/error/subtle-hover` — a SURFACE token used as a
 * stroke, which is the file's own and is named here as the file names it. It
 * is inside the 48, so an inset ring rather than a border.
 */
function TurnOffAll({ on, onToggle, label }: { on: boolean; onToggle: (v: boolean) => void; label: string }) {
  return (
    <div className="flex w-full items-start" data-node="1328:34126">
      <label
        className={
          'flex min-w-0 flex-1 cursor-pointer items-center gap-[8px] rounded-[var(--border-radius-md)] px-[16px] py-[8px] ' +
          'bg-[var(--surface-error-subtle)] shadow-[inset_0_0_0_1px_var(--surface-error-subtle-hover)]'
        }
      >
        <span className="flex min-w-0 flex-1 items-center py-[4px]">
          <span className={'min-w-0 flex-1 py-[2px] text-[var(--text-error-default-hover)] ' + BODY_4A}>
            Turn off all
          </span>
        </span>
        <Check
          status="error"
          checked={on}
          onChange={onToggle}
          name={`turn-off-${label}`}
        />
      </label>
    </div>
  );
}

export function NotificationsSettingsView() {
  /** Which rows are on. Keyed by group then index, so the two "Likes" rows in
   *  Engagements toggle independently despite sharing a title. */
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      NOTIFICATION_GROUPS.flatMap((g, gi) => g.rows.map((r, ri) => [`${gi}.${ri}`, r.on])),
    ),
  );

  return (
    <div className={CARD}>
      <SettingsBar title="Notification" action={<SaveBar />} />
      {NOTIFICATION_GROUPS.map((group, gi) => {
        const allOff = group.rows.every((_, ri) => !on[`${gi}.${ri}`]);
        return (
          <SettingsBlock
            key={group.label}
            label={group.label}
            help=""
            /* EVERY block keeps its rule here, the last one included: the
               frame's four `input` frames are 379 + 251 + 315 + 315 = 1260
               under a 64 bar, and 1324 is what `main-content` 1328:33507
               reports. Dropping the last rule puts the page at 1323. */
            last={false}
          >
            <SettingsList>
              {group.rows.map((row, ri) => (
                <CompactItem
                  key={`${row.title}-${ri}`}
                  glyph={row.glyph}
                  tone="neutral"
                  shape="square"
                  title={row.title}
                  selected={on[`${gi}.${ri}`]}
                  last={ri === group.rows.length - 1}
                  onSelect={(v) => setOn((s) => ({ ...s, [`${gi}.${ri}`]: v }))}
                >
                  {row.sub}
                </CompactItem>
              ))}
            </SettingsList>
            <TurnOffAll
              label={group.label}
              on={allOff}
              onToggle={(v) =>
                setOn((s) => ({
                  ...s,
                  ...Object.fromEntries(group.rows.map((_, ri) => [`${gi}.${ri}`, !v])),
                }))
              }
            />
          </SettingsBlock>
        );
      })}
    </div>
  );
}

/** The `modal-bar`'s trailing control, 1328:33515 — a 70-wide Button. The
 *  Badge Button beside it in the frame is hidden. */
function SaveBar() {
  return (
    <button
      type="button"
      disabled
      className="shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-subtle-hover)] px-[16px] py-[8px] text-[14px] font-medium uppercase leading-[16px] tracking-[0px] text-[var(--text-default-placeholder)]"
    >
      Save
    </button>
  );
}
