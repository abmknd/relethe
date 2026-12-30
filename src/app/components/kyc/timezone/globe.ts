import worldRaw from '../../../../assets/globe/world.json?raw';
import { CITIES, COHORT, vec, type City, type Vec } from './zones';
import { relief, RELIEF_FRAG, RELIEF_VERT } from './relief';

/**
 * THE GLOBE on "Your timezone" (the owner's draft, 2026-12-30). It turns to whichever city
 * you are choosing and lands on it, then draws a line to each city we start with. Drag it
 * to look round; press a country to pick the nearest city we have in it.
 *
 * Two canvases: the contour lines are WebGL, the countries and lines are drawn over them.
 * Without WebGL the countries still draw, on a plain blue ball.
 */

type Point = { lo: number; la: number; v: Vec; edge: boolean };
export type Land = { cc: string; name?: string; rings: Point[][] };

/* Natural Earth's countries at 1:110m, as points on a unit sphere. `edge` is the map's own
   cut, which is not a coast. */
const W = JSON.parse(worldRaw) as {
  h: number[]; d: [number, number, number][]; s: [number, number]; t: [number, number]; a: number[][]; c: [string, number[][][], string?][];
};
const ARCS: Point[][] = W.a.map((a) => {
  let x = 0;
  let y = 0;
  const out: Point[] = [];
  for (let i = 0; i < a.length; i += 2) {
    x += a[i];
    y += a[i + 1];
    const lo = x * W.s[0] + W.t[0];
    const la = y * W.s[1] + W.t[1];
    out.push({ lo, la, v: vec(la, lo), edge: Math.abs(lo) > 179.9 || la < -89.9 });
  }
  return out;
});
const LANDS: Land[] = W.c.map(([cc, polys, name]) => ({
  cc, name, rings: polys.flat().map((r) => r.flatMap((n) => (n < 0 ? [...ARCS[~n]].reverse() : ARCS[n]))),
}));

/* The borders to draw: settled ones solid, unsettled ones dashed. */
const SOLID: Point[][] = [];
const DASHED: Point[][] = [];
ARCS.forEach((a, n) => {
  if (W.h.includes(n)) return;
  const u = W.d.find((d) => d[0] === n);
  if (!u) {
    SOLID.push(a);
    return;
  }
  DASHED.push(a.slice(u[1], u[2] + 1));
  if (u[1]) SOLID.push(a.slice(0, u[1] + 1));
  if (u[2] < a.length - 1) SOLID.push(a.slice(u[2]));
});

/** The country under a point, by counting edges to its east. */
const landAt = (la: number, lo: number) => LANDS.find((l) => {
  let hit = false;
  for (const r of l.rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const a = r[i];
      const b = r[j];
      if (a.la > la !== b.la > la && lo < ((b.lo - a.lo) * (la - a.la)) / (b.la - a.la) + a.lo) hit = !hit;
    }
  }
  return hit;
});

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const DEG = 180 / Math.PI;

type Parts = { box: HTMLElement; ground: HTMLCanvasElement; map: HTMLCanvasElement; pin: HTMLElement };
type Tells = { pick: (c: City) => void; over: (l?: Land) => void; size: (height: number) => void };

export class Globe {
  private still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private ink: { base: string; line: string };
  private W = 0;
  private H = 0;
  private R = 0;
  private cy = 0;
  private d = 1;
  private view = { lat: 12, lon: -30 };
  private city?: City;
  private low = false;
  private faced = false;
  private landed = false;
  private arcAt: number | null = null;
  private over?: Land;
  private drag: { x: number; y: number; lat: number; lon: number; far: number } | null = null;
  private raf = 0;
  private drift = 0;
  private gl: { g: WebGL2RenderingContext; n: number; turn: WebGLUniformLocation | null; fit: WebGLUniformLocation | null; time: WebGLUniformLocation | null } | null = null;
  private ro: ResizeObserver;
  private io?: IntersectionObserver;

