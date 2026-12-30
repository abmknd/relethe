import { useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  AppGoContext, BadgeText, BODY_4A, BODY_5A, Button, Check, DiscardDialog, EmptyState, FieldGroup, Icon,
  Modal, SettingsBar, SettingsField, TITLE_4B, useDismiss, useLeave,
} from '../ds';
import { ArrowDown01SharpIcon, Cancel01Icon, InformationDiamondIcon, Tick02Icon } from '../../assets/system-icons';
import { PremiumActivated } from '../../assets/spot-illustrations';
import { Em } from '../components/kyc/kycKit';
import { CardFields } from './cardFields';
import { CardLogo } from './cardLogo';
import { CARD_NAME, type Card } from './cardNumber';
import { COUNTRIES, NEEDS_POSTCODE, postcodeName } from './countries';
import { useCard } from './useCard';
import { activating, costOf, DECLINED, plan, renewsOf } from './planStore';

const dots = (c: Card) => c.ending.replace('Ending in ', '•••• ');

/** One line of the order: what, a second line about it, and what it costs. */
function Line({ what, note, cost, strong = false }: { what: string; note?: string; cost: string; strong?: boolean }) {
  return (
    <div className={'flex w-full justify-between gap-[16px] ' + (strong ? 'text-[var(--text-default-heading)] ' + TITLE_4B : 'text-[var(--text-default-body)] ' + BODY_4A)}>
      <dt className="min-w-0">
        {what}
        {note && <span className={'block text-[var(--text-default-subtle)] ' + BODY_5A}>{note}</span>}
      </dt>
      <dd className="shrink-0 tabular-nums">{cost}</dd>
    </div>
  );
}

/** Monthly or yearly: a tile, blue when it is the one. */
function PlanTile({ name, price, badge, on, onPick }: { name: string; price: string; badge?: ReactNode; on: boolean; onPick: () => void }) {
  return (
    <label
      className={
        'flex min-w-0 cursor-pointer items-start gap-[12px] rounded-[8px] px-[14px] py-[12px] transition-[background-color,box-shadow] ' +
        (on ? 'bg-[var(--surface-primary-subtle)] shadow-[inset_0_0_0_1px_var(--border-primary-default)]' : 'row-glare shadow-[inset_0_0_0_1px_var(--border-neutral-default)]')
      }
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
          <span className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{name}</span>
          {badge}
        </span>
        <span className={'text-[var(--text-default-caption)] ' + BODY_4A}>{price}</span>
      </span>
      <span className="mt-[2px] flex"><Check shape="circle" name="plus-paid" checked={on} onChange={onPick} /></span>
    </label>
  );
}

