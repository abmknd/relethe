import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowExpandRoundIcon, ArrowShrinkRoundIcon, Cancel01Icon, MoreVerticalCircle01Icon, PauseIcon, PlayIcon,
  PlayMediaIcon, VolumeHighIcon, VolumeOff02Icon,
} from '../../assets/system-icons';
import { Icon, type Glyph } from './Icon';
import { Tooltip } from './Tooltip';
import { BREATHE_BUTTON, BREATHE_SURFACE } from './breathe';
import { BODY_5A, TITLE_6 } from './type';

/**
 * MEDIA — the post's video player, its glass buttons, and the expanded viewer.
 *
 * Built 2026-12-14 from the owner's picture of the Figma media buttons and of
 * a `Video Media` in play, with Substack's expanded image and video as the
 * reference for the viewer. Measured off the in-post picture, which is 1152
 * wide for the 384 post column, so 3x:
 *
 *     buttons    20 round glass discs, white glyph. Play 12 in from the left,
 *                volume, expand and more 12 in from the right on a 10 gap
 *     time       "00:00 / 00:00" beside play, white
 *     progress   3 tall, 12 from each side and 8 from the bottom; played in
 *                Neutral 500 (`text/default/subtle`, read 112,108,108), the
 *                rest Blue 50 (`surface/primary/subtle`, read 242,242,254)
 *
 * GLYPHS. All from the icon set, exported by hand by the owner on the media
 * button's own 12px grid (2026-12-14): play, pause, volume on and off,
 * expand, shrink and the vertical more. They replace alpha masks once cut
 * from a picture of the buttons.
 */

/** The media glyphs by role, so callers name what the button does. */
const GLYPH = {
  play: PlayMediaIcon,
  pause: PauseIcon,
  expand: ArrowExpandRoundIcon,
  shrink: ArrowShrinkRoundIcon,
  more: MoreVerticalCircle01Icon,
} as const;

export type MediaGlyphName = keyof typeof GLYPH;

/**
 * The buttons' material, from the owner's Figma export of the media button
 * (`Type=volume`, 2026-12-14): black at 40% for the body, and a 1px rim of
 * black at 50% CENTRED ON THE EDGE (the export draws the body at 0.5..20.5
 * and the rim as the band 0..1), so half the rim sits outside the body and
 * half over it: a 0.5 shadow out plus a 0.5 inset is exactly that band. An
 * outline at -0.5px is not, since Chrome rounds the offset to a whole pixel. The 4px
 * blur behind is the GLASS 4 effect, which an SVG export cannot carry.
 *
 * It replaces a white-rimmed glass inferred from a photo before the export
 * existed.
 */
const MEDIA_GLASS =
  'bg-[rgb(0_0_0/0.4)] backdrop-blur-[4px] shadow-[0_0_0_0.5px_rgb(0_0_0/0.5),inset_0_0_0_0.5px_rgb(0_0_0/0.5)] ' +
  'text-[var(--text-neutral-heading)]';

/**
 * `Video Media` 1206:26114's RESTING play button, which is not the control
 * bar's. Figma draws the frame before play as a 15% black wash and one WHITE
 * glass button in the centre: `action-glass`, `rgba(255,255,255,0.5)` with a
 * GLASS 4 effect (a 4px background blur) and a `border-neutral-default`
 * (#f2f2f2) hairline, around a SOLID WHITE 16 play, `p-8`. Checked against
 * the owner's picture: the fill reads exactly white at 50% over the frame,
 * the ring #f2f2f2 at 1px, the triangle white.
 */
const ACTION_GLASS =
  'bg-[rgba(255,255,255,0.5)] backdrop-blur-[4px] ' +
  'border-[length:var(--border-width-sm)] border-[var(--border-neutral-default)]';

/** The media buttons' dark glass and white ink on something you read rather
 *  than press: when a room was made, on its banner (owner, 2026-12-24). It is
 *  `Tag` `sm`'s box, so the two sit level. */
export function GlassTag({ children }: { children: ReactNode }) {
  return (
    <span className={'inline-flex shrink-0 items-center whitespace-nowrap rounded-[var(--border-radius-md)] px-[10px] py-[2px] ' + TITLE_6 + ' ' + MEDIA_GLASS}>
      {children}
    </span>
  );
}

/** A round glass media button. `size` is the disc; the glyph is drawn at the
 *  disc's size because each mask already carries its own margin. The hover is
 *  the breathe above. */
