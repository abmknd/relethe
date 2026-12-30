import { useState } from 'react';
import { BannerInfo, Button, ButtonText, EmptyState, FieldGroup, Modal, SettingsBar, SettingsField, BODY_4A } from '../ds';
import { ChooPaused, Gavel, SuccessFlutter } from '../../assets/spot-illustrations';
import { Brandmark } from '../components/landing/brand';
import { ChoiceRows, Em, Step as StepBody } from '../components/kyc/kycKit';
import type { Step } from './casesStore';
import { appeal, readWarning, useMyStanding } from './myStanding';
import { stepSays } from './standing';

/**
 * WHAT YOU SEE WHEN RELETHE HAS TAKEN A STEP ABOUT YOU: what happened, in the team's own
 * words, what is closed and until when, and one way to say we got it wrong. When telling
 * you why could put someone at risk, you hear only what has changed.
 */
const ELSE = 'Something else';
const WHY = ['It didn’t happen', 'It wasn’t what it looked like', 'It was too much for what I did', ELSE];
const CARD = 'w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

export function AppealModal({ s, onClose }: { s: Step; onClose: () => void }) {
  const [why, setWhy] = useState<string | null>(null);
  const [words, setWords] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <Modal open width={480} onClose={onClose} label="Appeal">
      <div data-component="appeal" className="flex w-full flex-col">
        {sent ? (
          <EmptyState kind="success" art={SuccessFlutter} bleed title="Thanks for telling us!" body="A person looks at the whole decision again, and answers within two days." action="DONE" onAction={onClose} />
        ) : (
          <>
            <SettingsBar title="Appeal" />
            <div className="flex flex-col pt-[16px]">
              <StepBody heading={<>What did we get <Em>wrong?</Em></>} body="A person looks at the whole decision again. You can appeal it once.">
                <ChoiceRows one rows={WHY.map((o) => ({ label: o, on: why === o, onToggle: () => setWhy(o) }))} />
                <FieldGroup label="Tell us in your own words" htmlFor="appeal-words">
                  <SettingsField id="appeal-words" rows={80} value={words} onChange={(v) => setWords(v.slice(0, 500))} placeholder="What happened, as you saw it..." />
                </FieldGroup>
              </StepBody>
            </div>
            <div className="flex w-full shrink-0 items-center justify-end gap-[16px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
              <ButtonText color="black" onClick={onClose}>Cancel</ButtonText>
              <Button
                tone="fill"
                disabled={!why || !words.trim()}
                onClick={() => {
                  appeal(s, why ?? ELSE, words.trim());
                  setSent(true);
                }}
              >
                SEND
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

/** What to say about an appeal, and whether one can still be made. */
function useAppeal(s: Step) {
  const sent = useMyStanding().appeal(s);
  if (!s.told) return { can: false, line: 'We can’t say more about why.' };
  if (!sent) return { can: true, line: '' };
  if (!sent.d) return { can: false, line: 'You’ve appealed. We’ll answer within two days.' };
  return { can: false, line: sent.d.verdict === 'shorten' ? 'We looked at your appeal, and brought the end closer.' : 'We looked at your appeal, and our decision stays.' };
}

/** A page of its own, or in a page's place: suspended, matching off, Rooms closed. */
function Shut({ s, art, title }: { s: Step; art: Parameters<typeof EmptyState>[0]['art']; title?: string }) {
  const { can, line } = useAppeal(s);
  const [asking, setAsking] = useState(false);
  return (
    <section aria-label={stepSays(s)} data-component="standing-shut" className={CARD}>
      <EmptyState kind="empty" art={art} bleed title={title ?? stepSays(s)} body={[s.told, line].filter(Boolean).join(' ')} action={can ? 'Appeal' : undefined} onAction={can ? () => setAsking(true) : undefined} />
      {asking && <AppealModal s={s} onClose={() => setAsking(false)} />}
    </section>
  );
}
export const MatchingShut = ({ s }: { s: Step }) => <Shut s={s} art={ChooPaused} />;
export const RoomsShut = ({ s }: { s: Step }) => <Shut s={s} art={Gavel} />;

/** The whole app closes. Logging out is the only other way on. */
export function Suspended({ s, onLogout }: { s: Step; onLogout: () => void }) {
  return (
    <div className="app-root flex min-h-screen flex-col items-center justify-center gap-[24px] bg-[var(--surface-page-beta)] p-[20px]">
      <span className="flex text-[var(--icons-primary-default)]"><Brandmark size={32} /></span>
      <main className="w-full max-w-[480px]"><Shut s={s} art={Gavel} /></main>
      <ButtonText color="black" onClick={onLogout}>Log out</ButtonText>
    </div>
  );
}

/** In a line: over Your matches, and where the message box was. */
export function ShutLine({ s }: { s: Step }) {
  const { can, line } = useAppeal(s);
  const [asking, setAsking] = useState(false);
  return (
    <>
      <BannerInfo parts={[[stepSays(s), s.told, line].filter(Boolean).join(' ') + (can ? ' ' : ''), ...(can ? [{ link: 'Appeal.', go: () => setAsking(true) }] : [])]} />
      {asking && <AppealModal s={s} onClose={() => setAsking(false)} />}
    </>
  );
}

/** A warning is read once, and then it is over with. */
export function Warning() {
  const s = useMyStanding().warned;
  const [asking, setAsking] = useState<Step | null>(null);
  if (asking) return <AppealModal s={asking} onClose={() => setAsking(null)} />;
  if (!s) return null;
  return (
    <Modal open width={480} onClose={() => readWarning(s)} label={stepSays(s)}>
      <div data-component="warning" className="flex w-full flex-col">
        <SettingsBar title={stepSays(s)} />
        <div className="flex flex-col gap-[12px] p-[20px]">
          <p className={'text-[var(--text-default-heading)] ' + BODY_4A}>{s.told}</p>
          <p className={'text-[var(--text-default-subtle)] ' + BODY_4A}>Nothing is closed to you. If it happens again, something may be.</p>
        </div>
        <div className="flex w-full items-center justify-end gap-[16px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
          <ButtonText
            color="black"
            onClick={() => {
              setAsking(s);
              readWarning(s);
            }}
          >
            Appeal
          </ButtonText>
          <Button tone="fill" onClick={() => readWarning(s)}>I UNDERSTAND</Button>
        </div>
      </div>
    </Modal>
  );
}
