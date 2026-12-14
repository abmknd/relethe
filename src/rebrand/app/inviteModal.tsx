import { useMemo, useState, type ReactNode } from 'react';
import {
  BadgeText, Button, EmptyState, FieldBadgeButton, Icon, InfoBanner, Label,
  LabelNote, Modal, SettingsBar, SettingsField, BODY_4A,
} from '../ds';
import {
  Cancel01Icon, GlobalIcon, MailAtSign01Icon, PlusSignIcon, Share05Icon,
  Tick02Icon,
} from '../../assets/system_icons';
import { InviteSent, InviteSomeone } from '../../assets/spot-illustrations';
import { ME } from './appDemo';
import { InviteContext } from './useInvite';

/**
 * INVITE SOMEONE — the modal behind every INVITE in the app.
 *
 * ── Where it came from ──────────────────────────────────────────────────────
 *
 * A REFERENCE, NOT A DESIGN. The brief supplied a working prototype of this
 * flow and said to take the reference and not its design system, so what
 * crossed over is the INFORMATION ARCHITECTURE and nothing else:
 *
 *   a bar that can be backed out of · the karma promise stated up front ·
 *   up to three addresses, added and removed one at a time · an optional
 *   note with a cap · a link for the same reward · and a sent state
 *
 * Everything that draws that is this kit's. The differences are the point, so
 * they are listed rather than left to be noticed:
 *
 *   THE TITLES ARE NOT BOLD. The reference set its headings in a 600 weight;
 *   this file has no bold anywhere. `SettingsBar` is Title 2, 18/20 MEDIUM,
 *   the same bar `profile / setting` and all six settings pages open with.
 *
 *   THE LABELS ARE CAPS NOUNS. "Who are you inviting?" and "Add a note"
 *   became EMAIL ADDRESSES, YOUR NOTE and YOUR INVITE LINK, because every
 *   label in the file is `Label caps` over a field — 12/16 Regular, uppercase,
 *   `text/default/caption` — and every one of them names a thing rather than
 *   asking a question. FULL NAME, YOUR HANDLE, BIO, SOCIAL LINKS.
 *
 *   THE HINTS MOVED INTO THE LABEL ROW. The reference hung them under their
 *   headings as a second line. Ours go in `Label`'s `trailing` slot, which is
 *   where `settings / availability` puts "0/5 weekly slots" and where the bio
 *   counter on `profile / setting` already is. Same ink, same weight, one row
 *   instead of two.
 *
 *   THE SPACING IS THE MODAL'S. `p-20` around the stack, 16 between blocks, 8
 *   from a label to its field. That is `profile / setting`'s `fields` frame
 *   exactly, not the reference's own rhythm.
 *
 *   NO ILLUSTRATION OVER THE FORM. The reference opens with a 180px envelope.
 *   The brief ruled the envelope out and said to choose from our own motion
 *   glyphs — and of the five we have (empty box, broken ball, broken gear,
 *   monument, gavel) not one means "invite"; the box is the empty-state mark,
 *   so putting it here would read as "nothing to see". It is also not what our
 *   modals do: `compose-post`, `compose-reply` and `profile / setting` all go
 *   bar, fields, action, with no art, because a form is something you came to
 *   fill in. So the glyph goes where we DO place one and where it means what
 *   it depicts — the sent state, which is `EmptyState` at `kind="success"` and
 *   therefore the monument that builds itself. One glyph, ours, earning its
 *   place. Flagged in case the compose state is wanted to carry one too.
 *
 * ── The karma figures are the card's ───────────────────────────────────────
 *
 * 3 on signing up and 6 on the first meeting, so 9, with `3 karma` in
 * `text/default/highlight-blue` at Medium. Those are `InviteCard`'s own words
 * (877:18753) and this modal is what that card's button opens, so the promise
 * is quoted rather than rephrased — the two have to agree, and the way to make
 * sure they do is to say the same thing.
 */

/** Three, which is the reference's cap and a sensible one: an invite is a
 *  personal vouch and a form that takes ten is a mailing list. */
