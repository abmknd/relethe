import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { exploreQuery } from './screens/exploreData';
import { resetSettings, SettingsBack, settingsDirty } from './screens/settingsStore';
import { PassDialog } from './screens/PassDialog';
import { shouldAskToPass } from './screens/passing';
import { warmPosters, warmShaders } from '../assets/spot-illustrations';
import { startReminders } from './screens/reminder';
import { startAnswers } from './screens/missedStore';
import { OpenHouseWidget } from './screens/openHouse';
import { RoomModals } from './screens/roomsModals';
import { roomsScreenFor } from './screens/roomsScreen';
import { blocksMe, roomFrom, roomPlace, roomQuery, rooms, RoomsGoContext, rowOf, setBlocked, type RoomPlace } from './screens/roomsStore';
import { RoomsComingSoon, CreateRoomModal } from './screens/rooms';
import type { RoomRow } from './screens/roomsData';
import { useLocation, useNavigate } from 'react-router';
import { forgetDemo } from './screens/demoAccess';
import '../styles/app.css';
import {
  AppShell,
  AsideColumn,
  MessageView,
  FeedView,
  MatchesView,
  UnbuiltView,
  SuggestionsDone,
  SuggestionsEmpty,
  SuggestionsView,
} from './screens/AppShell';
import { UpcomingAside, UpcomingView } from './screens/upcoming';
import {
  ActivityView, DisavowedAside, DisavowedView, EndorsedAside,
  EndorsedView, FollowingAside, FollowingView, HomeAside, InvitedAside,
  InvitedView, MatchesAside,
} from './screens/pages';
import { InsightsAside, InsightsView } from './screens/insights';
import type { InsightsLink } from './screens/insightsData';
import { ExploreView } from './screens/explore';
import { PostPageView } from './screens/post';
import { MessagesView } from './screens/messages';
import { ProfileOthersView, ProfileYoursView } from './screens/profile';
import { PROFILE_MINE, PROFILE_OTHER, type ProfileRecord } from './screens/profileData';
import { personaFor, postsFor } from './screens/personas';
import { NotificationsAside, NotificationsRail, NotificationsView } from './screens/notifications';
import { useNotifications } from './screens/useNotifications';
import { SettingsAside, SettingsRail, SettingsView } from './screens/settings';
import { KarmaAside, KarmaView } from './screens/karma';
import { SynthAside, SynthRail, SynthView } from './screens/synth';
import { SupportAside, SupportComplaints, SupportView } from './screens/support';
import { TICKETS, type Ticket } from './screens/supportData';
import { Assistant } from './screens/assistant';
import { useUnread } from './screens/unread';
import { EditProfileModal } from './screens/editProfile';
import { InviteProvider } from './screens/inviteModal';
import { type SynthTab } from './screens/synthData';
import { type SettingsTab } from './screens/settingsData';
import { DISAVOWED, FEED_RAIL, MATCH_PAGES, ME, PROFILES, RAILS, ROOM_RAIL, type DisavowedRow } from './screens/appDemo';
import {
  AppGoContext, AvatarDotContext, BarredContext, BlockContext, ConfirmDialog, DiscardDialog, DisavowContext, FollowContext, useLeave, PersonLinkContext, PersonPeekContext, ReplyContext, greyUpdateToast, redErrorToast, ViewerHandleContext,
  type AppPlace, type PersonRef, type PostRecord,
} from './ds';
import { follows, setFollows } from './screens/followStore';
import { MatchingHeld } from './screens/missedCall';
import { ActivatePlus } from './screens/activatePlus';
import { activating } from './screens/planStore';
import { useMatching } from './screens/missedStore';
import { startStanding, useMyStanding } from './screens/myStanding';
import { RoomsShut, Suspended, Warning } from './screens/standingMine';

/**
 * THE DEMO COMPOSITION, AND THE PROTOTYPE'S ROUTER.
 *
 * The shell is a layout with no data of its own, so the demo state — which tab,
 * which rail row, which profile, how much of the daily goal is spent — lives
 * here rather than inside it. `src/app/SuggestedPage.tsx` composes the same shell
 * from real recommendations; keeping the demo's state out of `AppShell` is what
 * lets both exist without one pretending to be the other.
 *
 * ONE ENTRY PER RAIL ROW, KEYED BY ITS LABEL. The rails come from Figma's
 * `Sidebar` 907:22811 and their labels are the file's own, so the label is a
 * stable key and a `nav` + `rail` index pair is not: inserting a row in the
 * sidebar would silently repoint every index below it.
 *
 * A row with no entry falls through to `UnbuiltView`, which names the frame it
 * is missing. That is deliberate — the alternative, and what this replaced, was
 * rendering some other page under the row's name, which looks finished and is
 * not.
 */

type Screen = { view: ReactNode; aside?: ReactNode };

