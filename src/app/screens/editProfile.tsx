import { useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Avatar, BadgeButton, Button, ConfirmDialog, DiscardDialog, FieldBadgeButton, PanelDropdown, readImage, useDismiss, useLeave, FieldGroup, Modal, ModalForm,
  SaveButton, SettingRow, SettingsBar, SettingsField, SettingsList, BODY_4A,
  BODY_6B,
} from '../ds';
import {
  ArrowDown01SharpIcon, Camera02Icon, Delete02Icon, Edit02Icon, Image02Icon,
  InstagramIcon, Linkedin02Icon, SubstackIcon, TelegramIcon, XTwitterIcon,
} from '../../assets/system-icons';
import { profileEdits, useMyProfile } from './profileStore';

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
  const me = useMyProfile();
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

  /* The two pictures. `null` is "not touched"; `''` is "taken off". */
  const [cover, setCover] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [removing, setRemoving] = useState<null | 'cover' | 'photo'>(null);
  const [menu, setMenu] = useState(false);
  const menuBox = useRef<HTMLDivElement>(null);
  useDismiss(menu, () => setMenu(false), menuBox);
  const coverPick = useRef<HTMLInputElement>(null);
  const coverShot = useRef<HTMLInputElement>(null);
  const photoPick = useRef<HTMLInputElement>(null);
  const handleField = useRef<HTMLDivElement>(null);
  const pick = (put: (src: string) => void) => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    /* Cleared, so picking the same picture twice still counts. */
    input.value = '';
    if (!file) return;
    const image = await readImage(file);
    if (image) put(image.src);
    else toast('That file isn’t a picture we can open.');
  };
  const banner = cover ?? me.banner;
  const face = photo ?? me.avatarSrc ?? null;
  const hasPhoto = photo === null ? Boolean(me.avatar || me.avatarSrc) : photo !== '';

  // `Status=disabled` until something is actually different, which is what the
  // frame draws and what `SaveButton` defaults to.
  const dirty = Boolean(
    name || handle || vocation || pronouns || bio || Object.values(socials).some(Boolean) ||
      cover !== null || photo !== null,
  );
  const guard = useLeave(dirty, onClose);
  const save = () => {
    const typed = {
      ...(name.trim() && { name: name.trim() }),
      ...(handle.trim() && { handle: '@' + handle.trim().replace(/^@/, '') }),
      ...(vocation.trim() && { vocation: vocation.trim() }),
      ...(pronouns.trim() && { pronouns: pronouns.trim() }),
      ...(bio.trim() && { bio: bio.trim() }),
      ...(cover !== null && { banner: cover }),
      ...(photo !== null && { avatarSrc: photo || undefined, ...(photo === '' && { avatar: undefined }) }),
    };
    profileEdits.set((e) => ({ ...e, ...typed }));
    toast('Saved.');
    onClose();
  };

  return (
    <Modal open onClose={guard.leave} label="Edit Profile" top="tall">
      <SettingsBar
        title="Edit Profile"
        onBack={guard.leave}
        action={<SaveButton disabled={!dirty} onClick={save} />}
      />
      <DiscardDialog guard={guard} />
      {removing && (
        <ConfirmDialog
          open
          tone="danger"
          title={removing === 'cover' ? 'Remove your cover photo?' : 'Remove your photo?'}
          body={
            removing === 'cover'
              ? 'Your profile shows a plain band until you add another.'
              : 'People see your initials until you add another.'
          }
          action="REMOVE"
          onConfirm={() => {
            (removing === 'cover' ? setCover : setPhoto)('');
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
      <input ref={coverPick} type="file" accept="image/*" hidden onChange={pick(setCover)} />
      {/* `capture` opens the camera on a phone; a desktop falls back to files. */}
      <input ref={coverShot} type="file" accept="image/*" capture="environment" hidden onChange={pick(setCover)} />
      <input ref={photoPick} type="file" accept="image/*" hidden onChange={pick(setPhoto)} />

      {/* `cover` 1258:25594 — 130 of the profile banner, cropped the way
          `ProfileCard` crops it: a square hung by a percentage of its own
          height so the band holds at any width.

          THE THREE CONTROLS ARE `Badge Button` AT `md`, the 32 on a 16 glyph,
          not the 20 the settings fields place. They are the only controls on
          a 130 band of artwork and the only way to change the banner at all;
          at `sm` they were three 20px marks floating in the middle of a photo,
          which reads as decoration rather than as the thing you press. White
          on a ring, so they hold against whatever the banner happens to be,
          centred on both axes at a 12 gap. */}
      <div className="relative h-[130px] w-full shrink-0 overflow-hidden bg-[var(--surface-primary-subtle)]" data-node="1258:25594">
        {banner && (
          <img
            src={banner}
            alt=""
            className={
              'absolute left-0 top-0 w-full max-w-none object-cover ' +
              /* The square crop is the engravings' own; a photo of yours is
                 centred in the band instead. */
              (cover || me.banner.startsWith('blob:') ? 'h-full' : 'aspect-square -translate-y-[27.966%]')
            }
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center gap-[12px]">
          <BadgeButton glyph={Camera02Icon} label="Take a cover photo" onClick={() => coverShot.current?.click()} />
          <BadgeButton glyph={Image02Icon} label="Upload a cover photo" onClick={() => coverPick.current?.click()} />
          {banner && <BadgeButton glyph={Delete02Icon} label="Remove the cover photo" onClick={() => setRemoving('cover')} />}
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
          <Avatar name={photo === null ? me.avatar : undefined} src={face || undefined} person={me.name} size="xxxl" />
          {/* On the avatar's own box at 4 and 4, which puts it on the 45 line
              where the photo's edge is furthest from the square's corner. */}
          <span className="absolute bottom-[4px] right-[4px] flex">
            <FieldBadgeButton tone="subtle" glyph={Camera02Icon} label="Change your photo" onClick={() => photoPick.current?.click()} />
          </span>
        </div>
        <div ref={menuBox} className="absolute bottom-[21px] right-[20px]">
          {/* `Button` at `md` + `subtle` + `Style=with-icon`. The file's pill
              is 135 and the component renders 131: its glyph gap is the set's
              own 2 and the instance uses 6. Four pixels on one pill is not
              worth a third gap in `Button`. */}
          <Button tone="subtle" glyph={Image02Icon} onClick={() => setMenu((o) => !o)}>
            EDIT AVATAR
          </Button>
          {menu && (
            <PanelDropdown
              label="Your photo"
              onClose={() => setMenu(false)}
              rows={[
                { label: 'Upload a photo', glyph: Image02Icon, onSelect: () => photoPick.current?.click() },
                ...(hasPhoto
                  ? [{ label: 'Remove photo', glyph: Delete02Icon, danger: true, onSelect: () => setRemoving('photo') }]
                  : []),
              ]}
            />
          )}
        </div>
      </div>

      {/* `fields` — p-20, and 16 between one block and the next. Each block is
          a `Label` over its field at 8, which is `SettingsBlock`'s `account`
          gap without `SettingsBlock`'s own p-16 and rule: this card rules only
          under the avatar row. */}
      <ModalForm>
        <FieldGroup label="Full name" htmlFor="edit-name">
          <SettingsField
            id="edit-name"
            value={name}
            onChange={setName}
            placeholder="Jamie Smith"
          />
        </FieldGroup>

        <FieldGroup label="Your handle" htmlFor="edit-handle">
          {/* The pencil is `Badge Button` 1278:26474, the same control the
              Password field on `settings / security` places. */}
          <div ref={handleField}>
          <SettingsField
            id="edit-handle"
            value={handle}
            onChange={setHandle}
            placeholder="@jamiesmith"
            action={
              <FieldBadgeButton
                glyph={Edit02Icon}
                label="Edit your handle"
                onClick={() => handleField.current?.querySelector('input')?.focus()}
              />
            }
          />
          </div>
        </FieldGroup>

        <FieldGroup label="Vocation" htmlFor="edit-vocation">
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
        </FieldGroup>

        <FieldGroup label="Pronouns" htmlFor="edit-pronouns">
          <SettingsField
            id="edit-pronouns"
            value={pronouns}
            onChange={setPronouns}
            placeholder="They/Them/Theirs"
            iconRight={ArrowDown01SharpIcon}
          />
        </FieldGroup>

        <FieldGroup label="Bio" htmlFor="edit-bio" note={`${bio.length}/${BIO_MAX}`}>
          {/* 132 tall: `py-8` around a 116 area. */}
          <SettingsField
            id="edit-bio"
            rows={116}
            value={bio}
            onChange={(v) => setBio(v.slice(0, BIO_MAX))}
            placeholder="Start typing..."
          />
        </FieldGroup>

        <FieldGroup label="Social links" note="Add up to 2 socials">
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
        </FieldGroup>
      </ModalForm>
    </Modal>
  );
}
