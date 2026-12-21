import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { AvatarName } from '../../assets/avatars';
import { Avatar } from './Avatar';
import { Button, ButtonText } from './Button';
import { Tooltip } from './Tooltip';
import { Icon, type Glyph } from './Icon';
import { VerifiedBadge } from './VerifiedBadge';
import { DiscardDialog } from './DiscardDialog';
import { PanelDropdown } from './PanelDropdown';
import { readImage, type PickedImage } from './readImage';
import { useDismiss } from './useDismiss';
import { FieldCancel } from './Settings';
import { useLeave } from './useLeave';
import type { PostMediaSpec } from './Post';
import {
  Camera02Icon, Cancel01Icon, Tick02Icon, FileAttachmentIcon, Image02Icon, PlusSignIcon, SmileIcon,
} from '../../assets/system-icons';
import { BODY_3A, BODY_4A, BODY_5A, TITLE_4B, TITLE_6 } from './type';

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
       * `app-root`, BECAUSE THE PORTAL LEAVES THE SURFACE BEHIND.
       *
       * Everything that makes a design-system component look like one is scoped to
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
       * ordering note in `surface.css` is what makes that safe to
       * rely on rather than lucky.
       */
      className={
        'app-root fixed inset-0 z-[100] overflow-hidden bg-[var(--surface-neutral-deep)]/20 ' +
        /* THE PAGE BEHIND IS BLURRED, which this did not do. Every modal
           export in `figma-screens` shows it. Measured 2026-12-14 on the
           compose-post export at 3x: white under the scrim reads 204 and the
           page reads 200, which is the 20% black above, unchanged; a hard
           photo edge spreads to a 10-90 width of 4.5 css px, sigma 1.8, so
           `blur(2px)`. That is Figma's radius 4 (CSS sigma is half of it). */
        'backdrop-blur-[2px] text-[var(--text-default-body)]'
      }
      onMouseDown={(e) => {
        if (!card.current?.contains(e.target as Node)) onClose();
      }}
      data-node="1071:18045"
    >
      {/*
        A CARD TALLER THAN THE WINDOW MUST STILL BE REACHABLE. `profile /
        setting` is 1138 against a 1000-tall window; pinned inside a `fixed`
        overlay with nothing scrollable it lost 218 of itself, SAVE included.
        Figma has no viewport, so it draws the whole card and never meets this.

        The frame's offset survives as padding rather than as `top`: the card
        opens exactly 80 (or 120) below the top edge, and the same number
        repeats underneath, which is what caps the card's height.
      */}
      {/*
        THE CARD STAYS PUT AND ITS BODY SCROLLS (owner's direction,
        2026-12-14). The overlay used to scroll as a whole, so a card taller
        than the window travelled up the screen with its title bar. Now the
        overlay does not scroll at all: the card keeps the frame's top offset,
        is capped so that it always fits inside the window with the same gap
        underneath, and scrolls INSIDE itself, with the modal's title bar
        (back, title, SAVE) pinned to its top. See `.rb-modal-card` in
        surface.css for the pin.
      */}
      <div
        style={{ paddingTop: OVERLAY_TOP[top], paddingBottom: OVERLAY_TOP[top] }}
        className="flex h-full w-full items-start justify-center px-[16px]"
      >
        <div
          ref={card}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={
            'rb-modal-card flex max-h-full w-[560px] max-w-full flex-col items-start ' +
            'overflow-y-auto overscroll-contain rounded-[16px] bg-[var(--surface-neutral-default)] ' +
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
  onPost?: (text: string, nsfw: boolean, media: PostMediaSpec | null) => void;
  name: string;
  handle: string;
  avatar?: AvatarName;
  avatarSrc?: string;
}) {
  const [text, setText] = useState('');
  const [nsfw, setNsfw] = useState(false);
  const [attached, setAttached] = useState<Attached>(null);
  /** Every way out empties the card, so it never opens on an old draft. */
  const close = () => {
    setText('');
    setNsfw(false);
    setAttached(null);
    onClose();
  };
  const guard = useLeave(text.trim().length > 0 || attached !== null, close);

  return (
    <Modal open={open} onClose={guard.leave} label="Write a post">
      <DiscardDialog guard={guard} title="Discard this post?" body="What you’ve written will be lost." />
      <div className="flex w-full items-center gap-[10px] px-[20px] pb-[16px] pt-[20px]" data-node="1073:7167">
        <Avatar name={avatar} src={avatarSrc} person={name} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</p>
          <p className={'text-[var(--text-default-placeholder)] ' + BODY_5A}>{handle}</p>
        </div>
        {/* 16 from the top and 20 from the right, where the reply's sits. */}
        <span className="-mt-[4px] flex shrink-0 self-start">
          <CheckTag checked={nsfw} onChange={setNsfw} label="NSFW" />
        </span>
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

      <AttachedRow attached={attached} onRemove={() => setAttached(null)} />
      <ComposerToolbar
        tools={['image', 'file']}
        ready={text.trim().length > 0 || attached !== null}
        onAttach={setAttached}
        onEmoji={(e) => setText((t) => t + e)}
        onCancel={guard.leave}
        onPost={() => {
          onPost?.(text, nsfw, asMedia(attached));
          close();
        }}
      />
    </Modal>
  );
}

