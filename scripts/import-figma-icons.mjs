/**
 * Bring icons out of Figma and into the repo, as components.
 *
 * WHY LOCAL RATHER THAN A PACKAGE. The Figma file is the source of truth, and
 * it is mixed: HugeIcons free, HugeIcons pro, and some flattened lucide
 * vectors left over from earlier iterations. A package covers exactly one of
 * those three, so every new screen carries a fresh chance of "this one is not
 * in the package" — which is the interruption this exists to remove. Exported
 * icons make provenance stop mattering: pro, free or leftover, they are all
 * just an SVG that matches the design.
 *
 * WHAT IT DOES. Figma's node export carries the icon's own geometry in the
 * right coordinates, plus every ancestor's background as fill-only rects and
 * paths. The separation is a GROUP, not a paint:
 *
 *     keep everything inside <g id="elements">, drop everything outside it
 *
 * Every icon in this library nests its geometry under a layer named `elements`
 * and nothing else does, so the group is an exact boundary.
 *
 * THIS REPLACES A STROKES-ONLY RULE THAT SILENTLY LOST GEOMETRY. The old rule
 * was "keep stroked elements, drop unstroked ones", on the belief that the
 * library is drawn strokes-only. It is not: several glyphs ship one or more
 * parts as an EXPANDED OUTLINE — a filled path whose shape already encodes the
 * stroke. `searching` is the clearest case. It has two paths, a filled
 * magnifier and a stroked rectangle, and the old rule kept only the rectangle,
 * so Explore rendered as a stray box. A dropped path is invisible in a diff and
 * only shows up as an icon that looks wrong, which is exactly how it survived.
 *
 * Then the hardcoded colour becomes `currentColor` — on BOTH paints, since
 * either may be carrying the glyph — and the stroke width is dropped so `Icon`
 * can set it per design.md 5.5.1. A filled path ignores stroke-width, so
 * mixed icons come out right without special-casing.
 *
 * USAGE
 *   1. Add entries to icons.manifest.json: { name, nodeId, size }
 *   2. Give each entry its SVG, either way round:
 *        url  — download_assets(fileKey, nodeId, defaultFormat: 'svg').url
 *               Figma asset URLs expire in about seven days, and the tool
 *               stops answering once a plan's call cap is spent.
 *        file — a repo-relative path to an SVG exported by hand from Figma
 *               (select the icon instance, export SVG at 1x). Wins over
 *               `url`, and is the route that works on a capped plan.
 *   3. node scripts/import-figma-icons.mjs
 *
 * Everything under src/assets/system-icons is GENERATED. Never hand-edit it;
 * if an icon is wrong, it is wrong in Figma.
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src/assets/system-icons');
const MANIFEST = path.join(ROOT, 'scripts/icons.manifest.json');

const SHAPES = 'path|circle|line|rect|ellipse|polyline|polygon';

/** kebab-case -> PascalCase + Icon. `cancel-01` -> `Cancel01Icon`. */
export const componentName = (name) =>
  name
    .trim()
    .split(/[-_\s]+/)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join('') + 'Icon';

/**
 * Strip a Figma export down to the icon.
 *
 * Returns the stroke-bearing elements with colour and width normalised, or
 * throws — a silent empty icon is worse than a failed build, because it ships.
 */
/**
 * Where the exported artwork sits inside the icon's own box.
 *
 * THIS IS THE BUG THAT MADE EVERY ICON LOOK SLIGHTLY OFF-CENTRE. Figma exports
 * the `elements` group, and the export's viewBox is that group's BOUNDING BOX —
 * `searching` at 20px comes back 17.6667 x 16, not 20 x 20. Dropping those
 * coordinates into a `0 0 20 20` viewBox pins the glyph to the top-left corner
 * and scales it wrong, which reads as a Badge Button whose icon is not centred.
 *
 * The group is centred in the icon box in Figma (every `elements` inset in this
 * library is symmetric to within rounding), and the export is 1:1 with the
 * placed size. So the exact reconstruction is to offset the viewBox by half the
 * difference on each axis and keep the icon's own size as the extent:
 *
 *     viewBox = "-(size-w)/2  -(size-h)/2  size  size"
 *
 * One viewBox unit is then one rendered pixel at the icon's native size, which
 * is also what makes the stroke weight below a plain number.
 */
const centredViewBox = (w, h, size) => {
  const trim = (n) => String(Number(n.toFixed(4)));
  return `${trim(-(size - w) / 2)} ${trim(-(size - h) / 2)} ${size} ${size}`;
};

