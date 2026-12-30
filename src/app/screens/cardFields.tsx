import { FieldGroup, SettingsField } from '../ds';
import { CardLogo } from './cardLogo';
import { digits, networkOf } from './cardNumber';
import type { TypedCard } from './useCard';

/** CARD NUMBER, EXPIRES and SECURITY CODE: updating a card and paying for Plus ask alike. */
export function CardFields({ card: c, error, onEdit }: {
  card: TypedCard;
  /** The bank said no: under the number, whose fault it is. */
  error?: string;
  onEdit?: () => void;
}) {
  const edit = (set: (v: string) => void) => (v: string) => {
    onEdit?.();
    set(v);
  };
  return (
    <div className="flex w-full flex-col gap-[16px]">
      <FieldGroup label="Card number" htmlFor="card-number" error={error} errorId="card-number-error">
        <SettingsField
          id="card-number"
          autoComplete="cc-number"
          invalid={Boolean(error)}
          describedBy={error ? 'card-number-error' : undefined}
          value={c.number}
          onChange={edit((v) => c.setNumber(digits(v).slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ')))}
          placeholder="1234 5678 9012 3456"
          action={c.n && networkOf(c.n) !== 'CARD' ? <CardLogo network={networkOf(c.n)} /> : undefined}
        />
      </FieldGroup>
      <div className="grid w-full grid-cols-2 items-start gap-[12px]">
        <FieldGroup label="Expires" htmlFor="card-expires" error={c.past ? 'Check the date' : undefined} errorId="card-expires-error">
          <SettingsField
            id="card-expires"
            autoComplete="cc-exp"
            invalid={c.past}
            describedBy={c.past ? 'card-expires-error' : undefined}
            value={c.expires}
            onChange={edit((v) => {
              const d = digits(v).slice(0, 4);
              c.setExpires(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
            })}
            placeholder="MM/YY"
          />
        </FieldGroup>
        <FieldGroup label="Security code" htmlFor="card-cvc">
          <SettingsField id="card-cvc" autoComplete="cc-csc" value={c.cvc} onChange={edit((v) => c.setCvc(digits(v).slice(0, 4)))} placeholder="CVC" />
        </FieldGroup>
      </div>
    </div>
  );
}
