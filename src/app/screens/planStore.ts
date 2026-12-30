import type { Card } from './cardNumber';
import { PLAN } from './subscriptionData';
import { createStore } from './store';

/**
 * THE PLAN YOU ARE ON (2026-12-29). Matches' Activate Synth card, the pop-up it opens and
 * Synth's Subscription page all read this one answer.
 *
 * It starts on Basic, because Activate Synth is an offer. `?plan=plus` starts on Plus, with
 * the five months of payments the page was drawn with.
 */
export type Plan = {
  plus: boolean;
  yearly: boolean;
  /** Plus is on its last stretch: cancelled, or on its way to Basic. */
  ending: boolean;
  card: Card;
  /** Every card you have paid with, newest first, to pay with again. */
  cards: Card[];
  /** Paid for before this session, so the page has its history. */
  since: 'before' | 'today';
};

const longTime = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('plan') === 'plus';
/** `?card=saved`: on Basic, with cards from before. For looking at the prototype. */
const hadCard = longTime || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('card') === 'saved');
export const plan = createStore<Plan>({ plus: longTime, yearly: false, ending: false, card: PLAN.card, cards: hadCard ? [PLAN.card, { network: 'MASTERCARD', ending: 'Ending in 4444', expires: 'Expires 11/27' }] : [], since: longTime ? 'before' : 'today' });

/** Activate Synth is open. One answer, so the card and the plan page open the same one. */
export const activating = createStore(false);

export const costOf = (yearly: boolean) => (yearly ? '$100.00' : '$10.00');
export const renewsOf = (yearly: boolean) => (yearly ? 'November 11, 2027' : PLAN.renews);

/** The one card number that is turned down, so the state can be seen. */
export const DECLINED = '4000000000000002';
