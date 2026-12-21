import { useCallback, useState } from 'react';

/**
 * LEAVING WITH SOMETHING TYPED. Every way out of a form (Cancel, Back, the
 * scrim, Escape) calls `leave`. With nothing typed it goes; with something
 * typed it asks first, through `DiscardDialog`. While it is asking, a second
 * `leave` does nothing, so the click or Escape that answers the dialog does
 * not also close the form under it.
 */
export type Leave = { leave: () => void; asking: boolean; go: () => void; stay: () => void };

export function useLeave(dirty: boolean, onLeave: () => void): Leave {
  const [asking, setAsking] = useState(false);
  const leave = () => {
    if (asking) return;
    if (dirty) setAsking(true);
    else onLeave();
  };
  const go = () => {
    setAsking(false);
    onLeave();
  };
  const stay = useCallback(() => setAsking(false), []);
  return { leave, asking, go, stay };
}
