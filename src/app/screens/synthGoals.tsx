import { useContext, useState } from 'react';
import { AppGoContext, ConfirmDialog, Icon, BODY_4A, BODY_4B, BODY_5A, BODY_6, TITLE_2, TITLE_5, blueUpdateToast, } from '../ds';
import { CircleLock02Icon, Delete02Icon, Edit02Icon, PlusSignIcon, ViewIcon } from '../../assets/system-icons';
import {
  BarButton, CARD, DroppedOpen, EmptyPanel, GoalRow, PanelBar, RULE, RowButton, VisibilityBar,
} from './synthKit';
import { CountNob } from '../ds';
import {
  GOALS, GOAL_DETAILS, GOAL_OPTION_OF, type Goal, type SignalPart,
} from './synthGoalsData';
import { GoalsEditModal } from './goalsEditModal';
import { goalTags, insights, objectives } from './synthStore';

/**
 * SYNTH / GOALS — `synthesizer / goals` 1449:32091.
 *
 *     main           1449:32105   424 x 1245
 *       goals        1449:32169   642
 *       objectives   1458:71141   587   at y=658, so a 16 gap
 *     right-sidebar  1449:32227   320 x 380   one `task-rows`, "Synthesized"
 *
 * TWO CARDS THAT LOOK THE SAME AND ARE NOT. `Your goals` is a list you can
 * open one row of; `Objectives` is a list with an add panel above it. Both
 * use `dropped-open` 1475:79430 — a `surface/primary/subtle` panel with a
 * WHITE top rule over its button row — so that is a component here rather
 * than two near-identical blocks.
 *
 * THE PANEL BAR IS `py-14`, NOT `p-16`. 14 + 20 + 14 = 48, where the
 * synth's and the settings' bars are 52. The action is a `Button` at
 * `px-12 py-4` on `surface/primary/subtle`, which is 24 tall, so the extra
 * four pixels of a 16 padding would push the bar past what the frame states.
 */

/* EVERY STROKE ON THIS PAGE IS INSET, and the frame is unambiguous about it:
   the card is 424 and so is every child, the panel bar is 52 and its content
   is 52, each goal row's stated height equals its own padding and content.
   A border anywhere in the chain adds a pixel the frame does not have, and
   they compound — the card came out 656 against 642 with four of them. */
// -------------------------------------------------------------------- main

/**
 * The rows the page shows for a saved pick. A pick with a written row in
 * `GOALS` shows that row; a pick without one shows its label with no tags
 * and no question, because neither has been written for the other nine
 * goals and inventing them would be copy nobody wrote.
 */
function rowsFor(saved: string[]): Goal[] {
  return saved.map(
    (label) =>
      GOALS.find((g) => GOAL_OPTION_OF[g.title] === label) ??
      GOAL_DETAILS.find((g) => g.title === label) ?? { title: label, tags: [], prompt: '' },
  );
}