  constructor(private el: Parts, private tell: Tells, start?: City) {
    const css = getComputedStyle(el.box);
    const v = (name: string, or: string) => css.getPropertyValue(name).trim() || or;
    this.ink = { base: v('--color-blue-700', '#0000b8'), line: v('--color-blue-200', '#ccccfc') };
    this.city = start;
    /* It arrives turning, from the far side. */
    this.view.lon = (start?.lon ?? -30) - (this.still ? 0 : 110);
    this.ground();
    this.ro = new ResizeObserver(() => {
      this.measure();
      this.fly(this.faced ? 0 : undefined);
    });
    this.ro.observe(el.box);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.drift);
    this.ro.disconnect();
    this.io?.disconnect();
    this.gl = null;
  }

  /** Face this city. `low`: the list is open over the top of the globe. */
  face(city: City | undefined, low: boolean) {
    if (city === this.city && low === this.low) return;
    if (city !== this.city) this.arcAt = null;
    this.city = city;
    this.low = low;
    this.fly();
  }

  // ------------------------------------------------------------- the ground

  private ground() {
    const g = this.el.ground.getContext('webgl2', { alpha: true, antialias: true });
    if (!g || g.isContextLost()) return;
    const make = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      return s;
    };
    const p = g.createProgram()!;
    g.attachShader(p, make(g.VERTEX_SHADER, RELIEF_VERT));
    g.attachShader(p, make(g.FRAGMENT_SHADER, RELIEF_FRAG));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    const { at, idx } = relief();
    const a = g.getAttribLocation(p, 'a');
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, at, g.STATIC_DRAW);
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 4, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
    g.enable(g.DEPTH_TEST);
    const u = (n: string) => g.getUniformLocation(p, n);
    const rgb = (h: string) => {
      const s = h.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');
      return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
    };
    g.uniform3fv(u('uBase'), rgb(this.ink.base));
    g.uniform3fv(u('uLine'), rgb(this.ink.line));
    this.gl = { g, n: idx.length, turn: u('uTurn'), fit: u('uFit'), time: u('uTime') };
    this.el.ground.addEventListener('webglcontextlost', () => {
      this.gl = null;
      cancelAnimationFrame(this.drift);
      if (this.W) this.draw(performance.now());
    });
    /* The lines drift at 30 frames a second, only while they can be seen. */
    let shown = false;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 32) {
        last = now;
        this.contours(now);
      }
      this.drift = requestAnimationFrame(loop);
    };
    this.io = new IntersectionObserver((x) => {
      const on = x[x.length - 1].isIntersecting;
      if (on === shown) return;
      shown = on;
      cancelAnimationFrame(this.drift);
      if (on && !this.still) this.drift = requestAnimationFrame(loop);
    });
    this.io.observe(this.el.ground);
  }

  private contours(now: number) {
    if (!this.gl || !this.W) return;
    const { g, n, turn, fit, time } = this.gl;
    const c = this.el.ground;
    const { width: w, height: h } = this.el.map;
    const [X, Y, Z] = this.basis();
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    g.viewport(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniformMatrix3fv(turn, false, [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]]);
    g.uniform4f(fit, (2 * this.R) / this.W, (2 * this.R) / this.H, 1 - (2 * this.cy) / this.H, 0);
    g.uniform1f(time, this.still ? 0 : now / 1000);
    g.drawElements(g.TRIANGLES, n, g.UNSIGNED_SHORT, 0);
  }

  // ----------------------------------------------------------- where it is

  private measure() {
    const { box, map } = this.el;
    this.d = Math.min(window.devicePixelRatio || 1, 2);
    this.W = box.clientWidth;
    this.H = box.clientHeight;
    this.R = Math.min(Math.max(this.W * 0.46, this.H * 0.62), 300);
    this.cy = this.R + 20;
    map.width = this.W * this.d;
    map.height = this.H * this.d;
    this.tell.size(this.H);
  }

  private basis(): [Vec, Vec, Vec] {
    const a = this.view.lat / DEG;
    const b = this.view.lon / DEG;
    const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
    return [[cb, 0, -sb], [-sa * sb, ca, -sa * cb], [ca * sb, sa, ca * cb]];
  }

  private fly(ms?: number) {
    if (!this.W) return;
    const c = this.city;
    const first = !this.faced;
    this.faced = true;
    const y = this.low ? this.H - 48 : this.H * 0.44;
    const tilt = Math.asin(clamp((this.cy - y) / this.R, -0.8, 0.8)) * DEG;
    const to = c ? { lat: clamp(c.lat - tilt, -80, 80), lon: c.lon } : { lat: 8, lon: -30 };
    const from = { ...this.view };
    const turn = ((((to.lon - from.lon + 540) % 360) + 360) % 360) - 180;
    const far = Math.hypot(turn, to.lat - from.lat);
    const span = this.still ? 0 : ms ?? (first ? 1900 : 420 + Math.min(1000, far * 9));
    const t0 = performance.now();
    this.landed = false;
    cancelAnimationFrame(this.raf);
    const run = (now: number) => {
      const t = span ? clamp((now - t0) / span, 0, 1) : 1;
      const k = ease(t);
      this.view = { lat: from.lat + (to.lat - from.lat) * k, lon: from.lon + turn * k };
      if (t === 1 && !this.landed) {
        this.landed = true;
        this.arcAt ??= this.still || ms === 0 ? now - 2000 : now;
      }
      this.draw(now);
      if (t < 1 || (this.arcAt && now - this.arcAt < 1300)) this.raf = requestAnimationFrame(run);
    };
    this.raf = requestAnimationFrame(run);
  }

  // ------------------------------------------------------------ the drawing

  private draw(now: number) {
    const g = this.el.map.getContext('2d');
    if (!g) return;
    const { W: w, H: h, R, cy, d } = this;
    const cx = w / 2;
    const [X, Y, Z] = this.basis();
    const at = (v: Vec, r = R): Vec => [cx + dot(v, X) * r, cy - dot(v, Y) * r, dot(v, Z)];
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    this.contours(now);
    if (!this.gl) {
      g.fillStyle = this.ink.base;
      g.beginPath();
      g.arc(cx, cy, R, 0, 7);
      g.fill();
    }
    /* Points round the back are pulled to the rim, so a country closes along the horizon. */
    const trace = (l: Land) => {
      for (const r of l.rings) {
        const ps = r.map((q) => at(q.v));
        if (!ps.some((p) => p[2] > 0)) continue;
        ps.forEach((p, i) => {
          let [x, y] = p;
          if (p[2] < 0) {
            const k = R / Math.hypot(x - cx, y - cy);
            x = cx + (x - cx) * k;
            y = cy + (y - cy) * k;
          }
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        });
        g.closePath();
      }
    };
    /* The ramp's Blue 500, 200 and 100, thinned: they lie over the contours. */
    g.fillStyle = 'rgba(51,51,245,.5)';
    g.beginPath();
    LANDS.forEach(trace);
    g.fill();
    const mine = this.city && LANDS.find((l) => l.cc === this.city!.cc);
    const lit: [Land | undefined, string][] = [[mine, 'rgba(204,204,252,.42)'], [this.over === mine ? undefined : this.over, 'rgba(204,204,252,.24)']];
    for (const [l, ink] of lit) {
      if (!l) continue;
      g.fillStyle = ink;
      g.beginPath();
      trace(l);
      g.fill();
    }
    g.strokeStyle = 'rgba(230,230,254,.75)';
    g.lineWidth = 0.9;
    g.lineJoin = 'round';
    for (const set of [SOLID, DASHED]) {
      g.setLineDash(set === DASHED ? [2.5, 2.5] : []);
      g.beginPath();
      for (const a of set) {
        let pen = false;
        let was: Point | null = null;
        for (const q of a) {
          const p = at(q.v);
          if (p[2] < 0.02 || (q.edge && was?.edge)) pen = false;
          if (p[2] >= 0.02) {
            if (pen) g.lineTo(p[0], p[1]);
            else g.moveTo(p[0], p[1]);
            pen = true;
          }
          was = q;
        }
      }
      g.stroke();
    }
    g.setLineDash([]);
    if (this.city && this.arcAt && !this.low) this.lines(g, at, now, this.city, this.arcAt);
    this.place(at);
  }

  /** From where you are to each city we start with. */
  private lines(g: CanvasRenderingContext2D, at: (v: Vec, r?: number) => Vec, now: number, c: City, since: number) {
    const k = 1 - (1 - clamp((now - since) / 1200, 0, 1)) ** 3;
    g.lineWidth = 1;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.fillStyle = '#ffffff';
    for (const o of COHORT) {
      const w = Math.acos(clamp(dot(c.v, o.v), -1, 1));
      if (w < 0.12 || at(o.v)[2] < 0.05) continue;
      g.beginPath();
      for (let n = 0; n <= 40; n++) {
        const t = (n / 40) * k;
        const a = Math.sin((1 - t) * w) / Math.sin(w);
        const b = Math.sin(t * w) / Math.sin(w);
        const v = c.v.map((x, i) => x * a + o.v[i] * b) as Vec;
        const p = at(v, this.R * (1 + 0.1 * w * Math.sin(Math.PI * t)));
        if (n) g.lineTo(p[0], p[1]);
        else g.moveTo(p[0], p[1]);
      }
      g.stroke();
      if (k <= 0.96) continue;
      const p = at(o.v);
      g.beginPath();
      g.arc(p[0], p[1], 5, 0, 7);
      g.fill();
    }
  }

  private place(at: (v: Vec) => Vec) {
    const { pin } = this.el;
    const p = this.city && at(this.city.v);
    pin.style.opacity = p && p[2] > 0.08 ? '1' : '0';
    if (p) pin.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
    pin.dataset.landed = String(this.landed);
  }

  // ---------------------------------------------------------- the pointer

  /** The point of the sphere under the pointer, or nothing off its edge. */
  private under(e: PointerEvent): Vec | null {
    const b = this.el.box.getBoundingClientRect();
    const x = (e.clientX - b.left - this.W / 2) / this.R;
    const y = (this.cy - (e.clientY - b.top)) / this.R;
    const r = x * x + y * y;
    if (r > 1) return null;
    const [X, Y, Z] = this.basis();
    const w = Math.sqrt(1 - r);
    return [0, 1, 2].map((i) => X[i] * x + Y[i] * y + Z[i] * w) as Vec;
  }
  private landUnder(e: PointerEvent) {
    const v = this.under(e);
    return v ? landAt(Math.asin(v[1]) * DEG, Math.atan2(v[0], v[2]) * DEG) : undefined;
  }
  private hover(l?: Land) {
    if (l === this.over) return;
    this.over = l;
    this.el.box.style.cursor = l ? 'pointer' : '';
    this.tell.over(l);
    requestAnimationFrame((n) => this.draw(n));
  }

  leave() {
    this.hover();
  }
  down(e: PointerEvent) {
    this.drag = { x: e.clientX, y: e.clientY, ...this.view, far: 0 };
    this.el.box.setPointerCapture?.(e.pointerId);
  }
  move(e: PointerEvent) {
    const g = this.drag;
    if (!g) {
      if (e.pointerType === 'mouse') this.hover(this.landUnder(e));
      return;
    }
    const x = e.clientX - g.x;
    const y = e.clientY - g.y;
    g.far = Math.max(g.far, Math.hypot(x, y));
    if (g.far < 5) return;
    cancelAnimationFrame(this.raf);
    this.landed = true;
    this.arcAt ??= performance.now() - 2000;
    const k = DEG / this.R;
    this.view = { lat: clamp(g.lat + y * k, -80, 80), lon: g.lon - x * k };
    this.raf = requestAnimationFrame((n) => this.draw(n));
  }
  up(e: PointerEvent, cancelled = false) {
    const g = this.drag;
    this.drag = null;
    if (cancelled || !g || g.far >= 5) return;
    const v = this.under(e);
    if (!v) return;
    const l = this.landUnder(e);
    const own = l?.cc ? CITIES.filter((c) => c.cc === l.cc) : [];
    const near = (own.length ? own : CITIES).reduce((a, c) => (dot(c.v, v) > dot(a.v, v) ? c : a));
    if (!own.length && dot(near.v, v) <= 0.97) return;
    this.hover();
    this.tell.pick(near);
  }
}
