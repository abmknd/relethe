import type { Glyph } from './Icon';
import { SettingRow } from './Settings';
import { BODY_4A, BODY_6B } from './type';

/**
 * One `social-link` row — 56, which is `SettingRow`'s `p-12` around its 32
 * tile, so the row IS that component and only its copy slot is composed here.
 *
 * The slot holds a `Label caps` and the handle on ONE line, 8 apart, which is
 * the same 8 the tile keeps from the copy. `SettingRow` sets its title in
 * Title 5; both children state their own type, so neither inherits it.
 *
 * Edit Profile and sign-up both place it.
 */
export function SocialRow({
  label, glyph, value, onChange, last, placeholder = '@handle',
}: {
  label: string;
  glyph: Glyph;
  value: string;
  onChange: (v: string) => void;
  last: boolean;
  placeholder?: string;
}) {
  const id = 'social-' + label.toLowerCase();
  return (
    <SettingRow
      glyph={glyph}
      tone="blue"
      tile={32}
      last={last}
      title={
        <span className="flex min-w-0 flex-1 items-center gap-[8px]">
          <label
            htmlFor={id}
            className={'shrink-0 uppercase text-[var(--text-default-caption)] ' + BODY_6B}
          >
            {label}
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
            placeholder={placeholder}
            className={
              'min-w-0 flex-1 bg-transparent font-normal text-[var(--text-default-body)] outline-none ' +
              'placeholder:text-[var(--text-default-placeholder)] ' + BODY_4A
            }
          />
        </span>
      }
    />
  );
}
