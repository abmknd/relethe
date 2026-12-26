import { useState } from 'react';
import {
  BadgeText, Button, ButtonText, Icon,
  BODY_4A, BODY_6B, TITLE_1, TITLE_2, blueUpdateToast,
} from '../ds';
import { PanelBar } from './synthKit';
import { CardModal, LeavePlusDialog, type Card } from './planDialogs';
import { downloadText } from './downloadText';
import {
  BASIC_INCLUDES, FEATURES, PAYMENTS, PLAN, PLANS, type Feature,
} from './subscriptionData';

/**
 * SUBSCRIPTION — `synthesizer / subscription` 1545:51381.
 *
 * The one synth page with NO RIGHT COLUMN. Like `settings / availability`
 * 1313:44097 it takes the full 764 the shell gives a two-column grid, and for
 * the same reason: there is nothing to recommend beside a page about what you
 * are already paying for.
 *
 * THREE CARDS AT A 16 GAP, not the grid's 20:
 *
 *     your plan         232   a Blue 50 bar, then the plan and the card on file
 *     plans             714   two 358 plan cards at a 16 gap
 *     billing history   321   a 60 bar, then five 52 rows
 *
 * AND THEY CARRY NO RING. Every other card in the synth kit draws a 1px
 * `border/neutral/default` inset; these three are plain white on the page's
 * Grey 50 with a 16 radius. Measured at three heights down the left edge
 * and there is no hairline at any of them, so the local `CARD` here is the
 * kit's without its shadow rather than an import of it.
 *
 * ONE IDEA RUNS THROUGH THE WHOLE PAGE: on a tinted block, the quiet surface
 * is the one a step LIGHTER. White sits on Blue 50 (the FREE badge, the annual
 * flag, SWITCH TO BASIC), Blue 50 sits on Blue 600 (the CURRENT badge, the
 * CURRENT PLAN button), and the ink stays Blue 600 throughout. That is why
 * `Button` gained `on-color` and `BadgeText` gained `on-color`: the page needs
 * the inversion in two components, and inverting it by hand at five call sites
 * is how two of them end up a shade apart.
 */

/** White, radius 16, no ring. See the note above. */
const CARD = 'flex w-full flex-col items-start overflow-hidden rounded-[16px] bg-[var(--surface-neutral-default)]';

/** A blue phrase inside a sentence — `Cancel`, `switch`, `UPDATE`, `Receipt`.
 *  `ButtonText` is the kit's own label-only action and this is that at the
 *  sizes the frame sets, so it is placed rather than re-drawn. */
function Link({ children, size = BODY_6B, onClick }: { children: string; size?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={'inline text-[var(--text-primary-default)] hover:underline ' + size}
    >
      {children}
    </button>
  );
}

// ------------------------------------------------------------------ your plan

/**
 * `your-plan` 1545:51382 — 232: a 52 bar in Blue 50, then a `p-16` body
 * holding a 412 box beside a 288 column at a 32 gap.
 */
