import '../styles/app.css';
import { BODY_5A, CompactIcon, DotField, EmptyState, Progress } from './ds';
import { Notification01Icon } from '../assets/system-icons';
import { BlastOff, Labyrinth, VortexLoop, NothingSent, ChooChoo, ChooPaused, Gavel, Bin, ClawHat, Handset, InProgress, InviteSent, InviteSomeone, NothingHere, PremiumActivated, ComingSoon, Magnifier, Orbit, PeekingCat, NoUpcoming, SuccessFlutter, UpcomingDate } from '../assets/spot-illustrations';

/**
 * The three empty / error states, side by side so the animations can be
 * compared rather than described.
 *
 * A REVIEW SURFACE, not a product page. It goes at Phase 6 with the other
 * `/prototype/*` routes, once these are placed on the real screens.
 */
export default function FeedbackStatesPage() {
  return (
    <div className="app-root min-h-screen bg-[var(--surface-page-beta)] p-[24px]">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-[24px]">
        {/* THE THREE LOADERS (ds/Loaders.tsx), each where it belongs. */}
        <div className="grid gap-[24px] sm:grid-cols-3">
          {[
            { what: 'Pages, lists and search results', art: <DotField /> },
            {
              what: 'Uploads and imports, size known or not',
              art: (
                <div className="flex w-full flex-col gap-[24px]">
                  <Progress label="Uploading photo" value={65} />
                  <Progress label="Importing contacts" value={null} />
                </div>
              ),
            },
            { what: 'A row whose switch is saving', art: <CompactIcon glyph={Notification01Icon} busy /> },
          ].map((l) => (
            <div key={l.what} className="flex flex-col items-center gap-[24px] rounded-[16px] bg-[var(--surface-neutral-default)] p-[24px]">
              <div className="flex min-h-[104px] w-full items-center justify-center">{l.art}</div>
              <p className={'text-center text-[var(--text-default-caption)] ' + BODY_5A}>{l.what}</p>
            </div>
          ))}
        </div>

        {/* NEW — the choo-choo, #4 in the copy spec's build order, which
            replaced the departing envelope. The spec has no copy row for it,
            so the card borrows the Invite modal's own sent-state text. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <ChooChoo size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            On its way
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            The karma lands when they sign up, and you can watch for it under Invited.
          </p>
        </div>

        {/* labyrinth: two people finding each other. First step of sign-up. */}
        <div className="grid gap-[24px] sm:grid-cols-2">
          <div className="flex justify-center rounded-[16px] bg-[var(--surface-neutral-default)] py-[56px]">
            <Labyrinth size={260} />
          </div>
          <div className="flex justify-center rounded-[16px] bg-[var(--surface-primary-default)] py-[56px]">
            <Labyrinth size={260} surface="blue" />
          </div>
        </div>

        {/* CHOO-PAUSED. Runs once, brakes hard and stays. Reload to see it again. */}
        <div data-bleed className="flex flex-col items-center overflow-hidden rounded-[16px] bg-[var(--surface-primary-default)] px-[32px] py-[56px] text-center">
          <ChooPaused size={180} surface="blue" bleed />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-neutral-heading)]">
            Matching is on pause.
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-neutral-heading)]">
            To start getting matches, your profile needs to be complete.
          </p>
        </div>

        {/* invite-sent: the invite modal's sent state. Live in the modal. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <InviteSent size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            On its way
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            The karma lands when they sign up, and you can watch for it under Invited.
          </p>
        </div>

        {/* invite-someone: atop the invite form. Live in the modal. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <InviteSomeone size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Invite someone
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Atop the invite form. invite-sent above is the sent state.
          </p>
        </div>

        {/* The carrier bird, #3, which replaced the sealed envelope. Placed on
            Invited and Notifications; kept here so the set can be compared. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <NothingSent size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            You haven't invited anyone
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Bring in someone you'd vouch for. You earn karma when they take their first meeting.
          </p>
        </div>

        {/* The brand in motion, on both grounds it is placed on. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <VortexLoop size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Meet people worth meeting.
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            The brand mark in motion. The website places it on blue.
          </p>
        </div>

        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-primary-default)] px-[32px] py-[56px] text-center">
          <VortexLoop size={180} surface="blue" />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-neutral-heading)]">
            How healthy is your network?
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-neutral-heading)]">
            The same mark on blue. Closing section of the website.
          </p>
        </div>

        {/* The engine at work, #2. Placed on its four surfaces 14 Dec; kept
            here so the set can be compared. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Orbit size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Your first edition is on its way
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Each day brings a short, finite set of posts. Yours starts once you've told us a little about you.
          </p>
        </div>

        {/* 1 — nothing here yet. The example from the Saved mock. */}
        <div className="rounded-[16px] bg-[var(--surface-neutral-default)]">
          <EmptyState
            kind="empty"
            title="Nothing saved yet."
            body="Everything you save is kept here. Look around and save what’s worth coming back to."
            action="LOOK AROUND"
          />
        </div>

        {/* 2 — their end. */}
        <div className="rounded-[16px] bg-[var(--surface-neutral-default)]">
          <EmptyState kind="client" action="TRY AGAIN" />
        </div>

        {/* 3 — our end. No action: there is nothing for them to do, and a
            button that cannot help is worse than no button. */}
        <div className="rounded-[16px] bg-[var(--surface-neutral-default)]">
          <EmptyState kind="server" />
        </div>

        {/* 4 — success. The illustration exists; no state component wraps it
            yet, because no screen has asked for one. Shown here on its own so
            it can be reviewed without inventing a surface for it. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <SuccessFlutter size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            That's done.
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            A placeholder line, so the mark can be judged next to type at the size it will run.
          </p>
        </div>

        {/* 5 — nothing here yet, and something is waiting to see whether that
            changes. Shown first of the two, because this is the mark the
            surface is getting and the pen below it is the one it replaced. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <PeekingCat size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            No sessions yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            One deep session tells the engine more than a month of scrolling.
          </p>
        </div>

        {/* no-upcoming (#5): nothing booked, the readout locks to 00:00:00.
            Live on Upcoming behind ?empty. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <NoUpcoming size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            No meetings scheduled
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Meetings land here once a match fits your availability.
          </p>
        </div>

        {/* magnifier (#6): a search that found nothing. Explore's search does
            not filter yet, so this has no live surface. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Magnifier size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Nothing matches that
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Try a broader word, or a person's name.
          </p>
        </div>

        {/* upcoming-date: a meeting is booked and coming, not here yet. A
            twin-bell alarm clock whose hands stop just short of the mark. Not
            the empty state (that is no-upcoming). Copy written on direction,
            14 Dec, and added to the copy spec. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <UpcomingDate size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Almost time
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Your next meeting is coming up. We'll remind you before it starts.
          </p>
        </div>

        {/* handset (#11): Matches, before any. Live on Matches behind ?empty. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Handset size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            You haven't had any matches yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Turn on matching and set your availability. Up to five introductions a week, scheduled for you.
          </p>
        </div>

        {/* nothing-here: your profile, no posts. Live on profile behind ?empty. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <NothingHere size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            You haven't posted yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            A post or two helps your matches know what you think about.
          </p>
        </div>

        {/* premium-activated: the success pop-up after going premium. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <PremiumActivated size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            You're now on premium
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Synth is now fully accessible to you.
          </p>
        </div>

        {/* in-progress: a heavy pot simmers, its lid rocking on the rim and
            letting out two puffs of steam. Work is underway. No surface yet;
            copy written on direction, 14 Dec, and added to the copy spec. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <InProgress size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Working on it
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Something's underway. It'll be ready soon.
          </p>
        </div>

        {/* bin (#9): the delete confirmations. The modals are not built yet;
            copy written on direction, 14 Dec, and added to the copy spec. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Bin size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Delete this for good?
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Once it's gone, it's gone. There's no getting it back.
          </p>
        </div>

        {/* coming-soon (#7): the rocket that sputters and never goes. The
            coming-soon surfaces are not built yet, so it lives here. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <ComingSoon size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Paid plans aren't open yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Everything is free while we build. We'll tell you before anything changes.
          </p>
        </div>

        {/* blast-off: the same rocket, and this time it goes. The end of sign-up. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <BlastOff size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Blast off, Aby!
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Your first contact arrives next week. Until then, the entire space is yours to explore!
          </p>
        </div>

        {/* 6 — nothing written yet: the claw that dips into an upturned hat
            and comes up empty. It replaced the pen in this slot. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <ClawHat size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            No sessions yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            One deep session tells the engine more than a month of scrolling.
          </p>
        </div>

        {/* 7 — a decision landed. Same reason as the monument: no state
            component yet, because no screen has asked for one. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Gavel size={180} />
          <h2 className="type-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Request accepted.
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            A placeholder line, so the mark can be judged next to type at the size it will run.
          </p>
        </div>
      </div>
    </div>
  );
}
