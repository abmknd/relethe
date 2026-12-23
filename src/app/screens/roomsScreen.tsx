import type { ReactNode } from 'react';
import type { RoomPlace } from './roomsStore';
import { RoomPage, RoomPostView, RoomSubAside, RoomSubView } from './roomInside';
import { RoomInvitesAside, RoomInvitesView, RoomsHomeAside, RoomsHomeView, RoomsManageAside, RoomsManageView } from './roomsHome';
import { RoomEventsAside, RoomEventsView, RoomEventView } from './roomsEvents';
import { LiveAside, LiveView, OpenHouseAside, OpenHouseView } from './roomsLive';

/** Where you are in Rooms -> the page and its right column. A room brings its
 *  own column, under a card as wide as both. */
export function roomsScreenFor(p: RoomPlace): { view: ReactNode; aside?: ReactNode } {
  const { view, aside } = pageOf(p);
  return {
    view: worksThere(p) ? <>{view}<div className="hidden w-full flex-col gap-[20px] max-[1000px]:flex">{aside}</div></> : view,
    aside: aside && <div className="flex w-full flex-col gap-[20px]">{aside}</div>,
  };
}

/** The shell drops the right column under 1000. Where it holds something you
 *  use and can't reach another way (a call's chat, the passcode field, the
 *  switches for all your rooms), it goes under the page instead. */
const worksThere = (p: RoomPlace) => p.at === 'live' || (p.at === 'row' && (p.row === 'Events' || p.row === 'Manage'));

function pageOf(p: RoomPlace): { view: ReactNode; aside?: ReactNode } {
  switch (p.at) {
    case 'room':
      return p.sub
        ? { view: <RoomSubView id={p.id} sub={p.sub} />, aside: <RoomSubAside id={p.id} /> }
        : { view: <RoomPage key={p.id} id={p.id} /> };
    case 'post':
      return { view: <RoomPostView key={p.id} id={p.id} timeline={p.timeline} />, aside: <RoomsHomeAside search={false} /> };
    case 'event':
      return { view: <RoomEventView key={p.id} id={p.id} />, aside: <RoomEventsAside /> };
    case 'live':
      return { view: <LiveView />, aside: <LiveAside /> };
    default:
      break;
  }
  switch (p.row) {
    case 'Invites':
      return { view: <RoomInvitesView />, aside: <RoomInvitesAside /> };
    case 'Open-house':
      return { view: <OpenHouseView />, aside: <OpenHouseAside /> };
    case 'Events':
      return { view: <RoomEventsView />, aside: <RoomEventsAside /> };
    case 'Manage':
      return { view: <RoomsManageView />, aside: <RoomsManageAside /> };
    default:
      return { view: <RoomsHomeView />, aside: <RoomsHomeAside /> };
  }
}
