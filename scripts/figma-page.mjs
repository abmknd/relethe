/**
 * Read one page frame's structure out of a saved `get_metadata` dump.
 *
 * WHY THIS EXISTS. `get_metadata` on the whole `Pages` canvas is 800k
 * characters, which does not fit in a model's context and cannot be chunked by
 * line offset usefully. Pulling each page from Figma one at a time costs a
 * round trip per page and ~15k tokens per `get_design_context`. The dump has
 * every frame in it already; this reads one subtree out of it, with the depth
 * and the noise under control.
 *
 * TEXT LAYER NAMES CARRY THE COPY. Figma names a text layer after its own
 * content, so a metadata dump is also a content dump. That is what makes this
 * enough to build a page from: structure, geometry and copy, without a second
 * call. Fills and type styles are NOT in it — those still need
 * `get_design_context` on the node, and are the reason components get built
 * from the node and pages get assembled from this.
 *
 *   node scripts/figma-page.mjs <dump> "<frame name>" [maxDepth]
 */
import { readFileSync } from 'node:fs';

const [dump, want, depthArg] = process.argv.slice(2);
if (!dump || !want) {
  console.error('usage: node scripts/figma-page.mjs <dump.txt> "<frame name>" [maxDepth]');
  process.exit(1);
}
const maxDepth = Number(depthArg ?? 99);

const raw = JSON.parse(readFileSync(dump, 'utf8'));
const text = Array.isArray(raw) ? raw.map((p) => p.text).join('') : String(raw);
const lines = text.split('\n');

const indent = (l) => l.length - l.trimStart().length;

let start = -1;
for (let i = 0; i < lines.length; i++) {
  const m = /^ {2}<\w[\w-]* id="([0-9:]+)" name="([^"]+)"/.exec(lines[i]);
  if (m && m[2] === want) { start = i; break; }
}
if (start < 0) {
  console.error(`no depth-1 frame named ${JSON.stringify(want)}`);
  process.exit(2);
}

const base = indent(lines[start]);
const out = [lines[start]];
for (let i = start + 1; i < lines.length; i++) {
  const l = lines[i];
  if (l.trim() && indent(l) <= base) break;
  const d = (indent(l) - base) / 2;
  if (d <= maxDepth) out.push(l);
}
console.log(out.join('\n'));
console.log(`\n--- ${out.length} lines, depth <= ${maxDepth} ---`);