export function extractGlyph(svg, name, size, { wholeDocument = false } = {}) {
  // The icon's geometry is exactly the contents of the `elements` group. What
  // sits outside it is ancestor chrome: `location-09` once came through with the
  // profile card's rounded rectangle attached, a path running from -112 to 488
  // inside a 20px icon.
  const group = /<g\b[^>]*\bid="elements"[^>]*>([\s\S]*?)<\/g>/.exec(svg)?.[1];

  let body;
  if (group) {
    body = group;
  } else if (wholeDocument) {
    // A FILE WITH NOTHING TO SEPARATE. An export of the icon instance alone
    // carries no ancestor chrome, so there is no `elements` group and the whole
    // document is the glyph — minus `defs`, which is the one real hazard here:
    // Figma writes a clip as `<clipPath><rect width="16" height="16"
    // fill="white"/></clipPath>`, and that rect matches SHAPES exactly like a
    // real one. Kept, it becomes `fill="currentColor"` and paints a solid
    // square over the icon. Dropping `defs` is not a loosening — a definition
    // is by construction not drawn content — and the clip itself is a no-op,
    // since the rect it clips to IS the viewport.
    body = svg.replace(/<defs\b[\s\S]*?<\/defs>/g, '');
  } else {
    throw new Error(
      `${name}: no <g id="elements"> in the export. Either the node is not an ` +
        `icon from this library or its structure changed — check it in Figma ` +
        `rather than loosening this.`,
    );
  }

  // Self-closing and paired forms both appear.
  const shapes =
    body.match(new RegExp(`<(?:${SHAPES})\\b[^>]*(?:/>|>[\\s\\S]*?</(?:${SHAPES})>)`, 'g')) ?? [];

  if (shapes.length === 0) {
    throw new Error(`${name}: ${group ? 'the elements group is' : 'the export is'} empty.`);
  }

  const glyph = shapes
    .map((el) =>
      (/fill="(?!none)/.test(el) && /stroke-width="0\.\d+"/.test(el)
        // A filled part with a hairline round it (0.25, on some of the owner's
        // exports). `Icon` would draw that line at full weight and close the
        // gaps the filled glyph is read by, so the fill stands alone.
        ? el.replace(/\s*stroke="[^"]*"/g, '')
        : el)
        // A token decides the colour, never the file. BOTH paints are rewritten:
        // a glyph part may arrive as a stroke or as an expanded fill, and which
        // one it is is not something a call site should have to know.
        .replace(/stroke="(?!none)[^"]*"/g, 'stroke="currentColor"')
        .replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"')
        // Width is set by Icon from the rendered size, so drop the baked one.
        // Harmless on a filled path, which ignores it.
        .replace(/\s*stroke-width="[^"]*"/g, '')
        // Figma layer ids are noise in a committed component.
        .replace(/\s*id="[^"]*"/g, '')
        .replace(/([a-z])-([a-z])/g, (m, a, b) => a + b.toUpperCase()),
    )
    .join('\n      ');

  const w = Number(/<svg\b[^>]*\bwidth="([\d.]+)"/.exec(svg)?.[1]);
  const h = Number(/<svg\b[^>]*\bheight="([\d.]+)"/.exec(svg)?.[1]);
  if (!Number.isFinite(w) || !Number.isFinite(h)) {
    throw new Error(`${name}: the export has no numeric width/height to centre against.`);
  }

  // A GUARD ON `size`, because getting it wrong crops silently.
  //
  // The viewBox is `size` units wide with the artwork centred in it. If the
  // export is WIDER than `size` — a 20px draw recorded as 16 — the extra falls
  // outside the viewBox and the glyph loses a slice off each edge, which looks
  // like a slightly-off icon rather than an error. The overhang is the stroke,
  // so a little over is expected; a whole grid step is not.
  const slack = 1.5;
  if (w > size + slack || h > size + slack) {
    throw new Error(
      `${name}: export is ${w}x${h} but the manifest says size ${size}. ` +
      `That is a different grid, and centring it would crop the glyph. ` +
      `Fix the size, or point the entry at the ${size}px variant.`,
    );
  }

  return { glyph, viewBox: centredViewBox(w, h, size) };
}

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
mkdirSync(OUT, { recursive: true });

const built = [];
const skipped = [];

// ONLY=name,name builds just those entries and leaves every other committed
// icon as it is. Without it a run re-fetches every `url` entry, most of which
// have expired, and any that still answer re-export icons nobody asked to
// change. The dropped-icon sweep and the barrel below still see the full set.
const only = process.env.ONLY ? new Set(process.env.ONLY.split(',').map((s) => s.trim())) : null;