export function GoalsView({ empty = false }: { empty?: boolean }) {
  /* Goal 1 opens on arrival, which is the state the frame draws. */
  const [openGoal, setOpenGoal] = useState<string | null>(GOALS[0].title);
  const [adding, setAdding] = useState(true);
  const [tab, setTab] = useState<'Active' | 'Archived'>('Active');
  /* What is saved, as `GOAL_OPTIONS` labels. A new user starts with none. */
  const [saved, setSaved] = useState<string[]>(() => (empty ? [] : GOALS.map((g) => GOAL_OPTION_OF[g.title])));
  const [editing, setEditing] = useState(false);
  const edited = goalTags.use();
  const goals = rowsFor(saved).map((g) => (edited[g.title] ? { ...g, tags: edited[g.title] } : g));
  const list = objectives.use();
  const [draft, setDraft] = useState('');
  /* The objective being rewritten, by its text, and the words so far. */
  const [rewriting, setRewriting] = useState<{ was: string; now: string } | null>(null);
  const [deleting, setDeleting] = useState<null | { kind: 'goal' | 'objective'; what: string }>(null);

  const modal = editing && (
    <GoalsEditModal saved={saved} onSave={setSaved} onClose={() => setEditing(false)} />
  );
  /* THE COHORT WILL MOVE: goals and objectives are what the weekly five are
     drawn from, so losing one changes who you meet. */
  const ask = deleting && (
    <ConfirmDialog
      open
      tone="danger"
      title={`Delete this ${deleting.kind}?`}
      body={
        deleting.kind === 'goal'
          ? `“${deleting.what}” stops shaping who you meet, and your cohort will move the next time it’s drawn.`
          : 'It comes off your profile, and your cohort will move the next time it’s drawn.'
      }
      action="DELETE"
      onConfirm={() => {
        const { kind, what } = deleting;
        if (kind === 'goal') setSaved((s) => s.filter((l) => l !== what && l !== GOAL_OPTION_OF[what]));
        else objectives.set((o) => o.filter((x) => x !== what));
        setDeleting(null);
      }}
      onCancel={() => setDeleting(null)}
    />
  );

  /* PRODUCTION, a user with no goals. Copy is `Empty States: Copy Spec`,
     verbatim. SET YOUR GOALS opens `synthesizer / goals / edit` 1475:77739. */
  if (goals.length === 0) {
    return (
      <>
        <EmptyPanel
          title="Your goals"
          headline="No goals set"
          line="Pick up to three anchors so matching knows what you're here for."
          action="Set your goals"
          onAction={() => setEditing(true)}
        />
        {modal}
      </>
    );
  }

  return (
    <div className="flex w-full flex-col gap-[16px]">
      {modal}
      {ask}
      <div className={CARD} data-node="1449:32169">
        <PanelBar title="Your goals" action={<BarButton onClick={() => setEditing(true)}>Edit</BarButton>} />
        {/* 356 + 91 + 90 + 52 = 589 inside a stated 590, so the stack's own
            rule is real too. */}
        <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)]">
          {goals.map((g, i) => (
            <GoalRow
              key={g.title}
              goal={g}
              n={i + 1}
              open={openGoal === g.title}
              onToggle={() => setOpenGoal(openGoal === g.title ? null : g.title)}
              onDelete={() => setDeleting({ kind: 'goal', what: g.title })}
              onSave={(tags) => {
                const before = goalTags.get();
                goalTags.set((t) => ({ ...t, [g.title]: tags }));
                setOpenGoal(null);
                blueUpdateToast('Saved.', { undo: () => goalTags.set(before) });
              }}
              last={i === goals.length - 1}
            />
          ))}
          <VisibilityBar
            glyph={CircleLock02Icon}
            label="Private"
            hint="Nobody sees your private goals."
          />
        </div>
      </div>

      <div className={CARD} data-node="1458:71141">
        <PanelBar
          title="Objectives"
          action={
            <>
              {/* The counts are part of the segment, not badges beside it:
                  ACTIVE carries a yellow `Nob` and ARCHIVED a plain number,
                  so the one you are not looking at still says how much is
                  behind it. */}
              <span className="flex shrink-0 items-center gap-[8px] rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-subtle)] p-[2px]">
                {(['Active', 'Archived'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={
                      'flex items-center gap-[4px] rounded-[var(--border-radius-round)] px-[8px] py-[2px] ' +
                      'uppercase ' + TITLE_5 + ' ' +
                      (tab === t
                        ? 'bg-[var(--surface-neutral-default)] text-[var(--text-default-heading)]'
                        : 'text-[var(--text-default-placeholder)]')
                    }
                  >
                    {t}
                    <CountNob tone={t === 'Active' ? 'secondary' : 'empty'}>
                      {t === 'Active' ? list.length : 0}
                    </CountNob>
                  </button>
                ))}
              </span>
              <BarButton glyph={PlusSignIcon} onClick={() => setAdding(true)}>Add</BarButton>
            </>
          }
        />
        {/* The same `goals-stack` wrapper the card above has, and it carries
            the same real bottom rule: 482 + 52 = 534 inside a stated 535. */}
        <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)]">
        {adding && (
          <div className="flex w-full flex-col items-start border-b border-[var(--border-neutral-default)] p-[16px]">
            <DroppedOpen
              confirm="Add objective"
              onCancel={() => {
                setDraft('');
                setAdding(false);
              }}
              onConfirm={() => {
                const o = draft.trim();
                if (!o) return;
                objectives.set((os) => (os.includes(o) ? os : [o, ...os]));
                setTab('Active');
                setDraft('');
              }}
            >
              <p className={'w-full text-[var(--text-default-caption)] ' + BODY_4A}>
                A benchmark you could hold yourself to, and would not mind a stranger reading.
              </p>
              <textarea
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.currentTarget.value)}
                placeholder="Start typing..."
                aria-label="New objective"
                className={
                  'w-full resize-none rounded-[8px] bg-[var(--surface-neutral-default)] px-[16px] py-[12px] ' +
                  'text-[var(--text-default-body)] outline-none ' +
                  'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
                }
              />
            </DroppedOpen>
          </div>
        )}
        {/* `Container` 1458:71165 — 184: `px-8 py-16` around three `obj-row`
            at a 10 gap. Each row is `p-8` and sizes to its text, so a
            two-line objective is 48 and a one-line one is 36. The text is
            Body 4B — 14 on a SIXTEEN line, which is what makes two lines 32
            rather than the 40 Body 4A would give. */}
        <div className="flex w-full flex-col items-start gap-[10px] px-[8px] py-[16px]">
          {tab === 'Archived' ? (
            <p className={'w-full p-[8px] text-[var(--text-default-placeholder)] ' + BODY_4B}>
              Nothing archived. An objective you finish moves here.
            </p>
          ) : list.length === 0 ? (
            <p className={'w-full p-[8px] text-[var(--text-default-placeholder)] ' + BODY_4B}>
              No objectives yet. Add one above.
            </p>
          ) : null}
          {tab === 'Active' && list.map((o) => rewriting?.was === o ? (
            <div key={o} className="w-full px-[8px]">
              <DroppedOpen
                confirm="Save changes"
                onCancel={() => setRewriting(null)}
                onConfirm={() => {
                  const now = rewriting.now.trim();
                  if (now) objectives.set((os) => os.map((x) => (x === o ? now : x)));
                  setRewriting(null);
                }}
              >
                <textarea
                  rows={3}
                  autoFocus
                  value={rewriting.now}
                  onChange={(e) => setRewriting({ was: o, now: e.currentTarget.value })}
                  aria-label="Edit objective"
                  className={
                    'w-full resize-none rounded-[8px] bg-[var(--surface-neutral-default)] px-[16px] py-[12px] ' +
                    'text-[var(--text-default-body)] outline-none ' + BODY_4A
                  }
                />
              </DroppedOpen>
            </div>
          ) : (
            <div key={o} className="flex w-full items-start gap-[8px] rounded-[8px] p-[8px]">
              <span aria-hidden className="mt-[5px] size-[6px] shrink-0 rounded-full bg-[var(--icons-primary-default)]" />
              <span className={'min-w-0 flex-1 text-[var(--text-default-body)] ' + BODY_4B}>{o}</span>
              <span className="flex shrink-0 items-center gap-[10px]">
                <RowButton glyph={Edit02Icon} label="Edit objective" onClick={() => setRewriting({ was: o, now: o })} />
                <RowButton glyph={Delete02Icon} label="Delete objective" tone="danger" onClick={() => setDeleting({ kind: 'objective', what: o })} />
              </span>
            </div>
          ))}
        </div>
        <VisibilityBar glyph={ViewIcon} label="Shown on profile" hint="Others can see these." />
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------ right column

