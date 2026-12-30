import { useState } from 'react';
import {
  BadgeText, Button, EmptyState, FieldGroup, greenSuccessToast, SectionLabel, SettingsBar, SettingsField, TabBar, ToggleButton, UserMeta, BODY_4A, BODY_5A, TITLE_4B,
} from './ds';
import { ChoiceRows } from './components/kyc/kycKit';
import { SuccessFlutter } from '../assets/spot-illustrations';
import { ADMIN_CARD, AdminShell, Effect, Face, Facts, Part, PickRow, QUIET } from './screens/adminKit';
import { useOpenFile, useView } from './screens/adminView';
import { caseAbout, VERDICT } from './screens/caseWords';
import { decide, minutesNow, useCases, type Case, type Decision, type Verdict } from './screens/casesStore';
import { personOf } from './screens/roomsSeed';
import { firstOf } from './screens/roomsStore';

/**
 * SOLUTIONS MANAGER (owner, 2026-12-30): what went wrong, and what we do about it. Built
 * so far: disputes and reports. The list on the left, longest wait first; on the right what the
 * person said, what our own record shows, who it could count against, and the decision
 * with its reason. The answer goes back to whoever asked.
 *
 * In the live app it is for the team alone. Here it sits behind the demo's door.
 */
/** Both are answered within a day of being sent. */
const DAY = 24 * 60;

const CHOICES: Record<Case['kind'], Verdict[]> = { missed: ['clear', 'counts'], report: ['nothing', 'warn', 'pause'] };
/** What the choice does, said before it is sent. */
const EFFECT: Record<Verdict, (c: Case) => string> = {
  clear: (c) => `It comes off ${firstOf(c.by)}’s count, and a pause it caused is lifted. We tell ${firstOf(c.by)} in their messages.`,
  counts: (c) => `Nothing changes. We tell ${firstOf(c.by)} in their messages that we looked again.`,
  nothing: (c) => `We tell ${firstOf(c.by)} we read it and found nothing to act on. ${firstOf(c.about)} hears nothing.`,
  warn: (c) => `We tell ${firstOf(c.about)} what has to change, never who told us. ${firstOf(c.by)} hears that we acted.`,
  pause: (c) => `${firstOf(c.about)} meets nobody new until we lift it, and isn’t told who told us. ${firstOf(c.by)} hears that we acted.`,
};

const ago = (at: number) => {
  const m = Math.max(0, minutesNow() - at);
  return m < 1 ? 'now' : m < 60 ? `${m}m` : m < DAY ? `${Math.floor(m / 60)}h` : `${Math.floor(m / DAY)}d`;
};
function Due({ c }: { c: Case }) {
  const left = c.at + DAY - minutesNow();
  if (left <= 0) return <BadgeText tone="error">OVERDUE</BadgeText>;
  const h = Math.ceil(left / 60);
  return <BadgeText tone={h <= 6 ? 'secondary' : 'neutral'}>{`${h}H LEFT`}</BadgeText>;
}
function Decide({ c }: { c: Case }) {
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [note, setNote] = useState('');
  return (
    <div className="flex w-full flex-col gap-[16px] p-[20px]">
      <h3 className="flex"><SectionLabel>YOUR DECISION</SectionLabel></h3>
      <ChoiceRows one rows={CHOICES[c.kind].map((v) => ({ label: VERDICT[v](c), on: v === verdict, onToggle: () => setVerdict(v) }))} />
      {verdict && (
        <Effect>{EFFECT[verdict](c)}</Effect>
      )}
      <FieldGroup label="Why? Only the team sees this" htmlFor="case-note">
        <SettingsField id="case-note" rows={80} value={note} onChange={(v) => setNote(v.slice(0, 500))} placeholder="In your own words..." />
      </FieldGroup>
      <div className="flex w-full justify-end">
        <Button
          tone="outline"
          disabled={!verdict || !note.trim()}
          onClick={() => {
            if (!verdict) return;
            decide(c.id, verdict, note.trim());
            greenSuccessToast(`Decided. ${firstOf(c.by)} has been told.`);
          }}
        >
          SEND DECISION
        </Button>
      </div>
    </div>
  );
}