/** Someone who has you blocked can't be messaged, and it says so. */
const refused = (who?: PersonRef) => {
  if (!who || !blocksMe(who.handle)) return false;
  redErrorToast(`You can’t message ${who.name?.split(' ')[0] ?? who.handle}.`, { description: 'They aren’t taking messages from you.' });
  return true;
};

/** Nor can anything they say be answered or reacted to. Reading it still works. */
const barredBy = (who: PersonRef) => {
  if (!blocksMe(who.handle)) return false;
  const name = who.name ?? personaFor(who)?.name;
  redErrorToast(`You can’t interact with ${name?.split(' ')[0] ?? who.handle}.`, { description: 'They aren’t taking replies or reactions from you.' });
  return true;
};

export default function PrototypePage() {
  const [nav, setNav] = useState(0);
  const [rail, setRail] = useState(0);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState(1);
  const { held: onHold } = useMatching();
  const standing = useMyStanding();
  const roomsShut = standing.shut('rooms');
  const upgrading = activating.use();
  // The `Profile Menu` destinations are not rail rows, so they are their own
  // bit of state: a menu pick opens a surface OVER the rail's, and the rail
  // keeps its selection underneath for when you come back.
  const [menu, setMenu] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('Account');
  const [synthTab, setSynthTab] = useState<SynthTab>('Synth');
  const navigate = useNavigate();
  /**
   * `?empty` — PRODUCTION'S NEW USER, for review. The prototype is always
   * populated (it is the pitch build), and production shows the copy spec's
   * empty states where a new user has nothing. Those states are built into
   * the same views behind an `empty` prop; this flag is the one door to them
   * from the preview, so a reviewer can see a placed mark in its real page
   * without the pitch build ever showing one. Covers Messages, your profile,
   * Feed, Insights, Suggested, Invited, Notifications, and Synth's Synth, Goals, Ice
   * breakers and Signal log tabs.
   */
  const prodEmpty = new URLSearchParams(useLocation().search).has('empty');
  // The support page's search sits in its RIGHT column and filters its MIDDLE
  // one, so the query cannot live in either: it is held here and handed to
  // both, the same way the notifications query is.
  const [supportQuery, setSupportQuery] = useState('');
  /**
   * `Ask Relethe` floats over every screen, so its state lives here rather
   * than in any one page. `human` opens it straight into the hand-off line,
   * which is what the support aside's own button asks for.
   *
   * The tickets are here for the same reason: the panel files one when it
   * hands a question to a person, and the support aside has to show it.
   */
  const [assistant, setAssistant] = useState<'ask' | 'human' | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS);
  const fileTicket = (text: string, d: string, m: string) => {
    const t = text.length > 54 ? text.slice(0, 54) + '...' : text;
    const ref = Math.max(...tickets.map((x) => x.ref)) + 1;
    setTickets((xs) => [{ ref, t, st: 'open', d, m }, ...xs]);
    /* Someone on the team picks it up a little later. */
    window.setTimeout(() => {
      setTickets((xs) => xs.map((x) => (x.ref === ref ? { ...x, st: 'review' } : x)));
      greyUpdateToast('Support has replied', { description: `We’re looking into “${t}”. The reply is at your sign-in address.` });
    }, 8000);
  };
  const notifications = useNotifications();
  // `home / post` 1045:15072 opens OVER whatever is underneath, the same way a
  // menu pick does, and Back returns to it. Holding the record rather than an
  // index means a draft the session created opens too.
  const [openPost, setOpenPost] = useState<PostRecord | null>(null);
  // `profile / others` 1241:55466 opens the same way, from a post author's name
  // or face. It is a separate slot from `openPost` so that Back out of a post
  // you reached FROM a profile returns to the profile, not to the feed.
  const [openProfile, setOpenProfile] = useState<ProfileRecord | null>(null);
  /**
   * EVERY PERSON OPENS THEIR OWN PAGE. `profile / others` is Figma's one
   * finished frame, Daniel's; `app/personas.ts` draws the rest of the cast
   * into the same record, so a name or face opens that person, with their
   * own bio, goals, stats and posts. Elena is you, so her name opens your own
   * page. Someone with no record (none today) falls back to Daniel's frame.
   */
  const showProfile = (who?: PersonRef) => {
    const person = (who && personaFor(who)) || PROFILE_OTHER;
    leaveMark();
    if (person === PROFILE_MINE) {
      closeOverlays();
      setMenu('View profile');
      return;
    }
    setOpenPost(null);
    setMessages(false);
    setOpenProfile(person);
  };
  /* A REPLY SENT FROM A POST'S MODAL (audit item 14) opens that post's page
     with the reply on top. Cleared whenever another post is opened. */
  const [sentReplies, setSentReplies] = useState<PostRecord[]>([]);
  const replyCtx = useMemo(
    () => ({
      me: { ...ME, verified: true },
      onReplied: (post: PostRecord, body: string, _nsfw: boolean, media?: PostRecord['media']) => {
        setSentReplies([{ ...ME, verified: true, time: 'now', body, media, likes: 0, replies: 0, echoes: 0 }]);
        setMenu(null);
        setMessages(false);
        setOpenProfile(null);
        setOpenPost(post);
      },
    }),
    [],
  );
  useEffect(() => {
    if (!openPost) setSentReplies([]);
  }, [openPost]);
  /* A page's menu row or link, to the page that owns it (audit item 19). */
  const inMessages = useRef(false);
  const fromMessages = useRef(false);
  const unreadFrom = useUnread();
  const dotFor = useMemo(() => (prodEmpty ? null : (name: string) => (unreadFrom(name) ? 'message' as const : null)), [prodEmpty, unreadFrom]);
  const appGo = useMemo(
    () => (to: AppPlace, who?: PersonRef) => {
      if (to === 'messages' && refused(who)) return;
      /* Message settings sends you to Notifications, and Back returns to Messages. */
      fromMessages.current = to === 'notifications' && inMessages.current;
      closeOverlays();
      if (to === 'messages') {
        // A fresh object each time, so asking for the same person twice
        // still opens their thread.
        setMessageTo(who ? { ...who } : null);
        setMessages(true);
        return;
      }
      if (to === 'signed-out') {
        // Deactivated or deleted: the door shuts the way Logout shuts it.
        forgetDemo();
        navigate('/');
        return;
      }
      if (to === 'synth' || to === 'signal-log' || to === 'subscription') {
        setSynthTab(to === 'synth' ? 'Synth' : to === 'subscription' ? 'Subscription' : 'Signal log');
        setMenu('Synth');
        return;
      }
      if (to === 'edit-profile') {
        trail.current = [];
        setMenu('View profile');
        setEditing(true);
        return;
      }
      if (to === 'explore' || to === 'following') {
        setNav(0);
        setRail(FEED_RAIL.indexOf(to === 'explore' ? 'Explore' : 'Following'));
        return;
      }
      if (to === 'karma') {
        setNav(0);
        setRail(FEED_RAIL.indexOf('Karma'));
        /* To the Ledger, which is what sent you here. */
        window.setTimeout(() => document.getElementById('ledger')?.scrollIntoView({ block: 'start' }), 80);
        return;
      }
      if (to === 'rooms' || to === 'feed') {
        setNav(to === 'rooms' ? 2 : 0);
        setRail(0);
        return;
      }
      if (to === 'matches' || to === 'disavowed' || to === 'upcoming') {
        setNav(1);
        setRail(to === 'matches' ? 0 : RAILS[1].indexOf(to === 'upcoming' ? 'Upcoming' : 'Disavowed'));
        return;
      }
      setSettingsTab(to === 'availability' ? 'Availability' : to === 'privacy' ? 'Privacy' : to === 'account' ? 'Account' : 'Notifications');
      setMenu('Settings');
    },
    [navigate],
  );
  /* WHO YOU DISAVOWED (audit item 21): a post's or a profile's menu adds the
     person and the reasons, Matches, Disavowed lists them newest first in the
     page's own sentence, and anywhere their FOLLOW stood reads DISAVOWED. */
  const [disavowed, setDisavowed] = useState<DisavowedRow[]>(DISAVOWED);
  const disavow = useMemo(() => {
    const add = (who: PersonRef, reasons: string[], words = '') => {
      const p = personaFor(who);
      const name = p?.name ?? who.name ?? who.handle ?? '';
      const parts: DisavowedRow['reason'] = [
        `You disavowed ${name.split(' ')[0]}${reasons.length ? ' because of ' : ''}`,
      ];
      reasons.forEach((r, i) => {
        if (i > 0) parts.push(i === reasons.length - 1 ? ' and ' : ', ');
        parts.push({ link: r.toLowerCase() });
      });
      if (words) parts.push(reasons.length ? '. In your words: ' : ' because: ', { link: words });
      const row: DisavowedRow = {
        name,
        handle: p?.handle ?? who.handle ?? '',
        avatar: p?.avatar ?? who.avatar,
        verified: p?.verified,
        bio: p?.bio ?? '',
        reason: parts,
      };
      setDisavowed((d) => [row, ...d.filter((x) => x.handle !== row.handle)]);
    };
    return {
      has: (handle: string) => disavowed.some((d) => d.handle === handle),
      add,
      retract: (handle: string) => setDisavowed((d) => d.filter((x) => x.handle !== handle)),
    };
  }, [disavowed]);
  /* WHO YOU BLOCKED, from any menu. Rooms read the same list. */
  const blockedList = rooms.use().blocked;
  const block = useMemo(() => ({ has: (handle: string) => blockedList.includes(handle), set: setBlocked }), [blockedList]);
  const followed = follows.use();
  const follow = useMemo(() => ({ has: (handle: string) => followed.includes(handle), set: setFollows }), [followed]);
  /* The hover card's cast (audit item 2): anyone with a record, except you.
     MESSAGE opens Messages. */
  const peek = useMemo(
    () => ({
      lookup: (who: PersonRef) => {
        const p = personaFor(who);
        if (!p || p === PROFILE_MINE) return undefined;
        const stat = (label: string) => p.stats.find((s) => s.label === label)?.value;
        return {
          name: p.name, handle: p.handle, avatar: p.avatar, verified: p.verified, bio: p.bio, banner: p.banner,
          vocation: p.vocation, location: p.location, gender: p.gender, pronouns: p.pronouns,
          following: stat('Following'), followers: stat('Followers'),
        };
      },
      message: (who: PersonRef) => {
        if (refused(who)) return;
        closeOverlays();
        setMessageTo({ ...who });
        setMessages(true);
      },
    }),
    // closeOverlays only calls state setters, which are stable.
    [],
  );
  // A profile opens at its top, not at the scroll the feed was left at. After
  // render, so the page being scrolled is the profile's. BOTH scrollers: the
  // legacy page styles make `<body>` the scroll container on this route, so
  // `window.scrollTo` alone leaves it where it was.
  useEffect(() => {
    if (!openProfile) return;
    window.scrollTo({ top: 0 });
    document.body.scrollTop = 0;
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
  }, [openProfile]);
  // The header's chat mark opens `messages / default` 1163:17419. Like a
  // profile it owns the whole 1200 grid, so it rides the same `wide` path.
  const [messages, setMessages] = useState(false);
  useEffect(() => {
    inMessages.current = messages;
  }, [messages]);
  /* Who Messages opens on (audit item 11): a MESSAGE button's person. */
  const [messageTo, setMessageTo] = useState<PersonRef | null>(null);
  // `profile / setting` 1258:23425 — the Edit Profile modal, which opens OVER
  // `profile / yours` rather than replacing it. A modal, so it is a boolean
  // beside the page rather than another entry in the screen table.
  const [editing, setEditing] = useState(false);

  /**
   * LEAVING A SETTINGS PAGE WITH A CHANGE NOT SAVED asks first, whichever way
   * you leave it: the header, the bell, the menu or the settings rail.
   * `guarded` runs the move now, or holds it until DISCARD.
   */
  const [held, setHeld] = useState<(() => void) | null>(null);
  const unsaved = useLeave(true, () => {
    resetSettings(settingsTab);
    held?.();
    setHeld(null);
  });
  const guarded = (move: () => void) => {
    if (menu === 'Settings' && !messages && !openPost && !openProfile && settingsDirty(settingsTab)) {
      setHeld(() => move);
      unsaved.leave();
    } else move();
  };
  const [loggingOut, setLoggingOut] = useState(false);
  useEffect(warmPosters, []);
  useEffect(warmShaders, []);
  useEffect(startReminders, []);
  useEffect(startAnswers, []);
  useEffect(startStanding, []);
  /* PASS on Suggested: asked once a visit, see `passing.ts`. */
  const [passing, setPassing] = useState(false);

  /** Everything the header or the rail can close. */
  const closeOverlays = () => {
    setMenu(null);
    setOpenPost(null);
    setOpenProfile(null);
    setMessages(false);
    setEditing(false);
    // The assistant is mounted on Support alone now, so leaving Support
    // unmounts it. Clearing the mode here means coming back opens the bubble
    // rather than whatever was on screen when you left.
    setAssistant(null);
  };

  /**
   * A PROFILE'S BACK goes to wherever you opened it from, at the scroll you left:
   * a feed, a post, a chat, a room or another person. Each profile opened leaves
   * a mark; with none left, Back shows the section underneath.
   */
  const trail = useRef<{ nav: number; rail: number; menu: string | null; post: PostRecord | null; profile: ProfileRecord | null; messages: boolean; top: number }[]>([]);
  const leaveMark = () => {
    const mine = menu === 'View profile';
    if (mine && !openProfile && !openPost && !messages) return;
    if (!mine && !openProfile) trail.current = [];
    trail.current.push({ nav, rail, menu, post: openPost, profile: openProfile, messages, top: document.body.scrollTop });
  };
  /** Settings opens over the section you were in, and Back uncovers it. */
  const backFromSettings = () => guarded(() => {
    setMenu(null);
    if (fromMessages.current) setMessages(true);
    fromMessages.current = false;
  });
  const backFromProfile = () => {
    const to = trail.current.pop();
    closeOverlays();
    if (!to) return;
    setNav(to.nav);
    setRail(to.rail);
    setMenu(to.menu);
    setOpenPost(to.post);
    setOpenProfile(to.profile);
    setMessages(to.messages);
    /* After the page is back, and after a profile's own jump to its top. */
    window.setTimeout(() => {
      document.body.scrollTop = to.top;
    }, 60);
  };

  /** Somewhere in Rooms: the rail follows, and the page opens at its top. */
  const place = roomPlace.use();
  const waitingInvites = rooms.use().invites.filter((v) => !v.expired).length;
  const goRoom = useCallback((to: RoomPlace) => {
    const was = roomPlace.get();
    /* A room's Back goes to wherever you came into it from. */
    if (to.at === 'room' && was.at !== 'room') roomFrom.set(was);
    const within = to.at === 'room' && was.at === 'room' && to.id === was.id;
    roomPlace.set(to);
    /* The floating Open-house calls this from anywhere in the app. */
    closeOverlays();
    setNav(2);
    setRail(ROOM_RAIL.indexOf(rowOf(to)));
    /* A post opens inside its room, which minds its own scroll and search. */
    if (within) return;
    roomQuery.set('');
    window.scrollTo({ top: 0 });
    document.body.scrollTop = 0;
  }, []);

  const railItems = RAILS[nav] ?? FEED_RAIL;
  const railLabel = railItems[rail] ?? railItems[0];
  /* A rail page opens at its top, so its title bar and Back are in view. */
  useEffect(() => {
    document.body.scrollTop = 0;
  }, [nav, rail]);
  /* Karma's Back goes to the page you were on before it. */
  const beforeKarma = useRef<{ nav: number; rail: number; menu: string | null }>({ nav: 0, rail: 0, menu: null });
  useEffect(() => {
    if (railLabel !== 'Karma' || nav !== 0 || menu) beforeKarma.current = { nav, rail, menu };
  }, [nav, rail, railLabel, menu]);
  const backFromKarma = () => {
    const to = beforeKarma.current;
    setNav(to.nav);
    setRail(to.rail);
    setMenu(to.menu);
  };
  /**
   * NO WRAP-AROUND. This was `PROFILES[idx % PROFILES.length]`, which dealt
   * the same deck forever: the run never ended, so the success state at the
   * bottom of it could never be reached and the daily-goal dots spent down to
   * ten against a card that kept coming. `undefined` past the end is what
   * lets `SuggestionsDone` take the column.
   */
  const profile = PROFILES[idx];

  const decide = () => {
    setIdx((i) => i + 1);
    setDone((d) => Math.min(10, d + 1));
  };

  /** MY MATCHES, from the end of the suggestion run: MATCHES tab, first row. */
  const goToMatches = () => {
    closeOverlays();
    setNav(1);
    setRail(0);
  };

  /** OPEN SYNTH, from the Suggested and Signal log empty states. */
  const openSynth = () => {
    closeOverlays();
    setSynthTab('Synth');
    setMenu('Synth');
  };
  /** An Insights read-back or panel link, to the page that owns it. */
  const insightsGo = (to: InsightsLink) => {
    fromMessages.current = false;
    closeOverlays();
    if (to === 'endorsed') {
      setNav(1);
      setRail(3);
    } else if (to === 'availability') {
      setSettingsTab('Availability');
      setMenu('Settings');
    } else {
      setSynthTab(to === 'goals' ? 'Goals' : to === 'interests' ? 'Interests' : 'Synth');
      setMenu('Synth');
    }
  };
  const SCREENS: Record<string, Screen> = {
    // feed
    Feed: {
      view: (
        <FeedView
          onOpenPost={setOpenPost}
          onOpenProfile={showProfile}
          empty={prodEmpty}
        />
      ),
      aside: <AsideColumn />,
    },
    Following: { view: <FollowingView />, aside: <FollowingAside /> },
    Insights: {
      view: <InsightsView empty={prodEmpty} onAction={goToMatches} onGo={insightsGo} />,
      aside: <InsightsAside onGo={insightsGo} />,
    },
    // `1019:8691` is 764 wide and nests its own right column, so it owns the
    // whole grid area and the shell is handed no aside. See `bare` below.
    Explore: { view: <ExploreView /> },
    Karma: { view: <KarmaView empty={prodEmpty} onBack={backFromKarma} />, aside: <KarmaAside empty={prodEmpty} /> },
    Activity: { view: <ActivityView />, aside: <HomeAside /> },
    // matches
    Matches: { view: <MatchesView empty={prodEmpty} />, aside: prodEmpty ? undefined : <MatchesAside /> },
    // `911:4246` has no right-hand column and the grid drops to two to match.
    Suggested: {
      view: prodEmpty ? (
        <SuggestionsEmpty onSynth={openSynth} />
      ) : onHold ? (
        <MatchingHeld />
      ) : profile ? (
        <SuggestionsView profile={profile} done={done} onPass={() => (shouldAskToPass() ? setPassing(true) : decide())} onMatch={decide} />
      ) : (
        <SuggestionsDone onMatches={goToMatches} />
      ),
    },
    Endorsed: { view: <EndorsedView />, aside: <EndorsedAside /> },
    Invited: {
      view: <InvitedView empty={prodEmpty} />,
      /* UNDEFINED WHEN EMPTY, NOT A NULL-RENDERING ASIDE: `AppShell` branches
         on the node, so only `undefined` drops the grid to two columns. The
         aside lists the people you invited, which beside "You haven't
         invited anyone" is a contradiction, and the spec gives it no empty
         copy of its own. */
      aside: prodEmpty ? undefined : <InvitedAside />,
    },
    /* Empty drops the aside for Invited's reason: a week of meetings and a
       progress meter beside "No meetings scheduled" contradict it. */
    Upcoming: { view: <UpcomingView empty={prodEmpty} />, aside: prodEmpty ? undefined : <UpcomingAside /> },
    Disavowed: {
      view: <DisavowedView rows={disavowed} onRetract={disavow.retract} onRetractAll={() => setDisavowed([])} />,
      aside: <DisavowedAside />,
    },
  };

  // Messages owns the whole grid too, and sits above a profile so that the
  // chat mark works from anywhere.
  const messagesScreen: Screen | undefined = messages
    ? { view: <MessagesView empty={prodEmpty} to={messageTo} /> }
    : undefined;

  // A profile opens over everything and owns the whole grid: see `wide`.
  const profileScreen: Screen | undefined = openProfile
    ? {
        view: (
          <ProfileOthersView
            key={openProfile.handle}
            person={openProfile}
            posts={postsFor(openProfile)}
            onOpenPost={setOpenPost}
            onBack={backFromProfile}
          />
        ),
      }
    : undefined;

  // A post opens over everything, including a menu surface, and keeps the rail
  // underneath for Back.
  const postScreen: Screen | undefined = openPost
    ? {
        view: (
          <PostPageView
            key={openPost.handle + openPost.time + sentReplies.length}
            post={openPost}
            sent={sentReplies}
            onBack={() => setOpenPost(null)}
            onOpenProfile={showProfile}
          />
        ),
        aside: <AsideColumn />,
      }
    : undefined;

  const menuScreen: Screen | undefined =
    menu === 'Settings'
      ? {
          view: <SettingsBack.Provider value={backFromSettings}><SettingsView tab={settingsTab} /></SettingsBack.Provider>,
          /* UNDEFINED, NOT A COMPONENT THAT RENDERS NULL. `settings /
             availability` is the one settings frame with no right sidebar,
             and `SettingsAside` already returns null for it — but `AppShell`
             branches on whether the `aside` NODE exists, not on what it
             paints, so an element that renders nothing still bought the
             three-column grid and left the page 424 wide against the frame's
             764. The width is the grid's own arithmetic either way:
             1080 - 24 - 248 - 20 - 24 = 764. */
          aside: settingsTab === 'Availability' ? undefined : <SettingsAside tab={settingsTab} />,
        }
      : /* The bell's own page. See `notifications.tsx`: the file draws no
           such frame, so this one comes from a separate prototype rebuilt in
           the kit, and `settings / notifications` is still a settings tab. */
        menu === 'Notifications'
        ? {
            view: (
              <NotificationsView
                filter={notifications.filter}
                query={notifications.query}
                items={prodEmpty ? [] : notifications.items}
                onOpen={notifications.open}
                onMarkAll={notifications.markAll}
              />
            ),
            aside: (
              <NotificationsAside
                query={notifications.query}
                onQuery={notifications.setQuery}
                pauseAll={notifications.pauseAll}
                onPauseAll={notifications.setPauseAll}
                quiet={notifications.quiet}
                onQuiet={notifications.setQuiet}
              />
            ),
          }
      : /* `Synth` 1124:13062 goes to `synthesizer / synth`
           1361:28066, whose nine siblings the rail names but does not yet
           render. Same narrow 1080 grid as settings, so it is an ordinary
           screen with its own rail and aside. */
        menu === 'Synth'
        ? {
            view: <SynthView tab={synthTab} empty={prodEmpty} onTab={setSynthTab} />,
            /* UNDEFINED FOR SUBSCRIPTION, for the reason spelled out on
               `settings / availability` above: 1545:51381 has no right
               sidebar, `SynthAside` already returns null for it, and
               the shell branches on whether the `aside` NODE exists rather
               than on what it paints. Same 764. */
            aside: synthTab === 'Subscription' ? undefined : <SynthAside tab={synthTab} empty={prodEmpty} />,
          }
      : /* `Support` 1124:13066. The file draws no support page — the
           designer's own `What's left` note 1576:29436 lists it as
           outstanding — so like notifications this one comes from a separate
           prototype rebuilt in the kit. Same narrow 1080 grid, and its left
           column is a CARD rather than a rail: see `support.tsx`. */
        menu === 'Support'
        ? {
            view: <SupportView query={supportQuery} />,
            aside: (
              <SupportAside
                query={supportQuery}
                onQuery={setSupportQuery}
                tickets={tickets}
                onTalk={() => setAssistant('human')}
              />
            ),
          }
      : /* `View profile` 1124:13060 goes to `profile / yours` 1163:18807. It
           owns its whole 1200 grid, like `profile / others`, so it is handed
           `wide` below rather than dropped into the shared 424 middle. */
        menu === 'View profile'
        ? { view: <ProfileYoursView onOpenPost={setOpenPost} onEdit={() => setEditing(true)} onBack={backFromProfile} empty={prodEmpty} /> }
      : menu
        ? {
            view: (
              <MessageView
                title={`${menu} is not built yet.`}
                body="The dropdown row is real and this destination has frames in Figma. It has not been assembled from the kit yet."
              />
            ),
          }
        : undefined;

  /* ROOMS, OPEN (owner's draft, 2026-12-23). On `?empty` you are in none yet
     (`roomsStore`), but what others are holding is there. */
  const roomsOpen = nav === 2;
  const roomsScreen: Screen | undefined = roomsOpen ? (roomsShut ? { view: <RoomsShut s={roomsShut} /> } : roomsScreenFor(place)) : undefined;

  const screen = messagesScreen ?? postScreen ?? profileScreen ?? menuScreen ?? roomsScreen ?? SCREENS[railLabel];
  const unbuilt =
    menu || openPost || openProfile || messages ? undefined : MATCH_PAGES[railLabel];

  // Two screens own their whole column, including the absence of an aside, so
  // they are rendered outside the `main` wrapper: Suggested because `911:4246`
  // drops the right column entirely, Explore because `1019:8691` spans both and
  // draws its own. Everything else gets the shared 424 `main`.
  // The profile and messages frames are the two that widen the container to
  // 1200 and drop the rail.
  const wide =
    messages ||
    (roomsOpen && !roomsShut && !menu && !openPost && place.at === 'room') ||
    (menu === 'View profile' && !openPost) ||
    (openProfile !== null && openPost === null);
  const bare =
    wide ||
    (!menu && !openPost && (railLabel === 'Suggested' || railLabel === 'Explore'));

  const leave = () => {
    // Shuts the demo door: the next visit asks for the password and
    // walks the KYC again (owner, 2026-12-17).
    forgetDemo();
    navigate('/');
  };
  if (standing.suspended) return <Suspended s={standing.suspended} onLogout={leave} />;

  return (
    /* `InviteProvider` WRAPS THE WHOLE PAGE, because INVITE is in six places
       — the header pill, four `InviteCard`s and the plus on the matches bar —
       and the modal is mounted once by the provider rather than six times or
       threaded through every aside. See `app/inviteModal`. */
    <InviteProvider>
    <PersonLinkContext.Provider value={showProfile}>
    <PersonPeekContext.Provider value={peek}>
    <DisavowContext.Provider value={disavow}>
    <BlockContext.Provider value={block}>
    <BarredContext.Provider value={barredBy}>
    <FollowContext.Provider value={follow}>
    <AppGoContext.Provider value={appGo}>
    <AvatarDotContext.Provider value={dotFor}>
    <ReplyContext.Provider value={replyCtx}>
    <RoomsGoContext.Provider value={goRoom}>
    <ViewerHandleContext.Provider value={PROFILE_MINE.handle}>
    <AppShell
      /* NO SECTION IS LIT OFF THE THREE SECTIONS. Profiles, messages and the
         Profile Menu's pages (settings, synth, notifications, support)
         belong to none of FEED, MATCHES or ROOMS, so the header shows
         none selected there. `nav` itself is kept, so the rail underneath
         still comes back where it was. A post stays lit: it opens from a
         section's feed and Back returns to it. */
      nav={menu || messages || openProfile ? -1 : nav}
      rail={rail}
      onNav={(i) => guarded(() => {
        setNav(i);
        setRail(0);
        if (i === 2) goRoom({ at: 'row', row: 'Rooms' });
        exploreQuery.set('');
        closeOverlays();
      })}
      railCounts={roomsOpen ? { Invites: waitingInvites } : undefined}
      onRail={(i) => {
        if (roomsOpen) goRoom({ at: 'row', row: railItems[i] as 'Rooms' });
        setRail(i);
        exploreQuery.set('');
        closeOverlays();
      }}
      /**
       * `Logout` is the one row of `Profile Menu` 1128:13310 that is not a
       * destination inside the app, so it does not become a `menu` value: it
       * leaves. `/` is the landing, which is where a signed-out visitor
       * belongs. NOT `/prototype/onboarding` — that route mounts `KYCFlow`,
       * which is identity verification for a NEW account, so sending someone
       * there on the way out would start them signing up again.
       *
       * There is no session on this surface, so nothing is cleared. When there
       * is one, it is cleared here, before the navigate.
       */
      onMenu={(label) => {
        fromMessages.current = false;
        if (label === 'Logout') {
          setLoggingOut(true);
          return;
        }
        guarded(() => {
          if (label === 'View profile') leaveMark();
          else trail.current = [];
          closeOverlays();
          setMenu(label);
        });
      }}
      /* The bell opens the notifications page. It used to open
         `settings / notifications` 1323:51522, because that was the only
         notification surface the file drew; the rail's last row still goes
         there, which is where it belongs — one is the list, the other is what
         reaches the list at all. */
      onBell={() => guarded(() => {
        closeOverlays();
        setMenu('Notifications');
      })}
      onChat={() => guarded(() => {
        closeOverlays();
        setMessageTo(null);
        setMessages(true);
      })}
      aside={screen?.aside}
      dashboard={screen === SCREENS.Insights}
      /* The six `settings / *` frames place `Sidebar` Type=settings where the
         feed places Type=feed, so the settings surface brings its own rail
         rather than leaving whichever match or feed rail was last open. */
      railSlot={
        menu === 'Settings' ? (
          <SettingsRail
            tab={settingsTab}
            onTab={(t) => t !== settingsTab && guarded(() => {
              fromMessages.current = false;
              setSettingsTab(t);
            })}
          />
        ) : menu === 'Synth' ? (
          <SynthRail tab={synthTab} onTab={setSynthTab} />
        ) : menu === 'Notifications' ? (
          <NotificationsRail
            filter={notifications.filter}
            onFilter={notifications.setFilter}
            items={notifications.items}
          />
        ) : /* The one rail slot in the app that is not a `Sidebar`. Complaints
               are seven focused tasks, not seven destinations, so they sit in a
               panel and open a modal rather than swapping this column. */
          menu === 'Support' ? (
            <SupportComplaints
              onSent={(what, said) => fileTicket(said, 'You’ll get the reply at your sign-in address.', `${what}, just now`)}
            />
          ) : undefined
      }
      wide={wide}
      /**
       * SUPPORT ONLY, FOR NOW.
       *
       * `Ask Relethe` is built to float over every screen and the shell still
       * takes it as a slot for that reason — nothing about the panel changed.
       * What changed is where it is MOUNTED: a help bubble sitting over the
       * feed, the matches list and every settings tab reads as a product-wide
       * commitment the demo is not making yet, and it competes with the one
       * surface that is actually about getting help. So the slot is filled on
       * `Support` and left empty everywhere else.
       *
       * Widening it later is one condition here, not a rebuild.
       */
      assistant={
        menu !== 'Support' ? undefined : (
        <Assistant
          mode={assistant}
          onOpen={() => setAssistant('ask')}
          onClose={() => setAssistant(null)}
          onFileTicket={(text) =>
            fileTicket(text, 'Handed over by the assistant. Someone will read it and reply to your sign-in address.', 'Ask Relethe, just now')
          }
        />
        )
      }
    >
      {bare ? (
        screen.view
      ) : (
        /* A page that fills the window (`data-fill`, Synth's chat)
           stays put while a taller aside scrolls past it. */
        <main className="flex min-w-0 flex-col gap-[20px] has-[[data-fill]]:sticky has-[[data-fill]]:top-[84px] has-[[data-fill]]:self-start">
          {screen ? (
            screen.view
          ) : unbuilt ? (
            <UnbuiltView title={railLabel} node={unbuilt.node} what={unbuilt.what} />
          ) : nav === 2 && !menu ? (
            <RoomsComingSoon row={railLabel as RoomRow} onStart={() => setCreatingRoom(true)} />
          ) : (
            <MessageView
              title={`${railLabel} is not built yet.`}
              body="The rail is real and this row has a frame in Figma. It has not been assembled from the kit yet."
            />
          )}
        </main>
      )}
    </AppShell>
    {/* `profile / setting` 1258:23425 — a modal over `profile / yours`, so it
        is mounted BESIDE the shell rather than inside the main column. It
        portals to the body anyway; placing it here keeps the shell's own
        children to the page the modal is covering. */}
    <DiscardDialog guard={unsaved} />
    {loggingOut && (
      <ConfirmDialog
        open
        title="Log out?"
        body="You’ll need your password to come back in."
        action="LOG OUT"
        onConfirm={leave}
        onCancel={() => setLoggingOut(false)}
      />
    )}
    {passing && profile && (
      <PassDialog
        name={profile.name}
        onConfirm={() => {
          setPassing(false);
          decide();
        }}
        onCancel={() => setPassing(false)}
      />
    )}
    {editing && <EditProfileModal onClose={() => setEditing(false)} />}
    {upgrading && <ActivatePlus />}
    <Warning />
    {creatingRoom && <CreateRoomModal onClose={() => setCreatingRoom(false)} />}
    </ViewerHandleContext.Provider>
    <RoomModals />
    <OpenHouseWidget beside={menu === 'Support' ? 60 : 0} away={menu === 'Support' && assistant !== null} />
    </RoomsGoContext.Provider>
    </ReplyContext.Provider>
    </AvatarDotContext.Provider>
    </AppGoContext.Provider>
    </FollowContext.Provider>
    </BarredContext.Provider>
    </BlockContext.Provider>
    </DisavowContext.Provider>
    </PersonPeekContext.Provider>
    </PersonLinkContext.Provider>
    </InviteProvider>
  );
}
