import { createContext, useContext } from 'react';

/**
 * OPENING THE INVITE MODAL, FROM SIX PLACES.
 *
 * INVITE is not one button. It is the header pill on every page, the action on
 * the `InviteCard` in four right columns, and the plus on `matches / matches`'
 * own title bar. Threading an `onInvite` from the page root down to all of
 * them would put the prop through `AppShell`, every aside and two components
 * that have no other reason to know the modal exists.
 *
 * So the state sits in a context and the modal is mounted once, by
 * `InviteProvider` in `inviteModal`. A call site asks for the opener and gets
 * a function:
 *
 *     const invite = useInvite();
 *     <Button tone="outline" onClick={invite}>INVITE</Button>
 *
 * `InviteCard` keeps its `onAction` prop rather than reading this itself: it
 * lives in `ds/`, and a kit component that reaches into an app context is a
 * kit component you cannot place anywhere else.
 *
 * THE CONTEXT AND THE HOOK ARE IN THEIR OWN MODULE, away from the provider
 * and the modal, because Fast Refresh only re-runs a file whose every export
 * is a component. A `useInvite` sitting beside `InviteModal` costs the whole
 * file its hot reload, which on a 300-line modal you are iterating on is the
 * one thing you notice.
 */
export const InviteContext = createContext<() => void>(() => {});

/** The opener. Outside a provider it is a no-op, so a component can be
 *  rendered on its own — in `DsPreviewPage`, say — without a crash. */
export function useInvite() {
  return useContext(InviteContext);
}
