import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Button, ButtonText, EmptyState, FieldCancel, FieldGroup, LabelNote, Modal, SettingsBar, SettingsField, BODY_4A, BODY_5A } from '../ds';
import { PeekingCat, SuccessFlutter } from '../../assets/spot-illustrations';
import { ChoiceRows, Choices, Em, Step } from '../components/kyc/kycKit';
import { SegmentedBar } from '../components/landing/primitives';
import { CALL_PAGE, useStill } from './callPage';
import { Over } from './callPageParts';
import { Dispute } from './dispute';
import { personOf } from './roomsSeed';
import { firstOf } from './roomsStore';
import { personaFor } from './personas';
import { endorse, endorsed } from './endorsedStore';
import { meetingDone } from './upcomingStore';
import { closeReview, matchLeft, openCall, showedUp, type Parted } from './matchCallStore';

/** YOU LEFT THE CALL: the cat, a way back in, and HOW'D IT GO? (owner, 2026-12-28).
 *  Closing it puts the review off. */
export function MatchLeft({ left }: { left: Parted }) {
  useStill();
  const { h, mins, there } = left;
  const first = firstOf(h.host);
  return createPortal(
    <section aria-label="You left the call" data-component="match-left" className={CALL_PAGE}>
      <span className="absolute right-[24px] top-[24px] flex"><FieldCancel label="Close" onClick={() => closeReview(false)} /></span>
      <Over
        art={<PeekingCat size={120} />}
        title={mins ? 'You left the call' : `You left before ${first} arrived`}
        body={!mins ? `Your call is still booked. If ${first} doesn’t show up, tell us.` : there ? `${first} is still there.` : `${first} has gone too.`}
      >
        <Button tone="subtle" onClick={() => openCall(left)}>GO BACK IN</Button>
        <Button tone="fill" onClick={() => matchLeft.set({ ...left, asking: true })}>HOW’D IT GO?</Button>
      </Over>
    </section>,
    document.body,
  );
}

/**
 * HOW IT WENT, in sign-up's own steps and parts (`kycKit`), in a smaller card (owner,
 * 2026-12-28). Whether they showed up, whether they were who you expected, how it went,
 * then an endorsement or what was off. "No, I waited" skips the rest: there is no call to
 * ask about, so it goes straight to the thank you. Maybe later, on any step, goes to the endorsement. Every review ends
 * on a thank you. Left unanswered, it waits in your messages with them.
 */
const FEELINGS = [['🤩', 'Great'], ['🙂', 'Good'], ['😐', 'So-so'], ['🙁', 'Not good']] as const;
const OFF = ['Little in common', 'Felt like a pitch', 'Hard to talk to', 'They were late', 'Bad connection', 'Not who they said they were'];
const LIKED = ['Plenty in common', 'Good questions', 'Learned something', 'Easy to talk to'];

type At = 'intro' | 'showed' | 'who' | 'how' | 'off' | 'liked' | 'endorse' | 'thanks';
const NAME: Record<At, string> = { intro: 'Review your match', showed: 'Your call', who: 'Who you met', how: 'How it went', off: 'What was off', liked: 'What was good', endorse: 'Your endorsement', thanks: 'Thank you' };
const NUMBER: Record<At, number> = { intro: 0, showed: 1, who: 2, how: 3, off: 4, liked: 4, endorse: 4, thanks: 4 };