export function GlassButton({
  glyph, icon, label, onClick, size = 20, pressed,
}: {
  /** One of the media glyphs, by role. */
  glyph?: MediaGlyphName;
  /** Any other glyph from the icon set. Wins over `glyph`. Either way it is
   *  drawn at 12 in every 20 of the disc, its box in the owner's export. */
  icon?: Glyph;
  label: string;
  onClick?: () => void;
  size?: number;
  pressed?: boolean;
}) {
  const G = icon ?? (glyph ? GLYPH[glyph] : undefined);
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        className={BREATHE_BUTTON + ' relative text-[var(--text-neutral-heading)]'}
        style={{ width: size, height: size }}
      >
        <span aria-hidden className={BREATHE_SURFACE + ' ' + MEDIA_GLASS} />
        {G && <Icon as={G} size={Math.round((size * 12) / 20)} className="relative" />}
      </button>
    </Tooltip>
  );
}

/**
 * THE VOLUME CONTROL (owner's export, 2026-12-14: `Type=volume, Status=active
 * | inactive`, 75 x 21 at the 20px button).
 *
 * ONE ELEMENT THAT MORPHS, not a button swapped for a pill. Closed it is a
 * 20 disc with the speaker centred; tapping it widens the same glass to the
 * left, anchored at its right edge, and the slider is uncovered from behind
 * the speaker as the glass grows. Tapping the speaker again folds it back the
 * same way; so does a press anywhere outside. The speaker never mutes from a
 * tap: the level does that, by dragging it to the start.
 *
 * Measured off the export, in units of the 20 button (`u`):
 *
 *     glass    74 x 20, round, the media material above
 *     track    6 in from the left, 46 long, 3 tall, white, round
 *     level    from the track's start to 3 past the thumb's centre, in
 *              Neutral 200 (`border/neutral/subtle`, #dbdada)
 *     thumb    a 6 white disc whose centre runs from 3 to 43 along the track
 *     speaker  a 12 box, 4 after the track and 6 in from the right (4 when
 *              closed, which is what centres it in the disc)
 *
 * Muted is `Status=inactive`: the thumb at the start, the level a 6 stub and
 * the sound-off speaker. Arrow keys step the level by 10%.
 *
 * Motion: the width on a long ease-out (520ms), so the glass stretches out
 * and settles; the slider fades in once the glass is under way and out first
 * on the way back. Closed, the glass breathes on hover like every icon button.
 */
function VolumeControl({
  size, muted, volume, onVolume, onOpenChange,
}: {
  size: number;
  muted: boolean;
  volume: number;
  onVolume: (v: number) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const u = size / 20;
  const level = muted ? 0 : volume;

  useEffect(() => {
    onOpenChange?.(open);
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key);
    };
  }, [open, onOpenChange]);

  const setFrom = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return;
    const t = (clientX - r.left - 3 * u) / (r.width - 6 * u);
    onVolume(Math.min(1, Math.max(0, t)));
  };

  const EASE = 'cubic-bezier(.22,1,.36,1)';

  return (
    <div ref={wrap} className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        role="group"
        aria-label="Volume"
        onClick={(e) => {
          e.stopPropagation();
          if (!open) setOpen(true);
        }}
        className={'group/breathe absolute right-0 top-0 h-full ' + (open ? '' : 'cursor-pointer')}
        style={{ width: open ? 74 * u : size, transition: `width 520ms ${EASE}` }}
      >
        {/* The glass. Closed, it breathes out 2px on hover; open, it holds. */}
        <span
          aria-hidden
          className={
            'pointer-events-none absolute inset-0 rounded-[var(--border-radius-round)] ' + MEDIA_GLASS + ' ' +
            'transition-[inset] duration-[450ms] ease-[cubic-bezier(.37,0,.63,1)] motion-reduce:transition-none ' +
            (open ? '' : 'group-hover/breathe:-inset-[2px]')
          }
        />
        <div
          className="relative flex h-full items-center justify-end overflow-hidden rounded-[var(--border-radius-round)]"
          style={{
            paddingRight: open ? 6 * u : 4 * u,
            gap: 4 * u,
            transition: `padding 520ms ${EASE}`,
          }}
        >
          <div
            ref={track}
            role="slider"
            tabIndex={open ? 0 : -1}
            aria-hidden={!open}
            aria-label="Volume level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(level * 100)}
            className={
              'relative shrink-0 cursor-pointer touch-none outline-none ' +
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
              (open ? '' : 'pointer-events-none')
            }
            style={{
              width: 46 * u,
              height: size,
              opacity: open ? 1 : 0,
              transition: open ? `opacity 280ms ${EASE} 140ms` : `opacity 160ms ${EASE}`,
            }}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              setFrom(e.clientX);
            }}
            onPointerMove={(e) => { if (dragging.current) setFrom(e.clientX); }}
            onPointerUp={() => { dragging.current = false; }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') onVolume(Math.min(1, level + 0.1));
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') onVolume(Math.max(0, level - 0.1));
            }}
          >
            <span
              className="absolute left-0 top-1/2 w-full -translate-y-1/2 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)]"
              style={{ height: 3 * u }}
            />
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 rounded-[var(--border-radius-round)] bg-[var(--border-neutral-subtle)]"
              style={{ height: 3 * u, width: (6 + 40 * level) * u }}
            />
            <span
              className="absolute top-1/2 -translate-y-1/2 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default)]"
              style={{ width: 6 * u, height: 6 * u, left: 40 * level * u }}
            />
          </div>
          <Tooltip label={open ? 'Close volume' : 'Volume'}>
            <button
              type="button"
              aria-label={open ? 'Close volume' : 'Volume'}
              aria-expanded={open}
              onClick={(e) => {
                e.stopPropagation();
                setOpen((o) => !o);
              }}
              className="grid shrink-0 place-items-center rounded-[var(--border-radius-round)] text-[var(--text-neutral-heading)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]"
              style={{ width: 12 * u, height: 12 * u }}
            >
              <Icon as={muted || volume === 0 ? VolumeOff02Icon : VolumeHighIcon} size={12 * u} />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