const MAX_EMAILS = 3;

/** The note's cap. 140 is the reference's. */
const NOTE_MAX = 140;

/** `relethe.com/i/<handle>` — the handle without its `@`, from `ME`, so the
 *  link is the signed-in account's rather than a string. */
const LINK = `relethe.com/i/${ME.handle.replace(/^@/, '')}`;

/** Enough to tell a typo from an address. Anything stricter belongs on the
 *  server, which is the only place that can actually know. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteModal({ onClose }: { onClose: () => void }) {
  const [emails, setEmails] = useState<string[]>(['']);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  /** The addresses it went to, which is also what says the modal has sent. */
  const [sent, setSent] = useState<string[] | null>(null);

  const valid = emails.map((e) => e.trim()).filter((e) => EMAIL.test(e));

  function set(i: number, v: string) {
    setEmails((xs) => xs.map((x, j) => (j === i ? v : x)));
  }

  function remove(i: number) {
    setEmails((xs) => (xs.length === 1 ? [''] : xs.filter((_, j) => j !== i)));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${LINK}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* A denied clipboard is the browser's call, and there is nothing useful
         to say about it in a demo. The link is on screen and selectable. */
    }
  }

  if (sent) {
    const many = sent.length > 1;
    return (
      <Modal open onClose={onClose} label="Invite sent" top="tall">
        <SettingsBar title="Invite someone" onBack={onClose} />
        {/* `EmptyState` at `kind="success"` — the monument, the display
            heading at 30/110%, Body 3A under it and a fill Button. The same
            screen the Suggested deck ends on, which is the point: "you
            finished something good" already has a look in this product. */}
        {/* invite-sent (14 Dec): the carrier pigeon flies the scroll off the
            right of the card and comes back for the next. The wrapper spans
            the dialog: on its own the state shrank to its content and sat
            111px left of centre. */}
        <div className="flex w-full justify-center">
        <EmptyState
          kind="success"
          art={InviteSent}
          bleed
          title={many ? 'On their way' : 'On its way'}
          body={
            <>
              The karma lands when they sign up, and you can watch for it under
              Invited.
              {/* A `span` set to `flex`, so it is still legal inside the
                  paragraph `EmptyState` renders and still centres with it.
                  `BadgeText` at `sm`, the same chip the right columns use. */}
              <span className="mt-[16px] flex flex-wrap justify-center gap-[8px]">
                {sent.map((e) => (
                  <BadgeText key={e} size="sm">{e}</BadgeText>
                ))}
              </span>
            </>
          }
          action="DONE"
          onAction={onClose}
        />
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} label="Invite someone" top="tall">
      <SettingsBar
        title="Invite someone"
        onBack={onClose}
        action={
          /* SEND is `Button` at `tone="fill"`, and DISABLED until an address
             parses — which is `SaveButton`'s whole idea applied to a verb that
             is not Save: the control says whether the form is ready before you
             press it. `md` is `px-12 py-8` on a 16 line, so 32, which is what
             every `modal-bar` action is. */
          <Button tone="fill" disabled={valid.length === 0} onClick={() => setSent(valid)}>
            SEND
          </Button>
        }
      />

      <div className="flex w-full flex-col gap-[16px] p-[20px]">
        {/* invite-someone (14 Dec): atop the form, an invite writes itself,
            rolls up, is tied and hops, ready to go. */}
        <div className="flex justify-center">
          <InviteSomeone size={150} bleed />
        </div>
        {/* `info-banner` 1107:17298 — Blue 50, radius 8, `px-20 py-24`. The
            kit's own tinted note, which is what the reference's karma strip
            was. Title 2 over Body 3A, not a bold heading over small grey. */}
        <InfoBanner
          title="Earn 9 karma"
          body={
            <>
              <span className="font-medium text-[var(--text-default-highlight-blue)]">3 karma</span>
              {' '}when they sign up, and 6 more when they take their first meeting.
            </>
          }
        />

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps trailing={<LabelNote>Up to {MAX_EMAILS} at a time</LabelNote>}>
            Email addresses
          </Label>
          {emails.map((v, i) => (
            <SettingsField
              // Index as the key, because the rows ARE positions here: there
              // is no id to hold on to and a row's identity is where it sits.
              key={i}
              id={i === 0 ? 'invite-email' : undefined}
              type="email"
              value={v}
              onChange={(next) => set(i, next)}
              placeholder="name@company.com"
              lead={
                <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
                  <Icon as={MailAtSign01Icon} size={16} />
                </span>
              }
              /* The remove control is `Badge Button` at `sm`, the same 20 the
                 handle field's pencil is. It appears only from the second row
                 down: on a one-row form it would clear the field you are
                 typing in, which the keyboard already does. */
              action={
                emails.length > 1 ? (
                  <FieldBadgeButton
                    glyph={Cancel01Icon}
                    label={`Remove address ${i + 1}`}
                    onClick={() => remove(i)}
                  />
                ) : undefined
              }
            />
          ))}
          {emails.length < MAX_EMAILS && (
            /* `flex`, so the button hugs its label instead of being stretched
               by the column's default `stretch`. `tone="subtle"` with a glyph
               is EDIT AVATAR on `profile / setting` — Blue 50 behind blue ink
               on the round radius, 32 tall. */
            <span className="flex">
              <Button
                tone="subtle"
                glyph={PlusSignIcon}
                onClick={() => setEmails((xs) => [...xs, ''])}
              >
                ADD ANOTHER
              </Button>
            </span>
          )}
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps htmlFor="invite-note" trailing={<LabelNote>{note.length}/{NOTE_MAX}</LabelNote>}>
            Your note
          </Label>
          {/* 76 of area inside the field's `py-8`, so 92 — three lines and a
              bit. The bio on `profile / setting` is 116 for 200 characters;
              140 wants proportionally less, and the same arithmetic. */}
          <SettingsField
            id="invite-note"
            rows={76}
            value={note}
            onChange={(v) => setNote(v.slice(0, NOTE_MAX))}
            placeholder="Start typing..."
          />
        </div>

        <div className="flex w-full flex-col gap-[8px]">
          <Label caps trailing={<LabelNote>Same karma either way</LabelNote>}>
            Your invite link
          </Label>
          {/* `children` REPLACES THE INPUT, which is the escape hatch the
              Languages field already uses for its chips. The link is not
              editable — it is yours, the server made it — so it is text in a
              field rather than a field you can ruin. The `py-2` wrapper is
              the one the input carries, kept so the box still comes to 48.

              The copy control is `subtle`, not `outline`: it is the only
              thing to press in the row, which is the same reason the camera
              on the avatar is subtle and the handle's pencil is not. */}
          <SettingsField
            lead={
              <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
                <Icon as={GlobalIcon} size={16} />
              </span>
            }
            action={
              <FieldBadgeButton
                tone="subtle"
                glyph={copied ? Tick02Icon : Share05Icon}
                label={copied ? 'Link copied' : 'Copy your invite link'}
                onClick={copy}
              />
            }
          >
            <div className="flex min-w-0 flex-1 items-center py-[2px]">
              <span className={'min-w-0 flex-1 truncate text-[var(--text-default-body)] ' + BODY_4A}>
                {LINK}
              </span>
            </div>
          </SettingsField>
        </div>
      </div>
    </Modal>
  );
}

/**
 * THE ONE MOUNT. Every INVITE in the app opens this, through the context in
 * `useInvite` — see that module for why it is a context rather than a prop.
 */
export function InviteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // `useMemo` over the setter, so the context value is stable and every
  // consumer below does not re-render whenever this one does.
  const openInvite = useMemo(() => () => setOpen(true), []);
  return (
    <InviteContext.Provider value={openInvite}>
      {children}
      {open && <InviteModal onClose={() => setOpen(false)} />}
    </InviteContext.Provider>
  );
}
