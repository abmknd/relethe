import { useEffect, useRef, useState } from 'react';
import { Burst, POP_OFF, POP_ON } from './Burst';
import { BREATHE_BUTTON, BREATHE_GLYPH, BREATHE_SURFACE } from './breathe';
import { Tick02Icon } from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';
import { BadgeIcon } from './BadgeIcon';
import { Tooltip } from './Tooltip';

/**
 * BADGE BUTTON — Figma `Badge Button` 865:5792.
 *
 * TWO SIZES, AND THEY ARE THE SYSTEM'S OWN sm / md. `md` is `p-8` around a 16
 * glyph on a 240 radius — a 32 control, and the icon is 16, not 18. `sm` is
 * `p-4` around a 12, so 20, which is the control the Password field on
 * `settings / security` places (1278:26474) and which `FieldBadgeButton`
 * exported under its own name while it was the only place that drew one.
 *
 * They are one component because they are one object: same radius, same two
 * fills, same two inks, and the only things that move are the box and the
 * glyph, together. `FieldBadgeButton` is kept as a NAME for `sm` rather than
 * as a second drawing, so the twenty-odd call sites that already say it keep
 * working and nothing can drift between the two again.
 *
 * Two fills are placed:
 *
 *     865:6475  white, a 1px `text/neutral/deep` ring   the header controls
 *     865:6443  `surface/primary/subtle`, no ring       follow / message / socials
 *
 * INK IS A SEPARATE AXIS FROM FILL. This was wired the other way once, with
 * `subtle` implying blue ink, and it turned every follow and message button in
 * both right sidebars blue. Figma places the `Color=Neutral` glyph on those and
 * the `Color=Primary` one only in the socials row — same fill, different ink.
 *
 * The dot is `Badge Icon` `Size=sm` with a white ring, pinned 1.5 from the top
 * right corner — `absolute right-[1.5px] size-[6px] top-[1.5px]` on 865:6480.
 *
 * THE WRAPPER MUST BE `flex`. As a bare `<span>` it is inline, so it takes a
 * line box from the button's line-height and measures 6 x 24 rather than 6 x 6.
 * The dot then sits on the baseline 12.5 down instead of 1.5, and the offset
 * looks like it was never applied. Same failure as the header avatar, which was
 * `block` inside a button and measured 39 instead of 32: an inline box is sized
 * by typography, not by its contents.
 */
