import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import {
  BadgeText, Button, EmptyState, FieldGroup, greenSuccessToast, SearchBar, SettingsBar, SettingsField, StatTile, StatTiles, StretchRow, UserMeta,
  BODY_4A, BODY_5A,
} from './ds';
import { ADMIN_CARD, AdminShell, Effect, Face, Facts, Part, PickRow, QUIET } from './screens/adminKit';
import { useFile, useOpenFile, type Manager } from './screens/adminView';
import { caseAbout, VERDICT } from './screens/caseWords';
import { bandOf, dayOf, scoreOf, useQueue } from './screens/matchQueue';
import { dayName } from './screens/demoDays';
import { correct, MEMBERS, MISSES, uncorrect, useMembers, type CallRow, type Line, type Member } from './screens/members';
import { personaFor } from './screens/personas';
import { personOf } from './screens/roomsSeed';
import { firstOf } from './screens/roomsStore';
import { StandingPart } from './screens/standingPart';

/**
 * A MEMBER'S FILE (owner, 2026-12-30): who they are, their matches and calls, their cases,
 * and their trust history. Both managers have it, from any name, and see different things:
 * Connections never sees a case, or that there was one; Solutions never sees a match that
 * hasn't gone out, or its score.
 */
const INK = 'text-[var(--text-default-heading)] ';

/** Connections hears that matching is off, and no more. */
function Status({ m, at }: { m: Member; at: Manager }) {
  if (at === 'solutions' && m.on.some((s) => s.kind === 'suspend')) return <BadgeText tone="error">SUSPENDED</BadgeText>;
  if (at === 'solutions' && m.on.some((s) => s.kind === 'limit')) return <BadgeText>LIMITED</BadgeText>;
  if (m.paused) return <BadgeText>PAUSED</BadgeText>;
  return m.held ? <BadgeText>ON HOLD</BadgeText> : null;
}

/** The first few, then the rest on a click. */
function Few({ rows, most, none }: { rows: ReactNode[]; most: number; none: string }) {
  const [all, setAll] = useState(false);
  if (rows.length === 0) return <p className={QUIET + BODY_4A}>{none}</p>;
  return (
    <>
      <ul className="flex w-full flex-col">{(all ? rows : rows.slice(0, most)).map((r, i) => <li key={i} className="border-b border-[var(--border-neutral-default)] last:border-b-0">{r}</li>)}</ul>
      {!all && rows.length > most && <div><Button tone="outline" size="row" onClick={() => setAll(true)}>{`SHOW ALL ${rows.length}`}</Button></div>}
    </>
  );
}

const CALL: Record<CallRow['how'], { tag: string; tone: 'neutral' | 'error' | 'secondary'; say: (on: string) => string }> = {
  met: { tag: 'MET', tone: 'neutral', say: (on) => `Met on ${on}` },
  waited: { tag: 'THEY MISSED IT', tone: 'neutral', say: (on) => `Was due on ${on}` },
  missed: { tag: 'MISSED', tone: 'error', say: (on) => `Was due on ${on}` },
  cleared: { tag: 'TAKEN OFF', tone: 'neutral', say: (on) => `Was due on ${on}. The miss doesn’t count` },
  booked: { tag: 'UPCOMING', tone: 'secondary', say: (on) => `Meeting on ${on}` },
  off: { tag: 'CALLED OFF', tone: 'neutral', say: (on) => `Was due on ${on}` },
};

function Matches({ m, at }: { m: Member; at: Manager }) {
  const queue = useQueue();
  const go = useNavigate();
  const openFile = useOpenFile(at);
  const mine = (list: typeof queue.review) => list.filter((x) => x.a.name === m.name || x.b.name === m.name);
  const row = (key: string, other: string, detail: string, tag: ReactNode, open: () => void) => (
    <StretchRow key={key} className="py-[12px]">
      <UserMeta size="small" art={<Face n={other} />} name={other} detail={detail} trailing={tag} onOpen={open} />
    </StretchRow>
  );
  const proposed = (list: typeof queue.review, tab: string, tag: ReactNode) =>
    mine(list).map((x) => {
      const other = x.a.name === m.name ? x.b.name : x.a.name;
      const on = dayOf(queue.settled[x.id]?.time ?? x.times[0], m.name);
      /* Solutions gets the call, not the match behind it. */
      return at === 'connections'
        ? row(x.id, other, `${bandOf(scoreOf(x))} match, ${scoreOf(x)}. ${on}`, tag, () => {
            go(`/prototype/admin/connections?tab=${tab}&open=${x.id}`);
            window.scrollTo(0, 0);
          })
        : row(x.id, other, `Meeting on ${on}`, tag, () => openFile(other));
    });
  const rows = [
    ...(at === 'connections' ? proposed(queue.review, 'review', <BadgeText tone="primary">TO REVIEW</BadgeText>) : []),
    ...proposed(queue.approved, 'approved', <BadgeText tone="secondary">UPCOMING</BadgeText>),
    ...m.calls.map((c) => row(c.on + c.with, c.with, CALL[c.how].say(dayName(c.on)), <BadgeText tone={CALL[c.how].tone}>{CALL[c.how].tag}</BadgeText>, () => openFile(c.with))),
    ...(at === 'connections' ? proposed(queue.rejected, 'rejected', <BadgeText>REJECTED</BadgeText>) : []),
  ];
  return <Part title="MATCHES AND CALLS"><Few rows={rows} most={5} none="No matches yet." /></Part>;
}