function CaseCard({ c, d, onBack }: { c: Case; d?: Decision; onBack: () => void }) {
  /* A missed call counts against whoever disputes it; a report, against who it names. */
  const against = c.kind === 'missed' ? c.by : c.about;
  const openFile = useOpenFile('solutions');
  return (
    <div className={ADMIN_CARD} data-component="case">
      <div className="min-[861px]:hidden"><SettingsBar title="Back" backLabel="Back" onBack={onBack} /></div>
      <div className="flex w-full items-center justify-between gap-[12px] border-b border-[var(--border-neutral-default)] p-[20px]">
        <UserMeta size="small" art={<Face n={c.by} />} name={c.by} onOpen={() => openFile(c.by)} time={ago(c.at)} detail={caseAbout(c)} trailing={d ? <BadgeText tone="success">DECIDED</BadgeText> : <Due c={c} />} />
      </div>
      <Part title={`WHAT ${firstOf(c.by).toUpperCase()} SAID`}>
        <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{c.why}</p>
        <p className={(c.words ? 'text-[var(--text-default-heading)] ' : QUIET) + BODY_4A}>{c.words || 'They didn’t add anything.'}</p>
      </Part>
      <Part title={c.kind === 'missed' ? 'WHO THE CALL WAS WITH' : 'WHO IT’S ABOUT'}>
        <UserMeta size="small" art={<Face n={c.about} />} name={c.about} detail={personOf(c.about).line} onOpen={() => openFile(c.about)} />
      </Part>
      <Part title="WHAT OUR RECORD SHOWS"><Facts rows={c.record} /></Part>
      <Part title={`ABOUT ${against.toUpperCase()}`}><Facts rows={c.history} /></Part>
      {d ? (
        <div className="flex w-full flex-col gap-[12px] p-[20px]">
          <h3 className="flex"><SectionLabel>THE DECISION</SectionLabel></h3>
          <p className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{VERDICT[d.verdict](c)}</p>
          <p className={'text-[var(--text-default-heading)] ' + BODY_4A}>{d.note}</p>
        </div>
      ) : <Decide key={c.id} c={c} />}
    </div>
  );
}

export default function AdminSolutionsPage() {
  const { cases, decided } = useCases();
  const { tab: which, open, show } = useView();
  const done = which === 'done';
  const list = cases.filter((c) => Boolean(decided[c.id]) === done);
  /* The one you picked stays, decided or not. On a wide window there is always one. */
  const at = cases.find((c) => c.id === open) ?? list[0];
  const tab = (to: boolean) => () => show({ tab: to ? 'done' : null, open: null });
  return (
    <AdminShell
      at="solutions"
      open={Boolean(open)}
      list={<>
        <div className="border-b border-[var(--border-neutral-default)] p-[16px]">
          <TabBar track label="Which cases">
            <ToggleButton fill active={!done} onClick={tab(false)}>To decide</ToggleButton>
            <ToggleButton fill active={done} onClick={tab(true)}>Decided</ToggleButton>
          </TabBar>
        </div>
        {list.length === 0 && (
          <EmptyState small kind={done ? 'empty' : 'success'} art={done ? undefined : SuccessFlutter} title={done ? 'Nothing decided yet' : 'All decided'} body={done ? 'What you decide is kept here.' : 'New ones appear here as people send them.'} />
        )}
        <ul>
          {list.map((c) => (
            <PickRow key={c.id} on={c === at} onPick={() => show({ open: c.id })}>
              <UserMeta size="small" art={<Face n={c.by} />} name={c.by} time={ago(c.at)} trailing={decided[c.id] ? undefined : <Due c={c} />} detail={caseAbout(c)} />
              {decided[c.id] && <span className={QUIET + BODY_5A}>{VERDICT[decided[c.id].verdict](c)}</span>}
            </PickRow>
          ))}
        </ul>
      </>}
    >
      {at && <CaseCard key={at.id} c={at} d={decided[at.id]} onBack={() => show({ open: null })} />}
    </AdminShell>
  );
}
