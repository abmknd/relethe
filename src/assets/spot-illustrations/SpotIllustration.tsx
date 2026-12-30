import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Profile } from './profile';
import { VERT } from './vert';

/**
 * SPOT ILLUSTRATION — the WebGL host every animated asset renders through.
 *
 * One fullscreen triangle, one fragment shader, one draw call. It takes a
 * shader SOURCE rather than a name from a registry, so an asset file is
 * self-contained and importable on its own — an illustration is a module you
 * import, like any other asset in `src/assets`, not an entry in a table
 * somewhere else.
 *
 * WHAT IT TAKES CARE OF, none of which is optional in a real app:
 *
 *   REDUCED MOTION.  `prefers-reduced-motion` freezes the clock at a chosen
 *   still frame instead of dropping the asset. The picture is the message; the
 *   motion is decoration, so the decoration is what goes.
 *
 *   OFF-SCREEN PAUSE.  An IntersectionObserver stops the loop when the canvas
 *   scrolls away. Three of these on one page, all spinning while nobody looks,
 *   is a laptop fan for nothing.
 *
 *   TAB VISIBILITY.  rAF already throttles in a background tab, but the clock
 *   would keep accumulating and the animation would jump on return. The clock
 *   pauses with the tab.
 *
 *   CONTEXT LOSS.  Browsers drop GL contexts under memory pressure and the
 *   canvas silently goes black. The handler cancels the loop and rebuilds.
 *
 *   TEARDOWN.  Program, shaders, buffer and the context itself are released on
 *   unmount. A leaked GL context is not collected promptly and there is a hard
 *   per-page limit of them; leaking one per navigation kills the page.
 *
 *   THE FIRST SECOND (owner, 2026-12-24). A shader takes most of a second to
 *   compile, and the space stood empty while it did. Now the drawing's opening
 *   frame is a picture behind the canvas, there from the first paint; the
 *   shader compiles without holding up the page, and its own first frame, the
 *   same one, takes over. A drawing that opens on an empty stage has none.
 *
 * NO WEBGL, NO PROBLEM: the still stays. The asset is never the only carrier
 * of meaning.
 */

/**
 * THE TEMPORAL DITHER, from the retired hero (31d2b93).
 *
 * The Bayer threshold is stepped through eight whole-cell offsets at 12Hz, not
 * per frame. Whole cells because a sub-cell offset resamples the lattice and
 * shimmers; 12Hz because at 60 the stipple boils and at 0 it freezes into a
 * visible weave. These are the hero's numbers verbatim.
 */
const OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [3, 1], [6, 4], [1, 6], [5, 2], [2, 5], [7, 7], [4, 3],
];
const TEMPORAL_HZ = 12;

/** Started, not waited for: asking a shader whether it compiled stops the page
 *  until it has, which for these is most of a second. `build` asks once it is
 *  done. */
function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

/** The drawing's opening frame, on the canvas's own box. */
const posterOf = (src: string) => `url("${src}") center / auto 100% no-repeat`;

/** What a caller may set on any spot illustration. */
export type SpotProps = {
  /** HEIGHT in CSS pixels. The assets are composed against 180. */
  size?: number;
  className?: string;
  /**
   * BLEED: on a modal, let the modal clip, not the canvas. The canvas takes
   * the full width of the nearest dialog, or of the nearest element marked
   * `data-bleed` (sign-up's card, which is a page), and overflows its own block evenly
   * on both sides, so whatever travels sideways (a bird flying off, a train
   * passing, confetti across the width) runs to the dialog's clipped edge.
   * The subject's scale is unchanged: only the visible x range widens, and
   * each asset widens its off-card travel to match (halfWidth in the
   * prelude). Off a modal this does nothing: the natural width stands.
   */
  bleed?: boolean;
  /**
   * THE GROUND it stands on. On Blue 600 the ink turns white, with Blue 200
   * for the lift. An asset whose shading should turn over with it (a solid
   * that must fill where it is lit) reads `u_onblue`; only the brand mark
   * does, because only it is placed on blue.
   */
  surface?: 'light' | 'blue';
};

/** Each canvas's WEBGL_lose_context, kept outside the context so a parked
 *  (lost) canvas can still be asked to restore. */
const LOSERS = new WeakMap<HTMLCanvasElement, WEBGL_lose_context>();

