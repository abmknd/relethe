import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Cancel01Icon, PlayIcon } from '../../assets/system_icons';
import playGlyph from '../assets/media-glyphs/play.png';
import pauseGlyph from '../assets/media-glyphs/pause.png';
import volumeGlyph from '../assets/media-glyphs/volume.png';
import muteGlyph from '../assets/media-glyphs/mute.png';
import expandGlyph from '../assets/media-glyphs/expand.png';
import shrinkGlyph from '../assets/media-glyphs/shrink.png';
import moreGlyph from '../assets/media-glyphs/more.png';
import { HOVER_GLYPH, HOVER_PRESS } from './Hover';
import { Icon } from './Icon';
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
 * THE GLYPHS ARE LIFTED FROM THE PICTURE, NOT FROM FIGMA. The icon set has no
 * pause, volume, mute, expand, shrink or vertical more, and the Figma MCP was
 * out of calls. Each is the button's disc cut from the picture and turned into
 * an alpha mask the size of the disc, so the glyph keeps its exact proportion
 * at any button size and only the colour is applied in code. Swap for the
 * Hugeicons nodes (pause 671:1776, volume-high 671:1759, more-vertical
 * 671:1814) through `scripts/import-figma-icons.mjs` when Figma can export.
 */

export type MediaGlyphName = 'play' | 'pause' | 'volume' | 'mute' | 'expand' | 'shrink' | 'more';

const GLYPH: Record<MediaGlyphName, string> = {
  play: playGlyph,
  pause: pauseGlyph,
  volume: volumeGlyph,
  mute: muteGlyph,
  expand: expandGlyph,
  shrink: shrinkGlyph,
  more: moreGlyph,
};

/**
 * The buttons' material: dark glass with a light rim, as the picture draws it.
 * A 40% heading-black over the frame with a 4px blur behind, and a 1px white
 * ring at 40% for the rim. Alpha is the material, which is the one thing
 * tokens.css allows it to be.
 */
const MEDIA_GLASS =
  'bg-[var(--surface-neutral-deep)]/40 backdrop-blur-[4px] ' +
  'shadow-[inset_0_0_0_1px_rgb(255_255_255/0.4)] text-[var(--text-neutral-heading)]';

/**
 * `Video Media` 1206:26114's RESTING play button, which is not the control
 * bar's. Figma draws the frame before play as a 15% black wash and one WHITE
 * glass button in the centre: `action-glass`, `rgba(255,255,255,0.5)` with a
 * GLASS 4 effect (a 4px background blur) and a `border-neutral-default`
 * hairline, around a 16 Play in `icons/neutral/default`, `p-8`.
 */
const ACTION_GLASS =
  'bg-[rgba(255,255,255,0.5)] backdrop-blur-[4px] ' +
  'border-[length:var(--border-width-sm)] border-[var(--border-neutral-default)]';

/** A round glass media button. `size` is the disc; the glyph is drawn at the
 *  disc's size because each mask already carries its own margin. The hover
 *  is the content's: the glyph drifts up, the glass does not change. */
export function GlassButton({
  glyph, label, onClick, size = 20, pressed,
}: {
  glyph: MediaGlyphName;
  label: string;
  onClick?: () => void;
  size?: number;
  pressed?: boolean;
}) {
  const url = GLYPH[glyph];
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className={
        'grid shrink-0 place-items-center rounded-[var(--border-radius-round)] ' + MEDIA_GLASS + ' ' + HOVER_PRESS + ' ' +
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
      }
      style={{ width: size, height: size }}
    >
      <span
        aria-hidden
        className={'block bg-current ' + HOVER_GLYPH}
        style={{
          width: size, height: size,
          maskImage: `url("${url}")`, WebkitMaskImage: `url("${url}")`,
          maskSize: '100% 100%', WebkitMaskSize: '100% 100%',
        }}
      />
    </button>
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
  const shown = awake || !playing || menu;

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
            className={
              'absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center ' +
              'rounded-[var(--border-radius-round)] p-[8px] text-[var(--icons-neutral-default)] ' +
              ACTION_GLASS + ' ' + HOVER_PRESS + ' ' +
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
            }
          >
            <Icon as={PlayIcon} size={16} className={HOVER_GLYPH} />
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
            <GlassButton
              glyph={muted ? 'mute' : 'volume'}
              label={muted ? 'Unmute' : 'Mute'}
              pressed={muted}
              onClick={() => setMuted((m) => !m)}
              size={btn}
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
 * aspect as large as the window allows, and the post's action bar sits under
 * it so you can like or echo without closing. Escape, the close button and a
 * click on the dark all close it.
 *
 * Portalled to `body` with `rebrand-root`, for the reasons spelled out on
 * `Modal`: a sticky rail traps anything that is not.
 */
export function MediaViewer({
  open, onClose, children, actions, label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** The post's action bar, drawn under the media. */
  actions?: ReactNode;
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
      className="rebrand-root fixed inset-0 z-[110] flex flex-col items-center justify-center gap-[16px] bg-[var(--surface-neutral-deep)]/90 p-[64px]"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button
        ref={close}
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={
          'absolute left-[20px] top-[20px] grid size-[40px] place-items-center rounded-[var(--border-radius-round)] ' +
          MEDIA_GLASS + ' ' + HOVER_PRESS + ' ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-primary-default)]'
        }
      >
        <Icon as={Cancel01Icon} size={20} className={HOVER_GLYPH} />
      </button>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">{children}</div>
      {actions && <div className="flex shrink-0 items-center">{actions}</div>}
    </div>,
    document.body,
  );
}
