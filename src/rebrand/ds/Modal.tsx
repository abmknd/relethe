import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { Button, ButtonText } from './Button';
import { Icon } from './Icon';
import { FileAttachmentIcon, Image02Icon, PlusSignIcon } from '../../assets/system_icons';
import { BODY_3A, BODY_5A, TITLE_4B } from './type';

/**
 * MODALS — `modal-overlay` + `modal-card`.
 *
 * FOUR OF THE 42 PAGE FRAMES ARE MODALS, NOT PAGES. Each draws an overlay at
 * its parent surface's full height with a 560-wide card on top:
 *
 *     home / compose-post        1071:17294  card 1073:7166   560x297
 *     home / compose-reply       1071:16541  card 1075:6821   560x333
 *     synthesizer / goals / edit 1475:77739  card 1475:78817  560x481
 *     profile / setting          1258:23425  card 1258:25592  560x1138
 *
 * They were listed as pages in the handoff inventory because that inventory
 * was extracted from depth-1 frames and a modal drawn inside a page frame sits
 * at depth 2.
 *
 * THE CARD IS ALWAYS 560 WIDE AND CENTRED. Figma places it at x=440 in a 1440
 * frame: (1440 - 560) / 2. The top is fixed, not centred — 120 for the two
 * compose modals, 80 for the other two — so a tall card grows downward rather
 * than straddling the viewport.
 */

const OVERLAY_TOP = { compose: 120, tall: 80 } as const;

/**
 * The scrim and the card. `surface/neutral/deep` at 20% — read off 1071:18045,
 * which reports `rgba(0,0,0,0.2)` against that token, rather than picked.
 *
 * `position: fixed` where Figma has the overlay the full height of the page
 * frame. The frame has no viewport, so it paints the scrim down the whole
 * 2250; in a browser the equivalent is covering the viewport and staying put
 * while the page behind does not scroll.
 */
