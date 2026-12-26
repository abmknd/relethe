/**
 * LETTERPRESS: prints a greeting card's cover (owner's draft, 2026-12-26). The
 * card is a height surface. The ink is pushed down into cotton paper, the paper
 * round it bends in, and a low light from the top left finds the walls, so the
 * shading answers the cover as it swings.
 *
 * One WebGL context prints every card on the page, since a browser allows only
 * a few, and copies each print onto the card's own 2D canvas. Where WebGL2 or
 * its half floats are missing, `getPress` rejects and the flat ink stays.
 */
export const CARD_W = 216;
export const CARD_H = 276;
const DENSE = 3;
const PX_W = CARD_W * DENSE;
const PX_H = CARD_H * DENSE;

/** The brand mark, on its 500 grid (`logos/brandmark_blue.svg`). */
export const MARK_PATH =
  'M355.0 381.1C355.2 380.1 355.1 379.0 354.6 378.0C354.2 377.1 353.5 376.2 352.5 375.6C351.6 375.0 350.5 374.7 349.3 374.7C348.2 374.6 347.1 374.9 346.1 375.4C324.0 388.0 283.8 419.6 251.3 406.1C219.7 392.8 212.3 343.0 203.8 320.3C203.4 319.3 202.8 318.4 201.8 317.8C200.9 317.1 199.8 316.7 198.7 316.7C197.5 316.6 196.4 316.8 195.4 317.3C194.4 317.9 193.6 318.6 193.0 319.6C188.1 328.2 184.0 338.7 180.5 347.0C158.3 399.3 177.8 454.6 224.0 470.6C270.1 486.6 325.5 457.1 347.7 404.9C351.0 397.2 353.4 389.2 355.0 381.1Z M424.5 227.6C423.6 227.0 422.6 226.6 421.4 226.5C420.3 226.3 419.2 226.5 418.2 227.0C417.1 227.5 416.3 228.2 415.7 229.1C415.2 230.0 414.9 231.1 414.9 232.1C416.5 256.0 427.9 303.6 399.5 323.7C371.9 343.3 320.7 325.7 295.0 322C293.9 321.8 292.7 321.9 291.7 322.4C290.6 322.8 289.7 323.5 289.1 324.4C288.5 325.3 288.2 326.4 288.2 327.4C288.2 328.5 288.6 329.5 289.2 330.4C295.2 338.4 303.3 346.8 309.6 353.5C349.2 396.2 411.4 406.4 448.4 376.3C485.5 346.3 483.4 287.3 443.8 244.7C438.0 238.4 431.6 232.7 424.5 227.6Z M317.4 98.5C316.3 98.8 315.4 99.5 314.7 100.3C314.0 101.1 313.6 102.1 313.5 103.2C313.4 104.2 313.7 105.3 314.2 106.2C314.8 107.1 315.6 107.9 316.6 108.4C339.6 119.4 389.7 135.1 393.8 167.9C397.8 199.8 355.1 231.2 338.3 249.6C337.6 250.4 337.1 251.4 337.0 252.5C336.9 253.5 337.1 254.6 337.6 255.5C338.1 256.5 338.9 257.3 339.9 257.8C340.9 258.3 342.1 258.6 343.2 258.5C353.7 258.0 365.7 255.9 375.1 254.4C435.1 245.1 476.6 201.2 467.7 156.4C458.9 111.6 403.1 82.7 343.1 92.0C334.3 93.4 325.7 95.5 317.4 98.5Z M142.5 117.9C142.3 118.9 142.4 120.0 142.8 121.0C143.3 122.0 144.0 122.8 144.9 123.4C145.9 124.0 147.0 124.4 148.1 124.4C149.3 124.5 150.4 124.2 151.4 123.7C173.7 111.3 214.5 80.0 247.1 93.9C278.9 107.3 285.7 157.3 293.9 180.1C294.3 181.1 295.0 182.0 295.9 182.7C296.8 183.3 297.9 183.7 299.1 183.8C300.2 183.9 301.4 183.6 302.4 183.1C303.4 182.6 304.3 181.8 304.8 180.9C309.8 172.3 314.1 161.8 317.7 153.6C340.5 101.5 321.5 46.0 275.2 29.5C229.0 13.1 172.9 42.1 150.1 94.2C146.7 101.9 144.2 109.8 142.5 117.9Z M71.2 268.8C72.1 269.5 73.2 269.9 74.3 270.1C75.4 270.2 76.6 270.1 77.6 269.7C78.7 269.2 79.6 268.5 80.2 267.6C80.8 266.7 81.1 265.7 81.1 264.7C80.6 240.9 71.5 193.0 100.7 174.1C129.3 155.7 179.7 175.2 205.2 180.0C206.4 180.2 207.5 180.1 208.6 179.7C209.7 179.3 210.6 178.6 211.3 177.8C211.9 176.9 212.3 175.9 212.3 174.8C212.3 173.8 212.0 172.7 211.4 171.8C205.8 163.6 198.1 155.0 192.1 148.0C154.5 104.0 92.8 91.4 54.3 119.9C15.8 148.3 15.1 207.1 52.7 251.1C58.2 257.5 64.4 263.5 71.2 268.8Z M178.9 400.8C179.9 400.4 180.9 399.8 181.6 399C182.3 398.1 182.7 397.1 182.8 396.1C182.9 395.0 182.6 394.0 182.1 393.0C181.5 392.1 180.7 391.4 179.7 390.9C156.8 379.6 106.9 363.6 103.2 330.9C99.5 298.9 142.5 268.0 159.4 249.8C160.1 249.0 160.6 248.0 160.8 246.9C160.9 245.9 160.7 244.8 160.2 243.8C159.7 242.9 158.9 242.1 157.9 241.6C156.9 241.0 155.7 240.8 154.6 240.8C144.1 241.3 132.1 243.3 122.6 244.7C62.6 253.4 20.6 296.9 29.0 341.7C37.4 386.5 92.9 415.7 153.0 407.0C161.8 405.7 170.5 403.6 178.9 400.8Z';

