import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { CopyIcon, Message01Icon, Share01Icon, Tick02Icon } from '../../assets/system-icons';
import { copyText } from './copyText';
import { PanelDropdown } from './PanelDropdown';
import { AppGoContext } from './personLink';
import { useDismiss } from './useDismiss';

/**
 * SHARE MENU — what a post's Share opens (owner's reference, audit item 16).
 *
 *     Send via chat         message-01    opens Messages
 *     Copy link             copy          the tick shows, then it closes
 *     Share post via...     share-01      the device's own sheet; where
 *                                         there is none, it copies instead
 *
 * A `PanelDropdown` growing UP from the button (the next post is below it),
 * right edges aligned. `trigger` draws the post's own Share action, so the
 * action bar keeps one look.
 */
export function ShareMenu({
  link,
  title,
  what = 'post',
  trigger,
}: {
  link: string;
  /** What the device's share sheet titles it: "Monty Wei on Relethe". */
  title: string;
  what?: string;
  trigger: (toggle: () => void, open: boolean) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const go = useContext(AppGoContext);
  useDismiss(open, () => setOpen(false), wrap);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 900);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    if (await copyText(link)) setCopied(true);
  };

  return (
    <div ref={wrap} className="relative flex shrink-0">
      {trigger(() => setOpen((o) => !o), open)}
      {open && (
        <PanelDropdown
          id={id}
          place="above"
          width={220}
          label={`Share ${what}`}
          onClose={() => setOpen(false)}
          rows={[
            { label: 'Send via chat', glyph: Message01Icon, onSelect: () => go?.('messages') },
            {
              label: copied ? 'Link copied' : 'Copy link',
              glyph: copied ? Tick02Icon : CopyIcon,
              stay: true,
              onSelect: () => void copy(),
            },
            {
              label: `Share ${what} via…`,
              glyph: Share01Icon,
              stay: !('share' in navigator),
              onSelect: () => {
                if ('share' in navigator) {
                  void navigator.share({ title, url: link }).catch(() => undefined);
                } else {
                  void copy();
                }
              },
            },
          ]}
        />
      )}
    </div>
  );
}