export function CallReview({ left }: { left: Parted }) {
  const who = left.h.host;
  const first = firstOf(who);
  const [path, setPath] = useState<At[]>([left.past ? 'intro' : 'showed']);
  const at = path[path.length - 1];
  const [showed, setShowed] = useState<boolean | null>(null);
  const [expected, setExpected] = useState<boolean | null>(null);
  const [feeling, setFeeling] = useState<number | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [words, setWords] = useState('');
  const [reporting, setReporting] = useState(false);
  const [known] = useState(() => endorsed.get().some((e) => e.person.name === who));
  const go = (next: At) => {
    if (next !== 'thanks') setTags([]);
    setPath((p) => [...p, next]);
  };
  const flip = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));
  const answered = expected !== null && feeling !== null;
  const ready = at === 'showed' ? showed !== null : at === 'who' ? expected !== null : at === 'how' ? feeling !== null : true;

  const next = () => {
    if (at === 'showed') {
      showedUp(Boolean(showed));
      go(showed ? 'who' : 'thanks');
    } else if (at === 'who') go('how');
    else if (at === 'how') go(!expected || (feeling ?? 0) > 1 ? 'off' : known ? 'liked' : 'endorse');
    else {
      if (at === 'endorse') {
        /* You met, then you endorsed them: in that order in your messages. */
        if (left.mins || left.met) meetingDone(who, left.mins);
        endorse(who, tags);
      }
      go('thanks');
    }
  };
  const later = () => {
    /* Nobody to endorse if they may never have come. */
    if (at === 'showed' && (showed === false || !left.mins)) closeReview(false);
    else if (at !== 'endorse' && !known) go('endorse');
    else if (answered) go('thanks');
    else closeReview(false);
  };
  const picks = (label: string, options: readonly string[]) => (
    <FieldGroup label={label} note={`${tags.length} selected`}>
      <Choices options={options} isOn={(t) => tags.includes(t)} onToggle={flip} />
    </FieldGroup>
  );

  /* Told us something that serious: the rest of the review has nothing to ask. */
  if (reporting) return <Dispute name={who} about="person" onClose={(sent) => (sent ? closeReview(true) : setReporting(false))} />;

  return (
    <Modal open width={480} onClose={() => closeReview(at === 'thanks')} label={at === 'thanks' ? 'Thanks for giving a review' : `Review your call with ${first}`}>
      <div data-component="call-review" className="flex w-full flex-col">
        {at === 'thanks' ? (
          <EmptyState kind="success" art={SuccessFlutter} bleed title="Thanks for giving a review!" body="You’ve made our community consequentially better." action="DONE" onAction={() => closeReview(true)} />
        ) : at === 'intro' && left.past ? (
          <>
            <SettingsBar title={NAME.intro} action={<FieldCancel label="Close" onClick={() => closeReview(false)} />} />
            <div className="flex flex-col items-center px-[32px] py-[48px] text-center">
              <Avatar name={personOf(who).avatar} person={who} size="xxxl" />
              <h2 className="type-display mt-[16px] text-balance text-[30px] font-normal leading-[110%] text-[var(--text-default-heading)]">
                {left.past.came ? 'You met' : 'You were due to meet'} <Em>{first}</Em> on {left.past.on}.
              </h2>
              <p className={'mt-[8px] max-w-[40ch] text-[var(--text-default-caption)] ' + BODY_4A}>
                Leave feedback on the match to help us choose who you meet next. Only Relethe sees it.
              </p>
              <span className="mt-[24px] flex"><Button tone="fill" onClick={() => go('showed')}>REVIEW</Button></span>
            </div>
          </>
        ) : (
          <>
            <SettingsBar title={NAME[at]} onBack={path.length > 1 ? () => { setTags([]); setPath((p) => p.slice(0, -1)); } : undefined} action={<LabelNote>{NUMBER[at]} of 4</LabelNote>} />
            <div className="shrink-0 px-[20px] py-[16px]"><SegmentedBar count={4} active={NUMBER[at] - 1} surface="light" /></div>
            <div key={at} className="step-in flex min-h-[264px] flex-col">
              {at === 'showed' && (
                <Step heading={<>Did {first} <Em>show up?</Em></>} body="Only Relethe sees your answers.">
                  <ChoiceRows
                    one
                    rows={[
                      { label: 'Yes, we met', on: showed === true, onToggle: () => setShowed(true) },
                      { label: 'No, I waited', on: showed === false, onToggle: () => setShowed(false) },
                    ]}
                  />
                </Step>
              )}
              {at === 'who' && (
                <Step heading={<>Was {first} who <Em>you expected?</Em></>} body={`${first} won’t see this.`}>
                  <ChoiceRows
                    one
                    rows={[
                      { label: 'Yes, that was them', on: expected === true, onToggle: () => setExpected(true) },
                      { label: 'Not quite', on: expected === false, onToggle: () => setExpected(false) },
                    ]}
                  />
                </Step>
              )}
              {at === 'how' && (
                <Step heading={<>How did <Em>it go?</Em></>} body={`It helps us choose who you meet next. ${first} won’t see it.`}>
                  <div className="grid grid-cols-4 gap-[8px]">
                    {FEELINGS.map(([e, label], i) => (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={feeling === i}
                        onClick={() => setFeeling(i)}
                        className={
                          'row-glare flex h-[96px] flex-col items-center justify-center gap-[8px] rounded-[8px] text-[var(--text-default-heading)] focus-visible:shadow-[inset_0_0_0_1px_var(--border-primary-default)] ' +
                          (feeling === i ? 'shadow-[inset_0_0_0_1px_var(--border-primary-default)] ' : 'shadow-[inset_0_0_0_1px_var(--border-neutral-default)] ') + BODY_5A
                        }
                      >
                        <span aria-hidden className="text-[32px] leading-[36px]">{e}</span>
                        {label}
                      </button>
                    ))}
                  </div>
                </Step>
              )}
              {at === 'off' && (
                <Step heading={<>What <Em>was off?</Em></>} body={`${first} won’t see this.`}>
                  {picks('Pick any that fit', OFF)}
                  <FieldGroup label="Something else" htmlFor="review-words">
                    <SettingsField id="review-words" rows={80} value={words} onChange={(v) => setWords(v.slice(0, 500))} placeholder="In your own words..." />
                  </FieldGroup>
                  <p className={'text-[var(--text-default-caption)] ' + BODY_5A}>
                    Something more serious? <button type="button" onClick={() => setReporting(true)} className={'rb-hit-exempt inline text-[var(--text-default-highlight-blue)] hover:underline ' + BODY_5A}>Report {first}</button>
                  </p>
                </Step>
              )}
              {at === 'liked' && (
                <Step heading={<>What made <Em>it good?</Em></>} body={`You already endorse ${first}, so this is just for us.`}>{picks('Pick any that fit', LIKED)}</Step>
              )}
              {at === 'endorse' && (
                <Step heading={<>Would you endorse <Em>{first}?</Em></>} body="It shows on their profile and helps the right people find them.">
                  {picks('What for', (personaFor({ name: who })?.interests ?? []).slice(0, 6))}
                </Step>
              )}
            </div>
            <div className="flex w-full shrink-0 items-center justify-end gap-[16px] border-t border-[var(--border-neutral-default)] px-[20px] py-[16px]">
              <ButtonText color="black" onClick={later}>Maybe later</ButtonText>
              <Button tone="fill" disabled={!ready} onClick={next}>{at === 'endorse' ? `ENDORSE ${first.toUpperCase()}` : NUMBER[at] === 4 ? 'FINISH' : 'CONTINUE'}</Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
