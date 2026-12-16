import { useState } from 'react';
import type { Glyph } from '../ds/Icon';
import {
  SaveButton, SettingRow, SettingsBanner, SettingsBar, SettingsBlock,
  SettingsList, SwitchButton, TagSelection, BODY_6B,
} from '../ds';
import {
  Agreement01Icon, IncognitoIcon, Location09Icon, PlusSignIcon,
  Timer01Icon, Video02Icon, VoiceIcon,
} from '../../assets/system-icons';

/**
 * SETTINGS / AVAILABILITY — `settings / availability` 1313:44097.
 *
 * THE ONE SETTINGS PAGE THAT IS NOT THE 424 SHELL. It is 764 wide with no
 * right sidebar, which is not a special case in the layout: `AppShell`'s grid
 * is `24 + 248 + 20 + <main> + 24` inside 1080 when there is no aside, and
 * that leaves exactly 764. `SettingsAside` already returns null here because
 * the file gives this frame neither a card nor a tip, so the column widens on
 * its own.
 *
 *     top-stack      764x597    one card
 *       modal-bar          64   "Availability" and a disabled SAVE
 *       MEETING TIMES     390   a banner over six Day Selections, and a rule
 *       MEETING PREFS     143   two Tag Selections, no rule
 *     (gap)                20
 *     bottom-stack   764x250    two 372 cards on a 20 gap
 *       MEETING FORMAT          three 64 rows
 *       MATCHING STATUS         three 64 rows
 *
 *     main-content   764x867 = 597 + 20 + 250
 *
 * THE TWO GRIDS ARE 360 + 12 + 360 = 732, which is the block's inner width,
 * and the day rows sit at y=0, 95 and 190 — an 83 box on a 12 gap. The second
 * `compact-items-container` is the same 12, so both are plain two-column grids
 * rather than the bordered box the name usually means in this kit. The name is
 * reused in Figma for any stack; what makes a box is a border, and these have
 * none.
 *
 * THE LABEL GAP IS 12 ON TOP AND 8 BELOW. `meeting-times` puts its banner at
 * y=28 under a 16 Label and `meeting-preferences` its grid at y=28, but both
 * bottom cards put their list at y=24. Same split `SettingsBlock` already
 * carries for account against security, so it is the existing `gap` prop.
 *
 * ALL SIX GLYPHS ARE THE FILE'S OWN. Five of them — `video-02`, `voice`,
 * `agreement-01`, `incognito`, `timer-01` — shipped as empty tiles for one
 * round, because the Figma MCP's call cap had taken `download_assets` away and
 * a near-enough substitute is a wrong drawing that review cannot see. They are
 * in the library now, exported by hand from the same nodes; see the `file`
 * route in scripts/import-figma-icons.mjs. `location-09` was in the library
 * all along.
 */

/** `Day Selection` 1317:46147 and its five siblings, in file order. The frame
 *  draws Tuesday through Sunday — MONDAY IS NOT THERE, which is the file's
 *  choice and not a truncation: six boxes, six days, and the count beside the
 *  Label reads 0/5 in the frame because nothing is picked; the
 *  prototype opens on Elena's week (ELENA_TIMES below) and reads 5/5. */
const DAYS = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

/** The times a Day Selection offers. NOT IN THE FILE — the frame draws every
 *  box unset, so these are the half-hours a 30-minute meeting would sit on,
 *  declared here rather than hidden inside the component. */
const SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30',
  /* Evenings, added 2026-12-16 so the times Elena keeps on Upcoming
     (`upcomingData.ts` WEEK) can be picked here too. */
  '18:00', '18:30', '19:00', '19:30', '20:00',
] as const;

/**
 * ELENA'S WEEK, the same one `upcoming / your availability` shows (WEEK in
 * `upcomingData.ts`), so the two pages agree in a pitch (owner's direction,
 * 2026-12-16). One time per day, the first she keeps: five days, which is the
 * 5/5 cap exactly. Upcoming also lists Monday 5 PM; this frame has no Monday.
 */
const ELENA_TIMES: Record<string, string> = {
  Wednesday: '19:00',
  Thursday: '17:00',
  Friday: '18:00',
  Saturday: '11:00',
  Sunday: '11:00',
};

/** The two `Tag Selection`s, each drawn with its value already chosen as a
 *  chip. Only the chosen one is in the file; the rest are the obvious
 *  siblings of the setting, the same way `settings / preferences` declares
 *  its two pickers. */
const FREQUENCIES = ['Every week', 'Every two weeks', 'Every month'] as const;
const LENGTHS = ['15 mins', '30 mins', '45 mins', '60 mins'] as const;

type Row = { title: string; sub: string; on: boolean; glyph: Glyph };

/** `Compact Item` x3 in the left card. The sub-lines are reproduced with the
 *  file's own punctuation. */
const FORMAT: Row[] = [
  { title: 'Video call', sub: 'Connect face-to-face over video.', on: true, glyph: Video02Icon },
  {
    title: 'Voice call',
    sub: 'Connect through an audio-only call.',
    on: false,
    glyph: VoiceIcon,
  },
  { title: 'In-person', sub: 'Meet face-to-face in person.', on: true, glyph: Agreement01Icon },
];

