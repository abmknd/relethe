import { useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppGoContext, BannerInfo, Bubble, Button, ChatChoice, EmptyState, FieldCancel, greenSuccessToast, useMessage, BODY_4A } from '../ds';
import { ChooPaused, Handset } from '../../assets/spot-illustrations';
import { CALL_PAGE, useStill } from './callPage';
import { Over } from './callPageParts';
import { Dispute } from './dispute';
import { write } from './dmStore';
import { matchLeft, type Parted } from './matchCallStore';
import { PickTimeDialog } from './meetingDialogs';
import { setMatching, answerMiss, proposeTime, useMatching } from './missedStore';
import { MatchingShut, ShutLine } from './standingMine';
import { personOf } from './roomsSeed';
import { firstOf } from './roomsStore';
import { missedCalls } from './upcomingStore';

/** What a missed call puts on screen; when and why is in `missedStore.ts`. */

function AnotherTime({ name, onClose, onDone }: { name: string; onClose: () => void; onDone?: () => void }) {
  const first = firstOf(name);
  return (
    <PickTimeDialog
      name={name}
      title={`Meet ${first} another time?`}
      action="PROPOSE THIS TIME"
      onConfirm={(when, words) => {
        proposeTime(name, when);
        if (words) write(name, words);
        onClose();
        onDone?.();
        greenSuccessToast(`${first} has been asked.`);
      }}
      onCancel={onClose}
    />
  );
}

/** THEY NEVER CAME, for whoever waited: over the call, where the wait was. */
export function MatchMissed({ left }: { left: Parted }) {
  useStill();
  const name = left.h.host;
  const first = firstOf(name);
  const p = personOf(name);
  const message = useMessage({ name, handle: p.handle, avatar: p.avatar });
  const [picking, setPicking] = useState(false);
  const close = () => matchLeft.set(null);
  return createPortal(
    <section aria-label={`${first} missed your call`} data-component="match-missed" className={CALL_PAGE}>
      <span className="absolute right-[24px] top-[24px] flex"><FieldCancel label="Close" onClick={close} /></span>
      <Over art={<Handset size={120} />} title={`${first} missed your call`} body="Thank you for waiting. It doesn’t count against you.">
        {message && (
          <Button
            tone="subtle"
            onClick={() => {
              close();
              message();
            }}
          >
            MESSAGE
          </Button>
        )}
        <Button tone="fill" onClick={() => setPicking(true)}>FIND ANOTHER TIME</Button>
      </Over>
      {picking && <AnotherTime name={name} onClose={() => setPicking(false)} onDone={close} />}
    </section>,
    document.body,
  );
}

/** IN YOUR MESSAGES: Relethe says what happened and asks one thing, with its answers
 *  under the bubbles until you give one. */
export function MissedMessage({ name, text, tail }: { name: string; text: string[]; tail: boolean }) {
  const go = useContext(AppGoContext);
  const m = missedCalls.use()[name];
  const open = Boolean(m) && !m.answered;
  const [picking, setPicking] = useState(false);
  const [disputing, setDisputing] = useState(false);
  return (
    <>
      {text.map((t, i) => {
        const [before, after] = t.split('Availability.');
        return (
          <Bubble key={t} text={after === undefined ? t : undefined} tone="in" tail={tail && i === text.length - 1}>
            {after !== undefined && (
              <p>
                {before}
                <button type="button" onClick={() => go?.('availability')} className={'rb-hit-exempt inline text-[var(--text-default-highlight-blue)] hover:underline ' + BODY_4A}>Availability.</button>
                {after}
              </p>
            )}
          </Bubble>
        );
      })}
      {open && (
        <div className="flex w-full flex-wrap gap-[8px] [&>button]:shrink-0 [&>button]:flex-auto [&>button]:basis-auto" data-component="missed-message">
          <ChatChoice label="Not now" tone="grey" onClick={() => answerMiss(name)} />
          {m.by === 'you' && !m.disputed && <ChatChoice label="That’s wrong" tone="grey" onClick={() => setDisputing(true)} />}
          <ChatChoice label="Find another time" tone="blue" onClick={() => setPicking(true)} />
        </div>
      )}
      {picking && <AnotherTime name={name} onClose={() => setPicking(false)} />}
      {disputing && <Dispute name={name} about="miss" onClose={() => setDisputing(false)} />}
    </>
  );
}

/** MATCHING IS ON PAUSE, in Suggested's place: the white card every other page has, with
 *  the braking train. Not a blue box (owner, 2026-12-28). */
export function MatchingHeld() {
  const { ours } = useMatching();
  if (ours) return <MatchingShut s={ours} />;
  return (
    <section aria-label="Matching is on pause" data-component="matching-held" className="w-full overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]">
      <EmptyState
        kind="empty"
        art={ChooPaused}
        bleed
        title="Matching is on pause."
        body="You missed three calls, and someone waited each time. The calls you’ve booked are still on."
        action="Turn on matching"
        onAction={() => setMatching(true)}
      />
    </section>
  );
}

/** The same, in a line over Your matches: the people in it are still yours. No button:
 *  its link is where matching is turned on and off (owner, 2026-12-28). */
export function MatchingHeldLine() {
  const go = useContext(AppGoContext);
  const { ours } = useMatching();
  if (ours) return <div className="border-b border-[var(--border-neutral-default)] p-[20px]"><ShutLine s={ours} /></div>;
  return (
    <div className="border-b border-[var(--border-neutral-default)] p-[20px]">
      <BannerInfo parts={['Matching is on pause after three missed calls. No new match is made until you turn matching back on in ', { link: 'Availability.', go: () => go?.('availability') }]} />
    </div>
  );
}
