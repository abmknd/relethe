import { useState, type ReactNode } from 'react';
import { Bubble, Button, Chip, Icon, BODY_4A, BODY_6B } from '../ds';
import { Mail01Icon } from '../../assets/system-icons';
import { dms, wroteSince } from './dmStore';
import { matchOf } from './matchThread';
import { MeetingTag } from './meetingTag';
import { MoveMeeting } from './meetingDialogs';
import { confirmMeeting, dateOf, meetings, metOn } from './upcomingStore';
import { matchLeft, meet, NUDGE, sendNudge, unreviewed, useCall } from './matchCallStore';

/** A MATCH, INSIDE ITS CONVERSATION (owner, 2026-12-28): the call is a message
 *  in the thread, so it can be joined, confirmed or moved from here, and a nudge, a
 *  review or a few openers wait over the field. */

/** THE CALL YOU HAVE BOOKED, as a message of Relethe's: when it is, and what you can
 *  do about it. Never a solid blue button in here (owner, 2026-12-28). */
export function MeetingMessage({ name, tail }: { name: string; tail: boolean }) {
  const m = meetings.use().find((x) => x.name === name);
  const [moving, setMoving] = useState(false);
  if (!m) return null;
  return (
    <Bubble tone="in" tail={tail}>
      <div className="flex flex-col items-start gap-[12px]" data-component="meeting-message">
        <MeetingTag name={name} />
        <p>
          Your video call with {name.split(' ')[0]} is on <span className="font-medium text-[var(--text-default-heading)]">{dateOf(m.when)} (EST)</span>.
          {!m.mine && ' Can you make it?'}
        </p>
        <div className="flex flex-wrap gap-[8px]">
          {m.actions && <Button tone="outline" onClick={() => meet(name, dateOf(m.when))}>JOIN CALL</Button>}
          {!m.mine && <Button tone={m.actions ? 'subtle' : 'outline'} onClick={() => confirmMeeting(m.handle)}>CONFIRM CALL</Button>}
          <Button tone="subtle" onClick={() => setMoving(true)}>RESCHEDULE</Button>
        </div>
      </div>
      {moving && <MoveMeeting meeting={m} onClose={() => setMoving(false)} />}
    </Bubble>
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
  const wrote = wroteSince(dms.use()[name]?.entries);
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
  const says = wrote || picked ? [] : SAY[booked ? 'before' : met ? 'after' : 'off'];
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
