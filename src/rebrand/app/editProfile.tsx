import { useState } from 'react';
import {
  Avatar, Button, FieldBadgeButton, Label, Modal, SaveButton, SettingRow,
  SettingsBar, SettingsField, SettingsList, BODY_4A, BODY_6B,
} from '../ds';
import {
  ArrowDown01SharpIcon, Camera02Icon, Delete02Icon, Edit02Icon, Image02Icon,
  InstagramIcon, Linkedin02Icon, SubstackIcon, TelegramIcon, XTwitterIcon,
} from '../../assets/system_icons';
import { PROFILE_MINE } from './profileData';

/**
 * EDIT PROFILE — `profile / setting` 1258:23425, card 1258:25592.
 *
 * The modal behind EDIT PROFILE on `profile / yours`. 560 x 1138, which is
 * `Modal` at `top="tall"` (80) — the one overlay offset in the kit that clears
 * a card this long.
 *
 * IT IS THE SETTINGS KIT, PLACED SOMEWHERE ELSE. Every part of it already
 * exists: `modal-bar` with its disabled SAVE, a stack of `Label` over
 * `Fields`, and a bordered `SettingsList` of rows with a 32 tile. The only
 * things written here are the two that have no counterpart anywhere else in
 * the product — the cover band with its three controls, and the avatar hung
 * over the seam below it. Both are geometry, not new components.
 *
 * WHAT THE FRAME MEASURES, read off the 3x export rather than guessed:
 *
 *     modal-bar      64    p-16 and a rule, the back arrow SHOWN for once
 *     cover          130   the banner artwork, full bleed, three controls
 *     avatar row     73    52 of the avatar, then 21, then a rule
 *     fields         870   p-20, label-to-field 8, field-to-label 16
 *                          ------
 *                          1138
 *
 * The cover is 130 and not the 140 the illustrated cards use, and it is the
 * same 130 the profile card's own banner is: this is that banner, in the place
 * you go to change it.
 *
 * THE AVATAR OVERLAPS BY 36, not by the profile card's 55. 88 tall at y=238
 * against a row that starts at 274, so 52 of it lands in the row and the row
 * is 52 + 21. Written as a negative offset on an absolute child, the way
 * `ProfileCard` writes its own.
 *
 * TWO GLYPHS ARE STANDING IN. The file draws a camera-with-plus and an
 * image-with-plus over the banner, and an icon library we do not improvise
 * into has neither — only `camera-02` and `image-02`, which are the same two
 * marks without the plus. Those are placed, and the add variants are flagged
 * for import rather than drawn by hand here.
 */

/** The five rows of `social-links` 1258:25592, in the file's order. */
const SOCIALS = [
  { key: 'linkedin', label: 'LinkedIn', glyph: Linkedin02Icon },
  { key: 'twitter', label: 'Twitter', glyph: XTwitterIcon },
  { key: 'instagram', label: 'Instagram', glyph: InstagramIcon },
  { key: 'telegram', label: 'Telegram', glyph: TelegramIcon },
  { key: 'substack', label: 'Substack', glyph: SubstackIcon },
] as const;

/** The 200 the Bio label counts against. */
const BIO_MAX = 200;

/**
 * A Label's right end — `text/default/placeholder` at Body 6B, which is how
 * `settings / availability` sets "0/5 weekly slots", the only other Label in
 * the file carrying a value rather than a `help-circle`.
 */
function LabelNote({ children }: { children: React.ReactNode }) {
  return (
    <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_6B}>
      {children}
    </span>
  );
}

/**
 * One `social-link` row — 56, which is `SettingRow`'s `p-12` around its 32
 * tile, so the row IS that component and only its copy slot is composed here.
 *
 * The slot holds a `Label caps` and the handle on ONE line, 8 apart, which is
 * the same 8 the tile keeps from the copy. `SettingRow` sets its title in
 * Title 5; both children state their own type, so neither inherits it.
 */
function SocialRow({
  label, glyph, value, onChange, last,
}: {
  label: string;
  glyph: typeof Linkedin02Icon;
  value: string;
  onChange: (v: string) => void;
  last: boolean;
}) {
  const id = 'social-' + label.toLowerCase();
  return (
    <SettingRow
      glyph={glyph}
      tone="blue"
      tile={32}
      last={last}
      title={
        <span className="flex min-w-0 flex-1 items-center gap-[8px]">
          <label
            htmlFor={id}
            className={'shrink-0 uppercase text-[var(--text-default-caption)] ' + BODY_6B}
          >
            {label}
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
            placeholder="@handle"
            className={
              'min-w-0 flex-1 bg-transparent font-normal text-[var(--text-default-body)] outline-none ' +
              'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
            }
          />
        </span>
      }
    />
  );
}

