import mastercard from '../../assets/app/other-brands/mastercard.svg';
import visa from '../../assets/app/other-brands/visa.svg';
import { BadgeText } from '../ds';
import { CARD_NAME } from './cardNumber';

const LOGO: Record<string, string> = { VISA: visa, MASTERCARD: mastercard };

/** A card network's own mark, 40 x 20 (owner's files, 2026-12-30). A network we have no
 *  file for keeps its name in a badge. */
export function CardLogo({ network }: { network: string }) {
  if (LOGO[network]) return <img src={LOGO[network]} alt={CARD_NAME[network]} className="block h-[20px] w-[40px] shrink-0 object-contain" />;
  return network === 'CARD' ? null : <BadgeText tone="primary-solid" round>{network}</BadgeText>;
}