/** A card you have paid with, in one row that opens on the others. */
function SavedCards({ cards, card, onPick, onNew }: { cards: Card[]; card: Card; onPick: (c: Card) => void; onNew: () => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), wrap);
  const row = (c: Card) => (
    <>
      <CardLogo network={c.network} />
      <span className={'whitespace-nowrap tabular-nums text-[var(--text-default-body)] ' + BODY_4A}>{dots(c)}</span>
      <span className={'ml-auto whitespace-nowrap text-[var(--text-default-subtle)] ' + BODY_5A}>{c.expires}</span>
    </>
  );
  const pick = (then: () => void) => () => {
    setOpen(false);
    then();
  };
  return (
    <div ref={wrap} className="relative w-full">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${CARD_NAME[card.network] ?? 'Card'}, ${card.ending.toLowerCase()}. Change it`}
        onClick={() => setOpen((o) => !o)}
        className={'flex h-[48px] w-full items-center gap-[12px] rounded-[8px] px-[14px] text-left ' + (open ? 'shadow-[inset_0_0_0_1px_var(--border-primary-default)]' : 'row-glare shadow-[inset_0_0_0_1px_var(--border-neutral-default)]')}
      >
        {row(card)}
        <span className={'flex shrink-0 text-[var(--icons-neutral-default)] transition-[rotate] duration-[180ms] ' + (open ? 'rotate-180' : '')}><Icon as={ArrowDown01SharpIcon} size={16} /></span>
      </button>
      {open && (
        <div role="menu" aria-label="Your cards" className="absolute inset-x-0 top-[52px] z-[4] flex flex-col rounded-[8px] border border-[var(--border-neutral-default)] bg-[var(--surface-neutral-default)] p-[4px]">
          {cards.map((c) => (
            <button key={c.ending} type="button" role="menuitemradio" aria-checked={c === card} onClick={pick(() => onPick(c))} className="row-glare flex h-[44px] w-full items-center gap-[12px] rounded-[6px] px-[10px] text-left">
              {row(c)}
              <span className="flex w-[16px] shrink-0 text-[var(--icons-primary-default)]">{c === card && <Icon as={Tick02Icon} size={16} />}</span>
            </button>
          ))}
          <button type="button" role="menuitem" onClick={pick(onNew)} className={'row-glare mt-[4px] flex h-[44px] w-full items-center rounded-[6px] px-[10px] text-left text-[var(--text-default-highlight-blue)] shadow-[0_-1px_0_0_var(--border-neutral-default)] ' + BODY_4A}>
            Use a different card
          </button>
        </div>
      )}
    </div>
  );
}

const Part = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section className="flex w-full flex-col gap-[12px]">
    <div className="flex items-center justify-between gap-[12px]">
      <h3 className={'text-[var(--text-default-heading)] ' + TITLE_4B}>{title}</h3>
      {action}
    </div>
    {children}
  </section>
);

/**
 * ACTIVATE SYNTH (the owner's second draft, 2026-12-30): one page. How you pay and with
 * what on the left; what it comes to on the right, with the agreement and PAY under it.
 * It was two steps beside a picture.
 */
export function ActivatePlus() {
  const go = useContext(AppGoContext);
  const [done, setDone] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [country, setCountry] = useState('US');
  const [zip, setZip] = useState('');
  const cards = plan.use().cards;
  const [saved, setSaved] = useState<Card | null>(cards[0] ?? null);
  const card = useCard();
  const close = () => activating.set(false);
  const guard = useLeave(!done && !saved && card.typed, close);
  /* The charge goes through or it doesn't: nothing closes the pop-up meanwhile. */
  const leave = busy ? () => undefined : guard.leave;
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);

  const cost = costOf(yearly);
  const paying = saved ?? card.card;
  /* A card we have already has its address. */
  const ready = saved ? true : card.ready && !declined && (!NEEDS_POSTCODE.includes(country) || zip.trim().length >= 3);
  const pay = (e: FormEvent) => {
    e.preventDefault();
    if (!ready || !agreed || busy) return;
    setBusy(true);
    wait.current = setTimeout(() => {
      setBusy(false);
      if (!saved && card.n === DECLINED) {
        setDeclined(true);
        return;
      }
      plan.set((p) => ({ plus: true, yearly, ending: false, card: paying, cards: [paying, ...p.cards.filter((c) => c.ending !== paying.ending)], since: 'today' }));
      setDone(true);
    }, 1200);
  };
  const x = (where: string) => !busy && (
    <button type="button" aria-label="Close" onClick={leave} className={'relative size-[16px] shrink-0 items-center justify-center text-[var(--icons-primary-default)] before:absolute before:-inset-[8px] before:content-[""] ' + where}>
      <Icon as={Cancel01Icon} size={16} />
    </button>
  );

  return (
    <Modal open width={760} onClose={leave} label={done ? 'You’re now on Plus' : 'Activate Synth'}>
      <DiscardDialog guard={guard} />
      <form
        noValidate
        onSubmit={pay}
        data-component="activate-plus"
        style={{ height: saved ? 592 : 688 }}
        className={'relative flex w-full flex-col min-[760px]:max-h-[calc(100dvh-24px)] max-[759px]:!h-auto ' + (done ? '' : 'min-[760px]:flex-row')}
      >
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {done ? (
            <div className="flex flex-1 flex-col justify-center">
              <EmptyState
                kind="success"
                art={PremiumActivated}
                bleed
                title={<>You’re now on <Em>Plus.</Em></>}
                body="Synth is now fully accessible to you."
                action="SEE MY PLAN"
                onAction={() => {
                  close();
                  go?.('subscription');
                }}
              />
              <span className="absolute right-[20px] top-[20px] flex">{x('flex')}</span>
            </div>
          ) : (
            <>
              <SettingsBar title="Activate Synth" action={x('hidden max-[759px]:flex')} />
              <div className="app-scroll relative flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto overscroll-contain p-[20px]">
                <div className="flex flex-col gap-[8px]">
                  <h2 className="type-display text-[30px] font-normal leading-[110%] text-[var(--text-default-heading)]">Let Synth work <Em>for you.</Em></h2>
                  <p className={'text-[var(--text-default-caption)] ' + BODY_4A}>Plus adds up to 10 meetings a week, Synth deep sessions, public profile signals and deep behavioral reading.</p>
                </div>
                <Part title="Plan details">
                  <div role="radiogroup" aria-label="How you pay" className="grid w-full grid-cols-2 gap-[12px]">
                    <PlanTile name="Monthly" price="$10 a month" on={!yearly} onPick={() => setYearly(false)} />
                    <PlanTile name="Yearly" price="$100 a year" badge={<BadgeText tone="primary" round>Save $20</BadgeText>} on={yearly} onPick={() => setYearly(true)} />
                  </div>
                </Part>
                <Part
                  title="Payment method"
                  action={!saved && cards.length > 0 ? (
                    <button type="button" onClick={() => { setSaved(cards[0]); setDeclined(false); }} className={'text-[var(--text-default-highlight-blue)] hover:underline ' + BODY_5A}>Use a saved card</button>
                  ) : undefined}
                >
                  {saved ? (
                    <SavedCards cards={cards} card={saved} onPick={setSaved} onNew={() => setSaved(null)} />
                  ) : (
                    <CardFields card={card} error={declined ? 'Card declined. You weren’t charged. Try another one.' : undefined} onEdit={() => setDeclined(false)} />
                  )}
                </Part>
                {!saved && (
                  <Part title="Billing information">
                    <div className="grid w-full grid-cols-2 items-start gap-[12px]">
                      <FieldGroup label="Country" htmlFor="card-country">
                        <SettingsField iconRight={ArrowDown01SharpIcon}>
                          <select
                            id="card-country"
                            autoComplete="country"
                            value={country}
                            onChange={(e) => setCountry(e.currentTarget.value)}
                            /* Over its arrow too, so that opens it. */
                            className={'-mr-[24px] h-[24px] min-w-0 flex-1 cursor-pointer appearance-none truncate bg-transparent pr-[24px] text-[var(--text-default-body)] outline-none ' + BODY_4A}
                          >
                            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                          </select>
                        </SettingsField>
                      </FieldGroup>
                      <FieldGroup label={postcodeName(country)} htmlFor="card-zip">
                        <SettingsField id="card-zip" autoComplete="postal-code" value={zip} onChange={(v) => setZip(v.slice(0, 10))} placeholder={country === 'US' ? '10001' : NEEDS_POSTCODE.includes(country) ? '' : 'If you have one'} />
                      </FieldGroup>
                    </div>
                  </Part>
                )}
              </div>
            </>
          )}
        </div>

        {done ? (
          /* The receipt, along the foot (owner, 2026-12-30). */
          <dl className={'flex w-full shrink-0 flex-col gap-[12px] bg-[var(--surface-primary-subtle)] px-[32px] py-[24px] max-[480px]:px-[20px] ' + BODY_4A}>
            {([
              ['Plan', yearly ? 'Plus, yearly' : 'Plus, monthly'],
              ['Paid today', `${cost} with ${CARD_NAME[paying.network] ?? 'your card'} ${paying.ending.toLowerCase()}`],
              ['Renews', `${renewsOf(yearly)}, for ${cost}`],
            ] as const).map(([what, is]) => (
              <div key={what} className="flex w-full flex-wrap gap-x-[4px]">
                <dt className="shrink-0 text-[var(--text-default-placeholder)]">{what}:</dt>
                <dd className="tabular-nums text-[var(--text-default-heading)]">{is}</dd>
              </div>
            ))}
          </dl>
        ) : (
        <aside aria-label="Order details" className="flex w-full shrink-0 flex-col bg-[var(--surface-primary-subtle)] min-[760px]:w-[340px]">
          <div className="flex h-[54px] shrink-0 items-center justify-between gap-[12px] border-b border-[var(--color-blue-100)] px-[20px]">
            <h3 className="text-[18px] font-medium leading-[20px] text-[var(--text-default-heading)]">Order details</h3>
            {x('flex max-[759px]:hidden')}
          </div>
          <div className="app-scroll relative flex min-h-0 w-full flex-1 flex-col gap-[20px] overflow-y-auto p-[20px]">
            <dl className="flex w-full flex-col gap-[16px]">
              <Line what="Plus plan" note={yearly ? 'Yearly' : 'Monthly'} cost={yearly ? '$120.00' : cost} />
              {yearly && <Line what="Two months free" note="For paying yearly" cost="-$20.00" />}
              {yearly && <Line strong what="Subtotal" cost={cost} />}
              <div className="flex w-full items-center justify-between gap-[16px] border-t border-[var(--color-blue-100)] pt-[16px]">
                <dt className={'text-[var(--text-default-heading)] ' + TITLE_4B}>Total due today</dt>
                <dd className="type-display text-[30px] leading-[33px] tabular-nums text-[var(--text-default-heading)]">{cost}</dd>
              </div>
            </dl>
            <p className={'flex gap-[8px] text-[var(--text-default-caption)] ' + BODY_5A}>
              <span className="flex shrink-0 text-[var(--icons-primary-default)]"><Icon as={InformationDiamondIcon} size={16} /></span>
              Renews automatically on {renewsOf(yearly)} for {cost} a {yearly ? 'year' : 'month'}, plus any tax.
            </p>
              <div className="mt-auto flex w-full flex-col gap-[16px]">
                <label className={'flex cursor-pointer items-start gap-[10px] text-[var(--text-default-body)] ' + BODY_5A}>
                  <Check checked={agreed} disabled={busy} onChange={setAgreed} />
                  <span>I agree that Relethe will charge my card {cost} now and every {yearly ? 'year' : 'month'} until I cancel, under the terms. I can cancel any time in Subscription.</span>
                </label>
                <Button type="submit" tone="fill" size="lg" block offOnTint disabled={!ready || !agreed || busy}>{busy ? 'PAYING...' : `PAY ${cost}`}</Button>
              </div>
          </div>
        </aside>
        )}
      </form>
    </Modal>
  );
}
