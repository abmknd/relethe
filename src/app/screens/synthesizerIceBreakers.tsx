import { useState } from 'react';
import { Avatar, ConfirmDialog, CountNob, Icon, VerifiedBadge, BODY_4A, BODY_4B, BODY_6, BODY_6B, TITLE_3, TITLE_5, undoToast } from '../ds';
import { FireIcon, PlusSignIcon, ViewIcon } from '../../assets/system-icons';
import { BarButton, CARD, EmptyPanel, GoalRow, PanelBar, VisibilityBar } from './synthesizerKit';
import {
  ICE_BREAKERS, MATCH_PREVIEW, PROMPTS, WRITTEN, type IceBreaker,
} from './synthesizerIceBreakersData';

/**
 * SYNTHESIZER / ICE BREAKERS — `synthesizer / ice breakers` 1510:35903.
 *
 *     main           1510:35917   424 x 698   one `ice-breakers` card
 *     right-sidebar  1510:36078   320 x 506   `profile-preview`
 *
 * THE SAME CARD AS `goals`, which is why the pieces are in `synthesizerKit`
 * rather than written twice. What this frame adds is a header badge, and two
 * EMPTY rows on the end — a dashed number and a placeholder line — so the
 * card shows you the three you have written against the five you may.
 */

/** `written-badge` 1519:30015 — `px-8 py-4` on a radius SIX, which is its own
 *  step and not the kit's `md`. The written count is `text/default/caption`
 *  and the cap is `text/default/heading`, so the number you can still change
 *  is the darker of the two. */
function WrittenBadge({ written, cap }: { written: number; cap: number }) {
  return (
    <span
      className={
        'flex shrink-0 items-center gap-[4px] rounded-[6px] bg-[var(--surface-secondary-subtle)] px-[8px] py-[4px]'
      }
      data-node="1519:30015"
    >
      <span className="flex shrink-0 text-[var(--icons-secondary-default-hover)]">
        <Icon as={FireIcon} size={16} />
      </span>
      <span className={'text-[var(--text-default-caption)] ' + TITLE_5}>{`${written} /`}</span>
      <span className={'text-[var(--text-default-heading)] ' + TITLE_5}>{cap}</span>
    </span>
  );
}

/**
 * `breaker-row-empty` 1519:30302 — a slot you have not filled.
 *
 * `p-16 gap-8` with a DASHED `Nob`: the same 16 round the written rows use,
 * with a 1px dashed `border/neutral/highlight` instead of the blue fill. Its
 * digit hangs at `top:-1` in the file, which is the ring eating a pixel of
 * the line box, so the number is nudged rather than the row being retuned.
 */
function EmptyRow({ n, onClick }: { n: number; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      /* NO RULE ON EITHER EMPTY ROW. The frame puts them at y=490 and y=542
         and the stack ends at 594, so both are a flat 52: the slots you have
         not filled are not separate entries, they are one empty area. */
      className="flex w-full items-center gap-[8px] p-[16px] text-left"
    >
      <CountNob tone="empty">{n}</CountNob>
      <span className={'min-w-0 flex-1 text-[var(--text-default-title)] ' + BODY_4A}>
        Add another ice-breaker
      </span>
      <span className="flex shrink-0 text-[var(--icons-neutral-default)]">
        <Icon as={PlusSignIcon} size={16} />
      </span>
    </button>
  );
}

/**
 * THE PROMPT PICKER — the add flow, `synthesizer / ice breakers / edit`
 * 1526:45868. Not a modal: the frame draws it at the top of the same card,
 * under the bar, and hides ADD while it is open.
 *
 * Measured off the frame's 3x export, in css px:
 *
 *     box       392 x 320, Blue 50 on radius 8, 16 under the bar's rule,
 *               px-20, 16 top and bottom
 *     hint      "1 pick left." Body 6 (12/16 Light) caption, then 12
 *     rows      32 tall on a 12 gap. The PROMPT is a hugging chip: white
 *               behind a 1px DASHED Blue 400 (`border/primary/deep`, read
 *               102,102,247), Blue 600 Body 4B (14/16), px-8 py-8. The ANSWER
 *               fills the rest of the row 6 to its right: white, radius 8,
 *               14/16, the frame's example as its placeholder
 *     footer    20 under the rows. "Select and write your own answers" Body 6
 *               caption; Cancel, a white 32 button, 14/16 heading, px-16,
 *               radius 8
 *
 *     16 + 16 + 12 + (5 x 32 + 4 x 12) + 20 + 32 + 16 = 320  ✓
 *
 * Text sizes were not eyeballed: each string was rendered in Archivo at 12,
 * 13, 14 and 16 and matched to the export's ink width (the chip and field at
 * 14, the hint and footer at 12 Light).
 *
 * Writing an answer and pressing Enter files it as the next numbered row.
 */
