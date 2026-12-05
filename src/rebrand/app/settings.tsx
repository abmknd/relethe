import type { ReactNode } from 'react';
import {
  Button, FieldBadgeButton, FieldChip, IllustratedCard, Label, Panel,
  PillButton, SaveButton, SettingRow, SettingsBar, SettingsBlock,
  SettingsField, SettingsList, SwitchButton, TabBar, ToggleButton, BODY_4A,
} from '../ds';
import {
  SETTINGS_CARDS, SETTINGS_NODE, SETTINGS_TABS, SETTINGS_TIPS,
  type SettingsTab, type TipPart,
} from './settingsData';
import cityLights from '../assets/app/networked-city-lights.webp';
import { NotificationsSettingsView } from './notifications';
import {
  AppleIcon, ArrowDown01SharpIcon, Calendar04Icon, Delete02Icon, Edit02Icon,
  GoogleIcon, HourglassIcon, LaptopIcon, LockedIcon, SmartPhone01Icon, Tag01Icon,
  ZapIcon,
} from '../../assets/system_icons';

/**
 * SETTINGS — `settings / account` 1256:21675 and its four 424-wide siblings.
 *
 * One shell, filled differently. See `ds/Settings.tsx` for why the shell is a
 * component and the pages are mostly data.
 *
 * `settings / availability` 1313:44097 is NOT here. It is 764 wide, with a
 * `top-stack` over a two-column `bottom-stack`, and places `Day Selection` and
 * `Tag Selection` components nothing else in the app uses. It is its own page
 * and is still unbuilt.
 */

const CARD = 'flex w-full flex-col overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

function SettingsShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={CARD}>
      <SettingsBar title={title} action={<SaveButton />} />
      {children}
    </div>
  );
}

/**
 * The right column every settings frame shares: an illustrated card over a
 * `related-settings` panel of `signal-banner` tips.
 *
 * `Recommendations` is a `header-row` with a `Button` 71x20 rather than the
 * usual `Button Text` "See all" — the Button Text instance is there and
 * `hidden`. So `action` takes a node.
 *
 * AND IT IS NOT A PILL. `Button` 1334:38689 (and 1334:38414 on the
 * notifications aside, which is the same drawing) is
 * `Type=xs-fill-subtle, Style=straight, Case=cap`: a 4-radius, 20-tall,
 * `px-6 py-2` box holding a 16px `zap` and the word APPLY. A `PillButton`
 * stood in for it, which is `px-12 py-8` and 32 tall — that is the whole 12px
 * by which `related-settings` ran 240 against the frame's 228, on all five
 * settings pages at once.
 */
/**
 * THE BANNER IMAGE AND ITS CROP ARE THE SAME ON ALL FIVE.
 * `networked_city_lights 1` as a 320 square at `left:-0.24 top:-90.433`
 * inside a 140 band: 320/140 = 228.571% tall, -90.433/140 = -64.595%.
 */
const CARD_ART_CROP = { height: '228.571%', top: '-64.595%' };

/** One `signal-banner`, with the setting names in blue. */
function Tip({ parts }: { parts: TipPart[] }) {
  return (
    <p
      className={
        'w-full rounded-[8px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px] ' +
        'text-[var(--text-default-heading)] ' + BODY_4A
      }
    >
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          part
        ) : (
          <span key={i} className="text-[var(--text-default-highlight-blue)]">{part.link}</span>
        ),
      )}
    </p>
  );
}