export function Modal({
  open,
  onClose,
  label,
  top = 'compose',
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** Names the dialog for assistive tech. The compose modals have no visible
   *  heading — the card opens straight into the author row. */
  label: string;
  top?: keyof typeof OVERLAY_TOP;
  children: ReactNode;
}) {
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', key);
    // The page behind a modal must not scroll; the frame has one surface and
    // so should this.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  /**
   * PORTALLED TO `body`, and it has to be.
   *
   * `z-[100]` only outranks what shares its stacking context, and the app's
   * three columns are not all in one: the rail is `position: sticky`, which
   * creates a stacking context whatever its z-index is. A modal opened from
   * the rail — the support page's complaint forms — was therefore trapped
   * inside the rail's own layer and painted UNDER the right column, which
   * comes later in the DOM. The card was whole and half of it was covered.
   *
   * Moving the overlay to `body` is the fix rather than raising the number: no
   * z-index can lift a box out of its parent's stacking context, and the next
   * sticky or transformed ancestor anybody adds would break it again.
   */
  return createPortal(
    <div
      /**
       * `rebrand-root`, BECAUSE THE PORTAL LEAVES THE SURFACE BEHIND.
       *
       * Everything that makes a rebrand component look like one is scoped to
       * that class: the Archivo body face, the element reset that clears the
       * old brand's bare `h1`/`p` styles, `box-sizing: border-box`, and the
       * suppressed platform scrollbar. A modal portalled to `body` sits
       * outside it and inherits the document's own, so `SettingsBar`'s `<h1>`
       * was rendering "Edit Profile" in Cormorant Garamond — the legacy
       * display serif, still styled on bare headings by `colors_and_type.css`
       * — while every label beside it fell back to the app's Inter. The type
       * classes were right the whole time; the cascade they were fighting was
       * the one the surface exists to switch off.
       *
       * The class also declares a Blue 600 background and white ink. Both are
       * in `@layer base`, so the two utilities here beat them, and the
       * ordering note in `rebrand-surface.css` is what makes that safe to
       * rely on rather than lucky.
       */
      className={
        'rebrand-root fixed inset-0 z-[100] overflow-y-auto bg-[var(--surface-neutral-deep)]/20 ' +
        'text-[var(--text-default-body)]'
      }
      onMouseDown={(e) => {
        if (!card.current?.contains(e.target as Node)) onClose();
      }}
      data-node="1071:18045"
    >
      {/*
        THE CARD IS IN FLOW, NOT PINNED, so a card taller than the viewport can
        be reached. `profile / setting` is 1138 against a 1000-tall window and
        was absolutely positioned inside a `fixed` overlay with nothing
        scrollable between them, which clipped 218 of it — the bio, the social
        rows and SAVE — with no way to get at them. Figma has no viewport, so
        it draws the whole card and the question never comes up there.

        The frame's offset survives as padding rather than as `top`: the card
        still opens exactly 80 (or 120) below the top edge, and the same number
        repeats underneath so a long card ends with air instead of against the
        scroll stop. `min-h-full` keeps the scrim covering the window when the
        card is short.
      */}
      <div
        style={{ paddingTop: OVERLAY_TOP[top], paddingBottom: OVERLAY_TOP[top] }}
        className="flex min-h-full w-full items-start justify-center px-[16px]"
      >
        <div
          ref={card}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={
            'flex w-[560px] max-w-full flex-col items-start ' +
            'overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)] ' +
            'shadow-[0_8px_32px_0_rgba(0,0,0,0.24)]'
          }
          data-node="1073:7166"
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * COMPOSE POST — `modal-card` 1073:7166, what the feed's "What's up?" bar opens.
 *
 *     modal-header   px-20 pt-20 pb-16, gap-10   =  76
 *     compose-body   px-20, min-h 160            = 160
 *     divider                                    =   1
 *     toolbar        px-16 pt-12 pb-16           =  60
 *                                                  ---
 *                                                  297   ✓ 1073:7166
 *
 * THE AUTHOR ROW IS NOT `User Header`. It is a plain Avatar + a 2-gap stack of
 * name (Title 4B) over handle (Body 5A, 13/16). `user-header` puts the handle
 * at Body 4A with no gap and carries a trailing slot this row does not have,
 * so reusing it here would be the same mistake as the match cards in reverse.
 *
 * `spacer` 1073:7200 is a zero-height layer and is not reproduced; it is a
 * Figma auto-layout artefact, not a gap.
 */
export function ComposePost({
  open,
  onClose,
  onPost,
  name,
  handle,
  avatar,
  avatarSrc,
}: {
  open: boolean;
  onClose: () => void;
  onPost?: (text: string) => void;
  name: string;
  handle: string;
  avatar?: AvatarName;
  avatarSrc?: string;
}) {
  const [text, setText] = useState('');

  return (
    <Modal open={open} onClose={onClose} label="Write a post">
      <div className="flex w-full items-center gap-[10px] px-[20px] pb-[16px] pt-[20px]" data-node="1073:7167">
        <Avatar name={avatar} src={avatarSrc} person={name} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</p>
          <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>{handle}</p>
        </div>
      </div>

      <div className="flex min-h-[160px] w-full flex-col items-start px-[20px]" data-node="1073:7198">
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          aria-label="What's on your mind?"
          className={
            'min-h-[160px] w-full flex-1 resize-none bg-transparent text-[var(--text-default-heading)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_3A
          }
        />
      </div>

      <div className="h-px w-full bg-[var(--border-neutral-default)]" data-node="1073:7201" />

      <div className="flex w-full items-center justify-between px-[16px] pb-[16px] pt-[12px]" data-node="1073:7202">
        <div className="flex items-center gap-[16px] text-[var(--icons-neutral-default)]">
          <button type="button" aria-label="Add an image" className="flex shrink-0 items-center justify-center">
            <Icon as={Image02Icon} size={16} />
          </button>
          <button type="button" aria-label="Attach a file" className="flex shrink-0 items-center justify-center">
            <Icon as={FileAttachmentIcon} size={16} />
          </button>
          {/* `btn-plus` 1073:7206 is the only one of the three with a box —
              p-8 on an 8 radius. The other two are bare glyphs. */}
          <button
            type="button"
            aria-label="More options"
            className="flex shrink-0 items-center justify-center rounded-[var(--border-radius-md)] p-[8px] transition-colors hover:bg-[var(--surface-primary-subtle)]"
          >
            <Icon as={PlusSignIcon} size={16} />
          </button>
        </div>
        <div className="flex items-center gap-[16px]">
          <ButtonText color="black" onClick={onClose}>Cancel</ButtonText>
          <Button
            tone="fill"
            disabled={!text.trim()}
            onClick={() => {
              onPost?.(text);
              setText('');
              onClose();
            }}
          >
            POST
          </Button>
        </div>
      </div>
    </Modal>
  );
}
