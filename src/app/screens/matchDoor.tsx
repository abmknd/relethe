import { useState } from 'react';
import {
  Avatar, BREATHE_BUTTON, BREATHE_SURFACE, Button, FieldCancel, greenSuccessToast, useMessage, BODY_4A, BODY_5A, TITLE_2, TITLE_5,
} from '../ds';
import fountain from '../../assets/app/nymphaeum-fountain.webp';
import { BAR_GLASS_ON_BLUE } from '../ds/glass';
import { ME, personOf } from './roomsSeed';
import { firstOf, type Live } from './roomsStore';
import { CameraToggle, MicToggle } from './callParts';
import { MicAndCamera } from './callDevices';
import { CameraPicture } from './salonStage';
import { PickTimeDialog } from './meetingDialogs';
import { dateOf, moveMeeting } from './upcomingStore';
import { imReady, quitCall } from './matchCallStore';

/** BEFORE A MATCH'S CALL OPENS: the lobby. You are on the left, so your mic and
 *  camera are ready when it does. Whether they were who you expected is asked
 *  after the call, in its review (owner, 2026-12-28). */

/** The two of you, as two white cards the same size: you, then where they are.
 *  Each has its buttons in a foot, under a 1px Grey 100 line
 *  (owner, 2026-12-28). */
const CARD = 'relative aspect-video w-full overflow-hidden bg-[var(--surface-neutral-default)]';
const MIDDLE = 'absolute inset-0 flex flex-col items-center justify-center gap-[12px] px-[20px] text-center text-[var(--color-grey-600)] ' + BODY_4A;
const SIDE = 'flex w-full flex-col overflow-hidden rounded-[20px] bg-[var(--surface-neutral-default)]';
const ROW = 'flex min-h-[64px] flex-wrap items-center justify-center gap-[8px] border-t border-[var(--color-grey-100)] bg-[var(--surface-neutral-default)] p-[16px] max-[740px]:px-[8px]';

function You({ l }: { l: Live }) {
  const [gear, setGear] = useState(false);
  const { avatar } = personOf(ME);
  return (
    <div className={SIDE}>
      <div className={CARD}>
        {l.cam && avatar ? <CameraPicture n={ME} /> : (
          <span className={MIDDLE}>
            <Avatar name={avatar} person={ME} size="xxxl" />
            <span className="flex flex-col gap-[2px]">
              <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>You</span>
              Your camera is off.
            </span>
          </span>
        )}
      </div>
      <div className={ROW}>
        <MicToggle on={l.mic} />
        <CameraToggle on={l.cam} />
        <button type="button" onClick={() => setGear(true)} className={BREATHE_BUTTON + ' relative h-[32px] !flex items-center px-[12px] text-[var(--text-primary-default)]'}>
          <span aria-hidden className={BREATHE_SURFACE + ' bg-[var(--surface-primary-subtle)]'} />
          <span className={'relative whitespace-nowrap ' + TITLE_5}>Test devices</span>
        </button>
      </div>
      <MicAndCamera l={l} open={gear} onClose={() => setGear(false)} />
    </div>
  );
}

function Them({ l }: { l: Live }) {
  const who = l.h.host;
  const p = personOf(who);
  const first = firstOf(who);
  const [moving, setMoving] = useState(false);
  const message = useMessage({ name: who, handle: p.handle, avatar: p.avatar });
  const here = l.them === 'here';
  const late = l.them === 'late';
  const [title, line] = here
    ? [`${first} is here`, 'They’re ready when you are.']
    : late
      ? [`${first} isn’t here yet`, 'Give it a few more minutes, send a message, or pick another time.']
      : [`Waiting for ${first}`, l.ready ? 'You’re ready. The call opens when they’re here.' : 'We’ll say when they’re here.'];
  return (
    <div className={SIDE}>
      <div role="status" className={CARD}>
        <span className={MIDDLE}>
          <span className="relative flex">
            <Avatar name={p.avatar} person={who} size="xxxl" />
            {here && <span aria-hidden className="absolute right-[2px] top-[2px] size-[16px] rounded-full border-2 border-[var(--color-white)] bg-[var(--color-green-700)]" />}
          </span>
          <span className="flex max-w-[36ch] flex-col gap-[2px]">
            <span className={'text-[var(--text-default-heading)] ' + TITLE_2}>{title}</span>
            {line}
          </span>
        </span>
      </div>
      <div className={ROW}>
        {late ? (
          <>
            {message && (
              <Button
                onClick={() => {
                  quitCall();
                  message();
                }}
              >
                MESSAGE
              </Button>
            )}
            <Button tone="neutral" onClick={() => setMoving(true)}>RESCHEDULE</Button>
          </>
        ) : <Button tone="fill" disabled={Boolean(l.ready)} onClick={imReady}>I’M READY</Button>}
      </div>
      {moving && (
        <PickTimeDialog
          name={who}
          title={`Move your meeting with ${first}?`}
          action="MOVE MEETING"
          onConfirm={(when) => {
            quitCall();
            moveMeeting(p.handle, when);
            greenSuccessToast(`Moved to ${dateOf(when)}. ${first} has been told.`);
          }}
          onCancel={() => setMoving(false)}
        />
      )}
    </div>
  );
}

/** One of our landscapes fills the page, and the title bar floats over it,
 *  in blue glass, as wide as the two cards (owner, 2026-12-28). */
export function MatchDoor({ l }: { l: Live }) {
  return (
    <main className="relative flex min-h-0 flex-1 flex-col">
      <img src={fountain} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <header className={'absolute inset-x-[32px] top-[16px] mx-auto max-w-[1016px] z-[5] flex h-[56px] items-center justify-between gap-[16px] rounded-[var(--border-radius-round)] px-[24px] max-[740px]:inset-x-[16px] max-[740px]:max-w-[528px] ' + BAR_GLASS_ON_BLUE}>
        <div className="flex min-w-0 items-baseline gap-[12px]">
          <h1 className={'truncate ' + TITLE_2}>{l.h.title}</h1>
          <span className={'shrink-0 max-[740px]:hidden ' + BODY_5A}>{`${l.h.meet} (EST)`}</span>
        </div>
        <span className="flex [&_button]:!text-[var(--text-neutral-heading)]"><FieldCancel label="Leave" onClick={quitCall} /></span>
      </header>
      <div className="app-scroll relative flex min-h-0 flex-1 overflow-y-auto ![scrollbar-gutter:auto]">
        <div className="m-auto grid w-full max-w-[1080px] grid-cols-2 items-start gap-[20px] px-[32px] py-[96px] max-[740px]:max-w-[560px] max-[740px]:grid-cols-1 max-[740px]:gap-[32px] max-[740px]:px-[16px] max-[740px]:pb-[32px]">
          <You l={l} />
          <Them l={l} />
        </div>
      </div>
    </main>
  );
}