function PromptPicker({
  left,
  used,
  onAdd,
  onCancel,
}: {
  left: number;
  /** Prompts already written, which the picker no longer offers. */
  used: string[];
  onAdd: (prompt: string, answer: string) => void;
  onCancel: () => void;
}) {
  const offered = PROMPTS.filter((p) => !used.includes(p.prompt));
  return (
    <div className="w-full p-[16px]">
      <div
        className="flex w-full flex-col items-start gap-[20px] rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle)] px-[20px] py-[16px]"
        data-node="1526:45868"
      >
        <div className="flex w-full flex-col items-start gap-[12px]">
          <p className={'text-[var(--text-default-caption)] ' + BODY_6}>
            {left} {left === 1 ? 'pick' : 'picks'} left.
          </p>
          {offered.map((p) => (
            <form
              key={p.prompt}
              className="flex w-full items-center gap-[6px]"
              onSubmit={(e) => {
                e.preventDefault();
                const field = e.currentTarget.elements.namedItem('answer') as HTMLInputElement | null;
                const answer = field?.value.trim();
                if (answer) onAdd(p.prompt, answer);
              }}
            >
              <span
                className={
                  'shrink-0 whitespace-nowrap rounded-[var(--border-radius-md)] border border-dashed border-[var(--border-primary-deep)] ' +
                  'bg-[var(--surface-neutral-default)] px-[7px] py-[7px] text-[var(--text-default-highlight-blue)] ' + BODY_4B
                }
              >
                {p.prompt}
              </span>
              <input
                name="answer"
                placeholder={p.example}
                aria-label={p.prompt}
                maxLength={140}
                className={
                  'min-w-0 flex-1 rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] px-[8px] py-[8px] ' +
                  'text-[var(--text-default-heading)] outline-none placeholder:text-[var(--text-default-placeholder)] ' + BODY_4B
                }
              />
            </form>
          ))}
        </div>
        <div className="flex w-full items-center justify-between">
          <p className={'text-[var(--text-default-caption)] ' + BODY_6}>Select and write your own answers</p>
          <button
            type="button"
            onClick={onCancel}
            className={
              'shrink-0 rounded-[var(--border-radius-md)] bg-[var(--surface-neutral-default)] px-[16px] py-[8px] ' +
              'text-[var(--text-default-heading)] ' + BODY_4B
            }
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function IceBreakersView({ empty = false }: { empty?: boolean }) {
  /* What is written. A new user starts with none. */
  const [breakers, setBreakers] = useState<IceBreaker[]>(() => (empty ? [] : ICE_BREAKERS));
  /* The last written row opens, which is the state the frame draws. */
  const [open, setOpen] = useState<string | null>(breakers.length ? breakers[breakers.length - 1].title : null);
  const [picking, setPicking] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const left = WRITTEN.cap - breakers.length;

  /* PRODUCTION, nothing written yet. Copy is the spec's, verbatim. ADD AN
     ICE BREAKER opens the picker, `ice breakers / edit` 1526:45868. */
  if (breakers.length === 0 && !picking) {
    return (
      <EmptyPanel
        title="Ice breakers"
        headline="No ice breakers yet"
        line="Add a line or two people can open with when they meet you."
        action="Add an ice breaker"
        onAction={() => setPicking(true)}
      />
    );
  }

  return (
    <div className={CARD} data-node="1510:35957">
      {deleting && (
        <ConfirmDialog
          open
          tone="danger"
          title="Delete this ice breaker?"
          body={`Your answer to “${deleting}” comes off your profile.`}
          action="DELETE"
          onConfirm={() => {
            setBreakers((bs) => bs.filter((b) => b.title !== deleting).map((b, i) => ({ ...b, n: i + 1 })));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
      <PanelBar
        title="Ice breakers"
        action={
          <>
            <WrittenBadge written={breakers.length} cap={WRITTEN.cap} />
            {!picking && left > 0 && (
              <BarButton glyph={PlusSignIcon} onClick={() => setPicking(true)}>Add</BarButton>
            )}
          </>
        }
      />
      {picking && left > 0 && (
        <PromptPicker
          left={left}
          used={breakers.map((b) => b.title)}
          onCancel={() => setPicking(false)}
          onAdd={(prompt, answer) => {
            setBreakers((bs) => [
              ...bs,
              { n: bs.length + 1, title: prompt, tags: [answer], prompt, answer },
            ]);
            if (left <= 1) setPicking(false);
          }}
        />
      )}
      <div className="flex w-full flex-col items-start">
        {breakers.map((b) => (
          <GoalRow
            key={b.title}
            goal={b}
            n={b.n}
            open={open === b.title}
            onToggle={() => setOpen(open === b.title ? null : b.title)}
            onDelete={() => setDeleting(b.title)}
            cap={1}
            onSave={(tags) => {
              /* An ice breaker with no answer is one you are deleting. */
              if (!tags.length) {
                setDeleting(b.title);
                return;
              }
              setBreakers((bs) => bs.map((x) => (x.title === b.title ? { ...x, tags, answer: tags[0] } : x)));
              setOpen(null);
              undoToast('Saved.', () => setBreakers((bs) => bs.map((x) => (x.title === b.title ? b : x))));
            }}
            last={false}
            hint={open === b.title ? `${b.tags.length}/1` : undefined}
            tight={open !== b.title}
          />
        ))}
        {/* The slots left. `last` drops the rule on the final one so the
            footer's own top rule is the only line there. */}
        {Array.from({ length: left }, (_, i) => (
          <EmptyRow key={i} n={breakers.length + i + 1} onClick={() => setPicking(true)} />
        ))}
      </div>
      <VisibilityBar glyph={ViewIcon} label="Shown on profile" hint="Others can see these." />
    </div>
  );
}

// ------------------------------------------------------------ right column

/**
 * `profile-preview` 1515:37611 — 320x506, "What a match sees".
 *
 * The one place in the app that shows your own answers as somebody else gets
 * them, which is why it is a PREVIEW and not another editor: the whole body
 * sits on `surface/primary/subtle` with the answers as white cards, so it
 * reads as a quoted surface rather than part of the page.
 */
export function IceBreakersAside() {
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      <div className={CARD} data-node="1515:37611">
        <PanelBar
          height={56}
          title="What a match sees"
          action={
            <span
              className={
                'flex shrink-0 items-center gap-[4px] rounded-[var(--border-radius-round)] ' +
                'bg-[var(--surface-primary-subtle)] px-[12px] py-[4px] ' +
                'text-[var(--text-default-heading)] ' + TITLE_5
              }
            >
              View
              <Icon as={ViewIcon} size={16} />
            </span>
          }
        />
        {/* `bar-content` 1510:36084 — `px-16 pb-16` and NO top padding, with
            `profile-info` inset to 288. The lavender is a quoted surface, so
            it stops short of the card's own edges. */}
        <div className="flex w-full flex-col items-start px-[16px] pb-[16px]">
         <div className="flex w-full flex-col items-start overflow-hidden rounded-[12px] bg-[var(--surface-primary-subtle)]">
          {/* `user-header` 1511:36902 is stated 81 against 80 of content, so
              this rule is REAL where the card's others are inset. */}
          <div className="flex w-full items-center gap-[8px] border-b border-[var(--border-neutral-default)] p-[20px]">
            <Avatar name={MATCH_PREVIEW.avatar} person={MATCH_PREVIEW.name} size="lg" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-[6px]">
                <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_3}>
                  {MATCH_PREVIEW.name}
                </span>
                <VerifiedBadge label={`${MATCH_PREVIEW.name} is verified`} />
              </span>
              <span className={'truncate text-[var(--text-default-placeholder)] ' + BODY_4A}>
                {MATCH_PREVIEW.handle}
              </span>
            </span>
          </div>
          <div className="flex w-full flex-col items-start gap-[16px] p-[16px]">
            {ICE_BREAKERS.map((b) => (
              <div key={b.title} className="flex w-full flex-col items-start gap-[8px]">
                <span className={'w-full uppercase text-[var(--text-default-placeholder)] ' + BODY_6B}>
                  {b.title}
                </span>
                <p
                  className={
                    'w-full rounded-[8px] bg-[var(--surface-neutral-default)] px-[12px] py-[6px] ' +
                    'text-[var(--text-default-heading)] ' + BODY_4A
                  }
                >
                  {b.answer}
                </p>
              </div>
            ))}
          </div>
         </div>
        </div>
      </div>
    </aside>
  );
}