/** The right card. TWO OF THESE SUB-LINES HAVE NO FULL STOP — "Only meet
 *  people within your location" and "Stay anonymous before intro" — where the
 *  third does. Checked against the 3x export rather than tidied, because a
 *  copy pass is the designer's to make. */
const STATUS: Row[] = [
  {
    title: 'Meet local matches only',
    sub: 'Only meet people within your location',
    on: false,
    glyph: Location09Icon,
  },
  { title: 'Go private', sub: 'Stay anonymous before intro', on: true, glyph: IncognitoIcon },
  {
    title: 'Pause meetings',
    sub: 'Take a break from introductions.',
    on: false,
    glyph: Timer01Icon,
  },
];

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

/** One of the two `availability-details` cards — 372 wide, a Label over three
 *  64 rows on an 8 gap, and no rule under the block. */
function DetailCard({
  label,
  rows,
  state,
  onToggle,
}: {
  label: string;
  rows: Row[];
  state: boolean[];
  onToggle: (i: number, v: boolean) => void;
}) {
  return (
    <div className={CARD}>
      <SettingsBlock label={label} gap={8} last>
        <SettingsList>
          {rows.map((row, i) => (
            <SettingRow
              key={row.title}
              glyph={row.glyph}
              tile={40}
              title={row.title}
              sub={row.sub}
              last={i === rows.length - 1}
              trailing={
                <SwitchButton
                  on={state[i]}
                  size="xs"
                  label={row.title}
                  onChange={(v) => onToggle(i, v)}
                />
              }
            />
          ))}
        </SettingsList>
      </SettingsBlock>
    </div>
  );
}

export function AvailabilitySettingsView() {
  const [times, setTimes] = useState<Record<string, string>>(ELENA_TIMES);
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [frequency, setFrequency] = useState('Every week');
  const [length, setLength] = useState('30 mins');
  const [openPref, setOpenPref] = useState<'frequency' | 'length' | null>(null);
  const [format, setFormat] = useState(FORMAT.map((r) => r.on));
  const [status, setStatus] = useState(STATUS.map((r) => r.on));

  /** The count beside MEETING TIMES is DERIVED, like every other number in the
   *  redesign. The frame says 0/5 with nothing picked; picking a time moves it. */
  const picked = Object.values(times).filter(Boolean).length;

  return (
    <div className="flex w-full flex-col gap-[20px]">
      <div className={CARD}>
        <SettingsBar title="Availability" action={<SaveButton />} />

        <SettingsBlock
          label="meeting times"
          trailing={
            <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6B}>
              {picked}/5 weekly slots
            </span>
          }
        >
          <SettingsBanner
            parts={[
              'Your times are in ',
              { link: 'EST.' },
              ' Each meeting is ',
              { link: length },
              ' long.',
            ]}
          />
          <div className="grid w-full grid-cols-2 gap-[12px]">
            {DAYS.map((day) => (
              <TagSelection
                key={day}
                title={day}
                glyph={PlusSignIcon}
                placeholder="Select a time"
                value={times[day]}
                options={SLOTS}
                open={openDay === day}
                onToggle={() => setOpenDay((d) => (d === day ? null : day))}
                onPick={(v) => {
                  setTimes((t) => ({ ...t, [day]: v }));
                  setOpenDay(null);
                }}
              />
            ))}
          </div>
        </SettingsBlock>

        <SettingsBlock label="meeting preferences" last>
          <div className="grid w-full grid-cols-2 gap-[12px]">
            <TagSelection
              title="Meetings frequency"
              placeholder="Select a frequency"
              chip={frequency}
              options={FREQUENCIES}
              open={openPref === 'frequency'}
              onToggle={() => setOpenPref((p) => (p === 'frequency' ? null : 'frequency'))}
              onPick={(v) => {
                setFrequency(v);
                setOpenPref(null);
              }}
            />
            <TagSelection
              title="Meeting length"
              placeholder="Select a length"
              chip={length}
              options={LENGTHS}
              open={openPref === 'length'}
              onToggle={() => setOpenPref((p) => (p === 'length' ? null : 'length'))}
              onPick={(v) => {
                setLength(v);
                setOpenPref(null);
              }}
            />
          </div>
        </SettingsBlock>
      </div>

      {/* `bottom-stack` 1317:46438 — 372 + 20 + 372 = 764. */}
      <div className="grid w-full grid-cols-2 gap-[20px]">
        <DetailCard
          label="meeting format"
          rows={FORMAT}
          state={format}
          onToggle={(i, v) => setFormat((s) => s.map((x, j) => (j === i ? v : x)))}
        />
        <DetailCard
          label="matching status"
          rows={STATUS}
          state={status}
          onToggle={(i, v) => setStatus((s) => s.map((x, j) => (j === i ? v : x)))}
        />
      </div>
    </div>
  );
}