function YourPlan({ ending, onAsk, onKeep }: {
  /** Plus is on its last month: cancelled, or on its way to Basic. */
  ending: boolean;
  onAsk: (kind: 'cancel' | 'switch') => void;
  onKeep: () => void;
}) {
  const [card, setCard] = useState<Card>(PLAN.card);
  const [updating, setUpdating] = useState(false);
  return (
    <section className={CARD} data-node="1545:51382">
      {updating && (
        <CardModal
          onSave={(c) => {
            setCard(c);
            setUpdating(false);
            blueUpdateToast('Your card is updated.', { undo: () => setCard(card) });
          }}
          onClose={() => setUpdating(false)}
        />
      )}
      <PanelBar
        title="Your plan"
        tone="primary"
        action={<BadgeText tone={ending ? 'neutral' : 'success'} round>{ending ? 'ENDING' : 'ACTIVE'}</BadgeText>}
      />

      <div className="flex w-full items-start gap-[32px] p-[16px]">
        {/* 412 x 132 — `p-20` on Blue 50 at a 16 radius. */}
        <div className="flex w-[412px] shrink-0 flex-col gap-[16px] rounded-[16px] bg-[var(--surface-primary-subtle)] p-[20px]">
          <h3 className={'text-[var(--text-primary-default)] ' + TITLE_2}>{PLAN.name}</h3>
          {/* 56, which is the price's own line box. The column beside it is
              `items-start` so its first line sits on the price's top rather
              than on its baseline. */}
          <div className="flex items-start gap-[8px]">
            <span className="shrink-0 text-[44px] font-medium leading-[56px] text-[var(--text-default-body)]">
              {PLAN.price}
            </span>
            <span className="flex min-w-0 flex-col gap-[2px]">
              <span className={'text-[var(--text-default-subtle)] ' + BODY_4A}>{PLAN.per}</span>
              <span className="flex items-center gap-[8px]">
                <span className={'shrink-0 text-[var(--text-default-subtle)] ' + BODY_4A}>{PLAN.year}</span>
                {/* White on the Blue 50 box, which is the page's inversion. */}
                <BadgeText tone="on-color" round>{PLAN.offer}</BadgeText>
              </span>
            </span>
          </div>
        </div>

        {/* 288: a title, the card on file, and the renewal line. */}
        <div className="flex min-w-0 flex-1 flex-col gap-[16px]">
          <h3 className={'text-[var(--text-default-heading)] ' + TITLE_2}>Payment</h3>

          {/* 64 — `p-12` around two 20 lines, on Blue 50 at the kit's 8. */}
          <div className="flex w-full items-center gap-[12px] rounded-[var(--border-radius-md)] bg-[var(--surface-primary-subtle)] p-[12px]">
            {/* The one solid badge in the set: a card network's own mark. */}
            <BadgeText tone="primary-solid" round>{card.network}</BadgeText>
            {/* TWO 20 LINES, which is what makes the box 64 — `p-12` around
                40. The second is Body 5A's 13px SET ON A 20 LINE rather than
                its own 16: the frame puts the two baselines 20 apart and the
                token would leave the box 60. Written out because two leading
                utilities on one element resolve by stylesheet order, not by
                the order they appear in the string. */}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={'truncate text-[var(--text-default-heading)] ' + BODY_4A}>
                {card.ending}
              </span>
              <span className="truncate text-[13px] font-normal leading-[20px] text-[var(--text-default-subtle)]">
                {card.expires}
              </span>
            </span>
            <span className="shrink-0">
              <ButtonText onClick={() => setUpdating(true)}>UPDATE</ButtonText>
            </span>
          </div>

          {/* Two 16 lines. `Cancel` and `switch` are inline actions inside a
              sentence, which is the same shape the support answers and the
              settings tips use. */}
          <p className={'w-full text-[var(--text-default-subtle)] ' + BODY_6B}>
            {ending ? (
              <>
                {`Plus ends on ${PLAN.renews}. Changed your mind? `}
                <Link onClick={onKeep}>Keep Plus</Link>
              </>
            ) : (
              <>
                {`Renews on ${PLAN.renews}. `}
                <Link onClick={() => onAsk('cancel')}>Cancel</Link>
                {' or '}
                <Link onClick={() => onAsk('switch')}>switch</Link>
                {' any time before then.'}
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------- plans

/**
 * One feature row — 24 tall, a 16 glyph and a 14 label at an 8 gap.
 *
 * OFF IS NOT HIDDEN. The three rows Basic does not include stay in the list
 * and go to `text/default/placeholder`, glyph and label together. A plan
 * comparison that prints four lines against seven makes the reader count; one
 * that prints seven against seven makes them read.
 */
function FeatureRow({ f, on }: { f: Feature; on: boolean }) {
  return (
    <li className="flex h-[24px] w-full items-center gap-[8px]">
      <span
        className={
          'flex shrink-0 items-center ' +
          (on ? 'text-[var(--icons-primary-default)]' : 'text-[var(--icons-disabled-on-color)]')
        }
      >
        <Icon as={f.glyph} size={16} />
      </span>
      <span
        className={
          'min-w-0 flex-1 truncate ' + BODY_4A + ' ' +
          (on ? 'text-[var(--text-default-body)]' : 'text-[var(--text-default-placeholder)]')
        }
      >
        {f.t}
      </span>
    </li>
  );
}

/**
 * One plan card — 358 x 646 on a 16 radius, in three stacked blocks:
 *
 *     art        164   a dithered square cropped to a band
 *     body       168   p-16: title row, say, price, and a full-width button
 *     features   312   px-16 py-24: seven 24 rows at a 16 gap
 *
 * The two cards differ in their FILLS and nothing else. Basic is Blue 50 over
 * white; Plus is Blue 600 over Blue 50, so the card you are on is the darker
 * one and the card you could move to is the lighter — which is the right way
 * round, because the one you are on is a statement and the other is an offer.
 */
function PlanCard({ plan, onPick, ending }: { plan: (typeof PLANS)[number]; onPick: () => void; ending: boolean }) {
  const onColor = plan.current;
  return (
    <div
      className={
        'flex min-w-0 flex-1 flex-col overflow-hidden rounded-[16px] ' +
        /* A REAL BORDER ON BASIC, and none on Plus — which is the file, not an
           oversight. Measured at the features band, the Basic card has a 1px
           Blue 50 edge and the Plus card goes straight from the page's white
           to Blue 600 with nothing between. It has to be a border rather than
           the kit's usual inset ring because the frame states 646 against 644
           of blocks, so the hairline is part of the box. `items-stretch` on
           the row then carries the 2 across to Plus, which is why the two
           cards still end level. */
        (onColor
          ? 'bg-[var(--surface-primary-subtle)]'
          : 'border border-[var(--border-primary-subtle)] bg-[var(--surface-neutral-default)]')
      }
    >
      {/* 164 of a 944 square, shifted by a percentage of the image's own
          height so the band holds at any column width — the crop every
          illustrated card and the profile banner already use. */}
      <div className="relative h-[164px] w-full shrink-0 overflow-hidden">
        <img
          src={plan.art}
          alt=""
          className="absolute left-0 top-0 aspect-square w-full max-w-none object-cover"
          style={{ translate: '0 ' + plan.artShift }}
        />
        {plan.current && (
          <span className="absolute right-[16px] top-[16px] flex">
            <BadgeText tone="primary" round>{plan.badge}</BadgeText>
          </span>
        )}
      </div>

      {/* 168 = 16 + 20 + 8 + 20 + 16 + 24 + 16 + 32 + 16. */}
      <div
        className={
          'flex w-full shrink-0 flex-col p-[16px] ' +
          (onColor ? 'bg-[var(--surface-primary-default)]' : 'bg-[var(--surface-primary-subtle)]')
        }
      >
        <div className="flex w-full items-center gap-[8px]">
          <h3
            className={
              'min-w-0 flex-1 truncate ' + TITLE_2 + ' ' +
              (onColor ? 'text-[var(--text-neutral-heading)]' : 'text-[var(--text-default-heading)]')
            }
          >
            {plan.title}
          </h3>
          {!plan.current && <BadgeText tone="on-color" round>{plan.badge}</BadgeText>}
        </div>

        <p
          className={
            'mt-[8px] w-full ' + BODY_4A + ' ' +
            (onColor ? 'text-[var(--text-neutral-heading)]' : 'text-[var(--text-default-body)]')
          }
        >
          {plan.say}
        </p>

        {/* 24 STATED, because `items-baseline` across a 24 line and a 20 line
            resolves to 25 and the block has to come to 168. The baselines
            still align inside it. */}
        <div className="mt-[16px] flex h-[24px] w-full items-baseline gap-[8px]">
          <span
            className={
              'shrink-0 ' + TITLE_1 + ' ' +
              (onColor ? 'text-[var(--text-neutral-heading)]' : 'text-[var(--text-default-heading)]')
            }
          >
            {plan.price}
          </span>
          <span
            className={
              BODY_4A + ' ' +
              (onColor ? 'text-[var(--text-neutral-heading)]' : 'text-[var(--text-default-body)]')
            }
          >
            {plan.per}
          </span>
        </div>

        <span className="mt-[16px] flex w-full">
          <Button tone="on-color" block disabled={plan.current || ending} onClick={onPick}>
            {!plan.current && ending ? 'FROM DECEMBER 11' : plan.action}
          </Button>
        </span>
      </div>

      {/* 312 = 24 + seven 24 rows + six 16 gaps + 24. */}
      <ul
        className={
          'flex w-full flex-1 flex-col gap-[16px] px-[16px] py-[24px] ' +
          (onColor ? 'bg-[var(--surface-primary-subtle)]' : 'bg-[var(--surface-neutral-default)]')
        }
      >
        {FEATURES.map((f, i) => (
          <FeatureRow key={f.t} f={f} on={plan.current || i < BASIC_INCLUDES} />
        ))}
      </ul>
    </div>
  );
}

function Plans({ onPick, ending }: { onPick: () => void; ending: boolean }) {
  return (
    <section className={CARD} data-node="1545:51400">
      <div className="flex w-full flex-col gap-[16px] p-[16px]">
        <h2 className={'text-[var(--text-default-heading)] ' + TITLE_2}>Plans</h2>
        <div className="flex w-full items-stretch gap-[16px]">
          {PLANS.map((p) => (
            <PlanCard key={p.id} plan={p} onPick={onPick} ending={ending} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------ billing history

/**
 * `billing-history` 1545:51476 — a 60 bar over five 52 rows.
 *
 * FOUR FIXED COLUMNS, 237 / 192 / 122 / 173 inside the row's `px-20`, which is
 * what keeps five dates of five different lengths in one straight edge. The
 * last column is `justify-between` so PAID sits at its left and Receipt at the
 * row's right, 20 from the card.
 */
function BillingHistory() {
  return (
    <section className={CARD} data-node="1545:51476">
      <PanelBar
        title="Billing history"
        height={60}
        border
        action={<BadgeText round>{`${PAYMENTS.length} payments`}</BadgeText>}
      />
      {PAYMENTS.map((p, i) => (
        <div
          key={p.on}
          className={
            'flex h-[52px] w-full items-center px-[20px] ' +
            (i === PAYMENTS.length - 1 ? '' : 'shadow-[inset_0_-1px_0_0_var(--border-neutral-default)]')
          }
        >
          <span className={'w-[237px] shrink-0 truncate text-[var(--text-default-heading)] ' + BODY_4A}>
            {p.on}
          </span>
          <span className={'w-[192px] shrink-0 truncate text-[var(--text-default-subtle)] ' + BODY_4A}>
            {p.what}
          </span>
          <span className={'w-[122px] shrink-0 truncate text-[var(--text-default-heading)] ' + BODY_4A}>
            {p.amount}
          </span>
          <span className="flex w-[173px] shrink-0 items-center justify-between gap-[8px]">
            <BadgeText tone="success" round>PAID</BadgeText>
            <ButtonText
              onClick={() =>
                downloadText(
                  `relethe-receipt-${p.on.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
                  ['RELETHE RECEIPT', '', `Date      ${p.on}`, `Plan      ${p.what}`, `Amount    ${p.amount} USD`, 'Status    Paid'].join('\n'),
                )
              }
            >
              Receipt
            </ButtonText>
          </span>
        </div>
      ))}
    </section>
  );
}

export function SubscriptionView() {
  const [asking, setAsking] = useState<null | 'cancel' | 'switch'>(null);
  const [ending, setEnding] = useState(false);
  return (
    <div className="flex w-full flex-col gap-[16px]" data-node="1545:51381">
      {asking && (
        <LeavePlusDialog
          kind={asking}
          onConfirm={() => {
            setEnding(true);
            setAsking(null);
          }}
          onCancel={() => setAsking(null)}
        />
      )}
      <YourPlan
        ending={ending}
        onAsk={setAsking}
        onKeep={() => {
          setEnding(false);
          blueUpdateToast('You’re staying on Plus.', { undo: () => setEnding(true) });
        }}
      />
      <Plans onPick={() => setAsking('switch')} ending={ending} />
      <BillingHistory />
    </div>
  );
}
