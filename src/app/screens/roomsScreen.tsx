import type { ReactNode } from 'react';
import type { RoomPlace } from './roomsStore';
import { RoomPage, RoomPostView, RoomPeopleView, RoomSubAside } from './roomInside';
import { RoomInvitesAside, RoomInvitesView, RoomsHomeAside, RoomsHomeView, RoomsManageAside, RoomsManageView } from './roomsHome';
import { RoomEventsAside, RoomEventsView } from './roomsEvents';
import { RoomsActivityView } from './roomsActivity';
import { OpenHouseAside, OpenHouseView } from './roomsLive';

/** Where you are in Rooms -> the page and its right column. A room brings its
 *  own column, under a card as wide as both. */
export function roomsScreenFor(p: RoomPlace): { view: ReactNode; aside?: ReactNode } {
  const { view, aside } = pageOf(p);
  return {
    view,
    aside: aside && <div className="flex w-full flex-col gap-[20px]">{aside}</div>,
  };
}

function pageOf(p: RoomPlace): { view: ReactNode; aside?: ReactNode } {
  switch (p.at) {
    case 'room':
      return p.sub
        ? { view: <RoomPeopleView id={p.id} />, aside: <RoomSubAside id={p.id} /> }
        : { view: <RoomPage key={p.id} id={p.id} post={p.post} /> };
    case 'post':
      return { view: <RoomPostView key={p.id} id={p.id} />, aside: <RoomsHomeAside search={false} /> };
    default:
      break;
  }
  switch (p.row) {
    case 'Invites':
      return { view: <RoomInvitesView />, aside: <RoomInvitesAside /> };
    case 'Open-house':
      return { view: <OpenHouseView />, aside: <OpenHouseAside /> };
    case 'Salons':
      return { view: <RoomEventsView />, aside: <RoomEventsAside /> };
    case 'Manage':
      return { view: <RoomsManageView />, aside: <RoomsManageAside /> };
    case 'Activity':
      return { view: <RoomsActivityView />, aside: <RoomsHomeAside search={false} /> };
    default:
      return { view: <RoomsHomeView />, aside: <RoomsHomeAside /> };
  }
}
