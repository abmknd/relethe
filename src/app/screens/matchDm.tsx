import { useState, type ReactNode } from 'react';
import { Bubble, Button, ChatChoice, Chip, Icon, BODY_4A, BODY_6B } from '../ds';
import { Mail01Icon } from '../../assets/system-icons';
import { dms, reported, wroteSince } from './dmStore';
import { matchOf } from './matchThread';
import { MoveMeeting } from './meetingDialogs';
import type { ChatEntry } from './messagesData';
import { confirmMeeting, dateOf, meetings, metOn, missedCalls, readyFor } from './upcomingStore';
import { matchLeft, meet, NUDGE, sendNudge, unreviewed, useCall } from './matchCallStore';

/** A MATCH, INSIDE ITS CONVERSATION (owner, 2026-12-28): the call is a message
 *  in the thread, so it can be joined, confirmed or moved from here, and a nudge, a
 *  review or a few openers wait over the field. */

/** THE CALL YOU HAVE BOOKED, as a message of Relethe's: when it is, and under the
 *  bubble what you can do about it, as Synth puts its answers (owner, 2026-12-28). */
export function MeetingMessage({ name, tail }: { name: string; tail: boolean }) {
  const m = meetings.use().find((x) => x.name === name);
  const [moving, setMoving] = useState(false);
  if (!m) return null;
  const does = [
    { label: 'Reschedule', go: () => setMoving(true) },
    ...(m.mine ? [] : [{ label: 'Confirm', go: () => confirmMeeting(m.handle) }]),
    ...(m.actions ? [{ label: 'Join call', go: () => meet(name, dateOf(m.when)) }] : []),
  ];
  return (
    <>
      <Bubble tone="in" tail={tail}>
        <p>
          Your video call with {name.split(' ')[0]} is on <span className="font-medium text-[var(--text-default-heading)]">{dateOf(m.when)} (EST)</span>.
          {!m.mine && ' Can you make it?'}
        </p>
      </Bubble>
      <div className="flex w-full gap-[8px] [&>button]:max-w-[calc(50%-4px)]" data-component="meeting-message">
        {does.map((d, i) => (
          <ChatChoice key={d.label} label={d.label} tone={i > 0 && i === does.length - 1 ? 'blue' : 'grey'} onClick={d.go} />
        ))}
      </div>
      {moving && <MoveMeeting meeting={m} onClose={() => setMoving(false)} />}
    </>
  );
}

/** Asked, and not answered: no change of plan has come after it. */
const waiting = (entries: ChatEntry[] = []) => entries.map((e) => e.kind).lastIndexOf('ready') > entries.map((e) => e.kind === 'status' && Boolean(e.plan)).lastIndexOf(true);

/** THIRTY MINUTES BEFORE A CALL, Relethe asks if you'll be there (owner, 2026-12-30). It
 *  stands in for the call's own message, so only one of them asks. */
export function ReadyMessage({ name, tail }: { name: string; tail: boolean }) {
  const m = meetings.use().find((x) => x.name === name);
  const open = waiting(dms.use()[name]?.entries);
  const [moving, setMoving] = useState(false);
  const first = name.split(' ')[0];
  return (
    <>
      <Bubble tone="in" tail={tail} text={`Your call with ${first} starts in 30 minutes. Will you be joining?`} />
      {open && m && (
        <div className="flex w-full gap-[8px] [&>button]:max-w-[calc(50%-4px)]" data-component="ready-message">
          <ChatChoice label="Let’s reschedule" tone="grey" onClick={() => setMoving(true)} />
          <ChatChoice label="I’m ready" tone="blue" onClick={() => readyFor(m.handle)} />
        </div>
      )}
      {moving && m && <MoveMeeting meeting={m} onClose={() => setMoving(false)} />}
    </>
  );
}

/** Something to open with, for where the two of you stand. */
const SAY = {
  before: ['Looking forward to it!', 'Speak with you soon!'],
  after: ['Great talking with you!', 'Let’s catch up', 'Wanna meet in-person?'],
  off: ['Shall we find another time?'],
};

const Row = ({ children }: { children: ReactNode }) => <div className="mt-[20px] flex w-full flex-wrap gap-[8px] px-[20px] pb-[10px]">{children}</div>;

/** Over the field: the nudge while you're alone in the call, then a review you
 *  owe, then a few openers until you have written or done something else. */
export function MatchFoot({ name, onSay }: { name: string; onSay: (text: string) => void }) {
  const first = name.split(' ')[0];
  const booked = meetings.use().find((x) => x.name === name);
  const met = Boolean(metOn.use()[name] ?? matchOf(name)?.met);
  const on = useCall(name);
  const due = unreviewed.use()[name];
  const missed = missedCalls.use()[name];
  const wrote = wroteSince(dms.use()[name]?.entries);
  const told = reported.use().includes(name);
  const [picked, setPicked] = useState(false);
  if (!matchOf(name) && !booked) return null;
  if (on?.phase === 'in' && on.them === 'away' && !on.nudged) {
    return (
      <Row>
        <div className="flex w-full flex-col gap-[12px] rounded-[12px] bg-[var(--surface-primary-subtle)] p-[16px]" data-component="nudge-card">
          <p className={'text-[var(--text-default-heading)] ' + BODY_4A}>{NUDGE(first)}</p>
          <div className="flex items-center justify-between gap-[12px]">
            <span className={'flex min-w-0 items-center gap-[6px] text-[var(--color-grey-600)] ' + BODY_6B}>
              <Icon as={Mail01Icon} size={16} />
              Sent here and to {first}’s email
            </span>
            <Button tone="outline" onClick={sendNudge}>SEND NUDGE</Button>
          </div>
        </div>
      </Row>
    );
  }
  /* One thing at a time: while a call waits for your yes, a review for you, or we ask about
     a missed call, that is
     the reply we want, so nothing else is suggested (owner, 2026-12-28). */
  const asked = Boolean(due) || Boolean(booked && (!booked.mine || waiting(dms.get()[name]?.entries))) || Boolean(missed && !missed.cleared);
  const says = asked || told || wrote || picked ? [] : SAY[booked ? 'before' : met ? 'after' : 'off'];
  if (!due && says.length === 0) return null;
  return (
    <Row>
      {due && <Button tone="outline" onClick={() => matchLeft.set(due)}>REVIEW YOUR CALL</Button>}
      {says.map((s) => (
        <Chip
          key={s}
          size="md"
          onClick={() => {
            setPicked(true);
            onSay(s);
          }}
        >
          {s}
        </Chip>
      ))}
    </Row>
  );
}