/** What is riding along with a post or a reply: one picture or one file. */
type Attached = { photo: PickedImage } | { file: { name: string; size: string } } | null;

const fileSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const asMedia = (a: Attached): PostMediaSpec | null =>
  !a ? null : 'photo' in a
    ? { kind: 'photo', photos: [{ src: a.photo.src, aspect: a.photo.aspect, alt: a.photo.name }] }
    : { kind: 'file', name: a.file.name, size: a.file.size };

/** The attachment over the toolbar, with the one way to take it off. */
function AttachedRow({ attached, onRemove }: { attached: Attached; onRemove: () => void }) {
  if (!attached) return null;
  const name = 'photo' in attached ? attached.photo.name : attached.file.name;
  return (
    <div className="flex w-full px-[20px] pb-[12px]">
      <span className="relative flex max-w-full items-center gap-[8px] rounded-[8px] bg-[var(--surface-primary-subtle)] p-[8px] pr-[36px]">
        {'photo' in attached ? (
          <img src={attached.photo.src} alt="" className="size-[56px] shrink-0 rounded-[4px] object-cover" />
        ) : (
          <Icon as={FileAttachmentIcon} size={16} />
        )}
        <span className={'min-w-0 truncate text-[var(--text-default-heading)] ' + BODY_4A}>{name}</span>
        <span className="absolute right-[8px] top-[8px] flex">
          <FieldCancel label={`Remove ${name}`} onClick={onRemove} />
        </span>
      </span>
    </div>
  );
}

const EMOJI = ['😀', '😂', '🥹', '😍', '🤔', '👀', '👏', '🙌', '🔥', '✨', '❤️', '🎉'];

type Tool = 'image' | 'file' | 'camera' | 'emoji';
const TOOL: Record<Tool, { glyph: Glyph; label: string }> = {
  image: { glyph: Image02Icon, label: 'Add an image' },
  file: { glyph: FileAttachmentIcon, label: 'Attach a file' },
  camera: { glyph: Camera02Icon, label: 'Take a photo' },
  emoji: { glyph: SmileIcon, label: 'Add an emoji' },
};

/**
 * THE COMPOSER TOOLBAR — the rule and the `px-16 pt-12 pb-16` row under both
 * compose modals: bare 16 glyphs on a 16 gap, then the boxed plus, then
 * Cancel and POST. 1 + 60 under the body on both cards.
 *
 * The glyphs are the only thing that differs. compose-post places image and
 * file-attachment; compose-reply places image, camera and smile, measured off
 * the export at 16 apart (456, 488, 520, then the plus box at 552). THE PLUS
 * HOLDS THE REST: whichever tools the row does not draw.
 */