const QUAD = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const BLUR = `#version 300 es
precision highp float;
in vec2 v; out vec4 o; uniform sampler2D map; uniform vec2 dir, sigma;
void main() {
  vec2 sum = vec2(0.), all = vec2(0.);
  for (int i = -16; i <= 16; i++) {
    float x = float(i) / 16. * 3.; vec2 g = vec2(exp(-.5 * x * x));
    sum += g * vec2(texture(map, v + dir * sigma.x * x).r, texture(map, v + dir * sigma.y * x).g); all += g;
  }
  o = vec4(sum / all, 0., 1.);
}`;

const PRINT = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D ink, dent; uniform vec2 size; uniform vec3 paper, pigment, light; uniform float depth;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y);
}
/* Cotton: soft lumps with short fibres laid over them. */
float cotton(vec2 p) { return noise(p * .55) * .5 + noise(p * 1.3 + 9.) * .32 + noise(vec2(p.x * .5 + p.y * .9, p.y * 2.6 - p.x * 1.4)) * .3 + noise(p * 3.1) * .12; }
float high(vec2 q) {
  vec2 d = texture(dent, q).rg; float sunk = smoothstep(.08, .92, d.r);
  return -depth * (sunk * .78 + d.g * .42) + cotton(q * size) * mix(.13 + .09 * (1. - paper.g), .06, sunk);
}
void main() {
  vec2 px = .3 / size; float h = high(v);
  vec3 n = normalize(vec3(high(v - vec2(px.x, 0.)) - high(v + vec2(px.x, 0.)), high(v - vec2(0., px.y)) - high(v + vec2(0., px.y)), .6));
  vec3 L = normalize(light);
  /* Walk toward the light: anything taller on the way puts this point in shade. */
  float shade = 0.; vec2 go = L.xy / size; float rise = L.z;
  for (int i = 1; i <= 22; i++) { float t = float(i) * .16; shade = max(shade, smoothstep(0., .5, high(v + go * t) - .12 - (h + rise * t))); }
  float flatLit = L.z, lit = max(dot(n, L), 0.) * (1. - shade * .8);
  vec2 d = texture(dent, v).rg; float inked = texture(ink, v).r;
  float corner = smoothstep(.02, .5, d.g) * (1. - smoothstep(.45, .95, d.r));
  float tone = mix(.3 + .68 * lit / flatLit, .5 + .5 * lit / flatLit, inked) * (1. - corner * .12);
  /* Ink pools at the wall and thins a touch over the fibres. */
  float pool = inked * (1. - smoothstep(.72, 1., d.r));
  vec3 inkCol = pigment * (1. - pool * .22) + vec3(.05, .05, .02) * (cotton(v * size) - .6);
  vec3 cool = mix(vec3(1.), vec3(.93, .93, 1.04), clamp((.96 - tone) * 1.6, 0., 1.));
  vec3 col = mix(paper, inkCol, inked) * tone * mix(cool, vec3(1.), inked);
  /* Shade inside pale ink is lit by the coloured walls around it. */
  float pale = dot(pigment, vec3(.3, .59, .11));
  col = mix(col, pigment * mix(mix(paper, vec3(1.), .34), vec3(1.), smoothstep(.42, .97, tone * (1. - pool * .12))), inked * pale);
  /* A deep stock cannot brighten by itself, so lit slopes pick up the lamp. */
  float deep = 1. - dot(paper, vec3(.3, .59, .11));
  col += (1. - inked) * deep * vec3(.62, .62, .3) * clamp(lit / flatLit - 1.01, 0., .8) * (1. - shade);
  vec3 halfway = normalize(L + vec3(0., 0., 1.));
  col += inked * vec3(.55, .55, 1.) * pow(max(dot(n, halfway), 0.), 26.) * .5 * (1. - shade) * smoothstep(.02, .3, 1. - n.z);
  o = vec4(col, 1.);
}`;

type Target = { tex: WebGLTexture; to: WebGLFramebuffer };
export type Plate = { ink: WebGLTexture; dent: Target };

const need = <T,>(x: T | null): T => {
  if (x === null) throw new Error('letterpress: WebGL gave nothing back');
  return x;
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export class Press {
  private gl: WebGL2RenderingContext;
  private canvas = document.createElement('canvas');
  private blur: WebGLProgram;
  private ink: WebGLProgram;
  private half: Target;
  private bare?: Plate;

  constructor() {
    this.canvas.width = PX_W;
    this.canvas.height = PX_H;
    const gl = need(this.canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }));
    this.gl = gl;
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('letterpress: no half floats');
    gl.bindBuffer(gl.ARRAY_BUFFER, need(gl.createBuffer()));
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, PX_W, PX_H);
    this.blur = this.program(BLUR);
    this.ink = this.program(PRINT);
    this.half = this.target();
  }

  get lost() {
    return this.gl.isContextLost();
  }

  private program(fragment: string) {
    const { gl } = this;
    const p = need(gl.createProgram());
    for (const [kind, text] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = need(gl.createShader(kind));
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('letterpress: ' + gl.getProgramInfoLog(p));
    return p;
  }

  private texture() {
    const { gl } = this;
    const t = need(gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  }

  private target(): Target {
    const { gl } = this;
    const tex = this.texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, PX_W, PX_H, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const to = need(gl.createFramebuffer());
    gl.bindFramebuffer(gl.FRAMEBUFFER, to);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) throw new Error('letterpress: no half float target');
    return { tex, to };
  }

  private pass(p: WebGLProgram, to: Target | null, maps: Record<string, WebGLTexture>, numbers: Record<string, number[]>) {
    const { gl } = this;
    gl.useProgram(p);
    Object.entries(maps).forEach(([name, tex], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(gl.getUniformLocation(p, name), i);
    });
    for (const [name, x] of Object.entries(numbers)) {
      const at = gl.getUniformLocation(p, name);
      if (x.length === 1) gl.uniform1f(at, x[0]);
      else if (x.length === 2) gl.uniform2fv(at, x);
      else gl.uniform3fv(at, x);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.to ?? null);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** What gets pushed into the card, and how the paper gives round it. */
  private sink(draw?: (g: CanvasRenderingContext2D) => void): Plate {
    const { gl } = this;
    const c = document.createElement('canvas');
    c.width = PX_W;
    c.height = PX_H;
    const g = need(c.getContext('2d'));
    g.fillStyle = 'black';
    g.fillRect(0, 0, PX_W, PX_H);
    g.scale(DENSE, DENSE);
    g.fillStyle = 'white';
    draw?.(g);
    const ink = this.texture();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    const dent = this.target();
    this.pass(this.blur, this.half, { map: ink }, { dir: [1 / CARD_W, 0], sigma: [0.5, 2.4] });
    this.pass(this.blur, dent, { map: this.half.tex }, { dir: [0, 1 / CARD_H], sigma: [0.5, 2.4] });
    return { ink, dent };
  }

  /** The cover: the mark, whose card it is, and who it is to. */
  plate(name: string, line: string) {
    return this.sink((g) => {
      g.save();
      g.translate(18, 18);
      g.scale(28 / 500, 28 / 500);
      g.translate(250, 250);
      g.scale(1.12, 1.12);
      g.translate(-250, -250);
      g.fill(new Path2D(MARK_PATH));
      g.restore();
      const fit = (text: string, px: number, y: number) => {
        const face = (n: number) => `500 ${n}px Archivo, Arial, sans-serif`;
        g.font = face(px);
        const w = g.measureText(text).width;
        if (w > CARD_W - 36) g.font = face((px * (CARD_W - 36)) / w);
        g.fillText(text, 18, y);
      };
      fit(name.toUpperCase(), 16, 237);
      fit(line, 12, 254);
    });
  }

  /** Plain paper, for the inside of the folder. */
  sheet() {
    return (this.bare ??= this.sink());
  }

  /** `turn`: the cover's swing in degrees. The light stays where it is. */
  pull(plate: Plate, canvas: HTMLCanvasElement, paper: string, pigment: string, turn: number) {
    this.pass(this.ink, null, { ink: plate.ink, dent: plate.dent.tex }, {
      size: [CARD_W, CARD_H], paper: rgb(paper), pigment: rgb(pigment), light: [-0.62 + (turn + 36) * 0.009, 0.8, 0.78], depth: [2.3],
    });
    if (canvas.width !== PX_W) {
      canvas.width = PX_W;
      canvas.height = PX_H;
    }
    canvas.getContext('2d')?.drawImage(this.canvas, 0, 0);
  }

  free(plate: Plate) {
    this.gl.deleteTexture(plate.ink);
    this.gl.deleteTexture(plate.dent.tex);
    this.gl.deleteFramebuffer(plate.dent.to);
  }
}

let one: Press | null = null;
export function getPress() {
  if (!one || one.lost) one = new Press();
  return one;
}
