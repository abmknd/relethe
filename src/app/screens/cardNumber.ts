export type Card = { network: string; ending: string; expires: string };

export const digits = (s: string) => s.replace(/\D/g, '');
export const networkOf = (n: string) =>
  n.startsWith('4') ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTERCARD' : /^3[47]/.test(n) ? 'AMEX' : 'CARD';
/** All that is kept of a card: its network, its last four digits and its date. */
export const cardOf = (n: string, expires: string): Card => ({ network: networkOf(n), ending: `Ending in ${n.slice(-4)}`, expires: `Expires ${expires}` });
/** A card's network as you say it; its code is in capitals. */
export const CARD_NAME: Record<string, string> = { VISA: 'Visa', MASTERCARD: 'Mastercard', AMEX: 'Amex' };
