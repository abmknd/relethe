/**
 * COPY TO THE CLIPBOARD, AND SAY WHETHER IT LANDED. The async clipboard is
 * refused in an embedded preview, a page without focus or an older Safari;
 * then the old selection copy usually still works. A caller shows its
 * "copied" state only on `true`.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    field.remove();
    return ok;
  }
}
