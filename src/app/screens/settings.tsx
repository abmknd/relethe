import { useContext, useState, type ReactNode } from 'react';
import {
  AppGoContext, Button, ConfirmDialog, FieldAction, FieldChip, IllustratedCard, Label, NavItem, Panel,
  PillButton, RadioSelection, SaveButton, SettingRow, SettingsBar, SettingsBlock,
  SettingsBanner, SettingsField, SettingsList, Sidebar, SwitchButton, TagSelection, BODY_4A, blueUpdateToast, 
} from '../ds';
import {
  SETTINGS_CARDS, SETTINGS_TABS, SETTINGS_TIPS,
  type SettingsTab, type TipPart,
} from './settingsData';
import { applyNow, applyTips, saveSettings, SettingsBack, useSettings } from './settingsStore';
import { DeleteAccountDialog, PasswordDialog } from './accountDialogs';
import cityLights from '../../assets/app/networked-city-lights.webp';
import { AvailabilitySettingsView } from './settingsAvailability';
import { NotificationsSettingsView } from './settingsNotifications';
import {
  AppleIcon, ArrowDown01SharpIcon, Calendar04Icon, CalendarSetting02Icon,
  CheckmarkBadge02Icon, CustomizeIcon, Delete02Icon, Edit02Icon, GoogleIcon,
  HourglassIcon, LaptopIcon, LockedIcon, MailAtSign01Icon,
  NotificationCircleIcon, RecordIcon, SecurityIcon, SmartPhone01Icon,
  SquareLock02Icon, Tag01Icon, TelephoneIcon, TongueIcon, UserAdd01Icon,
  ViewIcon, ZapIcon,
} from '../../assets/system-icons';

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

/** SAVE wakes when the page differs from what was last saved. `onSave` is for
 *  a page that has to ask something first (Account, on a new email). */
