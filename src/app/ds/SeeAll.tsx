import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ButtonText } from './Button';
import { DotField } from './Loaders';
import { Modal } from './Modal';
import { RefreshButton, SettingsBar } from './Settings';

/**
 * SEE ALL OPENS A MODAL (owner, audit item 12), never a page jump.
 *
 * The bar is the one the profile and invite modals settled on: a back arrow
 * and the title on the left. The back arrow only closes the modal, so the
 * reader stays on the page they were on. When the list has a page of its
 * own (Endorsements has Endorsed), the right of the bar carries the same
 * `Button Text` the "See all" was, reading "Go to page". The body is only
 * the list: none of that page's side panels or menus.
 *
 * REFRESH sits last on every one of these bars (owner, 2026-12-22). It goes
 * back to the top and the dot field stands in for the list while it loads. The
 * rows are hidden, not unmounted, so the modal keeps its height and a FOLLOW
 * just pressed is not forgotten.
 */
export function SeeAllModal({
  title,
  onClose,
  onGoToPage,
  children,
}: {
  title: string;
  onClose: () => void;
  /** Only for a list that has a page. Closes the modal, then goes. */
  onGoToPage?: () => void;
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
        onBack={onClose}
        action={
          <div className="flex shrink-0 items-center gap-[16px]">
            {onGoToPage && (
              <ButtonText
                onClick={() => {
                  onClose();
                  onGoToPage();
                }}
              >
                Go to page
              </ButtonText>
            )}
            <RefreshButton onClick={refresh} busy={busy} />
          </div>
        }
      />
      {/* 8 under the bar, a hairline between rows, and 16 the list never
          scrolls into, so its last row is cut by white and not by the card's
          corner (owner, 2026-12-21). A `PersonCard` is an `article` and
          carries its own rule. */}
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
            'app-scroll flex max-h-[min(600px,calc(100vh-200px))] w-full flex-col overflow-y-auto pt-[8px] ' +
            '[&>*+*:not(article)]:border-t [&>*]:border-[var(--border-neutral-default)]'
          }
        >
          {children}
        </div>
      </div>
    </Modal>
  );
}