function Cases({ m }: { m: Member }) {
  const go = useNavigate();
  return (
    <Part title="CASES">
      <Few
        most={5}
        none="Nothing sent by them or about them."
        rows={[...m.cases].reverse().map((c) => {
          const d = m.decided[c.id];
          return (
            <StretchRow key={c.id} className="py-[12px]">
              <UserMeta
                size="small"
                art={<Face n={c.by} />}
                name={c.by}
                detail={d ? `${caseAbout(c)}. ${VERDICT[d.verdict](c)}` : caseAbout(c)}
                trailing={d ? <BadgeText tone="success">DECIDED</BadgeText> : <BadgeText tone="secondary">TO DECIDE</BadgeText>}
                onOpen={() => {
                  go(`/prototype/admin/solutions?${d ? 'tab=done&' : ''}open=${c.id}`);
                  window.scrollTo(0, 0);
                }}
              />
            </StretchRow>
          );
        })}
      />
    </Part>
  );
}

function HistoryLine({ l, m, at }: { l: Line; m: Member; at: Manager }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState('');
  const id = `fix-${l.id.replace(/\W+/g, '-')}`;
  return (
    <div className="flex w-full flex-col gap-[12px] py-[12px]">
      <div className={'flex w-full items-start gap-[12px] ' + BODY_4A}>
        <span className={'w-[88px] shrink-0 ' + QUIET}>{dayName(l.on)}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className={l.corrected ? QUIET + 'line-through' : INK}>{l.what}</span>
          {at === 'solutions' && l.why && <span className={QUIET + BODY_5A}>{l.why}</span>}
        </div>
        {l.corrected
          ? <BadgeText>CORRECTED</BadgeText>
          : at === 'solutions' && l.can && !open && <button type="button" onClick={() => setOpen(true)} className={'shrink-0 text-[var(--text-primary-default)] hover:underline focus-visible:underline focus-visible:outline-none ' + BODY_4A}>Correct</button>}
      </div>
      {open && !l.corrected && (
        <div className="flex w-full flex-col gap-[12px]">
          <Effect>This line stays, marked as corrected{l.counts ? ', and stops counting' : ''}. What you write is added as a new line.</Effect>
          <FieldGroup label="What was wrong? Only Solutions sees this" htmlFor={id}>
            <SettingsField id={id} rows={80} value={why} onChange={(v) => setWhy(v.slice(0, 500))} placeholder="In your own words..." />
          </FieldGroup>
          <div className="flex w-full justify-end gap-[8px]">
            <Button tone="outline" onClick={() => setOpen(false)}>CANCEL</Button>
            <Button
              tone="outline"
              disabled={!why.trim()}
              onClick={() => {
                correct(m.name, l, why.trim());
                setOpen(false);
                greenSuccessToast('Corrected. A new line was added.', { undo: () => uncorrect(m.name, l.id) });
              }}
            >
              ADD CORRECTION
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function File({ m, at, onBack, always }: { m: Member; at: Manager; onBack: () => void; always: boolean }) {
  const p = personaFor({ name: m.name });
  const history = at === 'solutions' ? m.history : m.history.filter((l) => !l.private).map((l) => ({ ...l, what: l.plain ?? l.what }));
  return (
    <div className={ADMIN_CARD} data-component="member-file">
      <div className={always ? '' : 'min-[861px]:hidden'}><SettingsBar title="Back" backLabel="Back" onBack={onBack} /></div>
      <div className="border-b border-[var(--border-neutral-default)] p-[20px]">
        <UserMeta size="big" art={<Face n={m.name} />} name={m.name} detail={personOf(m.name).line} trailing={<Status m={m} at={at} />} />
        <StatTiles>
          <StatTile value={`${m.kept} of ${m.of}`} label="Calls kept" />
          <StatTile value={`${m.misses} of ${MISSES}`} label="Missed calls" />
          <StatTile value={p?.endorsementCount ?? 0} label="Endorsements" />
        </StatTiles>
      </div>
      <Part title="WHO THEY ARE">
        <p className={INK + BODY_4A}>{p?.bio}</p>
        <Facts rows={[['Lives in', p?.location ?? ''], ['Goals', p?.goals.join(' ') ?? ''], ['Interests', p?.interests.join(', ') ?? ''], ['Meets by', p?.formats.join(', ') ?? '']]} />
      </Part>
      <Matches m={m} at={at} />
      {at === 'solutions' && <Cases m={m} />}
      {at === 'solutions' && <StandingPart m={m} />}
      <Part title="TRUST HISTORY" last>
        <Few most={8} none="Nothing has happened yet." rows={history.map((l) => <HistoryLine key={l.id} l={l} m={m} at={at} />)} />
      </Part>
    </div>
  );
}

export default function AdminMembersPage({ at }: { at: Manager }) {
  const go = useNavigate();
  const { name, from } = useFile(MEMBERS);
  const read = useMembers();
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const list = MEMBERS.filter((n) => `${n} ${personOf(n).line}`.toLowerCase().includes(q));
  const base = `/prototype/admin/${at}/members`;
  const on = name ?? list[0];
  return (
    <AdminShell
      at={at}
      members
      open={Boolean(name)}
      list={<>
        <div className="border-b border-[var(--border-neutral-default)] p-[16px]">
          <SearchBar placeholder="Search members" value={find} onChange={setFind} />
        </div>
        {list.length === 0 && <EmptyState small kind="empty" title="Nobody found" body={`No member matches “${find.trim()}”.`} />}
        <ul>
          {list.map((n) => (
            <PickRow key={n} on={n === on} onPick={() => go(`${base}/${personOf(n).handle.slice(1)}`, { replace: Boolean(name) })}>
              <UserMeta size="small" art={<Face n={n} />} name={n} detail={personOf(n).line} trailing={<Status m={read(n)} at={at} />} />
            </PickRow>
          ))}
        </ul>
      </>}
    >
      {on && <File key={on} m={read(on)} at={at} always={Boolean(from)} onBack={() => go(from ?? base)} />}
    </AdminShell>
  );
}
