import { useMemo, useState, type ReactNode } from 'react';
import {
  Button, EmailFields, EmptyState, FieldBadgeButton, FieldGroup, FieldLead, isEmail,
  Modal, ModalForm, RecipientsDropdown, SettingsBanner, SettingsBar, SettingsField, BODY_4A,
} from '../ds';
import { GlobalIcon, KarmaOutlinedIcon, Share05Icon, Tick02Icon } from '../../assets/system-icons';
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


export function InviteModal({ onClose }: { onClose: () => void }) {
  const [emails, setEmails] = useState<string[]>(['']);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  /** The addresses it went to, which is also what says the modal has sent. */
  const [sent, setSent] = useState<string[] | null>(null);

  const valid = emails.map((e) => e.trim()).filter(isEmail);

  /* COPY LINK (audit item 22). It did nothing whenever the browser refused
     the async clipboard (an embedded preview, a page without focus, an
     older Safari): the copy threw, the catch swallowed it, and the button
     never changed. Now it falls back to the selection copy, and the badge's
     check pops in once either lands. */
  async function copy() {
    const url = `https://${LINK}`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      ok = copyBySelection(url);
    }
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  if (sent) {
    const many = sent.length > 1;
    return (
      <Modal open onClose={onClose} label="Invite sent" top="tall">
        <SettingsBar title="Invite someone" onBack={onClose} backLabel="Back" />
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
            </>
          }
          /* Who it went to, behind one Blue 50 dropdown (owner, 2026-12-17):
             it was a heap of chips inside the paragraph. */
          extra={<RecipientsDropdown emails={sent} />}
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

      <ModalForm>
        {/* invite-someone (14 Dec): atop the form, an invite writes itself,
            rolls up, is tied and hops, ready to go. */}
        <div className="flex justify-center">
          <InviteSomeone size={150} bleed />
        </div>
        {/* `SettingsBanner` with the karma glyph: the same blue note
            `settings / availability` places, one text style, the two values
            in blue. It had a Title 2 heading over Body 3A grey, which made a
            note into a second title under the bar's. */}
        <SettingsBanner
          glyph={KarmaOutlinedIcon}
          parts={[
            'Earn ', { link: '3 karma' }, ' when they sign up, and ', { link: '6 more' },
            ' when they take their first meeting.',
          ]}
        />

        <FieldGroup label="Email addresses" htmlFor="invite-email" note={`Up to ${MAX_EMAILS} at a time`}>
          <EmailFields emails={emails} onChange={setEmails} max={MAX_EMAILS} idPrefix="invite" />
        </FieldGroup>

        <FieldGroup label="Your note" htmlFor="invite-note" note={`${note.length}/${NOTE_MAX}`}>
          <SettingsField
            id="invite-note"
            rows={76}
            value={note}
            onChange={(v) => setNote(v.slice(0, NOTE_MAX))}
            placeholder="Start typing..."
          />
        </FieldGroup>

        <FieldGroup label="Your invite link" note="Same karma either way">
          {/* The link is not editable, so it is text in a field rather than a
              field you can ruin; `children` replaces the input. */}
          <SettingsField
            lead={<FieldLead glyph={GlobalIcon} />}
            action={
              <FieldBadgeButton
                tone="subtle"
                glyph={Share05Icon}
                label="Copy your invite link"
                doneGlyph={Tick02Icon}
                doneLabel="Link copied"
                done={copied}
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
        </FieldGroup>
      </ModalForm>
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

/** The old way to copy: put the text in an off-screen field, select it and
 *  ask the document to copy. Works where the async clipboard is refused. */
function copyBySelection(text: string) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}