const clock = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
};

/**
 * `Video Media` 1206:26114, playing.
 *
 * The controls sit on the frame at rest, as the picture shows them, and fade
 * out after two quiet seconds while the video plays; any pointer movement over
 * the frame brings them back. EXPAND opens the post's expanded viewer at the
 * same moment of the clip; inside the viewer the same button is SHRINK and
 * closes it.
 *
 * `large` is the viewer's size: 32 buttons, 20 in from the edge, so the
 * controls stay in proportion to a frame that fills the screen.
 */
export function VideoPlayer({
  src, poster, aspect = '1280/720', large = false, startAt = 0, autoPlay = false,
  onExpand, onShrink, rounded = true,
}: {
  src?: string;
  poster?: string;
  aspect?: string;
  large?: boolean;
  startAt?: number;
  autoPlay?: boolean;
  /** Opens the viewer, handed the current time so playback carries over. */
  onExpand?: (time: number) => void;
  onShrink?: () => void;
  rounded?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [volOpen, setVolOpen] = useState(false);
  const [time, setTime] = useState(startAt);
  const [duration, setDuration] = useState(0);
  const [awake, setAwake] = useState(true);
  const [menu, setMenu] = useState(false);
  /* PRE-PLAY. Until the first play the frame is Figma's resting state, the
     centre button alone; the control bar arrives with playback. The viewer
     opens already playing, so it starts past this. */
  const [started, setStarted] = useState(autoPlay);
  const idle = useRef<number | undefined>(undefined);

  const wake = () => {
    setAwake(true);
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setAwake(false), 2000);
  };
  useEffect(() => () => window.clearTimeout(idle.current), []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  const btn = large ? 32 : 20;
  const inset = large ? 'px-[20px] pb-[20px]' : 'px-[12px] pb-[8px]';
  const shown = awake || !playing || menu || volOpen;
  useEffect(() => {
    if (ref.current) ref.current.volume = volume;
  }, [volume]);

  return (
    <div
      className={'group/video relative w-full overflow-hidden bg-[var(--surface-neutral-deep)] ' + (rounded ? 'rounded-[12px]' : '')}
      style={{ aspectRatio: aspect }}
      onPointerMove={wake}
      data-node="1206:26114"
    >
      {src ? (
        <video
          ref={ref}
          src={src}
          poster={poster}
          playsInline
          preload="metadata"
          muted={muted}
          autoPlay={autoPlay}
          onClick={toggle}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            if (startAt) e.currentTarget.currentTime = startAt;
          }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => { setPlaying(true); setStarted(true); wake(); }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          className="size-full cursor-pointer object-cover"
        />
      ) : (
        poster && <img src={poster} alt="" className="size-full object-cover" />
      )}

      {!started && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[var(--surface-neutral-deep)]/15" />
          <button
            type="button"
            aria-label="Play video"
            onClick={toggle}
            /* 34 = 16 glyph + 8 + 8 + the 1px ring each side, as measured
               off the owner's picture (98px at 2.94x). Centred by inset, not
               by translate, so the press scale has nothing to fight. */
            className={
              BREATHE_BUTTON + ' absolute inset-0 m-auto size-[34px] text-[var(--text-neutral-heading)]'
            }
          >
            <span aria-hidden className={BREATHE_SURFACE + ' ' + ACTION_GLASS} />
            {/* SOLID WHITE. The glyph is the stroked `play`; filling it with
                the same ink gives Figma's filled triangle with its rounded
                corners kept by the stroke. */}
            <Icon as={PlayIcon} size={16} className="relative [&_svg]:fill-current" />
          </button>
        </>
      )}

      <div
        className={
          'absolute inset-x-0 bottom-0 flex flex-col gap-[8px] pt-[24px] transition-opacity duration-[400ms] ' +
          'ease-[cubic-bezier(.37,0,.63,1)] ' + inset + ' ' +
          (!started ? 'pointer-events-none opacity-0' : shown ? 'opacity-100' : 'pointer-events-none opacity-0')
        }
        aria-hidden={!started}
      >
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-[6px]">
            <GlassButton glyph={playing ? 'pause' : 'play'} label={playing ? 'Pause' : 'Play'} onClick={toggle} size={btn} />
            <span
              className={
                'whitespace-nowrap text-[var(--text-neutral-heading)] tabular-nums [text-shadow:0_0_6px_rgb(0_0_0/0.35)] ' +
                (large ? BODY_5A : TITLE_6)
              }
            >
              {clock(time)} / {clock(duration)}
            </span>
          </div>
          <div className="relative flex items-center gap-[10px]">
            <VolumeControl
              size={btn}
              muted={muted}
              volume={volume}
              onVolume={(v) => {
                setVolume(v);
                setMuted(v === 0);
              }}
              onOpenChange={setVolOpen}
            />
            {onShrink ? (
              <GlassButton glyph="shrink" label="Exit full view" onClick={onShrink} size={btn} />
            ) : (
              onExpand && (
                <GlassButton
                  glyph="expand"
                  label="Full view"
                  onClick={() => {
                    ref.current?.pause();
                    onExpand(ref.current?.currentTime ?? 0);
                  }}
                  size={btn}
                />
              )
            )}
            <GlassButton glyph="more" label="More options" onClick={() => setMenu((m) => !m)} size={btn} pressed={menu} />
            {menu && src && (
              <div
                role="menu"
                className={
                  'absolute bottom-full right-0 mb-[8px] flex flex-col rounded-[var(--border-radius-md)] p-[4px] ' + MEDIA_GLASS
                }
              >
                <a
                  role="menuitem"
                  href={src}
                  download
                  onClick={() => setMenu(false)}
                  className={'whitespace-nowrap rounded-[6px] px-[10px] py-[6px] ' + TITLE_6}
                >
                  Download video
                </a>
              </div>
            )}
          </div>
        </div>
        {/* The progress line. A range input under the paint carries seeking
            and keyboard steps, so the bar itself stays the picture's 3px. */}
        <div className="relative h-[3px] w-full">
          <div className="absolute inset-0 rounded-[var(--border-radius-round)] bg-[var(--surface-primary-subtle)]" />
          <div
            className="absolute inset-y-0 left-0 rounded-[var(--border-radius-round)] bg-[var(--text-default-subtle)]"
            style={{ width: duration ? `${(time / duration) * 100}%` : '0%' }}
          />
          <input
            type="range"
            aria-label="Seek"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (ref.current) ref.current.currentTime = t;
              setTime(t);
            }}
            onClick={(e) => e.stopPropagation()}
            className="absolute -inset-y-[6px] inset-x-0 h-[15px] w-full cursor-pointer opacity-0"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * THE EXPANDED VIEWER — one photo or the video, over the page.
 *
 * Substack's pattern, in the kit's materials: the page goes 90% to the black
 * token, a glass close button sits top-left, the media is centred at its own
 * aspect as large as the window allows, and NOTHING else on the dark: no
 * action bar (owner, 2026-12-21). Escape, the close button and a
 * click on the dark all close it.
 *
 * Portalled to `body` with `app-root`, for the reasons spelled out on
 * `Modal`: a sticky rail traps anything that is not.
 */
export function MediaViewer({
  open, onClose, children, label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
}) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = overflow;
      back?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal
      aria-label={label}
      className="app-root fixed inset-0 z-[110] flex flex-col items-center justify-center gap-[16px] bg-[var(--surface-neutral-deep)]/90 p-[64px]"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button
        ref={close}
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={BREATHE_BUTTON + ' absolute left-[20px] top-[20px] size-[40px] text-[var(--text-neutral-heading)]'}
      >
        <span aria-hidden className={BREATHE_SURFACE + ' ' + MEDIA_GLASS} />
        <Icon as={Cancel01Icon} size={20} className="relative" />
      </button>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">{children}</div>
    </div>,
    document.body,
  );
}
