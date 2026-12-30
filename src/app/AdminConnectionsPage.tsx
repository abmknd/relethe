import { useState } from 'react';
import {
  AvatarStack, BadgeText, BannerInfo, Button, EmptyState, FieldGroup, greenSuccessToast, PillBar, SectionLabel, SettingsBar, SettingsField, TabBar, ToggleButton, UserMeta,
  BODY_4A, BODY_5A, TITLE_4B,
} from './ds';
import { ChoiceRows } from './components/kyc/kycKit';
import { SuccessFlutter } from '../assets/spot-illustrations';
import { ADMIN_CARD, AdminShell, Effect, Face, Facts, Part, PickRow, QUIET } from './screens/adminKit';
import { useOpenFile, useView } from './screens/adminView';
import {
  bandOf, bothHours, dayOf, MODES, oddOf, partsOf, REASONS, scoreOf, settle, SIGNALS, unsettle, useQueue, type MatchDecision, type Proposal, type Verdict,
} from './screens/matchQueue';
import { personaFor } from './screens/personas';
import { personOf } from './screens/roomsSeed';
import { firstOf } from './screens/roomsStore';

/**
 * CONNECTIONS MANAGER (owner, 2026-12-30): who should meet. Built so far: the match queue,
 * and why each match was made. Every match Synth proposes waits here, soonest free time
 * first. Approve it, change it and approve, or reject it; each needs a reason, because
 * the reasons are what Synth learns from.
 */
const INK = 'text-[var(--text-default-heading)] ';
const pair = (m: Proposal) => `${firstOf(m.a.name)} and ${firstOf(m.b.name)}`;
const strength = (m: Proposal) => `${bandOf(scoreOf(m))} match, ${scoreOf(m)}`;
const Faces = ({ m }: { m: Proposal }) => <AvatarStack people={[m.a, m.b].map((s) => ({ name: personOf(s.name).avatar, person: s.name }))} />;

const VERDICTS: { v: Verdict; label: string }[] = [
  { v: 'approve', label: 'Approve it' }, { v: 'change', label: 'Change it, then approve' }, { v: 'reject', label: 'Reject it' },
];
const SAID: Record<Verdict, string> = { approve: 'Approved', change: 'Changed and approved', reject: 'Rejected' };

function Person({ s }: { s: Proposal['a'] }) {
  const p = personaFor({ name: s.name });
  const openFile = useOpenFile('connections');
  return (
    <div className="flex min-w-0 flex-col gap-[12px]">
      <UserMeta size="small" art={<Face n={s.name} />} name={s.name} detail={p?.vocation} onOpen={() => openFile(s.name)} />
      <div className={'flex flex-col gap-[8px] ' + BODY_4A}>
        <p className={INK}><span className={QUIET}>Asks for: </span>{s.asks}</p>
        <p className={INK}><span className={QUIET}>Offers: </span>{s.offers}</p>
        <p className={INK}><span className={QUIET}>Lives in: </span>{p?.location}</p>
      </div>
    </div>
  );
}

const standing = (s: Proposal['a']) => (s.rank === 1 ? `${firstOf(s.name)}’s best match this week` : `Number ${s.rank} for ${firstOf(s.name)}`);

function TheMatch({ m, d }: { m: Proposal; d?: MatchDecision }) {
  return (
    <>
      {m.changed && !d && (
        <div className="border-b border-[var(--border-neutral-default)] p-[20px]"><BannerInfo parts={[m.changed]} /></div>
      )}
      <div className="grid w-full grid-cols-2 gap-[20px] border-b border-[var(--border-neutral-default)] p-[20px] max-[560px]:grid-cols-[minmax(0,1fr)]">
        <Person s={m.a} />
        <Person s={m.b} />
      </div>
      <Part title="WHY THEY FIT"><p className={INK + BODY_4A}>{d?.why ?? m.why}</p></Part>
      <Part title="WHEN THEY’RE BOTH FREE"><Facts rows={m.times.map((t) => [dayOf(t, m.a.name), bothHours(t, m)])} /></Part>
      <Part title="BEFORE THIS">
        <p className={INK + BODY_4A}>{m.before} {standing(m.a)}. {standing(m.b)}.</p>
      </Part>
    </>
  );
}

