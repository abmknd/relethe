import { useState } from 'react';
import { Button, FieldGroup, greenSuccessToast, SettingsField, BODY_4A, TITLE_4B } from '../ds';
import { ChoiceRows } from '../components/kyc/kycKit';
import { Effect, Part, QUIET } from './adminKit';
import { changeStep, takeStep, type NewStep, type Step, type StepKind } from './casesStore';
import { dayAt, dayName, minutesNow } from './demoDays';
import type { Member } from './members';
import { firstOf } from './roomsStore';
import { endOf, isOn, stepName } from './standing';
import { StepFields } from './stepFields';

const INK = 'text-[var(--text-default-heading)] ';
const KINDS: [StepKind, string][] = [['warn', 'Warn them'], ['pause', 'Pause their matching'], ['limit', 'Close one part to them'], ['suspend', 'Suspend them']];

/** One that holds now: what it is, what they were told, and the way out of it. */
function Holding({ s }: { s: Step }) {
  const [doing, setDoing] = useState<'lift' | 'good' | null>(null);
  const [why, setWhy] = useState('');
  const first = firstOf(s.who);
  return (
    <div className="flex w-full flex-col gap-[12px]">
      <div className="flex w-full items-start gap-[12px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
          <p className={INK + TITLE_4B}>{stepName(s, endOf(s))}</p>
          <p className={QUIET + BODY_4A}>{`Since ${dayName(dayAt(s.at))}. ${s.told ? `We told them: “${s.told}”` : 'They weren’t told why.'}`}</p>
        </div>
        {!doing && (
          <div className="flex shrink-0 gap-[8px]">
            {s.kind === 'suspend' && !s.forGood && <Button tone="outline" size="row" onClick={() => setDoing('good')}>SUGGEST FOR GOOD</Button>}
            <Button tone="outline" size="row" onClick={() => setDoing('lift')}>LIFT</Button>
          </div>
        )}
      </div>
      {s.forGood === 'asked' && (
        <Effect>
          <span className="flex flex-wrap items-center justify-between gap-[12px]">
            <span>{`Someone suggested suspending ${first} for good. Only the owner can decide.`}</span>
            <span className="flex gap-[8px]">
              <Button tone="outline" size="row" onClick={() => changeStep(s.id, { forGood: 'no' })}>NOT FOR GOOD</Button>
              <Button tone="outline" size="row" onClick={() => changeStep(s.id, { forGood: 'yes' })}>FOR GOOD</Button>
            </span>
          </span>
        </Effect>
      )}
      {doing && (
        <>
          <Effect>{doing === 'lift' ? `It ends now, and ${first} is told. It stays in their history.` : 'It goes to the owner. Nothing changes until they decide.'}</Effect>
          <FieldGroup label="Why? Only the team sees this" htmlFor={`why-${s.id}`}>
            <SettingsField id={`why-${s.id}`} rows={80} value={why} onChange={(v) => setWhy(v.slice(0, 500))} placeholder="In your own words..." />
          </FieldGroup>
          <div className="flex w-full justify-end gap-[8px]">
            <Button tone="outline" onClick={() => setDoing(null)}>CANCEL</Button>
            <Button
              tone="outline"
              disabled={!why.trim()}
              onClick={() => {
                const words = why.trim();
                changeStep(s.id, doing === 'lift' ? { over: { at: minutesNow(), why: words } } : { forGood: 'asked', why: `${s.why} For good: ${words}` });
                greenSuccessToast(doing === 'lift' ? `Lifted. ${first} has been told.` : 'Sent to the owner.');
                setDoing(null);
                setWhy('');
              }}
            >
              {doing === 'lift' ? 'LIFT IT' : 'SEND TO THE OWNER'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** STANDING, in a member's file and on Solutions alone. Never without a reason. */
export function StandingPart({ m }: { m: Member }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<StepKind | null>(null);
  const [draft, setDraft] = useState<Omit<NewStep, 'why'> | null>(null);
  const [why, setWhy] = useState('');
  const first = firstOf(m.name);
  const on = m.on.filter(isOn);
  const suspended = on.some((s) => s.kind === 'suspend');
  const kinds = KINDS.filter(([k]) => !(k === 'pause' && on.some((s) => s.kind === 'pause')));
  const close = () => {
    setOpen(false);
    setKind(null);
    setDraft(null);
    setWhy('');
  };
  return (
    <Part title="STANDING">
      {on.map((s) => <Holding key={s.id} s={s} />)}
      {m.byMisses && <p className={INK + BODY_4A}>Matching paused by itself after three missed calls. They can turn it back on in Availability.</p>}
      {on.length === 0 && !m.byMisses && <p className={INK + BODY_4A}>Good. Nothing is closed to them.</p>}
      {/* Nothing is heavier than a suspension. */}
      {!open && !suspended && <div><Button tone="outline" size="row" onClick={() => setOpen(true)}>TAKE A STEP</Button></div>}
      {open && (
        <div className="flex w-full flex-col gap-[16px]">
          <ChoiceRows one rows={kinds.map(([k, label]) => ({ label, on: k === kind, onToggle: () => { setKind(k); setDraft(null); } }))} />
          {kind && <StepFields key={kind} who={m.name} kind={kind} onDraft={setDraft} />}
          <FieldGroup label="Why? Only the team sees this" htmlFor="step-why">
            <SettingsField id="step-why" rows={80} value={why} onChange={(v) => setWhy(v.slice(0, 500))} placeholder="In your own words..." />
          </FieldGroup>
          <div className="flex w-full justify-end gap-[8px]">
            <Button tone="outline" onClick={close}>CANCEL</Button>
            <Button
              tone="outline"
              disabled={!draft || !why.trim()}
              onClick={() => {
                if (!draft) return;
                takeStep({ ...draft, why: why.trim() });
                greenSuccessToast(`Done. ${first} has been told.`);
                close();
              }}
            >
              TAKE THIS STEP
            </Button>
          </div>
        </div>
      )}
    </Part>
  );
}
