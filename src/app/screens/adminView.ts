import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { personOf } from './roomsSeed';

export type Manager = 'connections' | 'solutions';

/** What is open and which tab, kept in the address, so going into a member's file and
 *  back lands where you were. */
export function useView() {
  const [q, setQ] = useSearchParams();
  const show = (next: { tab?: string | null; open?: string | null }) =>
    setQ((old) => {
      const to = new URLSearchParams(old);
      Object.entries(next).forEach(([k, v]) => (v ? to.set(k, v) : to.delete(k)));
      return to;
    }, { replace: true });
  return { tab: q.get('tab'), open: q.get('open'), show };
}

const slug = (name: string) => personOf(name).handle.slice(1);
/** A name opens their file, in the manager you are in, and Back returns here. */
export function useOpenFile(at: Manager) {
  const go = useNavigate();
  const here = useLocation();
  return (name: string) => {
    go(`/prototype/admin/${at}/members/${slug(name)}`, { state: { from: here.pathname + here.search } });
    window.scrollTo(0, 0);
  };
}
export function useFile(names: string[]) {
  const { who } = useParams();
  const from = (useLocation().state as { from?: string } | null)?.from;
  return { name: names.find((n) => slug(n) === who), from };
}
