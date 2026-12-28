/**
 * THE SPOT ILLUSTRATIONS' STILLS. Each drawing shows its opening frame as a
 * picture while its shader compiles. Remake them when an opening frame changes:
 *
 *   1. npm run dev, then node scripts/spot-posters.mjs
 *   2. On the app, in the browser's console:
 *        await import('http://127.0.0.1:5199/render.js')
 *   3. Stop this script.
 *
 * Only a browser can run the shaders, so the page draws them and posts each one
 * here. Three open on an empty stage and have no still: choo-choo, choo-paused
 * and premium-activated.
 */
import http from 'node:http';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DIR = 'src/assets/spot-illustrations';
const list = readdirSync(DIR).flatMap((f) => {
  const s = f.endsWith('.tsx') ? readFileSync(`${DIR}/${f}`, 'utf8') : '';
  const width = /<SpotIllustration source=\{\w+\} width=\{(\d+)\}[^>]*poster/.exec(s)?.[1];
  const source = /export const (\w+_SOURCE)/.exec(s)?.[1];
  const name = f.slice(0, -4);
  return width ? [[name, source, Number(width), false], ...(name === 'vortex-loop' ? [[name, source, Number(width), true]] : [])] : [];
});

async function draw(items) {
  const at = `${location.origin}/${'src/assets/spot-illustrations'}`;
  const { outerProfile } = await import(`${at}/profile.ts`);
  const logo = (await import(`${location.origin}/src/assets/logos/brandmark_blue.svg?raw`)).default;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const shader = (type, src) => {
    const x = gl.createShader(type);
    gl.shaderSource(x, src);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x));
    return x;
  };
  const vs = shader(gl.VERTEX_SHADER, 'attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.,1.);}');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  for (const [name, source, width, blue] of items) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, (await import(`${at}/${name}.tsx`))[source]));
    gl.linkProgram(p);
    gl.useProgram(p);
    canvas.width = width * 2;
    canvas.height = 360;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const pos = gl.getAttribLocation(p, 'a_pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(p, n);
    gl.uniform2f(u('u_res'), canvas.width, canvas.height);
    gl.uniform3f(u('u_ink'), ...(blue ? [1, 1, 1] : [0, 0, 242 / 255]));
    gl.uniform3f(u('u_ink2'), ...(blue ? [0.8, 0.8, 252 / 255] : [0.2, 0.2, 245 / 255]));
    gl.uniform3f(u('u_field'), 1, 1, 1);
    gl.uniform1f(u('u_onblue'), blue ? 1 : 0);
    if (name === 'vortex-loop') {
      const { size, data } = outerProfile(logo, 250, 450);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, size, 1, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const body = await new Promise((r) => canvas.toBlob(r, 'image/webp', 1));
    await fetch(`http://127.0.0.1:5199/${name}${blue ? '-blue' : ''}`, { method: 'POST', body });
  }
  console.log(`${items.length} stills made`);
}

http.createServer((req, res) => {
  res.setHeader('access-control-allow-origin', '*');
  if (req.method === 'GET') {
    res.setHeader('content-type', 'text/javascript');
    res.end(`await (${draw})(${JSON.stringify(list)})`);
    return;
  }
  const name = req.url.slice(1);
  if (req.method !== 'POST' || !/^[a-z-]+$/.test(name)) return res.writeHead(400).end();
  const parts = [];
  req.on('data', (c) => parts.push(c));
  req.on('end', () => {
    writeFileSync(`${DIR}/posters/${name}.webp`, Buffer.concat(parts));
    res.end();
  });
}).listen(5199, '127.0.0.1', () => console.log('Waiting for the page.'));
