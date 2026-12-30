import { BLAST_OFF_SOURCE } from './blast-off';
import { CHOO_PAUSED_SOURCE } from './choo-paused';
import { VERT } from './vert';

/** A shader takes most of a second to compile the first time and next to nothing after
 *  that, because the browser keeps it. So the ones that ARRIVE, where a blank second
 *  reads as late, are compiled once while the page is idle, on a canvas nobody sees. */
const ARRIVALS = [CHOO_PAUSED_SOURCE, BLAST_OFF_SOURCE];
let done = false;

export function warmShaders() {
  if (done) return;
  done = true;
  const go = () => {
    const gl = document.createElement('canvas').getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const made = ARRIVALS.map((src) => {
      const p = gl.createProgram()!;
      gl.attachShader(p, make(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, make(gl.FRAGMENT_SHADER, src));
      gl.linkProgram(p);
      return p;
    });
    /* Given back once they are through, without asking early: asking stops the page. */
    window.setTimeout(() => {
      made.forEach((p) => gl.deleteProgram(p));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }, 8000);
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 2500 });
  else setTimeout(go, 1000);
}