for (const entry of manifest.icons) {
  if (only && !only.has(entry.name)) continue;
  const { name, size = 16, weight = 1, url, file: localFile, note } = entry;

  /**
   * `file` IS A LOCAL SVG, AND IT WINS OVER `url`. The URL route needs
   * `download_assets`, which the Figma MCP refuses once a plan's tool-call
   * cap is spent — and a capped plan is not a reason the library cannot
   * grow. An SVG exported by hand from Figma is the same bytes the MCP
   * would have served, so the entry carries a repo-relative path instead
   * and nothing downstream changes.
   *
   * Hand exports come out CLEANER than the MCP's: selecting the icon
   * instance exports its geometry alone, with no ancestor backgrounds —
   * and so with no `elements` group, because there is nothing to separate
   * the geometry FROM. That is why `wholeDocument` is tied to this branch
   * and not offered as a manifest flag: it is a property of how the file
   * was produced, not a choice.
   */
  let raw;
  if (localFile) {
    const abs = path.join(ROOT, localFile);
    if (!existsSync(abs)) {
      skipped.push(`${name} (file not found: ${localFile})`);
      continue;
    }
    raw = readFileSync(abs, 'utf8');
  } else {
    if (!url) {
      skipped.push(`${name} (no url or file — re-run download_assets)`);
      continue;
    }
    const res = await fetch(url);
    if (!res.ok) {
      skipped.push(`${name} (${res.status} — url probably expired)`);
      continue;
    }
    raw = await res.text();
  }

  let glyph, viewBox;
  try {
    ({ glyph, viewBox } = extractGlyph(raw, name, size, { wholeDocument: Boolean(localFile) }));
    // A drawing a hair bigger than its box says its own frame, or loses its edge.
    viewBox = entry.viewBox ?? viewBox;
  } catch (err) {
    skipped.push(err.message);
    continue;
  }

  const comp = componentName(name);
  const file = `/**
 * ${name} — GENERATED from Figma node ${entry.nodeId}. Do not edit.
 *${note ? `\n * ${note}\n *` : ''}
 * Regenerate: node scripts/import-figma-icons.mjs
 */
export function ${comp}({ size = ${size}, strokeWidth, className }: {
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="${viewBox}"
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      ${glyph}
    </svg>
  );
}

/** The size this icon is DRAWN at in Figma — 16, 20 or 32. One viewBox unit is
 *  one pixel at this size, so Icon only has to rescale when a caller asks for
 *  something else. */
${comp}.grid = ${size};

/** Figma's Weight variant, in pixels. The library ships 1px and 2px; this is
 *  the drawn weight, not a target we compute. */
${comp}.weight = ${weight};
`;
  writeFileSync(path.join(OUT, `${name}.tsx`), file);
  built.push({ name, comp });
}

// THE MANIFEST IS THE SET. Anything generated by an earlier run whose entry has
// since been removed is deleted here, so a glyph that turned out to be the wrong
// one cannot linger and be imported again by mistake. Nine did: `compass` for
// Explore, `flash` for Activity, and seven `-01` variants where the file draws
// the `-02`.
const dropped = [];
for (const file of readdirSync(OUT)) {
  if (!file.endsWith('.tsx')) continue;
  if (manifest.icons.some((i) => `${i.name}.tsx` === file)) continue;
  rmSync(path.join(OUT, file));
  dropped.push(file.replace(/\.tsx$/, ''));
}

// One barrel, so a screen imports by name and nothing reaches into the folder.
//
// Built FROM DISK rather than from this run's successes. Figma asset URLs expire
// in about a week, so a partial refresh is the normal case: re-running to add
// two icons should not silently drop the thirty whose URLs have gone stale but
// whose committed components are perfectly good.
const exported = manifest.icons
  .filter((i) => existsSync(path.join(OUT, `${i.name}.tsx`)))
  .map((i) => ({ name: i.name, comp: componentName(i.name) }));

const index = `/**
 * The Relethe icon set, exported from Figma. GENERATED — do not edit.
 *
 * Every icon on a screen comes from here. See scripts/import-figma-icons.mjs
 * for why these are local rather than an npm dependency, and how to add one.
 */
${exported.map((b) => `export { ${b.comp} } from './${b.name}';`).join('\n')}
`;
writeFileSync(path.join(OUT, 'index.ts'), index);

console.log(`built ${built.length}, exported ${exported.length}`);
for (const b of built) console.log(`    ${b.comp.padEnd(26)} ${b.name}`);
if (dropped.length) {
  console.log(`\nDROPPED ${dropped.length} (no longer in the manifest):`);
  for (const d of dropped) console.log(`    ${d}`);
}
if (skipped.length) {
  console.log(`\nSKIPPED ${skipped.length}:`);
  for (const s of skipped) console.log(`    ${s}`);
  process.exitCode = 1;
}
