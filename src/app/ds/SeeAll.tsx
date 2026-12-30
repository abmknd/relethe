import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DotField } from './Loaders';
import { Modal } from './Modal';
import { RefreshButton, SettingsBar } from './Settings';

/**
 * SEE ALL OPENS A MODAL (owner, audit item 12), never a page jump.
 *
 * The bar is the one the profile and invite modals settled on: a back arrow
 * and the title on the left. The back arrow only closes the modal, so the
 * reader stays on the page they were on. The bar has no "Go to page"
 * (owner, 2026-12-24). The body is only the list: none of a page's side
 * panels.
 *
 * REFRESH sits last on every one of these bars (owner, 2026-12-22). It goes
 * back to the top and the dot field stands in for the list while it loads. The
 * rows are hidden, not unmounted, so the modal keeps its height and a FOLLOW
 * just pressed is not forgotten.
 */
export function SeeAllModal({
  title,
  count,
  onClose,
  children,
}: {
  title: string;
  /** How many there are in all, beside the title as it is on the panel. */
  count?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const done = setTimeout(() => setBusy(false), 1600);
    return () => clearTimeout(done);
  }, [busy]);
  const refresh = () => {
    if (busy) return;
    list.current?.scrollTo({ top: 0 });
    setBusy(true);
  };
  return (
    <Modal open onClose={onClose} label={title} top="tall">
      <SettingsBar
        title={title}
        count={count}
        onBack={onClose}
        action={
          <RefreshButton onClick={refresh} busy={busy} />
        }
      />
      {/* 8 under the bar, a hairline between rows, and 16 the list never
          scrolls into, so its last row is cut by white and not by the card's
          corner (owner, 2026-12-21). A `PersonCard` is an `article` and
          carries its own rule. `relative` holds what only a screen reader hears: without
          it those labels hang outside the list, and the card scrolls on into nothing. */}
      <div className="relative w-full pb-[16px]">
        {busy && (
          <div className="absolute inset-0 z-[1] flex animate-[rb-fade-in_160ms_ease-out] items-center justify-center">
            <DotField label={`Refreshing ${title}`} />
          </div>
        )}
        <div
          ref={list}
          aria-busy={busy}
          className={
            (busy ? 'invisible ' : 'animate-[rb-fade-in_200ms_ease-out] ') +
            'app-scroll relative flex max-h-[min(600px,calc(100vh-200px))] w-full flex-col overflow-y-auto pt-[8px] ' +
            '[&>*+*:not(article)]:border-t [&>*]:border-[var(--border-neutral-default)]'
          }
        >
          {children}
        </div>
      </div>
    </Modal>
  );
}