/** One line of a Synthesized insight: text runs and `Badge Text` pills, the
 *  same shape the synth log uses. */
function Insight({ parts }: { parts: SignalPart[] }) {
  return (
    <div className="flex w-full flex-wrap content-center items-center gap-[10px] rounded-[8px] bg-[var(--surface-success-subtle)] p-[8px]">
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i} className={'whitespace-pre text-[var(--text-default-subtle)] ' + BODY_4A}>
            {part.trim()}
          </span>
        ) : (
          <span
            key={i}
            className={
              'inline-flex shrink-0 items-center rounded-[var(--border-radius-md)] ' +
              'bg-[var(--surface-success-on-color-hover)] px-[8px] py-[4px] ' +
              'text-[var(--text-default-heading)] ' + BODY_5A
            }
          >
            {part.tag}
          </span>
        ),
      )}
    </div>
  );
}

/** An insight as one plain sentence, which is what an objective is. */
const asText = (parts: SignalPart[]) =>
  parts
    .map((p) => (typeof p === 'string' ? p : p.tag))
    .join('')
    .trim()
    .replace(/^Wants to m/, 'M')
    .replace(/\.?$/, '.');

export function GoalsAside() {
  const go = useContext(AppGoContext);
  const waiting = insights.use();
  return (
    <aside className="flex w-full max-w-[320px] flex-col gap-[16px] max-[1000px]:max-w-none">
      <div
        className="flex w-full flex-col items-start overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]"
        data-node="1449:32228"
      >
        <div className={'flex h-[52px] w-full items-center justify-between px-[16px] ' + RULE}>
          <p className={'min-w-0 truncate text-[var(--text-default-heading)] ' + TITLE_2}>Synthesized</p>
          <span
            className={
              'shrink-0 rounded-[var(--border-radius-round)] bg-[var(--surface-neutral-default-hover)] ' +
              'px-[6px] py-[2px] text-[var(--text-default-placeholder)] ' + BODY_5A
            }
          >
            {waiting.length ? `${waiting.length} new` : 'All read'}
          </span>
        </div>
        {waiting.length === 0 && (
          <p className={'w-full p-[16px] text-[var(--text-default-placeholder)] ' + BODY_4A}>
            Nothing waiting. Your next session adds more.
          </p>
        )}
        {waiting.map((s, i) => (
          <div
            key={i}
            className={'flex w-full flex-col items-start gap-[10px] p-[16px] ' + RULE}
            data-node="1449:32235"
          >
            <div className="flex w-full items-center justify-between">
              <span className={'flex h-[16px] min-w-0 flex-1 items-center text-[var(--text-default-caption)] text-[12px] font-normal leading-[16px]'}>
                From&nbsp;
                <span className="text-[var(--text-default-heading)]">{s.session}</span>
                &nbsp;session.
              </span>
              <button
                type="button"
                onClick={() => go?.('signal-log')}
                className="flex shrink-0 items-center gap-[4px] text-[var(--text-default-caption)]"
              >
                <span className={BODY_6}>View source</span>
                <Icon as={ViewIcon} size={16} />
              </button>
            </div>
            <Insight parts={s.parts} />
            {/* `py-4` on the action row, not a padded bar: the two are
                `Button Text`, the kit's bare action, so the row is the text's
                own line box plus four. */}
            <div className="flex w-full items-center justify-between py-[4px]">
              <button
                type="button"
                onClick={() => {
                  insights.set(waiting.filter((x) => x !== s));
                  blueUpdateToast('Dismissed.', { undo: () => insights.set(waiting) });
                }}
                className={'text-[var(--text-error-default-hover)] ' + BODY_5A}
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => {
                  const o = asText(s.parts);
                  const before = objectives.get();
                  objectives.set((os) => [o, ...os.filter((x) => x !== o)]);
                  insights.set(waiting.filter((x) => x !== s));
                  blueUpdateToast('Added to your objectives.', { undo: () => {
                    objectives.set(before);
                    insights.set(waiting);
                  } });
                }}
                className={'text-[var(--text-default-heading)] ' + BODY_5A}
              >
                Add to objectives
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
