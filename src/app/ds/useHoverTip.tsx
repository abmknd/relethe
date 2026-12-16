import { useCallback, useState, type PointerEvent, type ReactNode } from 'react';
import { TipAt } from './Tooltip';

/**
 * A TOOLTIP FOR A CHART MARK. Spread `bind(label)` on any element, HTML or
 * SVG, and render `tip` once anywhere in the chart. The bubble is our
 * `Tooltip`'s, anchored to the hovered mark's own box; touch does not open it,
 * as with `Tooltip`.
 */
export function useHoverTip() {
  const [at, setAt] = useState<{ rect: DOMRect; label: ReactNode } | null>(null);
  const hide = useCallback(() => setAt(null), []);
  const bind = (label: ReactNode) => ({
    onPointerEnter: (e: PointerEvent<Element>) => {
      if (e.pointerType === 'touch') return;
      setAt({ rect: e.currentTarget.getBoundingClientRect(), label });
    },
    onPointerLeave: hide,
  });
  const tip = at ? <TipAt rect={at.rect} label={at.label} onDismiss={hide} /> : null;
  return { bind, tip };
}
