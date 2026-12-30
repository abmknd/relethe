import { useState } from 'react';
import { FieldGroup, SectionLabel, SettingsField } from '../ds';
import { ChoiceRows } from '../components/kyc/kycKit';
import { Effect } from './adminKit';
import type { NewStep, StepKind } from './casesStore';
import { dayIn, dayName } from './demoDays';
import { firstOf } from './roomsStore';
import { PARTS, stepDoes, type Shut } from './standing';

const LENGTHS: [label: string, days: number][] = [['3 days', 3], ['1 week', 7], ['2 weeks', 14], ['1 month', 30]];

/** A step about to be taken: from a member's file, or as the answer to a report. */
export function StepFields({ who, kind, onDraft }: {
  who: string;
  kind: StepKind;
  /** The step without its reason, or `null` until it can be taken. */
  onDraft: (s: Omit<NewStep, 'why'> | null) => void;
}) {
  const [part, setPart] = useState<Shut>('messages');
  const [days, setDays] = useState(7);
  const [told, setTold] = useState('');
  const [quiet, setQuiet] = useState(false);
  const until = dayIn(days);
  const say = (next: { part?: Shut; days?: number; told?: string; quiet?: boolean }) => {
    const n = { part, days, told, quiet, ...next };
    setPart(n.part);
    setDays(n.days);
    setTold(n.told);
    setQuiet(n.quiet);
    onDraft(!n.quiet && !n.told.trim() ? null : { who, kind, told: n.quiet ? '' : n.told.trim(), ...(kind === 'limit' ? { part: n.part, until: dayIn(n.days) } : {}) });
  };
  return (
    <>
      {kind === 'limit' && (
        <>
          <div className="flex w-full flex-col gap-[12px]">
            <h4 className="flex"><SectionLabel>WHAT CLOSES</SectionLabel></h4>
            <ChoiceRows one rows={(Object.keys(PARTS) as Shut[]).map((p) => ({ label: PARTS[p], on: p === part, onToggle: () => say({ part: p }) }))} />
          </div>
          <div className="flex w-full flex-col gap-[12px]">
            <h4 className="flex"><SectionLabel>FOR HOW LONG</SectionLabel></h4>
            <ChoiceRows one rows={LENGTHS.map(([label, n]) => ({ label, note: `Until ${dayName(dayIn(n))}`, on: n === days, onToggle: () => say({ days: n }) }))} />
          </div>
        </>
      )}
      {!quiet && (
        <FieldGroup label={`What happened, and what has to change? ${firstOf(who)} reads this`} htmlFor="step-told">
          <SettingsField id="step-told" rows={80} value={told} onChange={(v) => say({ told: v.slice(0, 500) })} placeholder="Never say who told us..." />
        </FieldGroup>
      )}
      {kind !== 'warn' && <ChoiceRows rows={[{ label: 'Leave out why, and how to appeal. Telling them could put someone at risk', on: quiet, onToggle: () => say({ quiet: !quiet }) }]} />}
      <Effect>{stepDoes(kind, firstOf(who), part, until, quiet)}</Effect>
    </>
  );
}