function WhyThis({ m }: { m: Proposal }) {
  const odd = oddOf(m);
  return (
    <>
      <Part title={`WHAT MADE IT ${scoreOf(m)}`}>
        <ul className="flex w-full flex-col gap-[20px]">
          {partsOf(m).map((x) => (
            <li key={x.key} className="flex w-full flex-col gap-[6px]">
              <div className="flex w-full items-baseline justify-between gap-[12px]">
                <span className={INK + TITLE_4B}>{SIGNALS[x.key]}</span>
                <span className={'shrink-0 tabular-nums ' + QUIET + BODY_5A}>{x.got} of {x.most}</span>
              </div>
              <PillBar parts={[{ value: x.got, color: 'var(--data-primary)' }, { value: x.most - x.got, color: 'var(--data-empty)' }]} />
              <p className={INK + BODY_4A}><span className={QUIET}>{x.from === 'told' ? 'They told us: ' : 'In the app: '}</span>{x.what}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="ANYTHING ODD">
        {odd.length === 0 ? <p className={QUIET + BODY_4A}>Nothing stands out.</p> : odd.map((x) => <p key={x} className={INK + BODY_4A}>{x}</p>)}
      </Part>
      <Part title="HOW SYNTH LOOKED"><p className={INK + BODY_4A}>{MODES[m.mode]}</p></Part>
    </>
  );
}

function Decide({ m, onDone }: { m: Proposal; onDone: () => void }) {
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [note, setNote] = useState('');
  const [why, setWhy] = useState(m.why);
  const [time, setTime] = useState(m.times[0]);
  const [reason, setReason] = useState<string | null>(null);
  const at = verdict === 'change' ? time : m.times[0];
  const changed = why.trim() !== m.why || time !== m.times[0];
  const ready = Boolean(verdict && note.trim() && (verdict !== 'reject' || reason) && (verdict !== 'change' || (changed && why.trim())));
  return (
    <div className="flex w-full flex-col gap-[16px] p-[20px]">
      <h3 className="flex"><SectionLabel>YOUR DECISION</SectionLabel></h3>
      <ChoiceRows one rows={VERDICTS.map(({ v, label }) => ({ label, on: v === verdict, onToggle: () => setVerdict(v) }))} />
      {verdict === 'change' && (
        <>
          <FieldGroup label="Why they fit, as both will read it" htmlFor="match-why">
            <SettingsField id="match-why" rows={120} value={why} onChange={(v) => setWhy(v.slice(0, 500))} />
          </FieldGroup>
          {m.times.length > 1 && (
            <div className="flex w-full flex-col gap-[12px]">
              <h4 className="flex"><SectionLabel>WHEN THEY MEET</SectionLabel></h4>
              <ChoiceRows one rows={m.times.map((t) => ({ label: `${dayOf(t, m.a.name)}. ${bothHours(t, m)}`, on: t === time, onToggle: () => setTime(t) }))} />
            </div>
          )}
        </>
      )}
      {verdict === 'reject' && <ChoiceRows one rows={REASONS.map((r) => ({ label: r, on: r === reason, onToggle: () => setReason(r) }))} />}
      {verdict && (
        <Effect>
          {verdict === 'reject'
            ? `Neither of them hears about it. Synth won’t suggest ${pair(m)} again unless something changes.`
            : `We introduce ${pair(m)}, and hold ${dayOf(at, m.a.name)}, ${bothHours(at, m)}. Both still have to confirm.`}
        </Effect>
      )}
      <FieldGroup label={verdict === 'change' ? 'What did you change, and why? Only the team sees this' : 'Why? Only the team sees this'} htmlFor="match-note">
        <SettingsField id="match-note" rows={80} value={note} onChange={(v) => setNote(v.slice(0, 500))} placeholder="In your own words..." />
      </FieldGroup>
      <div className="flex w-full justify-end">
        <Button
          tone="outline"
          disabled={!ready}
          onClick={() => {
            if (!verdict || !ready) return;
            settle(m.id, {
              verdict, note: note.trim(),
              ...(verdict === 'reject' ? { reason: reason ?? undefined } : { time: at }),
              ...(verdict === 'change' ? { why: why.trim() } : {}),
            });
            const undo = () => unsettle(m.id);
            greenSuccessToast(verdict === 'reject' ? `Rejected. ${pair(m)} won’t hear about it.` : `Approved. ${pair(m)} will be introduced.`, { undo });
            onDone();
          }}
        >
          {verdict === 'reject' ? 'REJECT MATCH' : 'APPROVE MATCH'}
        </Button>
      </div>
    </div>
  );
}

function MatchCard({ m, d, held, onBack }: { m: Proposal; d?: MatchDecision; held: boolean; onBack: () => void }) {
  const [why, setWhy] = useState(false);
  return (
    <div className={ADMIN_CARD} data-component="match-review">
      <div className="min-[861px]:hidden"><SettingsBar title="Back" backLabel="Back" onBack={onBack} /></div>
      <div className="flex w-full flex-col gap-[16px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <UserMeta size="small" art={<Faces m={m} />} name={pair(m)} detail={`${strength(m)} out of 100`} trailing={<Status m={m} d={d} held={held} />} />
        <TabBar track label="This match">
          <ToggleButton fill active={!why} onClick={() => setWhy(false)}>The match</ToggleButton>
          <ToggleButton fill active={why} onClick={() => setWhy(true)}>Why this match</ToggleButton>
        </TabBar>
      </div>
      {why ? <WhyThis m={m} /> : <TheMatch m={m} d={d} />}
      {d ? (
        <Part title="THE DECISION" last>
          <p className={INK + TITLE_4B}>{SAID[d.verdict]}{d.reason && `: ${d.reason.toLowerCase()}`}</p>
          {d.time && <p className={INK + BODY_4A}>{dayOf(d.time, m.a.name)}. {bothHours(d.time, m)}</p>}
          <p className={INK + BODY_4A}>{d.note}</p>
        </Part>
      ) : held ? (
        <div className="p-[20px]"><Effect>On hold while Solutions looks into something. You can decide once they’re done.</Effect></div>
      ) : <Decide m={m} onDone={onBack} />}
    </div>
  );
}

/** Only what sets a match apart from the rest of the list. */
function Status({ m, d, held }: { m: Proposal; d?: MatchDecision; held: boolean }) {
  if (d) return d.verdict === 'reject' ? <BadgeText>REJECTED</BadgeText> : <BadgeText tone="success">APPROVED</BadgeText>;
  if (held) return <BadgeText>ON HOLD</BadgeText>;
  return m.changed ? <BadgeText tone="secondary">CHANGED</BadgeText> : null;
}

const TABS = [['review', 'To review'], ['approved', 'Approved'], ['rejected', 'Rejected']] as const;
type Tab = (typeof TABS)[number][0];
const NONE: Record<Tab, [string, string]> = {
  review: ['All reviewed', 'New matches appear here as Synth finds them.'],
  approved: ['Nothing approved yet', 'What you approve is kept here.'],
  rejected: ['Nothing rejected yet', 'What you reject is kept here.'],
};

export default function AdminConnectionsPage() {
  const queue = useQueue();
  const { open, show, ...view } = useView();
  const tab = TABS.find(([key]) => key === view.tab)?.[0] ?? 'review';
  const list = queue[tab];
  /* On a wide window there is always one open: the one you picked, or the next. */
  const at = list.find((m) => m.id === open) ?? list[0];
  return (
    <AdminShell
      at="connections"
      open={list.some((m) => m.id === open)}
      list={<>
        <div className="border-b border-[var(--border-neutral-default)] p-[16px]">
          <TabBar track label="Which matches">
            {TABS.map(([key, label]) => (
              <ToggleButton
                key={key}
                fill
                active={tab === key}
                onClick={() => show({ tab: key, open: null })}
              >
                {label}
              </ToggleButton>
            ))}
          </TabBar>
        </div>
        {list.length === 0 && <EmptyState small kind={tab === 'review' ? 'success' : 'empty'} art={tab === 'review' ? SuccessFlutter : undefined} title={NONE[tab][0]} body={NONE[tab][1]} />}
        <ul>
          {list.map((m) => (
            <PickRow key={m.id} on={m === at} onPick={() => show({ open: m.id })}>
              <UserMeta
                size="small"
                art={<Faces m={m} />}
                name={pair(m)}
                detail={`${strength(m)}. ${dayOf(queue.settled[m.id]?.time ?? m.times[0], m.a.name)}`}
                trailing={tab === 'review' ? <Status m={m} held={queue.held(m)} /> : undefined}
              />
            </PickRow>
          ))}
        </ul>
        {tab === 'review' && queue.left > 0 && (
          <p className={'border-t border-[var(--border-neutral-default)] p-[16px] ' + QUIET + BODY_5A}>
            {queue.left === 1 ? '1 match left the queue: someone in it is on pause.' : `${queue.left} matches left the queue: someone in each is on pause.`}
          </p>
        )}
      </>}
    >
      {at && <MatchCard key={at.id} m={at} d={queue.settled[at.id]} held={queue.held(at)} onBack={() => show({ open: null })} />}
    </AdminShell>
  );
}