export function SettingsAside({ tab }: { tab: SettingsTab }) {
  const card = SETTINGS_CARDS[tab];
  const tips = SETTINGS_TIPS[tab];

  // `settings / availability` 1313:44097 has no right sidebar. Rendering the
  // shared one under its name was inventing a column the file does not draw.
  if (!card && tips.length === 0) return null;

  return (
    <aside className="flex w-[320px] flex-col gap-[20px] max-[1000px]:w-auto" data-node="1334:38676">
      {card && (
        <IllustratedCard
          variant="light"
          surface="neutral"
          title={card.title}
          /* NOT `LEARN MORE`. None of the five has an `actions-row` at all,
             and the 16 gap plus the 32 button is what had every one of them
             rendering 316 against 268. */
          action={null}
          art={cityLights}
          artCrop={CARD_ART_CROP}
          body={
            <>
              <span className="text-[var(--text-default-highlight-blue)]">{card.lead}</span>
              {card.rest}
            </>
          }
        />
      )}
      <Panel
        title="Recommendations"
        action={<Button size="xs" style="straight" tone="subtle" glyph={ZapIcon}>Apply</Button>}
        pad={0}
      >
        {/* `bar-content` 1330:38122 is 176 around a 140 list at y=16, so the
            bottom gutter is 20 and the top is 16. Not a uniform p-16. */}
        <div className="flex flex-col gap-[12px] px-[16px] pb-[20px] pt-[16px]">
          {tips.map((parts, i) => (
            <Tip key={i} parts={parts} />
          ))}
        </div>
      </Panel>
    </aside>
  );
}

// ------------------------------------------------------------------ account

/**
 * `settings / account` 1256:21675 — 918 tall.
 *
 *     modal-bar            64
 *     five Text Inputs    457
 *     connected accounts  227
 *     delete account      170
 */
export function AccountSettingsView() {
  return (
    <SettingsShell title="Account Settings">
      {/* `input` 1291:28364 — 457: five 72 fields on a 16 gap, `p-16`, and the
          hairline. NOT the Label-over-list shape the other blocks use, so this
          one is laid out directly rather than through `SettingsBlock`. The rule
          is a border for the reason given there: 16 + 424 + 16 + 1 = 457. */}
      <div className="flex w-full flex-col items-start gap-[16px] border-b border-[var(--border-neutral-default)] p-[16px]">
        <Field label="Email address">
          <SettingsField type="email" placeholder="name@address.com" />
        </Field>
        <Field label="Password">
          <SettingsField
            type="password"
            placeholder="********"
            action={<FieldBadgeButton glyph={Edit02Icon} label="Change password" />}
          />
        </Field>
        <Field label="Birthday">
          <SettingsField placeholder="01/01/1900" iconRight={ArrowDown01SharpIcon} />
        </Field>
        <Field label="Location">
          {/* `Flags` 1296:30315 at `Property 1=GB` puts a 24x16 flag in the
              `lead` slot. It is an exported image, not a library icon, and the
              flag set is not in the repo — so the slot is left empty rather
              than filled with a glyph drawn to stand in for it. */}
          <SettingsField placeholder="London" iconRight={ArrowDown01SharpIcon} />
        </Field>
        <Field label="Languages">
          {/* `Chips` 1297:35909 — a wrapping 10-gap row in a `tight` field.
              Both chips fit one 24-tall line at 392, which is what makes this
              field 48 like its siblings; the file's hand-set 44 on the Chips
              frame is ignored, as `FieldChip` explains. */}
          <SettingsField tight>
            <div className="flex min-w-0 flex-1 flex-wrap content-start items-start gap-[10px]" data-node="1297:35909">
              <FieldChip onRemove={() => {}}>English</FieldChip>
              <FieldChip onRemove={() => {}}>French</FieldChip>
            </div>
          </SettingsField>
        </Field>
      </div>

      <SettingsBlock label="Connected accounts" help="" gap={8}>
        <SettingsList>
          <SettingRow
            glyph={Calendar04Icon}
            title="Google Calendar"
            trailing={<PillButton tone="success">Connected</PillButton>}
          />
          <SettingRow glyph={AppleIcon} title="Apple" trailing={<PillButton tone="primary">Connect</PillButton>} />
          <SettingRow
            glyph={GoogleIcon}
            title="Google"
            trailing={<PillButton tone="success">Connected</PillButton>}
            last
          />
        </SettingsList>
      </SettingsBlock>

      <SettingsBlock label="Delete account" help="" gap={8} last>
        <SettingsList>
          <SettingRow
            glyph={HourglassIcon}
            title="Deactivate account"
            trailing={<PillButton tone="danger">Deactivate</PillButton>}
          />
          <SettingRow
            glyph={Delete02Icon}
            title="Delete account"
            trailing={<PillButton tone="danger">Delete</PillButton>}
            last
          />
        </SettingsList>
      </SettingsBlock>
    </SettingsShell>
  );
}

