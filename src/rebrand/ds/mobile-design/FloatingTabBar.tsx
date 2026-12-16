import type { Glyph } from '../Icon';
import { Icon } from '../Icon';
import { BadgeIcon } from '../BadgeIcon';
import { LABEL_6 } from '../type';

/**
 * FLOATING TAB BAR — mobile-design, from the owner's Insights redesign
 * (2026-12-16).
 *
 * The phone's primary navigation: the places you dwell, in a glass pill that
 * floats over the page. 64 tall, 16 in from each edge and from the bottom
 * (or the safe area, whichever is more), 4 of inner padding, so on a 402
 * screen it is the redesign's 370.
 *
 *     material   `--glass-mobile-fill` over a 24 blur at 185% saturation,
 *                edged by two 5% inset shadows. The one alpha surface on a
 *                phone, as raised UI over moving content (redesign.md 5.17.1)
 *     tab        a 20 glyph over a Label 6 name, `text/default/subtle`
 *     current    heading ink on `--glass-mobile-active`, a 5% black pill
 *     unread     our 8 `Badge Icon`, ringed, just right of the glyph's top
 *
 * It shows below 641 only; a page under it needs `MOBILE_TABBAR_CLEARANCE`
 * of bottom padding so its last card is not hidden behind the glass.
 */
export type MobileTab = {
  label: string;
  glyph: Glyph;
  active?: boolean;
  dot?: boolean;
  onClick?: () => void;
};

export function FloatingTabBar({ tabs, label = 'Sections' }: { tabs: MobileTab[]; label?: string }) {
  return (
    <nav
      aria-label={label}
      className={
        'fixed inset-x-[16px] bottom-[max(16px,env(safe-area-inset-bottom))] z-[45] flex h-[64px] items-stretch ' +
        'overflow-hidden rounded-[var(--border-radius-round)] p-[4px] min-[641px]:hidden ' +
        'bg-[var(--glass-mobile-fill)] backdrop-blur-[24px] backdrop-saturate-[1.85] ' +
        'shadow-[inset_.5px_-.5px_1px_1px_var(--glass-mobile-edge),inset_-.5px_.5px_1px_1px_var(--glass-mobile-edge)]'
      }
    >
      {tabs.map((t) => (
        <button
          key={t.label}
          type="button"
          onClick={t.onClick}
          aria-current={t.active ? 'page' : undefined}
          aria-label={t.dot ? `${t.label}, unread` : undefined}
          className={
            'relative flex min-w-0 flex-[1_1_0] flex-col items-center justify-center gap-[4px] whitespace-nowrap ' +
            'rounded-[var(--border-radius-round)] transition-colors duration-150 ' +
            'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-primary-default)] ' +
            LABEL_6 + ' ' +
            (t.active
              ? 'bg-[var(--glass-mobile-active)] text-[var(--text-default-heading)]'
              : 'text-[var(--text-default-subtle)]')
          }
        >
          <Icon as={t.glyph} size={20} />
          {t.label}
          {t.dot && (
            <span className="absolute left-1/2 top-[8px] ml-[4px] flex">
              <BadgeIcon size="md" ring />
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