export function EditProfileModal({ onClose }: { onClose: () => void }) {
  const me = PROFILE_MINE;
  /**
   * EVERY FIELD OPENS EMPTY, which is what the frame draws: all five values
   * and both label notes sample at Neutral 300, the placeholder grey, and
   * the counter reads 0/200. It would be easy to assume a settings form
   * prefills from the record it edits — the page behind it already shows
   * Elena Voss, Systems Architect, She/Her/Hers — and the file says
   * otherwise, so the record is read only for the cover and the avatar.
   */
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [vocation, setVocation] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [bio, setBio] = useState('');
  const [socials, setSocials] = useState<Record<string, string>>({});

  // `Status=disabled` until something is actually different, which is what the
  // frame draws and what `SaveButton` defaults to.
  const dirty = Boolean(
    name || handle || vocation || pronouns || bio || Object.values(socials).some(Boolean),
  );

  return (
    <Modal open onClose={onClose} label="Edit Profile" top="tall">
      <SettingsBar
        title="Edit Profile"
        onBack={onClose}
        action={<SaveButton disabled={!dirty} onClick={onClose} />}
      />

      {/* `cover` 1258:25594 — 130 of the profile banner, cropped the way
          `ProfileCard` crops it: a square hung by a percentage of its own
          height so the band holds at any width. The three controls are
          `Badge Button` at 20 (`FieldBadgeButton`), white so they read on the
          blue, centred on both axes at a 12 gap. */}
      <div className="relative h-[130px] w-full shrink-0 overflow-hidden" data-node="1258:25594">
        <img
          src={me.banner}
          alt=""
          className="absolute left-0 top-0 aspect-square w-full max-w-none -translate-y-[27.966%] object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center gap-[12px]">
          <FieldBadgeButton glyph={Camera02Icon} label="Take a cover photo" />
          <FieldBadgeButton glyph={Image02Icon} label="Upload a cover photo" />
          <FieldBadgeButton glyph={Delete02Icon} label="Remove the cover photo" />
        </div>
      </div>

      {/* 73 = 52 of the avatar and 21 under it, then the rule. The pill is
          bottom-aligned with the avatar rather than centred in the row.

          THE RULE IS A REAL BORDER, by the kit's own test: the frame puts the
          fields at y=348 against a row that starts at 274, so the hairline
          occupies 347..348 and the box is 74. Stated as 74 with `border-b`,
          because a border is inside the box and the content has to stay 73. */}
      <div
        className="relative h-[74px] w-full shrink-0 border-b border-[var(--border-neutral-default)]"
        data-node="1258:25600"
      >
        {/* `flex`, not a bare block. `Avatar` is an inline-flex button, so a
            block wrapper gives it a LINE BOX and grows by the font's descent
            — the wrapper measures 92 against the avatar's 88, and the badge
            pinned to its bottom lands 4 low. The same inline-box trap the
            header avatar and the Badge Button dot both carry a note about. */}
        <div className="absolute left-[20px] top-[-36px] flex">
          <Avatar name={me.avatar} person={me.name} size="xxxl" />
          {/* On the avatar's own box at 4 and 4, which puts it on the 45 line
              where the photo's edge is furthest from the square's corner. */}
          <span className="absolute bottom-[4px] right-[4px] flex">
            <FieldBadgeButton tone="subtle" glyph={Camera02Icon} label="Change your photo" />
          </span>
        </div>
        <div className="absolute bottom-[21px] right-[20px]">
          {/* `Button` at `md` + `subtle` + `Style=with-icon`. The file's pill
              is 135 and the component renders 131: its glyph gap is the set's
              own 2 and the instance uses 6. Four pixels on one pill is not
              worth a third gap in `Button`. */}
          <Button tone="subtle" glyph={Image02Icon} onClick={onClose}>
            EDIT AVATAR
          </Button>
        </div>
      </div>

      {/* `fields` — p-20, and 16 between one block and the next. Each block is
          a `Label` over its field at 8, which is `SettingsBlock`'s `account`
          gap without `SettingsBlock`'s own p-16 and rule: this card rules only
          under the avatar row. */}
      <div className="flex w-full flex-col gap-[16px] p-[20px]">
        <div className="flex w-full flex-col gap-[8px]">
          <Label caps htmlFor="edit-name">Full name</Label>
          <SettingsField
            id="edit-name"
            value={name}
            onChange={setName}
            placeholder="Jamie Smith"
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps htmlFor="edit-handle">Your handle</Label>
          {/* The pencil is `Badge Button` 1278:26474, the same control the
              Password field on `settings / security` places. */}
          <SettingsField
            id="edit-handle"
            value={handle}
            onChange={setHandle}
            placeholder="@jamiesmith"
            action={<FieldBadgeButton glyph={Edit02Icon} label="Edit your handle" />}
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps htmlFor="edit-vocation">Vocation</Label>
          {/* `arrow-down-01-sharp` on the right: a picker, not free text. The
              list behind it is not drawn on this frame, so the field takes
              typing and the caret stands in for the menu. */}
          <SettingsField
            id="edit-vocation"
            value={vocation}
            onChange={setVocation}
            placeholder="Software Engineer"
            iconRight={ArrowDown01SharpIcon}
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps htmlFor="edit-pronouns">Pronouns</Label>
          <SettingsField
            id="edit-pronouns"
            value={pronouns}
            onChange={setPronouns}
            placeholder="They/Them/Theirs"
            iconRight={ArrowDown01SharpIcon}
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label
            caps
            htmlFor="edit-bio"
            trailing={<LabelNote>{bio.length}/{BIO_MAX}</LabelNote>}
          >
            Bio
          </Label>
          {/* 132 tall: `py-8` around a 116 area. */}
          <SettingsField
            id="edit-bio"
            rows={116}
            value={bio}
            onChange={(v) => setBio(v.slice(0, BIO_MAX))}
            placeholder="Start typing..."
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label
            caps
            trailing={<LabelNote>Add up to 2 socials</LabelNote>}
          >
            Social links
          </Label>
          {/* 282 = 2 of border and five 56 rows. */}
          <SettingsList>
            {SOCIALS.map((s, i) => (
              <SocialRow
                key={s.key}
                label={s.label}
                glyph={s.glyph}
                value={socials[s.key] ?? ''}
                onChange={(v) => setSocials((m) => ({ ...m, [s.key]: v }))}
                last={i === SOCIALS.length - 1}
              />
            ))}
          </SettingsList>
        </div>
      </div>
    </Modal>
  );
}