function ComposerToolbar({
  tools,
  ready,
  onCancel,
  onPost,
  onAttach,
  onEmoji,
  action = 'POST',
}: {
  tools: Tool[];
  ready: boolean;
  /** Omitted where the card's own top bar closes it (the reply modal). */
  onCancel?: () => void;
  onPost: () => void;
  onAttach: (a: Attached) => void;
  onEmoji: (e: string) => void;
  action?: string;
}) {
  const [open, setOpen] = useState<null | 'more' | 'emoji'>(null);
  const row = useRef<HTMLDivElement>(null);
  useDismiss(open !== null, () => setOpen(null), row);
  const inputs = {
    image: useRef<HTMLInputElement>(null),
    camera: useRef<HTMLInputElement>(null),
    file: useRef<HTMLInputElement>(null),
  };
  const run = (t: Tool) => {
    if (t === 'emoji') setOpen((o) => (o === 'emoji' ? null : 'emoji'));
    else inputs[t].current?.click();
  };
  const picked = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    const photo = await readImage(f);
    onAttach(photo ? { photo } : { file: { name: f.name, size: fileSize(f.size) } });
  };
  const rest = (Object.keys(TOOL) as Tool[]).filter((t) => !tools.includes(t));
  const glyph = (label: string, as: Glyph, onClick: () => void, expanded?: boolean) => (
    <Tooltip key={label} label={label}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={expanded}
        onClick={onClick}
        className={
          'flex shrink-0 items-center justify-center rounded-[var(--border-radius-md)] ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
        }
      >
        <Icon as={as} size={16} />
      </button>
    </Tooltip>
  );
  return (
    <>
      <div className="h-px w-full bg-[var(--border-neutral-default)]" data-node="1073:7201" />
      <div className="flex w-full items-center justify-between px-[16px] pb-[16px] pt-[12px]" data-node="1073:7202">
        <input ref={inputs.image} type="file" accept="image/*" hidden onChange={picked} />
        <input ref={inputs.camera} type="file" accept="image/*" capture="environment" hidden onChange={picked} />
        <input ref={inputs.file} type="file" hidden onChange={picked} />
        {/* ONE KIND OF BUTTON, ON ONE 16 GAP (owner's correction,
            2026-12-14). `btn-plus` 1073:7206 carried a p-8 box the other
            tools did not, which opened a 24 gap before it against 16
            between the rest, and gave it a glyph lift nothing else had.
            These are transparent icon buttons, so like the post's More
            they are the bare glyph with a tooltip: no breathe, since a
            breathe with no surface behind it has nothing to show. */}
        <div ref={row} className="relative flex items-center gap-[16px] text-[var(--icons-neutral-default)]">
          {tools.map((t) => glyph(TOOL[t].label, TOOL[t].glyph, () => run(t), t === 'emoji' ? open === 'emoji' : undefined))}
          {glyph('More options', PlusSignIcon, () => setOpen((o) => (o === 'more' ? null : 'more')), open === 'more')}
          {open === 'more' && (
            <PanelDropdown
              label="More options"
              place="above-left"
              width={200}
              onClose={() => setOpen((o) => (o === 'more' ? null : o))}
              rows={rest.map((t) => ({ ...TOOL[t], onSelect: () => run(t) }))}
            />
          )}
          {open === 'emoji' && (
            <div
              role="group"
              aria-label="Emoji"
              className={
                'absolute bottom-[calc(100%+8px)] left-0 z-50 grid w-max grid-cols-6 gap-[4px] rounded-[16px] p-[8px] ' +
                'border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] ' +
                'shadow-[0_1px_10px_0_rgba(0,0,0,0.02),1px_0_10px_0_rgba(0,0,0,0.02)] ' +
                'origin-bottom-left motion-safe:animate-[rb-tip-in_200ms_cubic-bezier(.34,1.4,.64,1)_both]'
              }
            >
              {EMOJI.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-label={e}
                  onClick={() => onEmoji(e)}
                  className="grid size-[32px] place-items-center rounded-[8px] text-[18px] leading-none transition-colors hover:bg-[var(--surface-primary-subtle)]"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-[16px]">
          {onCancel && <ButtonText color="black" onClick={onCancel}>Cancel</ButtonText>}
          <Button tone="fill" disabled={!ready} onClick={onPost}>
            {action}
          </Button>
        </div>
      </div>
    </>
  );
}

/**
 * COMPOSE REPLY — `modal-card` 1075:6821, 560x333, opened from `home / post`.
 *
 * Built from `figma-screens/home/compose-reply.png` (the frame's export,
 * 3x), measured in css px from the card's top-left:
 *
 *     post avatar 40 at (20, 20); text column at x 66 (a 6 gap)
 *     header row  20..40    name Title 4B, tick, handle, dot, time; a 16
 *                           more glyph flush to the 20 right padding
 *     body        48..108   Body 3A in text/default/BODY, 8 under the header
 *     thread      1px border/neutral/default, x 40, from 4 under the post
 *                           avatar down into the reply avatar
 *     reply avatar 124..164 (16 under the body); name over handle, no gap
 *     textarea    from 174 (10 under the handle) to the rule
 *     rule + toolbar 1 + 60
 *                                                     = 333  ✓ 1075:6821
 *
 * The header row is `Reply`'s 1183:5471 construction (one line, gap 6) and
 * the body ink is Neutral 800, read off the export (40,35,35), not heading.
 */
export function ComposeReply({
  open,
  onClose,
  onPost,
  post,
  me,
}: {
  open: boolean;
  onClose: () => void;
  onPost?: (text: string, nsfw: boolean, media: PostMediaSpec | null) => void;
  /** The post being replied to. */
  post: { name: string; handle: string; time: string; body: string; avatar?: AvatarName; avatarSrc?: string; verified?: boolean };
  /** The author of the reply. */
  me: { name: string; handle: string; avatar?: AvatarName; avatarSrc?: string; verified?: boolean };
}) {
  const [text, setText] = useState('');
  const [nsfw, setNsfw] = useState(false);
  const [attached, setAttached] = useState<Attached>(null);
  const close = () => {
    setText('');
    setNsfw(false);
    setAttached(null);
    onClose();
  };
  const guard = useLeave(text.trim().length > 0 || attached !== null, close);

  return (
    <Modal open={open} onClose={guard.leave} label={`Reply to ${post.handle}`}>
      <DiscardDialog guard={guard} title="Discard this reply?" body="What you’ve written will be lost." />
      {/* THE TOP BAR (owner's reference, audit item 14): close on the left;
          on the right, where the reference keeps Drafts, the NSFW tag, an
          orange pill led by the circular Check. */}
      <div className="flex w-full items-center justify-between px-[20px] pt-[16px]">
        <Tooltip label="Close">
          <button
            type="button"
            onClick={guard.leave}
            aria-label="Close"
            className="flex size-[20px] items-center justify-center rounded-full text-[var(--icons-neutral-default)]"
          >
            <Icon as={Cancel01Icon} size={20} />
          </button>
        </Tooltip>
        <CheckTag checked={nsfw} onChange={setNsfw} label="NSFW" />
      </div>
      <div className="flex w-full flex-col px-[20px] pt-[16px]" data-node="1075:6821">
        <div className="flex w-full items-start gap-[6px]">
          <div className="flex w-[40px] shrink-0 flex-col items-center self-stretch">
            <Avatar name={post.avatar} src={post.avatarSrc} person={post.name} size="lg" />
            <span aria-hidden className="mt-[4px] w-px flex-1 bg-[var(--border-neutral-default)]" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-[8px] pb-[16px]">
            <div className="flex w-full items-center gap-[6px] overflow-hidden">
              <span className={'shrink-0 text-[var(--text-default-heading)] ' + TITLE_4B}>{post.name}</span>
              {post.verified && <VerifiedBadge label={`${post.name} is verified`} />}
              <span className={'min-w-0 truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.handle}</span>
              <span aria-hidden className="size-[4px] shrink-0 rounded-full bg-[var(--icons-neutral-subtle)]" />
              <span className={'shrink-0 text-[var(--text-default-placeholder)] ' + BODY_4A}>{post.time}</span>
            </div>
            <p className={'w-full text-[var(--text-default-body)] ' + BODY_3A}>{post.body}</p>
            <p className={'w-full text-[var(--text-default-placeholder)] ' + BODY_4A}>
              Replying to <span className="text-[var(--text-default-highlight-blue)]">{post.handle}</span>
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-[6px]">
          <Avatar name={me.avatar} src={me.avatarSrc} person={me.name} size="lg" />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-[6px]">
              <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{me.name}</span>
              {me.verified && <VerifiedBadge label={`${me.name} is verified`} />}
            </div>
            <span className={'text-[var(--text-default-placeholder)] ' + BODY_4A}>{me.handle}</span>
          </div>
        </div>

        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Leave a reply..."
          aria-label="Leave a reply"
          className={
            'mt-[10px] h-[98px] w-full resize-none bg-transparent pl-[46px] text-[var(--text-default-heading)] outline-none ' +
            'placeholder:text-[var(--text-default-placeholder)] ' + BODY_3A
          }
        />
      </div>

      <AttachedRow attached={attached} onRemove={() => setAttached(null)} />
      <ComposerToolbar
        tools={['image', 'camera', 'emoji']}
        ready={text.trim().length > 0 || attached !== null}
        action="REPLY"
        onAttach={setAttached}
        onEmoji={(e) => setText((t) => t + e)}
        onPost={() => {
          onPost?.(text, nsfw, asMedia(attached));
          close();
        }}
      />
    </Modal>
  );
}

/**
 * CHECK TAG — the NSFW toggle in both compose modals, top right: an ORANGE pill (Warning 50, a
 * Warning 700 label in Title 6; owner, 2026-12-21, it was blue), led by a 16 circular check in `Check`'s drawing (audit item
 * 14). One button with `role="checkbox"`: `Check`'s circle is a radio input,
 * which a second click cannot turn off, and a toggle has to.
 */
function CheckTag({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={
        'inline-flex h-[28px] items-center gap-[6px] rounded-[var(--border-radius-round)] pl-[6px] pr-[12px] ' +
        'bg-[var(--surface-warning-subtle)] text-[var(--text-warning-default-hover)] transition-colors ' +
        'hover:bg-[var(--border-warning-subtle-hover)] ' + TITLE_6
      }
    >
      <span
        aria-hidden
        className={
          'grid size-[16px] place-items-center rounded-full p-[2px] transition-colors ' +
          (checked
            ? 'bg-[var(--surface-warning-default)] text-[var(--text-neutral-heading)]'
            : 'bg-[var(--surface-neutral-default)] shadow-[inset_0_0_0_1px_var(--icons-warning-default)]')
        }
      >
        {checked && <Icon as={Tick02Icon} size={12} />}
      </span>
      {label}
    </button>
  );
}