export function SpotIllustration({
  source,
  size = 180,
  width,
  still,
  poster,
  field,
  prompt = false,
  className,
  bleed = false,
  surface = 'light',
}: SpotProps & {
  /** The fragment shader. Each asset module owns its own. */
  source: string;
  /**
   * Natural WIDTH. `p` is normalised by `u_res.y`, so widening the canvas
   * widens the visible x range and leaves the subject's scale untouched — which
   * is what assets whose pieces travel sideways need. Scales with `size`.
   */
  width: number;
  /** The frame to freeze on when motion is reduced. */
  still: number;
  /** Its frame at 0 seconds, 360 tall (`scripts/spot-posters.mjs`). Remake it
   *  when the opening frame changes. */
  poster?: string;
  /** An outer edge read from a file, for the prelude's `profile()`. Keep the
   *  function stable: a new one rebuilds the canvas. */
  field?: () => Profile;
  /** Its clock starts when it is mounted, not when its shader is ready, so something
   *  arriving is that much further in when it first shows. At most a second. */
  prompt?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [bleedW, setBleedW] = useState<number | null>(null);

  /* Measure the dialog this sits in, and follow it if it resizes. */
  useLayoutEffect(() => {
    if (!bleed || !ref.current) return;
    const root = ref.current.closest('[data-bleed], [role="dialog"]') as HTMLElement | null;
    if (!root) return;
    const read = () => setBleedW(Math.round(root.clientWidth));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(root);
    return () => ro.disconnect();
  }, [bleed]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Read the ink off the cascade so these follow the tokens like everything
    // else. Hard-coding #0000f2 here would be a fourth place the brand blue
    // lives, and the one nobody would think to update.
    const css = getComputedStyle(canvas);
    const hex = (v: string, fallback: string) => {
      /* The published build shortens #ffffff to #fff, which the dev server
         never does. Unread, white ink fell back to blue: blue on blue. */
      const s = (v.trim() || fallback).replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');
      const m = /^#?([0-9a-f]{6})$/i.exec(s);
      if (!m) return [0, 0, 0.95] as const;
      const n = parseInt(m[1], 16);
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
    };
    const onBlue = surface === 'blue';
    const ink = hex(css.getPropertyValue(onBlue ? '--color-white' : '--color-blue-600'), onBlue ? '#ffffff' : '#0000f2');
    /* The duotone's lift. Blue 500 rather than a tint of 600, so the two tones
       are both real ramp steps and the lighter one stays saturated — a washed
       tint is exactly the flatness this is meant to fix. */
    const ink2 = hex(css.getPropertyValue(onBlue ? '--color-blue-200' : '--color-blue-500'), onBlue ? '#ccccfc' : '#3333f5');
    const paper = hex(css.getPropertyValue('--surface-neutral-default'), '#ffffff');

    let raf = 0;
    let visible = false;
    /* PARKED: off screen, its context given back. A page can hold only about
       sixteen live WebGL contexts, and /prototype/states shows more marks than
       that, so a canvas builds only once it is near the viewport, loses its
       context when it leaves, and restores it on the way back. */
    let parked = false;
    let built = false;
    let waiting = 0;
    let clock = 0;
    let owed = prompt;
    const since = performance.now();
    let last = performance.now();
    let gl: WebGLRenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    /* The natural box is authored against 180 tall; scale the width with it so
       an asset keeps its framing at any size. */
    const cssW = bleedW ?? (width / 180) * size;
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(size * dpr);

    const cover = (on: boolean) => {
      canvas.style.background = on && poster ? posterOf(poster) : 'none';
    };
    cover(true);

    /** Calls `ready` once the program can draw. */
    const build = (ready: () => void) => {
      gl = (canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false }) ||
        canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
      if (!gl) return;
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) LOSERS.set(canvas, ext);
      if (gl.isContextLost()) {
        // Parked by an earlier mount: ask for it back; 'restored' rebuilds.
        LOSERS.get(canvas)?.restoreContext();
        return;
      }

      vs = compile(gl, gl.VERTEX_SHADER, VERT);
      fs = compile(gl, gl.FRAGMENT_SHADER, source);
      const made = gl.createProgram()!;
      prog = made;
      gl.attachShader(made, vs);
      gl.attachShader(made, fs);
      gl.linkProgram(made);
      const parallel = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
      const wait = () => {
        if (!gl || prog !== made || gl.isContextLost()) return;
        if (parallel && !gl.getProgramParameter(made, parallel.COMPLETION_STATUS_KHR)) {
          waiting = requestAnimationFrame(wait);
          return;
        }
        waiting = 0;
        if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
          // Surfaced rather than swallowed: a silent failure looks exactly like
          // "the designer's asset is missing", and costs an hour to find.
          console.error('[SpotIllustration] failed:', gl.getProgramInfoLog(made), fs && gl.getShaderInfoLog(fs));
          return;
        }
        setUp(gl, made);
        built = true;
        ready();
      };
      wait();
    };

    const setUp = (gl: WebGLRenderingContext, prog: WebGLProgram) => {
      gl.useProgram(prog);

      // One triangle that covers the clip cube — cheaper than two, and there is
      // no seam down the diagonal for the AA to catch on.
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      gl.viewport(0, 0, pxW, pxH);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), pxW, pxH);
      gl.uniform3f(gl.getUniformLocation(prog, 'u_ink'), ink[0], ink[1], ink[2]);
      gl.uniform3f(gl.getUniformLocation(prog, 'u_ink2'), ink2[0], ink2[1], ink2[2]);
      gl.uniform3f(gl.getUniformLocation(prog, 'u_field'), paper[0], paper[1], paper[2]);
      if (field) {
        const { size: n, data } = field();
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, n, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, data);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      }
      gl.uniform1f(gl.getUniformLocation(prog, 'u_onblue'), onBlue ? 1 : 0);
    };

    let covered = true;
    let temporalIndex = 0;
    let temporalAt = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (visible) clock += dt;

      // Step the dither offset on its own 12Hz clock, independent of the frame
      // rate — that is what keeps the stipple from boiling at 120Hz.
      if (now - temporalAt >= 1000 / TEMPORAL_HZ) {
        temporalAt = now;
        temporalIndex = (temporalIndex + 1) % OFFSETS.length;
      }

      if (gl && prog) {
        const off = OFFSETS[temporalIndex];
        gl.uniform2f(gl.getUniformLocation(prog, 'u_temporal'), off[0], off[1]);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), reduced ? still : clock);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (covered) {
          covered = false;
          cover(false);
        }
      }
      // A frozen asset needs exactly one frame, not sixty — and its dither must
      // freeze with it, or a "reduced motion" asset strobes on the spot.
      if (!reduced && visible) raf = requestAnimationFrame(frame);
      else raf = 0;
    };

    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    canvas.width = pxW;
    canvas.height = pxH;

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(waiting);
      raf = 0;
      waiting = 0;
      built = false;
      prog = null;
      covered = true;
      cover(true);
    };
    const onRestored = () => build(begin);
    const begin = () => {
      if (owed && visible) clock = Math.min(1, (performance.now() - since) / 1000);
      owed = false;
      if (visible) start();
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          if (parked) {
            parked = false;
            LOSERS.get(canvas)?.restoreContext();
          } else if (!prog) {
            build(begin);
          } else if (built) start();
        } else if (gl && prog && !parked && LOSERS.get(canvas)) {
          parked = true;
          cancelAnimationFrame(raf);
          raf = 0;
          LOSERS.get(canvas)!.loseContext();
        }
      },
      { threshold: 0, rootMargin: '200px 0px' },
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) { visible = false; return; }
      if (built && !parked) { visible = true; start(); }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(waiting);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        // DO NOT call WEBGL_lose_context here. A canvas only ever has ONE
        // context: `getContext` hands back the same object every time, and
        // losing it is permanent for that element. React StrictMode mounts an
        // effect, tears it down and mounts it again on the SAME canvas, so
        // force-losing on cleanup handed the second mount a dead context and
        // every compile on it failed with a null info log. It would do the same
        // on any real remount.
        //
        // Nothing leaks by omitting it: the objects above are released, and the
        // context goes when React drops the canvas element.
        gl = null;
      }
    };
  }, [source, size, width, still, poster, bleedW, surface, field, prompt]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={className}
      style={{ width: bleedW ?? (width / 180) * size, height: size, display: 'block', flexShrink: 0, background: poster && posterOf(poster) }}
    />
  );
}
