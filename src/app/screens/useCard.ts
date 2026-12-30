import { useState } from 'react';
import { cardOf, digits } from './cardNumber';

/** A payment card being typed: what the three fields hold, and whether it can be used. */
export function useCard() {
  const [number, setNumber] = useState('');
  const [expires, setExpires] = useState('');
  const [cvc, setCvc] = useState('');
  const n = digits(number);
  const e = digits(expires);
  const month = Number(e.slice(0, 2));
  const now = new Date();
  /* A real month that has passed, or no month at all. */
  const past = e.length === 4 && (month < 1 || month > 12 || (2000 + Number(e.slice(2))) * 12 + month < now.getFullYear() * 12 + now.getMonth() + 1);
  return {
    number, setNumber, expires, setExpires, cvc, setCvc, n, past,
    ready: n.length >= 14 && e.length === 4 && !past && digits(cvc).length >= 3,
    typed: Boolean(number || expires || cvc),
    card: cardOf(n, expires),
  };
}

export type TypedCard = ReturnType<typeof useCard>;
