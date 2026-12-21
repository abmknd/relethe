import { useContext, useState } from 'react';
import { AppGoContext, EmptyState, SearchBar } from '../ds';
import { Magnifier } from '../../assets/spot-illustrations';
import { exploreQuery } from './exploreData';

/** THE SEARCH BAR AT THE TOP OF EVERY ASIDE: Enter takes what you typed to
 *  Explore, the one page that searches everything. */
export function PageSearch() {
  const go = useContext(AppGoContext);
  const [q, setQ] = useState('');
  return (
    <SearchBar
      value={q}
      onChange={setQ}
      onSubmit={() => {
        if (!q.trim()) return;
        exploreQuery.set(q.trim());
        go?.('explore');
      }}
    />
  );
}

/** `Explore, no results` in the Feedback States spec, verbatim. */
export function NothingMatches({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      kind="empty"
      art={Magnifier}
      title="Nothing matches that"
      body="Try a broader word, or a person’s name."
      action="Clear search"
      onAction={onClear}
    />
  );
}