function SettingsShell({ tab, title, onSave, children }: {
  tab: SettingsTab;
  title: string;
  onSave?: () => void;
  children: ReactNode;
}) {
  const { dirty } = useSettings(tab);
  const back = useContext(SettingsBack);
  return (
    <div className={CARD}>
      <SettingsBar title={title} onBack={back} action={<SaveButton disabled={!dirty} onClick={onSave ?? (() => saveSettings(tab))} />} />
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

/**
 * One `signal-banner`, with the setting names in blue.
 *
 * MOVED TO THE DS as `BannerInfo` when `settings / availability` placed the
 * same node 1317:46939 in a main column rather than an aside. `TipPart` and
 * `BannerPart` are the same shape, so this is a rename at the call site and
 * nothing else.
 */
const Tip = ({ parts }: { parts: TipPart[] }) => <SettingsBanner parts={parts} />;

export function SettingsAside({ tab }: { tab: SettingsTab }) {
  const card = SETTINGS_CARDS[tab];
  const tips = SETTINGS_TIPS[tab];

  // `settings / availability` 1313:44097 has no right sidebar. Rendering the
  // shared one under its name was inventing a column the file does not draw.
  if (!card && tips.length === 0) return null;

  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[20px] max-[1000px]:max-w-none" data-node="1334:38676">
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
        action={<Button size="xs" style="straight" tone="subtle" glyph={ZapIcon} onClick={() => (applyTips(tab) ? blueUpdateToast(tab === 'Account' ? 'Apple is connected.' : 'Applied. Save to keep it.') : blueUpdateToast('You’re already set up this way.'))}>Apply</Button>}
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
  const { v, saved, set } = useSettings('Account');
  const go = useContext(AppGoContext);
  const [asking, setAsking] = useState<null | 'email' | 'password' | 'deactivate' | 'delete'>(null);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const close = () => setAsking(null);
  const keep = () => saveSettings('Account');
  /** The pill at the end of a connected-account row: green asks before it
   *  disconnects, blue connects at once. */
  const pill = (name: string) =>
    v.connected.includes(name) ? (
      <PillButton tone="success" label={`Disconnect ${name}`} onClick={() => setDisconnecting(name)}>Connected</PillButton>
    ) : (
      <PillButton
        tone="primary"
        label={`Connect ${name}`}
        onClick={() => {
          applyNow('Account', { connected: [...v.connected, name] });
          blueUpdateToast(`${name} is connected.`, { undo: () => applyNow('Account', { connected: v.connected }) });
        }}
      >
        Connect
      </PillButton>
    );
  return (
    <SettingsShell
      tab="Account"
      title="Account Settings"
      onSave={() => (v.email !== saved.email ? setAsking('email') : keep())}
    >
      {asking === 'email' && (
        <PasswordDialog
          title="Confirm it’s you"
          body={`You’re changing the email you sign in with to ${v.email}. Enter your password to go on.`}
          action="CHANGE EMAIL"
          onConfirm={() => {
            close();
            keep();
          }}
          onCancel={close}
        />
      )}
      {asking === 'password' && (
        <PasswordDialog
          title="Change your password"
          body="You’ll stay signed in here. Everywhere else signs out."
          action="CHANGE PASSWORD"
          next
          onConfirm={() => {
            close();
            blueUpdateToast('Your password is changed.');
          }}
          onCancel={close}
        />
      )}
      {asking === 'deactivate' && (
        <ConfirmDialog
          open
          title="Deactivate your account?"
          body="Your profile and posts disappear, and you stop being matched. People you’ve messaged see “Relethe member” instead of your name. Sign in again whenever you like and it all comes back."
          action="DEACTIVATE"
          onConfirm={() => go?.('signed-out')}
          onCancel={close}
        />
      )}
      {asking === 'delete' && <DeleteAccountDialog onConfirm={() => go?.('signed-out')} onCancel={close} />}
      {disconnecting && (
        <ConfirmDialog
          open
          title={`Disconnect ${disconnecting}?`}
          body={
            disconnecting.includes('Calendar')
              ? 'New meetings won’t reach your calendar. The ones already in it stay.'
              : `You won’t be able to sign in with ${disconnecting} until you connect it again.`
          }
          action="DISCONNECT"
          onConfirm={() => {
            applyNow('Account', { connected: v.connected.filter((c) => c !== disconnecting) });
            setDisconnecting(null);
          }}
          onCancel={() => setDisconnecting(null)}
        />
      )}
      {/* `input` 1291:28364 — 457: five 72 fields on a 16 gap, `p-16`, and the
          hairline. NOT the Label-over-list shape the other blocks use, so this
          one is laid out directly rather than through `SettingsBlock`. The rule
          is a border for the reason given there: 16 + 424 + 16 + 1 = 457. */}
      <div className="flex w-full flex-col items-start gap-[16px] border-b border-[var(--border-neutral-default)] p-[16px]">
        <Field label="Email address">
          <SettingsField type="email" value={v.email} onChange={(email) => set({ email })} placeholder="name@address.com" />
        </Field>
        <Field label="Password">
          <SettingsField
            type="password"
            placeholder="********"
            action={<FieldAction glyph={Edit02Icon} label="Change password" onClick={() => setAsking('password')} />}
          />
        </Field>
        <Field label="Birthday">
          <SettingsField value={v.birthday} onChange={(birthday) => set({ birthday })} placeholder="01/01/1900" iconRight={ArrowDown01SharpIcon} />
        </Field>
        <Field label="Location">
          {/* `Flags` 1296:30315 at `Property 1=GB` puts a 24x16 flag in the
              `lead` slot. It is an exported image, not a library icon, and the
              flag set is not in the repo — so the slot is left empty rather
              than filled with a glyph drawn to stand in for it. */}
          <SettingsField value={v.location} onChange={(location) => set({ location })} placeholder="London" iconRight={ArrowDown01SharpIcon} />
        </Field>
        <Field label="Languages">
          {/* `Chips` 1297:35909 — a wrapping 10-gap row in a `tight` field.
              Both chips fit one 24-tall line at 392, which is what makes this
              field 48 like its siblings; the file's hand-set 44 on the Chips
              frame is ignored, as `FieldChip` explains. */}
          <SettingsField tight>
            <div className="flex min-w-0 flex-1 flex-wrap content-start items-start gap-[10px]" data-node="1297:35909">
              {v.languages.map((l) => (
                <FieldChip key={l} onRemove={() => set({ languages: v.languages.filter((x) => x !== l) })}>{l}</FieldChip>
              ))}
              <LanguageField onAdd={(l) => !v.languages.includes(l) && set({ languages: [...v.languages, l] })} />
            </div>
          </SettingsField>
        </Field>
      </div>

      <SettingsBlock label="Connected accounts" help="" gap={8}>
        <SettingsList>
          <SettingRow
            glyph={Calendar04Icon}
            title="Google Calendar"
            trailing={pill('Google Calendar')}
          />
          <SettingRow glyph={AppleIcon} title="Apple" trailing={pill('Apple')} />
          <SettingRow
            glyph={GoogleIcon}
            title="Google"
            trailing={pill('Google')}
            last
          />
        </SettingsList>
      </SettingsBlock>

      <SettingsBlock label="Delete account" help="" gap={8} last>
        <SettingsList>
          <SettingRow
            glyph={HourglassIcon}
            title="Deactivate account"
            trailing={<PillButton tone="danger" onClick={() => setAsking('deactivate')}>Deactivate</PillButton>}
          />
          <SettingRow
            glyph={Delete02Icon}
            title="Delete account"
            trailing={<PillButton tone="danger" onClick={() => setAsking('delete')}>Delete</PillButton>}
            last
          />
        </SettingsList>
      </SettingsBlock>
    </SettingsShell>
  );
}

/** Another language, typed after the chips and kept on Enter. */
function LanguageField({ onAdd }: { onAdd: (l: string) => void }) {
  const [text, setText] = useState('');
  return (
    <input
      value={text}
      onChange={(e) => setText(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || !text.trim()) return;
        onAdd(text.trim());
        setText('');
      }}
      placeholder="Add a language"
      aria-label="Add a language"
      className={
        'h-[24px] w-[110px] min-w-0 flex-1 bg-transparent text-[var(--text-default-body)] outline-none ' +
        'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
      }
    />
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
  const { v, set } = useSettings('Security');
  return (
    <SettingsShell tab="Security" title="Security">
      <SettingsBlock label="Two-factor authentication" help="">
        <SettingsList>
          <SettingRow
            glyph={LockedIcon}
            title="Text message"
            sub="Use your mobile phone to receive code"
            trailing={<SwitchButton on={v.text} size="sm" label="Text message two-factor" onChange={(text) => set({ text })} />}
          />
          <SettingRow
            glyph={Tag01Icon}
            title="Authentication app"
            sub="Use authentication app to receive code"
            trailing={<SwitchButton on={v.app} size="sm" label="Authenticator two-factor" onChange={(app) => set({ app })} />}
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

// ------------------------------------------------------------------ privacy

/** The four `Field Buttoned` choices in the Auto-delete group, in file order. */
const AUTO_DELETE = ['30 days', '60 days', '1 year', 'Never'] as const;

/**
 * `settings / privacy` 1323:50302 — `main-content` 1328:21486, 424x924.
 *
 *     modal-bar        64
 *     your content    191   two switch rows
 *     your calls      191   two switch rows
 *     your messages   288   a Radio Selection, 227
 *     discoverability 190   two switch rows, and no rule under it
 *
 * ONLY THE FIRST LABEL HAS A HELP-CIRCLE. Account and security give every
 * block one; here `your calls`, `your messages` and `discoverability` place a
 * `Label` with nothing but `field-title` in it. The icon does not change the
 * 16 the Label row measures, so this is not visible in the heights — it was
 * read off the three Label instances, and `help` is omitted on three blocks
 * rather than passed empty on four.
 *
 * The switches are `Size=xs` — 16 nobs on a 36 track — where security's are
 * `sm`. One state is on: Post tagging.
 */
export function PrivacySettingsView() {
  const { v, set } = useSettings('Privacy');

  return (
    <SettingsShell tab="Privacy" title="Privacy">
      <SettingsBlock label="your content" help="">
        <SettingsList>
          <SettingRow
            glyph={LockedIcon}
            title="Private posts"
            sub="Posts are only visible to people who follow you."
            trailing={
              <SwitchButton
                on={v.privatePosts}
                size="xs"
                label="Private posts"
                onChange={(privatePosts) => set({ privatePosts })}
              />
            }
          />
          <SettingRow
            glyph={Tag01Icon}
            title="Post tagging"
            sub="Allow people to tag you in their posts."
            trailing={<SwitchButton on={v.tagging} size="xs" label="Post tagging" onChange={(tagging) => set({ tagging })} />}
            last
          />
        </SettingsList>
      </SettingsBlock>

      <SettingsBlock label="your calls">
        <SettingsList>
          <SettingRow
            glyph={RecordIcon}
            title="Allow recording"
            sub="Let other person(s) in call record call."
            trailing={
              <SwitchButton on={v.recording} size="xs" label="Allow recording" onChange={(recording) => set({ recording })} />
            }
          />
          <SettingRow
            glyph={UserAdd01Icon}
            title="Allow participants"
            sub="Let others apart from your match to join call."
            trailing={
              <SwitchButton
                on={v.participants}
                size="xs"
                label="Allow participants"
                onChange={(participants) => set({ participants })}
              />
            }
            last
          />
        </SettingsList>
      </SettingsBlock>

      <SettingsBlock label="your messages">
        <RadioSelection
          name="auto-delete"
          label="Auto-delete messages after"
          help=""
          options={AUTO_DELETE}
          value={v.autoDelete}
          onChange={(autoDelete) => set({ autoDelete })}
        />
      </SettingsBlock>

      <SettingsBlock label="discoverability" last>
        <SettingsList>
          <SettingRow
            glyph={MailAtSign01Icon}
            title="Allow people with your email find you"
            sub="Let people who have your email address find you."
            trailing={
              <SwitchButton
                on={v.byEmail}
                size="xs"
                label="Allow people with your email find you"
                onChange={(byEmail) => set({ byEmail })}
              />
            }
          />
          <SettingRow
            glyph={TelephoneIcon}
            title="Allow people with your number find you"
            sub="Let people who have your phone number find you."
            trailing={
              <SwitchButton
                on={v.byPhone}
                size="xs"
                label="Allow people with your number find you"
                onChange={(byPhone) => set({ byPhone })}
              />
            }
            last
          />
        </SettingsList>
      </SettingsBlock>
    </SettingsShell>
  );
}

// -------------------------------------------------------------- preferences

/**
 * The tags each picker offers. ONLY THE FIRST OF EACH IS IN THE FILE — the
 * frame draws both pickers collapsed, so "Editorial" and "Chronological" are
 * the only two values Figma states and the rest are the obvious siblings of
 * the setting each one names. Flagged with the open state in `TagSelection`.
 */
const TIMELINE_MODES = ['Editorial', 'Signal', 'Following'] as const;
const TIMELINE_RANKINGS = ['Chronological', 'Relevance', 'Reverse chronological'] as const;

/**
 * SETTINGS / PREFERENCES — `settings / preferences` 1323:49611.
 *
 * The shortest page in the kit: one block, and the only one whose `input` is a
 * list and two `Tag Selection`s rather than a list alone.
 *
 *     modal-bar     64    "Preferences" and a disabled SAVE
 *     feed         364    16 + 332 + 16, and no rule under it
 *     main-content 428
 *
 * The 332 is the Label's 16, a 12 gap, the 114 container, a 12 gap, 83, a 12
 * gap, 83. `SettingsBlock`'s inner column already gaps 12, so the frame's
 * second `compact-items-container` — 178 at y=154, holding the two pickers at
 * y=0 and y=95 — needs no wrapper here: it is a stack with the same gap the
 * block gives, not a box.
 *
 * THE BLOCK TAKES `last`. `input` is 364 and its content is 16 + 332 + 16 =
 * 364 exactly, with no pixel left for a hairline, which is the same test
 * `settings / account`'s final block passes.
 *
 * THE ROWS ARE 56, NOT 64. Neither has a sub-line, so the 32 icon tile sets
 * the height rather than the copy; see `SettingRow`. Their switches are
 * `Size=xs` — the track measures 36 x 20 in the export, where `sm` is 44 x 24.
 */
export function PreferencesSettingsView() {
  const { v, set } = useSettings('Preferences');
  const [open, setOpen] = useState<'mode' | 'ranking' | null>(null);

  return (
    <SettingsShell tab="Preferences" title="Preferences">
      <SettingsBlock label="feed" help="" last>
        <SettingsList>
          <SettingRow
            glyph={ViewIcon}
            title="Show sensitive stuff"
            trailing={
              <SwitchButton
                on={v.sensitive}
                size="xs"
                label="Show sensitive stuff"
                onChange={(sensitive) => set({ sensitive })}
              />
            }
          />
          <SettingRow
            glyph={CheckmarkBadge02Icon}
            title="Show only verified"
            trailing={
              <SwitchButton
                on={v.verifiedOnly}
                size="xs"
                label="Show only verified"
                onChange={(verifiedOnly) => set({ verifiedOnly })}
              />
            }
            last
          />
        </SettingsList>
        <TagSelection
          title="Timeline mode"
          placeholder="Editorial"
          value={v.mode}
          options={TIMELINE_MODES}
          open={open === 'mode'}
          onToggle={() => setOpen((o) => (o === 'mode' ? null : 'mode'))}
          onPick={(mode) => {
            set({ mode });
            setOpen(null);
          }}
        />
        <TagSelection
          title="Timeline ranking"
          placeholder="Chronological"
          value={v.ranking}
          options={TIMELINE_RANKINGS}
          open={open === 'ranking'}
          onToggle={() => setOpen((o) => (o === 'ranking' ? null : 'ranking'))}
          onPick={(ranking) => {
            set({ ranking });
            setOpen(null);
          }}
        />
      </SettingsBlock>
    </SettingsShell>
  );
}

/**
 * THE SETTINGS RAIL — `Sidebar` 1258:22763 at `Type=settings`, 248x324.
 *
 * HOW YOU MOVE BETWEEN THE SIX PAGES, and it was a Tab Bar invented here
 * because a cached metadata dump showed each settings frame carrying a 276
 * `Sidebar` instance and nothing else. 276 was the stale `md` height; read
 * live the instance is 324, it is `Type=settings`, and its six rows are the
 * six page names. The file does draw the navigation. The tab row above the
 * card was a second nav for the same six destinations and is gone.
 *
 * THE GLYPHS ARE READ LIVE, NOT REMEMBERED. This rail was first built when
 * the file still carried the communities set here — `mail-open` on
 * Availability, `volleyball` on Preferences, `setting-03` on Security — which
 * was obviously placeholder but was reproduced rather than guessed at. The
 * file has since been finished, in two passes, and five of the six changed:
 *
 *     Account        user-group            ->  tongue
 *     Availability   mail-open             ->  calendar-setting-02
 *     Preferences    volleyball            ->  customize
 *     Privacy        calendar-favorite-02  ->  square-lock-02
 *     Security       setting-03            ->  security
 *
 * Only Notifications was right from the start. All six are the 20px draws,
 * because every row is a `Nav Item` at `lg`. `tongue` is mirrored by the
 * file, the way `synthesizer-outlined` is on the synth rail.
 */
const SETTINGS_RAIL_ICON: Record<SettingsTab, typeof TongueIcon> = {
  Account: TongueIcon,
  Availability: CalendarSetting02Icon,
  Preferences: CustomizeIcon,
  Privacy: SquareLock02Icon,
  Security: SecurityIcon,
  Notifications: NotificationCircleIcon,
};

export function SettingsRail({
  tab,
  onTab,
}: {
  tab: SettingsTab;
  onTab: (t: SettingsTab) => void;
}) {
  return (
    <Sidebar>
      {SETTINGS_TABS.map((t) => (
        <NavItem
          key={t}
          label={t}
          glyph={SETTINGS_RAIL_ICON[t]}
          selected={t === tab}
          size="lg"
          onClick={() => onTab(t)}
        />
      ))}
    </Sidebar>
  );
}

/**
 * The settings surface: whichever page is picked, with no nav of its own.
 *
 * ALL SIX ARE BUILT. There used to be a fallback here that named the frame an
 * unbuilt page was missing; with `Availability` done the union is exhausted,
 * `tab` narrows to `never` in that branch, and the compiler says so. The
 * branch is gone rather than cast away, and `SETTINGS_NODE` went with it.
 *
 * `Availability` returns its own stack rather than a `SettingsShell`: it is
 * 764 wide with a second row of cards below the first, so it is the one page
 * here that is not one card.
 */
export function SettingsView({ tab }: { tab: SettingsTab }) {
  return (
    <div className="flex w-full flex-col gap-[20px]">
      {tab === 'Account' ? (
        <AccountSettingsView />
      ) : tab === 'Security' ? (
        <SecuritySettingsView />
      ) : tab === 'Notifications' ? (
        <NotificationsSettingsView />
      ) : tab === 'Privacy' ? (
        <PrivacySettingsView />
      ) : tab === 'Preferences' ? (
        <PreferencesSettingsView />
      ) : (
        <AvailabilitySettingsView />
      )}
    </div>
  );
}

