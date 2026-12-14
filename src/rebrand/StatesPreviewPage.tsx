import { useState } from 'react';
import './rebrand.css';
import { EmptyState } from './ds';
import { Envelope, EnvelopeSent, Gavel, Orbit, PeekingCat, Pen, SuccessMonument } from '../assets/spot-illustrations';

/**
 * The three empty / error states, side by side so the animations can be
 * compared rather than described.
 *
 * A REVIEW SURFACE, not a product page. It goes at Phase 6 with the other
 * `/rebrand/*` routes, once these are placed on the real screens.
 */
export default function StatesPreviewPage() {
  /* #4 ends on an empty canvas and never comes back, so its card needs a way
     to watch it again. A new key remounts the host, which restarts its
     clock. Review surface only: in the product it plays once. */
  const [sentRun, setSentRun] = useState(0);
  return (
    <div className="rebrand-root min-h-screen bg-[var(--surface-page-beta)] p-[24px]">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-[24px]">
        {/* NEW — the envelope leaving, #4 in the copy spec's build order. The
            spec has no copy row for it, so the card borrows the Invite modal's
            own sent-state text, which is what a departing envelope says. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <EnvelopeSent key={sentRun} size={180} />
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            On its way
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            The karma lands when they sign up, and you can watch for it under Invited.
          </p>
          <button
            type="button"
            onClick={() => setSentRun((n) => n + 1)}
            className="mt-[20px] text-[13px] uppercase tracking-[0.04em] text-[var(--text-default-highlight-blue)]"
          >
            Replay
          </button>
        </div>

        {/* The sealed envelope arriving, #3. Placed on Invited and
            Notifications 14 Dec; kept here so the pair can be compared. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Envelope size={180} />
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            You haven't invited anyone
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Bring in someone you'd vouch for. You earn karma when they take their first meeting.
          </p>
        </div>

        {/* The engine at work, #2. Placed on its four surfaces 14 Dec; kept
            here so the set can be compared. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Orbit size={180} />
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            Your first edition is on its way
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            Each day brings a short, finite set of posts. Yours starts once you've told us a little about you.
          </p>
        </div>

        {/* 1 — nothing here yet. The example from the Bookmarks mock. */}
        <div className="rounded-[16px] bg-[var(--surface-neutral-default)]">
          <EmptyState
            kind="empty"
            title="No bookmarks yet."
            body="All your bookmarks will be saved here... Soon as you look around and save stuff worth saving."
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
          <SuccessMonument size={180} />
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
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
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
            No sessions yet
          </h2>
          <p className="mt-[12px] max-w-[42ch] text-[16px] leading-[20px] text-[var(--text-default-caption)]">
            One deep session tells the engine more than a month of scrolling.
          </p>
        </div>

        {/* 6 — the pen, kept on the page rather than deleted. It is tenth in
            the build order now, not first, and it still has to be reviewable
            next to the mark that overtook it. */}
        <div className="flex flex-col items-center rounded-[16px] bg-[var(--surface-neutral-default)] px-[32px] py-[56px] text-center">
          <Pen size={180} />
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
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
          <h2 className="rebrand-display mt-[16px] text-[30px] leading-[110%] text-[var(--text-default-heading)]">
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