export function BadgeButton({
  label,
  glyph,
  size = 'md',
  tone = 'outline',
  ink = 'neutral',
  dot = false,
  mirrored = false,
  off = false,
  glyphSize,
  onClick,
  doneGlyph,
  doneLabel,
  done: doneProp,
}: {
  label: string;
  glyph: Glyph;
  /** `md` is the 32 on a 16 glyph; `sm` is the 20 on a 12; `action` is the 28 on
   *  a 16 that a post's own actions are (the pin). */
  size?: 'sm' | 'action' | 'md';
  /** `neutral` is Grey 50, for the answer that turns something down. */
  tone?: 'outline' | 'subtle' | 'neutral';
  ink?: 'neutral' | 'primary';
  /** `yellow`: the salon call's, 8 across (owner's design, 2026-12-27). */
  dot?: boolean | 'yellow';
  /**
   * The glyph inside an `md`, which is 16 everywhere except inside a `Fields`
   * 1280:24527, where the add control draws a 12. The BOX stays 32 either way
   * — it has to, because the field is 48 and that is `py-8` around a 32 — so
   * this changes the glyph and widens the padding around it, rather than
   * shrinking the target. An `sm` is always 12 and ignores this.
   */
  glyphSize?: 12 | 16;
  /** Figma mirrors a couple of glyphs in place. The flip belongs to the usage,
   *  not to the exported file, so it is applied here. */
  mirrored?: boolean;
  /** Can't be pressed for now. It still takes focus and shows its tooltip, so
   *  `label` says why ("Iris is sharing"). */
  off?: boolean;
  onClick?: () => void;
  /**
   * A TOGGLE WITH A SUCCESS STATE (owner, 2026-12-17). With a `doneGlyph`
   * the button flips between its glyph and this one: FOLLOW's plus turns
   * into a check. Turning on, the new glyph squashes in and the burst sprays
   * in the button's ink, and the ink goes blue; turning off, a small dip.
   */
  doneGlyph?: Glyph;
  /** What the button says once done: "Following Ana Duarte". */
  doneLabel?: string;
  /** CONTROLLED: the caller says when it is done (Copy link is done once
   *  the copy lands, and undone 1.6s later). Clicks then only call
   *  `onClick`; the pop and burst follow the prop. */
  done?: boolean;
}) {
  const sm = size === 'sm';
  /* The dot's middle is on the glyph's own corner. On the button's edge, which is a faint
     line, it looked adrift (owner, 2026-12-30). */
  const dotAt = ((sm ? 20 : size === 'action' ? 28 : 32) - (sm ? 12 : glyphSize ?? 16)) / 2 - (dot === 'yellow' ? 4 : 3);
  const [press, setPress] = useState({ n: 0, on: Boolean(doneProp) });
  const controlled = doneProp !== undefined;
  const last = useRef(doneProp);
  useEffect(() => {
    if (!controlled || last.current === doneProp) return;
    last.current = doneProp;
    setPress((p) => ({ n: p.n + 1, on: Boolean(doneProp) }));
  }, [controlled, doneProp]);
  const done = Boolean(doneGlyph) && press.on;
  const shown = done && doneGlyph ? doneGlyph : glyph;
  /* The tick is drawn at two thirds of the plus's width in the same 16 box, so it
     read as a speck. Half as big again, the two are the same size (owner,
     2026-12-26). */
  const drawn = (sm ? 12 : (glyphSize ?? 16)) * (done && shown === Tick02Icon ? 1.5 : 1);
  const name = done && doneLabel ? doneLabel : label;
  return (
    <Tooltip label={name}>
      <button
        type="button"
        aria-label={name}
        aria-disabled={off || undefined}
        aria-pressed={doneGlyph ? done : undefined}
        onClick={() => {
          if (off) return;
          if (doneGlyph && !controlled) setPress((p) => ({ n: p.n + 1, on: !p.on }));
          onClick?.();
        }}
        /* THE BREATHE, not the text buttons' ripple: the fill and ring are
           their own layer and grow 2px on every side on hover while the
           glyph holds its size and centre. See `breathe.ts`. */
        className={
          BREATHE_BUTTON + ' relative ' +
          (sm ? 'size-[20px] ' : size === 'action' ? 'size-[28px] ' : 'size-[32px] ') +
          (off ? 'cursor-not-allowed [&>*]:!transform-none text-[var(--icons-disabled-on-color)]' : ink === 'primary' || done ? 'text-[var(--icons-primary-default)]' : 'text-[var(--icons-neutral-default)]')
        }
        data-node={sm ? '1278:26474' : '865:5792'}
      >
        <span
          aria-hidden
          className={
            BREATHE_SURFACE + ' ' +
            (tone === 'subtle'
              ? 'bg-[var(--surface-primary-subtle)]'
              : tone === 'neutral' ? 'bg-[var(--surface-neutral-subtle)]'
              : 'shadow-[inset_0_0_0_1px_var(--text-neutral-deep)] bg-[var(--surface-neutral-default)]')
          }
        />
        <span
          key={press.n}
          className={'relative flex ' + (press.n === 0 ? '' : press.on ? POP_ON : POP_OFF)}
        >
          <Icon as={shown} size={drawn} className={BREATHE_GLYPH + (mirrored ? ' -scale-x-100' : '')} />
        </span>
        {doneGlyph && press.n > 0 && press.on && <Burst key={'burst' + press.n} />}
        {dot && (
          <span className="absolute flex" style={{ top: dotAt, right: dotAt }}>
            <BadgeIcon size={dot === 'yellow' ? 'md' : 'sm'} status={dot === 'yellow' ? 'secondary' : 'default'} ring />
          </span>
        )}
      </button>
    </Tooltip>
  );
}
