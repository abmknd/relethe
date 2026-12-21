import type { ReactNode } from 'react';
import { ButtonText } from './Button';
import { Modal } from './Modal';
import { SettingsBar } from './Settings';

/**
 * SEE ALL OPENS A MODAL (owner, audit item 12), never a page jump.
 *
 * The bar is the one the profile and invite modals settled on: a back arrow
 * and the title on the left. The back arrow only closes the modal, so the
 * reader stays on the page they were on. When the list has a page of its
 * own (Endorsements has Endorsed), the right of the bar carries the same
 * `Button Text` the "See all" was, reading "Go to page". The body is only
 * the list: none of that page's side panels or menus.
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
  return (
    <Modal open onClose={onClose} label={title} top="tall">
      <SettingsBar
        title={title}
        onBack={onClose}
        action={
          onGoToPage ? (
            <ButtonText
              onClick={() => {
                onClose();
                onGoToPage();
              }}
            >
              Go to page
            </ButtonText>
          ) : undefined
        }
      />
      {/* 8 under the bar, a hairline between rows, and 16 the list never
          scrolls into, so its last row is cut by white and not by the card's
          corner (owner, 2026-12-21). A `PersonCard` is an `article` and
          carries its own rule. */}
      <div className="w-full pb-[16px]">
        <div
          className={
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
