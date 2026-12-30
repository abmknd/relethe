import { useContext } from 'react';
import { AppGoContext, blueUpdateToast } from '../ds';
import { meet, reviewPast, useToReview } from './matchCallStore';
import { setMatching, useMatching } from './missedStore';
import { firstOf, leftIn, owns, roomModal, rooms, useRoomsGo, writeIn } from './roomsStore';
import { confirmMeeting, dateOf, meetings } from './upcomingStore';
import { isNew } from './store';
import { useInvite } from './useInvite';

/** Coming back from a pause is only for someone whose matching is paused. */
export const COMEBACK = 14;
/** These wait for a call, so nothing can be done about them until one is booked. */
export const CALLS = [7, 8, 10, 11, 12, 13];

/** Your next call. Someone who has just joined has none. */
export function useNextCall() {
  const next = meetings.use()[0];
  return isNew ? undefined : next;
}

/**
 * WHAT HOW TO EARN IT'S BUTTON DOES, for the trail in its list that earns the most (owner, 2026-12-30):
 * always the thing itself, begun or decided here, never only a page to look at.
 */
export function useKarmaAction(id: number | undefined, open: { post: () => void; move: () => void }): { label: string; run: () => void } {
  const go = useContext(AppGoContext);
  const goRoom = useRoomsGo();
  const invite = useInvite();
  const next = useNextCall();
  const past = useToReview()[0];
  const review = isNew ? undefined : past;
  const { paused } = useMatching();
  const mine = rooms.use().rooms.filter(owns);
  const room = mine[0];
  const roomy = mine.find((r) => leftIn(r) > 0);

  const create = { label: 'CREATE A ROOM', run: () => roomModal.set({ k: 'create' }) };
  const post = { label: 'WRITE A POST', run: open.post };
  const times = { label: 'SET YOUR AVAILABILITY', run: () => go?.('availability') };
  const call = paused
    ? { label: 'TURN ON MATCHING', run: () => setMatching(true) }
    : !next
      ? times
      : next.mine
        ? { label: `JOIN ${firstOf(next.name).toUpperCase()}’S CALL`, run: () => meet(next.name, dateOf(next.when)) }
        : {
            label: `CONFIRM ${firstOf(next.name).toUpperCase()}’S CALL`,
            run: () => {
              confirmMeeting(next.handle);
              blueUpdateToast(`You’re confirmed for ${dateOf(next.when)} (EST).`);
            },
          };
  const talk = room
    ? {
        label: 'START A CONVERSATION',
        run: () => {
          writeIn.set(room.id);
          goRoom({ at: 'room', id: room.id });
        },
      }
    : create;
  const write = next ? { label: `MESSAGE ${firstOf(next.name).toUpperCase()}`, run: () => go?.('messages', next) } : post;

  switch (id) {
    case 1: return { label: 'VERIFY YOUR ACCOUNT', run: () => go?.('account') };
    case 2: case 3: return { label: 'FINISH YOUR PROFILE', run: () => go?.('edit-profile') };
    case 4: return { label: 'SET YOUR GOALS', run: () => go?.('synth') };
    case 5: return { label: 'CONNECT AN ACCOUNT', run: () => go?.('account') };
    case 6: return times;
    case 7: case 8: case 10: case 12: case 13: case COMEBACK: return call;
    case 9: return review ? { label: `REVIEW ${firstOf(review.name).toUpperCase()}’S CALL`, run: () => reviewPast(review.name, review.on, review.came) } : call;
    case 11: return next ? { label: `RESCHEDULE ${firstOf(next.name).toUpperCase()}’S CALL`, run: open.move } : times;
    case 15: case 16: case 17: case 18: return { label: 'INVITE SOMEONE', run: invite };
    case 19: return create;
    case 21: case 22: case 23: return roomy ? { label: 'INVITE TO YOUR ROOM', run: () => roomModal.set({ k: 'invite', room: roomy.id, pick: true }) } : create;
    case 20: case 24: case 25: case 39: case 41: return talk;
    case 26: return { label: 'START AN OPEN-HOUSE', run: () => roomModal.set({ k: 'house' }) };
    case 27: case 28: case 29: case 30: case 31: case 32: case 33:
      return room ? { label: 'START A SALON', run: () => roomModal.set({ k: 'event', room: room.id, pick: true }) } : create;
    case 36: case 40: return write;
    default: return post;
  }
}
