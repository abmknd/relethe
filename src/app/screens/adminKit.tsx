import { type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import '../../styles/app.css';
import { Avatar, Button, SectionLabel, TabBar, ToggleButton, BODY_4A, TITLE_1 } from '../ds';
import { Brandmark } from '../components/landing/brand';
import { personOf } from './roomsSeed';

/**
 * WHAT THE TWO ADMIN PAGES SHARE (Notion, "Admin"; owner, 2026-12-30). Connections
 * decides who should meet; Solutions handles what goes wrong. A list on the left, what is
 * open on the right, and the way across to the other in the title row.
 */
export const ADMIN_CARD = 'w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';
export const QUIET = 'text-[var(--text-default-subtle)] ';

/** `list` names what the manager's own page holds. */
const MANAGERS = { connections: { title: 'Connections manager', list: 'MATCH QUEUE' }, solutions: { title: 'Solutions manager', list: 'CASES' } } as const;

export function AdminShell({ at, members = false, open, list, children }: {
  at: keyof typeof MANAGERS;
  /** The members and their files, as this manager sees them. */
  members?: boolean;
  /** Something is open. A phone shows it in the list's place. */
  open: boolean;
  list: ReactNode;
  children: ReactNode;
}) {
  const go = useNavigate();
  return (
    <div className="app-root min-h-screen bg-[var(--surface-page-beta)] p-[24px] max-md:p-[12px]">
      <title>{`${MANAGERS[at].title} | Relethe`}</title>
      <main className="mx-auto flex max-w-[1080px] flex-col gap-[20px]">
        <header className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex items-center gap-[12px]">
            <span className="flex text-[var(--icons-primary-default)]"><Brandmark size={28} /></span>
            <h1 className={'text-[var(--text-default-heading)] ' + TITLE_1}>{MANAGERS[at].title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-[12px]">
            <Button tone="outline" onClick={() => go(`/prototype/admin/${at}${members ? '' : '/members'}`)}>{members ? MANAGERS[at].list : 'MEMBERS'}</Button>
            <TabBar track label="Admin">
              <ToggleButton fill active={at === 'connections'} onClick={() => go('/prototype/admin/connections')}>Connections</ToggleButton>
              <ToggleButton fill active={at === 'solutions'} onClick={() => go('/prototype/admin/solutions')}>Solutions</ToggleButton>
            </TabBar>
          </div>
        </header>
        <div className="grid w-full grid-cols-[360px_minmax(0,1fr)] items-start gap-[20px] max-[860px]:grid-cols-[minmax(0,1fr)]">
          <div className={ADMIN_CARD + (open ? ' max-[860px]:hidden' : '')}>{list}</div>
          <div className={open ? '' : 'max-[860px]:hidden'}>{children}</div>
        </div>
      </main>
    </div>
  );
}

export const Face = ({ n }: { n: string }) => <Avatar name={personOf(n).avatar} person={n} size="lg" />;

export function Part({ title, children, last = false }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <section className={'flex w-full flex-col gap-[12px] p-[20px] ' + (last ? '' : 'border-b border-[var(--border-neutral-default)]')}>
      <h3 className="flex"><SectionLabel>{title}</SectionLabel></h3>
      {children}
    </section>
  );
}

export const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className={'grid w-full grid-cols-[minmax(110px,auto)_minmax(0,1fr)] gap-x-[20px] gap-y-[8px] ' + BODY_4A}>
    {rows.map(([k, v]) => (
      <div key={k + v} className="contents">
        <dt className={QUIET}>{k}</dt>
        <dd className="text-[var(--text-default-heading)]">{v}</dd>
      </div>
    ))}
  </dl>
);

/** What the choice will do, said before it is sent. */
export const Effect = ({ children }: { children: ReactNode }) => (
  <p role="status" className={'rounded-[12px] bg-[var(--surface-primary-subtle)] px-[14px] py-[12px] text-[var(--text-default-heading)] ' + BODY_4A}>{children}</p>
);

/** One row of the list on the left. */
export function PickRow({ on, onPick, children }: { on: boolean; onPick: () => void; children: ReactNode }) {
  return (
    <li className="border-b border-[var(--border-neutral-default)] last:border-b-0">
      <button
        type="button"
        aria-current={on || undefined}
        onClick={() => {
          onPick();
          window.scrollTo(0, 0);
        }}
        className={'flex w-full flex-col gap-[8px] p-[16px] text-left ' + (on ? 'min-[861px]:bg-[var(--surface-primary-subtle)]' : 'row-glare')}
      >
        {children}
      </button>
    </li>
  );
}
