import { createContext } from 'react';
import { blueUpdateToast, } from '../ds';
import { createStore, isNew } from './store';
import { ACCOUNT, type SettingsTab } from './settingsData';
import { NOTIFICATION_GROUPS } from './settingsNotificationsData';

/**
 * WHAT EACH SETTINGS PAGE HOLDS, saved and as edited. SAVE wakes when the two
 * differ, leaving with a difference asks first, and APPLY in the right column
 * edits the same draft the page is showing. Lives for the session.
 */
type AccountValues = {
  email: string; birthday: string; location: string; languages: string[]; connected: string[];
};
type SettingsValues = {
  Account: AccountValues;
  Availability: { times: Record<string, string>; frequency: string; length: string; format: boolean[]; status: boolean[] };
  Preferences: { sensitive: boolean; verifiedOnly: boolean; mode: string; ranking: string };
  Privacy: {
    privatePosts: boolean; tagging: boolean; recording: boolean; participants: boolean;
    autoDelete: string; byEmail: boolean; byPhone: boolean;
  };
  Security: { text: boolean; app: boolean };
  Notifications: { on: Record<string, boolean> };
};

const INITIAL: SettingsValues = {
  Account: {
    email: ACCOUNT.email, birthday: ACCOUNT.birthday, location: ACCOUNT.location,
    languages: ['English', 'French'], connected: ['Google Calendar', 'Google'],
  },
  Availability: {
    /* ELENA'S WEEK, the same one `upcoming / your availability` shows (WEEK in
       `upcomingData.ts`), so the two pages agree in a pitch (owner, 2026-12-16).
       One time per day: five days, the 5/5 cap exactly. Upcoming also lists
       Monday 5 PM; the settings frame has no Monday. */
    times: { Wednesday: '19:00', Thursday: '17:00', Friday: '18:00', Saturday: '11:00', Sunday: '11:00' },
    frequency: 'Every week', length: '30 mins', format: [true, false, true], /* Someone who has just joined hasn't turned matching on yet. */
    status: [false, true, isNew],
  },
  Preferences: { sensitive: false, verifiedOnly: false, mode: '', ranking: '' },
  Privacy: {
    privatePosts: false, tagging: true, recording: false, participants: false,
    autoDelete: 'Never', byEmail: false, byPhone: false,
  },
  Security: { text: false, app: true },
  Notifications: {
    on: Object.fromEntries(
      NOTIFICATION_GROUPS.flatMap((g, gi) => g.rows.map((r, ri) => [`${gi}.${ri}`, r.on])),
    ),
  },
};

const store = createStore({ saved: INITIAL, draft: INITIAL });

/** Key order does not matter: every draft is spread from the saved one. */
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const settingsDirty = (tab: SettingsTab) => {
  const { saved, draft } = store.get();
  return !same(saved[tab], draft[tab]);
};
export const savedAvailability = () => store.get().saved.Availability;

/** Back to what was saved: what DISCARD means. */
export const resetSettings = (tab: SettingsTab) =>
  store.set((s) => ({ ...s, draft: { ...s.draft, [tab]: s.saved[tab] } }));

/** Saves the page and says so. UNDO puts it back as it was saved before. */
export const saveSettings = (tab: SettingsTab) => {
  const before = store.get().saved[tab];
  store.set((s) => ({ ...s, saved: { ...s.saved, [tab]: s.draft[tab] } }));
  blueUpdateToast('Saved.', {
    undo: () => {
      const paused = savedAvailability().status[PAUSE];
      applyNow(tab, before);
      pauseNow(paused);
    },
  });
};

/** PAUSE MATCHING acts the moment it is pressed and is no part of SAVE, so both copies
 *  take it and whatever else is being edited stays as it is. `missedStore` calls it. */
export const PAUSE = 2;
export const pauseNow = (paused: boolean) => {
  const put = (s: SettingsValues): SettingsValues =>
    ({ ...s, Availability: { ...s.Availability, status: s.Availability.status.map((x, i) => (i === PAUSE ? paused : x)) } });
  store.set((s) => ({ saved: put(s.saved), draft: put(s.draft) }));
};

/** Out of Settings, to whatever page it was opened over. */
export const SettingsBack = createContext<(() => void) | undefined>(undefined);

/** A choice that takes effect at once and is not part of SAVE (connecting an
 *  account): both copies move together. */
export const applyNow = <K extends SettingsTab>(tab: K, patch: Partial<SettingsValues[K]>) =>
  store.set((s) => ({
    saved: { ...s.saved, [tab]: { ...s.saved[tab], ...patch } },
    draft: { ...s.draft, [tab]: { ...s.draft[tab], ...patch } },
  }));

const patchDraft = <K extends SettingsTab>(tab: K, patch: Partial<SettingsValues[K]>) =>
  store.set((s) => ({ ...s, draft: { ...s.draft, [tab]: { ...s.draft[tab], ...patch } } }));

export function useSettings<K extends SettingsTab>(tab: K) {
  const { saved, draft } = store.use();
  return {
    v: draft[tab],
    saved: saved[tab],
    set: (patch: Partial<SettingsValues[K]>) => patchDraft(tab, patch),
    dirty: !same(saved[tab], draft[tab]),
  };
}

/** The rows of Notifications the tips name, by `group.row`. */
const LIKES = ['0.0', '0.2'];
const KEEP_ON = ['0.1', '1.0', '1.1', '2.0', '2.1', '2.2'];

/**
 * APPLY, on Recommendations: does what the tips beside it say, to the draft.
 * Nothing is kept until SAVE. Account's own tip is a sign-in connection, which
 * is not a form value, so it takes effect at once. Returns whether anything
 * changed, so the page can say "already set".
 */
export function applyTips(tab: SettingsTab): boolean {
  const before = store.get().draft[tab];
  if (tab === 'Account') {
    const { connected } = store.get().draft.Account;
    if (!connected.includes('Apple')) applyNow('Account', { connected: [...connected, 'Apple'] });
  } else if (tab === 'Preferences') {
    patchDraft('Preferences', { verifiedOnly: true, sensitive: false, ranking: 'Chronological' });
  } else if (tab === 'Privacy') {
    patchDraft('Privacy', { privatePosts: true, recording: false });
  } else if (tab === 'Security') {
    patchDraft('Security', { text: true, app: true });
  } else if (tab === 'Notifications') {
    const on = { ...store.get().draft.Notifications.on };
    LIKES.forEach((k) => { on[k] = false; });
    KEEP_ON.forEach((k) => { on[k] = true; });
    patchDraft('Notifications', { on });
  }
  return !same(before, store.get().draft[tab]);
}
