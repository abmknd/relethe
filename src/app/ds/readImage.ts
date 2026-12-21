/** A picked picture as something an `<img>` can show. It never leaves the
 *  browser: the address is local to this tab. */
export type PickedImage = { src: string; aspect: string; name: string };

export function readImage(file: File): Promise<PickedImage | null> {
  if (!file.type.startsWith('image/')) return Promise.resolve(null);
  const src = URL.createObjectURL(file);
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => done({ src, aspect: `${img.naturalWidth}/${img.naturalHeight}`, name: file.name });
    img.onerror = () => {
      URL.revokeObjectURL(src);
      done(null);
    };
    img.src = src;
  });
}