/** `Text Input` 1291:28365 — a caps Label over a field on an 8 gap. 72 tall:
 *  16 + 8 + 48. */
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-[8px]">
      <Label caps>{label}</Label>
      {children}
    </div>
  );
}

// ----------------------------------------------------------------- security

/** `settings / security` 1328:32805 — 446 tall, two blocks of two rows. */
export function SecuritySettingsView() {
  return (
    <SettingsShell title="Security">
      <SettingsBlock label="Two-factor authentication" help="">
        <SettingsList>
          <SettingRow
            glyph={LockedIcon}
            title="Text message"
            sub="Use your mobile phone to receive code"
            trailing={<SwitchButton on={false} size="sm" label="Text message two-factor" />}
          />
          <SettingRow
            glyph={Tag01Icon}
            title="Authentication app"
            sub="Use authentication app to receive code"
            trailing={<SwitchButton on size="sm" label="Authenticator two-factor" />}
            last
          />
        </SettingsList>
      </SettingsBlock>

      <SettingsBlock label="Active sessions" help="" last>
        <SettingsList>
          {/* The two session rows are the only settings rows with a BLUE icon
              tile, and the only ones whose sub-line carries a status colour. */}
          <SettingRow glyph={LaptopIcon} tone="blue" title="Web Browser" sub="Active" subTone="active" trailing={<SessionCheck />} />
          <SettingRow
            glyph={SmartPhone01Icon}
            tone="blue"
            title="Mobile App"
            sub="Idle"
            subTone="idle"
            trailing={<SessionCheck />}
            last
          />
        </SettingsList>
      </SettingsBlock>
    </SettingsShell>
  );
}

/** `Check` 796:3767 at `Status=disabled` — a grey square with a tick, which is
 *  how the frame draws both session rows. Not interactive there, so it is not
 *  interactive here. */
function SessionCheck() {
  return (
    <span
      aria-hidden
      className="grid size-[16px] shrink-0 place-items-center rounded-[var(--border-radius-xs)] bg-[var(--surface-disabled-deep)] text-[var(--text-neutral-heading)]"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path d="M2.5 6.2l2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/**
 * The settings surface: a tab row over whichever page is picked.
 *
 * Account and Security are built. The other four are named here so the group
 * is navigable and so an unbuilt page says which frame it is missing rather
 * than rendering something else under its name.
 */
export function SettingsView({
  tab,
  onTab,
}: {
  tab: SettingsTab;
  onTab: (t: SettingsTab) => void;
}) {
  return (
    <div className="flex w-full flex-col gap-[20px]">
      <TabBar label="Settings">
        {SETTINGS_TABS.map((t) => (
          <ToggleButton key={t} fill active={t === tab} onClick={() => onTab(t)}>
            {t}
          </ToggleButton>
        ))}
      </TabBar>
      {tab === 'Account' ? (
        <AccountSettingsView />
      ) : tab === 'Security' ? (
        <SecuritySettingsView />
      ) : tab === 'Notifications' ? (
        <NotificationsSettingsView />
      ) : (
        <SettingsShell title={tab}>
          <div className="flex w-full flex-col gap-[8px] p-[20px]">
            <p className={'text-[var(--text-default-body)] ' + BODY_4A}>
              {`settings / ${tab.toLowerCase()} is drawn in Figma and not assembled yet.`}
            </p>
            <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>{SETTINGS_NODE[tab]}</p>
          </div>
        </SettingsShell>
      )}
    </div>
  );
}

