/** What a `Dropzone` takes, and the words for it. */
export type Rules = {
  /** MIME types: "image/png". */
  accept: string[];
  maxMb: number;
};

const NAME: Record<string, string> = { 'image/png': 'PNG', 'image/jpeg': 'JPG', 'image/webp': 'WebP', 'image/gif': 'GIF', 'application/pdf': 'PDF' };
const named = ({ accept }: Rules) => accept.map((a) => NAME[a] ?? a.split('/')[1].toUpperCase());

export const rulesOf = (r: Rules) => `${named(r).join(', ')} · up to ${r.maxMb} MB size`;
/** While it is dragged the browser may not say what it is, so that passes until it lands. */
export const fits = (type: string, r: Rules) => !type || r.accept.includes(type);

export function whyNot(f: File, r: Rules): string | null {
  if (!r.accept.includes(f.type)) {
    const kinds = named(r);
    return `Use a ${kinds.length > 1 ? `${kinds.slice(0, -1).join(', ')} or ${kinds[kinds.length - 1]}` : kinds[0]}.`;
  }
  return f.size > r.maxMb * 1024 * 1024 ? `It’s over ${r.maxMb} MB. Try a smaller one.` : null;
}
